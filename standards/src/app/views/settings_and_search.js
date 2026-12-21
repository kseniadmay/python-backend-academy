import { CANONICAL_NOTE_DECKS_MAP } from '../../data/canonical_maps.js';
import { LESSONS, NODES } from '../../data/curriculum_core.js';
import { playSound } from '../core/audio.js';
import { ACADEMY_SCHEMA_VERSION, IDE_DRAFTS_KEY, NOTE_SRS_SCHEDULE, PRE_RESET_BACKUP_KEY } from '../core/constants.js';
import { escapeHtmlStr, renderTrustedHtml } from '../core/html.js';
import {
  countSolvedIdeTasks,
  getIdeSolvedMap,
  saveState,
  syncToIndexedDBAsync,
  writeWindowNameBackup,
} from '../core/persistence.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import {
  ensureExtendedState,
  mergeIdeDraftMaps,
  mergeIdeStatusMaps,
  mergeProgressStates,
  safeParseJsonObj,
  sanitizeAcademyState,
} from '../core/state_sanitize.js';
import {
  cardsHubState,
  dashStage,
  diagState,
  practiceHubState,
  pySkillViewState,
  set_isSettingsModalOpen,
  set_state,
  set_techInterviewState,
  state,
  techInterviewState,
  unitTestState,
} from '../core/store.js';
import { isLightThemeActive } from '../core/theme.js';
import {
  addDaysToDateKey,
  dateIsoKey,
  formatEffectiveDateHuman,
  formatTimeUntilCutoff,
  getCutoffDescription,
  getDayCutoffHour,
  setDayCutoffHour,
} from '../core/time_and_streak.js';
import { getEchelonProgress } from '../domain/echelons.js';
import {
  saveLessonDraftState,
  savePracticeHubPosState,
  saveReadingPosition,
  saveUnitTestDraftState,
} from '../domain/lesson_engine.js';
import {
  buildNoteRemediationContext,
  findOwnerNoteForDeckId,
  findOwnerNoteForTask,
  getNoteSrsInfo,
} from '../domain/note_srs.js';
import { getPracticeDailyLimit, getTaskCanonicalNoteId } from '../domain/practical_srs.js';
import { getThermodynamicCooldownData, resetSrsQueueKeepHistory, saveCardsHubPosState } from '../domain/srs.js';
import {
  loadTechInterviewState,
  mergeTechInterviewStates,
  saveTechInterviewState,
} from '../domain/tech_interview_srs.js';
import {
  ALL_DECKS_COMBINED,
  ALL_NOTES_COMBINED,
  ALL_PY_SKILLS,
  ALL_UNITS_COMBINED,
  cleanUnitTitle,
  getOrderedEchelons,
  getSkillMP,
  getTrackForSkill,
  getTrackForUnit,
  MASTERY_TRACKS,
  maxAlgoMP,
  maxArchMP,
  maxBackendMP,
  maxDbMP,
  maxHrMP,
  maxInfraMP,
  maxPythonMP,
  maxWebMP,
  PY_SKILLS_BY_ID,
  todayXp,
  totalAlgoMP,
  totalArchMP,
  totalBackendMP,
  totalDbMP,
  totalHrMP,
  totalInfraMP,
  totalPythonMP,
  totalWebMP,
} from '../domain/tracks.js';
import { _resolveCardObjectByKey } from '../ui/code_format.js';
import { showTactileToast } from '../ui/effects.js';
import { closeMobileDrawer } from '../ui/navigation.js';
import { _resolveTaskObjectById, escapeHtml, selectBestNoteStepForCard } from '../ui/zen_ide.js';
import { syncActiveEditorDrafts } from './cards_hub.js';
import { currentRoute, render } from './router.js';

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

