import { ADVANCED_QUESTIONS, LESSONS, NODES_BY_ID } from '../../data/curriculum_core.js';
import { formatPomo, theoryAudioPlayer } from '../core/audio.js';
import { ICONS, PYODIDE_VERSION } from '../core/constants.js';
import { renderTrustedHtml } from '../core/html.js';
import { localSaveState, saveState } from '../core/persistence.js';
import { IDE_TASKS_BY_ID, pyodidePromise, set_pyodidePromise } from '../core/py_runtime.js';
import { runtimeCache } from '../core/runtime_cache.js';
import { logRuntimeWarning } from '../core/safe_runtime.js';
import { ensureExtendedState } from '../core/state_sanitize.js';
import { cardsHubState, lessonState, mockInterviewState, pomoState, state, techInterviewState } from '../core/store.js';
import { applyThemeIcon, isLightThemeActive } from '../core/theme.js';
import { collectDueCardsQueue } from '../domain/srs.js';
import { loadTechInterviewState, saveTechInterviewState } from '../domain/tech_interview_srs.js';
import { ensureTracksLoaded, isTrackLoaded, resolveRequiredTracksForRoute } from '../domain/track_loader.js';
import { getTrackForSkill, pluralizeRu, resolveSkillOrUnit } from '../domain/tracks.js';
import { renderNav } from '../ui/navigation.js';
import { viewMockInterview, viewModuleBoss } from './boss_and_mock.js';
import { selectPracticeTask, viewCardsHub, viewSrsToday } from './cards_hub.js';
import { viewDashboard } from './dashboard.js';
import { viewDiagnostic } from './diagnostic_view.js';
import { viewLesson } from './lesson_view.js';
import { viewPathSerpentine } from './path_serpentine.js';
import { viewPracticeHub, viewPracticeReview } from './practice_hub.js';
import { viewProPath } from './pro_path.js';
import { viewPythonMastery } from './python_mastery.js';
import { viewPythonSkill } from './python_skill.js';
import { viewSandbox } from './sandbox.js';
import { viewDocsHub } from './settings_and_search.js';
import { viewMap, viewTopic } from './skill_matrix.js';
import { viewPythonUnitTest } from './unit_test.js';

export function setTheme(mode) {
  const prevTheme = document.documentElement.getAttribute('data-theme') || null;
  if (mode) {
    document.documentElement.setAttribute('data-theme', mode);

    document.documentElement.classList.toggle('theme-light', mode === 'light');

    document.documentElement.classList.toggle('theme-dark', mode === 'dark');

    state.theme = mode;
  } else {
    document.documentElement.removeAttribute('data-theme');

    document.documentElement.classList.remove('theme-light', 'theme-dark');

    state.theme = null;
  }

  saveState(state);

  applyThemeIcon();

  const nextTheme = mode || null;
  const viewRoot = document.getElementById('view-root');
  if (prevTheme !== nextTheme && viewRoot && viewRoot.children.length > 0) {
    const rt = currentRoute();
    const safeFullRerender =
      rt === '/' || rt === '/dashboard' || rt === '/path' || rt === '/pro' || rt === '/map' || rt === '/docs';
    if (safeFullRerender) {
      const sy = window.scrollY;
      render();
      if (sy) window.scrollTo(0, sy);
    } else {
      const isLt = isLightThemeActive ? isLightThemeActive() : nextTheme === 'light';
      document.querySelectorAll('.fc-q-sub').forEach(function (el) {
        el.style.color = isLt ? '#5b21b6' : '#a7f3d0';
      });
      document.querySelectorAll('.fc-divider').forEach(function (el) {
        el.style.background =
          'linear-gradient(90deg, transparent, ' +
          (isLt ? 'rgba(124,58,237,0.38)' : 'rgba(52,211,153,0.45)') +
          ', transparent)';
      });
      document.querySelectorAll('#srs-card-answer.fc-a-mastery').forEach(function (el) {
        el.style.color = isLt ? '#0f172a' : '#f8fafc';
      });
    }
  }
}

