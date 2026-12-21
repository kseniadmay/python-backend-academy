import { CANONICAL_NOTE_DECKS_MAP } from '../../data/canonical_maps.js';
import { NOTE_SRS_SCHEDULE } from '../core/constants.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, state } from '../core/store.js';
import { addDaysToDateKey, dateIsoKey } from '../core/time_and_streak.js';
import {
  buildNoteRemediationContext,
  findOwnerNoteForDeckId,
  findOwnerNoteForTask,
  getNoteSrsInfo,
} from '../domain/note_srs.js';
import { getTaskCanonicalNoteId } from '../domain/practical_srs.js';
import { saveCardsHubPosState } from '../domain/srs.js';
import { ALL_NOTES_COMBINED, ALL_PY_SKILLS, ALL_UNITS_COMBINED, PY_SKILLS_BY_ID } from '../domain/tracks.js';
import { _resolveCardObjectByKey } from '../ui/code_format.js';
import { _resolveTaskObjectById, selectBestNoteStepForCard } from '../ui/zen_ide.js';
import { render } from './router.js';

/**
 * Умная термодинамика консолидации конспектов (Aggregate Memory Thermodynamics)
 * Конспект — агрегатный модуль из 3-5 подтем, расчет от расписания Эббингауза [1, 3, 7, 21, 30]
 */
export function computeNoteThermodynamicDelta(noteId, modeOrSuccess) {
  if (modeOrSuccess === 'reset' || modeOrSuccess === 1) return 0;

  const current = getNoteSrsInfo(noteId);
  const step = current ? Number(current.step) || 0 : 0;
  const isEasy = modeOrSuccess === 'easy' || modeOrSuccess === 4;
  const sched = NOTE_SRS_SCHEDULE !== undefined ? NOTE_SRS_SCHEDULE : [1, 3, 7, 21, 30];
  const targetStep = isEasy ? Math.min(sched.length - 1, step + 2) : Math.min(sched.length - 1, step + 1);
  const intervalDays = sched[targetStep] || 3;

  const qFactor = isEasy ? 1.38 : 1.0;
  const stabilityScore = Math.log(1.0 + Math.max(1.0, intervalDays));
  const reviewCount = current ? Number(current.reviewCount) || 1 : 1;
  const maturity = Math.min(1.4, 0.95 + 0.05 * Math.min(6, reviewCount));
  const k = 4.8;
  const rawDeg = k * qFactor * stabilityScore * maturity;

  return Math.max(2, Math.round(rawDeg));
}

export function isCardLeechForNote(cardKey) {
  if (!cardKey || state === undefined || !state.cardSrs) return false;
  const cs = state.cardSrs[cardKey];
  return Boolean(cs && (Number(cs.lapses) || 0) >= 2);
}

export function hasNoteErrorTrigger(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards : [];
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  const pen = Number(entry.penaltyLevel) || 0;
  const hasLeech = fc.some(isCardLeechForNote);
  return Boolean(entry.errorTriggered || ft > 0 || pr >= 2.0 || pen > 0 || hasLeech);
}