export function renderQuizModal(unitId, trackKey) {
  unitId = unitId || '1.1';

  trackKey = trackKey || 'python';

  const tr = MASTERY_TRACKS[trackKey] ? MASTERY_TRACKS[trackKey] : { routePrefix: '/python' };

  const targetHash = '#' + (tr.routePrefix ? tr.routePrefix.replace(/^#/, '') : 'python') + '/unittest/' + unitId;

  if (unitTestState) {
    unitTestState.unitId = unitId;

    unitTestState.trackKey = trackKey;

    unitTestState.started = false;

    unitTestState.idx = 0;

    unitTestState.selected = null;
  }

  if (location.hash === targetHash) {
    render();
  } else {
    location.hash = targetHash;
  }
}

// ==================== DRY SINGLE ENGINE: DASHBOARD & SIDEBAR FOCUS ====================

export function formatDurationHuman(totalMins) {
  const mins = Math.max(1, Math.round(Number(totalMins) || 0));
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

// 2. Single Source of Truth for Thermodynamic Cooldown Progress (Глобальное здоровье памяти)

// Функция мгновенного обновления термодинамических плашек накала памяти
export function updateThermodynamicPills() {
  if (typeof getThermodynamicCooldownData !== 'function') return;
  const cdData = getThermodynamicCooldownData();
  ['sidebar', 'drawer'].forEach((pfx) => {
    const cdLabel = document.getElementById(`${pfx}-cooldown-label`);
    const cdPill = document.getElementById(`${pfx}-cooldown-pill`);
    if (cdLabel && cdPill) {
      const nextClass = cdData.cssClass
        ? `cooldown-pill sidebar-deck-cell ${cdData.cssClass}`
        : 'cooldown-pill sidebar-deck-cell';
      const nextTipHtml =
        `<div class="tooltip-tag" style="color:${cdData.tagColor};">${cdData.tooltipTag}</div>` +
        (cdData.tooltipDesc ? `<div class="tooltip-body">${cdData.tooltipDesc}</div>` : '');
      const styleKey = `${nextClass}|${cdData.bgGrad}|${cdData.borderCol}|${cdData.shadowGlow}|${cdData.textCol}`;
      if (cdPill.__lastThermoStyleKey !== styleKey) {
        cdPill.__lastThermoStyleKey = styleKey;
        cdPill.className = nextClass;
        cdPill.style.background = cdData.bgGrad;
        cdPill.style.borderColor = cdData.borderCol;
        cdPill.style.boxShadow = cdData.shadowGlow;
        cdPill.style.color = cdData.textCol;
        cdPill.style.opacity = '1';
        cdPill.style.cursor = 'default';
      }
      if (cdLabel.__lastHtml !== cdData.labelHtml) {
        cdLabel.__lastHtml = cdData.labelHtml;
        renderTrustedHtml(cdLabel, cdData.labelHtml);
      }

      let tipEl = cdPill.querySelector('.glass-hud-tooltip');
      if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.className = 'glass-hud-tooltip';
        cdPill.appendChild(tipEl);
      }
      if (tipEl.__lastHtml !== nextTipHtml) {
        tipEl.__lastHtml = nextTipHtml;
        renderTrustedHtml(tipEl, nextTipHtml);
      }
    }
  });

  // Автоматическая синхронизация текущего уровня прогрева горна за сутки
  try {
    ensureExtendedState();
    const dayVal = todayXp();
    document.querySelectorAll('.sprint-xp-pill').forEach(function (el) {
      renderTrustedHtml(el, `🔥 +${dayVal}°C<span class="sprint-xp-subtext"> за сутки</span>`);
      el.title = `Прогрев горна за сутки: ${dayVal}°C`;
    });
  } catch (_e) {
    logRuntimeWarning('views/settings_and_search', _e);
  }
}

// Floating Bug Report Logger ("🐞 Сообщить о баге")

export function getCurrentBugContextString() {
  const route = currentRoute();

  let extra = '';

  if (route.indexOf('/skill/') !== -1 && pySkillViewState) {
    extra = ` | skill=${pySkillViewState.sid} tab=${pySkillViewState.tab} note=${pySkillViewState.kId || ''} step=${(pySkillViewState.stepIdx || 0) + 1} chunk=${(pySkillViewState.chunkIdx || 0) + 1} deck=${pySkillViewState.fId || ''} card=${(pySkillViewState.cardIdx || 0) + 1} task=${pySkillViewState.taskId || ''}`;
  } else if (route === '/cards' && cardsHubState) {
    extra = ` | deck=${cardsHubState.deckId || ''} card=${(cardsHubState.cardIdx || 0) + 1}`;
  } else if (route === '/practice' && practiceHubState) {
    extra = ` | task=${practiceHubState.taskId || ''}`;
  } else if ((route === '/diagnostic' || route === '/topic/diag') && diagState) {
    extra = ` | diagStage=${diagState.stage} qIdx=${(diagState.idx || 0) + 1}`;
  }

  return `#${route}${extra}`;
}

export function openBugReportModal() {
  ensureExtendedState();

  if (!Array.isArray(state.bugReports)) state.bugReports = [];

  const existing = document.getElementById('bug-report-modal');

  if (existing) existing.remove();

  const ctxStr = getCurrentBugContextString();

  const listHtml =
    state.bugReports.length === 0
      ? `<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`
      : state.bugReports
          .slice()
          .reverse()
          .map(
            (b, idx) =>
              `<div class="panel" style="padding:10px 12px;margin-bottom:8px;">

          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.75rem;" class="meta">

            <span><b>${escapeHtmlStr(b.context || '')}</b></span>

            <span>${escapeHtmlStr(b.createdAt || '')}</span>

          </div>

          <div style="margin-top:4px;font-size:.88rem;white-space:pre-wrap;">${escapeHtmlStr(b.text || '')}</div>

        </div>`
          )
          .join('');

  const mdExport = state.bugReports.map((b, i) => `${i + 1}. [${b.context}] (${b.createdAt}): ${b.text}`).join('\n');

  const modal = document.createElement('div');

  modal.id = 'bug-report-modal';

  modal.className = 'modal-backdrop';

  renderTrustedHtml(
    modal,
    `

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${state.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${escapeHtmlStr(ctxStr)}</code></p>

      <textarea id="bug-report-input" class="code-editor" style="min-height:88px;font-family:var(--font-b);" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px;">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${state.bugReports.length > 0 ? `<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${state.bugReports.length})</button>` : ''}

        ${state.bugReports.length > 0 ? `<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>` : ''}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${escapeHtmlStr(mdExport)}</textarea>

      <div style="max-height:240px;overflow-y:auto;">${listHtml}</div>

    </div>`
  );

  document.body.appendChild(modal);
}

function buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle) {
  return `
    <div class="settings-section">
      <div class="settings-section-title">🧭 Разделы платформы</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;margin-top:10px;">
        <a href="#/" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🏠 Дашборд</a>
        <a href="#/path" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🗺️ Путь</a>
        <a href="#/map" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📚 Карта модулей</a>
        <a href="#/practice" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💻 Практика IDE</a>
        <a href="#/cards" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🃏 Карточки</a>
        <a href="#/mock" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💼 Собеседование</a>
        <a href="#/docs" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📖 Справочник</a>
        <a href="#/sandbox" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🧪 Песочница</a>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">🎓 Режим экрана «Путь»</div>
      <p class="meta" style="margin-bottom:12px;font-size:0.82rem;">Выберите предпочтительный стиль отображения программы обучения:</p>
      <div class="settings-mode-grid">
        <button type="button" class="settings-mode-card ${isGame ? 'active' : ''}" data-set-path-mode="game">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${isGame ? '<span class="settings-mode-badge">Активен</span>' : ''}
          </div>
          <div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div>
        </button>
        <button type="button" class="settings-mode-card ${isPro ? 'active' : ''}" data-set-path-mode="pro">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${isPro ? '<span class="settings-mode-badge">Активен</span>' : ''}
          </div>
          <div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div>
        </button>
      </div>
      <div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути">
        <div class="path-node-style-label">Форма узлов</div>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'paw' ? 'active' : ''}" data-set-path-node-style="paw" aria-pressed="${pathNodeStyle === 'paw'}">🐾 Лапки</button>
        <button type="button" class="path-node-style-btn ${pathNodeStyle === 'button' ? 'active' : ''}" data-set-path-node-style="button" aria-pressed="${pathNodeStyle === 'button'}">◉ Кнопки</button>
      </div>
    </div>`;
}

