/**
 * test_cards_trainer_regression.js
 * Тотальный регрессионный сьют проверок тренажёра карточек и алгоритмов SRS платформы.
 * Проверяет соответствие каноническим инвариантам AGENTS.md и правилам проекта.
 */

'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const academyPath = path.join(rootDir, 'academy.html');
const etalonyPath = path.join(rootDir, 'standards', 'standards.html');

console.log('================================================================');
console.log('   FLASHCARDS & SRS TRAINER REGRESSION TEST SUITE               ');
console.log('================================================================\n');

assert(fs.existsSync(academyPath), `academy.html missing at ${academyPath}`);
const academyHtml = fs.readFileSync(academyPath, 'utf-8').replace(/\r\n/g, '\n');

// Тест-кейс 1: Запрет утечки технических ID колод (Ф-xxx) в режиме очереди повторения на сегодня
function testCleanHumanUiDueMode(){
  const dueModeStart = academyHtml.indexOf('if(cardsHubState.dueMode){');
  const dueModeEnd = academyHtml.indexOf('const allDeckIds = Object.keys(ALL_DECKS_COMBINED)', dueModeStart);
  assert(dueModeStart !== -1 && dueModeEnd > dueModeStart, 'Defect 1: dueMode block not found');
  const dueModeMatch = academyHtml.slice(dueModeStart, dueModeEnd);
  assert(
    !dueModeMatch.includes('${item.deckId} ·'),
    'Defect 1: dueMode must not render technical deck ID ${item.deckId} in user UI'
  );
  assert(
    dueModeMatch.includes('const cleanDeckName =') &&
    dueModeMatch.includes('formatDeckTopicTitle(dObj.title || safeItem.deckId)') &&
    dueModeMatch.includes('buildSrsDeckContextBarHTML(cleanDeckName,'),
    'Defect 1: dueMode must sanitize deck title and pass cleanDeckName to buildSrsDeckContextBarHTML'
  );
}

// Тест-кейс 2: Защита от тупика навигации на ответе первой карточки (Zero-Trap Navigation on duePos === 0)
// Тест-кейс 2: Беспрепятственный возврат «← К вопросу» на стороне ответа в режиме dueMode (Zero-Trap)
function testZeroTrapNavigationDueMode(){
  const dueModeMatch = academyHtml.slice(
    academyHtml.indexOf('if(cardsHubState.dueMode){'),
    academyHtml.indexOf('const allDeckIds = Object.keys(ALL_DECKS_COMBINED)', academyHtml.indexOf('if(cardsHubState.dueMode){'))
  );
  assert(
    dueModeMatch.includes('data-hub-flip') && dueModeMatch.includes('fc-card'),
    'Defect 2: card in dueMode must support flip interaction to return to question'
  );
  assert(
    !dueModeMatch.includes('data-hub-prev ${cIdx===0'),
    'Defect 2: ← К вопросу must not carry conflicting disabled data-hub-prev attribute'
  );
}

// Тест-кейс 3: Сохранение интерактивной эстетики и стиля Zen Glassmorphism в режиме очереди дня (без шума 3D)
function testGlassmorphismAestheticsDueMode(){
  const dueModeMatch = academyHtml.slice(
    academyHtml.indexOf('if(cardsHubState.dueMode){'),
    academyHtml.indexOf('const allDeckIds = Object.keys(ALL_DECKS_COMBINED)', academyHtml.indexOf('if(cardsHubState.dueMode){'))
  );
  assert(
    !dueModeMatch.includes('class="fc-card ${cardsHubState.flipped ? \'flipped\' : \'\'}"'),
    'Defect 3: dueMode must not use non-existent .flipped class'
  );
  assert(
    !dueModeMatch.includes('fc-card--3d') && dueModeMatch.includes('fc-card-front') && dueModeMatch.includes('fc-card-back'),
    'Defect 3: dueMode must use clean .fc-card-front/.fc-card-back markup without 3D suffix'
  );
}

