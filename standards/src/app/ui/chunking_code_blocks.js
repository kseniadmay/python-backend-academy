import { _decodeCodeEntities, _escCodeHtml } from './code_format.js';

// Нормализация сниппетов кода: дидактическое разделение пояснений и выводов (REPL Mobile-First)
/** @param {string | null | undefined} codeText */
export function normalizeCodeSnippets(codeText) {
  /** @param {string} codePart @param {string} commentPart */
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

  /** @param {string} commentPart */
  function cleanOutputVal(commentPart) {
    return (commentPart || '').replace(/^(>>>|&gt;&gt;&gt;|➔|->|=>|вывод:|результат:|output:)\s*/i, '').trim();
  }

  /** @param {string} commentText @param {string} indent @param {number=} maxLen */
  function wrapComment(commentText, indent, maxLen) {
    const max = maxLen || Math.max(24, 46 - (indent || '').length - 2);
    const trimmed = (commentText || '').trim();
    if (trimmed.length <= max || trimmed.indexOf('http://') !== -1 || trimmed.indexOf('https://') !== -1) {
      return [indent + '# ' + trimmed];
    }
    const words = trimmed.split(/\s+/);
    const outLines = [];
    /** @type {string[]} */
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

/** @param {string | null | undefined} codeHtml */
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

/** @param {string[] | null | undefined} outputs */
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
/** @param {string} rawCode */
export function splitLongCodeSnippets(rawCode) {
  const lines = String(rawCode || '')
    .trim()
    .split('\n');
  if (lines.length <= 12) return [rawCode];

  /** @type {number[]} */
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

  /** @type {number[]} */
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
/** @param {string} pInnerHtml */
export function splitLongParagraphs(pInnerHtml) {
  return [pInnerHtml];
}

/**
 * @param {number} n
 * @param {string} one
 * @param {string} few
 * @param {string} many
 */
export function _pluralRu(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

/**
 * @param {string} label
 * @param {string[]} linesSlice
 * @param {string=} _normLang
 */
export function _inferStepNote(label, linesSlice, _normLang) {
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

/**
 * @param {string[]} plainLines
 * @param {string=} normLang
 */
function parseClassMethodSpotlightSteps(plainLines, normLang) {
  const total = plainLines.length;
  const classIdx = plainLines.findIndex((l) => /^class\s+[A-Za-z_]\w*/.test(l.trim()));
  if (classIdx === -1) return null;
  /** @type {Array<{ start: number, defLine: number }>} */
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

/**
 * @param {string[]} plainLines
 * @param {boolean} isPy
 * @param {string=} normLang
 */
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

/**
 * @param {string[]} plainLines
 * @param {string=} normLang
 */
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