function buildSettingsUiAndSrsSectionHTML() {
  const isZenFinish = (state.srsSprintFinishMode || 'zen') === 'zen';
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🎨 Интерфейс и звук</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute('data-theme') === 'light' ? 'Пергамент (Светлая)' : 'Обсидиан (Тёмная)'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-lang-toggle">🌐 Язык: ${state.lang === 'en' ? 'English (EN)' : 'Русский (RU)'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${state.soundEnabled ? '🔊 Звук: Включён' : '🔇 Звук: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled && window.isAcademySnowEnabled() ? '❄️ Снег: Включён' : '❄️ Снег: Выключен'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-action="toggle-srs-finish-mode" title="Переключить режим завершения спринта (Дзен-пауза для глаз)">${isZenFinish ? '🧘 Дзен-пауза: Вкл' : '🧘 Дзен-пауза: Выкл'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${state.showHotkeyHints ? '⌨️ Подсказки клавиш: Вкл' : '⌨️ Подсказки клавиш: Выкл'}</button>
      </div>
      <p class="meta" style="margin:8px 0 0;font-size:0.78rem;color:var(--ink-muted);">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p>
    </div>
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🃏 Интервальное повторение (SRS)</div>
      <div class="sidebar-srs-settings" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div>
          <div class="u-row-sub">Передышка и осмысление после повторения карточек</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${isZenFinish ? ' c-toggle-chip--emerald' : ''}" data-action="toggle-srs-finish-mode">${isZenFinish ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
      <div class="sidebar-srs-settings" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div>
          <div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${state.srsIntensiveMode ? ' c-toggle-chip--amber' : ''}" data-action="toggle-srs-intensive-mode">${state.srsIntensiveMode ? 'ВКЛ' : 'ВЫКЛ'}</button>
      </div>
    </div>`;
}

function buildSettingsCutoffSectionHTML(cutoff) {
  const presets = [
    { h: 0, label: '00:00 (Полночь)' },
    { h: 2, label: '02:00' },
    { h: 4, label: '04:00 (Anki)' },
    { h: 5, label: '05:00' },
    { h: 6, label: '06:00 (Утро)' },
  ];
  const cutoffStr = `${String(cutoff).padStart(2, '0')}:00`;
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title u-row-between">
        <span style="display:flex;align-items:center;gap:6px;"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge" id="settings-cutoff-badge" style="font-size:0.80rem;font-weight:800;color:#f59e0b;font-family:var(--font-m);background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.30);padding:3px 9px;border-radius:999px;">${cutoffStr}</span>
      </div>
      <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);line-height:1.45;">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня — это защищает стрик от сгорания при ночной учёбе.
      </p>
      <div class="settings-cutoff-controller" style="display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--line);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button>
            <div style="display:flex;flex-direction:column;">
              <span id="settings-cutoff-display" style="font-size:1.25rem;font-weight:900;color:var(--ink);font-family:var(--font-m);letter-spacing:0.02em;line-height:1.2;">${cutoffStr}</span>
              <span id="settings-cutoff-desc" style="font-size:0.74rem;color:var(--ink-muted);font-weight:600;margin-top:2px;">${getCutoffDescription(cutoff)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button>
        </div>
        <div class="u-row u-gap-10">
          <span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${cutoff}" style="flex:1;accent-color:#f59e0b;cursor:pointer;height:6px;border-radius:999px;">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;" role="group" aria-label="Быстрый выбор времени смены суток">
          ${presets
            .map(
              (p) =>
                `<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${cutoff === p.h ? 'active' : ''}" data-set-cutoff="${p.h}">${p.label}</button>`
            )
            .join('')}
        </div>
        <div id="settings-cutoff-status-info" style="margin-top:4px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);font-size:0.76rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <span class="u-muted">🗓 Учебный день: <strong class="u-ink">${formatEffectiveDateHuman()}</strong></span>
          <span class="u-emerald u-fw-700">⏳ До смены дня: ${formatTimeUntilCutoff(cutoff)}</span>
        </div>
      </div>
    </div>`;
}

function buildSettingsDataAndDangerSectionHTML() {
  const curLim = getPracticeDailyLimit();
  const limitOpts = [
    { val: 0, label: 'Без лимита' },
    { val: 3, label: '3 задачи' },
    { val: 5, label: '5 задач' },
    { val: 10, label: '10 задач' },
  ];
  const isHttp = Boolean(globalThis.location) && (location.protocol === 'http:' || location.protocol === 'https:');
  const isAuth = Boolean(runtimeCache.authStatus && runtimeCache.authStatus.authenticated);
  return `
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🧪 Рубежные тесты</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${state.utShowExplanations ? '📝 Разбор после ответа: Вкл' : '📝 Разбор после ответа: Выкл'}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${state.utSkipStartModal ? '⏭️ Открывать тест без модалки: Вкл' : '⏭️ Открывать тест без модалки: Выкл'}</button>
      </div>
      <p class="meta" style="margin:10px 0 0;font-size:0.78rem;">Стартовая модалка — окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p>
    </div>
    <div class="settings-section" style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px;">
      <div class="settings-section-title">⏱️ Дневной лимит практического SRS</div>
      <p class="meta" style="margin:4px 0 10px;font-size:0.80rem;color:var(--ink-muted);">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p>
      <div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">
        ${limitOpts.map((opt) => `<button type="button" class="settings-limit-btn ${curLim === opt.val ? 'active' : ''}" data-set-practice-limit="${opt.val}">${opt.label}</button>`).join('')}
      </div>
    </div>
    <div class="settings-section u-divider-top">
      <div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" style="font-size:0.78rem;font-weight:700;color:var(--emerald);opacity:0;transition:opacity 0.25s ease;">✓ Прогресс сохранён</span>
      </div>
      <p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button>
        <input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div>
    </div>
    ${
      isHttp
        ? `<div class="settings-section" id="settings-auth-section" style="margin-top:20px;border-top:1px solid var(--line);padding-top:16px;">
        <div class="settings-section-title">🔐 Сессия</div>
        <p class="meta u-caption-sm">${isAuth ? 'Завершить текущую сессию доступа на этом устройстве.' : 'Войти для доступа к личному профилю и синхронизации.'}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost" id="settings-auth-toggle" data-auth-action="toggle" style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span class="auth-btn-label">${isAuth ? 'Выйти из сессии' : 'Войти'}</span>
          </button>
        </div>
      </div>`
        : ''
    }
    <div class="settings-section" style="margin-top:20px;border-top:1px solid rgba(239, 68, 68, 0.25);padding-top:16px;">
      <div class="settings-section-title" style="color:#f87171;display:flex;align-items:center;gap:6px;"><span>🚨 Опасная зона</span></div>
      <p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" id="settings-reset-srs-queue-btn" style="font-size:0.85rem;color:#fbbf24;border-color:rgba(245,158,11,0.34);background:rgba(245,158,11,0.08);">🔄 Обнулить очередь SRS (сохранить историю)</button>
        <button type="button" class="btn btn-ghost" id="settings-reset-btn" style="font-size:0.85rem;color:#f87171;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);">⚠️ Сбросить прогресс</button>
      </div>
    </div>`;
}

export function openSettingsModal() {
  try {
    closeMobileDrawer(true);
  } catch (_e) {
    logRuntimeWarning('views/settings_and_search', _e);
  }
  ensureExtendedState();
  set_isSettingsModalOpen(true);

  const existing = document.getElementById('settings-modal');
  if (existing) existing.remove();

  const isGame = state.pathViewMode !== 'pro';
  const isPro = state.pathViewMode === 'pro';
  const pathNodeStyle = state.pathNodeStyle === 'button' ? 'button' : 'paw';
  const cutoff = getDayCutoffHour();

  const modal = document.createElement('div');
  modal.id = 'settings-modal';
  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  renderTrustedHtml(
    modal,
    `<div class="modal-card settings-modal-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <h2 style="margin:0;font-size:1.35rem;display:flex;align-items:center;gap:10px;"><span>⚙️</span> Настройки платформы</h2>
        <button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button>
      </div>
      ${buildSettingsNavAndPathSectionHTML(isGame, isPro, pathNodeStyle)}
      ${buildSettingsUiAndSrsSectionHTML()}
      ${buildSettingsCutoffSectionHTML(cutoff)}
      ${buildSettingsDataAndDangerSectionHTML()}
    </div>`
  );

  document.body.appendChild(modal);

  const resetSrsQueueBtn = modal.querySelector('#settings-reset-srs-queue-btn');
  if (resetSrsQueueBtn) {
    resetSrsQueueBtn.addEventListener('click', () => {
      resetSrsQueueKeepHistory();
      playSound('click');
    });
  }
  const cutoffSlider = modal.querySelector('#settings-cutoff-slider');
  if (cutoffSlider) {
    cutoffSlider.addEventListener('input', (e) => {
      const h = parseInt(e.target.value, 10);
      if (!isNaN(h)) {
        setDayCutoffHour(h);
        updateCutoffInSettingsModal(h, false);
      }
    });
    cutoffSlider.addEventListener('change', (e) => {
      const h = parseInt(e.target.value, 10);
      if (!isNaN(h)) {
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
        playSound('click');
      }
    });
  }
}

export function updateCutoffInSettingsModal(h, updateSlider) {
  const hour = Math.max(0, Math.min(23, Math.floor(Number(h) || 0)));
  const hourStr = String(hour).padStart(2, '0') + ':00';

  const badge = document.getElementById('settings-cutoff-badge');
  if (badge) badge.textContent = hourStr;

  const display = document.getElementById('settings-cutoff-display');
  if (display) display.textContent = hourStr;

  const desc = document.getElementById('settings-cutoff-desc');
  if (desc) desc.textContent = getCutoffDescription(hour);

  const slider = document.getElementById('settings-cutoff-slider');
  if (slider && updateSlider !== false) slider.value = hour;

  // Update preset chips
  document.querySelectorAll('[data-set-cutoff]').forEach((btn) => {
    const btnH = parseInt(btn.getAttribute('data-set-cutoff'), 10);
    if (btnH === hour) {
      btn.classList.add('active');
      btn.style.borderColor = '#f59e0b';
      btn.style.color = '#f59e0b';
    } else {
      btn.classList.remove('active');
      btn.style.borderColor = '';
      btn.style.color = '';
    }
  });

  // Update status info
  const statusEl = document.getElementById('settings-cutoff-status-info');
  if (statusEl) {
    renderTrustedHtml(
      statusEl,
      `
      <span class="u-muted">
        🗓 Учебный день: <strong class="u-ink">${formatEffectiveDateHuman()}</strong>
      </span>
      <span class="u-emerald u-fw-700">
        ⏳ До смены дня: ${formatTimeUntilCutoff(hour)}
      </span>
    `
    );
  }

  // Update underlying views (Dashboard, Heatmap, etc.)
  render();
}

export function closeSettingsModal() {
  set_isSettingsModalOpen(false);

  const m = document.getElementById('settings-modal');

  if (m) m.remove();

  render();
}

export function openStreakModal() {
  const existing = document.getElementById('streak-modal');

  if (existing) existing.remove();

  const streakDays = state.streak || 0;

  const streakPlural =
    streakDays % 10 === 1 && streakDays % 100 !== 11
      ? 'день'
      : streakDays % 10 >= 2 && streakDays % 10 <= 4 && (streakDays % 100 < 10 || streakDays % 100 >= 20)
        ? 'дня'
        : 'дней';

  const modal = document.createElement('div');

  modal.id = 'streak-modal';

  modal.className = 'modal-backdrop';

  modal.setAttribute('role', 'dialog');

  modal.setAttribute('aria-modal', 'true');

  renderTrustedHtml(
    modal,
    `

    <div class="modal-card streak-modal-card c-streak-modal">

      <div style="font-size:3.2rem;margin-bottom:10px;line-height:1;filter:drop-shadow(0 0 16px rgba(245,158,11,0.65));">🔥</div>

      <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:800;color:var(--ink);">Ударный режим: ${streakDays} ${streakPlural} подряд</h3>

      <p style="font-size:0.85rem;color:var(--ink-muted);line-height:1.5;margin:0 0 18px;">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div style="padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);margin-bottom:12px;font-size:0.80rem;color:#fbbf24;font-weight:700;">

        ⚡ Опыт за сутки: ${todayXp()} XP (Цель: ${state.dailyGoal || 50} XP)

      </div>

      <div style="margin-bottom:20px;font-size:0.75rem;color:var(--ink-muted);display:flex;align-items:center;justify-content:center;gap:6px;">
        <span>🌙 Окончание суток: <strong class="u-ink">${String(getDayCutoffHour()).padStart(2, '0')}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak style="background:none;border:none;padding:0;color:#f59e0b;font-weight:700;font-size:0.75rem;cursor:pointer;text-decoration:underline;">
          настроить
        </button>
      </div>

      <button type="button" class="btn btn-primary" data-close-streak-modal style="width:100%;padding:11px 16px;border-radius:12px;font-weight:700;font-size:0.9rem;background:linear-gradient(135deg, #f59e0b 0%, #d97706 100%);border:none;color:#000;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,0.35);">

        Продолжить ➔

      </button>

    </div>

  `
  );

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('[data-close-streak-modal]');

  const closeModal = () => {
    modal.remove();
  };

  if (closeBtn) closeBtn.onclick = closeModal;

  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

function collectQuickSearchMatches(q) {
  const matches = [];
  const allUnits = Array.isArray(ALL_UNITS_COMBINED) ? ALL_UNITS_COMBINED : [];
  const allSkills = Array.isArray(ALL_PY_SKILLS) ? ALL_PY_SKILLS : [];

  if (!q) {
    allUnits.slice(0, 6).forEach((u) => {
      const trk = getTrackForUnit(u.id);
      const rPfx = trk ? trk.routePrefix : '/python';
      const actSk = (u.skills && u.skills.find((s) => getSkillMP(s.id) < 80)) || (u.skills && u.skills[0]);
      matches.push({
        href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
        title: cleanUnitTitle(u.id, u.title),
        summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
        badge: 'Урок ' + u.id,
      });
    });
    return matches.slice(0, 10);
  }

  allUnits.forEach((u) => {
    const uId = String(u.id || '').toLowerCase();
    if (
      (u.title || '').toLowerCase().includes(q) ||
      (u.desc || '').toLowerCase().includes(q) ||
      uId === q ||
      ('урок ' + uId).includes(q)
    ) {
      const trk = getTrackForUnit(u.id);
      const rPfx = trk ? trk.routePrefix : '/python';
      const actSk = (u.skills && u.skills.find((s) => getSkillMP(s.id) < 80)) || (u.skills && u.skills[0]);
      matches.push({
        href: actSk ? `#${rPfx}/skill/${actSk.id}` : `#/lesson/${u.id}`,
        title: cleanUnitTitle(u.id, u.title),
        summary: u.desc || 'Урок курса с интерактивной теорией и практикой',
        badge: 'Урок ' + u.id,
      });
    }
  });

  allSkills.forEach((s) => {
    if (
      (s.title || '').toLowerCase().includes(q) ||
      (s.practiceDesc || '').toLowerCase().includes(q) ||
      String(s.id || '')
        .toLowerCase()
        .includes(q)
    ) {
      const trk = getTrackForSkill(s.id);
      const rPfx = s.routePrefix || (trk && trk.routePrefix) || '/python';
      matches.push({
        href: `#${rPfx}/skill/${s.id}`,
        title: s.title,
        summary: s.practiceDesc || 'Тема интервального повторения и практики в IDE',
        badge: 'Тема ' + s.id,
      });
    }
  });

  if (matches.length < 5 && Array.isArray(NODES)) {
    NODES.forEach((n) => {
      if ((n.title || '').toLowerCase().includes(q) || (n.summary || '').toLowerCase().includes(q)) {
        matches.push({
          href: '#/topic/' + encodeURIComponent(n.id),
          title: n.title,
          summary: n.summary || '',
          badge: 'Раздел',
        });
      }
    });
  }
  return matches.slice(0, 10);
}

