#!/usr/bin/env node
/**
 * test_srs_zero_jitter_invariants.js
 * 
 * Пре-коммит и билд-тест инвариантов Живого Дыхания, монолитности сцены карточек
 * и Zero-Jitter кнопок ответов SRS:
 * 
 * 1. 100% SSOT: Гарантирует абсолютную идентичность academy.html и standards/standards.html байт-в-байт.
 * 2. Стабильность вертикального центрирования main:has(.cards-hub-container).
 * 3. Монолитный слот сцены карточки на десктопе: .fc-stage, .fc-card, .card-face min-height: 280px (Zero Flip Jitter).
 * 4. Запрет плавающего margin: auto у .cards-hub-container: строго margin: 0 auto (исключает деление высоты пополам).
 * 5. Монолитный слот сцены карточки на мобилке: .fc-stage, .fc-card min-height: 240px.
 * 6. Защита функции animateCardFlip от скачков инлайн-высоты.
 * 7. Единое оптическое свечение всех точек активности (.activity-dot, .nav-sub-breath-dot, .pulse-dot, .srs-live-status-dot).
 * 8. Строгий запрет на 2-секундное зацикленное подёргивание и масштабирование бусин (0 scale, запрет pulse-ring 2s).
 * 9. Строгая фиксация высоты ожерелья бусин (height: 28px, contain: layout) — 0px смещения.
 * 10. Монолитность и аппаратная изоляция кнопок ответа .fc-rate-btn (52px, contain: layout style).
 * 11. Оптическое дыхание точек строго через box-shadow/opacity (запрет scale в keyframes).
 * 12. Симметричная рамка кнопок сайдбара (border-left: 3px solid transparent, 0px border jump).
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const ACADEMY_PATH = path.join(ROOT, 'academy.html');
const STANDARDS_PATH = path.join(ROOT, 'standards', 'standards.html');

console.log('--- [Build & Pre-Commit Guard] Проверка инвариантов Zero-Jitter и монолитности SRS ---');

assert(fs.existsSync(ACADEMY_PATH), 'academy.html должен существовать');
assert(fs.existsSync(STANDARDS_PATH), 'standards/standards.html должен существовать');

const academyBytes = fs.readFileSync(ACADEMY_PATH);
const standardsBytes = fs.readFileSync(STANDARDS_PATH);

// 1. Проверка 100% идентичности файлов academy.html и standards/standards.html
assert(academyBytes.equals(standardsBytes), 'academy.html и standards/standards.html обязаны быть идентичны байт-в-байт (100% SSOT)');
console.log('✓ [1/12] [Zero-Jitter SSOT] academy.html и standards/standards.html на 100% идентичны.');

const content = academyBytes.toString('utf8').replace(/\r\n/g, '\n');

// 2. Инвариант стабильности сцены: сбалансированное вертикальное позиционирование
assert(content.includes('main:has(.cards-hub-container)'), 'main:has(.cards-hub-container) должен быть определен в стилях');
assert(content.includes('justify-content: center !important;\n    align-items: center !important;\n    min-height: calc(100vh - 56px) !important;'), 
  'main:has(.cards-hub-container) должен центрировать сцену сбалансированно (justify-content: center)');
console.log('✓ [2/12] [Zero-Jitter] Сбалансированное вертикальное центрирование сцены SRS соблюдено.');

// 3. Инвариант монолитного слота сцены карточки на десктопе (min-height: 280px)
assert(content.includes('.fc-stage {\n    min-height: 280px !important;\n    display: flex !important;\n    flex-direction: column !important;\n    justify-content: flex-start !important;\n    margin: 0 auto !important;\n    box-sizing: border-box !important;\n    contain: layout style !important;\n  }'),
  '❌ ZERO-JITTER VIOLATION: .fc-stage обязан иметь стабильный слот min-height: 280px и contain: layout style на десктопе.');
assert(content.includes('.fc-card {\n    min-height: 280px !important;\n    box-sizing: border-box !important;\n  }'),
  '❌ ZERO-JITTER VIOLATION: .fc-card обязана иметь min-height: 280px для исключения дельты высоты при перевороте.');
assert(content.includes('.fc-card .card-face,\n  .fc-card .fc-card-face,\n  .fc-card-front,\n  .fc-card-back {\n    min-height: 280px !important;\n    box-sizing: border-box !important;\n    display: flex !important;\n    flex-direction: column !important;\n    justify-content: space-between !important;\n  }'),
  '❌ ZERO-JITTER VIOLATION: Обе стороны карточки обязаны иметь min-height: 280px и justify-content: space-between.');
console.log('✓ [3/12] [Zero-Jitter] Монолитный слот сцены карточки на десктопе (280px, contain: layout style) соблюдён.');

// 4. Инвариант строгого запрета плавающего margin: auto для .cards-hub-container на десктопе
assert(!content.includes('.cards-hub-container {\n    width: 100% !important;\n    max-width: 740px !important;\n    min-height: auto !important;\n    height: auto !important;\n    margin: auto !important;'),
  '❌ ZERO-JITTER VIOLATION: .cards-hub-container не должен иметь плавающего margin: auto (делящего дельту высоты карточки пополам). Обязан быть margin: 0 auto !important.');
assert(content.includes('margin: 0 auto !important;\n    padding: 22px 28px 24px !important;'),
  '❌ ZERO-JITTER VIOLATION: .cards-hub-container обязан иметь margin: 0 auto !important.');
console.log('✓ [4/12] [Zero-Jitter] Плавающий margin: auto контейнера SRS устранён (строго margin: 0 auto).');

// 5. Инвариант монолитного слота сцены карточки на мобильных устройствах (min-height: 240px)
assert(content.includes('.fc-stage {\n    display: flex !important;\n    flex-direction: column !important;\n    justify-content: flex-start !important;\n    flex: 0 0 auto !important;\n    margin: 0 auto !important;\n    min-height: 240px !important;\n    box-sizing: border-box !important;\n    contain: layout style !important;\n  }'),
  '❌ ZERO-JITTER VIOLATION: Мобильный .fc-stage обязан иметь min-height: 240px и contain: layout style.');
console.log('✓ [5/12] [Zero-Jitter] Мобильная геометрия сцены карточки стабильно зафиксирована (240px).');

// 6. Инвариант единого оптического свечения всех точек активности (Deep Neon Breath, 0 маяков)
assert(content.includes('.pulse-dot {\n    width: 7px !important;\n    height: 7px !important;\n    min-width: 7px !important;\n    min-height: 7px !important;\n    max-width: 7px !important;\n    max-height: 7px !important;\n    border-radius: 50% !important;') &&
       content.includes('background: radial-gradient(circle at 35% 35%, #ffffff 0%, #a7f3d0 30%, #34d399 65%, #059669 100%) !important;') &&
       content.includes('border: 0.8px solid #6ee7b7 !important;'),
  '❌ ZERO-JITTER VIOLATION: .pulse-dot в Hero-карточке сайдбара обязан быть унифицирован до 7px, изумрудного 3D-градиента и микроободка #6ee7b7.');
assert(content.includes('.activity-dot{\n    width:7px !important;\n    height:7px !important;') &&
       content.includes('background: radial-gradient(circle at 35% 35%, #ffffff 0%, #a7f3d0 30%, #34d399 65%, #059669 100%) !important;') &&
       content.includes('border: 0.8px solid #6ee7b7 !important;'),
  '❌ ZERO-JITTER VIOLATION: .activity-dot обязан быть унифицирован до 7px, изумрудного 3D-градиента и микроободка #6ee7b7.');
assert(content.includes('.srs-live-status-dot {\n    width: 7px !important;\n    height: 7px !important;\n    min-width: 7px !important;\n    min-height: 7px !important;') &&
       content.includes('background: radial-gradient(circle at 35% 35%, #ffffff 0%, #a7f3d0 30%, #34d399 65%, #059669 100%) !important;') &&
       content.includes('border: 0.8px solid #6ee7b7 !important;'),
  '❌ ZERO-JITTER VIOLATION: .srs-live-status-dot обязан быть унифицирован до 7px, изумрудного 3D-градиента и микроободка #6ee7b7.');
console.log('✓ [6/12] [Zero-Jitter] Полная оптическая идентичность всех точек активности (7px, #34d399, единый ореол) соблюдена.');

// 7. Инвариант строгого запрета 2-секундного зацикленного подёргивания и масштабирования бусин
assert(!content.includes('transform: scale(1.15) !important;\n\n    position: relative !important;\n\n    z-index: 3 !important;\n\n    animation: bead-pulse-emerald 2s'),
  '❌ ZERO-JITTER VIOLATION: В .dot-jewel.active категорически запрещён transform: scale(1.15) и 2s анимация (вызывает 2-секундный всплеск инвалидации).');
assert(!content.includes('#radar-dots-necklace .dot-jewel.active {\n\n    width: 8px !important;\n\n    height: 8px !important;\n\n    background: #ffffff !important;\n\n    border: 1.5px solid #10b981 !important;\n\n    border-radius: 50% !important;\n\n    flex-shrink: 0 !important;\n\n    box-sizing: border-box !important;\n\n    position: relative !important;\n\n    z-index: 5 !important;\n\n    transform: none !important;\n\n    animation: pulse-ring 2s infinite !important;'),
  '❌ ZERO-JITTER VIOLATION: Запрещена анимация pulse-ring 2s для активных бусин. Обязана использоваться bead-pulse-emerald 2.8s.');
console.log('✓ [7/12] [Zero-Jitter] 2-секундный зацикленный всплеск и масштабирование бусин scale(1.15) ликвидированы.');

// 8. Инвариант Квантового маяка активной бусины (Quantum Beacon SSOT Lock)
assert(content.includes('animation: bead-pulse-emerald 2.8s infinite ease-in-out !important;'), 
  '❌ BEACON VIOLATION: Активная бусина обязана дышать через bead-pulse-emerald 2.8s');
assert(content.includes('animation: bead-ping-wave 2.8s cubic-bezier(0.2, 0.8, 0.4, 1) infinite !important;'), 
  '❌ BEACON VIOLATION: Волна маяка активной бусины обязана анимироваться через bead-ping-wave 2.8s');
assert(content.includes('.dot-jewel.active::after') && content.includes('border: 1.2px solid rgba(52, 211, 153, 0.90) !important;'),
  '❌ BEACON VIOLATION: Псевдоэлемент волны маяка .dot-jewel.active::after обязан быть активен и иметь изумрудный контур.');
console.log('✓ [8/14] [Zero-Jitter] Квантовый маяк активной бусины (ядро + расходящаяся кольцевая волна 2.8s) аппаратно зафиксирован.');

// 9. Инвариант Сквозной каскадной волны сияния (Staggered Wave SSOT Lock)
assert(content.includes('animation: bead-done-glow-surge 2.8s infinite ease-in-out !important;'),
  '❌ STAGGERED WAVE VIOLATION: Пройденные бусины обязаны дышать сиянием через bead-done-glow-surge 2.8s.');
assert(content.includes('animation: bead-future-glow-blink 2.8s infinite ease-in-out !important;'),
  '❌ STAGGERED WAVE VIOLATION: Будущие бусины обязаны деликатно дышать контуром через bead-future-glow-blink 2.8s.');
assert(content.includes('.dot-jewel:nth-child(2) { animation-delay: 0.16s !important; }') &&
       content.includes('.dot-jewel:nth-child(3) { animation-delay: 0.32s !important; }'),
  '❌ STAGGERED WAVE VIOLATION: Бусины обязаны иметь каскадный сдвиг animation-delay (0.16s, 0.32s...) для сквозной волны.');
console.log('✓ [9/14] [Zero-Jitter] Сквозной каскадный шлейф сияния ожерелья (Staggered Wave 0.16s) аппаратно заблокирован от регрессий.');

// 10. Инвариант строгой фиксации геометрии ожерелья бусин (Zero Layout Shift)
assert(content.includes('height: 28px !important;\n\n    min-height: 28px !important;\n\n    max-height: 28px !important;') ||
       content.includes('height: 28px !important;\n    min-height: 28px !important;\n    max-height: 28px !important;'), 
  'Ожерелье бусин обязано иметь жесткую высоту 28px, чтобы дыхание не передавалось на лейаут');
assert(content.includes('contain: layout !important;'), 
  'Ожерелье бусин обязано иметь contain: layout для изоляции анимаций');
console.log('✓ [10/14] [Zero-Jitter] Высота ожерелья бусин строго зафиксирована (28px, contain: layout) — 0px смещения.');

// 11. Инвариант монолитности кнопок ответа
assert(content.includes('height: 52px !important;') &&
       content.includes('min-height: 52px !important;') &&
       content.includes('max-height: 52px !important;') &&
       content.includes('contain: layout style !important;') &&
       content.includes('-webkit-tap-highlight-color: transparent !important;'),
  '❌ ZERO-JITTER VIOLATION: Кнопки .fc-rate-btn обязаны иметь жесткую высоту 52px, contain: layout style и -webkit-tap-highlight-color: transparent.');
console.log('✓ [11/14] [Zero-Jitter] Кнопки ответов .fc-rate-btn аппаратно монолитны (52px, contain: layout style).');

// 12. Инвариант оптического дыхания точек активности (СТРОГИЙ ЗАПРЕТ НА scale)
const emeraldBreathMatch = content.match(/@keyframes emeraldSoftBreath\s*\{([\s\S]*?)\}/);
assert(emeraldBreathMatch, '@keyframes emeraldSoftBreath обязан быть определен в CSS');
assert(!emeraldBreathMatch[1].includes('scale('), 
  '❌ ZERO-JITTER VIOLATION: В @keyframes emeraldSoftBreath запрещен scale()! Дыхание точек обязано производиться строго через box-shadow и opacity (0px jitter).');

const srsPulseMatch = content.match(/@keyframes srsLiveDotPulse\s*\{([\s\S]*?)\}/);
assert(srsPulseMatch, '@keyframes srsLiveDotPulse обязан быть определен в CSS');
assert(!srsPulseMatch[1].includes('scale('), 
  '❌ ZERO-JITTER VIOLATION: В @keyframes srsLiveDotPulse запрещен scale()! Дыхание точек обязано производиться строго через box-shadow и opacity (0px jitter).');
console.log('✓ [12/14] [Zero-Jitter] Оптическое дыхание точек строго через box-shadow и opacity (0 scale).');

// 13. Инвариант симметричной рамки кнопок сайдбара (0px Border Jump)
const navlinkMatch = content.match(/\.navlink\{([^}]+)\}/);
assert(navlinkMatch &&
       /border:\s*1px\s+solid\s+transparent/.test(navlinkMatch[1]) &&
       /border-left:\s*3px\s+solid\s+transparent/.test(navlinkMatch[1]) &&
       /box-sizing:\s*border-box/.test(navlinkMatch[1]),
  '❌ ZERO-JITTER VIOLATION: .navlink обязан иметь border-left: 3px solid transparent для исключения 2px скачка при активации.');
console.log('✓ [13/14] [Zero-Jitter] Симметричные рамки кнопок сайдбара соблюдены (0px border jump).');

// 14. Инвариант защиты бусин активности в сайдбаре и хэдере
assert(content.includes('.activity-dot{\n    width:7px !important;\n    height:7px !important;') &&
       content.includes('.nav-sub-breath-dot {\n    width: 7px !important;\n    height: 7px !important;') &&
       content.includes('.srs-live-status-dot {\n    width: 7px !important;\n    height: 7px !important;'),
  '❌ NAV DOTS VIOLATION: Точки активности в сайдбаре и хэдере обязаны иметь унифицированные габариты 7px и оптическое дыхание.');
console.log('✓ [14/15] [Zero-Jitter] Бусины активности сайдбара и хэдера надёжно зафиксированы.');

// 15. Инвариант Zero-Jitter и запрета подскакивания квантов конспекта
const zenChunkMatch = content.match(/@keyframes zenChunkReveal\s*\{([\s\S]*?)\}/);
assert(zenChunkMatch, '@keyframes zenChunkReveal обязан быть определён в CSS');
assert(!zenChunkMatch[1].includes('translateY'),
  '❌ ZERO-JITTER VIOLATION: В @keyframes zenChunkReveal категорически запрещён translateY! Появление квантов обязательно должно быть 0px layout shift (transform: none).');
assert(content.includes('zenChunkReveal 0.38s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;') &&
       content.includes('filter: blur(4px);'),
  '❌ ZERO-JITTER VIOLATION: .feed-chunk.feed-chunk-new обязан иметь кинематографичную анимацию zenChunkReveal без сдвигов верстки.');
console.log('✓ [15/16] [Zero-Jitter] Отсутствие подскакивания и сдвигов при появлении квантов конспекта (0 translateY) аппаратно зафиксировано.');

// 16. Инвариант стабильного слота кнопки «Назад» (0px Layout Shift при появлении кнопки Назад)
assert(content.includes('data-chunk-prev="lesson"') && !content.includes('${canGoBack ? \'display:inline-flex;\' : \'display:none;\'}'),
  '❌ ZERO-JITTER VIOLATION: Кнопка «Назад» в уроке обязана иметь стабильный зарезервированный слот (visibility/opacity вместо display:none), предотвращая сдвиг и сжатие соседнего CTA.');
console.log('✓ [16/22] [Zero-Jitter] Стабильный зарезервированный слот кнопки «Назад» (0px layout shift) аппаратно зафиксирован.');

// 17. Инвариант Техсобеса: запрет переигрываемых анимаций контейнеров и конфликтующего scale на иконках
assert(/\.hr-sprint-container\s*\{[^}]*animation:\s*none;/.test(content),
  '❌ TECH-JITTER VIOLATION: .hr-sprint-container обязан иметь animation: none (повторный fadeIn дёргает весь экран Техсобеса при каждом рендере).');
assert(/\.hr-path-zen-container\s*\{[^}]*animation:\s*none;/.test(content),
  '❌ TECH-JITTER VIOLATION: .hr-path-zen-container обязан иметь animation: none (повторный fadeIn дёргает список этапов Техсобеса).');
assert(/\.pro-chapter-box\.route-stage-card\s+\.pro-lesson-list\s*\{\s*animation:\s*none;/.test(content),
  '❌ TECH-JITTER VIOLATION: .pro-chapter-box.route-stage-card .pro-lesson-list обязан иметь animation: none (запрещён crystalListReveal translateY(-4px) на каждом рендере).');
const tiChipHoverMatch = content.match(/\.ti-ide-icon-chip:hover:not\(:disabled\)\s*\{([^}]*)\}/);
assert(tiChipHoverMatch && !tiChipHoverMatch[1].includes('scale('),
  '❌ TECH-JITTER VIOLATION: .ti-ide-icon-chip:hover не должен использовать transform: scale() (конфликтует с translateY и вызывает рывок иконок).');
console.log('✓ [17/22] [Tech Zero-Jitter] Паразитные переигрываемые анимации контейнеров Техсобеса и scale-рывки заблокированы.');

// 18. Инвариант Техсобеса: подавление transition в is-silent-rerender и CSS-изоляция виджетов
assert(content.includes(':is(html.is-booting, html.is-silent-rerender) #app,') &&
       content.includes(':is(html.is-booting, html.is-silent-rerender) #app *::after{\n    transition-duration:0s !important;\n    transition-delay:0s !important;\n  }'),
  '❌ TECH-JITTER VIOLATION: html.is-silent-rerender обязан подавлять transition-duration и transition-delay внутри #app.');
const tiContainMatch = content.match(/\.ti-ide-split,\s*\.ti-cards-shell,\s*\.ti-bento-srs\s*\{([^}]*)\}/);
assert(tiContainMatch && /contain:\s*layout\s+style/.test(tiContainMatch[1]) && !tiContainMatch[1].includes('paint'),
  '❌ TECH-JITTER VIOLATION: .ti-ide-split, .ti-cards-shell и .ti-bento-srs обязаны иметь contain: layout style (без paint, чтобы не резать свечения).');
console.log('✓ [18/22] [Tech Zero-Jitter] Подавление transition в is-silent-rerender и containment виджетов Техсобеса подтверждены.');

// 19. Инвариант Техсобеса: точечный переворот карточки на месте (без пересоздания #view-root)
assert(content.includes('function patchTiCardFlipInPlace(isFlipped)'),
  '❌ TECH-JITTER VIOLATION: Функция patchTiCardFlipInPlace(isFlipped) обязана существовать для переворота карточек Техсобеса на месте.');
const tiFlipHandlerMatch = content.match(/if\(e\.target\.closest\('\[data-ti-flip\]'\)\)\{([\s\S]*?)return;\s*\}/);
assert(tiFlipHandlerMatch &&
       tiFlipHandlerMatch[1].includes('patchTiCardFlipInPlace(') &&
       !/\brender\(\)/.test(tiFlipHandlerMatch[1]),
  '❌ TECH-JITTER VIOLATION: Обработчик [data-ti-flip] обязан вызывать patchTiCardFlipInPlace(), а не перестраивать весь экран через render().');
console.log('✓ [19/22] [Tech Zero-Jitter] Переворот карточки Техсобеса выполняется точечно на месте (patchTiCardFlipInPlace).');

// 20. Инвариант Техсобеса: сохранение скролла и фокуса редактора на локальных действиях
const preserveHelperMatch = content.match(/function rerenderTiPreservingScroll\(\)\{([\s\S]*?)\n\}/);
assert(preserveHelperMatch &&
       preserveHelperMatch[1].includes('runSilentUiRerender()') &&
       preserveHelperMatch[1].includes('selectionStart') &&
       preserveHelperMatch[1].includes('preventScroll: true'),
  '❌ TECH-JITTER VIOLATION: rerenderTiPreservingScroll() обязан сохранять scrollY и состояние активного #ti-ide-editor (фокус с preventScroll, курсор, scrollTop).');
const tiLocalHandlers = [
  { name: 'data-ti-toggle-srs-drawer', re: /if\(e\.target\.closest\('\[data-ti-toggle-srs-drawer\]'\)\)\{([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-tasks-toggle-filters', re: /if\(e\.target\.closest\('\[data-ti-tasks-toggle-filters\]'\)\)\{([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-ide-hint', re: /const tiIdeHintBtn = e\.target\.closest\('\[data-ti-ide-hint\]'\);([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-console-toggle', re: /const tiConsoleToggleBtn = e\.target\.closest\('\[data-ti-console-toggle\]'\);([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-drawer-tab', re: /const tiDrawerTabBtn = e\.target\.closest\('\[data-ti-drawer-tab\]'\);([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-ide-reset', re: /const tiIdeResetBtn = e\.target\.closest\('\[data-ti-ide-reset\]'\);([\s\S]*?)return;\s*\}/ },
  { name: 'data-ti-toggle-filters', re: /if\(e\.target\.closest\('\[data-ti-toggle-filters\]'\)\)\{([\s\S]*?)return;\s*\}/ }
];
for (const h of tiLocalHandlers) {
  const m = content.match(h.re);
  assert(m && m[1].includes('rerenderTiPreservingScroll()') && !/\brender\(\)/.test(m[1]),
    `❌ TECH-JITTER VIOLATION: Локальный обработчик [${h.name}] обязан использовать rerenderTiPreservingScroll() вместо голого render().`);
}
const tiIdeRunMatch = content.match(/const tiIdeRunBtn = e\.target\.closest\('\[data-ti-ide-run\]'\);([\s\S]*?)const tiIdeResetBtn/);
assert(tiIdeRunMatch &&
       (tiIdeRunMatch[1].match(/rerenderTiPreservingScroll\(\)/g) || []).length >= 2 &&
       !/\brender\(\)/.test(tiIdeRunMatch[1]),
  '❌ TECH-JITTER VIOLATION: Обработчик [data-ti-ide-run] обязан использовать rerenderTiPreservingScroll() на обеих фазах (running и pass/fail).');
console.log('✓ [20/22] [Tech Zero-Jitter] Локальные действия в Техсобесе и Zen IDE сохраняют скролл и позицию курсора.');

// 21. Инвариант Техсобеса: запрет догоняющего render() + scrollTo({ top: 0, behavior: 'smooth' })
assert(content.includes('function renderTiTopInstant()') && content.includes("window.scrollTo({ top: 0, behavior: 'instant' })"),
  '❌ TECH-JITTER VIOLATION: renderTiTopInstant() обязан мгновенно позиционировать экран сверху (behavior: instant) внутри silent-режима.');
const tiHandlersSliceStart = content.indexOf("const screeningModeBtn = e.target.closest('[data-screening-mode]');");
const tiHandlersSliceEnd = content.indexOf("if(e.target.closest('[data-open-events-modal]'))");
assert(tiHandlersSliceStart !== -1 && tiHandlersSliceEnd > tiHandlersSliceStart,
  'Не удалось найти блок обработчиков Техсобеса для проверки scrollTo.');
const tiHandlersSlice = content.slice(tiHandlersSliceStart, tiHandlersSliceEnd);
assert(!/render\(\);\s*\n\s*window\.scrollTo\(\{\s*top:\s*0,\s*behavior:\s*'smooth'\s*\}\)/.test(tiHandlersSlice),
  "❌ TECH-JITTER VIOLATION: В обработчиках Техсобеса запрещена связка render() + window.scrollTo({ top: 0, behavior: 'smooth' }) (вызывает двойной рывок). Используйте renderTiTopInstant().");
console.log('✓ [21/22] [Tech Zero-Jitter] Догоняющий smooth-скролл после перерисовки DOM в Техсобесе исключён.');

// 22. Инвариант Техсобеса: защита от фоновых и двойных перерисовок при старте и чтении
assert(content.includes("document.getElementById('ti-ide-editor') || document.getElementById('ti-note-feed') || document.getElementById('ti-active-card')"),
  '❌ TECH-JITTER VIOLATION: loadAuthAndPrivateProfile обязан защищать открытые #ti-ide-editor, #ti-note-feed и #ti-active-card от фонового перерендера.');
assert(content.includes("const _needsTasksForBoot = (_bootH.indexOf('/mock') !== -1"),
  '❌ TECH-JITTER VIOLATION: runUnifiedInitialBoot обязан ждать загрузку tasks_bundle.js для маршрутов Техсобеса до показа первого кадра.');
const screeningModeMatch = content.match(/const screeningModeBtn = e\.target\.closest\('\[data-screening-mode\]'\);([\s\S]*?)const tiSubviewBtn/);
assert(screeningModeMatch &&
       screeningModeMatch[1].includes('if(hashChanged){') &&
       !/window\.location\.hash = targetHash;[\s\S]{0,160}\brender\(\);/.test(screeningModeMatch[1]),
  '❌ TECH-JITTER VIOLATION: [data-screening-mode] не должен вызывать повторный render() сразу после смены window.location.hash.');
console.log('✓ [22/22] [Tech Zero-Jitter] Фоновые и двойные ререндеры при старте, профиле и смене режима Техсобеса заблокированы.');

// 23. Инвариант геометрии кнопки «Повторить» в .ti-bento-srs__foot (0 смещения в центр и 0 раздутия высоты)
const tiBentoCtaMatch = content.match(/\.ti-bento-srs__foot\s+\.ti-bento-srs__cta\s*\{([^}]*)\}/);
assert(tiBentoCtaMatch &&
       /margin:\s*0\s*!important/.test(tiBentoCtaMatch[1]) &&
       /min-height:\s*36px\s*!important/.test(tiBentoCtaMatch[1]) &&
       /height:\s*36px\s*!important/.test(tiBentoCtaMatch[1]),
  '❌ TECH-LAYOUT VIOLATION: .ti-bento-srs__foot .ti-bento-srs__cta обязан сбрасывать margin: 0 !important и min-height: 36px !important (иначе .btn-cta-dominant уводит кнопку в центр и раздувает до 50px).');
console.log('✓ [23/23] [Tech Layout] Кнопка «Повторить» в .ti-bento-srs прижата влево и имеет компактную высоту 36px.');

console.log('\n>>> ВСЕ 23 ИНВАРИАНТА ZERO-JITTER, КВАНТОВОГО МАЯКА, ТЕХСОБЕСА И МОНОЛИТНОСТИ SRS УСПЕШНО ПРОЙДЕНЫ (100%) <<<\n');
process.exit(0);
