#!/usr/bin/env python3
"""
scripts/assemble_standards.py

Детерминированный сборщик модульных исходников standards/src/
в канонический эталон standards/standards.html (с сохранением точных байтов LF/CRLF).
Поддерживает сборку ES-модулей через esbuild (standards/src/app/index.js).
"""

from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any

_HERE = Path(__file__).resolve().parent
_ROOT = _HERE.parent

TRACK_EXPORTS: list[tuple[str, str, str]] = [
    ("hr", "HR_MASTERY", "hr_mastery.js"),
    ("python", "PY_MASTERY", "py_mastery.js"),
    ("web", "WEB_MASTERY", "web_mastery.js"),
    ("backend", "BACKEND_MASTERY", "backend_mastery.js"),
    ("algorithms", "ALGO_MASTERY", "algo_mastery.js"),
    ("databases", "DB_MASTERY", "db_mastery.js"),
    ("architecture", "ARCH_MASTERY", "arch_mastery.js"),
    ("infra", "INFRA_MASTERY", "infra_mastery.js"),
    ("extra", "EXTRA_LESSONS", "extra_lessons.js"),
]

DATA_VARS: list[tuple[str, str]] = [
    (var_name, filename) for _, var_name, filename in TRACK_EXPORTS
]

LAZY_CHUNK_IDS: tuple[str, ...] = (
    "tech_interview",
    "hr_screening",
    "boss_tasks",
    "curriculum",
    "py_runtime",
)


def _read_utf8_raw(path: Path) -> str:
    return path.read_bytes().decode("utf-8")


def _write_if_changed(path: Path, raw_bytes: bytes) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.is_file() and path.read_bytes() == raw_bytes:
        return False
    tmp_path = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    last_err: OSError | None = None
    for attempt in range(4):
        try:
            tmp_path.write_bytes(raw_bytes)
            os.replace(tmp_path, path)
            return True
        except OSError as exc:
            last_err = exc
            if tmp_path.exists():
                with contextlib.suppress(OSError):
                    tmp_path.unlink()
            time.sleep(0.15 * (attempt + 1))
    if last_err is not None:
        raise last_err
    return True


def _parse_const_json_js(path: Path, var_name: str) -> dict[str, Any]:
    raw = _read_utf8_raw(path).strip()
    prefix = f"const {var_name} ="
    if not raw.startswith(prefix):
        raise RuntimeError(f"Файл {path.name} должен начинаться с `{prefix}`")
    body = raw[len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1].strip()
    parsed = json.loads(body)
    if not isinstance(parsed, dict):
        raise RuntimeError(f"Ожидался JSON-объект в {path.name}")
    return parsed


def _build_track_catalog_entry(track_id: str, obj: dict[str, Any]) -> dict[str, Any]:
    if track_id == "extra":
        return {"lessonIds": list(obj.keys())}

    note_meta: dict[str, dict[str, Any]] = {}
    for k_id, note in (obj.get("notes") or {}).items():
        if isinstance(note, dict):
            note_meta[k_id] = {
                "id": note.get("id", k_id),
                "title": note.get("title", ""),
                "stepCount": len(note.get("steps") or []),
            }

    deck_meta: dict[str, dict[str, Any]] = {}
    for f_id, deck in (obj.get("decks") or {}).items():
        if isinstance(deck, dict):
            deck_meta[f_id] = {
                "id": deck.get("id", f_id),
                "title": deck.get("title", ""),
                "cardCount": len(deck.get("cards") or []),
            }

    unit_test_counts: dict[str, int] = {}
    for u_id, ut in (obj.get("unitTests") or {}).items():
        if isinstance(ut, list):
            unit_test_counts[u_id] = len(ut)
        elif isinstance(ut, dict):
            unit_test_counts[u_id] = len(ut.get("questions") or [])

    return {
        "units": obj.get("units") or [],
        "noteMeta": note_meta,
        "deckMeta": deck_meta,
        "unitTestCounts": unit_test_counts,
    }