// Тест-кейс 4: Корректная грамматическая плюрализация слова «карточка» при завершении колоды
function testRussianPluralizationCompletion(){
  assert(
    !academyHtml.includes('Все ${cards.length} карточек колоды'),
    'Defect 4: deck completion heading must not hardcode genitive plural "карточек" without pluralizeRu'
  );
  assert(
    academyHtml.includes("pluralizeRu(cards.length, 'карточка', 'карточки', 'карточек')"),
    'Defect 4: deck completion heading must format cards count using pluralizeRu'
  );
}

// Тест-кейс 5: Корректное сохранение актуальной оценки в SRS при забывании карточки (устранение Math.max бага)
function testSrsRatingDowngradeOnLapse(){
  const srsFnCode = academyHtml.slice(
    academyHtml.indexOf('function applyRemNoteCardRating'),
    academyHtml.indexOf('function getRemNoteCardStatusBadgeHTML')
  );
  assert(
    !srsFnCode.includes('Math.max(Number(state.cardRatings[cardKey]) || 0, g)'),
    'Defect 5: applyRemNoteCardRating must update state.cardRatings[cardKey] to latest grade g on lapse, not Math.max'
  );
}

// Тест-кейс 6: Защита от переполнения счётчика в сессионном цикле карточек урока («Карточка 6 из 5»)
function testLessonCardCounterOverflow(){
  const startIdx = academyHtml.indexOf('const deckObj = ALL_DECKS_COMBINED[activeF]');
  const endIdx = academyHtml.indexOf("} else if(pySkillViewState.tab === 'code'){", startIdx);
  assert(startIdx !== -1 && endIdx > startIdx, 'Defect 6: lesson cards block not found');
  const lessonCardsCode = academyHtml.slice(startIdx, endIdx);
  assert(
    !lessonCardsCode.includes('Карточка ${qPos + 1} из ${cards.length}'),
    'Defect 6: lesson cards counter must not render hardcoded "Карточка N из M" where N > M during error repetition loops'
  );
  assert(
    lessonCardsCode.includes('pySkillViewState.sessionQueue.length') &&
    lessonCardsCode.includes('Math.min(pySkillViewState.sessionPos, Math.max(0, qLen - 1))') &&
    lessonCardsCode.includes('buildFlashcardTopFrontHTML(pyCardKey, qPos, qLen'),
    'Defect 6: lesson cards counter must clamp qPos against dynamic sessionQueue qLen'
  );
}

// Тест-кейс 7: Наличие эталонной кнопки «💡 Шпаргалка» в Центре интервального повторения
function testCardsCheatSheetButton(){
  const hubCode = academyHtml.slice(
    academyHtml.indexOf('function viewCardsHub'),
    academyHtml.indexOf('/* ================= 401-TASK CODING TRAINER')
  );
  assert(
    hubCode.includes('Шпаргалка') || hubCode.includes('data-hub-cheatsheet'),
    'Defect 7: viewCardsHub must render reference cheat sheet action button according to canonical benchmark'
  );
}

// Тест-кейс 8: Горячая клавиша Enter для переворота карточки вопроса
function testEnterKeyFlipErgonomics(){
  const enterKeyMatch = academyHtml.slice(
    academyHtml.indexOf("if(e.key === 'Enter' && !e.ctrlKey && !e.metaKey){"),
    academyHtml.indexOf('// Register PWA Service Worker')
  );
  assert(
    enterKeyMatch.includes('flipBtn') || enterKeyMatch.includes('data-hub-flip'),
    'Defect 8: Enter key event handler must trigger card flip when on question side'
  );
}


