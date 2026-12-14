#!/usr/bin/env node
/**
 * test_cards_inline_code_consistency.js
 * 
 * Тест консистентности инлайн-блоков кода и форматирования карточек SRS:
 * 1. Проверяет форматирование ответов с точкой с запятой (мультистрочность и одинаковый инлайн-стиль кодов).
 * 2. Проверяет корректность разметки бейджей (отсутствие непарных/битых backticks).
 * 3. Проверяет инварианты десктопного UI:
 *    - Скрытие мобильного таббара на экранах > 880px
 *    - Отсутствие троеточия доп. настроек в десктопном хедере
 *    - Наличие переключателя дзен-паузы в сайдбаре
 *    - Опциональная кнопка «💡 Зацепка» в верхнем ряду карточки .fc-top-row (вместо старой круглой #srs-hint-btn)
 *    - Пульсация активной бусины прогресса
 *    - Чистая однострочная кнопка «Не знаю» (без «Сброс»)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ACADEMY_PATH = path.join(ROOT, 'academy.html');
const STANDARDS_PATH = path.join(ROOT, 'standards', 'standards.html');

console.log('--- Запуск теста консистентности инлайн-кода и карточек SRS ---');

// 1. Проверка academy.html и standards.html
[ACADEMY_PATH, STANDARDS_PATH].forEach(filePath => {
  const fileName = path.basename(filePath);
  assert(fs.existsSync(filePath), `Файл ${fileName} должен существовать`);
  const rawContent = fs.readFileSync(filePath, 'utf8');
  const content = rawContent.replace(/\r\n/g, '\n');

  // А) Мобильный таббар скрыт на десктопе
  assert(content.includes('@media (min-width: 881px)'), `${fileName}: должно быть медиа-правило для десктопа`);
  assert(content.includes('.tabbar,\n    #tabbar {\n      display: none !important;\n      pointer-events: none !important;'), `${fileName}: таббар должен быть полностью скрыт на десктопе`);

  // Б) Троеточие с доп. настройками убрано из хедера карточек
  assert(!content.includes('<details class="srs-more-details" style="position:relative;display:inline-flex;align-items:center;height:30px;'), `${fileName}: details.srs-more-details должно быть убрано из хедера`);

  // В) Настройки (Дзен-пауза) вынесены в сайдбар
  assert(content.includes('sidebar-srs-settings'), `${fileName}: настройки SRS должны присутствовать в сайдбаре`);
  assert(content.includes('data-action="toggle-srs-finish-mode"'), `${fileName}: тумблер переключения дзен-паузы должен быть в сайдбаре`);

  // Г) Старая круглая кнопка #srs-hint-btn убрана, в .fc-top-row доступна кнопка «💡 Зацепка»
  assert(!content.includes('id="srs-hint-btn" title="Шпаргалка (H)">💡</button>'), `${fileName}: старая кнопка #srs-hint-btn должна быть убрана из карточки`);
  assert(content.includes('fc-top-rescue-btn') && content.includes('💡 Зацепка'), `${fileName}: в .fc-top-row должна присутствовать опциональная кнопка 💡 Зацепка`);

  // Д) Пульсация активной ведущей бусины
  assert(content.includes('srs-active-bead-pulse'), `${fileName}: активная бусина должна анимироваться через srs-active-bead-pulse`);
  assert(!content.includes('box-shadow: 0 0 12px #10b981, 0 0 22px rgba(52, 211, 153, 0.85) !important;\n\n    animation: none !important;'), `${fileName}: анимация активной бусины не должна блокироваться animation: none`);

  // Е) Кнопка "Не знаю" чистая от визуального шума градусов и без "Сброс"
  assert(!content.includes('xp-gem-again">Сброс</span>'), `${fileName}: подпись на кнопке Не знаю не должна быть 'Сброс'`);
  assert(content.includes('>Не знаю<'), `${fileName}: первая кнопка оценки должна называться "Не знаю"`);

  // Ж) Функция formatCardAnswerHTML и структурирование ответов с точкой с запятой
  assert(content.includes("if(s.includes(';') && !s.includes('```'))"), `${fileName}: formatCardAnswerHTML должна разбивать ответы с ';'`);
  assert(content.includes('fc-answer-multiline'), `${fileName}: должен быть контейнер fc-answer-multiline для списков ответов`);
  assert(content.includes('fc-answer-item'), `${fileName}: должны быть пункты fc-answer-item`);
  assert(content.includes('fc-answer-bullet'), `${fileName}: должны быть маркеры fc-answer-bullet`);

  // З) Анимация разлетающихся искорок типа ✨
  assert(content.includes('M12,0 Q12,12 24,12 Q12,12 12,24 Q12,12 0,12 Q12,12 12,0 Z'), `${fileName}: triggerSparksBurst должна генерировать 4-конечные векторные звёзды ✨`);
  assert(content.includes('viewBox="0 0 32 32"'), `${fileName}: triggerSparksBurst должна включать кластерные звёзды в стиле эмодзи ✨`);

  console.log(`✓ ${fileName}: все инварианты десктопа, сайдбара, бусин, карточек и салюта ✨ соблюдены.`);
});

// 2. Имитационный юнит-тест логики formatCardAnswerHTML
function formatCardAnswerHTMLMock(rawAnswer) {
  if(!rawAnswer) return '';
  let s = String(rawAnswer).trim();

  if(s.includes(';') && !s.includes('```')){
    const parts = s.split(';').map(p => p.trim()).filter(Boolean);
    if(parts.length > 1){
      const itemsHtml = parts.map(part => {
        const normalized = part.replace(/\s+(?:—|–|-)\s+/g, ' — ');
        return `<div class="fc-answer-item"><span class="fc-answer-bullet">•</span> <span class="fc-answer-text">${normalized}</span></div>`;
      }).join('');
      return `<div class="fc-answer-multiline">${itemsHtml}</div>`;
    }
  }

  const codeMatch = s.match(/^(?:<code>((?:(?!<\/code>)[\s\S])*)<\/code>|`([^`\n]+)`|<pre class="[^"]*"><code>((?:(?!<\/code>)[\s\S])*)<\/code><\/pre>)\s*(?:—|–|-|:)\s*([\s\S]*)$/i);
  if(codeMatch){
    const rawCode = codeMatch[1] || codeMatch[2] || codeMatch[3];
    const explanation = codeMatch[4];
    const expNoEntities = explanation.replace(/&[a-zA-Z0-9#]+;/g, '').replace(/<code>[\s\S]*?<\/code>/gi, '');
    if(!expNoEntities.includes(';')){
      const trimmedCode = rawCode.trim();
      const isSimpleToken = /^[A-Za-z_@.$][A-Za-z0-9_.\-]*(\(\))?$/.test(trimmedCode)
        || /^\d+$/.test(trimmedCode)
        || /^O\([^)]+\)$/.test(trimmedCode)
        || /^[<>&|=+\-*\/:~!]+$/.test(trimmedCode);
      const isCapsuleCode = !isSimpleToken && (
        trimmedCode.includes(' ') ||
        (/[(\[{=+\-*\/<>|&~:%]/.test(trimmedCode) && trimmedCode.length >= 4)
      );
      if(isCapsuleCode){
        return `<div class="fc-code-capsule"><code>${rawCode}</code></div><div class="fc-answer-explanation">${explanation}</div>`;
      }
    }
  }
  return s;
}

const inputAnswer = "`401` – нет аутентификации; `403` – нет авторизации";
const outputHtml = formatCardAnswerHTMLMock(inputAnswer);

// Проверяем, что 401 НЕ улетел в отдельную капсулу fc-code-capsule
assert(!outputHtml.includes('fc-code-capsule'), 'Сравнение кодов 401 и 403 не должно разбиваться на fc-code-capsule!');
// Проверяем, что ответ стал мультистрочным со структурированными пунктами
assert(outputHtml.includes('class="fc-answer-multiline"'), 'Ответ должен быть оформлен в multiline контейнер');
assert(outputHtml.includes('`401` — нет аутентификации'), 'Пункт 401 должен быть на своей строке с аккуратным тире');
assert(outputHtml.includes('`403` — нет авторизации'), 'Пункт 403 должен быть на своей строке с аккуратным тире');

// Проверяем Умную капсулу (Вариант А) и нежадный захват <code>
const multiCodeHtml = formatCardAnswerHTMLMock('<code>a</code>, <code>b</code> — две переменные');
assert(!multiCodeHtml.includes('fc-code-capsule'), 'Два смежных тега <code> не должны склеиваться в капсулу');
const singleWordHtml = formatCardAnswerHTMLMock('<code>list</code> — изменяемая коллекция');
assert(!singleWordHtml.includes('fc-code-capsule'), 'Одиночное слово типа list не выносится в большую капсулу');
const exprCapsuleHtml = formatCardAnswerHTMLMock('<code>from collections import deque</code> — импорт двусторонней очереди');
assert(exprCapsuleHtml.includes('fc-code-capsule'), 'Много-токенное выражение/команда выносится в умную капсулу');

console.log('✓ Имитационный тест formatCardAnswerHTML (401 vs 403) успешно пройден.');

// 3. Регрессионный прогон реальных рендереров из standards/standards.html по всей базе карточек
(function runCardRenderersGoldRegression() {
  const html = fs.readFileSync(STANDARDS_PATH, 'utf8');
  const academyRaw = fs.readFileSync(ACADEMY_PATH, 'utf8');
  assert.strictEqual(academyRaw, html, 'Invariant 0: academy.html должен совпадать со standards/standards.html');

  function extractBraceBlock(text, startIdx) {
    let i = startIdx;
    while (i < text.length && text[i] !== '{' && text[i] !== '[') i++;
    const openCh = text[i];
    const closeCh = openCh === '{' ? '}' : ']';
    let depth = 0;
    let inS = false, inD = false, inT = false, inLC = false, inBC = false, esc = false, rxOk = true, inRx = false, inRxC = false;
    for (let p = i; p < text.length; p++) {
      const c = text[p];
      const n = text[p + 1] || '';
      if (inLC) { if (c === '\n') inLC = false; continue; }
      if (inBC) { if (c === '*' && n === '/') { inBC = false; p++; } continue; }
      if (inRx) {
        if (esc) { esc = false; continue; }
        if (c === '\\') { esc = true; continue; }
        if (c === '[') inRxC = true;
        else if (c === ']') inRxC = false;
        else if (c === '/' && !inRxC) { inRx = false; rxOk = false; }
        continue;
      }
      if (inS) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === "'") { inS = false; rxOk = false; } continue; }
      if (inD) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === '"') { inD = false; rxOk = false; } continue; }
      if (inT) {
        if (esc) { esc = false; continue; }
        if (c === '\\') { esc = true; continue; }
        if (c === '`') { inT = false; rxOk = false; }
        else if (c === '$' && n === '{') {
          let td = 1;
          p += 2;
          let ts = false, tdd = false, tb = false, te = false;
          while (p < text.length && td > 0) {
            const tc = text[p];
            if (te) { te = false; p++; continue; }
            if (tc === '\\') { te = true; p++; continue; }
            if (ts) { if (tc === "'") ts = false; }
            else if (tdd) { if (tc === '"') tdd = false; }
            else if (tb) { if (tc === '`') tb = false; }
            else {
              if (tc === "'") ts = true;
              else if (tc === '"') tdd = true;
              else if (tc === '`') tb = true;
              else if (tc === '{') td++;
              else if (tc === '}') td--;
            }
            if (td > 0) p++;
          }
        }
        continue;
      }
      if (c === '/' && n === '/') { inLC = true; p++; continue; }
      if (c === '/' && n === '*') { inBC = true; p++; continue; }
      if (c === "'") { inS = true; continue; }
      if (c === '"') { inD = true; continue; }
      if (c === '`') { inT = true; continue; }
      if (c === '/' && rxOk) { inRx = true; continue; }
      if (c === '{' || c === '[') { depth++; rxOk = true; }
      else if (c === '}' || c === ']') {
        depth--;
        rxOk = false;
        if (depth === 0 && c === closeCh) return text.slice(i, p + 1);
      } else if ('=(:,;!&|?+-*%^~<>'.includes(c)) {
        rxOk = true;
      } else if (!/\s/.test(c)) {
        if (/[A-Za-z0-9_$]/.test(c)) {
          const tail = text.slice(Math.max(0, p - 8), p + 1);
          rxOk = /\b(?:return|typeof|delete|void|throw|case|in|of|else|await|yield)$/.test(tail);
        } else {
          rxOk = false;
        }
      }
    }
    throw new Error('Не найдена закрывающая скобка блока');
  }

  function extractConst(name) {
    const re = new RegExp('(?:^|\\n)\\s*const\\s+' + name + '\\s*=');
    const m = re.exec(html);
    assert(m, 'Не найдена константа ' + name);
    return 'var ' + name + ' = ' + extractBraceBlock(html, m.index + m[0].length) + ';';
  }

  function extractFunc(name) {
    const re = new RegExp('(?:^|\\n)\\s*function\\s+' + name + '\\s*\\(');
    const m = re.exec(html);
    assert(m, 'Не найдена функция ' + name);
    const bodyStart = html.indexOf('{', m.index + m[0].length);
    return html.slice(m.index, bodyStart).trim() + ' ' + extractBraceBlock(html, bodyStart);
  }

  const sandbox = { window: {}, console, RegExp, Set, Map, Array, Object, String, Number, Boolean, Math, JSON };
  sandbox.window = sandbox;
  [
    'escapeHtmlStr', '_escCodeHtml', '_decodeCodeEntities', 'detectCodeLang',
    'highlightPythonTokens', 'highlightSyntax', 'autoWrapInlineCodeSegments',
    'formatRichInlineText', 'formatCardQuestionHTML', 'formatCardAnswerHTML', 'formatTechCardRichHTML'
  ].forEach(fn => vm.runInNewContext(extractFunc(fn), sandbox));

  const masteryNames = [
    'HR_MASTERY', 'PY_MASTERY', 'WEB_MASTERY', 'BACKEND_MASTERY',
    'ALGO_MASTERY', 'DB_MASTERY', 'ARCH_MASTERY', 'INFRA_MASTERY'
  ];
  masteryNames.forEach(mn => vm.runInNewContext(extractConst(mn), sandbox));
  vm.runInNewContext(extractConst('HR_KEYWORD_CARDS'), sandbox);
  vm.runInNewContext(extractConst('TECH_INTERVIEW_CARDS'), sandbox);

  // Точечные unit-проверки исправленных дефектов рендереров
  const qFilter = sandbox.formatCardQuestionHTML('Что вернёт: <code>list(filter(lambda x: x &gt; 2, [1, 2, 3, 4]))</code>?');
  assert(!qFilter.includes('&amp;gt') && !qFilter.includes('<pre'), 'Ф-027 #3: HTML-сущность &gt; не должна разрезаться по ";"');

  const qPre = sandbox.formatCardQuestionHTML('Что произойдёт: <code>t = (1, 2); t[0] = 100</code>?');
  assert(qPre.includes('<pre') && qPre.includes('\n'), 'Многострочный вопрос с ";" должен разворачиваться в <pre>');

  const mathOut = sandbox.formatRichInlineText('<span class="math-formula">O(n log n)</span> по времени');
  assert(!/<span class="math-formula">\s*<span class="math-formula">/i.test(mathOut), 'formatRichInlineText не должен создавать вложенный .math-formula');

  const stripTags = str => String(str || '').replace(/<[^>]+>/g, '');
  const extractCodeTexts = str => [...String(str || '').matchAll(/<code\b[^>]*>([\s\S]*?)<\/code>/gi)].map(m => stripTags(m[1]));

  const wrappedNested = sandbox.formatRichInlineText('len(frozenset([1, 2])) и super().__init__()');
  assert(!wrappedNested.includes('</code>)'), 'autoWrap не должен обрывать вложенные вызовы');
  assert(extractCodeTexts(wrappedNested).includes('super().__init__()'), 'autoWrap должен оборачивать super().__init__() целиком');

  const wrappedUrl = sandbox.formatRichInlineText('https://example.com:3000 и application/vnd.github.v3+json и .env.example и __init__.py и OrderStatus.PAID.value');
  assert(!/https?:\/\/[^\s<]*<code/i.test(wrappedUrl), 'autoWrap не должен разрывать URL');
  assert(!/application\/<code/i.test(wrappedUrl), 'autoWrap не должен разрывать MIME');
  assert(!/\.<code/i.test(wrappedUrl), 'autoWrap не должен отрывать ведущую точку или префикс');
  const urlCodeTexts = extractCodeTexts(wrappedUrl);
  assert(urlCodeTexts.includes('.env.example'), 'autoWrap должен целиком оборачивать .env.example');
  assert(urlCodeTexts.includes('__init__.py'), 'autoWrap должен целиком оборачивать __init__.py');
  assert(urlCodeTexts.includes('OrderStatus.PAID.value'), 'autoWrap должен целиком оборачивать OrderStatus.PAID.value');

  const ans401 = sandbox.formatCardAnswerHTML('<code>401</code> — нет аутентификации; <code>403</code> — нет авторизации.');
  assert.strictEqual((ans401.match(/class="fc-answer-item"/g) || []).length, 2, 'Парное сравнение 401/403 должно выводиться в 2 строки');

  const ansListSet = sandbox.formatCardAnswerHTML('<code>list</code> — <span class="math-formula">O(n)</span>; <code>set</code> — <span class="math-formula">O(1)</span>.');
  assert.strictEqual((ansListSet.match(/class="fc-answer-item"/g) || []).length, 2, 'Парное сравнение list/set должно выводиться в 2 строки');

  const ansColonEnd = sandbox.formatCardAnswerHTML('Имя родителя: <code>class Dog(Animal):</code>');
  assert(!ansColonEnd.endsWith(':</code>.'), 'Не должно добавляться лишней точки после двоеточия внутри <code>');

  assert(html.includes('formatRichInlineText(kw)'), 'renderHrTermsTabHTML должна форматировать keywords[] через formatRichInlineText');

  // Глобальная сверка ALL_DECKS_COMBINED === data/content/cards.json и инварианты всех 6316 публичных карточек
  const cardsJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'content', 'cards.json'), 'utf8'));
  const allDecks = {};
  masteryNames.forEach(mn => Object.assign(allDecks, sandbox[mn].decks || {}));

  const decodeBasic = str => String(str || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');

  function checkRendered(loc, field, raw, rend, renderer) {
    const noPre = rend.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
    assert(!rend.includes('```') && !noPre.includes('`'), `${loc} [${field}]: не должно оставаться сырых бэктиков`);
    assert(!/<span class="math-formula">\s*<span class="math-formula">/i.test(rend), `${loc} [${field}]: вложенный .math-formula`);
    assert(!/&#x27;|&#0?39;|&apos;|&quot;/i.test(raw), `${loc} [${field}]: сырая HTML-сущность кавычек в исходнике`);
    assert(!/https?:\/\/[^\s<]*<code/i.test(noPre), `${loc} [${field}]: разрыв URL тегом <code>`);
    assert(!/(?:^|[\s(«"'—–-])\.<code/i.test(noPre), `${loc} [${field}]: оторванная точка перед <code>`);
    assert(!/[A-Za-z0-9_]+\.<code/i.test(noPre), `${loc} [${field}]: оторванный префикс перед <code>`);

    const reParen = /<code\b[^>]*>([\s\S]*?)<\/code>(\)?)/gi;
    let m;
    while ((m = reParen.exec(noPre)) !== null) {
      const inner = decodeBasic(stripTags(m[1]));
      const op = (inner.match(/\(/g) || []).length;
      const cl = (inner.match(/\)/g) || []).length;
      assert(!(op > cl && m[2] === ')'), `${loc} [${field}]: обрыв скобки в inline code: ${inner}`);
    }

    const preRe = /<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
    while ((m = preRe.exec(rend)) !== null) {
      const plain = decodeBasic(stripTags(m[1]));
      for (const ln of plain.split('\n')) {
        assert(ln.length <= 46, `${loc} [${field}]: строка <pre> длиннее 46 символов (${ln.length}): ${ln}`);
      }
    }

    const capRe = /<div class="fc-code-capsule[^"]*">\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/div>/gi;
    while ((m = capRe.exec(rend)) !== null) {
      const plain = decodeBasic(stripTags(m[1]));
      for (const ln of plain.split('\n')) {
        assert(ln.length <= 46, `${loc} [${field}]: строка капсулы длиннее 46 символов (${ln.length}): ${ln}`);
      }
    }

    if (field === 'a' && renderer === 'formatCardAnswerHTML' && raw.includes(';') && !raw.includes('```')) {
      const itemCount = (rend.match(/class="fc-answer-item"/g) || []).length;
      if (rend.includes('fc-answer-multiline') && itemCount === 1) {
        const parts = raw.split(';');
        const hasDash = /\s(?:—|–)\s/.test(stripTags(parts[0] || '')) && /\s(?:—|–)\s/.test(stripTags(parts[1] || ''));
        assert(!hasDash, `${loc}: парное сравнение с тире склеено в одну строку`);
      }
    }

    const fullPlain = decodeBasic(stripTags(rend)).trim();
    assert(!(/[^\.]\.\.$|[:?!;]\.$/.test(fullPlain) && !/\.\.\.$/.test(fullPlain)), `${loc} [${field}]: двойная терминальная пунктуация: ${fullPlain.slice(-25)}`);
  }

  let checkedCount = 0;
  for (const [did, deck] of Object.entries(allDecks)) {
    const jc = (cardsJson[did] && cardsJson[did].cards) || [];
    const hc = deck.cards || [];
    assert.strictEqual(hc.length, jc.length, `Колода ${did}: расхождение количества с cards.json`);
    for (let i = 0; i < hc.length; i++) {
      assert.strictEqual(hc[i].q, jc[i].q, `${did}#${i + 1}: q отличается от cards.json`);
      assert.strictEqual(hc[i].a, jc[i].a, `${did}#${i + 1}: a отличается от cards.json`);
      checkRendered(`${did}#${i + 1}`, 'q', hc[i].q, sandbox.formatCardQuestionHTML(hc[i].q), 'formatCardQuestionHTML');
      checkRendered(`${did}#${i + 1}`, 'a', hc[i].a, sandbox.formatCardAnswerHTML(hc[i].a), 'formatCardAnswerHTML');
      checkedCount++;
    }
  }

  for (const c of sandbox.HR_KEYWORD_CARDS) {
    checkRendered(c.id, 'q', c.q, sandbox.formatCardQuestionHTML(c.q), 'formatCardQuestionHTML');
    checkRendered(c.id, 'ideal', c.ideal, sandbox.formatRichInlineText(c.ideal), 'formatRichInlineText');
    (c.keywords || []).forEach((kw, ki) => checkRendered(c.id, `keywords[${ki}]`, kw, sandbox.formatRichInlineText(kw), 'formatRichInlineText'));
    checkedCount++;
  }

  for (const c of sandbox.TECH_INTERVIEW_CARDS) {
    checkRendered(c.id, 'q', c.q, sandbox.formatTechCardRichHTML(c.q), 'formatTechCardRichHTML');
    checkRendered(c.id, 'answer', c.answer, sandbox.formatTechCardRichHTML(c.answer), 'formatTechCardRichHTML');
    if (c.trap) checkRendered(c.id, 'trap', c.trap, sandbox.formatTechCardRichHTML(c.trap), 'formatTechCardRichHTML');
    checkedCount++;
  }

  console.log(`✓ Регрессия рендереров и построчной вёрстки пройдена по ${checkedCount} публичным карточкам (0 дефектов).`);
})();

console.log('Все проверки консистентности карточек SRS выполнены успешно (100%).');
process.exit(0);