export function markActiveNav(route) {
  const isSrsRoot = route === '/srs' || route === '/interval' || (route && route.startsWith('/srs?'));
  const isSrsChild =
    route === '/cards' ||
    route === '/notes-review' ||
    route === '/practice-review' ||
    (route &&
      (route.startsWith('/cards') || route.startsWith('/notes-review') || route.startsWith('/practice-review')));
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

/* ================= VIEWS ================= */

export function renderDashboardMasteryWidgetHTML() {
  return '';
}

export function diagOfferHTML() {
  return `

    <div class="container">

      <a href="#/map" class="back-link">${ICONS.chevronLeft} К карте навыков</a>

      <div class="topic-badge">Диагностика · развилка</div>

      <h1 class="u-mb-12">Основная часть готова</h1>

      <p>Можно сразу увидеть результат. А можно пройти ещё ${ADVANCED_QUESTIONS.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>

      <div class="u-flex u-gap-10 u-wrap u-mt-18">

        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>

        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>

      </div>

    </div>`;
}

export function lessonBackLink() {
  const l = LESSONS[lessonState.lessonId];

  return `<a href="#/topic/${l.nodeId}" class="back-link">${ICONS.chevronLeft} К теме «${NODES_BY_ID[l.nodeId].title}»</a>`;
}

export function lessonStageSequence(l) {
  const seq = ['practice', 'task'];

  if (l.practice2) seq.push('practice2');

  if (l.task2) seq.push('task2');

  if (l.debug) seq.push('debug');

  return seq;
}

/* ================= ROUTER ================= */

export function currentRoute() {
  const h = location.hash.replace(/^#/, '') || '/';

  return h;
}

export function getPyodide() {
  if (!pyodidePromise) {
    set_pyodidePromise(
      new Promise(function (resolve, reject) {
        const s = document.createElement('script');

        s.src = 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VERSION + '/full/pyodide.js';

        s.onload = function () {
          window
            .loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VERSION + '/full/' })

            .then(resolve, reject);
        };

        s.onerror = function () {
          reject(new Error('cdn-load-failed'));
        };

        document.head.appendChild(s);
      })
    );
  }

  return pyodidePromise;
}

// Override render() to handle all routes (#/python, #/web, #/backend, #/algorithms, #/databases, #/architecture, #/infra, #/<track>/boss, #/mock, #/cards, #/practice, #/docs, #/map, #/sandbox, #/diagnostic)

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

function renderTrackRoute(route, root) {
  const m = route.match(/^\/([a-z]+)(?:\/(boss|skill|unittest)(?:\/(.+))?)?$/);
  if (!m) return null;
  const trackKey = TRACK_ROUTE_PREFIXES[m[1]];
  if (!trackKey) return null;
  const sub = m[2];
  const param = m[3];
  if (!sub) {
    renderTrustedHtml(root, viewPythonMastery(trackKey));
    return `/${trackKey}`;
  }
  if (sub === 'boss' && !param) {
    renderTrustedHtml(root, trackKey === 'hr' ? viewPythonMastery('hr') : viewModuleBoss(trackKey));
    return `/${trackKey}`;
  }
  if (sub === 'skill' && param) {
    renderTrustedHtml(root, viewPythonSkill(param));
    return trackKey === 'hr' || trackKey === 'python' ? getTrackForSkill(param).routePrefix : `/${trackKey}`;
  }
  if (sub === 'unittest' && param) {
    renderTrustedHtml(root, viewPythonUnitTest(param, trackKey));
    return `/${trackKey}`;
  }
  return null;
}

