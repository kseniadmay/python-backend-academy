"""Hot-backup SQLite БД через sqlite3.backup() с ротацией старых копий.

Пример запуска для VPS cron (каждые 6 часов):
    0 */6 * * * cd /path/to/app && python3 scripts/backup_sqlite.py --keep 14
"""

from __future__ import annotations

import argparse
import sqlite3
import sys
from datetime import UTC, datetime
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT_DIR / 'data' / 'db' / 'academy.sqlite3'
DEFAULT_OUT_DIR = ROOT_DIR / 'data' / 'db' / 'backups'


def backup_sqlite_db(db_path: Path, out_dir: Path, keep: int = 14) -> Path:
    if not db_path.is_file():
        raise FileNotFoundError(f'SQLite БД не найдена: {db_path}')

    out_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(UTC).strftime('%Y%m%dT%H%M%SZ')
    target_path = out_dir / f'{db_path.stem}_{stamp}.sqlite3'

    src = sqlite3.connect(str(db_path), timeout=30.0)
    try:
        dst = sqlite3.connect(str(target_path), timeout=30.0)
        try:
            src.backup(dst)
        finally:
            dst.close()
    finally:
        src.close()

    if keep > 0:
        existing = sorted(
            out_dir.glob(f'{db_path.stem}_*.sqlite3'),
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )
        for stale in existing[keep:]:
            stale.unlink(missing_ok=True)

    return target_path


def main() -> int:
    parser = argparse.ArgumentParser(description='Атомарный hot-backup SQLite базы Python Backend Academy.')
    parser.add_argument('--db', type=Path, default=DEFAULT_DB, help='Путь к исходному файлу SQLite')
    parser.add_argument('--out', type=Path, default=DEFAULT_OUT_DIR, help='Каталог для резервных копий')
    parser.add_argument('--keep', type=int, default=14, help='Сколько последних копий хранить (0 – без удаления)')
    args = parser.parse_args()

    try:
        backup_file = backup_sqlite_db(args.db.resolve(), args.out.resolve(), keep=max(0, args.keep))
    except Exception as exc:
        print(f'[backup_sqlite] Ошибка: {exc}', file=sys.stderr)
        return 1

    size_kb = backup_file.stat().st_size / 1024.0
    print(f'[backup_sqlite] Создан бэкап: {backup_file} ({size_kb:.1f} КБ)')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
