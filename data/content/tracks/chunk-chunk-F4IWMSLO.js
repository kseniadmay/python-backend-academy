import{d as zt,e as qt}from"./chunk-chunk-2LLDFXSW.js";import{g as jt}from"./chunk-chunk-XCLBDWHC.js";import{A as Xt,C as Yt,b as ht,d as mt,f as _t,h as Ft,i as Ut,l as Rt,r as Vt,s as Gt,u as Kt,w as Qt,y as Wt}from"./chunk-chunk-X2BRFCNT.js";import{a as X}from"./chunk-chunk-R4YY4WOL.js";import{Aa as ot,Ba as gt,Cc as dt,Cf as At,Ec as Tt,Fc as wt,Gd as Dt,Ib as F,Kf as Ot,Lc as Q,Mc as Mt,Qc as V,Rb as vt,Rc as R,Rd as Ht,Sb as q,Sd as at,Tb as tt,Tc as W,Td as nt,Uc as It,Vc as O,Wa as z,Wb as lt,Xd as Et,Yc as st,Zb as E,Zc as pt,_b as K,ac as A,cc as kt,dc as rt,ea as J,ec as ct,fa as I,fd as St,gc as et,gd as Pt,hc as U,hd as ut,id as Ct,jb as Z,jc as xt,kb as $t,kc as yt,ld as Lt,m as w,md as Nt,mf as Bt,o as M,r as $,va as d,wa as H,ya as G,za as ft}from"./chunk-chunk-NHPFTHIF.js";function Zt(l,t,i,r,a,s,o){let n=[],p=0;if(o.forEach(c=>{let e=c.kId,b=E[e]||{title:e},g=I.readNotes.includes(e),h=d.tab==="theory"&&e===t,f=String(b.title||e).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim()||e;h&&(p=n.length),n.push({isActive:h,isDone:g,title:`Конспект: ${f}`,attrs:`data-py-select-k="${e}" data-py-skill-id="${l.id}"`}),(c.deckIds||[]).forEach(m=>{let u=K[m]||{},y=wt(m),k=d.tab==="cards"&&i===m,v=(u.title||m).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim();k&&(p=n.length),n.push({isActive:k,isDone:y,extraCls:"dot-card",title:`Карточки: ${v}`,attrs:`data-py-select-f="${m}"`})}),(c.taskIds||[]).forEach((m,u)=>{let y=z[m]||{},k=s[m]==="solved"||s[String(m)]==="solved",v=d.tab==="code"&&String(r)===String(m),C=String(y.title||"Задание "+(u+1)).replace(/`/g,"").trim();v&&(p=n.length),n.push({isActive:v,isDone:k,title:`Практика: ${C}`,attrs:`data-py-select-task="${m}"`})})}),d.tab==="exam"){let c=(I.passedUnitTests||[]).includes(l.unitId);p=n.length,n.push({isActive:!0,isDone:c,extraCls:"milestone",title:`Рубежный зачёт: ${a}`,attrs:`data-py-select-exam="${l.unitId}"`})}return Xt(n,p,Bt(),"radar-dots-necklace")}function te(l,t,i,r,a,s){let o=F()?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",n=`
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

      ${Ot(i,o,{echelon:!0,title:`Прогресс эшелона: ${i}%`})}
    </header>
  `,p='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',c=`Эшелон ${t||1}`,e=String(l.title||l.name||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),b=e.match(/^(.*?)\s*\((.*?)\)$/),g=b&&b[1].trim()?b[1].trim():e,h=d.tab==="exam"?a:g||a,f=(s.split(/\s*[·•–—]\s*|:\s+/)[0]||s).trim(),m=!!(h&&h!==s&&h!==f),u=`
    <div class="topic-eyebrow-track psk-outer-gap">
      <div class="psk-stack-lg">
        <div class="psk-center-row">
          ${r}
        </div>
        <nav class="srs-note-breadcrumbs psk-crumb-bar" aria-label="Путь урока">
          <a href="#/path" class="srs-breadcrumb-track crumb-track" title="На Путь обучения">${p}<span>${w(c)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${m?`
            <a href="#/path" class="srs-breadcrumb-topic crumb-topic" title="На Путь обучения: ${w(h)}">${w(h)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `:""}
          <span class="srs-breadcrumb-skill crumb-skill" title="${w(s)}">${w(f)}</span>
        </nav>
      </div>
    </div>`;return{srsHeaderHTML:n,eyebrowDotsHTML:u}}function ee(l,t,i,r,a,s,o,n,p){let c=I.readNotes.includes(t),e='<div class="scroll-feed lesson-theory" id="py-theory-text">'+n.slice(0,p+1).map((v,C)=>`<div class="feed-chunk ${C<p?"feed-chunk-prev":"feed-chunk-new"}" data-chunk-idx="${C}">${v}</div>`).join("")+"</div>",b=p+1<n.length,g="",h="Дальше";if(b)g='data-chunk-more="py"',h="Дальше";else if(a+1<r.length)g=`data-py-next-step="${a+1}"`,h="Следующий шаг";else{let v=Nt(t,l);g=`${v.attrName}="${v.attrVal}"`,h=v.text}let m=`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${Gt({id:"py-quanta-beads",items:r,currentIdx:a,jumpAttr:"data-py-jump-step",isDoneAt:v=>!!(c||I.completedNoteSteps&&I.completedNoteSteps[`${t}:${v}`])})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${g}>
        <span>${h}</span>
      </button>
    </div>`,u=(i&&i.title?i.title:t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),y=`
    <main class="srs-card-stage srs-stage-seamless u-stage-shell">
      <div class="srs-note-content-area srs-note-card-clean psk-bare-box">
        <h2 class="psk-page-title">
          <span class="psk-title-strong">${ht(s||o||u)}</span>
        </h2>

        ${e}
      </div>
    </main>`,k=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${m}
    </footer>`;return{bodyHTML:y,theoryFixedDockHTML:k}}function se(l,t,i){if(d.sessionFid===t&&Array.isArray(d.sessionQueue)&&d.sessionQueueOriginalLen===i.length)return;let r=I.readingPositions&&I.readingPositions[l.id]||{},a=r.deckPositions&&r.deckPositions[t]||{},s=typeof a.sessionPos=="number"?a.sessionPos:r.fId===t&&typeof r.sessionPos=="number"?r.sessionPos:r.fId===t&&typeof r.cardIdx=="number"?r.cardIdx:d.sessionFid===t&&typeof d.sessionPos=="number"?d.sessionPos:0,o=typeof a.sessionDone=="boolean"?a.sessionDone:r.fId===t&&!!r.sessionDone;d.sessionFid=t,d.sessionQueue=i.map((n,p)=>p),d.sessionQueueOriginalLen=i.length,d.sessionRescuedMap={},d.sessionPos=o?i.length:Math.max(0,Math.min(s,Math.max(0,i.length-1))),d.cardIdx=d.sessionPos,d.sessionRepeats=typeof a.sessionRepeats=="number"?a.sessionRepeats:r.fId===t&&typeof r.sessionRepeats=="number"?r.sessionRepeats:d.sessionRepeats||0,d.sessionLearned=typeof a.sessionLearned=="number"?a.sessionLearned:r.fId===t&&typeof r.sessionLearned=="number"?r.sessionLearned:d.sessionLearned||0,d.sessionDone=!!o,d.cardFlipped=!1}function ae(l,t,i,r,a){let s=Lt(t,l)||d.kId||l.kIds&&l.kIds[0]||null,o=r.find(h=>h.kId===s),n=o?o.deckIds:Pt(s,l),p=n.indexOf(t),c=p>=0&&p+1<n.length,e="",b="";if(c){let h=n[p+1];e=`К следующей колоде: «${((K[h]||{}).title||h).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-select-f="${h}"`}else{let h=o?o.taskIds:ut(s,l);if(h.length>0){let f=h[0];e=`Перейти к практике: «${(z[f]||{}).title||"Задание "+(a.indexOf(f)+1)}»`,b=`data-py-select-task="${f}"`}else{let f=(l.kIds||[]).indexOf(s);if(f>=0&&f+1<(l.kIds||[]).length){let m=l.kIds[f+1];e=`К следующему конспекту: «${((E[m]||{}).title||m).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${m}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${l.unitId}"`}}return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen psk-done-hero">
      ${i.length===0?'<div class="psk-done-emoji">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>':'<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>'}
      <div class="psk-center-col">
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta c-sk-done-cta" ${b}>
          <span class="psk-wrap-anywhere">${w(e)}</span>
        </button>
        ${i.length>0?'<button type="button" class="btn btn-ghost psk-ghost-btn" data-py-restart-deck title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>':""}
      </div>
    </div>`}function ne(l,t,i,r){let s=(K[t]||{id:t,title:t,cards:[]}).cards||[];if(se(l,t,s),d.sessionDone||s.length===0)return ae(l,t,s,i,r);let o=Array.isArray(d.sessionQueue)&&d.sessionQueue.length>0?d.sessionQueue.length:s.length,n=Math.max(0,Math.min(d.sessionPos,Math.max(0,o-1))),p=d.sessionQueue&&d.sessionQueue[n]!==void 0?d.sessionQueue[n]:Math.min(n,Math.max(0,s.length-1)),c=s[p]||{q:"Карточка не найдена",a:""},e=t+":"+p,b=!d.cardFlipped&&(d.rescueCardKey===e||At(e)),g=b?Ft(c.a,c.q,e):"";return`
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage u-w100-700-bold">
        <div class="fc-card demo-card ${d.cardFlipped?"is-flipped fc-card--flipped":""} psk-card-hit" id="srs-active-card" data-flipped="${d.cardFlipped?"true":"false"}" data-py-flip-card>
          <div class="card-face card-front fc-card-front">
            ${Wt(e,n,o,"data-py-rescue-card",b,!0,!1)}
            <div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${mt(c.q)}</div>
            ${g}
          </div>

          <div class="card-face card-back fc-card-back">
            ${Yt(e,n,o,"data-py-flip-card",!0,!0,!1)}
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub">${mt(c.q)}</div>
              <div class="fc-divider c-fc-divider"></div>
              <div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${_t(c.a)}</div>
            </div>
          </div>
        </div>
      </main>

      ${Qt(null,d.cardFlipped,"data-py-rate-card","data-py-flip-card",Vt({id:"py-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${n+1} из ${o}`,beadsHTML:Kt(n,o)}))}
    </div>`}function ie(l,t,i,r,a){let s=Ct(t,l)||d.kId||l.kIds&&l.kIds[0]||null,o=r.find(m=>m.kId===s),n=o?o.taskIds:ut(s,l),p=n.findIndex(m=>String(m)===String(t)),c=p>=0&&p+1<n.length,e="",b="";if(c){let m=n[p+1];e=`Следующая задача: «${(z[m]||{}).title||"Задание "+(i.indexOf(m)+1)}»`,b=`data-py-next-task-btn="${m}"`}else{let m=(l.kIds||[]).indexOf(s);if(m>=0&&m+1<(l.kIds||[]).length){let u=l.kIds[m+1];e=`К следующему конспекту: «${((E[u]||{}).title||u).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${u}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${l.unitId}"`}let g=z[t]||{id:t,title:"Задание "+(i.indexOf(t)+1),desc:"",initialCode:""},h=qt(g),f="";return s&&E[s]&&(f=(E[s].steps||[]).map((u,y)=>{let k=(u.title||"Шаг "+(y+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim();return`<div class="u-mb-14">
          <h4 class="psk-card-kicker">${ht(k)}</h4>
          <div>${Ut(u.html||"")}</div>
        </div>`}).join("")),zt({task:g,editorId:"py-skill-editor",codeDraft:d.codeDraft,runStatus:d.runStatus,runOutput:d.runOutput,socraticHints:h,hintLevel:d.hintLevel||0,isSolved:a[g.id]==="solved",mobTab:d.mobPracticeTab,context:"sprint",nextBtnLabel:e,nextBtnAttr:b,runBtnAttr:`data-py-run-task="${g.id}"`,resetBtnAttr:`data-py-reset-task="${g.id}"`,hintBtnAttr:"data-py-task-hint",mobTabAttr:"data-py-practice-tab",drawerTab:d.drawerTab||"tests",drawerCollapsed:d.drawerCollapsed,accSliceOpen:!!d.accSliceOpen,accSocratesOpen:!!d.accSocratesOpen,ownerKid:s,noteHtml:f,failedAttempts:d.failedAttempts||0,lastSrsResult:d.lastSrsResult||null})}function oe(l,t,i){let r=(I.passedUnitTests||[]).includes(l.unitId),a=A.find(p=>p.id===l.unitId)||null,s=a?et(a):null,o=[];s&&!s.allMaterialsDone&&(s.remainingNotes>0&&o.push(`конспектов: ${s.remainingNotes}`),s.remainingDecks>0&&o.push(`колод карточек: ${s.remainingDecks}`),s.remainingTasks>0&&o.push(`задач: ${s.remainingTasks}`));let n=r?s&&s.fullyCompleted?"Рубежный зачёт и все материалы темы пройдены — освоение 100%.":`Рубежный зачёт сдан (+20%, прогресс темы ${s?s.unitPct:20}%). Для 100% осталось пройти: ${o.join(", ")}.`:"Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.";return`
    <div class="card srs-empty-glow-card psk-done-card">
      <div class="psk-hero-emoji">${r?"👑":"🏆"}</div>
      <h2 class="u-zen-title-lg">Рубежный зачёт: ${w(i)}</h2>
      <p class="psk-empty-desc">${n}</p>
      <a href="#${t.routePrefix}/unittest/${l.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta psk-link-wide">
        <span>${r?"Пройти зачёт ещё раз":"Начать рубежный зачёт"}</span>
      </a>
    </div>`}function Oe(l){let t=Dt(l),i=kt(t.id),r=nt(t.id),a=Z(),s=jt(d.sprintCelebration),o=d.kId||t.kIds&&t.kIds[0],n=E[o]||{id:o,title:o,steps:[{title:o,html:"<p>Конспект загружается.</p>"}]},p=n.steps||[],c=Math.min(d.stepIdx,Math.max(0,p.length-1)),e=p[c]||{title:n.title,html:""},b=(e.title||"Шаг "+(c+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),g=b.replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),h=Rt(e,g),f=Math.min(d.chunkIdx||0,Math.max(0,h.length-1)),m=r||1,u=W(m).pct||0,y=u>0?u:35,k=A.find(j=>j.id===t.unitId)||{skills:[t],title:t.title||""},v=q(k.id,k.title||t.title||""),C=vt(t),S=d.fId&&C.includes(d.fId)?d.fId:C&&C[0],L=Tt(t);d.tab==="code"&&L.length===0&&(d.tab="theory");let P=L.length?L.some(j=>String(j)===String(d.taskId))?d.taskId:L[0]:null,N=St(t),x=Zt(t,o,S,P,v,a,N),T="";d.tab==="theory"?T=(n&&n.title||o||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="cards"?T=((K[S]||{}).title||S||"").replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="code"?T=(P!==null?(z[Number(P)]||{}).title:"")||"Задание "+(P!==null?L.indexOf(P)+1:1):d.tab==="exam"&&(T="Рубежный зачёт: "+v);let{srsHeaderHTML:D,eyebrowDotsHTML:_}=te(t,m,y,x,v,T),B="",Y="";if(d.tab==="theory"){let j=ee(t,o,n,p,c,g,b,h,f);B=j.bodyHTML,Y=j.theoryFixedDockHTML}else d.tab==="cards"?B=ne(t,S,N,L):d.tab==="code"?B=String(ie(t,P,L,N,a)):d.tab==="exam"&&(B=oe(t,i,v));return d.tab==="theory"||d.tab==="exam"?$`
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">
        ${M(D)}
        ${M(_)}
        ${M(B)}
        ${M(s)}
        ${d.tab==="theory"?M(Y):""}
      </div>`:d.tab==="cards"?$`
      <div class="container cards-hub-container lesson-monolith-shell psk-wrap-md">
        ${M(D)}
        ${M(_)}
        ${M(B)}
        ${M(s)}
      </div>`:$`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${M(D)}
      ${M(_)}
      ${M(B)}
      ${M(s)}
    </div>`}function it(l){let t=l==="all"?"all":V(l),r=st().map(c=>{let e=W(c.id),b=e.units||[],g=b.filter(O).length,h=b.length,f=!!e.isInDevelopment,m=f?0:e.pct||0,u=t===c.id,y=f?`В разработке · ${e.plannedUnitsCount} ${tt(e.plannedUnitsCount,"урок","урока","уроков")}`:`${g} из ${h} ${tt(h,"урок","урока","уроков")} сдано`;return $`

      <div class="echelon-prog-card ${u?"is-active":""}" data-select-echelon="${c.id}" role="button" tabindex="0" aria-label="${c.label}. ${y}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${c.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${c.tier} · ${c.title}</span>

          </div>

          <span class="echelon-prog-card-badge ${c.badgeClass}">${f?"Скоро":m+"%"}</span>

        </div>

        <div class="echelon-prog-card-desc">${c.desc}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${f?0:Math.max(5,m)}%;background:${c.gradient||c.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${y}</span>

          ${u?$`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>`:$`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${c.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `}),a=t==="all",s=A.length,o=A.filter(O).length,n=Math.round(o/Math.max(1,s)*100),p=$`

    <div class="echelon-prog-card ${a?"is-active":""} ech-card-all-wrap" data-select-echelon="all" role="button" tabindex="0" aria-label="Сквозной курс, все ${s} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${n}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${s} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin">${X("cd-fill cd-bar-fill",Math.max(5,n))}</div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${o} из ${s} уроков сдано</span>

        ${a?$`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>`:$`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>`}

      </div>

    </div>

  `;return $`${r}${p}`}function le(l,t){if(!l||!l.length)return"";let i=["I","II","III","IV","V","VI","VII","VIII"];return`
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам">
      <div class="pfc-rail-inner">
        ${l.map((a,s)=>{let o=a.units.length>0&&a.units.every(O),n=a.chapterNum===t,p=a.units.filter(O).length,c=a.units.length,e=Math.round(p/(c||1)*100),b=i[s]||s+1,g=o?"completed":n?"active":"locked",h=o?"Освоено 100%":n?`Текущая · ${p}/${c} (${e}%)`:`Заблокировано · 0/${c}`;return`
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${g} ${n?"is-active is-scroll-active":""}" 
              data-jump-chapter="${a.startIdx}"
              data-chapter-num="${a.chapterNum}"
              aria-label="Глава ${a.chapterNum}: ${w(a.shortTitle||"")}">
        <span class="pfc-rail-roman">${b}</span>
        <div class="pfc-rail-tooltip" role="tooltip">
          <span class="pfc-tooltip-title">Гл. ${a.chapterNum}: ${w(a.shortTitle||"")}</span>
          <span class="pfc-tooltip-sub">${h}</span>
        </div>
      </button>
    `}).join("")}
      </div>
    </nav>
  `}function re(l,t,i){let r=R(pt()),a=t?`Эшелон ${t.tier} · ${w(t.title)}`:"Раздел";return`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${i}</span><span class="u-badge-tiny">▼</span>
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
          <h2 class="serp-empty-title">${a}</h2>
          <p class="meta serp-empty-desc">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
          <div class="serp-empty-actions">
            <button type="button" class="btn btn-primary" data-select-echelon="${r.id}">${r.icon} Перейти к Эшелону ${r.tier} · ${w(r.shortTitle)} ➔</button>
            <button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button>
          </div>
        </div>
        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div>
        <div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
          <div class="path-echelon-modal-handle"></div>
          <div class="path-echelon-modal-head">
            <div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
            </div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
          </div>
          <div class="path-echelon-cards-list">${it(l)}</div>
        </div>
      </div>
    </div>`}function bt(l,t){let i=t.x-l.x,r=t.y-l.y;if(Math.abs(i)<1||r<=0)return` L ${t.x} ${t.y}`;let a=Math.min(Math.abs(i),Math.max(24,r-44)),s=Math.max(24,r-a),o=Math.round(s*.62),n=s-o,p=l.y+o,c=t.y-n,e=c-p,b=Math.hypot(i,e)||1,g=i/b,h=e/b,f=Math.min(18,o*.65,n*.65,b*.35);return` L ${l.x} ${(p-f).toFixed(1)} Q ${l.x} ${p.toFixed(1)} ${(l.x+g*f).toFixed(1)} ${(p+h*f).toFixed(1)} L ${(t.x-g*f).toFixed(1)} ${(c-h*f).toFixed(1)} Q ${t.x} ${c.toFixed(1)} ${t.x} ${(c+f).toFixed(1)} L ${t.x} ${t.y}`}function ce(l,t,i){let s=[0,1,0,-1],o=70,n=[],p=[],c=[],e=[];t.forEach((u,y)=>{u.units.forEach((v,C)=>{e.length>0&&(o+=C===0?124:164);let L={x:380+(u.units.length===1?0:s[C%s.length])*94,y:o,type:"unit",unit:v,globalIdx:l.indexOf(v)};n.push(L),e.push(L)});let k=u.units[u.units.length-1];if(k){o+=148;let v={x:380,y:o,type:"exam",chapter:u,endUnit:k};p.push(v),e.push(v)}if(y<t.length-1){o+=132;let v={x:380,y:o,type:"gate",chapter:t[y+1]};c.push(v),e.push(v)}});let b=e.length?e[e.length-1].y+160:800,g=e.length?`M ${e[0].x} ${e[0].y}`:"";for(let u=0;u<e.length-1;u++)g+=bt(e[u],e[u+1]);let h=e.indexOf(n[i]||n[0]),f="";if(h>0&&e.length>0){f=`M ${e[0].x} ${e[0].y}`;for(let u=0;u<Math.min(h,e.length-1);u++)f+=bt(e[u],e[u+1])}let m="";if(h<e.length-1&&e.length>0){m=`M ${e[h].x} ${e[h].y}`;for(let u=h;u<e.length-1;u++)m+=bt(e[u],e[u+1])}return{unitCoords:n,examCoords:p,gateCoords:c,totalH:b,dPath:g,dProgress:f,dFuture:m}}function de(l,t){let i=F();return l.map(r=>{let a=r.chapter,s=a.units.filter(O).length,o=a.units.length>0&&s===a.units.length,n=a.chapterNum===t,p=(a.shortTitle||a.title||"").replace(/^[^\wА-Яа-яЁё]+/,"").replace(/Матрица Мастерства\s*/i,"").trim(),c=i?"rgba(255, 255, 255, 0.96)":"rgba(13, 20, 34, 0.96)",e=i?"drop-shadow(0 6px 18px rgba(15,23,42,0.10))":"drop-shadow(0 8px 24px rgba(0,0,0,0.55))",b=i?"rgba(15, 23, 42, 0.16)":"rgba(148, 163, 184, 0.30)",g=`${s}/${a.unitsCount}`;o?(b=i?"rgba(124, 58, 237, 0.48)":"rgba(52, 211, 153, 0.55)",g=`${s}/${a.unitsCount} ✓`):n&&(b=i?"rgba(217, 119, 6, 0.60)":"rgba(245, 158, 11, 0.60)");let h=`Глава ${a.chapterNum} · ${p}`,f=Math.max(340,Math.min(440,Math.round(h.length*7.8+96))),m=Math.round(f/2),u=f-36,y=-Math.round(u/2);return`
        <g class="chapter-milestone-pill ${o?"milestone--done":n?"milestone--active":"milestone--future"}" id="chapter-${a.chapterNum}-pill" data-chapter-num="${a.chapterNum}" data-chapter-title="${w(p)}" data-done-count="${s}" data-total-count="${a.unitsCount}" data-chapter-status="${o?"done":n?"active":"future"}" transform="translate(${r.x}, ${r.y})">
          <rect class="milestone-hit" x="${-m-8}" y="-22" width="${f+16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-m}" y="-20" width="${f}" height="40" rx="20" fill="${c}" stroke="${b}" stroke-width="1.3" filter="${e}"/>
          <foreignObject x="${y}" y="-14" width="${u}" height="28" class="serp-overlay-svg">
            <div xmlns="http://www.w3.org/1999/xhtml" class="serp-node-row">
              <span class="c-gate-title${o?" c-gate-title--done":n?"":" c-gate-title--muted"}" title="${w(h)}">${w(h)}</span>
              <span class="c-gate-status${o?" c-gate-status--done":n?" c-gate-status--active":""}">${g}</span>
            </div>
          </foreignObject>
        </g>`}).join("")}function pe(l,t){let i=F(),r={hr:"💼",web:"🌐",backend:"⚡",architecture:"⚡",databases:"🗄️",infra:"⚙️",algorithms:"</>"};return l.map(a=>{let s=a.unit,o=a.globalIdx,n=et(s),p=n.fullyCompleted?"completed":o===t?"active":"unlocked",c=p==="completed",e=p==="active",b=!c&&!e&&n.unitPct>0,g=r[rt(s.id).key]||"</>",h=q(s.id,s.title),f=i?c?"rgba(124, 58, 237, 0.42)":e?"#d97706":b?"rgba(217, 119, 6, 0.45)":"rgba(15, 23, 42, 0.14)":c?"rgba(16, 185, 129, 0.45)":e?"#f59e0b":b?"rgba(245, 158, 11, 0.42)":"rgba(51, 65, 85, 0.55)",m=i?c?"#0f172a":e||b?"#78350f":"#334155":c?"#e2e8f0":e?"#fef3c7":b?"#fde68a":"#94a3b8",u="";c?u=i?`<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`:`<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`:e?u=i?'<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>':'<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>':b?u=i?`<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${n.unitPct}%</text>`:`<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${n.unitPct}%</text>`:u=i?`<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${g}</text>`:`<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${g}</text>`;let y=i?e?"rgba(255, 251, 235, 0.98)":c?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.90)":e?"rgba(30, 19, 4, 0.96)":c?"rgba(15, 23, 42, 0.92)":"rgba(15, 23, 42, 0.85)",k=Math.max(e?156:134,Math.min(228,Math.round(h.length*(e?7.6:7)+34)));return`
        <g class="hex-tactile-node path-node hex-node--${p} ${e?"hex-node--active active":""}" ${e?'id="active-target-lesson"':""} data-unit-id="${s.id}" data-node-idx="${o}" data-title="${w(h)}" data-status="${p}" data-desc="${w(s.desc||"Уроки темы и практические задачи.")}" transform="translate(${a.x}, ${a.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${u}</g>
          <rect class="path-node-pill" x="${-Math.round(k/2)}" y="${e?34:29}" width="${k}" height="${e?26:23}" rx="${e?13:11.5}" fill="${y}" stroke="${f}" stroke-width="${e?1.4:1}" ${e?'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"':""} pointer-events="none"/>
          <text class="path-node-text" y="${e?51:44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${e?11.5:10.5}" font-weight="${e?"800":"600"}" fill="${m}" pointer-events="none">${w(h)}</text>
        </g>`}).join("")}function ue(l){let t=F();return l.map(i=>{let r=i.chapter,a=i.endUnit,s=rt(a.id),o=(I.passedUnitTests||[]).includes(a.id),n=o?"done":"open";return`
        <g class="hex-challenge-node hex-challenge-node--${n}" data-challenge-route="#${s.routePrefix}/unittest/${a.id}" data-challenge-status="${n}" data-challenge-title="Аттестация: ${w(r.shortTitle||r.title)}" transform="translate(${i.x}, ${i.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">
            <circle r="23" fill="${o?t?"#7c3aed":"#059669":t?"#d97706":"#b45309"}" stroke="${o?t?"#5b21b6":"#34d399":t?"#b45309":"#fde047"}" stroke-width="2.2" filter="drop-shadow(0 0 ${t?o?"14px rgba(109,40,217,0.62)":"16px rgba(217,119,6,0.68)":"16px rgba(245,158,11,0.75)"})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text>
          </g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${t?o?"rgba(255,255,255,0.96)":"rgba(255,251,235,0.96)":"rgba(30, 41, 59, 0.95)"}" stroke="${o?t?"#7c3aed":"#34d399":t?"#d97706":"#fde047"}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${o?t?"#5b21b6":"#34d399":t?"#92400e":"#fde047"}" pointer-events="none">${o?"✓ Аттестация сдана":"Зачёт Главы (8 вопр.)"}</text>
        </g>`}).join("")}function he(l,t){let i=Mt(),r=l==="all"?i.length-1:i.indexOf(l),a=r>=0&&r+1<i.length?i[r+1]:null,s=a?R(a):null,o=t?t.title:"Курс";return s?`
      <div class="next-echelons-bridge c-bridge-box" id="finale-section">
        <div class="u-zen-icon-26">${s.icon}</div>
        <h3 class="u-zen-title-16">Следующий этап: ${w(s.title)}</h3>
        <p class="u-zen-sub-12">После завершения «${w(o)}» переходите к Эшелону ${s.tier}.</p>
        <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-select-echelon="${s.id}">
          Перейти к Эшелону ${s.tier} · ${w(s.shortTitle)}
        </button>
      </div>`:`
    <div class="next-echelons-bridge c-bridge-box" id="finale-section">
      <div class="u-zen-icon-26">🏆</div>
      <h3 class="u-zen-title-16">Финальный рубеж подготовки</h3>
      <p class="u-zen-sub-12">Проверьте готовность в симуляторе технического собеседования.</p>
      <button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-ui-click="goto-mock">
        Открыть симулятор собеседования
      </button>
    </div>`}function is(l){l=l||{},J();let t=l.echelon!==void 0?l.echelon:I&&I.selectedEchelon||pt(),i=t==="all"?"all":V(t),{units:r,chapters:a}=It(i,A),s=i==="all"?null:R(i),o=i==="all"?"🌐 Все 4 эшелона":`${s.icon} Эшелон ${s.tier}`;if(!r||r.length===0)return M(re(i,s,o));let n=r.findIndex(N=>!O(N));n===-1&&(n=Math.max(0,r.length-1));let p=r[n]||r[0]||A[0],c=a.find(N=>N.units.some(x=>x.id===p.id))||a[0]||{num:1,chapterNum:1,shortTitle:"Python Core",units:r},e=c.chapterNum||c.num||1,b=c.units?c.units.filter(O).length:0,g=c.units?c.units.length:1,{unitCoords:h,examCoords:f,gateCoords:m,totalH:u,dPath:y,dProgress:k,dFuture:v}=ce(r,a,n),C=de(m,e),S=pe(h,n),L=ue(f),P=F();return $`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${o}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="serp-node-label">Глава ${e}: ${b}/${g} ✓</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button>
        </header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap serp-svg-canvas" viewBox="0 0 760 ${u}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${P?"#8b5cf6":"#34d399"}"/><stop offset="100%" stop-color="${P?"#6d28d9":"#10b981"}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/><stop offset="50%" stop-color="${P?"rgba(124,58,237,0.05)":"rgba(16,185,129,0.05)"}"/><stop offset="100%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/>
            </linearGradient>
          </defs>
          <path d="${y}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${k?$`<path d="${k}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>`:""}
          ${k?$`<path d="${k}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>`:""}
          ${v?$`<path d="${v}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>`:""}
          ${M(C)}
          ${M(S)}
          ${M(L)}
        </svg>

        ${M(he(i,s))}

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

        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div>
        <div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
          <div class="path-echelon-modal-handle"></div>
          <div class="path-echelon-modal-head">
            <div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
            </div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
          </div>
          <div class="path-echelon-cards-list">${M(it(t))}</div>
        </div>
      </div>
      ${M(le(a,e))}
    </div>`}function Jt(l,t=""){return $`<div class="mp-progress-track${t?" "+t:""}">${X("mp-progress-fill",l)}</div>`}function me(l,t,i,r,a){let s=$`
    <div class="panel u-pad-card u-mb-16">
      <div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${t==="priority"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button>
          <button class="btn ${t==="number"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${l.courseUnitRange})</button>
        </div>
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${G==="all"?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="all">Все</button>
          ${r.map(n=>$`
          <button class="btn ${i===n.id?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="${n.id}">${n.icon} Эшелон ${n.tier} · ${n.shortTitle}</button>`)}
        </div>
      </div>
      ${a}
    </div>`,o=l.key==="backend"?$`
    <div class="panel u-pad-card u-mb-16">
      <div class="meta pms-head-gap">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>
      <div class="pms-chips-wrap">
        <button class="btn ${H==="all"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>
        <button class="btn ${H==="3.1"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>
        <button class="btn ${H==="3.2"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>
        <button class="btn ${H==="3.3"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>
        <button class="btn ${H==="3.4"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>
        <button class="btn ${H==="prod"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>
      </div>
    </div>`:"";return $`${s}${o}`}function be(l,t){let i=t.skills.reduce((p,c)=>p+U(c.id),0),r=t.skills.length*100,a=Math.round(i/(r||1)*100),s=I.passedUnitTests.includes(t.id),o=at(t.id),n=t.skills.map(p=>{let c=U(p.id),e=ct(c),b=(I.diagnosticGaps||[]).includes(p.id)&&c<100;return $`
        <div class="skill-row">
          <div class="skill-row__left">
            <button class="m-sq m-sq--${e}" data-py-open-skill="${p.id}" title="${dt(c)}">${c>=100?"👑":c}</button>
            <div class="u-min-w-0 u-flex-grow">
              <div class="pms-chips-min">
                <a href="#${l.routePrefix}/skill/${p.id}" class="skill-row__title pms-node-link">${p.id} · ${p.title}</a>
                ${b?$`<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>`:""}
              </div>
            </div>
          </div>
          <div class="skill-row__badges">
            <a href="#${l.routePrefix}/skill/${p.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div>
        </div>`});return $`
      <div class="unit-card" data-unit-card="${t.id}" data-unit-tier="${o}">
        <div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow">
            <div class="pms-meta-row">
              <span class="topic-badge u-m0">Урок ${t.id} · ${i}/${r} MP · ${a}%</span>
            </div>
            <h2>${q(t.id,t.title)}</h2>
          </div>
          <div class="pms-inline-fixed">
            <a href="#${l.routePrefix}/unittest/${t.id}" class="btn ${s?"btn-primary":"btn-clay unit-test-btn"} pms-chip-nowrap">
              ${s?"👑 Зачёт сдан":"⚡ Рубежный зачёт "+t.id}
            </a>
          </div>
        </div>
        ${Jt(a,"u-mb-10")}
        ${n}
      </div>`}function $s(l){J();let t=lt[l]||lt.python;ot&&ot!==t.key&&ft("all"),gt(t.key);let i=t.skills,r=t.data,a=xt(t.key),s=yt(t.key),o=Math.round(a/(s||1)*100),n=i.filter(x=>U(x.id)>=100).length,p=i.filter(x=>{let T=U(x.id);return T>=80&&T<100}).length,c=i.filter(x=>{let T=U(x.id);return T>0&&T<80}).length,e=$t(Z()),b=I.unitSortMode||"priority",g=st(),h=i.map(x=>{let T=U(x.id),D=ct(T),_=nt(x.id);return $`<button class="m-sq m-sq--${D}" data-py-open-skill="${x.id}" title="[Эшелон ${_}] ${x.id} ${x.title} — ${dt(T)}">${T>=100?"👑":T||""}</button>`}),f=t.key==="backend"&&H!=="all"?r.units.filter(x=>H==="prod"?["3.5","3.6","3.7","3.8"].includes(x.id):x.id===H):r.units.slice(),m="",u=G==="all"?"all":V(G);if(G!=="all"){let x=R(u),T=f.filter(D=>Ht(D.id)===u);T.length>0?f=T:m=$`<div class="notice pms-action-btn">В этом модуле нет уроков из «${x.title}» — показаны все уроки модуля.</div>`}b==="priority"&&(f=f.slice().sort((x,T)=>{let D=at(x.id),_=at(T.id);if(D!==_)return D-_;let B=Q[x.id]!==void 0?Q[x.id]:999,Y=Q[T.id]!==void 0?Q[T.id]:999;return B-Y}));let y=me(t,b,u,g,m),k=f.map(x=>be(t,x)),v=k.length>0?k[0]:"",C=k.length>1?$`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${k.length-1} из ${k.length}) · раскрыть ▾</span></summary>${k.slice(1)}</details>`:"",S=Et(null,t.key)||i[0],L=S&&S.kIds&&S.kIds.find(x=>!I.readNotes.includes(x))||S&&S.kIds&&S.kIds[0]||"",P=L&&E&&E[L]||null,N=P?(P.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return $`
    <div class="container">
      <div class="cd-box u-mb-10">
        <div class="cd-top">
          <span class="cd-title">${t.shortTitle||t.title}<span class="sr-only"> ${t.title}</span></span>
          <span class="cd-count">${a} / ${s} MP (${o}%)</span>
        </div>
        <div class="cd-bar cd-bar-track">${X("cd-fill cd-bar-fill",Math.max(6,o))}</div>
      </div>
      <div class="cocoon-focus-card u-mb-10">
        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${t.courseUnitRange}<span class="sr-only"> ${t.badge}</span></div>
        <div class="cocoon-focus-title">${S?S.id+" · "+S.title:t.title}</div>
        <div class="cocoon-focus-desc">${t.key==="hr"?`Следующий шаг: ${N?`«${N}»`:"теория темы"} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`:`Следующий шаг: ${N?`«${N}»`:"теория темы"} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`}</div>
        <div class="pms-stack-sm">
          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${t.key}">⚡ Быстрый микро-шаг ➔</button>
          <div class="pms-tools-row">
            <a href="#${t.routePrefix}/unittest/course" class="btn-glass-ruby pms-input-pad">🏆 Вызов (${t.courseUnitRange})</a>
            ${t.key==="hr"?$`<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`:$`<a href="#${t.routePrefix}/boss" class="btn ${(I.passedBosses||[]).includes(t.key)?"btn-primary":"btn-ghost"} u-btn-sm-tall">👑 ${(I.passedBosses||[]).includes(t.key)?"Босс взят":"Босс модуля"}</a>`}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div>
        </div>
      </div>
      <details class="cocoon-details cocoon-details--compact">
        <summary><span>🗺️ Матрица навыков (${i.length}) и эшелоны</span><span class="meta">${n}/${i.length} 👑 ▾</span></summary>
        <div class="mastery-banner">
          <div class="pms-flex-col">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>
            <div class="pms-stat-row">
              <span class="pms-hero-stat">${a}</span>
              <span class="meta">из ${s} MP (${o}%) · Решено задач IDE: <b>${e}/401</b></span>
            </div>
            ${Jt(o)}
            <div class="matrix-legend">
              <span><i class="m-sq m-sq--100 pms-dot-xs">👑</i> Мастерство 100 MP (${n})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${p})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${c})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${i.length-n-p-c})</span>
            </div>
          </div>
          <div>
            <div class="meta pms-label-gap">Карта ${i.length} навыков (нажми на клетку):</div>
            <div style="display:grid;grid-template-columns:repeat(${t.cols||7}, 26px);gap:5px;">
              ${h}
            </div>
          </div>
        </div>
        ${y}
      </details>
      ${v}
      ${C}
    </div>`}export{Oe as a,it as b,is as c,$s as d};
