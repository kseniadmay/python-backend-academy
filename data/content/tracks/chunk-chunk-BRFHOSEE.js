import{d as _t,e as Rt}from"./chunk-chunk-TJLLJZT6.js";import{g as Ut}from"./chunk-chunk-WKIY26CF.js";import{c as W}from"./chunk-chunk-4P7N3HIG.js";import{A as Gt,C as Kt,b as pt,d as ht,f as Et,h as Bt,i as At,l as Ot,r as Ft,s as jt,u as zt,w as qt,y as Vt}from"./chunk-chunk-7K5QQYSD.js";import{Ab as G,Cb as A,Eb as ft,Fb as ot,Gb as rt,Hc as Tt,Ib as tt,Ic as wt,Jb as R,Jc as dt,Kc as Mt,La as J,Lb as gt,Ma as mt,Mb as $t,Nc as It,Oc as St,Oe as Nt,cc as lt,cf as Dt,ea as Y,ec as vt,fa as I,fc as kt,gd as Pt,ib as _,ja as S,kf as Ht,la as c,lc as K,m as w,mc as xt,o as M,qc as V,r as v,rb as bt,rc as F,rd as Ct,sb as q,sd as st,tb as Z,tc as Q,td as at,uc as yt,vc as O,wa as z,wb as it,xd as Lt,yc as et,zb as B,zc as ct}from"./chunk-chunk-DPXEHG5V.js";function Wt(r,t,o,l,a,s,n){let i=[],p=0;if(n.forEach(d=>{let e=d.kId,b=B[e]||{title:e},g=I.readNotes.includes(e),u=c.tab==="theory"&&e===t,f=String(b.title||e).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim()||e;u&&(p=i.length),i.push({isActive:u,isDone:g,title:`Конспект: ${f}`,attrs:`data-py-select-k="${e}" data-py-skill-id="${r.id}"`}),(d.deckIds||[]).forEach(m=>{let h=G[m]||{},y=kt(m),x=c.tab==="cards"&&o===m,$=(h.title||m).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim();x&&(p=i.length),i.push({isActive:x,isDone:y,extraCls:"dot-card",title:`Карточки: ${$}`,attrs:`data-py-select-f="${m}"`})}),(d.taskIds||[]).forEach((m,h)=>{let y=z[m]||{},x=s[m]==="solved"||s[String(m)]==="solved",$=c.tab==="code"&&String(l)===String(m),C=String(y.title||"Задание "+(h+1)).replace(/`/g,"").trim();$&&(p=i.length),i.push({isActive:$,isDone:x,title:`Практика: ${C}`,attrs:`data-py-select-task="${m}"`})})}),c.tab==="exam"){let d=(I.passedUnitTests||[]).includes(r.unitId);p=i.length,i.push({isActive:!0,isDone:d,extraCls:"milestone",title:`Рубежный зачёт: ${a}`,attrs:`data-py-select-exam="${r.unitId}"`})}return Gt(i,p,Nt(),"radar-dots-necklace")}function Xt(r,t,o,l,a,s){let n=_()?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",i=`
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

      ${Ht(o,n,{echelon:!0,title:`Прогресс эшелона: ${o}%`})}
    </header>
  `,p='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',d=`Эшелон ${t||1}`,e=String(r.title||r.name||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),b=e.match(/^(.*?)\s*\((.*?)\)$/),g=b?.[1].trim()?b[1].trim():e,u=c.tab==="exam"?a:g||a,f=(s.split(/\s*[·•–—]\s*|:\s+/)[0]||s).trim(),m=!!(u&&u!==s&&u!==f),h=`
    <div class="topic-eyebrow-track psk-outer-gap">
      <div class="psk-stack-lg">
        <div class="psk-center-row">
          ${l}
        </div>
        <nav class="srs-note-breadcrumbs psk-crumb-bar" aria-label="Путь урока">
          <a href="#/path" class="srs-breadcrumb-track crumb-track" title="На Путь обучения">${p}<span>${w(d)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${m?`
            <a href="#/path" class="srs-breadcrumb-topic crumb-topic" title="На Путь обучения: ${w(u)}">${w(u)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `:""}
          <span class="srs-breadcrumb-skill crumb-skill" title="${w(s)}">${w(f)}</span>
        </nav>
      </div>
    </div>`;return{srsHeaderHTML:i,eyebrowDotsHTML:h}}function Yt(r,t,o,l,a,s,n,i,p){let d=I.readNotes.includes(t),e='<div class="scroll-feed lesson-theory" id="py-theory-text">'+i.slice(0,p+1).map(($,C)=>`<div class="feed-chunk ${C<p?"feed-chunk-prev":"feed-chunk-new"}" data-chunk-idx="${C}">${$}</div>`).join("")+"</div>",b=p+1<i.length,g="",u="Дальше";if(b)g='data-chunk-more="py"',u="Дальше";else if(a+1<l.length)g=`data-py-next-step="${a+1}"`,u="Следующий шаг";else{let $=St(t,r);g=`${$.attrName}="${$.attrVal}"`,u=$.text}let m=`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">
      ${jt({id:"py-quanta-beads",items:l,currentIdx:a,jumpAttr:"data-py-jump-step",isDoneAt:$=>!!(d||I.completedNoteSteps?.[`${t}:${$}`])})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${g}>
        <span>${u}</span>
      </button>
    </div>`,h=(o?.title?o.title:t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),y=`
    <main class="srs-card-stage srs-stage-seamless u-stage-shell">
      <div class="srs-note-content-area srs-note-card-clean psk-bare-box">
        <h2 class="psk-page-title">
          <span class="psk-title-strong">${pt(s||n||h)}</span>
        </h2>

        ${e}
      </div>
    </main>`,x=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
      ${m}
    </footer>`;return{bodyHTML:y,theoryFixedDockHTML:x}}function Jt(r,t,o){if(c.sessionFid===t&&Array.isArray(c.sessionQueue)&&c.sessionQueueOriginalLen===o.length)return;let l=I.readingPositions?.[r.id]||{},a=l.deckPositions?.[t]||{},s=typeof a.sessionPos=="number"?a.sessionPos:l.fId===t&&typeof l.sessionPos=="number"?l.sessionPos:l.fId===t&&typeof l.cardIdx=="number"?l.cardIdx:c.sessionFid===t&&typeof c.sessionPos=="number"?c.sessionPos:0,n=typeof a.sessionDone=="boolean"?a.sessionDone:l.fId===t&&!!l.sessionDone;c.sessionFid=t,c.sessionQueue=o.map((i,p)=>p),c.sessionQueueOriginalLen=o.length,c.sessionRescuedMap={},c.sessionPos=n?o.length:Math.max(0,Math.min(s,Math.max(0,o.length-1))),c.cardIdx=c.sessionPos,c.sessionRepeats=typeof a.sessionRepeats=="number"?a.sessionRepeats:l.fId===t&&typeof l.sessionRepeats=="number"?l.sessionRepeats:c.sessionRepeats||0,c.sessionLearned=typeof a.sessionLearned=="number"?a.sessionLearned:l.fId===t&&typeof l.sessionLearned=="number"?l.sessionLearned:c.sessionLearned||0,c.sessionDone=!!n,c.cardFlipped=!1}function Zt(r,t,o,l,a){let s=It(t,r)||c.kId||r.kIds?.[0]||null,n=l.find(u=>u.kId===s),i=n?n.deckIds:wt(s,r),p=i.indexOf(t),d=p>=0&&p+1<i.length,e="",b="";if(d){let u=i[p+1];e=`К следующей колоде: «${((G[u]||{}).title||u).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-select-f="${u}"`}else{let u=n?n.taskIds:dt(s,r);if(u.length>0){let f=u[0];e=`Перейти к практике: «${(z[f]||{}).title||"Задание "+(a.indexOf(f)+1)}»`,b=`data-py-select-task="${f}"`}else{let f=(r.kIds||[]).indexOf(s);if(f>=0&&f+1<(r.kIds||[]).length){let m=r.kIds[f+1];e=`К следующему конспекту: «${((B[m]||{}).title||m).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${m}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${r.unitId}"`}}return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen psk-done-hero">
      ${o.length===0?'<div class="psk-done-emoji">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>':'<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>'}
      <div class="psk-center-col">
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta c-sk-done-cta" ${b}>
          <span class="psk-wrap-anywhere">${w(e)}</span>
        </button>
        ${o.length>0?'<button type="button" class="btn btn-ghost psk-ghost-btn" data-py-restart-deck title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>':""}
      </div>
    </div>`}function te(r,t,o,l){let s=(G[t]||{id:t,title:t,cards:[]}).cards||[];if(Jt(r,t,s),c.sessionDone||s.length===0)return Zt(r,t,s,o,l);let n=Array.isArray(c.sessionQueue)&&c.sessionQueue.length>0?c.sessionQueue.length:s.length,i=Math.max(0,Math.min(c.sessionPos,Math.max(0,n-1))),p=c.sessionQueue&&c.sessionQueue[i]!==void 0?c.sessionQueue[i]:Math.min(i,Math.max(0,s.length-1)),d=s[p]||{q:"Карточка не найдена",a:""},e=t+":"+p,b=!c.cardFlipped&&(c.rescueCardKey===e||Dt(e)),g=b?Bt(d.a,d.q,e):"";return`
    <div class="cards-hub-content u-w100-700-c">
      <main class="srs-card-stage fc-stage u-w100-700-bold">
        <div class="fc-card demo-card ${c.cardFlipped?"is-flipped fc-card--flipped":""} psk-card-hit" id="srs-active-card" data-flipped="${c.cardFlipped?"true":"false"}" data-py-flip-card>
          <div class="card-face card-front fc-card-front">
            ${Vt(e,i,n,"data-py-rescue-card",b,!0,!1)}
            <div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${ht(d.q)}</div>
            ${g}
          </div>

          <div class="card-face card-back fc-card-back">
            ${Kt(e,i,n,"data-py-flip-card",!0,!0,!1)}
            <div class="fc-card-body u-card-pad-y">
              <div class="fc-q-sub c-fc-q-sub">${ht(d.q)}</div>
              <div class="fc-divider c-fc-divider"></div>
              <div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${Et(d.a)}</div>
            </div>
          </div>
        </div>
      </main>

      ${qt(null,c.cardFlipped,"data-py-rate-card","data-py-flip-card",Ft({id:"py-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${i+1} из ${n}`,beadsHTML:zt(i,n)}))}
    </div>`}function ee(r,t,o,l,a){let s=Mt(t,r)||c.kId||r.kIds?.[0]||null,n=l.find(m=>m.kId===s),i=n?n.taskIds:dt(s,r),p=i.findIndex(m=>String(m)===String(t)),d=p>=0&&p+1<i.length,e="",b="";if(d){let m=i[p+1];e=`Следующая задача: «${(z[m]||{}).title||"Задание "+(o.indexOf(m)+1)}»`,b=`data-py-next-task-btn="${m}"`}else{let m=(r.kIds||[]).indexOf(s);if(m>=0&&m+1<(r.kIds||[]).length){let h=r.kIds[m+1];e=`К следующему конспекту: «${((B[h]||{}).title||h).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${h}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${r.unitId}"`}let g=z[t]||{id:t,title:"Задание "+(o.indexOf(t)+1),desc:"",initialCode:""},u=Rt(g),f="";return s&&B[s]&&(f=(B[s].steps||[]).map((h,y)=>{let x=(h.title||"Шаг "+(y+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim();return`<div class="u-mb-14">
          <h4 class="psk-card-kicker">${pt(x)}</h4>
          <div>${At(h.html||"")}</div>
        </div>`}).join("")),_t({task:g,editorId:"py-skill-editor",codeDraft:c.codeDraft,runStatus:c.runStatus,runOutput:c.runOutput,socraticHints:u,hintLevel:c.hintLevel||0,isSolved:a[g.id]==="solved",mobTab:c.mobPracticeTab,context:"sprint",nextBtnLabel:e,nextBtnAttr:b,runBtnAttr:`data-py-run-task="${g.id}"`,resetBtnAttr:`data-py-reset-task="${g.id}"`,hintBtnAttr:"data-py-task-hint",mobTabAttr:"data-py-practice-tab",drawerTab:c.drawerTab||"tests",drawerCollapsed:c.drawerCollapsed,accSliceOpen:!!c.accSliceOpen,accSocratesOpen:!!c.accSocratesOpen,ownerKid:s,noteHtml:f,failedAttempts:c.failedAttempts||0,lastSrsResult:c.lastSrsResult||null})}function se(r,t,o){let l=(I.passedUnitTests||[]).includes(r.unitId),a=A.find(p=>p.id===r.unitId)||null,s=a?tt(a):null,n=[];s&&!s.allMaterialsDone&&(s.remainingNotes>0&&n.push(`конспектов: ${s.remainingNotes}`),s.remainingDecks>0&&n.push(`колод карточек: ${s.remainingDecks}`),s.remainingTasks>0&&n.push(`задач: ${s.remainingTasks}`));let i=l?s?.fullyCompleted?"Рубежный зачёт и все материалы темы пройдены — освоение 100%.":`Рубежный зачёт сдан (+20%, прогресс темы ${s?s.unitPct:20}%). Для 100% осталось пройти: ${n.join(", ")}.`:"Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.";return`
    <div class="card srs-empty-glow-card psk-done-card">
      <div class="psk-hero-emoji">${l?"👑":"🏆"}</div>
      <h2 class="u-zen-title-lg">Рубежный зачёт: ${w(o)}</h2>
      <p class="psk-empty-desc">${i}</p>
      <a href="#${t.routePrefix}/unittest/${r.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta psk-link-wide">
        <span>${l?"Пройти зачёт ещё раз":"Начать рубежный зачёт"}</span>
      </a>
    </div>`}function He(r){let t=Pt(r),o=ft(t.id),l=at(t.id),a=J(),s=Ut(c.sprintCelebration),n=c.kId||t.kIds?.[0],i=B[n]||{id:n,title:n,steps:[{title:n,html:"<p>Конспект загружается.</p>"}]},p=i.steps||[],d=Math.min(c.stepIdx,Math.max(0,p.length-1)),e=p[d]||{title:i.title,html:""},b=(e.title||"Шаг "+(d+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),g=b.replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),u=Ot(e,g),f=Math.min(c.chunkIdx||0,Math.max(0,u.length-1)),m=l||1,h=Q(m).pct||0,y=h>0?h:35,x=A.find(j=>j.id===t.unitId)||{skills:[t],title:t.title||""},$=q(x.id,x.title||t.title||""),C=bt(t),N=c.fId&&C.includes(c.fId)?c.fId:C?.[0],L=vt(t);c.tab==="code"&&L.length===0&&(c.tab="theory");let D=L.length?L.some(j=>String(j)===String(c.taskId))?c.taskId:L[0]:null,P=Tt(t),k=Wt(t,n,N,D,$,a,P),T="";c.tab==="theory"?T=(i?.title||n||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():c.tab==="cards"?T=(G[N]?.title||N||"").replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():c.tab==="code"?T=(D!==null?z[Number(D)]?.title:"")||"Задание "+(D!==null?L.indexOf(D)+1:1):c.tab==="exam"&&(T="Рубежный зачёт: "+$);let{srsHeaderHTML:H,eyebrowDotsHTML:U}=Xt(t,m,y,k,$,T),E="",X="";if(c.tab==="theory"){let j=Yt(t,n,i,p,d,g,b,u,f);E=j.bodyHTML,X=j.theoryFixedDockHTML}else c.tab==="cards"?E=te(t,N,P,L):c.tab==="code"?E=String(ee(t,D,L,P,a)):c.tab==="exam"&&(E=se(t,o,$));return c.tab==="theory"||c.tab==="exam"?v`
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">
        ${M(H)}
        ${M(U)}
        ${M(E)}
        ${M(s)}
        ${c.tab==="theory"?M(X):""}
      </div>`:c.tab==="cards"?v`
      <div class="container cards-hub-container lesson-monolith-shell psk-wrap-md">
        ${M(H)}
        ${M(U)}
        ${M(E)}
        ${M(s)}
      </div>`:v`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${M(H)}
      ${M(U)}
      ${M(E)}
      ${M(s)}
    </div>`}function nt(r){let t=r==="all"?"all":V(r),l=et().map(d=>{let e=Q(d.id),b=e.units||[],g=b.filter(O).length,u=b.length,f=!!e.isInDevelopment,m=f?0:e.pct||0,h=t===d.id,y=f?`В разработке · ${e.plannedUnitsCount} ${Z(e.plannedUnitsCount,"урок","урока","уроков")}`:`${g} из ${u} ${Z(u,"урок","урока","уроков")} сдано`;return v`

      <div class="echelon-prog-card ${h?"is-active":""}" data-select-echelon="${d.id}" role="button" tabindex="0" aria-label="${d.label}. ${y}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${d.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${d.tier} · ${d.title}</span>

          </div>

          <span class="echelon-prog-card-badge ${d.badgeClass}">${f?"Скоро":m+"%"}</span>

        </div>

        <div class="echelon-prog-card-desc">${d.desc}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${f?0:Math.max(5,m)}%;background:${d.gradient||d.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${y}</span>

          ${h?v`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>`:v`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${d.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `}),a=t==="all",s=A.length,n=A.filter(O).length,i=Math.round(n/Math.max(1,s)*100),p=v`

    <div class="echelon-prog-card ${a?"is-active":""} ech-card-all-wrap" data-select-echelon="all" role="button" tabindex="0" aria-label="Сквозной курс, все ${s} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${i}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${s} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin">${W("cd-fill cd-bar-fill",Math.max(5,i))}</div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${n} из ${s} уроков сдано</span>

        ${a?v`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>`:v`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>`}

      </div>

    </div>

  `;return v`${l}${p}`}function ae(r,t){if(!r?.length)return"";let o=["I","II","III","IV","V","VI","VII","VIII"];return`
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам">
      <div class="pfc-rail-inner">
        ${r.map((a,s)=>{let n=a.units.length>0&&a.units.every(O),i=a.chapterNum===t,p=a.units.filter(O).length,d=a.units.length,e=Math.round(p/(d||1)*100),b=o[s]||s+1,g=n?"completed":i?"active":"locked",u=n?"Освоено 100%":i?`Текущая · ${p}/${d} (${e}%)`:`Заблокировано · 0/${d}`;return`
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${g} ${i?"is-active is-scroll-active":""}" 
              data-jump-chapter="${a.startIdx}"
              data-chapter-num="${a.chapterNum}"
              aria-label="Глава ${a.chapterNum}: ${w(a.shortTitle||"")}">
        <span class="pfc-rail-roman">${b}</span>
        <div class="pfc-rail-tooltip" role="tooltip">
          <span class="pfc-tooltip-title">Гл. ${a.chapterNum}: ${w(a.shortTitle||"")}</span>
          <span class="pfc-tooltip-sub">${u}</span>
        </div>
      </button>
    `}).join("")}
      </div>
    </nav>
  `}function ne(r,t,o){let l=F(ct()),a=t?`Эшелон ${t.tier} · ${w(t.title)}`:"Раздел";return`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${o}</span><span class="u-badge-tiny">▼</span>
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
            <button type="button" class="btn btn-primary" data-select-echelon="${l.id}">${l.icon} Перейти к Эшелону ${l.tier} · ${w(l.shortTitle)} ➔</button>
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
          <div class="path-echelon-cards-list">${nt(r)}</div>
        </div>
      </div>
    </div>`}function ut(r,t){let o=t.x-r.x,l=t.y-r.y;if(Math.abs(o)<1||l<=0)return` L ${t.x} ${t.y}`;let a=Math.min(Math.abs(o),Math.max(24,l-44)),s=Math.max(24,l-a),n=Math.round(s*.62),i=s-n,p=r.y+n,d=t.y-i,e=d-p,b=Math.hypot(o,e)||1,g=o/b,u=e/b,f=Math.min(18,n*.65,i*.65,b*.35);return` L ${r.x} ${(p-f).toFixed(1)} Q ${r.x} ${p.toFixed(1)} ${(r.x+g*f).toFixed(1)} ${(p+u*f).toFixed(1)} L ${(t.x-g*f).toFixed(1)} ${(d-u*f).toFixed(1)} Q ${t.x} ${d.toFixed(1)} ${t.x} ${(d+f).toFixed(1)} L ${t.x} ${t.y}`}function ie(r,t,o){let s=[0,1,0,-1],n=70,i=[],p=[],d=[],e=[];t.forEach((h,y)=>{h.units.forEach(($,C)=>{e.length>0&&(n+=C===0?124:164);let L={x:380+(h.units.length===1?0:s[C%s.length])*94,y:n,type:"unit",unit:$,globalIdx:r.indexOf($)};i.push(L),e.push(L)});let x=h.units[h.units.length-1];if(x){n+=148;let $={x:380,y:n,type:"exam",chapter:h,endUnit:x};p.push($),e.push($)}if(y<t.length-1){n+=132;let $={x:380,y:n,type:"gate",chapter:t[y+1]};d.push($),e.push($)}});let b=e.length?e[e.length-1].y+160:800,g=e.length?`M ${e[0].x} ${e[0].y}`:"";for(let h=0;h<e.length-1;h++)g+=ut(e[h],e[h+1]);let u=e.indexOf(i[o]||i[0]),f="";if(u>0&&e.length>0){f=`M ${e[0].x} ${e[0].y}`;for(let h=0;h<Math.min(u,e.length-1);h++)f+=ut(e[h],e[h+1])}let m="";if(u<e.length-1&&e.length>0){m=`M ${e[u].x} ${e[u].y}`;for(let h=u;h<e.length-1;h++)m+=ut(e[h],e[h+1])}return{unitCoords:i,examCoords:p,gateCoords:d,totalH:b,dPath:g,dProgress:f,dFuture:m}}function oe(r,t){let o=_();return r.map(l=>{let a=l.chapter,s=a.units.filter(O).length,n=a.units.length>0&&s===a.units.length,i=a.chapterNum===t,p=(a.shortTitle||a.title||"").replace(/^[^\wА-Яа-яЁё]+/,"").replace(/Матрица Мастерства\s*/i,"").trim(),d=o?"rgba(255, 255, 255, 0.96)":"rgba(13, 20, 34, 0.96)",e=o?"drop-shadow(0 6px 18px rgba(15,23,42,0.10))":"drop-shadow(0 8px 24px rgba(0,0,0,0.55))",b=o?"rgba(15, 23, 42, 0.16)":"rgba(148, 163, 184, 0.30)",g=`${s}/${a.unitsCount}`;n?(b=o?"rgba(124, 58, 237, 0.48)":"rgba(52, 211, 153, 0.55)",g=`${s}/${a.unitsCount} ✓`):i&&(b=o?"rgba(217, 119, 6, 0.60)":"rgba(245, 158, 11, 0.60)");let u=`Глава ${a.chapterNum} · ${p}`,f=Math.max(340,Math.min(440,Math.round(u.length*7.8+96))),m=Math.round(f/2),h=f-36,y=-Math.round(h/2);return`
        <g class="chapter-milestone-pill ${n?"milestone--done":i?"milestone--active":"milestone--future"}" id="chapter-${a.chapterNum}-pill" data-chapter-num="${a.chapterNum}" data-chapter-title="${w(p)}" data-done-count="${s}" data-total-count="${a.unitsCount}" data-chapter-status="${n?"done":i?"active":"future"}" transform="translate(${l.x}, ${l.y})">
          <rect class="milestone-hit" x="${-m-8}" y="-22" width="${f+16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-m}" y="-20" width="${f}" height="40" rx="20" fill="${d}" stroke="${b}" stroke-width="1.3" filter="${e}"/>
          <foreignObject x="${y}" y="-14" width="${h}" height="28" class="serp-overlay-svg">
            <div xmlns="http://www.w3.org/1999/xhtml" class="serp-node-row">
              <span class="c-gate-title${n?" c-gate-title--done":i?"":" c-gate-title--muted"}" title="${w(u)}">${w(u)}</span>
              <span class="c-gate-status${n?" c-gate-status--done":i?" c-gate-status--active":""}">${g}</span>
            </div>
          </foreignObject>
        </g>`}).join("")}function re(r,t){let o=_(),l={hr:"💼",web:"🌐",backend:"⚡",architecture:"⚡",databases:"🗄️",infra:"⚙️",algorithms:"</>"};return r.map(a=>{let s=a.unit,n=a.globalIdx,i=tt(s),p=i.fullyCompleted?"completed":n===t?"active":"unlocked",d=p==="completed",e=p==="active",b=!d&&!e&&i.unitPct>0,g=l[ot(s.id).key]||"</>",u=q(s.id,s.title),f=o?d?"rgba(124, 58, 237, 0.42)":e?"#d97706":b?"rgba(217, 119, 6, 0.45)":"rgba(15, 23, 42, 0.14)":d?"rgba(16, 185, 129, 0.45)":e?"#f59e0b":b?"rgba(245, 158, 11, 0.42)":"rgba(51, 65, 85, 0.55)",m=o?d?"#0f172a":e||b?"#78350f":"#334155":d?"#e2e8f0":e?"#fef3c7":b?"#fde68a":"#94a3b8",h="";d?h=o?`<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`:`<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`:e?h=o?'<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>':'<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>':b?h=o?`<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${i.unitPct}%</text>`:`<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${i.unitPct}%</text>`:h=o?`<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${g}</text>`:`<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${g}</text>`;let y=o?e?"rgba(255, 251, 235, 0.98)":d?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.90)":e?"rgba(30, 19, 4, 0.96)":d?"rgba(15, 23, 42, 0.92)":"rgba(15, 23, 42, 0.85)",x=Math.max(e?156:134,Math.min(228,Math.round(u.length*(e?7.6:7)+34)));return`
        <g class="hex-tactile-node path-node hex-node--${p} ${e?"hex-node--active active":""}" ${e?'id="active-target-lesson"':""} data-unit-id="${s.id}" data-node-idx="${n}" data-title="${w(u)}" data-status="${p}" data-desc="${w(s.desc||"Уроки темы и практические задачи.")}" transform="translate(${a.x}, ${a.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${h}</g>
          <rect class="path-node-pill" x="${-Math.round(x/2)}" y="${e?34:29}" width="${x}" height="${e?26:23}" rx="${e?13:11.5}" fill="${y}" stroke="${f}" stroke-width="${e?1.4:1}" ${e?'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"':""} pointer-events="none"/>
          <text class="path-node-text" y="${e?51:44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${e?11.5:10.5}" font-weight="${e?"800":"600"}" fill="${m}" pointer-events="none">${w(u)}</text>
        </g>`}).join("")}function le(r){let t=_();return r.map(o=>{let l=o.chapter,a=o.endUnit,s=ot(a.id),n=(I.passedUnitTests||[]).includes(a.id),i=n?"done":"open";return`
        <g class="hex-challenge-node hex-challenge-node--${i}" data-challenge-route="#${s.routePrefix}/unittest/${a.id}" data-challenge-status="${i}" data-challenge-title="Аттестация: ${w(l.shortTitle||l.title)}" transform="translate(${o.x}, ${o.y})" role="button" tabindex="0">
          <circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">
            <circle r="23" fill="${n?t?"#7c3aed":"#059669":t?"#d97706":"#b45309"}" stroke="${n?t?"#5b21b6":"#34d399":t?"#b45309":"#fde047"}" stroke-width="2.2" filter="drop-shadow(0 0 ${t?n?"14px rgba(109,40,217,0.62)":"16px rgba(217,119,6,0.68)":"16px rgba(245,158,11,0.75)"})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text>
          </g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${t?n?"rgba(255,255,255,0.96)":"rgba(255,251,235,0.96)":"rgba(30, 41, 59, 0.95)"}" stroke="${n?t?"#7c3aed":"#34d399":t?"#d97706":"#fde047"}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${n?t?"#5b21b6":"#34d399":t?"#92400e":"#fde047"}" pointer-events="none">${n?"✓ Аттестация сдана":"Зачёт Главы (8 вопр.)"}</text>
        </g>`}).join("")}function ce(r,t){let o=xt(),l=r==="all"?o.length-1:o.indexOf(r),a=l>=0&&l+1<o.length?o[l+1]:null,s=a?F(a):null,n=t?t.title:"Курс";return s?`
      <div class="next-echelons-bridge c-bridge-box" id="finale-section">
        <div class="u-zen-icon-26">${s.icon}</div>
        <h3 class="u-zen-title-16">Следующий этап: ${w(s.title)}</h3>
        <p class="u-zen-sub-12">После завершения «${w(n)}» переходите к Эшелону ${s.tier}.</p>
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
    </div>`}function es(r){let t=r||{};Y();let o=t.echelon!==void 0?t.echelon:I?.selectedEchelon||ct(),l=o==="all"?"all":V(o),{units:a,chapters:s}=yt(l,A),n=l==="all"?null:F(l),i=l==="all"?"🌐 Все 4 эшелона":`${n.icon} Эшелон ${n.tier}`;if(!a||a.length===0)return M(ne(l,n,i));let p=a.findIndex(k=>!O(k));p===-1&&(p=Math.max(0,a.length-1));let d=a[p]||a[0]||A[0],e=s.find(k=>k.units.some(T=>T.id===d.id))||s[0]||{num:1,chapterNum:1,shortTitle:"Python Core",units:a},b=e.chapterNum||e.num||1,g=e.units?e.units.filter(O).length:0,u=e.units?e.units.length:1,{unitCoords:f,examCoords:m,gateCoords:h,totalH:y,dPath:x,dProgress:$,dFuture:C}=ie(a,s,p),N=oe(h,b),L=re(f,p),D=le(m),P=_();return v`
    <div class="path-screen-layout">
      <div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud">
          <div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${i}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="serp-node-label">Глава ${b}: ${g}/${u} ✓</span>
          </div>
          <button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button>
        </header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap serp-svg-canvas" viewBox="0 0 760 ${y}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${P?"#8b5cf6":"#34d399"}"/><stop offset="100%" stop-color="${P?"#6d28d9":"#10b981"}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/><stop offset="50%" stop-color="${P?"rgba(124,58,237,0.05)":"rgba(16,185,129,0.05)"}"/><stop offset="100%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/>
            </linearGradient>
          </defs>
          <path d="${x}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${$?v`<path d="${$}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>`:""}
          ${$?v`<path d="${$}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>`:""}
          ${C?v`<path d="${C}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>`:""}
          ${M(N)}
          ${M(L)}
          ${M(D)}
        </svg>

        ${M(ce(l,n))}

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
          <div class="path-echelon-cards-list">${M(nt(o))}</div>
        </div>
      </div>
      ${M(ae(s,b))}
    </div>`}function Qt(r,t=""){return v`<div class="mp-progress-track${t?" "+t:""}">${W("mp-progress-fill",r)}</div>`}function de(r,t,o,l,a){let s=v`
    <div class="panel u-pad-card u-mb-16">
      <div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${t==="priority"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button>
          <button class="btn ${t==="number"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${r.courseUnitRange})</button>
        </div>
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${S.tier==="all"?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="all">Все</button>
          ${l.map(i=>v`
          <button class="btn ${o===i.id?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="${i.id}">${i.icon} Эшелон ${i.tier} · ${i.shortTitle}</button>`)}
        </div>
      </div>
      ${a}
    </div>`,n=r.key==="backend"?v`
    <div class="panel u-pad-card u-mb-16">
      <div class="meta pms-head-gap">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>
      <div class="pms-chips-wrap">
        <button class="btn ${S.backendPart==="all"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>
        <button class="btn ${S.backendPart==="3.1"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>
        <button class="btn ${S.backendPart==="3.2"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>
        <button class="btn ${S.backendPart==="3.3"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>
        <button class="btn ${S.backendPart==="3.4"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>
        <button class="btn ${S.backendPart==="prod"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>
      </div>
    </div>`:"";return v`${s}${n}`}function pe(r,t){let o=t.skills.reduce((p,d)=>p+R(d.id),0),l=t.skills.length*100,a=Math.round(o/(l||1)*100),s=I.passedUnitTests.includes(t.id),n=st(t.id),i=t.skills.map(p=>{let d=R(p.id),e=rt(d),b=(I.diagnosticGaps||[]).includes(p.id)&&d<100;return v`
        <div class="skill-row">
          <div class="skill-row__left">
            <button class="m-sq m-sq--${e}" data-py-open-skill="${p.id}" title="${lt(d)}">${d>=100?"👑":d}</button>
            <div class="u-min-w-0 u-flex-grow">
              <div class="pms-chips-min">
                <a href="#${r.routePrefix}/skill/${p.id}" class="skill-row__title pms-node-link">${p.id} · ${p.title}</a>
                ${b?v`<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>`:""}
              </div>
            </div>
          </div>
          <div class="skill-row__badges">
            <a href="#${r.routePrefix}/skill/${p.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div>
        </div>`});return v`
      <div class="unit-card" data-unit-card="${t.id}" data-unit-tier="${n}">
        <div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow">
            <div class="pms-meta-row">
              <span class="topic-badge u-m0">Урок ${t.id} · ${o}/${l} MP · ${a}%</span>
            </div>
            <h2>${q(t.id,t.title)}</h2>
          </div>
          <div class="pms-inline-fixed">
            <a href="#${r.routePrefix}/unittest/${t.id}" class="btn ${s?"btn-primary":"btn-clay unit-test-btn"} pms-chip-nowrap">
              ${s?"👑 Зачёт сдан":"⚡ Рубежный зачёт "+t.id}
            </a>
          </div>
        </div>
        ${Qt(a,"u-mb-10")}
        ${i}
      </div>`}function ms(r){Y();let t=it[r]||it.python;S.lastTrackKey&&S.lastTrackKey!==t.key&&(S.tier="all"),S.lastTrackKey=t.key;let o=t.skills,l=t.data,a=gt(t.key),s=$t(t.key),n=Math.round(a/(s||1)*100),i=o.filter(k=>R(k.id)>=100).length,p=o.filter(k=>{let T=R(k.id);return T>=80&&T<100}).length,d=o.filter(k=>{let T=R(k.id);return T>0&&T<80}).length,e=mt(J()),b=I.unitSortMode||"priority",g=et(),u=o.map(k=>{let T=R(k.id),H=rt(T),U=at(k.id);return v`<button class="m-sq m-sq--${H}" data-py-open-skill="${k.id}" title="[Эшелон ${U}] ${k.id} ${k.title} — ${lt(T)}">${T>=100?"👑":T||""}</button>`}),f=t.key==="backend"&&S.backendPart!=="all"?l.units.filter(k=>S.backendPart==="prod"?["3.5","3.6","3.7","3.8"].includes(k.id):k.id===S.backendPart):l.units.slice(),m="",h=S.tier==="all"?"all":V(S.tier);if(S.tier!=="all"){let k=F(h),T=f.filter(H=>Ct(H.id)===h);T.length>0?f=T:m=v`<div class="notice pms-action-btn">В этом модуле нет уроков из «${k.title}» — показаны все уроки модуля.</div>`}b==="priority"&&(f=f.slice().sort((k,T)=>{let H=st(k.id),U=st(T.id);if(H!==U)return H-U;let E=K[k.id]!==void 0?K[k.id]:999,X=K[T.id]!==void 0?K[T.id]:999;return E-X}));let y=de(t,b,h,g,m),x=f.map(k=>pe(t,k)),$=x.length>0?x[0]:"",C=x.length>1?v`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${x.length-1} из ${x.length}) · раскрыть ▾</span></summary>${x.slice(1)}</details>`:"",N=Lt(null,t.key)||o[0],L=N?.kIds?.find(k=>!I.readNotes.includes(k))||N?.kIds?.[0]||"",D=L&&B?.[L]||null,P=D?(D.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return v`
    <div class="container">
      <div class="cd-box u-mb-10">
        <div class="cd-top">
          <span class="cd-title">${t.shortTitle||t.title}<span class="sr-only"> ${t.title}</span></span>
          <span class="cd-count">${a} / ${s} MP (${n}%)</span>
        </div>
        <div class="cd-bar cd-bar-track">${W("cd-fill cd-bar-fill",Math.max(6,n))}</div>
      </div>
      <div class="cocoon-focus-card u-mb-10">
        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${t.courseUnitRange}<span class="sr-only"> ${t.badge}</span></div>
        <div class="cocoon-focus-title">${N?N.id+" · "+N.title:t.title}</div>
        <div class="cocoon-focus-desc">${t.key==="hr"?`Следующий шаг: ${P?`«${P}»`:"теория темы"} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`:`Следующий шаг: ${P?`«${P}»`:"теория темы"} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`}</div>
        <div class="pms-stack-sm">
          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${t.key}">⚡ Быстрый микро-шаг ➔</button>
          <div class="pms-tools-row">
            <a href="#${t.routePrefix}/unittest/course" class="btn-glass-ruby pms-input-pad">🏆 Вызов (${t.courseUnitRange})</a>
            ${t.key==="hr"?v`<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`:v`<a href="#${t.routePrefix}/boss" class="btn ${(I.passedBosses||[]).includes(t.key)?"btn-primary":"btn-ghost"} u-btn-sm-tall">👑 ${(I.passedBosses||[]).includes(t.key)?"Босс взят":"Босс модуля"}</a>`}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div>
        </div>
      </div>
      <details class="cocoon-details cocoon-details--compact">
        <summary><span>🗺️ Матрица навыков (${o.length}) и эшелоны</span><span class="meta">${i}/${o.length} 👑 ▾</span></summary>
        <div class="mastery-banner">
          <div class="pms-flex-col">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>
            <div class="pms-stat-row">
              <span class="pms-hero-stat">${a}</span>
              <span class="meta">из ${s} MP (${n}%) · Решено задач IDE: <b>${e}/401</b></span>
            </div>
            ${Qt(n)}
            <div class="matrix-legend">
              <span><i class="m-sq m-sq--100 pms-dot-xs">👑</i> Мастерство 100 MP (${i})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${p})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${d})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${o.length-i-p-d})</span>
            </div>
          </div>
          <div>
            <div class="meta pms-label-gap">Карта ${o.length} навыков (нажми на клетку):</div>
            <div style="display:grid;grid-template-columns:repeat(${t.cols||7}, 26px);gap:5px;">
              ${u}
            </div>
          </div>
        </div>
        ${y}
      </details>
      ${$}
      ${C}
    </div>`}export{He as a,nt as b,es as c,ms as d};