function renderCardsOrNotesRoute(route, root) {
  const matchTab = route.match(/[?&]tab=(notes|cards)/);
  if (matchTab) {
    cardsHubState.hubTab = matchTab[1];
  } else if (route === '/notes-review' || route.indexOf('/notes-review?') === 0) {
    cardsHubState.hubTab = 'notes';
  } else {
    cardsHubState.hubTab = 'cards';
  }
  if (cardsHubState.hubTab !== 'notes' && cardsHubState.dueMode !== false) {
    cardsHubState.dueMode = true;
  }
  try {
    renderTrustedHtml(root, viewCardsHub());
  } catch (renderCardsErr) {
    console.error('viewCardsHub render error:', renderCardsErr);
    cardsHubState.dueMode = true;
    cardsHubState.dueQueue = collectDueCardsQueue();
    try {
      renderTrustedHtml(root, viewCardsHub());
    } catch (_secondErr) {
      renderTrustedHtml(
        root,
        `<div class="container cards-hub-container" style="padding:40px 20px;text-align:center;color:var(--ink);">
          <h2 style="font-size:1.4rem;font-weight:700;margin-bottom:12px;">Очередь повторений обновляется</h2>
          <p style="color:var(--ink-muted);margin-bottom:20px;">Сессия памяти была перезапущена для синхронизации с базой знаний.</p>
          <a href="#/cards" data-ui-click="reload-page" class="btn-cta-dominant btn-glass-emerald btn-style-glass" style="padding:12px 24px;text-decoration:none;display:inline-flex;">Обновить экран ➔</a>
        </div>`
      );
    }
  }
  return cardsHubState.hubTab === 'notes' ? '/notes-review' : '/cards';
}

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
  renderTrustedHtml(root, viewMockInterview());
  return route === '/mock/tech' || (route === '/mock' && tiSt && tiSt.activeMode === 'tech')
    ? '/mock/tech'
    : '/mock/hr';
}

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

function bindPathScrollControls(activeNode) {
  const jumpBtn = document.getElementById('path-jump-btn');
  if (!jumpBtn || !activeNode) return;
  const updateJumpBtn = () => {
    const rect = activeNode.getBoundingClientRect();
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
    const railBtns = document.querySelectorAll('.pfc-rail-btn');
    if (!railBtns.length) return;
    const viewMid = window.innerHeight / 2;
    let currentActiveChap = 1;
    railBtns.forEach((btn) => {
      const startIdx = parseInt(btn.getAttribute('data-jump-chapter'), 10);
      const node = document.querySelector(`.hex-3d-node[data-node-idx="${startIdx}"]`);
      if (node && node.getBoundingClientRect().top <= viewMid + 150) {
        currentActiveChap = parseInt(btn.getAttribute('data-chapter-num'), 10);
      }
    });
    railBtns.forEach((btn) => {
      btn.classList.toggle(
        'is-scroll-active',
        parseInt(btn.getAttribute('data-chapter-num'), 10) === currentActiveChap
      );
    });
  };
  if (!runtimeCache.pathJumpScrollBound) {
    runtimeCache.pathJumpScrollBound = true;
    window.addEventListener(
      'scroll',
      () => {
        updateJumpBtn();
        updateRailActive();
      },
      { passive: true }
    );
  }
  updateJumpBtn();
  updateRailActive();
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

function renderResolvedSkillOrFallback(idOrUid, root) {
  const resolved = resolveSkillOrUnit(idOrUid);
  if (resolved) {
    renderTrustedHtml(root, viewPythonSkill(resolved.id));
    const tr = getTrackForSkill(resolved.id);
    return tr ? tr.routePrefix : '/map';
  }
  renderTrustedHtml(root, viewDashboard());
  return '/';
}

function dispatchRouteView(route, root) {
  if (route === '/' || route === '/dashboard') {
    renderTrustedHtml(root, viewDashboard());
    return '/';
  }
  const trackNav = renderTrackRoute(route, root);
  if (trackNav) return trackNav;

  if (route === '/mock' || route === '/mock/hr' || route === '/mock/tech' || route === '/interview-sim') {
    return renderMockRoute(route, root);
  }
  if (route === '/srs' || route.indexOf('/srs?') === 0 || route === '/interval') {
    renderTrustedHtml(root, viewSrsToday());
    return '/srs';
  }
  if (route === '/practice-review' || route.indexOf('/practice-review?') === 0) {
    renderTrustedHtml(root, viewPracticeReview());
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
    renderTrustedHtml(root, viewPracticeHub());
    return '/practice';
  }
  if (route === '/docs' || route === '/reference') {
    renderTrustedHtml(root, viewDocsHub());
    return '/docs';
  }
  if (route === '/path') {
    document.body.classList.add('is-path-route');
    renderTrustedHtml(root, state.pathViewMode === 'pro' ? viewProPath() : viewPathSerpentine());
    syncPathPostRender();
    return '/path';
  }
  if (route === '/map' || route === '/matrix' || route === '/skills') {
    document.body.classList.remove('path-scrolled');
    renderTrustedHtml(root, viewMap());
    return '/map';
  }
  if (route === '/sandbox') {
    renderTrustedHtml(root, viewSandbox());
    return route;
  }
  if (route === '/diagnostic' || route === '/lesson/quiz') {
    renderTrustedHtml(root, viewDiagnostic());
    return '/';
  }
  if (route.indexOf('/skill/') === 0) return renderResolvedSkillOrFallback(route.slice(7), root);
  if (route.indexOf('/unit/') === 0) return renderResolvedSkillOrFallback(route.slice(6), root);
  if (route.indexOf('/topic/') === 0) {
    renderTrustedHtml(root, viewTopic(route.slice(7)));
    return '/';
  }
  if (route.indexOf('/lesson/') === 0) {
    const lid = route.slice(8);
    if (LESSONS[lid]) {
      renderTrustedHtml(root, viewLesson(lid));
      return '/map';
    }
    const resolved = resolveSkillOrUnit(lid);
    if (resolved) {
      renderTrustedHtml(root, viewPythonSkill(resolved.id));
      const tr = getTrackForSkill(resolved.id);
      return tr ? tr.routePrefix : '/map';
    }
    renderTrustedHtml(root, viewLesson(lid));
    return '/';
  }
  const mTrackLesson = route.match(
    /^\/(?:hr|python|web|backend|algorithms|databases|architecture|infra|infrastructure)\/(?:lesson|unit)\/(.+)$/
  );
  if (mTrackLesson) return renderResolvedSkillOrFallback(mTrackLesson[1], root);

  renderTrustedHtml(root, viewDashboard());
  return '/';
}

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
  if (snd1) snd1.textContent = state.streak;
  const snm1 = document.getElementById('streak-num-m');
  if (snm1) snm1.textContent = state.streak;
  const sbStreakEl2 = document.getElementById('streak-num-sidebar');
  if (sbStreakEl2) sbStreakEl2.textContent = state.streak;
  const swEl = document.getElementById('streak-word-d');
  if (swEl) swEl.textContent = pluralizeRu(state.streak, 'день', 'дня', 'дней') + ' подряд';
  const tpEl = document.getElementById('topbar-pomo-time');
  if (tpEl) tpEl.textContent = formatPomo(pomoState.secondsLeft);
  const spEl = document.getElementById('sidebar-pomo-time');
  if (spEl) spEl.textContent = formatPomo(pomoState.secondsLeft);
  const tsBtn = document.getElementById('topbar-sound-btn');
  if (tsBtn) tsBtn.textContent = state.soundEnabled ? '🔊' : '🔇';
}