export function ensureQuickSearchModal() {
  let modal = document.getElementById('sidebar-search-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'sidebar-search-modal';
  modal.className = 'search-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Быстрый поиск по курсу');
  renderTrustedHtml(
    modal,
    `<div class="search-modal-card">
      <div class="search-modal-input-row">
        <svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px;stroke:var(--ink-muted);flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd" style="font-size:0.68rem;cursor:pointer;" id="sidebar-search-esc-btn">ESC</span>
      </div>
      <div class="search-modal-results" id="sidebar-search-results"></div>
    </div>`
  );
  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('#sidebar-search-esc-btn')) closeQuickSearchModal();
  });

  const inp = modal.querySelector('#sidebar-search-input');
  const res = modal.querySelector('#sidebar-search-results');

  const renderResults = (query) => {
    const q = (query || '').trim().toLowerCase();
    const matches = collectQuickSearchMatches(q);
    if (matches.length === 0) {
      renderTrustedHtml(
        res,
        '<div class="u-p-18 u-muted u-fs-85 u-tc">Ничего не найдено по запросу «' + escapeHtml(q) + '»</div>'
      );
      return;
    }
    renderTrustedHtml(
      res,
      matches
        .map(
          (m, idx) =>
            `<a href="${m.href}" class="search-result-item" data-search-idx="${idx}"><div style="display:flex;flex-direction:column;gap:3px;overflow:hidden;"><strong style="font-size:0.9rem;color:var(--ink);">${escapeHtml(m.title || '')}</strong><span style="font-size:0.75rem;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.summary || '')}</span></div><span style="font-size:0.7rem;color:var(--ink-soft);font-family:var(--font-m);flex-shrink:0;margin-left:12px;">${m.badge}</span></a>`
        )
        .join('')
    );
    res.querySelectorAll('.search-result-item').forEach((item) => {
      item.addEventListener('click', () => closeQuickSearchModal());
    });
  };

  inp.addEventListener('input', () => renderResults(inp.value));
  return modal;
}

