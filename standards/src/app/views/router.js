import { LESSONS } from '../../data/chunks_bridge.js';
import { currentRoute, registerRenderer } from '../core/app_bus.js';
import { formatPomo, theoryAudioPlayer } from '../core/audio.js';
import { html, renderHtml } from '../core/html.js';
import { localSaveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID, preloadPythonRuntimeForRoute } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, mockInterviewState, pomoState, state, techInterviewState } from '../core/store.js';
import { selectPracticeTask } from '../domain/editor_drafts.js';
import { collectDueCardsQueue } from '../domain/srs.js';
import { loadTechInterviewState, saveTechInterviewState } from '../domain/tech_interview_srs.js';
import {
  ensureChunksLoaded,
  ensureTracksLoaded,
  isChunkLoaded,
  isTrackLoaded,
  resolveRequiredChunksForRoute,
  resolveRequiredTracksForRoute,
} from '../domain/track_loader.js';
import { getTrackForSkill, resolveSkillOrUnit } from '../domain/tracks.js';
import { pluralizeRu } from '../domain/tracks_utils.js';
import { activateModalFocusTrap } from '../ui/modal_focus.js';
import { renderNav } from '../ui/navigation.js';
import { viewDashboard } from './dashboard.js';
import {
  ensureViewBundlesLoaded,
  getLoadedViewBundle,
  isViewBundleLoaded,
  resolveRequiredViewBundlesForRoute,
} from './lazy_views.js';

/** @param {string | null} route */
function markActiveNav(route) {
  const isSrsRoot = Boolean(route === '/srs' || route === '/interval' || (route && route.startsWith('/srs?')));
  const isSrsChild = Boolean(
    route === '/cards' ||
      route === '/notes-review' ||
      route === '/practice-review' ||
      (route &&
        (route.startsWith('/cards') || route.startsWith('/notes-review') || route.startsWith('/practice-review')))
  );
  const isSrs = isSrsRoot || isSrsChild;
  document.querySelectorAll('[data-route]').forEach((el) => {
    const r = el.getAttribute('data-route');
    if (el.classList.contains('tabbar__item') && r === '/srs') {
      el.classList.toggle('active', isSrs);
    } else if ((el.classList.contains('navlink') || el.classList.contains('drawer-nav-link')) && r === '/srs') {
      el.classList.toggle('active', isSrsRoot);
      el.classList.toggle('has-active-child', isSrsChild);
    } else {
      el.classList.toggle('active', r === route);
    }
  });
}

/* ================= ROUTER ================= */

// Override render() to handle all routes (#/python, #/web, #/backend, #/algorithms, #/databases, #/architecture, #/infra, #/<track>/boss, #/mock, #/cards, #/practice, #/docs, #/map, #/sandbox, #/diagnostic)

/** @type {Record<string, string>} */
const TRACK_ROUTE_PREFIXES = {
  hr: 'hr',
  python: 'python',
  web: 'web',
  backend: 'backend',
  algorithms: 'algorithms',
  databases: 'databases',
  architecture: 'architecture',
  infra: 'infra',
  infrastructure: 'infra',
};

/**
 * @param {string} route
 * @param {any} root
 */
function renderTrackRoute(route, root) {
  const m = route.match(/^\/([a-z]+)(?:\/(boss|skill|unittest)(?:\/(.+))?)?$/);
  if (!m) return null;
  const trackKey = TRACK_ROUTE_PREFIXES[m[1]];
  if (!trackKey) return null;
  const sub = m[2];
  const param = m[3];
  const learningMod = getLoadedViewBundle('learning');
  if (!sub) {
    renderHtml(root, learningMod ? learningMod.viewPythonMastery(trackKey) : '');
    return `/${trackKey}`;
  }
  if (sub === 'boss' && !param) {
    const interviewMod = getLoadedViewBundle('interview');
    renderHtml(
      root,
      trackKey === 'hr' || !interviewMod
        ? learningMod
          ? learningMod.viewPythonMastery(trackKey)
          : ''
        : interviewMod.viewModuleBoss(trackKey)
    );
    return `/${trackKey}`;
  }
  if (sub === 'skill' && param) {
    renderHtml(root, learningMod ? learningMod.viewPythonSkill(param) : '');
    return trackKey === 'hr' || trackKey === 'python' ? getTrackForSkill(param).routePrefix : `/${trackKey}`;
  }
  if (sub === 'unittest' && param) {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewPythonUnitTest(param, trackKey) : '');
    return `/${trackKey}`;
  }
  return null;
}

/**
 * @param {string} route
 * @param {any} root
 */
