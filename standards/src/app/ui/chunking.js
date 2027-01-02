import { escapeHtmlStr } from '../core/html.js';
import { sanitizeAcademyKey } from '../core/state_sanitize.js';
import { ALL_NOTES_COMBINED } from '../domain/tracks.js';
import { formatTechCardRichHTML } from './card_answer_format.js';
import { decorateCodeBlocksWithRunBtn } from './chunking_decorate.js';
import { formatRichInlineText } from './code_format.js';
/** @param {string | null | undefined} str */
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

/** @param {string} htmlStr */
function preprocessStepColonParagraphs(htmlStr) {
  return htmlStr.replace(/<p(\b[^>]*)>([\s\S]*?)<\/p>/gi, function (full, pAttrs, pInner) {
    if (/<(?:pre|table|ul|ol|div|blockquote)\b/i.test(pInner)) return full;
    /** @type {string[]} */
    const codeTokens = [];
    const masked = pInner.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, function (/** @type {string} */ m) {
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
        const restored = part.replace(
          /\uE000SRSCODE(\d+)\uE001/g,
          (/** @type {string} */ _, /** @type {string} */ idx) => codeTokens[Number(idx)] || ''
        );
        return `<p${pAttrs}>${restored}</p>`;
      })
      .join('\n');
  });
}

