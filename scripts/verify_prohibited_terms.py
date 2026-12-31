"""
scripts/verify_prohibited_terms.py
Сканирует исходники контента и UI на запрещённые термины (AGENTS.md § 3-4).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET_DIRS = [
    ROOT / 'standards' / 'src' / 'app',
    ROOT / 'standards' / 'src' / 'data',
    ROOT / 'data' / 'content',
]
EXTENSIONS = {'.js', '.mjs', '.json', '.html', '.css', '.md'}

CODDY_RE = re.compile(r'coddy|кодди', re.IGNORECASE)
D3_RE = re.compile(r'\b3d\b|3д', re.IGNORECASE)


def main() -> int:
    coddy_hits: list[str] = []
    d3_hits: list[str] = []
    scanned = 0

    for base in TARGET_DIRS:
        if not base.exists():
            continue
        for path in sorted(base.rglob('*')):
            if not path.is_file() or path.suffix.lower() not in EXTENSIONS:
                continue
            # Исключаем собранные бандлы tracks/
            if 'tracks' in path.parts and path.suffix.lower() == '.js':
                continue
            scanned += 1
            text = path.read_text(encoding='utf-8', errors='replace')
            rel = path.relative_to(ROOT).as_posix()
            c_count = len(CODDY_RE.findall(text))
            d_count = len(D3_RE.findall(text))
            if c_count:
                coddy_hits.append(f'{rel} ({c_count})')
            if d_count:
                d3_hits.append(f'{rel} ({d_count})')

    print(f'Prohibited terms scan ({scanned} files):')
    print(f'  Coddy/Кодди files: {len(coddy_hits)}')
    for item in coddy_hits[:15]:
        print(f'    - {item}')
    print(f'  3D/3д files: {len(d3_hits)}')
    for item in d3_hits[:15]:
        print(f'    - {item}')

    if coddy_hits or d3_hits:
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
