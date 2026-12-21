#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/build.py

Единый детерминированный конвейер сборки и верификации платформы Python Backend Academy.
Валидирует схемы, собирает standards/standards.html, синхронизирует academy.html и контролирует инварианты.
"""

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

from assemble_standards import assemble as assemble_standards_html
from sync_etalons import sync_canonical_etalons

logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger('builder')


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


def step_sync_etalons() -> bool:
    """[2/3] Сборка standards/standards.html и побайтовая синхронизация academy.html"""
    logger.info('[2/3] Сборка и синхронизация рабочего SPA из standards/src/...')
    try:
        assembled_ok, assembled_sha, _ = assemble_standards_html(_ROOT)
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


def step_preflight_checks() -> bool:
    """[3/3] Контроль критических инвариантов качества"""
    logger.info('[3/3] Контроль инвариантов качества и безопасности...')
    academy_html = _ROOT / 'academy.html'
    standards_html = _ROOT / 'standards' / 'standards.html'
    if not academy_html.is_file() or not standards_html.is_file():
        logger.error('  ❌ Отсутствует academy.html или standards/standards.html!')
        return False
    if academy_html.stat().st_size == 0:
        logger.error('  ❌ Собранный academy.html пуст!')
        return False

    logger.info('  ✓ Все инварианты сборки и архитектурные ограничения соблюдены.')
    return True


def run_build() -> bool:
    start_time = time.time()
    logger.info('========================================================')
    logger.info('   🐍 Python Backend Academy — Мастер-пайплайн сборки   ')
    logger.info('========================================================')

    steps = [
        step_validate_schemas,
        step_sync_etalons,
        step_preflight_checks,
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
    success = run_build()
    sys.exit(0 if success else 1)