// Тест-кейс 9: Отсутствие дублирования кнопки «💡 Шпаргалка» на экране завершения колоды
function testNoDuplicateCheatSheetInCompletedHub(){
  const start = academyHtml.indexOf('if(cardsHubState.completed && cards.length > 0){');
  const ret1 = academyHtml.indexOf('return `\n    <div class="container', start);
  const end = academyHtml.indexOf('return `\n    <div class="container', ret1 + 10);
  const completedBlock = academyHtml.slice(start, end);
  const matches = completedBlock.match(/data-hub-cheatsheet/g);
  assert(
    matches && matches.length === 1,
    `Defect 9: Completed deck screen must have exactly 1 cheatsheet button, found ${matches ? matches.length : 0}`
  );
}

// Тест-кейс 10: Мобильная эргономика селекторов фильтров (min-width: 0 против переполнения на 390px)
function testMobileSelectEllipsisNoOverflow(){
  assert(
    academyHtml.includes('.cards-hub-subfilters select{') &&
    academyHtml.includes('min-width:0 !important;width:100% !important;box-sizing:border-box !important;'),
    'Defect 10: .cards-hub-subfilters select must have min-width:0 and width:100% to prevent overflow on mobile'
  );
}

// Тест-кейс 11: Прогрессия интервалов SM-2 при повторных оценках «Трудно» (reps + 1)
function testHardRatingIntervalProgression(){
  const srsFnCode = academyHtml.slice(
    academyHtml.indexOf('function computeRemNoteIntervals'),
    academyHtml.indexOf('function applyRemNoteCardRating')
  );
  assert(
    !srsFnCode.includes('hard:  { days: hardDays,  ease: Math.max(1.30, +(ease - 0.15).toFixed(2)), reps: Math.max(1, reps)'),
    'Defect 11: computeRemNoteIntervals must not freeze reps at Math.max(1, reps) on hard rating'
  );
  assert(
    srsFnCode.includes('hard:  { days: hardDays,  ease: Math.max(1.30, +(ease - 0.15).toFixed(2)), reps: reps + 1'),
    'Defect 11: computeRemNoteIntervals must increment reps (reps + 1) on hard rating for interval progression'
  );
}

// Тест-кейс 12: Интерактивный Stories Bar в общем хабе колод и в режиме очереди дня
function testInteractiveStoriesBarInHubAndDue(){
  assert(
    academyHtml.includes('data-hub-goto-card="${i}"'),
    'Defect 12: SRS progress bar must render clickable data-hub-goto-card segments'
  );
  assert(
    academyHtml.includes('data-hub-goto-due='),
    'Defect 12: viewCardsHub dueMode must render clickable data-hub-goto-due segments'
  );
  assert(
    academyHtml.includes("const targetCard = parseInt(hGotoCard.getAttribute('data-hub-goto-card'), 10) || 0;") &&
    academyHtml.includes('cardsHubState.cardIdx = targetCard;') &&
    academyHtml.includes("const targetDue = parseInt(hGotoDue.getAttribute('data-hub-goto-due'), 10) || 0;") &&
    academyHtml.includes('cardsHubState.duePos = targetDue;'),
    'Defect 12: event handlers must support direct jump via data-hub-goto-card and data-hub-goto-due'
  );
}

// Тест-кейс 13: Эргономичная подпись «← К вопросу» на стороне ответа карточки
function testAnswerFaceButtonLabel(){
  assert(
    academyHtml.includes('← К вопросу'),
    'Defect 13: card answer face must render unambiguous "← К вопросу" button'
  );
}

// Тест-кейс 14: Защита от блокировки кнопки «← К вопросу» на первой карточке в каталоге и уроке
function testZeroTrapNavigationAnswerFaceCatalogAndLesson(){
  const hubSection = academyHtml.slice(
    academyHtml.indexOf('function viewCardsHub'),
    academyHtml.indexOf('function savePracticeHubPosState')
  );
  assert(
    !hubSection.includes('data-hub-prev ${cIdx===0?\'disabled\':\'\'}') && academyHtml.includes('fc-flip-back-btn'),
    'Defect 14: ← К вопросу in catalog must not carry disabled data-hub-prev attribute'
  );

  const skillSection = academyHtml.slice(
    academyHtml.indexOf('function viewPythonSkill'),
    academyHtml.indexOf('function viewCardsHub')
  );
  assert(
    !skillSection.includes('data-py-prev-card ${qPos === 0 ? \'disabled\' : \'\'}') && skillSection.includes('fc-flip-back-btn'),
    'Defect 14: ← К вопросу in lesson must not be disabled on qPos === 0'
  );
}