export function openQuickSearchModal() {
  const modal = ensureQuickSearchModal();
  modal.classList.add('is-open');
  const inp = modal.querySelector('#sidebar-search-input');
  if (inp) {
    inp.value = '';
    inp.dispatchEvent(new Event('input'));
    setTimeout(function () {
      inp.focus();
    }, 50);
  }
}

export function closeQuickSearchModal() {
  const modal = document.getElementById('sidebar-search-modal');
  if (modal) {
    modal.classList.remove('is-open');
  }
}

// Context Handover Modal ("Контекст для переноса в новый чат")

export function buildHandoverMarkdown() {
  const solvedMap = getIdeSolvedMap();

  const solvedCount = countSolvedIdeTasks(solvedMap);

  return `# Контекст для продолжения работы в новом чате — Academy Python Backend

## 1. Ключевые файлы и структура проекта

- **Корневая директория проекта**: \`<PROJECT_ROOT>\`

- **Подробный файл хэндовера**: \`<PROJECT_ROOT>/HANDOVER_CONTEXT.md\` (и \`PROJECT_CONTEXT.md\`)

- **Главный интерактивный курс (Single-File SPA)**: \`<PROJECT_ROOT>/academy.html\` (собирается через \`<PROJECT_ROOT>/scripts/build.py\`)

- **Каноническая база конспектов и карточек**: \`<PROJECT_ROOT>/knowledge_base\` (\`00 · 🗺️ Карта Мастерства.md\`: 8 модулей \`00 · 💼 Карьера и HR\` + \`01 · 🐍 Python\` .. \`07 · 🚀 Инфраструктура\`; всего 246 \`К-*\`, 295 \`Ф-*\`)

## 2. Что уже реализовано и верифицировано на 100% (Все 8 модулей 00–07 + Боссы + Mock Interview + 6 Эшелонов Приоритетов!)

0. **Модуль 00 (\`00 · 💼 Карьера и HR\`) — Вшит в \`#/hr\`**:

   - **4 юнита (0.1–0.4)**, **8 навыков (800 MP)**, **8 конспектов \`К-*\` (\`К-239\`..\`К-246\`)**, **8 колод \`Ф-*\` (\`Ф-286\`..\`Ф-293\`, 96 карточек)**, 4 рубежных \`Unit Tests 0.1–0.4\`.

1. **Модуль 01 (\`01 · 🐍 Python\`) — Вычитан на диске и вшит в \`#/python\`**:

   - **9 юнитов (1.1–1.9)**, **28 навыков (2800 MP)**, **68 конспектов \`К-*\` (381 микро-шаг)**, **126 колод \`Ф-*\` (2 181 карточка)**, 9 рубежных \`Unit Tests 1.1–1.9\`, \`Course Challenge\` и \`#/python/boss\`.

2. **Модуль 02 (\`02 · 🌐 Web\`) — Вычитан на диске и вшит в \`#/web\`**:

   - **4 юнита (2.1–2.4)**, **10 навыков (1000 MP)**, **23 конспекта \`К-*\`**, **25 колод \`Ф-*\` (491 карточка)**, 4 рубежных \`Unit Tests 2.1–2.4\`, \`Course Challenge\` и \`#/web/boss\`.

3. **Модуль 03 (\`03 · ⚙️ Backend\`) — Вычитан с нуля по 8 частям и вшит в \`#/backend\`**:

   - **8 частей/юнитов (3.1–3.8)**, **24 навыка (2400 MP)**, **40 конспектов \`К-*\`**, **43 колоды \`Ф-*\` (890 карточек)**, 8 рубежных \`Unit Tests 3.1–3.8\`, \`Course Challenge\` и \`#/backend/boss\`.

4. **Модуль 04 (\`04 · ⚡ Алгоритмы\`) — Вычитан на диске и вшит в \`#/algorithms\`**:

   - **6 юнитов (4.1–4.6)**, **12 навыков (1200 MP)**, **14 конспектов \`К-*\` (\`К-110\`..\`К-123\`)**, **16 колод \`Ф-*\` (463 карточки)**, 6 рубежных \`Unit Tests 4.1–4.6\`, \`Course Challenge\` и \`#/algorithms/boss\`.

5. **Модуль 05 (\`05 · 🗄️ Базы данных\`) — Вычитан с нуля на диске и вшит в \`#/databases\`**:

   - **6 юнитов (5.1–5.6)**, **17 навыков (1700 MP)**, **32 конспекта \`К-*\` (\`К-124\`..\`К-155\`)**, **32 колоды \`Ф-*\` (927 карточек)**, 6 рубежных \`Unit Tests 5.1–5.6\`, \`Course Challenge\` и \`#/databases/boss\`.

6. **Модуль 06 (\`06 · 🏛️ Архитектура\`) — Вычитан с нуля на диске и вшит в \`#/architecture\`**:

   - **6 юнитов (6.1–6.6)**, **14 навыков (1400 MP)**, **14 конспектов \`К-*\` (\`К-156\`..\`К-169\`, 56 микро-шагов)**, **17 колод \`Ф-*\` (263 карточки)**, 6 рубежных \`Unit Tests 6.1–6.6\`, \`Course Challenge\` и \`#/architecture/boss\`.

7. **Модуль 07 (\`07 · 🚀 Инфраструктура\`) — Вычитан с нуля на диске и вшит в \`#/infra\`**:

   - **6 юнитов (7.1–7.6)**, **21 навык (2100 MP)**, **47 конспектов \`К-*\` (\`К-170\`..\`К-216\`, 188 микро-шагов)**, **45 колод \`Ф-*\` в треке (34 уникальных в Модуле 07 + 11 кросс-модульных = 1 286 карточек, включая \`Ф-020@07\` на 43 карточки)**, 6 рубежных \`Unit Tests 7.1–7.6\`, \`Course Challenge\` и \`#/infra/boss\`.

8. **Сквозная Архитектура 4 Волн Выхода на Рынок (4 Эшелона со строковыми ID · 49 юнитов) + Калибровочная Диагностика (\`#/topic/diag\`)**:

   - **🌱 \`start\` (Старт)**, **⚡ \`junior\` (Junior)**, **🚀 \`junior_plus\` (Junior+)**, **🏛️ \`middle_bigtech\` (Middle и BigTech)**.

   - Единый линейный маршрут от первого рабочего сервиса и откликов до уровня Middle и BigTech без скрытых веток.

9. **Тренажёр кода с IDE (\`practice_ide.html\` и \`#/practice\`) + Симулятор собеседования (\`#/mock\`)**:

   - **401 задача** (\`🥚 Уровень 1\` .. \`👑 Уровень 7\`) + **7 Боссов модулей (\`#/<track>/boss\`)** + **Mock Interview Simulator (\`#/mock\`: Live-Coding 20 мин + STAR)**, шимы под **Brython 3.13.0** + резервный **Pyodide 0.26.4**, 4-уровневые сократовские подсказки (Scaffold Fading).

10. **Полная Карта Навыков (\`#/map\` — 18 узлов, 64 интерактивных урока)** и анти-прокрастинационный контур («Правило 2 минут», Помодоро 15/25 мин, Дзен-режим, стрики, 50 XP/день).

## 3. Текущий прогресс ученика

- **Текущий ранг**: ${getEchelonProgress('start').pct >= 60 ? '🌱 Старт почти готов' : '🌱 Старт подготовки'}

- **Фокус на дашборде**: Основы Python · **Этап подготовки**: ${dashStage !== undefined ? dashStage : 1}

- **Пробелов диагностики в очереди**: ${(state.diagnosticGaps || []).length}

${getOrderedEchelons()
  .map((e) => {
    const p = getEchelonProgress(e.id);
    return `- **Эшелон ${p.tier} (${p.title})**: ${p.isInDevelopment ? 'В разработке' : `${p.curMp} / ${p.maxMp} MP (${p.pct}%)`}`;
  })
  .join('\n')}

- **Очки мастерства Карьера и HR**: ${totalHrMP()} / ${maxHrMP()} MP

- **Очки мастерства Python**: ${totalPythonMP()} / ${maxPythonMP()} MP

- **Очки мастерства Web**: ${totalWebMP()} / ${maxWebMP()} MP

- **Очки мастерства Backend**: ${totalBackendMP()} / ${maxBackendMP()} MP

- **Очки мастерства Алгоритмы**: ${totalAlgoMP()} / ${maxAlgoMP()} MP

- **Очки мастерства Базы данных**: ${totalDbMP()} / ${maxDbMP()} MP

- **Очки мастерства Архитектура**: ${totalArchMP()} / ${maxArchMP()} MP

- **Очки мастерства Инфраструктура**: ${totalInfraMP()} / ${maxInfraMP()} MP

- **Пройдено Боссов модулей**: ${(state.passedBosses || []).length} / 7 · **Раундов собеседования**: ${state.mockCompletedCount || 0}

- **Всего XP**: ${state.xp} XP · **Стрик**: ${state.streak} дн.

- **Пройдено уроков дерева**: ${state.completedLessons.length} / ${Object.keys(LESSONS).length}

- **Изучено конспектов теории**: ${state.readNotes.length} / ${Object.keys(ALL_NOTES_COMBINED).length}

- **Пройдено колод карточек**: ${state.reviewedDecks.length} / ${Object.keys(ALL_DECKS_COMBINED).length}

- **Решено задач IDE**: ${solvedCount} / 401

`;
}

