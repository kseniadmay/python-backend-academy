import logging
import re
from pathlib import Path

from fastapi import HTTPException, Request
from fastapi.responses import FileResponse, Response

from backend.app.core.config import settings

logger = logging.getLogger('academy.static')

STATIC_MEDIA_TYPES: dict[str, str] = {
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.html': 'text/html; charset=utf-8',
}

ALLOWED_STATIC_FILES: frozenset[str] = frozenset({
    'manifest.json',
    'sw.js',
    'icon.svg',
    'icon-dark.svg',
    'icon-light.svg',
    'icon-192.png',
    'icon-512.png',
    'icon-maskable-192.png',
    'icon-maskable-512.png',
    'apple-touch-icon.png',
    'favicon.ico',
})

BLOCKED_INTERNAL_DIRS: frozenset[str] = frozenset({
    'api',
    'healthz',
    'readyz',
    'backend',
    'data',
    'scripts',
    'docs',
    'deploy',
    'tests',
    'knowledge_base',
    'standards',
    'exports',
    'output',
    'screenshots_output',
})

_LOGIN_TEMPLATE_PATH = Path(__file__).resolve().parents[1] / 'templates' / 'login.html'
_CANONICAL_ORBS_START = '/* === CANONICAL AMBIENT ORBS START === */'
_CANONICAL_ORBS_END = '/* === CANONICAL AMBIENT ORBS END === */'
_CANONICAL_SNOW_START = '<!-- === CANONICAL ACADEMY SNOW START === -->'
_CANONICAL_SNOW_END = '<!-- === CANONICAL ACADEMY SNOW END === -->'
_HASHED_CHUNK_RE = re.compile(r'^chunk-[A-Za-z0-9_-]+-[A-Za-z0-9]{6,16}\.js$')
_LOGIN_PAGE_CACHE: dict[str, object] = {'sig': None, 'html': None}


def _extract_marked_block(source: str, start_marker: str, end_marker: str) -> str:
    start_idx = source.find(start_marker)
    if start_idx == -1:
        return ''
    end_idx = source.find(end_marker, start_idx + len(start_marker))
    if end_idx == -1:
        return ''
    return source[start_idx + len(start_marker):end_idx].strip()


def _file_sig(path: Path) -> tuple[int, int] | None:
    try:
        st = path.stat()
        return (st.st_mtime_ns, st.st_size)
    except OSError:
        return None


def render_login_page_html(root_dir: Path) -> str:
    """Рендерит шаблон login.html с синхронизированными из academy.html орбами и снегом."""
    academy_path = root_dir / 'academy.html'
    tpl_sig = _file_sig(_LOGIN_TEMPLATE_PATH)
    acad_sig = _file_sig(academy_path)
    combined_sig = (tpl_sig, acad_sig)

    if tpl_sig is not None and _LOGIN_PAGE_CACHE['sig'] == combined_sig and isinstance(_LOGIN_PAGE_CACHE['html'], str):
        return _LOGIN_PAGE_CACHE['html']

    template_html = _LOGIN_TEMPLATE_PATH.read_text(encoding='utf-8')
    orbs_css = ''
    snow_html = ''
    if acad_sig is not None:
        try:
            academy_text = academy_path.read_text(encoding='utf-8')
            orbs_css = _extract_marked_block(academy_text, _CANONICAL_ORBS_START, _CANONICAL_ORBS_END)
            snow_html = _extract_marked_block(academy_text, _CANONICAL_SNOW_START, _CANONICAL_SNOW_END)
            if not orbs_css:
                logger.debug('В %s не найдены маркеры ambient orbs', academy_path)
            if not snow_html:
                logger.debug('В %s не найдены маркеры academy snow', academy_path)
        except OSError as exc:
            logger.debug('Не удалось прочитать %s для страницы входа: %s', academy_path, exc)

    rendered = (
        template_html
        .replace('/* __CANONICAL_AMBIENT_ORBS_CSS__ */', orbs_css)
        .replace('<!-- __CANONICAL_ACADEMY_SNOW_HTML__ -->', snow_html)
    )
    if tpl_sig is not None:
        _LOGIN_PAGE_CACHE['sig'] = combined_sig
        _LOGIN_PAGE_CACHE['html'] = rendered
    return rendered


