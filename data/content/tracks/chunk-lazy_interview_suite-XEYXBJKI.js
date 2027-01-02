import{a as Dt,b as St,c as we,d as xe,f as Se,g as Me,h as _t,j as He,k as Le,l as Ie}from"./chunk-chunk-KTXFWXM6.js";import{a as J,b as X,c as tt,e as lt}from"./chunk-chunk-JBHNZDXF.js";import{c as ge}from"./chunk-chunk-QD5LLGEY.js";import{c as ye,d as Nt}from"./chunk-chunk-66IOJ3RT.js";import{c as De,e as Y,f as fe}from"./chunk-chunk-3J7QEO5A.js";import{c as Tt}from"./chunk-chunk-WLTX3NON.js";import"./chunk-chunk-375NK3YG.js";import{A as q,b as j,d as ve,e as K,g as V,n as ot,o as wt,r as ke,s as xt,u as $e,z as Te}from"./chunk-chunk-XJTW5RDO.js";import{Ac as Xt,Be as ne,Fe as gt,Ge as Pt,He as ie,Je as oe,K as E,Ke as kt,L as Ut,Le as Bt,Me as le,N as Kt,Na as at,Oe as $t,P as O,Pe as ce,Q as bt,R as Q,S as Vt,Se as de,T as Wt,Te as ue,U as z,Ue as be,V as Ht,Ve as he,W as G,We as pe,X as Lt,Xe as me,a as ct,ba as D,fa as S,fe as Ct,g as dt,ge as te,ha as A,ib as rt,ie as ee,je as Rt,ke as nt,kf as yt,le as se,lf as U,m as l,me as it,nb as Z,ne as ae,o as W,oe as ft,p as Qt,pa as N,qa as a,qe as At,r as C,sc as Yt,se as F,tc as mt,u as ut,va as Gt,vb as Zt,vc as Jt,wa as ht,wd as vt,xa as pt,xe as re,yb as It}from"./chunk-chunk-MUAQCZXB.js";function Et(t){let e=t.ti||A.techInterview||F(),s=t.task,r=t.stage||null,i=it(s.id),c=at(s.id,s.initialCode||""),h=e._ideRunTaskId===s.id,u=h?e._ideRunStatus:null,n=h&&e._ideRunOutput||"",p=lt(s),o=h?Math.min(e._ideHintLevel||0,p.length):0,d=t.cheatStageId||r?.id||"",v=typeof t.cheatIdx=="number"&&t.cheatIdx>=0?t.cheatIdx:-1,f=!!(d&&v>=0&&r&&Array.isArray(r.cheatsheet)&&r.cheatsheet[v]),g=i||u==="pass",m=de(s,g);ue();let T=Math.round(m.budgetSec/60),b=!m.solved&&m.elapsedSec>=m.budgetSec,w=(m.solved?" is-solved":b?" is-over-budget":"")+(m.paused&&!m.solved?" is-paused":""),k=m.solved?"✓":m.paused?"▶":"⏱",H=m.solved?`Задача решена за ${Ct(m.elapsedSec)}`:m.paused?"Нажмите, чтобы продолжить таймер":`Ориентир самостоятельного решения: ${T} мин. Клик – пауза.`,y=b&&!m.nudgeDismissed?te(s.id,m.budgetSec,o<p.length,f):"",$=J({runStatus:u,runOutput:n,drawerTab:e._ideDrawerTab||"tests",drawerCollapsed:e._ideConsoleCollapsed,tabAttr:"data-ti-drawer-tab",toggleAttr:'data-ti-console-toggle="1"',dataAttr:'data-ti-drawer="1"',passExtraHTML:n?`<pre class="ttv-code-out">${l(n)}</pre>`:""}),L=X(p,o,{mode:"count",formatFn:st=>j?j(st):st}),R=t.nextBtnAttr||'data-ti-lesson-next="true"',_=t.nextBtnLabel||(g?"Следующая задача":"Пропустить"),x=String(s.desc||"").replace(/(<p[^>]*>\s*)?<strong>\s*Задание\s*:\s*<\/strong>\s*/i,"$1"),I=j(x),B=Y(s,I),M=St({itemKey:`task:${s.id}`,itemType:"task",taskId:s.id,extraClass:"ti-srs-rate-grid--ide"}),P=t.stageBadgeText?`<span class="u-fs-74 u-fw-700 u-muted">${l(t.stageBadgeText)}</span>`:"",et=`
    <button type="button" class="ti-ide-timer${w}" id="ti-ide-timer-btn" data-ti-timer-toggle="${s.id}" data-ti-timer-budget="${m.budgetSec}" title="${l(H)}" aria-label="Таймер бюджета задачи">
      <span class="ti-ide-timer__ico" id="ti-ide-timer-ico" aria-hidden="true">${k}</span>
      <span id="ti-ide-timer-elapsed">${Ct(m.elapsedSec)}</span>
      <span class="ti-ide-timer__sep">/</span>
      <span class="ti-ide-timer__budget">${T} мин</span>
    </button>`;return tt({stageBadgeHTML:P,isSolved:i,title:s.title,socraticHints:p,hintLevel:o,hintAttr:`data-ti-ide-hint="${s.id}"`,noteBtnAttr:f?`data-ti-open-cheat-modal="${l(d)}:${v}" data-ti-cheat-task-id="${s.id}"`:"",noteBtnTitle:"Открыть нужный параграф конспекта (можно двигать и закреплять)",descHTML:I,examplesHTML:B,leftExtraHTML:`<div id="ti-ide-budget-nudge-slot">${y}</div>`,hintsHTML:L,toolsExtraHTML:et,resetAttr:`data-ti-ide-reset="${s.id}"`,editorId:"ti-ide-editor",codeDraft:c,minHeight:260,drawerHTML:$,isPassed:g,passedTopHTML:M,runAttr:`data-ti-ide-run="${s.id}"`,runStatus:u,nextAttr:R,nextLabel:_})}function Ce(){let t=A.techInterview||F(),e=be(),s=e.filter(b=>b.solved).length,r=e.length-s,i=e.length>0?Math.round(s/e.length*100):0,c=Math.max(8,Math.min(100,i)),h=yt(i),u=t.tasksFilter||"all",n=!!t._tasksFiltersOpen,p=u!=="all",o=he(t),d=o.find(b=>b.taskId===t.activeTaskId)||o.find(b=>!b.solved)||o[0]||e[0]||null;d&&(t.activeTaskId=d.taskId);let v=`
    <header class="srs-unified-header-bar ttv-top-bar">
      <div class="srs-hdr-left">
        <span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Задачи техсобеса</span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a srs-hdr-counter" title="Решено: ${s} из ${e.length} (${i}%)">
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${s}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${e.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${n||p?"is-active":""}" data-ti-tasks-toggle-filters="true" aria-expanded="${n?"true":"false"}" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn srs-hdr-close-static" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(c,h.bg,{thin:!0})}
    </header>
  `,f=(E||[]).map(b=>{let w=e.filter(y=>y.stageId===b.id);if(w.length===0)return"";let k=w.filter(y=>y.solved).length,H=String(b.shortTitle||b.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-tasks-drawer-stage-btn ${u===b.id?"active":""}" data-ti-tasks-filter="${b.id}">
        <span>${String(b.stepNum).padStart(2,"0")} · ${l(H)}</span>
        <span class="ttv-mono-dim">${k}/${w.length}</span>
      </button>
    `}).join(""),g=o.length>0?o.map(b=>`
        <button type="button" class="ti-tasks-drawer-item ti-touch-btn ${d&&d.taskId===b.taskId?"is-current":""}" data-ti-tasks-pick="${b.taskId}">
          <span class="ti-tasks-drawer-item__main">
            <span class="ti-tasks-drawer-item__title">${l(b.title)}</span>
            <span class="ti-tasks-drawer-item__sub">Этап ${b.stageNum} · ${l(b.stageShort)}</span>
          </span>
          <span class="ti-srs-kind-pill ${b.solved?"":"ti-srs-kind-pill--muted"}">${b.solved?"✓ Решена":"Новая"}</span>
        </button>
      `).join(""):'<div class="ttv-empty-cell">По этому фильтру задач нет.</div>',m=n?`
    <div class="ti-cards-filter-drawer u-mb-14">
      <div class="ti-cards-filter-quick ttv-grid-3">
        <button type="button" class="ti-cards-filter-seg ${u==="all"?"active":""}" data-ti-tasks-filter="all">
          <span>Все</span><span class="ti-cards-filter-seg-cnt">${e.length}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${u==="todo"?"active":""}" data-ti-tasks-filter="todo">
          <span>Нерешённые</span><span class="ti-cards-filter-seg-cnt">${r}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${u==="done"?"active":""}" data-ti-tasks-filter="done">
          <span>Решённые</span><span class="ti-cards-filter-seg-cnt">${s}</span>
        </button>
      </div>
      ${f?`<div class="ti-tasks-drawer-stages">${f}</div>`:""}
      <div class="ti-tasks-drawer-list">${g}</div>
    </div>
  `:"",T="";if(!d)T=`
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Задач по фильтру нет</h3>
        <p class="ttv-lead-md">Сбросьте фильтр, чтобы открыть все ${e.length} задач техсобеса.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-tasks-filter="all">Показать все задачи</button>
      </div>
    `;else if(!d.task)!D.ideTasksReady&&!t._ideAutoLoadAttempted&&(t._ideAutoLoadAttempted=!0,pt().then(()=>{dt()}).catch(b=>ct("views/tech_interview_view",b))),T=`
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Загружаем базу задач Zen IDE...</h3>
        <p class="ttv-lead-sm">Если загрузка задержалась, нажмите «Повторить».</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-ide-retry="1">Повторить загрузку</button>
      </div>
    `;else{let b=Math.max(0,o.findIndex(k=>k.taskId===d.taskId)),w=o.length>1;T=String(Et({ti:t,task:d.task,stage:d.stage,cheatStageId:d.stageId,cheatIdx:d.theoryIdx,stageBadgeText:`Этап ${d.stageNum} · ${d.stageShort} · ${b+1} / ${Math.max(1,o.length)}`,nextBtnAttr:'data-ti-tasks-next="true"',nextBtnLabel:w?"Следующая задача":"К этапам"}))}return`
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide ttv-container">
      ${v}
      ${m}
      ${T}
    </div>
  `}function Mt(){let t=G.find(c=>c.id===a.starScenarioId)||G[0],e=a.starEval,s=G.map((c,h)=>`
    <button type="button" class="mock-rail-item ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span class="mock-rail-idx">${h+1}</span>
      <span class="mock-rail-title">${l(c.title.split(":")[0])}</span>
    </button>
  `).join(""),r=G.map(c=>`
    <button type="button" class="mock-subtab-btn ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span>${l(c.title.split(":")[0])}</span>
    </button>
  `).join(""),i="";if(e){let c=!!(e.passed||e.pass);if(Array.isArray(e.checks)){let h=e.checks.map(u=>`<div class="ttv-line-gap">${u.ok?"✓":"✗"} ${u.label}</div>`).join("");i=`
        <div class="mock-glass-box ${c?"mock-glass-box--emerald":"mock-glass-box--carmine"} u-mt-14">
          <strong class="${c?"c-star-pass":"c-star-fail"}">Оценка STAR-ответа: ${e.score} из ${e.total} критериев</strong>
          <div class="u-mt-6">${h}</div>
        </div>`}else i=`
        <div class="mock-glass-box ${c?"mock-glass-box--emerald":"mock-glass-box--carmine"} u-mt-14">
          <div class="u-fw-800 u-mb-6 ${c?"c-star-pass":"c-star-fail"}">
            ${c?"✓ Отличный STAR-ответ (все 4 фазы раскрыты)":"⚠️ Ответ не полон:"}
          </div>
          <div class="ttv-prose-sm">${l(e.feedback||"")}</div>
        </div>`}return`
    <div>
      <div class="mock-mobile-strip" role="tablist" aria-label="Сценарии STAR">
        ${r}
      </div>

      <div class="mock-flat-split">
        <aside class="mock-split-rail mock-split-rail--keep-mobile">
          <div class="mock-split-rail-head">
            <span>Сценарии STAR</span>
            <span class="ttv-mono-emerald">${G.length}</span>
          </div>
          ${s}

          <div class="mock-glass-box ttv-card-pad">
            <div class="ttv-label-muted">🎤 Таймер устного питча</div>
            <div class="u-row-between u-gap-8">
              <strong id="star-pitch-display" class="pitch-timer-display ttv-stat-emerald">${Z(a.pitchSecondsLeft||120)}</strong>
              <div class="u-flex u-gap-5">
                <button type="button" class="btn btn-ghost ttv-chip-md" data-star-pitch-toggle>${a.pitchRunning?"⏸":"▶ 02:00"}</button>
                <button type="button" class="btn btn-ghost ttv-chip-sm" data-star-pitch-reset>↺</button>
              </div>
            </div>
          </div>
        </aside>

        <div class="mock-split-main">
          <div class="u-mb-14">
            <div class="ttv-mono-kicker">Методика STAR · Situation · Task · Action · Result</div>
            <h3 class="u-zen-title-sm">${l(t.title)}</h3>
            <div class="mock-glass-box ttv-body-sm">
              <b>Вопрос интервьюера:</b> ${l(t.prompt)}
            </div>
          </div>

          <div class="star-matrix-grid">
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>S – Situation (Контекст, стек)</span><span>${String(a.starS||"").trim().length>=25?"✓":"≥25 симв."}</span></label>
              <textarea id="star-s-input" class="code-editor u-textarea-sm" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${l(a.starS)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>T – Task (Инженерная цель)</span><span>${String(a.starT||"").trim().length>=20?"✓":"≥20 симв."}</span></label>
              <textarea id="star-t-input" class="code-editor u-textarea-sm" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${l(a.starT)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>A – Action (Личный вклад: «Я…»)</span><span>${String(a.starA||"").trim().length>=35?"✓":"глагол «Я»"}</span></label>
              <textarea id="star-a-input" class="code-editor ttv-input-area" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${l(a.starA)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>R – Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(a.starR||""))?"✓":"числа/%"}</span></label>
              <textarea id="star-r-input" class="code-editor u-textarea-sm" placeholder="Например: Время ответа упало с 4000 мс до 45 мс, нагрузка на БД −65%...">${l(a.starR)}</textarea>
            </div>
          </div>

          <div class="ttv-actions-row">
            <button type="button" class="btn btn-primary dominant-btn ttv-btn-primary" data-star-evaluate>✓ Проверить ответ по чек-листу STAR</button>
            <button type="button" class="btn btn-ghost ttv-btn-outline" data-star-fill-demo>Заполнить эталонный пример</button>
          </div>

          ${i}
        </div>
      </div>
    </div>
  `}function Ot(t){let e=D.privateProfileData?.ui||{},s=Number(t)||e.defaultOfferSalary||85e3,r=Math.round(s/.87),i=Math.round(r*1.3);if(e.offerTaxMode==="ip_npd"){let c=Math.round(s/.94);return C`
      <div class="u-section-eyebrow">
        📊 Налоговые режимы для ${s.toLocaleString("ru-RU")} ₽ на руки:
      </div>
      <div class="hr-tax-grid">
        <div class="mock-glass-box mock-glass-box--cyan u-pad-9">
          <b class="c-salary-accent">НПД (Самозан.)</b>
          <div class="u-meta-xs">Налог 6%</div>
          <div class="u-card-h-sm">${c.toLocaleString("ru-RU")} ₽</div>
          <div class="u-emerald u-fs-70">Взносы: 0 ₽</div>
        </div>
        <div class="mock-glass-box mock-glass-box--emerald u-pad-9">
          <b class="u-emerald u-block u-mb-2">ИП УСН 6%</b>
          <div class="u-meta-xs">B2B счёт</div>
          <div class="u-card-h-sm">${c.toLocaleString("ru-RU")} ₽</div>
          <div class="u-emerald u-fs-70">Расход компании</div>
        </div>
        <div class="mock-glass-box mock-glass-box--amber u-pad-9">
          <b class="u-amber u-block u-mb-2">ТК РФ (штат)</b>
          <div class="u-meta-xs">13% + 30%</div>
          <div class="u-card-h-sm">${i.toLocaleString("ru-RU")} ₽</div>
          <div class="u-amber u-fs-70">Полный ФОТ</div>
        </div>
      </div>
    `}return C`
    <div class="u-section-eyebrow">
      📊 Пересчёт вилки для ${s.toLocaleString("ru-RU")} ₽ на руки:
    </div>
    <div class="hr-tax-grid">
      <div class="mock-glass-box mock-glass-box--cyan u-pad-9">
        <b class="c-salary-accent">Net (на руки)</b>
        <div class="u-meta-xs">Чистая сумма</div>
        <div class="u-card-h-sm">${s.toLocaleString("ru-RU")} ₽</div>
        <div class="u-emerald u-fs-70">Ориентир кандидата</div>
      </div>
      <div class="mock-glass-box mock-glass-box--emerald u-pad-9">
        <b class="u-emerald u-block u-mb-2">Gross (оклад)</b>
        <div class="u-meta-xs">До вычета 13%</div>
        <div class="u-card-h-sm">${r.toLocaleString("ru-RU")} ₽</div>
        <div class="u-emerald u-fs-70">Сумма в договоре</div>
      </div>
      <div class="mock-glass-box mock-glass-box--amber u-pad-9">
        <b class="u-amber u-block u-mb-2">Полный бюджет</b>
        <div class="u-meta-xs">С учётом взносов</div>
        <div class="u-card-h-sm">${i.toLocaleString("ru-RU")} ₽</div>
        <div class="u-amber u-fs-70">Ориентир ФОТ</div>
      </div>
    </div>
  `}function _e(){let e=le().map(s=>{let r=s.date-Date.now(),i=Math.max(0,Math.round(r/(3600*1e3))),c=new Date(s.date).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});return C`
      <div class="c-event-row${s.active&&!s.completed?" c-event-row--active":""}">
        <div>
          <div class="u-row u-gap-8">
            <span class="ttv-item-title">${s.title}</span>
            <span class="c-event-type${s.type==="hr"?" c-event-type--hr":""}">
              ${s.type==="hr"?"HR-скрининг":"Тех-интервью"}
            </span>
            ${s.active&&!s.completed?C`<span class="ttv-amber-tag">[АКТИВНО]</span>`:""}
            ${s.completed?C`<span class="ttv-emerald-tag">[ПРОЙДЕНО ✓]</span>`:""}
          </div>
          <div class="ttv-sub-note">
            Компания: <b>${s.company}</b> · Дата: <b>${c}</b> (~${i} ч.)
          </div>
        </div>

        <div class="ttv-gap-xs">
          ${!s.active&&!s.completed?C`<button class="btn btn-ghost ttv-amber-btn" data-set-active-event="${s.id}">Сделать активным</button>`:""}
          ${s.completed?"":C`<button class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--md" data-complete-event="${s.id}">✓ Пройдено</button>`}
          <button type="button" class="btn btn-ghost ttv-danger-btn" data-delete-event="${s.id}" title="Удалить" aria-label="Удалить событие">✕</button>
        </div>
      </div>
    `});return C`
    <div class="modal-card ttv-modal-box">
      <div class="ttv-modal-head">
        <h3 class="ttv-modal-title">📅 Управление собеседованиями</h3>
        <button type="button" class="btn btn-ghost ttv-close-btn" data-close-events-modal aria-label="Закрыть">✕</button>
      </div>

      <div class="ttv-section-gap">
        <div class="ttv-muted-kicker">Запланированные события:</div>
        ${e}
      </div>

      <div class="ttv-glass-panel">
        <div class="ttv-amber-kicker">+ Добавить новое собеседование</div>

        <div class="ttv-grid-2-sm">
          <div>
            <label class="u-label-sub">Тип события:</label>
            <select class="ev-modal-input" id="new-ev-type">
              <option value="hr">HR-скрининг (Первичное)</option>
              <option value="tech">Технический скрининг (Эшелон 1)</option>
            </select>
          </div>
          <div>
            <label class="u-label-sub">Компания:</label>
            <input class="ev-modal-input" type="text" id="new-ev-company" placeholder="Например: Яндекс, Ozon...">
          </div>
        </div>

        <div class="ttv-grid-2-lg">
          <div>
            <label class="u-label-sub">Название:</label>
            <input class="ev-modal-input" type="text" id="new-ev-title" value="HR-скрининг">
          </div>
          <div>
            <label class="u-label-sub">Дедлайн:</label>
            <select class="ev-modal-input" id="new-ev-time-preset">
              <option value="48">Послезавтра (+48 часов)</option>
              <option value="24">Завтра (+24 часа)</option>
              <option value="72">Через 3 дня (+72 часа)</option>
              <option value="168">Через неделю (+7 дней)</option>
            </select>
          </div>
        </div>

        <button class="btn btn-primary ttv-btn-full" data-add-event>Сохранить событие</button>
      </div>
    </div>
  `}function Ee(t,e,s,r,i,c,h){let u=e.id||"",n=t.knownCards||{},p=t.readNotes||{},o=t.readSteps||{},d=[],v=0,f=0;return s.forEach((g,m)=>{let T=typeof g.theoryIdx=="number"&&g.theoryIdx>=0?g.theoryIdx:c;if(g.type==="practice"){if(!h)return;let b=m===r;b&&(v=d.length),d.push({isActive:b,isDone:!!t.completedStages?.[u]||!!o[`${u}:practice`],extraCls:"milestone",title:`${d.length+1}. Финал этапа`,attrs:`data-ti-lesson-goto="${m}"`});return}if(T===i){if(g.type==="theory"){let b=ot(g),w=!!p[u]||!!o[`${u}:theory:${g.theoryIdx}`],k=t?.readTheorySections||{},H=m===r?Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,b.length-1)):-1;b.forEach((y,$)=>{let L=m===r&&$===H;L&&(v=d.length);let R=String(y?.title||g.title||"Раздел "+($+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+($+1);d.push({isActive:L,isDone:w||!!k[`${u}:${g.theoryIdx}:${$}`],title:`${d.length+1}. ${R}`,attrs:`data-ti-lesson-goto="${m}" data-ti-section-idx="${$}"`})})}else if(g.type==="card"){let b=m>0?s[m-1]:null,w=b&&typeof b.theoryIdx=="number"&&b.theoryIdx>=0?b.theoryIdx:c;if(b?.type!=="card"||w!==i){let k=[];for(let $=m;$<s.length&&s[$].type==="card"&&(typeof s[$].theoryIdx=="number"&&s[$].theoryIdx>=0?s[$].theoryIdx:c)===i;$++)k.push({stItem:s[$],sIdx:$});let H=k.find($=>n[$.stItem.card?.id||""]!==!0),y=k.some($=>$.sIdx===r);y&&(v=d.length),d.push({isActive:y,isDone:k.length>0&&k.every($=>n[$.stItem.card?.id||""]===!0),extraCls:"dot-card",title:`${d.length+1}. ${g.deckTitle?`Карточки: ${g.deckTitle}`:"Карточки"} (${k.length})`,attrs:`data-ti-lesson-goto="${H?H.sIdx:m}"`})}}else if(g.type==="ide_task"){let b=g.task;if(!b)return;f+=1;let w=m===r;w&&(v=d.length),d.push({isActive:w,isDone:it(b.id)||w&&t._ideRunTaskId===b.id&&t._ideRunStatus==="pass",title:`${d.length+1}. Задача ${f}: ${b.title}`,attrs:`data-ti-lesson-goto="${m}"`})}}}),{necklaceMeta:d,activeBeadIdx:v}}function Oe(t,e,s,r,i,c){let h=t.readNotes||{},u=t.readSteps||{},n=ot(r),p=Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,n.length-1));t.lessonSectionIdx=p;let o=wt(n[p],r.title),d=o.chunks,v=Math.max(1,d.length),f=Math.min(Math.max(0,Number(t.lessonChunkIdx)||0),v-1);t.lessonChunkIdx=f;let g=f+1<v,m=p+1<n.length,T=s[i+1]||null,b=g?'data-ti-theory-chunk-more="1"':m?`data-ti-theory-next-section="${p+1}"`:'data-ti-lesson-next="true"',w=g?"Дальше":m?"Следующий раздел":T&&T.type==="theory"?"Следующая тема":T&&T.type==="practice"?"Завершить этап":"Дальше",k=e.id||"",H=xt({id:"ti-note-quanta-beads",items:n,currentIdx:p,jumpAttr:"data-ti-theory-next-section",isDoneAt:et=>!!(h[k]||u[`${k}:theory:${r.theoryIdx}`]||et<p)}),y=`theory:${k}:${r.theoryIdx}`,$=t?.srs?.[y]?t.srs[y]:null,L=re($),x=(!(!!h[k]||!!u[`${k}:theory:${r.theoryIdx}`])&&p===0?ft(r):{allRead:!1}).allRead?'<div class="c-adapted-pill c-adapted-pill--mr">✓ База пройдена на Пути · адаптировано под собеседование</div>':"",B=`
    <div class="ti-lesson-clean-body tlv-pad-y">
      ${L?`<div class="c-ti-err-pill">${l(ee($))}</div>`:""}${x}
      <h2 class="tlv-lesson-title">${j(o.title||r.title)}</h2>
      <div class="scroll-feed feed-container u-card-answer-flow" id="ti-note-feed">
        ${d.slice(0,f+1).map((et,st)=>`<div class="feed-chunk ${st<f?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${st}">${et||""}</div>`).join("")}
      </div>
    </div>`,M=`<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${b}><span>${w}</span></button>`,P=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto" id="ti-theory-dock-wrap">
        ${H}
        ${g?M:!m&&L?Dt(y):M}
      </div>
    </footer>`;return{bodyHTML:B,fixedDockHTML:P}}function je(t,e,s){let r=e.card;if(!r)return"";let i=t.knownCards||{},c=!!t.cardFlipped,h=V(r.q),u=V(r.answer),n=V(r.trap),p=i[r.id]===!0?"Знаю":i[r.id]===!1?"Повторить":"Новая",o='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',d='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',v=typeof e.clusterCardIdx=="number"?e.clusterCardIdx:e.cardIdx||0,f=typeof e.clusterCardTotal=="number"&&e.clusterCardTotal>0?e.clusterCardTotal:e.cardTotal||0,g=f>1?ke({id:"ti-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${v+1} из ${f}`,beadsHTML:$e(v,f)}):"";return`
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage tlv-card-stage">
        <div class="fc-card demo-card ti-card-rich ${c?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${c?"true":"false"}" data-ti-flip="true">
          <div class="card-face card-front fc-card-front">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8">
                <span class="srs-card-status-badge c-card-badge c-card-badge--ok">${p}</span>
              </div>
              <span class="fc-card-counter-badge">${v+1} / ${f}</span>
            </div>
            <div class="fc-card-body fc-q tlv-question-lead">${h}</div>
          </div>
          <div class="card-face card-back fc-card-back">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip">${o}<span>Ответ</span></span></div>
              <div class="fc-top-actions-cluster u-flex-shrink0-8">
                <span class="fc-card-counter-badge">${v+1} / ${f}</span>
                <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-ti-flip="true">${d}<span>К вопросу</span></button>
              </div>
            </div>
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub c-fc-q-sub--sm">${h}</div>
            <div class="fc-divider c-fc-divider"></div>
            <div class="fc-a-mastery c-fc-a-mastery">${u}</div>
              ${r.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${n}</div></div>`:""}
            </div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock u-mt-14">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
          ${g}
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${c?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
        </div>
        ${St({itemKey:`card:${r.id}`,itemType:"card",cardId:r.id,id:"ti-rating-panel",extraClass:c?"":"srs-hidden",style:c?"display:grid !important;":"display:none !important;"})}
      </footer>
    </div>`}function ze(t,e,s,r,i,c){if(r.type==="ide_task"){let n=r.task;if(!n)return"";if(n._unavailable){t._ideAutoLoadAttempted||(t._ideAutoLoadAttempted=!0,pt().then(()=>dt()).catch(f=>ct("views/tech_interview_view",f)));let v=typeof location=="object"&&location.protocol==="file:";return`
        <div class="card srs-empty-glow-card srs-zen-rest-screen tlv-empty-card">
          <div class="c-zen-pill-tag">Практика в Zen IDE</div>
          <h2 class="tlv-empty-title">${l(n.title)}</h2>
          <p class="tlv-empty-desc">
            ${v?"База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.":"Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/."}
          </p>
          <div class="tlv-actions-narrow">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-ide-retry="${n.id}"><span>Повторить загрузку</span></button>
            <button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>
          </div>
        </div>`}let p=s[i+1]||null,o=it(n.id)||t._ideRunTaskId===n.id&&t._ideRunStatus==="pass",d=!p||p.type==="practice"?"Завершить этап":p.type==="ide_task"?"Следующая задача":p.type==="card"?"К карточкам":"Следующая тема";return Et({ti:t,task:n,stage:e,cheatStageId:r.stageId||e?.id||"",cheatIdx:typeof r.theoryIdx=="number"&&r.theoryIdx>=0?r.theoryIdx:-1,nextBtnAttr:'data-ti-lesson-next="true"',nextBtnLabel:o?d:"Пропустить"})}let h=E.find(n=>n.stepNum===(e.stepNum||0)+1)||null,u=r.isProjectDefense?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-mock-tab="star"><span>Перейти к практике (STAR)</span></button>${h?`<button type="button" class="btn btn-ghost ti-touch-btn tlv-btn-outline" data-ti-start-lesson="${l(h.id)}">Следующий этап: ${l(h.title)}</button>`:""}`:h?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-start-lesson="${l(h.id)}"><span>Следующий этап: ${l(h.title)}</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-subview="path"><span>Вернуться на Путь</span></button>';return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen tlv-done-card">
      <div class="c-zen-pill-tag">Финал этапа ${e.stepNum}</div>
      <h2 class="u-zen-title-md">${l(r.title)}</h2>
      <p class="tlv-done-desc">
        ${r.isProjectDefense?"Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.":"Теория, карточки и лайвкодинг этапа пройдены."}
      </p>
      <div class="tlv-actions-col">${u}</div>
    </div>`}function Re(){let t=A.techInterview||F(),e=E.find(M=>M.id===t.lessonStageId)||E[0],s=ae(e),r=Math.max(0,Math.min(Math.max(1,s.length)-1,Number(t.lessonStepIdx)||0));t.lessonStepIdx=r;let i=s[r]||s[0],c=rt(),h=Math.max(0,(Array.isArray(e.cheatsheet)?e.cheatsheet.length:1)-1),u=i&&typeof i.theoryIdx=="number"&&i.theoryIdx>=0?i.theoryIdx:h,{necklaceMeta:n,activeBeadIdx:p}=Ee(t,e,s,r,u,h,u===h),o=gt(),d=o?E.length>0&&o.doneStages>=E.length?100:Math.max(0,Math.min(100,Number(o.overallPct)||0)):0,v=c?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",f=!!t._fromSrsQueue,g=f?ne(t):null,m=g?Math.max(1,g.due.length):1,T=Math.max(m,Number(t._srsStreamTotal)||m),b=Math.min(T,Math.max(1,T-m+1)),w=f?Math.max(8,Math.min(100,Math.round(b/T*100))):d,k=`
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">${f?"Повторение техсобеса":"Урок техсобеса"}</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        ${f?`<span class="tlv-counter-mono" title="Шаг ${b} из ${T} в очереди повторения">${b} / ${T}</span>`:""}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(w,v,{echelon:!0,title:f?`Повторение: ${b} из ${T}`:`Прогресс техсобеса: ${o?o.doneUnits:0} из ${o?o.totalUnits:0} (${d}%)`})}
    </header>`,H=f?"":q(n,p,ce()),y='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',$=String(e.shortTitle||e.title||"").replace(/^\d+\.\s*/,""),L=Le(e).mainTitle||$,R=i.type==="card"?i.deckTitle||L||"Карточки":i.type==="ide_task"?i.task&&Kt[i.task.id]||i.task?.shortTopic||"Задача":i.type==="practice"?"Финал этапа":i.title||"Конспект",_=`
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs tlv-crumb-row" aria-label="Путь урока">
      <button type="button" class="srs-breadcrumb-track tlv-ink-label" data-ti-subview="path" title="К этапам (юнитам)">${y}<span>Этап ${e.stepNum}</span></button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <button type="button" class="srs-breadcrumb-topic tlv-soft-sm" data-ti-subview="path" title="К этапам (юнитам)">${l($)}</button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <span class="srs-breadcrumb-skill tlv-emerald-sm" title="${l(i.type==="ide_task"&&i.task&&i.task.title?i.task.title:R)}">${l(R)}</span>
    </nav>`,x="",I="";if(i.type==="theory"){let M=Oe(t,e,s,i,r,c);x=M.bodyHTML,I=M.fixedDockHTML}else i.type==="card"?x=je(t,i,c):x=String(ze(t,e,s,i,r,c));return`
    <div class="cards-hub-container cards-hub-theory c-ti-lesson-shell${i.type==="ide_task"&&i.task&&!i.task._unavailable?" ti-ide-lesson-wide c-ti-lesson-shell--wide":""}">
      ${k}${H}${_}${x}${I}
    </div>`}function Ae(t){let e=!!t.hidePath;return`
    <div class="hr-terms-top-bar tlv-head-row">
      <div class="ti-filter-scroll tlv-scroll-strip">
        ${t.catChipsHTML}
      </div>
      <div class="hr-terms-utils tlv-inline-fixed">
        <button type="button" class="btn btn-ghost c-ti-hidepath-btn ${e?"active":""}" ${t.hidePathAttr}="true" aria-pressed="${e?"true":"false"}">Скрыть изученные</button>
        <button type="button" class="btn btn-ghost tlv-close-pill" ${t.shuffleAttr}="true" title="Перемешать карточки" aria-label="Перемешать карточки">⇄</button>
        <div class="hr-srs-status-chip tlv-status-pill">
          ${t.knownCount} / ${t.totalCount} · ${t.pct}%
        </div>
      </div>
    </div>
  `}function Fe(t,e,s,r,i,c,h){let u=!!t.hidePathKnown,n=!!t._filtersOpen,p=c!=="all"||u,o=Math.max(8,Math.min(100,i)),d=yt(i),v=`
    <header class="srs-unified-header-bar srs-hdr-bar-sm">
      <div class="srs-hdr-left"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Карточки техсобеса</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a srs-hdr-counter" title="Освоено: ${r} из ${e.length} (${i}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${r}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${e.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${n||p?"is-active":""}" data-ti-toggle-filters="true" aria-expanded="${n?"true":"false"}" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn srs-hdr-close-static" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(o,d.bg,{thin:!0})}
    </header>`;if(!n)return{headerBarHTML:v,filterDrawerHTML:""};let f=t.knownCards||{},g=["ti-cards-filter-seg","ti-cards-filter-seg--weak",c==="weak"?"active":"",c!=="weak"&&s.length>0?"ti-cards-filter-seg--weak-has":""].filter(Boolean).join(" "),m=E.map((b,w)=>{let k=se(b.id),H=k.filter(L=>f[L.id]===!0).length,y=k.length>0?Math.round(H/k.length*100):0,$=String(b.shortTitle||b.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-cards-filter-stage ${c===b.id?"active":""}" data-ti-filter="${l(b.id)}">
        <div class="ti-cards-filter-stage-head">
          <span class="ti-cards-filter-stage-left"><span class="ti-cards-filter-idx">${String(b.stepNum||w+1).padStart(2,"0")}</span><span class="ti-cards-filter-stage-name">${l($)}</span></span>
          <span class="ti-cards-filter-stat">${H}/${k.length}</span>
        </div>
        <div class="ti-cards-filter-track">${Tt("ti-cards-filter-fill",y)}</div>
      </button>`}).join(""),T=`
    <div class="ti-cards-filter-drawer">
      <div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${c==="all"?"active":""}" data-ti-filter="all"><span>Все этапы</span><span class="ti-cards-filter-seg-cnt">${e.length}</span></button>
        <button type="button" class="${g}" data-ti-filter="weak"><span>Повторить</span><span class="ti-cards-filter-seg-cnt">${s.length}</span></button>
      </div>
      <div class="ti-cards-filter-list">${m}</div>
      <div class="ti-cards-filter-foot">
        <button type="button" class="ti-cards-switch-btn ${u?"active":""}" data-ti-toggle-hide-path="true" aria-pressed="${u?"true":"false"}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span><span>Скрыть изученные</span>
        </button>
        <button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button>
      </div>
    </div>`;return{headerBarHTML:v,filterDrawerHTML:T}}function qe(t,e,s,r,i,c,h,u,n){if(s==="weak"&&i.length===0)return`<div class="ti-cards-shell">${t}${e}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="tlv-done-title">Карточек на повторение нет</h3><p class="u-zen-sub-soft">Все отмеченные карточки усвоены. Откройте полный пул из ${r.length} вопросов или вернитесь к этапам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-centered" data-ti-filter="all">Показать все карточки (${r.length})</button></div></div>`;if(c.length===0)return`<div class="ti-cards-shell">${t}${e}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="u-zen-title-sm">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-centered" data-ti-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(!n)return null;let p=E.find(d=>d.id===s)||null,o=p?E.find(d=>d.stepNum===p.stepNum+1):null;return`
    <div class="ti-cards-shell">${t}${e}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty">
        <div class="c-zen-pill-tag c-zen-pill-tag--wrap">
          ${p?`Этап «${l(p.title)}» проработан`:"Спринт техсобеса завершён"}
        </div>
        <h2 class="u-zen-title-md">${p?`Все ${c.length} карточек этапа пройдены`:"Колода техсобеса отработана"}</h2>
        <p class="u-zen-sub-muted-tall">Освоено: <b class="u-emerald">${h} из ${r.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.</p>
        <div class="tlv-actions-center">
          ${o?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-full" data-ti-filter="${l(o.id)}">К этапу ${o.stepNum}: ${l(o.title)}</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-full" data-ti-subview="path">Вернуться к этапам</button>'}
          <button type="button" class="btn btn-ghost srs-notes-btn tlv-btn-solid" data-ti-restart-cards="true">Повторить колоду ещё раз ↺</button>
        </div>
      </div>
    </div>`}function Pe(){let t=A.techInterview||F(),e=t.selectedStageId||"all",s=Ut,r=t.knownCards||{},i=s.filter($=>r[$.id]===!1),c=Pt(!1),h=rt(),u=s.filter($=>r[$.id]===!0).length,n=s.length>0?Math.round(u/s.length*100):0,{headerBarHTML:p,filterDrawerHTML:o}=Fe(t,s,i,u,n,e,h),d=qe(p,o,e,s,i,c,u,h,!!t.sprintFinished);if(d)return d;let v=t.cardIndex||0;v>=c.length&&(v=0),t.cardIndex=v;let f=c[v]||s[0],g=!!t.cardFlipped,m=c.length,T=q(c.map(($,L)=>({isDone:r[$.id]===!0,attrs:`data-ti-goto-card="${L}"`,title:`Карточка ${L+1} из ${m}: ${String($.q||"").replace(/```[\s\S]*?```/g,"").replace(/`/g,"").replace(/\s+/g," ").trim().slice(0,45)}...`})),v,15),b='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',w='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',k=V(f.q),H=V(f.answer),y=V(f.trap);return`
    <div class="ti-cards-shell">${p}${o}${T}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-bold">
          <div class="fc-card demo-card ti-card-rich ${g?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${g?"true":"false"}" data-ti-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-vopros-chip">Вопрос</span></div></div>
              <div class="fc-card-body fc-q">${k}</div>
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-otvet-chip">${b}<span>Ответ</span></span></div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-ti-flip="true">${w}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body">
                <div class="fc-q-sub">${k}</div><div class="fc-divider"></div><div class="fc-a-mastery">${H}</div>
                ${f.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${y}</div></div>`:""}
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${g?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${g?"":"srs-hidden"}" id="ti-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${l(f.id)}"><span class="srs-btn-title">Повторить</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${l(f.id)}"><span class="srs-btn-title">Знаю</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
      </div>
    </div>`}function jt(){a.hrQIndex=a.hrQIndex||0,a.hrQShowIdeal=!!a.hrQShowIdeal,S.hrQDrafts=S.hrQDrafts||{};let t=bt,e=a.hrQIndex||0;e>=t.length&&(e=0),a.hrQIndex=e;let s=t[e]||t[0],r=S.hrQDrafts||{},i=r[s.id]||"",c=Te(e,t.length,"Вопрос","data-hr-q-select");return`
    <div class="container srs-notes-container u-stage-wrap">
      ${q(t.map((u,n)=>({isDone:(r[u.id]||"").trim().length>0,title:`${n+1}. ${u.title}`,attrs:`data-hr-q-select="${n}"`})),e,0)}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь вопросов HR">
              <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">HR-скрининг</button>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Вопрос ${e+1} из ${t.length}</span>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">⏱ ${l(s.timing||"")}</span>
            </nav>
          </div>
          <h2 class="srs-note-step-title u-my-bar">${l(s.title)}</h2>
          <div class="note-canvas-body">
            <div class="hrt-grid-auto">
              <div class="hr-criteria-box">
                <b class="hrt-emerald-block">Что ищет рекрутер</b>
                ${l(s.whatHrWants)}
              </div>
              <div class="hr-redflag-box">
                <b class="hrt-rose-label">Красные флаги</b>
                ${l(s.redFlags)}
              </div>
            </div>
            <div class="u-mb-12">
              <label class="hrt-field-label">Ваш ответ своими словами (автосохранение):</label>
              <textarea id="hr-q-editor" class="code-editor hrt-textarea-sm" data-q-id="${l(s.id)}"
                placeholder="Напишите ключевые тезисы вашего ответа на этот вопрос...">${l(i)}</textarea>
            </div>
            <div class="u-mb-12">
              <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--lg" data-hr-q-toggle-ideal="true">
                ${a.hrQShowIdeal?"Скрыть эталонный ответ":"Показать эталонный ответ"}
              </button>
            </div>
            ${a.hrQShowIdeal?`
              <div class="hr-ideal-answer-box">
                <b class="hrt-emerald-label">✓ Эталонный ответ:</b>
                ${l(s.ideal)}
              </div>
            `:""}
          </div>
          <div class="hr-note-action-dock">
            <div class="hr-dock-left">
              <button type="button" class="btn btn-ghost hr-dock-back-btn" data-hr-q-prev="true" ${e===0?"disabled":""}>← Назад</button>
            </div>
            <div class="hr-dock-center">${c}</div>
            <div class="hr-dock-right">
              <button type="button" class="btn btn-primary dominant-btn hr-dock-dominant-btn" data-hr-q-next="true" ${e===t.length-1?"disabled":""}>Следующий ➔</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `}function zt(){let t=2*Math.PI*46,e=120,s=a.pitchSecondsLeft!==void 0?a.pitchSecondsLeft:e,r=(t*(1-s/e)).toFixed(1),i=s<=40,h=s<=15?"var(--danger)":i?"#f59e0b":"var(--emerald)",u=s>100?1:s>60?2:s>30?3:4,n=a.hrPitchText||"",p=n.trim().length?n.trim().split(/\s+/).length:0,o=Math.round(p/120*60),d=v=>v<u?"teleprompter-step done":v===u?"teleprompter-step current":"teleprompter-step";return`
    <div class="mock-flat-split hrt-sidebar-grid">
      <aside class="mock-split-rail mock-split-rail--keep-mobile hrt-head-pad">
        <div class="u-row-between u-gap-8">
          <div>
            <div class="hrt-item-title-lg">⏱ Elevator Pitch</div>
            <div class="u-fs-74 u-muted">Норматив: 90–120с</div>
          </div>
          <div class="u-inline-center-6">
            <button type="button" class="btn btn-primary dominant-btn hrt-btn-sm" data-star-pitch-toggle>
              ${a.pitchRunning?"⏸ Пауза":"▶ Старт"}
            </button>
            <button type="button" class="btn btn-ghost hrt-chip-outline" data-star-pitch-reset title="Сбросить таймер">↺</button>
          </div>
        </div>

        <div class="hrt-center-pad">
          <div class="hrt-ring-box">
            <svg width="104" height="104" viewBox="0 0 110 110" class="hrt-ring-svg">
              <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${h}" stroke-width="6"
                stroke-dasharray="${t}" stroke-dashoffset="${r}" stroke-linecap="round"
                class="hrt-ring-stroke" />
            </svg>
            <div id="star-pitch-display" class="c-timer-display c-timer-display--pitch${h==="var(--danger)"?" c-timer-display--danger":h==="#f59e0b"?" c-timer-display--warn":""}">
              ${Z(s)}
            </div>
          </div>
        </div>

        <div class="mock-glass-box hrt-list-item">
          <span class="hrt-caption-muted">Форма речи:</span>
          <div class="u-flex u-gap-5">
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-hr-pitch-persona="fem">👩 Она</button>
            <button type="button" class="btn btn-ghost hrt-chip-xs" data-hr-pitch-persona="masc">👨 Он</button>
          </div>
        </div>

        <div class="hrt-stack-sm">
          <div class="hrt-split-row">
            <span class="hrt-kicker-muted">Суфлёр 4 фаз</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--xs" data-hr-filter-pitch="true">🗂️ Карточки ➔</button>
          </div>
          <div class="${d(1)}"><span class="step-time">00–20с</span> <b>Кто вы:</b> Python/FastAPI бэкенд</div>
          <div class="${d(2)}"><span class="step-time">20–60с</span> <b>Проект:</b> REST API, БД, JWT</div>
          <div class="${d(3)}"><span class="step-time">60–90с</span> <b>Факты:</b> Redis, Docker, pytest</div>
          <div class="${d(4)}"><span class="step-time">90–120с</span> <b>Финал:</b> интерес к задачам</div>
        </div>
      </aside>

      <div class="mock-split-main hrt-stack-md">
        <div class="hrt-split-wrap">
          <div>
            <h3 class="hrt-panel-title">📝 Черновик самопрезентации</h3>
            <div class="u-fs-76 u-muted">Автосохранение при наборе текста</div>
          </div>
          <div id="hr-pitch-stats" class="hrt-muted-sm">
            <span>Слов: <b class="u-ink">${p}</b></span> · <span>~<b class="u-ink">${o}</b> сек</span>
          </div>
        </div>

        <textarea id="hr-pitch-editor" class="code-editor hrt-textarea-lg"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${l(n)}</textarea>

        <div class="mock-glass-box mock-glass-box--emerald">
          <div class="hrt-head-wrap">
            <span class="hrt-emerald-kicker">⭐ Эталонный питч</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-paste-pitch-template="true">Скопировать в блокнот 📋</button>
          </div>
          <div class="hrt-prose-sm">
            ${l(oe(!1)).replace(/\n\n/g,"<br><br>")}
          </div>
        </div>

        <div class="mock-glass-box hrt-text-sm">
          <b class="hrt-block-ink">💡 Чек-лист перед звонком:</b>
          <div>✓ Стек: Python 3.11+, FastAPI, PostgreSQL, SQLAlchemy, Docker, pytest, Git.</div>
          <div>✓ Реальный сервис и ваша личная роль в нём без пустых клише.</div>
        </div>
      </div>
    </div>
  `}function Qe(t,e,s,r,i){let c=s&&s!=="all"&&s!=="weak"?s.split(","):[],u=[{key:"all",label:`Все (${t.length})`},{key:"pitch",label:`🎙️ 1. Питч (${t.filter(n=>n.cat==="pitch").length})`},{key:"fastapi",label:`⚡ 2. FastAPI (${t.filter(n=>n.cat==="fastapi").length})`},{key:"py",label:`🐍 3. Core (${t.filter(n=>n.cat==="py").length})`},{key:"db",label:`🗄️ 4. SQL (${t.filter(n=>n.cat==="db").length})`},{key:"general",label:`💬 5. Общие (${t.filter(n=>n.cat==="general").length})`},{key:"web",label:`🌐 Сети (${t.filter(n=>n.cat==="web").length})`},{key:"infra",label:`🚀 Инфра (${t.filter(n=>n.cat==="infra").length})`},{key:"test",label:`🧪 Тесты (${t.filter(n=>n.cat==="test").length})`},{key:"puzzles",label:`🧩 Загадки (${t.filter(n=>n.cat==="puzzles").length})`},{key:"weak",label:`⚠️ Риск (${e.length})`}].map(n=>{let p=n.key==="weak",o=s===n.key||c.length>0&&c.includes(n.key);return`<button type="button" class="btn btn-ghost c-hr-filter-pill${p?e.length>0?" c-hr-filter-pill--weak c-hr-filter-pill--weak-has":" c-hr-filter-pill--weak":""} ${o?"active":""}" data-hr-filter="${l(n.key)}">${l(n.label)}</button>`}).join("");return Ae({catChipsHTML:u,hidePath:!!a.hrHidePathKnown,hidePathAttr:"data-hr-toggle-hide-path",shuffleAttr:"data-hr-shuffle-cards",knownCount:r,totalCount:t.length,pct:i})}function Ue(t,e){let s=e?z.find(i=>i.stepNum===e.stepNum+1):null,r='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="path">Вернуться на Путь скрининга ➔</button>';if(e?.taskIds&&e.taskIds.length>0)r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-path-open-task="${l(e.taskIds[0])}">Перейти к задачам этапа в Zen IDE (${e.taskIds.length}) ➔</button>`;else if(e&&e.practiceTab==="pitch")r='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="pitch">Перейти к тренажёру питча (120с) ➔</button>';else if(e&&e.practiceTab==="offer"){let i=D.privateProfileData?.ui?.termsOfferCtaLabel||"Перейти к условиям оффера ➔";r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="offer">${l(i)}</button>`}else s&&(r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-filter="${l(nt(s))}">Перейти к карточкам следующего этапа ➔</button>`);return`
    <div class="hr-terms-wrapper">${t}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty-lg">
        <div class="c-zen-spark c-zen-spark--sm">✨</div>
        <div class="c-zen-pill-tag">
          ${e?`Этап «${l(e.shortTitle)}» закреплён`:"Спринт завершён · Память в тонусе"}
        </div>
        <h2 class="u-zen-title-lg">${e?"Карточки этапа успешно отработаны":"Карточки закреплены в долговременной памяти"}</h2>
        <p class="u-zen-sub-muted-tall">Ключевые формулировки проработаны.</p>
        <div class="hrt-actions-center">
          ${r}
          <button type="button" class="btn btn-ghost hrt-btn-outline" data-hr-restart-cards="true">Повторить карточки ещё раз ↺</button>
        </div>
      </div>
    </div>`}function Ke(t,e,s){let r=t.length,i=15,c=0,h=r;r>i&&(c=Math.max(0,Math.min(r-i,e-Math.floor(i/2))),h=Math.min(r,c+i));let u=[];for(let n=c;n<h;n++){let p=t[n],o=`dot-jewel ${s[p.id]===!0?"done bead-done rating-easy":"future bead-future"}${n===e?" active bead-active-leading":""}`,d=String(p.q||"").replace(/```(?:python)?/g,"").replace(/`/g,"").replace(/\s+/g," ").trim();u.push(`<span class="${o}" data-hr-goto-card="${n}" role="button" tabindex="0" title="Карточка ${n+1} из ${r}: ${l(d.slice(0,45))}..."></span>`)}return`<div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb"><div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${u.join("")}</div></div>`}function Ft(){let t=a.hrTermFilter||"all",e=Q,s=S.hrKnownTerms||{},r=S.hrTermRatings||{},i=e.filter(k=>s[k.id]===!1||r[k.id]&&r[k.id]<=2),c=me(!1),h=e.filter(k=>s[k.id]===!0).length,u=e.length>0?Math.round(h/e.length*100):0,n=z.find(k=>nt(k)===t||k.cardCat===t)||null,p=Qe(e,i,t,h,u);if(t==="weak"&&i.length===0)return`<div class="hr-terms-wrapper">${p}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">✨</div><h3 class="hrt-done-title">В «Зоне риска» пусто!</h3><p class="u-zen-sub-soft">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-filter="all">Показать все карточки (${e.length})</button></div></div>`;if(c.length===0)return`<div class="hr-terms-wrapper">${p}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">🧭</div><h3 class="hrt-modal-title">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(a.hrTermFinished)return Ue(p,n);let o=a.hrTermIndex||0;o>=c.length&&(o=0),a.hrTermIndex=o;let d=c[o]||e[0],v=!!a.hrTermFlipped;a.hrShowTheses||(a.hrShowTheses={});let g=!!a.hrShowTheses[d.id],m=s[d.id]?'<span class="srs-card-status-badge c-card-badge c-card-badge--ok">✓ Закреплено</span>':s[d.id]===!1?'<span class="srs-card-status-badge c-card-badge c-card-badge--risk">⚠️ Зона риска</span>':"",T=ie(d)?'<span class="srs-card-status-badge srs-badge-path-known c-card-badge c-card-badge--known">🧭 Знакомо по Пути</span>':"",b=ve(d.q),w=g?`<div class="hr-theses-card hrt-reveal-panel"><div class="hrt-kicker-gap">4 опорных тезиса для ответа:</div><div class="hrt-stack-xs">${(d.keywords||[]).map(k=>`<div class="hr-theses-item hrt-bullet-row"><span class="hr-theses-bullet u-emerald u-fw-700">•</span><span>${j(k)}</span></div>`).join("")}</div></div>`:"";return`
    <div class="hr-terms-wrapper">${p}${Ke(c,o,s)}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-bold">
          <div class="fc-card demo-card ${v?"is-flipped fc-card--flipped":""} u-w100-700" id="hr-active-card" data-flipped="${v?"true":"false"}" data-hr-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-status-badge hrt-pill-badge">${l(d.catLabel)}</span>
                  ${m}${T}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${g?"is-active":""}" data-toggle-theses="${l(d.id)}" title="💡 4 тезиса (H)" aria-pressed="${g?"true":"false"}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button>
                  </div>
                  <span class="fc-card-counter-badge">${o+1} / ${c.length}</span>
                </div>
              </div>
              <div class="fc-card-body fc-q u-card-prompt-top">${b}</div>
              ${w}
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-otvet-chip c-otvet-chip">✓ Ответ</span>
                  ${m}${T}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <span class="fc-card-counter-badge">${o+1} / ${c.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-hr-flip="true">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body u-card-pad-y">
                <div class="fc-q-sub c-fc-q-sub">${b}</div>
                <div class="fc-divider c-fc-divider"></div>
                <div class="fc-a-mastery u-prompt-body">${j(d.ideal)}</div>
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${v?"srs-hidden":""}" id="btn-show-answer" data-hr-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${v?"":"srs-hidden"}" id="srs-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${l(d.id)}"><span class="srs-btn-title">Плохо</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${l(d.id)}"><span class="srs-btn-title">Хорошо</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
        <div class="hrt-foot-split">
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-prev="true" ${o===0?"disabled":""}>← Предыдущая</button>
          <div class="hide-on-mobile u-fs-76 u-muted">Горячие клавиши: <b>Пробел</b> – оборот · <b>1–2</b> – оценка · <b>H</b> – тезисы</div>
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-next="true" ${o===c.length-1?"disabled":""}>Следующая →</button>
        </div>
      </div>
    </div>`}function qt(){let t=D.privateProfileData?.ui||{},e=a.hrOfferLvl||t.defaultOfferLvl||"junior",s=kt(),r=t.offerLevelLabels&&typeof t.offerLevelLabels=="object"?t.offerLevelLabels:{},i=Bt(s),c=t.offerSectionTitle||"Формат оформления и условия оффера",h=t.offerSectionDesc||"На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).",u=t.offerSafeAnswer||"«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»",n=Vt.map(o=>`
    <div class="mock-glass-box u-mb-10">
      <h4 class="hrt-amber-sub">${l(o.q)}</h4>
      <div class="hrt-rose-note"><b>Ловушка:</b> ${l(o.trap)}</div>
      <div class="hrt-emerald-note"><b>Формула:</b> ${l(o.formula)}</div>
      <div class="mock-glass-box mock-glass-box--emerald u-input-box">
        ${l(o.answer)}
      </div>
    </div>
  `).join(""),p=Wt.map(o=>`
    <div class="mock-glass-box hrt-item-card">
      <div class="hrt-mono-kicker-sm">${l(o.title)}</div>
      <div class="hrt-item-heading">${l(o.q)}</div>
      <div class="hrt-muted-copy"><i>Зачем задавать:</i> ${l(o.why)}</div>
    </div>
  `).join("");return`
    <div class="mock-flat-split hrt-grid-wide">
      <div class="mock-split-pane-sep hrt-stack-lg">
        <div class="mock-glass-box mock-glass-box--amber">
          <div class="u-row u-gap-8 u-mb-8">
            <span class="hrt-emoji-md">📑</span>
            <h3 class="hrt-amber-heading">${l(c)}</h3>
          </div>
          <div class="hrt-soft-desc">
            ${l(h)}
          </div>
          <div class="mock-glass-box mock-glass-box--emerald u-input-box">
            <b class="u-emerald">Спокойный ответ на скрининге:</b><br>
            <i>${l(u)}</i>
          </div>
        </div>

        <div>
          <h3 class="hrt-section-title">💰 Конструктор вилки</h3>
          <div class="hrt-chips-gap">
            <button type="button" class="mock-subtab-btn ${e==="junior"?"active":""}" data-hr-lvl="junior">${l(r.junior||"Junior")}</button>
            <button type="button" class="mock-subtab-btn ${e==="junior_plus"?"active":""}" data-hr-lvl="junior_plus">${l(r.junior_plus||"Junior+")}</button>
            <button type="button" class="mock-subtab-btn ${e==="middle"?"active":""}" data-hr-lvl="middle">${l(r.middle||"Middle-")}</button>
          </div>

          <div class="u-mb-12">
            <label class="hrt-label-sm">Сумма «на руки» (руб.):</label>
            <input type="number" id="hr-salary-input" value="${s}" step="5000" min="35000" max="300000"
              class="hrt-input-bold">
          </div>

          <div id="hr-tax-breakdown-box" class="mock-glass-box u-mb-12">
            ${Ot(s)}
          </div>

          <div class="mock-glass-box mock-glass-box--emerald u-mb-10">
            <div class="hrt-mono-kicker-lg">Готовая фраза для HR:</div>
            <div id="hr-salary-phrase-text" class="hrt-prose-md">${l(i)}</div>
          </div>

          <button type="button" class="btn btn-primary dominant-btn hrt-btn-full" data-copy-salary-phrase>📋 Скопировать фразу</button>
        </div>

        <div class="mock-flat-section">
          <h3 class="hrt-card-title-md">🙋 Топ-5 вопросов к компании</h3>
          ${p}
        </div>
      </div>

      <div class="mock-split-main">
        <h3 class="hrt-card-title-sm">🛡️ 4 неудобных вопроса HR</h3>
        <div class="hrt-note-gap">Разбор ловушек и дипломатичные формулировки</div>
        ${n}
      </div>
    </div>
  `}function Be(){let t=A.techInterview||F(),e=t.subView==="lesson"||t.subView==="cards"||t.subView==="tasks"||t.subView==="srs"?t.subView:"path";return e==="lesson"?`<div class="ti-room-shell">${Re()}</div>`:e==="cards"?`<div class="ti-room-shell">${Pe()}</div>`:e==="tasks"?`<div class="ti-room-shell">${Ce()}</div>`:e==="srs"?`<div class="ti-room-shell">${xe()}</div>`:`<div class="ti-room-shell">${Ie()}</div>`}function Ne(){let t=A.techInterview?A.techInterview:F();if((t&&t.activeMode==="tech"?"tech":"hr")==="tech")return`
      <div class="hr-sprint-container">
        ${_t()}
        <div role="tabpanel" aria-labelledby="tab-mode-tech" tabindex="0">
          ${Be()}
        </div>
      </div>
    `;if(a.hrSubTab=a.hrSubTab||"path",["questions","pitch","offer","plan"].includes(a.hrSubTab)&&(a.hrRehearsalSubTab=a.hrSubTab==="offer"?"plan":a.hrSubTab,a.hrSubTab="rehearsal"),a.hrSubTab==="star"||a.hrRehearsalSubTab==="star")return a.hrRehearsalSubTab="questions",a.tab="star",Mt();a.hrRehearsalSubTab=a.hrRehearsalSubTab||"questions";let s=D.privateProfileData?.ui||{};a.hrTermFilter=a.hrTermFilter||"all",a.hrTermIndex=a.hrTermIndex||0,a.hrPitchText=a.hrPitchText||S.hrPitchText||"",a.hrOfferLvl=a.hrOfferLvl||s.defaultOfferLvl||"junior",a.hrOfferSalary=kt(),S.hrKnownTerms=S.hrKnownTerms||{},S.hrReadNotes=S.hrReadNotes||{},S.hrSolvedTasks=S.hrSolvedTasks||{};let r="";if(a.hrSubTab==="path")r=We();else if(a.hrSubTab==="notes")r=Ze();else if(a.hrSubTab==="terms")r=Ft();else if(a.hrSubTab==="tasks")r=Je();else if(a.hrSubTab==="rehearsal"){let h="";a.hrRehearsalSubTab==="questions"?h=jt():a.hrRehearsalSubTab==="pitch"?h=zt():h=qt(),r=`
      <div class="hr-rehearsal-wrapper">
        <div class="mock-subtabs-bar hrv-head-divider" role="tablist" aria-label="Разделы репетиции HR">
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="questions"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="questions"?"active":""}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${bt.length}</span>
          </button>
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="pitch"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="pitch"?"active":""}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button>
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="plan"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="plan"?"active":""}" data-hr-rehearsal-subtab="plan">
            <span>${l(s.rehearsalPlanTabLabel||"Оффер и вилка")}</span>
          </button>
        </div>
        ${h}
      </div>
    `}let i={notes:"Конспекты",terms:"Карточки",tasks:"Задачи",rehearsal:"Репетиция HR"},c=a.hrSubTab!=="path"&&a.hrSubTab!=="notes"?`
    <div class="hrv-head-row">
      <button type="button" class="btn btn-ghost ti-touch-btn hrv-btn-outline" data-hr-subtab="path">← К этапам</button>
      <span class="hrv-kicker">${i[a.hrSubTab]||""}</span>
    </div>
  `:"";return`
    <div class="hr-sprint-container">
      ${_t()}
      <div role="tabpanel" aria-labelledby="tab-mode-hr" tabindex="0">
        ${c}
        ${r}
      </div>
    </div>
  `}function Ve(t,e,s,r,i,c,h,u,n,p){let o=[],d=!1,v=y=>e&&!y&&!d?(d=!0,!0):!1,f=t.noteIds.find(y=>!r[y])||t.noteIds[0],g=t.taskIds.find(y=>!c[y])||t.taskIds[0],m=String(t.shortTitle||"").replace(/^\d+\.\s*/,"").trim(),T=String(t.cardLabel||"").replace(/\s*\(\d+\)\s*$/,"").trim(),b=String(t.practiceLabel||"").replace(/^Задач[аи]:\s*/i,"").trim(),w=b?b.charAt(0).toUpperCase()+b.slice(1):"",k=t.noteIds.length,H=Zt(k,"конспект","конспекта","конспектов");if(f){let y=u===t.noteIds.length,$=y?100:t.noteIds.length>0?Math.round(u/t.noteIds.length*100):0,L=At(),R=!1,_=t.noteIds.length>=2?t.noteIds.map(x=>{let I=L.find(P=>P.id===x),B=!!r[x],M=e&&!B&&!R;return M&&(R=!0),{title:String(I?.title||x).replace(/^\d+\.\s*/,"").trim(),status:B?"прочитан":"",state:B?"done":M?"next":"todo",isExam:!1,attrs:`data-hr-path-open-note="${l(x)}"`}}):null;o.push({title:k===1?"Конспект этапа":"Конспекты этапа",subtitleHTML:l(y?`Прочитано · ${k} ${H}`:m?`${k} ${H} · ${m}`:`${k} ${H} по этапу`),chipText:$>0?`${$}%`:"",isDone:y,isActive:v(y),hasPartial:u>0&&!y,attrs:`data-hr-path-open-note="${l(f)}"`,subitems:_})}if(h.length>0){let y=n===h.length,$=y?100:Math.round(n/h.length*100);o.push({title:"Карточки этапа",subtitleHTML:l(y?"Все карточки пройдены":T||"Ключевые вопросы и блиц"),chipText:$>0?`${$}%`:"",isDone:y,isActive:v(y),hasPartial:n>0&&!y,attrs:`data-hr-path-open-cards="${l(nt(t))}"`})}if(t.taskIds.length>0){let y=p===t.taskIds.length,$=y?100:Math.round(p/t.taskIds.length*100),L=Array.isArray(O)?O:[],R=!1,_=t.taskIds.length>=2?t.taskIds.map(x=>{let I=L.find(P=>P.id===x),B=!!c[x],M=e&&!B&&!R;return M&&(R=!0),{title:String(I?.title||x).replace(/^\d+\.\s*/,"").trim(),status:B?"решена":"",state:B?"done":M?"next":"todo",isExam:!1,attrs:`data-hr-path-open-task="${l(x)}"`}}):null;o.push({title:t.taskIds.length===1?"Задача этапа":"Задачи этапа",subtitleHTML:l(y?"Все задачи решены":w||"Задачи на закрепление"),chipText:$>0?`${$}%`:"",isDone:y,isActive:v(y),hasPartial:p>0&&!y,attrs:`data-hr-path-open-task="${l(g)}"`,subitems:_})}else if(t.practiceTab){let y=t.practiceTab==="pitch"?"Репетиция рассказа с таймером на 2 минуты":t.practiceTab==="offer"?"Ориентир по вилке, вопросы команде и условия оффера":"Перейти к тренировке";o.push({title:t.practiceLabel||"Практика",subtitleHTML:l(y),chipText:"",isDone:s,isActive:v(s),hasPartial:!1,attrs:`data-hr-subtab="${l(t.practiceTab)}"`})}return o}function We(){let{readMap:t,knownMap:e,solvedMap:s}=$t(),r=-1;z.forEach((o,d)=>{let v=Rt(o),f=o.noteIds.length+v.length+o.taskIds.length,g=o.noteIds.filter(m=>t[m]).length+v.filter(m=>e[m.id]===!0).length+o.taskIds.filter(m=>s[m]).length;!(f>0&&g===f)&&r===-1&&(r=d)}),r===-1&&(r=Math.max(0,z.length-1));let i=z.map((o,d)=>{let v=o.noteIds.filter($=>t[$]).length,f=Rt(o),g=f.filter($=>e[$.id]===!0).length,m=o.taskIds.filter($=>s[$]).length,T=o.noteIds.length+f.length+o.taskIds.length,b=v+g+m,w=T>0&&b===T,k=d===r&&!w,H=Ve(o,k,w,t,e,s,f,v,g,m),y=w?H.length:H.filter($=>$.isDone).length;return{stepNum:o.stepNum,duration:o.duration,title:o.title,subtitle:o.subtitle||"",pct:T>0?Math.round(b/T*100):0,statText:`${y} из ${H.length}`,isDone:w,isActive:k,goal:o.goal,rows:H}}),c=Array.isArray(Q)?Q.length:0,h=Array.isArray(Q)?Q.filter(o=>e[o.id]===!0).length:0,u=Array.isArray(O)?O.length:0,n=Array.isArray(O)?O.filter(o=>!!s[o.id]).length:0,p=we({cardsAttr:'data-hr-path-open-cards="all"',cardsMeta:h>0?`${h}/${c}`:`${c}`,tasksAttr:'data-hr-open-all-tasks="1"',tasksMeta:n>0?`${n}/${u}`:`${u}`,ariaLabel:"Свободные тренажёры HR-скрининга"}).pairHTML;return He({topExtraHTML:p,chapters:i})}function Ge(t,e,s,r){return`
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">Конспект HR-скрининга</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn c-srs-close-btn" data-hr-subtab="path" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button>
      </div>
      ${U(s,r?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",{echelon:!0,title:`Прочитано конспектов: ${t} из ${e} (${s}%)`})}
    </header>`}function Ze(){let t=At();a.hrNoteId=a.hrNoteId||(t[0]?t[0].id:"hr-note-1");let e=t.find(M=>M.id===a.hrNoteId)||t[0],s=Math.max(0,t.findIndex(M=>M.id===e.id)),r=S.hrReadNotes||{},i=!!r[e.id],c=ot(e),h=Array.isArray(c)&&c.length>0?c:[{title:e.title,html:""}];S.hrNoteSectionPos=S.hrNoteSectionPos&&typeof S.hrNoteSectionPos=="object"?S.hrNoteSectionPos:{},S.hrReadNoteSections=S.hrReadNoteSections&&typeof S.hrReadNoteSections=="object"?S.hrReadNoteSections:{},S.hrNoteChunkPos=S.hrNoteChunkPos&&typeof S.hrNoteChunkPos=="object"?S.hrNoteChunkPos:{};let u=Number(S.hrNoteSectionPos[e.id]),n=Math.min(Math.max(0,Number.isFinite(u)?u:0),h.length-1);S.hrNoteSectionPos[e.id]=n;let p=wt(h[n],e.title),o=p.chunks,d=Math.max(1,o.length),v=Number(S.hrNoteChunkPos[e.id]),f=Math.min(Math.max(0,Number.isFinite(v)?v:0),d-1);S.hrNoteChunkPos[e.id]=f;let g=f+1<d,m=n+1<h.length,T=z.find(M=>Array.isArray(M.noteIds)&&M.noteIds.includes(e.id))||null,b=S.hrReadNoteSections||{},w=q(h.map((M,P)=>({isDone:i||!!b[`${e.id}:${P}`],title:`${P+1}. ${String(M?.title||e.title||"Раздел "+(P+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+(P+1)}`,attrs:`data-hr-note-section-idx="${P}"`})),n,0),k=pe(e,t,s),H=g?'data-hr-note-chunk-more="1"':m?`data-hr-note-next-section="${n+1}"`:`${k.attrName}="${l(k.attrVal)}"`,y=g?"Дальше":m?"Следующий раздел":k.label,$=xt({id:"hr-note-quanta-beads",items:h,currentIdx:n,jumpAttr:"data-hr-note-next-section",isDoneAt:M=>!!(i||b[`${e.id}:${M}`]||M<n)}),L=rt(),R=t.filter(M=>!!r[M.id]).length,_=t.length>0?Math.min(100,Math.round(R/t.length*100)):0,x=!i&&n===0&&ft(e).allRead?'<div class="c-adapted-pill">✓ База пройдена на Пути · адаптировано под скрининг</div>':"",I=o.slice(0,f+1).map((M,P)=>`<div class="feed-chunk ${P<f?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${P}">${M||""}</div>`).join("");return`
    <div class="container srs-notes-container u-stage-wrap">
      ${Ge(R,t.length,_,L)}
      ${w}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь конспекта">
              <button type="button" class="srs-breadcrumb-track hrv-label-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга"><svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg><span>${T?`Этап ${T.stepNum}`:"HR-скрининг"}</span></button>
              <span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic hrv-soft-bold">${l(e.title)}</span>
            </nav>
            <div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0">
              <button type="button" class="btn btn-ghost srs-return-to-card-btn c-hr-done-toggle ${i?"is-read":""}" data-hr-toggle-note-done="${l(e.id)}">${i?"✓ Изучено":"Отметить"}</button>
            </div>
          </div>
          ${x}
          <h2 class="srs-note-step-title u-my-bar">${j(p.title||e.title)}</h2>
          <div class="note-canvas-body hrv-prose-lead">
            ${n===0&&e.summary?`<div class="hr-note-lead-card"><p class="hr-note-lead-text">${l(e.summary)}</p></div>`:""}
            <div class="scroll-feed feed-container u-card-answer-flow" id="hr-note-feed">${I}</div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto">
          ${$}
          <button type="button" id="hr-note-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${H}><span>${l(y)}</span></button>
        </div>
      </footer>
    </div>`}function Ye(t){let e=z.find(r=>r.taskIds?.includes(t.id))||null,s="";if(e?.taskIds){let r=e.taskIds.indexOf(t.id);if(r<e.taskIds.length-1)s=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-task-select="${l(e.taskIds[r+1])}">Следующая задача (${r+2}/${e.taskIds.length})</button></div>`;else{let i=e.practiceTab==="offer"?"Задачи решены · К условиям оффера":e.practiceTab==="pitch"?"Задачи решены · К питчу":"Задачи этапа решены · На Путь";s=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-subtab="${l(e.practiceTab||"path")}">${l(i)}</button></div>`}}return`
    <div class="hrv-divider-top">
      <div class="c-accent-eyebrow">Разбор эталонного решения</div>
      <pre class="hrv-code-box">${l(t.solution)}</pre>
      <div class="hrv-note-sm"><b>Сложность:</b> ${l(t.complexity||"Время: O(N), Память: O(N)")}</div>
      ${s}
    </div>`}function Je(){a.hrTaskId=a.hrTaskId||"hr-task-1",a.hrTaskDrafts=a.hrTaskDrafts||{},a.hrTaskRunStatus=a.hrTaskRunStatus||null,a.hrTaskRunOutput=a.hrTaskRunOutput||"",a.hrTaskHintLevel=a.hrTaskHintLevel||0;let t=O.find(T=>T.id===a.hrTaskId)||O[0],e=a.hrTaskDrafts[t.id]!==void 0?a.hrTaskDrafts[t.id]:t.initialCode,s=S.hrSolvedTasks||{},r=J({runStatus:a.hrTaskRunStatus,runOutput:a.hrTaskRunOutput,drawerTab:a.hrDrawerTab||"tests",drawerCollapsed:a.hrDrawerCollapsed,tabAttr:"data-hr-drawer-tab",toggleAttr:'data-hr-drawer-toggle="1"',dataAttr:'data-hr-drawer="1"',passSubtitle:"Задача решена по стандартам скрининга.",passExtraHTML:Ye(t)}),i=t.hints?.length?t.hints:[t.hint||"Внимательно проверьте входные данные и ожидаемый результат."],c=Math.min(a.hrTaskHintLevel||0,i.length),h=X(i,c,{mode:"count",formatFn:T=>K(T,{inline:!0})}),u=a.hrTasksAllMode?null:z.find(T=>Array.isArray(T.taskIds)&&T.taskIds.includes(t.id)),n=u&&Array.isArray(u.taskIds)&&u.taskIds.length?u.taskIds.map(T=>O.find(b=>b.id===T)).filter(Boolean):O,p=Math.max(0,n.findIndex(T=>T.id===t.id)),o=p<n.length-1?n[p+1]:t,d=!!s[t.id],v=q(n.map((T,b)=>({isDone:!!s[T.id],title:`${b+1}. ${T.title}`,attrs:`data-hr-task-select="${l(T.id)}"`})),p,0),f=`
    <nav class="srs-note-breadcrumbs hrv-crumb-bar" aria-label="Путь задачи">
      <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${u?`Этап ${u.stepNum}`:"HR-скрининг"}</button>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Задача ${p+1} из ${n.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">${l(t.topic)}</span>
    </nav>`,g=`${t.vocalPlan?`<details class="hrv-tray-box"><summary class="hrv-details-head"><span>Что проговорить вслух интервьюеру</span><span class="u-fs-72 u-muted">Раскрыть ▾</span></summary><div class="hrv-body-text">${K(t.vocalPlan,{inline:!0})}</div></details>`:""}${c>0?'<div class="u-mt-8"><button type="button" class="btn btn-ghost hrv-pill-muted" data-hr-task-reset-hints="true">↺ Скрыть подсказки</button></div>':""}`,m=p<n.length-1;return`
    <div class="hrv-container">
      ${v}
      ${tt({breadcrumbsHTML:f,isSolved:d,title:t.title,socraticHints:i,hintLevel:c,hintAttr:'data-hr-task-next-hint="true"',descHTML:K(t.desc),examplesHTML:Y(t,t.desc),leftExtraHTML:g,hintsHTML:h,editorId:"hr-task-editor",codeDraft:e,minHeight:270,resetAttr:`data-hr-task-reset="${l(t.id)}"`,drawerHTML:r,isPassed:a.hrTaskRunStatus==="pass"||d,runAttr:`data-hr-task-run="${l(t.id)}"`,runStatus:a.hrTaskRunStatus,nextAttr:m?`data-hr-task-select="${l(o.id)}"`:"",nextLabel:m?"Следующая задача":""})}
    </div>`}function Xe(t){let e=It[t]||It.python,s=Ht[e.key]||Ht.python;N.trackKey!==e.key&&Object.assign(N,{trackKey:e.key,codeDraft:at(s.id,s.initialCode),hintLevel:0,runStatus:null,runOutput:""});let r=(S.passedBosses||[]).includes(e.key)||N.runStatus==="pass",i=r?0:N.runStatus==="running"?35:100,c=lt(s),h=["Уровень 0 (Zero Hint – Граничные условия)","Уровень 1 (Conceptual Hint – Концепция)","Уровень 2 (Structural Hint – Декомпозиция)","Уровень 3 (Tactical Hint – Сигнатура и контракт)"],u=c.slice(0,N.hintLevel).map((o,d)=>C`<div class="hint-box"><strong>${h[d]||"Уровень опоры "+d}:</strong> ${W(o)}</div>`),n="";N.runStatus==="running"?n=C`<div class="test-running-shimmer u-mt-10">⚔️ Атака на Босса: прогоняю боевые тесты модуля…</div>`:N.runStatus==="pass"?n=C`<div class="result-box--pass correct-pulse-anim">${ut.check} 👑 Босс модуля «${e.title}» повержен! Все навыки модуля повышены до 100 MP!\n${N.runOutput||""}</div>`:N.runStatus==="fail"&&(n=C`<div class="result-box--fail">Испытание Босса пока не пройдено:\n${N.runOutput||""}</div>`);let p=r?C`

    <div class="boss-victory-banner">

      <div class="bmk-hero-icon">🏆👑✨</div>

      <div>

        <div class="bmk-card-title">Босс модуля «${e.title}» повержен!</div>

        <div class="meta bmk-text-sm">Все навыки трека получили ранг Мастерства (100 MP).</div>

      </div>

    </div>`:"";return C`

    <div class="container">

      <a href="#${e.routePrefix}" class="back-link">${ut.chevronLeft} ${e.backLabel}</a>

      <div class="microstep-card boss-arena-card">

        <div class="bmk-head-row">

          <span class="topic-badge u-m0">${s.tier} · ${s.topic}</span>

          ${r?C`<span class="state-tag state-tag--mastered u-m0">👑 Босс взят</span>`:C`<span class="state-tag state-tag--available u-m0">Финальное испытание модуля</span>`}

        </div>

        <div class="boss-hp-wrap boss-hp-bar">

          <div class="boss-hp-header boss-hp-bar__label">

            <span>🐉 HP Босса модуля «${e.title}»</span>

            <span class="boss-hp-val">${i}% HP</span>

          </div>

          <div class="boss-hp-track">${Tt("boss-hp-fill boss-hp-bar__fill",i)}</div>

        </div>

        ${p}

        <h1 class="u-mb-10">👑 ${s.title}</h1>

        <div class="lesson-theory u-mb-14">${W(K(s.desc))}</div>

        ${fe("boss-code-editor",N.codeDraft,"min-height:240px;","boss-code-editor")}

        <div class="bmk-actions-row">

          <button class="btn btn-primary" data-boss-run="${e.key}">${ut.play} Проверить решение Босса (Ctrl+Enter)</button>

          <button class="btn btn-ghost" data-boss-hint${Qt("disabled",N.hintLevel>=c.length)}>💡 Сократовская наводка (${N.hintLevel}/${c.length})</button>

          <button class="btn btn-ghost" data-boss-reset="${e.key}">Сбросить шаблон</button>

        </div>

        ${n}

        ${u}

      </div>

    </div>`}function ts(){let t=ht[a.taskId]||Gt[0];a.codeDraft||(a.codeDraft=at(t.id,t.initialCode));let e=lt(t),s=X(e,a.hintLevel,{mode:"count"}),r=J({runStatus:a.runStatus,runOutput:a.runOutput,drawerTab:a.liveDrawerTab||"tests",drawerCollapsed:a.liveDrawerCollapsed,tabAttr:"data-mock-drawer-tab",toggleAttr:'data-mock-drawer-toggle="1"',dataAttr:'data-mock-drawer="live"',passSubtitle:"Live-Coding раунд успешно пройден (+40 XP)."}),i=ye(),c=i!=="all"?mt(i):{tier:"all",icon:"🌐",shortTitle:"Все 4 эшелона"},h=Nt().slice(0,25).map(x=>x.id),u=a.echelonFilter==="auto"||i==="all"?Lt:Lt.filter(x=>vt(x)===i),p=Array.from(new Set([t.id].concat(u).concat(h))).filter(x=>ht[x]).map(x=>{let I=ht[x],B=mt(vt(I.id));return`<option value="${l(I.id)}" ${I.id===t.id?"selected":""}>#${l(I.id)} [${l(B.shortLabel)} · ${l(I.tier)}] ${l(I.title)} (${l(I.topic)})</option>`}).join(""),o=mt(vt(t.id)),v=String(t.desc||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().replace(/^(?:Задание|Задача)\s*[:·\-–—]?\s*/i,"").replace(/[.]\s*$/,""),f=String(t.title||"").replace(/[.]\s*$/,""),g=!v||v===f,m=1200,T=138.2,b=(T*(1-a.secondsLeft/m)).toFixed(1),w=a.secondsLeft<=600,k=a.secondsLeft<=180,H=k?"#ef4444":w?"#d97706":"var(--moss)",y=k?" mock-timer--danger":w?" mock-timer--warn":"",$=Xt().filter(x=>!Jt(x.id).isInDevelopment),L=a.echelonFilter==="auto"||a.echelonFilter==="all"?a.echelonFilter:Yt(a.echelonFilter),R=`
    <span class="topic-badge u-m0">Live-Coding #${t.id} · ${t.tier} · ${t.topic}</span>
    <span class="echelon-badge ${o.badgeClass}">${o.shortLabel}</span>
  `;return`
    <div class="mock-live-ide-wrap">
      <div class="mock-live-toolbar bmk-toolbar-card">
        <div class="mock-timer-ring-wrap mock-timer-wrap${y} bmk-gap-md">
          <svg class="mock-timer-svg circular-progress-ring" width="42" height="42" viewBox="0 0 54 54" aria-hidden="true">
            <circle class="mock-timer-ring-bg mock-timer-circle-bg" cx="27" cy="27" r="22" fill="none" stroke-width="4"></circle>
            <circle id="mock-timer-ring-fg" class="mock-timer-ring-fg mock-timer-circle-fg" cx="27" cy="27" r="22" fill="none" stroke="${H}" stroke-width="4" stroke-dasharray="${T}" stroke-dashoffset="${b}"></circle>
          </svg>
          <div>
            <div class="bmk-caption-muted">Регламент 20 мин</div>
            <div id="mock-timer-display" class="c-timer-display${k?" c-timer-display--danger":w?" c-timer-display--warn":""}">${Z(a.secondsLeft)}</div>
          </div>
        </div>
        <div class="bmk-chips-row">
          <select id="mock-echelon-select" class="code-editor bmk-chip-auto">
            <option value="auto" ${L==="auto"?"selected":""}>🎯 Авто (${c.icon} Эшелон ${c.tier})</option>
            ${$.map(x=>`<option value="${x.id}" ${L===x.id?"selected":""}>${x.icon} Эшелон ${x.tier} · ${x.shortTitle}</option>`).join("")}
            <option value="all" ${L==="all"?"selected":""}>🌐 Все 4 эшелона</option>
          </select>
          <button type="button" class="btn ${a.running?"btn-clay":"btn-primary"} bmk-pill-plain" data-mock-timer-toggle>${a.running?"⏸ Пауза":"▶ Старт 20:00"}</button>
          <button type="button" class="btn btn-ghost bmk-pill-sm" data-mock-timer-reset title="Сброс таймера">↺</button>
          <button type="button" class="btn btn-ghost bmk-pill-md" data-mock-random-task>🎲 Случайная</button>
        </div>
      </div>
      <div class="u-mb-14">
        <select id="mock-task-select" class="code-editor bmk-opt-btn">${p}</select>
      </div>
      ${tt({stageBadgeHTML:R,title:t.title,socraticHints:e,hintLevel:a.hintLevel,hintAttr:"data-mock-hint",descHTML:g?"":K(String(t.desc||"")),examplesHTML:Y(t,String(t.desc||"")),leftExtraHTML:`
    <div class="chat-bubble chat-bubble--interviewer u-mt-12">
      <div class="chat-bubble__author">🎙️ Tech Lead · Сократический интервьюер</div>
      <div>Оцени контракт функции, граничные случаи и асимптотику <span class="math-formula">O(n)</span> до написания кода.</div>
    </div>
  `,hintsHTML:s,editorId:"mock-code-editor",codeDraft:a.codeDraft,minHeight:260,resetAttr:`data-mock-reset="${t.id}"`,drawerHTML:r,isPassed:a.runStatus==="pass",runAttr:`data-mock-run="${t.id}"`,runStatus:a.runStatus,nextAttr:"data-mock-random-task",nextLabel:"Другая задача"})}
    </div>
  `}function es(){(!D.authStatus?.checked||D.authStatus.authenticated&&!D.privateProfileData)&&ge(),a.tab==="hr"&&(a.hrSubTab==="star"||a.hrRehearsalSubTab==="star")&&(a.hrRehearsalSubTab="questions",a.tab="star");let t=!!(A.techInterview&&A.techInterview.activeMode==="tech"),e=a.tab||"hr",s=a.hrSubTab||"path",r=e==="live"||e==="star"||e==="hr"&&!t&&["notes","tasks","rehearsal"].includes(s),i=t&&A.techInterview&&["lesson","cards","tasks","srs"].includes(A.techInterview.subView)?A.techInterview.subView:"path",c=e==="live"||e==="hr"&&(t&&["path","lesson","cards","tasks","srs"].includes(i)||!t&&["path","notes","tasks"].includes(s)),h=$t(),u=e==="hr"&&t?gt():null,n=u?u.overallPct:h.overallPct,p=u?`${u.doneUnits}/${u.totalUnits}`:`${h.doneUnits}/${h.totalUnits}`,o=e==="hr"&&t,d=o&&i!=="path"||e==="hr"&&!t&&s==="notes",v=d?"":Se(n,p,c),f=d||o&&i==="path"?"":Me(),g="";return e==="hr"?g=Ne():e==="live"?g=ts():g=Mt(),C`
    <div class="container cards-hub-container lesson-monolith-shell ${r?"lesson-monolith-shell--wide":""} mock-monolith-shell${c?" mock-monolith-shell--canvas":""}">
      ${W(v)}
      ${W(f)}
      ${W(g)}
    </div>
  `}export{Ot as buildHrOfferTaxBreakdownHTML,Dt as buildTechTheoryReviewDockHTML,De as closeIdeNoteModal,Bt as getHrOfferSalaryPhrase,Nt as getMockCandidateTasks,Pt as getTechInterviewPoolCards,_e as renderEventsModalHTML,es as viewMockInterview,Xe as viewModuleBoss};
