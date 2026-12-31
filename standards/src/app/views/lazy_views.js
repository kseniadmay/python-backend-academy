/**
 * Ленивый реестр маршрутных JS-чанков (code-splitting через esbuild --splitting).
 * В тонком режиме чанки загружаются по запросу маршрута, в --standalone инлайнятся в IIFE.
 */
import { emitRouteBundleLoaded, requestRender } from '../core/app_bus.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { state } from '../core/store.js';

/** @type {Record<string, any>} */
const _loadedBundles = Object.create(null);

/** @type {Record<string, Promise<boolean>>} */
const _inFlightBundles = Object.create(null);

/** @type {Record<string, () => Promise<any>>} */
const BUNDLE_LOADERS = {
  interview: () => import('./lazy_interview_suite.js'),
  secondary: () => import('./lazy_secondary_views.js'),
  learning: () => import('./lazy_learning_views.js'),
  srs: () => import('./lazy_srs_views.js'),
};

/** @param {Record<string, any>} bundlesMap */
export function preloadLazyViewBundlesSync(bundlesMap) {
  if (!bundlesMap || typeof bundlesMap !== 'object') return;
  Object.keys(bundlesMap).forEach((k) => {
    if (bundlesMap[k]) _loadedBundles[k] = bundlesMap[k];
  });
}

/** @param {string} bundleId */
export function isViewBundleLoaded(bundleId) {
  return Boolean(_loadedBundles[bundleId]);
}

/** @param {string} bundleId */
export function getLoadedViewBundle(bundleId) {
  return _loadedBundles[bundleId] || null;
}

/** @param {string} bundleId */
export function ensureViewBundleLoaded(bundleId) {
  if (!bundleId || !BUNDLE_LOADERS[bundleId]) return Promise.resolve(true);
  if (_loadedBundles[bundleId]) return Promise.resolve(true);
  const existing = _inFlightBundles[bundleId];
  if (existing !== undefined) return existing;
  const promise = BUNDLE_LOADERS[bundleId]()
    .then((mod) => {
      _loadedBundles[bundleId] = mod;
      return emitRouteBundleLoaded(bundleId).then(() => true);
    })
    .catch((err) => {
      logRuntimeWarning(`views/lazy_views:${bundleId}`, err);
      return false;
    })
    .finally(() => {
      delete _inFlightBundles[bundleId];
    });
  _inFlightBundles[bundleId] = promise;
  return promise;
}

/** @param {string[]} bundleIds */
export function ensureViewBundlesLoaded(bundleIds) {
  const unique = Array.from(new Set((bundleIds || []).filter((id) => Boolean(id && BUNDLE_LOADERS[id]))));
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
  return mod && mod.renderEventsModalHTML ? mod.renderEventsModalHTML() : '';
}

/** @param {string} theoryKey */
export function renderLazyTechTheoryReviewDockHTML(theoryKey) {
  const mod = _loadedBundles.interview;
  return mod && mod.buildTechTheoryReviewDockHTML ? mod.buildTechTheoryReviewDockHTML(theoryKey) : '';
}

/** @param {any} salary */
export function renderLazyHrOfferTaxBreakdownHTML(salary) {
  const mod = _loadedBundles.interview;
  return mod && mod.buildHrOfferTaxBreakdownHTML ? mod.buildHrOfferTaxBreakdownHTML(salary) : '';
}

export function runLazySandbox() {
  const mod = _loadedBundles.secondary;
  if (mod && mod.runSandbox) return mod.runSandbox();
  return ensureViewBundleLoaded('secondary').then(() => {
    const loaded = _loadedBundles.secondary;
    if (loaded && loaded.runSandbox) return loaded.runSandbox();
    return undefined;
  });
}

/** @param {any[]} args */
export function renderLazyProPath(...args) {
  const mod = _loadedBundles.secondary;
  if (mod && mod.viewProPath) return mod.viewProPath(...args);
  ensureViewBundleLoaded('secondary').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

/** @param {any[]} args */
export function renderLazyPathSerpentine(...args) {
  const mod = _loadedBundles.learning;
  if (mod && mod.viewPathSerpentine) return mod.viewPathSerpentine(...args);
  ensureViewBundleLoaded('learning').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

/** @param {any[]} args */
export function renderLazyPythonSkill(...args) {
  const mod = _loadedBundles.learning;
  if (mod && mod.viewPythonSkill) return mod.viewPythonSkill(...args);
  ensureViewBundleLoaded('learning').then((ok) => {
    if (ok) requestRender();
  });
  return '';
}

export function callLazyCheckHorizonBeacon() {
  const mod = _loadedBundles.learning;
  if (mod && mod.checkHorizonBeacon) mod.checkHorizonBeacon();
}

export function callLazyCloseSilkSheet() {
  const mod = _loadedBundles.learning;
  if (mod && mod.closeSilkSheet) mod.closeSilkSheet();
}

export function callLazyCloseIdeNoteModal() {
  const mod = _loadedBundles.learning || _loadedBundles.secondary || _loadedBundles.interview;
  if (mod && mod.closeIdeNoteModal) {
    mod.closeIdeNoteModal();
    return;
  }
  document.getElementById('ti-cheat-backdrop')?.remove();
  document.getElementById('ide-note-modal')?.remove();
}

/**
 * @param {string} actionName
 * @param {any[]} args
 */
export function callLazyMatrixAction(actionName, ...args) {
  const mod = _loadedBundles.secondary;
  if (mod && mod[actionName]) return mod[actionName](...args);
  return undefined;
}

export function callLazyGetMockCandidateTasks() {
  const mod = _loadedBundles.interview;
  return mod && mod.getMockCandidateTasks ? mod.getMockCandidateTasks() : [];
}

/** @param {boolean} [onlyDue] */
export function callLazyGetTechInterviewPoolCards(onlyDue) {
  const mod = _loadedBundles.interview;
  return mod && mod.getTechInterviewPoolCards ? mod.getTechInterviewPoolCards(onlyDue) : [];
}

/** @param {any} salary */
export function callLazyGetHrOfferSalaryPhrase(salary) {
  const mod = _loadedBundles.interview;
  return mod && mod.getHrOfferSalaryPhrase ? mod.getHrOfferSalaryPhrase(salary) : '';
}