def _etag_matches(if_none_match: str | None, current_etag: str) -> bool:
    """Проверяет If-None-Match по RFC 9110 (список тегов, weak comparison и '*')."""
    if not if_none_match:
        return False
    normalized_current = current_etag.removeprefix('W/')
    for raw_item in if_none_match.split(','):
        candidate = raw_item.strip()
        if candidate == '*':
            return True
        if candidate == current_etag or candidate.removeprefix('W/') == normalized_current:
            return True
    return False


def _cache_control_for_file(file_path: Path) -> str:
    if _HASHED_CHUNK_RE.match(file_path.name):
        if settings.SITE_LOCK_ENABLED:
            return 'private, max-age=86400, immutable'
        return 'public, max-age=31536000, immutable'
    return 'no-cache, must-revalidate'


def serve_file_with_etag(file_path: Path, media_type: str, request: Request) -> Response:
    """Отдаёт статический файл с weak ETag (st_mtime_ns), Vary: Accept-Encoding и поддержкой 304."""
    try:
        st = file_path.stat()
    except OSError as exc:
        logger.warning('Ошибка stat() для %s: %s', file_path, exc)
        raise HTTPException(status_code=404, detail='Not Found') from exc
    etag = f'W/"{st.st_size:x}-{st.st_mtime_ns:x}"'
    cache_control = _cache_control_for_file(file_path)
    base_headers = {
        'ETag': etag,
        'Cache-Control': cache_control,
        'Vary': 'Accept-Encoding',
    }
    if _etag_matches(request.headers.get('if-none-match'), etag):
        return Response(status_code=304, headers=base_headers)
    return FileResponse(file_path, media_type=media_type, headers=base_headers)


def serve_spa_entry(root_dir: Path, request: Request) -> Response:
    return serve_file_with_etag(root_dir / 'academy.html', 'text/html; charset=utf-8', request)


def resolve_and_serve_static(full_path: str, root_dir: Path, request: Request) -> Response:
    """Раздаёт статику строго по allowlist или возвращает SPA fallback (academy.html)."""
    clean_path = full_path.strip().lstrip('/')

    if not clean_path or clean_path in ('index.html', 'academy.html'):
        return serve_spa_entry(root_dir, request)

    rel_path = Path(clean_path)
    parts = rel_path.parts

    if (
        not parts
        or rel_path.is_absolute()
        or any(part in ('..', '') or part.startswith('.') for part in parts)
    ):
        raise HTTPException(status_code=404, detail='Not Found')

    is_allowed_root_file = len(parts) == 1 and parts[0] in ALLOWED_STATIC_FILES
    is_allowed_content_chunk = (
        len(parts) == 4
        and parts[0] == 'data'
        and parts[1] == 'content'
        and parts[2] in ('tasks', 'tracks', 'chunks')
        and rel_path.suffix.lower() in ('.json', '.js')
    )

    if is_allowed_root_file or is_allowed_content_chunk:
        try:
            resolved_root = root_dir.resolve()
            resolved_file = (root_dir / rel_path).resolve()
            if not resolved_file.is_relative_to(resolved_root):
                raise HTTPException(status_code=404, detail='Not Found')
            if is_allowed_content_chunk:
                allowed_chunk_root = (root_dir / 'data' / 'content' / parts[2]).resolve()
                if not resolved_file.is_relative_to(allowed_chunk_root):
                    raise HTTPException(status_code=404, detail='Not Found')
        except HTTPException:
            raise
        except (OSError, ValueError) as exc:
            logger.debug('Не удалось разрешить путь статики %s: %s', clean_path, exc)
            raise HTTPException(status_code=404, detail='Not Found') from exc

        if resolved_file.is_file():
            media_type = STATIC_MEDIA_TYPES.get(resolved_file.suffix.lower()) or 'application/octet-stream'
            return serve_file_with_etag(resolved_file, media_type, request)
        raise HTTPException(status_code=404, detail='Not Found')

    if parts[0] in BLOCKED_INTERNAL_DIRS or rel_path.suffix != '':
        raise HTTPException(status_code=404, detail='Not Found')

    return serve_spa_entry(root_dir, request)
