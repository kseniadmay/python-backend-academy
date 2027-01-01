"""Безопасное горячее резервное копирование SQLite (через Online Backup API)."""

import argparse
import sqlite3
import sys
from pathlib import Path


def backup_sqlite(src_path: Path, dst_path: Path) -> None:
    if not src_path.is_file():
        raise FileNotFoundError(f'Исходная БД не найдена: {src_path}')
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = dst_path.with_suffix(dst_path.suffix + '.tmp')
    if tmp_path.exists():
        tmp_path.unlink()
    src_conn = sqlite3.connect(str(src_path), timeout=30.0)
    dst_conn = sqlite3.connect(str(tmp_path), timeout=30.0)
    try:
        with dst_conn:
            src_conn.backup(dst_conn)
    finally:
        dst_conn.close()
        src_conn.close()
    tmp_path.replace(dst_path)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description='Горячий бэкап SQLite базы данных')
    parser.add_argument('--src', required=True, help='Путь к исходному файлу SQLite')
    parser.add_argument('--dst', required=True, help='Путь к целевому файлу резервной копии')
    args = parser.parse_args(argv)
    try:
        backup_sqlite(Path(args.src), Path(args.dst))
    except Exception as exc:
        print(f'Ошибка резервного копирования SQLite: {exc}', file=sys.stderr)
        return 1
    print(f'Резервная копия создана: {args.dst}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