// Тест-кейс 15: Лаконичные заголовки эшелонов для предотвращения обрезки селектора на мобильных
function testConciseEchelonLabels(){
  assert(
    academyHtml.includes('>🎯 Все 4 эшелона</option>'),
    'Defect 15: echelonOpts must render concise label "🎯 Все 4 эшелона" without bloated suffixes'
  );
  assert(
    academyHtml.includes("title: 'Старт'") &&
    academyHtml.includes("title: 'Junior'") &&
    academyHtml.includes("title: 'Junior+'") &&
    academyHtml.includes("title: 'Middle и BigTech'") &&
    academyHtml.includes("Эшелон ${ech.tier} · ${ech.shortTitle}"),
    'Defect 15: echelonOpts must render concise labels for all 4 echelons'
  );
}

// Тест-кейс 16: Гарантия вместимости карточки и контролов на мобильном экране (Mobile Screen Fit)
function testDailyDueMobileCardFitsScreen(){
  assert(
    !academyHtml.includes('.layout-main,\n    .fc-stage {') &&
    !academyHtml.includes('.layout-main,\r\n    .fc-stage {'),
    'Defect 16: .fc-stage must not have redundant 92px bottom padding that pushes mobile buttons off screen'
  );
  assert(
    academyHtml.includes('.fc-stage{margin:4px 0 !important;padding-bottom:0 !important;}'),
    'Defect 16: .fc-stage must reset padding-bottom to 0 on mobile'
  );
  assert(
    academyHtml.includes('min-height:240px !important;') &&
    academyHtml.includes('overflow:visible !important;') &&
    academyHtml.includes('max-width:100% !important;'),
    'Defect 16: mobile .fc-card must enforce Zero-Jitter 240px min-height, full width, and visible overflow'
  );
}

// Тест-кейс 17: Скользящее окно Stories Bar и защита от горизонтального переполнения при больших очередях карточек
function testDailyDueSlidingWindowNoHorizontalOverflow(){
  // 1. Проверяем наличие спринтового/скользящего окна бусин (SPRINT_SIZE = 15) и синхронизации с реальным прогрессом спринта
  assert(
    academyHtml.includes('const SPRINT_SIZE = 15;') &&
    academyHtml.includes('function getSrsDueSprintWindow(total, currentIdx)') &&
    academyHtml.includes('const win = getSrsDueSprintWindow(count, cur);') &&
    academyHtml.includes('startIdx = Math.max(0, Math.min(count - SPRINT_SIZE, cur - half));') &&
    !academyHtml.includes('cardsHubState.sprintStep = targetDue % 15;') &&
    !academyHtml.includes('cardsHubState.sprintStep = cardsHubState.duePos % 15;'),
    'Defect 17: SRS beads bar must use getSrsDueSprintWindow (SPRINT_SIZE = 15) and preserve real sprintStep across navigation/reloads'
  );
  // 2. Проверяем flex-shrink и overflow для .fc-stories-bar и сегментов
  assert(
    academyHtml.includes('.fc-stories-bar{gap:2px !important;width:100% !important;max-width:100% !important;min-width:0 !important;box-sizing:border-box !important;overflow:hidden !important;}') &&
    academyHtml.includes('.fc-story-seg{flex:1 1 0 !important;min-width:0 !important;box-sizing:border-box !important;}'),
    'Defect 17: .fc-stories-bar and .fc-story-seg must have overflow:hidden and flex:1 1 0 with min-width:0 on mobile'
  );
  // 3. Проверяем кнопку «Показать ответ» (#btn-show-answer) и защиту .btn-sprint-cta от переполнения
  assert(
    academyHtml.includes('.btn-sprint-cta{position:relative;overflow:hidden;}') &&
    academyHtml.includes('class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? \'srs-hidden\' : \'\'}" id="btn-show-answer"'),
    'Defect 17: #btn-show-answer must use .btn-sprint-cta with overflow:hidden protection'
  );
}