function renderCardsOrNotesRoute(route, root) {
  const matchTab = route.match(/[?&]tab=(notes|cards)/);
  if (matchTab) {
    cardsHubState.hubTab = matchTab[1] === 'notes' ? 'notes' : 'cards';
  } else if (route === '/notes-review' || route.indexOf('/notes-review?') === 0) {
    cardsHubState.hubTab = 'notes';
  } else {
    cardsHubState.hubTab = 'cards';
  }
  if (cardsHubState.hubTab !== 'notes' && cardsHubState.dueMode !== false) {
    cardsHubState.dueMode = true;
  }
  const srsMod = getLoadedViewBundle('srs');
  try {
    renderHtml(root, srsMod ? srsMod.viewCardsHub() : '');
  } catch (renderCardsErr) {
    console.error('viewCardsHub render error:', renderCardsErr);
    cardsHubState.dueMode = true;
    cardsHubState.dueQueue = collectDueCardsQueue();
    try {
      renderHtml(root, srsMod ? srsMod.viewCardsHub() : '');
    } catch (_secondErr) {
      renderHtml(
        root,
        html`<div class="container cards-hub-container router-err-box">
          <h2 class="router-err-title">Очередь повторений обновляется</h2>
          <p class="router-err-sub">Сессия памяти была перезапущена для синхронизации с базой знаний.</p>
          <a href="#/cards" data-ui-click="reload-page" class="btn-cta-dominant btn-glass-emerald btn-style-glass router-err-cta">Обновить экран ➔</a>
        </div>`
      );
    }
  }
  return cardsHubState.hubTab === 'notes' ? '/notes-review' : '/cards';
}

/** @param {string} route */
export function isMockRoutePath(route) {
  const r = String(route || '');
  return r === '/mock' || r.startsWith('/mock/') || r.startsWith('/mock?') || r === '/interview-sim';
}

/**
 * @param {string} route
 * @param {any} root
 */
function renderMockRoute(route, root) {
  const tiSt = techInterviewState || loadTechInterviewState();
  if (route === '/mock/tech' && tiSt && tiSt.activeMode !== 'tech') {
    tiSt.activeMode = 'tech';
    saveTechInterviewState();
    if (mockInterviewState) mockInterviewState.tab = 'hr';
  } else if (route === '/mock/hr' && tiSt && tiSt.activeMode !== 'hr') {
    tiSt.activeMode = 'hr';
    saveTechInterviewState();
    if (mockInterviewState) mockInterviewState.tab = 'hr';
  }
  const interviewMod = getLoadedViewBundle('interview');
  renderHtml(root, interviewMod ? interviewMod.viewMockInterview() : '');
  return route === '/mock/tech' || (route === '/mock' && tiSt && tiSt.activeMode === 'tech')
    ? '/mock/tech'
    : '/mock/hr';
}

/** @param {Element | null} activeNode */
function positionPathPopover(activeNode) {
  const popover = document.getElementById('path-anchored-popover');
  if (!popover || !activeNode || window.innerWidth > 640) return;
  const parent = popover.offsetParent || popover.parentElement;
  if (!parent) return;
  const pRect = parent.getBoundingClientRect();
  const nRect = activeNode.getBoundingClientRect();
  const cy = nRect.top - pRect.top;
  const popoverH = popover.offsetHeight || 185;
  const arrow = document.getElementById('popover-arrow');
  if (cy > popoverH + 50) {
    popover.style.top = `${Math.round(cy - popoverH - 24)}px`;
    if (arrow) arrow.className = 'path-popover-arrow path-popover-arrow--down';
  } else {
    popover.style.top = `${Math.round(cy + nRect.height + 24)}px`;
    if (arrow) arrow.className = 'path-popover-arrow path-popover-arrow--up';
  }
}