export function importAndMergeBackupJsonString(rawText) {
  const parsed = JSON.parse(rawText);

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON должен быть объектом с данными прогресса');
  }

  const incState =
    parsed && parsed.academyState && typeof parsed.academyState === 'object' ? parsed.academyState : parsed;

  if (incState && typeof incState === 'object') {
    set_state(mergeProgressStates(state, incState));
    sanitizeAcademyState(state);

    saveState(state);
  }

  if (parsed && parsed.ideStatus && typeof parsed.ideStatus === 'object') {
    const curIde = getIdeSolvedMap();

    const mergedIde = mergeIdeStatusMaps(curIde, parsed.ideStatus);

    const ideSer = JSON.stringify(mergedIde);

    localStorage.setItem('practice-ide-status', ideSer);

    try {
      localStorage.setItem('practice-ide-status-backup', ideSer);
    } catch (ignore) {
      logRuntimeWarning('views/settings_and_search', ignore);
    }

    writeWindowNameBackup(state, mergedIde);

    syncToIndexedDBAsync(state, mergedIde);
  }

  if (parsed && parsed.ideDrafts && typeof parsed.ideDrafts === 'object') {
    const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

    const mergedDr = mergeIdeDraftMaps(curDr, parsed.ideDrafts);

    try {
      localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr));
    } catch (ignore) {
      logRuntimeWarning('views/settings_and_search', ignore);
    }

    writeWindowNameBackup(state, getIdeSolvedMap(), mergedDr);

    syncToIndexedDBAsync(state, getIdeSolvedMap(), mergedDr);
  }

  if (parsed && parsed.techInterviewState && typeof parsed.techInterviewState === 'object') {
    const curTi = loadTechInterviewState();

    const mergedTi = mergeTechInterviewStates(curTi, parsed.techInterviewState);

    if (techInterviewState !== undefined) set_techInterviewState(mergedTi);

    saveTechInterviewState(mergedTi);
  }
}

