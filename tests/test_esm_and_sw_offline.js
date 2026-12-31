#!/usr/bin/env node
/**
 * tests/test_esm_and_sw_offline.js
 *
 * Playwright smoke-тест реальных ESM-чанков (app.bundle.js + manifest.appBundle.startupFiles)
 * и холодного офлайн-старта PWA после активации Service Worker.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const DEPS_DIR = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), '.pba-visual-deps'), 'pba-visual-deps');

function resolvePlaywright() {
  try {
    return require('playwright-core');
  } catch (_e) {
    // fallback ниже
  }
  for (const p of [
    path.join(DEPS_DIR, 'node_modules', 'playwright-core'),
    path.join(os.homedir(), '.pba-visual-deps', 'node_modules', 'playwright-core'),
    path.join(os.homedir(), '.pba-visual-deps', 'pba-visual-deps', 'node_modules', 'playwright-core'),
  ]) {
    if (fs.existsSync(p)) return require(p);
  }
  return null;
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function isInsideRoot(candidate) {
  const rel = path.relative(ROOT, candidate);
  return Boolean(rel) && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/api/v1/auth/me') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({ authenticated: false, username: null, site_lock_enabled: false, has_private_profile: false })
        );
        return;
      }
      if (cleanUrl === '/api/sync' || cleanUrl === '/api/v1/sync') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, revision: 0 }));
        return;
      }
      if (cleanUrl === '/favicon.ico') {
        const iconPath = path.join(ROOT, 'icon.svg');
        res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
        res.end(fs.readFileSync(iconPath));
        return;
      }
      const relReq = decodeURIComponent(cleanUrl === '/' ? '/academy.html' : cleanUrl).replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, relReq);
      if (!isInsideRoot(fullPath) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Service-Worker-Allowed': '/',
      });
      res.end(fs.readFileSync(fullPath));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function run() {
  const pw = resolvePlaywright();
  const executablePath = findBrowser();
  assert.ok(pw, 'playwright-core не найден (ожидается в %LOCALAPPDATA%/pba-visual-deps)');
  assert.ok(executablePath, 'Системный Chrome/Edge не найден');

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/content/tracks/manifest.json'), 'utf8'));
  const startupFiles = manifest.appBundle?.startupFiles || [];
  assert.ok(startupFiles.length > 0, 'manifest.appBundle.startupFiles не должен быть пустым');

  const { server, port } = await startStaticServer();
  const origin = `http://127.0.0.1:${port}`;
  const browser = await pw.chromium.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      serviceWorkers: 'allow',
    });
    const page = await context.newPage();

    const pageErrors = [];
    const consoleErrors = [];
    const failedOnline = [];
    const loadedStartup = new Map();
    let isOfflinePhase = false;

    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (isOfflinePhase && /ERR_INTERNET_DISCONNECTED|Failed to load resource/i.test(txt)) return;
        consoleErrors.push(txt);
      }
    });
    page.on('response', (res) => {
      const u = res.url();
      if (u.startsWith(origin) && !isOfflinePhase) {
        const pathname = new URL(u).pathname;
        for (const sf of startupFiles) {
          if (pathname.endsWith(`/data/content/tracks/${sf}`)) {
            loadedStartup.set(sf, res.status());
          }
        }
        if (res.status() >= 400 && !pathname.startsWith('/api/')) {
          failedOnline.push(`${res.status()} ${pathname}`);
        }
      }
    });
    page.on('requestfailed', (req) => {
      const u = req.url();
      if (u.startsWith(origin) && !isOfflinePhase && !u.includes('/api/')) {
        failedOnline.push(`FAILED ${new URL(u).pathname}`);
      }
    });

    await page.goto(`${origin}/academy.html#/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(
      () =>
        Boolean(window.__ACADEMY_API__) &&
        Boolean(document.getElementById('view-root')?.textContent?.trim()?.length > 40),
      { timeout: 15000 }
    );

    // 1. Все startupFiles реально загружены с HTTP 200
    assert.strictEqual(
      loadedStartup.get('app.bundle.js'),
      200,
      'app.bundle.js должен быть загружен со статусом 200'
    );
    for (const sf of startupFiles) {
      assert.strictEqual(
        loadedStartup.get(sf),
        200,
        `Стартовый ESM-чанк ${sf} должен загрузиться с HTTP 200 (получено: ${loadedStartup.get(sf)})`
      );
    }

    // 2. Активация Service Worker и проверка кэша precache
    const swStatus = await page.evaluate(async (expectedFiles) => {
      if (!('serviceWorker' in navigator)) return { ok: false, reason: 'no serviceWorker API' };
      const reg = await navigator.serviceWorker.ready;
      const cacheNames = await caches.keys();
      const cachedPaths = new Set();
      for (const name of cacheNames) {
        const cache = await caches.open(name);
        const keys = await cache.keys();
        for (const req of keys) {
          cachedPaths.add(new URL(req.url).pathname);
        }
      }
      const missing = [];
      if (!cachedPaths.has('/academy.html')) missing.push('academy.html');
      for (const sf of expectedFiles) {
        if (!cachedPaths.has(`/data/content/tracks/${sf}`)) missing.push(sf);
      }
      return {
        ok: missing.length === 0 && Boolean(reg.active),
        active: Boolean(reg.active),
        controlled: Boolean(navigator.serviceWorker.controller),
        missing,
        cacheNames,
      };
    }, startupFiles);

    assert.ok(swStatus.active, `Service Worker должен быть активен: ${JSON.stringify(swStatus)}`);
    assert.deepStrictEqual(
      swStatus.missing,
      [],
      `В кэше SW отсутствуют обязательные startupFiles: ${swStatus.missing.join(', ')}`
    );

    if (!swStatus.controlled) {
      await page.reload({ waitUntil: 'networkidle' });
    }
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    assert.ok(controlled, 'Страница должна контролироваться Service Worker перед офлайн-перезагрузкой');

    // 3. Холодный старт в офлайне
    isOfflinePhase = true;
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () =>
        Boolean(window.__ACADEMY_API__) &&
        Boolean(document.getElementById('view-root')?.textContent?.trim()?.length > 40),
      { timeout: 15000 }
    );

    assert.deepStrictEqual(failedOnline, [], `Ошибки загрузки same-origin в онлайн-фазе: ${failedOnline.join(', ')}`);
    assert.deepStrictEqual(pageErrors, [], `Обнаружены pageerror: ${pageErrors.join(' | ')}`);
    assert.deepStrictEqual(consoleErrors, [], `Обнаружены console.error: ${consoleErrors.join(' | ')}`);

    console.log(
      `✓ [ESM & SW Offline Smoke] Загружено ${startupFiles.length} startupFiles (HTTP 200), SW precache 100%, холодный офлайн-старт PASS.`
    );
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error('[ESM & SW Offline Smoke FAIL]', err);
  process.exit(1);
});
