import { _decodeCodeHtmlEntities } from './card_answer_format.js';
import {
  _pluralRu,
  extractConsoleOutputs,
  normalizeCodeSnippets,
  parseCodeSpotlightSteps,
  renderConsoleOutputHtml,
} from './chunking_code_blocks.js';
import { detectCodeLang, highlightSyntax } from './code_format.js';
/** @param {string | null | undefined} str */
export function _escapeSpotAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** @param {string | null | undefined} highlightedHtml */
export function _splitHighlightedIntoBalancedLines(highlightedHtml) {
  const rawLines = String(highlightedHtml || '').split('\n');
  /** @type {string[]} */
  const openStack = [];
  return rawLines.map((line) => {
    const prefix = openStack.join('');
    const tagRe = /<span\b[^>]*>|<\/span>/gi;
    for (let m = tagRe.exec(line); m !== null; m = tagRe.exec(line)) {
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

/** @param {import('../types.d.ts').SnippetBuiltObj} built */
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
  steps.forEach(
    (/** @type {{ from: number, to: number, label: string, note?: string }} */ st, /** @type {number} */ idx) => {
      for (let li = st.from; li <= st.to && li < hlLines.length; li++) {
        lineGroup[li] = idx;
      }
    }
  );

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
      .map(
        (/** @type {{ from: number, to: number, label: string, note?: string }} */ st, /** @type {number} */ idx) => {
          const safeNote = _escapeSpotAttr(st.note || '');
          return `<button type="button" class="code-spot-pill${idx === 0 ? ' is-active' : ''}" data-spot-step="${idx}" data-spot-note="${safeNote}">${_escapeSpotAttr(st.label)}</button>`;
        }
      )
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

/** @param {string | null | undefined} htmlStr */
export function _wrapBareCodeInJvsHtml(htmlStr) {
  // Бережно оборачивает голые технические термины внутри .jvs-box / .jvs-card, не трогая уже существующие теги
  return String(htmlStr || '').replace(
    /(<div\s+class=["'][^"']*\b(?:jvs-box|jvs-card)\b[^"']*["'][^>]*>)([\s\S]*?)(<\/div>)/gi,
    function (_full, openTag, inner, closeTag) {
      /** @type {string[]} */
      const tokens = [];
      const masked = inner.replace(/<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>/gi, function (/** @type {string} */ m) {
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
      const restored = enriched.replace(
        /\uE000JVSMASK(\d+)\uE001/g,
        (/** @type {string} */ _, /** @type {string} */ idx) => tokens[Number(idx)] || ''
      );
      return openTag + restored + closeTag;
    }
  );
}

/**
 * @param {string} rawInner
 * @param {string=} expLang
 */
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

/** @param {string} htmlStr */
function decorateArchDiagramCards(htmlStr) {
  return htmlStr.replace(
    /<div\b([^>]*class=["'][^"']*diagram-vector-card[^"']*["'][^>]*)>\s*(<svg\b[\s\S]*?<\/svg>)\s*<\/div>/gi,
    function (full, divAttrs, svgHtml) {
      if (/data-arch-decorated\s*=\s*["']?1/i.test(divAttrs)) return full;
      const lines = [];
      /** @type {number | null} */
      let prevY = null;
      const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
      for (let tm = textRe.exec(svgHtml); tm !== null; tm = textRe.exec(svgHtml)) {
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

/** @param {string | null | undefined} htmlStr */
export function decorateCodeBlocksWithRunBtn(htmlStr) {
  let s = String(htmlStr || '');
  s = s.replace(/<div\s+class=["']snippet-out\s*hidden["']>\s*<\/div>/gi, '');

  s = s.replace(
    /<div\s+class=["'](?:snippet-wrap|code-snippet-wrap)["'][^>]*>\s*<div\s+class=["']code-run-bar["'][^>]*>([\s\S]*?)<\/div>(\s*)<pre\b([^>]*)><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>\s*<\/div>/gi,
    function (full, barInner, _wsBetween, preAttrs, codeAttrs, codeInner) {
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
    function (full, _wsBetween, preAttrs, codeAttrs, codeInner) {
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
