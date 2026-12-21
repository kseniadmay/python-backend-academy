import{Bf as ht,E as A,Ee as st,Fe as R,Ge as V,Ja as z,Ka as L,L as N,Le as q,N as U,Ne as ut,Oe as pt,Qe as bt,Sb as S,Ue as et,Ye as at,ff as F,gf as nt,m as i,tf as J,v as tt,we as dt,xe as E}from"./chunk-chunk-DTWN6J5Y.js";function Rt(t){return`
    <div class="srs-rating-grid card-rating-grid hr-rating-grid s-tiv-12" id="ti-theory-review-dock"><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again ti-touch-btn u-plat-12" data-ti-theory-review="again" data-ti-theory-key="${i(t)}">
        <span class="srs-btn-title">Не помню</span>
      </button><button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent ti-touch-btn u-plat-12" data-ti-theory-review="done" data-ti-theory-key="${i(t)}">
        <span class="srs-btn-title">✓ Понятно, закреплено</span>
      </button></div>
  `}function Bt(t){let s=t||{},e=L&&L.srs&&s.itemKey?L.srs[s.itemKey]:null,n=ut(s.itemType,s.itemKey),l=[{key:"again",label:"Не знаю",cls:"card-rating-btn--again fc-rate-btn--again"},{key:"hard",label:"Частично",cls:"card-rating-btn--hard fc-rate-btn--hard"},{key:"good",label:"Почти",cls:"card-rating-btn--good fc-rate-btn--good action-accent"},{key:"easy",label:"Всё",cls:"card-rating-btn--easy fc-rate-btn--easy"}],u=s.cardId?` data-card-id="${i(String(s.cardId))}"`:"",p=s.taskId?` data-task-id="${i(String(s.taskId))}"`:"",r=s.extraClass?` ${s.extraClass}`:"",m=s.id?` id="${s.id}"`:"",o=s.style?` style="${s.style}"`:"",g=Date.now();if(e&&pt(e,g)){let $={again:"Не знаю",hard:"Частично",good:"Почти",easy:"Всё"}[e.grade]||"Оценено",h=E(Math.max(6e4,Number(e.nextDue)-g)),c=n!=="task"?'<button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single ti-touch-btn s-tiv-11" data-ti-lesson-next="true"><span>Далее</span></button>':"";return`<div class="ti-srs-locked-wrap${r}"${m}${o}><div class="ti-srs-locked-bar" role="status"><span class="ti-srs-locked-bar__status">✓ Оценено: ${i($)}</span><span class="ti-srs-locked-bar__due">Повтор через ${i(h)}</span></div>${c}</div>`}return`<div class="ti-srs-rate-grid${r}"${m}${o}>${l.map(a=>`<button type="button" class="fc-rate-btn card-rating-btn ${a.cls} ti-srs-rate-btn ti-touch-btn" data-ti-srs-rate="${a.key}" data-ti-srs-key="${i(s.itemKey||"")}" data-ti-srs-type="${i(n)}"${u}${p}><span class="srs-btn-title">${a.label}</span></button>`).join("")}</div>`}function gt(t){let s=t||{},e='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',n=`
    <button type="button" class="ti-bento-cap ti-touch-btn" ${s.cardsAttr||""}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic ti-bento-cap__ic--acc">${A.bolt}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Карточки</span>
          <span class="ti-bento-cap__sub">Все этапы и фильтры</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${i(String(s.cardsMeta||"0"))} ›</span>
    </button>
  `,l=`
    <button type="button" class="ti-bento-cap ti-touch-btn" ${s.tasksAttr||""}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic">${e}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Задачи</span>
          <span class="ti-bento-cap__sub">Свободная база Zen IDE</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${i(String(s.tasksMeta||"0"))} ›</span>
    </button>
  `,u=`
    <div class="ti-bento-wrap"><div class="ti-bento-hub ti-bento-hub--pair" aria-label="${i(s.ariaLabel||"Свободные тренажёры")}">
        ${n}
        ${l}</div></div>
  `;return{cardsCapHTML:n,tasksCapHTML:l,pairHTML:u}}function vt(t,s){let e=et(t),n=e.now||Date.now(),l=Number(s&&s.totalCards)||0,u=Number(s&&s.doneCards)||0,p=Number(s&&s.totalTasks)||0,r=Number(s&&s.doneTasks)||0,m=u>0?`${u}/${l}`:`${l}`,o=r>0?`${r}/${p}`:`${p}`,{cardsCapHTML:g,tasksCapHTML:a,pairHTML:$}=gt({cardsAttr:'data-ti-open-stage-cards="all"',cardsMeta:m,tasksAttr:'data-ti-open-tasks="all"',tasksMeta:o,ariaLabel:"Свободные тренажёры техсобеса"});if(e.totalScheduled===0)return $;let h=e.due.length>0,c=!!t._srsDrawerOpen,b={theory:"Конспект",card:"Карточка",task:"IDE"},f="";if(h){let y=e.due.filter(T=>T.kind==="card").length,x=e.due.filter(T=>T.kind==="task").length,k=e.due.filter(T=>T.kind==="theory").length,d=[];y>0&&d.push(`${y} ${S(y,"карточка","карточки","карточек")}`),x>0&&d.push(`${x} ${S(x,"задача","задачи","задач")}`),k>0&&d.push(`${k} ${S(k,"разбор ошибок","разбора ошибок","разборов ошибок")}`),f=`
      <section class="ti-bento-srs" aria-label="Очередь повторения СРС"><div>
          <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${e.due.length}</span></div><div class="ti-bento-srs__sub">${d.join(" · ")}</div></div>
        <div class="ti-bento-srs__foot"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta ti-touch-btn" data-ti-start-srs-stream="1">
            Повторить
          </button><button type="button" class="ti-bento-srs__toggle ${c?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${c?"true":"false"}">
            <span>${c?"Скрыть список ⌄":`Список ${e.due.length} ›`}</span>
          </button></div>
      </section>
    `}else{let y=e.nextUpcoming>n?E(e.nextUpcoming-n):"скоро";f=`
      <section class="ti-bento-srs ti-bento-srs--calm" aria-label="Статус повторения СРС"><div>
          <div class="ti-bento-srs__title"><span class="ti-bento-srs__check" aria-hidden="true">✓</span><span>Повторение чисто</span></div><div class="ti-bento-srs__sub">В графике ${e.totalScheduled} · ближайший повтор через ${y}</div></div>
        <div class="ti-bento-srs__foot"><button type="button" class="ti-bento-srs__toggle ${c?"is-open":""}" data-ti-toggle-srs-drawer="1" aria-expanded="${c?"true":"false"}">
            <span>${c?"Скрыть график ⌄":`График ${e.upcoming.length} ›`}</span>
          </button></div>
      </section>
    `}let M="";if(c){let y=h?e.due:e.upcoming.slice(0,20);if(y.length>0){let x=h?`Очередь повторения (${e.due.length})`:`Запланировано в графике (${e.upcoming.length})`,k=y.map(d=>{let T=h?d.kind==="theory"?"ti-srs-kind-pill ti-srs-kind-pill--err":"ti-srs-kind-pill":"ti-srs-kind-pill ti-srs-kind-pill--muted",B=h?d.kind==="theory"?d.reasonText||"Разбор ошибок":b[d.kind]||"":`${b[d.kind]||""} · через ${E(Math.max(6e4,d.nextDue-n))}`,C=d.kind==="task"&&d.taskId!==null?` data-ti-task-id="${d.taskId}"`:"";return`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${d.stageId}" data-ti-step-idx="${d.stepIdx}"${C}${h?' data-ti-from-srs="1"':""}>
            <span class="ti-srs-due-item__text"><strong>Этап ${d.stageNum}</strong> · ${i(d.title)}</span>
            <span class="${T}">${i(B)}</span>
          </button>
        `}).join("");M=`
        <div class="ti-bento-drawer"><div class="ti-bento-drawer__head">
            <span>${x}</span>
            <button type="button" class="ti-bento-srs__toggle s-tiv-10" data-ti-toggle-srs-drawer="1">Свернуть ✕</button></div>
          <div class="ti-bento-drawer__list">${k}</div></div>
      `}}return`
    <div class="ti-bento-wrap"><div class="ti-bento-hub" aria-label="Повторение и свободные тренажёры техсобеса">
        ${f}<div class="ti-bento-right">${g}
          ${a}</div></div>
      ${M}</div>
  `}function Pt(){let t=L||q(),s=et(t),e=t&&t.srs&&typeof t.srs=="object"?t.srs:{},n=s.now||Date.now(),l={theory:"Конспект",card:"Карточка",task:"IDE"},u=`
    <header class="srs-unified-header-bar s-tiv-9"><div class="s-tiv-8">
        <span class="srs-header-mode-title s-tiv-7"><span class="srs-live-status-dot"></span>Турбо SRS техсобеса</span>
      </div><div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0"><button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="u-block-auto"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
      </div></header>
  `,p=[];(N||[]).forEach(o=>{V(o).forEach((a,$)=>{let h="",c="",b="";if(a.type==="theory")h=`theory:${o.id}:${a.theoryIdx}`,c="theory",b=a.title||"Конспект";else if(a.type==="card"&&a.card)h=`card:${a.card.id}`,c="card",b=String(a.card.q||"Карточка").replace(/<[^>]+>/g,"").replace(/`+/g,"").trim();else if(a.type==="ide_task"&&a.task)h=`task:${a.task.id}`,c="task",b=a.task.title||"Задача IDE";else return;let f=e[h];!f||!f.nextDue||f.nextDue<=n||c==="theory"&&!bt(f)||p.push({stageId:o.id,stageNum:o.stepNum,stepIdx:$,kind:c,title:b,nextDue:f.nextDue})})}),p.sort((o,g)=>o.nextDue-g.nextDue);let r="";if(s.due.length>0){let o=s.due.filter(b=>b.kind==="theory").length,g=s.due.filter(b=>b.kind==="card").length,a=s.due.filter(b=>b.kind==="task").length,$=[];g>0&&$.push(`карточек: ${g}`),a>0&&$.push(`задач: ${a}`),o>0&&$.push(`конспектов (разбор ошибок): ${o}`);let h=s.due[0],c=s.due.map(b=>`
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${b.stageId}" data-ti-step-idx="${b.stepIdx}" data-ti-from-srs="1">
        <span class="ti-srs-due-item__text"><strong>Этап ${b.stageNum}</strong> · ${i(b.title)}</span>
        <span class="ti-srs-kind-pill">${b.kind==="theory"?i(b.reasonText||"Разбор ошибок"):l[b.kind]||""}</span>
      </button>
    `).join("");r=`
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS"><div class="ti-srs-due-top">
          <div><div class="ti-srs-due-title u-fs-96"><span class="srs-live-status-dot"></span><span>К повторению сейчас: ${s.due.length}</span></div><div class="ti-srs-due-sub">${$.join(" · ")}</div></div>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-start-lesson="${h.stageId}" data-ti-step-idx="${h.stepIdx}" data-ti-from-srs="1">
            Начать повторение
          </button></div>
        <div class="ti-srs-due-list">${c}</div></section>
    `}else if(s.totalScheduled>0){let o=s.nextUpcoming>n?E(s.nextUpcoming-n):"скоро";r=`
      <div class="card srs-empty-glow-card u-zen-empty-wide"><h3 class="s-tiv-6">На сейчас всё повторено</h3><p class="s-tiv-5">В графике Турбо SRS: <strong>${s.totalScheduled}</strong>. Ближайший повтор через <strong>${o}</strong>.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Вернуться к этапам</button></div>
    `}else r=`
      <div class="card srs-empty-glow-card u-zen-empty-wide"><h3 class="s-tiv-4">Очередь Турбо SRS пока пуста</h3><p class="s-tiv-3">Оценивайте карточки и задачи в уроках техсобеса (Не знаю / Частично / Почти / Всё) — созревшие элементы появятся здесь. Конспекты попадают в очередь автоматически только после ошибок в карточках или задачах.</p><button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn u-mw-260 u-mx-auto" data-ti-subview="path">Открыть этапы техсобеса</button></div>
    `;let m=p.length>0?`
    <details class="ti-srs-due-card ti-srs-due-card--calm s-tiv-2" ${s.due.length===0?"open":""}><summary class="s-tiv-1">Запланировано в графике (${p.length})</summary><div class="ti-srs-due-list u-mt-10">${p.slice(0,20).map(o=>`
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${o.stageId}" data-ti-step-idx="${o.stepIdx}">
            <span class="ti-srs-due-item__text"><strong>Этап ${o.stageNum}</strong> · ${i(o.title)}</span>
            <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">${l[o.kind]||""} · через ${E(o.nextDue-n)}</span>
          </button>
        `).join("")}</div></details>
  `:"";return`
    <div class="ti-cards-shell ti-srs-shell">${u}
      ${r}
      ${m}</div>
  `}function ft(t,s){s=s||{};let e=String(t);return s.isDone?`<div class="pro-icon-done" aria-label="${i(s.doneLabel||"Пройдено")}">${tt.checkSm}</div>`:s.isActive?`<div class="pro-icon-active pro-icon-active--num" aria-label="${i(s.activeLabel||"Текущий шаг")} ${e}">${e}</div>`:`<div class="pro-icon-unlocked" aria-label="${i(s.unlockedLabel||"Шаг")} ${e}">${e}</div>`}function yt(t){return!Array.isArray(t)||t.length<1?"":`<div class="route-sub-tree">${t.map((s,e)=>{let n=s.state==="done",l=s.state==="next",u=!!s.isExam,r=`<span class="${u?`route-sub-diamond${n?" route-sub-diamond--done":""}`:`route-sub-dot route-sub-dot--${n?"done":l?"next":"todo"}`}" style="--sub-idx:${e};"></span>`,m=u?"route-sub-meta--exam":n?"route-sub-meta--done":l?"route-sub-meta--next":"";return`<button type="button" class="${["route-sub-row","ti-touch-btn",n?"route-sub-row--done":"",l?"route-sub-row--next":"",u?"route-sub-row--exam":""].filter(Boolean).join(" ")}" ${s.attrs||""}>
      <span class="route-sub-mark" aria-hidden="true">${r}</span>
      <span class="route-sub-title">${i(s.title)}</span>
      ${s.status?`<span class="route-sub-meta ${m}">${i(s.status)}</span>`:""}
    </button>`}).join("")}</div>`}function $t(t,s){let e=Math.max(0,Math.min(100,Number(t)||0)),n=i(s||"Прогресс маршрута");return`
    <div class="ti-spectral-track" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${e}" title="${n}: ${e}%">${e>0?`${J("ti-spectral-glow",e)}`:""}
      ${J("ti-spectral-fill",e)}</div>
  `}function kt(){let t=F(),s=t&&t.company?String(t.company).replace(/\s*\([^)]*\)/,"").trim():"",e=!!(s&&s!=="Целевая компания"),n=t&&t.date?Number(t.date):0,l=!!(z&&z.showEventEditor),u="",p="";if(n&&!isNaN(n)){let r=["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"],m=new Date(n),o=a=>String(a).padStart(2,"0");u=`${m.getDate()} ${r[m.getMonth()]}, ${o(m.getHours())}:${o(m.getMinutes())}`;let g=n-Date.now();if(g>0){let a=Math.max(1,Math.round(g/36e5)),$=Math.floor(a/24),h=a%24;p=$>0?h>0?`~${$} д. ${h} ч.`:`~${$} д.`:`~${a} ч.`}}return e?`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Изменить компанию и дату собеседования">
      <span class="ti-event-link__cal">${A.cal}</span>
      <span class="ti-event-link__co">${i(s)}</span>
      ${u?`<span class="ti-event-link__sep" aria-hidden="true">·</span><span class="ti-event-link__date">${i(u)}</span>`:""}
      ${p?`<span class="ti-event-link__tag">(${i(p)})</span>`:""}
      <span class="ti-event-link__chev" aria-hidden="true">›</span>
    </button>`:`<button type="button" class="ti-event-link ti-touch-btn${l?" is-editing":""}" data-toggle-inline-event-editor="true" title="Указать компанию и дату собеседования">
    <span class="ti-event-link__cal">${A.cal}</span>
    <span>+ Указать компанию и дату собеседования</span>
    <span class="ti-event-link__chev" aria-hidden="true">›</span>
  </button>`}function ts(t,s,e){let n=F(),l=n?Number(n.date)-Date.now():0,u=!!(n&&!n.completed&&l>0),p=u?Math.max(1,Math.round(l/(3600*1e3))):0,r=Math.floor(p/24),m=p%24,o=r>0?`${r} д. ${m} ч.`:`${p} ч.`,g=(n?n.company:"Целевая компания").replace(/\s*\([^)]*\)/,"").trim(),a=Math.max(0,Math.min(100,Number(t)||0)),$=ht(a),h=a>0?Math.max(4,a):0,c=z.tab||"hr",b=L&&L.activeMode==="tech",f=s?i(String(s)):`${a}%`;if(e){let M=c==="live"?"Live-Coding":c==="star"?"STAR-кейсы":b?"Техническое интервью":"HR-скрининг",y="",x="";if(c==="hr"){let d=b?at():null,T=d?Number(d.totalCards)||0:Number(nt?nt().totalCards:0)||0,B=d&&Number(d.totalTasks)||0,C=S(T,"карточка","карточки","карточек"),it=S(B,"задача","задачи","задач");if(!b&&T>0&&(y=`
          <div class="ti-path-header__right"><button type="button" class="ti-blitz-chip ti-touch-btn" data-hr-path-open-cards="all">${A.bolt}<span>${T} ${C}</span></button></div>`),d&&d.totalStages>0){let I=S(d.totalStages,"этапа","этапов","этапов");x=`<span class="ti-prog-meta"><span class="ti-prog-meta--full">${d.doneStages} из ${d.totalStages} ${I}</span><span class="ti-prog-meta--short">${d.doneStages} / ${d.totalStages}</span></span>`}}let k=x?`<div class="ti-prog-row">${$t(a,`Прогресс подготовки: ${M}`)}${x}</div>`:$t(a,`Прогресс подготовки: ${M}`);return`
      <header class="mock-slim-header ti-path-hero-air"><div class="ti-path-header">
          <div class="ti-path-header__left"><h1 class="pro-hero-title">${M}</h1></div>
          ${y}</div>${kt()}
        ${k}</header>
    `}return`
    <header class="mock-slim-header"><div class="mock-context-bar">
        <div class="mock-context-left"><button type="button" class="mock-context-company" data-toggle-inline-event-editor="true" title="Настроить целевое событие и дедлайн">
            <span>${i(g)}</span>
            ${u?`<span class="mock-target-time">~${o}</span>`:""}
            <span class="hide-on-mobile s-tpv-9">✎</span>
          </button><span class="mock-context-dot" aria-hidden="true">·</span>
          <span class="mock-context-pct" title="${i($.title)}">${f}</span>
        </div></div>
      ${b?`
      <div class="mock-mode-tabs" role="tablist" aria-label="Секции симулятора собеседования"><button type="button" role="tab" aria-selected="${c==="hr"?"true":"false"}" class="mock-mode-btn ${c==="hr"?"active":""}" data-mock-tab="hr">
          <span>Техсобес</span>
        </button><button type="button" role="tab" aria-selected="${c==="live"?"true":"false"}" class="mock-mode-btn ${c==="live"?"active":""}" data-mock-tab="live">
          <span>Live-Coding</span>
        </button><button type="button" role="tab" aria-selected="${c==="star"?"true":"false"}" class="mock-mode-btn ${c==="star"?"active":""}" data-mock-tab="star">
          <span>STAR</span>
        </button></div>`:""}<div class="srs-header-progress-track" title="${i($.title)}"><div class="srs-header-progress-fill-echelon" style="width:${h}%;background:${$.bg};box-shadow:${h>0?$.boxShadow:"none"};"></div></div>
    </header>
  `}function Tt(){if(!z.showEventEditor)return"";let t=F();return`
    <div class="mock-glass-box s-tpv-8"><div class="u-row-between u-mb-12">
        <span class="s-tpv-7">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost s-tpv-6" data-toggle-inline-event-editor="true">✕ Свернуть</button></div>
      <div class="s-tpv-5"><div>
          <label class="u-field-label">Компания:</label><input type="text" id="hr-inline-company" value="${i(t?t.company:"Целевая компания")}" class="code-editor u-field-input">
        </div><div><label class="u-field-label">Вакансия / Позиция:</label><input type="text" id="hr-inline-title" value="${i(t?t.title:"Junior Python-разработчик")}" class="code-editor u-field-input">
        </div><div><label class="u-field-label">Тип интервью:</label><select id="hr-inline-type" class="code-editor u-field-input">
            <option value="hr" ${!t||t.type==="hr"?"selected":""}>HR-скрининг (Первичное)</option><option value="tech" ${t&&t.type==="tech"?"selected":""}>Технический скрининг (Эшелон 1)</option></select>
        </div><div><label class="u-field-label">Дата и время:</label><input type="datetime-local" id="hr-inline-datetime" value="${dt(t?t.date:Date.now()+48*3600*1e3)}" class="code-editor u-field-input">
        </div></div>
      <div class="u-row-between u-wrap u-gap-10"><div class="s-tpv-4">
          <span class="u-fs-74 u-muted">Пресет:</span>
          <button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="24">+24ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="48">+48ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="72">+72ч</button><button type="button" class="btn btn-ghost u-btn-pill-sm" data-hr-preset-hours="168">+7 дней</button></div>
        <div class="s-tpv-3"><button type="button" class="btn btn-ghost s-tpv-2" data-toggle-inline-event-editor="true">Отмена</button><button type="button" class="btn btn-primary dominant-btn s-tpv-1" data-save-inline-event="true">Сохранить</button></div>
      </div></div>
  `}function ss(){return""}function xt(t,s,e){let n=[],l=Number(t)||0,u=Number(s)||0,p=Number(e)||0;if(l>0){let r=S(l,"конспект","конспекта","конспектов");n.push(l===1?"Конспект":`${l} ${r}`)}if(u>0){let r=S(u,"карточка","карточки","карточек");n.push(`${u} ${r}`)}if(p>0){let r=S(p,"задача","задачи","задач");n.push(`${p} ${r}`)}return n.join(" · ")}function _t(t){return(Array.isArray(t)?t:[]).map(e=>{let n=["pro-chapter-box","route-stage-card",e.extraCls||"",e.isActive?"pro-chapter-box--active":"",e.isDone?"pro-chapter-box--completed":"","is-open"].filter(Boolean).join(" "),u=(Array.isArray(e.rows)?e.rows:[]).map((a,$)=>{let h=a.isDone?"pro-lesson-row--completed":a.isActive?"pro-lesson-row--active":"pro-lesson-row--unlocked",c=ft($+1,{isDone:a.isDone,isActive:a.isActive,doneLabel:a.doneLabel||"Пройдено",activeLabel:a.activeLabel||"Текущий шаг",unlockedLabel:a.unlockedLabel||"Шаг"}),b=a.isDone?"pro-stat-chip--done":a.hasPartial?"pro-stat-chip--partial":"",f=a.attrs||"",M=!!a.subtitleHTML,y=a.chipTitle?` title="${i(a.chipTitle)}"`:"",k=Array.isArray(a.subitems)&&a.subitems.length>0?yt(a.subitems):"";return`
        <div class="route-unit-group"><div class="pro-lesson-row ${h} ti-touch-btn" ${f} role="button" tabindex="0">
            <div class="pro-lesson-status-icon">${c}</div><div class="pro-lesson-info"><div class="pro-lesson-title">
                ${i(a.title)}</div>${M?`<div class="pro-lesson-meta-sub">${a.subtitleHTML}</div>`:""}</div><div class="pro-lesson-tail">${a.chipText?`<span class="pro-stat-chip ${b}"${y}>${i(a.chipText)}</span>`:""}</div></div>
          ${k}</div>
      `}).join(""),p=e.isDone?100:Math.max(0,Math.min(100,Number(e.pct)||0)),r=p>0?`${p}%`:"",m=`<div class="route-stage-card__edge-bar" aria-hidden="true">${p>0?`${J("route-stage-card__edge-fill",p)}`:""}</div>`,o=e.subtitle||e.goal||"",g=e.eyebrowLabel||`Этап ${String(e.stepNum)}`;return`
      <div class="${n}"><div class="route-stage-card__header">
          <div class="route-stage-card__head"><span class="route-stage-card__eyebrow">${e.isActive?'<span class="route-stage-card__dot" aria-hidden="true"></span>':""}${e.isDone?tt.checkSm:""}${i(g)}</span>
            <span class="route-stage-card__right">
              ${r?`<span class="route-stage-card__stat">${i(r)}</span>`:""}
            </span>
          </div><div class="route-stage-card__title">${i(e.title)}</div>${o?`<div class="route-stage-card__sub" title="${i(e.goal||o)}">${i(o)}</div>`:""}</div>${m}<div class="pro-lesson-list">${u}
          ${e.extraHTML||""}</div></div>
    `}).join("")}function St(t){let s=_t(t&&t.chapters),e=t&&t.footer?t.footer:null,n=e?`
    <div class="pro-chapter-box route-stage-card ti-flat-stage--all-cards ti-touch-btn" ${e.ctaAttrs||""} role="button" tabindex="0"><div class="route-stage-card__header">
        <div class="route-stage-card__head u-mb-4"><span class="route-stage-card__eyebrow">Следующий шаг</span>
          <span class="route-stage-card__stat"><span>${i(e.ctaLabel)}</span><span aria-hidden="true">›</span></span>
        </div><div class="route-stage-card__title u-fs-96">${i(e.title)}</div>${e.subtitle?`<div class="route-stage-card__sub" title="${i(e.subtitle)}">${i(e.subtitle)}</div>`:""}</div></div>
  `:"";return`
    <div class="hr-path-zen-container">${t.topExtraHTML||""}
      ${s}
      ${n}</div>
  `}function Mt(t){let s=String(t&&t.title||"").trim(),e=t&&t.subtitle?String(t.subtitle).trim():"",n=s.match(/^(.*?)\s*\(([^)]+)\)\s*$/);if(n){let m=n[2].split(/\s*\+\s*/).map(o=>o.trim().replace(/^python-backend-academy$/i,"Academy")).filter(Boolean);return{mainTitle:n[1].trim(),subTitle:e||m.join(" · ")}}let l=s,u=l.match(/^(.*?)\s+на домене\s+(.+)$/i);u&&(l=u[1].trim());let p=l.match(/^(.*?)\s+в задачах\s+(.+)$/i);p&&(l=p[1].trim());let r=l.match(/^(.*?)\s+для\s+(.+)$/i);return r&&(l=r[1].trim()),{mainTitle:l,subTitle:e}}function wt(t,s,e,n,l,u,p){let r=st(t.id),m=r.filter(v=>l[v.id]===!0).length,o=!!u[t.id],g=V(t),a=Array.isArray(U[t.id])?U[t.id]:[],$=a.length,h=a.filter(v=>R(v)).length,c=!!p[t.id]||o&&r.length>0&&m===r.length&&($===0||h===$),b=s===e&&!c,f=Mt(t),M=f.subTitle||String(t.goal||"").trim(),y=f.subTitle?f.subTitle:M.replace(/^(Уверенно писать|Связывать|Решать|Понимать|Уметь)\s+/i,"").trim(),x=y?y.charAt(0).toUpperCase()+y.slice(1):"",k=[],d=null;g.forEach((v,w)=>{v.type==="theory"?(d={theoryIdx:v.theoryIdx,title:v.title||`Тема ${k.length+1}`,theoryStepIdx:w,cardSteps:[],taskSteps:[]},k.push(d)):v.type==="card"&&d?d.cardSteps.push({step:v,sIdx:w}):v.type==="ide_task"&&d&&d.taskSteps.push({step:v,sIdx:w})});let T=Math.max(1,k.length),B=o?T:k.filter(v=>!!(n.readSteps&&n.readSteps[`${t.id}:theory:${v.theoryIdx}`])).length,C=T+r.length+$,it=B+m+h,I=!1,ot=k.map(v=>{let w=o||!!(n.readSteps&&n.readSteps[`${t.id}:theory:${v.theoryIdx}`]),H=v.cardSteps.length,Z=v.cardSteps.filter(_=>l[_.step.card.id]===!0).length,P=H===0||Z===H,rt=v.taskSteps.length,mt=v.taskSteps.filter(_=>R(_.step.task.id)).length,Q=1+(H>0?1:0)+rt,X=(w?1:0)+(H>0&&P?1:0)+mt,G=X>=Q,j=b&&!G&&!I;j&&(I=!0);let Y=`data-ti-start-lesson="${t.id}" data-ti-step-idx="${v.theoryStepIdx}"`;if(w){let _=v.cardSteps.find(D=>l[D.step.card.id]!==!0);if(_)Y=`data-ti-start-lesson="${t.id}" data-ti-step-idx="${_.sIdx}"`;else{let D=v.taskSteps.find(O=>!R(O.step.task.id));D&&(Y=`data-ti-start-lesson="${t.id}" data-ti-task-id="${D.step.task.id}"`)}}let W=[{title:"Конспект",status:w?"готово":"",state:w?"done":j?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-step-idx="${v.theoryStepIdx}"`}],K=!1;if(H>0){let _=j&&w&&!P&&!K;_&&(K=!0),W.push({title:`Карточки (${H})`,status:P?"готово":Z>0?`${Z}/${H}`:"",state:P?"done":_?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-step-idx="${v.cardSteps[0].sIdx}"`})}v.taskSteps.forEach(_=>{let D=_.step.task,O=R(D.id),ct=j&&w&&P&&!O&&!K;ct&&(K=!0),W.push({title:String(D.title||"Задача").replace(/^\d+\.\s*/,"").trim(),status:O?"решена":"",state:O?"done":ct?"next":"todo",isExam:!1,attrs:`data-ti-start-lesson="${t.id}" data-ti-task-id="${D.id}"`})});let lt=G?100:Q>0?Math.round(X/Q*100):0;return{title:v.title,subtitleHTML:i(xt(1,H,rt)),chipText:lt>0?`${lt}%`:"",isDone:G,isActive:j,hasPartial:X>0&&!G,attrs:Y,subitems:W.length>=2?W:null}});return t.id==="project_defense"&&ot.push({title:"Практика защиты (STAR)",subtitleHTML:i("Кейсы по проектам и сложные вопросы"),chipText:"",isDone:c,isActive:b&&!I,hasPartial:!1,attrs:'data-mock-tab="star"',subitems:null}),{stepNum:t.stepNum,title:f.mainTitle,subtitle:k.slice(0,3).map(v=>v.title).filter(Boolean).join(" · ")||x,goal:x,pct:c?100:C>0?Math.round(it/C*100):0,isDone:c,isActive:b,rows:ot}}function es(){let t=L||q(),s=t.knownCards||{},e=t.readNotes||{},n=t.completedStages||{},l=at(),u=-1;N.forEach((r,m)=>{let o=st(r.id),g=o.filter(c=>s[c.id]===!0).length,a=Array.isArray(U[r.id])?U[r.id]:[],$=a.length===0||a.every(c=>R(c));!(n[r.id]||e[r.id]&&o.length>0&&g===o.length&&$)&&u===-1&&(u=m)}),u===-1&&(u=Math.max(0,N.length-1));let p=N.map((r,m)=>wt(r,m,u,t,s,e,n));return St({topExtraHTML:`${Tt()}${vt(t,l)}`,chapters:p})}export{Rt as a,Bt as b,gt as c,Pt as d,$t as e,ts as f,Tt as g,ss as h,_t as i,St as j,Mt as k,es as l};
