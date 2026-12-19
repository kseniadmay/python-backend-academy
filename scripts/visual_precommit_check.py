#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
visual_precommit_check.py

Быстрый (< 0.4с) статический CSS- и дизайн-гейт для Python Backend Academy:
1. Баланс скобок {}, незакрытых комментариев /* */ и строк во всех <style> и frontend/css/*.css.
2. Invariant 0: побайтовый паритет standards/standards.html == academy.html.
3. Инварианты визуального движка (Onest, JetBrains Mono, tabular-nums, палитры Dark/Light,
   backdrop-filter: none, contain: layout style, парная светлая тема матрицы #/map).
4. Ratchet-потолок на исторический CSS-долг (не даёт расти числу непарных light-селекторов,
   non-none backdrop-filter и scale()).
5. Staged-diff guard: блокирует добавление новых одиночных [data-theme="light"] без пары
   html:not([data-theme="dark"]) в git diff --cached.
"""

import os
import re
import subprocess
import sys
import time
from pathlib import Path

_ROOT = Path(__file__).resolve().parent.parent

# Ratchet-потолки для standards/standards.html (исторический хвост может только уменьшаться)
MAX_LEGACY_ONLY_LIGHT = 4
MAX_IMPORTANT = 17
MAX_LEGACY_ONLY_NOT_DARK = 111
MAX_LEGACY_NON_NONE_BACKDROP = 222
MAX_LEGACY_SCALE_HITS = 162

REQUIRED_TOKENS = (
    ("Onest", r"Onest"),
    ("JetBrains Mono", r"JetBrains Mono"),
    ("tabular-nums", r"tabular-nums"),
    ("Dark Obsidian bg (#0d1016)", r"#0d1016"),
    ("Emerald accent (#10b981)", r"#10b981"),
    ("Amber accent (#f59e0b)", r"#f59e0b"),
    ("Light bg (#faf8f5)", r"#faf8f5"),
    ("Light amethyst (#6d28d9 / #7c3aed)", r"#(?:6d28d9|7c3aed)"),
    ("Light amber (#b45309 / #d97706)", r"#(?:b45309|d97706)"),
    ("backdrop-filter: none", r"backdrop-filter\s*:\s*none\s*"),
    ("contain: layout style", r"contain\s*:\s*layout\s+style"),
)

REQUIRED_PAIRED_MATRIX_SELECTORS = (
    ".mx-heat-tile",
    ".mx-heat-tile--mastered",
    ".mx-heat-tile--inprogress",
    ".mx-heat-tile--srs",
    ".mx-seg__btn.is-active",
)


def strip_css_comments(css: str) -> tuple[str, bool]:
    """Удаляет /* ... */ с сохранением переносов строк; возвращает (clean_css, has_unclosed)."""
    out = []
    i = 0
    n = len(css)
    in_str = None
    esc = False
    while i < n:
        ch = css[i]
        if in_str:
            out.append(ch)
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
            i += 1
            continue
        if ch in ("'", '"'):
            in_str = ch
            out.append(ch)
            i += 1
            continue
        if ch == "/" and i + 1 < n and css[i + 1] == "*":
            end = css.find("*/", i + 2)
            if end == -1:
                return "".join(out), True
            out.append("\n" * css[i:end + 2].count("\n"))
            i = end + 2
            continue
        out.append(ch)
        i += 1
    return "".join(out), False


def check_css_balance(css: str) -> tuple[int, int, bool]:
    """Возвращает (unclosed_braces, extra_closing_braces, unclosed_string)."""
    depth = 0
    extra_close = 0
    in_str = None
    esc = False
    for ch in css:
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
            continue
        if ch in ("'", '"'):
            in_str = ch
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                extra_close += 1
                depth = 0
    return depth, extra_close, in_str is not None


def analyze_css_metrics(clean_css: str) -> dict:
    only_light = 0
    only_not_dark = 0
    paired = 0
    paired_selectors = []

    for m in re.finditer(r"([^{};@]+)\{", clean_css):
        sel = " ".join(m.group(1).split())
        if not sel:
            continue
        has_light = bool(re.search(r'data-theme\s*=\s*["\']light["\']', sel))
        has_not_dark = bool(re.search(r':not\(\s*\[data-theme\s*=\s*["\']dark["\']\]\s*\)', sel))
        if not (has_light or has_not_dark):
            continue
        if has_light and has_not_dark:
            paired += 1
            paired_selectors.append(sel)
        elif has_light:
            only_light += 1
        else:
            only_not_dark += 1

    non_none_bf = 0
    for m in re.finditer(r"(?:-webkit-)?backdrop-filter\s*:\s*([^;}\n]+)", clean_css, re.I):
        val = m.group(1).strip()
        if not re.match(r"^none(?:\s*)?$", val, re.I):
            non_none_bf += 1

    scale_hits = len(re.findall(r"\bscale[XYZ3d]*\s*\([^)]*\)", clean_css, re.I))

    return {
        "paired": paired,
        "only_light": only_light,
        "only_not_dark": only_not_dark,
        "non_none_bf": non_none_bf,
        "scale_hits": scale_hits,
        "paired_selectors": paired_selectors,
    }


def check_staged_diff_light_pairing() -> list[str]:
    """Проверяет добавленные строки в git diff --cached на одиночные селекторы светлой темы."""
    errors = []
    res = subprocess.run(
        ["git", "diff", "--cached", "-U2", "--", "standards/standards.html", "frontend/css"],
        cwd=_ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if res.returncode != 0 or not res.stdout:
        return errors

    lines = res.stdout.splitlines()
    for idx, line in enumerate(lines):
        if not line.startswith("+") or line.startswith("+++"):
            continue
        body = line[1:].strip()
        if not re.search(r'\[data-theme\s*=\s*["\']light["\']\]', body):
            continue
        if ":root" in body:
            continue
        # Проверяем окно +-2 строки (селекторы часто разбиты на 2 строки через запятую)
        window = "\n".join(lines[max(0, idx - 2):min(len(lines), idx + 3)])
        if not re.search(r':not\(\s*\[data-theme\s*=\s*["\']dark["\']\]\s*\)', window):
            errors.append(
                f"Новый непарный light-селектор в staged diff (нужна пара html:not([data-theme=\"dark\"])): {body[:110]}"
            )
    return errors


def run_checks() -> int:
    t0 = time.perf_counter()
    errors: list[str] = []

    std_path = _ROOT / "standards" / "standards.html"
    aca_path = _ROOT / "academy.html"

    if not std_path.is_file() or not aca_path.is_file():
        print("[VISUAL GUARD ERROR] Отсутствует standards/standards.html или academy.html")
        return 1

    # 1. Invariant 0: побайтовый паритет HTML
    b_std = std_path.read_bytes()
    b_aca = aca_path.read_bytes()
    if b_std != b_aca:
        errors.append(
            f"Invariant 0 нарушен: standards/standards.html ({len(b_std)} B) != academy.html ({len(b_aca)} B). Запустите python scripts/build.py"
        )

    html = b_std.decode("utf-8")
    styles = list(re.finditer(r"<style[^>]*>([\s\S]*?)</style>", html, re.I))
    if not styles:
        errors.append("В standards/standards.html не найден ни один блок <style>")
        combined_clean_css = ""
    else:
        clean_parts = []
        for idx, sm in enumerate(styles, 1):
            clean, unclosed_cmt = strip_css_comments(sm.group(1))
            if unclosed_cmt:
                errors.append(f"Незакрытый CSS-комментарий /* в standards.html <style #{idx}>")
            rem, extra, unclosed_str = check_css_balance(clean)
            if rem or extra or unclosed_str:
                errors.append(
                    f"Сбой баланса CSS в standards.html <style #{idx}>: unclosed={{}}:{rem}, extra_close:{extra}, unclosed_str:{unclosed_str}"
                )
            clean_parts.append(clean)
        combined_clean_css = "\n".join(clean_parts)

    # 2. Проверка модульных CSS-файлов и бандла
    css_files = sorted((_ROOT / "frontend" / "css").rglob("*.css")) if (_ROOT / "frontend" / "css").is_dir() else []
    bundle_path = _ROOT / "frontend" / "dist" / "bundle.css"
    if bundle_path.is_file():
        css_files.append(bundle_path)
    for cf in css_files:
        raw = cf.read_text(encoding="utf-8")
        clean, unclosed_cmt = strip_css_comments(raw)
        if unclosed_cmt:
            errors.append(f"Незакрытый CSS-комментарий /* в {cf.relative_to(_ROOT)}")
        rem, extra, unclosed_str = check_css_balance(clean)
        if rem or extra or unclosed_str:
            errors.append(
                f"Сбой баланса CSS в {cf.relative_to(_ROOT)}: unclosed={{}}:{rem}, extra_close:{extra}, unclosed_str:{unclosed_str}"
            )

    # 3. Обязательные токены визуального движка
    for label, pattern in REQUIRED_TOKENS:
        if not re.search(pattern, combined_clean_css, re.I):
            errors.append(f"Отсутствует обязательный токен визуального движка: {label}")

    # 4. Метрики, ratchet-потолки и парность матрицы #/map
    metrics = analyze_css_metrics(combined_clean_css)
    imp_cnt = sum(len(re.findall(r"!important", re.sub(r"/\*[\s\S]*?\*/", "", f.read_text(encoding="utf-8")))) for f in (_ROOT / "standards" / "src" / "styles").glob("*.css"))
    if imp_cnt > MAX_IMPORTANT:
        errors.append(f"Рост !important: {imp_cnt} > {MAX_IMPORTANT}")
    if metrics["only_light"] > MAX_LEGACY_ONLY_LIGHT:
        errors.append(
            f"Рост непарных [data-theme=\"light\"] селекторов: {metrics['only_light']} > {MAX_LEGACY_ONLY_LIGHT}. Используйте парный селектор html:not([data-theme=\"dark\"]), html[data-theme=\"light\"]"
        )
    if metrics["only_not_dark"] > MAX_LEGACY_ONLY_NOT_DARK:
        errors.append(
            f"Рост непарных :not([data-theme=\"dark\"]) селекторов: {metrics['only_not_dark']} > {MAX_LEGACY_ONLY_NOT_DARK}"
        )
    if metrics["non_none_bf"] > MAX_LEGACY_NON_NONE_BACKDROP:
        errors.append(
            f"Рост ненулевых backdrop-filter: {metrics['non_none_bf']} > {MAX_LEGACY_NON_NONE_BACKDROP}"
        )
    if metrics["scale_hits"] > MAX_LEGACY_SCALE_HITS:
        errors.append(
            f"Рост transform: scale(...) (риск нарушения Zero-Jitter): {metrics['scale_hits']} > {MAX_LEGACY_SCALE_HITS}"
        )

    paired_blob = "\n".join(metrics["paired_selectors"])
    for req_sel in REQUIRED_PAIRED_MATRIX_SELECTORS:
        if req_sel not in paired_blob:
            errors.append(f"Потерян парный светлый селектор матрицы #/map: {req_sel}")

    # 5. Staged-diff guard
    errors.extend(check_staged_diff_light_pairing())

    elapsed = time.perf_counter() - t0
    if errors:
        print(f"[VISUAL GUARD FAIL] Найдено нарушений: {len(errors)} ({elapsed:.2f}s)")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(
        f"✓ [Visual Pre-Commit] CSS-баланс, Invariant 0, токены движка, парность #/map и ratchet пройдены "
        f"(paired={metrics['paired']}, legacy_light={metrics['only_light']}/{MAX_LEGACY_ONLY_LIGHT}, {elapsed:.2f}s)."
    )
    return 0



# === PLATINUM_RATCHETS ===
def _check_platinum_ratchets():
    import re as _re
    from collections import Counter as _Counter
    _app = _ROOT / "standards" / "src" / "app"
    _pat_ev = _re.compile(r'on(click|input|change|keydown|keyup|submit|mouseenter|mouseleave|mouseover|mouseout|focus|blur)="', _re.I)
    _ev_cnt = 0
    _st_cnt = _Counter()
    for _p in sorted(_app.glob("*.js")):
        _t = _p.read_text("utf-8")
        _ev_cnt += len(_pat_ev.findall(_t))
        for _m in _re.findall(r'style="([^"${}]+)"', _t):
            _n = _re.sub(r'\s+', ' ', _m.strip().rstrip(';'))
            if _n:
                _st_cnt[_n] += 1
    _dupes = sum(1 for _v in _st_cnt.values() if _v >= 2)
    assert _ev_cnt == 0, f"Platinum ratchet: inline HTML handlers = {_ev_cnt} (max 0)"
    assert _dupes <= 0, f"Platinum ratchet: static style= dupes = {_dupes} (max 0)"
    print(f"  [Platinum Ratchet] inline_handlers={_ev_cnt}/0, style_dupes={_dupes}/0 OK")


# === JS_LOGIC_PLATINUM_RATCHET ===
def _check_js_logic_ratchet():
    import re as _re
    from collections import defaultdict as _dd, Counter as _C
    _app = _ROOT / "standards" / "src" / "app"
    _locs = _dd(list)
    _js = ""
    for _p in sorted(_app.glob("*.js")):
        _t = _p.read_text("utf-8")
        _js += "\n" + _t
        for _m in _re.finditer(r'(?m)^[ \t]*(?:async[ \t]+)?function[ \t]+([A-Za-z_$][A-Za-z0-9_$]*)[ \t]*\(', _t):
            _locs[_m.group(1)].append(_p.name)
    _dup = sum(1 for _v in _locs.values() if len(_v) >= 2)
    assert _dup <= 1, f"JS ratchet: duplicate function decls = {_dup} (max 1)"
    print(f"  [JS Logic Ratchet] dup_fn_decls={_dup}/1 OK")

if __name__ == "__main__":
    _check_platinum_ratchets()
    _check_js_logic_ratchet()
    sys.exit(run_checks())
