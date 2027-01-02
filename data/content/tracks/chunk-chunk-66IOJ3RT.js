import{b as D}from"./chunk-chunk-375NK3YG.js";import{D as Z,E as z,F as Le,G,H as Ne,b as Y,i as J,j as X,l as Ce,q as ye,r as Te,v as Me,x as we}from"./chunk-chunk-XJTW5RDO.js";import{$d as E,$e as xe,Bb as A,Bc as fe,Cb as M,E as U,Eb as pe,Gd as Ie,Hc as ge,Jd as Se,Nd as B,Od as $e,_a as ce,ce as j,df as _,f as T,fa as $,j as ae,m as x,mf as N,na as e,nb as V,nf as K,o as S,oc as he,pf as Q,qa as n,qb as ie,r as R,sb as de,sc as me,ub as le,va as O,vb as W,vc as be,vd as ve,wd as ke,zb as ue}from"./chunk-chunk-MUAQCZXB.js";function Ee(t,s){let r=xe("notes"),i=r?r.href:"#/path",d=r?r.nextLabel:"К следующему уроку на Пути";return`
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
          <a href="${i}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta nsh-link-cap">${x(d)}</a>
          <a href="#/srs" class="btn btn-ghost srs-notes-btn nsh-link-primary">К плану на день</a>
        </div>
      </div>
    </div>`}function je(t,s){let{isCompleted:r,hasMoreChunks:i,isLastStep:d,isFocusedNoteMode:c,nextFocusStepIdx:a,sIdx:l,isFullMode:p,curChunkIdx:m,totalChunks:b}=s;if(r)return`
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
    `;let o='data-srs-note-finish="1"',I="Дальше";return i?o='data-srs-note-chunk-more="1"':d||(o=`data-srs-note-next-step="${c?a:l+1}"`,I=c?"К следующему параграфу":"Следующий шаг"),`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${p?"":Te({id:"srs-note-quanta-beads",ariaLabel:`Часть ${m+1} из ${b}`,beadsHTML:Me(m,b)})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${o}>
        <span>${I}</span>
      </button>
    </div>
  `}function _e(t,s,r,i,d,c){let a=r.length>0?r:[0],l=Math.max(1,a.length),p=Math.min(Math.max(0,i),l-1),m=0,b=l;l>8&&(m=Math.max(0,Math.min(p-3,l-7)),b=m+7);let o=t?.noteId?t.noteId:e.forcedNoteId||"note",I=[];for(let g=m;g<b;g++){let u=a[g],h="dot-jewel",v=!!(e.reviewedNoteSteps?.[`${o}:${u}`]||!c&&$.completedNoteSteps&&$.completedNoteSteps[`${o}:${u}`]||g<p);h+=v?" done bead-done rating-easy":" future bead-future",u===d&&(h+=" active bead-active-leading"),l>8&&(g===m&&m>0||g===b-1&&b<l)&&(h+=" dot-jewel--edge");let f=s[u]||{title:""},k=String(f.pureTitle||f.title||"Шаг "+(u+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/`([^`]*)`/g,"$1").replace(/\$([^$]*)\$/g,"$1").trim();I.push(`<span class="${h}" data-srs-note-step="${u}" role="button" tabindex="0" title="${x(k)}"></span>`)}return`
    <div class="srs-deck-beads-bar srs-beads-pure-floating nsh-center-stack">
      <div class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${I.join("")}
      </div>
    </div>
  `}function Ke(t,s){return`<div class="note-review-body nsh-prose-copy">${t.map((i,d)=>{let c=(i.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),a=J(i.html||""),l=X(c);l&&(a=a.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i,(m,b)=>{let o=X(b);return o&&(o===l||o.includes(l)||l.includes(o)||Math.min(o.length,l.length)>=4&&o.slice(0,15)===l.slice(0,15))?"":m}).trim());let p=Array.isArray(s.focusSteps)&&s.focusSteps.includes(d);return`
        <div class="${p?"ide-note-focus-step ":""}c-note-step-block${d<t.length-1?" c-note-step-block--sep":""}">
          ${c?`<h4 class="nsh-sub-heading">${Y(c.replace(/^[✦✧★\s]+/g,"").replace(/[✦✧★]/g,"").trim())}${p?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</h4>`:""}
          <div class="lesson-theory nsh-prose-text">${a}</div>
        </div>`}).join("")}</div>`}function Qe(t,s,r,i){let{hasFocusTarget:d,isFocusedNoteMode:c,sIdx:a,steps:l,activeStepIndices:p,activePos:m,forcedId:b}=i,o=ge(t.noteId).skill,I=o?.title||s.split(/[:·•-]/)[0]||s,g=I.replace(/^К-\d+\s*[:·•-]/i,"").replace(/^(?:🗺️|⚙️|[🐍🚀🌐📊])+\s*/u,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),u=o?pe.find(y=>y.id===o.unitId)||(o.unitId?{id:o.unitId,title:o.unitTitle||o.title,name:"",tier:1}:null):null,h=u&&(u.title||u.name)||o&&(o.unitTitle||o.title)||I,v=de(u?u.id:null,h)||g,f=`Эшелон ${o?ve(o.id):u?.tier?u.tier:1}`,k='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',w=r.reason==="task"?"после ошибки в задаче":r.reason==="card"?r.failedCardsCount>1?"после ошибок в карточках":"после ошибки в карточке":r.reason==="mixed"?"после ошибок в карточках и задачах":r.reason==="forced_card"?"по текущей карточке":"целевой параграф",L=d?`
      <div class="srs-note-focus-strip nsh-tools-row" data-srs-focus-mode="${c?"paragraph":"full"}">
        <span class="ide-note-focus-badge nsh-flush-left">
          ${c?`Параграф ${a+1} из ${l.length}${p.length>1?` · ${m+1} из ${p.length}`:""} · ${w}`:"Весь конспект · нужный параграф отмечен ниже"}
        </span>
        <button type="button" class="btn btn-ghost srs-note-toggle-scope-btn c-note-scope-btn" data-srs-note-toggle-full>
          ${c?"Весь конспект":"Только нужный параграф"}
        </button>
      </div>`:"";return`
    <div class="srs-note-top-row nsh-top-bar">
      <nav class="srs-note-breadcrumbs nsh-crumb-bar" aria-label="Путь конспекта">
        <a href="#/path" class="srs-breadcrumb-track nsh-crumb-pill" title="К юнитам">${k}<span>${x(f)}</span></a>
        <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
        ${v&&v!==s?`<a href="#/path" class="srs-breadcrumb-topic nsh-crumb-ink" title="К юнитам: ${x(v)}">${x(v)}</a><span class="srs-breadcrumb-sep u-crumb-sep">/</span>`:""}
        <span class="srs-breadcrumb-skill nsh-crumb-emerald" title="${x(s)}">${x(le(s)||s)}</span>
      </nav>
      ${b?'<div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0"><button type="button" class="btn btn-ghost srs-return-to-card-btn c-note-return-btn" data-srs-exit-force-note title="Вернуться к текущей карточке">← К карточке</button></div>':""}
    </div>
    ${L}`}function ze(t){let s=Se(t)||{noteId:t,step:0,interval:1,nextInterval:3,jumpInterval:7,dueDate:"",daysDiff:0,reviewCount:0,mastered:!1,isDue:!0};return Object.assign({},s,{title:(A[t].title||t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),noteObj:A[t]})}function De(t){let s=t||B(),r=j(),i=(s.dueNotes||[]).filter(P=>P&&Ie(P.noteId)),d=e.forcedNoteId&&A[e.forcedNoteId]?e.forcedNoteId:null,c=d?[ze(d)]:i,a=c.length;typeof e.notePos!="number"&&(e.notePos=0);let l=d?0:Math.min(e.notePos,Math.max(0,a-1)),p=a>0&&l<a?c[l]:null,m=!!e.noteFullMode,b=p?.noteObj||{title:"",steps:[]},o=p?.title?p.title:"Конспект теории",I=p?$e(p,b,m,d):{steps:b.steps&&b.steps.length>0?b.steps:[{title:o,html:"<p>Конспект готов к повторению.</p>"}],remCtx:{focusSteps:[],errorRatio:0,deckSize:0,reason:""},hasFocusTarget:!1,isFocusedNoteMode:!1,activeStepIndices:[0],sIdx:0,activePos:0,prevStepIdx:-1,nextStepIdx:-1,isLastStep:!0},g=p?U[Math.min(p.step||0,U.length-1)]||1:null,u=String(N("notes",r.dueTodayCardsCount||0,s.dueCount||0,{current:l,total:a,isForced:!!d,intervalDays:g,isFullMode:m,hasFocusTarget:I.hasFocusTarget}));if(a===0||l>=a||!p)return Ee(u,s);let{steps:h,remCtx:v,hasFocusTarget:C,isFocusedNoteMode:f,activeStepIndices:k}=I,w={failedTasksCount:0,failedCardsCount:0,partialCardsCount:0,...v},L=d&&e.forcedCardKey?`${d}:${e.forcedCardKey}`:p.noteId;f&&(e._autoFocusedNoteId!==L||k.indexOf(Number(e.noteStepIdx))===-1)&&(e._autoFocusedNoteId=L,e.noteStepIdx=k[0],e.noteChunkIdx=0,e.noteCompleted=!1);let y=f?k.indexOf(Number(e.noteStepIdx))!==-1?Number(e.noteStepIdx):k[0]:Math.min(Math.max(0,Number(e.noteStepIdx)||0),h.length-1),ee=h[y]||h[0],H=Math.max(0,k.indexOf(y)),te=H+1<k.length?k[H+1]:-1,se=(ee.title||"Шаг "+(y+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/[✦✧★]/g,"").trim().replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),ne=Ce(ee,se),q=Math.max(1,ne.length),F=Math.min(Math.max(0,Number(e.noteChunkIdx)||0),q-1),He=F+1<q,oe=f?te<0:y+1>=h.length,Fe=m||!!e.noteCompleted&&oe,Pe=je(p,{isCompleted:Fe,hasMoreChunks:He,isLastStep:oe,isFocusedNoteMode:f,nextFocusStepIdx:te,sIdx:y,isFullMode:m,curChunkIdx:F,totalChunks:q}),Re=(m?o:se||o).trim(),Oe=`<span class="nsh-title-strong">${Y(Re)}</span>`,Ae=Qe(p,o,w,{hasFocusTarget:C,isFocusedNoteMode:f,sIdx:y,steps:h,activeStepIndices:k,activePos:H,forcedId:d}),Be=m?Ke(h,w):`
      <div class="scroll-feed feed-container nsh-card-col" id="srs-note-feed">
        ${ne.slice(0,F+1).map((P,re)=>`<div class="feed-chunk ${re<F?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${re}">${J(P||"")}</div>`).join("")}
      </div>`;return`
  <div class="container srs-notes-container u-mw-760 u-mx-auto u-w-full u-box">
    ${u}
    ${m?"":_e(p,h,k,H,y,f)}
    <main class="srs-card-stage u-stage-shell">
      <div class="srs-note-card">
        ${Ae}
        <h2 class="srs-note-step-title nsh-block-gap">${Oe}</h2>
        <div class="note-canvas-body nsh-prose-body" id="srs-note-text">${Be}</div>
      </div>
    </main>
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${Pe}
    </footer>
  </div>`}function qe(t,s,r){if(e.completed){let o=E();o.length>0&&(e.completed=!1,e.dueQueue=o,e.duePos=0,e.reviewedDueIndices={},e.sprintStartPos=-Math.max(0,Math.min(14,Number(e.sprintStep)||0)))}else(!Array.isArray(e.dueQueue)||e.dueQueue.length===0)&&(e.dueQueue=E(),e.duePos=0);let i=e.dueQueue.length,d=Math.min(e.duePos||0,Math.max(0,i-1));if(!e.completed&&e.sprintFinished){let o=Math.max(0,i-d);return Z(e.sprintPhase==="zen",(Number(e.sprintNum)||2)-1,o,"В очереди",o,r.dueCount||0)}if(e.completed||i===0||e.duePos>=i){let o=$.reviewedDecks&&$.reviewedDecks.length>0||Object.keys($.cardSrs||{}).length>0||Object.keys($.cardRatings||{}).some(L=>Number($.cardRatings[L])>0);if(!!(e.completed||e.duePos>=i&&i>0||i===0&&o))return e.completed=!0,Ne(s,r);let g=String(e.deckId||t.allDeckIds[0]||"1.1.1"),u=M[g]||{title:"Основы Python",cards:[]},h=u.cards||[],v=Math.max(0,Math.min(e.cardIdx||0,Math.max(0,h.length-1))),C=h[v]||{q:"Карточка загружается...",a:"Ответ загружается..."},f=g+":"+v,k=!!e.flipped,w=!k&&(e.rescueCardKey===f||_(f));return R`
      <div class="container cards-hub-container u-mw-700 u-mx-auto">
        ${S(N("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
        ${S(Q(K(u.title||g),h.length,v,G(g,h),"data-hub-goto-card",t.echelonOpts,t.unitOpts,t.deckOpts))}
        ${S(z(f,v,h.length,C,k,w))}
      </div>`}let c=e.dueQueue?.[d]||null;if(!c&&(e.dueQueue=E(),e.duePos=0,c=e.dueQueue?.[0]||null,!c))return e.completed=!0,Ve();let a=c.deckId||"",l=M[a]||{title:a,cards:[]},p=(l.cards||[])[c.cardIdx]||{q:"Карточка загружается...",a:"Ответ загружается..."},m=a+":"+c.cardIdx,b=!e.flipped&&(e.rescueCardKey===m||_(m));return R`
    <div class="container cards-hub-container u-mw-700 u-mx-auto">
      ${S(N("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
      ${S(Q(K(l.title||c.deckId),i,d,e.dueQueue||[],"data-hub-goto-due",t.echelonOpts,t.unitOpts,t.deckOpts))}
      ${S(z(m,d,i,p,!!e.flipped,b))}
    </div>`}function Ue(t,s,r,i){let d=Object.keys(M),c=M[e.deckId],a=c.cards||[],l=Math.min(e.cardIdx,Math.max(0,a.length-1)),p=a[l]||{q:"",a:""},m=e.deckId+":"+l,b=(ie[c.id]||[])[0]||ue[0],o=K(c.title||e.deckId),I=t.filteredDecks.map(u=>{let h=M[u],v=$.reviewedDecks.includes(u),C=(h.title||u).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim(),f=(h.cards||[]).length;return`<option value="${x(u)}" ${u===e.deckId?"selected":""}>${v?"✓ ":""}${x(C)} · ${f} ${W(f,"карточка","карточки","карточек")}</option>`}).join("");if(!e.completed&&e.sprintFinished&&a.length>0)return S(Z(e.sprintPhase==="zen",(Number(e.sprintNum)||2)-1,Math.max(0,a.length-l),"Осталось в колоде",s.dueTodayCardsCount||0,r.dueCount||0));if(e.completed&&a.length>0){let u=t.filteredDecks.indexOf(e.deckId),h=u>=0&&u+1<t.filteredDecks.length?t.filteredDecks[u+1]:null,v=h?M[h]:null,C=v?(v.title||h).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():"",f=(s.dueTodayCardsCount||0)>0?`<button type="button" class="btn btn-burgundy chm-pill-bold" data-hub-review-due title="Запустить повторение карточек, запланированных на сегодня">🔥 Повторить на сегодня (<b>${s.dueTodayCardsCount}</b>)</button>`:'<button type="button" class="btn btn-ghost u-pad-sm u-fs-78" data-hub-review-due title="Вернуться к суточной очереди повторения">⚡ Суточная очередь</button>',k=$.reviewedDecks.length>0?`<span class="cocoon-pill u-fs-78">Изучено: <b>${$.reviewedDecks.length} / ${d.length}</b></span>`:'<span class="cocoon-pill u-fs-78">🌱 <b>0 изучено</b> · Старт повторения</span>';return`
      <div class="container cards-hub-container chm-wrap-lg">
        ${ye()}${i}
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
          <h2 class="chm-title-gap">Все ${a.length} ${W(a.length,"карточка","карточки","карточек")} колоды «${o}» успешно пройдены!</h2>
          <p class="meta chm-empty-desc">Колода успешно добавлена в интервальное повторение. Теперь закрепите теорию практическим написанием кода в тренажёре или переходите к следующей теме.</p>
          <div class="chm-actions-center">
            ${b?`<a href="#${b.routePrefix}/skill/${b.id}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta chm-narrow-cap">💻 Перейти к практике темы</a>`:""}
            ${h?`<button class="btn btn-clay btn-lg u-radius-12" data-hub-next-deck="${h}">Следующая колода: ${C}</button>`:""}
            <button class="btn btn-ghost btn-lg u-radius-12" data-hub-restart-deck>🔄 Повторить колоду сначала</button>
          </div>
        </div>
      </div>`}let g=!e.flipped&&(e.rescueCardKey===m||_(m));return R`
    <div class="container cards-hub-container chm-wrap-md">
      ${S(N("cards",s.dueTodayCardsCount||0,r.dueCount||0))}
      ${S(Q(o,a.length,l,G(e.deckId,a),"data-hub-goto-card",t.echelonOpts,t.unitOpts,I))}
      ${S(z(m,l,a.length,p,!!e.flipped,g))}
    </div>`}function Ve(){let t=ce();e.savedDate!==t&&Object.assign(e,{savedDate:t,completed:!1,dueQueue:[],duePos:0,reviewedDueIndices:{},reviewedCardIndices:{},reviewedNoteSteps:{},sprintNum:1,hubDoneToday:0,sprintStep:0,sprintStartPos:0,sprintFinished:!1,sprintPhase:null,flipped:!1,rescueCardKey:null});let s=B(),r=j();if(e.hubTab==="notes")return S(De(s));let i=Le();e.dueMode!==!1&&(e.dueMode=!0);let d=we("cards",r.dueTodayCardsCount||0,s.dueCount||0);return e.dueMode?S(qe(i,r,s)):S(Ue(i,r,s,d))}function We(){if(n.echelonFilter&&n.echelonFilter!=="auto")return n.echelonFilter==="all"?"all":me(n.echelonFilter);let t=he();for(let s=0;s<t.length;s++){let r=be(t[s]);if(!r.isInDevelopment&&r.pct<60)return r.id}return fe()}function Lt(){let t=We();if(t==="all")return O;let s=O.filter(r=>ke(r.id)===t);return s.length>0?s:O}function Nt(){D(),n.running?(n.running=!1,n.intervalId&&(clearInterval(n.intervalId),n.intervalId=null)):(n.running=!0,n.intervalId=setInterval(function(){if(n.secondsLeft>0){n.secondsLeft--;let t=n.secondsLeft<=600,s=n.secondsLeft<=180,r=s?"#ef4444":t?"#d97706":"var(--moss)",i=document.getElementById("mock-timer-display");i&&(i.textContent=V(n.secondsLeft),i.style.color=r);let d=document.querySelector(".mock-timer-ring-wrap");d&&(d.classList.toggle("mock-timer--warn",t&&!s),d.classList.toggle("mock-timer--danger",s));let c=document.getElementById("mock-timer-ring-fg");if(c){let p=138.2*(1-n.secondsLeft/1200);c.setAttribute("stroke-dashoffset",String(p.toFixed(1))),c.setAttribute("stroke",r)}}else n.intervalId!==null&&clearInterval(n.intervalId),n.intervalId=null,n.running=!1,T()},1e3)),T()}function Dt(){D(),n.running=!1,n.intervalId&&(clearInterval(n.intervalId),n.intervalId=null),n.secondsLeft=1200,T()}function Ht(){D(),n.pitchRunning?(n.pitchRunning=!1,n.pitchIntervalId&&(clearInterval(n.pitchIntervalId),n.pitchIntervalId=null)):(n.pitchRunning=!0,n.pitchIntervalId=setInterval(function(){if(n.pitchSecondsLeft>0){n.pitchSecondsLeft--;let t=document.getElementById("star-pitch-display");t&&(t.textContent=V(n.pitchSecondsLeft))}else n.pitchIntervalId!==null&&clearInterval(n.pitchIntervalId),n.pitchIntervalId=null,n.pitchRunning=!1,T()},1e3)),T()}function Ft(){D(),n.pitchRunning=!1,n.pitchIntervalId&&(clearInterval(n.pitchIntervalId),n.pitchIntervalId=null),n.pitchSecondsLeft=120,T()}function Pt(t,s,r,i){let d=/(^|[\s,.!?;:«"([])(я|мной|мною|лично|самостоятельно|реализовал[аи]?|настроил[аи]?|проверил[аи]?|провел[аи]?|выявил[аи]?|локализовал[аи]?|устранил[аи]?|заменил[аи]?|написал[аи]?|добавил[аи]?|оптимизировал[аи]?|внедрил[аи]?|исправил[аи]?|проанализировал[аи]?|спроектировал[аи]?|переписал[аи]?|развернул[аи]?|замерил[аи]?|покрыл[аи]?|изолировал[аи]?|выделил[аи]?|сократил[аи]?|ускорил[аи]?|диагностировал[аи]?|автоматизировал[аи]?)(?=$|[\s,.!?;:»")\]])/i,c=[{ok:String(t||"").trim().length>=25,label:"Situation: описан конкретный технический контекст системы и масштаб"},{ok:String(s||"").trim().length>=20,label:"Task: чётко сформулирована инженерная цель и ограничения (SLA / срок / ресурсы)"},{ok:String(r||"").trim().length>=35&&d.test(String(r||"")),label:"Action: фокус на твоих личных инженерных действиях («я диагностировал / внедрил»), а не размытом «мы»"},{ok:String(i||"").trim().length>=25&&/(\d+|%|мс|ms|сек|раз|x|нуля|0)/i.test(String(i||"")),label:"Result: результат оцифрован измеримыми метриками (время ответа, % покрытия, число ошибок)"}],a=c.filter(l=>l.ok).length;return{score:a,total:c.length,checks:c,passed:a>=3}}ae(D);export{De as a,Ve as b,We as c,Lt as d,Nt as e,Dt as f,Ht as g,Ft as h,Pt as i};