export function resolveSrsNoteSessionContext(curItem, curNote, isFullMode, forcedId) {
  const noteObj = curNote || (curItem && curItem.noteObj) || {};
  const steps =
    noteObj.steps && noteObj.steps.length > 0
      ? noteObj.steps
      : [{ title: (curItem && curItem.title) || 'Конспект теории', html: '<p>Конспект готов к повторению.</p>' }];
  const noteId = (curItem && curItem.noteId) || forcedId || '';

  let remCtx = {
    focusSteps: [],
    errorRatio: 0,
    deckSize: 0,
    reason: '',
    failedTasksCount: 0,
    failedCardsCount: 0,
    partialCardsCount: 0,
  };

  const forcedCardKey = forcedId && cardsHubState && cardsHubState.forcedCardKey ? cardsHubState.forcedCardKey : null;
  if (forcedId && forcedCardKey && steps.length > 1) {
    const card = _resolveCardObjectByKey(forcedCardKey);
    if (card) {
      const pick = selectBestNoteStepForCard(steps, card, { noteId: forcedId });
      if (pick && Number.isInteger(pick.stepIdx) && (pick.exact || pick.score > 0)) {
        remCtx = {
          focusSteps: [pick.stepIdx],
          errorRatio: 0,
          deckSize: 0,
          reason: 'forced_card',
          failedTasksCount: 0,
          failedCardsCount: 0,
          partialCardsCount: 0,
        };
      }
    }
  } else if (!forcedId && noteId) {
    remCtx = buildNoteRemediationContext(noteId, noteObj);
  }

  const hasFocusTarget = Boolean(remCtx.focusSteps.length > 0 && remCtx.focusSteps.length < steps.length);
  const isFocusedNoteMode = Boolean(!isFullMode && hasFocusTarget);
  const activeStepIndices = isFocusedNoteMode ? remCtx.focusSteps.slice() : steps.map((_, idx) => idx);

  let rawSIdx = Math.min(Math.max(0, Number((cardsHubState && cardsHubState.noteStepIdx) || 0)), steps.length - 1);
  if (isFocusedNoteMode && activeStepIndices.indexOf(rawSIdx) === -1) {
    rawSIdx = activeStepIndices[0];
  }
  const activePos = Math.max(0, activeStepIndices.indexOf(rawSIdx));
  const prevStepIdx = activePos > 0 ? activeStepIndices[activePos - 1] : -1;
  const nextStepIdx = activePos + 1 < activeStepIndices.length ? activeStepIndices[activePos + 1] : -1;

  return {
    steps: steps,
    remCtx: remCtx,
    hasFocusTarget: hasFocusTarget,
    isFocusedNoteMode: isFocusedNoteMode,
    activeStepIndices: activeStepIndices,
    sIdx: rawSIdx,
    activePos: activePos,
    prevStepIdx: prevStepIdx,
    nextStepIdx: nextStepIdx,
    isLastStep: nextStepIdx < 0,
  };
}

export function syncNoteSrsFromCardRating(cardKey, grade) {
  if (!cardKey) return;
  const noteId = findOwnerNoteForDeckId(cardKey);
  if (!noteId || ALL_NOTES_COMBINED === undefined || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if (!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = dateIsoKey();
  const g = Number(grade) || 3;

  // Самоисцеление при «Хорошо» (3) и «Легко» (4)
  if (g >= 3) {
    const entry = state.noteSrs[noteId];
    if (!entry) return;
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.filter((k) => k !== cardKey) : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.filter((k) => k !== cardKey) : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const stillTriggered = pressure >= 2.0 || failedCards.some(isCardLeechForNote) || failedTasks.length > 0;
    if (!stillTriggered) {
      entry.errorTriggered = false;
      entry.penaltyLevel = 0;
      entry.focusSteps = [];
      const fallbackDue = addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]));
      entry.dueDate = entry.prevDueDate && entry.prevDueDate > today ? entry.prevDueDate : fallbackDue;
      delete entry.prevDueDate;
    } else if (buildNoteRemediationContext) {
      const remAfterHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
      entry.focusSteps = Array.isArray(remAfterHeal.focusSteps) ? remAfterHeal.focusSteps.slice() : [];
    }
    runtimeCache.noteSrsStatsMemo = null;
    return;
  }

  if (g === 1 || g === 2) {
    let entry = state.noteSrs[noteId];
    const futureDefaultDue = addDaysToDateKey(today, NOTE_SRS_SCHEDULE[0]);
    if (!entry) {
      entry = {
        step: 0,
        interval: NOTE_SRS_SCHEDULE[0],
        lastReview: today,
        dueDate: futureDefaultDue,
        reviewCount: 1,
        mastered: false,
        pressure: 0,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        penaltyLevel: 0,
        errorTriggered: false,
      };
      state.noteSrs[noteId] = entry;
    }

    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];

    if (g === 1) {
      if (!failedCards.includes(cardKey)) failedCards.push(cardKey);
      const pIdx = partialCards.indexOf(cardKey);
      if (pIdx >= 0) partialCards.splice(pIdx, 1);
    } else {
      if (!failedCards.includes(cardKey) && !partialCards.includes(cardKey)) {
        partialCards.push(cardKey);
      }
    }

    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.lastSignalAt = Date.now();

    const isLeech = (g === 1 && isCardLeechForNote(cardKey)) || failedCards.some(isCardLeechForNote);
    const shouldTrigger = pressure >= 2.0 || isLeech || failedTasks.length > 0;
    if (shouldTrigger) {
      if (!entry.errorTriggered && entry.dueDate && entry.dueDate > today) {
        entry.prevDueDate = entry.dueDate;
      }
      const prevPenalty = Number(entry.penaltyLevel) || 0;
      if (pressure >= 2.5 || failedTasks.length > 0) {
        if (prevPenalty < 2) {
          entry.step = 0;
          entry.interval = NOTE_SRS_SCHEDULE[0];
          entry.penaltyLevel = 2;
        }
      } else if (prevPenalty < 1) {
        const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
        entry.step = Math.max(0, curStep - 1);
        entry.interval = NOTE_SRS_SCHEDULE[entry.step];
        entry.penaltyLevel = 1;
      }
      entry.errorTriggered = true;
      entry.dueDate = today;
      entry.mastered = false;
      if (buildNoteRemediationContext) {
        const remAfterCard = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
        entry.focusSteps = Array.isArray(remAfterCard.focusSteps) ? remAfterCard.focusSteps.slice() : [];
      }
    }
    runtimeCache.noteSrsStatsMemo = null;
    return;
  }
}