// Экспорт или прямой прогон
module.exports = {
  testCleanHumanUiDueMode,
  testZeroTrapNavigationDueMode,
  testGlassmorphismAestheticsDueMode,
  testRussianPluralizationCompletion,
  testSrsRatingDowngradeOnLapse,
  testLessonCardCounterOverflow,
  testCardsCheatSheetButton,
  testEnterKeyFlipErgonomics,
  testNoDuplicateCheatSheetInCompletedHub,
  testMobileSelectEllipsisNoOverflow,
  testHardRatingIntervalProgression,
  testInteractiveStoriesBarInHubAndDue,
  testAnswerFaceButtonLabel,
  testZeroTrapNavigationAnswerFaceCatalogAndLesson,
  testConciseEchelonLabels,
  testDailyDueMobileCardFitsScreen,
  testDailyDueSlidingWindowNoHorizontalOverflow
};

if(require.main === module){
  console.log('Запуск тестов тренажёра карточек:');
  const tests = [
    ['1. Clean Human UI в dueMode', testCleanHumanUiDueMode],
    ['2. Zero-Trap навигация на duePos === 0', testZeroTrapNavigationDueMode],
    ['3. Interactive Zen Glassmorphism в dueMode', testGlassmorphismAestheticsDueMode],
    ['4. Русская плюрализация при завершении', testRussianPluralizationCompletion],
    ['5. Снижение рейтинга в SRS при ошибке', testSrsRatingDowngradeOnLapse],
    ['6. Счётчик сессионного цикла урока', testLessonCardCounterOverflow],
    ['7. Кнопка «Шпаргалка» в хабе карточек', testCardsCheatSheetButton],
    ['8. Клавиша Enter для переворота вопроса', testEnterKeyFlipErgonomics],
    ['9. Нет дублирования шпаргалки в завершении', testNoDuplicateCheatSheetInCompletedHub],
    ['10. Мобильная эргономика селекторов колод', testMobileSelectEllipsisNoOverflow],
    ['11. Прогрессия интервалов SM-2 на «Трудно»', testHardRatingIntervalProgression],
    ['12. Интерактивный Stories Bar в каталоге и дне', testInteractiveStoriesBarInHubAndDue],
    ['13. Эргономичная подпись «← К вопросу»', testAnswerFaceButtonLabel],
    ['14. Zero-Trap «← К вопросу» в каталоге и уроке', testZeroTrapNavigationAnswerFaceCatalogAndLesson],
    ['15. Лаконичные метки эшелонов без переполнения', testConciseEchelonLabels],
    ['16. Гарантия вместимости карточки на мобильном экране', testDailyDueMobileCardFitsScreen],
    ['17. Скользящее окно Stories Bar и защита от горизонтального переполнения', testDailyDueSlidingWindowNoHorizontalOverflow]
  ];

  let failed = 0;
  for(const [name, fn] of tests){
    try{
      fn();
      console.log(`  ✓ [PASS] ${name}`);
    }catch(err){
      failed++;
      console.log(`  ✕ [FAIL] ${name}: ${err.message}`);
    }
  }
  if(failed > 0){
    console.log(`\nИтог: провалено ${failed} из ${tests.length} проверок.\n`);
    process.exit(1);
  }
  console.log(`\nИтог: все ${tests.length} из ${tests.length} проверок пройдены (100% PASS).\n`);
}
