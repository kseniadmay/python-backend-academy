#!/usr/bin/env node


/**
 * tests/test_a11y_and_cwv.js
 *
 * Автоматический аудит доступности (a11y) и Core Web Vitals (CLS, LCP) на Playwright:
 *  - проверка доступного имени (aria-label / aria-labelledby / текст / title / alt) у всех видимых кнопок и ссылок;
 *  - проверка клавиатурного фокуса (Tab) и доступности модальных окон (role="dialog" + aria-modal="true");
 *  - замер CLS === 0 и LCP < 1200ms на локальном статическом сервере;
 *  - строгий контроль: 0 pageerror, 0 console.error, 0 failed same-origin requests.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const DEPS_DIR = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), '.pba-visual-deps'),
  'pba-visual-deps'
);

const MAX_CLS = 0;
const MAX_LCP_MS = 1200;

function resolvePlaywright() {
  try { return require('playwright-core'); } catch (_e) {}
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
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  const fileCache = new Map();
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/api/v1/auth/me') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ authenticated: false, username: null, site_lock_enabled: false, has_private_profile: false }));
        return;
      }
      if (cleanUrl === '/api/sync' || cleanUrl === '/api/v1/sync') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, revision: 0 }));
        return;
      }
      if (cleanUrl === '/favicon.ico') {
        const iconPath = path.join(ROOT, 'icon.svg');
        if (fs.existsSync(iconPath)) {
          let buf = fileCache.get(iconPath);
          if (!buf) {
            buf = fs.readFileSync(iconPath);
            fileCache.set(iconPath, buf);
          }
          res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
          res.end(buf);
          return;
        }
        res.writeHead(204);
        res.end();
        return;
      }
      const rel = cleanUrl === '/' ? 'academy.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, decodeURIComponent(rel));
      const relCheck = path.relative(ROOT, fullPath);
      if (!relCheck || relCheck.startsWith('..') || path.isAbsolute(relCheck) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      let buf = fileCache.get(fullPath);
      if (!buf) {
        buf = fs.readFileSync(fullPath);
        fileCache.set(fullPath, buf);
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(buf);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        origin: `http://127.0.0.1:${addr.port}`,
        url: `http://127.0.0.1:${addr.port}/academy.html`,
      });
    });
  });
}

const ROUTES_TO_AUDIT = [
  { name: 'dashboard', hash: '#/' },
  { name: 'path', hash: '#/path' },
  { name: 'skill_1_1_1', hash: '#/python/skill/1.1.1' },
  { name: 'cards', hash: '#/cards' },
  { name: 'practice', hash: '#/practice' },
  { name: 'mock', hash: '#/mock' },
  { name: 'docs', hash: '#/docs' },
  { name: 'unittest_modal', hash: '#/python/unittest/1.5', expectDialog: true },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false, hasTouch: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
];

async function installVitalsObserver(page) {
  await page.addInitScript(() => {
    window.__PBA_VITALS__ = { cls: 0, lcp: 0, shifts: [] };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__PBA_VITALS__.cls += entry.value;
            window.__PBA_VITALS__.shifts.push({ value: entry.value, startTime: Math.round(entry.startTime) });
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch (_e) {}
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          window.__PBA_VITALS__.lcp = last.renderTime || last.loadTime || last.startTime || 0;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (_e) {}
  });
}

async function auditAccessibleNames(page) {
  return page.evaluate(() => {
    const violations = [];
    const controls = Array.from(document.querySelectorAll('button, a[href], [role="button"]'));
    for (const el of controls) {
      if (el.getAttribute('aria-hidden') === 'true') continue;
      if (el.closest('[aria-hidden="true"]')) continue;
      const st = window.getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;

      const ariaLabel = (el.getAttribute('aria-label') || '').trim();
      const labelledById = (el.getAttribute('aria-labelledby') || '').trim();
      const labelledText = labelledById
        ? labelledById
            .split(/\s+/)
            .map((id) => (document.getElementById(id)?.textContent || '').trim())
            .join(' ')
            .trim()
        : '';
      const title = (el.getAttribute('title') || '').trim();
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const imgAlt = Array.from(el.querySelectorAll('img[alt]'))
        .map((img) => (img.getAttribute('alt') || '').trim())
        .join(' ')
        .trim();

      const accessibleName = ariaLabel || labelledText || text || title || imgAlt;
      if (!accessibleName) {
        violations.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || '',
          cls: String(el.className || '').slice(0, 60),
          href: el.getAttribute('href') || '',
        });
      }
    }
    return { checked: controls.length, violations };
  });
}

async function auditKeyboardAndModals(page, vpName) {
  // 1. Проверяем фокус с клавиатуры (Tab)
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const focusInfo = await page.evaluate(() => {
    const ae = document.activeElement;
    if (!ae || ae === document.body || ae === document.documentElement) {
      return { ok: false, tag: ae ? ae.tagName : 'NONE' };
    }
    const r = ae.getBoundingClientRect();
    return { ok: r.width > 0 && r.height > 0, tag: ae.tagName, id: ae.id || '', cls: String(ae.className || '').slice(0, 40) };
  });
  assert.ok(focusInfo.ok, `[${vpName}] Клавиатурный фокус Tab не попал на видимый интерактивный элемент (${JSON.stringify(focusInfo)})`);

  // 2. Модалка настроек (открытие -> проверка role="dialog" & aria-modal="true" -> закрытие)
  const settingsOpenSelector = vpName === 'desktop' ? '#main-sidebar [data-open-settings-modal]' : null;
  if (settingsOpenSelector) {
    await page.click(settingsOpenSelector);
    await page.waitForSelector('#settings-modal', { timeout: 5000 });
    const settingsAria = await page.evaluate(() => {
      const m = document.getElementById('settings-modal');
      return { role: m?.getAttribute('role'), modal: m?.getAttribute('aria-modal') };
    });
    assert.strictEqual(settingsAria.role, 'dialog', '[desktop] #settings-modal должен иметь role="dialog"');
    assert.strictEqual(settingsAria.modal, 'true', '[desktop] #settings-modal должен иметь aria-modal="true"');
    const modalNames = await auditAccessibleNames(page);
    assert.strictEqual(modalNames.violations.length, 0, `[desktop] #settings-modal содержит кнопки/ссылки без доступного имени: ${JSON.stringify(modalNames.violations.slice(0, 5))}`);
    await page.click('[data-close-settings-modal]');
    await page.waitForTimeout(150);

    // 3. Модалка быстрого поиска (Ctrl+K)
    await page.click('#sidebar-quick-search-btn');
    await page.waitForSelector('#sidebar-search-modal.is-open', { timeout: 5000 });
    await page.waitForTimeout(120);
    const searchState = await page.evaluate(() => {
      const m = document.getElementById('sidebar-search-modal');
      return {
        role: m?.getAttribute('role'),
        modal: m?.getAttribute('aria-modal'),
        focusedInput: document.activeElement?.id === 'sidebar-search-input',
      };
    });
    assert.strictEqual(searchState.role, 'dialog', '[desktop] #sidebar-search-modal должен иметь role="dialog"');
    assert.strictEqual(searchState.modal, 'true', '[desktop] #sidebar-search-modal должен иметь aria-modal="true"');
    assert.strictEqual(searchState.focusedInput, true, '[desktop] Быстрый поиск должен переводить фокус в #sidebar-search-input');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }
}

async function run() {
  const pw = resolvePlaywright();
  assert.ok(pw, 'playwright-core не найден (установите playwright-core@1.49.0)');
  const browserPath = findBrowser();
  assert.ok(browserPath, 'Системный Chrome/Edge/Chromium не найден');

  const { server, origin, url } = await startStaticServer();
  const browser = await pw.chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const failures = [];
  let maxObservedCls = 0;
  let maxObservedLcp = 0;
  let totalControlsChecked = 0;

  try {
    console.log('================================================================');
    console.log('  АУДИТ ДОСТУПНОСТИ (a11y) И CORE WEB VITALS (CLS / LCP)');
    console.log('================================================================');

    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.isMobile ? 2 : 1,
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch,
      });

      // Блокируем только внешние CDN (Google Fonts / Cloudflare), не замедляя локальный loopback IPC-перехватом
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());

      // Прогрев одного HTTP/JS кэша в контексте перед серией замеров CWV
      const warmPage = await ctx.newPage();
      await warmPage.goto(`${url}#/`, { waitUntil: 'load', timeout: 30000 });
      await warmPage.waitForFunction(() => !document.documentElement.classList.contains('is-booting'), { timeout: 15000 });
      await warmPage.close();

      for (const rt of ROUTES_TO_AUDIT) {
        const page = await ctx.newPage();
        await installVitalsObserver(page);

        const pageErrors = [];
        const consoleErrors = [];
        const failedRequests = [];
        let isClosing = false;

        page.on('pageerror', (e) => pageErrors.push(String((e?.message) || e)));
        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            const text = msg.text();
            if (!text.includes('ERR_FAILED')) consoleErrors.push(text.slice(0, 240));
          }
        });
        page.on('response', (res) => {
          if (res.url().startsWith(origin) && res.status() >= 400) {
            failedRequests.push(`${res.url()} :: HTTP ${res.status()}`);
          }
        });
        page.on('requestfailed', (req) => {
          const errText = req.failure()?.errorText || 'failed';
          if (isClosing && errText === 'net::ERR_ABORTED') return;
          if (req.url().startsWith(origin)) {
            failedRequests.push(`${req.url()} :: ${errText}`);
          }
        });

        await page.goto(`${url}${rt.hash}`, { waitUntil: 'load', timeout: 30000 });
        await page.waitForFunction(
          () => {
            const root = document.getElementById('view-root');
            return Boolean(root && root.innerHTML.length > 200 && !document.documentElement.classList.contains('is-booting'));
          },
          { timeout: 15000 }
        );
        await page.waitForTimeout(300);
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});

        const vitals = await page.evaluate(() => window.__PBA_VITALS__ || { cls: 0, lcp: 0, shifts: [] });
        const cls = Number((vitals.cls || 0).toFixed(4));
        const lcp = Math.round(vitals.lcp || 0);
        if (cls > maxObservedCls) maxObservedCls = cls;
        if (lcp > maxObservedLcp) maxObservedLcp = lcp;

        const a11y = await auditAccessibleNames(page);
        totalControlsChecked += a11y.checked;

        // Проверка отсутствия экранированного HTML/SVG в видимом UI (вне <code>/<pre>/<textarea>)
        const rawHtmlLeak = await page.evaluate(() => {
          const clone = document.body.cloneNode(true);
          clone.querySelectorAll('code, pre, textarea, script, style').forEach((n) => n.remove());
          const txt = clone.textContent || '';
          const m = txt.match(/<(?:svg|div|span|button|path|circle)\b[^>]{0,40}/i);
          return m ? m[0] : null;
        });

        let dialogIssue = null;
        if (rt.expectDialog) {
          const dlg = await page.evaluate(() => {
            const d = document.querySelector('[role="dialog"]');
            return { exists: Boolean(d), ariaModal: d?.getAttribute('aria-modal') };
          });
          if (!dlg.exists || dlg.ariaModal !== 'true') {
            dialogIssue = `ожидался диалог с role="dialog" и aria-modal="true", получено: ${JSON.stringify(dlg)}`;
          }
        }

        if (rt.name === 'dashboard') {
          try {
            await auditKeyboardAndModals(page, vp.name);
          } catch (err) {
            failures.push(`${vp.name}/${rt.name}: ${err.message}`);
          }
        }

        if (rt.name === 'path' && vp.name === 'desktop') {
          const echBtn = await page.$('[data-open-echelon-modal]');
          if (echBtn) {
            await echBtn.click();
            await page.waitForTimeout(200);
            const echDlg = await page.evaluate(() => {
              const m = document.getElementById('path-echelon-modal');
              return { role: m?.getAttribute('role'), modal: m?.getAttribute('aria-modal') };
            });
            if (echDlg.role !== 'dialog' || echDlg.modal !== 'true') {
              failures.push(`${vp.name}/${rt.name}: #path-echelon-modal без role="dialog"/aria-modal="true"`);
            }
          }
        }

        const routeIssues = [];
        if (rawHtmlLeak) {
          routeIssues.push(`утечка экранированного HTML/SVG в текст UI: ${rawHtmlLeak}`);
        }
        if (a11y.violations.length > 0) {
          routeIssues.push(`кнопки/ссылки без имени (${a11y.violations.length}): ${JSON.stringify(a11y.violations.slice(0, 3))}`);
        }
        if (dialogIssue) routeIssues.push(dialogIssue);
        if (cls > MAX_CLS) routeIssues.push(`CLS=${cls} (> ${MAX_CLS}, shifts=${JSON.stringify(vitals.shifts.slice(0, 3))})`);
        if (lcp > MAX_LCP_MS) routeIssues.push(`LCP=${lcp}ms (> ${MAX_LCP_MS}ms)`);
        if (pageErrors.length) routeIssues.push(`pageErrors=${pageErrors.join(' | ')}`);
        if (consoleErrors.length) routeIssues.push(`consoleErrors=${consoleErrors.join(' | ')}`);
        if (failedRequests.length) routeIssues.push(`failedRequests=${failedRequests.join(' | ')}`);

        if (routeIssues.length > 0) {
          console.log(`  ✗ [${vp.name}] ${rt.name} (${rt.hash}): ${routeIssues.join('; ')}`);
          failures.push(`[${vp.name}] ${rt.name}: ${routeIssues.join('; ')}`);
        } else {
          console.log(`  ✓ [${vp.name}] ${rt.name.padEnd(15)} CLS=${cls} | LCP=${lcp}ms | controls=${a11y.checked}`);
        }

        isClosing = true;
        await page.close();
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    await new Promise((r) => server.close(r));
  }

  console.log('----------------------------------------------------------------');
  console.log(`  ИТОГО: проверено контролов=${totalControlsChecked}, max CLS=${maxObservedCls}, max LCP=${maxObservedLcp}ms`);
  console.log('================================================================');

  if (failures.length > 0) {
    console.error(`\n[FAIL] Обнаружено нарушений a11y/CWV: ${failures.length}`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('✓ Аудит a11y и Core Web Vitals пройден (CLS=0, LCP<1200ms, 0 нарушений).');
}

run().catch((err) => {
  console.error('[FAIL] Сбой теста a11y/CWV:', err);
  process.exit(1);
});
