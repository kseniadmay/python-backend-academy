#!/usr/bin/env node

/**
 * test_cards_char_layout_guard.js
 *
 * Строгий прекоммитный посимвольный и вёрсточный страж всех публичных карточек платформы
 * (SRS-колоды ALL_DECKS_COMBINED + Active Rescue, HR_KEYWORD_CARDS, TECH_INTERVIEW_CARDS):
 * 1. Побайтовый паритет standards/standards.html === academy.html и SSOT ALL_DECKS_COMBINED === data/content/cards.json.
 * 2. Посимвольная чистота Unicode: запрет U+FFFD, управляющих/невидимых/BiDi/BOM/NBSP/CR/TAB,
 *    строгий белый список кодовых точек, детектор mojibake и омоглифов (кириллица+латиница в одном слове).
 * 3. Микротипографика: пробелы, пунктуация, ёлочки «...», запрет прямых кавычек вокруг кириллицы,
 *    парность ()/[]/{}/«»/", запрет висячего дефиса " - ", повторов слов, опечаток технологий,
 *    склеек слов и инлайн-тегов.
 * 4. HTML-вёрстка и мобильная ширина 390px: баланс тегов в исходнике, рендере и Active Rescue,
 *    запрет опасных/пустых/вложенных тегов, битых и двойных сущностей, сырого markdown,
 *    лимиты <= 46 симв. для <pre>/.fc-code-capsule и <= 28 симв. для .fc-code-atom.
 * 5. Каноны Clean Human UI, No Fluff и уникальность вопросов внутри колоды.
 * 6. Встроенные негативные self-test кейсы (гарантия срабатывания каждого правила).
 */

const assert = require('assert');
const { loadCardRenderersAndDecks } = require('./test_helpers');

const VOID_TAGS = new Set(['br', 'hr', 'img', 'wbr', 'input']);
const ALLOWED_HTML_TAGS = new Set([
  'code', 'pre', 'span', 'div', 'strong', 'b', 'em', 'i',
  'br', 'p', 'ul', 'ol', 'li', 'sup', 'sub', 'small',
  'mark', 'kbd', 'u', 's', 'del', 'hr', 'button'
]);

const ALLOWED_MIXED_SCRIPT_WORDS = new Set([
  'ЮKassa', 'значение_if', 'значение_else', '_Класс__name'
]);

const ALLOWED_CYR_CAMEL_WORDS = new Set([
  'ИмяКласса'
]);

const DOUBLE_ESCAPED_ALLOWLIST = new Set([
  'Ф-125#1:a',
  'Ф-125#1:rescue'
]);

const TECH_SPELLING_RULES = [
  { re: /\bFastapi\b/, expected: 'FastAPI' },
  { re: /\bPostgresql\b/, expected: 'PostgreSQL' },
  { re: /\bSqlalchemy\b/, expected: 'SQLAlchemy' },
  { re: /\bJavascript\b/, expected: 'JavaScript' },
  { re: /\bRabbitmq\b/, expected: 'RabbitMQ' },
  { re: /\bMongodb\b/, expected: 'MongoDB' },
  { re: /\bGraphql\b/, expected: 'GraphQL' },
  { re: /\bGithub\b/, expected: 'GitHub' },
  { re: /\bGitlab\b/, expected: 'GitLab' }
];

