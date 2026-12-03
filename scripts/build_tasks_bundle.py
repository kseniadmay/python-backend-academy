import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TASKS_DIR = ROOT / 'data' / 'content' / 'tasks'
MANIFEST_PATH = TASKS_DIR / 'manifest.json'
OUT_PATH = TASKS_DIR / 'tasks_bundle.js'


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding='utf-8'))
    merged = []
    for ch in manifest.get('chunks', []):
        chunk_path = TASKS_DIR / ch['file']
        arr = json.loads(chunk_path.read_text(encoding='utf-8'))
        if isinstance(arr, list):
            merged.extend(arr)
    merged.sort(key=lambda t: t.get('id', 0))
    payload = 'window.__IDE_TASKS_BUNDLE__ = ' + json.dumps(merged, ensure_ascii=False, separators=(',', ':')) + ';\n'
    OUT_PATH.write_text(payload, encoding='utf-8')
    print(f'Собран {OUT_PATH.relative_to(ROOT)}: {len(merged)} задач ({OUT_PATH.stat().st_size / 1024:.1f} КБ)')


if __name__ == '__main__':
    main()
