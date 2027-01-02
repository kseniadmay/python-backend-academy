/**
 * Ленивая загрузка модалок настроек, быстрого поиска Ctrl+K, баг-репортов и бэкапов.
 */
import { logRuntimeWarning } from '../core/safe_runtime.js';

/** @type {typeof import('./lazy_modals_suite.js') | null} */
let _modalsMod = null;
/** @type {Promise<typeof import('./lazy_modals_suite.js') | null> | null} */
let _modalsPromise = null;

/** @param {typeof import('./lazy_modals_suite.js') | null | undefined} mod */
export function preloadLazyModalsSync(mod) {
  if (mod) _modalsMod = mod;
}

function ensureModalsSuite() {
  if (_modalsMod) return Promise.resolve(_modalsMod);
  if (_modalsPromise) return _modalsPromise;
  _modalsPromise = import('./lazy_modals_suite.js')
    .then((mod) => {
      _modalsMod = mod;
      return mod;
    })
    .catch((err) => {
      logRuntimeWarning('views/lazy_modals', err);
      return null;
    })
    .finally(() => {
      _modalsPromise = null;
    });
  return _modalsPromise;
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['openSettingsModal']>} args */
function lazyOpenSettingsModal(...args) {
  if (_modalsMod) return _modalsMod.openSettingsModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.openSettingsModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['closeSettingsModal']>} args */
function lazyCloseSettingsModal(...args) {
  if (_modalsMod) return _modalsMod.closeSettingsModal(...args);
  return undefined;
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['openStreakModal']>} args */
function lazyOpenStreakModal(...args) {
  if (_modalsMod) return _modalsMod.openStreakModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.openStreakModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['renderQuizModal']>} args */
function lazyRenderQuizModal(...args) {
  if (_modalsMod) return _modalsMod.renderQuizModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.renderQuizModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['openBugReportModal']>} args */
function lazyOpenBugReportModal(...args) {
  if (_modalsMod) return _modalsMod.openBugReportModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.openBugReportModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['updateCutoffInSettingsModal']>} args */
function lazyUpdateCutoffInSettingsModal(...args) {
  if (_modalsMod) return _modalsMod.updateCutoffInSettingsModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.updateCutoffInSettingsModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['getCurrentBugContextString']>} args */
function lazyGetCurrentBugContextString(...args) {
  if (_modalsMod?.getCurrentBugContextString) {
    return _modalsMod.getCurrentBugContextString(...args);
  }
  return '';
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['openQuickSearchModal']>} args */
function lazyOpenQuickSearchModal(...args) {
  if (_modalsMod) return _modalsMod.openQuickSearchModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.openQuickSearchModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['closeQuickSearchModal']>} args */
function lazyCloseQuickSearchModal(...args) {
  if (_modalsMod) return _modalsMod.closeQuickSearchModal(...args);
  return undefined;
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['openHandoverModal']>} args */
function lazyOpenHandoverModal(...args) {
  if (_modalsMod) return _modalsMod.openHandoverModal(...args);
  return ensureModalsSuite().then((mod) => (mod ? mod.openHandoverModal(...args) : undefined));
}

/** @param {Parameters<typeof import('./lazy_modals_suite.js')['importAndMergeBackupJsonString']>} args */
async function lazyImportAndMergeBackupJsonString(...args) {
  if (_modalsMod) return _modalsMod.importAndMergeBackupJsonString(...args);
  const mod = await ensureModalsSuite();
  if (!mod?.importAndMergeBackupJsonString) {
    throw new Error('Не удалось загрузить модуль импорта бэкапа');
  }
  return mod.importAndMergeBackupJsonString(...args);
}

export {
  lazyCloseQuickSearchModal as closeQuickSearchModal,
  lazyCloseSettingsModal as closeSettingsModal,
  lazyGetCurrentBugContextString as getCurrentBugContextString,
  lazyImportAndMergeBackupJsonString as importAndMergeBackupJsonString,
  lazyOpenBugReportModal as openBugReportModal,
  lazyOpenHandoverModal as openHandoverModal,
  lazyOpenQuickSearchModal as openQuickSearchModal,
  lazyOpenSettingsModal as openSettingsModal,
  lazyOpenStreakModal as openStreakModal,
  lazyRenderQuizModal as renderQuizModal,
  lazyUpdateCutoffInSettingsModal as updateCutoffInSettingsModal,
};