/** @param {Element | null} activeNode */
function bindPathScrollControls(activeNode) {
  const updateJumpBtn = () => {
    if (currentRoute() !== '/path') {
      document.body.classList.remove('path-scrolled');
      return;
    }
    const jumpBtn = document.getElementById('path-jump-btn');
    const curNode = document.querySelector('.hex-node--active');
    if (!jumpBtn || !curNode) return;
    const rect = curNode.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const isVisible = rect.top >= 60 && rect.bottom <= vh - 60;
    document.body.classList.toggle('path-scrolled', window.scrollY > 30);
    if (isVisible) {
      jumpBtn.classList.add('is-hidden');
      return;
    }
    jumpBtn.classList.remove('is-hidden');
    const isAbove = rect.top < 60;
    jumpBtn.classList.toggle('path-jump-btn--up', isAbove);
    jumpBtn.title = isAbove ? 'Вернуться к текущему уроку (вверх)' : 'Перейти к текущему уроку (вниз)';
  };
  const updateRailActive = () => {
    if (currentRoute() !== '/path') return;
    const railBtns = document.querySelectorAll('.pfc-rail-btn');
    if (!railBtns.length) return;
    const viewMid = window.innerHeight / 2;
    let currentActiveChap = 1;
    railBtns.forEach((btn) => {
      const startIdx = parseInt(btn.getAttribute('data-jump-chapter') || '', 10);
      const node = document.querySelector(`.hex-tactile-node[data-node-idx="${startIdx}"]`);
      if (node && node.getBoundingClientRect().top <= viewMid + 150) {
        currentActiveChap = parseInt(btn.getAttribute('data-chapter-num') || '1', 10);
      }
    });
    railBtns.forEach((btn) => {
      btn.classList.toggle(
        'is-scroll-active',
        parseInt(btn.getAttribute('data-chapter-num') || '0', 10) === currentActiveChap
      );
    });
  };
  if (!runtimeCache.pathJumpScrollBound) {
    runtimeCache.pathJumpScrollBound = true;
    window.addEventListener(
      'scroll',
      () => {
        if (currentRoute() !== '/path') {
          document.body.classList.remove('path-scrolled');
          return;
        }
        updateJumpBtn();
        updateRailActive();
      },
      { passive: true }
    );
  }
  if (activeNode) {
    updateJumpBtn();
    updateRailActive();
  }
}

function syncPathPostRender() {
  try {
    const activeNode = document.querySelector('.hex-node--active');
    positionPathPopover(activeNode);
    if (activeNode && activeNode.scrollIntoView) {
      const r = activeNode.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (r.top < 110 || r.bottom > vh - 90) {
        const isBootOrReduced =
          Boolean(runtimeCache.isInitialBootRender) ||
          Boolean(document.documentElement && document.documentElement.classList.contains('is-booting')) ||
          (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        activeNode.scrollIntoView({ behavior: isBootOrReduced ? 'instant' : 'smooth', block: 'nearest' });
      }
    }
    bindPathScrollControls(activeNode);
  } catch (err) {
    logRuntimeWarning('views/router', err);
  }
}

/**
 * @param {string} idOrUid
 * @param {any} root
 */
function renderResolvedSkillOrFallback(idOrUid, root) {
  const resolved = resolveSkillOrUnit(idOrUid);
  if (resolved) {
    const learningMod = getLoadedViewBundle('learning');
    renderHtml(root, learningMod ? learningMod.viewPythonSkill(resolved.id) : '');
    const tr = getTrackForSkill(resolved.id);
    return tr ? tr.routePrefix : '/map';
  }
  renderHtml(root, viewDashboard());
  return '/';
}

/**
 * @param {string} route
 * @param {any} root
 */
function dispatchRouteView(route, root) {
  if (route === '/' || route === '/dashboard') {
    renderHtml(root, viewDashboard());
    return '/';
  }
  const trackNav = renderTrackRoute(route, root);
  if (trackNav) return trackNav;

  if (route === '/mock' || route === '/mock/hr' || route === '/mock/tech' || route === '/interview-sim') {
    return renderMockRoute(route, root);
  }
  if (route === '/srs' || route.indexOf('/srs?') === 0 || route === '/interval') {
    const srsMod = getLoadedViewBundle('srs');
    renderHtml(root, srsMod ? srsMod.viewSrsToday() : '');
    return '/srs';
  }
  if (route === '/practice-review' || route.indexOf('/practice-review?') === 0) {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewPracticeReview() : '');
    return '/practice-review';
  }
  if (
    route === '/cards' ||
    route.indexOf('/cards?') === 0 ||
    route === '/notes-review' ||
    route.indexOf('/notes-review?') === 0
  ) {
    return renderCardsOrNotesRoute(route, root);
  }
  if (route === '/practice' || route.indexOf('/practice?') === 0) {
    const match = route.match(/[?&]task=(\d+)/);
    if (match) {
      const tid = parseInt(match[1], 10);
      if (IDE_TASKS_BY_ID[tid]) selectPracticeTask(tid);
    }
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewPracticeHub() : '');
    return '/practice';
  }
  if (route === '/docs' || route === '/reference') {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewDocsHub() : '');
    return '/docs';
  }
  if (route === '/path') {
    document.body.classList.add('is-path-route');
    const secMod = getLoadedViewBundle('secondary');
    const learningMod = getLoadedViewBundle('learning');
    renderHtml(
      root,
      state.pathViewMode === 'pro' && secMod
        ? secMod.viewProPath()
        : learningMod
          ? learningMod.viewPathSerpentine()
          : ''
    );
    syncPathPostRender();
    return '/path';
  }
  if (route === '/map' || route === '/matrix' || route === '/skills') {
    document.body.classList.remove('path-scrolled');
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewMap() : '');
    return '/map';
  }
  if (route === '/sandbox') {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewSandbox() : '');
    return route;
  }
  if (route === '/diagnostic' || route === '/lesson/quiz') {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewDiagnostic() : '');
    return '/';
  }
  if (route.indexOf('/skill/') === 0) return renderResolvedSkillOrFallback(route.slice(7), root);
  if (route.indexOf('/unit/') === 0) return renderResolvedSkillOrFallback(route.slice(6), root);
  if (route.indexOf('/topic/') === 0) {
    const secMod = getLoadedViewBundle('secondary');
    renderHtml(root, secMod ? secMod.viewTopic(route.slice(7)) : '');
    return '/';
  }
  if (route.indexOf('/lesson/') === 0) {
    const lid = route.slice(8);
    const secMod = getLoadedViewBundle('secondary');
    if (LESSONS[lid]) {
      renderHtml(root, secMod ? secMod.viewLesson(lid) : '');
      return '/map';
    }
    const resolved = resolveSkillOrUnit(lid);
    if (resolved) {
      const learningMod = getLoadedViewBundle('learning');
      renderHtml(root, learningMod ? learningMod.viewPythonSkill(resolved.id) : '');
      const tr = getTrackForSkill(resolved.id);
      return tr ? tr.routePrefix : '/map';
    }
    renderHtml(root, secMod ? secMod.viewLesson(lid) : '');
    return '/';
  }
  const mTrackLesson = route.match(
    /^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)\/(?:lesson|unit)\/(.+)$/
  );
  if (mTrackLesson) return renderResolvedSkillOrFallback(mTrackLesson[1], root);

  renderHtml(root, viewDashboard());
  return '/';
}

