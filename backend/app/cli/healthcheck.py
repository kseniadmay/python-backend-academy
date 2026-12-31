"""CLI-проверка готовности контейнера через /readyz (для Docker HEALTHCHECK)."""

import os
import sys
import urllib.request


def main() -> int:
    port = os.environ.get('PORT', '8080').strip() or '8080'
    url = f'http://127.0.0.1:{port}/readyz'
    try:
        with urllib.request.urlopen(url, timeout=3) as resp:  # noqa: S310
            return 0 if resp.status == 200 else 1
    except Exception as exc:
        print(f'healthcheck failed: {exc}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
