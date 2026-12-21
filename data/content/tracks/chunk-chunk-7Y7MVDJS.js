import{Aa as U,Ba as L,Be as q,C as N,De as dt,E as O,Ee as pt,Ge as ut,Ke as et,Lb as w,Oe as st,Xe as J,Ye as at,m as Y,mb as i,me as ct,ne as E,qf as bt,ue as tt,v as A,ve as R,we as V}from"./chunk-chunk-EWCOCHDH.js";function Et(t){return`
    <div class="srs-rating-grid card-rating-grid hr-rating-grid" id="ti-theory-review-dock" style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;width:100%;"><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again ti-touch-btn u-plat-12" data-ti-theory-review="again" data-ti-theory-key="${i(t)}">
        <span class="srs-btn-title">Не помню</span>
      </button><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent ti-touch-btn u-plat-12" data-ti-theory-review="done" data-ti-theory-key="${i(t)}">
        <span class="srs-btn-title">✓ Понятно, закреплено</span>
      </button></div>
  `}function Rt(t){let e=t||{},s=L&&L.srs&&e.itemKey?L.srs[e.itemKey]:null,n=dt(e.itemType,e.itemKey),l=[{key:"again",label:"Не знаю",cls:"card-rating-btn--again fc-rate-btn--again"},{key:"hard",label:"Частично",cls:"card-rating-btn--hard fc-rate-btn--hard"},{key:"good",label:"Почти",cls:"card-rating-btn--good fc-rate-btn--good action-accent"},{key:"easy",label:"Всё",cls:"card-rating-btn--easy fc-rate-btn--easy"}],p=e.cardId?` data-card-id="${i(String(e.cardId))}"`:"",u=e.taskId?` data-task-id="${i(String(e.taskId))}"`:"",r=e.extraClass?` ${e.extraClass}`:"",v=e.id?` id="${e.id}"`:"",o=e.style?` style="${e.style}"`:"",$=Date.now();if(s&&pt(s,$)){let g={again:"Не знаю",hard:"Частично",good:"Почти",easy:"Всё"}[s.grade]||"Оценено",h=E(Math.max(6e4,Number(s.nextDue)-$)),c=n!=="task"?'<button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single ti-touch-btn" data-ti-lesson-next="true" style="height:44px;border-radius:10px;font-size:0.90rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;"><span>Далее</span></button>':"";return`<div class="ti-srs-locked-wrap${r}"${v}${o}><div class="ti-srs-locked-bar" role="status"><span class="ti-srs-locked-bar__status">✓ Оценено: ${i(g)}</span><span class="ti-srs-locked-bar__due">Повтор через ${i(h)}</span></div>${c}</div>`}return`<div class="ti-srs-rate-grid${r}"${v}${o}>${l.map(a=>`<button type="button" class="fc-rate-btn card-rating-btn ${a.cls} ti-srs-rate-btn ti-touch-btn" data-ti-srs-rate="${a.key}" data-ti-srs-key="${i(e.itemKey||"")}" data-ti-srs-type="${i(n)}"${p}${u}><span class="srs-btn-title">${a.label}</span></button>`).join("")}</div>`}function vt(t){let e=t||{},s='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',n=`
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
        <span class="ti-bento-cap__ic">${s}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Задачи</span>
          <span class="ti-bento-cap__sub">Свободная база Zen IDE</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${i(String(e.tasksMeta||"0"))} ›</span>
    </button>
  `,p=`
    <div class="ti-bento-wrap"><div class="ti-bento-hub ti-bento-hub--pair" aria-label="${i(e.ariaLabel||"Свободные тренажёры")}">
        ${n}
        ${l}</div></div>
  `;return{cardsCapHTML:n,tasksCapHTML:l,pairHTML:p}}function ht(t,e){let s=et(t),n=s.now||Date.now(),l=Number(e&&e.totalCards)||0,p=Number(e&&e.doneCards)||0,u=Number(e&&e.totalTasks)||0,r=Number(e&&e.doneTasks)||0,v=p>0?`${p}/${l}`:`${l}`,o=r>0?`${r}/${u}`:`${u}`,{cardsCapHTML:$,tasksCapHTML:a,pairHTML:g}=vt({cardsAttr:'data-ti-open-stage-cards="all"',cardsMeta:v,tasksAttr:'data-ti-open-tasks="all"',tasksMeta:o,ariaLabel:"Свободные тренажёры техсобеса"});if(s.totalScheduled===0)return g;let h=s.due.length>0,c=!!t._srsDrawerOpen,b={theory:"Конспект",card:"Карточка",task:"IDE"},f="";if(h){let y=s.due.filter(k=>k.kind==="card").length,T=s.due.filter(k=>k.kind==="task").length,x=s.due.filter(k=>k.kind==="theory").length,d=[];y>0&&d.push(`${y} ${w(y,"карточка","карточки","карточек")}`),T>0&&d.push(`${T} ${w(T,"задача","задачи","задач")}`),x>0&&d.push(`${x} ${w(x,"разбор ошибок","разбора ошибок","разборов ошибок")}`),f=`
      <section class="ti-bento-srs" aria-label="Очередь повторения СРС"><div>
          <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${s.due.length}</span></div><div class="ti-bento-srs__sub">${d.join(" · ")}</div></div>
        <div class="ti-bento-srs__foot"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta ti-touch-btn" data-ti-start-srs-stream="1">
            Повторить
          </button><button type="button" class="ti-bento-srs__toggle ${c?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${c?"true":"false"}">
            <span>${c?"Скрыть список ⌄":`Список ${s.due.length} ›`}</span>
          </button></div>
      </section>
    `}else{let y=s.nextUpcoming>n?E(s.nextUpcoming-n):"скоро";f=`
      <section class="ti-bento-srs ti-bento-srs--calm" aria-label="Статус повторения СРС"><div>
          <div class="ti-bento-srs__title"><span class="ti-bento-srs__check" aria-hidden="true">✓</span><span>Повторение чисто</span></div><div class="ti-bento-srs__sub">В графике ${s.totalScheduled} · ближайший повтор через ${y}</div></div>
        <div class="ti-bento-srs__foot"><button type="button" class="ti-bento-srs__toggle ${c?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${c?"true":"false"}">
            <span>${c?"Скрыть график ⌄":`График ${s.upcoming.length} ›`}</span>
          </button></div>
      </section>
    `}let S="";if(c){let y=h?s.due:s.upcoming.slice(0,20);if(y.length>0){let T=h?`Очередь повторения (${s.due.length})`:`Запланировано в графике (${s.upcoming.length})`,x=y.map(d=>{let k=h?d.kind==="theory"?"ti-srs-kind-pill ti-srs-kind-pill--err":"ti-srs-kind-pill":"ti-srs-kind-pill ti-srs-kind-pill--muted",z=h?d.kind==="theory"?d.reasonText||"Разбор ошибок":b[d.kind]||"":`${b[d.kind]||""} · через ${E(Math.max(6e4,d.nextDue-n))}`,C=d.kind==="task"&&d.taskId!==null?` data-ti-task-id="${d.taskId}"`:"";return`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${d.stageId}" data-ti-step-idx="${d.stepIdx}"${C}${h?' data-ti-from-srs="1"':""}>
            <span class="ti-srs-due-item__text"><strong>Этап ${d.stageNum}</strong> · ${i(d.title)}</span>
            <span class="${k}">${i(z)}</span>
          </button>
        `}).join("");S=`
        <div class="ti-bento-drawer"><div class="ti-bento-drawer__head">
            <span>${T}</span>
            <button type="button" class="ti-bento-srs__toggle" data-ti-toggle-srs-drawer="1" style="padding:2px 4px;">Свернуть ✕</button></div>
          <div class="ti-bento-drawer__list">${x}</div></div>
      `}}return`
    <div class="ti-bento-wrap"><div class="ti-bento-hub" aria-label="Повторение и свободные тренажёры техсобеса">
        ${f}<div class="ti-bento-right">${$}
          ${a}</div></div>
      ${S}</div>
  `}function zt(){let t=L||q(),e=et(t),s=t&&t.srs&&typeof t.srs=="object"?t.srs:{},n=e.now||Date.now(),l={theory:"Конспект",card:"Карточка",task:"IDE"},p=`
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;"><div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:30px;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:30px;line-height:30px;font-size:0.80rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.01em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>Турбо SRS техсобеса</span>
      </div><div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0"><button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
      </div></header>
  `,u=[];(N||[]).forEach(o=>{V(o).forEach((a,g)=>{let h="",c="",b="";if(a.type==="theory")h=`theory:${o.id}:${a.theoryIdx}`,c="theory",b=a.title||"Конспект";else if(a.type==="card"&&a.card)h=`card:${a.card.id}`,c="card",b=String(a.card.q||"Карточка").replace(/<[^>]+>/g,"").replace(/`+/g,"").trim();else if(a.type==="ide_task"&&a.task)h=`task:${a.task.id}`,c="task",b=a.task.title||"Задача IDE";else return;let f=s[h];!f||!f.nextDue||f.nextDue<=n||c==="theory"&&!ut(f)||u.push({stageId:o.id,stageNum:o.stepNum,stepIdx:g,kind:c,title:b,nextDue:f.nextDue})})}),u.sort((o,$)=>o.nextDue-$.nextDue);let r="";if(e.due.length>0){let o=e.due.filter(b=>b.kind==="theory").length,$=e.due.filter(b=>b.kind==="card").length,a=e.due.filter(b=>b.kind==="task").length,g=[];$>0&&g.push(`карточек: ${$}`),a>0&&g.push(`задач: ${a}`),o>0&&g.push(`конспектов (разбор ошибок): ${o}`);let h=e.due[0],c=e.due.map(b=>`
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${b.stageId}" data-ti-step-idx="${b.stepIdx}" data-ti-from-srs="1">
        <span class="ti-srs-due-item__text"><strong>Этап ${b.stageNum}</strong> · ${i(b.title)}</span>
        <span class="ti-srs-kind-pill">${b.kind==="theory"?i(b.reasonText||"Разбор ошибок"):l[b.kind]||""}</span>
      </button>
    `).join("");r=`
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS"><div class="ti-srs-due-top">
          <div><div class="ti-srs-due-title u-fs-96"><span class="srs-live-status-dot"></span><span>К повторению сейчас: ${e.due.length}</span></div><div class="ti-srs-due-sub">${g.join(" · ")}</div></div>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-start-lesson="${h.stageId}" data-ti-step-idx="${h.stepIdx}" data-ti-from-srs="1">
            Начать повторение
          </button></div>
        <div class="ti-srs-due-list">${c}</div></section>
    `}else if(e.totalScheduled>0){let o=e.nextUpcoming>n?E(e.nextUpcoming-n):"скоро";r=`
      <div class="card srs-empty-glow-card u-zen-empty-wide"><h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--emerald);">На сейчас всё повторено</h3><p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:440px;margin-left:auto;margin-right:auto;">В графике Турбо SRS: <strong>${e.totalScheduled}</strong>. Ближайший повтор через <strong>${o}</strong>.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Вернуться к этапам</button></div>
    `}else r=`
      <div class="card srs-empty-glow-card u-zen-empty-wide"><h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--ink);">Очередь Турбо SRS пока пуста</h3><p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:460px;margin-left:auto;margin-right:auto;">Оценивайте карточки и задачи в уроках техсобеса (Не знаю / Частично / Почти / Всё) — созревшие элементы появятся здесь. Конспекты попадают в очередь автоматически только после ошибок в карточках или задачах.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Открыть этапы техсобеса</button></div>
    `;let v=u.length>0?`
    <details class="ti-srs-due-card ti-srs-due-card--calm" style="margin-top:12px;padding:12px 16px;" ${e.due.length===0?"open":""}><summary style="font-size:0.80rem;font-weight:700;color:var(--ink-soft);cursor:pointer;user-select:none;">Запланировано в графике (${u.length})</summary><div class="ti-srs-due-list u-mt-10">${u.slice(0,20).map(o=>`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${o.stageId}" data-ti-step-idx="${o.stepIdx}">
            <span class="ti-srs-due-item__text"><strong>Этап ${o.stageNum}</strong> · ${i(o.title)}</span>
            <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">${l[o.kind]||""} · через ${E(o.nextDue-n)}</span>
          </button>
        `).join("")}</div></details>
  `:"";return`
    <div class="ti-cards-shell ti-srs-shell">${p}
      ${r}
      ${v}</div>
  `}function $t(t,e){e=e||{};let s=String(t);return e.isDone?`<div class="pro-icon-done" aria-label="${i(e.doneLabel||"Пройдено")}">${Y.checkSm}</div>`:e.isActive?`<div class="pro-icon-active pro-icon-active--num" aria-label="${i(e.activeLabel||"Текущий шаг")} ${s}">${s}</div>`:`<div class="pro-icon-unlocked" aria-label="${i(e.unlockedLabel||"Шаг")} ${s}">${s}</div>`}function ft(t){return!Array.isArray(t)||t.length<1?"":`<div class="route-sub-tree">${t.map((e,s)=>{let n=e.state==="done",l=e.state==="next",p=!!e.isExam,r=`<span class="${p?`route-sub-diamond${n?" route-sub-diamond--done":""}`:`route-sub-dot route-sub-dot--${n?"done":l?"next":"todo"}`}" style="--sub-idx:${s};"></span>`,v=p?"route-sub-meta--exam":n?"route-sub-meta--done":l?"route-sub-meta--next":"";return`<button type="button" class="${["route-sub-row","ti-touch-btn",n?"route-sub-row--done":"",l?"route-sub-row--next":"",p?"route-sub-row--exam":""].filter(Boolean).join(" ")}" ${e.attrs||""}>
      <span class="route-sub-mark" aria-hidden="true">${r}</span>
      <span class="route-sub-title">${i(e.title)}</span>
      ${e.status?`<span class="route-sub-meta ${v}">${i(e.status)}</span>`:""}
    </button>`}).join("")}</div>`}function mt(t,e){let s=Math.max(0,Math.min(100,Number(t)||0)),n=i(e||"Прогресс маршрута");return`
    <div class="ti-spectral-track" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s}" title="${n}: ${s}%">${s>0?`<div class="ti-spectral-glow" style="width:${s}%;"></div>`:""}<div class="ti-spectral-fill" style="width:${s}%;"></div></div>
  `}function yt(){let t=J(),e=t&&t.company?String(t.company).replace(/\s*\([^)]*\)/,"").trim():"",s=!!(e&&e!=="Целевая компания"),n=t&&t.date?Number(t.date):0,l=!!(U&&U.showEventEditor),p="",u="";if(n&&!isNaN(n)){let r=["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"],v=new Date(n),o=a=>String(a).padStart(2,"0");p=`${v.getDate()} ${r[v.getMonth()]}, ${o(v.getHours())}:${o(v.getMinutes())}`;let $=n-Date.now();if($>0){let a=Math.max(1,Math.round($/36e5)),g=Math.floor(a/24),h=a%24;u=g>0?h>0?`~${g} д. ${h} ч.`:`~${g} д.`:`~${a} ч.`}}return s?`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Изменить компанию и дату собеседования">
      <span class="ti-event-link__cal">${A.cal}</span>
      <span class="ti-event-link__co">${i(e)}</span>
      ${p?`<span class="ti-event-link__sep" aria-hidden="true">·</span><span class="ti-event-link__date">${i(p)}</span>`:""}
      ${u?`<span class="ti-event-link__tag">(${i(u)})</span>`:""}
      <span class="ti-event-link__chev" aria-hidden="true">›</span>
    </button>`:`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Указать компанию и дату собеседования">
    <span class="ti-event-link__cal">${A.cal}</span>
    <span>+ Указать компанию и дату собеседования</span>
    <span class="ti-event-link__chev" aria-hidden="true">›</span>
  </button>`}function Xt(t,e,s){let n=J(),l=n?Number(n.date)-Date.now():0,p=!!(n&&!n.completed&&l>0),u=p?Math.max(1,Math.round(l/(3600*1e3))):0,r=Math.floor(u/24),v=u%24,o=r>0?`${r} д. ${v} ч.`:`${u} ч.`,$=(n?n.company:"Целевая компания").replace(/\s*\([^)]*\)/,"").trim(),a=Math.max(0,Math.min(100,Number(t)||0)),g=bt(a),h=a>0?Math.max(4,a):0,c=U.tab||"hr",b=L&&L.activeMode==="tech",f=e?i(String(e)):`${a}%`;if(s){let S=c==="live"?"Live-Coding":c==="star"?"STAR-кейсы":b?"Техническое интервью":"HR-скрининг",y="",T="";if(c==="hr"){let d=b?st():null,k=d?Number(d.totalCards)||0:Number(at?at().totalCards:0)||0,z=d&&Number(d.totalTasks)||0,C=w(k,"карточка","карточки","карточек"),nt=w(z,"задача","задачи","задач");if(!b&&k>0&&(y=`
          <div class="ti-path-header__right"><button type="button" class="ti-blitz-chip ti-touch-btn" data-hr-path-open-cards="all">${A.bolt}<span>${k} ${C}</span></button></div>`),d&&d.totalStages>0){let I=w(d.totalStages,"этапа","этапов","этапов");T=`<span class="ti-prog-meta"><span class="ti-prog-meta--full">${d.doneStages} из ${d.totalStages} ${I}</span><span class="ti-prog-meta--short">${d.doneStages} / ${d.totalStages}</span></span>`}}let x=T?`<div class="ti-prog-row">${mt(a,`Прогресс подготовки: ${S}`)}${T}</div>`:mt(a,`Прогресс подготовки: ${S}`);return`
      <header class="mock-slim-header ti-path-hero-air"><div class="ti-path-header">
          <div class="ti-path-header__left"><h1 class="pro-hero-title">${S}</h1></div>
          ${y}</div>${yt()}
        ${x}</header>
    `}return`
    <header class="mock-slim-header"><div class="mock-context-bar">
        <div class="mock-context-left"><button type="button" class="mock-context-company" data-toggle-inline-event-editor="true" title="Настроить целевое событие и дедлайн">
            <span>${i($)}</span>
            ${p?`<span class="mock-target-time">~${o}</span>`:""}
            <span class="hide-on-mobile" style="opacity:0.5;">✎</span>
          </button><span class="mock-context-dot" aria-hidden="true">·</span>
          <span class="mock-context-pct" title="${i(g.title)}">${f}</span>
        </div></div>
      ${b?`
      <div class="mock-mode-tabs" role="tablist" aria-label="Секции симулятора собеседования"><button type="button" role="tab" aria-selected="${c==="hr"?"true":"false"}" class="mock-mode-btn ${c==="hr"?"active":""}" data-mock-tab="hr">
          <span>Техсобес</span>
        </button><button type="button" role="tab" aria-selected="${c==="live"?"true":"false"}" class="mock-mode-btn ${c==="live"?"active":""}" data-mock-tab="live">
          <span>Live-Coding</span>
        </button><button type="button" role="tab" aria-selected="${c==="star"?"true":"false"}" class="mock-mode-btn ${c==="star"?"active":""}" data-mock-tab="star">
          <span>STAR</span>
        </button></div>`:""}<div class="srs-header-progress-track" title="${i(g.title)}"><div class="srs-header-progress-fill-echelon" style="width:${h}%;background:${g.bg};box-shadow:${h>0?g.boxShadow:"none"};"></div></div>
    </header>
  `}function xt(){if(!U.showEventEditor)return"";let t=J();return`
    <div class="mock-glass-box" style="margin-bottom:16px;animation:fadeIn 0.2s ease;"><div class="u-row-between u-mb-12">
        <span style="font-size:0.78rem;font-weight:800;color:var(--ink);text-transform:uppercase;letter-spacing:0.04em;">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:2px 8px;font-size:0.8rem;">✕ Свернуть</button></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;"><div>
          <label class="u-field-label">Компания:</label><input type="text" id="hr-inline-company" value="${i(t?t.company:"Целевая компания")}" class="code-editor u-field-input">
        </div><div><label class="u-field-label">Вакансия / Позиция:</label><input type="text" id="hr-inline-title" value="${i(t?t.title:"Junior Python-разработчик")}" class="code-editor u-field-input">
        </div><div><label class="u-field-label">Тип интервью:</label><select id="hr-inline-type" class="code-editor u-field-input">
            <option value="hr" ${!t||t.type==="hr"?"selected":""}>HR-скрининг (Первичное)</option><option value="tech" ${t&&t.type==="tech"?"selected":""}>Технический скрининг (Эшелон 1)</option></select>
        </div><div><label class="u-field-label">Дата и время:</label><input type="datetime-local" id="hr-inline-datetime" value="${ct(t?t.date:Date.now()+48*3600*1e3)}" class="code-editor u-field-input">
        </div></div>
      <div class="u-row-between u-wrap u-gap-10"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="u-fs-74 u-muted">Пресет:</span>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="24">+24ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="48">+48ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="72">+72ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="168">+7 дней</button></div>
        <div style="display:flex;gap:8px;"><button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:6px 14px;font-size:0.82rem;">Отмена</button><button type="button" class="btn btn-primary dominant-btn" data-save-inline-event="true" style="padding:6px 18px;font-size:0.82rem;font-weight:700;">Сохранить</button></div>
      </div></div>
  `}function Yt(){return""}function kt(t,e,s){let n=[],l=Number(t)||0,p=Number(e)||0,u=Number(s)||0;if(l>0){let r=w(l,"конспект","конспекта","конспектов");n.push(l===1?"Конспект":`${l} ${r}`)}if(p>0){let r=w(p,"карточка","карточки","карточек");n.push(`${p} ${r}`)}if(u>0){let r=w(u,"задача","задачи","задач");n.push(`${u} ${r}`)}return n.join(" · ")}function Tt(t){return(Array.isArray(t)?t:[]).map(s=>{let n=["pro-chapter-box","route-stage-card",s.extraCls||"",s.isActive?"pro-chapter-box--active":"",s.isDone?"pro-chapter-box--completed":"","is-open"].filter(Boolean).join(" "),p=(Array.isArray(s.rows)?s.rows:[]).map((a,g)=>{let h=a.isDone?"pro-lesson-row--completed":a.isActive?"pro-lesson-row--active":"pro-lesson-row--unlocked",c=$t(g+1,{isDone:a.isDone,isActive:a.isActive,doneLabel:a.doneLabel||"Пройдено",activeLabel:a.activeLabel||"Текущий шаг",unlockedLabel:a.unlockedLabel||"Шаг"}),b=a.isDone?"pro-stat-chip--done":a.hasPartial?"pro-stat-chip--partial":"",f=a.attrs||"",S=!!a.subtitleHTML,y=a.chipTitle?` title="${i(a.chipTitle)}"`:"",x=Array.isArray(a.subitems)&&a.subitems.length>0?ft(a.subitems):"";return`
        <div class="route-unit-group"><div class="pro-lesson-row ${h} ti-touch-btn" ${f} role="button" tabindex="0">
            <div class="pro-lesson-status-icon">${c}</div><div class="pro-lesson-info"><div class="pro-lesson-title">
                ${i(a.title)}</div>${S?`<div class="pro-lesson-meta-sub">${a.subtitleHTML}</div>`:""}</div><div class="pro-lesson-tail">${a.chipText?`<span class="pro-stat-chip ${b}"${y}>${i(a.chipText)}</span>`:""}</div></div>
          ${x}</div>
      `}).join(""),u=s.isDone?100:Math.max(0,Math.min(100,Number(s.pct)||0)),r=u>0?`${u}%`:"",v=`<div class="route-stage-card__edge-bar" aria-hidden="true">${u>0?`<div class="route-stage-card__edge-fill" style="width:${u}%;"></div>`:""}</div>`,o=s.subtitle||s.goal||"",$=s.eyebrowLabel||`Этап ${String(s.stepNum)}`;return`
      <div class="${n}"><div class="route-stage-card__header">
          <div class="route-stage-card__head"><span class="route-stage-card__eyebrow">${s.isActive?'<span class="route-stage-card__dot" aria-hidden="true"></span>':""}${s.isDone?Y.checkSm:""}${i($)}</span>
            <span class="route-stage-card__right">
              ${r?`<span class="route-stage-card__stat">${i(r)}</span>`:""}
            </span>
          </div><div class="route-stage-card__title">${i(s.title)}</div>${o?`<div class="route-stage-card__sub" title="${i(s.goal||o)}">${i(o)}</div>`:""}</div>${v}<div class="pro-lesson-list">${p}
          ${s.extraHTML||""}</div></div>
    `}).join("")}function _t(t){let e=Tt(t&&t.chapters),s=t&&t.footer?t.footer:null,n=s?`
    <div class="pro-chapter-box route-stage-card ti-flat-stage--all-cards ti-touch-btn" ${s.ctaAttrs||""} role="button" tabindex="0"><div class="route-stage-card__header">
        <div class="route-stage-card__head u-mb-4"><span class="route-stage-card__eyebrow">Следующий шаг</span>
          <span class="route-stage-card__stat"><span>${i(s.ctaLabel)}</span><span aria-hidden="true">›</span></span>
        </div><div class="route-stage-card__title u-fs-96">${i(s.title)}</div>${s.subtitle?`<div class="route-stage-card__sub" title="${i(s.subtitle)}">${i(s.subtitle)}</div>`:""}</div></div>
  `:"";return`
    <div class="hr-path-zen-container">${t.topExtraHTML||""}
      ${e}
      ${n}</div>
  `}function wt(t){let e=String(t&&t.title||"").trim(),s=t&&t.subtitle?String(t.subtitle).trim():"",n=e.match(/^(.*?)\s*\(([^)]+)\)\s*$/);if(n){let v=n[2].split(/\s*\+\s*/).map(o=>o.trim().replace(/^python-backend-academy$/i,"Academy")).filter(Boolean);return{mainTitle:n[1].trim(),subTitle:s||v.join(" · ")}}let l=e,p=l.match(/^(.*?)\s+на домене\s+(.+)$/i);p&&(l=p[1].trim());let u=l.match(/^(.*?)\s+в задачах\s+(.+)$/i);u&&(l=u[1].trim());let r=l.match(/^(.*?)\s+для\s+(.+)$/i);return r&&(l=r[1].trim()),{mainTitle:l,subTitle:s}}function St(t,e,s,n,l,p,u){let r=tt(t.id),v=r.filter(m=>l[m.id]===!0).length,o=!!p[t.id],$=V(t),a=Array.isArray(O[t.id])?O[t.id]:[],g=a.length,h=a.filter(m=>R(m)).length,c=!!u[t.id]||o&&r.length>0&&v===r.length&&(g===0||h===g),b=e===s&&!c,f=wt(t),S=f.subTitle||String(t.goal||"").trim(),y=f.subTitle?f.subTitle:S.replace(/^(Уверенно писать|Связывать|Решать|Понимать|Уметь)\s+/i,"").trim(),T=y?y.charAt(0).toUpperCase()+y.slice(1):"",x=[],d=null;$.forEach((m,M)=>{m.type==="theory"?(d={theoryIdx:m.theoryIdx,title:m.title||`Тема ${x.length+1}`,theoryStepIdx:M,cardSteps:[],taskSteps:[]},x.push(d)):m.type==="card"&&d?d.cardSteps.push({step:m,sIdx:M}):m.type==="ide_task"&&d&&d.taskSteps.push({step:m,sIdx:M})});let k=Math.max(1,x.length),z=o?k:x.filter(m=>!!(n.readSteps&&n.readSteps[`${t.id}:theory:${m.theoryIdx}`])).length,C=k+r.length+g,nt=z+v+h,I=!1,it=x.map(m=>{let M=o||!!(n.readSteps&&n.readSteps[`${t.id}:theory:${m.theoryIdx}`]),H=m.cardSteps.length,Z=m.cardSteps.filter(_=>l[_.step.card.id]===!0).length,B=H===0||Z===H,ot=m.taskSteps.length,gt=m.taskSteps.filter(_=>R(_.step.task.id)).length,F=1+(H>0?1:0)+ot,Q=(M?1:0)+(H>0&&B?1:0)+gt,G=Q>=F,j=b&&!G&&!I;j&&(I=!0);let X=`data-ti-start-lesson="${t.id}" data-ti-step-idx="${m.theoryStepIdx}"`;if(M){let _=m.cardSteps.find(D=>l[D.step.card.id]!==!0);if(_)X=`data-ti-start-lesson="${t.id}" data-ti-step-idx="${_.sIdx}"`;else{let D=m.taskSteps.find(P=>!R(P.step.task.id));D&&(X=`data-ti-start-lesson="${t.id}" data-ti-task-id="${D.step.task.id}"`)}}let W=[{title:"Конспект",status:M?"готово":"",state:M?"done":j?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-step-idx="${m.theoryStepIdx}"`}],K=!1;if(H>0){let _=j&&M&&!B&&!K;_&&(K=!0),W.push({title:`Карточки (${H})`,status:B?"готово":Z>0?`${Z}/${H}`:"",state:B?"done":_?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-step-idx="${m.cardSteps[0].sIdx}"`})}m.taskSteps.forEach(_=>{let D=_.step.task,P=R(D.id),lt=j&&M&&B&&!P&&!K;lt&&(K=!0),W.push({title:String(D.title||"Задача").replace(/^\d+\.\s*/,"").trim(),status:P?"решена":"",state:P?"done":lt?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-task-id="${D.id}"`})});let rt=G?100:F>0?Math.round(Q/F*100):0;return{title:m.title,subtitleHTML:i(kt(1,H,ot)),chipText:rt>0?`${rt}%`:"",isDone:G,isActive:j,hasPartial:Q>0&&!G,attrs:X,subitems:W.length>=2?W:null}});return t.id==="project_defense"&&it.push({title:"Практика защиты (STAR)",subtitleHTML:i("Кейсы по проектам и сложные вопросы"),chipText:"",isDone:c,isActive:b&&!I,hasPartial:!1,attrs:'data-mock-tab="star"',subitems:null}),{stepNum:t.stepNum,title:f.mainTitle,subtitle:x.slice(0,3).map(m=>m.title).filter(Boolean).join(" · ")||T,goal:T,pct:c?100:C>0?Math.round(nt/C*100):0,isDone:c,isActive:b,rows:it}}function te(){let t=L||q(),e=t.knownCards||{},s=t.readNotes||{},n=t.completedStages||{},l=st(),p=-1;N.forEach((r,v)=>{let o=tt(r.id),$=o.filter(c=>e[c.id]===!0).length,a=Array.isArray(O[r.id])?O[r.id]:[],g=a.length===0||a.every(c=>R(c));!(n[r.id]||s[r.id]&&o.length>0&&$===o.length&&g)&&p===-1&&(p=v)}),p===-1&&(p=Math.max(0,N.length-1));let u=N.map((r,v)=>St(r,v,p,t,e,s,n));return _t({topExtraHTML:`${xt()}${ht(t,l)}`,chapters:u})}export{Et as a,Rt as b,vt as c,zt as d,mt as e,Xt as f,xt as g,Yt as h,Tt as i,_t as j,wt as k,te as l};