export function openHandoverModal() {
  const existing = document.getElementById('handover-modal');

  if (existing) existing.remove();

  syncActiveEditorDrafts();

  saveLessonDraftState();

  saveReadingPosition();

  saveUnitTestDraftState();

  saveCardsHubPosState();

  savePracticeHubPosState();

  const md = buildHandoverMarkdown();

  const exportObj = {
    schemaVersion: ACADEMY_SCHEMA_VERSION,

    exportedAt: new Date().toISOString(),

    academyState: state,

    ideStatus: getIdeSolvedMap(),

    ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {},

    techInterviewState: loadTechInterviewState(),
  };

  const jsonStr = JSON.stringify(exportObj);

  let hasPreReset = false;

  try {
    hasPreReset = !!localStorage.getItem(PRE_RESET_BACKUP_KEY);
  } catch (e) {
    logRuntimeWarning('views/settings_and_search', e);
  }

  const modal = document.createElement('div');

  modal.id = 'handover-modal';

  modal.className = 'modal-backdrop';

  renderTrustedHtml(
    modal,
    `

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor" style="min-height:190px;font-size:.8rem;" readonly>${escapeHtmlStr(md)}</textarea>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 18px;">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 class="u-mb-6">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor" style="min-height:80px;font-size:.78rem;">${escapeHtmlStr(jsonStr)}</textarea>

      <div id="handover-import-status" class="meta" style="margin-top:6px;min-height:1.2em;"></div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;align-items:center;">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" class="u-hidden">

        ${hasPreReset ? `<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>` : ''}

      </div>

    </div>`
  );

  document.body.appendChild(modal);
}