export function syncNoteSrsFromTaskFailure(taskId, opts) {
  if (taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = _resolveTaskObjectById(taskId);
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk = skId && PY_SKILLS_BY_ID[skId] ? PY_SKILLS_BY_ID[skId] : null;
  let noteId = '';
  if (tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId]) {
    noteId = tObj.noteId;
  }
  if (!noteId && sk) {
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if (!noteId) {
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if (!noteId || ALL_NOTES_COMBINED === undefined || !ALL_NOTES_COMBINED[noteId]) return;

  ensureExtendedState();
  if (!state.noteSrs || typeof state.noteSrs !== 'object') state.noteSrs = {};
  const today = dateIsoKey();
  let entry = state.noteSrs[noteId];
  if (!entry) {
    entry = {
      step: 0,
      interval: NOTE_SRS_SCHEDULE[0],
      lastReview: today,
      dueDate: today,
      reviewCount: 1,
      mastered: false,
      pressure: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      penaltyLevel: 0,
      errorTriggered: true,
    };
    state.noteSrs[noteId] = entry;
  }

  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
  if (!failedTasks.includes(tidStr)) failedTasks.push(tidStr);

  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
  entry.failedCards = failedCards;
  entry.partialCards = partialCards;
  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  if (!entry.errorTriggered && entry.dueDate && entry.dueDate > today) {
    entry.prevDueDate = entry.dueDate;
  }
  entry.errorTriggered = true;
  entry.dueDate = today;
  entry.mastered = false;
  entry.lastSignalAt = Date.now();

  const prevPenalty = Number(entry.penaltyLevel) || 0;
  if (pressure >= 2.0) {
    if (prevPenalty < 2) {
      entry.step = 0;
      entry.interval = NOTE_SRS_SCHEDULE[0];
      entry.penaltyLevel = 2;
    }
  } else if (prevPenalty < 1) {
    const curStep = Math.min(Math.max(0, Number(entry.step) || 0), NOTE_SRS_SCHEDULE.length - 1);
    entry.step = Math.max(0, curStep - 1);
    entry.interval = NOTE_SRS_SCHEDULE[entry.step];
    entry.penaltyLevel = 1;
  }
  if (buildNoteRemediationContext) {
    const remAfterTask = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTask.focusSteps) ? remAfterTask.focusSteps.slice() : [];
  }
  runtimeCache.noteSrsStatsMemo = null;
}

export function healNoteSrsFromTaskSuccess(taskId, opts) {
  if (taskId === null || typeof taskId === 'undefined') return;
  const o = opts || {};
  const tidStr = String(taskId);
  const tObj = _resolveTaskObjectById(taskId);
  const skId = String(o.skillId || (tObj && tObj.skillId) || '').trim();
  const sk = skId && PY_SKILLS_BY_ID[skId] ? PY_SKILLS_BY_ID[skId] : null;
  let noteId = '';
  if (tObj && tObj.noteId && ALL_NOTES_COMBINED[tObj.noteId]) {
    noteId = tObj.noteId;
  }
  if (!noteId && sk) {
    noteId = findOwnerNoteForTask(taskId, sk) || '';
  }
  if (!noteId) {
    noteId = getTaskCanonicalNoteId(tObj, o.noteId || '') || '';
  }
  if (!noteId || state === undefined || !state.noteSrs || !state.noteSrs[noteId]) return;

  const entry = state.noteSrs[noteId];
  const prevFailedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks : [];
  if (!prevFailedTasks.includes(tidStr)) return;

  const today = dateIsoKey();
  const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
  const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
  const failedTasks = prevFailedTasks.filter((id) => String(id) !== tidStr);
  const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;

  entry.failedTasks = failedTasks;
  entry.pressure = pressure;
  entry.lastSignalAt = Date.now();

  const stillTriggered = pressure >= 2.0 || failedCards.some(isCardLeechForNote) || failedTasks.length > 0;
  if (!stillTriggered) {
    entry.errorTriggered = false;
    entry.penaltyLevel = 0;
    entry.focusSteps = [];
    const fallbackDue = addDaysToDateKey(today, Math.max(1, Number(entry.interval) || NOTE_SRS_SCHEDULE[0]));
    entry.dueDate = entry.prevDueDate && entry.prevDueDate > today ? entry.prevDueDate : fallbackDue;
    delete entry.prevDueDate;
  } else if (ALL_NOTES_COMBINED[noteId]) {
    const remAfterTaskHeal = buildNoteRemediationContext(noteId, ALL_NOTES_COMBINED[noteId]);
    entry.focusSteps = Array.isArray(remAfterTaskHeal.focusSteps) ? remAfterTaskHeal.focusSteps.slice() : [];
  }
  runtimeCache.noteSrsStatsMemo = null;
}

export function findOwnerSkillForNoteId(noteId) {
  if (!noteId) return null;
  if (PY_SKILLS_BY_ID !== undefined) {
    for (const sid in PY_SKILLS_BY_ID) {
      const sk = PY_SKILLS_BY_ID[sid];
      if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) {
        return sk;
      }
    }
  }
  if (Array.isArray(ALL_UNITS_COMBINED)) {
    for (let i = 0; i < ALL_UNITS_COMBINED.length; i++) {
      const u = ALL_UNITS_COMBINED[i];
      if (!u || !Array.isArray(u.skills)) continue;
      for (let j = 0; j < u.skills.length; j++) {
        const sk = u.skills[j];
        if (sk && Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) {
          return sk;
        }
      }
    }
  }
  return null;
}

