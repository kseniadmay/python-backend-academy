#!/usr/bin/env python3
"""
visual_precommit_check.py

Быстрый (< 0.4с) статический CSS- и дизайн-гейт для Python Backend Academy:
1. Баланс скобок {}, незакрытых комментариев /* */ и строк во всех <style> и standards/src/styles/*.css.
2. Invariant 0: побайтовый паритет standards/standards.html == academy.html.
3. Инварианты визуального движка (Onest, JetBrains Mono, tabular-nums, палитры Dark/Light,
   backdrop-filter: none, contain: layout style, парная светлая тема матрицы #/map).
4. Ratchet-потолок на исторический CSS-долг (не даёт расти числу непарных light-селекторов,
   non-none backdrop-filter и scale()).
5. Staged-diff guard: блокирует добавление новых одиночных [data-theme="light"] без пары
   html:not([data-theme="dark"]) в git diff --cached.
"""

import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

_ROOT = Path(__file__).resolve().parent.parent

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")


def _require(cond: bool, msg: str) -> None:
    if not cond:
        print(f"FAIL: {msg}", file=sys.stderr)
        sys.exit(1)

# Ratchet-потолки для standards/standards.html (исторический хвост может только уменьшаться)
MAX_LEGACY_ONLY_LIGHT = 0
MAX_IMPORTANT = 4
MAX_LEGACY_ONLY_NOT_DARK = 0
MAX_LEGACY_NON_NONE_BACKDROP = 201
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
        has_light = bool(re.search(r'(?<!:not\()\[data-theme\s*=\s*["\']light["\']\]', sel))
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
        ["git", "diff", "--cached", "-U12", "--", "standards/standards.html", "standards/src/styles"],
        cwd=_ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if res.returncode != 0 or not res.stdout:
        return errors

    # Собираем только актуальные строки (контекст и добавления), исключая удалённые '-' строки
    raw_lines = res.stdout.splitlines()
    new_lines: list[tuple[bool, str]] = []
    for ln in raw_lines:
        if ln.startswith(("+++", "---", "diff ")):
            new_lines.append((False, "@@"))
            continue
        if ln.startswith("@@"):
            new_lines.append((False, "@@"))
            continue
        if ln.startswith("-"):
            continue
        if ln.startswith("+"):
            new_lines.append((True, ln[1:]))
        elif ln.startswith(" "):
            new_lines.append((False, ln[1:]))

    for idx, (is_added, raw) in enumerate(new_lines):
        if not is_added:
            continue
        body = raw.strip()
        if not re.search(r'\[data-theme\s*=\s*["\']light["\']\]', body):
            continue
        if ":root" in body:
            continue
        # Собираем весь селекторный заголовок текущего CSS-правила (вверх до '}' / '@@', вниз до '{')
        lo = idx
        while lo > 0 and lo > idx - 25:
            prev = new_lines[lo - 1][1].strip()
            if prev == "@@" or "}" in prev or ";" in prev or prev.startswith("@media"):
                break
            lo -= 1
        hi = idx
        while hi + 1 < len(new_lines) and hi < idx + 25:
            if "{" in new_lines[hi][1]:
                break
            nxt = new_lines[hi + 1][1].strip()
            if nxt == "@@" or "}" in nxt:
                break
            hi += 1
        header_block = "\n".join(x[1] for x in new_lines[lo:hi + 1])
        if not re.search(r':not\(\s*\[data-theme\s*=\s*["\']dark["\']\]\s*\)', header_block):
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

    # 2. Проверка модульных CSS-файлов в standards/src/styles/
    css_files = sorted((_ROOT / "standards" / "src" / "styles").glob("*.css"))
    src_clean_parts = []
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
        src_clean_parts.append(clean)

    # 3. Обязательные токены визуального движка (проверяем собранный standards.html)
    for label, pattern in REQUIRED_TOKENS:
        if not re.search(pattern, combined_clean_css, re.I):
            errors.append(f"Отсутствует обязательный токен визуального движка: {label}")

    # 4. Метрики, ratchet-потолки и парность матрицы #/map (читаемые исходники CSS)
    metrics = analyze_css_metrics("\n".join(src_clean_parts) if src_clean_parts else combined_clean_css)
    imp_cnt = sum(len(re.findall(r"!important", strip_css_comments(f.read_text(encoding="utf-8"))[0])) for f in (_ROOT / "standards" / "src" / "styles").glob("*.css"))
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
    errors.extend(
        f"Потерян парный светлый селектор матрицы #/map: {req_sel}"
        for req_sel in REQUIRED_PAIRED_MATRIX_SELECTORS
        if req_sel not in paired_blob
    )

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
    for _p in sorted(_app.rglob("*.js")):
        _t = _p.read_text("utf-8")
        _ev_cnt += len(_pat_ev.findall(_t))
        for _m in _re.findall(r'(?<![a-zA-Z0-9_-])style="([^"${}]+)"', _t):
            _n = _re.sub(r'\s+', ' ', _m.strip().rstrip(';'))
            if _n:
                _st_cnt[_n] += 1
    _dupes = sum(1 for _v in _st_cnt.values() if _v >= 2)
    _require(_ev_cnt == 0, f"Platinum ratchet: inline HTML handlers = {_ev_cnt} (max 0)")
    _require(_dupes <= 0, f"Platinum ratchet: static style= dupes = {_dupes} (max 0)")
    print(f"  [Platinum Ratchet] inline_handlers={_ev_cnt}/0, style_dupes={_dupes}/0 OK")


