#!/usr/bin/env python3
"""
scripts/build.py

Единый детерминированный конвейер сборки и верификации платформы Python Backend Academy.
Валидирует схемы, собирает standards/standards.html, синхронизирует academy.html и контролирует инварианты.
"""

import argparse
import gzip
import json
import logging
import sys
import time
from pathlib import Path

# Добавляем пути
_HERE = Path(__file__).resolve().parent
_ROOT = _HERE.parent
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

from assemble_standards import LAZY_CHUNK_IDS, TRACK_EXPORTS  # noqa: E402
from assemble_standards import assemble as assemble_standards_html  # noqa: E402
from sync_etalons import sync_canonical_etalons  # noqa: E402

logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger('builder')

MAX_THIN_SHELL_BYTES = int(1.50 * 1024 * 1024)  # 1.50 МБ
MAX_APP_BUNDLE_BYTES = 800 * 1024  # 800 КБ
MAX_APP_BUNDLE_GZIP_BYTES = 200 * 1024  # 200 КБ gzip
WARN_APP_BUNDLE_GZIP_BYTES = int(MAX_APP_BUNDLE_GZIP_BYTES * 0.85)  # предупреждение при запасе < 15%


def step_validate_schemas() -> bool:
    """[1/3] Валидация канонических данных контента"""
    logger.info('[1/3] Проверка целостности данных в data/content/...')
    content_dir = _ROOT / 'data' / 'content'
    required_files = ['manifest.json', 'notes.json', 'cards.json']

    loaded = {}
    for rf in required_files:
        p = content_dir / rf
        if not p.is_file():
            logger.error('  ❌ Отсутствует обязательный файл: %s', rf)
            return False
        with open(p, encoding='utf-8') as f:
            loaded[rf] = json.load(f)

    tasks_manifest_path = content_dir / 'tasks' / 'manifest.json'
    if not tasks_manifest_path.is_file():
        logger.error('  ❌ Отсутствует манифест задач: data/content/tasks/manifest.json')
        return False
    with open(tasks_manifest_path, encoding='utf-8') as f:
        tasks_manifest = json.load(f)
    total_tasks = 0
    for chunk in tasks_manifest.get('chunks', []):
        chunk_file = content_dir / 'tasks' / str(chunk.get('file', ''))
        if not chunk_file.is_file():
            logger.error('  ❌ Отсутствует чанк задач: %s', chunk_file.name)
            return False
        with open(chunk_file, encoding='utf-8') as f:
            total_tasks += len(json.load(f))

    logger.info(
        '  ✓ Схемы валидны: %d модулей, %d задач (SSOT чанки), %d конспектов, %d колод карточек',
        len(loaded['manifest.json'].get('modules', [])),
        total_tasks,
        len(loaded['notes.json']),
        len(loaded['cards.json'])
    )
    return True


def step_sync_etalons(standalone: bool = False, dev: bool = False, allow_prebuilt: bool = False) -> bool:
    """[2/3] Сборка standards/standards.html, экспорт треков и синхронизация academy.html"""
    mode_label = (
        'STANDALONE (автономный HTML)'
        if standalone
        else ('DEV (без минификации)' if dev else 'THIN APP SHELL (ленивые чанки + minify)')
    )
    logger.info('[2/3] Сборка SPA из standards/src/ [%s]...', mode_label)
    try:
        assembled_ok, assembled_sha, _ = assemble_standards_html(
            _ROOT, standalone=standalone, dev=dev, allow_prebuilt=allow_prebuilt
        )
        if assembled_ok:
            logger.info('  ✓ Собран standards/standards.html из standards/src/ (SHA-256: %s)', assembled_sha)
        is_identical, digest, _ = sync_canonical_etalons(_ROOT)
    except FileNotFoundError:
        logger.error('  ❌ Канонический эталон standards/standards.html не найден')
        return False

    if is_identical:
        logger.info('  ✓ 100%% побайтовая идентичность эталонов подтверждена (SHA-256: %s)', digest)
        return True

    logger.error('  ❌ Ошибка синхронизации эталонов: хэши не совпадают!')
    return False


