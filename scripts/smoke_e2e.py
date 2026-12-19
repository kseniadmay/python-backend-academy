import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML_PATH = ROOT / "academy.html"
TAKE_SHOTS = "--shots" in sys.argv
SHOT_DIR = Path(tempfile.gettempdir()) / "academy_smoke"
if TAKE_SHOTS:
    SHOT_DIR.mkdir(parents=True, exist_ok=True)

NAV_LABELS = ["Дашборд", "Путь", "Практика", "Карточки", "Конспекты", "Матрица навыков"]
IGNORED_ERR_PARTS = ("fonts.googleapis", "fonts.gstatic", "net::ERR_FILE_NOT_FOUND", "favicon")

def is_real_error(text: str) -> bool:
    low = text.lower()
    return not any(part.lower() in low for part in IGNORED_ERR_PARTS)

def run_suite(browser, width: int, height: int, theme: str, nav_check: bool):
    errors = []
    ctx = browser.new_context(viewport={"width": width, "height": height})
    page = ctx.new_page()
    page.on("pageerror", lambda err: errors.append(f"PAGEERROR [{theme} {width}px]: {err}"))
    page.on("console", lambda msg: errors.append(f"CONSOLE [{theme} {width}px]: {msg.text}") if msg.type == "error" and is_real_error(msg.text) else None)

    page.goto(HTML_PATH.as_uri(), wait_until="domcontentloaded", timeout=30000)
    page.wait_for_timeout(450)
    page.evaluate(f"document.documentElement.setAttribute('data-theme', '{theme}'); try {{ localStorage.setItem('theme', '{theme}'); }} catch(e){{}}")
    page.wait_for_timeout(200)

    root_len = page.evaluate("() => (document.querySelector('#view-root')?.innerText || '').trim().length")
    if root_len < 40:
        errors.append(f"EMPTY_ROOT [{theme} {width}px]: len={root_len}")

    overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    if width <= 420 and overflow > 2:
        errors.append(f"OVERFLOW [{theme} {width}px]: +{overflow}px")

    if TAKE_SHOTS:
        page.screenshot(path=str(SHOT_DIR / f"dash_{theme}_{width}.png"))

    visited = []
    if nav_check:
        for label in NAV_LABELS:
            loc = page.locator("aside, nav").locator(f"text={label}").first
            if loc.count() == 0:
                continue
            try:
                loc.click(timeout=2500)
                page.wait_for_timeout(250)
                ln = page.evaluate("() => (document.querySelector('#view-root')?.innerText || '').trim().length")
                if ln < 20:
                    errors.append(f"EMPTY_VIEW [{theme} {label}]: len={ln}")
                visited.append(f"{label}({ln})")
                if label == "Карточки":
                    flip_btn = page.locator("#btn-show-answer").first
                    if flip_btn.count() and flip_btn.is_visible():
                        flip_btn.click(timeout=2000)
                        page.wait_for_timeout(150)
                        visited[-1] += "+flip"
                    if TAKE_SHOTS:
                        page.screenshot(path=str(SHOT_DIR / f"srs_{theme}_{width}.png"))
            except Exception as e:
                errors.append(f"NAV_CLICK [{theme} {label}]: {e}")

    ctx.close()
    print(f"  [{theme:5s} {width:4d}x{height}] root={root_len} overflow={overflow}px visited={','.join(visited) or '-'}")
    return errors

def main():
    if not HTML_PATH.exists():
        print(f"ERR: {HTML_PATH} not found")
        return 1
    all_errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        for theme in ("dark", "light"):
            all_errors += run_suite(browser, 1440, 900, theme, nav_check=True)
        for theme in ("dark", "light"):
            all_errors += run_suite(browser, 360, 800, theme, nav_check=False)
        browser.close()
    if all_errors:
        print(f"\nSMOKE_E2E FAIL ({len(all_errors)} errors):")
        for e in all_errors[:25]:
            print("  -", e)
        return 1
    print("\nSMOKE_E2E: 100% PASS (0 errors)")
    if TAKE_SHOTS:
        print(f"SHOTS_SAVED: {SHOT_DIR}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