export function render(renderOpts) {
  const skipTrackGate = Boolean(renderOpts && renderOpts.skipTrackGate);
  const preRoute = currentRoute();
  if (!skipTrackGate && globalThis.fetch) {
    const missingTracks = resolveRequiredTracksForRoute(preRoute).filter((tid) => !isTrackLoaded(tid));
    if (missingTracks.length > 0) {
      const seq = (Number(runtimeCache.trackRouteLoadSeq) || 0) + 1;
      runtimeCache.trackRouteLoadSeq = seq;
      ensureTracksLoaded(missingTracks)
        .then((ok) => {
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
    if (route && state.lastRoute !== route) {
      state.lastRoute = route;
      localSaveState(state);
    }

    const root = document.getElementById('view-root');
    const isSprintFocus = route.indexOf('/skill/') !== -1 || route.indexOf('/lesson/') === 0;
    const isInteractiveRoute =
      ['/cards', '/notes-review', '/practice-review', '/practice', '/mock', '/interview-sim', '/sandbox'].some(
        (p) => route === p || route.indexOf(p + '?') === 0
      ) || route.indexOf('/boss') !== -1;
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

export {
  cleanMatrixSkillTitle,
  firstOpenNode,
  getMatrixDomainTitle,
  getMatrixFilteredSkills,
  getMatrixGroups,
  getMatrixSkillHref,
  getMatrixSkillStatus,
  getMatrixTodayKey,
  isSkillSrsDue,
  renderMatrixHeatBodyHTML,
  renderMatrixSkillRowsHTML,
  stageProgress,
  updateMatrixSkillsSectionDOM,
} from './matrix_helpers.js';