const BAD_INVISIBLE_RE = /[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B\u200C\u200E\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/;
const EXOTIC_SPACE_RE = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/;
const MOJIBAKE_RE = /(?:Р[А-Яа-яЁё\u0400-\u045F]|С[А-Яа-яЁё\u0400-\u045F]|Ð[\x80-\xBF]|Ñ[\x80-\xBF]){2,}/;

function decodeBasic(str) {
  return String(str || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function stripTagsBlockAware(str) {
  return String(str || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:div|p|li|pre|ul|ol)>/gi, '\n')
    .replace(/<[^>]+>/g, '');
}

function stripTagsInline(str) {
  return String(str || '').replace(/<[^>]+>/g, '');
}

function snippetAt(str, idx, radius) {
  const r = radius || 36;
  const s = String(str || '');
  const start = Math.max(0, idx - r);
  const end = Math.min(s.length, idx + r);
  const frag = s.slice(start, end).replace(/\n/g, '\\n');
  return (start > 0 ? '…' : '') + frag + (end < s.length ? '…' : '');
}

function isAllowedCodePoint(cp) {
  if (cp === 0x0A || (cp >= 0x20 && cp <= 0x7E)) return true; // ASCII printable + LF
  if ((cp >= 0x0410 && cp <= 0x044F) || cp === 0x0401 || cp === 0x0451) return true; // Кириллица А-яЁё
  if (
    cp === 0x00AB || cp === 0x00BB || // « »
    cp === 0x00B0 || cp === 0x00B1 || cp === 0x00B2 || cp === 0x00B3 ||
    cp === 0x00B7 || cp === 0x00D7 || cp === 0x00F7 || // ° ± ² ³ · × ÷
    cp === 0x00A7 || cp === 0x00A9 || // § ©
    cp === 0x2013 || cp === 0x2014 || cp === 0x2022 || cp === 0x2026 || // – — • …
    cp === 0x2116 || cp === 0x20BD || cp === 0x20AC || // № ₽ €
    cp === 0xFE0F || cp === 0x200D // emoji variation selector & ZWJ
  ) return true;
  if (cp >= 0x2070 && cp <= 0x209F) return true; // superscripts/subscripts
  if (cp >= 0x2190 && cp <= 0x21FF) return true; // arrows
  if (cp >= 0x2200 && cp <= 0x22FF) return true; // math operators
  if (cp >= 0x2500 && cp <= 0x257F) return true; // box drawing
  if (cp >= 0x2600 && cp <= 0x27BF) return true; // misc symbols & dingbats
  if (cp >= 0x1F300 && cp <= 0x1FAFF) return true; // emoji
  return false;
}

function validateHtmlTree(htmlStr, loc, field, stage, issues, allowUnsafeTags) {
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*?)?\/?>/g;
  const stack = [];
  for (let m = tagRe.exec(htmlStr); m !== null; m = tagRe.exec(htmlStr)) {
    const full = m[0];
    const tag = m[1].toLowerCase();
    if (!allowUnsafeTags && !ALLOWED_HTML_TAGS.has(tag)) {
      issues.push({ loc, field, rule: `${stage}_disallowed_tag`, detail: `Запрещённый тег <${tag}> на pos=${m.index}: ${snippetAt(htmlStr, m.index)}` });
    }
    if (/\son[a-z]+\s*=|javascript\s*:/i.test(full)) {
      issues.push({ loc, field, rule: `${stage}_unsafe_attr`, detail: `Опасный HTML-атрибут в ${full}` });
    }
    if (full.startsWith('</')) {
      if (stack.length === 0 || stack[stack.length - 1] !== tag) {
        issues.push({
          loc,
          field,
          rule: `${stage}_unbalanced_html`,
          detail: `Несогласованный </${tag}> на pos=${m.index} (стек: [${stack.join(', ')}]): ${snippetAt(htmlStr, m.index)}`
        });
        return;
      }
      stack.pop();
    } else if (!full.endsWith('/>') && !VOID_TAGS.has(tag)) {
      stack.push(tag);
    }
  }
  if (stack.length > 0) {
    issues.push({ loc, field, rule: `${stage}_unclosed_html`, detail: `Незакрытые теги [${stack.join(', ')}]: ${snippetAt(htmlStr, 0, 50)}` });
  }
  const withoutTags = htmlStr.replace(tagRe, '');
  const badAngleIdx = withoutTags.search(/[<>]/);
  if (badAngleIdx !== -1) {
    issues.push({
      loc,
      field,
      rule: `${stage}_raw_angle_bracket`,
      detail: `Неэкранированный символ '${withoutTags[badAngleIdx]}' на pos=${badAngleIdx}: ${snippetAt(withoutTags, badAngleIdx)}`
    });
  }
}

/**
 * Единая функция строгой посимвольной и вёрсточной валидации одного поля карточки.
 * Возвращает массив найденных нарушений (пустой массив === безупречно).
 */
function validateCardField({ loc, field, raw, rend, kind, renderer }) {
  const issues = [];
  const allowKey = `${loc}:${field}`;

  // 1. Базовая непустота и границы исходника
  if (typeof raw !== 'string' || !raw.trim()) {
    issues.push({ loc, field, rule: 'empty_field', detail: 'Поле карточки пустое или не является строкой' });
    return issues;
  }
  if (raw !== raw.trim()) {
    issues.push({ loc, field, rule: 'raw_outer_whitespace', detail: `Ведущие/хвостовые пробелы в исходнике: ${JSON.stringify(raw.slice(0, 60))}` });
  }
  if (/[ \t]+$/m.test(raw)) {
    issues.push({ loc, field, rule: 'raw_line_trailing_ws', detail: `Хвостовой пробел в строке исходника: ${JSON.stringify(raw.slice(0, 80))}` });
  }

  // 2. Посимвольная чистота кодировки и невидимых символов (raw + rend)
  const rawInv = raw.search(BAD_INVISIBLE_RE);
  if (rawInv !== -1) {
    const cp = raw.codePointAt(rawInv).toString(16).toUpperCase().padStart(4, '0');
    issues.push({ loc, field, rule: 'raw_bad_unicode', detail: `Запрещённый символ U+${cp} на pos=${rawInv}: ${snippetAt(raw, rawInv)}` });
  }
  const rendInv = String(rend || '').search(BAD_INVISIBLE_RE);
  if (rendInv !== -1) {
    const cp = rend.codePointAt(rendInv).toString(16).toUpperCase().padStart(4, '0');
    issues.push({ loc, field, rule: 'rend_bad_unicode', detail: `Запрещённый символ U+${cp} в рендере на pos=${rendInv}: ${snippetAt(rend, rendInv)}` });
  }
  const rawExoticWs = raw.search(EXOTIC_SPACE_RE);
  if (rawExoticWs !== -1) {
    const cp = raw.codePointAt(rawExoticWs).toString(16).toUpperCase().padStart(4, '0');
    issues.push({ loc, field, rule: 'raw_exotic_space', detail: `Нестандартный пробел U+${cp} на pos=${rawExoticWs}: ${snippetAt(raw, rawExoticWs)}` });
  }
  if (/[\t\r]/.test(raw)) {
    issues.push({ loc, field, rule: 'raw_tab_or_cr', detail: `Символ табуляции/CR в исходнике: ${JSON.stringify(raw.slice(0, 80))}` });
  }

  // 3. Строгий белый список кодовых точек на всём видимом тексте рендера
  const fullRenderedPlain = decodeBasic(stripTagsBlockAware(rend));
  for (let i = 0; i < fullRenderedPlain.length; i++) {
    const cp = fullRenderedPlain.codePointAt(i);
    if (!isAllowedCodePoint(cp)) {
      const hex = cp.toString(16).toUpperCase().padStart(4, '0');
      issues.push({
        loc,
        field,
        rule: 'disallowed_unicode_char',
        detail: `Недопустимый символ U+${hex} ('${String.fromCodePoint(cp)}') на pos=${i}: ${snippetAt(fullRenderedPlain, i)}`
      });
      break;
    }
    if (cp > 0xFFFF) i++;
  }

  // 4. HTML-сущности и дерево тегов (исходник и рендер)
  if (/&#x27;|&#0?39;|&apos;|&quot;/i.test(raw)) {
    issues.push({ loc, field, rule: 'raw_quote_entity', detail: `Сырая HTML-сущность кавычки в исходнике: ${snippetAt(raw, raw.search(/&#x27;|&#0?39;|&apos;|&quot;/i))}` });
  }
  if (!raw.includes('```') && kind === 'srs') {
    validateHtmlTree(raw, loc, field, 'raw', issues, false);
  }
  validateHtmlTree(rend, loc, field, 'rend', issues, false);

  // Пустые теги (исключая намеренный скрытый маркер .fc-answer-bullet) и пустые атрибуты
  const rendNoHiddenBullet = rend.replace(/<span class="fc-answer-bullet"[^>]*><\/span>/g, '');
  const emptyTagM = rendNoHiddenBullet.match(/<(code|strong|b|em|i|span|div|p|li)(?:\s[^>]*)?>\s*<\/\1>/i);
  if (emptyTagM) {
    issues.push({ loc, field, rule: 'rend_empty_tag', detail: `Пустой HTML-тег ${emptyTagM[0]}` });
  }
  if (/\b(?:class|style)=""/.test(rend)) {
    issues.push({ loc, field, rule: 'rend_empty_attr', detail: `Пустой атрибут class/style в рендере: ${snippetAt(rend, rend.search(/\b(?:class|style)=""/))}` });
  }

  // Вложенные <code> или .math-formula
  if (/<code\b[^>]*>(?:(?!<\/code>)[\s\S])*<code\b/i.test(rend)) {
    issues.push({ loc, field, rule: 'rend_nested_code', detail: 'Вложенный тег <code> внутри <code>' });
  }
  if (/<span class="math-formula">\s*<span class="math-formula">/i.test(rend)) {
    issues.push({ loc, field, rule: 'rend_nested_math', detail: 'Вложенный <span class="math-formula">' });
  }

  // Сущности в рендере: двойное экранирование, обрубленные сущности, неэкранированный &
  if (!DOUBLE_ESCAPED_ALLOWLIST.has(allowKey) && /&amp;(?:lt|gt|amp|quot|nbsp|#x?[0-9a-f]+);/i.test(rend)) {
    const idx = rend.search(/&amp;(?:lt|gt|amp|quot|nbsp|#x?[0-9a-f]+);/i);
    issues.push({ loc, field, rule: 'rend_double_escaped_entity', detail: `Двойное экранирование HTML-сущности на pos=${idx}: ${snippetAt(rend, idx)}` });
  }
  if (/&(?:lt|gt|amp|quot|nbsp)(?![a-zA-Z0-9;])/i.test(rend)) {
    const idx = rend.search(/&(?:lt|gt|amp|quot|nbsp)(?![a-zA-Z0-9;])/i);
    issues.push({ loc, field, rule: 'rend_broken_entity', detail: `Обрубленная HTML-сущность на pos=${idx}: ${snippetAt(rend, idx)}` });
  }
  const rendNoEntities = rend.replace(/&(?:[a-zA-Z][a-zA-Z0-9]+|#[0-9]+|#x[0-9a-fA-F]+);/g, '');
  if (rendNoEntities.includes('&')) {
    const idx = rendNoEntities.indexOf('&');
    issues.push({ loc, field, rule: 'rend_unescaped_amp', detail: `Неэкранированный '&' в рендере на pos=${idx}: ${snippetAt(rendNoEntities, idx)}` });
  }

  // Избыточные переносы строк
  if (/\n{3,}/.test(raw) || /(?:<br\s*\/?>\s*){3,}/i.test(rend)) {
    issues.push({ loc, field, rule: 'excessive_line_breaks', detail: 'Избыточные подряд идущие переносы строк (3+)' });
  }

  // 5. Инлайн-код, <pre>, капсулы, атомы, разрывы
  const rendNoPre = rend.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
  if (rend.includes('```') || rendNoPre.includes('`')) {
    issues.push({ loc, field, rule: 'raw_backticks_in_rend', detail: `Сырой бэктик остался в рендере: ${snippetAt(rendNoPre, rendNoPre.indexOf('`'))}` });
  }
  if (/https?:\/\/[^\s<]*<code/i.test(rendNoPre)) {
    issues.push({ loc, field, rule: 'broken_url_code', detail: 'URL разорван тегом <code>' });
  }
  if (/application\/<code/i.test(rendNoPre)) {
    issues.push({ loc, field, rule: 'broken_mime_code', detail: 'MIME-тип разорван тегом <code>' });
  }
  if (/(?:^|[\s(«"'—–-])\.<code/i.test(rendNoPre)) {
    issues.push({ loc, field, rule: 'detached_dot_before_code', detail: 'Оторванная точка перед <code>' });
  }
  if (/[A-Za-z0-9_]+\.<code/i.test(rendNoPre)) {
    issues.push({ loc, field, rule: 'detached_prefix_before_code', detail: 'Оторванный префикс перед <code>' });
  }
  if (/\*+<code\b/i.test(rendNoPre)) {
    issues.push({ loc, field, rule: 'detached_star_before_code', detail: `Оторванная звёздочка перед <code>: ${snippetAt(rendNoPre, rendNoPre.search(/\*+<code\b/i))}` });
  }

  // Обрыв скобки внутри <code>
  const reParen = /<code\b[^>]*>([\s\S]*?)<\/code>(\)?)/gi;
  for (let m = reParen.exec(rendNoPre); m !== null; m = reParen.exec(rendNoPre)) {
    const inner = decodeBasic(stripTagsInline(m[1]));
    if (!inner.trim()) {
      issues.push({ loc, field, rule: 'empty_inline_code', detail: 'Пустой тег <code>' });
    } else if (/^\s|\s$/.test(inner)) {
      issues.push({ loc, field, rule: 'ws_inside_inline_code', detail: `Лишний пробел внутри <code>: ${JSON.stringify(inner)}` });
    }
    const op = (inner.match(/\(/g) || []).length;
    const cl = (inner.match(/\)/g) || []).length;
    if (op > cl && m[2] === ')') {
      issues.push({ loc, field, rule: 'truncated_paren_in_code', detail: `Обрыв скобки в inline code: ${inner}` });
    }
  }

  // Лишний пробел внутри других инлайн-тегов (<strong>, <b>, <em>, <i>, .math-formula)
  const inlineWsRe = /<(strong|b|em|i)\b[^>]*>([\s\S]*?)<\/\1>|<span\b[^>]*class="[^"]*\bmath-formula\b[^"]*"[^>]*>([\s\S]*?)<\/span>/gi;
  for (let m = inlineWsRe.exec(rendNoPre); m !== null; m = inlineWsRe.exec(rendNoPre)) {
    const inner = decodeBasic(stripTagsInline(m[2] !== undefined ? m[2] : m[3]));
    if (inner.trim() && (/^\s|\s$/.test(inner))) {
      issues.push({ loc, field, rule: 'ws_inside_inline_tag', detail: `Лишний пробел внутри инлайн-тега: ${JSON.stringify(inner)}` });
    }
  }

  // Лимит ширины .fc-code-atom <= 28 символов (чтобы nowrap не ломал 390px)
  const atomRe = /<code\b[^>]*class="[^"]*\bfc-code-atom\b[^"]*"[^>]*>([\s\S]*?)<\/code>/gi;
  for (let m = atomRe.exec(rendNoPre); m !== null; m = atomRe.exec(rendNoPre)) {
    const inner = decodeBasic(stripTagsInline(m[1]));
    if (inner.length > 28) {
      issues.push({ loc, field, rule: 'code_atom_exceeds_28', detail: `fc-code-atom длиннее 28 симв. (${inner.length}): ${inner}` });
    }
  }

  // Лимит ширины строк <pre> и .fc-code-capsule <= 46 символов (Mobile-First 390px)
  const preRe = /<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
  for (let m = preRe.exec(rend); m !== null; m = preRe.exec(rend)) {
    const plain = decodeBasic(stripTagsInline(m[1]));
    if (!/html|xml|xss|jinja|markdown|template/i.test(raw) && /<(?:code|span|strong|div|pre)\b/i.test(plain)) {
      issues.push({ loc, field, rule: 'literal_html_tag_in_pre', detail: `Буквальный HTML-тег внутри <pre>: ${plain.slice(0, 70)}` });
    }
    for (const ln of plain.split('\n')) {
      if (ln.length > 46) {
        issues.push({ loc, field, rule: 'pre_line_exceeds_46', detail: `Строка <pre> длиннее 46 симв. (${ln.length}): ${ln}` });
      }
    }
  }

  const capRe = /<div class="fc-code-capsule[^"]*">\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/div>/gi;
  for (let m = capRe.exec(rend); m !== null; m = capRe.exec(rend)) {
    const plain = decodeBasic(stripTagsInline(m[1]));
    for (const ln of plain.split('\n')) {
      if (ln.length > 46) {
        issues.push({ loc, field, rule: 'capsule_line_exceeds_46', detail: `Строка капсулы длиннее 46 симв. (${ln.length}): ${ln}` });
      }
    }
  }

  // Непустые пункты .fc-answer-item и запрет склейки парного сравнения
  const itemRe = /<div class="fc-answer-item">([\s\S]*?)<\/div>/gi;
  for (let m = itemRe.exec(rend); m !== null; m = itemRe.exec(rend)) {
    const plain = decodeBasic(stripTagsBlockAware(m[1])).trim();
    if (!plain || plain.length < 2 || /^[•\-—–.,;:!?]+$/.test(plain)) {
      issues.push({ loc, field, rule: 'empty_answer_item', detail: `Пустой или мусорный .fc-answer-item: ${m[0]}` });
    }
  }
  if (field === 'a' && renderer === 'formatCardAnswerHTML' && raw.includes(';') && !raw.includes('```')) {
    const itemCount = (rend.match(/class="fc-answer-item"/g) || []).length;
    if (rend.includes('fc-answer-multiline') && itemCount === 1) {
      const parts = raw.split(';');
      const hasDash = /\s(?:—|–)\s/.test(stripTagsInline(parts[0] || '')) && /\s(?:—|–)\s/.test(stripTagsInline(parts[1] || ''));
      if (hasDash) {
        issues.push({ loc, field, rule: 'collapsed_dash_comparison', detail: 'Парное сравнение с тире через ";" склеено в один пункт' });
      }
    }
  }

  // 6. Посимвольная микротипографика прозы (инлайн-код и формулы заменены точными атомами без лишних пробелов)
  const rendProseHtml = rend
    .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '\n[PRE]\n')
    .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '[CODE]')
    .replace(/<span\b[^>]*class="[^"]*\bmath-formula\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '[MATH]');
  const prosePlain = decodeBasic(stripTagsBlockAware(rendProseHtml));

  if (MOJIBAKE_RE.test(prosePlain)) {
    const idx = prosePlain.search(MOJIBAKE_RE);
    issues.push({ loc, field, rule: 'mojibake_detected', detail: `Подозрение на битую кодировку на pos=${idx}: ${snippetAt(prosePlain, idx)}` });
  }
  if (/\*\*|~~/.test(prosePlain)) {
    const idx = prosePlain.search(/\*\*|~~/);
    issues.push({ loc, field, rule: 'raw_markdown_in_prose', detail: `Сырой markdown в прозе на pos=${idx}: ${snippetAt(prosePlain, idx)}` });
  }
  if (/\\n|\\t|\\r|\\"/.test(prosePlain)) {
    const idx = prosePlain.search(/\\n|\\t|\\r|\\"/);
    issues.push({ loc, field, rule: 'literal_escape_in_prose', detail: `Буквальный escape в прозе на pos=${idx}: ${snippetAt(prosePlain, idx)}` });
  }

  // Парность ёлочек « » и прямых двойных кавычек " в прозе
  let guilDepth = 0;
  let guilBad = false;
  for (let i = 0; i < prosePlain.length; i++) {
    const ch = prosePlain[i];
    if (ch === '«') guilDepth++;
    else if (ch === '»') {
      guilDepth--;
      if (guilDepth < 0) { guilBad = true; break; }
    }
  }
  if (guilBad || guilDepth !== 0) {
    issues.push({ loc, field, rule: 'unbalanced_guillemets', detail: `Непарные кавычки-ёлочки «»: ${snippetAt(prosePlain, 0, 70)}` });
  }
  if (((prosePlain.match(/"/g) || []).length % 2) !== 0) {
    issues.push({ loc, field, rule: 'unbalanced_double_quotes', detail: `Нечётное число прямых кавычек " в прозе: ${snippetAt(prosePlain, 0, 70)}` });
  }

  for (const line of prosePlain.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    if (/ {2,}/.test(t)) {
      const idx = t.search(/ {2,}/);
      issues.push({ loc, field, rule: 'double_space_prose', detail: `Двойной пробел на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/\s+[,.;:!?](?!\.)/.test(t)) {
      const idx = t.search(/\s+[,.;:!?](?!\.)/);
      issues.push({ loc, field, rule: 'space_before_punct', detail: `Лишний пробел перед пунктуацией на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/\(\s+|\s+\)|«\s+|\s+»/.test(t)) {
      const idx = t.search(/\(\s+|\s+\)|«\s+|\s+»/);
      issues.push({ loc, field, rule: 'space_inside_bracket_or_quote', detail: `Лишний пробел внутри скобки/кавычки на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/[,;][А-Яа-яЁё]/.test(t)) {
      const idx = t.search(/[,;][А-Яа-яЁё]/);
      issues.push({ loc, field, rule: 'missing_space_after_comma_semi', detail: `Пропущен пробел после запятой/точки с запятой на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/[)»][А-Яа-яЁё]/.test(t)) {
      const idx = t.search(/[)»][А-Яа-яЁё]/);
      issues.push({ loc, field, rule: 'missing_space_after_close_delim', detail: `Пропущен пробел после закрывающей скобки/кавычки на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/[а-яё]\.[А-ЯЁ]/.test(t)) {
      const idx = t.search(/[а-яё]\.[А-ЯЁ]/);
      issues.push({ loc, field, rule: 'missing_space_after_dot', detail: `Пропущен пробел после точки на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/[А-Яа-яЁё]\[(?:CODE|MATH)\]|\[(?:CODE|MATH)\][А-Яа-яЁё]/.test(t)) {
      const idx = t.search(/[А-Яа-яЁё]\[(?:CODE|MATH)\]|\[(?:CODE|MATH)\][А-Яа-яЁё]/);
      issues.push({ loc, field, rule: 'code_or_math_glued_to_cyrillic', detail: `Склейка кириллицы с inline-кодом/формулой на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/ - /.test(t)) {
      const idx = t.indexOf(' - ');
      issues.push({ loc, field, rule: 'spaced_hyphen_in_prose', detail: `Висячий дефис " - " вместо тире на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/[„“”‘’]/.test(t)) {
      const idx = t.search(/[„“”‘’]/);
      issues.push({ loc, field, rule: 'non_canonical_quotes', detail: `Неканонические кавычки на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/"[А-Яа-яЁё]|[А-Яа-яЁё]"/.test(t)) {
      const idx = t.search(/"[А-Яа-яЁё]|[А-Яа-яЁё]"/);
      issues.push({ loc, field, rule: 'straight_quotes_around_cyrillic', detail: `Прямые кавычки "..." вокруг кириллицы (нужны «...») на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/^[,.;:!?)\]]/.test(t)) {
      issues.push({ loc, field, rule: 'line_starts_with_punct', detail: `Строка начинается с пунктуации: ${snippetAt(t, 0)}` });
    }
    if (/,,|;;|,\.|\.\?|\?!|!\?/.test(t)) {
      const idx = t.search(/,,|;;|,\.|\.\?|\?!|!\?/);
      issues.push({ loc, field, rule: 'double_punctuation', detail: `Битая двойная пунктуация на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    if (/(?<!\.)\.\.(?!\.)/.test(t) && !/\(\.\.\)/.test(t)) {
      const idx = t.search(/(?<!\.)\.\.(?!\.)/);
      issues.push({ loc, field, rule: 'double_dot', detail: `Двойная точка ".." на pos=${idx}: ${snippetAt(t, idx)}` });
    }
    const dupWord = t.match(/(?:^|[\s(«])([А-Яа-яЁё]{2,})\s+\1(?=$|[\s.,;:!?»)])/i);
    if (dupWord) {
      issues.push({ loc, field, rule: 'repeated_word', detail: `Случайный повтор слова "${dupWord[1]} ${dupWord[1]}": ${snippetAt(t, dupWord.index)}` });
    }
    const cyrCamel = t.match(/[А-Яа-яЁё]*[а-яё][А-ЯЁ][А-Яа-яЁё]*/);
    if (cyrCamel && !ALLOWED_CYR_CAMEL_WORDS.has(cyrCamel[0])) {
      issues.push({ loc, field, rule: 'cyrillic_camel_glue', detail: `Склейка русских слов "${cyrCamel[0]}": ${snippetAt(t, cyrCamel.index)}` });
    }
    for (const rule of TECH_SPELLING_RULES) {
      if (rule.re.test(t)) {
        issues.push({ loc, field, rule: 'tech_spelling_glitch', detail: `Опечатка регистра термина (ожидается ${rule.expected}): ${snippetAt(t, t.search(rule.re))}` });
      }
    }
  }

  // 7. Омоглифы (смешение кириллицы и латиницы в одном слитном слове) и парность скобок вне <pre>
  const plainNoPre = decodeBasic(stripTagsBlockAware(rendNoPre));
  const words = plainNoPre.match(/[A-Za-zА-Яа-яЁё0-9_]+/g) || [];
  for (const w of words) {
    if (/[A-Za-z]/.test(w) && /[А-Яа-яЁё]/.test(w) && !ALLOWED_MIXED_SCRIPT_WORDS.has(w)) {
      issues.push({ loc, field, rule: 'mixed_script_homoglyph', detail: `Смешение кириллицы и латиницы в слове "${w}"` });
    }
  }

  for (const line of plainNoPre.split('\n')) {
    const cleaned = line
      .replace(/(?:^|[.:;]\s+|\s+и\s+)\d+\)\s+/g, ' ')
      .replace(/\[[a-zA-Z0-9_.\-+\u2212\s]+,\s*[a-zA-Z0-9_.\-+\u2212\s]+\)/g, ' ')
      .replace(/\([a-zA-Z0-9_.\-+\u2212\s]+,\s*[a-zA-Z0-9_.\-+\u2212\s]+\]/g, ' ');
    let p = 0, b = 0, c = 0, bad = false;
    for (const ch of cleaned) {
      if (ch === '(') p++; else if (ch === ')') { p--; if (p < 0) bad = true; }
      if (ch === '[') b++; else if (ch === ']') { b--; if (b < 0) bad = true; }
      if (ch === '{') c++; else if (ch === '}') { c--; if (c < 0) bad = true; }
    }
    if (bad || p !== 0 || b !== 0 || c !== 0) {
      issues.push({ loc, field, rule: 'unbalanced_brackets', detail: `Несбалансированные скобки (p=${p}, b=${b}, c=${c}): ${snippetAt(line, 0, 75)}` });
    }
  }

  // Двойная терминальная пунктуация
  const fullPlainTrim = decodeBasic(stripTagsInline(rend)).trim();
  if (/[^.]\.\.$|[:?!;]\.$/.test(fullPlainTrim) && !/\.\.\.$/.test(fullPlainTrim)) {
    issues.push({ loc, field, rule: 'double_terminal_punct', detail: `Двойная терминальная пунктуация: "${fullPlainTrim.slice(-25)}"` });
  }

  // 8. Канонические правила SRS-полей
  if (kind === 'srs' && field === 'q') {
    const t = plainNoPre.trim();
    if (!t.endsWith('?')) {
      issues.push({ loc, field, rule: 'srs_q_missing_qmark', detail: `SRS-вопрос не оканчивается на "?": ${t.slice(-40)}` });
    }
    if (/^[а-яё]/.test(t)) {
      issues.push({ loc, field, rule: 'srs_q_lowercase_start', detail: `SRS-вопрос начинается со строчной буквы: ${t.slice(0, 40)}` });
    }
    const qWithoutCodeAndEntities = raw
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`\n]+`/g, '')
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '')
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '')
      .replace(/&[a-zA-Z0-9#]+;/g, '');
    if (qWithoutCodeAndEntities.includes(';')) {
      issues.push({ loc, field, rule: 'srs_q_semicolon', detail: `SRS-вопрос содержит ";" вне кода (сцепка): ${raw.slice(0, 80)}` });
    }
  }
  if (kind === 'srs' && field === 'a') {
    const t = plainNoPre.trim();
    const rawTrim = raw.trim();
    if (t.endsWith(',') || rawTrim.endsWith(',')) {
      issues.push({ loc, field, rule: 'srs_a_trailing_comma', detail: `SRS-ответ обрывается на запятой: ${rawTrim.slice(-40)}` });
    }
  }

  // 9. Каноны платформы: Clean Human UI + No Fluff + запрещённые слова
  if (/(?<![А-Яа-яЁёA-Za-z0-9_])(?:К|Ф)-\d{2,3}(?![А-Яа-яЁёA-Za-z0-9_])|(?<![А-Яа-яЁёA-Za-z0-9_])(?:Юнит|Unit)\s+\d+\.\d+(?![А-Яа-яЁёA-Za-z0-9_])|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(fullRenderedPlain)) {
    issues.push({ loc, field, rule: 'clean_human_ui_leak', detail: `Утечка технического кода/UUID в UI: ${snippetAt(fullRenderedPlain, 0, 75)}` });
  }
  if (/(?:Ментальная модель|Аналогия|Метафора|Дидактический пример|Интуиция)\s*:/i.test(fullRenderedPlain)) {
    issues.push({ loc, field, rule: 'meta_label_leak', detail: `Запрещённый методический ярлык: ${snippetAt(fullRenderedPlain, 0, 75)}` });
  }
  if (/кодди|coddy/i.test(fullRenderedPlain)) {
    issues.push({ loc, field, rule: 'prohibited_term_leak', detail: `Запрещённый термин в тексте карточки: ${snippetAt(fullRenderedPlain, 0, 75)}` });
  }

  return issues;
}

function runSelfTests(sandbox) {
  const cases = [
    { name: 'U+FFFD', raw: 'Что делает \uFFFD?', kind: 'srs', field: 'q', expectRule: 'raw_bad_unicode' },
    { name: 'ZWSP U+200B', raw: 'Что делает\u200B цикл?', kind: 'srs', field: 'q', expectRule: 'raw_bad_unicode' },
    { name: 'NBSP U+00A0', raw: 'Что делает\u00A0цикл?', kind: 'srs', field: 'q', expectRule: 'raw_exotic_space' },
    { name: 'Homoglyph Pythоn', raw: 'Как работает Pythоn?', kind: 'srs', field: 'q', expectRule: 'mixed_script_homoglyph' },
    { name: 'Double space', raw: 'Как  работает словарь?', kind: 'srs', field: 'q', expectRule: 'double_space_prose' },
    { name: 'Space before comma', raw: 'Списки , кортежи и словари.', kind: 'srs', field: 'a', expectRule: 'space_before_punct' },
    { name: 'Missing space after comma', raw: 'Списки,кортежи и словари.', kind: 'srs', field: 'a', expectRule: 'missing_space_after_comma_semi' },
    { name: 'Straight quotes Cyrillic', raw: 'Метод работает "из коробки".', kind: 'srs', field: 'a', expectRule: 'straight_quotes_around_cyrillic' },
    { name: 'Unbalanced guillemet', raw: 'Возвращает «живой объект.', kind: 'srs', field: 'a', expectRule: 'unbalanced_guillemets' },
    { name: 'Spaced hyphen', raw: 'Словарь - это хеш-таблица.', kind: 'srs', field: 'a', expectRule: 'spaced_hyphen_in_prose' },
    { name: 'Repeated word', raw: 'Приводит к росту числа строк строк.', kind: 'srs', field: 'a', expectRule: 'repeated_word' },
    { name: 'Unclosed HTML tag', raw: 'Использует <code>dict для поиска.', kind: 'srs', field: 'a', expectRule: 'raw_unclosed_html' },
    { name: 'Code glued to Cyrillic', raw: 'Функция<code>len()</code> возвращает длину.', kind: 'srs', field: 'a', expectRule: 'code_or_math_glued_to_cyrillic' },
    { name: 'Unbalanced parens', raw: 'Сложность (O(n) по времени.', kind: 'srs', field: 'a', expectRule: 'unbalanced_brackets' },
    { name: 'Tech spelling glitch', raw: 'В Fastapi используется Starlette.', kind: 'srs', field: 'a', expectRule: 'tech_spelling_glitch' },
    { name: 'Clean Human UI leak', raw: 'Смотри подробнее в К-004.', kind: 'srs', field: 'a', expectRule: 'clean_human_ui_leak' },
    { name: 'Meta label leak', raw: 'Ментальная модель: склад коробок.', kind: 'srs', field: 'a', expectRule: 'meta_label_leak' },
    { name: 'Long code line > 46', raw: 'Пример:\n```python\nvery_long_variable_name_exceeding_limit = 1234567890\n```', kind: 'tech', field: 'answer', expectRule: 'pre_line_exceeds_46' },
    { name: 'Question missing ?', raw: 'Что вернёт список', kind: 'srs', field: 'q', expectRule: 'srs_q_missing_qmark' },
    { name: 'Trailing comma in answer', raw: 'Возвращает новый список,', kind: 'srs', field: 'a', expectRule: 'srs_a_trailing_comma' }
  ];

  for (const tc of cases) {
    let rend;
    let renderer;
    if (tc.kind === 'srs' && tc.field === 'q') {
      rend = sandbox.formatCardQuestionHTML(tc.raw);
      renderer = 'formatCardQuestionHTML';
    } else if (tc.kind === 'srs' && tc.field === 'a') {
      rend = sandbox.formatCardAnswerHTML(tc.raw);
      renderer = 'formatCardAnswerHTML';
    } else {
      rend = sandbox.formatTechCardRichHTML(tc.raw);
      renderer = 'formatTechCardRichHTML';
    }
    const found = validateCardField({
      loc: 'SELF-TEST',
      field: tc.field,
      raw: tc.raw,
      rend,
      kind: tc.kind,
      renderer
    });
    const hasExpected = found.some(it => it.rule === tc.expectRule);
    assert(
      hasExpected,
      `Self-test "${tc.name}" провален: ожидалось правило "${tc.expectRule}", получено: [${found.map(f => f.rule).join(', ')}]`
    );
  }
}

function main() {
  const t0 = Date.now();
  const { sandbox, allDecks, cardsJson, hrCards, techCards } = loadCardRenderersAndDecks();

  // 0. Проверяем, что сам страж корректно ловит все 20 классов дефектов
  runSelfTests(sandbox);

  const allIssues = [];
  let checkedCards = 0;
  let checkedFields = 0;
  let checkedChars = 0;

  // 1. Полная проверка паритета ключей колод ALL_DECKS_COMBINED === data/content/cards.json
  const htmlDeckIds = Object.keys(allDecks).sort();
  const jsonDeckIds = Object.keys(cardsJson).sort();
  assert.deepStrictEqual(htmlDeckIds, jsonDeckIds, 'Список колод в standards/standards.html отличается от data/content/cards.json');

  // 2. Все SRS-карточки (q, a + Active Rescue)
  for (const did of htmlDeckIds) {
    const hc = (allDecks[did]?.cards) || [];
    const jc = (cardsJson[did]?.cards) || [];
    assert.strictEqual(hc.length, jc.length, `Колода ${did}: расхождение числа карточек между standards.html (${hc.length}) и cards.json (${jc.length})`);

    const seenQuestions = new Map();
    for (let i = 0; i < hc.length; i++) {
      const loc = `${did}#${i + 1}`;
      assert.strictEqual(hc[i].q, jc[i].q, `${loc}: текст q в standards.html отличается от cards.json`);
      assert.strictEqual(hc[i].a, jc[i].a, `${loc}: текст a в standards.html отличается от cards.json`);

      const normQ = decodeBasic(stripTagsInline(hc[i].q)).toLowerCase().trim();
      if (seenQuestions.has(normQ)) {
        allIssues.push({ loc, field: 'q', rule: 'duplicate_q_in_deck', detail: `Дубликат вопроса (совпадает с ${seenQuestions.get(normQ)}): ${hc[i].q.slice(0, 70)}` });
      } else {
        seenQuestions.set(normQ, loc);
      }

      const rendQ = sandbox.formatCardQuestionHTML(hc[i].q);
      const rendA = sandbox.formatCardAnswerHTML(hc[i].a);
      allIssues.push(...validateCardField({ loc, field: 'q', raw: hc[i].q, rend: rendQ, kind: 'srs', renderer: 'formatCardQuestionHTML' }));
      allIssues.push(...validateCardField({ loc, field: 'a', raw: hc[i].a, rend: rendA, kind: 'srs', renderer: 'formatCardAnswerHTML' }));

      // Проверка HTML-вёрстки Active Rescue (шторка подсказки)
      const rescueHtml = sandbox.buildActiveRescueScaffoldHTML(hc[i].a, hc[i].q, `${did}:${i}`);
      if (rescueHtml) {
        const rescueIssues = [];
        validateHtmlTree(rescueHtml, loc, 'rescue', 'rescue', rescueIssues, false);
        if (!DOUBLE_ESCAPED_ALLOWLIST.has(`${loc}:rescue`) && /&amp;(?:lt|gt|amp|quot|nbsp|#x?[0-9a-f]+);/i.test(rescueHtml)) {
          rescueIssues.push({ loc, field: 'rescue', rule: 'rescue_double_escaped', detail: `Двойное экранирование в Active Rescue: ${snippetAt(rescueHtml, rescueHtml.search(/&amp;/))}` });
        }
        allIssues.push(...rescueIssues);
      }

      checkedCards++;
      checkedFields += 2;
      checkedChars += hc[i].q.length + hc[i].a.length;
    }
  }

  // 3. Все HR-карточки (q, ideal, keywords[])
  for (const c of hrCards) {
    const rendQ = sandbox.formatCardQuestionHTML(c.q);
    const rendIdeal = sandbox.formatRichInlineText(c.ideal);
    allIssues.push(...validateCardField({ loc: c.id, field: 'q', raw: c.q, rend: rendQ, kind: 'hr', renderer: 'formatCardQuestionHTML' }));
    allIssues.push(...validateCardField({ loc: c.id, field: 'ideal', raw: c.ideal, rend: rendIdeal, kind: 'hr', renderer: 'formatRichInlineText' }));
    checkedFields += 2;
    checkedChars += c.q.length + c.ideal.length;

    for (let ki = 0; ki < (c.keywords || []).length; ki++) {
      const kw = c.keywords[ki];
      const rendKw = sandbox.formatRichInlineText(kw);
      allIssues.push(...validateCardField({ loc: c.id, field: `keywords[${ki}]`, raw: kw, rend: rendKw, kind: 'hr', renderer: 'formatRichInlineText' }));
      checkedFields++;
      checkedChars += kw.length;
    }
    checkedCards++;
  }

  // 4. Все карточки Техсобеса (q, answer, trap)
  for (const c of techCards) {
    const rendQ = sandbox.formatTechCardRichHTML(c.q);
    const rendA = sandbox.formatTechCardRichHTML(c.answer);
    allIssues.push(...validateCardField({ loc: c.id, field: 'q', raw: c.q, rend: rendQ, kind: 'tech', renderer: 'formatTechCardRichHTML' }));
    allIssues.push(...validateCardField({ loc: c.id, field: 'answer', raw: c.answer, rend: rendA, kind: 'tech', renderer: 'formatTechCardRichHTML' }));
    checkedFields += 2;
    checkedChars += c.q.length + c.answer.length;

    if (c.trap) {
      const rendTrap = sandbox.formatTechCardRichHTML(c.trap);
      allIssues.push(...validateCardField({ loc: c.id, field: 'trap', raw: c.trap, rend: rendTrap, kind: 'tech', renderer: 'formatTechCardRichHTML' }));
      checkedFields++;
      checkedChars += c.trap.length;
    }
    checkedCards++;
  }

  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);
  if (allIssues.length > 0) {
    console.error(`[CARDS CHAR/LAYOUT GUARD FAIL] Найдено нарушений: ${allIssues.length} (${elapsedSec}s)`);
    for (const err of allIssues.slice(0, 30)) {
      console.error(`  ✗ [${err.loc} · ${err.field}] (${err.rule}): ${err.detail}`);
    }
    if (allIssues.length > 30) {
      console.error(`  ... и ещё ${allIssues.length - 30} нарушений.`);
    }
    process.exit(1);
  }

  console.log(
    `✓ [Pre-Commit] Посимвольный аудит и вёрстка карточек: ${checkedCards} карточек, ` +
    `${checkedFields} полей, ${checkedChars} символов + Active Rescue + 20 self-test (0 дефектов, ${elapsedSec}s).`
  );
  process.exit(0);
}

main();