def step_preflight_checks(standalone: bool = False, dev: bool = False) -> bool:
    """[3/3] Контроль критических инвариантов качества, бюджета App Shell и манифеста треков"""
    logger.info('[3/3] Контроль инвариантов качества, чанков и бюджетов доставки...')
    academy_html = _ROOT / 'academy.html'
    standards_html = _ROOT / 'standards' / 'standards.html'
    if not academy_html.is_file() or not standards_html.is_file():
        logger.error('  ❌ Отсутствует academy.html или standards/standards.html!')
        return False

    raw_bytes = academy_html.read_bytes()
    if len(raw_bytes) == 0:
        logger.error('  ❌ Собранный academy.html пуст!')
        return False

    gzip_bytes = gzip.compress(raw_bytes, compresslevel=6)
    logger.info(
        '  ✓ Размер academy.html: %.2f МБ (%.1f КБ) | gzip: %.1f КБ',
        len(raw_bytes) / (1024 * 1024),
        len(raw_bytes) / 1024,
        len(gzip_bytes) / 1024,
    )

    if not standalone and len(raw_bytes) > MAX_THIN_SHELL_BYTES:
        logger.error(
            '  ❌ Превышен бюджет тонкого App Shell: %d байт > %d байт (1.50 МБ)!',
            len(raw_bytes),
            MAX_THIN_SHELL_BYTES,
        )
        return False

    if standalone:
        logger.info('  ✓ Режим standalone: боевые data/content/tracks/*, chunks/* и sw.js не изменялись.')
        logger.info('  ✓ Все инварианты автономной сборки соблюдены.')
        return True

    tracks_dir = _ROOT / 'data' / 'content' / 'tracks'
    chunks_dir = _ROOT / 'data' / 'content' / 'chunks'
    manifest_path = tracks_dir / 'manifest.json'
    bundle_path = tracks_dir / 'app.bundle.js'
    if not manifest_path.is_file() or not bundle_path.is_file():
        logger.error('  ❌ Отсутствует data/content/tracks/manifest.json или app.bundle.js!')
        return False

    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    app_meta = manifest.get('appBundle') or {}
    js_chunks = app_meta.get('chunks') or []
    startup_files = app_meta.get('startupFiles') or ['app.bundle.js']

    for cf_name in js_chunks:
        if not (tracks_dir / cf_name).is_file():
            logger.error('  ❌ Отсутствует code-split JS-чанк из manifest.json: %s', cf_name)
            return False

    startup_raw_bytes = 0
    startup_gzip_bytes = 0
    for sf_name in startup_files:
        sf_path = tracks_dir / sf_name
        if not sf_path.is_file():
            logger.error('  ❌ Отсутствует стартовый JS-файл: %s', sf_name)
            return False
        raw_part = sf_path.read_bytes()
        startup_raw_bytes += len(raw_part)
        startup_gzip_bytes += len(gzip.compress(raw_part, compresslevel=6))

    if not dev:
        if startup_raw_bytes > MAX_APP_BUNDLE_BYTES:
            logger.error(
                '  ❌ Превышен бюджет стартового JS (%d файлов): %.1f КБ > %.1f КБ!',
                len(startup_files),
                startup_raw_bytes / 1024,
                MAX_APP_BUNDLE_BYTES / 1024,
            )
            return False
        if startup_gzip_bytes > MAX_APP_BUNDLE_GZIP_BYTES:
            logger.error(
                '  ❌ Превышен gzip-бюджет стартового JS (%d файлов): %.1f КБ > %.1f КБ!',
                len(startup_files),
                startup_gzip_bytes / 1024,
                MAX_APP_BUNDLE_GZIP_BYTES / 1024,
            )
            return False
        if startup_gzip_bytes > WARN_APP_BUNDLE_GZIP_BYTES:
            headroom_pct = (MAX_APP_BUNDLE_GZIP_BYTES - startup_gzip_bytes) * 100.0 / MAX_APP_BUNDLE_GZIP_BYTES
            logger.warning(
                '  ⚠ Низкий запас gzip-бюджета стартового JS: %.1f КБ / %.1f КБ (запас %.1f%% < 15%%)',
                startup_gzip_bytes / 1024,
                MAX_APP_BUNDLE_GZIP_BYTES / 1024,
                headroom_pct,
            )

    for track_id, _, _ in TRACK_EXPORTS:
        tf = tracks_dir / f'{track_id}.json'
        if not tf.is_file() or track_id not in manifest.get('tracks', {}):
            logger.error('  ❌ Отсутствует чанк трека или запись в manifest.json: %s', track_id)
            return False

    for chunk_id in LAZY_CHUNK_IDS:
        cf = chunks_dir / f'{chunk_id}.json'
        if not cf.is_file() or chunk_id not in manifest.get('chunks', {}):
            logger.error('  ❌ Отсутствует ленивый чанк или запись в manifest.json: %s', chunk_id)
            return False

    entry_raw = bundle_path.read_bytes()
    logger.info(
        '  ✓ Экспорт валиден: %d треков + %d JSON-чанков + %d JS-чанков | старт JS: %.1f КБ (gzip %.1f КБ, entry %.1f КБ) | manifest v=%s.',
        len(TRACK_EXPORTS),
        len(LAZY_CHUNK_IDS),
        len(js_chunks),
        startup_raw_bytes / 1024,
        startup_gzip_bytes / 1024,
        len(entry_raw) / 1024,
        manifest.get('version', ''),
    )
    logger.info('  ✓ Все инварианты сборки и архитектурные ограничения соблюдены.')
    return True


def run_build(standalone: bool = False, dev: bool = False, allow_prebuilt: bool = False) -> bool:
    start_time = time.time()
    logger.info('========================================================')
    logger.info('   🐍 Python Backend Academy — Мастер-пайплайн сборки   ')
    logger.info('========================================================')

    steps = [
        step_validate_schemas,
        lambda: step_sync_etalons(standalone=standalone, dev=dev, allow_prebuilt=allow_prebuilt),
        lambda: step_preflight_checks(standalone=standalone, dev=dev),
    ]

    for step in steps:
        if not step():
            logger.error('❌ Сборка прервана из-за ошибки на одном из этапов.')
            return False

    elapsed = time.time() - start_time
    logger.info('========================================================')
    logger.info('🎉 Сборка успешно завершена за %.2f сек! (100%% PASS)', elapsed)
    logger.info('========================================================')
    return True


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Мастер-пайплайн сборки Python Backend Academy')
    parser.add_argument(
        '--standalone',
        action='store_true',
        help='Собрать единый автономный academy.html со всеми треками и кодом внутри',
    )
    parser.add_argument(
        '--dev',
        action='store_true',
        help='Собрать без минификации с inline source maps для локальной отладки',
    )
    parser.add_argument(
        '--allow-prebuilt',
        action='store_true',
        help='Разрешить использование готового standards/standards.html при отсутствии esbuild',
    )
    cli_args = parser.parse_args()
    success = run_build(standalone=cli_args.standalone, dev=cli_args.dev, allow_prebuilt=cli_args.allow_prebuilt)
    sys.exit(0 if success else 1)
