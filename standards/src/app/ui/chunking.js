import { escapeHtmlStr, html } from '../core/html.js';
import { sanitizeAcademyKey } from '../core/state_sanitize.js';
import { ALL_NOTES_COMBINED } from '../domain/tracks.js';
import {
  _decodeCodeEntities,
  _decodeCodeHtmlEntities,
  _escCodeHtml,
  detectCodeLang,
  formatRichInlineText,
  formatTechCardRichHTML,
  highlightSyntax,
} from './code_format.js';

// Нормализация сниппетов кода: дидактическое разделение пояснений и выводов (REPL Mobile-First)
export function normalizeCodeSnippets(codeText) {
  function isOutputComment(codePart, commentPart) {
    if (!codePart && !commentPart) return false;
    if (codePart.indexOf('print(') !== -1 || codePart.indexOf('sys.stdout') !== -1) return true;
    const cp = (commentPart || '').trim();
    const cpLower = cp.toLowerCase();
    const outputPrefixes = [
      '>>>',
      '&gt;&gt;&gt;',
      '➔',
      '->',
      '=>',
      'вывод:',
      'вывод ',
      'результат:',
      'результат ',
      'вернет:',
      'вернёт:',
      'output:',
    ];
    for (let i = 0; i < outputPrefixes.length; i++) {
      if (cpLower.indexOf(outputPrefixes[i]) === 0) return true;
    }
    const firstChar = cp.charAt(0);
    if (
      firstChar === '[' ||
      firstChar === '{' ||
      firstChar === '(' ||
      firstChar === "'" ||
      firstChar === '"' ||
      firstChar === '`'
    )
      return true;
    if (cp.indexOf('&#x27;') === 0 || cp.indexOf('&quot;') === 0 || cp.indexOf('&apos;') === 0) return true;
    const firstWord = cp.split(/\s+/)[0] || '';
    if (
      firstWord === 'True' ||
      firstWord === 'False' ||
      firstWord === 'None' ||
      /^\d+(\.\d+)?$/.test(firstWord) ||
      firstWord.indexOf('Error') !== -1
    )
      return true;
    return false;
  }

  function cleanOutputVal(commentPart) {
    return (commentPart || '').replace(/^(>>>|&gt;&gt;&gt;|➔|->|=>|вывод:|результат:|output:)\s*/i, '').trim();
  }

  function wrapComment(commentText, indent, maxLen) {
    const max = maxLen || Math.max(24, 46 - (indent || '').length - 2);
    const trimmed = (commentText || '').trim();
    if (trimmed.length <= max || trimmed.indexOf('http://') !== -1 || trimmed.indexOf('https://') !== -1) {
      return [indent + '# ' + trimmed];
    }
    const words = trimmed.split(/\s+/);
    const outLines = [];
    let curLine = [];
    let curLen = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const space = curLine.length > 0 ? 1 : 0;
      if (curLen + w.length + space <= max) {
        curLine.push(w);
        curLen += w.length + space;
      } else {
        if (curLine.length > 0) outLines.push(indent + '# ' + curLine.join(' '));
        curLine = [w];
        curLen = w.length;
      }
    }
    if (curLine.length > 0) outLines.push(indent + '# ' + curLine.join(' '));
    return outLines;
  }

  const lines = String(codeText || '').split('\n');
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Сохраняем канонические строки вывода # >>> ... без разбиения и переформатирования
    if (/^\s*#\s*(?:>>>|&gt;&gt;&gt;)/.test(line)) {
      result.push(line);
      continue;
    }

    // Проверяем инвертированную пару в данных: строка i — комментарий со значением # [...], строка i+1 — код операции
    if (i + 1 < lines.length) {
      const curTrim = line.trim();
      const nextTrim = lines[i + 1].trim();
      if (curTrim.indexOf('#') === 0 && nextTrim.indexOf('#') !== 0 && nextTrim !== '') {
        const comInner = curTrim.replace(/^#\s*/, '').trim();
        const firstCh = comInner.charAt(0);
        const isBracketVal = firstCh === '[' || firstCh === '{' || firstCh === '(';
        const isMutator = /(\.append|\.pop|\.insert|\.remove|\.update|\.add|del\s)/.test(nextTrim);
        if (isBracketVal && isMutator) {
          const nextIndent = (lines[i + 1].match(/^\s*/) || [''])[0];
          result.push(lines[i + 1]);
          result.push(nextIndent + '# &gt;&gt;&gt; ' + comInner);
          i++;
          continue;
        }
      }
    }

    // Защищаем HTML-сущности кавычек &#x27; и &quot; (только для хвостовых комментариев после кода)
    const safe = line
      .replace(/&#x27;/g, '__SQ__')
      .replace(/&quot;/g, '__DQ__')
      .replace(/&apos;/g, '__SQ__');
    const match = safe.match(/^([ \t]*)(\S[^\r\n#]*?)[ \t]+#[ \t]*(.+)$/);
    if (match) {
      const indent = match[1];
      const codePart = match[2]
        .trimEnd()
        .replace(/__SQ__/g, '&#x27;')
        .replace(/__DQ__/g, '&quot;');
      const commentPart = match[3]
        .trim()
        .replace(/__SQ__/g, '&#x27;')
        .replace(/__DQ__/g, '&quot;');
      const singleQuotes = (codePart.match(/'|&#x27;|&apos;/g) || []).length;
      const doubleQuotes = (codePart.match(/"|&quot;/g) || []).length;
      if (singleQuotes % 2 === 0 && doubleQuotes % 2 === 0) {
        if (isOutputComment(codePart, commentPart)) {
          // Дидактический результат: Действие ПЕРВЫМ, вывод строго ПОД ним с префиксом # >>>
          const cleanVal = cleanOutputVal(commentPart);
          result.push(indent + codePart.trimStart());
          result.push(indent + '# &gt;&gt;&gt; ' + cleanVal);
          continue;
        } else {
          // Дидактическое пояснение: краткий комментарий НАД строкой кода с лимитом до 46 симв.
          const wrapped = wrapComment(commentPart, indent);
          for (let w = 0; w < wrapped.length; w++) {
            result.push(wrapped[w]);
          }
          result.push(indent + codePart.trimStart());
          continue;
        }
      }
    }
    result.push(line);
  }
  return result.join('\n');
}

export function extractConsoleOutputs(codeHtml) {
  const lines = String(codeHtml || '').split('\n');
  const pureLines = [];
  const outputs = [];
  for (let i = 0; i < lines.length; i++) {
    const rawLine = _decodeCodeEntities(lines[i]);
    const m = rawLine.match(/^\s*#\s*>>>\s*(.*)$/);
    if (m) {
      outputs.push(m[1].replace(/\s+$/, ''));
    } else {
      pureLines.push(lines[i]);
    }
  }
  if (outputs.length === 0 || !pureLines.some((l) => l.trim() !== '')) {
    return { pureCodeHtml: String(codeHtml || ''), outputs: [] };
  }
  while (pureLines.length > 0 && pureLines[pureLines.length - 1].trim() === '') {
    pureLines.pop();
  }
  while (pureLines.length > 0 && pureLines[0].trim() === '') {
    pureLines.shift();
  }
  return { pureCodeHtml: pureLines.join('\n'), outputs };
}

export function renderConsoleOutputHtml(outputs) {
  if (!outputs || outputs.length === 0) return '';
  const rows = outputs
    .map((val) => {
      const safeVal = val === '' ? '&nbsp;' : _escCodeHtml(val);
      return `<div class="code-console-line"><span class="tok-out-prompt">&gt;&gt;&gt;</span><span class="tok-out-val">${safeVal}</span></div>`;
    })
    .join('');
  return `<div class="code-console-out"><div class="code-console-label">Вывод</div>${rows}</div>`;
}

// Авто-разрезание составных блоков кода >12 строк по маркерам независимых примеров
export function splitLongCodeSnippets(rawCode) {
  const lines = String(rawCode || '')
    .trim()
    .split('\n');
  if (lines.length <= 12) return [rawCode];

  const exampleMarkers = [];
  lines.forEach((line, idx) => {
    if (/^\s*#\s*(\d+[.)]|Пример\s*\d+|Вариант\s*\d+|Шаг\s*\d+)/i.test(line)) {
      exampleMarkers.push(idx);
    }
  });

  if (exampleMarkers.length > 1) {
    const parts = [];
    for (let i = 0; i < exampleMarkers.length; i++) {
      const start = exampleMarkers[i];
      const end = i + 1 < exampleMarkers.length ? exampleMarkers[i + 1] : lines.length;
      const partLines = lines.slice(start, end).join('\n').trim();
      if (partLines) parts.push(partLines);
    }
    if (exampleMarkers[0] > 0) {
      const header = lines.slice(0, exampleMarkers[0]).join('\n').trim();
      if (header && parts.length > 0) {
        parts[0] = header + '\n\n' + parts[0];
      }
    }
    return parts;
  }

  const emptyLineIdxs = [];
  lines.forEach((line, idx) => {
    if (line.trim() === '' && idx > 3 && idx < lines.length - 4) {
      emptyLineIdxs.push(idx);
    }
  });

  if (emptyLineIdxs.length > 0) {
    const mid = lines.length / 2;
    emptyLineIdxs.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    const splitIdx = emptyLineIdxs[0];
    const part1 = lines.slice(0, splitIdx).join('\n').trim();
    const part2 = lines
      .slice(splitIdx + 1)
      .join('\n')
      .trim();
    if (part1 && part2) {
      return [part1, part2];
    }
  }

  return [rawCode];
}

// Подача абзацев конспекта: каждый абзац является шагом независимо от его длины
export function splitLongParagraphs(pInnerHtml) {
  return [pInnerHtml];
}

export function _pluralRu(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

export function _inferStepNote(label, linesSlice, normLang) {
  for (let i = 0; i < linesSlice.length; i++) {
    const t = linesSlice[i].trim();
    if (/^#\s*\S/.test(t) && !/^#\s*>>>/.test(t)) {
      return t.replace(/^#+\s*/, '').trim();
    }
    if (/^--\s*\S/.test(t)) {
      return t.replace(/^--+\s*/, '').trim();
    }
  }
  const joined = linesSlice.join('\n');
  const low = String(label || '').toLowerCase();
  if (low.includes('__init__') || low.includes('бакет') || low.includes('инициализ')) {
    if (/\[\]\s*for\s+_\s+in\s+range/i.test(joined)) {
      return 'Генератор создаёт независимые пустые списки-бакеты — запись в один слот не заденет остальные.';
    }
    return 'Задаём начальное состояние и внутренние поля экземпляра.';
  }
  if (low.includes('_idx') || low.includes('_hash') || low.includes('индекс')) {
    return 'Превращаем ключ в индекс слота в границах 0..size-1 через остаток от деления.';
  }
  if (low === 'put' || low === 'set' || low === 'add' || low === 'insert' || low === 'push') {
    if (/enumerate|bucket/i.test(joined)) {
      return 'Если ключ уже есть в бакете — перезаписываем значение; если нет — добавляем новую пару.';
    }
    return 'Добавляем или обновляем элемент в структуре данных.';
  }
  if (low === 'get' || low === 'find' || low === 'search' || low === 'lookup') {
    if (/KeyError/i.test(joined)) {
      return 'Ищем ключ в нужном бакете и явно поднимаем KeyError, если его нет.';
    }
    return 'Находим и возвращаем значение, обрабатывая промах.';
  }
  if (low === 'delete' || low === 'remove' || low === 'pop') {
    return 'Безопасно удаляем элемент и поддерживаем целостность структуры.';
  }
  if (/^\s*class\s+/.test(joined)) {
    return 'Объявляем каркас класса и его базовые атрибуты.';
  }
  if (/^\s*async\s+def\s+/.test(joined)) {
    return 'Асинхронная корутина — отдаёт управление циклу событий на точках await.';
  }
  if (/^\s*def\s+/.test(joined)) {
    return 'Отдельная функция со своей зоной ответственности.';
  }
  if (/^\s*(?:SELECT|WITH|CREATE|INSERT|UPDATE|DELETE)\b/i.test(joined)) {
    return 'SQL-этап: выборка, фильтрация или изменение набора строк.';
  }
  if (/^\s*(?:import|from)\s+/.test(joined)) {
    return 'Подключаем нужные модули и зависимости для примера.';
  }
  return 'Логический этап кода — сфокусируйтесь на этих строках, затем переходите к следующему шагу.';
}

function parseClassMethodSpotlightSteps(plainLines, normLang) {
  const total = plainLines.length;
  const classIdx = plainLines.findIndex((l) => /^class\s+[A-Za-z_]\w*/.test(l.trim()));
  if (classIdx === -1) return null;
  const methodStarts = [];
  for (let i = classIdx + 1; i < total; i++) {
    if (/^\s{2,8}(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.test(plainLines[i])) {
      let start = i;
      while (start > classIdx + 1 && /^\s*(?:@|#)/.test(plainLines[start - 1])) start--;
      methodStarts.push({ start, defLine: i });
    }
  }
  if (methodStarts.length < 2) return null;
  const steps = methodStarts.map((ms, m) => {
    const from = m === 0 ? 0 : ms.start;
    let to = m + 1 < methodStarts.length ? methodStarts[m + 1].start - 1 : total - 1;
    while (to > from && !plainLines[to].trim()) to--;
    const nameM = plainLines[ms.defLine].match(/def\s+([A-Za-z_]\w*)/);
    const rawName = nameM ? nameM[1] : 'Шаг ' + (m + 1);
    const slice = plainLines.slice(from, to + 1);
    let shortLabel = rawName;
    if (rawName === '__init__') {
      shortLabel = /bucket|table/i.test(slice.join('\n')) ? 'Бакеты' : 'Инициализация';
    } else if (rawName === '_idx' || rawName === '_hash') {
      shortLabel = 'Индекс';
    } else if (shortLabel.length > 15) {
      shortLabel = shortLabel.slice(0, 14) + '…';
    }
    return { label: `${m + 1}. ${shortLabel}`, rawName, from, to, note: _inferStepNote(rawName, slice, normLang) };
  });
  const lastStep = steps[steps.length - 1];
  for (let k = lastStep.from + 1; k <= lastStep.to; k++) {
    const ln = plainLines[k];
    if (ln.trim() && !/^\s/.test(ln) && !/^#/.test(ln.trim())) {
      let splitAt = k;
      while (splitAt > lastStep.from + 1 && !plainLines[splitAt - 1].trim()) splitAt--;
      if (splitAt > lastStep.from + 1 && lastStep.to - k + 1 >= 2) {
        const tailFrom = k;
        const tailTo = lastStep.to;
        let prevTo = splitAt - 1;
        while (prevTo > lastStep.from && !plainLines[prevTo].trim()) prevTo--;
        lastStep.to = prevTo;
        lastStep.note = _inferStepNote(lastStep.rawName, plainLines.slice(lastStep.from, prevTo + 1), normLang);
        steps.push({
          label: `${steps.length + 1}. Запуск`,
          rawName: 'run',
          from: tailFrom,
          to: tailTo,
          note: _inferStepNote('run', plainLines.slice(tailFrom, tailTo + 1), normLang),
        });
      }
      break;
    }
  }
  return steps.length >= 2 && steps.length <= 6 ? steps : null;
}

function parseSectionGroupSpotlightSteps(plainLines, isPy, normLang) {
  const total = plainLines.length;
  const groups = [];
  let curStart = 0;
  for (let i = 0; i < total; i++) {
    const line = plainLines[i];
    const isBlank = !line.trim();
    const isTopDef = isPy && /^(?:async\s+)?def\s+[A-Za-z_]\w*\s*\(/.test(line);
    if (isBlank && i > curStart) {
      let end = i - 1;
      while (end > curStart && !plainLines[end].trim()) end--;
      if (plainLines[curStart].trim()) groups.push({ from: curStart, to: end });
      curStart = i + 1;
    } else if (isTopDef && i > curStart && i - curStart >= 3) {
      let end = i - 1;
      while (end > curStart && !plainLines[end].trim()) end--;
      groups.push({ from: curStart, to: end });
      curStart = i;
    }
  }
  if (curStart < total) {
    let end = total - 1;
    while (end > curStart && !plainLines[end].trim()) end--;
    if (plainLines[curStart].trim()) groups.push({ from: curStart, to: end });
  }
  const merged = [];
  for (const g of groups) {
    const len = g.to - g.from + 1;
    if (merged.length > 0 && (len <= 2 || merged.length >= 4)) {
      merged[merged.length - 1].to = g.to;
    } else {
      merged.push({ from: g.from, to: g.to });
    }
  }
  if (merged.length < 2) return null;
  return merged.map((g, idx) => {
    const slice = plainLines.slice(g.from, g.to + 1);
    let shortName = `Шаг ${idx + 1}`;
    const defM = slice.join('\n').match(/(?:async\s+)?def\s+([A-Za-z_]\w*)/);
    const clsM = slice.join('\n').match(/class\s+([A-Za-z_]\w*)/);
    if (idx === 0 && slice.every((l) => !l.trim() || /^(?:import|from|#)/.test(l.trim()))) {
      shortName = 'Импорты';
    } else if (clsM) {
      shortName = clsM[1].slice(0, 14);
    } else if (defM) {
      shortName = defM[1].slice(0, 14);
    } else if (idx === merged.length - 1 && /print\(|assert\s|return\s/.test(slice.join('\n')) && !defM) {
      shortName = 'Проверка';
    }
    return {
      label: `${idx + 1}. ${shortName}`,
      rawName: shortName,
      from: g.from,
      to: g.to,
      note: _inferStepNote(shortName, slice, normLang),
    };
  });
}

export function parseCodeSpotlightSteps(plainLines, normLang) {
  const total = plainLines.length;
  if (total < 12) return null;
  const isPy = normLang === 'python' || !normLang;
  if (isPy) {
    const classSteps = parseClassMethodSpotlightSteps(plainLines, normLang);
    if (classSteps) return classSteps;
  }
  const sectionSteps = parseSectionGroupSpotlightSteps(plainLines, isPy, normLang);
  if (sectionSteps) return sectionSteps;
  if (total >= 14) {
    const parts = total >= 22 ? 3 : 2;
    const size = Math.ceil(total / parts);
    const out = [];
    for (let p = 0; p < parts; p++) {
      const from = p * size;
      const to = Math.min(total - 1, (p + 1) * size - 1);
      if (from > to) break;
      const slice = plainLines.slice(from, to + 1);
      out.push({
        label: `${p + 1}. Часть ${p + 1}`,
        rawName: `part_${p + 1}`,
        from,
        to,
        note: _inferStepNote('', slice, normLang),
      });
    }
    if (out.length >= 2) return out;
  }
  return null;
}

export function _escapeSpotAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function _splitHighlightedIntoBalancedLines(highlightedHtml) {
  const rawLines = String(highlightedHtml || '').split('\n');
  const openStack = [];
  return rawLines.map((line) => {
    const prefix = openStack.join('');
    const tagRe = /<span\b[^>]*>|<\/span>/gi;
    let m;
    while ((m = tagRe.exec(line)) !== null) {
      if (m[0].charAt(1) === '/') {
        if (openStack.length > 0) openStack.pop();
      } else {
        openStack.push(m[0]);
      }
    }
    const suffix = '</span>'.repeat(openStack.length);
    return prefix + line + suffix;
  });
}

export function _buildSnippetOrComboHTML(built) {
  const steps = built.spotSteps;
  const lineCount = built.plainLines ? built.plainLines.length : 0;
  if (!steps || steps.length < 2 || lineCount < 12) {
    return `<div class="snippet-wrap"><div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel}</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button></div>${built.bodyHtml}</div>`;
  }

  const hlLines = _splitHighlightedIntoBalancedLines(built.highlighted || '');
  const firstStep = steps[0];
  const coreEnd = Math.min(firstStep.to, firstStep.from + 7);
  const coreLines = hlLines.slice(firstStep.from, coreEnd + 1);
  const hiddenCount = Math.max(0, lineCount - coreLines.length);
  const coreSuffix =
    hiddenCount > 0
      ? `\n<span class="tok-cm"># … ещё ${hiddenCount} ${_pluralRu(hiddenCount, 'строка', 'строки', 'строк')} в пошаговом разборе</span>`
      : '';
  const coreCodeHtml = coreLines.join('\n') + coreSuffix;

  const lineGroup = new Array(hlLines.length).fill(-1);
  steps.forEach((st, idx) => {
    for (let li = st.from; li <= st.to && li < hlLines.length; li++) {
      lineGroup[li] = idx;
    }
  });

  const spotCodeLinesHtml = hlLines
    .map((ln, li) => {
      const g = lineGroup[li];
      const cls = g === 0 ? 'code-line is-focus' : 'code-line is-dim';
      const safeLn = ln === '' ? ' ' : ln;
      return `<span class="${cls}" data-spot-g="${g}">${safeLn}</span>`;
    })
    .join('\n');

  const pillsHtml =
    steps
      .map((st, idx) => {
        const safeNote = _escapeSpotAttr(st.note || '');
        return `<button type="button" class="code-spot-pill${idx === 0 ? ' is-active' : ''}" data-spot-step="${idx}" data-spot-note="${safeNote}">${_escapeSpotAttr(st.label)}</button>`;
      })
      .join('') +
    `<button type="button" class="code-spot-pill" data-spot-step="all" data-spot-note="${_escapeSpotAttr(`Полный код целиком (${lineCount} ${_pluralRu(lineCount, 'строка', 'строки', 'строк')}). Готов к копированию.`)}">Весь код</button>`;

  const triggerLabel = `Разобрать полный код по шагам (${steps.length} ${_pluralRu(steps.length, 'шаг', 'шага', 'шагов')} · ${lineCount} ${_pluralRu(lineCount, 'строка', 'строки', 'строк')})`;
  const firstNote = _escapeSpotAttr(steps[0].note || '');

  return (
    `<div class="code-combo-wrap" data-code-combo="1" data-spot-active="0" data-spot-count="${steps.length}">` +
    `<div class="code-combo-panel code-combo-panel--core">` +
    `<div class="snippet-wrap">` +
    `<div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel} · ключевой фрагмент</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать фрагмент">Копировать</button></div>` +
    `<pre data-code-decorated="1"><code>${coreCodeHtml}</code></pre>${built.consoleHtml || ''}` +
    `</div>` +
    `<button type="button" class="code-combo-fold-trigger" data-code-combo-open="1"><span>${triggerLabel}</span><span class="code-combo-fold-trigger__cta">Открыть разбор ▾</span></button>` +
    `</div>` +
    `<div class="code-combo-panel code-combo-panel--spot is-hidden">` +
    `<div class="snippet-wrap is-spotlight">` +
    `<div class="code-run-bar">` +
    `<span class="${built.tagCls}">${built.langLabel}</span>` +
    `<div class="code-combo-bar-right"><button type="button" class="code-spot-pill" data-code-combo-close="1" title="Свернуть к краткому фрагменту">Свернуть ▴</button><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать весь код">Копировать</button></div>` +
    `</div>` +
    `<div class="code-spot-tabs" role="tablist">${pillsHtml}</div>` +
    `<pre data-code-decorated="1"><code>${spotCodeLinesHtml}</code></pre>` +
    `<div class="code-spot-note">` +
    `<span data-spot-note-text="1">${firstNote}</span>` +
    `<div class="code-spot-nav">` +
    `<button type="button" class="code-spot-nav-btn" data-spot-nav="-1" title="Предыдущий шаг" aria-label="Предыдущий шаг">←</button>` +
    `<button type="button" class="code-spot-nav-btn" data-spot-nav="1" title="Следующий шаг" aria-label="Следующий шаг">→</button>` +
    `</div>` +
    `</div>` +
    `${built.consoleHtml || ''}` +
    `</div>` +
    `</div>` +
    `</div>`
  );
}

export function _wrapBareCodeInJvsHtml(htmlStr) {
  // Бережно оборачивает голые технические термины внутри .jvs-box / .jvs-card, не трогая уже существующие теги
  return String(htmlStr || '').replace(
    /(<div\s+class=["'][^"']*\b(?:jvs-box|jvs-card)\b[^"']*["'][^>]*>)([\s\S]*?)(<\/div>)/gi,
    function (full, openTag, inner, closeTag) {
      const tokens = [];
      const masked = inner.replace(/<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>/gi, function (m) {
        const tok = '\uE000JVSMASK' + tokens.length + '\uE001';
        tokens.push(m);
        return tok;
      });
      const enriched = masked
        .replace(/\bO\((?:1|n|n\^2|n²|k|m|log\s*n|n\s*log\s*n|N\s*\*\s*K\s*log\s*K)\)/g, '<code>$&</code>')
        .replace(/\[\[\]\]\s*\*\s*[a-zA-Z_]\w*/g, '<code>$&</code>')
        .replace(/\[\[\]\s+for\s+_\s+in\s+range\([^)]+\)\]/g, '<code>$&</code>')
        .replace(
          /\b(?:dict\/set|dict|set|list|tuple|frozenset|defaultdict|Counter|KeyError|TypeError|ValueError|RuntimeError|None|SELECT|JOIN|EXPLAIN|ANALYZE|LIMIT|OFFSET|OFFSET\/LIMIT|async def|await|asyncio\.gather|Pydantic|SQLAlchemy|Alembic|Redis|Celery|Gunicorn|Uvicorn|Docker|pytest|127\.0\.0\.1|0\.0\.0\.0|DEBUG\s*=\s*False|\.env)\b/g,
          '<code>$&</code>'
        );
      const restored = enriched.replace(/\uE000JVSMASK(\d+)\uE001/g, (_, idx) => tokens[Number(idx)] || '');
      return openTag + restored + closeTag;
    }
  );
}

function buildDecoratedPreAndConsole(rawInner, expLang) {
  const info = detectCodeLang(rawInner, expLang);
  const normalized = info.normLang === 'python' ? normalizeCodeSnippets(rawInner) : String(rawInner || '');
  const ext = extractConsoleOutputs(normalized);
  const highlighted = highlightSyntax(ext.pureCodeHtml, info.langLabel);
  const consoleHtml = renderConsoleOutputHtml(ext.outputs);
  const tagCls = info.dotClass ? 'code-lang-tag ' + info.dotClass : 'code-lang-tag';
  const plainLines = _decodeCodeHtmlEntities(ext.pureCodeHtml).replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const spotSteps = parseCodeSpotlightSteps(plainLines, info.normLang);
  return {
    langLabel: info.langLabel,
    normLang: info.normLang,
    tagCls,
    highlighted,
    consoleHtml,
    plainLines,
    spotSteps,
    bodyHtml: `<pre data-code-decorated="1"><code>${highlighted}</code></pre>${consoleHtml}`,
  };
}

function decorateArchDiagramCards(htmlStr) {
  return htmlStr.replace(
    /<div\b([^>]*class=["'][^"']*diagram-vector-card[^"']*["'][^>]*)>\s*(<svg\b[\s\S]*?<\/svg>)\s*<\/div>/gi,
    function (full, divAttrs, svgHtml) {
      if (/data-arch-decorated\s*=\s*["']?1/i.test(divAttrs)) return full;
      const lines = [];
      let prevY = null;
      const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
      let tm;
      while ((tm = textRe.exec(svgHtml)) !== null) {
        const attrs = tm[1];
        const rawInner = tm[2];
        if (/СХЕМА АРХИТЕКТУРЫ/i.test(rawInner)) continue;
        const yM = attrs.match(/\by=["']([^"']+)["']/i);
        const fillM = attrs.match(/\bfill=["']([^"']+)["']/i);
        const curY = yM ? parseFloat(yM[1]) : null;
        const fill = (fillM ? fillM[1] : '').toLowerCase();
        let cls = 'arch-c-muted';
        if (fill === '#cbd5e1' || fill === '#f1f5f9' || fill === '#e2e8f0' || fill === '#ffffff') cls = 'arch-c-bright';
        else if (fill === '#00e5ff' || fill === '#38bdf8' || fill === '#06b6d4') cls = 'arch-c-cyan';
        else if (fill === '#38ef7d' || fill === '#10b981' || fill === '#34d399') cls = 'arch-c-green';
        else if (fill === '#f59e0b' || fill === '#fbbf24') cls = 'arch-c-amber';
        else if (fill === '#f43f5e' || fill === '#fb7185') cls = 'arch-c-rose';
        const spanHtml = '<span class="' + cls + '">' + rawInner + '</span>';
        if (prevY !== null && curY !== null && Math.abs(curY - prevY) < 4 && lines.length > 0) {
          lines[lines.length - 1] += '  ' + spanHtml;
        } else {
          lines.push(spanHtml);
        }
        prevY = curY;
      }
      if (!lines.length) return full;
      return (
        '<div class="diagram-vector-card snippet-wrap" data-arch-decorated="1">' +
        '<div class="code-run-bar"><span class="code-lang-tag">Схема архитектуры</span></div>' +
        '<div class="arch-diagram-pre">' +
        lines.join('\n') +
        '</div>' +
        '</div>'
      );
    }
  );
}

export function decorateCodeBlocksWithRunBtn(htmlStr) {
  let s = String(htmlStr || '');
  s = s.replace(/<div\s+class=["']snippet-out\s*hidden["']>\s*<\/div>/gi, '');

  s = s.replace(
    /<div\s+class=["'](?:snippet-wrap|code-snippet-wrap)["'][^>]*>\s*<div\s+class=["']code-run-bar["'][^>]*>([\s\S]*?)<\/div>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>\s*<\/div>/gi,
    function (full, barInner, wsBetween, preAttrs, codeAttrs, codeInner) {
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const tagM = barInner.match(/<span\b[^>]*class=["'][^"']*code-lang-tag[^"']*["'][^>]*>([^<]+)<\/span>/i);
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = tagM ? tagM[1] : classM ? classM[1] : '';
      return _buildSnippetOrComboHTML(buildDecoratedPreAndConsole(codeInner, expLang));
    }
  );

  s = s.replace(
    /<div\s+class=["']code-run-bar["'][^>]*>([\s\S]*?)<\/div>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/gi,
    function (full, barInner, wsBetween, preAttrs, codeAttrs, codeInner) {
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const tagM = barInner.match(/<span\b[^>]*class=["'][^"']*code-lang-tag[^"']*["'][^>]*>([^<]+)<\/span>/i);
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = tagM ? tagM[1] : classM ? classM[1] : '';
      const built = buildDecoratedPreAndConsole(codeInner, expLang);
      return `<div class="code-run-bar"><span class="${built.tagCls}">${built.langLabel}</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button></div>${wsBetween}${built.bodyHtml}`;
    }
  );

  s = s.replace(
    /<div\s+class=["'](?:snippet-wrap|code-snippet-wrap)["'][^>]*>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>\s*<\/div>/gi,
    function (full, wsBetween, preAttrs, codeAttrs, codeInner) {
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = classM ? classM[1] : '';
      return _buildSnippetOrComboHTML(buildDecoratedPreAndConsole(codeInner, expLang));
    }
  );

  s = s.replace(
    /<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/gi,
    function (full, preAttrs, codeAttrs, codeInner) {
      if (/data-code-decorated\s*=\s*["']?1/i.test(preAttrs) || /<span\s+class=["']tok-/i.test(codeInner)) {
        return full;
      }
      const classM = (codeAttrs + ' ' + preAttrs).match(/\blanguage-([a-z0-9_-]+)/i);
      const expLang = classM ? classM[1] : '';
      return _buildSnippetOrComboHTML(buildDecoratedPreAndConsole(codeInner, expLang));
    }
  );

  s = decorateArchDiagramCards(s);

  s = s.replace(/<table\b[\s\S]*?<\/table>/gi, function (tblHtml, offset, fullStr) {
    const prefix = fullStr.slice(Math.max(0, offset - 60), offset);
    if (/class=["'][^"']*table-scroll-wrap[^"']*["']\s*>\s*$/i.test(prefix)) return tblHtml;
    return `<div class="table-scroll-wrap">${tblHtml}</div>`;
  });

  s = s
    .replace(
      /(<(?:div|span)\s+class=["'][^"']*\b(?:jvs-badge|jvs-title)\b[^"']*["'][^>]*>)\s*(?:❌|🚫)\s*/gi,
      '$1<span class="jvs-icon jvs-icon--jr" aria-hidden="true">✕</span>'
    )
    .replace(
      /(<(?:div|span)\s+class=["'][^"']*\b(?:jvs-badge|jvs-title)\b[^"']*["'][^>]*>)\s*(?:✅|✓)\s*/gi,
      '$1<span class="jvs-icon jvs-icon--sr" aria-hidden="true">✓</span>'
    );
  if (/\bjvs-(?:box|card)\b/i.test(s)) {
    s = _wrapBareCodeInJvsHtml(s);
  }
  return s;
}

export function normalizeHeadingForCompare(str) {
  return String(str || '')
    .replace(/<\/?(?:br|div|p|li|h[1-6])\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$([^$]*)\$/g, '$1')
    .replace(/^К-\d+\s*[:·•\-—–−]\s*/i, '')
    .replace(/^\d+[.)\s\-·•]+\s*/, '')
    .replace(/(?:⚠️|[✦💡⚡🔥📌🚀✅❌])+/gu, '')
    .replace(/[—–−]/g, '-')
    .replace(/\s*-\s*/g, ' - ')
    .replace(/\s+([?!.,:;])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Split a micro-step's HTML into small progressive chunks (paragraphs, tables, code blocks, Junior vs Senior callouts)

function preprocessStepColonParagraphs(htmlStr) {
  return htmlStr.replace(/<p(\b[^>]*)>([\s\S]*?)<\/p>/gi, function (full, pAttrs, pInner) {
    if (/<(?:pre|table|ul|ol|div|blockquote)\b/i.test(pInner)) return full;
    const codeTokens = [];
    const masked = pInner.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, function (m) {
      const tok = '\uE000SRSCODE' + codeTokens.length + '\uE001';
      codeTokens.push(m);
      return tok;
    });
    const parts = [];
    let rest = masked;
    const colonSplitRe = /^([\s\S]*?:(?:\s*<\/(?:strong|b|em|span)>)*)\s+(\S[\s\S]*)$/i;
    while (true) {
      const m = rest.match(colonSplitRe);
      if (!m) break;
      const leftRaw = m[1];
      const rightRaw = m[2];
      if (/(?:https?|ftp|ws|file):$/i.test(leftRaw) || (/\d:$/.test(leftRaw) && /^\d/.test(rightRaw))) break;
      const leftPlain = leftRaw
        .replace(/\uE000SRSCODE\d+\uE001/g, 'code')
        .replace(/<[^>]+>/g, '')
        .trim();
      const rightPlain = rightRaw
        .replace(/\uE000SRSCODE\d+\uE001/g, 'code')
        .replace(/<[^>]+>/g, '')
        .trim();
      if (leftPlain.length >= 82 && rightPlain.length >= 25) {
        const openTags = (leftRaw.match(/<(strong|b|em|span)\b[^>]*>/gi) || []).length;
        const closeTags = (leftRaw.match(/<\/(strong|b|em|span)>/gi) || []).length;
        if (openTags === closeTags) {
          parts.push(leftRaw.trim());
          rest = rightRaw.trim();
          continue;
        }
      }
      break;
    }
    if (parts.length === 0) return full;
    parts.push(rest);
    return parts
      .map((part) => {
        const restored = part.replace(/\uE000SRSCODE(\d+)\uE001/g, (_, idx) => codeTokens[Number(idx)] || '');
        return `<p${pAttrs}>${restored}</p>`;
      })
      .join('\n');
  });
}

function extractTopLevelHtmlBlocks(preprocessed) {
  const rawBlocks = [];
  const tagRe = /<\/?(div|table|ul|ol|li|pre|blockquote|p|h[1-6])\b[^>]*>/gi;
  let depth = 0;
  let rootTag = '';
  let blockStart = 0;
  let lastEnd = 0;
  let m;
  while ((m = tagRe.exec(preprocessed)) !== null) {
    const fullTag = m[0];
    const tagName = m[1].toLowerCase();
    const isClosing = fullTag.charAt(1) === '/';
    const isSelfClosing = fullTag.charAt(fullTag.length - 2) === '/';
    if (depth === 0) {
      if (!isClosing && !isSelfClosing) {
        if (m.index > lastEnd) {
          const lead = preprocessed.slice(lastEnd, m.index).trim();
          if (lead) rawBlocks.push(lead);
        }
        rootTag = tagName;
        blockStart = m.index;
        depth = 1;
      }
    } else if (tagName === rootTag) {
      if (isClosing) {
        depth--;
        if (depth === 0) {
          const blk = preprocessed.slice(blockStart, m.index + fullTag.length).trim();
          if (blk) rawBlocks.push(blk);
          lastEnd = m.index + fullTag.length;
          rootTag = '';
        }
      } else if (!isSelfClosing) {
        depth++;
      }
    }
  }
  if (lastEnd < preprocessed.length) {
    const tail = preprocessed.slice(lastEnd).trim();
    if (tail) rawBlocks.push(tail);
  }
  return rawBlocks;
}

function isStepHeadingBlock(b) {
  if (/^<h[1-6]\b/i.test(b)) return true;
  const plain = b.replace(/<[^>]+>/g, '').trim();
  const innerP = b
    .replace(/^<p\b[^>]*>/i, '')
    .replace(/<\/p>$/i, '')
    .trim();
  if (/^<p\b/i.test(b) && /^<strong>[\s\S]*<\/strong>[.:\s]*$/i.test(innerP)) {
    if (plain.length < 100 && !/[.!?]\s*$/.test(plain)) return true;
  }
  return false;
}

function isStepLeadInBlock(b, nextB) {
  if (!/^<p\b/i.test(b) || !nextB) return false;
  const plain = b.replace(/<[^>]+>/g, '').trim();
  if (!/[:—–➔→]\s*$/i.test(plain) || plain.length >= 80) return false;
  if (/^<(?:pre|ul|ol|table|blockquote)\b/i.test(nextB)) return true;
  if (
    /^<div\b[^>]*class=["'][^"']*(?:snippet-wrap|code-combo-wrap|table-scroll-wrap|diagram-vector-card|notice|jvs-grid)/i.test(
      nextB
    )
  ) {
    return true;
  }
  return /^<p\b[^>]*>\s*(?:<code>[\s\S]*?<\/code>|<span\b[^>]*class=["']math-formula["'][^>]*>[\s\S]*?<\/span>)\s*<\/p>$/i.test(
    nextB
  );
}

export function splitStepHtmlIntoChunks(htmlStr, stepTitle) {
  let cleanIn = String(htmlStr || '').trim();
  while (/^<div\s+class=["']lesson-theory["'][^>]*>/i.test(cleanIn) && /<\/div>\s*$/i.test(cleanIn)) {
    cleanIn = cleanIn
      .replace(/^<div\s+class=["']lesson-theory["'][^>]*>/i, '')
      .replace(/<\/div>\s*$/i, '')
      .trim();
  }
  const s = String(decorateCodeBlocksWithRunBtn(cleanIn) || '').trim();
  if (!s) return [''];

  let preprocessed = s.replace(/<(ul|ol)\b([^>]*)>([\s\S]*?)<\/\1>/gi, function (full, listTag, attrs, inner) {
    if (/\b(?:note-bullet-list|jvs-list)\b/i.test(attrs || '')) return full;
    const liMatches = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi);
    if (liMatches && liMatches.length > 1) {
      return liMatches.map((li) => `<ul class="atomic-list">${li}</ul>`).join('\n');
    }
    return full;
  });
  preprocessed = preprocessStepColonParagraphs(preprocessed);

  const rawBlocks = extractTopLevelHtmlBlocks(preprocessed);
  const pTitle = normalizeHeadingForCompare(stepTitle);
  if (rawBlocks.length > 0 && pTitle) {
    rawBlocks[0] = rawBlocks[0]
      .replace(/^\s*<h[1-5][^>]*>([\s\S]*?)<\/h[1-5]>/i, (match, inner) => {
        const plain = normalizeHeadingForCompare(inner);
        if (
          plain &&
          (plain === pTitle ||
            (Math.min(plain.length, pTitle.length) >= 4 && (plain.includes(pTitle) || pTitle.includes(plain))))
        ) {
          return '';
        }
        return match;
      })
      .trim();
  }

  const filteredBlocks = rawBlocks.filter((b) => b.trim().length > 0);
  const atomicChunks = [];
  let pending = '';
  for (let i = 0; i < filteredBlocks.length; i++) {
    const b = filteredBlocks[i];
    const nextB = filteredBlocks[i + 1];
    if (isStepHeadingBlock(b) || isStepLeadInBlock(b, nextB)) {
      pending = pending ? pending + '\n' + b : b;
    } else if (pending) {
      atomicChunks.push(pending + '\n' + b);
      pending = '';
    } else {
      atomicChunks.push(b);
    }
  }
  if (pending) {
    if (atomicChunks.length > 0) atomicChunks[atomicChunks.length - 1] += '\n' + pending;
    else atomicChunks.push(pending);
  }
  return atomicChunks.length > 0 ? atomicChunks : [s];
}

export function getStepChunks(curStep, pureStepTitle) {
  if (!curStep) return ['<p>Шаг конспекта пуст.</p>'];

  const raw = splitStepHtmlIntoChunks
    ? splitStepHtmlIntoChunks(curStep.html || '', pureStepTitle || curStep.title || '').slice()
    : [curStep.html || ''];

  const base = raw.length > 0 ? raw : ['<p>Шаг конспекта пуст.</p>'];

  const pTitle = normalizeHeadingForCompare(pureStepTitle);

  const cleaned = base
    .map((ch) => {
      return ch
        .replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (m, inner) => {
          const plain = normalizeHeadingForCompare(inner);

          if (
            plain &&
            pTitle &&
            (plain === pTitle ||
              plain.includes(pTitle) ||
              pTitle.includes(plain) ||
              (Math.min(plain.length, pTitle.length) >= 4 && plain.slice(0, 15) === pTitle.slice(0, 15)))
          )
            return '';

          return m;
        })
        .trim();
    })
    .filter(Boolean);

  return cleaned.length > 0 ? cleaned : base;
}

export function splitTechTheoryIntoChunks(rawStr) {
  const s = String(rawStr || '').trim();
  if (!s) return [''];

  const codeBlocks = [];
  const masked = s.replace(/```(?:[a-z0-9_+-]+)?\s*[\s\S]*?```/gi, function (m) {
    const token = '\uE000TIQCODE' + codeBlocks.length + '\uE001';
    codeBlocks.push(m);
    return '\n' + token + '\n';
  });

  function splitLineAfterColons(line) {
    if (/^\uE000TIQCODE\d+\uE001$/.test(line)) return [line];
    const inlineCodes = [];
    const maskedLine = line.replace(/`[^`]+`/g, function (m) {
      const tok = '\uE000TIICODE' + inlineCodes.length + '\uE001';
      inlineCodes.push(m);
      return tok;
    });

    const out = [];
    let rest = maskedLine.trim();
    const inlineColonRe = /^([\s\S]*?:(?:\*\*|__|`|»|")?)\s+(\S[\s\S]*)$/;
    while (true) {
      const m = rest.match(inlineColonRe);
      if (!m) break;
      const left = m[1].trim();
      const right = m[2].trim();
      if (/(?:https?|ftp|ws|file):$/i.test(left) || (/\d:$/.test(left) && /^\d/.test(right))) break;
      const leftPlain = left
        .replace(/\uE000TIICODE\d+\uE001/g, 'code')
        .replace(/\*\*/g, '')
        .trim();
      const boldStars = (left.match(/\*\*/g) || []).length;
      if (leftPlain.length >= 2 && leftPlain.length <= 130 && right.length >= 2 && boldStars % 2 === 0) {
        out.push(left);
        rest = right;
        continue;
      }
      break;
    }
    if (rest) out.push(rest);
    return out.map((part) => part.replace(/\uE000TIICODE(\d+)\uE001/g, (_, idx) => inlineCodes[Number(idx)] || ''));
  }

  const paragraphs = masked
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const rawChunks = [];
  const itemStartRe = /^(?:\d+[.)]\s+|[-•—–*]\s+|(?:⚠️|[✓✔✅❌🎯🔥💡📌])\s*|\uE000TIQCODE\d+\uE001$)/u;
  const boldLeadRe = /^\*\*[^*]{2,80}\*\*\s*(?:[:—–-]|→|$)/;
  const colonEndRe = /:(?:\*\*|__|`|»|")?\s*$/;

  for (const para of paragraphs) {
    if (/^❌\s*Подход Junior:/i.test(para) && /\n\s*✅\s*Подход Senior:/i.test(para)) {
      rawChunks.push(para);
      continue;
    }
    const rawLines = para
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const lines = [];
    for (const rl of rawLines) {
      lines.push(...splitLineAfterColons(rl));
    }
    let cur = [];
    for (const line of lines) {
      const isCodeToken = /^\uE000TIQCODE\d+\uE001$/.test(line);
      const prevEndedColon = cur.length > 0 && colonEndRe.test(cur[cur.length - 1]);
      const isBoundary =
        isCodeToken || prevEndedColon || itemStartRe.test(line) || (cur.length > 0 && boldLeadRe.test(line));
      if (cur.length > 0 && isBoundary) {
        rawChunks.push(cur.join('\n'));
        cur = [line];
      } else {
        cur.push(line);
      }
    }
    if (cur.length > 0) rawChunks.push(cur.join('\n'));
  }

  let finalChunks = rawChunks;
  if (finalChunks.length === 1 && finalChunks[0].length > 360 && !/\uE000TIQCODE\d+\uE001/.test(finalChunks[0])) {
    const sentences = finalChunks[0].split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length >= 2) {
      const mid = Math.ceil(sentences.length / 2);
      finalChunks = [sentences.slice(0, mid).join(' '), sentences.slice(mid).join(' ')];
    }
  }

  const restored = finalChunks
    .map((ch) => ch.replace(/\uE000TIQCODE(\d+)\uE001/g, (_, idx) => codeBlocks[Number(idx)] || ''))
    .filter(Boolean);

  return restored.length ? restored : [s];
}

export function _decorateTechTheoryStepHtml(rawHtml) {
  const s = String(rawHtml || '');
  if (!s) return '';
  return decorateCodeBlocksWithRunBtn(s);
}

export function _insertBeforeJvsGrid(baseHtml, extraHtml) {
  const extra = String(extraHtml || '').trim();
  if (!extra) return String(baseHtml || '');
  const src = String(baseHtml || '');
  const jvsPos = src.search(/<div\s+class=["']jvs-grid["']/i);
  if (jvsPos !== -1) {
    return src.slice(0, jvsPos) + extra + '\n' + src.slice(jvsPos);
  }
  return src + '\n' + extra;
}

export function resolveTechTheorySteps(item) {
  if (!item) return [{ title: '', html: '' }];
  const out = [];
  const rawSteps = Array.isArray(item.steps) ? item.steps : null;
  if (rawSteps && rawSteps.length > 0) {
    const notesPool = ALL_NOTES_COMBINED ? ALL_NOTES_COMBINED : {};
    rawSteps.forEach((entry) => {
      if (!entry) return;
      if (typeof entry.ref === 'string' && entry.ref) {
        const kId = sanitizeAcademyKey(entry.ref, 'К-');
        const noteObj = notesPool[kId];
        const noteSteps = noteObj && Array.isArray(noteObj.steps) ? noteObj.steps : [];
        let idxs;
        if (Array.isArray(entry.steps) && entry.steps.length > 0) {
          idxs = entry.steps.map(Number).filter((n) => !Number.isNaN(n) && n >= 0 && n < noteSteps.length);
        } else if (typeof entry.stepIdx === 'number' && entry.stepIdx >= 0 && entry.stepIdx < noteSteps.length) {
          idxs = [entry.stepIdx];
        } else {
          idxs = noteSteps.map((_, i) => i);
        }
        if (Array.isArray(entry.exclude) && entry.exclude.length > 0) {
          const exSet = new Set(entry.exclude.map(Number));
          idxs = idxs.filter((i) => !exSet.has(i));
        }
        idxs.forEach((si, posInRef) => {
          const srcStep = noteSteps[si];
          if (!srcStep) return;
          let html = String(srcStep.html || '');
          if (entry.stripJvs) {
            html = html.replace(/<div\s+class=["']jvs-grid["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi, '').trim();
          }
          if (entry.appendHtml && posInRef === idxs.length - 1) {
            html = _insertBeforeJvsGrid(html, entry.appendHtml);
          }
          const customTitle =
            entry.titleOverrides && entry.titleOverrides[si] ? entry.titleOverrides[si] : srcStep.title || '';
          out.push({
            title: customTitle,
            html: _decorateTechTheoryStepHtml(html),
            sourceNoteId: kId,
            sourceStepIndex: si,
          });
        });
      } else if (typeof entry.html === 'string' && entry.html.trim()) {
        out.push({
          title: entry.title || '',
          html: _decorateTechTheoryStepHtml(entry.html),
        });
      } else if (typeof entry.markdown === 'string' && entry.markdown.trim()) {
        const mdHtml = formatTechCardRichHTML(entry.markdown);
        const heading = entry.title ? `<h4>${escapeHtmlStr(entry.title)}</h4>\n` : '';
        out.push({
          title: entry.title || '',
          html: heading + mdHtml,
        });
      } else if (entry.jvs && typeof entry.jvs === 'object') {
        const badTxt = escapeHtmlStr(entry.jvs.bad || '');
        const goodTxt = escapeHtmlStr(entry.jvs.good || '');
        out.push({
          title: entry.heading || 'Сравнение подходов',
          html: `<div class="jvs-grid"><div class="jvs-card jvs-junior"><div class="jvs-head">Junior</div><p>${badTxt}</p></div><div class="jvs-card jvs-senior"><div class="jvs-head">Senior</div><p>${goodTxt}</p></div></div>`,
        });
      } else if (typeof entry.text === 'string' && entry.text.trim()) {
        const cleanH = String(entry.heading || '').replace(/^\d+[.)]\s*/, '');
        const hTag = cleanH ? `<h4>${escapeHtmlStr(cleanH)}</h4>\n` : '';
        out.push({
          title: cleanH,
          html: `${hTag}<p>${escapeHtmlStr(entry.text)}</p>`,
        });
      }
    });
  }
  if (out.length > 0) return out;
  const chunks = splitTechTheoryIntoChunks(item.detail || item.summary || '');
  return chunks.map((ch) => ({
    title: '',
    html: formatTechCardRichHTML ? formatTechCardRichHTML(ch) : escapeHtmlStr(ch),
  }));
}

export function resolveTechTheoryBeads(item) {
  if (!item) return [{ title: '', html: '' }];
  const rawSteps = Array.isArray(item.steps) ? item.steps : null;
  if (!rawSteps || rawSteps.length === 0) {
    const fallbackSteps = resolveTechTheorySteps(item);
    if (fallbackSteps.length <= 1) return fallbackSteps;
    return [
      {
        title: String(item.title || '').trim(),
        html: fallbackSteps
          .map((s) => (s && s.html ? s.html : ''))
          .filter(Boolean)
          .join('\n'),
      },
    ];
  }
  const notesPool = ALL_NOTES_COMBINED ? ALL_NOTES_COMBINED : {};
  const cleanTitle = (t) =>
    String(t || '')
      .replace(/^К-\d+\s*[:·•-]\s*/i, '')
      .replace(/^\d+[.)\s\-·•]+\s*/, '')
      .trim();
  const formatSubHeading = (sub) => (formatRichInlineText ? formatRichInlineText(sub) : escapeHtmlStr(sub));
  const ensureHeading = (htmlStr, subTitle, parentTitle) => {
    const h = String(htmlStr || '').trim();
    if (!h) return '';
    const sub = cleanTitle(subTitle);
    const par = cleanTitle(parentTitle);
    if (!sub) return h;
    if (par && sub.toLowerCase() === par.toLowerCase()) return h;
    if (/^\s*<h[1-4]\b/i.test(h)) return h;
    return `<h4>${formatSubHeading(sub)}</h4>\n${h}`;
  };

  const entryUnits = [];
  rawSteps.forEach((entry) => {
    if (!entry) return;
    const subItems = resolveTechTheorySteps({ steps: [entry] }).filter((s) => s && String(s.html || '').trim());
    if (subItems.length === 0) return;
    let unitTitle = cleanTitle(entry.beadTitle || entry.title || entry.heading || '');
    if (!unitTitle && typeof entry.ref === 'string' && entry.ref) {
      const kId = sanitizeAcademyKey(entry.ref, 'К-');
      const noteObj = notesPool[kId];
      if (subItems.length === 1 && cleanTitle(subItems[0].title)) {
        unitTitle = cleanTitle(subItems[0].title);
      } else if (noteObj && cleanTitle(noteObj.title)) {
        unitTitle = cleanTitle(noteObj.title);
      } else if (cleanTitle(subItems[0].title)) {
        unitTitle = cleanTitle(subItems[0].title);
      }
    }
    if (!unitTitle) unitTitle = cleanTitle(item.title || '');
    const groupName = typeof entry.beadGroup === 'string' && entry.beadGroup.trim() ? entry.beadGroup.trim() : '';
    entryUnits.push({
      group: groupName,
      title: unitTitle,
      subItems,
    });
  });

  if (entryUnits.length === 0) {
    return resolveTechTheorySteps(item);
  }

  const beads = [];
  entryUnits.forEach((u) => {
    const prev = beads.length > 0 ? beads[beads.length - 1] : null;
    if (u.group && prev && prev.group === u.group) {
      prev.parts.push(u);
    } else {
      beads.push({
        group: u.group,
        title: u.group || u.title,
        parts: [u],
      });
    }
  });

  return beads.map((b) => {
    const beadTitle = cleanTitle(b.title || item.title || '');
    const isSingleSub = b.parts.length === 1 && b.parts[0].subItems.length === 1;
    const htmlPieces = [];
    b.parts.forEach((part) => {
      part.subItems.forEach((sub) => {
        const chunkHtml = isSingleSub
          ? String(sub.html || '').trim()
          : ensureHeading(sub.html, sub.title || part.title, beadTitle);
        if (chunkHtml) htmlPieces.push(chunkHtml);
      });
    });
    return {
      title: beadTitle,
      html: htmlPieces.join('\n'),
    };
  });
}

export function getTechTheorySectionChunks(secObj, fallbackTitle) {
  const rawTitle = String((secObj && secObj.title) || fallbackTitle || '')
    .replace(/^К-\d+\s*[:·•-]\s*/i, '')
    .replace(/^\d+[.)\s\-·•]+\s*/, '')
    .trim();
  const rawHtml = String((secObj && secObj.html) || '').trim();
  if (!rawHtml) {
    return { title: rawTitle, chunks: [''] };
  }
  if (splitStepHtmlIntoChunks) {
    const parts = splitStepHtmlIntoChunks(rawHtml, rawTitle)
      .map((p) => String(p || '').trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return { title: rawTitle, chunks: parts };
    }
  }
  return { title: rawTitle, chunks: [rawHtml] };
}

export function resolveTechTheoryChunks(item) {
  const steps = resolveTechTheorySteps(item);
  if (typeof splitStepHtmlIntoChunks !== 'function') return steps;
  const out = [];
  const itemTitle = item && typeof item.title === 'string' ? item.title : '';
  steps.forEach((st, stIdx) => {
    const rawHtml = st && typeof st.html === 'string' ? st.html.trim() : '';
    if (!rawHtml) return;
    const stepTitle = st && st.title ? st.title : stIdx === 0 ? itemTitle : '';
    const titleToStrip = stIdx === 0 && itemTitle ? itemTitle : '';
    const parts = splitStepHtmlIntoChunks(rawHtml, titleToStrip);
    parts.forEach((partHtml) => {
      const trimmed = String(partHtml || '').trim();
      if (!trimmed) return;
      out.push({
        title: stepTitle,
        html: trimmed,
        sourceNoteId: st.sourceNoteId,
      });
    });
  });
  return out.length > 0 ? out : steps;
}

export function splitHtmlIntoMicroSteps(htmlStr, fallbackTitle) {
  let str = String(htmlStr || '').trim();

  str = str
    .replace(/^<div\s+class=["']lesson-theory["'][^>]*>/i, '')
    .replace(/<\/div>\s*$/, '')
    .trim();

  const parts = str
    .split(/(?=<h4[^>]*>)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length > 1 && !/^<h4\b/i.test(parts[0])) {
    parts[1] = parts[0] + '\n' + parts[1];

    parts.shift();
  }

  if (parts.length <= 1) {
    return [{ title: fallbackTitle || 'Теория', html: str }];
  }

  return parts.map((p, idx) => {
    const m = p.match(/<h4[^>]*>([\s\S]*?)<\/h4>/i);

    const title = m ? m[1].replace(/<[^>]+>/g, '').trim() : 'Шаг ' + (idx + 1);

    return { title: title, html: p };
  });
}
