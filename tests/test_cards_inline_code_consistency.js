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
const { getCombinedHtmlAndJs, loadCardRenderersAndDecks } = require('./test_helpers');

const ROOT = path.resolve(__dirname, '..');
const ACADEMY_PATH = path.join(ROOT, 'academy.html');
const STANDARDS_PATH = path.join(ROOT, 'standards', 'standards.html');

console.log('--- Запуск теста консистентности инлайн-кода и карточек SRS ---');

// 1. Проверка academy.html и standards.html
[ACADEMY_PATH, STANDARDS_PATH].forEach(filePath => {
  const fileName = path.basename(filePath);
  assert(fs.existsSync(filePath), `Файл ${fileName} должен существовать`);
  const rawContent = fs.readFileSync(filePath, 'utf8');
  const content = getCombinedHtmlAndJs(rawContent.replace(/\r\n/g, '\n'));

  // А) Мобильный таббар скрыт на десктопе
  assert(content.includes('@media (min-width: 961px)'), `${fileName}: должно быть медиа-правило для десктопа`);
  assert(content.includes('.tabbar,\n    #tabbar {\n      display: none;\n      pointer-events: none;'), `${fileName}: таббар должен быть полностью скрыт на десктопе`);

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
  assert(!content.includes('box-shadow: 0 0 12px #10b981, 0 0 22px rgba(52, 211, 153, 0.85);\n\n    animation: none;'), `${fileName}: анимация активной бусины не должна блокироваться animation: none`);

  // Е) Кнопка "Не знаю" чистая от визуального шума градусов и без "Сброс"
  assert(!content.includes('xp-gem-again">Сброс</span>'), `${fileName}: подпись на кнопке Не знаю не должна быть 'Сброс'`);
  assert(content.includes('>Не знаю<'), `${fileName}: первая кнопка оценки должна называться "Не знаю"`);

  // Ж) Функция formatCardAnswerHTML и структурирование ответов с точкой с запятой
  assert(/if\s*\(\s*s\.includes\(\s*['"];['"]\s*\)\s*&&\s*!s\.includes\(\s*['"]```['"]\s*\)\s*\)/.test(content), `${fileName}: formatCardAnswerHTML должна разбивать ответы с ';'`);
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
  const s = String(rawAnswer).trim();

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
      const isSimpleToken = /^[A-Za-z_@.$][A-Za-z0-9_.-]*(\(\))?$/.test(trimmedCode)
        || /^\d+$/.test(trimmedCode)
        || /^O\([^)]+\)$/.test(trimmedCode)
        || /^[<>&|=+\-*/:~!]+$/.test(trimmedCode);
      const isCapsuleCode = !isSimpleToken && (
        trimmedCode.includes(' ') ||
        (/[([{=+\-*/<>|&~:%]/.test(trimmedCode) && trimmedCode.length >= 4)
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
  const { html, sandbox, allDecks, cardsJson } = loadCardRenderersAndDecks();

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

  // Защита fenced-блоков от буквального <code>WHERE</code> / <code>GROUP BY</code> внутри <pre>
  const sqlFenced = sandbox.formatRichInlineText('Запрос:\n```sql\nSELECT department\nFROM employees\nWHERE active = 1\nGROUP BY department;\n```');
  assert(!/&lt;code&gt;/i.test(sqlFenced), 'formatRichInlineText не должен вставлять буквальный <code> внутрь fenced <pre>');

  // Защита кавычек-ёлочек с ';' от разрыва пополам в formatCardAnswerHTML
  const semiInQuotes = sandbox.formatCardAnswerHTML('<code>CONFLICT</code>; затем сообщение «Automatic merge failed; fix conflicts».');
  assert(semiInQuotes.includes('«Automatic merge failed; fix conflicts»'), 'formatCardAnswerHTML не должен разрывать «...» по ";" внутри кавычек');

  // Защита английских сообщений об ошибках в "..." и «...» от ложного autoWrap + цельный from X import Y
  const enQuoteOut = sandbox.formatRichInlineText('Выведет "Task was destroyed but it is pending" и «\'Point\' object has no attribute \'__dict__\'»');
  assert(!enQuoteOut.includes('<code'), 'autoWrap не должен оборачивать фрагменты внутри английских сообщений об ошибках');
  const fromImportOut = sandbox.formatRichInlineText('через from app.api import fetch');
  assert(extractCodeTexts(fromImportOut).includes('from app.api import fetch'), 'autoWrap должен оборачивать from X import Y целиком');

  // Неделимый класс fc-code-atom для коротких инлайн-кодов (<= 28 симв.)
  const atomShort = sandbox.formatRichInlineText('Оператор <code>case _</code> и <code>Global Interpreter Lock</code>');
  assert((atomShort.match(/fc-code-atom/g) || []).length === 2, 'Короткие инлайн-коды <= 28 симв. должны получать класс fc-code-atom');

  // Защита от отрыва звёздочек у *args и **kwargs
  const starArgsOut = sandbox.formatRichInlineText('Позиционные (*args) и именованные (**kwargs)');
  assert(!/\*+<code/i.test(starArgsOut), 'autoWrap не должен отрывать * / ** от *args и **kwargs');
  assert(extractCodeTexts(starArgsOut).includes('*args') && extractCodeTexts(starArgsOut).includes('**kwargs'), 'autoWrap должен оборачивать *args и **kwargs целиком');

  // Защита от дробления сообщений об ошибках и сложных инлайн-конструкций
  const errTailOut = sandbox.formatRichInlineText("<code>TypeError</code>: f() missing 1 required keyword-only argument: 'b'");
  assert.deepStrictEqual(extractCodeTexts(errTailOut), ['TypeError'], 'autoWrap не должен вырывать f() из английского сообщения об ошибке');

  const suppressOut = sandbox.formatRichInlineText('Используйте contextlib.suppress(KeyError), LEFT JOIN, UNION ALL, m[u][v], from .models import models, *.domain.com и autospec=True');
  const suppressCodes = extractCodeTexts(suppressOut);
  assert(suppressCodes.includes('contextlib.suppress(KeyError)'), 'autoWrap должен оборачивать contextlib.suppress(KeyError) целиком');
  assert(suppressCodes.includes('LEFT JOIN') && suppressCodes.includes('UNION ALL'), 'autoWrap должен оборачивать LEFT JOIN и UNION ALL целиком');
  assert(suppressCodes.includes('m[u][v]'), 'autoWrap должен оборачивать 2D-индекс m[u][v] целиком');
  assert(suppressCodes.includes('from .models import models'), 'autoWrap должен оборачивать относительный импорт целиком');
  assert(suppressCodes.includes('*.domain.com'), 'autoWrap должен оборачивать wildcard-домен целиком');
  assert(suppressCodes.includes('autospec=True'), 'autoWrap должен оборачивать kwarg autospec=True целиком');

  const bigOMathOut = sandbox.formatRichInlineText('Сложность $O(N \\cdot M)$, $O(V + E)$ и O(N log k)');
  assert(!/<span class="math-formula">\s*<span class="math-formula">/i.test(bigOMathOut), 'Big-O и LaTeX не должны давать вложенный .math-formula');
  assert(bigOMathOut.includes('O(N · M)') && !bigOMathOut.includes('cdot'), '\\cdot в формуле должен заменяться на ·');
  assert(bigOMathOut.includes('<span class="math-formula">O(N log k)</span>'), 'O(N log k) должен форматироваться как .math-formula');

  assert(html.includes('formatRichInlineText(kw)'), 'renderHrTermsTabHTML должна форматировать keywords[] через formatRichInlineText');
  assert(html.includes('<div class="zen-solution-explain">${formatTaskRichHTML(explanationText)}</div>'), 'Объяснение в экране практики (.zen-solution-explain) должно рендериться через formatTaskRichHTML');
  assert(html.includes('.zen-solution-explain code:not(pre code)'), 'В CSS должен быть стиль инлайн-кода для .zen-solution-explain');

  // Глобальная сверка ALL_DECKS_COMBINED === data/content/cards.json и инварианты всех 6316 публичных карточек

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
    for (let m = reParen.exec(noPre); m !== null; m = reParen.exec(noPre)) {
      const inner = decodeBasic(stripTags(m[1]));
      const op = (inner.match(/\(/g) || []).length;
      const cl = (inner.match(/\)/g) || []).length;
      assert(!(op > cl && m[2] === ')'), `${loc} [${field}]: обрыв скобки в inline code: ${inner}`);
    }

    const preRe = /<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
    for (let m = preRe.exec(rend); m !== null; m = preRe.exec(rend)) {
      const plain = decodeBasic(stripTags(m[1]));
      if (!/html|xml|xss|jinja|markdown|template/i.test(raw)) {
        assert(!/<(?:code|span|strong|div|pre)\b/i.test(plain), `${loc} [${field}]: буквальный HTML-тег внутри <pre>: ${plain.slice(0, 80)}`);
      }
      for (const ln of plain.split('\n')) {
        assert(ln.length <= 46, `${loc} [${field}]: строка <pre> длиннее 46 символов (${ln.length}): ${ln}`);
      }
    }

    const capRe = /<div class="fc-code-capsule[^"]*">\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/div>/gi;
    for (let m = capRe.exec(rend); m !== null; m = capRe.exec(rend)) {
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
    assert(!(/[^.]\.\.$|[:?!;]\.$/.test(fullPlain) && !/\.\.\.$/.test(fullPlain)), `${loc} [${field}]: двойная терминальная пунктуация: ${fullPlain.slice(-25)}`);
  }

  let checkedCount = 0;
  for (const [did, deck] of Object.entries(allDecks)) {
    const jc = (cardsJson[did]?.cards) || [];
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

  // 4. Глобальная проверка инлайн-форматирования всех практических задач (explanation, desc, hints)
  const tasksDir = path.join(ROOT, 'data', 'content', 'tasks');
  const taskFiles = fs.readdirSync(tasksDir).filter(f => f.endsWith('.json') && f !== 'manifest.json');
  let checkedPracticeTasks = 0;
  let checkedPracticeExplanations = 0;
  for (const tf of taskFiles) {
    const arr = JSON.parse(fs.readFileSync(path.join(tasksDir, tf), 'utf8'));
    for (const t of arr) {
      checkedPracticeTasks++;
      const fields = [];
      if (t.desc) fields.push(['desc', t.desc, sandbox.formatTaskRichHTML(t.desc)]);
      if (t.explanation) {
        checkedPracticeExplanations++;
        fields.push(['explanation', t.explanation, sandbox.formatTaskRichHTML(t.explanation)]);
      }
      const hints = Array.isArray(t.socraticSteps) ? t.socraticSteps : (Array.isArray(t.hints) ? t.hints : (t.hint ? [t.hint] : []));
      hints.forEach((h, hi) => {
        if (h) fields.push([`hint[${hi}]`, h, sandbox.formatTaskRichHTML(h, { inline: true })]);
      });
      for (const [fn, _rawVal, rendVal] of fields) {
        const loc = `${tf}#${t.id}.${fn}`;
        const noPre = rendVal.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
        assert(!rendVal.includes('```') && !noPre.includes('`'), `${loc}: остались сырые бэктики после форматирования`);
        assert(!/<span class="math-formula">\s*<span class="math-formula">/i.test(rendVal), `${loc}: вложенный .math-formula`);
        assert(!/https?:\/\/[^\s<]*<code/i.test(noPre), `${loc}: разрыв URL тегом <code>`);
        assert(!/(?:^|[\s(«"'—–-])\.<code/i.test(noPre), `${loc}: оторванная точка перед <code>`);
        assert(!/<code\b[^>]*>(?:(?!<\/code>).)*<code\b/i.test(noPre), `${loc}: вложенный тег <code>`);
        const openC = (noPre.match(/<code\b/gi) || []).length;
        const closeC = (noPre.match(/<\/code>/gi) || []).length;
        assert.strictEqual(openC, closeC, `${loc}: непарные теги <code> (${openC} vs ${closeC})`);
      }
    }
  }
  console.log(`✓ Регрессия инлайн-форматирования практик пройдена по ${checkedPracticeTasks} задачам (${checkedPracticeExplanations} объяснений, 0 дефектов).`);
})();

console.log('Все проверки консистентности карточек SRS выполнены успешно (100%).');
process.exit(0);