/**
 * @param {boolean} isSprintFocus
 * @param {string} navRoute
 */
function syncPostRenderWidgets(isSprintFocus, navRoute) {
  markActiveNav(isSprintFocus ? null : navRoute);
  try {
    renderNav();
  } catch (err) {
    logRuntimeWarning('views/router', err);
  }
  try {
    const growTa = document.getElementById('skill-lab-scratchpad');
    if (growTa && !growTa.dataset.autogrow) {
      growTa.dataset.autogrow = '1';
      const fitTa = () => {
        growTa.style.height = 'auto';
        growTa.style.height = Math.max(112, growTa.scrollHeight + 2) + 'px';
      };
      fitTa();
      growTa.addEventListener('input', fitTa);
    }
  } catch (err) {
    logRuntimeWarning('views/router', err);
  }

  const snd1 = document.getElementById('streak-num-d');
  if (snd1) snd1.textContent = String(state.streak);
  const snm1 = document.getElementById('streak-num-m');
  if (snm1) snm1.textContent = String(state.streak);
  const sbStreakEl2 = document.getElementById('streak-num-sidebar');
  if (sbStreakEl2) sbStreakEl2.textContent = String(state.streak);
  const swEl = document.getElementById('streak-word-d');
  if (swEl) swEl.textContent = pluralizeRu(state.streak, 'день', 'дня', 'дней') + ' подряд';
  const tpEl = document.getElementById('topbar-pomo-time');
  if (tpEl) tpEl.textContent = formatPomo(pomoState.secondsLeft);
  const spEl = document.getElementById('sidebar-pomo-time');
  if (spEl) spEl.textContent = formatPomo(pomoState.secondsLeft);
  const tsBtn = document.getElementById('topbar-sound-btn');
  if (tsBtn) tsBtn.textContent = state.soundEnabled ? '🔊' : '🔇';
  const utStartBackdrop = document.querySelector('.ut-start-backdrop');
  if (utStartBackdrop) activateModalFocusTrap(utStartBackdrop);
}