def _export_lazy_chunks(
    base: Path, out_dir: Path | None = None
) -> tuple[dict[str, dict[str, Any]], dict[str, Any]]:
    script = base / "scripts" / "export_lazy_chunks.mjs"
    if not script.is_file():
        raise RuntimeError(f"Не найден экспортёр ленивых чанков: {script}")
    node_bin = shutil.which("node")
    if not node_bin:
        raise RuntimeError("node не найден в PATH для экспорта ленивых чанков.")
    cmd = [node_bin, "--no-warnings", str(script)]
    if out_dir is not None:
        cmd.extend(["--out-dir", str(out_dir)])
    proc = subprocess.run(
        cmd,
        cwd=str(base),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Ошибка экспорта ленивых чанков:\n{proc.stderr}")
    data = json.loads(proc.stdout)
    return data["chunksMeta"], data["curriculumMeta"]


def _resolve_startup_files_from_metafile(
    metafile: dict[str, Any], split_js_files: dict[str, str]
) -> list[str]:
    outputs = metafile.get("outputs") or {}
    by_name: dict[str, dict[str, Any]] = {}
    for out_key, out_entry in outputs.items():
        if isinstance(out_entry, dict):
            by_name[Path(out_key).name] = out_entry

    startup_set: list[str] = []
    visited: set[str] = set()
    queue = ["app.bundle.js"]
    while queue:
        cur = queue.pop(0)
        if cur in visited or cur not in split_js_files:
            continue
        visited.add(cur)
        startup_set.append(cur)
        cur_entry = by_name.get(cur) or {}
        static_imports: list[str] = []
        for imp in cur_entry.get("imports") or []:
            if not isinstance(imp, dict):
                continue
            if imp.get("kind") not in ("import-statement", "require-call"):
                continue
            imp_name = Path(str(imp.get("path") or "")).name
            if imp_name and imp_name not in visited and imp_name in split_js_files:
                static_imports.append(imp_name)
        queue.extend(sorted(set(static_imports)))
    return startup_set


def _build_tracks_meta_in_memory(
    data_dir: Path,
    chunks_meta: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    combined_hasher = hashlib.sha256()
    for cid in LAZY_CHUNK_IDS:
        cmeta = chunks_meta.get(cid) or {}
        combined_hasher.update(f"chunk:{cid}:{cmeta.get('sha256', '')}".encode("ascii"))

    tracks_meta: dict[str, dict[str, Any]] = {}
    for track_id, var_name, filename in TRACK_EXPORTS:
        src_path = data_dir / filename
        obj = _parse_const_json_js(src_path, var_name)
        chunk_bytes = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        chunk_sha = hashlib.sha256(chunk_bytes).hexdigest()[:10]
        combined_hasher.update(f"{track_id}:{chunk_sha}".encode("ascii"))
        meta_entry: dict[str, Any] = {
            "varName": var_name,
            "file": f"{track_id}.json",
            "sha256": chunk_sha,
            "bytes": len(chunk_bytes),
        }
        if track_id == "extra":
            meta_entry["lessonsCount"] = len(obj)
        else:
            meta_entry["unitsCount"] = len(obj.get("units") or [])
            meta_entry["notesCount"] = len(obj.get("notes") or {})
            meta_entry["decksCount"] = len(obj.get("decks") or {})
            meta_entry["unitTestsCount"] = len(obj.get("unitTests") or {})
        tracks_meta[track_id] = meta_entry

    return {
        "version": combined_hasher.hexdigest()[:10],
        "appBundle": {"file": "app.bundle.js", "sha256": "", "bytes": 0, "chunks": [], "startupFiles": []},
        "tracks": tracks_meta,
        "chunks": chunks_meta,
    }


def _export_tracks_and_bundle(
    base: Path,
    data_dir: Path,
    split_js_files: dict[str, str],
    metafile: dict[str, Any],
    chunks_meta: dict[str, dict[str, Any]],
) -> tuple[dict[str, Any], dict[str, Any], list[str]]:
    import gzip

    tracks_dir = base / "data" / "content" / "tracks"
    tracks_dir.mkdir(parents=True, exist_ok=True)

    # Удаляем устаревшие хэшированные JS-чанки и осиротевшие JSON перед записью свежих
    expected_js_names = set(split_js_files.keys())
    for old_js in tracks_dir.glob("chunk-*.js"):
        if old_js.name not in expected_js_names:
            old_js.unlink()

    expected_json_names = {f"{track_id}.json" for track_id, _, _ in TRACK_EXPORTS} | {"manifest.json"}
    for old_json in tracks_dir.glob("*.json"):
        if old_json.name not in expected_json_names:
            old_json.unlink()

    js_chunk_files: list[str] = []
    combined_hasher = hashlib.sha256()
    app_bytes = b""
    app_sha = ""

    for fname in sorted(split_js_files.keys()):
        raw_b = split_js_files[fname].encode("utf-8")
        _write_if_changed(tracks_dir / fname, raw_b)
        fsha = hashlib.sha256(raw_b).hexdigest()[:10]
        combined_hasher.update(f"js:{fname}:{fsha}".encode("ascii"))
        if fname == "app.bundle.js":
            app_bytes = raw_b
            app_sha = fsha
        else:
            js_chunk_files.append(fname)

    # Определяем честный стартовый набор через граф статических импортов в metafile.json esbuild
    startup_files = _resolve_startup_files_from_metafile(metafile, split_js_files)
    startup_bytes = 0
    startup_gzip_bytes = 0
    for sf in startup_files:
        sb = split_js_files[sf].encode("utf-8")
        startup_bytes += len(sb)
        startup_gzip_bytes += len(gzip.compress(sb, compresslevel=6))

    tracks_meta: dict[str, dict[str, Any]] = {}
    catalog_tracks: dict[str, dict[str, Any]] = {}
    extra_lesson_ids: list[str] = []
    for cid in LAZY_CHUNK_IDS:
        cmeta = chunks_meta.get(cid) or {}
        combined_hasher.update(f"chunk:{cid}:{cmeta.get('sha256', '')}".encode("ascii"))

    for track_id, var_name, filename in TRACK_EXPORTS:
        src_path = data_dir / filename
        obj = _parse_const_json_js(src_path, var_name)
        chunk_bytes = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        chunk_file = f"{track_id}.json"
        _write_if_changed(tracks_dir / chunk_file, chunk_bytes)
        chunk_sha = hashlib.sha256(chunk_bytes).hexdigest()[:10]
        combined_hasher.update(f"{track_id}:{chunk_sha}".encode("ascii"))

        meta_entry: dict[str, Any] = {
            "varName": var_name,
            "file": chunk_file,
            "sha256": chunk_sha,
            "bytes": len(chunk_bytes),
        }
        if track_id == "extra":
            meta_entry["lessonsCount"] = len(obj)
            extra_lesson_ids = list(obj.keys())
        else:
            meta_entry["unitsCount"] = len(obj.get("units") or [])
            meta_entry["notesCount"] = len(obj.get("notes") or {})
            meta_entry["decksCount"] = len(obj.get("decks") or {})
            meta_entry["unitTestsCount"] = len(obj.get("unitTests") or {})
            catalog_tracks[track_id] = _build_track_catalog_entry(track_id, obj)
        tracks_meta[track_id] = meta_entry

    version = combined_hasher.hexdigest()[:10]
    catalog = {
        "tracks": catalog_tracks,
        "extraLessonIds": extra_lesson_ids,
    }
    manifest = {
        "version": version,
        "appBundle": {
            "file": "app.bundle.js",
            "sha256": app_sha,
            "bytes": len(app_bytes),
            "chunks": js_chunk_files,
            "startupFiles": startup_files,
            "startupBytes": startup_bytes,
            "startupGzipBytes": startup_gzip_bytes,
        },
        "tracks": tracks_meta,
        "chunks": chunks_meta,
        "catalog": catalog,
    }
    manifest_bytes = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    _write_if_changed(tracks_dir / "manifest.json", manifest_bytes)

    thin_manifest = {
        "version": version,
        "appBundle": manifest["appBundle"],
        "tracks": tracks_meta,
        "chunks": chunks_meta,
    }
    return thin_manifest, catalog, js_chunk_files


def _sync_service_worker(base: Path, version: str, startup_files: list[str] | None = None) -> None:
    sw_path = base / "sw.js"
    if not sw_path.is_file():
        return
    raw = _read_utf8_raw(sw_path)
    # В precache кладём App Shell, манифест треков, точку входа app.bundle.js
    # и все её статические ESM-импорты из manifest.appBundle.startupFiles.
    files = list(startup_files) if startup_files else ["app.bundle.js"]
    if "app.bundle.js" not in files:
        files.insert(0, "app.bundle.js")
    seen: set[str] = set()
    track_assets = ["  'data/content/tracks/manifest.json',"]
    for idx, fname in enumerate(files):
        if fname in seen:
            continue
        seen.add(fname)
        suffix = "," if idx < len(files) - 1 else ""
        track_assets.append(f"  'data/content/tracks/{fname}'{suffix}")
    block = (
        "  // @TRACKS_ASSETS_START\n"
        + "\n".join(track_assets)
        + "\n  // @TRACKS_ASSETS_END"
    )
    updated = re.sub(
        r"const CACHE_NAME = 'academy-pwa-[^']+';",
        f"const CACHE_NAME = 'academy-pwa-v260-{version}';",
        raw,
        count=1,
    )
    if "// @TRACKS_ASSETS_START" in updated and "// @TRACKS_ASSETS_END" in updated:
        updated = re.sub(
            r"[ \t]*// @TRACKS_ASSETS_START[\s\S]*?// @TRACKS_ASSETS_END",
            block,
            updated,
            count=1,
        )
    if updated != raw:
        _write_if_changed(sw_path, updated.encode("utf-8"))


def _build_thin_bootstrap_js(
    thin_manifest: dict[str, Any],
    catalog: dict[str, Any],
    curriculum_meta: dict[str, Any],
) -> str:
    manifest_json = json.dumps(thin_manifest, ensure_ascii=False, separators=(",", ":"))
    catalog_json = json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
    curr_meta_json = json.dumps(curriculum_meta, ensure_ascii=False, separators=(",", ":"))
    return (
        "globalThis.__TRACKS_MODE__ = 'thin';\n"
        f"globalThis.__TRACKS_MANIFEST__ = {manifest_json};\n"
        f"globalThis.__TRACKS_CATALOG__ = {catalog_json};\n"
        f"globalThis.__CURRICULUM_META__ = {curr_meta_json};\n"
        "(function initThinTrackStubs() {\n"
        "  const cat = (globalThis.__TRACKS_CATALOG__ && globalThis.__TRACKS_CATALOG__.tracks) || {};\n"
        "  const m = (globalThis.__TRACKS_MANIFEST__ && globalThis.__TRACKS_MANIFEST__.tracks) || {};\n"
        "  const data = globalThis.__TRACKS_DATA__ || (globalThis.__TRACKS_DATA__ = {});\n"
        "  Object.keys(m).forEach(function (trackId) {\n"
        "    const varName = m[trackId].varName;\n"
        "    if (trackId === 'extra') {\n"
        "      if (!data[varName]) data[varName] = {};\n"
        "      return;\n"
        "    }\n"
        "    const c = cat[trackId] || {};\n"
        "    const notes = {};\n"
        "    const nm = c.noteMeta || {};\n"
        "    Object.keys(nm).forEach(function (k) {\n"
        "      notes[k] = { id: nm[k].id || k, title: nm[k].title || '', stepCount: nm[k].stepCount || 0, steps: [], _stub: true };\n"
        "    });\n"
        "    const decks = {};\n"
        "    const dm = c.deckMeta || {};\n"
        "    Object.keys(dm).forEach(function (f) {\n"
        "      decks[f] = { id: dm[f].id || f, title: dm[f].title || '', cardCount: dm[f].cardCount || 0, cards: [], _stub: true };\n"
        "    });\n"
        "    data[varName] = { units: c.units || [], notes: notes, decks: decks, unitTests: {}, _unitTestCounts: c.unitTestCounts || {}, _loaded: false };\n"
        "  });\n"
        "})();\n"
        "(function loadAcademyAppBundle() {\n"
        "  if (globalThis.__ACADEMY_APP_BOOTED__ || !globalThis.document || !document.head) return;\n"
        "  const m = globalThis.__TRACKS_MANIFEST__ || {};\n"
        "  const b = m.appBundle || { file: 'app.bundle.js', sha256: '' };\n"
        "  const q = b.sha256 ? '?v=' + encodeURIComponent(b.sha256) : '';\n"
        "  const inStd = typeof location === 'object' && /\\/standards\\//i.test(location.pathname || '');\n"
        "  const bases = inStd\n"
        "    ? ['../data/content/tracks/', 'data/content/tracks/']\n"
        "    : ['data/content/tracks/', '../data/content/tracks/'];\n"
        "  const tryLoad = function (idx) {\n"
        "    if (idx >= bases.length) return;\n"
        "    const sc = document.createElement('script');\n"
        "    sc.type = 'module';\n"
        "    sc.src = bases[idx] + b.file + q;\n"
        "    sc.onerror = function () {\n"
        "      try { sc.remove(); } catch (_e) {}\n"
        "      tryLoad(idx + 1);\n"
        "    };\n"
        "    document.head.appendChild(sc);\n"
        "  };\n"
        "  tryLoad(0);\n"
        "})();\n"
    )


def _find_esbuild(base: Path) -> str | None:
    candidates = [
        base / "node_modules" / ".bin" / ("esbuild.cmd" if os.name == "nt" else "esbuild"),
        base / "node_modules" / ".bin" / "esbuild",
    ]
    for cand in candidates:
        if cand.is_file():
            return str(cand)
    return shutil.which("esbuild")


def _minify_css_esbuild(base: Path, raw_css: str, dev: bool = False) -> str:
    if dev:
        return raw_css
    esbuild_bin = _find_esbuild(base)
    if not esbuild_bin:
        return raw_css
    cmd = [
        esbuild_bin,
        '--loader=css',
        '--minify-whitespace',
        '--charset=utf8',
    ]
    proc = subprocess.run(
        cmd,
        cwd=str(base),
        input=raw_css,
        capture_output=True,
        text=True,
        encoding='utf-8',
    )
    if proc.returncode != 0:
        raise RuntimeError(f'Ошибка минификации CSS через esbuild:\n{proc.stderr}')
    return proc.stdout


def _minify_inline_js_esbuild(base: Path, raw_js: str, dev: bool = False) -> str:
    if dev:
        return raw_js
    esbuild_bin = _find_esbuild(base)
    if not esbuild_bin:
        return raw_js
    cmd = [
        esbuild_bin,
        '--loader=js',
        '--minify',
        '--target=es2020',
        '--charset=utf8',
        '--legal-comments=none',
    ]
    proc = subprocess.run(
        cmd,
        cwd=str(base),
        input=raw_js,
        capture_output=True,
        text=True,
        encoding='utf-8',
    )
    if proc.returncode != 0:
        raise RuntimeError(f'Ошибка минификации inline JS через esbuild:\n{proc.stderr}')
    return proc.stdout


def _bundle_app_esbuild(base: Path, entry: Path, dev: bool = False) -> str:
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
    ]
    if dev:
        cmd.extend(["--sourcemap=inline", "--legal-comments=inline"])
    else:
        cmd.extend(["--minify", "--legal-comments=none"])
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


def _bundle_app_esbuild_split(
    base: Path, entry: Path, dev: bool = False
) -> tuple[dict[str, str], dict[str, Any]]:
    esbuild_bin = _find_esbuild(base)
    if not esbuild_bin:
        raise RuntimeError(
            "esbuild не найден (установите зависимости командой `npm install`)."
        )
    with tempfile.TemporaryDirectory(prefix="pba_esbuild_") as tmp_dir:
        out_dir = Path(tmp_dir)
        meta_path = out_dir / "metafile.json"
        cmd = [
            esbuild_bin,
            str(entry),
            "--bundle",
            "--splitting",
            "--format=esm",
            "--target=es2020",
            "--charset=utf8",
            "--entry-names=app.bundle",
            "--chunk-names=chunk-[name]-[hash]",
            f"--metafile={meta_path}",
            f"--outdir={out_dir}",
        ]
        if dev:
            cmd.extend(["--sourcemap=inline", "--legal-comments=inline"])
        else:
            cmd.extend(["--minify", "--legal-comments=none"])
        proc = subprocess.run(
            cmd,
            cwd=str(base),
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        if proc.returncode != 0:
            raise RuntimeError(f"Ошибка сборки esbuild --splitting ({entry}):\n{proc.stderr}")
        out_files: dict[str, str] = {}
        for js_path in sorted(out_dir.glob("*.js")):
            out_files[js_path.name] = _read_utf8_raw(js_path)
        metafile = json.loads(_read_utf8_raw(meta_path)) if meta_path.is_file() else {}
        return out_files, metafile


def assemble(
    root_dir: Path | None = None,
    standalone: bool = False,
    dev: bool = False,
    allow_prebuilt: bool = False,
) -> tuple[bool, str, int]:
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
        if not esbuild_bin:
            if allow_prebuilt and out_path.is_file():
                raw_existing = out_path.read_bytes()
                digest_existing = hashlib.sha256(raw_existing).hexdigest()[:10]
                return True, digest_existing, len(raw_existing)
            raise RuntimeError(
                "esbuild не найден (установите зависимости командой `npm install` "
                "или передайте `--allow-prebuilt` для использования готового standards/standards.html)."
            )

        if standalone:
            # В режиме --standalone не перезаписываем боевые data/content/tracks/*, data/content/chunks/* и sw.js.
            with tempfile.TemporaryDirectory(prefix="pba_standalone_chunks_") as tmp_chunks_dir:
                tmp_chunks_path = Path(tmp_chunks_dir)
                chunks_meta, curriculum_meta = _export_lazy_chunks(base, out_dir=tmp_chunks_path)
                thin_manifest = _build_tracks_meta_in_memory(data_dir, chunks_meta)
                standalone_entry = app_parts_dir / "standalone_entry.js"
                bundled_app = _bundle_app_esbuild(
                    base, standalone_entry if standalone_entry.is_file() else esm_entry, dev=dev
                )
                tracks_chunks = [_read_utf8_raw(data_dir / filename) for _, filename in DATA_VARS]
                lazy_data_entries = [
                    f"{json.dumps(cid)}:{_read_utf8_raw(tmp_chunks_path / f'{cid}.json')}"
                    for cid in LAZY_CHUNK_IDS
                ]
            tracks_export = (
                "globalThis.__TRACKS_MODE__ = 'standalone';\n"
                + "globalThis.__TRACKS_MANIFEST__ = "
                + json.dumps(thin_manifest, ensure_ascii=False, separators=(",", ":"))
                + ";\n"
                + "globalThis.__CURRICULUM_META__ = "
                + json.dumps(curriculum_meta, ensure_ascii=False, separators=(",", ":"))
                + ";\n"
                + "globalThis.__LAZY_CHUNKS_DATA__ = {"
                + ",".join(lazy_data_entries)
                + "};\n"
                + "globalThis.__TRACKS_DATA__ = { "
                + ", ".join(var_name for var_name, _ in DATA_VARS)
                + " };\n"
                + "Object.values(globalThis.__TRACKS_DATA__).forEach(function (t) { if (t && typeof t === 'object') t._loaded = true; });"
            )
            app_js = "\n".join(tracks_chunks) + "\n" + tracks_export + "\n" + bundled_app
        else:
            chunks_meta, curriculum_meta = _export_lazy_chunks(base)
            split_js_files, metafile = _bundle_app_esbuild_split(base, esm_entry, dev=dev)
            thin_manifest, catalog, js_chunk_files = _export_tracks_and_bundle(
                base, data_dir, split_js_files, metafile, chunks_meta
            )
            _sync_service_worker(
                base,
                thin_manifest["version"],
                thin_manifest["appBundle"].get("startupFiles") or js_chunk_files,
            )
            app_js = _build_thin_bootstrap_js(thin_manifest, catalog, curriculum_meta)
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

    styles_css = _minify_css_esbuild(base, styles_css, dev=dev)
    head_js = _minify_inline_js_esbuild(base, _read_utf8_raw(src_dir / 'head.js'), dev=dev)
    tail_js = _minify_inline_js_esbuild(base, _read_utf8_raw(src_dir / 'tail.js'), dev=dev)

    # Экранируем закрывающий тег </script внутри встроенного JS (критично для --standalone)
    safe_app_js = re.sub(r"</(script)", r"<\/\1", app_js, flags=re.IGNORECASE)
    safe_head_js = re.sub(r'</(script)', r'<\/\1', head_js, flags=re.IGNORECASE)
    safe_tail_js = re.sub(r'</(script)', r'<\/\1', tail_js, flags=re.IGNORECASE)

    html = _read_utf8_raw(tpl_path)
    replacements = [
        ("/* @INJECT:HEAD_JS */", safe_head_js),
        ("/* @INJECT:STYLES */", styles_css),
        ("/* @INJECT:APP_JS */", safe_app_js),
        ("/* @INJECT:TAIL_JS */", safe_tail_js),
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
    _write_if_changed(out_path, raw_bytes)
    return True, digest, len(raw_bytes)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Сборщик standards/standards.html и треков из standards/src/")
    parser.add_argument("--standalone", action="store_true", help="Собрать автономный HTML со всеми треками внутри")
    parser.add_argument("--dev", action="store_true", help="Собрать без минификации с inline source maps")
    parser.add_argument("--allow-prebuilt", action="store_true", help="Разрешить готовый standards/standards.html при отсутствии esbuild")
    cli_args = parser.parse_args()
    ok, digest, size = assemble(
        standalone=cli_args.standalone,
        dev=cli_args.dev,
        allow_prebuilt=cli_args.allow_prebuilt,
    )
    if not ok:
        raise SystemExit("standards/src/template.html не найден – сборка пропущена.")
    mode = "standalone" if cli_args.standalone else "thin"
    print(f"✓ Собран standards/standards.html [{mode}] ({size / 1024:.1f} КБ, SHA-256: {digest})")