/** @param {string} preprocessed */
function extractTopLevelHtmlBlocks(preprocessed) {
  /** @type {string[]} */
  const rawBlocks = [];
  const tagRe = /<\/?(div|table|ul|ol|li|pre|blockquote|p|h[1-6])\b[^>]*>/gi;
  let depth = 0;
  let rootTag = '';
  let blockStart = 0;
  let lastEnd = 0;
  for (let m = tagRe.exec(preprocessed); m !== null; m = tagRe.exec(preprocessed)) {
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

/** @param {string} b */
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

/**
 * @param {string} b
 * @param {string | undefined} nextB
 */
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

/**
 * @param {string | null | undefined} htmlStr
 * @param {string=} stepTitle
 */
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

  let preprocessed = s.replace(/<(ul|ol)\b([^>]*)>([\s\S]*?)<\/\1>/gi, function (full, _listTag, attrs, inner) {
    if (/\b(?:note-bullet-list|jvs-list)\b/i.test(attrs || '')) return full;
    const liMatches = inner.match(/<li\b[^>]*>[\s\S]*?<\/li>/gi);
    if (liMatches && liMatches.length > 1) {
      return liMatches.map((/** @type {string} */ li) => `<ul class="atomic-list">${li}</ul>`).join('\n');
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

/**
 * @param {import('../types.d.ts').NoteStepLike | null | undefined} curStep
 * @param {string=} pureStepTitle
 */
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
        .replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (/** @type {string} */ m, /** @type {string} */ inner) => {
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

/** @param {string | null | undefined} rawStr */
function splitTechTheoryIntoChunks(rawStr) {
  const s = String(rawStr || '').trim();
  if (!s) return [''];

  /** @type {string[]} */
  const codeBlocks = [];
  const masked = s.replace(/```(?:[a-z0-9_+-]+)?\s*[\s\S]*?```/gi, function (m) {
    const token = '\uE000TIQCODE' + codeBlocks.length + '\uE001';
    codeBlocks.push(m);
    return '\n' + token + '\n';
  });

  /** @param {string} line */
  function splitLineAfterColons(line) {
    if (/^\uE000TIQCODE\d+\uE001$/.test(line)) return [line];
    /** @type {string[]} */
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
    /** @type {string[]} */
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

/** @param {string | null | undefined} rawHtml */
function _decorateTechTheoryStepHtml(rawHtml) {
  const s = String(rawHtml || '');
  if (!s) return '';
  return decorateCodeBlocksWithRunBtn(s);
}

/**
 * @param {string | null | undefined} baseHtml
 * @param {string | null | undefined} extraHtml
 */
function _insertBeforeJvsGrid(baseHtml, extraHtml) {
  const extra = String(extraHtml || '').trim();
  if (!extra) return String(baseHtml || '');
  const src = String(baseHtml || '');
  const jvsPos = src.search(/<div\s+class=["']jvs-grid["']/i);
  if (jvsPos !== -1) {
    return src.slice(0, jvsPos) + extra + '\n' + src.slice(jvsPos);
  }
  return src + '\n' + extra;
}

/** @param {import('../types.d.ts').TechTheoryItemLike | null | undefined} item */
export function resolveTechTheorySteps(item) {
  if (!item) return [{ title: '', html: '' }];
  /** @type {Array<{ title: string, html: string, sourceNoteId?: string, sourceStepIndex?: number }>} */
  const out = [];
  const rawSteps = Array.isArray(item.steps) ? item.steps : null;
  if (rawSteps && rawSteps.length > 0) {
    const notesPool = ALL_NOTES_COMBINED ? ALL_NOTES_COMBINED : {};
    rawSteps.forEach((/** @type {import('../types.d.ts').NoteStepLike} */ entry) => {
      if (!entry) return;
      if (typeof entry.ref === 'string' && entry.ref) {
        const kId = sanitizeAcademyKey(entry.ref, 'К-');
        const noteObj = notesPool[kId];
        const noteSteps = noteObj && Array.isArray(noteObj.steps) ? noteObj.steps : [];
        /** @type {number[]} */
        let idxs;
        if (Array.isArray(entry.steps) && entry.steps.length > 0) {
          idxs = entry.steps
            .map(Number)
            .filter((/** @type {number} */ n) => !Number.isNaN(n) && n >= 0 && n < noteSteps.length);
        } else if (typeof entry.stepIdx === 'number' && entry.stepIdx >= 0 && entry.stepIdx < noteSteps.length) {
          idxs = [entry.stepIdx];
        } else {
          idxs = noteSteps.map((/** @type {unknown} */ _, /** @type {number} */ i) => i);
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
          const customTitle = entry.titleOverrides?.[si] ? entry.titleOverrides[si] : srcStep.title || '';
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

/** @param {import('../types.d.ts').TechTheoryItemLike | null | undefined} item */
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
          .map((s) => (s?.html ? s.html : ''))
          .filter(Boolean)
          .join('\n'),
      },
    ];
  }
  const notesPool = ALL_NOTES_COMBINED ? ALL_NOTES_COMBINED : {};
  /** @param {string | null | undefined} t */
  const cleanTitle = (t) =>
    String(t || '')
      .replace(/^К-\d+\s*[:·•-]\s*/i, '')
      .replace(/^\d+[.)\s\-·•]+\s*/, '')
      .trim();
  /** @param {string} sub */
  const formatSubHeading = (sub) => (formatRichInlineText ? formatRichInlineText(sub) : escapeHtmlStr(sub));
  /**
   * @param {string} htmlStr
   * @param {string} subTitle
   * @param {string} parentTitle
   */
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

  /** @type {Array<{ group: string, title: string, subItems: Array<{ title: string, html: string }> }>} */
  const entryUnits = [];
  rawSteps.forEach((/** @type {import('../types.d.ts').NoteStepLike} */ entry) => {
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

  /** @type {Array<{ group: string, title: string, parts: typeof entryUnits }>} */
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
    /** @type {string[]} */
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

/**
 * @param {import('../types.d.ts').NoteStepLike | null | undefined} secObj
 * @param {string=} fallbackTitle
 */
export function getTechTheorySectionChunks(secObj, fallbackTitle) {
  const rawTitle = String(secObj?.title || fallbackTitle || '')
    .replace(/^К-\d+\s*[:·•-]\s*/i, '')
    .replace(/^\d+[.)\s\-·•]+\s*/, '')
    .trim();
  const rawHtml = String(secObj?.html || '').trim();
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

/**
 * @param {string | null | undefined} htmlStr
 * @param {string=} fallbackTitle
 */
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

export {
  _inferStepNote,
  _pluralRu,
  extractConsoleOutputs,
  normalizeCodeSnippets,
  parseCodeSpotlightSteps,
  renderConsoleOutputHtml,
  splitLongCodeSnippets,
  splitLongParagraphs,
} from './chunking_code_blocks.js';
export {
  _buildSnippetOrComboHTML,
  _escapeSpotAttr,
  _splitHighlightedIntoBalancedLines,
  _wrapBareCodeInJvsHtml,
  decorateCodeBlocksWithRunBtn,
} from './chunking_decorate.js';