/** @param {{ skipTrackGate?: boolean }} [renderOpts] */
export function render(renderOpts) {
  const skipTrackGate = Boolean(renderOpts && renderOpts.skipTrackGate);
  const preRoute = currentRoute();
  if (!skipTrackGate) {
    const missingTracks =
      'fetch' in globalThis ? resolveRequiredTracksForRoute(preRoute).filter((tid) => !isTrackLoaded(tid)) : [];
    const missingChunks =
      'fetch' in globalThis ? resolveRequiredChunksForRoute(preRoute).filter((cid) => !isChunkLoaded(cid)) : [];
    const missingViewBundles = resolveRequiredViewBundlesForRoute(preRoute).filter((bid) => !isViewBundleLoaded(bid));
    if (missingTracks.length > 0 || missingChunks.length > 0 || missingViewBundles.length > 0) {
      const seq = (Number(runtimeCache.trackRouteLoadSeq) || 0) + 1;
      runtimeCache.trackRouteLoadSeq = seq;
      Promise.all([
        ensureTracksLoaded(missingTracks),
        ensureChunksLoaded(missingChunks),
        ensureViewBundlesLoaded(missingViewBundles),
      ])
        .then(([tracksOk, chunksOk, viewsOk]) => {
          const ok = tracksOk && chunksOk && viewsOk;
          if (runtimeCache.trackRouteLoadSeq === seq && currentRoute() === preRoute) {
            render({ skipTrackGate: !ok });
          }
        })
        .catch((err) => {
          logRuntimeWarning('router:track-load', err);
          if (runtimeCache.trackRouteLoadSeq === seq && currentRoute() === preRoute) {
            render({ skipTrackGate: true });
          }
        });
      return;
    }
  }

  runtimeCache.renderPassDepth = (runtimeCache.renderPassDepth || 0) + 1;
  if (runtimeCache.renderPassDepth === 1) {
    runtimeCache.renderPassCache = {
      skills: Object.create(null),
      echelons: Object.create(null),
      decksDone: Object.create(null),
      heroData: null,
    };
  }

  try {
    if (theoryAudioPlayer && theoryAudioPlayer.isPlaying) theoryAudioPlayer.stop();
    ensureExtendedState();

    const route = currentRoute();
    preloadPythonRuntimeForRoute(route);
    if (route && state.lastRoute !== route) {
      state.lastRoute = route;
      localSaveState(state);
    }

    // Очистка фоновых Observer'ов и интервалов при уходе с маршрутов
    if (route !== '/path' && runtimeCache.proBeaconObs) {
      runtimeCache.proBeaconObs.disconnect?.();
      runtimeCache.proBeaconObs = null;
    }
    const isMockRoute = isMockRoutePath(route);
    if (!isMockRoute && mockInterviewState) {
      if (mockInterviewState.intervalId) {
        clearInterval(mockInterviewState.intervalId);
        mockInterviewState.intervalId = null;
        mockInterviewState.running = false;
      }
      if (mockInterviewState.pitchIntervalId) {
        clearInterval(mockInterviewState.pitchIntervalId);
        mockInterviewState.pitchIntervalId = null;
        mockInterviewState.pitchRunning = false;
      }
    }
    const isTechIntRoute =
      route === '/tech-interview' ||
      route.startsWith('/tech-interview') ||
      route.startsWith('/interview') ||
      route === '/mock/tech' ||
      route.startsWith('/mock/tech?');
    if (!isTechIntRoute && runtimeCache.tiTaskTimerInterval) {
      clearInterval(/** @type {any} */ (runtimeCache.tiTaskTimerInterval));
      runtimeCache.tiTaskTimerInterval = null;
    }

    const root = document.getElementById('view-root');
    const isSprintFocus =
      route.indexOf('/skill/') !== -1 ||
      route.indexOf('/lesson/') === 0 ||
      route.indexOf('/unit/') === 0 ||
      /^\/[^/]+\/lesson\//.test(route);
    const isInteractiveRoute =
      isMockRoute ||
      ['/cards', '/notes-review', '/practice-review', '/practice', '/sandbox'].some(
        (p) => route === p || route.indexOf(p + '?') === 0
      ) ||
      route.indexOf('/boss') !== -1;
    const isDashboardRoute = route === '/' || route === '/dashboard' || !route;

    try {
      document.body.classList.toggle('is-sprint-focus', isSprintFocus);
      document.body.classList.toggle('is-interactive-route', isInteractiveRoute);
      document.body.classList.toggle('is-dashboard-route', isDashboardRoute);
      document.body.classList.toggle('is-path-route', route === '/path');
    } catch (e) {
      logRuntimeWarning('views/router', e);
    }

    const navRoute = dispatchRouteView(route, root);
    syncPostRenderWidgets(isSprintFocus, navRoute);

    runtimeCache.lastRenderedHash = globalThis.location?.hash ? location.hash : '';
    runtimeCache.lastRenderedRev = runtimeCache.stateRevision || 0;
    runtimeCache.lastRenderedAt = Date.now();
  } finally {
    runtimeCache.renderPassDepth = Math.max(0, (runtimeCache.renderPassDepth || 1) - 1);
    if (runtimeCache.renderPassDepth === 0) runtimeCache.renderPassCache = null;
  }
}

registerRenderer(render);
