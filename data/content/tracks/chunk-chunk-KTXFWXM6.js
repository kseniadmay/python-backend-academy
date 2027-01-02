import{c as F}from"./chunk-chunk-WLTX3NON.js";import{Be as et,D as A,Fe as at,K as N,M as O,Ne as q,Oe as nt,de as dt,ee as E,ha as C,kf as ht,le as st,m as i,me as R,ne as K,qa as W,se as V,u as tt,ue as ut,vb as M,ve as pt,xe as bt}from"./chunk-chunk-MUAQCZXB.js";function jt(s){return`
    <div class="srs-rating-grid card-rating-grid hr-rating-grid tiv-action-grid" id="ti-theory-review-dock">
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again ti-touch-btn ti-review-btn" data-ti-theory-review="again" data-ti-theory-key="${i(s)}">
        <span class="srs-btn-title">Не помню</span>
      </button>
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent ti-touch-btn ti-review-btn" data-ti-theory-review="done" data-ti-theory-key="${i(s)}">
        <span class="srs-btn-title">✓ Понятно, закреплено</span>
      </button>
    </div>
  `}function Bt(s){let e=s||{},t=C.techInterview?.srs&&e.itemKey?C.techInterview.srs[e.itemKey]:null,n=ut(e.itemType,e.itemKey),l=[{key:"again",label:"Не знаю",cls:"card-rating-btn--again fc-rate-btn--again"},{key:"hard",label:"Частично",cls:"card-rating-btn--hard fc-rate-btn--hard"},{key:"good",label:"Почти",cls:"card-rating-btn--good fc-rate-btn--good action-accent"},{key:"easy",label:"Всё",cls:"card-rating-btn--easy fc-rate-btn--easy"}],c=e.cardId?` data-card-id="${i(String(e.cardId))}"`:"",u=e.taskId?` data-task-id="${i(String(e.taskId))}"`:"",o=e.extraClass?` ${e.extraClass}`:"",v=e.id?` id="${e.id}"`:"",r=e.style?` style="${e.style}"`:"",g=Date.now();if(t&&pt(t,g)){let m={again:"Не знаю",hard:"Частично",good:"Почти",easy:"Всё"}[String(t.grade)]||"Оценено",h=E(Math.max(6e4,Number(t.nextDue)-g)),d=n!=="task"?'<button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single ti-touch-btn tiv-action-btn" data-ti-lesson-next="true"><span>Далее</span></button>':"";return`<div class="ti-srs-locked-wrap${o}"${v}${r}><div class="ti-srs-locked-bar" role="status"><span class="ti-srs-locked-bar__status">✓ Оценено: ${i(m)}</span><span class="ti-srs-locked-bar__due">Повтор через ${i(h)}</span></div>${d}</div>`}return`<div class="ti-srs-rate-grid${o}"${v}${r}>${l.map(a=>`<button type="button" class="fc-rate-btn card-rating-btn ${a.cls} ti-srs-rate-btn ti-touch-btn" data-ti-srs-rate="${a.key}" data-ti-srs-key="${i(e.itemKey||"")}" data-ti-srs-type="${i(n)}"${c}${u}><span class="srs-btn-title">${a.label}</span></button>`).join("")}</div>`}function ft(s){let e=s||{},t='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',n=`
    <button type="button" class="ti-bento-cap ti-touch-btn" ${e.cardsAttr||""}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic ti-bento-cap__ic--acc">${A.bolt}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Карточки</span>
          <span class="ti-bento-cap__sub">Все этапы и фильтры</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${i(String(e.cardsMeta||"0"))} ›</span>
    </button>
  `,l=`
    <button type="button" class="ti-bento-cap ti-touch-btn" ${e.tasksAttr||""}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic">${t}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Задачи</span>
          <span class="ti-bento-cap__sub">Свободная база Zen IDE</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${i(String(e.tasksMeta||"0"))} ›</span>
    </button>
  `,c=`
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub ti-bento-hub--pair" aria-label="${i(e.ariaLabel||"Свободные тренажёры")}">
        ${n}
        ${l}
      </div>
    </div>
  `;return{cardsCapHTML:n,tasksCapHTML:l,pairHTML:c}}function vt(s,e){let t=et(s),n=t.now||Date.now(),l=Number(e?.totalCards)||0,c=Number(e?.doneCards)||0,u=Number(e?.totalTasks)||0,o=Number(e?.doneTasks)||0,v=c>0?`${c}/${l}`:`${l}`,r=o>0?`${o}/${u}`:`${u}`,{cardsCapHTML:g,tasksCapHTML:a,pairHTML:m}=ft({cardsAttr:'data-ti-open-stage-cards="all"',cardsMeta:v,tasksAttr:'data-ti-open-tasks="all"',tasksMeta:r,ariaLabel:"Свободные тренажёры техсобеса"});if(t.totalScheduled===0)return m;let h=t.due.length>0,d=!!s._srsDrawerOpen,b={theory:"Конспект",card:"Карточка",task:"IDE"},y="";if(h){let k=t.due.filter(f=>f.kind==="card").length,T=t.due.filter(f=>f.kind==="task").length,_=t.due.filter(f=>f.kind==="theory").length,p=[];k>0&&p.push(`${k} ${M(k,"карточка","карточки","карточек")}`),T>0&&p.push(`${T} ${M(T,"задача","задачи","задач")}`),_>0&&p.push(`${_} ${M(_,"разбор ошибок","разбора ошибок","разборов ошибок")}`),y=`
      <section class="ti-bento-srs" aria-label="Очередь повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${t.due.length}</span></div>
          <div class="ti-bento-srs__sub">${p.join(" · ")}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta ti-touch-btn" data-ti-start-srs-stream="1">
            Повторить
          </button>
          <button type="button" class="ti-bento-srs__toggle ${d?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${d?"true":"false"}">
            <span>${d?"Скрыть список ⌄":`Список ${t.due.length} ›`}</span>
          </button>
        </div>
      </section>
    `}else{let k=t.nextUpcoming>n?E(t.nextUpcoming-n):"скоро";y=`
      <section class="ti-bento-srs ti-bento-srs--calm" aria-label="Статус повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="ti-bento-srs__check" aria-hidden="true">✓</span><span>Повторение чисто</span></div>
          <div class="ti-bento-srs__sub">В графике ${t.totalScheduled} · ближайший повтор через ${k}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="ti-bento-srs__toggle ${d?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${d?"true":"false"}">
            <span>${d?"Скрыть график ⌄":`График ${t.upcoming.length} ›`}</span>
          </button>
        </div>
      </section>
    `}let x="";if(d){let k=h?t.due:t.upcoming.slice(0,20);if(k.length>0){let T=h?`Очередь повторения (${t.due.length})`:`Запланировано в графике (${t.upcoming.length})`,_=k.map(p=>{let f=h?p.kind==="theory"?"ti-srs-kind-pill ti-srs-kind-pill--err":"ti-srs-kind-pill":"ti-srs-kind-pill ti-srs-kind-pill--muted",I=h?p.kind==="theory"?p.reasonText||"Разбор ошибок":b[p.kind]||"":`${b[p.kind]||""} · через ${E(Math.max(6e4,p.nextDue-n))}`,D=p.kind==="task"&&p.taskId!==null?` data-ti-task-id="${p.taskId}"`:"";return`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${p.stageId}" data-ti-step-idx="${p.stepIdx}"${D}${h?' data-ti-from-srs="1"':""}>
            <span class="ti-srs-due-item__text"><strong>Этап ${p.stageNum}</strong> · ${i(p.title)}</span>
            <span class="${f}">${i(I)}</span>
          </button>
        `}).join("");x=`
        <div class="ti-bento-drawer">
          <div class="ti-bento-drawer__head">
            <span>${T}</span>
            <button type="button" class="ti-bento-srs__toggle tiv-tight-pad" data-ti-toggle-srs-drawer="1">Свернуть ✕</button>
          </div>
          <div class="ti-bento-drawer__list">${_}</div>
        </div>
      `}}return`
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub" aria-label="Повторение и свободные тренажёры техсобеса">
        ${y}
        <div class="ti-bento-right">
          ${g}
          ${a}
        </div>
      </div>
      ${x}
    </div>
  `}function Pt(){let s=C.techInterview||V(),e=et(s),t=s?.srs&&typeof s.srs=="object"?s.srs:{},n=e.now||Date.now(),l={theory:"Конспект",card:"Карточка",task:"IDE"},c=`
    <header class="srs-unified-header-bar tiv-top-bar">
      <div class="tiv-chip-slot">
        <span class="srs-header-mode-title tiv-chip-label"><span class="srs-live-status-dot"></span>Турбо SRS техсобеса</span>
      </div>
      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </header>
  `,u=[];(N||[]).forEach(r=>{K(r).forEach((a,m)=>{let h="",d="",b="";if(a.type==="theory")h=`theory:${r.id}:${a.theoryIdx}`,d="theory",b=a.title||"Конспект";else if(a.type==="card"&&a.card)h=`card:${a.card.id}`,d="card",b=String(a.card.q||"Карточка").replace(/<[^>]+>/g,"").replace(/`+/g,"").trim();else if(a.type==="ide_task"&&a.task)h=`task:${a.task.id}`,d="task",b=a.task.title||"Задача IDE";else return;let y=t[h];!y?.nextDue||y.nextDue<=n||d==="theory"&&!bt(y)||u.push({stageId:r.id,stageNum:r.stepNum,stepIdx:m,kind:d,title:b,nextDue:y.nextDue})})}),u.sort((r,g)=>r.nextDue-g.nextDue);let o="";if(e.due.length>0){let r=e.due.filter(b=>b.kind==="theory").length,g=e.due.filter(b=>b.kind==="card").length,a=e.due.filter(b=>b.kind==="task").length,m=[];g>0&&m.push(`карточек: ${g}`),a>0&&m.push(`задач: ${a}`),r>0&&m.push(`конспектов (разбор ошибок): ${r}`);let h=e.due[0],d=e.due.map(b=>`
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${b.stageId}" data-ti-step-idx="${b.stepIdx}" data-ti-from-srs="1">
        <span class="ti-srs-due-item__text"><strong>Этап ${b.stageNum}</strong> · ${i(b.title)}</span>
        <span class="ti-srs-kind-pill">${b.kind==="theory"?i(b.reasonText||"Разбор ошибок"):l[b.kind]||""}</span>
      </button>
    `).join("");o=`
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS">
        <div class="ti-srs-due-top">
          <div>
            <div class="ti-srs-due-title u-fs-96"><span class="srs-live-status-dot"></span><span>К повторению сейчас: ${e.due.length}</span></div>
            <div class="ti-srs-due-sub">${m.join(" · ")}</div>
          </div>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-start-lesson="${h.stageId}" data-ti-step-idx="${h.stepIdx}" data-ti-from-srs="1">
            Начать повторение
          </button>
        </div>
        <div class="ti-srs-due-list">${d}</div>
      </section>
    `}else if(e.totalScheduled>0){let r=e.nextUpcoming>n?E(e.nextUpcoming-n):"скоро";o=`
      <div class="card srs-empty-glow-card u-zen-empty-wide">
        <h3 class="tiv-done-title">На сейчас всё повторено</h3>
        <p class="tiv-done-desc">В графике Турбо SRS: <strong>${e.totalScheduled}</strong>. Ближайший повтор через <strong>${r}</strong>.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Вернуться к этапам</button>
      </div>
    `}else o=`
      <div class="card srs-empty-glow-card u-zen-empty-wide">
        <h3 class="tiv-empty-title">Очередь Турбо SRS пока пуста</h3>
        <p class="tiv-empty-desc">Оценивайте карточки и задачи в уроках техсобеса (Не знаю / Частично / Почти / Всё) – созревшие элементы появятся здесь. Конспекты попадают в очередь автоматически только после ошибок в карточках или задачах.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Открыть этапы техсобеса</button>
      </div>
    `;let v=u.length>0?`
    <details class="ti-srs-due-card ti-srs-due-card--calm tiv-panel-pad" ${e.due.length===0?"open":""}>
      <summary class="tiv-toggle-label">Запланировано в графике (${u.length})</summary>
      <div class="ti-srs-due-list u-mt-10">
        ${u.slice(0,20).map(r=>`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${r.stageId}" data-ti-step-idx="${r.stepIdx}">
            <span class="ti-srs-due-item__text"><strong>Этап ${r.stageNum}</strong> · ${i(r.title)}</span>
            <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">${l[r.kind]||""} · через ${E(r.nextDue-n)}</span>
          </button>
        `).join("")}
      </div>
    </details>
  `:"";return`
    <div class="ti-cards-shell ti-srs-shell">
      ${c}
      ${o}
      ${v}
    </div>
  `}function yt(s,e){let t=e||{},n=String(s);return t.isDone?`<div class="pro-icon-done" aria-label="${i(t.doneLabel||"Пройдено")}">${tt.checkSm}</div>`:t.isActive?`<div class="pro-icon-active pro-icon-active--num" aria-label="${i(t.activeLabel||"Текущий шаг")} ${n}">${n}</div>`:`<div class="pro-icon-unlocked" aria-label="${i(t.unlockedLabel||"Шаг")} ${n}">${n}</div>`}function kt(s){return!Array.isArray(s)||s.length<1?"":`<div class="route-sub-tree">${s.map((e,t)=>{let n=e.state==="done",l=e.state==="next",c=!!e.isExam,o=`<span class="${c?`route-sub-diamond${n?" route-sub-diamond--done":""}`:`route-sub-dot route-sub-dot--${n?"done":l?"next":"todo"}`}" style="--sub-idx:${t};"></span>`,v=c?"route-sub-meta--exam":n?"route-sub-meta--done":l?"route-sub-meta--next":"";return`<button type="button" class="${["route-sub-row","ti-touch-btn",n?"route-sub-row--done":"",l?"route-sub-row--next":"",c?"route-sub-row--exam":""].filter(Boolean).join(" ")}" ${e.attrs||""}>
      <span class="route-sub-mark" aria-hidden="true">${o}</span>
      <span class="route-sub-title">${i(e.title)}</span>
      ${e.status?`<span class="route-sub-meta ${v}">${i(e.status)}</span>`:""}
    </button>`}).join("")}</div>`}function $t(s,e){let t=Math.max(0,Math.min(100,Number(s)||0)),n=i(e||"Прогресс маршрута");return`
    <div class="ti-spectral-track" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${t}" title="${n}: ${t}%">
      ${t>0?`${F("ti-spectral-glow",t)}`:""}
      ${F("ti-spectral-fill",t)}
    </div>
  `}function Tt(){let s=q(),e=s?.company?String(s.company).replace(/\s*\([^)]*\)/,"").trim():"",t=!!(e&&e!=="Целевая компания"),n=s?.date?Number(s.date):0,l=!!W?.showEventEditor,c="",u="";if(n&&!Number.isNaN(n)){let o=["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"],v=new Date(n),r=a=>String(a).padStart(2,"0");c=`${v.getDate()} ${o[v.getMonth()]}, ${r(v.getHours())}:${r(v.getMinutes())}`;let g=n-Date.now();if(g>0){let a=Math.max(1,Math.round(g/36e5)),m=Math.floor(a/24),h=a%24;u=m>0?h>0?`~${m} д. ${h} ч.`:`~${m} д.`:`~${a} ч.`}}return t?`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Изменить компанию и дату собеседования">
      <span class="ti-event-link__cal">${A.cal}</span>
      <span class="ti-event-link__co">${i(e)}</span>
      ${c?`<span class="ti-event-link__sep" aria-hidden="true">·</span><span class="ti-event-link__date">${i(c)}</span>`:""}
      ${u?`<span class="ti-event-link__tag">(${i(u)})</span>`:""}
      <span class="ti-event-link__chev" aria-hidden="true">›</span>
    </button>`:`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Указать компанию и дату собеседования">
    <span class="ti-event-link__cal">${A.cal}</span>
    <span>+ Указать компанию и дату собеседования</span>
    <span class="ti-event-link__chev" aria-hidden="true">›</span>
  </button>`}function Yt(s,e,t){let n=q(),l=n?Number(n.date)-Date.now():0,c=!!(n&&!n.completed&&l>0),u=c?Math.max(1,Math.round(l/(3600*1e3))):0,o=Math.floor(u/24),v=u%24,r=o>0?`${o} д. ${v} ч.`:`${u} ч.`,g=(n?n.company:"Целевая компания").replace(/\s*\([^)]*\)/,"").trim(),a=Math.max(0,Math.min(100,Number(s)||0)),m=ht(a),h=a>0?Math.max(4,a):0,d=W.tab||"hr",b=C.techInterview&&C.techInterview.activeMode==="tech",y=e?i(String(e)):`${a}%`;if(t){let x=d==="live"?"Live-Coding":d==="star"?"STAR-кейсы":b?"Техническое интервью":"HR-скрининг",k="",T="";if(d==="hr"){let p=b?at():null,f=p?Number(p.totalCards)||0:Number(nt?nt().totalCards:0)||0,I=M(f,"карточка","карточки","карточек");if(!b&&f>0&&(k=`
          <div class="ti-path-header__right">
            <button type="button" class="ti-blitz-chip ti-touch-btn" data-hr-path-open-cards="all">${A.bolt}<span>${f} ${I}</span></button>
          </div>`),p&&p.totalStages>0){let D=M(p.totalStages,"этапа","этапов","этапов");T=`<span class="ti-prog-meta"><span class="ti-prog-meta--full">${p.doneStages} из ${p.totalStages} ${D}</span><span class="ti-prog-meta--short">${p.doneStages} / ${p.totalStages}</span></span>`}}let _=T?`<div class="ti-prog-row">${$t(a,`Прогресс подготовки: ${x}`)}${T}</div>`:$t(a,`Прогресс подготовки: ${x}`);return`
      <header class="mock-slim-header ti-path-hero-air">
        <div class="ti-path-header">
          <div class="ti-path-header__left">
            <h1 class="pro-hero-title">${x}</h1>
          </div>
          ${k}
        </div>
        ${Tt()}
        ${_}
      </header>
    `}return`
    <header class="mock-slim-header">
      <div class="mock-context-bar">
        <div class="mock-context-left">
          <button type="button" class="mock-context-company" data-toggle-inline-event-editor="true" title="Настроить целевое событие и дедлайн">
            <span>${i(g)}</span>
            ${c?`<span class="mock-target-time">~${r}</span>`:""}
            <span class="hide-on-mobile tpv-dimmed">✎</span>
          </button>
          <span class="mock-context-dot" aria-hidden="true">·</span>
          <span class="mock-context-pct" title="${i(m.title)}">${y}</span>
        </div>
      </div>
      ${b?`
      <div class="mock-mode-tabs" role="tablist" aria-label="Секции симулятора собеседования">
        <button type="button" role="tab" aria-selected="${d==="hr"?"true":"false"}" class="mock-mode-btn ${d==="hr"?"active":""}" data-mock-tab="hr">
          <span>Техсобес</span>
        </button>
        <button type="button" role="tab" aria-selected="${d==="live"?"true":"false"}" class="mock-mode-btn ${d==="live"?"active":""}" data-mock-tab="live">
          <span>Live-Coding</span>
        </button>
        <button type="button" role="tab" aria-selected="${d==="star"?"true":"false"}" class="mock-mode-btn ${d==="star"?"active":""}" data-mock-tab="star">
          <span>STAR</span>
        </button>
      </div>`:""}
      <div class="srs-header-progress-track" title="${i(m.title)}">
        <div class="srs-header-progress-fill-echelon" style="width:${h}%;background:${m.bg};box-shadow:${h>0?m.boxShadow:"none"};"></div>
      </div>
    </header>
  `}function xt(){if(!W.showEventEditor)return"";let s=q();return`
    <div class="mock-glass-box tpv-fade-block">
      <div class="u-row-between u-mb-12">
        <span class="tpv-group-label">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost tpv-tag-xs" data-toggle-inline-event-editor="true">✕ Свернуть</button>
      </div>
      <div class="tpv-cards-grid">
        <div>
          <label class="u-field-label">Компания:</label>
          <input type="text" id="hr-inline-company" value="${i(s?s.company:"Целевая компания")}" class="code-editor u-field-input">
        </div>
        <div>
          <label class="u-field-label">Вакансия / Позиция:</label>
          <input type="text" id="hr-inline-title" value="${i(s?s.title:"Junior Python-разработчик")}" class="code-editor u-field-input">
        </div>
        <div>
          <label class="u-field-label">Тип интервью:</label>
          <select id="hr-inline-type" class="code-editor u-field-input">
            <option value="hr" ${!s||s.type==="hr"?"selected":""}>HR-скрининг (Первичное)</option>
            <option value="tech" ${s&&s.type==="tech"?"selected":""}>Технический скрининг (Эшелон 1)</option>
          </select>
        </div>
        <div>
          <label class="u-field-label">Дата и время:</label>
          <input type="datetime-local" id="hr-inline-datetime" value="${dt(s?s.date:Date.now()+48*3600*1e3)}" class="code-editor u-field-input">
        </div>
      </div>
      <div class="u-row-between u-wrap u-gap-10">
        <div class="tpv-chips-row">
          <span class="u-fs-74 u-muted">Пресет:</span>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="24">+24ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="48">+48ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="72">+72ч</button>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="168">+7 дней</button>
        </div>
        <div class="tpv-gap-row">
          <button type="button" class="btn btn-ghost tpv-cta-sm" data-toggle-inline-event-editor="true">Отмена</button>
          <button type="button" class="btn btn-primary dominant-btn tpv-cta-wide" data-save-inline-event="true">Сохранить</button>
        </div>
      </div>
    </div>
  `}function ts(){return""}function _t(s,e,t){let n=[],l=Number(s)||0,c=Number(e)||0,u=Number(t)||0;if(l>0){let o=M(l,"конспект","конспекта","конспектов");n.push(l===1?"Конспект":`${l} ${o}`)}if(c>0){let o=M(c,"карточка","карточки","карточек");n.push(`${c} ${o}`)}if(u>0){let o=M(u,"задача","задачи","задач");n.push(`${u} ${o}`)}return n.join(" · ")}function St(s){return(Array.isArray(s)?s:[]).map(t=>{let n=["pro-chapter-box","route-stage-card",t.extraCls||"",t.isActive?"pro-chapter-box--active":"",t.isDone?"pro-chapter-box--completed":"","is-open"].filter(Boolean).join(" "),c=(Array.isArray(t.rows)?t.rows:[]).map((a,m)=>{let h=a.isDone?"pro-lesson-row--completed":a.isActive?"pro-lesson-row--active":"pro-lesson-row--unlocked",d=yt(m+1,{isDone:a.isDone,isActive:a.isActive,doneLabel:a.doneLabel||"Пройдено",activeLabel:a.activeLabel||"Текущий шаг",unlockedLabel:a.unlockedLabel||"Шаг"}),b=a.isDone?"pro-stat-chip--done":a.hasPartial?"pro-stat-chip--partial":"",y=a.attrs||"",x=!!a.subtitleHTML,k=a.chipTitle?` title="${i(a.chipTitle)}"`:"",_=Array.isArray(a.subitems)&&a.subitems.length>0&&a.subitems?kt(a.subitems):"";return`
        <div class="route-unit-group">
          <div class="pro-lesson-row ${h} ti-touch-btn" ${y} role="button" tabindex="0">
            <div class="pro-lesson-status-icon">${d}</div>
            <div class="pro-lesson-info">
              <div class="pro-lesson-title">
                ${i(a.title)}
              </div>
              ${x?`<div class="pro-lesson-meta-sub">${a.subtitleHTML}</div>`:""}
            </div>
            <div class="pro-lesson-tail">
              ${a.chipText?`<span class="pro-stat-chip ${b}"${k}>${i(a.chipText)}</span>`:""}
            </div>
          </div>
          ${_}
        </div>
      `}).join(""),u=t.isDone?100:Math.max(0,Math.min(100,Number(t.pct)||0)),o=u>0?`${u}%`:"",v=`<div class="route-stage-card__edge-bar" aria-hidden="true">${u>0?`${F("route-stage-card__edge-fill",u)}`:""}</div>`,r=t.subtitle||t.goal||"",g=t.eyebrowLabel||`Этап ${String(t.stepNum)}`;return`
      <div class="${n}">
        <div class="route-stage-card__header">
          <div class="route-stage-card__head">
            <span class="route-stage-card__eyebrow">${t.isActive?'<span class="route-stage-card__dot" aria-hidden="true"></span>':""}${t.isDone?tt.checkSm:""}${i(g)}</span>
            <span class="route-stage-card__right">
              ${o?`<span class="route-stage-card__stat">${i(o)}</span>`:""}
            </span>
          </div>
          <div class="route-stage-card__title">${i(t.title)}</div>
          ${r?`<div class="route-stage-card__sub" title="${i(t.goal||r)}">${i(r)}</div>`:""}
        </div>
        ${v}
        <div class="pro-lesson-list">
          ${c}
          ${t.extraHTML||""}
        </div>
      </div>
    `}).join("")}function wt(s){let e=St(s?.chapters||[]),t=s?.footer?s.footer:null,n=t?`
    <div class="pro-chapter-box route-stage-card ti-flat-stage--all-cards ti-touch-btn" ${t.ctaAttrs||""} role="button" tabindex="0">
      <div class="route-stage-card__header">
        <div class="route-stage-card__head u-mb-4">
          <span class="route-stage-card__eyebrow">Следующий шаг</span>
          <span class="route-stage-card__stat"><span>${i(t.ctaLabel)}</span><span aria-hidden="true">›</span></span>
        </div>
        <div class="route-stage-card__title u-fs-96">${i(t.title)}</div>
        ${t.subtitle?`<div class="route-stage-card__sub" title="${i(t.subtitle)}">${i(t.subtitle)}</div>`:""}
      </div>
    </div>
  `:"";return`
    <div class="hr-path-zen-container">
      ${s.topExtraHTML||""}
      ${e}
      ${n}
    </div>
  `}function Mt(s){let e=String(s?.title||"").trim(),t=s?.subtitle?String(s.subtitle).trim():"",n=e.match(/^(.*?)\s*\(([^)]+)\)\s*$/);if(n){let v=n[2].split(/\s*\+\s*/).map(r=>r.trim().replace(/^python-backend-academy$/i,"Academy")).filter(Boolean);return{mainTitle:n[1].trim(),subTitle:t||v.join(" · ")}}let l=e,c=l.match(/^(.*?)\s+на домене\s+(.+)$/i);c&&(l=c[1].trim());let u=l.match(/^(.*?)\s+в задачах\s+(.+)$/i);u&&(l=u[1].trim());let o=l.match(/^(.*?)\s+для\s+(.+)$/i);return o&&(l=o[1].trim()),{mainTitle:l,subTitle:t}}function Lt(s,e,t,n,l,c,u){let o=s.id||"",v=st(o),r=v.filter($=>l[$.id]===!0).length,g=!!c[o],a=K(s),m=Array.isArray(O[o])?O[o]:[],h=m.length,d=m.filter($=>R($)).length,b=!!u[o]||g&&v.length>0&&r===v.length&&(h===0||d===h),y=e===t&&!b,x=Mt(s),k=x.subTitle||String(s.goal||"").trim(),T=x.subTitle?x.subTitle:k.replace(/^(Уверенно писать|Связывать|Решать|Понимать|Уметь)\s+/i,"").trim(),_=T?T.charAt(0).toUpperCase()+T.slice(1):"",p=[],f=null;a.forEach(($,w)=>{$.type==="theory"?(f={theoryIdx:$.theoryIdx,title:$.title||`Тема ${p.length+1}`,theoryStepIdx:w,cardSteps:[],taskSteps:[]},p.push(f)):$.type==="card"&&f?f.cardSteps.push({step:$,sIdx:w}):$.type==="ide_task"&&f&&f.taskSteps.push({step:$,sIdx:w})});let I=Math.max(1,p.length),D=g?I:p.filter($=>!!n.readSteps?.[`${s.id}:theory:${$.theoryIdx}`]).length,it=I+v.length+h,mt=D+r+d,J=!1,ot=p.map($=>{let w=g||!!n.readSteps?.[`${s.id}:theory:${$.theoryIdx}`],L=$.cardSteps.length,Z=$.cardSteps.filter(S=>l[S.step.card.id]===!0).length,j=L===0||Z===L,rt=$.taskSteps.length,gt=$.taskSteps.filter(S=>R(S.step.task.id)).length,Q=1+(L>0?1:0)+rt,X=(w?1:0)+(L>0&&j?1:0)+gt,U=X>=Q,B=y&&!U&&!J;B&&(J=!0);let Y=`data-ti-start-lesson="${s.id}" data-ti-step-idx="${$.theoryStepIdx}"`;if(w){let S=$.cardSteps.find(H=>l[H.step.card.id]!==!0);if(S)Y=`data-ti-start-lesson="${s.id}" data-ti-step-idx="${S.sIdx}"`;else{let H=$.taskSteps.find(P=>!R(P.step.task.id));H&&(Y=`data-ti-start-lesson="${s.id}" data-ti-task-id="${H.step.task.id}"`)}}let z=[{title:"Конспект",status:w?"готово":"",state:w?"done":B?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${s.id}" data-ti-step-idx="${$.theoryStepIdx}"`}],G=!1;if(L>0){let S=B&&w&&!j&&!G;S&&(G=!0),z.push({title:`Карточки (${L})`,status:j?"готово":Z>0?`${Z}/${L}`:"",state:j?"done":S?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${s.id}" data-ti-step-idx="${$.cardSteps[0].sIdx}"`})}$.taskSteps.forEach(S=>{let H=S.step.task,P=R(H.id),ct=B&&w&&j&&!P&&!G;ct&&(G=!0),z.push({title:String(H.title||"Задача").replace(/^\d+\.\s*/,"").trim(),status:P?"решена":"",state:P?"done":ct?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${s.id}" data-ti-task-id="${H.id}"`})});let lt=U?100:Q>0?Math.round(X/Q*100):0;return{title:$.title,subtitleHTML:i(_t(1,L,rt)),chipText:lt>0?`${lt}%`:"",isDone:U,isActive:B,hasPartial:X>0&&!U,attrs:Y,subitems:z.length>=2?z:null}});return s.id==="project_defense"&&ot.push({title:"Практика защиты (STAR)",subtitleHTML:i("Кейсы по проектам и сложные вопросы"),chipText:"",isDone:b,isActive:y&&!J,hasPartial:!1,attrs:'data-mock-tab="star"',subitems:null}),{stepNum:s.stepNum,title:x.mainTitle,subtitle:p.slice(0,3).map($=>$.title).filter(Boolean).join(" · ")||_,goal:_,pct:b?100:it>0?Math.round(mt/it*100):0,isDone:b,isActive:y,rows:ot}}function ss(){let s=C.techInterview||V(),e=s.knownCards||{},t=s.readNotes||{},n=s.completedStages||{},l=at(),c=-1;N.forEach((o,v)=>{let r=st(o.id),g=r.filter(d=>e[d.id]===!0).length,a=Array.isArray(O[o.id])?O[o.id]:[],m=a.length===0||a.every(d=>R(d));!(n[o.id]||t[o.id]&&r.length>0&&g===r.length&&m)&&c===-1&&(c=v)}),c===-1&&(c=Math.max(0,N.length-1));let u=N.map((o,v)=>Lt(o,v,c,s,e,t,n));return wt({topExtraHTML:`${xt()}${vt(s,l)}`,chapters:u})}export{jt as a,Bt as b,ft as c,Pt as d,$t as e,Yt as f,xt as g,ts as h,St as i,wt as j,Mt as k,ss as l};
