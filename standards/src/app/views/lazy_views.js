/**
 * Ленивый реестр маршрутных JS-чанков (code-splitting через esbuild --splitting).
 * В тонком режиме чанки загружаются по запросу маршрута, в --standalone инлайнятся в IIFE.
 */
import { emitRouteBundleLoaded, requestRender } from '../core/app_bus.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { state } from '../core/store.js';

/**
 * @typedef {{
 *   interview: typeof import('./lazy_interview_suite.js'),
 *   secondary: typeof import('./lazy_secondary_views.js'),
 *   learning: typeof import('./lazy_learning_views.js'),
 *   srs: typeof import('./lazy_srs_views.js'),
 * }} LazyViewBundleMap
 */

/** @type {Partial<LazyViewBundleMap>} */
const _loadedBundles = Object.create(null);

/** @type {Record<string, Promise<boolean>>} */
const _inFlightBundles = Object.create(null);

/** @type {{ [K in keyof LazyViewBundleMap]: () => Promise<LazyViewBundleMap[K]> }} */
const BUNDLE_LOADERS = {
  interview: () => import('./lazy_interview_suite.js'),
  secondary: () => import('./lazy_secondary_views.js'),
  learning: () => import('./lazy_learning_views.js'),
  srs: () => import('./lazy_srs_views.js'),
};

/** @param {Partial<LazyViewBundleMap>} bundlesMap */
export function preloadLazyViewBundlesSync(bundlesMap) {
  if (!bundlesMap || typeof bundlesMap !== 'object') return;
  if (bundlesMap.interview) _loadedBundles.interview = bundlesMap.interview;
  if (bundlesMap.secondary) _loadedBundles.secondary = bundlesMap.secondary;
  if (bundlesMap.learning) _loadedBundles.learning = bundlesMap.learning;
  if (bundlesMap.srs) _loadedBundles.srs = bundlesMap.srs;
}

/** @param {string} bundleId */
function isKnownBundleId(bundleId) {
  return bundleId === 'interview' || bundleId === 'secondary' || bundleId === 'learning' || bundleId === 'srs';
}

/** @param {string} bundleId */
export function isViewBundleLoaded(bundleId) {
  return isKnownBundleId(bundleId) && Boolean(_loadedBundles[bundleId]);
}

/**
 * @template {keyof LazyViewBundleMap} K
 * @param {K} bundleId
 * @returns {LazyViewBundleMap[K] | null}
 */
export function getLoadedViewBundle(bundleId) {
  return _loadedBundles[bundleId] || null;
}

/** @param {string} bundleId */
function ensureViewBundleLoaded(bundleId) {
  if (!isKnownBundleId(bundleId)) return Promise.resolve(true);
  if (_loadedBundles[bundleId]) return Promise.resolve(true);
  const existing = _inFlightBundles[bundleId];
  if (existing !== undefined) return existing;
  /** @type {Promise<boolean>} */
  let promise;
  if (bundleId === 'interview') {
    promise = BUNDLE_LOADERS.interview()
      .then((mod) => {
        _loadedBundles.interview = mod;
        return emitRouteBundleLoaded(bundleId).then(() => true);
      })
      .catch((err) => {
        logRuntimeWarning(`views/lazy_views:${bundleId}`, err);
        return false;
      })
      .finally(() => {
        delete _inFlightBundles[bundleId];
      });
  } else if (bundleId === 'secondary') {
    promise = BUNDLE_LOADERS.secondary()
      .then((mod) => {
        _loadedBundles.secondary = mod;
        return emitRouteBundleLoaded(bundleId).then(() => true);
      })
      .catch((err) => {
        logRuntimeWarning(`views/lazy_views:${bundleId}`, err);
        return false;
      })
      .finally(() => {
        delete _inFlightBundles[bundleId];
      });
  } else if (bundleId === 'learning') {
    promise = BUNDLE_LOADERS.learning()
      .then((mod) => {
        _loadedBundles.learning = mod;
        return emitRouteBundleLoaded(bundleId).then(() => true);
      })
      .catch((err) => {
        logRuntimeWarning(`views/lazy_views:${bundleId}`, err);
        return false;
      })
      .finally(() => {
        delete _inFlightBundles[bundleId];
      });
  } else {
    promise = BUNDLE_LOADERS.srs()
      .then((mod) => {
        _loadedBundles.srs = mod;
        return emitRouteBundleLoaded(bundleId).then(() => true);
      })
      .catch((err) => {
        logRuntimeWarning(`views/lazy_views:${bundleId}`, err);
        return false;
      })
      .finally(() => {
        delete _inFlightBundles[bundleId];
      });
  }
  _inFlightBundles[bundleId] = promise;
  return promise;
}

/** @param {string[]} bundleIds */
export function ensureViewBundlesLoaded(bundleIds) {
  const unique = Array.from(new Set((bundleIds || []).filter((id) => isKnownBundleId(id))));
  if (unique.length === 0) return Promise.resolve(true);
  return Promise.all(unique.map((id) => ensureViewBundleLoaded(id))).then((res) => res.every(Boolean));
}

