import{a as Nt,b as xt,c as we,d as xe,f as Se,g as Me,h as Dt,j as He,k as Le,l as Ie}from"./chunk-chunk-G2SSTEZL.js";import{a as J,b as X,c as tt,e as it}from"./chunk-chunk-TJLLJZT6.js";import{c as ge}from"./chunk-chunk-FOWXICHT.js";import{c as ye,d as Bt}from"./chunk-chunk-H2BS6KCO.js";import{c as De,e as Y,f as fe}from"./chunk-chunk-WKIY26CF.js";import{c as $t}from"./chunk-chunk-4P7N3HIG.js";import"./chunk-chunk-PN63VV2Z.js";import{A as q,b as j,d as ve,e as K,g as V,n as nt,o as yt,r as ke,s as wt,u as $e,z as Te}from"./chunk-chunk-7K5QQYSD.js";import{De as ft,Ee as At,Ge as ie,Ie as oe,Je as gt,K as E,Ke as Pt,L as Ut,Le as le,N as Kt,Na as et,Ne as kt,Oe as ce,P as O,Q as ut,R as Q,Re as de,S as Vt,Se as ue,T as Wt,Te as be,U as z,Ue as he,V as Mt,Ve as pe,W as G,We as me,X as Ht,a as lt,ba as _,de as It,ee as te,fa as S,g as ct,ge as ee,ha as A,he as Ct,ib as st,ie as at,je as se,jf as Tt,ke as rt,kf as U,le as ae,m as l,me as vt,nb as Z,o as W,oe as Rt,p as Qt,pa as N,qa as a,qc as Yt,qe as F,r as C,rc as pt,tb as Zt,tc as Jt,u as dt,ud as mt,va as Gt,ve as re,wa as bt,wb as Lt,xa as ht,yc as Xt,ze as ne}from"./chunk-chunk-DPXEHG5V.js";function _t(t){let e=t.ti||A.techInterview||F(),s=t.task,r=t.stage||null,i=rt(s.id),c=et(s.id,s.initialCode||""),u=e._ideRunTaskId===s.id,b=u?e._ideRunStatus:null,o=u&&e._ideRunOutput||"",h=it(s),n=u?Math.min(e._ideHintLevel||0,h.length):0,d=t.cheatStageId||r?.id||"",g=typeof t.cheatIdx=="number"&&t.cheatIdx>=0?t.cheatIdx:-1,p=!!(d&&g>=0&&r&&Array.isArray(r.cheatsheet)&&r.cheatsheet[g]),k=i||b==="pass",$=de(s,k);ue();let m=Math.round($.budgetSec/60),f=!$.solved&&$.elapsedSec>=$.budgetSec,w=($.solved?" is-solved":f?" is-over-budget":"")+($.paused&&!$.solved?" is-paused":""),T=$.solved?"✓":$.paused?"▶":"⏱",M=$.solved?`Задача решена за ${It($.elapsedSec)}`:$.paused?"Нажмите, чтобы продолжить таймер":`Ориентир самостоятельного решения: ${m} мин. Клик — пауза.`,v=f&&!$.nudgeDismissed?te(s.id,$.budgetSec,n<h.length,p):"",y=J({runStatus:b,runOutput:o,drawerTab:e._ideDrawerTab||"tests",drawerCollapsed:e._ideConsoleCollapsed,tabAttr:"data-ti-drawer-tab",toggleAttr:'data-ti-console-toggle="1"',dataAttr:'data-ti-drawer="1"',passExtraHTML:o?`<pre class="ttv-code-out">${l(o)}</pre>`:""}),L=X(h,n,{mode:"count",formatFn:qt=>j?j(qt):qt}),P=t.nextBtnAttr||'data-ti-lesson-next="true"',D=t.nextBtnLabel||(k?"Следующая задача":"Пропустить"),x=String(s.desc||"").replace(/(<p[^>]*>\s*)?<strong>\s*Задание\s*:\s*<\/strong>\s*/i,"$1"),I=j(x),B=Y(s,I),H=xt({itemKey:`task:${s.id}`,itemType:"task",taskId:s.id,extraClass:"ti-srs-rate-grid--ide"}),R=t.stageBadgeText?`<span class="u-fs-74 u-fw-700 u-muted">${l(t.stageBadgeText)}</span>`:"",ot=`
    <button type="button" class="ti-ide-timer${w}" id="ti-ide-timer-btn" data-ti-timer-toggle="${s.id}" data-ti-timer-budget="${$.budgetSec}" title="${l(M)}" aria-label="Таймер бюджета задачи">
      <span class="ti-ide-timer__ico" id="ti-ide-timer-ico" aria-hidden="true">${T}</span>
      <span id="ti-ide-timer-elapsed">${It($.elapsedSec)}</span>
      <span class="ti-ide-timer__sep">/</span>
      <span class="ti-ide-timer__budget">${m} мин</span>
    </button>`;return tt({stageBadgeHTML:R,isSolved:i,title:s.title,socraticHints:h,hintLevel:n,hintAttr:`data-ti-ide-hint="${s.id}"`,noteBtnAttr:p?`data-ti-open-cheat-modal="${l(d)}:${g}" data-ti-cheat-task-id="${s.id}"`:"",noteBtnTitle:"Открыть нужный параграф конспекта (можно двигать и закреплять)",descHTML:I,examplesHTML:B,leftExtraHTML:`<div id="ti-ide-budget-nudge-slot">${v}</div>`,hintsHTML:L,toolsExtraHTML:ot,resetAttr:`data-ti-ide-reset="${s.id}"`,editorId:"ti-ide-editor",codeDraft:c,minHeight:260,drawerHTML:y,isPassed:k,passedTopHTML:H,runAttr:`data-ti-ide-run="${s.id}"`,runStatus:b,nextAttr:P,nextLabel:D})}function Ce(){let t=A.techInterview||F(),e=be(),s=e.filter(f=>f.solved).length,r=e.length-s,i=e.length>0?Math.round(s/e.length*100):0,c=Math.max(8,Math.min(100,i)),u=Tt(i),b=t.tasksFilter||"all",o=!!t._tasksFiltersOpen,h=b!=="all",n=he(t),d=n.find(f=>f.taskId===t.activeTaskId)||n.find(f=>!f.solved)||n[0]||e[0]||null;d&&(t.activeTaskId=d.taskId);let g=`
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
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${o||h?"is-active":""}" data-ti-tasks-toggle-filters="true" aria-expanded="${o?"true":"false"}" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn srs-hdr-close-static" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(c,u.bg,{thin:!0})}
    </header>
  `,p=(E||[]).map(f=>{let w=e.filter(v=>v.stageId===f.id);if(w.length===0)return"";let T=w.filter(v=>v.solved).length,M=String(f.shortTitle||f.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-tasks-drawer-stage-btn ${b===f.id?"active":""}" data-ti-tasks-filter="${f.id}">
        <span>${String(f.stepNum).padStart(2,"0")} · ${l(M)}</span>
        <span class="ttv-mono-dim">${T}/${w.length}</span>
      </button>
    `}).join(""),k=n.length>0?n.map(f=>`
        <button type="button" class="ti-tasks-drawer-item ti-touch-btn ${d&&d.taskId===f.taskId?"is-current":""}" data-ti-tasks-pick="${f.taskId}">
          <span class="ti-tasks-drawer-item__main">
            <span class="ti-tasks-drawer-item__title">${l(f.title)}</span>
            <span class="ti-tasks-drawer-item__sub">Этап ${f.stageNum} · ${l(f.stageShort)}</span>
          </span>
          <span class="ti-srs-kind-pill ${f.solved?"":"ti-srs-kind-pill--muted"}">${f.solved?"✓ Решена":"Новая"}</span>
        </button>
      `).join(""):'<div class="ttv-empty-cell">По этому фильтру задач нет.</div>',$=o?`
    <div class="ti-cards-filter-drawer u-mb-14">
      <div class="ti-cards-filter-quick ttv-grid-3">
        <button type="button" class="ti-cards-filter-seg ${b==="all"?"active":""}" data-ti-tasks-filter="all">
          <span>Все</span><span class="ti-cards-filter-seg-cnt">${e.length}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${b==="todo"?"active":""}" data-ti-tasks-filter="todo">
          <span>Нерешённые</span><span class="ti-cards-filter-seg-cnt">${r}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${b==="done"?"active":""}" data-ti-tasks-filter="done">
          <span>Решённые</span><span class="ti-cards-filter-seg-cnt">${s}</span>
        </button>
      </div>
      ${p?`<div class="ti-tasks-drawer-stages">${p}</div>`:""}
      <div class="ti-tasks-drawer-list">${k}</div>
    </div>
  `:"",m="";if(!d)m=`
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Задач по фильтру нет</h3>
        <p class="ttv-lead-md">Сбросьте фильтр, чтобы открыть все ${e.length} задач техсобеса.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-tasks-filter="all">Показать все задачи</button>
      </div>
    `;else if(!d.task)!_.ideTasksReady&&!t._ideAutoLoadAttempted&&(t._ideAutoLoadAttempted=!0,ht().then(()=>{ct()}).catch(f=>lt("views/tech_interview_view",f))),m=`
      <div class="card srs-empty-glow-card u-zen-empty-compact">
        <h3 class="u-zen-title-xs">Загружаем базу задач Zen IDE...</h3>
        <p class="ttv-lead-sm">Если загрузка задержалась, нажмите «Повторить».</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-ide-retry="1">Повторить загрузку</button>
      </div>
    `;else{let f=Math.max(0,n.findIndex(T=>T.taskId===d.taskId)),w=n.length>1;m=String(_t({ti:t,task:d.task,stage:d.stage,cheatStageId:d.stageId,cheatIdx:d.theoryIdx,stageBadgeText:`Этап ${d.stageNum} · ${d.stageShort} · ${f+1} / ${Math.max(1,n.length)}`,nextBtnAttr:'data-ti-tasks-next="true"',nextBtnLabel:w?"Следующая задача":"К этапам"}))}return`
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide ttv-container">
      ${g}
      ${$}
      ${m}
    </div>
  `}function St(){let t=G.find(c=>c.id===a.starScenarioId)||G[0],e=a.starEval,s=G.map((c,u)=>`
    <button type="button" class="mock-rail-item ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span class="mock-rail-idx">${u+1}</span>
      <span class="mock-rail-title">${l(c.title.split(":")[0])}</span>
    </button>
  `).join(""),r=G.map(c=>`
    <button type="button" class="mock-subtab-btn ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span>${l(c.title.split(":")[0])}</span>
    </button>
  `).join(""),i="";if(e){let c=!!(e.passed||e.pass);if(Array.isArray(e.checks)){let u=e.checks.map(b=>`<div class="ttv-line-gap">${b.ok?"✓":"✗"} ${b.label}</div>`).join("");i=`
        <div class="mock-glass-box ${c?"mock-glass-box--emerald":"mock-glass-box--carmine"} u-mt-14">
          <strong class="${c?"c-star-pass":"c-star-fail"}">Оценка STAR-ответа: ${e.score} из ${e.total} критериев</strong>
          <div class="u-mt-6">${u}</div>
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
            <div class="ttv-label-muted">🎤 Таймер устного питча (2 мин)</div>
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
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>S — Situation (Контекст, стек)</span><span>${String(a.starS||"").trim().length>=25?"✓":"≥25 симв."}</span></label>
              <textarea id="star-s-input" class="code-editor u-textarea-sm" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${l(a.starS)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>T — Task (Инженерная цель)</span><span>${String(a.starT||"").trim().length>=20?"✓":"≥20 симв."}</span></label>
              <textarea id="star-t-input" class="code-editor u-textarea-sm" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${l(a.starT)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>A — Action (Личный вклад: «Я…»)</span><span>${String(a.starA||"").trim().length>=35?"✓":"глагол «Я»"}</span></label>
              <textarea id="star-a-input" class="code-editor ttv-input-area" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${l(a.starA)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>R — Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(a.starR||""))?"✓":"числа/%"}</span></label>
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
  `}function Et(t){let e=_.privateProfileData?.ui||{},s=Number(t)||e.defaultOfferSalary||85e3,r=Math.round(s/.87),i=Math.round(r*1.3);if(e.offerTaxMode==="ip_npd"){let c=Math.round(s/.94);return C`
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
  `}function Ee(t,e,s,r,i,c,u){let b=t.knownCards||{},o=t.readNotes||{},h=t.readSteps||{},n=[],d=0,g=0;return s.forEach((p,k)=>{let $=typeof p.theoryIdx=="number"&&p.theoryIdx>=0?p.theoryIdx:c;if(p.type==="practice"){if(!u)return;let m=k===r;m&&(d=n.length),n.push({isActive:m,isDone:!!t.completedStages?.[e.id]||!!h[`${e.id}:practice`],extraCls:"milestone",title:`${n.length+1}. Финал этапа`,attrs:`data-ti-lesson-goto="${k}"`});return}if($===i){if(p.type==="theory"){let m=nt(p),f=!!o[e.id]||!!h[`${e.id}:theory:${p.theoryIdx}`],w=t?.readTheorySections||{},T=k===r?Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,m.length-1)):-1;m.forEach((M,v)=>{let y=k===r&&v===T;y&&(d=n.length);let L=String(M?.title||p.title||"Раздел "+(v+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+(v+1);n.push({isActive:y,isDone:f||!!w[`${e.id}:${p.theoryIdx}:${v}`],title:`${n.length+1}. ${L}`,attrs:`data-ti-lesson-goto="${k}" data-ti-section-idx="${v}"`})})}else if(p.type==="card"){let m=k>0?s[k-1]:null,f=m&&typeof m.theoryIdx=="number"&&m.theoryIdx>=0?m.theoryIdx:c;if(m?.type!=="card"||f!==i){let w=[];for(let v=k;v<s.length&&s[v].type==="card"&&(typeof s[v].theoryIdx=="number"&&s[v].theoryIdx>=0?s[v].theoryIdx:c)===i;v++)w.push({stItem:s[v],sIdx:v});let T=w.find(v=>b[v.stItem.card.id]!==!0),M=w.some(v=>v.sIdx===r);M&&(d=n.length),n.push({isActive:M,isDone:w.length>0&&w.every(v=>b[v.stItem.card.id]===!0),extraCls:"dot-card",title:`${n.length+1}. ${p.deckTitle?`Карточки: ${p.deckTitle}`:"Карточки"} (${w.length})`,attrs:`data-ti-lesson-goto="${T?T.sIdx:k}"`})}}else if(p.type==="ide_task"){g+=1;let m=k===r;m&&(d=n.length),n.push({isActive:m,isDone:rt(p.task.id)||m&&t._ideRunTaskId===p.task.id&&t._ideRunStatus==="pass",title:`${n.length+1}. Задача ${g}: ${p.task.title}`,attrs:`data-ti-lesson-goto="${k}"`})}}}),{necklaceMeta:n,activeBeadIdx:d}}function Oe(t,e,s,r,i,c){let u=t.readNotes||{},b=t.readSteps||{},o=nt(r),h=Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,o.length-1));t.lessonSectionIdx=h;let n=yt(o[h],r.title),d=n.chunks,g=Math.max(1,d.length),p=Math.min(Math.max(0,Number(t.lessonChunkIdx)||0),g-1);t.lessonChunkIdx=p;let k=p+1<g,$=h+1<o.length,m=s[i+1]||null,f=k?'data-ti-theory-chunk-more="1"':$?`data-ti-theory-next-section="${h+1}"`:'data-ti-lesson-next="true"',w=k?"Дальше":$?"Следующий раздел":m&&m.type==="theory"?"Следующая тема":m&&m.type==="practice"?"Завершить этап":"Дальше",T=wt({id:"ti-note-quanta-beads",items:o,currentIdx:h,jumpAttr:"data-ti-theory-next-section",isDoneAt:R=>!!(u[e.id]||b[`${e.id}:theory:${r.theoryIdx}`]||R<h)}),M=`theory:${e.id}:${r.theoryIdx}`,v=t?.srs?.[M]?t.srs[M]:null,y=re(v),D=(!(!!u[e.id]||!!b[`${e.id}:theory:${r.theoryIdx}`])&&h===0?vt(r):{allRead:!1}).allRead?'<div class="c-adapted-pill c-adapted-pill--mr">✓ База пройдена на Пути · адаптировано под собеседование</div>':"",I=`
    <div class="ti-lesson-clean-body tlv-pad-y">
      ${y?`<div class="c-ti-err-pill">${l(ee(v))}</div>`:""}${D}
      <h2 class="tlv-lesson-title">${j(n.title||r.title)}</h2>
      <div class="scroll-feed feed-container u-card-answer-flow" id="ti-note-feed">
        ${d.slice(0,p+1).map((R,ot)=>`<div class="feed-chunk ${ot<p?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${ot}">${R||""}</div>`).join("")}
      </div>
    </div>`,B=`<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${f}><span>${w}</span></button>`,H=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto" id="ti-theory-dock-wrap">
        ${T}
        ${k?B:!$&&y?Nt(M):B}
      </div>
    </footer>`;return{bodyHTML:I,fixedDockHTML:H}}function je(t,e,s){let r=e.card,i=t.knownCards||{},c=!!t.cardFlipped,u=V(r.q),b=V(r.answer),o=V(r.trap),h=i[r.id]===!0?"Знаю":i[r.id]===!1?"Повторить":"Новая",n='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',d='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',g=typeof e.clusterCardIdx=="number"?e.clusterCardIdx:e.cardIdx,p=typeof e.clusterCardTotal=="number"&&e.clusterCardTotal>0?e.clusterCardTotal:e.cardTotal,k=p>1?ke({id:"ti-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${g+1} из ${p}`,beadsHTML:$e(g,p)}):"";return`
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage tlv-card-stage">
        <div class="fc-card demo-card ti-card-rich ${c?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${c?"true":"false"}" data-ti-flip="true">
          <div class="card-face card-front fc-card-front">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8">
                <span class="srs-card-status-badge c-card-badge c-card-badge--ok">${h}</span>
              </div>
              <span class="fc-card-counter-badge">${g+1} / ${p}</span>
            </div>
            <div class="fc-card-body fc-q tlv-question-lead">${u}</div>
          </div>
          <div class="card-face card-back fc-card-back">
            <div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip">${n}<span>Ответ</span></span></div>
              <div class="fc-top-actions-cluster u-flex-shrink0-8">
                <span class="fc-card-counter-badge">${g+1} / ${p}</span>
                <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-ti-flip="true">${d}<span>К вопросу</span></button>
              </div>
            </div>
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub c-fc-q-sub--sm">${u}</div>
            <div class="fc-divider c-fc-divider"></div>
            <div class="fc-a-mastery c-fc-a-mastery">${b}</div>
              ${r.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${o}</div></div>`:""}
            </div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock u-mt-14">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
          ${k}
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${c?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
        </div>
        ${xt({itemKey:`card:${r.id}`,itemType:"card",cardId:r.id,id:"ti-rating-panel",extraClass:c?"":"srs-hidden",style:c?"display:grid !important;":"display:none !important;"})}
      </footer>
    </div>`}function ze(t,e,s,r,i,c){if(r.type==="ide_task"){let o=r.task;if(o._unavailable){t._ideAutoLoadAttempted||(t._ideAutoLoadAttempted=!0,ht().then(()=>ct()).catch(p=>lt("views/tech_interview_view",p)));let g=typeof location=="object"&&location.protocol==="file:";return`
        <div class="card srs-empty-glow-card srs-zen-rest-screen tlv-empty-card">
          <div class="c-zen-pill-tag">Практика в Zen IDE</div>
          <h2 class="tlv-empty-title">${l(o.title)}</h2>
          <p class="tlv-empty-desc">
            ${g?"База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.":"Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/."}
          </p>
          <div class="tlv-actions-narrow">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-ide-retry="${o.id}"><span>Повторить загрузку</span></button>
            <button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>
          </div>
        </div>`}let h=s[i+1]||null,n=rt(o.id)||t._ideRunTaskId===o.id&&t._ideRunStatus==="pass",d=!h||h.type==="practice"?"Завершить этап":h.type==="ide_task"?"Следующая задача":h.type==="card"?"К карточкам":"Следующая тема";return _t({ti:t,task:o,stage:e,cheatStageId:r.stageId||e?.id||"",cheatIdx:typeof r.theoryIdx=="number"&&r.theoryIdx>=0?r.theoryIdx:-1,nextBtnAttr:'data-ti-lesson-next="true"',nextBtnLabel:n?d:"Пропустить"})}let u=E.find(o=>o.stepNum===e.stepNum+1)||null,b=r.isProjectDefense?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-mock-tab="star"><span>Перейти к практике (STAR)</span></button>${u?`<button type="button" class="btn btn-ghost ti-touch-btn tlv-btn-outline" data-ti-start-lesson="${l(u.id)}">Следующий этап: ${l(u.title)}</button>`:""}`:u?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-start-lesson="${l(u.id)}"><span>Следующий этап: ${l(u.title)}</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-subview="path"><span>Вернуться на Путь</span></button>';return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen tlv-done-card">
      <div class="c-zen-pill-tag">Финал этапа ${e.stepNum}</div>
      <h2 class="u-zen-title-md">${l(r.title)}</h2>
      <p class="tlv-done-desc">
        ${r.isProjectDefense?"Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.":"Теория, карточки и лайвкодинг этапа пройдены."}
      </p>
      <div class="tlv-actions-col">${b}</div>
    </div>`}function Re(){let t=A.techInterview||F(),e=E.find(H=>H.id===t.lessonStageId)||E[0],s=ae(e),r=Math.max(0,Math.min(Math.max(1,s.length)-1,Number(t.lessonStepIdx)||0));t.lessonStepIdx=r;let i=s[r]||s[0],c=st(),u=Math.max(0,(Array.isArray(e.cheatsheet)?e.cheatsheet.length:1)-1),b=i&&typeof i.theoryIdx=="number"&&i.theoryIdx>=0?i.theoryIdx:u,{necklaceMeta:o,activeBeadIdx:h}=Ee(t,e,s,r,b,u,b===u),n=ft(),d=n?E.length>0&&n.doneStages>=E.length?100:Math.max(0,Math.min(100,Number(n.overallPct)||0)):0,g=c?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",p=!!t._fromSrsQueue,k=p?ne(t):null,$=k?Math.max(1,k.due.length):1,m=Math.max($,Number(t._srsStreamTotal)||$),f=Math.min(m,Math.max(1,m-$+1)),w=p?Math.max(8,Math.min(100,Math.round(f/m*100))):d,T=`
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">${p?"Повторение техсобеса":"Урок техсобеса"}</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        ${p?`<span class="tlv-counter-mono" title="Шаг ${f} из ${m} в очереди повторения">${f} / ${m}</span>`:""}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(w,g,{echelon:!0,title:p?`Повторение: ${f} из ${m}`:`Прогресс техсобеса: ${n?n.doneUnits:0} из ${n?n.totalUnits:0} (${d}%)`})}
    </header>`,M=p?"":q(o,h,ce()),v='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',y=String(e.shortTitle||e.title||"").replace(/^\d+\.\s*/,""),L=Le(e).mainTitle||y,P=i.type==="card"?i.deckTitle||L||"Карточки":i.type==="ide_task"?i.task&&Kt[i.task.id]||i.task?.shortTopic||"Задача":i.type==="practice"?"Финал этапа":i.title||"Конспект",D=`
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs tlv-crumb-row" aria-label="Путь урока">
      <button type="button" class="srs-breadcrumb-track tlv-ink-label" data-ti-subview="path" title="К этапам (юнитам)">${v}<span>Этап ${e.stepNum}</span></button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <button type="button" class="srs-breadcrumb-topic tlv-soft-sm" data-ti-subview="path" title="К этапам (юнитам)">${l(y)}</button>
      <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <span class="srs-breadcrumb-skill tlv-emerald-sm" title="${l(i.type==="ide_task"&&i.task&&i.task.title?i.task.title:P)}">${l(P)}</span>
    </nav>`,x="",I="";if(i.type==="theory"){let H=Oe(t,e,s,i,r,c);x=H.bodyHTML,I=H.fixedDockHTML}else i.type==="card"?x=je(t,i,c):x=String(ze(t,e,s,i,r,c));return`
    <div class="cards-hub-container cards-hub-theory c-ti-lesson-shell${i.type==="ide_task"&&i.task&&!i.task._unavailable?" ti-ide-lesson-wide c-ti-lesson-shell--wide":""}">
      ${T}${M}${D}${x}${I}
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
  `}function Fe(t,e,s,r,i,c,u){let b=!!t.hidePathKnown,o=!!t._filtersOpen,h=c!=="all"||b,n=Math.max(8,Math.min(100,i)),d=Tt(i),g=`
    <header class="srs-unified-header-bar srs-hdr-bar-sm">
      <div class="srs-hdr-left"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Карточки техсобеса</span></div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0">
        <div class="zen-counter-3a srs-hdr-counter" title="Освоено: ${r} из ${e.length} (${i}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${r}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${e.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${o||h?"is-active":""}" data-ti-toggle-filters="true" aria-expanded="${o?"true":"false"}" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn srs-hdr-close-static" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      ${U(n,d.bg,{thin:!0})}
    </header>`;if(!o)return{headerBarHTML:g,filterDrawerHTML:""};let p=t.knownCards||{},k=["ti-cards-filter-seg","ti-cards-filter-seg--weak",c==="weak"?"active":"",c!=="weak"&&s.length>0?"ti-cards-filter-seg--weak-has":""].filter(Boolean).join(" "),$=E.map((f,w)=>{let T=se(f.id),M=T.filter(L=>p[L.id]===!0).length,v=T.length>0?Math.round(M/T.length*100):0,y=String(f.shortTitle||f.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-cards-filter-stage ${c===f.id?"active":""}" data-ti-filter="${l(f.id)}">
        <div class="ti-cards-filter-stage-head">
          <span class="ti-cards-filter-stage-left"><span class="ti-cards-filter-idx">${String(f.stepNum||w+1).padStart(2,"0")}</span><span class="ti-cards-filter-stage-name">${l(y)}</span></span>
          <span class="ti-cards-filter-stat">${M}/${T.length}</span>
        </div>
        <div class="ti-cards-filter-track">${$t("ti-cards-filter-fill",v)}</div>
      </button>`}).join(""),m=`
    <div class="ti-cards-filter-drawer">
      <div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${c==="all"?"active":""}" data-ti-filter="all"><span>Все этапы</span><span class="ti-cards-filter-seg-cnt">${e.length}</span></button>
        <button type="button" class="${k}" data-ti-filter="weak"><span>Повторить</span><span class="ti-cards-filter-seg-cnt">${s.length}</span></button>
      </div>
      <div class="ti-cards-filter-list">${$}</div>
      <div class="ti-cards-filter-foot">
        <button type="button" class="ti-cards-switch-btn ${b?"active":""}" data-ti-toggle-hide-path="true" aria-pressed="${b?"true":"false"}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span><span>Скрыть изученные</span>
        </button>
        <button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button>
      </div>
    </div>`;return{headerBarHTML:g,filterDrawerHTML:m}}function qe(t,e,s,r,i,c,u,b,o){if(s==="weak"&&i.length===0)return`<div class="ti-cards-shell">${t}${e}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="tlv-done-title">Карточек на повторение нет</h3><p class="u-zen-sub-soft">Все отмеченные карточки усвоены. Откройте полный пул из ${r.length} вопросов или вернитесь к этапам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-centered" data-ti-filter="all">Показать все карточки (${r.length})</button></div></div>`;if(c.length===0)return`<div class="ti-cards-shell">${t}${e}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="u-zen-title-sm">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-centered" data-ti-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(!o)return null;let h=E.find(d=>d.id===s)||null,n=h?E.find(d=>d.stepNum===h.stepNum+1):null;return`
    <div class="ti-cards-shell">${t}${e}
      <div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty">
        <div class="c-zen-pill-tag c-zen-pill-tag--wrap">
          ${h?`Этап «${l(h.title)}» проработан`:"Спринт техсобеса завершён"}
        </div>
        <h2 class="u-zen-title-md">${h?`Все ${c.length} карточек этапа пройдены`:"Колода техсобеса отработана"}</h2>
        <p class="u-zen-sub-muted-tall">Освоено: <b class="u-emerald">${u} из ${r.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.</p>
        <div class="tlv-actions-center">
          ${n?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-full" data-ti-filter="${l(n.id)}">К этапу ${n.stepNum}: ${l(n.title)}</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-cta-full" data-ti-subview="path">Вернуться к этапам</button>'}
          <button type="button" class="btn btn-ghost srs-notes-btn tlv-btn-solid" data-ti-restart-cards="true">Повторить колоду ещё раз ↺</button>
        </div>
      </div>
    </div>`}function Pe(){let t=A.techInterview||F(),e=t.selectedStageId||"all",s=Ut,r=t.knownCards||{},i=s.filter(y=>r[y.id]===!1),c=At(!1),u=st(),b=s.filter(y=>r[y.id]===!0).length,o=s.length>0?Math.round(b/s.length*100):0,{headerBarHTML:h,filterDrawerHTML:n}=Fe(t,s,i,b,o,e,u),d=qe(h,n,e,s,i,c,b,u,!!t.sprintFinished);if(d)return d;let g=t.cardIndex||0;g>=c.length&&(g=0),t.cardIndex=g;let p=c[g]||s[0],k=!!t.cardFlipped,$=c.length,m=q(c.map((y,L)=>({isDone:r[y.id]===!0,attrs:`data-ti-goto-card="${L}"`,title:`Карточка ${L+1} из ${$}: ${String(y.q||"").replace(/```[\s\S]*?```/g,"").replace(/`/g,"").replace(/\s+/g," ").trim().slice(0,45)}...`})),g,15),f='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',w='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',T=V(p.q),M=V(p.answer),v=V(p.trap);return`
    <div class="ti-cards-shell">${h}${n}${m}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-bold">
          <div class="fc-card demo-card ti-card-rich ${k?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${k?"true":"false"}" data-ti-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-vopros-chip">Вопрос</span></div></div>
              <div class="fc-card-body fc-q">${T}</div>
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-otvet-chip">${f}<span>Ответ</span></span></div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-ti-flip="true">${w}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body">
                <div class="fc-q-sub">${T}</div><div class="fc-divider"></div><div class="fc-a-mastery">${M}</div>
                ${p.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${v}</div></div>`:""}
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${k?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${k?"":"srs-hidden"}" id="ti-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${l(p.id)}"><span class="srs-btn-title">Повторить</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${l(p.id)}"><span class="srs-btn-title">Знаю</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
      </div>
    </div>`}function Ot(){a.hrQIndex=a.hrQIndex||0,a.hrQShowIdeal=!!a.hrQShowIdeal,S.hrQDrafts=S.hrQDrafts||{};let t=ut,e=a.hrQIndex||0;e>=t.length&&(e=0),a.hrQIndex=e;let s=t[e]||t[0],r=S.hrQDrafts||{},i=r[s.id]||"",c=Te(e,t.length,"Вопрос","data-hr-q-select");return`
    <div class="container srs-notes-container u-stage-wrap">
      ${q(t.map((b,o)=>({isDone:(r[b.id]||"").trim().length>0,title:`${o+1}. ${b.title}`,attrs:`data-hr-q-select="${o}"`})),e,0)}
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
  `}function jt(){let t=2*Math.PI*46,e=120,s=a.pitchSecondsLeft!==void 0?a.pitchSecondsLeft:e,r=(t*(1-s/e)).toFixed(1),i=s<=40,u=s<=15?"var(--danger)":i?"#f59e0b":"var(--emerald)",b=s>100?1:s>60?2:s>30?3:4,o=a.hrPitchText||"",h=o.trim().length?o.trim().split(/\s+/).length:0,n=Math.round(h/120*60),d=g=>g<b?"teleprompter-step done":g===b?"teleprompter-step current":"teleprompter-step";return`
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
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${u}" stroke-width="6"
                stroke-dasharray="${t}" stroke-dashoffset="${r}" stroke-linecap="round"
                class="hrt-ring-stroke" />
            </svg>
            <div id="star-pitch-display" class="c-timer-display c-timer-display--pitch${u==="var(--danger)"?" c-timer-display--danger":u==="#f59e0b"?" c-timer-display--warn":""}">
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
            <span>Слов: <b class="u-ink">${h}</b></span> · <span>~<b class="u-ink">${n}</b> сек</span>
          </div>
        </div>

        <textarea id="hr-pitch-editor" class="code-editor hrt-textarea-lg"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${l(o)}</textarea>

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
  `}function Qe(t,e,s,r,i){let c=s&&s!=="all"&&s!=="weak"?s.split(","):[],b=[{key:"all",label:`Все (${t.length})`},{key:"pitch",label:`🎙️ 1. Питч (${t.filter(o=>o.cat==="pitch").length})`},{key:"fastapi",label:`⚡ 2. FastAPI (${t.filter(o=>o.cat==="fastapi").length})`},{key:"py",label:`🐍 3. Core (${t.filter(o=>o.cat==="py").length})`},{key:"db",label:`🗄️ 4. SQL (${t.filter(o=>o.cat==="db").length})`},{key:"general",label:`💬 5. Общие (${t.filter(o=>o.cat==="general").length})`},{key:"web",label:`🌐 Сети (${t.filter(o=>o.cat==="web").length})`},{key:"infra",label:`🚀 Инфра (${t.filter(o=>o.cat==="infra").length})`},{key:"test",label:`🧪 Тесты (${t.filter(o=>o.cat==="test").length})`},{key:"puzzles",label:`🧩 Загадки (${t.filter(o=>o.cat==="puzzles").length})`},{key:"weak",label:`⚠️ Риск (${e.length})`}].map(o=>{let h=o.key==="weak",n=s===o.key||c.length>0&&c.includes(o.key);return`<button type="button" class="btn btn-ghost c-hr-filter-pill${h?e.length>0?" c-hr-filter-pill--weak c-hr-filter-pill--weak-has":" c-hr-filter-pill--weak":""} ${n?"active":""}" data-hr-filter="${l(o.key)}">${l(o.label)}</button>`}).join("");return Ae({catChipsHTML:b,hidePath:!!a.hrHidePathKnown,hidePathAttr:"data-hr-toggle-hide-path",shuffleAttr:"data-hr-shuffle-cards",knownCount:r,totalCount:t.length,pct:i})}function Ue(t,e){let s=e?z.find(i=>i.stepNum===e.stepNum+1):null,r='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="path">Вернуться на Путь скрининга ➔</button>';if(e?.taskIds&&e.taskIds.length>0)r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-path-open-task="${l(e.taskIds[0])}">Перейти к задачам этапа в Zen IDE (${e.taskIds.length}) ➔</button>`;else if(e&&e.practiceTab==="pitch")r='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="pitch">Перейти к тренажёру питча (120с) ➔</button>';else if(e&&e.practiceTab==="offer"){let i=_.privateProfileData?.ui?.termsOfferCtaLabel||"Перейти к условиям оффера ➔";r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="offer">${l(i)}</button>`}else s&&(r=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-filter="${l(at(s))}">Перейти к карточкам следующего этапа ➔</button>`);return`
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
    </div>`}function Ke(t,e,s){let r=t.length,i=15,c=0,u=r;r>i&&(c=Math.max(0,Math.min(r-i,e-Math.floor(i/2))),u=Math.min(r,c+i));let b=[];for(let o=c;o<u;o++){let h=t[o],n=`dot-jewel ${s[h.id]===!0?"done bead-done rating-easy":"future bead-future"}${o===e?" active bead-active-leading":""}`,d=String(h.q||"").replace(/```(?:python)?/g,"").replace(/`/g,"").replace(/\s+/g," ").trim();b.push(`<span class="${n}" data-hr-goto-card="${o}" role="button" tabindex="0" title="Карточка ${o+1} из ${r}: ${l(d.slice(0,45))}..."></span>`)}return`<div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb"><div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${b.join("")}</div></div>`}function zt(){let t=a.hrTermFilter||"all",e=Q,s=S.hrKnownTerms||{},r=S.hrTermRatings||{},i=e.filter(T=>s[T.id]===!1||r[T.id]&&r[T.id]<=2),c=me(!1),u=e.filter(T=>s[T.id]===!0).length,b=e.length>0?Math.round(u/e.length*100):0,o=z.find(T=>at(T)===t||T.cardCat===t)||null,h=Qe(e,i,t,u,b);if(t==="weak"&&i.length===0)return`<div class="hr-terms-wrapper">${h}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">✨</div><h3 class="hrt-done-title">В «Зоне риска» пусто!</h3><p class="u-zen-sub-soft">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-filter="all">Показать все карточки (${e.length})</button></div></div>`;if(c.length===0)return`<div class="hr-terms-wrapper">${h}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">🧭</div><h3 class="hrt-modal-title">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(a.hrTermFinished)return Ue(h,o);let n=a.hrTermIndex||0;n>=c.length&&(n=0),a.hrTermIndex=n;let d=c[n]||e[0],g=!!a.hrTermFlipped;a.hrShowTheses||(a.hrShowTheses={});let k=!!a.hrShowTheses[d.id],$=s[d.id]?'<span class="srs-card-status-badge c-card-badge c-card-badge--ok">✓ Закреплено</span>':s[d.id]===!1?'<span class="srs-card-status-badge c-card-badge c-card-badge--risk">⚠️ Зона риска</span>':"",m=ie(d)?'<span class="srs-card-status-badge srs-badge-path-known c-card-badge c-card-badge--known">🧭 Знакомо по Пути</span>':"",f=ve(d.q),w=k?`<div class="hr-theses-card hrt-reveal-panel"><div class="hrt-kicker-gap">4 опорных тезиса для ответа:</div><div class="hrt-stack-xs">${(d.keywords||[]).map(T=>`<div class="hr-theses-item hrt-bullet-row"><span class="hr-theses-bullet u-emerald u-fw-700">•</span><span>${j(T)}</span></div>`).join("")}</div></div>`:"";return`
    <div class="hr-terms-wrapper">${h}${Ke(c,n,s)}
      <div class="cards-hub-content u-w100-700-c">
        <main class="srs-card-stage fc-stage u-w100-700-bold">
          <div class="fc-card demo-card ${g?"is-flipped fc-card--flipped":""} u-w100-700" id="hr-active-card" data-flipped="${g?"true":"false"}" data-hr-flip="true">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-status-badge hrt-pill-badge">${l(d.catLabel)}</span>
                  ${$}${m}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${k?"is-active":""}" data-toggle-theses="${l(d.id)}" title="💡 4 тезиса (H)" aria-pressed="${k?"true":"false"}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button>
                  </div>
                  <span class="fc-card-counter-badge">${n+1} / ${c.length}</span>
                </div>
              </div>
              <div class="fc-card-body fc-q u-card-prompt-top">${f}</div>
              ${w}
            </div>
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-otvet-chip c-otvet-chip">✓ Ответ</span>
                  ${$}${m}
                </div>
                <div class="fc-top-actions-cluster u-flex-shrink0-8">
                  <span class="fc-card-counter-badge">${n+1} / ${c.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn fc-back-link-btn" data-hr-flip="true">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button>
                </div>
              </div>
              <div class="fc-card-body u-card-pad-y">
                <div class="fc-q-sub c-fc-q-sub">${f}</div>
                <div class="fc-divider c-fc-divider"></div>
                <div class="fc-a-mastery u-prompt-body">${j(d.ideal)}</div>
              </div>
            </div>
          </div>
        </main>
        <footer class="srs-action-dock u-mt-14">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${g?"srs-hidden":""}" id="btn-show-answer" data-hr-flip="true" ><span>Показать ответ</span></button>
          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${g?"":"srs-hidden"}" id="srs-rating-panel" >
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${l(d.id)}"><span class="srs-btn-title">Плохо</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${l(d.id)}"><span class="srs-btn-title">Хорошо</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button>
          </div>
        </footer>
        <div class="hrt-foot-split">
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-prev="true" ${n===0?"disabled":""}>← Предыдущая</button>
          <div class="hide-on-mobile u-fs-76 u-muted">Горячие клавиши: <b>Пробел</b> — оборот · <b>1–2</b> — оценка · <b>H</b> — тезисы</div>
          <button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-next="true" ${n===c.length-1?"disabled":""}>Следующая →</button>
        </div>
      </div>
    </div>`}function Ft(){let t=_.privateProfileData?.ui||{},e=a.hrOfferLvl||t.defaultOfferLvl||"junior",s=gt(),r=t.offerLevelLabels&&typeof t.offerLevelLabels=="object"?t.offerLevelLabels:{},i=Pt(s),c=t.offerSectionTitle||"Формат оформления и условия оффера",u=t.offerSectionDesc||"На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).",b=t.offerSafeAnswer||"«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»",o=Vt.map(n=>`
    <div class="mock-glass-box u-mb-10">
      <h4 class="hrt-amber-sub">${l(n.q)}</h4>
      <div class="hrt-rose-note"><b>Ловушка:</b> ${l(n.trap)}</div>
      <div class="hrt-emerald-note"><b>Формула:</b> ${l(n.formula)}</div>
      <div class="mock-glass-box mock-glass-box--emerald u-input-box">
        ${l(n.answer)}
      </div>
    </div>
  `).join(""),h=Wt.map(n=>`
    <div class="mock-glass-box hrt-item-card">
      <div class="hrt-mono-kicker-sm">${l(n.title)}</div>
      <div class="hrt-item-heading">${l(n.q)}</div>
      <div class="hrt-muted-copy"><i>Зачем задавать:</i> ${l(n.why)}</div>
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
            ${l(u)}
          </div>
          <div class="mock-glass-box mock-glass-box--emerald u-input-box">
            <b class="u-emerald">Спокойный ответ на скрининге:</b><br>
            <i>${l(b)}</i>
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
            ${Et(s)}
          </div>

          <div class="mock-glass-box mock-glass-box--emerald u-mb-10">
            <div class="hrt-mono-kicker-lg">Готовая фраза для HR:</div>
            <div id="hr-salary-phrase-text" class="hrt-prose-md">${l(i)}</div>
          </div>

          <button type="button" class="btn btn-primary dominant-btn hrt-btn-full" data-copy-salary-phrase>📋 Скопировать фразу</button>
        </div>

        <div class="mock-flat-section">
          <h3 class="hrt-card-title-md">🙋 Топ-5 вопросов к компании</h3>
          ${h}
        </div>
      </div>

      <div class="mock-split-main">
        <h3 class="hrt-card-title-sm">🛡️ 4 неудобных вопроса HR</h3>
        <div class="hrt-note-gap">Разбор ловушек и дипломатичные формулировки</div>
        ${o}
      </div>
    </div>
  `}function Be(){let t=A.techInterview||F(),e=t.subView==="lesson"||t.subView==="cards"||t.subView==="tasks"||t.subView==="srs"?t.subView:"path";return e==="lesson"?`<div class="ti-room-shell">${Re()}</div>`:e==="cards"?`<div class="ti-room-shell">${Pe()}</div>`:e==="tasks"?`<div class="ti-room-shell">${Ce()}</div>`:e==="srs"?`<div class="ti-room-shell">${xe()}</div>`:`<div class="ti-room-shell">${Ie()}</div>`}function Ne(){let t=A.techInterview?A.techInterview:F();if((t&&t.activeMode==="tech"?"tech":"hr")==="tech")return`
      <div class="hr-sprint-container">
        ${Dt()}
        <div role="tabpanel" aria-labelledby="tab-mode-tech" tabindex="0">
          ${Be()}
        </div>
      </div>
    `;if(a.hrSubTab=a.hrSubTab||"path",["questions","pitch","offer","plan"].includes(a.hrSubTab)&&(a.hrRehearsalSubTab=a.hrSubTab==="offer"?"plan":a.hrSubTab,a.hrSubTab="rehearsal"),a.hrSubTab==="star"||a.hrRehearsalSubTab==="star")return a.hrRehearsalSubTab="questions",a.tab="star",St();a.hrRehearsalSubTab=a.hrRehearsalSubTab||"questions";let s=_.privateProfileData?.ui||{};a.hrTermFilter=a.hrTermFilter||"all",a.hrTermIndex=a.hrTermIndex||0,a.hrPitchText=a.hrPitchText||S.hrPitchText||"",a.hrOfferLvl=a.hrOfferLvl||s.defaultOfferLvl||"junior",a.hrOfferSalary=gt(),S.hrKnownTerms=S.hrKnownTerms||{},S.hrReadNotes=S.hrReadNotes||{},S.hrSolvedTasks=S.hrSolvedTasks||{};let r="";if(a.hrSubTab==="path")r=We();else if(a.hrSubTab==="notes")r=Ze();else if(a.hrSubTab==="terms")r=zt();else if(a.hrSubTab==="tasks")r=Je();else if(a.hrSubTab==="rehearsal"){let u="";a.hrRehearsalSubTab==="questions"?u=Ot():a.hrRehearsalSubTab==="pitch"?u=jt():u=Ft(),r=`
      <div class="hr-rehearsal-wrapper">
        <div class="mock-subtabs-bar hrv-head-divider" role="tablist" aria-label="Разделы репетиции HR">
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="questions"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="questions"?"active":""}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${ut.length}</span>
          </button>
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="pitch"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="pitch"?"active":""}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button>
          <button type="button" role="tab" aria-selected="${a.hrRehearsalSubTab==="plan"?"true":"false"}" class="mock-subtab-btn ${a.hrRehearsalSubTab==="plan"?"active":""}" data-hr-rehearsal-subtab="plan">
            <span>${l(s.rehearsalPlanTabLabel||"Оффер и вилка")}</span>
          </button>
        </div>
        ${u}
      </div>
    `}let i={notes:"Конспекты",terms:"Карточки",tasks:"Задачи",rehearsal:"Репетиция HR"},c=a.hrSubTab!=="path"&&a.hrSubTab!=="notes"?`
    <div class="hrv-head-row">
      <button type="button" class="btn btn-ghost ti-touch-btn hrv-btn-outline" data-hr-subtab="path">← К этапам</button>
      <span class="hrv-kicker">${i[a.hrSubTab]||""}</span>
    </div>
  `:"";return`
    <div class="hr-sprint-container">
      ${Dt()}
      <div role="tabpanel" aria-labelledby="tab-mode-hr" tabindex="0">
        ${c}
        ${r}
      </div>
    </div>
  `}function Ve(t,e,s,r,i,c,u,b,o,h){let n=[],d=!1,g=v=>e&&!v&&!d?(d=!0,!0):!1,p=t.noteIds.find(v=>!r[v])||t.noteIds[0],k=t.taskIds.find(v=>!c[v])||t.taskIds[0],$=String(t.shortTitle||"").replace(/^\d+\.\s*/,"").trim(),m=String(t.cardLabel||"").replace(/\s*\(\d+\)\s*$/,"").trim(),f=String(t.practiceLabel||"").replace(/^Задач[аи]:\s*/i,"").trim(),w=f?f.charAt(0).toUpperCase()+f.slice(1):"",T=t.noteIds.length,M=Zt(T,"конспект","конспекта","конспектов");if(p){let v=b===t.noteIds.length,y=v?100:t.noteIds.length>0?Math.round(b/t.noteIds.length*100):0,L=Rt(),P=!1,D=t.noteIds.length>=2?t.noteIds.map(x=>{let I=L.find(R=>R.id===x)||{},B=!!r[x],H=e&&!B&&!P;return H&&(P=!0),{title:String(I.title||x).replace(/^\d+\.\s*/,"").trim(),status:B?"прочитан":"",state:B?"done":H?"next":"todo",isExam:!1,attrs:`data-hr-path-open-note="${l(x)}"`}}):null;n.push({title:T===1?"Конспект этапа":"Конспекты этапа",subtitleHTML:l(v?`Прочитано · ${T} ${M}`:$?`${T} ${M} · ${$}`:`${T} ${M} по этапу`),chipText:y>0?`${y}%`:"",isDone:v,isActive:g(v),hasPartial:b>0&&!v,attrs:`data-hr-path-open-note="${l(p)}"`,subitems:D})}if(u.length>0){let v=o===u.length,y=v?100:Math.round(o/u.length*100);n.push({title:"Карточки этапа",subtitleHTML:l(v?"Все карточки пройдены":m||"Ключевые вопросы и блиц"),chipText:y>0?`${y}%`:"",isDone:v,isActive:g(v),hasPartial:o>0&&!v,attrs:`data-hr-path-open-cards="${l(at(t))}"`})}if(t.taskIds.length>0){let v=h===t.taskIds.length,y=v?100:Math.round(h/t.taskIds.length*100),L=Array.isArray(O)?O:[],P=!1,D=t.taskIds.length>=2?t.taskIds.map(x=>{let I=L.find(R=>R.id===x),B=!!c[x],H=e&&!B&&!P;return H&&(P=!0),{title:String(I?.title||x).replace(/^\d+\.\s*/,"").trim(),status:B?"решена":"",state:B?"done":H?"next":"todo",isExam:!1,attrs:`data-hr-path-open-task="${l(x)}"`}}):null;n.push({title:t.taskIds.length===1?"Задача этапа":"Задачи этапа",subtitleHTML:l(v?"Все задачи решены":w||"Задачи на закрепление"),chipText:y>0?`${y}%`:"",isDone:v,isActive:g(v),hasPartial:h>0&&!v,attrs:`data-hr-path-open-task="${l(k)}"`,subitems:D})}else if(t.practiceTab){let v=t.practiceTab==="pitch"?"Репетиция рассказа с таймером на 2 минуты":t.practiceTab==="offer"?"Ориентир по вилке, вопросы команде и условия оффера":"Перейти к тренировке";n.push({title:t.practiceLabel||"Практика",subtitleHTML:l(v),chipText:"",isDone:s,isActive:g(s),hasPartial:!1,attrs:`data-hr-subtab="${l(t.practiceTab)}"`})}return n}function We(){let{readMap:t,knownMap:e,solvedMap:s}=kt(),r=-1;z.forEach((n,d)=>{let g=Ct(n),p=n.noteIds.length+g.length+n.taskIds.length,k=n.noteIds.filter($=>t[$]).length+g.filter($=>e[$.id]===!0).length+n.taskIds.filter($=>s[$]).length;!(p>0&&k===p)&&r===-1&&(r=d)}),r===-1&&(r=Math.max(0,z.length-1));let i=z.map((n,d)=>{let g=n.noteIds.filter(y=>t[y]).length,p=Ct(n),k=p.filter(y=>e[y.id]===!0).length,$=n.taskIds.filter(y=>s[y]).length,m=n.noteIds.length+p.length+n.taskIds.length,f=g+k+$,w=m>0&&f===m,T=d===r&&!w,M=Ve(n,T,w,t,e,s,p,g,k,$),v=w?M.length:M.filter(y=>y.isDone).length;return{stepNum:n.stepNum,duration:n.duration,title:n.title,subtitle:n.subtitle||"",pct:m>0?Math.round(f/m*100):0,statText:`${v} из ${M.length}`,isDone:w,isActive:T,goal:n.goal,rows:M}}),c=Array.isArray(Q)?Q.length:0,u=Array.isArray(Q)?Q.filter(n=>e[n.id]===!0).length:0,b=Array.isArray(O)?O.length:0,o=Array.isArray(O)?O.filter(n=>!!s[n.id]).length:0,h=we({cardsAttr:'data-hr-path-open-cards="all"',cardsMeta:u>0?`${u}/${c}`:`${c}`,tasksAttr:'data-hr-open-all-tasks="1"',tasksMeta:o>0?`${o}/${b}`:`${b}`,ariaLabel:"Свободные тренажёры HR-скрининга"}).pairHTML;return He({topExtraHTML:h,chapters:i})}function Ge(t,e,s,r){return`
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">Конспект HR-скрининга</span></span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn c-srs-close-btn" data-hr-subtab="path" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button>
      </div>
      ${U(s,r?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",{echelon:!0,title:`Прочитано конспектов: ${t} из ${e} (${s}%)`})}
    </header>`}function Ze(){let t=Rt();a.hrNoteId=a.hrNoteId||(t[0]?t[0].id:"hr-note-1");let e=t.find(H=>H.id===a.hrNoteId)||t[0],s=Math.max(0,t.findIndex(H=>H.id===e.id)),r=S.hrReadNotes||{},i=!!r[e.id],c=nt(e),u=Array.isArray(c)&&c.length>0?c:[{title:e.title,html:""}];S.hrNoteSectionPos=S.hrNoteSectionPos&&typeof S.hrNoteSectionPos=="object"?S.hrNoteSectionPos:{},S.hrReadNoteSections=S.hrReadNoteSections&&typeof S.hrReadNoteSections=="object"?S.hrReadNoteSections:{},S.hrNoteChunkPos=S.hrNoteChunkPos&&typeof S.hrNoteChunkPos=="object"?S.hrNoteChunkPos:{};let b=Number(S.hrNoteSectionPos[e.id]),o=Math.min(Math.max(0,Number.isFinite(b)?b:0),u.length-1);S.hrNoteSectionPos[e.id]=o;let h=yt(u[o],e.title),n=h.chunks,d=Math.max(1,n.length),g=Number(S.hrNoteChunkPos[e.id]),p=Math.min(Math.max(0,Number.isFinite(g)?g:0),d-1);S.hrNoteChunkPos[e.id]=p;let k=p+1<d,$=o+1<u.length,m=z.find(H=>Array.isArray(H.noteIds)&&H.noteIds.includes(e.id))||null,f=S.hrReadNoteSections||{},w=q(u.map((H,R)=>({isDone:i||!!f[`${e.id}:${R}`],title:`${R+1}. ${String(H?.title||e.title||"Раздел "+(R+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+(R+1)}`,attrs:`data-hr-note-section-idx="${R}"`})),o,0),T=pe(e,t,s),M=k?'data-hr-note-chunk-more="1"':$?`data-hr-note-next-section="${o+1}"`:`${T.attrName}="${l(T.attrVal)}"`,v=k?"Дальше":$?"Следующий раздел":T.label,y=wt({id:"hr-note-quanta-beads",items:u,currentIdx:o,jumpAttr:"data-hr-note-next-section",isDoneAt:H=>!!(i||f[`${e.id}:${H}`]||H<o)}),L=st(),P=t.filter(H=>!!r[H.id]).length,D=t.length>0?Math.min(100,Math.round(P/t.length*100)):0,x=!i&&o===0&&vt(e).allRead?'<div class="c-adapted-pill">✓ База пройдена на Пути · адаптировано под скрининг</div>':"",I=n.slice(0,p+1).map((H,R)=>`<div class="feed-chunk ${R<p?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${R}">${H||""}</div>`).join("");return`
    <div class="container srs-notes-container u-stage-wrap">
      ${Ge(P,t.length,D,L)}
      ${w}
      <main class="srs-card-stage u-stage-shell">
        <div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar">
            <nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь конспекта">
              <button type="button" class="srs-breadcrumb-track hrv-label-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга"><svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg><span>${m?`Этап ${m.stepNum}`:"HR-скрининг"}</span></button>
              <span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic hrv-soft-bold">${l(e.title)}</span>
            </nav>
            <div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0">
              <button type="button" class="btn btn-ghost srs-return-to-card-btn c-hr-done-toggle ${i?"is-read":""}" data-hr-toggle-note-done="${l(e.id)}">${i?"✓ Изучено":"Отметить"}</button>
            </div>
          </div>
          ${x}
          <h2 class="srs-note-step-title u-my-bar">${j(h.title||e.title)}</h2>
          <div class="note-canvas-body hrv-prose-lead">
            ${o===0&&e.summary?`<div class="hr-note-lead-card"><p class="hr-note-lead-text">${l(e.summary)}</p></div>`:""}
            <div class="scroll-feed feed-container u-card-answer-flow" id="hr-note-feed">${I}</div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto">
          ${y}
          <button type="button" id="hr-note-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${M}><span>${l(v)}</span></button>
        </div>
      </footer>
    </div>`}function Ye(t){let e=z.find(r=>r.taskIds?.includes(t.id))||null,s="";if(e?.taskIds){let r=e.taskIds.indexOf(t.id);if(r<e.taskIds.length-1)s=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-task-select="${l(e.taskIds[r+1])}">Следующая задача (${r+2}/${e.taskIds.length})</button></div>`;else{let i=e.practiceTab==="offer"?"Задачи решены · К условиям оффера":e.practiceTab==="pitch"?"Задачи решены · К питчу":"Задачи этапа решены · На Путь";s=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-subtab="${l(e.practiceTab||"path")}">${l(i)}</button></div>`}}return`
    <div class="hrv-divider-top">
      <div class="c-accent-eyebrow">Разбор эталонного решения</div>
      <pre class="hrv-code-box">${l(t.solution)}</pre>
      <div class="hrv-note-sm"><b>Сложность:</b> ${l(t.complexity||"Время: O(N), Память: O(N)")}</div>
      ${s}
    </div>`}function Je(){a.hrTaskId=a.hrTaskId||"hr-task-1",a.hrTaskDrafts=a.hrTaskDrafts||{},a.hrTaskRunStatus=a.hrTaskRunStatus||null,a.hrTaskRunOutput=a.hrTaskRunOutput||"",a.hrTaskHintLevel=a.hrTaskHintLevel||0;let t=O.find(m=>m.id===a.hrTaskId)||O[0],e=a.hrTaskDrafts[t.id]!==void 0?a.hrTaskDrafts[t.id]:t.initialCode,s=S.hrSolvedTasks||{},r=J({runStatus:a.hrTaskRunStatus,runOutput:a.hrTaskRunOutput,drawerTab:a.hrDrawerTab||"tests",drawerCollapsed:a.hrDrawerCollapsed,tabAttr:"data-hr-drawer-tab",toggleAttr:'data-hr-drawer-toggle="1"',dataAttr:'data-hr-drawer="1"',passSubtitle:"Задача решена по стандартам скрининга.",passExtraHTML:Ye(t)}),i=t.hints?.length?t.hints:[t.hint||"Внимательно проверьте входные данные и ожидаемый результат."],c=Math.min(a.hrTaskHintLevel||0,i.length),u=X(i,c,{mode:"count",formatFn:m=>K(m,{inline:!0})}),b=a.hrTasksAllMode?null:z.find(m=>Array.isArray(m.taskIds)&&m.taskIds.includes(t.id)),o=b&&Array.isArray(b.taskIds)&&b.taskIds.length?b.taskIds.map(m=>O.find(f=>f.id===m)).filter(Boolean):O,h=Math.max(0,o.findIndex(m=>m.id===t.id)),n=h<o.length-1?o[h+1]:t,d=!!s[t.id],g=q(o.map((m,f)=>({isDone:!!s[m.id],title:`${f+1}. ${m.title}`,attrs:`data-hr-task-select="${l(m.id)}"`})),h,0),p=`
    <nav class="srs-note-breadcrumbs hrv-crumb-bar" aria-label="Путь задачи">
      <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${b?`Этап ${b.stepNum}`:"HR-скрининг"}</button>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Задача ${h+1} из ${o.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">${l(t.topic)}</span>
    </nav>`,k=`${t.vocalPlan?`<details class="hrv-tray-box"><summary class="hrv-details-head"><span>Что проговорить вслух интервьюеру</span><span class="u-fs-72 u-muted">Раскрыть ▾</span></summary><div class="hrv-body-text">${K(t.vocalPlan,{inline:!0})}</div></details>`:""}${c>0?'<div class="u-mt-8"><button type="button" class="btn btn-ghost hrv-pill-muted" data-hr-task-reset-hints="true">↺ Скрыть подсказки</button></div>':""}`,$=h<o.length-1;return`
    <div class="hrv-container">
      ${g}
      ${tt({breadcrumbsHTML:p,isSolved:d,title:t.title,socraticHints:i,hintLevel:c,hintAttr:'data-hr-task-next-hint="true"',descHTML:K(t.desc),examplesHTML:Y(t,t.desc),leftExtraHTML:k,hintsHTML:u,editorId:"hr-task-editor",codeDraft:e,minHeight:270,resetAttr:`data-hr-task-reset="${l(t.id)}"`,drawerHTML:r,isPassed:a.hrTaskRunStatus==="pass"||d,runAttr:`data-hr-task-run="${l(t.id)}"`,runStatus:a.hrTaskRunStatus,nextAttr:$?`data-hr-task-select="${l(n.id)}"`:"",nextLabel:$?"Следующая задача":""})}
    </div>`}function Xe(t){let e=Lt[t]||Lt.python,s=Mt[e.key]||Mt.python;N.trackKey!==e.key&&Object.assign(N,{trackKey:e.key,codeDraft:et(s.id,s.initialCode),hintLevel:0,runStatus:null,runOutput:""});let r=(S.passedBosses||[]).includes(e.key)||N.runStatus==="pass",i=r?0:N.runStatus==="running"?35:100,c=it(s),u=["Уровень 0 (Zero Hint — Граничные условия)","Уровень 1 (Conceptual Hint — Концепция)","Уровень 2 (Structural Hint — Декомпозиция)","Уровень 3 (Tactical Hint — Сигнатура и контракт)"],b=c.slice(0,N.hintLevel).map((n,d)=>C`<div class="hint-box"><strong>${u[d]||"Уровень опоры "+d}:</strong> ${W(n)}</div>`),o="";N.runStatus==="running"?o=C`<div class="test-running-shimmer u-mt-10">⚔️ Атака на Босса: прогоняю боевые тесты модуля…</div>`:N.runStatus==="pass"?o=C`<div class="result-box--pass correct-pulse-anim">${dt.check} 👑 Босс модуля «${e.title}» повержен! Все навыки модуля повышены до 100 MP!\n${N.runOutput||""}</div>`:N.runStatus==="fail"&&(o=C`<div class="result-box--fail">Испытание Босса пока не пройдено:\n${N.runOutput||""}</div>`);let h=r?C`

    <div class="boss-victory-banner">

      <div class="bmk-hero-icon">🏆👑✨</div>

      <div>

        <div class="bmk-card-title">Босс модуля «${e.title}» повержен!</div>

        <div class="meta bmk-text-sm">Все навыки трека получили ранг Мастерства (100 MP).</div>

      </div>

    </div>`:"";return C`

    <div class="container">

      <a href="#${e.routePrefix}" class="back-link">${dt.chevronLeft} ${e.backLabel}</a>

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

          <div class="boss-hp-track">${$t("boss-hp-fill boss-hp-bar__fill",i)}</div>

        </div>

        ${h}

        <h1 class="u-mb-10">👑 ${s.title}</h1>

        <div class="lesson-theory u-mb-14">${W(K(s.desc))}</div>

        ${fe("boss-code-editor",N.codeDraft,"min-height:240px;","boss-code-editor")}

        <div class="bmk-actions-row">

          <button class="btn btn-primary" data-boss-run="${e.key}">${dt.play} Проверить решение Босса (Ctrl+Enter)</button>

          <button class="btn btn-ghost" data-boss-hint${Qt("disabled",N.hintLevel>=c.length)}>💡 Сократовская наводка (${N.hintLevel}/${c.length})</button>

          <button class="btn btn-ghost" data-boss-reset="${e.key}">Сбросить шаблон</button>

        </div>

        ${o}

        ${b}

      </div>

    </div>`}function ts(){let t=bt[a.taskId]||Gt[0];a.codeDraft||(a.codeDraft=et(t.id,t.initialCode));let e=it(t),s=X(e,a.hintLevel,{mode:"count"}),r=J({runStatus:a.runStatus,runOutput:a.runOutput,drawerTab:a.liveDrawerTab||"tests",drawerCollapsed:a.liveDrawerCollapsed,tabAttr:"data-mock-drawer-tab",toggleAttr:'data-mock-drawer-toggle="1"',dataAttr:'data-mock-drawer="live"',passSubtitle:"Live-Coding раунд успешно пройден (+40 XP)."}),i=ye(),c=i!=="all"?pt(i):{tier:"all",icon:"🌐",shortTitle:"Все 4 эшелона"},u=Bt().slice(0,25).map(x=>x.id),b=a.echelonFilter==="auto"||i==="all"?Ht:Ht.filter(x=>mt(x)===i),h=Array.from(new Set([t.id].concat(b).concat(u))).filter(x=>bt[x]).map(x=>{let I=bt[x],B=pt(mt(I.id));return`<option value="${l(I.id)}" ${I.id===t.id?"selected":""}>#${l(I.id)} [${l(B.shortLabel)} · ${l(I.tier)}] ${l(I.title)} (${l(I.topic)})</option>`}).join(""),n=pt(mt(t.id)),g=String(t.desc||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().replace(/^(?:Задание|Задача)\s*[:·\-–—]?\s*/i,"").replace(/[.]\s*$/,""),p=String(t.title||"").replace(/[.]\s*$/,""),k=!g||g===p,$=1200,m=138.2,f=(m*(1-a.secondsLeft/$)).toFixed(1),w=a.secondsLeft<=600,T=a.secondsLeft<=180,M=T?"#ef4444":w?"#d97706":"var(--moss)",v=T?" mock-timer--danger":w?" mock-timer--warn":"",y=Xt().filter(x=>!Jt(x.id).isInDevelopment),L=a.echelonFilter==="auto"||a.echelonFilter==="all"?a.echelonFilter:Yt(a.echelonFilter),P=`
    <span class="topic-badge u-m0">Live-Coding #${t.id} · ${t.tier} · ${t.topic}</span>
    <span class="echelon-badge ${n.badgeClass}">${n.shortLabel}</span>
  `;return`
    <div class="mock-live-ide-wrap">
      <div class="mock-live-toolbar bmk-toolbar-card">
        <div class="mock-timer-ring-wrap mock-timer-wrap${v} bmk-gap-md">
          <svg class="mock-timer-svg circular-progress-ring" width="42" height="42" viewBox="0 0 54 54" aria-hidden="true">
            <circle class="mock-timer-ring-bg mock-timer-circle-bg" cx="27" cy="27" r="22" fill="none" stroke-width="4"></circle>
            <circle id="mock-timer-ring-fg" class="mock-timer-ring-fg mock-timer-circle-fg" cx="27" cy="27" r="22" fill="none" stroke="${M}" stroke-width="4" stroke-dasharray="${m}" stroke-dashoffset="${f}"></circle>
          </svg>
          <div>
            <div class="bmk-caption-muted">Регламент 20 мин</div>
            <div id="mock-timer-display" class="c-timer-display${T?" c-timer-display--danger":w?" c-timer-display--warn":""}">${Z(a.secondsLeft)}</div>
          </div>
        </div>
        <div class="bmk-chips-row">
          <select id="mock-echelon-select" class="code-editor bmk-chip-auto">
            <option value="auto" ${L==="auto"?"selected":""}>🎯 Авто (${c.icon} Эшелон ${c.tier})</option>
            ${y.map(x=>`<option value="${x.id}" ${L===x.id?"selected":""}>${x.icon} Эшелон ${x.tier} · ${x.shortTitle}</option>`).join("")}
            <option value="all" ${L==="all"?"selected":""}>🌐 Все 4 эшелона</option>
          </select>
          <button type="button" class="btn ${a.running?"btn-clay":"btn-primary"} bmk-pill-plain" data-mock-timer-toggle>${a.running?"⏸ Пауза":"▶ Старт 20:00"}</button>
          <button type="button" class="btn btn-ghost bmk-pill-sm" data-mock-timer-reset title="Сброс таймера">↺</button>
          <button type="button" class="btn btn-ghost bmk-pill-md" data-mock-random-task>🎲 Случайная</button>
        </div>
      </div>
      <div class="u-mb-14">
        <select id="mock-task-select" class="code-editor bmk-opt-btn">${h}</select>
      </div>
      ${tt({stageBadgeHTML:P,title:t.title,socraticHints:e,hintLevel:a.hintLevel,hintAttr:"data-mock-hint",descHTML:k?"":K(String(t.desc||"")),examplesHTML:Y(t,String(t.desc||"")),leftExtraHTML:`
    <div class="chat-bubble chat-bubble--interviewer u-mt-12">
      <div class="chat-bubble__author">🎙️ Tech Lead · Сократический интервьюер</div>
      <div>Оцени контракт функции, граничные случаи и асимптотику <span class="math-formula">O(n)</span> до написания кода.</div>
    </div>
  `,hintsHTML:s,editorId:"mock-code-editor",codeDraft:a.codeDraft,minHeight:260,resetAttr:`data-mock-reset="${t.id}"`,drawerHTML:r,isPassed:a.runStatus==="pass",runAttr:`data-mock-run="${t.id}"`,runStatus:a.runStatus,nextAttr:"data-mock-random-task",nextLabel:"Другая задача"})}
    </div>
  `}function es(){(!_.authStatus?.checked||_.authStatus.authenticated&&!_.privateProfileData)&&ge(),a.tab==="hr"&&(a.hrSubTab==="star"||a.hrRehearsalSubTab==="star")&&(a.hrRehearsalSubTab="questions",a.tab="star");let t=!!(A.techInterview&&A.techInterview.activeMode==="tech"),e=a.tab||"hr",s=a.hrSubTab||"path",r=e==="live"||e==="star"||e==="hr"&&!t&&["notes","tasks","rehearsal"].includes(s),i=t&&A.techInterview&&["lesson","cards","tasks","srs"].includes(A.techInterview.subView)?A.techInterview.subView:"path",c=e==="live"||e==="hr"&&(t&&["path","lesson","cards","tasks","srs"].includes(i)||!t&&["path","notes","tasks"].includes(s)),u=kt(),b=e==="hr"&&t?ft():null,o=b?b.overallPct:u.overallPct,h=b?`${b.doneUnits}/${b.totalUnits}`:`${u.doneUnits}/${u.totalUnits}`,n=e==="hr"&&t,d=n&&i!=="path"||e==="hr"&&!t&&s==="notes",g=d?"":Se(o,h,c),p=d||n&&i==="path"?"":Me(),k="";return e==="hr"?k=Ne():e==="live"?k=ts():k=St(),C`
    <div class="container cards-hub-container lesson-monolith-shell ${r?"lesson-monolith-shell--wide":""} mock-monolith-shell${c?" mock-monolith-shell--canvas":""}">
      ${W(g)}
      ${W(p)}
      ${W(k)}
    </div>
  `}export{Et as buildHrOfferTaxBreakdownHTML,Nt as buildTechTheoryReviewDockHTML,De as closeIdeNoteModal,Pt as getHrOfferSalaryPhrase,Bt as getMockCandidateTasks,At as getTechInterviewPoolCards,_e as renderEventsModalHTML,es as viewMockInterview,Xe as viewModuleBoss};
