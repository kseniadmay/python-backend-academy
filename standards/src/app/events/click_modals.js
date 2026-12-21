/**
 * Делегированные обработчики модалок, диагностической калибровки и аккордеона дашборда.
 */
import { ADVANCED_QUESTIONS, CORE_QUESTIONS, registerLazyChunkHook } from '../../data/chunks_bridge.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { closeFinaleModal, handleFinaleClusterClick, openFinaleLockedModal } from '../ui/effects.js';
import { closeMobileDrawer, openMobileDrawer } from '../ui/navigation_chrome.js';
import { closeEchelonTriumphModal, toggleDashAccordion } from '../views/dashboard.js';
import { closeSettingsModal, openQuickSearchModal, openStreakModal } from '../views/lazy_modals.js';
import { previewMatrixHeatTile, selectKhanTrack, setMatrixFilter } from '../views/matrix_helpers.js';
export function appendExtendedDiagnosticQuestions() {
  if (CORE_QUESTIONS.length === 23) {
    CORE_QUESTIONS.push(
      {
        cat: 'py-basics',
        text: 'Какова средняя асимптотическая сложность проверки x in seen для множества (set) или словаря (dict) по сравнению со списком (list)?',
        options: [
          'O(n) для обоих',
          'O(1) в среднем для set/dict за счёт хеш-таблицы и O(n) для list',
          'O(log n) для set и O(1) для list',
          'O(1) для list и O(n) для dict',
        ],
        correct: 1,
        explain:
          'set и dict основаны на хеш-таблицах (O(1) в среднем), а поиск по списку list требует линейного перебора O(n).',
      },
      {
        cat: 'py-basics',
        text: 'Как работает GIL (Global Interpreter Lock) в стандартном CPython при использовании потоков (threading)?',
        options: [
          'Запрещает создавать больше одного потока в программе',
          'Разрешает исполнять байткод Python только одному потоку одновременно, но освобождается на операциях ввода-вывода (I/O)',
          'Автоматически распределяет CPU-bound циклы по всем ядрам процессора',
          'Отключает сборщик мусора при работе с сетью',
        ],
        correct: 1,
        explain:
          'В CPython GIL сериализует исполнение байткода в рамках одного процесса (поэтому CPU-bound задачи не ускоряются потоками), но освобождается при ожидании сети/диска (I/O).',
      }
    );
  }
  const coreSkillMap = [
    ['1.1.3', '1.1.4'],
    ['1.1.4'],
    ['1.3.1'],
    ['1.4.1'],
    ['1.2.3'],
    ['1.1.1', '1.1.2'],
    ['1.4.1'],
    ['1.3.2', '1.2.1'],
    ['7.1.1'],
    ['7.1.2'],
    ['7.1.3'],
    ['7.1.1', '7.3.1'],
    ['7.1.1'],
    ['5.2.1'],
    ['5.1.1'],
    ['5.2.2'],
    ['5.3.1'],
    ['5.2.1', '5.1.2'],
    ['2.2.2'],
    ['2.2.1'],
    ['2.3.1', '1.4.3'],
    ['2.2.2', '2.3.2'],
    ['2.2.3', '2.3.1'],
    ['4.1.1', '4.4.1', '1.2.3'],
    ['1.9.3', '1.9.1', '1.9.2'],
    ['4.3.2'],
    ['4.3.2'],
    ['4.6.1'],
    ['5.4.3'],
    ['5.4.1', '5.4.2'],
    ['2.1.1'],
    ['2.4.1'],
    ['1.8.1', '1.8.2'],
    ['1.8.1', '1.8.3'],
    ['1.9.3'],
  ];
  CORE_QUESTIONS.forEach((q, idx) => {
    q.skillIds = q.skillIds || coreSkillMap[idx] || ['1.1.1'];
  });
  const advSkillMap = [
    ['1.5.1', '1.5.2'],
    ['1.5.3'],
    ['1.7.1'],
    ['4.1.1', '4.4.2'],
    ['4.4.1', '1.2.3'],
    ['4.1.1', '4.3.1'],
  ];
  ADVANCED_QUESTIONS.forEach((q, idx) => {
    q.skillIds = advSkillMap[idx] || ['1.5.1'];
  });
}

registerLazyChunkHook('curriculum', appendExtendedDiagnosticQuestions);

export function initDashboardTrackFilterDefault() {
  runtimeCache.dashTrackFilter = runtimeCache.dashTrackFilter || 'all';
}

export function bindDashboardAccordionAndModals() {
  document.addEventListener('click', (e) => {
    const tgt = e.target;
    if (!tgt || !tgt.closest) return;
    const collapseBtn = tgt.closest('[data-collapse-dash-accordion]');
    if (collapseBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleDashAccordion(false, collapseBtn);
      return;
    }
    const summary = tgt.closest('.dash-accordion-summary');
    if (summary) {
      e.preventDefault();
      e.stopPropagation();
      toggleDashAccordion(null, summary);
      return;
    }
    if (tgt.closest('[data-open-mobile-drawer]')) {
      openMobileDrawer();
      return;
    }
    if (tgt.closest('.streak-pill, .sidebar-streak-badge')) {
      openStreakModal();
      return;
    }
    const searchBtn = tgt.closest('#sidebar-quick-search-btn, #drawer-quick-search-btn, [data-open-quick-search]');
    if (searchBtn) {
      e.preventDefault();
      openQuickSearchModal();
    }
  });
}

export function bindModalBackdropCloseHandlers() {
  const backdropCloseHandlers = {
    closeSettingsModal,
    closeFinaleModal,
    closeMobileDrawer,
    closeEchelonTriumphModal,
  };
  document.addEventListener('click', (e) => {
    const raw = e.target;
    if (!raw?.closest) return;
    const bc = raw.getAttribute?.('data-ui-backdrop-close');
    if (bc && backdropCloseHandlers[bc]) {
      backdropCloseHandlers[bc]();
      return;
    }
    const tr = raw.closest('[data-ui-track]');
    if (tr) {
      selectKhanTrack(tr.getAttribute('data-ui-track'));
      return;
    }
    const mf = raw.closest('[data-ui-mx-filter]');
    if (mf) {
      setMatrixFilter(mf.getAttribute('data-ui-mx-filter'));
      return;
    }
    const fc = raw.closest('[data-ui-finale-cluster]');
    if (fc) {
      handleFinaleClusterClick(Number(fc.getAttribute('data-ui-finale-cluster')));
      return;
    }
    const fl = raw.closest('[data-ui-finale-locked]');
    if (fl) {
      const p = (fl.getAttribute('data-ui-finale-locked') || '').split(',').map(Number);
      openFinaleLockedModal(p[0], p[1], p[2]);
    }
  });

  const handleHeatPreview = (e) => {
    const t = e.target?.closest ? e.target.closest('[data-ui-heat-title]') : null;
    if (!t) return;
    previewMatrixHeatTile(
      t.getAttribute('data-ui-heat-title') || '',
      t.getAttribute('data-ui-heat-dom') || '',
      Number(t.getAttribute('data-ui-heat-pct') || 0)
    );
  };
  document.addEventListener('pointerenter', handleHeatPreview, true);
  document.addEventListener('focusin', handleHeatPreview, true);
}
