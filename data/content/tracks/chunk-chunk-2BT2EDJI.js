import{D as Z,E as z,F as Me,G,H as we,b as Y,i as J,j as X,l as $e,q as xe,r as ye,v as Ce,x as Te}from"./chunk-chunk-X2BRFCNT.js";import{b as N}from"./chunk-chunk-7HDADVJL.js";import{Ae as j,Cf as _,E as U,Fa as e,Ja as n,Lf as L,Mc as ue,Mf as K,Nb as V,Of as Q,Qb as ce,Qc as pe,Sb as ie,Tb as W,Tc as he,Td as fe,Ud as ge,Va as R,Xb as de,Zb as A,Zc as me,_b as M,ac as le,ce as ve,dd as be,f as T,fa as $,fe as ke,j as re,je as B,ke as Ie,m as y,o as S,r as O,xe as E,yb as ae,yf as Se}from"./chunk-chunk-NHPFTHIF.js";function Ae(t,s){let r=Se("notes"),d=r?r.href:"#/path",a=r?r.nextLabel:"К следующему уроку на Пути";return`
    <div class="container cards-hub-container u-note-shell">
      ${t}
      <div class="card srs-empty-glow-card srs-zen-rest-screen c-zen-rest-card">
        <div class="c-zen-spark">✨</div>
        <div class="c-zen-pill-tag">Точечный разбор ошибок</div>
        <h2 class="nsh-empty-title">Параграфов на разбор ошибок нет</h2>
        <p class="nsh-empty-desc">
          Конспекты не повторяются целиком по таймеру – сюда автоматически попадают только конкретные параграфы по ошибкам в карточках или задачах.
        </p>
        <div class="u-flex u-gap-10 u-justify-center u-mb-24 u-wrap">
          <span class="cocoon-pill">📖 Прочитано: <b>${s.totalRead||0} консп.</b></span>
          <span class="cocoon-pill">🔥 Стрик: <b>${$.streak||1} дн</b></span>
        </div>
        <div class="u-row-center u-gap-12 u-wrap">
          <a href="${d}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta nsh-link-cap">${y(a)}</a>
          <a href="#/srs" class="btn btn-ghost srs-notes-btn nsh-link-primary">К плану на день</a>
        </div>
      </div>
    </div>`}function Be(t,s){let{isCompleted:r,hasMoreChunks:d,isLastStep:a,isFocusedNoteMode:i,nextFocusStepIdx:c,sIdx:l,isFullMode:p,curChunkIdx:m,totalChunks:b}=s;if(r)return`
      <div class="finish-rating-panel nsh-narrow-col">
        <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
          <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-srs-note-reset="${t.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Сложно</span>
          </button>
          <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-srs-note-pass="${t.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Нормально</span>
          </button>
          <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-srs-note-easy="${t.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Легко</span>
          </button>
        </div>
      </div>
    `;let o='data-srs-note-finish="1"',I="Дальше";return d?o='data-srs-note-chunk-more="1"':a||(o=`data-srs-note-next-step="${i?c:l+1}"`,I=i?"К следующему параграфу":"Следующий шаг"),`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${p?"":ye({id:"srs-note-quanta-beads",ariaLabel:`Часть ${m+1} из ${b}`,beadsHTML:Ce(m,b)})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${o}>
        <span>${I}</span>
      </button>
    </div>
  `}function Ee(t,s,r,d,a,i){let c=r.length>0?r:[0],l=Math.max(1,c.length),p=Math.min(Math.max(0,d),l-1),m=0,b=l;l>8&&(m=Math.max(0,Math.min(p-3,l-7)),b=m+7);let o=t&&t.noteId?t.noteId:e.forcedNoteId||"note",I=[];for(let v=m;v<b;v++){let u=c[v],h="dot-jewel",g=!!(e.reviewedNoteSteps&&e.reviewedNoteSteps[`${o}:${u}`]||!i&&$.completedNoteSteps&&$.completedNoteSteps[`${o}:${u}`]||v<p);h+=g?" done bead-done rating-easy":" future bead-future",u===a&&(h+=" active bead-active-leading"),l>8&&(v===m&&m>0||v===b-1&&b<l)&&(h+=" dot-jewel--edge");let f=s[u]||{},k=(f.pureTitle||f.title||"Шаг "+(u+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/`([^`]*)`/g,"$1").replace(/\$([^$]*)\$/g,"$1").trim();I.push(`<span class="${h}" data-srs-note-step="${u}" role="button" tabindex="0" title="${y(k)}"></span>`)}return`
    <div class="srs-deck-beads-bar srs-beads-pure-floating nsh-center-stack">
      <div class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${I.join("")}
      </div>
    </div>
  `}function je(t,s){return`<div class="note-review-body nsh-prose-copy">${t.map((d,a)=>{let i=(d.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),c=J(d.html||""),l=X(i);l&&(c=c.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i,(m,b)=>{let o=X(b);return o&&(o===l||o.includes(l)||l.includes(o)||Math.min(o.length,l.length)>=4&&o.slice(0,15)===l.slice(0,15))?"":m}).trim());let p=Array.isArray(s.focusSteps)&&s.focusSteps.includes(a);return`
        <div class="${p?"ide-note-focus-step ":""}c-note-step-block${a<t.length-1?" c-note-step-block--sep":""}">
          ${i?`<h4 class="nsh-sub-heading">${Y(i.replace(/^[✦✧★\s]+/g,"").replace(/[✦✧★]/g,"").trim())}${p?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</h4>`:""}
          <div class="lesson-theory nsh-prose-text">${c}</div>
        </div>`}).join("")}</div>`}function _e(t,s,r,d){let{hasFocusTarget:a,isFocusedNoteMode:i,sIdx:c,steps:l,activeStepIndices:p,activePos:m,forcedId:b}=d,o=be(t.noteId).skill,I=o&&o.title||s.split(/[:·•-]/)[0]||s,v=I.replace(/^К-\d+\s*[:·•-]/i,"").replace(/^(?:🗺️|⚙️|[🐍🚀🌐📊])+\s*/u,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),u=o?le.find(D=>D.id===o.unitId)||(o.unitId?{id:o.unitId,title:o.unitTitle||o.title}:null):null,h=u&&(u.title||u.name)||o&&(o.unitTitle||o.title)||I,g=ie(u?u.id:null,h)||v,f=`Эшелон ${o?fe(o.id):u&&u.tier?u.tier:1}`,k='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',w=r.reason==="task"?"после ошибки в задаче":r.reason==="card"?r.failedCardsCount>1?"после ошибок в карточках":"после ошибки в карточке":r.reason==="mixed"?"после ошибок в карточках и задачах":r.reason==="forced_card"?"по текущей карточке":"целевой параграф",x=a?`
      <div class="srs-note-focus-strip nsh-tools-row" data-srs-focus-mode="${i?"paragraph":"full"}">
        <span class="ide-note-focus-badge nsh-flush-left">
          ${i?`Параграф ${c+1} из ${l.length}${p.length>1?` · ${m+1} из ${p.length}`:""} · ${w}`:"Весь конспект · нужный параграф отмечен ниже"}
        </span>
        <button type="button" class="btn btn-ghost srs-note-toggle-scope-btn c-note-scope-btn" data-srs-note-toggle-full>
          ${i?"Весь конспект":"Только нужный параграф"}
        </button>
      </div>`:"";return`
    <div class="srs-note-top-row nsh-top-bar">
      <nav class="srs-note-breadcrumbs nsh-crumb-bar" aria-label="Путь конспекта">
        <a href="#/path" class="srs-breadcrumb-track nsh-crumb-pill" title="К юнитам">${k}<span>${y(f)}</span></a>
        <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
        ${g&&g!==s?`<a href="#/path" class="srs-breadcrumb-topic nsh-crumb-ink" title="К юнитам: ${y(g)}">${y(g)}</a><span class="srs-breadcrumb-sep u-crumb-sep">/</span>`:""}
        <span class="srs-breadcrumb-skill nsh-crumb-emerald" title="${y(s)}">${y(s.split(/[:·•–—]/)[0].trim()||s)}</span>
      </nav>
      ${b?'<div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0"><button type="button" class="btn btn-ghost srs-return-to-card-btn c-note-return-btn" data-srs-exit-force-note title="Вернуться к текущей карточке">← К карточке</button></div>':""}
    </div>
    ${x}`}function Le(t){let s=t||B(),r=j(),d=(s.dueNotes||[]).filter(P=>P&&ve(P.noteId)),a=e.forcedNoteId&&A[e.forcedNoteId]?e.forcedNoteId:null,i=a?[Object.assign({},ke(a)||{noteId:a,step:0,interval:1,nextInterval:3,jumpInterval:7,isDue:!0},{title:(A[a].title||a).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),noteObj:A[a]})]:d,c=i.length;typeof e.notePos!="number"&&(e.notePos=0);let l=a?0:Math.min(e.notePos,Math.max(0,c-1)),p=c>0&&l<c?i[l]:null,m=!!e.noteFullMode,b=p&&p.noteObj?p.noteObj:{},o=p&&p.title?p.title:"Конспект теории",I=p?Ie(p,b,m,a):{steps:b.steps&&b.steps.length>0?b.steps:[{title:o,html:"<p>Конспект готов к повторению.</p>"}],remCtx:{focusSteps:[],errorRatio:0,deckSize:0,reason:""},hasFocusTarget:!1,isFocusedNoteMode:!1,activeStepIndices:[0],sIdx:0,activePos:0,prevStepIdx:-1,nextStepIdx:-1,isLastStep:!0},v=p?U[Math.min(p.step||0,U.length-1)]||1:null,u=String(L("notes",r.dueTodayCardsCount||0,s.dueCount||0,{current:l,total:c,isForced:!!a,intervalDays:v,isFullMode:m,hasFocusTarget:I.hasFocusTarget}));if(c===0||l>=c)return Ae(u,s);let{steps:h,remCtx:g,hasFocusTarget:C,isFocusedNoteMode:f,activeStepIndices:k}=I,w=a&&e.forcedCardKey?`${a}:${e.forcedCardKey}`:p.noteId;f&&(e._autoFocusedNoteId!==w||k.indexOf(Number(e.noteStepIdx))===-1)&&(e._autoFocusedNoteId=w,e.noteStepIdx=k[0],e.noteChunkIdx=0,e.noteCompleted=!1);let x=f?k.indexOf(Number(e.noteStepIdx))!==-1?Number(e.noteStepIdx):k[0]:Math.min(Math.max(0,Number(e.noteStepIdx)||0),h.length-1),D=h[x]||h[0],H=Math.max(0,k.indexOf(x)),ee=H+1<k.length?k[H+1]:-1,te=(D.title||"Шаг "+(x+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/[✦✧★]/g,"").trim().replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),se=$e(D,te),q=Math.max(1,se.length),F=Math.min(Math.max(0,Number(e.noteChunkIdx)||0),q-1),Ne=F+1<q,ne=f?ee<0:x+1>=h.length,De=m||!!e.noteCompleted&&ne,He=Be(p,{isCompleted:De,hasMoreChunks:Ne,isLastStep:ne,isFocusedNoteMode:f,nextFocusStepIdx:ee,sIdx:x,isFullMode:m,curChunkIdx:F,totalChunks:q}),Fe=(m?o:te||o).trim(),Pe=`<span class="nsh-title-strong">${Y(Fe)}</span>`,Oe=_e(p,o,g,{hasFocusTarget:C,isFocusedNoteMode:f,sIdx:x,steps:h,activeStepIndices:k,activePos:H,forcedId:a}),Re=m?je(h,g):`
      <div class="scroll-feed feed-container nsh-card-col" id="srs-note-feed">
        ${se.slice(0,F+1).map((P,oe)=>`<div class="feed-chunk ${oe<F?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${oe}">${J(P||"")}</div>`).join("")}
      </div>`;return`
  <div class="container srs-notes-container u-mw-760 u-mx-auto u-w-full u-box">
    ${u}
    ${m?"":Ee(p,h,k,H,x,f)}
    <main class="srs-card-stage u-stage-shell">
      <div class="srs-note-card">
        ${Oe}
        <h2 class="srs-note-step-title nsh-block-gap">${Pe}</h2>
        <div class="note-canvas-body nsh-prose-body" id="srs-note-text">${Re}</div>
      </div>
    </main>
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${He}
    </footer>
  </div>`}function Ke(t,s,r){if(e.completed){let o=E();o.length>0&&(e.completed=!1,e.dueQueue=o,e.duePos=0,e.reviewedDueIndices={},e.sprintStartPos=-Math.max(0,Math.min(14,Number(e.sprintStep)||0)))}else(!Array.isArray(e.dueQueue)||e.dueQueue.length===0)&&(e.dueQueue=E(),e.duePos=0);let d=e.dueQueue.length,a=Math.min(e.duePos||0,Math.max(0,d-1));if(!e.completed&&e.sprintFinished){let o=Math.max(0,d-a);return Z(e.sprintPhase==="zen",(Number(e.sprintNum)||2)-1,o,"В очереди",o,r.dueCount||0)}if(e.completed||d===0||e.duePos>=d){let o=$.reviewedDecks&&$.reviewedDecks.length>0||Object.keys($.cardSrs||{}).length>0||Object.keys($.cardRatings||{}).some(x=>Number($.cardRatings[x])>0);if(!!(e.completed||e.duePos>=d&&d>0||d===0&&o))return e.completed=!0,we(s,r);let v=e.deckId||t.allDeckIds[0]||"1.1.1",u=M[v]||{title:"Основы Python",cards:[]},h=u.cards||[],g=Math.max(0,Math.min(e.cardIdx||0,Math.max(0,h.length-1))),C=h[g]||{q:"Карточка загружается...",a:"Ответ загружается..."},f=v+":"+g,k=!!e.flipped,w=!k&&(e.rescueCardKey===f||_(f));return O`
      <div class="container cards-hub-container u-mw-700 u-mx-auto">
        ${S(L("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
        ${S(Q(K(u.title||v),h.length,g,G(v,h),"data-hub-goto-card",t.echelonOpts,t.unitOpts,t.deckOpts))}
        ${S(z(f,g,h.length,C,k,w))}
      </div>`}let i=e.dueQueue&&e.dueQueue[a]||null;if(!i&&(e.dueQueue=E(),e.duePos=0,i=e.dueQueue&&e.dueQueue[0]||null,!i))return e.completed=!0,ze();let c=i.deckId||"",l=M[c]||{title:c,cards:[]},p=(l.cards||[])[i.cardIdx]||{q:"Карточка загружается...",a:"Ответ загружается..."},m=c+":"+i.cardIdx,b=!e.flipped&&(e.rescueCardKey===m||_(m));return O`
    <div class="container cards-hub-container u-mw-700 u-mx-auto">
      ${S(L("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
      ${S(Q(K(l.title||i.deckId),d,a,e.dueQueue||[],"data-hub-goto-due",t.echelonOpts,t.unitOpts,t.deckOpts))}
      ${S(z(m,a,d,p,!!e.flipped,b))}
    </div>`}function Qe(t,s,r,d){let a=Object.keys(M),i=M[e.deckId],c=i.cards||[],l=Math.min(e.cardIdx,Math.max(0,c.length-1)),p=c[l]||{q:"",a:""},m=e.deckId+":"+l,b=(ce[i.id]||[])[0]||de[0],o=K(i.title||e.deckId),I=t.filteredDecks.map(u=>{let h=M[u],g=$.reviewedDecks.includes(u),C=(h.title||u).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim(),f=(h.cards||[]).length;return`<option value="${y(u)}" ${u===e.deckId?"selected":""}>${g?"✓ ":""}${y(C)} · ${f} ${W(f,"карточка","карточки","карточек")}</option>`}).join("");if(!e.completed&&e.sprintFinished&&c.length>0)return S(Z(e.sprintPhase==="zen",(Number(e.sprintNum)||2)-1,Math.max(0,c.length-l),"Осталось в колоде",s.dueTodayCardsCount||0,r.dueCount||0));if(e.completed&&c.length>0){let u=t.filteredDecks.indexOf(e.deckId),h=u>=0&&u+1<t.filteredDecks.length?t.filteredDecks[u+1]:null,g=h?M[h]:null,C=g?(g.title||h).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():"",f=s.dueTodayCardsCount>0?`<button type="button" class="btn btn-burgundy chm-pill-bold" data-hub-review-due title="Запустить повторение карточек, запланированных на сегодня">🔥 Повторить на сегодня (<b>${s.dueTodayCardsCount}</b>)</button>`:'<button type="button" class="btn btn-ghost u-pad-sm u-fs-78" data-hub-review-due title="Вернуться к суточной очереди повторения">⚡ Суточная очередь</button>',k=$.reviewedDecks.length>0?`<span class="cocoon-pill u-fs-78">Изучено: <b>${$.reviewedDecks.length} / ${a.length}</b></span>`:'<span class="cocoon-pill u-fs-78">🌱 <b>0 изучено</b> · Старт повторения</span>';return`
      <div class="container cards-hub-container chm-wrap-lg">
        ${xe()}${d}
        <div class="cards-hub-header chm-head-row">
          <div>
            <span class="sr-only">Интервальное повторение карточек</span>
            <h1 class="chm-page-title">🎉 Колода изучена!</h1>
            <div class="chm-sub-note">Тема: <span class="chm-amber-text">${o}</span></div>
          </div>
          <div class="cards-hub-header-actions chm-tools-row">
            ${f}${k}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tight" data-hub-cheatsheet title="Открыть инженерный справочник">💡 Шпаргалка</a>
            ${b?`<a href="#${b.routePrefix}/skill/${b.id}" class="btn btn-ghost u-btn-sm-tight">💻 К практике темы</a>`:""}
            <a href="#/" class="btn btn-ghost chm-link-sm" title="Вернуться к карте обучения">🗺️ На Путь</a>
          </div>
        </div>
        <div class="cards-hub-controls">
          <div class="cards-hub-subfilters">
            <select id="cards-echelon-filter" class="srs-deck-filter-select u-btn-auto-sm">${t.echelonOpts}</select>
            <select id="cards-unit-select" class="srs-deck-filter-select u-btn-auto-sm">${t.unitOpts}</select>
          </div>
          <select id="cards-deck-select" class="srs-deck-filter-select chm-chip-btn">${I}</select>
        </div>
        <div class="panel srs-zen-rest-screen chm-empty-card">
          <div class="chm-hero-emoji">🏆</div>
          <h2 class="chm-title-gap">Все ${c.length} ${W(c.length,"карточка","карточки","карточек")} колоды «${o}» успешно пройдены!</h2>
          <p class="meta chm-empty-desc">Колода успешно добавлена в интервальное повторение. Теперь закрепите теорию практическим написанием кода в тренажёре или переходите к следующей теме.</p>
          <div class="chm-actions-center">
            ${b?`<a href="#${b.routePrefix}/skill/${b.id}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta chm-narrow-cap">💻 Перейти к практике темы</a>`:""}
            ${h?`<button class="btn btn-clay btn-lg u-radius-12" data-hub-next-deck="${h}">Следующая колода: ${C}</button>`:""}
            <button class="btn btn-ghost btn-lg u-radius-12" data-hub-restart-deck>🔄 Повторить колоду сначала</button>
          </div>
        </div>
      </div>`}let v=!e.flipped&&(e.rescueCardKey===m||_(m));return O`
    <div class="container cards-hub-container chm-wrap-md">
      ${S(L("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
      ${S(Q(o,c.length,l,G(e.deckId,c),"data-hub-goto-card",t.echelonOpts,t.unitOpts,I))}
      ${S(z(m,l,c.length,p,!!e.flipped,v))}
    </div>`}function ze(){let t=ae();e.savedDate!==t&&Object.assign(e,{savedDate:t,completed:!1,dueQueue:[],duePos:0,reviewedDueIndices:{},reviewedCardIndices:{},reviewedNoteSteps:{},sprintNum:1,hubDoneToday:0,sprintStep:0,sprintStartPos:0,sprintFinished:!1,sprintPhase:null,flipped:!1,rescueCardKey:null});let s=B(),r=j();if(e.hubTab==="notes")return S(Le(s));let d=Me();e.dueMode!==!1&&(e.dueMode=!0);let a=Te("cards",r.dueTodayCardsCount||0,s.dueCount||0);return e.dueMode?S(Ke(d,r,s)):S(Qe(d,r,s,a))}function qe(){if(n.echelonFilter&&n.echelonFilter!=="auto")return n.echelonFilter==="all"?"all":pe(n.echelonFilter);let t=ue();for(let s=0;s<t.length;s++){let r=he(t[s]);if(!r.isInDevelopment&&r.pct<60)return r.id}return me()}function Tt(){let t=qe();if(t==="all")return R;let s=R.filter(r=>ge(r.id)===t);return s.length>0?s:R}function Mt(){N(),n.running?(n.running=!1,n.intervalId&&(clearInterval(n.intervalId),n.intervalId=null)):(n.running=!0,n.intervalId=setInterval(function(){if(n.secondsLeft>0){n.secondsLeft--;let t=n.secondsLeft<=600,s=n.secondsLeft<=180,r=s?"#ef4444":t?"#d97706":"var(--moss)",d=document.getElementById("mock-timer-display");d&&(d.textContent=V(n.secondsLeft),d.style.color=r);let a=document.querySelector(".mock-timer-ring-wrap");a&&(a.classList.toggle("mock-timer--warn",t&&!s),a.classList.toggle("mock-timer--danger",s));let i=document.getElementById("mock-timer-ring-fg");if(i){let p=138.2*(1-n.secondsLeft/1200);i.setAttribute("stroke-dashoffset",String(p.toFixed(1))),i.setAttribute("stroke",r)}}else n.intervalId!==null&&clearInterval(n.intervalId),n.intervalId=null,n.running=!1,T()},1e3)),T()}function wt(){N(),n.running=!1,n.intervalId&&(clearInterval(n.intervalId),n.intervalId=null),n.secondsLeft=1200,T()}function Lt(){N(),n.pitchRunning?(n.pitchRunning=!1,n.pitchIntervalId&&(clearInterval(n.pitchIntervalId),n.pitchIntervalId=null)):(n.pitchRunning=!0,n.pitchIntervalId=setInterval(function(){if(n.pitchSecondsLeft>0){n.pitchSecondsLeft--;let t=document.getElementById("star-pitch-display");t&&(t.textContent=V(n.pitchSecondsLeft))}else n.pitchIntervalId!==null&&clearInterval(n.pitchIntervalId),n.pitchIntervalId=null,n.pitchRunning=!1,T()},1e3)),T()}function Nt(){N(),n.pitchRunning=!1,n.pitchIntervalId&&(clearInterval(n.pitchIntervalId),n.pitchIntervalId=null),n.pitchSecondsLeft=120,T()}function Dt(t,s,r,d){let a=/(^|[\s,.!?;:«"([])(я|мной|мною|лично|самостоятельно|реализовал[аи]?|настроил[аи]?|проверил[аи]?|провел[аи]?|выявил[аи]?|локализовал[аи]?|устранил[аи]?|заменил[аи]?|написал[аи]?|добавил[аи]?|оптимизировал[аи]?|внедрил[аи]?|исправил[аи]?|проанализировал[аи]?|спроектировал[аи]?|переписал[аи]?|развернул[аи]?|замерил[аи]?|покрыл[аи]?|изолировал[аи]?|выделил[аи]?|сократил[аи]?|ускорил[аи]?|диагностировал[аи]?|автоматизировал[аи]?)(?=$|[\s,.!?;:»")\]])/i,i=[{ok:String(t||"").trim().length>=25,label:"Situation: описан конкретный технический контекст системы и масштаб"},{ok:String(s||"").trim().length>=20,label:"Task: чётко сформулирована инженерная цель и ограничения (SLA / срок / ресурсы)"},{ok:String(r||"").trim().length>=35&&a.test(String(r||"")),label:"Action: фокус на твоих личных инженерных действиях («я диагностировал / внедрил»), а не размытом «мы»"},{ok:String(d||"").trim().length>=25&&/(\d+|%|мс|ms|сек|раз|x|нуля|0)/i.test(String(d||"")),label:"Result: результат оцифрован измеримыми метриками (время ответа, % покрытия, число ошибок)"}],c=i.filter(l=>l.ok).length;return{score:c,total:i.length,checks:i,passed:c>=3}}re(N);export{Le as a,ze as b,qe as c,Tt as d,Mt as e,wt as f,Lt as g,Nt as h,Dt as i};
