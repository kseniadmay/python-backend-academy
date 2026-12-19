import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / "academy.html").resolve().as_uri()
BASELINE = ROOT / "scripts" / "style_baseline.json"
SELECTORS = ["html", "body", "#view-root", ".sidebar", ".dominant-btn", ".dash-card--srs"]
PROPS = ["backgroundColor", "color", "borderTopColor", "borderRadius", "fontFamily", "fontSize"]

def capture():
    out = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        for theme in ("dark", "light"):
            page = browser.new_page(viewport={"width": 1440, "height": 900})
            page.goto(HTML, wait_until="domcontentloaded")
            page.evaluate(f"document.documentElement.setAttribute('data-theme', '{theme}')")
            page.wait_for_timeout(400)
            snap = page.evaluate('''([sels, props]) => {
                const res = {};
                for (const s of sels) {
                    const el = document.querySelector(s);
                    if (!el) continue;
                    const cs = getComputedStyle(el);
                    res[s] = {};
                    for (const k of props) res[s][k] = cs[k];
                }
                return res;
            }''', [SELECTORS, PROPS])
            out[theme] = snap
            page.close()
        browser.close()
    return out

mode = sys.argv[1] if len(sys.argv) > 1 else "--check"
cur = capture()
if mode == "--save":
    BASELINE.write_text(json.dumps(cur, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"STYLE_BASELINE_SAVED: {sum(len(v) for v in cur.values())} selector snapshots")
    raise SystemExit(0)

base = json.loads(BASELINE.read_text(encoding="utf-8"))
diffs = []
for theme in ("dark", "light"):
    for sel, bprops in base.get(theme, {}).items():
        cprops = cur.get(theme, {}).get(sel)
        if not cprops:
            diffs.append(f"MISSING {theme} {sel}")
            continue
        for k, bv in bprops.items():
            cv = cprops.get(k)
            if cv != bv:
                diffs.append(f"{theme} {sel}.{k}: {bv!r} -> {cv!r}")
if diffs:
    print(f"STYLE_SNAPSHOT_DRIFT: {len(diffs)}")
    for d in diffs[:25]:
        print(" ", d)
    raise SystemExit(1)
print("STYLE_SNAPSHOT: 100% MATCH (0 drift)")
