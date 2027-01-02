import{d as Lt,e as Pt}from"./chunk-chunk-JBHNZDXF.js";import{g as St}from"./chunk-chunk-3J7QEO5A.js";import{c as kt,e as Y}from"./chunk-chunk-WLTX3NON.js";import{A as Bt,C as Et,b as Z,d as tt,f as wt,h as Mt,i as Ct,l as It,r as Nt,s as Dt,u as Ht,w as Ot,y as At}from"./chunk-chunk-XJTW5RDO.js";import{Ac as ht,Bb as A,Bc as X,Cb as U,Eb as S,Gb as rt,Hb as W,Jc as ut,Kb as z,Kc as bt,La as at,Lc as J,Mc as mt,Pc as ft,Pe as vt,Qc as gt,df as yt,ea as nt,fa as I,gc as lt,hc as ct,ib as O,id as $t,la as o,lf as Tt,m as v,o as y,oc as dt,r as T,rb as ot,sb as R,sc as _,tc as F,ub as it,vb as K,vc as V,vd as xt,wa as E,wc as pt,xc as L}from"./chunk-chunk-MUAQCZXB.js";function jt(c,t,l,r,n,s,a){let i=[],h=0;if(a.forEach(d=>{let e=d.kId,m=A[e]||{title:e},g=I.readNotes.includes(e),u=o.tab==="theory"&&e===t,f=String(m.title||e).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim()||e;u&&(h=i.length),i.push({isActive:u,isDone:g,title:`Конспект: ${f}`,attrs:`data-py-select-k="${e}" data-py-skill-id="${c.id}"`}),(d.deckIds||[]).forEach(b=>{let p=U[b]||{},x=ct(b),k=o.tab==="cards"&&l===b,$=(p.title||b).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim();k&&(h=i.length),i.push({isActive:k,isDone:x,extraCls:"dot-card",title:`Карточки: ${$}`,attrs:`data-py-select-f="${b}"`})}),(d.taskIds||[]).forEach((b,p)=>{let x=E[Number(b)]||{},k=s[b]==="solved"||s[String(b)]==="solved",$=o.tab==="code"&&String(r)===String(b),w=String(x.title||"Задание "+(p+1)).replace(/`/g,"").trim();$&&(h=i.length),i.push({isActive:$,isDone:k,title:`Практика: ${w}`,attrs:`data-py-select-task="${b}"`})})}),o.tab==="exam"){let d=!!(c.unitId&&(I.passedUnitTests||[]).includes(c.unitId));h=i.length,i.push({isActive:!0,isDone:d,extraCls:"milestone",title:`Рубежный зачёт: ${n}`,attrs:`data-py-select-exam="${c.unitId}"`})}return Bt(i,h,vt(),"radar-dots-necklace")}function Ut(c,t,l,r,n,s){let a=O()?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",i=`
    <header class="srs-unified-header-bar srs-hdr-bar-md">
      <div class="srs-header-left-spacer psk-hidden-slot"></div>

      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start">
        <span class="srs-header-mode-title u-stage-badge">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Урок курса</span>
        </span>
      </div>

      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0">
        <a href="#/path" class="srs-header-close-btn psk-rel" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>
      </div>

      ${Tt(l,a,{echelon:!0,title:`Прогресс эшелона: ${l}%`})}
    </header>
  `,h='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',d=`Эшелон ${t||1}`,e=String(c.title||c.name||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),m=e.match(/^(.*?)\s*\((.*?)\)$/),g=m?.[1].trim()?m[1].trim():e,u=o.tab==="exam"?n:g||n,f=it(s)||s,b=!!(u&&u!==s&&u!==f),p=`
    <div class="topic-eyebrow-track psk-outer-gap">
      <div class="psk-stack-lg">
        <div class="psk-center-row">
          ${r}
        </div>
        <nav class="srs-note-breadcrumbs psk-crumb-bar" aria-label="Путь урока">
          <a href="#/path" class="srs-breadcrumb-track crumb-track" title="На Путь обучения">${h}<span>${v(d)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${b?`
            <a href="#/path" class="srs-breadcrumb-topic crumb-topic" title="На Путь обучения: ${v(u)}">${v(u)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `:""}
          <span class="srs-breadcrumb-skill crumb-skill" title="${v(s)}">${v(f)}</span>
        </nav>
      </div>
    </div>`;return{srsHeaderHTML:i,eyebrowDotsHTML:p}}function Ft(c,t,l,r,n,s,a,i,h){let d=I.readNotes.includes(t),e='<div class="scroll-feed lesson-theory" id="py-theory-text">'+i.slice(0,h+1).map(($,w)=>`<div class="feed-chunk ${w<h?"feed-chunk-prev":"feed-chunk-new"}" data-chunk-idx="${w}">${$}</div>`).join("")+"</div>",m=h+1<i.length,g="",u="Дальше";if(m)g='data-chunk-more="py"',u="Дальше";else if(n+1<r.length)g=`data-py-next-step="${n+1}"`,u="Следующий шаг";else{let $=gt(t,c);g=`${$.attrName}="${$.attrVal}"`,u=$.text}let b=`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${Dt({id:"py-quanta-beads",items:r,currentIdx:n,jumpAttr:"data-py-jump-step",isDoneAt:$=>!!(d||I.completedNoteSteps?.[`${t}:${$}`])})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${g}>
        <span>${u}</span>
      </button>
    </div>`,p=(l?.title?l.title:t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),x=`
    <main class="srs-card-stage srs-stage-seamless u-stage-shell">
      <div class="srs-note-content-area srs-note-card-clean psk-bare-box">
        <h2 class="psk-page-title">
          <span class="psk-title-strong">${Z(s||a||p)}</span>
        </h2>

        ${e}
      </div>
    </main>`,k=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${b}
    </footer>`;return{bodyHTML:x,theoryFixedDockHTML:k}}function Rt(c,t,l){if(o.sessionFid===t&&Array.isArray(o.sessionQueue)&&o.sessionQueueOriginalLen===l.length)return;let r=I.readingPositions?.[c.id]||{},n=r.deckPositions?.[t]||{},s=typeof n.sessionPos=="number"?n.sessionPos:r.fId===t&&typeof r.sessionPos=="number"?r.sessionPos:r.fId===t&&typeof r.cardIdx=="number"?r.cardIdx:o.sessionFid===t&&typeof o.sessionPos=="number"?o.sessionPos:0,a=typeof n.sessionDone=="boolean"?n.sessionDone:r.fId===t&&!!r.sessionDone;o.sessionFid=t,o.sessionQueue=l.map((i,h)=>h),o.sessionQueueOriginalLen=l.length,o.sessionRescuedMap={},o.sessionPos=a?l.length:Math.max(0,Math.min(s,Math.max(0,l.length-1))),o.cardIdx=o.sessionPos,o.sessionRepeats=typeof n.sessionRepeats=="number"?n.sessionRepeats:r.fId===t&&typeof r.sessionRepeats=="number"?r.sessionRepeats:o.sessionRepeats||0,o.sessionLearned=typeof n.sessionLearned=="number"?n.sessionLearned:r.fId===t&&typeof r.sessionLearned=="number"?r.sessionLearned:o.sessionLearned||0,o.sessionDone=!!a,o.cardFlipped=!1}function zt(c,t,l,r,n){let s=ft(t,c)||o.kId||c.kIds?.[0]||"",a=r.find(u=>u.kId===s),i=a?a.deckIds:bt(s,c),h=i.indexOf(t),d=h>=0&&h+1<i.length,e="",m="";if(d){let u=i[h+1];e=`К следующей колоде: «${((U[u]||{}).title||u).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-select-f="${u}"`}else{let u=a?a.taskIds:J(s,c);if(u.length>0){let f=u[0];e=`Перейти к практике: «${(E[Number(f)]||{}).title||"Задание "+(n.indexOf(f)+1)}»`,m=`data-py-select-task="${f}"`}else{let f=c.kIds||[],b=f.indexOf(s);if(b>=0&&b+1<f.length){let p=f[b+1];e=`К следующему конспекту: «${((A[p]||{}).title||p).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-to-next-note="${p}"`}else e="Рубежный зачёт",m=`data-py-to-exam="${c.unitId}"`}}return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen psk-done-hero">
      ${l.length===0?'<div class="psk-done-emoji">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>':'<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>'}
      <div class="psk-center-col">
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta c-sk-done-cta" ${m}>
          <span class="psk-wrap-anywhere">${v(e)}</span>
        </button>
        ${l.length>0?'<button type="button" class="btn btn-ghost psk-ghost-btn" data-py-restart-deck title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>':""}
      </div>
    </div>`}function _t(c,t,l,r){let s=(U[t]||{id:t,title:t,cards:[]}).cards||[];if(Rt(c,t,s),o.sessionDone||s.length===0)return zt(c,t,s,l,r);let a=Array.isArray(o.sessionQueue)&&o.sessionQueue.length>0?o.sessionQueue.length:s.length,i=Math.max(0,Math.min(o.sessionPos,Math.max(0,a-1))),h=o.sessionQueue&&o.sessionQueue[i]!==void 0?o.sessionQueue[i]:Math.min(i,Math.max(0,s.length-1)),d=s[h]||{q:"Карточка не найдена",a:""},e=t+":"+h,m=!o.cardFlipped&&(o.rescueCardKey===e||yt(e)),g=m?Mt(d.a,d.q,e):"";return`
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage u-w100-700-bold">
        <div class="fc-card demo-card ${o.cardFlipped?"is-flipped fc-card--flipped":""} psk-card-hit" id="srs-active-card" data-flipped="${o.cardFlipped?"true":"false"}" data-py-flip-card>
          <div class="card-face card-front fc-card-front">
            ${At(e,i,a,"data-py-rescue-card",m,!0,!1)}
            <div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${tt(d.q)}</div>
            ${g}
          </div>

          <div class="card-face card-back fc-card-back">
            ${Et(e,i,a,"data-py-flip-card",!0,!0,!1)}
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub">${tt(d.q)}</div>
              <div class="fc-divider c-fc-divider"></div>
              <div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${wt(d.a)}</div>
            </div>
          </div>
        </div>
      </main>

      ${Ot(null,o.cardFlipped,"data-py-rate-card","data-py-flip-card",Nt({id:"py-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${i+1} из ${a}`,beadsHTML:Ht(i,a)}))}
    </div>`}function Vt(c,t,l,r,n){let s=mt(t,c)||o.kId||c.kIds?.[0]||"",a=r.find(b=>b.kId===s),i=a?a.taskIds:J(s,c),h=i.findIndex(b=>String(b)===String(t)),d=h>=0&&h+1<i.length,e="",m="";if(d){let b=i[h+1];e=`Следующая задача: «${(E[Number(b)]||{}).title||"Задание "+(l.indexOf(b)+1)}»`,m=`data-py-next-task-btn="${b}"`}else{let b=c.kIds||[],p=b.indexOf(s);if(p>=0&&p+1<b.length){let x=b[p+1];e=`К следующему конспекту: «${((A[x]||{}).title||x).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-to-next-note="${x}"`}else e="Рубежный зачёт",m=`data-py-to-exam="${c.unitId}"`}let g=E[Number(t)]||{id:t,title:"Задание "+(l.indexOf(t)+1),desc:"",initialCode:""},u=Pt(g),f="";return s&&A[s]&&(f=(A[s].steps||[]).map((p,x)=>{let k=(p.title||"Шаг "+(x+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim();return`<div class="u-mb-14">
          <h4 class="psk-card-kicker">${Z(k)}</h4>
          <div>${Ct(p.html||"")}</div>
        </div>`}).join("")),Lt({task:g,editorId:"py-skill-editor",codeDraft:o.codeDraft,runStatus:o.runStatus,runOutput:o.runOutput,socraticHints:u,hintLevel:o.hintLevel||0,isSolved:n[g.id]==="solved",mobTab:o.mobPracticeTab,context:"sprint",nextBtnLabel:e,nextBtnAttr:m,runBtnAttr:`data-py-run-task="${g.id}"`,resetBtnAttr:`data-py-reset-task="${g.id}"`,hintBtnAttr:"data-py-task-hint",mobTabAttr:"data-py-practice-tab",drawerTab:o.drawerTab||"tests",drawerCollapsed:o.drawerCollapsed,accSliceOpen:!!o.accSliceOpen,accSocratesOpen:!!o.accSocratesOpen,ownerKid:s||void 0,noteHtml:f,failedAttempts:o.failedAttempts||0,lastSrsResult:o.lastSrsResult||null})}function Qt(c,t,l){let r=!!(c.unitId&&(I.passedUnitTests||[]).includes(c.unitId)),n=S.find(h=>h.id===c.unitId)||null,s=n?z(n):null,a=[];s&&!s.allMaterialsDone&&(s.remainingNotes>0&&a.push(`конспектов: ${s.remainingNotes}`),s.remainingDecks>0&&a.push(`колод карточек: ${s.remainingDecks}`),s.remainingTasks>0&&a.push(`задач: ${s.remainingTasks}`));let i=r?s?.fullyCompleted?"Рубежный зачёт и все материалы темы пройдены – освоение 100%.":`Рубежный зачёт сдан (+20%, прогресс темы ${s?s.unitPct:20}%). Для 100% осталось пройти: ${a.join(", ")}.`:"Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% – 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.";return`
    <div class="card srs-empty-glow-card psk-done-card">
      <div class="psk-hero-emoji">${r?"👑":"🏆"}</div>
      <h2 class="u-zen-title-lg">Рубежный зачёт: ${v(l)}</h2>
      <p class="psk-empty-desc">${i}</p>
      <a href="#${t.routePrefix}/unittest/${c.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta psk-link-wide">
        <span>${r?"Пройти зачёт ещё раз":"Начать рубежный зачёт"}</span>
      </a>
    </div>`}function ve(c){let t=$t(c),l=rt(t.id),r=xt(t.id),n=at(),s=St(o.sprintCelebration),a=o.kId||t.kIds?.[0]||"",i=A[a]||{id:a,title:a,steps:[{title:a,html:"<p>Конспект загружается.</p>"}]},h=i.steps||[],d=Math.min(o.stepIdx,Math.max(0,h.length-1)),e=h[d]||{title:i.title,html:""},m=(e.title||"Шаг "+(d+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),g=m.replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),u=It(e,g),f=Math.min(o.chunkIdx||0,Math.max(0,u.length-1)),b=r||1,p=V(b).pct||0,x=p>0?p:35,k=S.find(B=>B.id===t.unitId)||{id:t.unitId||"",skills:[t],title:t.title||""},$=R(k.id,k.title||t.title||""),w=ot(t),N=o.fId&&w.includes(o.fId)?o.fId:w?.[0],M=lt(t);o.tab==="code"&&M.length===0&&(o.tab="theory");let P=M.length?M.some(B=>String(B)===String(o.taskId))?o.taskId:M[0]:null,C=ut(t),j=jt(t,a,N,P,$,n,C),D="";o.tab==="theory"?D=(i?.title||a||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():o.tab==="cards"?D=(U[N]?.title||N||"").replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():o.tab==="code"?D=(P!==null?E[Number(P)]?.title:"")||"Задание "+(P!==null?M.indexOf(P)+1:1):o.tab==="exam"&&(D="Рубежный зачёт: "+$);let{srsHeaderHTML:G,eyebrowDotsHTML:q}=Ut(t,b,x,j,$,D),H="",st="";if(o.tab==="theory"){let B=Ft(t,a,i,h,d,g,m,u,f);H=B.bodyHTML,st=B.theoryFixedDockHTML}else o.tab==="cards"?H=_t(t,N,C,M):o.tab==="code"?H=String(Vt(t,P??"",M,C,n)):o.tab==="exam"&&(H=Qt(t,l,$));return o.tab==="theory"||o.tab==="exam"?T`
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">
        ${y(G)}
        ${y(q)}
        ${y(H)}
        ${y(s)}
        ${o.tab==="theory"?y(st):""}
      </div>`:o.tab==="cards"?T`
      <div class="container cards-hub-container lesson-monolith-shell psk-wrap-md">
        ${y(G)}
        ${y(q)}
        ${y(H)}
        ${y(s)}
      </div>`:T`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${y(G)}
      ${y(q)}
      ${y(H)}
      ${y(s)}
    </div>`}function Q(c){let t=c==="all"?"all":_(c),r=ht().map(d=>{let e=V(d.id),m=e.units||[],g=m.filter(L).length,u=m.length,f=!!e.isInDevelopment,b=f?0:e.pct||0,p=t===d.id,x=f?`В разработке · ${e.plannedUnitsCount} ${K(e.plannedUnitsCount,"урок","урока","уроков")}`:`${g} из ${u} ${K(u,"урок","урока","уроков")} сдано`;return T`

      <div class="echelon-prog-card ${p?"is-active":""}" data-select-echelon="${d.id}" role="button" tabindex="0" aria-label="${d.label}. ${x}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${d.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${d.tier} · ${d.title}</span>

          </div>

          <span class="echelon-prog-card-badge ${d.badgeClass}">${f?"Скоро":b+"%"}</span>

        </div>

        <div class="echelon-prog-card-desc">${d.desc}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${f?0:Math.max(5,b)}%;background:${d.gradient||d.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${x}</span>

          ${p?T`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>`:T`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${d.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `}),n=t==="all",s=S.length,a=S.filter(L).length,i=Math.round(a/Math.max(1,s)*100),h=T`

    <div class="echelon-prog-card ${n?"is-active":""} ech-card-all-wrap" data-select-echelon="all" role="button" tabindex="0" aria-label="Сквозной курс, все ${s} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${i}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${s} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin">${kt("cd-fill cd-bar-fill",Math.max(5,i))}</div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${a} из ${s} уроков сдано</span>

        ${n?T`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>`:T`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>`}

      </div>

    </div>

  `;return T`${r}${h}`}function Gt(c,t){if(!c?.length)return"";let l=["I","II","III","IV","V","VI","VII","VIII"];return`
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам">
      <div class="pfc-rail-inner">
        ${c.map((n,s)=>{let a=n.units.length>0&&n.units.every(L),i=n.chapterNum===t,h=n.units.filter(L).length,d=n.units.length,e=Math.round(h/(d||1)*100),m=l[s]||s+1,g=a?"completed":i?"active":"locked",u=a?"Освоено 100%":i?`Текущая · ${h}/${d} (${e}%)`:`Заблокировано · 0/${d}`;return`
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${g} ${i?"is-active is-scroll-active":""}" 
              data-jump-chapter="${n.startIdx}"
              data-chapter-num="${n.chapterNum}"
              aria-label="Глава ${n.chapterNum}: ${v(n.shortTitle||"")}">
        <span class="pfc-rail-roman">${m}</span>
        <div class="pfc-rail-tooltip" role="tooltip">
          <span class="pfc-tooltip-title">Гл. ${n.chapterNum}: ${v(n.shortTitle||"")}</span>
          <span class="pfc-tooltip-sub">${u}</span>
        </div>
      </button>
    `}).join("")}
      </div>
    </nav>
  `}function qt(c,t,l){let r=F(X()),n=t?`Эшелон ${t.tier} · ${v(t.title)}`:"Раздел";return`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${l}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="serp-node-meta">В разработке</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro">
            <span>💼 Про</span>
          </button>
        </header>
        <div class="c-path-empty-card">
          <div class="u-zen-emoji">${t?t.icon:"🛠️"}</div>
          <div class="topic-badge u-mb-10">В разработке</div>
          <h2 class="serp-empty-title">${n}</h2>
          <p class="meta serp-empty-desc">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
          <div class="serp-empty-actions">
            <button type="button" class="btn btn-primary" data-select-echelon="${r.id}">${r.icon} Перейти к Эшелону ${r.tier} · ${v(r.shortTitle)} ➔</button>
            <button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button>
          </div>
        </div>
        ${Y(Q(c))}
      </div>
    </div>`}function et(c,t){let l=t.x-c.x,r=t.y-c.y;if(Math.abs(l)<1||r<=0)return` L ${t.x} ${t.y}`;let n=Math.min(Math.abs(l),Math.max(24,r-44)),s=Math.max(24,r-n),a=Math.round(s*.62),i=s-a,h=c.y+a,d=t.y-i,e=d-h,m=Math.hypot(l,e)||1,g=l/m,u=e/m,f=Math.min(18,a*.65,i*.65,m*.35);return` L ${c.x} ${(h-f).toFixed(1)} Q ${c.x} ${h.toFixed(1)} ${(c.x+g*f).toFixed(1)} ${(h+u*f).toFixed(1)} L ${(t.x-g*f).toFixed(1)} ${(d-u*f).toFixed(1)} Q ${t.x} ${d.toFixed(1)} ${t.x} ${(d+f).toFixed(1)} L ${t.x} ${t.y}`}function Kt(c,t,l){let s=[0,1,0,-1],a=70,i=[],h=[],d=[],e=[];t.forEach((p,x)=>{p.units.forEach(($,w)=>{e.length>0&&(a+=w===0?124:164);let M={x:380+(p.units.length===1?0:s[w%s.length])*94,y:a,type:"unit",unit:$,globalIdx:c.indexOf($)};i.push(M),e.push(M)});let k=p.units[p.units.length-1];if(k){a+=148;let $={x:380,y:a,type:"exam",chapter:p,endUnit:k};h.push($),e.push($)}if(x<t.length-1){a+=132;let $={x:380,y:a,type:"gate",chapter:t[x+1]};d.push($),e.push($)}});let m=e.length?e[e.length-1].y+160:800,g=e.length?`M ${e[0].x} ${e[0].y}`:"";for(let p=0;p<e.length-1;p++)g+=et(e[p],e[p+1]);let u=e.indexOf(i[l]||i[0]),f="";if(u>0&&e.length>0){f=`M ${e[0].x} ${e[0].y}`;for(let p=0;p<Math.min(u,e.length-1);p++)f+=et(e[p],e[p+1])}let b="";if(u<e.length-1&&e.length>0){b=`M ${e[u].x} ${e[u].y}`;for(let p=u;p<e.length-1;p++)b+=et(e[p],e[p+1])}return{unitCoords:i,examCoords:h,gateCoords:d,totalH:m,dPath:g,dProgress:f,dFuture:b}}function Wt(c,t){let l=O();return c.map(r=>{let n=r.chapter,s=n.units.filter(L).length,a=n.units.length>0&&s===n.units.length,i=n.chapterNum===t,h=(n.shortTitle||n.title||"").replace(/^[^\wА-Яа-яЁё]+/,"").replace(/Матрица Мастерства\s*/i,"").trim(),d=l?"rgba(255, 255, 255, 0.96)":"rgba(13, 20, 34, 0.96)",e=l?"drop-shadow(0 6px 18px rgba(15,23,42,0.10))":"drop-shadow(0 8px 24px rgba(0,0,0,0.55))",m=l?"rgba(15, 23, 42, 0.16)":"rgba(148, 163, 184, 0.30)",g=`${s}/${n.unitsCount}`;a?(m=l?"rgba(124, 58, 237, 0.48)":"rgba(52, 211, 153, 0.55)",g=`${s}/${n.unitsCount} ✓`):i&&(m=l?"rgba(217, 119, 6, 0.60)":"rgba(245, 158, 11, 0.60)");let u=`Глава ${n.chapterNum} · ${h}`,f=Math.max(340,Math.min(440,Math.round(u.length*7.8+96))),b=Math.round(f/2),p=f-36,x=-Math.round(p/2);return`
        <g class="chapter-milestone-pill ${a?"milestone--done":i?"milestone--active":"milestone--future"}" id="chapter-${n.chapterNum}-pill" data-chapter-num="${n.chapterNum}" data-chapter-title="${v(h)}" data-done-count="${s}" data-total-count="${n.unitsCount}" data-chapter-status="${a?"done":i?"active":"future"}" transform="translate(${r.x}, ${r.y})">
          <rect class="milestone-hit" x="${-b-8}" y="-22" width="${f+16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-b}" y="-20" width="${f}" height="40" rx="20" fill="${d}" stroke="${m}" stroke-width="1.3" filter="${e}"/>
          <foreignObject x="${x}" y="-14" width="${p}" height="28" class="serp-overlay-svg">
            <div xmlns="http://www.w3.org/1999/xhtml" class="serp-node-row">
              <span class="c-gate-title${a?" c-gate-title--done":i?"":" c-gate-title--muted"}" title="${v(u)}">${v(u)}</span>
              <span class="c-gate-status${a?" c-gate-status--done":i?" c-gate-status--active":""}">${g}</span>
            </div>
          </foreignObject>
        </g>`}).join("")}function Xt(c,t){let l=O(),r={hr:"💼",web:"🌐",backend:"⚡",architecture:"⚡",databases:"🗄️",infra:"⚙️",algorithms:"</>"};return c.map(n=>{let s=n.unit,a=n.globalIdx,i=z(s),h=i.fullyCompleted?"completed":a===t?"active":"unlocked",d=h==="completed",e=h==="active",m=!d&&!e&&i.unitPct>0,g=r[W(s.id).key]||"</>",u=R(s.id,s.title),f=l?d?"rgba(124, 58, 237, 0.42)":e?"#d97706":m?"rgba(217, 119, 6, 0.45)":"rgba(15, 23, 42, 0.14)":d?"rgba(16, 185, 129, 0.45)":e?"#f59e0b":m?"rgba(245, 158, 11, 0.42)":"rgba(51, 65, 85, 0.55)",b=l?d?"#0f172a":e||m?"#78350f":"#334155":d?"#e2e8f0":e?"#fef3c7":m?"#fde68a":"#94a3b8",p="";d?p=l?`<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`:`<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`:e?p=l?'<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>':'<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>':m?p=l?`<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${i.unitPct}%</text>`:`<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${i.unitPct}%</text>`:p=l?`<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${g}</text>`:`<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${g}</text>`;let x=l?e?"rgba(255, 251, 235, 0.98)":d?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.90)":e?"rgba(30, 19, 4, 0.96)":d?"rgba(15, 23, 42, 0.92)":"rgba(15, 23, 42, 0.85)",k=Math.max(e?156:134,Math.min(228,Math.round(u.length*(e?7.6:7)+34)));return`
        <g class="hex-tactile-node path-node hex-node--${h} ${e?"hex-node--active active":""}" ${e?'id="active-target-lesson"':""} data-unit-id="${s.id}" data-node-idx="${a}" data-title="${v(u)}" data-status="${h}" data-desc="${v(s.desc||"Уроки темы и практические задачи.")}" transform="translate(${n.x}, ${n.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${p}</g>
          <rect class="path-node-pill" x="${-Math.round(k/2)}" y="${e?34:29}" width="${k}" height="${e?26:23}" rx="${e?13:11.5}" fill="${x}" stroke="${f}" stroke-width="${e?1.4:1}" ${e?'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"':""} pointer-events="none"/>
          <text class="path-node-text" y="${e?51:44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${e?11.5:10.5}" font-weight="${e?"800":"600"}" fill="${b}" pointer-events="none">${v(u)}</text>
        </g>`}).join("")}function Jt(c){let t=O();return c.map(l=>{let r=l.chapter,n=l.endUnit,s=W(n.id),a=(I.passedUnitTests||[]).includes(n.id),i=a?"done":"open";return`
        <g class="hex-challenge-node hex-challenge-node--${i}" data-challenge-route="#${s.routePrefix}/unittest/${n.id}" data-challenge-status="${i}" data-challenge-title="Аттестация: ${v(r.shortTitle||r.title)}" transform="translate(${l.x}, ${l.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">
            <circle r="23" fill="${a?t?"#7c3aed":"#059669":t?"#d97706":"#b45309"}" stroke="${a?t?"#5b21b6":"#34d399":t?"#b45309":"#fde047"}" stroke-width="2.2" filter="drop-shadow(0 0 ${t?a?"14px rgba(109,40,217,0.62)":"16px rgba(217,119,6,0.68)":"16px rgba(245,158,11,0.75)"})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text>
          </g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${t?a?"rgba(255,255,255,0.96)":"rgba(255,251,235,0.96)":"rgba(30, 41, 59, 0.95)"}" stroke="${a?t?"#7c3aed":"#34d399":t?"#d97706":"#fde047"}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${a?t?"#5b21b6":"#34d399":t?"#92400e":"#fde047"}" pointer-events="none">${a?"✓ Аттестация сдана":"Зачёт Главы (8 вопр.)"}</text>
        </g>`}).join("")}function Yt(c,t){let l=dt(),r=c==="all"?l.length-1:l.indexOf(c),n=r>=0&&r+1<l.length?l[r+1]:null,s=n?F(n):null,a=t?t.title:"Курс";return s?`
      <div class="next-echelons-bridge c-bridge-box" id="finale-section">
        <div class="u-zen-icon-26">${s.icon}</div>
        <h3 class="u-zen-title-16">Следующий этап: ${v(s.title)}</h3>
        <p class="u-zen-sub-12">После завершения «${v(a)}» переходите к Эшелону ${s.tier}.</p>
        <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-select-echelon="${s.id}">
          Перейти к Эшелону ${s.tier} · ${v(s.shortTitle)}
        </button>
      </div>`:`
    <div class="next-echelons-bridge c-bridge-box" id="finale-section">
      <div class="u-zen-icon-26">🏆</div>
      <h3 class="u-zen-title-16">Финальный рубеж подготовки</h3>
      <p class="u-zen-sub-12">Проверьте готовность в симуляторе технического собеседования.</p>
      <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-ui-click="goto-mock">
        Открыть симулятор собеседования
      </button>
    </div>`}function Re(c){let t=c||{};nt();let l=t.echelon!==void 0?t.echelon:I?.selectedEchelon||X(),r=l==="all"?"all":_(l),{units:n,chapters:s}=pt(r,S),a=r==="all"?null:F(r),i=a?`${a.icon} Эшелон ${a.tier}`:"🌐 Все 4 эшелона";if(!n||n.length===0)return y(qt(r,a,i));let h=n.findIndex(j=>!L(j));h===-1&&(h=Math.max(0,n.length-1));let d=n[h]||n[0]||S[0],e=s.find(j=>j.units.some(D=>D.id===d.id))||s[0]||{num:1,chapterNum:1,shortTitle:"Python Core",units:n},m=e.chapterNum||e.num||1,g=e.units?e.units.filter(L).length:0,u=e.units?e.units.length:1,{unitCoords:f,examCoords:b,gateCoords:p,totalH:x,dPath:k,dProgress:$,dFuture:w}=Kt(n,s,h),N=Wt(p,m),M=Xt(f,h),P=Jt(b),C=O();return T`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${i}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="serp-node-label">Глава ${m}: ${g}/${u} ✓</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button>
        </header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap serp-svg-canvas" viewBox="0 0 760 ${x}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${C?"#8b5cf6":"#34d399"}"/><stop offset="100%" stop-color="${C?"#6d28d9":"#10b981"}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${C?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/><stop offset="50%" stop-color="${C?"rgba(124,58,237,0.05)":"rgba(16,185,129,0.05)"}"/><stop offset="100%" stop-color="${C?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/>
            </linearGradient>
          </defs>
          <path d="${k}" fill="none" stroke="${C?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${$?T`<path d="${$}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>`:""}
          ${$?T`<path d="${$}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>`:""}
          ${w?T`<path d="${w}" fill="none" stroke="${C?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>`:""}
          ${y(N)}
          ${y(M)}
          ${y(P)}
        </svg>

        ${y(Yt(r,a))}

        <button type="button" class="floating-beacon-fab is-pulsing c-beacon-fab" id="horizonBeacon" title="К текущему уроку">
          <span class="beacon-arrow c-beacon-arrow" id="beaconArrow">↑</span>
          <span>К уроку</span>
        </button>

        <div class="silk-backdrop" id="silkBackdrop"></div>
        <div class="silk-sheet" id="silkSheet">
          <div class="popover-arrow"></div><div class="sheet-handle"></div>
          <button type="button" class="sheet-close-btn" id="silkCloseBtn" aria-label="Закрыть">✕</button>
          <div class="sheet-head-row">
            <div class="sheet-head-main"><div class="sheet-tag" id="sheetTag">Тема в работе</div><h3 class="sheet-title" id="sheetTitle">Название темы</h3></div>
            <div class="sheet-pct-badge u-hidden" id="sheetPct" aria-label="Прогресс темы"></div>
          </div>
          <div id="sheetTechChips" class="sheet-syllabus-list"></div>
          <p class="sheet-desc" id="sheetDesc"></p>
          <button type="button" class="sheet-action-btn sheet-action-btn--primary" id="silkBtn">Начать урок</button>
        </div>

        ${Y(Q(String(l)))}
      </div>
      ${y(Gt(s,m))}
    </div>`}export{ve as a,Q as b,Re as c};
