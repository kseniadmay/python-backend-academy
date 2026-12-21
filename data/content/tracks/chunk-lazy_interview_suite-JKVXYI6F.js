import{c as ms}from"./chunk-chunk-GBCI2VGL.js";import{a as At,b as wt,c as xs,d as Ss,f as Ms,g as Hs,h as Pt,j as Ls,k as Is,l as Cs}from"./chunk-chunk-WM2FMPGB.js";import{a as J,b as X,c as tt,e as nt}from"./chunk-chunk-SP64XCZG.js";import{e as Y,f as gs}from"./chunk-chunk-2KDYLPFI.js";import{d as ys,e as ws}from"./chunk-chunk-2DQTRPOO.js";import{$e as ns,Be as Xt,Bf as $t,Ce as Ct,Cf as K,De as et,Ee as ts,Fe as at,Ge as ss,Ha as N,Hb as F,He as vt,Ia as Kt,Ja as r,Je as Rt,Ka as B,L as E,Le as q,M as Ft,Mb as Z,O as qt,Of as z,Pc as Gt,Q as O,Qc as bt,Qe as es,Qf as fs,R as dt,Rf as W,S as U,Sb as Vt,Sc as Zt,T as Qt,Td as pt,Tf as V,U as Ut,Ue as as,V as j,Va as Wt,Vb as Lt,W as Mt,Wa as ut,X as G,Xa as ht,Xc as Yt,Y as Ht,Ye as mt,Ze as rs,a as ot,bf as is,ca as P,cf as ft,df as os,dg as rt,ef as cs,eg as Tt,fa as S,g as ct,gf as gt,hf as ls,ig as ks,jg as yt,kb as st,kf as ds,lf as us,lg as $s,m as v,mf as hs,nf as bs,o as St,of as ps,p as jt,pf as vs,qg as Ts,r as A,rg as Q,tf as kt,v as lt,ye as It,ze as Jt}from"./chunk-chunk-KFCNOAKD.js";function Bt(t){let s=t.ti||B||q(),e=t.task,a=t.stage||null,n=at(e.id),c=st(e.id,e.initialCode||""),l=s._ideRunTaskId===e.id,h=l?s._ideRunStatus:null,i=l&&s._ideRunOutput||"",u=nt(e),o=l?Math.min(s._ideHintLevel||0,u.length):0,d=t.cheatStageId||a&&a.id||"",p=typeof t.cheatIdx=="number"&&t.cheatIdx>=0?t.cheatIdx:-1,b=!!(d&&p>=0&&a&&Array.isArray(a.cheatsheet)&&a.cheatsheet[p]),k=n||h==="pass",$=ds(e,k);us();let m=Math.round($.budgetSec/60),T=!$.solved&&$.elapsedSec>=$.budgetSec,g=($.solved?" is-solved":T?" is-over-budget":"")+($.paused&&!$.solved?" is-paused":""),x=$.solved?"✓":$.paused?"▶":"⏱",y=$.solved?`Задача решена за ${It($.elapsedSec)}`:$.paused?"Нажмите, чтобы продолжить таймер":`Ориентир самостоятельного решения: ${m} мин. Клик — пауза.`,f=T&&!$.nudgeDismissed?Jt(e.id,$.budgetSec,o<u.length,b):"",w=J({runStatus:h,runOutput:i,drawerTab:s._ideDrawerTab||"tests",drawerCollapsed:s._ideConsoleCollapsed,tabAttr:"data-ti-drawer-tab",toggleAttr:'data-ti-console-toggle="1"',dataAttr:'data-ti-drawer="1"',passExtraHTML:i?`<pre class="s-ttv-40">${v(i)}</pre>`:""}),C=X(u,o,{mode:"count",formatFn:zt=>z?z(zt):zt}),D=t.nextBtnAttr||'data-ti-lesson-next="true"',_=t.nextBtnLabel||(k?"Следующая задача":"Пропустить"),M=String(e.desc||"").replace(/(<p[^>]*>\s*)?<strong>\s*Задание\s*:\s*<\/strong>\s*/i,"$1"),L=z(M),R=Y(e,L),H=wt({itemKey:`task:${e.id}`,itemType:"task",taskId:e.id,extraClass:"ti-srs-rate-grid--ide"}),I=t.stageBadgeText?`<span class="u-fs-74 u-fw-700 u-muted">${v(t.stageBadgeText)}</span>`:"",it=`
    <button type="button" class="ti-ide-timer${g}" id="ti-ide-timer-btn" data-ti-timer-toggle="${e.id}" data-ti-timer-budget="${$.budgetSec}" title="${v(y)}" aria-label="Таймер бюджета задачи">
      <span class="ti-ide-timer__ico" id="ti-ide-timer-ico" aria-hidden="true">${x}</span>
      <span id="ti-ide-timer-elapsed">${It($.elapsedSec)}</span>
      <span class="ti-ide-timer__sep">/</span>
      <span class="ti-ide-timer__budget">${m} мин</span>
    </button>`;return tt({stageBadgeHTML:I,isSolved:n,title:e.title,socraticHints:u,hintLevel:o,hintAttr:`data-ti-ide-hint="${e.id}"`,noteBtnAttr:b?`data-ti-open-cheat-modal="${v(d)}:${p}" data-ti-cheat-task-id="${e.id}"`:"",noteBtnTitle:"Открыть нужный параграф конспекта (можно двигать и закреплять)",descHTML:L,examplesHTML:R,leftExtraHTML:`<div id="ti-ide-budget-nudge-slot">${f}</div>`,hintsHTML:C,toolsExtraHTML:it,resetAttr:`data-ti-ide-reset="${e.id}"`,editorId:"ti-ide-editor",codeDraft:c,minHeight:260,drawerHTML:w,isPassed:k,passedTopHTML:H,runAttr:`data-ti-ide-run="${e.id}"`,runStatus:h,nextAttr:D,nextLabel:_})}function Rs(){let t=B||q(),s=F(),e=hs(),a=e.filter(g=>g.solved).length,n=e.length-a,c=e.length>0?Math.round(a/e.length*100):0,l=Math.max(8,Math.min(100,c)),h=$t(c),i=t.tasksFilter||"all",u=!!t._tasksFiltersOpen,o=i!=="all",d=bs(t),p=d.find(g=>g.taskId===t.activeTaskId)||d.find(g=>!g.solved)||d[0]||e[0]||null;p&&(t.activeTaskId=p.taskId);let b=`
    <header class="srs-unified-header-bar s-ttv-39"><div class="u-plat-05">
        <span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Задачи техсобеса</span>
      </div><div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0"><div class="zen-counter-3a u-plat-06" title="Решено: ${a} из ${e.length} (${c}%)">
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${a}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${e.length}</span>
        </div><button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${u||o?"is-active":""}" data-ti-tasks-toggle-filters="true" aria-expanded="${u?"true":"false"}" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg></button>
        <button type="button" class="srs-header-close-btn zen-vector-btn u-plat-13" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
      </div>${K(l,h.bg,{thin:!0})}</header>
  `,k=(E||[]).map(g=>{let x=e.filter(w=>w.stageId===g.id);if(x.length===0)return"";let y=x.filter(w=>w.solved).length,f=String(g.shortTitle||g.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-tasks-drawer-stage-btn ${i===g.id?"active":""}" data-ti-tasks-filter="${g.id}">
        <span>${String(g.stepNum).padStart(2,"0")} · ${v(f)}</span>
        <span class="s-ttv-38">${y}/${x.length}</span>
      </button>
    `}).join(""),$=d.length>0?d.map(g=>`
        <button type="button" class="ti-tasks-drawer-item ti-touch-btn ${p&&p.taskId===g.taskId?"is-current":""}" data-ti-tasks-pick="${g.taskId}">
          <span class="ti-tasks-drawer-item__main">
            <span class="ti-tasks-drawer-item__title">${v(g.title)}</span>
            <span class="ti-tasks-drawer-item__sub">Этап ${g.stageNum} · ${v(g.stageShort)}</span>
          </span>
          <span class="ti-srs-kind-pill ${g.solved?"":"ti-srs-kind-pill--muted"}">${g.solved?"✓ Решена":"Новая"}</span>
        </button>
      `).join(""):'<div class="s-ttv-37">По этому фильтру задач нет.</div>',m=u?`
    <div class="ti-cards-filter-drawer u-mb-14"><div class="ti-cards-filter-quick s-ttv-36">
        <button type="button" class="ti-cards-filter-seg ${i==="all"?"active":""}" data-ti-tasks-filter="all">
          <span>Все</span><span class="ti-cards-filter-seg-cnt">${e.length}</span>
        </button><button type="button" class="ti-cards-filter-seg ${i==="todo"?"active":""}" data-ti-tasks-filter="todo">
          <span>Нерешённые</span><span class="ti-cards-filter-seg-cnt">${n}</span>
        </button><button type="button" class="ti-cards-filter-seg ${i==="done"?"active":""}" data-ti-tasks-filter="done">
          <span>Решённые</span><span class="ti-cards-filter-seg-cnt">${a}</span>
        </button></div>
      ${k?`<div class="ti-tasks-drawer-stages">${k}</div>`:""}<div class="ti-tasks-drawer-list">${$}</div></div>
  `:"",T="";if(!p)T=`
      <div class="card srs-empty-glow-card u-zen-empty-compact"><h3 class="u-zen-title-xs">Задач по фильтру нет</h3><p class="s-ttv-35">Сбросьте фильтр, чтобы открыть все ${e.length} задач техсобеса.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-tasks-filter="all">Показать все задачи</button></div>
    `;else if(!p.task)!P.ideTasksReady&&!t._ideAutoLoadAttempted&&(t._ideAutoLoadAttempted=!0,ht().then(()=>{ct()}).catch(g=>ot("views/tech_interview_view",g))),T=`
      <div class="card srs-empty-glow-card u-zen-empty-compact"><h3 class="u-zen-title-xs">Загружаем базу задач Zen IDE...</h3><p class="s-ttv-34">Если загрузка задержалась, нажмите «Повторить».</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-mw-240 u-mx-auto" data-ti-ide-retry="1">Повторить загрузку</button></div>
    `;else{let g=Math.max(0,d.findIndex(y=>y.taskId===p.taskId)),x=d.length>1;T=String(Bt({ti:t,task:p.task,stage:p.stage,cheatStageId:p.stageId,cheatIdx:p.theoryIdx,stageBadgeText:`Этап ${p.stageNum} · ${p.stageShort} · ${g+1} / ${Math.max(1,d.length)}`,nextBtnAttr:'data-ti-tasks-next="true"',nextBtnLabel:x?"Следующая задача":"К этапам"}))}return`
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide s-ttv-33">${b}
      ${m}
      ${T}</div>
  `}function xt(){let t=G.find(c=>c.id===r.starScenarioId)||G[0],s=r.starEval,e=G.map((c,l)=>`
    <button type="button" class="mock-rail-item ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span class="mock-rail-idx">${l+1}</span>
      <span class="mock-rail-title">${v(c.title.split(":")[0])}</span>
    </button>
  `).join(""),a=G.map(c=>`
    <button type="button" class="mock-subtab-btn ${c.id===t.id?"active":""}" data-star-scenario="${c.id}">
      <span>${v(c.title.split(":")[0])}</span>
    </button>
  `).join(""),n="";if(s){let c=!!(s.passed||s.pass);if(Array.isArray(s.checks)){let l=s.checks.map(h=>`<div class="s-ttv-32">${h.ok?"✓":"✗"} ${h.label}</div>`).join("");n=`
        <div class="mock-glass-box ${c?"mock-glass-box--emerald":"mock-glass-box--carmine"} u-mt-14"><strong class="${c?"c-star-pass":"c-star-fail"}">Оценка STAR-ответа: ${s.score} из ${s.total} критериев</strong>
          <div class="u-mt-6">${l}</div></div>`}else n=`
        <div class="mock-glass-box ${c?"mock-glass-box--emerald":"mock-glass-box--carmine"} u-mt-14"><div class="u-fw-800 u-mb-6 ${c?"c-star-pass":"c-star-fail"}">
            ${c?"✓ Отличный STAR-ответ (все 4 фазы раскрыты)":"⚠️ Ответ не полон:"}</div><div class="s-ttv-31">${v(s.feedback||"")}</div></div>`}return`
    <div><div class="mock-mobile-strip" role="tablist" aria-label="Сценарии STAR">
        ${a}</div>

      <div class="mock-flat-split"><aside class="mock-split-rail mock-split-rail--keep-mobile">
          <div class="mock-split-rail-head"><span>Сценарии STAR</span>
            <span class="s-ttv-30">${G.length}</span>
          </div>${e}

          <div class="mock-glass-box s-ttv-29"><div class="s-ttv-28">🎤 Таймер устного питча (2 мин)</div><div class="u-row-between u-gap-8"><strong id="star-pitch-display" class="pitch-timer-display s-ttv-27">${Z(r.pitchSecondsLeft||120)}</strong>
              <div class="u-flex u-gap-5"><button type="button" class="btn btn-ghost s-ttv-26" data-star-pitch-toggle>${r.pitchRunning?"⏸":"▶ 02:00"}</button><button type="button" class="btn btn-ghost s-ttv-25" data-star-pitch-reset>↺</button></div>
            </div></div>
        </aside>

        <div class="mock-split-main"><div class="u-mb-14">
            <div class="s-ttv-24">Методика STAR · Situation · Task · Action · Result</div><h3 class="u-zen-title-sm">${v(t.title)}</h3><div class="mock-glass-box s-ttv-23"><b>Вопрос интервьюера:</b> ${v(t.prompt)}</div></div>

          <div class="star-matrix-grid"><div class="star-quadrant-card">
              <label class="meta u-fw-700 u-flex-between u-mb-4"><span>S — Situation (Контекст, стек)</span><span>${String(r.starS||"").trim().length>=25?"✓":"≥25 симв."}</span></label><textarea id="star-s-input" class="code-editor u-textarea-sm" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${v(r.starS)}</textarea>
            </div><div class="star-quadrant-card"><label class="meta u-fw-700 u-flex-between u-mb-4"><span>T — Task (Инженерная цель)</span><span>${String(r.starT||"").trim().length>=20?"✓":"≥20 симв."}</span></label><textarea id="star-t-input" class="code-editor u-textarea-sm" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${v(r.starT)}</textarea>
            </div><div class="star-quadrant-card"><label class="meta u-fw-700 u-flex-between u-mb-4"><span>A — Action (Личный вклад: «Я…»)</span><span>${String(r.starA||"").trim().length>=35?"✓":"глагол «Я»"}</span></label><textarea id="star-a-input" class="code-editor s-ttv-22" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${v(r.starA)}</textarea>
            </div><div class="star-quadrant-card"><label class="meta u-fw-700 u-flex-between u-mb-4"><span>R — Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(r.starR||""))?"✓":"числа/%"}</span></label><textarea id="star-r-input" class="code-editor u-textarea-sm" placeholder="Например: Время ответа упало с 4000 мс до 45 мс, нагрузка на БД −65%...">${v(r.starR)}</textarea>
            </div></div>

          <div class="s-ttv-21"><button type="button" class="btn btn-primary dominant-btn s-ttv-20" data-star-evaluate>✓ Проверить ответ по чек-листу STAR</button><button type="button" class="btn btn-ghost s-ttv-19" data-star-fill-demo>Заполнить эталонный пример</button></div>

          ${n}</div></div>
    </div>
  `}function Dt(t){let s=P.privateProfileData&&P.privateProfileData.ui||{},e=Number(t)||s.defaultOfferSalary||85e3,a=Math.round(e/.87),n=Math.round(a*1.3);if(s.offerTaxMode==="ip_npd"){let c=Math.round(e/.94);return A`
      <div class="u-section-eyebrow">
        📊 Налоговые режимы для ${e.toLocaleString("ru-RU")} ₽ на руки:
      </div><div class="u-plat-14"><div class="mock-glass-box mock-glass-box--cyan u-pad-9">
          <b class="c-salary-accent">НПД (Самозан.)</b>
          <div class="u-meta-xs">Налог 6%</div><div class="u-card-h-sm">${c.toLocaleString("ru-RU")} ₽</div><div class="u-emerald u-fs-70">Взносы: 0 ₽</div></div>
        <div class="mock-glass-box mock-glass-box--emerald u-pad-9"><b class="u-emerald u-block u-mb-2">ИП УСН 6%</b>
          <div class="u-meta-xs">B2B счёт</div><div class="u-card-h-sm">${c.toLocaleString("ru-RU")} ₽</div><div class="u-emerald u-fs-70">Расход компании</div></div>
        <div class="mock-glass-box mock-glass-box--amber u-pad-9"><b class="u-amber u-block u-mb-2">ТК РФ (штат)</b>
          <div class="u-meta-xs">13% + 30%</div><div class="u-card-h-sm">${n.toLocaleString("ru-RU")} ₽</div><div class="u-amber u-fs-70">Полный ФОТ</div></div>
      </div>
    `}return A`
    <div class="u-section-eyebrow">
      📊 Пересчёт вилки для ${e.toLocaleString("ru-RU")} ₽ на руки:
    </div><div class="u-plat-14"><div class="mock-glass-box mock-glass-box--cyan u-pad-9">
        <b class="c-salary-accent">Net (на руки)</b>
        <div class="u-meta-xs">Чистая сумма</div><div class="u-card-h-sm">${e.toLocaleString("ru-RU")} ₽</div><div class="u-emerald u-fs-70">Ориентир кандидата</div></div>
      <div class="mock-glass-box mock-glass-box--emerald u-pad-9"><b class="u-emerald u-block u-mb-2">Gross (оклад)</b>
        <div class="u-meta-xs">До вычета 13%</div><div class="u-card-h-sm">${a.toLocaleString("ru-RU")} ₽</div><div class="u-emerald u-fs-70">Сумма в договоре</div></div>
      <div class="mock-glass-box mock-glass-box--amber u-pad-9"><b class="u-amber u-block u-mb-2">Полный бюджет</b>
        <div class="u-meta-xs">С учётом взносов</div><div class="u-card-h-sm">${n.toLocaleString("ru-RU")} ₽</div><div class="u-amber u-fs-70">Ориентир ФОТ</div></div>
    </div>
  `}function _s(){let s=cs().map(e=>{let a=e.date-Date.now(),n=Math.max(0,Math.round(a/(3600*1e3))),c=new Date(e.date).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});return A`
      <div class="c-event-row${e.active&&!e.completed?" c-event-row--active":""}"><div>
          <div class="u-row u-gap-8"><span class="s-ttv-18">${e.title}</span>
            <span class="c-event-type${e.type==="hr"?" c-event-type--hr":""}">
              ${e.type==="hr"?"HR-скрининг":"Тех-интервью"}
            </span>
            ${e.active&&!e.completed?A`<span class="s-ttv-17">[АКТИВНО]</span>`:""}
            ${e.completed?A`<span class="s-ttv-16">[ПРОЙДЕНО ✓]</span>`:""}</div><div class="s-ttv-15">
            Компания: <b>${e.company}</b> · Дата: <b>${c}</b> (~${n} ч.)
          </div></div>

        <div class="s-ttv-14">${!e.active&&!e.completed?A`<button class="btn btn-ghost s-ttv-13" data-set-active-event="${e.id}">Сделать активным</button>`:""}
          ${e.completed?"":A`<button class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--md" data-complete-event="${e.id}">✓ Пройдено</button>`}
          <button type="button" class="btn btn-ghost s-ttv-12" data-delete-event="${e.id}" title="Удалить" aria-label="Удалить событие">✕</button></div>
      </div>
    `});return A`
    <div class="modal-card s-ttv-11"><div class="s-ttv-10">
        <h3 class="s-ttv-9">📅 Управление собеседованиями</h3><button type="button" class="btn btn-ghost s-ttv-8" data-close-events-modal aria-label="Закрыть">✕</button></div>

      <div class="s-ttv-7"><div class="s-ttv-6">Запланированные события:</div>${s}</div>

      <div class="s-ttv-5"><div class="s-ttv-4">+ Добавить новое собеседование</div>

        <div class="s-ttv-3"><div>
            <label class="u-label-sub">Тип события:</label><select class="u-plat-03" id="new-ev-type">
              <option value="hr">HR-скрининг (Первичное)</option><option value="tech">Технический скрининг (Эшелон 1)</option></select>
          </div><div><label class="u-label-sub">Компания:</label><input class="u-plat-03" type="text" id="new-ev-company" placeholder="Например: Яндекс, Ozon...">
          </div></div>

        <div class="s-ttv-2"><div>
            <label class="u-label-sub">Название:</label><input class="u-plat-03" type="text" id="new-ev-title" value="HR-скрининг">
          </div><div><label class="u-label-sub">Дедлайн:</label><select class="u-plat-03" id="new-ev-time-preset">
              <option value="48">Послезавтра (+48 часов)</option><option value="24">Завтра (+24 часа)</option><option value="72">Через 3 дня (+72 часа)</option><option value="168">Через неделю (+7 дней)</option></select>
          </div></div>

        <button class="btn btn-primary s-ttv-1" data-add-event>Сохранить событие</button></div>
    </div>
  `}function Es(t,s,e,a,n,c,l){let h=t.knownCards||{},i=t.readNotes||{},u=t.readSteps||{},o=[],d=0,p=0;return e.forEach((b,k)=>{let $=typeof b.theoryIdx=="number"&&b.theoryIdx>=0?b.theoryIdx:c;if(b.type==="practice"){if(!l)return;let m=k===a;m&&(d=o.length),o.push({isActive:m,isDone:!!(t.completedStages&&t.completedStages[s.id])||!!u[`${s.id}:practice`],extraCls:"milestone",title:`${o.length+1}. Финал этапа`,attrs:`data-ti-lesson-goto="${k}"`});return}if($===n){if(b.type==="theory"){let m=rt(b),T=!!i[s.id]||!!u[`${s.id}:theory:${b.theoryIdx}`],g=t&&t.readTheorySections||{},x=k===a?Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,m.length-1)):-1;m.forEach((y,f)=>{let w=k===a&&f===x;w&&(d=o.length);let C=String(y&&y.title||b.title||"Раздел "+(f+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+(f+1);o.push({isActive:w,isDone:T||!!g[`${s.id}:${b.theoryIdx}:${f}`],title:`${o.length+1}. ${C}`,attrs:`data-ti-lesson-goto="${k}" data-ti-section-idx="${f}"`})})}else if(b.type==="card"){let m=k>0?e[k-1]:null,T=m&&typeof m.theoryIdx=="number"&&m.theoryIdx>=0?m.theoryIdx:c;if(!m||m.type!=="card"||T!==n){let g=[];for(let f=k;f<e.length&&e[f].type==="card"&&(typeof e[f].theoryIdx=="number"&&e[f].theoryIdx>=0?e[f].theoryIdx:c)===n;f++)g.push({stItem:e[f],sIdx:f});let x=g.find(f=>h[f.stItem.card.id]!==!0),y=g.some(f=>f.sIdx===a);y&&(d=o.length),o.push({isActive:y,isDone:g.length>0&&g.every(f=>h[f.stItem.card.id]===!0),extraCls:"dot-card",title:`${o.length+1}. ${b.deckTitle?`Карточки: ${b.deckTitle}`:"Карточки"} (${g.length})`,attrs:`data-ti-lesson-goto="${x?x.sIdx:k}"`})}}else if(b.type==="ide_task"){p+=1;let m=k===a;m&&(d=o.length),o.push({isActive:m,isDone:at(b.task.id)||m&&t._ideRunTaskId===b.task.id&&t._ideRunStatus==="pass",title:`${o.length+1}. Задача ${p}: ${b.task.title}`,attrs:`data-ti-lesson-goto="${k}"`})}}}),{necklaceMeta:o,activeBeadIdx:d}}function Os(t,s,e,a,n,c){let l=t.readNotes||{},h=t.readSteps||{},i=rt(a),u=Math.min(Math.max(0,Number(t.lessonSectionIdx)||0),Math.max(0,i.length-1));t.lessonSectionIdx=u;let o=Tt(i[u],a.title),d=o.chunks,p=Math.max(1,d.length),b=Math.min(Math.max(0,Number(t.lessonChunkIdx)||0),p-1);t.lessonChunkIdx=b;let k=b+1<p,$=u+1<i.length,m=e[n+1]||null,T=k?'data-ti-theory-chunk-more="1"':$?`data-ti-theory-next-section="${u+1}"`:'data-ti-lesson-next="true"',g=k?"Дальше":$?"Следующий раздел":m&&m.type==="theory"?"Следующая тема":m&&m.type==="practice"?"Завершить этап":"Дальше",x=yt({id:"ti-note-quanta-beads",items:i,currentIdx:u,jumpAttr:"data-ti-theory-next-section",isDoneAt:I=>!!(l[s.id]||h[`${s.id}:theory:${a.theoryIdx}`]||I<u)}),y=`theory:${s.id}:${a.theoryIdx}`,f=t&&t.srs&&t.srs[y]?t.srs[y]:null,w=es(f),_=(!(!!l[s.id]||!!h[`${s.id}:theory:${a.theoryIdx}`])&&u===0?vt(a):{allRead:!1}).allRead?'<div class="c-adapted-pill c-adapted-pill--mr">✓ База пройдена на Пути · адаптировано под собеседование</div>':"",L=`
    <div class="ti-lesson-clean-body s-tlv-25">${w?`<div class="c-ti-err-pill">${v(Xt(f))}</div>`:""}${_}<h2 class="s-tlv-24">${z(o.title||a.title)}</h2><div class="scroll-feed feed-container u-card-answer-flow" id="ti-note-feed">${d.slice(0,b+1).map((I,it)=>`<div class="feed-chunk ${it<b?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${it}">${I||""}</div>`).join("")}</div></div>`,R=`<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${T}><span>${g}</span></button>`,H=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock"><div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto" id="ti-theory-dock-wrap">
        ${x}
        ${k?R:!$&&w?At(y):R}</div></footer>`;return{bodyHTML:L,fixedDockHTML:H}}function zs(t,s,e){let a=s.card,n=t.knownCards||{},c=!!t.cardFlipped,l=V(a.q),h=V(a.answer),i=V(a.trap),u=n[a.id]===!0?"Знаю":n[a.id]===!1?"Повторить":"Новая",o='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',d='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',p=typeof s.clusterCardIdx=="number"?s.clusterCardIdx:s.cardIdx,b=typeof s.clusterCardTotal=="number"&&s.clusterCardTotal>0?s.clusterCardTotal:s.cardTotal,k=b>1?ks({id:"ti-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${p+1} из ${b}`,beadsHTML:$s(p,b)}):"";return`
    <div class="cards-hub-content u-w100-700-c"><main class="srs-card-stage fc-stage s-tlv-23">
        <div class="fc-card demo-card ti-card-rich ${c?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${c?"true":"false"}" data-ti-flip="true"><div class="card-face card-front fc-card-front">
            <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-flex-1-min0-8">
                <span class="srs-card-status-badge c-card-badge c-card-badge--ok">${u}</span>
              </div><span class="fc-card-counter-badge">${p+1} / ${b}</span>
            </div><div class="fc-card-body fc-q s-tlv-22">${l}</div></div>
          <div class="card-face card-back fc-card-back"><div class="fc-top-row u-flex-between-8">
              <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip">${o}<span>Ответ</span></span></div><div class="fc-top-actions-cluster u-flex-shrink0-8"><span class="fc-card-counter-badge">${p+1} / ${b}</span>
                <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${d}<span>К вопросу</span></button></div>
            </div><div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub c-fc-q-sub--sm">${l}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery c-fc-a-mastery">${h}</div>${a.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${i}</div></div>`:""}</div></div>
        </div></main>
      <footer class="srs-action-dock u-mt-14"><div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
          ${k}
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${c?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button></div>
        ${wt({itemKey:`card:${a.id}`,itemType:"card",cardId:a.id,id:"ti-rating-panel",extraClass:c?"":"srs-hidden",style:c?"display:grid !important;":"display:none !important;"})}</footer></div>`}function js(t,s,e,a,n,c){if(a.type==="ide_task"){let i=a.task;if(i._unavailable){t._ideAutoLoadAttempted||(t._ideAutoLoadAttempted=!0,ht().then(()=>ct()).catch(b=>ot("views/tech_interview_view",b)));let p=typeof location=="object"&&location.protocol==="file:";return`
        <div class="card srs-empty-glow-card srs-zen-rest-screen s-tlv-21"><div class="c-zen-pill-tag">Практика в Zen IDE</div><h2 class="s-tlv-20">${v(i.title)}</h2><p class="s-tlv-19">
            ${p?"База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.":"Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/."}</p><div class="s-tlv-18"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-ide-retry="${i.id}"><span>Повторить загрузку</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button></div>
        </div>`}let u=e[n+1]||null,o=at(i.id)||t._ideRunTaskId===i.id&&t._ideRunStatus==="pass",d=!u||u.type==="practice"?"Завершить этап":u.type==="ide_task"?"Следующая задача":u.type==="card"?"К карточкам":"Следующая тема";return Bt({ti:t,task:i,stage:s,cheatStageId:a.stageId||s&&s.id||"",cheatIdx:typeof a.theoryIdx=="number"&&a.theoryIdx>=0?a.theoryIdx:-1,nextBtnAttr:'data-ti-lesson-next="true"',nextBtnLabel:o?d:"Пропустить"})}let l=E.find(i=>i.stepNum===s.stepNum+1)||null,h=a.isProjectDefense?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-mock-tab="star"><span>Перейти к практике (STAR)</span></button>${l?`<button type="button" class="btn btn-ghost ti-touch-btn s-tlv-17" data-ti-start-lesson="${l.id}">Следующий этап: ${v(l.title)}</button>`:""}`:l?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-start-lesson="${l.id}"><span>Следующий этап: ${v(l.title)}</span></button><button type="button" class="btn btn-ghost ti-touch-btn u-btn-outline-full" data-ti-subview="path">Вернуться на Путь</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center" data-ti-subview="path"><span>Вернуться на Путь</span></button>';return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen s-tlv-16"><div class="c-zen-pill-tag">Финал этапа ${s.stepNum}</div><h2 class="u-zen-title-md">${v(a.title)}</h2><p class="s-tlv-15">
        ${a.isProjectDefense?"Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.":"Теория, карточки и лайвкодинг этапа пройдены."}</p><div class="s-tlv-14">${h}</div></div>`}function As(){let t=B||q(),s=E.find(I=>I.id===t.lessonStageId)||E[0],e=ss(s),a=Math.max(0,Math.min(Math.max(1,e.length)-1,Number(t.lessonStepIdx)||0));t.lessonStepIdx=a;let n=e[a]||e[0],c=F(),l=Math.max(0,(Array.isArray(s.cheatsheet)?s.cheatsheet.length:1)-1),h=n&&typeof n.theoryIdx=="number"&&n.theoryIdx>=0?n.theoryIdx:l,{necklaceMeta:i,activeBeadIdx:u}=Es(t,s,e,a,h,l,h===l),o=mt(),d=o?E.length>0&&o.doneStages>=E.length?100:Math.max(0,Math.min(100,Number(o.overallPct)||0)):0,p=c?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",b=!!t._fromSrsQueue,k=b?as(t):null,$=k?Math.max(1,k.due.length):1,m=Math.max($,Number(t._srsStreamTotal)||$),T=Math.min(m,Math.max(1,m-$+1)),g=b?Math.max(8,Math.min(100,Math.round(T/m*100))):d,x=`
    <header class="srs-unified-header-bar u-plat-15"><div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">${b?"Повторение техсобеса":"Урок техсобеса"}</span></span>
      </div><div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">${b?`<span class="s-tlv-13" title="Шаг ${T} из ${m} в очереди повторения">${T} / ${m}</span>`:""}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
      </div>${K(g,p,{echelon:!0,title:b?`Повторение: ${T} из ${m}`:`Прогресс техсобеса: ${o?o.doneUnits:0} из ${o?o.totalUnits:0} (${d}%)`})}</header>`,y=b?"":Q(i,u,ls()),f='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',w=String(s.shortTitle||s.title||"").replace(/^\d+\.\s*/,""),C=Is(s).mainTitle||w,D=n.type==="card"?n.deckTitle||C||"Карточки":n.type==="ide_task"?n.task&&qt[n.task.id]||n.task&&n.task.shortTopic||"Задача":n.type==="practice"?"Финал этапа":n.title||"Конспект",_=`color:${c?"rgba(15,23,42,0.28)":"rgba(255,255,255,0.22)"};font-size:0.72rem;user-select:none;`,M=`
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs s-tlv-12" aria-label="Путь урока"><button type="button" class="srs-breadcrumb-track s-tlv-11" data-ti-subview="path" title="К этапам (юнитам)">${f}<span>Этап ${s.stepNum}</span></button><span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <button type="button" class="srs-breadcrumb-topic s-tlv-10" data-ti-subview="path" title="К этапам (юнитам)">${v(w)}</button><span class="srs-breadcrumb-sep u-crumb-sep">/</span>
      <span class="srs-breadcrumb-skill s-tlv-9" title="${v(n.type==="ide_task"&&n.task&&n.task.title?n.task.title:D)}">${v(D)}</span>
    </nav>`,L="",R="";if(n.type==="theory"){let I=Os(t,s,e,n,a,c);L=I.bodyHTML,R=I.fixedDockHTML}else n.type==="card"?L=zs(t,n,c):L=String(js(t,s,e,n,a,c));return`
    <div class="cards-hub-container cards-hub-theory c-ti-lesson-shell${n.type==="ide_task"&&n.task&&!n.task._unavailable?" ti-ide-lesson-wide c-ti-lesson-shell--wide":""}">${x}${y}${M}${L}${R}</div>`}function Ps(t){let s=!!t.hidePath;return`
    <div class="hr-terms-top-bar s-tlv-8"><div class="ti-filter-scroll s-tlv-7">
        ${t.catChipsHTML}</div><div class="hr-terms-utils s-tlv-6"><button type="button" class="btn btn-ghost c-ti-hidepath-btn ${s?"active":""}" ${t.hidePathAttr}="true" aria-pressed="${s?"true":"false"}">Скрыть изученные</button><button type="button" class="btn btn-ghost s-tlv-5" ${t.shuffleAttr}="true" title="Перемешать карточки" aria-label="Перемешать карточки">⇄</button><div class="hr-srs-status-chip s-tlv-4">${t.knownCount} / ${t.totalCount} · ${t.pct}%
        </div></div>
    </div>
  `}function Fs(t,s,e,a,n,c,l){let h=!!t.hidePathKnown,i=!!t._filtersOpen,u=c!=="all"||h,o=Math.max(8,Math.min(100,n)),d=$t(n),p=`
    <header class="srs-unified-header-bar u-plat-10"><div class="u-plat-05"><span class="srs-header-mode-title u-stage-pill"><span class="srs-live-status-dot"></span>Карточки техсобеса</span></div><div class="srs-header-right-cluster u-row u-gap-6 u-h-28 u-shrink-0"><div class="zen-counter-3a u-plat-06" title="Освоено: ${a} из ${s.length} (${n}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon u-ink u-inline-row u-lh-1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur u-ink u-fw-800 u-lh-1 u-ib">${a}</span>
          <span class="zen-counter-sep u-counter-sep u-lh-1 u-ib">/</span>
          <span class="zen-counter-tot u-muted u-fw-600 u-fs-78 u-lh-1 u-ib">${s.length}</span>
        </div><button type="button" class="btn btn-ghost note-util-btn zen-vector-btn c-zen-icon-btn ${i||u?"is-active":""}" data-ti-toggle-filters="true" aria-expanded="${i?"true":"false"}" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg></button>
        <button type="button" class="srs-header-close-btn zen-vector-btn u-plat-13" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
      </div>${K(o,d.bg,{thin:!0})}</header>`;if(!i)return{headerBarHTML:p,filterDrawerHTML:""};let b=t.knownCards||{},k=["ti-cards-filter-seg","ti-cards-filter-seg--weak",c==="weak"?"active":"",c!=="weak"&&e.length>0?"ti-cards-filter-seg--weak-has":""].filter(Boolean).join(" "),$=E.map((T,g)=>{let x=ts(T.id),y=x.filter(C=>b[C.id]===!0).length,f=x.length>0?Math.round(y/x.length*100):0,w=String(T.shortTitle||T.title||"").replace(/^\d+\.\s*/,"").trim();return`
      <button type="button" class="ti-cards-filter-stage ${c===T.id?"active":""}" data-ti-filter="${T.id}">
        <div class="ti-cards-filter-stage-head"><span class="ti-cards-filter-stage-left"><span class="ti-cards-filter-idx">${String(T.stepNum||g+1).padStart(2,"0")}</span><span class="ti-cards-filter-stage-name">${v(w)}</span></span>
          <span class="ti-cards-filter-stat">${y}/${x.length}</span>
        </div><div class="ti-cards-filter-track">${kt("ti-cards-filter-fill",f)}</div></button>`}).join(""),m=`
    <div class="ti-cards-filter-drawer"><div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${c==="all"?"active":""}" data-ti-filter="all"><span>Все этапы</span><span class="ti-cards-filter-seg-cnt">${s.length}</span></button><button type="button" class="${k}" data-ti-filter="weak"><span>Повторить</span><span class="ti-cards-filter-seg-cnt">${e.length}</span></button></div>
      <div class="ti-cards-filter-list">${$}</div><div class="ti-cards-filter-foot"><button type="button" class="ti-cards-switch-btn ${h?"active":""}" data-ti-toggle-hide-path="true" aria-pressed="${h?"true":"false"}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span><span>Скрыть изученные</span>
        </button><button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button></div>
    </div>`;return{headerBarHTML:p,filterDrawerHTML:m}}function qs(t,s,e,a,n,c,l,h,i){if(e==="weak"&&n.length===0)return`<div class="ti-cards-shell">${t}${s}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="s-tlv-3">Карточек на повторение нет</h3><p class="u-zen-sub-soft">Все отмеченные карточки усвоены. Откройте полный пул из ${a.length} вопросов или вернитесь к этапам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-filter="all">Показать все карточки (${a.length})</button></div></div>`;if(c.length===0)return`<div class="ti-cards-shell">${t}${s}<div class="card srs-empty-glow-card u-zen-empty"><h3 class="u-zen-title-sm">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-16" data-ti-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(!i)return null;let u=E.find(d=>d.id===e)||null,o=u?E.find(d=>d.stepNum===u.stepNum+1):null;return`
    <div class="ti-cards-shell">${t}${s}<div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty"><div class="c-zen-pill-tag c-zen-pill-tag--wrap">
          ${u?`Этап «${v(u.title)}» проработан`:"Спринт техсобеса завершён"}</div><h2 class="u-zen-title-md">${u?`Все ${c.length} карточек этапа пройдены`:"Колода техсобеса отработана"}</h2><p class="u-zen-sub-muted-tall">Освоено: <b class="u-emerald">${l} из ${a.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.</p><div class="s-tlv-2">${o?`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-filter="${o.id}">К этапу ${o.stepNum}: ${v(o.title)}</button>`:'<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta u-plat-17" data-ti-subview="path">Вернуться к этапам</button>'}
          <button type="button" class="btn btn-ghost srs-notes-btn s-tlv-1" data-ti-restart-cards="true">Повторить колоду ещё раз ↺</button></div>
      </div></div>`}function Bs(){let t=B||q(),s=t.selectedStageId||"all",e=Ft,a=t.knownCards||{},n=e.filter(w=>a[w.id]===!1),c=rs(!1),l=F(),h=e.filter(w=>a[w.id]===!0).length,i=e.length>0?Math.round(h/e.length*100):0,{headerBarHTML:u,filterDrawerHTML:o}=Fs(t,e,n,h,i,s,l),d=qs(u,o,s,e,n,c,h,l,!!t.sprintFinished);if(d)return d;let p=t.cardIndex||0;p>=c.length&&(p=0),t.cardIndex=p;let b=c[p]||e[0],k=!!t.cardFlipped,$=c.length,m=Q(c.map((w,C)=>({isDone:a[w.id]===!0,attrs:`data-ti-goto-card="${C}"`,title:`Карточка ${C+1} из ${$}: ${String(w.q||"").replace(/```[\s\S]*?```/g,"").replace(/`/g,"").replace(/\s+/g," ").trim().slice(0,45)}...`})),p,15),T='<svg class="fc-pill-icon u-block-shrink0" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',g='<svg class="fc-pill-icon u-block-shrink0" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',x=V(b.q),y=V(b.answer),f=V(b.trap);return`
    <div class="ti-cards-shell">${u}${o}${m}<div class="cards-hub-content u-w100-700-c"><main class="srs-card-stage fc-stage u-w100-700-3d">
          <div class="fc-card demo-card ti-card-rich ${k?"is-flipped fc-card--flipped":""} u-w100-700" id="ti-active-card" data-flipped="${k?"true":"false"}" data-ti-flip="true"><div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-vopros-chip">Вопрос</span></div></div><div class="fc-card-body fc-q">${x}</div></div>
            <div class="card-face card-back fc-card-back"><div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-row u-gap-6 u-min-w-0 u-flex-grow"><span class="srs-card-otvet-chip">${T}<span>Ответ</span></span></div><div class="fc-top-actions-cluster u-flex-shrink0-8"><button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-ti-flip="true">${g}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button></div>
              </div><div class="fc-card-body"><div class="fc-q-sub">${x}</div><div class="fc-divider"></div><div class="fc-a-mastery">${y}</div>${b.trap?`<div class="ti-trap-callout"><div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div><div class="ti-trap-callout-body">${f}</div></div>`:""}</div></div>
          </div></main>
        <footer class="srs-action-dock u-mt-14"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${k?"srs-hidden":""}" id="ti-btn-show-answer" data-ti-flip="true" ><span>Показать ответ</span></button><div class="srs-rating-grid card-rating-grid hr-rating-grid ${k?"":"srs-hidden"}" id="ti-rating-panel" ><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${b.id}"><span class="srs-btn-title">Повторить</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${b.id}"><span class="srs-btn-title">Знаю</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button></div>
        </footer></div>
    </div>`}function Nt(){r.hrQIndex=r.hrQIndex||0,r.hrQShowIdeal=!!r.hrQShowIdeal,S.hrQDrafts=S.hrQDrafts||{};let t=dt,s=r.hrQIndex||0;s>=t.length&&(s=0),r.hrQIndex=s;let e=t[s]||t[0],a=S.hrQDrafts||{},n=a[e.id]||"",c=Ts(s,t.length,"Вопрос","data-hr-q-select");return`
    <div class="container srs-notes-container u-stage-wrap">${Q(t.map((h,i)=>({isDone:(a[h.id]||"").trim().length>0,title:`${i+1}. ${h.title}`,attrs:`data-hr-q-select="${i}"`})),s,0)}<main class="srs-card-stage u-stage-shell"><div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar"><nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь вопросов HR">
              <button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">HR-скрининг</button><span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Вопрос ${s+1} из ${t.length}</span>
              <span class="srs-breadcrumb-sep u-dim-35">/</span>
              <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">⏱ ${v(e.timing||"")}</span>
            </nav></div>
          <h2 class="srs-note-step-title u-my-bar">${v(e.title)}</h2><div class="note-canvas-body"><div class="s-hrt-63">
              <div class="hr-criteria-box"><b class="s-hrt-62">Что ищет рекрутер</b>
                ${v(e.whatHrWants)}</div><div class="hr-redflag-box"><b class="s-hrt-61">Красные флаги</b>
                ${v(e.redFlags)}</div></div>
            <div class="u-mb-12"><label class="s-hrt-60">Ваш ответ своими словами (автосохранение):</label><textarea id="hr-q-editor" class="code-editor s-hrt-59" data-q-id="${e.id}"
                placeholder="Напишите ключевые тезисы вашего ответа на этот вопрос...">${v(n)}</textarea>
            </div><div class="u-mb-12"><button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--lg" data-hr-q-toggle-ideal="true">
                ${r.hrQShowIdeal?"Скрыть эталонный ответ":"Показать эталонный ответ"}
              </button></div>
            ${r.hrQShowIdeal?`
              <div class="hr-ideal-answer-box"><b class="s-hrt-58">✓ Эталонный ответ:</b>
                ${v(e.ideal)}</div>
            `:""}</div><div class="hr-note-action-dock"><div class="hr-dock-left">
              <button type="button" class="btn btn-ghost hr-dock-back-btn" data-hr-q-prev="true" ${s===0?"disabled":""}>← Назад</button></div>
            <div class="hr-dock-center">${c}</div><div class="hr-dock-right"><button type="button" class="btn btn-primary dominant-btn hr-dock-dominant-btn" data-hr-q-next="true" ${s===t.length-1?"disabled":""}>Следующий ➔</button></div>
          </div></div>
      </main></div>
  `}function _t(){let t=2*Math.PI*46,s=120,e=r.pitchSecondsLeft!==void 0?r.pitchSecondsLeft:s,a=(t*(1-e/s)).toFixed(1),n=e<=40,l=e<=15?"var(--danger)":n?"#f59e0b":"var(--emerald)",h=e>100?1:e>60?2:e>30?3:4,i=r.hrPitchText||"",u=i.trim().length?i.trim().split(/\s+/).length:0,o=Math.round(u/120*60),d=p=>p<h?"teleprompter-step done":p===h?"teleprompter-step current":"teleprompter-step";return`
    <div class="mock-flat-split s-hrt-57"><aside class="mock-split-rail mock-split-rail--keep-mobile s-hrt-56">
        <div class="u-row-between u-gap-8"><div>
            <div class="s-hrt-55">⏱ Elevator Pitch</div><div class="u-fs-74 u-muted">Норматив: 90–120с</div></div>
          <div class="u-inline-center-6"><button type="button" class="btn btn-primary dominant-btn s-hrt-54" data-star-pitch-toggle>
              ${r.pitchRunning?"⏸ Пауза":"▶ Старт"}
            </button><button type="button" class="btn btn-ghost s-hrt-53" data-star-pitch-reset title="Сбросить таймер">↺</button></div>
        </div>

        <div class="s-hrt-52"><div class="s-hrt-51">
            <svg width="104" height="104" viewBox="0 0 110 110" class="s-hrt-50"><circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${l}" stroke-width="6"
                stroke-dasharray="${t}" stroke-dashoffset="${a}" stroke-linecap="round"
                class="s-hrt-49" />
            </svg><div id="star-pitch-display" class="c-timer-display c-timer-display--pitch${l==="var(--danger)"?" c-timer-display--danger":l==="#f59e0b"?" c-timer-display--warn":""}">${Z(e)}</div></div>
        </div>

        <div class="mock-glass-box s-hrt-48"><span class="s-hrt-47">Форма речи:</span>
          <div class="u-flex u-gap-5"><button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-hr-pitch-persona="fem">👩 Она</button><button type="button" class="btn btn-ghost s-hrt-46" data-hr-pitch-persona="masc">👨 Он</button></div>
        </div>

        <div class="s-hrt-45"><div class="s-hrt-44">
            <span class="s-hrt-43">Суфлёр 4 фаз</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--xs" data-hr-filter-pitch="true">🗂️ Карточки ➔</button></div>
          <div class="${d(1)}"><span class="step-time">00–20с</span> <b>Кто вы:</b> Python/FastAPI бэкенд</div><div class="${d(2)}"><span class="step-time">20–60с</span> <b>Проект:</b> REST API, БД, JWT</div><div class="${d(3)}"><span class="step-time">60–90с</span> <b>Факты:</b> Redis, Docker, pytest</div><div class="${d(4)}"><span class="step-time">90–120с</span> <b>Финал:</b> интерес к задачам</div></div>
      </aside>

      <div class="mock-split-main s-hrt-42"><div class="s-hrt-41">
          <div><h3 class="s-hrt-40">📝 Черновик самопрезентации</h3><div class="u-fs-76 u-muted">Автосохранение при наборе текста</div></div>
          <div id="hr-pitch-stats" class="s-hrt-39"><span>Слов: <b class="u-ink">${u}</b></span> · <span>~<b class="u-ink">${o}</b> сек</span>
          </div></div>

        <textarea id="hr-pitch-editor" class="code-editor s-hrt-38"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${v(i)}</textarea>

        <div class="mock-glass-box mock-glass-box--emerald"><div class="s-hrt-37">
            <span class="s-hrt-36">⭐ Эталонный питч</span>
            <button type="button" class="btn btn-ghost c-accent-outline-btn c-accent-outline-btn--sm" data-paste-pitch-template="true">Скопировать в блокнот 📋</button></div>
          <div class="s-hrt-35">${v(is(!1)).replace(/\n\n/g,"<br><br>")}</div></div>

        <div class="mock-glass-box s-hrt-34"><b class="s-hrt-33">💡 Чек-лист перед звонком:</b>
          <div>✓ Стек: Python 3.11+, FastAPI, PostgreSQL, SQLAlchemy, Docker, pytest, Git.</div><div>✓ Реальный сервис и ваша личная роль в нём без пустых клише.</div></div>
      </div></div>
  `}function Qs(t,s,e,a,n){let c=e&&e!=="all"&&e!=="weak"?e.split(","):[],h=[{key:"all",label:`Все (${t.length})`},{key:"pitch",label:`🎙️ 1. Питч (${t.filter(i=>i.cat==="pitch").length})`},{key:"fastapi",label:`⚡ 2. FastAPI (${t.filter(i=>i.cat==="fastapi").length})`},{key:"py",label:`🐍 3. Core (${t.filter(i=>i.cat==="py").length})`},{key:"db",label:`🗄️ 4. SQL (${t.filter(i=>i.cat==="db").length})`},{key:"general",label:`💬 5. Общие (${t.filter(i=>i.cat==="general").length})`},{key:"web",label:`🌐 Сети (${t.filter(i=>i.cat==="web").length})`},{key:"infra",label:`🚀 Инфра (${t.filter(i=>i.cat==="infra").length})`},{key:"test",label:`🧪 Тесты (${t.filter(i=>i.cat==="test").length})`},{key:"puzzles",label:`🧩 Загадки (${t.filter(i=>i.cat==="puzzles").length})`},{key:"weak",label:`⚠️ Риск (${s.length})`}].map(i=>{let u=i.key==="weak",o=e===i.key||c.length>0&&c.includes(i.key);return`<button type="button" class="btn btn-ghost c-hr-filter-pill${u?s.length>0?" c-hr-filter-pill--weak c-hr-filter-pill--weak-has":" c-hr-filter-pill--weak":""} ${o?"active":""}" data-hr-filter="${i.key}">${i.label}</button>`}).join("");return Ps({catChipsHTML:h,hidePath:!!r.hrHidePathKnown,hidePathAttr:"data-hr-toggle-hide-path",shuffleAttr:"data-hr-shuffle-cards",knownCount:a,totalCount:t.length,pct:n})}function Us(t,s){let e=s?j.find(c=>c.stepNum===s.stepNum+1):null,a=F(),n='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="path">Вернуться на Путь скрининга ➔</button>';if(s&&s.taskIds&&s.taskIds.length>0)n=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-path-open-task="${s.taskIds[0]}">Перейти к задачам этапа в Zen IDE (${s.taskIds.length}) ➔</button>`;else if(s&&s.practiceTab==="pitch")n='<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="pitch">Перейти к тренажёру питча (120с) ➔</button>';else if(s&&s.practiceTab==="offer"){let c=(P.privateProfileData&&P.privateProfileData.ui||{}).termsOfferCtaLabel||"Перейти к условиям оффера ➔";n=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-subtab="offer">${v(c)}</button>`}else e&&(n=`<button type="button" class="btn btn-primary dominant-btn u-cta-wide" data-hr-filter="${et(e)}">Перейти к карточкам следующего этапа ➔</button>`);return`
    <div class="hr-terms-wrapper">${t}<div class="card srs-empty-glow-card srs-zen-rest-screen u-zen-empty-lg"><div class="c-zen-spark c-zen-spark--sm">✨</div><div class="c-zen-pill-tag">${s?`Этап «${v(s.shortTitle)}» закреплён`:"Спринт завершён · Память в тонусе"}</div><h2 class="u-zen-title-lg">${s?"Карточки этапа успешно отработаны":"Карточки закреплены в долговременной памяти"}</h2><p class="u-zen-sub-muted-tall">Ключевые формулировки проработаны.</p><div class="s-hrt-32">${n}
          <button type="button" class="btn btn-ghost s-hrt-31" data-hr-restart-cards="true">Повторить карточки ещё раз ↺</button></div>
      </div></div>`}function Ks(t,s,e){let a=t.length,n=15,c=0,l=a;a>n&&(c=Math.max(0,Math.min(a-n,s-Math.floor(n/2))),l=Math.min(a,c+n));let h=[];for(let i=c;i<l;i++){let u=t[i],o=`dot-jewel ${e[u.id]===!0?"done bead-done rating-easy":"future bead-future"}${i===s?" active bead-active-leading":""}`,d=String(u.q||"").replace(/```(?:python)?/g,"").replace(/`/g,"").replace(/\s+/g," ").trim();h.push(`<span class="${o}" data-hr-goto-card="${i}" role="button" tabindex="0" title="Карточка ${i+1} из ${a}: ${v(d.slice(0,45))}..."></span>`)}return`<div class="srs-deck-beads-bar srs-beads-pure-floating u-stage-dots-mb"><div class="srs-beads-necklace fc-beads-necklace u-stage-dots">${h.join("")}</div></div>`}function Et(){let t=r.hrTermFilter||"all",s=U,e=S.hrKnownTerms||{},a=S.hrTermRatings||{},n=s.filter(y=>e[y.id]===!1||a[y.id]&&a[y.id]<=2),c=vs(!1),l=s.filter(y=>e[y.id]===!0).length,h=s.length>0?Math.round(l/s.length*100):0,i=j.find(y=>et(y)===t||y.cardCat===t)||null,u=Qs(s,n,t,l,h);if(t==="weak"&&n.length===0)return`<div class="hr-terms-wrapper">${u}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">✨</div><h3 class="s-hrt-30">В «Зоне риска» пусто!</h3><p class="u-zen-sub-soft">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-filter="all">Показать все карточки (${s.length})</button></div></div>`;if(c.length===0)return`<div class="hr-terms-wrapper">${u}<div class="card srs-empty-glow-card u-zen-empty-lg"><div class="u-zen-emoji">🧭</div><h3 class="s-hrt-29">Все карточки здесь уже знакомы по Пути</h3><p class="u-zen-sub-soft">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p><button type="button" class="btn btn-primary dominant-btn u-btn-primary-lg" data-hr-toggle-hide-path="true">Показать все карточки</button></div></div>`;if(r.hrTermFinished)return Us(u,i);let o=r.hrTermIndex||0;o>=c.length&&(o=0),r.hrTermIndex=o;let d=c[o]||s[0],p=!!r.hrTermFlipped,k=!!(r.hrShowTheses||(r.hrShowTheses={}))[d.id],$=F(),m=e[d.id]?'<span class="srs-card-status-badge c-card-badge c-card-badge--ok">✓ Закреплено</span>':e[d.id]===!1?'<span class="srs-card-status-badge c-card-badge c-card-badge--risk">⚠️ Зона риска</span>':"",T=ns(d)?'<span class="srs-card-status-badge srs-badge-path-known c-card-badge c-card-badge--known">🧭 Знакомо по Пути</span>':"",g=fs(d.q),x=k?`<div class="hr-theses-card s-hrt-28"><div class="s-hrt-27">4 опорных тезиса для ответа:</div><div class="s-hrt-26">${(d.keywords||[]).map(y=>`<div class="hr-theses-item s-hrt-25"><span class="hr-theses-bullet u-emerald u-fw-700">•</span><span>${z(y)}</span></div>`).join("")}</div></div>`:"";return`
    <div class="hr-terms-wrapper">${u}${Ks(c,o,e)}<div class="cards-hub-content u-w100-700-c"><main class="srs-card-stage fc-stage u-w100-700-3d">
          <div class="fc-card demo-card ${p?"is-flipped fc-card--flipped":""} u-w100-700" id="hr-active-card" data-flipped="${p?"true":"false"}" data-hr-flip="true"><div class="card-face card-front fc-card-front">
              <div class="fc-top-row u-flex-between-8"><div class="fc-badge-group u-flex-1-min0-8">
                  <span class="srs-card-status-badge s-hrt-24">${v(d.catLabel)}</span>
                  ${m}${T}</div><div class="fc-top-actions-cluster u-flex-shrink0-8"><div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${k?"is-active":""}" data-toggle-theses="${d.id}" title="💡 4 тезиса (H)" aria-pressed="${k?"true":"false"}">
                      <span class="rescue-icon u-inline-center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-ib-mid"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button></div>
                  <span class="fc-card-counter-badge">${o+1} / ${c.length}</span>
                </div></div>
              <div class="fc-card-body fc-q u-card-prompt-top">${g}</div>${x}</div><div class="card-face card-back fc-card-back"><div class="fc-top-row u-flex-between-8">
                <div class="fc-badge-group u-flex-1-min0-8"><span class="srs-card-otvet-chip c-otvet-chip">✓ Ответ</span>
                  ${m}${T}</div><div class="fc-top-actions-cluster u-flex-shrink0-8"><span class="fc-card-counter-badge">${o+1} / ${c.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn u-plat-02" data-hr-flip="true">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint c-fc-kbd">Esc</kbd></span></button></div>
              </div><div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub">${g}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery u-prompt-body">${z(d.ideal)}</div></div>
            </div></div>
        </main><footer class="srs-action-dock u-mt-14"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${p?"srs-hidden":""}" id="btn-show-answer" data-hr-flip="true" ><span>Показать ответ</span></button><div class="srs-rating-grid card-rating-grid hr-rating-grid ${p?"":"srs-hidden"}" id="srs-rating-panel" ><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${d.id}"><span class="srs-btn-title">Плохо</span><span class="kbd-badge hide-on-mobile u-micro-dim">1</span></button><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${d.id}"><span class="srs-btn-title">Хорошо</span><span class="kbd-badge hide-on-mobile u-micro-dim">2</span></button></div>
        </footer><div class="s-hrt-23"><button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-prev="true" ${o===0?"disabled":""}>← Предыдущая</button><div class="hide-on-mobile u-fs-76 u-muted">Горячие клавиши: <b>Пробел</b> — оборот · <b>1–2</b> — оценка · <b>H</b> — тезисы</div><button type="button" class="btn btn-ghost u-btn-pill-md" data-hr-next="true" ${o===c.length-1?"disabled":""}>Следующая →</button></div>
      </div></div>`}function Ot(){let t=P.privateProfileData&&P.privateProfileData.ui||{},s=r.hrOfferLvl||t.defaultOfferLvl||"junior",e=ft(),a=t.offerLevelLabels&&typeof t.offerLevelLabels=="object"?t.offerLevelLabels:{},n=os(e),c=t.offerSectionTitle||"Формат оформления и условия оффера",l=t.offerSectionDesc||"На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).",h=t.offerSafeAnswer||"«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»",i=Qt.map(o=>`
    <div class="mock-glass-box u-mb-10"><h4 class="s-hrt-22">${v(o.q)}</h4><div class="s-hrt-21"><b>Ловушка:</b> ${v(o.trap)}</div><div class="s-hrt-20"><b>Формула:</b> ${v(o.formula)}</div><div class="mock-glass-box mock-glass-box--emerald u-input-box">${v(o.answer)}</div></div>
  `).join(""),u=Ut.map(o=>`
    <div class="mock-glass-box s-hrt-19"><div class="s-hrt-18">${v(o.title)}</div><div class="s-hrt-17">${v(o.q)}</div><div class="s-hrt-16"><i>Зачем задавать:</i> ${v(o.why)}</div></div>
  `).join("");return`
    <div class="mock-flat-split s-hrt-15"><div class="mock-split-pane-sep s-hrt-14">
        <div class="mock-glass-box mock-glass-box--amber"><div class="u-row u-gap-8 u-mb-8">
            <span class="s-hrt-13">📑</span>
            <h3 class="s-hrt-12">${v(c)}</h3></div>
          <div class="s-hrt-11">${v(l)}</div><div class="mock-glass-box mock-glass-box--emerald u-input-box"><b class="u-emerald">Спокойный ответ на скрининге:</b><br>
            <i>${v(h)}</i>
          </div></div>

        <div><h3 class="s-hrt-10">💰 Конструктор вилки</h3><div class="s-hrt-9"><button type="button" class="mock-subtab-btn ${s==="junior"?"active":""}" data-hr-lvl="junior">${v(a.junior||"Junior")}</button><button type="button" class="mock-subtab-btn ${s==="junior_plus"?"active":""}" data-hr-lvl="junior_plus">${v(a.junior_plus||"Junior+")}</button><button type="button" class="mock-subtab-btn ${s==="middle"?"active":""}" data-hr-lvl="middle">${v(a.middle||"Middle-")}</button></div>

          <div class="u-mb-12"><label class="s-hrt-8">Сумма «на руки» (руб.):</label><input type="number" id="hr-salary-input" value="${e}" step="5000" min="35000" max="300000"
              class="s-hrt-7">
          </div>

          <div id="hr-tax-breakdown-box" class="mock-glass-box u-mb-12">${Dt(e)}</div>

          <div class="mock-glass-box mock-glass-box--emerald u-mb-10"><div class="s-hrt-6">Готовая фраза для HR:</div><div id="hr-salary-phrase-text" class="s-hrt-5">${v(n)}</div></div>

          <button type="button" class="btn btn-primary dominant-btn s-hrt-4" data-copy-salary-phrase>📋 Скопировать фразу</button></div>

        <div class="mock-flat-section"><h3 class="s-hrt-3">🙋 Топ-5 вопросов к компании</h3>${u}</div></div>

      <div class="mock-split-main"><h3 class="s-hrt-2">🛡️ 4 неудобных вопроса HR</h3><div class="s-hrt-1">Разбор ловушек и дипломатичные формулировки</div>${i}</div></div>
  `}function Ds(){let t=B||q(),s=t.subView==="lesson"||t.subView==="cards"||t.subView==="tasks"||t.subView==="srs"?t.subView:"path";return s==="lesson"?`<div class="ti-room-shell">${As()}</div>`:s==="cards"?`<div class="ti-room-shell">${Bs()}</div>`:s==="tasks"?`<div class="ti-room-shell">${Rs()}</div>`:s==="srs"?`<div class="ti-room-shell">${Ss()}</div>`:`<div class="ti-room-shell">${Cs()}</div>`}function Ns(){let t=B?B:q();if((t&&t.activeMode==="tech"?"tech":"hr")==="tech")return`
      <div class="hr-sprint-container">${Pt()}<div role="tabpanel" aria-labelledby="tab-mode-tech" tabindex="0">${Ds()}</div></div>
    `;if(r.hrSubTab=r.hrSubTab||"path",["questions","pitch","offer","plan"].includes(r.hrSubTab)&&(r.hrRehearsalSubTab=r.hrSubTab==="offer"?"plan":r.hrSubTab,r.hrSubTab="rehearsal"),r.hrSubTab==="star"||r.hrRehearsalSubTab==="star")return r.hrRehearsalSubTab="questions",r.tab="star",xt();r.hrRehearsalSubTab=r.hrRehearsalSubTab||"questions";let e=P.privateProfileData&&P.privateProfileData.ui||{};r.hrTermFilter=r.hrTermFilter||"all",r.hrTermIndex=r.hrTermIndex||0,r.hrPitchText=r.hrPitchText||S.hrPitchText||"",r.hrOfferLvl=r.hrOfferLvl||e.defaultOfferLvl||"junior",r.hrOfferSalary=ft(),S.hrKnownTerms=S.hrKnownTerms||{},S.hrReadNotes=S.hrReadNotes||{},S.hrSolvedTasks=S.hrSolvedTasks||{};let a="";if(r.hrSubTab==="path")a=Vs();else if(r.hrSubTab==="notes")a=Zs();else if(r.hrSubTab==="terms")a=Et();else if(r.hrSubTab==="tasks")a=Js();else if(r.hrSubTab==="rehearsal"){let l="";r.hrRehearsalSubTab==="questions"?l=Nt():r.hrRehearsalSubTab==="pitch"?l=_t():l=Ot(),a=`
      <div class="hr-rehearsal-wrapper"><div class="mock-subtabs-bar s-hrv-16" role="tablist" aria-label="Разделы репетиции HR">
          <button type="button" class="mock-subtab-btn ${r.hrRehearsalSubTab==="questions"?"active":""}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${dt.length}</span>
          </button><button type="button" class="mock-subtab-btn ${r.hrRehearsalSubTab==="pitch"?"active":""}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button><button type="button" class="mock-subtab-btn ${r.hrRehearsalSubTab==="plan"?"active":""}" data-hr-rehearsal-subtab="plan">
            <span>${v(e.rehearsalPlanTabLabel||"Оффер и вилка")}</span>
          </button></div>
        ${l}</div>
    `}let n={notes:"Конспекты",terms:"Карточки",tasks:"Задачи",rehearsal:"Репетиция HR"},c=r.hrSubTab!=="path"&&r.hrSubTab!=="notes"?`
    <div class="s-hrv-15"><button type="button" class="btn btn-ghost ti-touch-btn s-hrv-14" data-hr-subtab="path">← К этапам</button><span class="s-hrv-13">${n[r.hrSubTab]||""}</span>
    </div>
  `:"";return`
    <div class="hr-sprint-container">${Pt()}<div role="tabpanel" aria-labelledby="tab-mode-hr" tabindex="0">${c}
        ${a}</div></div>
  `}function Ws(t,s,e,a,n,c,l,h,i,u){let o=[],d=!1,p=f=>s&&!f&&!d?(d=!0,!0):!1,b=t.noteIds.find(f=>!a[f])||t.noteIds[0],k=t.taskIds.find(f=>!c[f])||t.taskIds[0],$=String(t.shortTitle||"").replace(/^\d+\.\s*/,"").trim(),m=String(t.cardLabel||"").replace(/\s*\(\d+\)\s*$/,"").trim(),T=String(t.practiceLabel||"").replace(/^Задач[аи]:\s*/i,"").trim(),g=T?T.charAt(0).toUpperCase()+T.slice(1):"",x=t.noteIds.length,y=Vt(x,"конспект","конспекта","конспектов");if(b){let f=h===t.noteIds.length,w=f?100:t.noteIds.length>0?Math.round(h/t.noteIds.length*100):0,C=Rt(),D=!1,_=t.noteIds.length>=2?t.noteIds.map(M=>{let L=C.find(I=>I.id===M)||{},R=!!a[M],H=s&&!R&&!D;return H&&(D=!0),{title:String(L.title||M).replace(/^\d+\.\s*/,"").trim(),status:R?"прочитан":"",state:R?"done":H?"next":"todo",isExam:!1,attrs:`data-hr-path-open-note="${M}"`}}):null;o.push({title:x===1?"Конспект этапа":"Конспекты этапа",subtitleHTML:v(f?`Прочитано · ${x} ${y}`:$?`${x} ${y} · ${$}`:`${x} ${y} по этапу`),chipText:w>0?`${w}%`:"",isDone:f,isActive:p(f),hasPartial:h>0&&!f,attrs:`data-hr-path-open-note="${b}"`,subitems:_})}if(l.length>0){let f=i===l.length,w=f?100:Math.round(i/l.length*100);o.push({title:"Карточки этапа",subtitleHTML:v(f?"Все карточки пройдены":m||"Ключевые вопросы и блиц"),chipText:w>0?`${w}%`:"",isDone:f,isActive:p(f),hasPartial:i>0&&!f,attrs:`data-hr-path-open-cards="${et(t)}"`})}if(t.taskIds.length>0){let f=u===t.taskIds.length,w=f?100:Math.round(u/t.taskIds.length*100),C=Array.isArray(O)?O:[],D=!1,_=t.taskIds.length>=2?t.taskIds.map(M=>{let L=C.find(I=>I.id===M),R=!!c[M],H=s&&!R&&!D;return H&&(D=!0),{title:String(L&&L.title||M).replace(/^\d+\.\s*/,"").trim(),status:R?"решена":"",state:R?"done":H?"next":"todo",isExam:!1,attrs:`data-hr-path-open-task="${M}"`}}):null;o.push({title:t.taskIds.length===1?"Задача этапа":"Задачи этапа",subtitleHTML:v(f?"Все задачи решены":g||"Задачи на закрепление"),chipText:w>0?`${w}%`:"",isDone:f,isActive:p(f),hasPartial:u>0&&!f,attrs:`data-hr-path-open-task="${k}"`,subitems:_})}else if(t.practiceTab){let f=t.practiceTab==="pitch"?"Репетиция рассказа с таймером на 2 минуты":t.practiceTab==="offer"?"Ориентир по вилке, вопросы команде и условия оффера":"Перейти к тренировке";o.push({title:t.practiceLabel||"Практика",subtitleHTML:v(f),chipText:"",isDone:e,isActive:p(e),hasPartial:!1,attrs:`data-hr-subtab="${t.practiceTab}"`})}return o}function Vs(){let{readMap:t,knownMap:s,solvedMap:e}=gt(),a=-1;j.forEach((o,d)=>{let p=Ct(o),b=o.noteIds.length+p.length+o.taskIds.length,k=o.noteIds.filter($=>t[$]).length+p.filter($=>s[$.id]===!0).length+o.taskIds.filter($=>e[$]).length;!(b>0&&k===b)&&a===-1&&(a=d)}),a===-1&&(a=Math.max(0,j.length-1));let n=j.map((o,d)=>{let p=o.noteIds.filter(w=>t[w]).length,b=Ct(o),k=b.filter(w=>s[w.id]===!0).length,$=o.taskIds.filter(w=>e[w]).length,m=o.noteIds.length+b.length+o.taskIds.length,T=p+k+$,g=m>0&&T===m,x=d===a&&!g,y=Ws(o,x,g,t,s,e,b,p,k,$),f=g?y.length:y.filter(w=>w.isDone).length;return{stepNum:o.stepNum,duration:o.duration,title:o.title,subtitle:o.subtitle||"",pct:m>0?Math.round(T/m*100):0,statText:`${f} из ${y.length}`,isDone:g,isActive:x,goal:o.goal,rows:y}}),c=Array.isArray(U)?U.length:0,l=Array.isArray(U)?U.filter(o=>s[o.id]===!0).length:0,h=Array.isArray(O)?O.length:0,i=Array.isArray(O)?O.filter(o=>!!e[o.id]).length:0,u=xs({cardsAttr:'data-hr-path-open-cards="all"',cardsMeta:l>0?`${l}/${c}`:`${c}`,tasksAttr:'data-hr-open-all-tasks="1"',tasksMeta:i>0?`${i}/${h}`:`${h}`,ariaLabel:"Свободные тренажёры HR-скрининга"}).pairHTML;return Ls({topExtraHTML:u,chapters:n})}function Gs(t,s,e,a){return`
    <header class="srs-unified-header-bar u-plat-15"><div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge"><span class="srs-live-status-dot"></span><span class="srs-header-mode-label">Конспект HR-скрининга</span></span>
      </div><div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0"><button type="button" class="srs-header-close-btn c-srs-close-btn" data-hr-subtab="path" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button></div>
      ${K(e,a?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",{echelon:!0,title:`Прочитано конспектов: ${t} из ${s} (${e}%)`})}</header>`}function Zs(){let t=Rt();r.hrNoteId=r.hrNoteId||(t[0]?t[0].id:"hr-note-1");let s=t.find(H=>H.id===r.hrNoteId)||t[0],e=Math.max(0,t.findIndex(H=>H.id===s.id)),a=S.hrReadNotes||{},n=!!a[s.id],c=rt(s),l=Array.isArray(c)&&c.length>0?c:[{title:s.title,html:""}];S.hrNoteSectionPos=S.hrNoteSectionPos&&typeof S.hrNoteSectionPos=="object"?S.hrNoteSectionPos:{},S.hrReadNoteSections=S.hrReadNoteSections&&typeof S.hrReadNoteSections=="object"?S.hrReadNoteSections:{},S.hrNoteChunkPos=S.hrNoteChunkPos&&typeof S.hrNoteChunkPos=="object"?S.hrNoteChunkPos:{};let h=Number(S.hrNoteSectionPos[s.id]),i=Math.min(Math.max(0,Number.isFinite(h)?h:0),l.length-1);S.hrNoteSectionPos[s.id]=i;let u=Tt(l[i],s.title),o=u.chunks,d=Math.max(1,o.length),p=Number(S.hrNoteChunkPos[s.id]),b=Math.min(Math.max(0,Number.isFinite(p)?p:0),d-1);S.hrNoteChunkPos[s.id]=b;let k=b+1<d,$=i+1<l.length,m=j.find(H=>Array.isArray(H.noteIds)&&H.noteIds.includes(s.id))||null,T=S.hrReadNoteSections||{},g=Q(l.map((H,I)=>({isDone:n||!!T[`${s.id}:${I}`],title:`${I+1}. ${String(H&&H.title||s.title||"Раздел "+(I+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/^\d+[.)\s\-·•]+\s*/,"").replace(/`/g,"").trim()||"Раздел "+(I+1)}`,attrs:`data-hr-note-section-idx="${I}"`})),i,0),x=ps(s,t,e),y=k?'data-hr-note-chunk-more="1"':$?`data-hr-note-next-section="${i+1}"`:`${x.attrName}="${v(x.attrVal)}"`,f=k?"Дальше":$?"Следующий раздел":x.label,w=yt({id:"hr-note-quanta-beads",items:l,currentIdx:i,jumpAttr:"data-hr-note-next-section",isDoneAt:H=>!!(n||T[`${s.id}:${H}`]||H<i)}),C=F(),D=t.filter(H=>!!a[H.id]).length,_=t.length>0?Math.min(100,Math.round(D/t.length*100)):0,M=!n&&i===0&&vt(s).allRead?'<div class="c-adapted-pill">✓ База пройдена на Пути · адаптировано под скрининг</div>':"",L=o.slice(0,b+1).map((H,I)=>`<div class="feed-chunk ${I<b?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${I}">${H||""}</div>`).join("");return`
    <div class="container srs-notes-container u-stage-wrap">${Gs(D,t.length,_,C)}
      ${g}<main class="srs-card-stage u-stage-shell"><div class="srs-note-card">
          <div class="srs-note-top-row u-stage-bar"><nav class="srs-note-breadcrumbs u-stage-crumbs" aria-label="Путь конспекта">
              <button type="button" class="srs-breadcrumb-track s-hrv-12" data-hr-subtab="path" title="К этапам HR-скрининга"><svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg><span>${m?`Этап ${m.stepNum}`:"HR-скрининг"}</span></button><span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic s-hrv-11">${v(s.title)}</span>
            </nav><div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0"><button type="button" class="btn btn-ghost srs-return-to-card-btn c-hr-done-toggle ${n?"is-read":""}" data-hr-toggle-note-done="${s.id}">${n?"✓ Изучено":"Отметить"}</button></div>
          </div>${M}<h2 class="srs-note-step-title u-my-bar">${z(u.title||s.title)}</h2><div class="note-canvas-body s-hrv-10">${i===0&&s.summary?`<div class="hr-note-lead-card"><p class="hr-note-lead-text">${v(s.summary)}</p></div>`:""}<div class="scroll-feed feed-container u-card-answer-flow" id="hr-note-feed">${L}</div></div>
        </div></main>
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock"><div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-520 u-mx-auto">
          ${w}
          <button type="button" id="hr-note-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${y}><span>${v(f)}</span></button></div>
      </footer></div>`}function Ys(t){let s=j.find(a=>a.taskIds&&a.taskIds.includes(t.id))||null,e="";if(s&&s.taskIds){let a=s.taskIds.indexOf(t.id);if(a<s.taskIds.length-1)e=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-task-select="${s.taskIds[a+1]}">Следующая задача (${a+2}/${s.taskIds.length})</button></div>`;else{let n=s.practiceTab==="offer"?"Задачи решены · К условиям оффера":s.practiceTab==="pitch"?"Задачи решены · К питчу":"Задачи этапа решены · На Путь";e=`<div class="u-mt-10"><button type="button" class="btn btn-primary dominant-btn u-btn-primary-md" data-hr-subtab="${s.practiceTab||"path"}">${n}</button></div>`}}return`
    <div class="s-hrv-9"><div class="c-accent-eyebrow">Разбор эталонного решения</div><pre class="s-hrv-8">${v(t.solution)}</pre>
      <div class="s-hrv-7"><b>Сложность:</b> ${v(t.complexity||"Время: O(N), Память: O(N)")}</div>${e}</div>`}function Js(){r.hrTaskId=r.hrTaskId||"hr-task-1",r.hrTaskDrafts=r.hrTaskDrafts||{},r.hrTaskRunStatus=r.hrTaskRunStatus||null,r.hrTaskRunOutput=r.hrTaskRunOutput||"",r.hrTaskHintLevel=r.hrTaskHintLevel||0;let t=O.find(m=>m.id===r.hrTaskId)||O[0],s=r.hrTaskDrafts[t.id]!==void 0?r.hrTaskDrafts[t.id]:t.initialCode,e=S.hrSolvedTasks||{},a=J({runStatus:r.hrTaskRunStatus,runOutput:r.hrTaskRunOutput,drawerTab:r.hrDrawerTab||"tests",drawerCollapsed:r.hrDrawerCollapsed,tabAttr:"data-hr-drawer-tab",toggleAttr:'data-hr-drawer-toggle="1"',dataAttr:'data-hr-drawer="1"',passSubtitle:"Задача решена по стандартам скрининга.",passExtraHTML:Ys(t)}),n=t.hints&&t.hints.length?t.hints:[t.hint||"Внимательно проверьте входные данные и ожидаемый результат."],c=Math.min(r.hrTaskHintLevel||0,n.length),l=X(n,c,{mode:"count",formatFn:m=>W(m,{inline:!0})}),h=r.hrTasksAllMode?null:j.find(m=>Array.isArray(m.taskIds)&&m.taskIds.includes(t.id)),i=h&&Array.isArray(h.taskIds)&&h.taskIds.length?h.taskIds.map(m=>O.find(T=>T.id===m)).filter(Boolean):O,u=Math.max(0,i.findIndex(m=>m.id===t.id)),o=u<i.length-1?i[u+1]:t,d=!!e[t.id],p=Q(i.map((m,T)=>({isDone:!!e[m.id],title:`${T+1}. ${m.title}`,attrs:`data-hr-task-select="${m.id}"`})),u,0),b=`
    <nav class="srs-note-breadcrumbs s-hrv-6" aria-label="Путь задачи"><button type="button" class="srs-breadcrumb-track u-ink u-fw-700 u-nowrap" data-hr-subtab="path" title="К этапам HR-скрининга">${h?`Этап ${h.stepNum}`:"HR-скрининг"}</button><span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic u-ink-soft u-fw-600 u-nowrap">Задача ${u+1} из ${i.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill u-emerald u-fw-700 u-nowrap">${v(t.topic)}</span>
    </nav>`,k=`${t.vocalPlan?`<details class="s-hrv-5"><summary class="s-hrv-4"><span>Что проговорить вслух интервьюеру</span><span class="u-fs-72 u-muted">Раскрыть ▾</span></summary><div class="s-hrv-3">${W(t.vocalPlan,{inline:!0})}</div></details>`:""}${c>0?'<div class="u-mt-8"><button type="button" class="btn btn-ghost s-hrv-2" data-hr-task-reset-hints="true">↺ Скрыть подсказки</button></div>':""}`,$=u<i.length-1;return`
    <div class="s-hrv-1">${p}
      ${tt({breadcrumbsHTML:b,isSolved:d,title:t.title,socraticHints:n,hintLevel:c,hintAttr:'data-hr-task-next-hint="true"',descHTML:W(t.desc),examplesHTML:Y(t,t.desc),leftExtraHTML:k,hintsHTML:l,editorId:"hr-task-editor",codeDraft:s,minHeight:270,resetAttr:`data-hr-task-reset="${t.id}"`,drawerHTML:a,isPassed:r.hrTaskRunStatus==="pass"||d,runAttr:`data-hr-task-run="${t.id}"`,runStatus:r.hrTaskRunStatus,nextAttr:$?`data-hr-task-select="${o.id}"`:"",nextLabel:$?"Следующая задача":""})}</div>`}function Xs(t){let s=Lt[t]||Lt.python,e=Mt[s.key]||Mt.python;N.trackKey!==s.key&&Kt({trackKey:s.key,codeDraft:st(e.id,e.initialCode),hintLevel:0,runStatus:null,runOutput:""});let a=(S.passedBosses||[]).includes(s.key)||N.runStatus==="pass",n=a?0:N.runStatus==="running"?35:100,c=nt(e),l=["Уровень 0 (Zero Hint — Граничные условия)","Уровень 1 (Conceptual Hint — Концепция)","Уровень 2 (Structural Hint — Декомпозиция)","Уровень 3 (Tactical Hint — Сигнатура и контракт)"],h=c.slice(0,N.hintLevel).map((o,d)=>A`<div class="hint-box"><strong>${l[d]||"Уровень опоры "+d}:</strong> ${St(o)}</div>`),i="";N.runStatus==="running"?i=A`<div class="test-running-shimmer u-mt-10">⚔️ Атака на Босса: прогоняю боевые тесты модуля…</div>`:N.runStatus==="pass"?i=A`<div class="result-box--pass correct-pulse-anim">${lt.check} 👑 Босс модуля «${s.title}» повержен! Все навыки модуля повышены до 100 MP!\n${N.runOutput||""}</div>`:N.runStatus==="fail"&&(i=A`<div class="result-box--fail">Испытание Босса пока не пройдено:\n${N.runOutput||""}</div>`);let u=a?A`

    <div class="boss-victory-banner">

      <div class="s-bmk-14">🏆👑✨</div>

      <div>

        <div class="s-bmk-13">Босс модуля «${s.title}» повержен!</div>

        <div class="meta s-bmk-12">Все навыки трека получили ранг Мастерства (100 MP).</div>

      </div>

    </div>`:"";return A`

    <div class="container">

      <a href="#${s.routePrefix}" class="back-link">${lt.chevronLeft} ${s.backLabel}</a>

      <div class="microstep-card boss-arena-card">

        <div class="s-bmk-11">

          <span class="topic-badge u-m0">${e.tier} · ${e.topic}</span>

          ${a?A`<span class="state-tag state-tag--mastered u-m0">👑 Босс взят</span>`:A`<span class="state-tag state-tag--available u-m0">Финальное испытание модуля</span>`}

        </div>

        <div class="boss-hp-wrap boss-hp-bar">

          <div class="boss-hp-header boss-hp-bar__label">

            <span>🐉 HP Босса модуля «${s.title}»</span>

            <span class="boss-hp-val">${n}% HP</span>

          </div>

          <div class="boss-hp-track">${kt("boss-hp-fill boss-hp-bar__fill",n)}</div>

        </div>

        ${u}

        <h1 class="u-mb-10">👑 ${e.title}</h1>

        <div class="lesson-theory u-mb-14">${St(W(e.desc))}</div>

        ${gs("boss-code-editor",N.codeDraft,"min-height:240px;","boss-code-editor")}

        <div class="s-bmk-10">

          <button class="btn btn-primary" data-boss-run="${s.key}">${lt.play} Проверить решение Босса (Ctrl+Enter)</button>

          <button class="btn btn-ghost" data-boss-hint${jt("disabled",N.hintLevel>=c.length)}>💡 Сократовская наводка (${N.hintLevel}/${c.length})</button>

          <button class="btn btn-ghost" data-boss-reset="${s.key}">Сбросить шаблон</button>

        </div>

        ${i}

        ${h}

      </div>

    </div>`}function te(){let t=ut[r.taskId]||Wt[0];r.codeDraft||(r.codeDraft=st(t.id,t.initialCode));let s=nt(t),e=X(s,r.hintLevel,{mode:"count"}),a=J({runStatus:r.runStatus,runOutput:r.runOutput,drawerTab:r.liveDrawerTab||"tests",drawerCollapsed:r.liveDrawerCollapsed,tabAttr:"data-mock-drawer-tab",toggleAttr:'data-mock-drawer-toggle="1"',dataAttr:'data-mock-drawer="live"',passSubtitle:"Live-Coding раунд успешно пройден (+40 XP)."}),n=ys(),c=n!=="all"?bt(n):{tier:"all",icon:"🌐",shortTitle:"Все 4 эшелона"},l=ws().slice(0,25).map(M=>M.id),h=r.echelonFilter==="auto"||n==="all"?Ht:Ht.filter(M=>pt(M)===n),u=Array.from(new Set([t.id].concat(h).concat(l))).filter(M=>ut[M]).map(M=>{let L=ut[M],R=bt(pt(L.id));return`<option value="${L.id}" ${L.id===t.id?"selected":""}>#${L.id} [${R.shortLabel} · ${L.tier}] ${L.title} (${L.topic})</option>`}).join(""),o=bt(pt(t.id)),p=String(t.desc||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().replace(/^(?:Задание|Задача)\s*[:·\-–—]?\s*/i,"").replace(/[.]\s*$/,""),b=String(t.title||"").replace(/[.]\s*$/,""),k=!p||p===b,$=1200,m=138.2,T=(m*(1-r.secondsLeft/$)).toFixed(1),g=r.secondsLeft<=600,x=r.secondsLeft<=180,y=x?"#ef4444":g?"#d97706":"var(--moss)",f=x?" mock-timer--danger":g?" mock-timer--warn":"",w=Yt().filter(M=>!Zt(M.id).isInDevelopment),C=r.echelonFilter==="auto"||r.echelonFilter==="all"?r.echelonFilter:Gt(r.echelonFilter),D=`
    <span class="topic-badge u-m0">Live-Coding #${t.id} · ${t.tier} · ${t.topic}</span>
    <span class="echelon-badge ${o.badgeClass}">${o.shortLabel}</span>
  `;return`
    <div class="mock-live-ide-wrap"><div class="mock-live-toolbar s-bmk-9">
        <div class="mock-timer-ring-wrap mock-timer-wrap${f} s-bmk-8"><svg class="mock-timer-svg circular-progress-ring" width="42" height="42" viewBox="0 0 54 54" aria-hidden="true">
            <circle class="mock-timer-ring-bg mock-timer-circle-bg" cx="27" cy="27" r="22" fill="none" stroke-width="4"></circle><circle id="mock-timer-ring-fg" class="mock-timer-ring-fg mock-timer-circle-fg" cx="27" cy="27" r="22" fill="none" stroke="${y}" stroke-width="4" stroke-dasharray="${m}" stroke-dashoffset="${T}"></circle></svg>
          <div><div class="s-bmk-7">Регламент 20 мин</div><div id="mock-timer-display" class="c-timer-display${x?" c-timer-display--danger":g?" c-timer-display--warn":""}">${Z(r.secondsLeft)}</div></div>
        </div><div class="s-bmk-6"><select id="mock-echelon-select" class="code-editor s-bmk-5">
            <option value="auto" ${C==="auto"?"selected":""}>🎯 Авто (${c.icon} Эшелон ${c.tier})</option>${w.map(M=>`<option value="${M.id}" ${C===M.id?"selected":""}>${M.icon} Эшелон ${M.tier} · ${M.shortTitle}</option>`).join("")}
            <option value="all" ${C==="all"?"selected":""}>🌐 Все 4 эшелона</option></select>
          <button type="button" class="btn ${r.running?"btn-clay":"btn-primary"} s-bmk-4" data-mock-timer-toggle>${r.running?"⏸ Пауза":"▶ Старт 20:00"}</button><button type="button" class="btn btn-ghost s-bmk-3" data-mock-timer-reset title="Сброс таймера">↺</button><button type="button" class="btn btn-ghost s-bmk-2" data-mock-random-task>🎲 Случайная</button></div>
      </div><div class="u-mb-14"><select id="mock-task-select" class="code-editor s-bmk-1">${u}</select></div>
      ${tt({stageBadgeHTML:D,title:t.title,socraticHints:s,hintLevel:r.hintLevel,hintAttr:"data-mock-hint",descHTML:k?"":W(t.desc),examplesHTML:Y(t,t.desc),leftExtraHTML:`
    <div class="chat-bubble chat-bubble--interviewer u-mt-12"><div class="chat-bubble__author">🎙️ Tech Lead · Сократический интервьюер</div><div>Оцени контракт функции, граничные случаи и асимптотику <span class="math-formula">O(n)</span> до написания кода.</div></div>
  `,hintsHTML:e,editorId:"mock-code-editor",codeDraft:r.codeDraft,minHeight:260,resetAttr:`data-mock-reset="${t.id}"`,drawerHTML:a,isPassed:r.runStatus==="pass",runAttr:`data-mock-run="${t.id}"`,runStatus:r.runStatus,nextAttr:"data-mock-random-task",nextLabel:"Другая задача"})}</div>
  `}function se(){(!P.authStatus||!P.authStatus.checked||P.authStatus.authenticated&&!P.privateProfileData)&&ms(),r.tab==="hr"&&(r.hrSubTab==="star"||r.hrRehearsalSubTab==="star")&&(r.hrRehearsalSubTab="questions",r.tab="star");let t=!!(B&&B.activeMode==="tech"),s=r.tab||"hr",e=r.hrSubTab||"path",a=s==="live"||s==="star"||s==="hr"&&!t&&["notes","tasks","rehearsal"].includes(e),n=t&&B&&["lesson","cards","tasks","srs"].includes(B.subView)?B.subView:"path",c=s==="live"||s==="hr"&&(t&&["path","lesson","cards","tasks","srs"].includes(n)||!t&&["path","notes","tasks"].includes(e)),l=gt(),h=s==="hr"&&t?mt():null,i=h?h.overallPct:l.overallPct,u=h?`${h.doneUnits}/${h.totalUnits}`:`${l.doneUnits}/${l.totalUnits}`,o=s==="hr"&&t,d=o&&n!=="path"||s==="hr"&&!t&&e==="notes",p=d?"":Ms(i,u,c),b=d||o&&n==="path"?"":Hs(),k="";return s==="hr"?k=Ns():s==="live"?k=te():k=xt(),`
    <div class="container cards-hub-container lesson-monolith-shell ${a?"lesson-monolith-shell--wide":""} mock-monolith-shell${c?" mock-monolith-shell--canvas":""}">${p}
      ${b}
      ${k}</div>
  `}export{Dt as buildHrOfferTaxBreakdownHTML,At as buildTechTheoryReviewDockHTML,_s as renderEventsModalHTML,se as viewMockInterview,Xs as viewModuleBoss};