/** @param {string} route */
export function resolveRequiredViewBundlesForRoute(route) {
  const r = String(route || '/');
  const out = [];
  if (r === '/mock' || r === '/mock/hr' || r === '/mock/tech' || r === '/interview-sim' || /^\/[a-z]+\/boss$/.test(r)) {
    out.push('interview');
  }
  if (/^\/hr\/boss$/.test(r)) {
    out.push('learning');
  }
  if (
    r === '/docs' ||
    r === '/reference' ||
    r === '/practice' ||
    r.indexOf('/practice?') === 0 ||
    r === '/practice-review' ||
    r.indexOf('/practice-review?') === 0 ||
    r === '/map' ||
    r === '/matrix' ||
    r === '/skills' ||
    r === '/sandbox' ||
    r === '/diagnostic' ||
    r === '/lesson/quiz' ||
    r.indexOf('/topic/') === 0 ||
    r.indexOf('/lesson/') === 0 ||
    /^\/[a-z]+\/unittest\/.+/.test(r)
  ) {
    out.push('secondary');
  }
  if (
    r === '/srs' ||
    r.indexOf('/srs?') === 0 ||
    r === '/interval' ||
    r === '/cards' ||
    r.indexOf('/cards?') === 0 ||
    r === '/notes-review' ||
    r.indexOf('/notes-review?') === 0
  ) {
    out.push('srs');
  }
  if (r === '/path') {
    out.push(state.pathViewMode === 'pro' ? 'secondary' : 'learning');
  }
  if (
    r.indexOf('/skill/') === 0 ||
    r.indexOf('/unit/') === 0 ||
    r.indexOf('/lesson/') === 0 ||
    /^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)(?:\/(?:skill|lesson|unit)\/.+)?$/.test(
      r
    )
  ) {
    out.push('learning');
  }
  return out;
}

export function renderLazyEventsModalHTML() {
  const mod = _loadedBundles.interview;
  return mod?.renderEventsModalHTML ? mod.renderEventsModalHTML() : '';
}

/** @param {string} theoryKey */
export function renderLazyTechTheoryReviewDockHTML(theoryKey) {
  const mod = _loadedBundles.interview;
  return mod?.buildTechTheoryReviewDockHTML ? mod.buildTechTheoryReviewDockHTML(theoryKey) : '';
}

/** @param {string | number | null | undefined} salary */
export function renderLazyHrOfferTaxBreakdownHTML(salary) {
  const mod = _loadedBundles.interview;
  return mod?.buildHrOfferTaxBreakdownHTML ? mod.buildHrOfferTaxBreakdownHTML(salary) : '';
}

export function runLazySandbox() {
  const mod = _loadedBundles.secondary;
  if (mod?.runSandbox) return mod.runSandbox();
  return ensureViewBundleLoaded('secondary').then(() => {
    const loaded = _loadedBundles.secondary;
    if (loaded?.runSandbox) return loaded.runSandbox();
    return undefined;
  });
}

/** @param {import('../types.d.ts').PathViewOptions} [rawOptions] */
export function renderLazyProPath(rawOptions) {
  const mod = _loadedBundles.secondary;
  if (mod?.viewProPath) return mod.viewProPath(rawOptions);
  ensureViewBundleLoaded('secondary').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

/** @param {import('../types.d.ts').PathViewOptions} [rawOptions] */
export function renderLazyPathSerpentine(rawOptions) {
  const mod = _loadedBundles.learning;
  if (mod?.viewPathSerpentine) return mod.viewPathSerpentine(rawOptions);
  ensureViewBundleLoaded('learning').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

/** @param {string} sid */
export function renderLazyPythonSkill(sid) {
  const mod = _loadedBundles.learning;
  if (mod?.viewPythonSkill) return mod.viewPythonSkill(sid);
  ensureViewBundleLoaded('learning').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

export function callLazyCheckHorizonBeacon() {
  const mod = _loadedBundles.learning;
  if (mod?.checkHorizonBeacon) mod.checkHorizonBeacon();
}

export function callLazyCloseSilkSheet() {
  const mod = _loadedBundles.learning;
  if (mod?.closeSilkSheet) mod.closeSilkSheet();
}

export function callLazyCloseIdeNoteModal() {
  const mod = _loadedBundles.learning || _loadedBundles.secondary || _loadedBundles.interview;
  if (mod?.closeIdeNoteModal) {
    mod.closeIdeNoteModal();
    return;
  }
  document.getElementById('ti-cheat-backdrop')?.remove();
  document.getElementById('ide-note-modal')?.remove();
}

/**
 * @param {'selectKhanTrack' | 'setMatrixFilter' | 'previewMatrixHeatTile' | 'focusMatrixSrs' | 'setMatrixHeatMode' | 'searchMatrixSkills'} actionName
 * @param {(string | number)[]} args
 */
export function callLazyMatrixAction(actionName, ...args) {
  const mod = _loadedBundles.secondary;
  if (!mod) return undefined;
  switch (actionName) {
    case 'selectKhanTrack':
      return mod.selectKhanTrack?.(String(args[0] ?? ''));
    case 'setMatrixFilter':
      return mod.setMatrixFilter?.(String(args[0] ?? 'all'));
    case 'previewMatrixHeatTile':
      return mod.previewMatrixHeatTile?.(String(args[0] ?? ''), String(args[1] ?? ''), Number(args[2] ?? 0));
    case 'focusMatrixSrs':
      return mod.focusMatrixSrs?.();
    case 'setMatrixHeatMode':
      return mod.setMatrixHeatMode?.(String(args[0] ?? ''));
    case 'searchMatrixSkills':
      return mod.searchMatrixSkills?.(String(args[0] ?? ''));
    default:
      return undefined;
  }
}

export function callLazyGetMockCandidateTasks() {
  const mod = _loadedBundles.interview;
  return mod?.getMockCandidateTasks ? mod.getMockCandidateTasks() : [];
}

/** @param {boolean} [onlyDue] */
export function callLazyGetTechInterviewPoolCards(onlyDue) {
  const mod = _loadedBundles.interview;
  return mod?.getTechInterviewPoolCards ? mod.getTechInterviewPoolCards(onlyDue) : [];
}

/** @param {number} [salary] */
export function callLazyGetHrOfferSalaryPhrase(salary) {
  const mod = _loadedBundles.interview;
  return mod?.getHrOfferSalaryPhrase ? mod.getHrOfferSalaryPhrase(salary) : '';
}
