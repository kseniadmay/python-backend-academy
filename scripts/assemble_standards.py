#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/assemble_standards.py

Детерминированный сборщик модульных исходников standards/src/
в канонический эталон standards/standards.html (с сохранением точных байтов LF/CRLF).
Поддерживает сборку ES-модулей через esbuild (standards/src/app/index.js).
"""

from __future__ import annotations

import hashlib
import os
import shutil
import subprocess
from pathlib import Path
from typing import Tuple

_HERE = Path(__file__).resolve().parent
_ROOT = _HERE.parent

DATA_VARS: list[tuple[str, str]] = [
    ("HR_MASTERY", "hr_mastery.js"),
    ("PY_MASTERY", "py_mastery.js"),
    ("WEB_MASTERY", "web_mastery.js"),
    ("BACKEND_MASTERY", "backend_mastery.js"),
    ("ALGO_MASTERY", "algo_mastery.js"),
    ("DB_MASTERY", "db_mastery.js"),
    ("ARCH_MASTERY", "arch_mastery.js"),
    ("INFRA_MASTERY", "infra_mastery.js"),
    ("EXTRA_LESSONS", "extra_lessons.js"),
]


def _read_utf8_raw(path: Path) -> str:
    return path.read_bytes().decode("utf-8")


def _find_esbuild(base: Path) -> str | None:
    candidates = [
        base / "node_modules" / ".bin" / ("esbuild.cmd" if os.name == "nt" else "esbuild"),
        base / "node_modules" / ".bin" / "esbuild",
    ]
    for cand in candidates:
        if cand.is_file():
            return str(cand)
    return shutil.which("esbuild")


def _bundle_app_esbuild(base: Path, entry: Path) -> str:
    esbuild_bin = _find_esbuild(base)
    if not esbuild_bin:
        raise RuntimeError(
            "esbuild не найден (установите зависимости командой `npm install`)."
        )
    cmd = [
        esbuild_bin,
        str(entry),
        "--bundle",
        "--format=iife",
        "--target=es2020",
        "--charset=utf8",
        "--legal-comments=inline",
    ]
    proc = subprocess.run(
        cmd,
        cwd=str(base),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Ошибка сборки esbuild ({entry}):\n{proc.stderr}")
    return proc.stdout


def assemble(root_dir: Path | None = None) -> Tuple[bool, str, int]:
    base = root_dir or _ROOT
    src_dir = base / "standards" / "src"
    tpl_path = src_dir / "template.html"
    out_path = base / "standards" / "standards.html"

    if not tpl_path.is_file():
        return False, "", 0

    app_parts_dir = src_dir / "app"
    esm_entry = app_parts_dir / "index.js"
    data_dir = src_dir / "data"

    if esm_entry.is_file():
        esbuild_bin = _find_esbuild(base)
        if not esbuild_bin and out_path.is_file():
            # Безопасный фолбэк для минимального VPS без Node/esbuild:
            # используем уже собранный канонический standards/standards.html из Git.
            raw_existing = out_path.read_bytes()
            digest_existing = hashlib.sha256(raw_existing).hexdigest()[:10]
            return True, digest_existing, len(raw_existing)
        tracks_chunks = [_read_utf8_raw(data_dir / filename) for _, filename in DATA_VARS]
        tracks_export = (
            "globalThis.__TRACKS_DATA__ = { "
            + ", ".join(var_name for var_name, _ in DATA_VARS)
            + " };"
        )
        bundled_app = _bundle_app_esbuild(base, esm_entry)
        app_js = "\n".join(tracks_chunks) + "\n" + tracks_export + "\n" + bundled_app
    elif app_parts_dir.is_dir():
        app_part_files = sorted(
            p for p in app_parts_dir.iterdir() if p.is_file() and p.suffix == ".js"
        )
        if not app_part_files:
            raise RuntimeError(f"Папка {app_parts_dir} пуста – нет *.js частей app.js")
        app_js = "".join(_read_utf8_raw(p) for p in app_part_files)
        for var_name, filename in DATA_VARS:
            marker = f"/* @INJECT:{var_name} */"
            count = app_js.count(marker)
            if count != 1:
                raise RuntimeError(
                    f"Маркер {marker} должен встречаться ровно 1 раз в app.js (найдено: {count})"
                )
            chunk = _read_utf8_raw(data_dir / filename)
            app_js = app_js.replace(marker, chunk, 1)
    else:
        app_js = _read_utf8_raw(src_dir / "app.js")

    css_parts_dir = src_dir / "styles"
    if css_parts_dir.is_dir():
        css_part_files = sorted(
            p for p in css_parts_dir.iterdir() if p.is_file() and p.suffix == ".css"
        )
        if not css_part_files:
            raise RuntimeError(f"Папка {css_parts_dir} пуста – нет *.css частей styles.css")
        styles_css = "".join(_read_utf8_raw(p) for p in css_part_files)
    else:
        styles_css = _read_utf8_raw(src_dir / "styles.css")

    html = _read_utf8_raw(tpl_path)
    replacements = [
        ("/* @INJECT:HEAD_JS */", _read_utf8_raw(src_dir / "head.js")),
        ("/* @INJECT:STYLES */", styles_css),
        ("/* @INJECT:APP_JS */", app_js),
        ("/* @INJECT:TAIL_JS */", _read_utf8_raw(src_dir / "tail.js")),
    ]
    for marker, content in replacements:
        count = html.count(marker)
        if count != 1:
            raise RuntimeError(
                f"Маркер {marker} должен встречаться ровно 1 раз в template.html (найдено: {count})"
            )
        html = html.replace(marker, content, 1)

    raw_bytes = html.encode("utf-8")
    digest = hashlib.sha256(raw_bytes).hexdigest()[:10]
    if not out_path.is_file() or out_path.read_bytes() != raw_bytes:
        out_path.write_bytes(raw_bytes)
    return True, digest, len(raw_bytes)


if __name__ == "__main__":
    ok, digest, size = assemble()
    if not ok:
        raise SystemExit("standards/src/template.html не найден – сборка пропущена.")
    print(f"✓ Собран standards/standards.html ({size / 1024:.1f} КБ, SHA-256: {digest})")
