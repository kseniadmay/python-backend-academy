import logging
from pathlib import Path

from fastapi import HTTPException, Request
from fastapi.responses import FileResponse, Response

logger = logging.getLogger('academy.static')

STATIC_MEDIA_TYPES: dict[str, str] = {
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.html': 'text/html; charset=utf-8',
}

ALLOWED_STATIC_FILES: frozenset[str] = frozenset({
    'manifest.json',
    'sw.js',
    'icon.svg',
    'icon-dark.svg',
    'icon-light.svg',
    'favicon.ico',
})

BLOCKED_INTERNAL_DIRS: frozenset[str] = frozenset({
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

LOGIN_PAGE_HTML = """<!DOCTYPE html>
<html lang="ru" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="dark">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <title>Вход — Python Backend Academy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=optional">
  <style>
    :root {
      color-scheme: dark;
      --paper: #0d1016;
      --surface: rgba(22, 27, 36, 0.76);
      --ink: #f8fafc;
      --ink-soft: #cbd5e1;
      --ink-muted: #94a3b8;
      --emerald: #10b981;
      --font-d: 'Onest', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    * { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      min-height: 100dvh;
      position: relative;
      overflow-x: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: var(--font-d);
      background-color: var(--paper);
      background-image: radial-gradient(rgba(255, 255, 255, 0.055) 1.2px, transparent 1.2px);
      background-size: 24px 24px;
      background-attachment: fixed;
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
    }
    /* __CANONICAL_AMBIENT_ORBS_CSS__ */
    .card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 372px;
      padding: 26px 26px 26px 30px;
      border-radius: 22px;
      background: var(--surface);
      border: 1px solid rgba(255, 255, 255, 0.11);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 16px 40px -12px rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
    }
    .brand-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 22px;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      flex-shrink: 0;
      display: block;
      filter: drop-shadow(0 4px 12px rgba(16, 185, 129, 0.22));
    }
    .brand-title {
      margin: 0;
      font-size: 1.04rem;
      font-weight: 800;
      letter-spacing: -0.015em;
      line-height: 1.18;
      color: var(--ink);
    }
    .brand-sub {
      margin: 3px 0 0;
      font-size: 0.80rem;
      color: var(--ink-muted);
      line-height: 1.25;
    }
    .field-group {
      margin-bottom: 12px;
    }
    .field-group--last {
      margin-bottom: 18px;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    @keyframes beadBeacon {
      0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.50), 0 0 6px rgba(16, 185, 129, 0.75); }
      50% { box-shadow: 0 0 0 3.5px rgba(16, 185, 129, 0), 0 0 10px rgba(52, 211, 153, 0.90); }
    }
    .invite-bead {
      position: absolute;
      left: -14px;
      top: 50%;
      transform: translateY(-50%);
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #ffffff;
      border: 1.5px solid #10b981;
      animation: beadBeacon 2.8s infinite ease-in-out;
      pointer-events: none;
      z-index: 2;
    }
    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    input {
      width: 100%;
      min-height: 46px;
      padding: 11px 14px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(7, 9, 14, 0.72);
      color: var(--ink);
      font-family: inherit;
      font-size: 16px;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    input::placeholder {
      color: var(--ink-muted);
      opacity: 0.85;
    }
    input.has-bead {
      padding-left: 14px;
    }
    input.has-eye {
      padding-right: 44px;
    }
    input:focus {
      border-color: rgba(16, 185, 129, 0.75);
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18);
    }
    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus {
      -webkit-text-fill-color: #f8fafc;
      -webkit-box-shadow: 0 0 0 1000px #090c12 inset;
      transition: background-color 5000s ease-in-out 0s;
    }
    .eye-btn {
      position: absolute;
      right: 6px;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 10px;
      background: transparent;
      color: var(--ink-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: color 0.18s ease, background 0.18s ease;
    }
    .eye-btn:hover {
      color: var(--ink);
      background: rgba(255, 255, 255, 0.06);
    }
    .dominant-btn {
      width: 100%;
      min-height: 46px;
      margin-top: 0;
      padding: 11px 16px;
      border-radius: 12px;
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.26) 0%, rgba(6, 78, 59, 0.25) 100%);
      border: 1.5px solid rgba(52, 211, 153, 0.65);
      color: #ffffff;
      font-family: inherit;
      font-size: 0.96rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      cursor: pointer;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
      box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.20), 0 4px 20px -2px rgba(16, 185, 129, 0.35);
      transition: background 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.15s ease;
    }
    .dominant-btn:hover {
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.36) 0%, rgba(6, 78, 59, 0.35) 100%);
      border-color: rgba(52, 211, 153, 0.95);
      box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.25), 0 6px 24px -2px rgba(16, 185, 129, 0.50);
    }
    .dominant-btn:active { transform: scale(0.985); }
    .dominant-btn:disabled { opacity: 0.65; cursor: wait; }
    .err {
      margin-top: 12px;
      color: #fb7185;
      font-size: 0.86rem;
      line-height: 1.35;
      text-align: center;
    }
    .err:empty {
      display: none;
    }
  </style>
</head>
<body>
  <div id="ambient-orb-burgundy" class="ambient-orb ambient-orb--burgundy" aria-hidden="true"></div>
  <div id="ambient-orb-emerald" class="ambient-orb ambient-orb--emerald" aria-hidden="true"></div>
  <main class="card">
    <div class="brand-head">
      <svg class="brand-icon" viewBox="0 0 512 512" aria-hidden="true">
        <defs>
          <radialGradient id="bg-sq" cx="50%" cy="38%" r="68%">
            <stop offset="0%" stop-color="#171d29"/><stop offset="65%" stop-color="#0b0f17"/><stop offset="100%" stop-color="#05070b"/>
          </radialGradient>
          <linearGradient id="rim-sq" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="rgba(110,231,183,0.65)"/><stop offset="45%" stop-color="rgba(255,255,255,0.12)"/><stop offset="100%" stop-color="rgba(190,18,60,0.55)"/>
          </linearGradient>
          <linearGradient id="se" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#6ee7b7"/><stop offset="32%" stop-color="#059669"/><stop offset="72%" stop-color="#047857"/><stop offset="100%" stop-color="#022c22"/>
          </linearGradient>
          <linearGradient id="sb" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="32%" stop-color="#be123c"/><stop offset="72%" stop-color="#881337"/><stop offset="100%" stop-color="#3b0714"/>
          </linearGradient>
        </defs>
        <rect width="512" height="512" rx="120" fill="url(#bg-sq)"/>
        <rect x="6" y="6" width="500" height="500" rx="114" fill="none" stroke="url(#rim-sq)" stroke-width="10"/>
        <g transform="translate(118.5,118.5) scale(2.5)">
          <path fill="url(#se)" d="M55.023-0.077c-25.971,0-26.25,10.081-26.25,12.156v12.594h26.75v3.781H18.148c-7.949,0-17.938,4.833-17.938,26.25c0,19.673,7.792,27.281,15.656,27.281h9.344V68.86c0-5.491,2.721-15.656,15.406-15.656h26.531c3.902,0,14.906-1.696,14.906-14.406V14.579C82.054,11.426,81.515-0.077,55.023-0.077z"/>
          <circle cx="40.27" cy="13.2" r="5.8" fill="#022c22"/>
          <path d="M 40.27,6 Q 40.27,13.2 47.47,13.2 Q 40.27,13.2 40.27,20.4 Q 40.27,13.2 33.07,13.2 Q 40.27,13.2 40.27,6 Z" fill="#ffffff"/>
          <path fill="url(#sb)" d="M55.397,109.923c25.959,0,26.282-10.271,26.282-12.156V85.173H54.897v-3.781h37.375c8.009,0,17.938-4.954,17.938-26.25c0-23.322-10.538-27.281-15.656-27.281h-9.344v13.125c0,5.491-2.631,15.656-15.406,15.656H43.272c-3.892,0-14.906,1.896-14.906,14.406v24.219C28.366,100.497,31.562,109.923,55.397,109.923z"/>
          <circle cx="70.15" cy="96.64" r="5.8" fill="#3b0714"/>
          <path d="M 70.15,89.44 Q 70.15,96.64 77.35,96.64 Q 70.15,96.64 70.15,103.84 Q 70.15,96.64 62.95,96.64 Q 70.15,96.64 70.15,89.44 Z" fill="#ffffff"/>
        </g>
      </svg>
      <div>
        <h1 class="brand-title">Python Backend Academy</h1>
        <p class="brand-sub">Вход в тренажёр</p>
      </div>
    </div>
    <form id="login-form" method="post" action="/api/v1/auth/login">
      <div class="field-group">
        <label for="username" class="sr-only">Логин</label>
        <div class="input-wrap">
          <span id="login-bead" class="invite-bead" aria-hidden="true"></span>
          <input id="username" name="username" type="text" class="has-bead" placeholder="Логин" autocomplete="username" autocapitalize="none" required>
        </div>
      </div>
      <div class="field-group field-group--last">
        <label for="password" class="sr-only">Пароль</label>
        <div class="input-wrap">
          <input id="password" name="password" type="password" class="has-eye" placeholder="Пароль" autocomplete="current-password" required>
          <button type="button" id="toggle-pass" class="eye-btn" aria-label="Показать пароль" title="Показать пароль">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
      <button id="submit-btn" type="submit" class="dominant-btn">Войти</button>
      <div id="err-msg" class="err" role="alert"></div>
    </form>
  </main>
  <script>
    const form = document.getElementById('login-form');
    const userEl = document.getElementById('username');
    const passEl = document.getElementById('password');
    const eyeBtn = document.getElementById('toggle-pass');
    const btn = document.getElementById('submit-btn');
    const err = document.getElementById('err-msg');

    eyeBtn.addEventListener('click', () => {
      const show = passEl.type === 'password';
      passEl.type = show ? 'text' : 'password';
      eyeBtn.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      btn.disabled = true;
      try {
        const res = await fetch('/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            username: userEl.value.trim(),
            password: passEl.value
          })
        });
        if (res.ok) {
          window.location.replace('/');
          return;
        }
        err.textContent = 'Неверный логин или пароль';
      } catch (_) {
        err.textContent = 'Ошибка соединения с сервером';
      } finally {
        btn.disabled = false;
      }
    });
  </script>
  <!-- __CANONICAL_ACADEMY_SNOW_HTML__ -->
</body>
</html>
"""

_CANONICAL_ORBS_START = '/* === CANONICAL AMBIENT ORBS START === */'
_CANONICAL_ORBS_END = '/* === CANONICAL AMBIENT ORBS END === */'
_CANONICAL_SNOW_START = '<!-- === CANONICAL ACADEMY SNOW START === -->'
_CANONICAL_SNOW_END = '<!-- === CANONICAL ACADEMY SNOW END === -->'
_LOGIN_PAGE_CACHE: dict[str, object] = {'sig': None, 'html': None}


def _extract_marked_block(source: str, start_marker: str, end_marker: str) -> str:
    start_idx = source.find(start_marker)
    if start_idx == -1:
        return ''
    end_idx = source.find(end_marker, start_idx + len(start_marker))
    if end_idx == -1:
        return ''
    return source[start_idx + len(start_marker):end_idx].strip()


def render_login_page_html(root_dir: Path) -> str:
    """Рендерит страницу входа с синхронизированными из academy.html орбами и снегом."""
    academy_path = root_dir / 'academy.html'
    try:
        st = academy_path.stat()
        sig: tuple[int, int] | None = (st.st_mtime_ns, st.st_size)
    except OSError as exc:
        logger.debug('Не удалось получить stat() для %s: %s', academy_path, exc)
        sig = None

    if sig is not None and _LOGIN_PAGE_CACHE['sig'] == sig and isinstance(_LOGIN_PAGE_CACHE['html'], str):
        return _LOGIN_PAGE_CACHE['html']

    orbs_css = ''
    snow_html = ''
    if sig is not None:
        try:
            academy_text = academy_path.read_text(encoding='utf-8')
            orbs_css = _extract_marked_block(academy_text, _CANONICAL_ORBS_START, _CANONICAL_ORBS_END)
            snow_html = _extract_marked_block(academy_text, _CANONICAL_SNOW_START, _CANONICAL_SNOW_END)
        except OSError as exc:
            logger.debug('Не удалось прочитать %s для страницы входа: %s', academy_path, exc)

    rendered = (
        LOGIN_PAGE_HTML
        .replace('/* __CANONICAL_AMBIENT_ORBS_CSS__ */', orbs_css)
        .replace('<!-- __CANONICAL_ACADEMY_SNOW_HTML__ -->', snow_html)
    )
    if sig is not None:
        _LOGIN_PAGE_CACHE['sig'] = sig
        _LOGIN_PAGE_CACHE['html'] = rendered
    return rendered


def serve_file_with_etag(file_path: Path, media_type: str, request: Request) -> Response:
    """Отдаёт статический файл с weak ETag и поддержкой 304 Not Modified."""
    try:
        st = file_path.stat()
        etag = f'W/"{st.st_size:x}-{int(st.st_mtime):x}"'
        if request.headers.get('if-none-match') == etag:
            return Response(status_code=304, headers={'ETag': etag, 'Cache-Control': 'no-cache, must-revalidate'})
        return FileResponse(
            file_path,
            media_type=media_type,
            headers={
                'ETag': etag,
                'Cache-Control': 'no-cache, must-revalidate',
            },
        )
    except OSError as exc:
        logger.warning('Ошибка чтения ETag для %s: %s', file_path, exc)
        return FileResponse(file_path, media_type=media_type)


def serve_spa_entry(root_dir: Path, request: Request) -> Response:
    return serve_file_with_etag(root_dir / 'academy.html', 'text/html; charset=utf-8', request)


def resolve_and_serve_static(full_path: str, root_dir: Path, request: Request) -> Response:
    """Раздаёт статику строго по allowlist или возвращает SPA fallback (academy.html)."""
    clean_path = full_path.strip().lstrip('/')

    if not clean_path or clean_path in ('index.html', 'academy.html'):
        return serve_spa_entry(root_dir, request)

    rel_path = Path(clean_path)
    parts = rel_path.parts

    # Блокируем абсолютные пути, обход директорий (..) и любые dotfiles/dotdirs (.env, .git/...)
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

    # Любые запросы к внутренним каталогам или файлам с расширением вне allowlist запрещены
    if parts[0] in BLOCKED_INTERNAL_DIRS or rel_path.suffix != '':
        raise HTTPException(status_code=404, detail='Not Found')

    return serve_spa_entry(root_dir, request)
