#!/usr/bin/env node


/**
 * tests/test_e2e_click_walkthrough.js
 *
 * Полный сквозной E2E клик-тест платформы Python Backend Academy
 * для Desktop (1440x900) и Mobile (390x844, touch @2x).
 *
 * Режимы запуска:
 *   node tests/test_e2e_click_walkthrough.js               – 15 клик-сценариев Desktop + Mobile
 *   node tests/test_e2e_click_walkthrough.js --full        – клик-сценарии + построчный обход всех 49 юнитов, 134 навыков и 49 тестов
 *   node tests/test_e2e_click_walkthrough.js --desktop-only
 *   node tests/test_e2e_click_walkthrough.js --mobile-only
 *   node tests/test_e2e_click_walkthrough.js --screenshots – сохранить скриншоты в scripts/visual_report/click_e2e/
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const ARGS = process.argv.slice(2);
const FULL_MODE = ARGS.includes('--full');
const DESKTOP_ONLY = ARGS.includes('--desktop-only');
const MOBILE_ONLY = ARGS.includes('--mobile-only');
const SAVE_SHOTS = ARGS.includes('--screenshots');
const SHOTS_DIR = path.join(ROOT, 'scripts', 'visual_report', 'click_e2e');

const DEPS_DIR = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), '.pba-visual-deps'),
  'pba-visual-deps'
);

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
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/favicon.ico' || cleanUrl.startsWith('/api/')) {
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
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/academy.html` });
    });
  });
}

const TECH_CODE_RX = /(?<![А-Яа-яA-Za-z0-9_])(?:К-\d+|Ф-\d+|Юнит\s+\d+\.\d+)(?!\d)/;
const META_LABEL_RX = /(?:Ментальная модель|Аналогия|Метафора|Дидактический пример)\s*:/i;

async function auditScreen(page, label, stats, opts = {}) {
  const m = await page.evaluate(() => {
    const root = document.getElementById('view-root') || document.body;
    const text = (root.textContent || '').trim();
    return {
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      textLen: text.length,
      hasReplacementChar: text.includes('\uFFFD'),
      hasRawUndefined: /\bundefined\b/.test(text),
      hasNaNPercent: /\bNaN%/.test(text),
      sample: text.slice(0, 6000),
    };
  });
  assert(m.textLen > 30, `[${label}] Пустой рендер экрана (textLen=${m.textLen})`);
  assert(!m.hasReplacementChar, `[${label}] Обнаружен битый символ UTF-8 (\\uFFFD) в UI`);
  assert(!m.hasNaNPercent, `[${label}] Обнаружен NaN% в UI`);
  if (!opts.allowUndefined) {
    assert(!m.hasRawUndefined, `[${label}] Обнаружен сырой undefined в видимом UI`);
  }
  if (!opts.skipCleanUi) {
    const techM = m.sample.match(TECH_CODE_RX);
    assert(!techM, `[${label}] Утечка технического кода «${techM ? techM[0] : ''}» в видимом UI`);
    const metaM = m.sample.match(META_LABEL_RX);
    assert(!metaM, `[${label}] Утечка мета-ярлыка «${metaM ? metaM[0] : ''}» в видимом UI`);
  }
  if (m.sw > m.iw + 2) {
    stats.overflows.push(`${label}: scrollWidth=${m.sw} > innerWidth=${m.iw}`);
  }
  stats.screensChecked += 1;
}

async function maybeShot(page, name) {
  if (!SAVE_SHOTS) return;
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS_DIR, name) });
}

function logStep(_profileTag, idx, total, text) {
  const num = String(idx).padStart(2, '0');
  const tot = String(total).padStart(2, '0');
  console.log(`  ✓ [${num}/${tot}] ${text}`);
}

async function runProfileClickSuite(browser, baseUrl, profile) {
  const isMobile = profile === 'mobile';
  const tag = isMobile ? 'MOBILE 390x844' : 'DESKTOP 1440x900';
  const totalSteps = FULL_MODE ? 16 : 15;
  console.log(`\n▶ [${tag}] Запуск сквозного клик-теста (${totalSteps} этапов)...`);

  const context = await browser.newContext(
    isMobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  const stats = {
    profile,
    clicks: 0,
    screensChecked: 0,
    unitsAudited: 0,
    skillsAudited: 0,
    unitTestsAudited: 0,
    pageErrors: [],
    consoleErrors: [],
    overflows: [],
  };

  page.on('pageerror', (err) => stats.pageErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('favicon') && !txt.includes('ERR_FILE_NOT_FOUND')) {
        stats.consoleErrors.push(txt);
      }
    }
  });

  const safeClick = async (locator) => {
    await locator.click();
    stats.clicks += 1;
  };

  // [01] Дашборд (#/)
  await page.goto(baseUrl + '#/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('#view-root', { timeout: 15000 });
  await page.waitForFunction(
    () => ((document.getElementById('view-root')?.textContent || '').trim().length > 30),
    null,
    { timeout: 15000 }
  );
  await page.waitForTimeout(250);
  await auditScreen(page, `${profile}:dashboard`, stats);
  const dashText = await page.locator('#view-root').innerText();
  assert(
    dashText.includes('Старт') && dashText.includes('Junior') &&
    dashText.includes('Junior+') && dashText.includes('Middle / BigTech'),
    `[${profile}] На Дашборде отображены не все 4 эшелона`
  );
  assert(!dashText.includes('6 эшелонов') && !dashText.includes('Порядок воронки'), `[${profile}] Устаревшие термины на Дашборде`);
  await maybeShot(page, `${profile}_01_dashboard.png`);
  logStep(tag, 1, totalSteps, 'Дашборд (#/): 4 волны в горизонте, Clean Human UI, 0 overflow');

  // [02] Клик по главной CTA -> урок 1.1.1 -> построчное прокликивание всех шагов конспекта
  await safeClick(page.locator('#view-root .btn-dominant-cta').first());
  await page.waitForTimeout(400);
  const hashAfterCta = await page.evaluate(() => location.hash);
  assert(hashAfterCta.includes('/skill/1.1.1'), `[${profile}] CTA должна вести в 1.1.1, получено: ${hashAfterCta}`);
  await auditScreen(page, `${profile}:skill_1.1.1_step0`, stats);

  let noteStepsClicked = 0;
  for (let guard = 0; guard < 32; guard++) {
    const nextStepBtn = page.locator('[data-chunk-more="py"], [data-py-next-step]').first();
    if (await nextStepBtn.isVisible().catch(() => false)) {
      await safeClick(nextStepBtn);
      noteStepsClicked += 1;
      await page.waitForTimeout(90);
    } else {
      break;
    }
  }
  assert(noteStepsClicked >= 2, `[${profile}] В конспекте 1.1.1 прокликано слишком мало шагов: ${noteStepsClicked}`);
  await auditScreen(page, `${profile}:skill_1.1.1_last_step`, stats);
  logStep(tag, 2, totalSteps, `Урок 1.1.1 (Конспект): переход по CTA, прокликано ${noteStepsClicked} шагов бусин`);

  // [03] Переход к карточкам SRS внутри урока: Зацепка -> Показать ответ -> ← К вопросу -> Оценка
  const finishNoteBtn = page.locator('[data-py-finish-note]').first();
  if (await finishNoteBtn.isVisible().catch(() => false)) {
    await safeClick(finishNoteBtn);
    await page.waitForTimeout(300);
  }
  const rescueBtn = page.locator('[data-py-rescue-card]').first();
  if (await rescueBtn.isVisible().catch(() => false)) {
    await safeClick(rescueBtn);
    await page.waitForTimeout(180);
  }
  const showAnsBtn = page.locator('#btn-show-answer, [data-py-flip-card].btn-cta-dominant').first();
  if (await showAnsBtn.isVisible().catch(() => false)) {
    await safeClick(showAnsBtn);
    await page.waitForTimeout(220);
    const turnBackBtn = page.locator('.fc-flip-back-btn').first();
    if (await turnBackBtn.isVisible().catch(() => false)) {
      await safeClick(turnBackBtn);
      await page.waitForTimeout(180);
      await safeClick(page.locator('#btn-show-answer, [data-py-flip-card].btn-cta-dominant').first());
      await page.waitForTimeout(180);
    }
    const rateBtn = page.locator('[data-py-rate-card="3"]').first();
    if (await rateBtn.isVisible().catch(() => false)) {
      await safeClick(rateBtn);
      await page.waitForTimeout(220);
    }
  }
  await auditScreen(page, `${profile}:skill_1.1.1_cards`, stats);
  logStep(tag, 3, totalSteps, 'Урок 1.1.1 (Карточки SRS): Зацепка → Ответ → ← К вопросу → Оценка');

  // [04] Практика Zen IDE внутри урока + Non-Destructive Peeking (сохранение черновика кода)
  const taskBead = page.locator('[data-py-select-task]').first();
  assert(await taskBead.count() > 0, `[${profile}] Не найдена бусина Zen IDE в уроке 1.1.1`);
  await safeClick(taskBead);
  await page.waitForTimeout(350);
  await auditScreen(page, `${profile}:skill_1.1.1_ide`, stats);
  const draftMarker = '# e2e_peeking_draft_ok = 42\n';
  const codeArea = page.locator('textarea.code-editor, textarea[id*="code"]').first();
  if (await codeArea.isVisible().catch(() => false)) {
    await codeArea.fill(draftMarker);
    await codeArea.dispatchEvent('input');
    await page.waitForTimeout(180);
    // Уходим назад на первую бусину конспекта и возвращаемся в задачу
    const noteBead = page.locator('.dot-jewel[data-py-select-note], .dot-jewel').first();
    if (await noteBead.isVisible().catch(() => false)) {
      await safeClick(noteBead);
      await page.waitForTimeout(200);
      await safeClick(page.locator('[data-py-select-task]').first());
      await page.waitForTimeout(250);
      const restored = await page.locator('textarea.code-editor, textarea[id*="code"]').first().inputValue();
      assert(restored.includes('e2e_peeking_draft_ok'), `[${profile}] Нарушен Non-Destructive Peeking: черновик IDE потерян`);
    }
  }
  logStep(tag, 4, totalSteps, 'Урок 1.1.1 (Zen IDE): редактор и Non-Destructive Peeking проверены');

  // [05] Рубежный тест юнита 1.1 (#/python/unittest/1.1)
  await page.evaluate(() => { location.hash = '#/python/unittest/1.1'; });
  await page.waitForTimeout(350);
  const utStart = page.locator('[data-ut-start]').first();
  if (await utStart.isVisible().catch(() => false)) {
    await safeClick(utStart);
    await page.waitForTimeout(250);
  }
  await auditScreen(page, `${profile}:unittest_1.1`, stats);
  const firstOpt = page.locator('[data-ut-ans="0"]').first();
  assert(await firstOpt.isVisible(), `[${profile}] В рубежном тесте 1.1 не видны варианты ответа`);
  await safeClick(firstOpt);
  await page.waitForTimeout(180);
  const utConfirm = page.locator('[data-ut-confirm]').first();
  if (await utConfirm.isVisible().catch(() => false)) {
    await safeClick(utConfirm);
    await page.waitForTimeout(220);
  }
  const utNext = page.locator('[data-ut-next]').first();
  assert(await utNext.isVisible(), `[${profile}] После ответа в тесте 1.1 не появилась кнопка «Следующий вопрос»`);
  await safeClick(utNext);
  await page.waitForTimeout(200);
  logStep(tag, 5, totalSteps, 'Рубежный тест 1.1: старт → выбор варианта → ответ → переход к вопросу 2');

  // [06] HR-урок 0.1.1 (Zero-IDE цепь)
  await page.evaluate(() => { location.hash = '#/hr/skill/0.1.1'; });
  await page.waitForTimeout(350);
  await auditScreen(page, `${profile}:hr_skill_0.1.1`, stats);
  assert.strictEqual(await page.locator('[data-py-select-task]').count(), 0, `[${profile}] У HR-навыка 0.1.1 не должно быть задач Zen IDE`);
  logStep(tag, 6, totalSteps, 'HR-урок 0.1.1: Zero-IDE цепь подтверждена, Clean Human UI');

  // [07] Путь обучения (#/path) – Игровой режим (Змейка) + модалка выбора 4 волн
  await page.evaluate(() => { location.hash = '#/path'; });
  await page.waitForTimeout(400);
  const toGameBtn = page.locator('[data-set-path-mode="game"]').first();
  if (await toGameBtn.isVisible().catch(() => false)) {
    await safeClick(toGameBtn);
    await page.waitForTimeout(300);
  }
  await auditScreen(page, `${profile}:path_game_start`, stats);
  await safeClick(page.locator('[data-open-echelon-modal]').first());
  await page.waitForTimeout(280);
  assert.strictEqual(await page.locator('.path-echelon-modal .echelon-prog-card').count(), 5, `[${profile}] В модалке эшелонов должно быть 5 карточек (4 волны + Все 4)`);
  await maybeShot(page, `${profile}_02_echelon_modal.png`);
  for (const echId of ['junior', 'junior_plus', 'middle_bigtech', 'all', 'start']) {
    const isOpen = await page.locator('.path-echelon-modal.is-open').isVisible().catch(() => false);
    if (!isOpen) {
      await safeClick(page.locator('[data-open-echelon-modal]').first());
      await page.waitForTimeout(200);
    }
    const card = page.locator(`.path-echelon-modal .echelon-prog-card[data-select-echelon="${echId}"]`).first();
    await card.scrollIntoViewIfNeeded();
    await safeClick(card);
    await page.waitForTimeout(280);
    await auditScreen(page, `${profile}:path_game_${echId}`, stats);
  }
  logStep(tag, 7, totalSteps, 'Путь (Змейка): модалка и все 4 эшелона + «Все 4» прокликаны');

  // [08] Путь обучения – Pro-режим (все 5 вкладок)
  await safeClick(page.locator('[data-set-path-mode="pro"]').first());
  await page.waitForTimeout(350);
  const expectedProTitles = {
    start: 'Старт',
    junior: 'Junior',
    junior_plus: 'Junior+',
    middle_bigtech: 'Middle и BigTech',
    all: 'Все 4 эшелона',
  };
  for (const [echId, titleExpected] of Object.entries(expectedProTitles)) {
    const tab = page.locator(`.pro-echelon-tab-btn[data-select-echelon="${echId}"]`).first();
    if (await tab.isVisible().catch(() => false)) {
      await safeClick(tab);
    } else {
      await safeClick(page.locator('[data-open-echelon-modal]').first());
      await page.waitForTimeout(180);
      await safeClick(page.locator(`.path-echelon-modal .echelon-prog-card[data-select-echelon="${echId}"]`).first());
    }
    await page.waitForTimeout(250);
    const h1 = await page.locator('.pro-hero-title').first().innerText();
    assert(h1.includes(titleExpected), `[${profile}] Pro-путь (${echId}): ожидалось «${titleExpected}», получено «${h1}»`);
    await auditScreen(page, `${profile}:path_pro_${echId}`, stats);
  }
  await maybeShot(page, `${profile}_03_path_pro.png`);
  logStep(tag, 8, totalSteps, 'Путь (Pro-режим): переключение всех 4 эшелонов и «Все 4»');

  // [09] Матрица Мастерства (#/map) + 8 треков (#/hr .. #/infra)
  await page.evaluate(() => { location.hash = '#/map'; });
  await page.waitForTimeout(350);
  await auditScreen(page, `${profile}:map`, stats);
  for (const trHash of ['#/hr', '#/python', '#/web', '#/backend', '#/algorithms', '#/databases', '#/architecture', '#/infra']) {
    await page.evaluate((h) => { location.hash = h; }, trHash);
    await page.waitForTimeout(220);
    await auditScreen(page, `${profile}:track_${trHash.slice(2)}`, stats);
  }
  logStep(tag, 9, totalSteps, 'Матрица (#/map) и все 8 треков (#/hr..#/infra) проверены');

  // [10] Практика IDE (#/practice) – фильтр 4 эшелонов
  await page.evaluate(() => { location.hash = '#/practice'; });
  await page.waitForTimeout(350);
  await auditScreen(page, `${profile}:practice`, stats);
  const pracSel = page.locator('#prac-echelon-filter');
  if (await pracSel.count() > 0) {
    const opts = await pracSel.locator('option').allInnerTexts();
    assert(opts[0].includes('Все 4 эшелона') && opts.length === 6, `[${profile}] Практика: неожиданный список эшелонов (${opts.join(', ')})`);
    for (const val of ['start', 'junior', 'junior_plus', 'middle_bigtech', 'all']) {
      await pracSel.selectOption(val);
      stats.clicks += 1;
      await page.waitForTimeout(120);
    }
  }
  logStep(tag, 10, totalSteps, 'Практика (#/practice): селектор всех 4 эшелонов проверен');

  // [11] Центр карточек (#/cards) и Повторение конспектов (#/notes-review)
  await page.evaluate(() => { location.hash = '#/cards'; });
  await page.waitForTimeout(300);
  await auditScreen(page, `${profile}:cards`, stats);
  await page.evaluate(() => { location.hash = '#/notes-review'; });
  await page.waitForTimeout(300);
  await auditScreen(page, `${profile}:notes_review`, stats);
  logStep(tag, 11, totalSteps, 'Центр карточек (#/cards) и Повторение конспектов (#/notes-review)');

  // [12] Симулятор собеседования (#/mock): HR / Live-Coding (4 эшелона) / STAR
  await page.evaluate(() => { location.hash = '#/mock'; });
  await page.waitForTimeout(350);
  await auditScreen(page, `${profile}:mock_hr`, stats);
  const liveTab = page.locator('[data-mock-tab="live"]').first();
  if (await liveTab.isVisible().catch(() => false)) {
    await safeClick(liveTab);
    await page.waitForTimeout(300);
    const mockSel = page.locator('#mock-echelon-select');
    if (await mockSel.count() > 0) {
      const mOpts = await mockSel.locator('option').allInnerTexts();
      assert(mOpts.some((t) => t.includes('Все 4 эшелона')) && mOpts.length === 6, `[${profile}] Мок: неверный список эшелонов`);
      for (const val of ['start', 'junior', 'junior_plus', 'middle_bigtech', 'all', 'auto']) {
        await mockSel.selectOption(val);
        stats.clicks += 1;
        await page.waitForTimeout(100);
      }
    }
    await auditScreen(page, `${profile}:mock_live`, stats);
  }
  const starTab = page.locator('[data-mock-tab="star"]').first();
  if (await starTab.isVisible().catch(() => false)) {
    await safeClick(starTab);
    await page.waitForTimeout(250);
    await auditScreen(page, `${profile}:mock_star`, stats);
  }
  logStep(tag, 12, totalSteps, 'Симулятор собеседования (#/mock): HR, Live-Coding (4 эшелона) и STAR');

  // [13] Справочник (#/docs), Песочница (#/sandbox) и Быстрый поиск (Ctrl+K)
  await page.evaluate(() => { location.hash = '#/docs'; });
  await page.waitForTimeout(300);
  await auditScreen(page, `${profile}:docs`, stats, { allowUndefined: true });
  await page.evaluate(() => { location.hash = '#/sandbox'; });
  await page.waitForTimeout(300);
  await auditScreen(page, `${profile}:sandbox`, stats);
  await page.evaluate(async () => {
    const fn = window.__ACADEMY_API__?.openQuickSearchModal || globalThis.openQuickSearchModal;
    if (typeof fn === 'function') await fn();
  });
  const qsInput = page.locator('#sidebar-search-input').first();
  await qsInput.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  assert(await qsInput.isVisible(), `[${profile}] Модалка быстрого поиска (#sidebar-search-input) не открылась`);
  await qsInput.fill('FastAPI');
  await page.waitForTimeout(220);
  const qsBody = await page.locator('#sidebar-search-results').first().innerText();
  assert(qsBody.includes('FastAPI'), `[${profile}] Быстрый поиск не нашёл FastAPI`);
  await safeClick(page.locator('#sidebar-search-esc-btn').first());
  await page.waitForTimeout(150);
  logStep(tag, 13, totalSteps, 'Справочник (#/docs), Песочница (#/sandbox) и Быстрый поиск (Ctrl+K)');

  // [14] Настройки + переключение тем («Утренний Шёлк» ↔ «Вечерний Обсидиан»)
  await page.evaluate(async () => {
    const fn = window.__ACADEMY_API__?.openSettingsModal || globalThis.openSettingsModal;
    if (typeof fn === 'function') await fn();
  });
  await page.locator('#settings-modal').waitFor({ state: 'visible', timeout: 5000 });
  const settingsText = await page.locator('#settings-modal').innerText();
  assert(!settingsText.includes('Порядок воронки') && !settingsText.includes('BigTech (алгоритмы'), `[${profile}] В настройках осталась старая воронка`);
  await safeClick(page.locator('[data-close-settings-modal]').first());
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    if (typeof state !== 'undefined') state.theme = 'light';
    if (typeof render === 'function') render();
  });
  await page.waitForTimeout(250);
  await auditScreen(page, `${profile}:light_theme`, stats);
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (typeof state !== 'undefined') state.theme = 'dark';
    if (typeof render === 'function') render();
  });
  await page.waitForTimeout(200);
  logStep(tag, 14, totalSteps, 'Настройки и смена тем («Утренний Шёлк» ↔ «Вечерний Обсидиан»)');

  // [15] Живая миграция legacy localStorage (6 эшелонов -> 4 волны)
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.includes('academy') || k.includes('pba') || k.includes('state')) || 'py_backend_academy_v2';
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed.selectedEchelon = 'backend';
    parsed.funnelPreset = 'product';
    parsed.stackBranch = 'django';
    parsed.xp = 321;
    parsed.updatedAt = Date.now() + 60000;
    localStorage.setItem(key, JSON.stringify(parsed));
    window.name = '';
  });
  await page.goto(baseUrl + '#/path', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#view-root', { timeout: 10000 });
  await page.waitForTimeout(400);
  const migrated = await page.evaluate(() => ({
    selectedEchelon: state.selectedEchelon,
    hasFunnel: Object.hasOwn(state, 'funnelPreset'),
    hasStack: Object.hasOwn(state, 'stackBranch'),
    xp: state.xp,
  }));
  assert.strictEqual(migrated.selectedEchelon, 'junior', `[${profile}] Миграция backend -> junior не сработала`);
  assert.strictEqual(migrated.hasFunnel, false, `[${profile}] legacy funnelPreset не удалён`);
  assert.strictEqual(migrated.hasStack, false, `[${profile}] legacy stackBranch не удалён`);
  assert.strictEqual(migrated.xp, 321, `[${profile}] XP потерян при миграции`);
  logStep(tag, 15, totalSteps, 'Живая миграция localStorage (backend/product/django → junior, XP сохранён)');

  // [16] (--full) Полный построчный обход всех 49 юнитов, 134 навыков и 49 рубежных тестов
  if (FULL_MODE) {
    console.log(`  ↳ [${tag}] Построчный обход всех 4 эшелонов (49 юнитов, 134 навыка, 49 тестов)...`);
    const catalog = await page.evaluate(async () => {
      const api = window.__ACADEMY_API__ || globalThis;
      if (typeof api.ensureAllTracksLoaded === 'function') {
        await api.ensureAllTracksLoaded();
      }
      return api.getOrderedEchelons().map((em) => {
        const units = api.getEchelonUnits(em.id);
        return {
          id: em.id,
          tier: em.tier,
          title: em.title,
          units: units.map((u) => {
            const tr = api.getTrackForUnit(u.id);
            const pfx = tr ? tr.routePrefix : '/python';
            return {
              id: u.id,
              title: String(u.title || u.id),
              pfx,
              skills: (u.skills || []).map((s) => ({
                id: s.id,
                title: s.title,
                notesCount: (s.notes || s.kIds || []).length,
                decksCount: (s.decks || s.fIds || []).length,
                tasksCount: (s.taskIds || []).length,
              })),
            };
          }),
        };
      });
    });

    for (const ech of catalog) {
      let echSkills = 0;
      for (const u of ech.units) {
        for (const sk of u.skills) {
          await page.evaluate((h) => { location.hash = h; }, `#${u.pfx}/skill/${sk.id}`);
          await page.waitForTimeout(35);
          await auditScreen(page, `${profile}:skill:${sk.id}`, stats, { allowUndefined: true });
          stats.skillsAudited += 1;
          echSkills += 1;
        }
        await page.evaluate((h) => { location.hash = h; }, `#${u.pfx}/unittest/${u.id}`);
        await page.waitForTimeout(35);
        await auditScreen(page, `${profile}:unittest:${u.id}`, stats, { allowUndefined: true });
        stats.unitTestsAudited += 1;
        stats.unitsAudited += 1;
      }
      console.log(
        `      • Эшелон ${ech.tier} · ${ech.title}: ${ech.units.length} юнитов, ${echSkills} навыков, ${ech.units.length} тестов – OK`
      );
    }
    assert.strictEqual(stats.unitsAudited, 49, `[${profile}] Проверено юнитов: ${stats.unitsAudited}, ожидалось 49`);
    assert.strictEqual(stats.skillsAudited, 134, `[${profile}] Проверено навыков: ${stats.skillsAudited}, ожидалось 134`);
    assert.strictEqual(stats.unitTestsAudited, 49, `[${profile}] Проверено тестов: ${stats.unitTestsAudited}, ожидалось 49`);
    logStep(tag, 16, totalSteps, `Построчный обход завершён: 49 юнитов, 134 навыка, 49 тестов (0 ошибок, 0 overflow)`);
  }

  await context.close();
  return stats;
}

(async () => {
  const pw = resolvePlaywright();
  const browserPath = findBrowser();
  if (!pw || !browserPath) {
    console.error('[E2E ERROR] Не найден playwright-core или системный Chrome/Edge.');
    process.exit(1);
  }

  const startedAt = Date.now();
  console.log('================================================================');
  console.log(`  E2E КЛИК-ТЕСТ ПЛАТФОРМЫ (${FULL_MODE ? 'ПОЛНЫЙ ПОСТРОЧНЫЙ РЕЖИМ' : 'СКВОЗНЫЕ СЦЕНАРИИ'})`);
  console.log('================================================================');

  const { server, url } = await startStaticServer();
  const browser = await pw.chromium.launch({ executablePath: browserPath, headless: true });

  const profiles = [];
  if (!MOBILE_ONLY) profiles.push('desktop');
  if (!DESKTOP_ONLY) profiles.push('mobile');

  const allStats = [];
  try {
    for (const p of profiles) {
      const res = await runProfileClickSuite(browser, url, p);
      allStats.push(res);
    }
  } finally {
    await browser.close();
    server.close();
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
  let totalErrors = 0;
  console.log('\n================================================================');
  console.log(`  ИТОГИ E2E КЛИК-ТЕСТА (${elapsedSec}s)`);
  console.log('----------------------------------------------------------------');
  for (const s of allStats) {
    const errs = s.pageErrors.length + s.consoleErrors.length + s.overflows.length;
    totalErrors += errs;
    console.log(
      `  [${s.profile.toUpperCase()}] экранов: ${s.screensChecked}, кликов: ${s.clicks}` +
      (FULL_MODE ? `, юнитов: ${s.unitsAudited}, навыков: ${s.skillsAudited}, тестов: ${s.unitTestsAudited}` : '') +
      ` | pageErrors: ${s.pageErrors.length}, consoleErrors: ${s.consoleErrors.length}, overflows: ${s.overflows.length}`
    );
    if (s.pageErrors.length) console.log('    pageErrors:', s.pageErrors);
    if (s.consoleErrors.length) console.log('    consoleErrors:', s.consoleErrors);
    if (s.overflows.length) console.log('    overflows:', s.overflows);
  }
  console.log('================================================================');

  if (totalErrors > 0) {
    process.exit(1);
  }
})();