# === JS_LOGIC_PLATINUM_RATCHET ===
def _check_js_logic_ratchet():
    import re as _re
    from collections import defaultdict as _dd
    _app = _ROOT / "standards" / "src" / "app"
    _css = _ROOT / "standards" / "src" / "styles"
    _locs = _dd(list)
    _dup_class = 0
    _typeof_fn = 0
    _typeof_undef = 0
    _window_assigns = 0
    _var_decls = 0
    _empty_catch = 0
    _raw_inner_html = 0
    _raw_inner_html_outside_core = 0
    _dyn_style = 0
    _max_fn_loc = 0
    _max_fn_name = ""
    _max_file_loc = 0
    _max_file_name = ""
    _v0_legacy = 0
    _machine_names = 0
    _ts_suppress = 0
    _static_style = 0
    _raw_trusted_html_ext = 0
    _render_trusted_html_ext = 0
    _render_trusted_html_outside_router = 0
    _pat_dup_cls = _re.compile(r'<[a-zA-Z0-9_-]+[^>]*\bclass="[^"]*"[^>]*\bclass="[^"]*"')
    _pat_ts_suppress = _re.compile(r"@ts-(?:ignore|expect-error|nocheck)\b")
    _pat_any_style = _re.compile(r'(?<![a-zA-Z0-9_-])style="([^"]*)"')
    _pat_raw_trusted_html = _re.compile(r"\btrustedHtml\s*\(")
    _pat_render_trusted_html = _re.compile(r"\brenderTrustedHtml\s*\(")
    _pat_tf = _re.compile(r"typeof\s+[A-Za-z_$][A-Za-z0-9_$]*\s*===\s*['\"]function['\"]")
    _pat_tu = _re.compile(r"typeof\s+[A-Za-z_$][A-Za-z0-9_$]*\s*!==\s*['\"]undefined['\"]")
    _pat_win = _re.compile(r"\bwindow\.[A-Za-z_$][A-Za-z0-9_$]*\s*=(?!=)")
    _pat_var = _re.compile(r"(?<![.\w$])var\s+[A-Za-z_$]")
    _pat_ecatch = _re.compile(r"catch\s*(?:\([^)]*\))?\s*\{\s*\}")
    _pat_ihtml = _re.compile(r"\.innerHTML\s*=")
    _pat_dstyle = _re.compile(r'(?<![a-zA-Z0-9_-])style="[^"]*\$\{[^"]*"')
    _pat_fn_hdr = _re.compile(r"(?m)^[ \t]*(?:export[ \t]+)?(?:async[ \t]+)?function[ \t]+([A-Za-z_$][A-Za-z0-9_$]*)[ \t]*\(")
    _pat_v0_legacy = _re.compile(r"\b(?:_v[0-9]+_[A-Za-z0-9_]+|_orig[A-Z][A-Za-z0-9_]*)\b")
    _pat_machine_name = _re.compile(r"\b(?:handleClickGroup\d+|init_[a-z_]+_\d+)\b")

    def _measure_max_fn_loc(src: str, fname: str) -> tuple[int, str]:
        best_loc, best_name = 0, ""
        for m in _pat_fn_hdr.finditer(src):
            start_line = src.count("\n", 0, m.start())
            p = m.end() - 1
            pdepth = 0
            while p < len(src):
                ch = src[p]
                if ch == "(":
                    pdepth += 1
                elif ch == ")":
                    pdepth -= 1
                    if pdepth == 0:
                        break
                p += 1
            brace_pos = src.find("{", p)
            if brace_pos == -1:
                continue
            depth = 0
            i = brace_pos
            n = len(src)
            in_s = in_d = in_lc = in_bc = in_rx = in_rxc = esc = False
            rx_ok = True
            tpl_stack: list[int] = []  # глубина '{' внутри каждого активного ${...}
            in_tpl = False
            while i < n:
                c = src[i]
                nxt = src[i + 1] if i + 1 < n else ""
                if in_lc:
                    if c == "\n":
                        in_lc = False
                    i += 1
                    continue
                if in_bc:
                    if c == "*" and nxt == "/":
                        in_bc = False
                        i += 2
                        continue
                    i += 1
                    continue
                if in_rx:
                    if esc:
                        esc = False
                    elif c == "\\":
                        esc = True
                    elif c == "[":
                        in_rxc = True
                    elif c == "]":
                        in_rxc = False
                    elif c == "/" and not in_rxc:
                        in_rx = False
                        rx_ok = False
                    i += 1
                    continue
                if in_s:
                    if esc:
                        esc = False
                    elif c == "\\":
                        esc = True
                    elif c == "'":
                        in_s = False
                        rx_ok = False
                    i += 1
                    continue
                if in_d:
                    if esc:
                        esc = False
                    elif c == "\\":
                        esc = True
                    elif c == '"':
                        in_d = False
                        rx_ok = False
                    i += 1
                    continue
                if in_tpl:
                    if esc:
                        esc = False
                    elif c == "\\":
                        esc = True
                    elif c == "`":
                        in_tpl = False
                        rx_ok = False
                    elif c == "$" and nxt == "{":
                        tpl_stack.append(depth)
                        depth += 1
                        in_tpl = False
                        rx_ok = True
                        i += 2
                        continue
                    i += 1
                    continue
                if c == "/" and nxt == "/":
                    in_lc = True
                    i += 2
                    continue
                if c == "/" and nxt == "*":
                    in_bc = True
                    i += 2
                    continue
                if c == "'":
                    in_s = True
                elif c == '"':
                    in_d = True
                elif c == "`":
                    in_tpl = True
                elif c == "/" and rx_ok:
                    in_rx = True
                elif c == "{":
                    depth += 1
                    rx_ok = True
                elif c == "}":
                    depth -= 1
                    if tpl_stack and depth == tpl_stack[-1]:
                        tpl_stack.pop()
                        in_tpl = True
                    else:
                        rx_ok = False
                        if depth == 0:
                            end_line = src.count("\n", 0, i)
                            loc = end_line - start_line + 1
                            if loc > best_loc:
                                best_loc = loc
                                best_name = f"{fname}:{m.group(1)}"
                            break
                elif c in "=(:,;!&|?+-*%^~<>[":
                    rx_ok = True
                elif not c.isspace():
                    if c.isalnum() or c in "_$":
                        tail = src[max(0, i - 8):i + 1]
                        rx_ok = bool(_re.search(r"\b(?:return|typeof|delete|void|throw|case|in|of|else|await|yield)$", tail))
                    else:
                        rx_ok = False
                i += 1
        return best_loc, best_name

    for _p in sorted(_app.rglob("*.js")):
        _t = _p.read_text("utf-8")
        _rel = str(_p.relative_to(_app)).replace("\\", "/")
        _no_cmt = _re.sub(r"(?m)/\*[\s\S]*?\*/|(?<!:)//[^\n]*$", "", _t)
        for _m in _pat_fn_hdr.finditer(_t):
            _locs[_m.group(1)].append(_rel)
        _typeof_fn += len(_pat_tf.findall(_no_cmt))
        _typeof_undef += len(_pat_tu.findall(_no_cmt))
        _window_assigns += len(_pat_win.findall(_no_cmt))
        _var_decls += len(_pat_var.findall(_no_cmt))
        _empty_catch += len(_pat_ecatch.findall(_no_cmt))
        _ih_cnt = len(_pat_ihtml.findall(_no_cmt))
        _raw_inner_html += _ih_cnt
        if _rel != "core/html.js":
            _raw_inner_html_outside_core += _ih_cnt
        _dyn_style += len(_pat_dstyle.findall(_t))
        for _sm in _pat_any_style.finditer(_t):
            if "${" not in _sm.group(1):
                _static_style += 1
        if _rel != "core/html.js":
            _raw_trusted_html_ext += len(_pat_raw_trusted_html.findall(_no_cmt))
            _rth_cnt = len(_pat_render_trusted_html.findall(_no_cmt))
            _render_trusted_html_ext += _rth_cnt
            if _rel != "views/router.js":
                _render_trusted_html_outside_router += _rth_cnt
        _v0_legacy += len(_pat_v0_legacy.findall(_no_cmt))
        _machine_names += len(_pat_machine_name.findall(_no_cmt))
        _ts_suppress += len(_pat_ts_suppress.findall(_t))
        _file_loc = len(_t.splitlines())
        if _file_loc > _max_file_loc:
            _max_file_loc, _max_file_name = _file_loc, _rel
        _floc, _fname = _measure_max_fn_loc(_t, _rel)
        if _floc > _max_fn_loc:
            _max_fn_loc, _max_fn_name = _floc, _fname
        for _ln in _t.splitlines():
            if _pat_dup_cls.search(_ln) and "includes('class=" not in _ln and "startsWith(" not in _ln:
                _dup_class += 1
    _dup = sum(1 for _v in _locs.values() if len(_v) >= 2)

    # Elite CSS Design-System Tier-S ratchets (strict zeros)
    _broken_root = 0
    _raw_rgba = 0
    _raw_hex = 0
    _u_d_classes = 0
    _magic_zindex = 0
    _width_media = set()
    _sel_files = _dd(set)

    _pat_prot = _re.compile(
        r'/\*[\s\S]*?\*/|url\([^)]*\)'
        r'|(?:^|[\n}])\s*(?::root(?:\[data-theme=["\'][^"\']+["\']\]|:not\(\[data-theme=["\'][^"\']+["\']\]\)|,\s*(?::root|html)(?:\[[^\]]+\])?)*)\s*\{[^}]*\}'
        r'|--[a-zA-Z0-9_-]+\s*:[^;{}]+;'
    )
    _pat_raw_rgba = _re.compile(r'rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,')
    _pat_hex_val = _re.compile(r':[^;{}]*#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
    _pat_ud = _re.compile(r'\bu-d-[a-f0-9]{6}\b')
    _pat_z = _re.compile(r'z-index\s*:\s*([^;}\n]+)')
    _pat_media = _re.compile(r'@media\s*([^{]+)\{')

    def _split_top_sels(hdr: str) -> list[str]:
        parts, buf, pdepth = [], [], 0
        for ch in hdr:
            if ch == '(':
                pdepth += 1
            elif ch == ')':
                pdepth = max(0, pdepth - 1)
            elif ch == ',' and pdepth == 0:
                s = _re.sub(r'\s+', ' ', ''.join(buf).strip())
                if s:
                    parts.append(s)
                buf = []
                continue
            buf.append(ch)
        s = _re.sub(r'\s+', ' ', ''.join(buf).strip())
        if s:
            parts.append(s)
        return parts

    for _p in sorted(_css.glob("*.css")):
        _raw = _p.read_text("utf-8")
        _clean = _re.sub(r'/\*[\s\S]*?\*/', '', _raw)
        _broken_root += len(_re.findall(r'\bhtml[^\s,{]*\s+:root\b', _clean))
        _stripped = _pat_prot.sub('', _raw)
        _raw_rgba += len(_pat_raw_rgba.findall(_stripped))
        _raw_hex += len(_pat_hex_val.findall(_stripped))
        _u_d_classes += len(_pat_ud.findall(_clean))
        for _zm in _pat_z.finditer(_clean):
            _zv = _zm.group(1).strip().replace('!important', '').strip()
            if _zv not in ('auto', 'inherit', 'initial', 'unset') and not (
                _zv.startswith('var(--z-') or bool(_re.match(r'^calc\(\s*var\(--z-[a-z0-9-]+\)', _zv))
            ):
                _magic_zindex += 1
        for _mm in _pat_media.finditer(_clean):
            _mq = _re.sub(r'\s+', ' ', _mm.group(1).strip())
            if 'width' in _mq:
                _width_media.add(_mq)
        # Top-level (non-media) selectors across files
        _depth, _buf = 0, []
        for _ch in _clean:
            if _ch == '{':
                if _depth == 0:
                    _sel = _re.sub(r'\s+', ' ', ''.join(_buf).strip())
                    if _sel and not _sel.startswith('@'):
                        for _sp in _split_top_sels(_sel):
                            _sel_files[_sp].add(_p.name)
                _buf = []
                _depth += 1
            elif _ch == '}':
                _depth = max(0, _depth - 1)
                _buf = []
            elif _depth == 0:
                _buf.append(_ch)

    _pat_any = _re.compile(r"\{any\b|any\[\]|Record<string,\s*any>")
    _explicit_any = 0
    for _p in sorted(_app.rglob("*.js")):
        _js_text = _p.read_text("utf-8")
        _u_d_classes += len(_pat_ud.findall(_js_text))
        _explicit_any += len(_pat_any.findall(_js_text))

    _cross_file_sels = sum(1 for _fs in _sel_files.values() if len(_fs) > 1)

    # Strict DAG & Layer Dependency Guard (core -> domain -> ui -> views -> events -> root)
    _layer_order = {"core": 0, "domain": 1, "ui": 2, "views": 3, "events": 4, "": 5}
    _pat_imp = _re.compile(r"""(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]""", _re.MULTILINE | _re.DOTALL)
    _app_rels = sorted(str(_p.relative_to(_app)).replace("\\", "/") for _p in _app.rglob("*.js"))
    _app_rel_set = set(_app_rels)
    _adj = _dd(set)
    _layer_violation_list = []

    def _get_layer(rel_path: str) -> str:
        parts = rel_path.split("/")
        return parts[0] if len(parts) > 1 else ""

    _pat_dyn_imp = _re.compile(r"""\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)""")
    for _rel in _app_rels:
        _src_nc = _re.sub(r"(?m)/\*[\s\S]*?\*/|(?<!:)//[^\n]*$", "", (_app / _rel).read_text("utf-8"))
        _src_dir = os.path.dirname(_rel)
        _sl = _get_layer(_rel)
        _so = _layer_order.get(_sl, 99)
        _imp_specs = [m.group(1) for m in _pat_imp.finditer(_src_nc)]
        _imp_specs.extend(m.group(1) for m in _pat_dyn_imp.finditer(_src_nc))
        for _spec in _imp_specs:
            if not _spec.startswith("."):
                continue
            _dst = os.path.normpath(os.path.join(_src_dir, _spec)).replace("\\", "/")
            if not _dst.endswith(".js"):
                _dst += ".js"
            if _dst not in _app_rel_set:
                continue
            _adj[_rel].add(_dst)
            _dl = _get_layer(_dst)
            _do = _layer_order.get(_dl, 99)
            if _dl != _sl and _so < _do:
                _layer_violation_list.append(f"{_rel} -> {_dst} ({_sl}->{_dl})")

    _tarjan_idx = [0]
    _tarjan_stack = []
    _tarjan_on_stack = set()
    _tarjan_indices = {}
    _tarjan_lowlink = {}
    _cyclic_sccs = []

    def _tarjan_sc(v: str) -> None:
        _tarjan_indices[v] = _tarjan_idx[0]
        _tarjan_lowlink[v] = _tarjan_idx[0]
        _tarjan_idx[0] += 1
        _tarjan_stack.append(v)
        _tarjan_on_stack.add(v)
        for w in _adj[v]:
            if w not in _tarjan_indices:
                _tarjan_sc(w)
                _tarjan_lowlink[v] = min(_tarjan_lowlink[v], _tarjan_lowlink[w])
            elif w in _tarjan_on_stack:
                _tarjan_lowlink[v] = min(_tarjan_lowlink[v], _tarjan_indices[w])
        if _tarjan_lowlink[v] == _tarjan_indices[v]:
            comp = []
            while True:
                w = _tarjan_stack.pop()
                _tarjan_on_stack.remove(w)
                comp.append(w)
                if w == v:
                    break
            if len(comp) > 1 or v in _adj[v]:
                _cyclic_sccs.append(sorted(comp))

    for _rel in _app_rels:
        if _rel not in _tarjan_indices:
            _tarjan_sc(_rel)

    _layer_violations = len(_layer_violation_list)
    _dag_cycles = len(_cyclic_sccs)

    _require(_dup <= 0, f"JS ratchet: duplicate function decls = {_dup} (max 0)")
    _require(_dup_class == 0, f"HTML template ratchet: duplicate class= on single tag = {_dup_class} (max 0)")
    _require(_typeof_fn == 0, f"JS ratchet: typeof === 'function' guards = {_typeof_fn} (max 0)")
    _require(_typeof_undef <= 15, f"JS ratchet: typeof !== 'undefined' guards = {_typeof_undef} (max 15)")
    _require(_window_assigns <= 15, f"JS ratchet: window.* = assigns = {_window_assigns} (max 15)")
    _require(_var_decls == 0, f"JS ratchet: var declarations = {_var_decls} (max 0)")
    _require(_empty_catch == 0, f"JS ratchet: empty catch blocks = {_empty_catch} (max 0)")
    _require(
        _raw_inner_html <= 2 and _raw_inner_html_outside_core == 0,
        f"JS ratchet: raw .innerHTML = {_raw_inner_html} (outside core/html.js: {_raw_inner_html_outside_core}, max 2 / 0)",
    )
    _require(_static_style == 0, f'JS ratchet: static inline style="..." = {_static_style} (max 0)')
    _require(_dyn_style <= 25, f"JS ratchet: dynamic inline style=${{...}} = {_dyn_style} (max 25)")
    _require(_raw_trusted_html_ext <= 4, f"JS XSS ratchet: raw trustedHtml() outside core/html.js = {_raw_trusted_html_ext} (max 4)")
    _require(
        _render_trusted_html_ext == 0 and _render_trusted_html_outside_router == 0,
        f"JS XSS ratchet: renderTrustedHtml() = {_render_trusted_html_ext} "
        f"(outside views/router.js: {_render_trusted_html_outside_router}, max 0 / 0)",
    )
    _require(_max_fn_loc <= 150, f"JS ratchet: max function LOC = {_max_fn_loc} in {_max_fn_name} (max 150)")
    _require(_max_file_loc <= 700, f"JS ratchet: max file LOC = {_max_file_loc} in {_max_file_name} (max 700)")
    _require(_v0_legacy == 0, f"JS ratchet: legacy _vN_/_orig wrappers = {_v0_legacy} (max 0)")
    _require(_machine_names == 0, f"JS ratchet: machine-named handleClickGroup/init_* = {_machine_names} (max 0)")
    _require(_ts_suppress == 0, f"JS TS ratchet: @ts-ignore/@ts-expect-error/@ts-nocheck = {_ts_suppress} (max 0)")
    _require(_explicit_any <= 705, f"JS TS ratchet: explicit any = {_explicit_any} (max 705)")
    _require(_layer_violations == 0, f"JS DAG ratchet: backward layer imports = {_layer_violations} ({_layer_violation_list[:5]}, max 0)")
    _require(_dag_cycles == 0, f"JS DAG ratchet: cyclic SCCs = {_dag_cycles} ({_cyclic_sccs[:3]}, max 0)")
    _require(_broken_root == 0, f"CSS ratchet: broken html+:root selectors = {_broken_root} (max 0)")
    _require(_raw_rgba == 0, f"CSS token ratchet: raw rgba(R,G,B,A) outside tokens = {_raw_rgba} (max 0)")
    _require(_raw_hex == 0, f"CSS token ratchet: raw #hex outside tokens = {_raw_hex} (max 0)")
    _require(_u_d_classes == 0, f"CSS utility ratchet: legacy .u-d-xxxxxx classes = {_u_d_classes} (max 0)")
    _require(_magic_zindex == 0, f"CSS z-index ratchet: raw numeric z-index = {_magic_zindex} (max 0)")
    _require(_cross_file_sels == 0, f"CSS DRY ratchet: cross-file duplicate selectors = {_cross_file_sels} (max 0)")
    _require(len(_width_media) <= 4, f"CSS breakpoint ratchet: unique width @media = {len(_width_media)} ({sorted(_width_media)}, max 4)")
    print(
        f"  [Elite DRY Ratchet] dup_fn={_dup}/0, dup_class={_dup_class}/0, "
        f"dag_cycles={_dag_cycles}/0, layer_violations={_layer_violations}/0, "
        f"max_fn_loc={_max_fn_loc}/150, max_file_loc={_max_file_loc}/700, "
        f"v0_legacy={_v0_legacy}/0, machine_names={_machine_names}/0, ts_suppress={_ts_suppress}/0, explicit_any={_explicit_any}/705, "
        f"win={_window_assigns}/15, var={_var_decls}/0, "
        f"empty_catch={_empty_catch}/0, innerHTML={_raw_inner_html}/2, "
        f"typeof_fn={_typeof_fn}/0, typeof_undef={_typeof_undef}/15, static_style={_static_style}/0, "
        f"dyn_style={_dyn_style}/25, trusted_html={_raw_trusted_html_ext}/4, "
        f"render_trusted={_render_trusted_html_ext}/0, "
        f"broken_root={_broken_root}/0, raw_rgba={_raw_rgba}/0, raw_hex={_raw_hex}/0, "
        f"u_d={_u_d_classes}/0, magic_z={_magic_zindex}/0, cross_file_sels={_cross_file_sels}/0, "
        f"width_media={len(_width_media)}/4 OK"
    )


def _check_shell_scripts_ratchet() -> None:
    targets = [
        _ROOT / "standards" / "src" / "head.js",
        _ROOT / "standards" / "src" / "tail.js",
        _ROOT / "sw.js",
    ]
    var_total = 0
    empty_catch_total = 0
    for path in targets:
        if not path.is_file():
            continue
        text = path.read_text(encoding="utf-8")
        cleaned = re.sub(r"(?m)/\*[\s\S]*?\*/|(?<!:)//.*", "", text)
        var_total += len(re.findall(r"(?<![.\w$])var\s+[A-Za-z_$]", cleaned))
        empty_catch_total += len(re.findall(r"catch\s*(?:\([^)]*\))?\s*\{\s*\}", cleaned))
    _require(var_total == 0, f"Shell JS ratchet (head/tail/sw): var declarations = {var_total} (max 0)")
    _require(empty_catch_total == 0, f"Shell JS ratchet (head/tail/sw): empty catch blocks = {empty_catch_total} (max 0)")
    tpl_path = _ROOT / "standards" / "src" / "template.html"
    if tpl_path.is_file():
        tpl_styles = len(re.findall(r'(?<![a-zA-Z0-9_-])style="[^"]*"', tpl_path.read_text(encoding="utf-8")))
        _require(tpl_styles == 0, f"Template HTML ratchet: static style= attributes = {tpl_styles} (max 0)")


def _check_dom_bypasses_and_prohibited_terms() -> None:
    app_dir = _ROOT / "standards" / "src" / "app"
    css_dir = _ROOT / "standards" / "src" / "styles"
    pat_bypass = re.compile(
        r"\.outerHTML\s*=|\binsertAdjacentHTML\s*\(|\bdocument\.write\s*\(|\bcreateContextualFragment\s*\(|\bsetAttribute\s*\(\s*['\"]on[a-z]+"
    )
    pat_css_text = re.compile(r"\.style\.cssText\s*=")
    pat_js_imp = re.compile(r"!important|\bsetProperty\s*\([^)]*['\"]important['\"]")
    pat_coddy = re.compile(r"coddy|кодди", re.I)
    pat_d3 = re.compile(r"(?<![a-zA-Z0-9_-])3d\b|3д", re.I)
    bypasses = 0
    css_text_hits = 0
    js_imp_hits = 0
    prohibited = 0
    for path in sorted(app_dir.rglob("*.js")):
        text = path.read_text(encoding="utf-8")
        no_cmt = re.sub(r"(?m)/\*[\s\S]*?\*/|(?<!:)//[^\n]*$", "", text)
        bypasses += len(pat_bypass.findall(no_cmt))
        css_text_hits += len(pat_css_text.findall(no_cmt))
        js_imp_hits += len(pat_js_imp.findall(no_cmt))
        scrubbed = re.sub(r"preserve-3d", "", text, flags=re.I)
        prohibited += len(pat_coddy.findall(scrubbed)) + len(pat_d3.findall(scrubbed))
    shell_targets = [
        *sorted(css_dir.glob("*.css")),
        _ROOT / "standards" / "src" / "template.html",
        _ROOT / "standards" / "src" / "head.js",
        _ROOT / "standards" / "src" / "tail.js",
    ]
    for path in shell_targets:
        if not path.is_file():
            continue
        text = path.read_text(encoding="utf-8")
        scrubbed = re.sub(r"preserve-3d", "", text, flags=re.I)
        prohibited += len(pat_coddy.findall(scrubbed)) + len(pat_d3.findall(scrubbed))
    _require(
        bypasses == 0,
        f"DOM XSS bypass ratchet: outerHTML/insertAdjacentHTML/document.write/setAttribute(on*) = {bypasses} (max 0)",
    )
    _require(css_text_hits <= 4, f"JS style.cssText ratchet = {css_text_hits} (max 4)")
    _require(js_imp_hits <= 3, f"JS !important ratchet = {js_imp_hits} (max 3)")
    _require(prohibited == 0, f"Prohibited terms ratchet (app/css/shell): coddy/3d = {prohibited} (max 0)")


def _check_public_bridge_window_count() -> None:
    bridge = _ROOT / "standards" / "src" / "app" / "public_bridge.js"
    if not bridge.is_file():
        return
    text = bridge.read_text(encoding="utf-8")
    m = re.search(r"Object\.assign\(\s*window\s*,\s*\{([\s\S]*?)\}\s*\)", text)
    assign_keys = 0
    if m:
        body = m.group(1)
        assign_keys = len(re.findall(r"^\s*[A-Za-z_$][\w$]*\s*(?::|,)", body, flags=re.M))
    dm = re.search(r"Object\.defineProperties\(\s*window\s*,\s*\{([\s\S]*?)\}\s*\)", text)
    def_props = 0
    if dm:
        def_props = len(re.findall(r"^\s{4}[A-Za-z_$][\w$]*\s*:\s*\{", dm.group(1), flags=re.M))
    total = assign_keys + def_props
    _require(total <= 15, f"Public bridge ratchet: window globals = {total} (assign={assign_keys}, defineProps={def_props}, max 15)")
    print(f"  [Shell & Bridge Ratchet] shell_var=0/0, shell_empty_catch=0/0, bridge_globals={total}/15 OK")


def _check_sw_precache_startup_files() -> None:
    manifest_path = _ROOT / "data" / "content" / "tracks" / "manifest.json"
    sw_path = _ROOT / "sw.js"
    if not manifest_path.is_file() or not sw_path.is_file():
        return
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    startup_files = (manifest.get("appBundle") or {}).get("startupFiles") or []
    sw_text = sw_path.read_text(encoding="utf-8")
    missing_in_sw = []
    missing_on_disk = []
    for fname in startup_files:
        asset_rel = f"data/content/tracks/{fname}"
        if f"'{asset_rel}'" not in sw_text and f'"{asset_rel}"' not in sw_text:
            missing_in_sw.append(fname)
        if not (_ROOT / asset_rel).is_file():
            missing_on_disk.append(fname)
    if missing_in_sw:
        raise SystemExit(f"SW precache ratchet: startupFiles отсутствуют в sw.js: {missing_in_sw}")
    if missing_on_disk:
        raise SystemExit(f"SW precache ratchet: startupFiles отсутствуют на диске: {missing_on_disk}")


if __name__ == "__main__":
    _check_platinum_ratchets()
    _check_js_logic_ratchet()
    _check_shell_scripts_ratchet()
    _check_public_bridge_window_count()
    _check_sw_precache_startup_files()
    _check_dom_bypasses_and_prohibited_terms()
    sys.exit(run_checks())
