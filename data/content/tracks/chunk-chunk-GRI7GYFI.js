import{$b as It,$f as st,E as J,Ea as t,Ef as E,Fa as x,Ff as U,Ga as K,Hd as Tt,Hf as V,Ia as e,Lc as kt,Mb as G,Pb as bt,Pc as St,Pf as et,Rb as gt,Sb as tt,Sc as yt,Sd as Ct,Td as Mt,Ua as H,V as pt,Va as ht,Wb as vt,Yb as _,Yc as $t,Zb as L,_d as Dt,ag as nt,be as wt,cd as xt,cg as Et,da as X,ea as k,f as D,fe as Q,ge as Lt,ig as Ht,j as ut,jg as Bt,kb as mt,lb as Z,m as C,mb as w,ng as Pt,o as y,pg as Ft,r as R,te as j,ua as $,vf as Nt,vg as ot,we as q,wf as z,wg as W,xb as ft,xg as Ot,yg as at,zg as At}from"./chunk-chunk-L6JY6CND.js";function Vt(n,s){let o=Nt("notes"),d=o?o.href:"#/path",r=o?o.nextLabel:"К следующему уроку на Пути";return`
    <div class="container cards-hub-container u-note-shell">
      ${n}
      <div class="card srs-empty-glow-card srs-zen-rest-screen c-zen-rest-card">
        <div class="c-zen-spark">✨</div>
        <div class="c-zen-pill-tag">Точечный разбор ошибок</div>
        <h2 class="nsh-empty-title">Параграфов на разбор ошибок нет</h2>
        <p class="nsh-empty-desc">
          Конспекты не повторяются целиком по таймеру – сюда автоматически попадают только конкретные параграфы по ошибкам в карточках или задачах.
        </p>
        <div class="u-flex u-gap-10 u-justify-center u-mb-24 u-wrap">
          <span class="cocoon-pill">📖 Прочитано: <b>${s.totalRead||0} консп.</b></span>
          <span class="cocoon-pill">🔥 Стрик: <b>${k.streak||1} дн</b></span>
        </div>
        <div class="u-row-center u-gap-12 u-wrap">
          <a href="${d}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta nsh-link-cap">${C(r)}</a>
          <a href="#/srs" class="btn btn-ghost srs-notes-btn nsh-link-primary">К плану на день</a>
        </div>
      </div>
    </div>`}function Wt(n,s){let{isCompleted:o,hasMoreChunks:d,isLastStep:r,isFocusedNoteMode:i,nextFocusStepIdx:c,sIdx:l,isFullMode:u,curChunkIdx:h,totalChunks:m}=s;if(o)return`
      <div class="finish-rating-panel nsh-narrow-col">
        <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
          <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-srs-note-reset="${n.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Сложно</span>
          </button>
          <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-srs-note-pass="${n.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Нормально</span>
          </button>
          <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-srs-note-easy="${n.noteId}">
            <span class="srs-btn-title rate-label u-title-sm">Легко</span>
          </button>
        </div>
      </div>
    `;let a='data-srs-note-finish="1"',f="Дальше";return d?a='data-srs-note-chunk-more="1"':r||(a=`data-srs-note-next-step="${i?c:l+1}"`,f=i?"К следующему параграфу":"Следующий шаг"),`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${u?"":Bt({id:"srs-note-quanta-beads",ariaLabel:`Часть ${h+1} из ${m}`,beadsHTML:Pt(h,m)})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${a}>
        <span>${f}</span>
      </button>
    </div>
  `}function Yt(n,s,o,d,r,i){let c=o.length>0?o:[0],l=Math.max(1,c.length),u=Math.min(Math.max(0,d),l-1),h=0,m=l;l>8&&(h=Math.max(0,Math.min(u-3,l-7)),m=h+7);let a=n&&n.noteId?n.noteId:t.forcedNoteId||"note",f=[];for(let g=h;g<m;g++){let p=c[g],b="dot-jewel",I=!!(t.reviewedNoteSteps&&t.reviewedNoteSteps[`${a}:${p}`]||!i&&k.completedNoteSteps&&k.completedNoteSteps[`${a}:${p}`]||g<u);b+=I?" done bead-done rating-easy":" future bead-future",p===r&&(b+=" active bead-active-leading"),l>8&&(g===h&&h>0||g===m-1&&m<l)&&(b+=" dot-jewel--edge");let v=s[p]||{},S=(v.pureTitle||v.title||"Шаг "+(p+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/`([^`]*)`/g,"$1").replace(/\$([^$]*)\$/g,"$1").trim();f.push(`<span class="${b}" data-srs-note-step="${p}" role="button" tabindex="0" title="${C(S)}"></span>`)}return`
    <div class="srs-deck-beads-bar srs-beads-pure-floating nsh-center-stack">
      <div class="srs-beads-necklace fc-beads-necklace u-stage-dots">
        ${f.join("")}
      </div>
    </div>
  `}function Jt(n,s){return`<div class="note-review-body nsh-prose-copy">${n.map((d,r)=>{let i=(d.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),c=st(d.html||""),l=nt(i);l&&(c=c.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i,(h,m)=>{let a=nt(m);return a&&(a===l||a.includes(l)||l.includes(a)||Math.min(a.length,l.length)>=4&&a.slice(0,15)===l.slice(0,15))?"":h}).trim());let u=Array.isArray(s.focusSteps)&&s.focusSteps.includes(r);return`
        <div class="${u?"ide-note-focus-step ":""}c-note-step-block${r<n.length-1?" c-note-step-block--sep":""}">
          ${i?`<h4 class="nsh-sub-heading">${et(i.replace(/^[✦✧★\s]+/g,"").replace(/[✦✧★]/g,"").trim())}${u?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</h4>`:""}
          <div class="lesson-theory nsh-prose-text">${c}</div>
        </div>`}).join("")}</div>`}function Xt(n,s,o,d){let{hasFocusTarget:r,isFocusedNoteMode:i,sIdx:c,steps:l,activeStepIndices:u,activePos:h,forcedId:m}=d,a=xt(n.noteId).skill,f=a&&a.title||s.split(/[:·•-]/)[0]||s,g=f.replace(/^К-\d+\s*[:·•-]/i,"").replace(/^(?:🗺️|⚙️|[🐍🚀🌐📊])+\s*/u,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),p=a?It.find(P=>P.id===a.unitId)||(a.unitId?{id:a.unitId,title:a.unitTitle||a.title}:null):null,b=p&&(p.title||p.name)||a&&(a.unitTitle||a.title)||f,I=gt(p?p.id:null,b)||g,v=`Эшелон ${a?Ct(a.id):p&&p.tier?p.tier:1}`,S='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',N=o.reason==="task"?"после ошибки в задаче":o.reason==="card"?o.failedCardsCount>1?"после ошибок в карточках":"после ошибки в карточке":o.reason==="mixed"?"после ошибок в карточках и задачах":o.reason==="forced_card"?"по текущей карточке":"целевой параграф",T=r?`
      <div class="srs-note-focus-strip nsh-tools-row" data-srs-focus-mode="${i?"paragraph":"full"}">
        <span class="ide-note-focus-badge nsh-flush-left">
          ${i?`Параграф ${c+1} из ${l.length}${u.length>1?` · ${h+1} из ${u.length}`:""} · ${N}`:"Весь конспект · нужный параграф отмечен ниже"}
        </span>
        <button type="button" class="btn btn-ghost srs-note-toggle-scope-btn c-note-scope-btn" data-srs-note-toggle-full>
          ${i?"Весь конспект":"Только нужный параграф"}
        </button>
      </div>`:"";return`
    <div class="srs-note-top-row nsh-top-bar">
      <nav class="srs-note-breadcrumbs nsh-crumb-bar" aria-label="Путь конспекта">
        <a href="#/path" class="srs-breadcrumb-track nsh-crumb-pill" title="К юнитам">${S}<span>${C(v)}</span></a>
        <span class="srs-breadcrumb-sep u-crumb-sep">/</span>
        ${I&&I!==s?`<a href="#/path" class="srs-breadcrumb-topic nsh-crumb-ink" title="К юнитам: ${C(I)}">${C(I)}</a><span class="srs-breadcrumb-sep u-crumb-sep">/</span>`:""}
        <span class="srs-breadcrumb-skill nsh-crumb-emerald" title="${C(s)}">${C(s.split(/[:·•–—]/)[0].trim()||s)}</span>
      </nav>
      ${m?'<div class="srs-top-right-group u-inline-row u-gap-8 u-shrink-0"><button type="button" class="btn btn-ghost srs-return-to-card-btn c-note-return-btn" data-srs-exit-force-note title="Вернуться к текущей карточке">← К карточке</button></div>':""}
    </div>
    ${T}`}function Rt(n){let s=n||Q(),o=q(),d=(s.dueNotes||[]).filter(A=>A&&Dt(A.noteId)),r=t.forcedNoteId&&_[t.forcedNoteId]?t.forcedNoteId:null,i=r?[Object.assign({},wt(r)||{noteId:r,step:0,interval:1,nextInterval:3,jumpInterval:7,isDue:!0},{title:(_[r].title||r).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),noteObj:_[r]})]:d,c=i.length;typeof t.notePos!="number"&&(t.notePos=0);let l=r?0:Math.min(t.notePos,Math.max(0,c-1)),u=c>0&&l<c?i[l]:null,h=!!t.noteFullMode,m=u&&u.noteObj?u.noteObj:{},a=u&&u.title?u.title:"Конспект теории",f=u?Lt(u,m,h,r):{steps:m.steps&&m.steps.length>0?m.steps:[{title:a,html:"<p>Конспект готов к повторению.</p>"}],remCtx:{focusSteps:[],errorRatio:0,deckSize:0,reason:""},hasFocusTarget:!1,isFocusedNoteMode:!1,activeStepIndices:[0],sIdx:0,activePos:0,prevStepIdx:-1,nextStepIdx:-1,isLastStep:!0},g=u?J[Math.min(u.step||0,J.length-1)]||1:null,p=String(E("notes",o.dueTodayCardsCount||0,s.dueCount||0,{current:l,total:c,isForced:!!r,intervalDays:g,isFullMode:h,hasFocusTarget:f.hasFocusTarget}));if(c===0||l>=c)return Vt(p,s);let{steps:b,remCtx:I,hasFocusTarget:M,isFocusedNoteMode:v,activeStepIndices:S}=f,N=r&&t.forcedCardKey?`${r}:${t.forcedCardKey}`:u.noteId;v&&(t._autoFocusedNoteId!==N||S.indexOf(Number(t.noteStepIdx))===-1)&&(t._autoFocusedNoteId=N,t.noteStepIdx=S[0],t.noteChunkIdx=0,t.noteCompleted=!1);let T=v?S.indexOf(Number(t.noteStepIdx))!==-1?Number(t.noteStepIdx):S[0]:Math.min(Math.max(0,Number(t.noteStepIdx)||0),b.length-1),P=b[T]||b[0],F=Math.max(0,S.indexOf(T)),rt=F+1<S.length?S[F+1]:-1,ct=(P.title||"Шаг "+(T+1)).replace(/^К-\d+\s*[:·•-]/i,"").replace(/[✦✧★]/g,"").trim().replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),it=Et(P,ct),Y=Math.max(1,it.length),O=Math.min(Math.max(0,Number(t.noteChunkIdx)||0),Y-1),Kt=O+1<Y,dt=v?rt<0:T+1>=b.length,_t=h||!!t.noteCompleted&&dt,Qt=Wt(u,{isCompleted:_t,hasMoreChunks:Kt,isLastStep:dt,isFocusedNoteMode:v,nextFocusStepIdx:rt,sIdx:T,isFullMode:h,curChunkIdx:O,totalChunks:Y}),jt=(h?a:ct||a).trim(),qt=`<span class="nsh-title-strong">${et(jt)}</span>`,zt=Xt(u,a,I,{hasFocusTarget:M,isFocusedNoteMode:v,sIdx:T,steps:b,activeStepIndices:S,activePos:F,forcedId:r}),Ut=h?Jt(b,I):`
      <div class="scroll-feed feed-container nsh-card-col" id="srs-note-feed">
        ${it.slice(0,O+1).map((A,lt)=>`<div class="feed-chunk ${lt<O?"feed-chunk-prev":"feed-chunk-new"} lesson-theory u-overflow-visible" data-chunk-idx="${lt}">${st(A||"")}</div>`).join("")}
      </div>`;return`
  <div class="container srs-notes-container u-mw-760 u-mx-auto u-w-full u-box">
    ${p}
    ${h?"":Yt(u,b,S,F,T,v)}
    <main class="srs-card-stage u-stage-shell">
      <div class="srs-note-card">
        ${zt}
        <h2 class="srs-note-step-title nsh-block-gap">${qt}</h2>
        <div class="note-canvas-body nsh-prose-body" id="srs-note-text">${Ut}</div>
      </div>
    </main>
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${Qt}
    </footer>
  </div>`}function Zt(n,s,o){if(t.completed){let a=j();a.length>0&&(t.completed=!1,t.dueQueue=a,t.duePos=0,t.reviewedDueIndices={},t.sprintStartPos=-Math.max(0,Math.min(14,Number(t.sprintStep)||0)))}else(!Array.isArray(t.dueQueue)||t.dueQueue.length===0)&&(t.dueQueue=j(),t.duePos=0);let d=t.dueQueue.length,r=Math.min(t.duePos||0,Math.max(0,d-1));if(!t.completed&&t.sprintFinished){let a=Math.max(0,d-r);return ot(t.sprintPhase==="zen",(Number(t.sprintNum)||2)-1,a,"В очереди",a,o.dueCount||0)}if(t.completed||d===0||t.duePos>=d){let a=k.reviewedDecks&&k.reviewedDecks.length>0||Object.keys(k.cardSrs||{}).length>0||Object.keys(k.cardRatings||{}).some(T=>Number(k.cardRatings[T])>0);if(!!(t.completed||t.duePos>=d&&d>0||d===0&&a))return t.completed=!0,At(s,o);let g=t.deckId||n.allDeckIds[0]||"1.1.1",p=L[g]||{title:"Основы Python",cards:[]},b=p.cards||[],I=Math.max(0,Math.min(t.cardIdx||0,Math.max(0,b.length-1))),M=b[I]||{q:"Карточка загружается...",a:"Ответ загружается..."},v=g+":"+I,S=!!t.flipped,N=!S&&(t.rescueCardKey===v||z(v));return R`
      <div class="container cards-hub-container u-mw-700 u-mx-auto">
        ${y(E("cards",s.dueTodayCardsCount||0,o.dueCount||0))}
        ${y(V(U(p.title||g),b.length,I,at(g,b),"data-hub-goto-card",n.echelonOpts,n.unitOpts,n.deckOpts))}
        ${y(W(v,I,b.length,M,S,N))}
      </div>`}let i=t.dueQueue&&t.dueQueue[r]||null;if(!i&&(t.dueQueue=j(),t.duePos=0,i=t.dueQueue&&t.dueQueue[0]||null,!i))return t.completed=!0,te();let c=i.deckId||"",l=L[c]||{title:c,cards:[]},u=(l.cards||[])[i.cardIdx]||{q:"Карточка загружается...",a:"Ответ загружается..."},h=c+":"+i.cardIdx,m=!t.flipped&&(t.rescueCardKey===h||z(h));return R`
    <div class="container cards-hub-container u-mw-700 u-mx-auto">
      ${y(E("cards",s.dueTodayCardsCount||0,o.dueCount||0))}
      ${y(V(U(l.title||i.deckId),d,r,t.dueQueue||[],"data-hub-goto-due",n.echelonOpts,n.unitOpts,n.deckOpts))}
      ${y(W(h,r,d,u,!!t.flipped,m))}
    </div>`}function Gt(n,s,o,d){let r=Object.keys(L),i=L[t.deckId],c=i.cards||[],l=Math.min(t.cardIdx,Math.max(0,c.length-1)),u=c[l]||{q:"",a:""},h=t.deckId+":"+l,m=(bt[i.id]||[])[0]||vt[0],a=U(i.title||t.deckId),f=n.filteredDecks.map(p=>{let b=L[p],I=k.reviewedDecks.includes(p),M=(b.title||p).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim(),v=(b.cards||[]).length;return`<option value="${C(p)}" ${p===t.deckId?"selected":""}>${I?"✓ ":""}${C(M)} · ${v} ${tt(v,"карточка","карточки","карточек")}</option>`}).join("");if(!t.completed&&t.sprintFinished&&c.length>0)return y(ot(t.sprintPhase==="zen",(Number(t.sprintNum)||2)-1,Math.max(0,c.length-l),"Осталось в колоде",s.dueTodayCardsCount||0,o.dueCount||0));if(t.completed&&c.length>0){let p=n.filteredDecks.indexOf(t.deckId),b=p>=0&&p+1<n.filteredDecks.length?n.filteredDecks[p+1]:null,I=b?L[b]:null,M=I?(I.title||b).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():"",v=s.dueTodayCardsCount>0?`<button type="button" class="btn btn-burgundy chm-pill-bold" data-hub-review-due title="Запустить повторение карточек, запланированных на сегодня">🔥 Повторить на сегодня (<b>${s.dueTodayCardsCount}</b>)</button>`:'<button type="button" class="btn btn-ghost u-pad-sm u-fs-78" data-hub-review-due title="Вернуться к суточной очереди повторения">⚡ Суточная очередь</button>',S=k.reviewedDecks.length>0?`<span class="cocoon-pill u-fs-78">Изучено: <b>${k.reviewedDecks.length} / ${r.length}</b></span>`:'<span class="cocoon-pill u-fs-78">🌱 <b>0 изучено</b> · Старт повторения</span>';return`
      <div class="container cards-hub-container chm-wrap-lg">
        ${Ht()}${d}
        <div class="cards-hub-header chm-head-row">
          <div>
            <span class="sr-only">Интервальное повторение карточек</span>
            <h1 class="chm-page-title">🎉 Колода изучена!</h1>
            <div class="chm-sub-note">Тема: <span class="chm-amber-text">${a}</span></div>
          </div>
          <div class="cards-hub-header-actions chm-tools-row">
            ${v}${S}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tight" data-hub-cheatsheet title="Открыть инженерный справочник">💡 Шпаргалка</a>
            ${m?`<a href="#${m.routePrefix}/skill/${m.id}" class="btn btn-ghost u-btn-sm-tight">💻 К практике темы</a>`:""}
            <a href="#/" class="btn btn-ghost chm-link-sm" title="Вернуться к карте обучения">🗺️ На Путь</a>
          </div>
        </div>
        <div class="cards-hub-controls">
          <div class="cards-hub-subfilters">
            <select id="cards-echelon-filter" class="srs-deck-filter-select u-btn-auto-sm">${n.echelonOpts}</select>
            <select id="cards-unit-select" class="srs-deck-filter-select u-btn-auto-sm">${n.unitOpts}</select>
          </div>
          <select id="cards-deck-select" class="srs-deck-filter-select chm-chip-btn">${f}</select>
        </div>
        <div class="panel srs-zen-rest-screen chm-empty-card">
          <div class="chm-hero-emoji">🏆</div>
          <h2 class="chm-title-gap">Все ${c.length} ${tt(c.length,"карточка","карточки","карточек")} колоды «${a}» успешно пройдены!</h2>
          <p class="meta chm-empty-desc">Колода успешно добавлена в интервальное повторение. Теперь закрепите теорию практическим написанием кода в тренажёре или переходите к следующей теме.</p>
          <div class="chm-actions-center">
            ${m?`<a href="#${m.routePrefix}/skill/${m.id}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta chm-narrow-cap">💻 Перейти к практике темы</a>`:""}
            ${b?`<button class="btn btn-clay btn-lg u-radius-12" data-hub-next-deck="${b}">Следующая колода: ${M}</button>`:""}
            <button class="btn btn-ghost btn-lg u-radius-12" data-hub-restart-deck>🔄 Повторить колоду сначала</button>
          </div>
        </div>
      </div>`}let g=!t.flipped&&(t.rescueCardKey===h||z(h));return R`
    <div class="container cards-hub-container chm-wrap-md">
      ${y(E("cards",s.dueTodayCardsCount||0,o.dueCount||0))}
      ${y(V(a,c.length,l,at(t.deckId,c),"data-hub-goto-card",n.echelonOpts,n.unitOpts,f))}
      ${y(W(h,l,c.length,u,!!t.flipped,g))}
    </div>`}function te(){let n=ft();t.savedDate!==n&&Object.assign(t,{savedDate:n,completed:!1,dueQueue:[],duePos:0,reviewedDueIndices:{},reviewedCardIndices:{},reviewedNoteSteps:{},sprintNum:1,hubDoneToday:0,sprintStep:0,sprintStartPos:0,sprintFinished:!1,sprintPhase:null,flipped:!1,rescueCardKey:null});let s=Q(),o=q();if(t.hubTab==="notes")return y(Rt(s));let d=Ot();t.dueMode!==!1&&(t.dueMode=!0);let r=Ft("cards",o.dueTodayCardsCount||0,s.dueCount||0);return t.dueMode?y(Zt(d,o,s)):y(Gt(d,o,s,r))}function Ae(n){let s=document.getElementById("prac-code-editor");s&&s.value&&x.taskId&&w(x.taskId,s.value);let o=ht[n]||H[0];x.taskId=o.id,x.codeDraft=mt(o.id,o.initialCode),s&&(s.value=x.codeDraft),x.hintLevel=0,x.runStatus=null,x.runOutput="",Tt()}function ee(){if(e.echelonFilter&&e.echelonFilter!=="auto")return e.echelonFilter==="all"?"all":St(e.echelonFilter);let n=kt();for(let s=0;s<n.length;s++){let o=yt(n[s]);if(!o.isInDevelopment&&o.pct<60)return o.id}return $t()}function Re(){let n=ee();if(n==="all")return H;let s=H.filter(o=>Mt(o.id)===n);return s.length>0?s:H}function B(){let n=document.getElementById("skill-lab-scratchpad");if(n&&typeof n.value=="string"&&$&&$.sid){$.labDrafts||($.labDrafts={});let f=$.kId||"unknown",g=$.stepIdx||0,p=`${$.sid}:${f}:${g}`;$.labDrafts[p]=n.value}let s=document.getElementById("py-skill-editor");s&&typeof s.value=="string"&&($.codeDraft=s.value,$.taskId&&w($.taskId,s.value));let o=document.getElementById("prac-code-editor");o&&typeof o.value=="string"&&(x.codeDraft=o.value,x.taskId&&w(x.taskId,o.value));let d=document.getElementById("boss-code-editor");if(d&&typeof d.value=="string"){K.codeDraft=d.value;let f=K.trackKey?pt[K.trackKey]:null;f&&w(f.id,d.value)}let r=document.getElementById("hr-task-editor");r&&typeof r.value=="string"&&e&&e.hrTaskId&&(e.hrTaskDrafts=e.hrTaskDrafts||{},e.hrTaskDrafts[e.hrTaskId]=r.value);let i=document.getElementById("hr-q-editor");if(i&&typeof i.value=="string"){let f=i.getAttribute("data-q-id");f&&(X(),k.hrQDrafts=k.hrQDrafts||{},k.hrQDrafts[f]=i.value,Z(k))}let c=document.getElementById("mock-code-editor");c&&typeof c.value=="string"&&(e.codeDraft=c.value,e.taskId&&w(e.taskId,c.value));let l=document.getElementById("ti-ide-editor");if(l&&typeof l.value=="string"){let f=parseInt(l.getAttribute("data-ti-ide-task")||"",10);isNaN(f)||w(f,l.value)}let u=document.getElementById("star-s-input"),h=document.getElementById("star-t-input"),m=document.getElementById("star-a-input"),a=document.getElementById("star-r-input");if(u&&typeof u.value=="string"&&(e.starS=u.value),h&&typeof h.value=="string"&&(e.starT=h.value),m&&typeof m.value=="string"&&(e.starA=m.value),a&&typeof a.value=="string"&&(e.starR=a.value),e.starScenarioId){X();let f={s:e.starS||"",t:e.starT||"",a:e.starA||"",r:e.starR||""};e.starDraftsByScenario[e.starScenarioId]=f,k.starDrafts[e.starScenarioId]=f,Z(k)}}function Ke(){B(),e.running?(e.running=!1,e.intervalId&&(clearInterval(e.intervalId),e.intervalId=null)):(e.running=!0,e.intervalId=setInterval(function(){if(e.secondsLeft>0){e.secondsLeft--;let n=e.secondsLeft<=600,s=e.secondsLeft<=180,o=s?"#ef4444":n?"#d97706":"var(--moss)",d=document.getElementById("mock-timer-display");d&&(d.textContent=G(e.secondsLeft),d.style.color=o);let r=document.querySelector(".mock-timer-ring-wrap");r&&(r.classList.toggle("mock-timer--warn",n&&!s),r.classList.toggle("mock-timer--danger",s));let i=document.getElementById("mock-timer-ring-fg");if(i){let u=138.2*(1-e.secondsLeft/1200);i.setAttribute("stroke-dashoffset",String(u.toFixed(1))),i.setAttribute("stroke",o)}}else e.intervalId!==null&&clearInterval(e.intervalId),e.intervalId=null,e.running=!1,D()},1e3)),D()}function _e(){B(),e.running=!1,e.intervalId&&(clearInterval(e.intervalId),e.intervalId=null),e.secondsLeft=1200,D()}function Qe(){B(),e.pitchRunning?(e.pitchRunning=!1,e.pitchIntervalId&&(clearInterval(e.pitchIntervalId),e.pitchIntervalId=null)):(e.pitchRunning=!0,e.pitchIntervalId=setInterval(function(){if(e.pitchSecondsLeft>0){e.pitchSecondsLeft--;let n=document.getElementById("star-pitch-display");n&&(n.textContent=G(e.pitchSecondsLeft))}else e.pitchIntervalId!==null&&clearInterval(e.pitchIntervalId),e.pitchIntervalId=null,e.pitchRunning=!1,D()},1e3)),D()}function je(){B(),e.pitchRunning=!1,e.pitchIntervalId&&(clearInterval(e.pitchIntervalId),e.pitchIntervalId=null),e.pitchSecondsLeft=120,D()}function qe(n,s,o,d){let r=/(^|[\s,.!?;:«"([])(я|мной|мною|лично|самостоятельно|реализовал[аи]?|настроил[аи]?|проверил[аи]?|провел[аи]?|выявил[аи]?|локализовал[аи]?|устранил[аи]?|заменил[аи]?|написал[аи]?|добавил[аи]?|оптимизировал[аи]?|внедрил[аи]?|исправил[аи]?|проанализировал[аи]?|спроектировал[аи]?|переписал[аи]?|развернул[аи]?|замерил[аи]?|покрыл[аи]?|изолировал[аи]?|выделил[аи]?|сократил[аи]?|ускорил[аи]?|диагностировал[аи]?|автоматизировал[аи]?)(?=$|[\s,.!?;:»")\]])/i,i=[{ok:String(n||"").trim().length>=25,label:"Situation: описан конкретный технический контекст системы и масштаб"},{ok:String(s||"").trim().length>=20,label:"Task: чётко сформулирована инженерная цель и ограничения (SLA / срок / ресурсы)"},{ok:String(o||"").trim().length>=35&&r.test(String(o||"")),label:"Action: фокус на твоих личных инженерных действиях («я диагностировал / внедрил»), а не размытом «мы»"},{ok:String(d||"").trim().length>=25&&/(\d+|%|мс|ms|сек|раз|x|нуля|0)/i.test(String(d||"")),label:"Result: результат оцифрован измеримыми метриками (время ответа, % покрытия, число ошибок)"}],c=i.filter(l=>l.ok).length;return{score:c,total:i.length,checks:i,passed:c>=3}}ut(B);export{Rt as a,te as b,Ae as c,ee as d,Re as e,B as f,Ke as g,_e as h,Qe as i,je as j,qe as k};
