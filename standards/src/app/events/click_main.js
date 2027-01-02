import { registerRouteBundleLoadedHook } from '../core/app_bus.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import {
  handleBackupDownloadClick,
  handleLockedNoticeAndHandoverClick,
  handlePreResetRestoreClick,
} from './click_backup_and_filters.js';
import { handleBugModalCloseClick, handleBugReportSaveClick, handleBugReportsExportClick } from './click_bug_modal.js';
import { handleGlobalNavLinkClick, handleGlobalSettingsAndAuthClick } from './click_global_shell.js';

const CLICK_HANDLERS = [
  handleGlobalNavLinkClick,
  handleGlobalSettingsAndAuthClick,
  handleBugModalCloseClick,
  handleBugReportSaveClick,
  handleBugReportsExportClick,
  handleLockedNoticeAndHandoverClick,
  handleBackupDownloadClick,
  handlePreResetRestoreClick,
];

/** @type {Record<string, () => Promise<Array<(e: import('../types.d.ts').DelegatedClickEvent) => boolean>>>} */
const ROUTE_EVENT_LOADERS = {
  interview: () => import('./lazy_interview_events.js').then((mod) => mod.INTERVIEW_LAZY_CLICK_HANDLERS || []),
  learning: () => import('./lazy_learning_events.js').then((mod) => mod.LEARNING_LAZY_CLICK_HANDLERS || []),
  srs: () => import('./lazy_srs_events.js').then((mod) => mod.SRS_LAZY_CLICK_HANDLERS || []),
  secondary: () => import('./lazy_secondary_events.js').then((mod) => mod.SECONDARY_LAZY_CLICK_HANDLERS || []),
};

const ROUTE_EVENT_ORDER = ['learning', 'srs', 'secondary', 'interview'];

/** @type {Record<string, Array<(e: import('../types.d.ts').DelegatedClickEvent) => boolean>>} */
const _lazyHandlersByBundle = Object.create(null);
/** @type {Record<string, Promise<Array<(e: import('../types.d.ts').DelegatedClickEvent) => boolean>> | undefined>} */
const _lazyHandlersPromises = Object.create(null);

/** @param {Record<string, Array<(e: import('../types.d.ts').DelegatedClickEvent) => boolean>>} handlersMap */
export function preloadLazyRouteClickHandlersSync(handlersMap) {
  if (!handlersMap || typeof handlersMap !== 'object') return;
  Object.keys(handlersMap).forEach((bundleId) => {
    if (Array.isArray(handlersMap[bundleId])) {
      _lazyHandlersByBundle[bundleId] = handlersMap[bundleId];
    }
  });
}

/** @param {string} bundleId */
function ensureLazyRouteClickHandlers(bundleId) {
  const loader = ROUTE_EVENT_LOADERS[bundleId];
  if (!loader) return Promise.resolve([]);
  if (_lazyHandlersByBundle[bundleId]) return Promise.resolve(_lazyHandlersByBundle[bundleId]);
  if (_lazyHandlersPromises[bundleId]) return _lazyHandlersPromises[bundleId];
  const promise = loader()
    .then((handlers) => {
      _lazyHandlersByBundle[bundleId] = handlers;
      return handlers;
    })
    .catch((err) => {
      logRuntimeWarning(`events/click_main:lazy:${bundleId}`, err);
      return [];
    })
    .finally(() => {
      delete _lazyHandlersPromises[bundleId];
    });
  _lazyHandlersPromises[bundleId] = promise;
  return promise;
}

registerRouteBundleLoadedHook((bundleId) => {
  if (ROUTE_EVENT_LOADERS[bundleId]) return ensureLazyRouteClickHandlers(bundleId);
  return undefined;
});

export function bindMainDelegatedClickDispatcher() {
  document.addEventListener('click', function (e) {
    if (!e?.target) return;
    const ev = /** @type {import('../types.d.ts').DelegatedClickEvent} */ (/** @type {unknown} */ (e));
    for (let i = 0; i < CLICK_HANDLERS.length; i++) {
      if (CLICK_HANDLERS[i](ev)) return;
    }
    /** @type {Set<(e: import('../types.d.ts').DelegatedClickEvent) => boolean> | null} */
    let seen = null;
    for (let bi = 0; bi < ROUTE_EVENT_ORDER.length; bi++) {
      const handlers = _lazyHandlersByBundle[ROUTE_EVENT_ORDER[bi]];
      if (!handlers) continue;
      for (let i = 0; i < handlers.length; i++) {
        const fn = handlers[i];
        if (!seen) seen = new Set();
        if (seen.has(fn)) continue;
        seen.add(fn);
        if (fn(ev)) return;
      }
    }
  });
}