export function findLinkedSkillAndDeckForNote(noteId) {
  let foundSkill = findOwnerSkillForNoteId(noteId);

  let foundDeckId = null;

  if (!foundSkill && ALL_PY_SKILLS !== undefined) {
    foundSkill = ALL_PY_SKILLS.find((sk) => Array.isArray(sk.kIds) && sk.kIds.includes(noteId)) || null;
  }

  if (CANONICAL_NOTE_DECKS_MAP[noteId] && CANONICAL_NOTE_DECKS_MAP[noteId].length > 0) {
    const canonDecks = CANONICAL_NOTE_DECKS_MAP[noteId];
    const skillFids = foundSkill && Array.isArray(foundSkill.fIds) ? foundSkill.fIds : null;
    foundDeckId = (skillFids && canonDecks.find((fid) => skillFids.includes(fid))) || canonDecks[0];
  } else if (foundSkill && Array.isArray(foundSkill.fIds) && foundSkill.fIds.length > 0) {
    const kIdx = Math.max(0, foundSkill.kIds.indexOf(noteId));

    foundDeckId = foundSkill.fIds[Math.min(foundSkill.fIds.length - 1, kIdx)];
  }

  return { skill: foundSkill, deckId: foundDeckId };
}

export function scrollSrsNoteToTop() {
  const doScroll = function () {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      const rootEl = document.getElementById('view-root');
      if (rootEl) rootEl.scrollTop = 0;
    } catch (_e) {
      logRuntimeWarning('views/settings_and_search', _e);
    }
  };
  doScroll();
  if (globalThis.requestAnimationFrame) requestAnimationFrame(doScroll);
}

export function advanceToNextSrsNote() {
  cardsHubState.forcedNoteId = null;
  cardsHubState.forcedCardKey = null;
  cardsHubState.noteFullMode = false;
  cardsHubState.noteStepIdx = 0;
  cardsHubState.noteChunkIdx = 0;
  cardsHubState.noteCompleted = false;
  cardsHubState._autoFocusedNoteId = null;
  cardsHubState.notePos = 0;
  saveCardsHubPosState();
  render();
  scrollSrsNoteToTop();
}

// Reference Hub View (#/docs) — Complete Cheat Sheet & Set/Dict/List/SQL/Git Reference

