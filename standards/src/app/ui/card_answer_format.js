import { escapeHtmlStr } from '../core/html.js';
import { uiSession } from '../core/runtime_cache.js';
import { _resolveCardObjectByKey } from '../domain/note_resolvers.js';
import { formatRichInlineText } from './code_format.js';
import { _decodeCodeEntities, highlightSyntax } from './code_highlight.js';

export { _resolveCardObjectByKey };

/** @param {string | null | undefined} str */
export function _decodeCodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'");
}

// 4-Level Socratic Scaffolding (Zero -> Conceptual -> Structural -> Tactical, strictly 0 solution code, <=70 words, 1 question per turn)

/**
 * @param {string | null | undefined} rawStr
 * @param {{ inline?: boolean }=} opts
 */
export function formatTaskRichHTML(rawStr, opts) {
  const inlineOnly = !!(opts && opts.inline);
  let s = String(rawStr || '').replace(/\r\n/g, '\n');
  if (!s) return '';
  const hasHtml = /<(?:p|ul|ol|li|code|pre|strong|b|em|i|br|div|span|h[1-6]|table|tr|td|th)\b/i.test(s);
  if (formatRichInlineText) {
    s = formatRichInlineText(s);
  } else if (!hasHtml) {
    s = escapeHtmlStr(s);
  }
  /** @type {string[]} */
  const maskVault = [];
  s = s.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi,
    function (/** @type {string} */ m) {
      const tok = '\uE000TASKMASK' + maskVault.length + '\uE001';
      maskVault.push(m);
      return tok;
    }
  );
  s = s.replace(/(^|[^A-Za-z0-9_'"*])\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*(?![A-Za-z0-9_'"*])/g, '$1<strong>$2</strong>');
  if (!hasHtml && !inlineOnly) {
    s = s.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
  }
  for (let i = 0; i < maskVault.length; i++) {
    s = s.split('\uE000TASKMASK' + i + '\uE001').join(maskVault[i]);
  }
  return s;
}

/** @param {string} text */
function capitalizeSentenceStart(text) {
  if (!text) return '';
  const t = text.trim();
  if (t.startsWith('<') && !t.startsWith('<code>') && !t.startsWith('<pre')) {
    return t.replace(/(<[^>]+>)(.)/, (_, tag, char) => tag + char.toUpperCase());
  }
  if (t.startsWith('«') || t.startsWith('"') || t.startsWith("'")) {
    return t.charAt(0) + t.charAt(1).toUpperCase() + t.slice(2);
  }
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** @param {string | null | undefined} str */
function hasTerminalPunctuation(str) {
  if (!str) return false;
  const t = String(str).trim();
  if (
    t.endsWith('.') ||
    t.endsWith('!') ||
    t.endsWith('?') ||
    t.endsWith('…') ||
    t.endsWith(':') ||
    t.endsWith('</div>') ||
    t.endsWith('</pre>') ||
    (t.endsWith('»') && (t.includes('?') || t.includes('!')))
  ) {
    return true;
  }
  if (/(?:<\/code>|<\/span>|<\/strong>|<\/b>|<\/em>|<\/i>)\s*$/i.test(t)) {
    return /[.!?:…]$/.test(t.replace(/<[^>]+>/g, '').trim());
  }
  return false;
}

/** @param {string} s */
function formatSemicolonAnswerParts(s) {
  /** @type {Record<string, string>} */
  const tokenMap = {};
  let tokenCounter = 0;
  /** @param {string} val */
  const createToken = (val) => {
    const key = `\uE000TK_${tokenCounter++}\uE001`;
    tokenMap[key] = val;
    return key;
  };
  const masked = s
    .replace(/<code[\s\S]*?<\/code>/gi, createToken)
    .replace(/<pre[\s\S]*?<\/pre>/gi, createToken)
    .replace(/`[^`\n]+`/g, createToken)
    .replace(/<[^>]+>/g, createToken)
    .replace(/«[^»\n]*»/g, createToken)
    .replace(/\([^()\n]{1,90}\)/g, createToken)
    .replace(/&[a-zA-Z0-9#]+;/g, createToken);

  const rawParts = masked
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean);
  if (rawParts.length <= 1) return null;

  /** @param {string} text */
  const restoreTokens = (text) => {
    let res = text;
    let changed = true;
    let limit = 10;
    while (changed && limit-- > 0) {
      changed = false;
      res = res.replace(/\uE000TK_\d+\uE001/g, (m) => {
        if (tokenMap[m] !== undefined) {
          changed = true;
          return tokenMap[m];
        }
        return m;
      });
    }
    return res;
  };

  const parts = rawParts.map(restoreTokens);
  const p1 = (parts[0] || '').trim();
  const p2 = (parts[1] || '').trim();
  /** @param {string} str */
  const stripCodeForDash = (str) =>
    String(str || '')
      .replace(/<code[\s\S]*?<\/code>/gi, '')
      .replace(/<[^>]+>/g, '');
  const isComparisonPair = /\s(?:—|–|-)\s/.test(stripCodeForDash(p1)) && /\s(?:—|–|-)\s/.test(stripCodeForDash(p2));

  if (parts.length === 2 && !isComparisonPair && !p1.includes(':') && !p1.includes('\n') && !p2.includes('\n')) {
    let cleanP1 = capitalizeSentenceStart(
      p1
        .replace(/(?<!<\/code>|<\/span>)[\s,;—–-]+$/g, '')
        .replace(/(?<!<\/code>|<\/span>):+$/g, '')
        .trim()
    );
    if (!hasTerminalPunctuation(cleanP1)) cleanP1 += '.';
    let cleanP2 = capitalizeSentenceStart(p2.replace(/^\s*(?:—|–|-)\s*/g, '').trim());
    if (!hasTerminalPunctuation(cleanP2)) cleanP2 += '.';
    return `<div class="fc-answer-multiline"><div class="fc-answer-item"><span class="fc-answer-text">${formatRichInlineText(cleanP1 + ' ' + cleanP2)}</span></div></div>`;
  }

  const itemsHtml = parts
    .map((part) => {
      let normalized = capitalizeSentenceStart(part.replace(/^\s*(?:—|–|-|•|\*)\s*/, '').trim()).replace(
        /\s+(?:—|–|-)\s+/g,
        ' — '
      );
      if (!hasTerminalPunctuation(normalized) && !normalized.endsWith(';') && !normalized.endsWith(':'))
        normalized += '.';
      return `<div class="fc-answer-item"><span class="fc-answer-bullet"></span><span class="fc-answer-text">${formatRichInlineText(normalized)}</span></div>`;
    })
    .join('');
  return `<div class="fc-answer-multiline">${itemsHtml}</div>`;
}

/** @param {string | null | undefined} rawAnswer */
export function formatCardAnswerHTML(rawAnswer) {
  if (!rawAnswer) return '';
  let s = String(rawAnswer).trim();

  if (
    s.includes('&lt;div class=&quot;fc-chips-row') ||
    s.includes('&lt;span class=&quot;fc-chip') ||
    s.includes('&lt;div class=&quot;fc-code-box')
  ) {
    s = s
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  }
  s = s.replace(/&#x27;|&#039;|&apos;/gi, "'").replace(/&quot;/gi, '"');

  if (
    s.startsWith('<div class="fc-chips-row') ||
    s.startsWith('<div class="fc-code-capsule') ||
    (s.includes('class="fc-code-box"') && !s.includes(';'))
  ) {
    let finalAns = s;
    const plainTail = finalAns.replace(/<[^>]+>/g, '').trim();
    if (
      !finalAns.endsWith('</div>') &&
      !/[.!?:…]$/.test(plainTail) &&
      !/[.!?…]$/.test(finalAns) &&
      !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))
    ) {
      finalAns += '.';
    }
    return formatRichInlineText(finalAns);
  }

  if (s.includes(';') && !s.includes('```')) {
    const cleanForCheck = s
      .replace(/<code[\s\S]*?<\/code>/gi, '')
      .replace(/<pre[\s\S]*?<\/pre>/gi, '')
      .replace(/`[^`\n]+`/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-zA-Z0-9#]+;/g, '');
    if (cleanForCheck.includes(';')) {
      const multi = formatSemicolonAnswerParts(s);
      if (multi) return multi;
    }
  }

  const soloCodeMatch = s.match(/^(?:<code>((?:(?!<\/code>)[\s\S])*)<\/code>|`([^`\n]+)`)\s*\.?\s*$/i);
  if (soloCodeMatch) {
    const trimmedSolo = _decodeCodeEntities(soloCodeMatch[1] || soloCodeMatch[2] || '').trim();
    const isSimpleSoloToken =
      /^[A-Za-z_@.$][A-Za-z0-9_.-]*(\(\))?$/.test(trimmedSolo) ||
      /^\d+$/.test(trimmedSolo) ||
      /^O\([^)]+\)$/.test(trimmedSolo) ||
      /^[<>&|=+\-*/:~!]+$/.test(trimmedSolo);
    if (
      !isSimpleSoloToken &&
      (trimmedSolo.includes(' ') || trimmedSolo.includes('→') || trimmedSolo.includes('->') || trimmedSolo.length >= 16)
    ) {
      return `<div class="fc-code-capsule fc-code-capsule--solo"><code class="fc-code-primary">${escapeHtmlStr(trimmedSolo)}</code></div>`;
    }
    return `<code>${escapeHtmlStr(trimmedSolo)}</code>`;
  }

  let finalAns = s;
  const endsWithCodeOrBlock = /(?:<\/code>|<\/pre>|<\/div>|`)\s*$/i.test(finalAns);
  const plainAnsTail = finalAns.replace(/<[^>]+>/g, '').trim();
  if (
    !endsWithCodeOrBlock &&
    !/[.!?:…]$/.test(plainAnsTail) &&
    !/[.!?…]$/.test(finalAns) &&
    !(finalAns.endsWith('»') && (finalAns.includes('?') || finalAns.includes('!')))
  ) {
    finalAns += '.';
  }
  return formatRichInlineText(finalAns);
}

/* ================= TECH INTERVIEW MODE (6 STAGES & BLITZ CARDS) ================= */

/**
 * @param {string | null | undefined} rawStr
 * @returns {string}
 */
export function formatTechCardRichHTML(rawStr) {
  const s = String(rawStr || '');
  if (!s) return '';
  const jvsMatch = s.trim().match(/^❌\s*Подход Junior:\s*([\s\S]+?)\n\s*✅\s*Подход Senior:\s*([\s\S]+)$/i);
  if (jvsMatch) {
    const jrHtml = formatTechCardRichHTML(jvsMatch[1].trim());
    const srHtml = formatTechCardRichHTML(jvsMatch[2].trim());
    return `<div class="jvs-grid"><div class="jvs-card jvs-card--junior"><div class="jvs-title"><span class="jvs-icon jvs-icon--jr" aria-hidden="true">✕</span>Подход Junior</div><div>${jrHtml}</div></div><div class="jvs-card jvs-card--senior"><div class="jvs-title"><span class="jvs-icon jvs-icon--sr" aria-hidden="true">✓</span>Подход Senior</div><div>${srHtml}</div></div></div>`;
  }
  /** @type {string[]} */
  const blocks = [];
  const withPlaceholders = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, function (_, lang, codeInner) {
    const token = '\uE000TICODEBLOCK' + blocks.length + '\uE001';
    const trimmed = String(codeInner || '').replace(/^\n+|\n+$/g, '');
    const decoded = _decodeCodeEntities(trimmed);
    const escaped = escapeHtmlStr(decoded);
    const highlighted = highlightSyntax(escaped, lang || '');
    blocks.push(
      `<pre class="quiz-question-code fc-code-block notranslate card-ans-block" translate="no"><code class="notranslate" translate="no">${highlighted}</code></pre>`
    );
    return token;
  });
  let html = formatRichInlineText(withPlaceholders);
  /** @type {string[]} */
  const boldVault = [];
  html = html.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi,
    function (/** @type {string} */ m) {
      const tok = '\uE000TIBOLDMASK' + boldVault.length + '\uE001';
      boldVault.push(m);
      return tok;
    }
  );
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong class="card-ans-strong">$1</strong>');
  boldVault.forEach((mHtml, idx) => {
    html = html.split('\uE000TIBOLDMASK' + idx + '\uE001').join(mHtml);
  });
  html = html.replace(/\n/g, '<br>');
  blocks.forEach((bHtml, idx) => {
    html = html.split('\uE000TICODEBLOCK' + idx + '\uE001').join(bHtml);
  });
  return html;
}

/**
 * @param {string | null | undefined} rawAnswer
 * @param {string | null | undefined} _rawQuestion
 * @param {string | null | undefined} cardKey
 * @param {string | null | undefined=} explicitRescueTerm
 */
export function buildActiveRescueScaffoldHTML(rawAnswer, _rawQuestion, cardKey, explicitRescueTerm) {
  const _rescueUi = uiSession ? uiSession : { rescueMaskRevealed: Object.create(null) };
  if (!_rescueUi.rescueMaskRevealed) _rescueUi.rescueMaskRevealed = Object.create(null);

  const isMaskOpen = !!(cardKey && _rescueUi.rescueMaskRevealed[cardKey]);

  /** @param {string} str */
  const decodeEntities = function (str) {
    return _decodeCodeEntities(str);
  };

  const plain = decodeEntities(
    String(rawAnswer || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) {
    return '';
  }

  // Выделяем первое смысловое предложение (до 160 символов)
  const sentenceMatch = plain.match(/^(.{12,160}?[.!?])(?:\s|$)/);
  const firstSentence = sentenceMatch ? sentenceMatch[1].trim() : plain.slice(0, 140).trim();

  // Берём явный SSOT-термин rescueTerm из карточки (без эвристического перебора слов)
  let targetTerm = String(explicitRescueTerm || '').trim();
  if (!targetTerm && cardKey) {
    const cardObj = _resolveCardObjectByKey(cardKey);
    if (cardObj && typeof cardObj.rescueTerm === 'string' && cardObj.rescueTerm.trim()) {
      targetTerm = cardObj.rescueTerm.trim();
    }
  }
  if (!targetTerm) {
    const words = firstSentence.split(/\s+/).filter(Boolean);
    targetTerm = words[words.length - 1] || 'концепт';
  }

  const safeSentence = escapeHtmlStr(firstSentence);
  const safeTerm = escapeHtmlStr(targetTerm);
  const pillHTML = isMaskOpen
    ? `<span class="rescue-mask-pill rescue-mask-pill--revealed">✓ ${safeTerm}</span>`
    : `<button type="button" class="rescue-mask-pill" data-reveal-rescue-mask="${escapeHtmlStr(cardKey || '')}" title="Нажмите, чтобы проверить замаскированный ключевой термин">🔒 [ Вспомнить термин ]</button>`;

  let bodyWithMask = safeSentence;
  if (safeTerm && safeSentence.includes(safeTerm)) {
    bodyWithMask = safeSentence.replace(safeTerm, pillHTML);
  } else {
    bodyWithMask = safeSentence + ' – ' + pillHTML;
  }

  return `
    <div class="active-rescue-box" role="region" aria-label="Активное спасение памяти">
      <div class="active-rescue-head">
        <span>🛟 Зацепка для памяти</span>
        <span>${isMaskOpen ? 'Термин открыт' : 'Попробуйте вспомнить'}</span>
      </div>
      <div class="active-rescue-body">${bodyWithMask}</div>
    </div>`;
}
