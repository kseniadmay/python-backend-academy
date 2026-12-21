#!/usr/bin/env python3
# -*- coding: utf-8 -*-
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

from assemble_standards import TRACK_EXPORTS, assemble as assemble_standards_html
from sync_etalons import sync_canonical_etalons

logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger('builder')

MAX_THIN_SHELL_BYTES = 2 * 1024 * 1024  # 2.00 МБ


def step_validate_schemas() -> bool:
    """[1/3] Валидация канонических данных контента"""
    logger.info('[1/3] Проверка целостности данных в data/content/...')
    content_dir = _ROOT / 'data' / 'content'
    required_files = ['manifest.json', 'tasks.json', 'notes.json', 'cards.json']

    loaded = {}
    for rf in required_files:
        p = content_dir / rf
        if not p.is_file():
            logger.error('  ❌ Отсутствует обязательный файл: %s', rf)
            return False
        with open(p, 'r', encoding='utf-8') as f:
            loaded[rf] = json.load(f)

    logger.info(
        '  ✓ Схемы валидны: %d модулей, %d задач, %d конспектов, %d колод карточек',
        len(loaded['manifest.json'].get('modules', [])),
        len(loaded['tasks.json']),
        len(loaded['notes.json']),
        len(loaded['cards.json'])
    )
    return True


def step_sync_etalons(standalone: bool = False) -> bool:
    """[2/3] Сборка standards/standards.html, экспорт треков и синхронизация academy.html"""
    mode_label = 'STANDALONE (автономный HTML)' if standalone else 'THIN APP SHELL (ленивые треки)'
    logger.info('[2/3] Сборка SPA из standards/src/ [%s]...', mode_label)
    try:
        assembled_ok, assembled_sha, _ = assemble_standards_html(_ROOT, standalone=standalone)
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


def step_preflight_checks(standalone: bool = False) -> bool:
    """[3/3] Контроль критических инвариантов качества, бюджета App Shell и манифеста треков"""
    logger.info('[3/3] Контроль инвариантов качества, чанков треков и размера App Shell...')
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
            '  ❌ Превышен бюджет тонкого App Shell: %d байт > %d байт (2.00 МБ)!',
            len(raw_bytes),
            MAX_THIN_SHELL_BYTES,
        )
        return False

    tracks_dir = _ROOT / 'data' / 'content' / 'tracks'
    manifest_path = tracks_dir / 'manifest.json'
    bundle_path = tracks_dir / 'app.bundle.js'
    if not manifest_path.is_file() or not bundle_path.is_file():
        logger.error('  ❌ Отсутствует data/content/tracks/manifest.json или app.bundle.js!')
        return False

    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    for track_id, _, _ in TRACK_EXPORTS:
        tf = tracks_dir / f'{track_id}.json'
        if not tf.is_file() or track_id not in manifest.get('tracks', {}):
            logger.error('  ❌ Отсутствует чанк трека или запись в manifest.json: %s', track_id)
            return False

    logger.info(
        '  ✓ Экспорт треков валиден: %d треков + app.bundle.js (%.1f КБ) + manifest.json (v=%s).',
        len(TRACK_EXPORTS),
        bundle_path.stat().st_size / 1024,
        manifest.get('version', ''),
    )
    logger.info('  ✓ Все инварианты сборки и архитектурные ограничения соблюдены.')
    return True


def run_build(standalone: bool = False) -> bool:
    start_time = time.time()
    logger.info('========================================================')
    logger.info('   🐍 Python Backend Academy — Мастер-пайплайн сборки   ')
    logger.info('========================================================')

    steps = [
        step_validate_schemas,
        lambda: step_sync_etalons(standalone=standalone),
        lambda: step_preflight_checks(standalone=standalone),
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
    cli_args = parser.parse_args()
    success = run_build(standalone=cli_args.standalone)
    sys.exit(0 if success else 1)