export function viewDocsHub() {
  return `

    <div class="container docs-hub">

      <div class="topic-badge">Инженерный справочник · Шпаргалка по структурам данных, Big-O, SQL и Git</div>

      <h1 class="u-mb-8">📚 Справочник Python Backend</h1>

      <p class="meta u-mb-18">Полные таблицы операций, асимптотики <span class="math-formula">O(1)</span> / <span class="math-formula">O(n)</span> и синтаксиса, чтобы всегда держать под рукой во время практики и повторения карточек.</p>

      <div class="panel">

        <h2>1. Операции над множествами (<code>set</code>) и их сложность</h2>

        <p class="meta">Хеш-таблица уникальных элементов: проверка <code>x in s</code> работает за <span class="math-formula">O(1)</span> в среднем.</p>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Операция</th><th>Оператор</th><th>Метод</th><th>Описание и сложность</th></tr>

            </thead>

            <tbody>

              <tr><td>Объединение (Union)</td><td><code>a | b</code></td><td><code>a.union(b)</code></td><td>Все уникальные элементы из <code>a</code> и <code>b</code> · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Пересечение (Intersection)</td><td><code>a &amp; b</code></td><td><code>a.intersection(b)</code></td><td>Только элементы, входящие и в <code>a</code>, и в <code>b</code> · <span class="math-formula">O(min(len(a),len(b)))</span></td></tr>

              <tr><td>Разность (Difference)</td><td><code>a - b</code></td><td><code>a.difference(b)</code></td><td>Элементы из <code>a</code>, которых нет в <code>b</code> · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Симметрическая разность (XOR)</td><td><code>a ^ b</code></td><td><code>a.symmetric_difference(b)</code></td><td>Элементы, входящие ровно в одно из множеств (без общих) · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Подмножество / Надмножество</td><td><code>a &lt;= b</code> / <code>a &gt;= b</code></td><td><code>a.issubset(b)</code> / <code>a.issuperset(b)</code></td><td>Проверка включения всех элементов · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Добавление / Удаление</td><td>—</td><td><code>s.add(x)</code> / <code>s.discard(x)</code> / <code>s.remove(x)</code></td><td><code>discard(x)</code> не бросает <code>KeyError</code> при отсутствии ключа · <span class="math-formula">O(1)</span></td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>2. Сравнение <code>list</code>, <code>dict</code>, <code>set</code> и <code>collections.deque</code></h2>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Структура</th><th>Поиск <code>x in c</code></th><th>Вставка в конец</th><th>Вставка/удаление в начало</th><th>Когда применять</th></tr>

            </thead>

            <tbody>

              <tr><td><code>list</code> (динамический массив)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span> амортиз.</td><td><span class="math-formula">O(n)</span> (сдвиг элементов)</td><td>Последовательный доступ по индексу <code>arr[i]</code> за <span class="math-formula">O(1)</span>, стек (<code>append</code>/<code>pop</code>).</td></tr>

              <tr><td><code>dict</code> (хеш-таблица пар)</td><td><span class="math-formula">O(1)</span> по ключу</td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Быстрый поиск по ключу, подсчёт частот, группировка, кэширование.</td></tr>

              <tr><td><code>set</code> (хеш-таблица ключей)</td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Дедупликация, мгновенная проверка принадлежности <code>x in seen</code>, операции <code>&amp; | - ^</code>.</td></tr>

              <tr><td><code>deque</code> (двусвязный список блоков)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span> (<code>popleft</code> / <code>appendleft</code>)</td><td>Очередь FIFO, BFS-обход графа, скользящее окно.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>3. Генераторы коллекций (Comprehensions) vs Generator Expression</h2>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Конструкция</th><th>Синтаксис</th><th>Память и поведение</th></tr>

            </thead>

            <tbody>

              <tr><td>Фильтрация (<code>if</code> в конце)</td><td><code>[x for x in items if x &gt; 0]</code></td><td>Оставляет только элементы, прошедшие условие (размер списка может уменьшиться). <code>else</code> здесь запрещён.</td></tr>

              <tr><td>Тернарная замена (<code>if..else</code> в начале)</td><td><code>[x if x &gt; 0 else 0 for x in items]</code></td><td>Преобразует каждый элемент, сохраняя длину списка (обязателен <code>else</code>).</td></tr>

              <tr><td>Генераторное выражение</td><td><code>(x * x for x in range(10**6))</code></td><td>Ленивый итератор (<span class="math-formula">O(1)</span> дополнительной памяти), вычисляет значения по одному в <code>sum(...)</code> / <code>any(...)</code>.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>`;
}
