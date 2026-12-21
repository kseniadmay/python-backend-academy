import{d as jt,f as Ft}from"./chunk-chunk-IFZO4L73.js";import{$a as X,$b as O,Ab as C,Dc as G,Df as dt,Ec as kt,Ff as pt,Gd as Ct,Hd as tt,Hf as Bt,Ic as R,Id as et,Jb as ft,Jc as _,Jf as zt,Kb as U,Lb as Y,Lc as K,Ld as Nt,Mc as wt,Na as F,Nc as z,Ob as nt,Pf as At,Qc as Z,Rb as H,Rc as lt,Sb as V,Sf as Ot,Ub as B,Wb as gt,X as W,Xb as it,Xc as Tt,Y as T,Yb as ot,Yc as Mt,Zc as ct,Ze as Dt,_b as J,_c as It,ab as bt,ag as _t,bc as $t,bd as St,cc as xt,cd as Lt,gg as Ut,hg as Rt,jg as qt,kf as Ht,lg as Vt,ma as d,mb as v,na as D,ng as Gt,pa as q,pg as Kt,qa as ut,ra as at,rf as Et,rg as Qt,sa as mt,uc as rt,vd as Pt,wc as vt,xc as yt}from"./chunk-chunk-EWCOCHDH.js";function Xt(r,t,o,l,n,s,a){let i=[],p=0;if(a.forEach(c=>{let e=c.kId,m=H[e]||{title:e},g=T.readNotes.includes(e),f=d.tab==="theory"&&e===t,b=String(m.title||e).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim()||e;f&&(p=i.length),i.push({isActive:f,isDone:g,title:`Конспект: ${b}`,attrs:`data-py-select-k="${e}" data-py-skill-id="${r.id}"`}),(c.deckIds||[]).forEach(u=>{let h=V[u]||{},y=yt(u),$=d.tab==="cards"&&o===u,x=(h.title||u).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim();$&&(p=i.length),i.push({isActive:$,isDone:y,extraCls:"dot-card",title:`Карточки: ${x}`,attrs:`data-py-select-f="${u}"`})}),(c.taskIds||[]).forEach((u,h)=>{let y=F[u]||{},$=s[u]==="solved"||s[String(u)]==="solved",x=d.tab==="code"&&String(l)===String(u),I=String(y.title||"Задание "+(h+1)).replace(/`/g,"").trim();x&&(p=i.length),i.push({isActive:x,isDone:$,title:`Практика: ${I}`,attrs:`data-py-select-task="${u}"`})})}),d.tab==="exam"){let c=(T.passedUnitTests||[]).includes(r.unitId);p=i.length,i.push({isActive:!0,isDone:c,extraCls:"milestone",title:`Рубежный зачёт: ${n}`,attrs:`data-py-select-exam="${r.unitId}"`})}return Kt(i,p,Dt(),"radar-dots-necklace")}function Yt(r,t,o,l,n,s){let a=C()?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",i=`
    <header class="srs-unified-header-bar u-plat-15"><div class="srs-header-left-spacer" style="width:28px;height:28px;display:none;flex-shrink:0;"></div>

      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start"><span class="srs-header-mode-title u-stage-badge">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Урок курса</span>
        </span>
      </div>

      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0"><a href="#/path" class="srs-header-close-btn" style="width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border-radius:50%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-top:1px solid rgba(255,255,255,0.20);color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;text-decoration:none;box-sizing:border-box;transition:all .15s ease;" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>
      </div>

      ${Et(o,a,{echelon:!0,title:`Прогресс эшелона: ${o}%`})}</header>
  `,p='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',c=`Эшелон ${t||1}`,e=String(r.title||r.name||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),m=e.match(/^(.*?)\s*\((.*?)\)$/),g=m&&m[1].trim()?m[1].trim():e,f=d.tab==="exam"?n:g||n,b=(s.split(/\s*[·•–—]\s*|:\s+/)[0]||s).trim(),u=!!(f&&f!==s&&f!==b),h=`
    <div class="topic-eyebrow-track" style="max-width:100%;margin:14px 0 8px;padding:0;"><div style="display:flex;flex-direction:column;gap:16px;width:100%;">
        <div style="display:flex;justify-content:center;width:100%;">${l}</div><nav class="srs-note-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-family:var(--font-d, 'Onest', sans-serif);font-size:0.78rem;line-height:1.4;white-space:normal;overflow:visible;letter-spacing:-0.01em;margin:0;padding:0;"><a href="#/path" class="srs-breadcrumb-track u-plat-07" title="На Путь обучения">${p}<span>${v(c)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${u?`
            <a href="#/path" class="srs-breadcrumb-topic u-plat-08" title="На Путь обучения: ${v(f)}">${v(f)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `:""}
          <span class="srs-breadcrumb-skill u-plat-09" title="${v(s)}">${v(b)}</span>
        </nav></div>
    </div>`;return{srsHeaderHTML:i,eyebrowDotsHTML:h}}function Jt(r,t,o,l,n,s,a,i,p){let c=T.readNotes.includes(t),e='<div class="scroll-feed lesson-theory" id="py-theory-text">'+i.slice(0,p+1).map((x,I)=>`<div class="feed-chunk ${I<p?"feed-chunk-prev":"feed-chunk-new"}" data-chunk-idx="${I}">${x}</div>`).join("")+"</div>",m=p+1<i.length,g="",f="Дальше";if(m)g='data-chunk-more="py"',f="Дальше";else if(n+1<l.length)g=`data-py-next-step="${n+1}"`,f="Следующий шаг";else{let x=Lt(t,r);g=`${x.attrName}="${x.attrVal}"`,f=x.text}let u=`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">${Rt({id:"py-quanta-beads",items:l,currentIdx:n,jumpAttr:"data-py-jump-step",isDoneAt:x=>!!(c||T.completedNoteSteps&&T.completedNoteSteps[`${t}:${x}`])})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${g}>
        <span>${f}</span>
      </button></div>`,h=(o&&o.title?o.title:t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),y=`
    <main class="srs-card-stage srs-stage-seamless u-stage-shell"><div class="srs-note-content-area srs-note-card-clean" style="width:100%;background:transparent;border:none;box-shadow:none;padding:0;">
        <h2 style="font-size:1.42rem;font-weight:800;color:var(--ink);letter-spacing:-0.02em;margin:0 0 16px;line-height:1.35;text-align:left;">
          <span style="color:var(--ink);font-weight:800;letter-spacing:-0.02em;">${dt(s||a||h)}</span>
        </h2>

        ${e}</div></main>`,$=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">${u}</footer>`;return{bodyHTML:y,theoryFixedDockHTML:$}}function Zt(r,t,o){if(d.sessionFid===t&&Array.isArray(d.sessionQueue)&&d.sessionQueueOriginalLen===o.length)return;let l=T.readingPositions&&T.readingPositions[r.id]||{},n=l.deckPositions&&l.deckPositions[t]||{},s=typeof n.sessionPos=="number"?n.sessionPos:l.fId===t&&typeof l.sessionPos=="number"?l.sessionPos:l.fId===t&&typeof l.cardIdx=="number"?l.cardIdx:d.sessionFid===t&&typeof d.sessionPos=="number"?d.sessionPos:0,a=typeof n.sessionDone=="boolean"?n.sessionDone:l.fId===t&&!!l.sessionDone;d.sessionFid=t,d.sessionQueue=o.map((i,p)=>p),d.sessionQueueOriginalLen=o.length,d.sessionRescuedMap={},d.sessionPos=a?o.length:Math.max(0,Math.min(s,Math.max(0,o.length-1))),d.cardIdx=d.sessionPos,d.sessionRepeats=typeof n.sessionRepeats=="number"?n.sessionRepeats:l.fId===t&&typeof l.sessionRepeats=="number"?l.sessionRepeats:d.sessionRepeats||0,d.sessionLearned=typeof n.sessionLearned=="number"?n.sessionLearned:l.fId===t&&typeof l.sessionLearned=="number"?l.sessionLearned:d.sessionLearned||0,d.sessionDone=!!a,d.cardFlipped=!1}function te(r,t,o,l,n){let s=St(t,r)||d.kId||r.kIds&&r.kIds[0]||null,a=l.find(b=>b.kId===s),i=a?a.deckIds:Mt(s,r),p=i.indexOf(t),c=p>=0&&p+1<i.length,e="",m="";if(c){let b=i[p+1];e=`К следующей колоде: «${((V[b]||{}).title||b).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-select-f="${b}"`}else{let b=a?a.taskIds:ct(s,r);if(b.length>0){let u=b[0];e=`Перейти к практике: «${(F[u]||{}).title||"Задание "+(n.indexOf(u)+1)}»`,m=`data-py-select-task="${u}"`}else{let u=(r.kIds||[]).indexOf(s);if(u>=0&&u+1<(r.kIds||[]).length){let h=r.kIds[u+1];e=`К следующему конспекту: «${((H[h]||{}).title||h).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-to-next-note="${h}"`}else e="Рубежный зачёт",m=`data-py-to-exam="${r.unitId}"`}}let g=C();return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen" style="margin-top:0;padding:36px 24px;text-align:center;border-radius:28px;position:relative;overflow:hidden;max-width:700px;margin-left:auto;margin-right:auto;">${o.length===0?'<div style="font-size:32px;margin-bottom:12px;">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>':'<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>'}<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:100%;max-width:100%;"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" ${m} style="max-width:420px;width:100%;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;">
          <span style="white-space:normal;overflow-wrap:anywhere;">${v(e)}</span>
        </button>${o.length>0?'<button type="button" class="btn btn-ghost" data-py-restart-deck style="margin-top:10px;padding:9px 18px;border-radius:12px;font-size:0.84rem;color:var(--ink-muted);border:1px solid rgba(255,255,255,0.12);" title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>':""}</div></div>`}function ee(r,t,o,l){let s=(V[t]||{id:t,title:t,cards:[]}).cards||[];if(Zt(r,t,s),d.sessionDone||s.length===0)return te(r,t,s,o,l);let a=Array.isArray(d.sessionQueue)&&d.sessionQueue.length>0?d.sessionQueue.length:s.length,i=Math.max(0,Math.min(d.sessionPos,Math.max(0,a-1))),p=d.sessionQueue&&d.sessionQueue[i]!==void 0?d.sessionQueue[i]:Math.min(i,Math.max(0,s.length-1)),c=s[p]||{q:"Карточка не найдена",a:""},e=t+":"+p,m=!d.cardFlipped&&(d.rescueCardKey===e||Ht(e)),g=m?zt(c.a,c.q,e):"",f=C();return`
    <div class="cards-hub-content u-w100-700-c"><main class="srs-card-stage fc-stage u-w100-700-3d">
        <div class="fc-card demo-card ${d.cardFlipped?"is-flipped fc-card--flipped":""}" id="srs-active-card" data-flipped="${d.cardFlipped?"true":"false"}" data-py-flip-card style="width:100%;max-width:700px;box-sizing:border-box;cursor:pointer;"><div class="card-face card-front fc-card-front">
            ${Gt(e,i,a,"data-py-rescue-card",m,!0,!1)}<div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${pt(c.q)}</div>${g}</div>

          <div class="card-face card-back fc-card-back">${Qt(e,i,a,"data-py-flip-card",!0,!0,!1)}<div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub">${pt(c.q)}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${Bt(c.a)}</div></div>
          </div></div>
      </main>

      ${Vt(null,d.cardFlipped,"data-py-rate-card","data-py-flip-card",Ut({id:"py-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${i+1} из ${a}`,beadsHTML:qt(i,a)}))}</div>`}function se(r,t,o,l,n){let s=It(t,r)||d.kId||r.kIds&&r.kIds[0]||null,a=l.find(u=>u.kId===s),i=a?a.taskIds:ct(s,r),p=i.findIndex(u=>String(u)===String(t)),c=p>=0&&p+1<i.length,e="",m="";if(c){let u=i[p+1];e=`Следующая задача: «${(F[u]||{}).title||"Задание "+(o.indexOf(u)+1)}»`,m=`data-py-next-task-btn="${u}"`}else{let u=(r.kIds||[]).indexOf(s);if(u>=0&&u+1<(r.kIds||[]).length){let h=r.kIds[u+1];e=`К следующему конспекту: «${((H[h]||{}).title||h).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,m=`data-py-to-next-note="${h}"`}else e="Рубежный зачёт",m=`data-py-to-exam="${r.unitId}"`}let g=F[t]||{id:t,title:"Задание "+(o.indexOf(t)+1),desc:"",initialCode:""},f=Ft(g),b="";return s&&H[s]&&(b=(H[s].steps||[]).map((h,y)=>{let $=(h.title||"Шаг "+(y+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim();return`<div class="u-mb-14"><h4 style="font-size:0.95rem;font-weight:700;color:var(--ink-soft, #cbd5e1);margin:0 0 6px;">${dt($)}</h4><div>${At(h.html||"")}</div></div>`}).join("")),jt({task:g,editorId:"py-skill-editor",codeDraft:d.codeDraft,runStatus:d.runStatus,runOutput:d.runOutput,socraticHints:f,hintLevel:d.hintLevel||0,isSolved:n[g.id]==="solved",mobTab:d.mobPracticeTab,context:"sprint",nextBtnLabel:e,nextBtnAttr:m,runBtnAttr:`data-py-run-task="${g.id}"`,resetBtnAttr:`data-py-reset-task="${g.id}"`,hintBtnAttr:"data-py-task-hint",mobTabAttr:"data-py-practice-tab",drawerTab:d.drawerTab||"tests",drawerCollapsed:d.drawerCollapsed,accSliceOpen:!!d.accSliceOpen,accSocratesOpen:!!d.accSocratesOpen,ownerKid:s,noteHtml:b,failedAttempts:d.failedAttempts||0,lastSrsResult:d.lastSrsResult||null})}function ae(r,t,o){let l=(T.passedUnitTests||[]).includes(r.unitId),n=B.find(p=>p.id===r.unitId)||null,s=n?J(n):null,a=[];s&&!s.allMaterialsDone&&(s.remainingNotes>0&&a.push(`конспектов: ${s.remainingNotes}`),s.remainingDecks>0&&a.push(`колод карточек: ${s.remainingDecks}`),s.remainingTasks>0&&a.push(`задач: ${s.remainingTasks}`));let i=l?s&&s.fullyCompleted?"Рубежный зачёт и все материалы темы пройдены — освоение 100%.":`Рубежный зачёт сдан (+20%, прогресс темы ${s?s.unitPct:20}%). Для 100% осталось пройти: ${a.join(", ")}.`:"Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.";return`
    <div class="card srs-empty-glow-card" style="margin-top:0;padding:34px 24px;text-align:center;border-radius:28px;max-width:700px;margin-left:auto;margin-right:auto;"><div style="font-size:32px;margin-bottom:10px;">${l?"👑":"🏆"}</div><h2 class="u-zen-title-lg">Рубежный зачёт: ${v(o)}</h2><p style="font-size:0.92rem;color:var(--ink-muted);line-height:1.5;margin:0 auto 20px;max-width:480px;">${i}</p><a href="#${t.routePrefix}/unittest/${r.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta" style="max-width:360px;width:100%;text-decoration:none;display:inline-flex;justify-content:center;">
        <span>${l?"Пройти зачёт ещё раз":"Начать рубежный зачёт"}</span>
      </a>
    </div>`}function Ee(r){let t=Pt(r),o=gt(t.id),l=et(t.id),n=X(),s=_t(d.sprintCelebration),a=d.kId||t.kIds&&t.kIds[0],i=H[a]||{id:a,title:a,steps:[{title:a,html:"<p>Конспект загружается.</p>"}]},p=i.steps||[],c=Math.min(d.stepIdx,Math.max(0,p.length-1)),e=p[c]||{title:i.title,html:""},m=(e.title||"Шаг "+(c+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),g=m.replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),f=Ot(e,g),b=Math.min(d.chunkIdx||0,Math.max(0,f.length-1)),u=l||1,h=K(u).pct||0,y=h>0?h:35,$=B.find(j=>j.id===t.unitId)||{skills:[t],title:t.title||""},x=U($.id,$.title||t.title||""),I=ft(t),M=d.fId&&I.includes(d.fId)?d.fId:I&&I[0],S=vt(t);d.tab==="code"&&S.length===0&&(d.tab="theory");let L=S.length?S.some(j=>String(j)===String(d.taskId))?d.taskId:S[0]:null,P=Tt(t),k=Xt(t,a,M,L,x,n,P),w="";d.tab==="theory"?w=(i&&i.title||a||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="cards"?w=((V[M]||{}).title||M||"").replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="code"?w=(F[L]||{}).title||"Задание "+(S.indexOf(L)+1):d.tab==="exam"&&(w="Рубежный зачёт: "+x);let{srsHeaderHTML:N,eyebrowDotsHTML:A}=Yt(t,u,y,k,x,w),E="",Q="";if(d.tab==="theory"){let j=Jt(t,a,i,p,c,g,m,f,b);E=j.bodyHTML,Q=j.theoryFixedDockHTML}else d.tab==="cards"?E=ee(t,M,P,S):d.tab==="code"?E=se(t,L,S,P,n):d.tab==="exam"&&(E=ae(t,o,x));return d.tab==="theory"||d.tab==="exam"?`
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">${N}
        ${A}
        ${E}
        ${s}
        ${d.tab==="theory"?Q:""}</div>`:d.tab==="cards"?`
      <div class="container cards-hub-container lesson-monolith-shell" style="max-width:700px;margin:0 auto;width:100%;box-sizing:border-box;">${N}
        ${A}
        ${E}
        ${s}</div>`:`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${N}
      ${A}
      ${E}
      ${s}</div>`}function st(r){let t=r==="all"?"all":R(r),l=Z().map(c=>{let e=K(c.id),m=e.units||[],g=m.filter(z).length,f=m.length,b=!!e.isInDevelopment,u=b?0:e.pct||0,h=t===c.id,y=b?`В разработке · ${e.plannedUnitsCount} ${Y(e.plannedUnitsCount,"урок","урока","уроков")}`:`${g} из ${f} ${Y(f,"урок","урока","уроков")} сдано`;return`

      <div class="echelon-prog-card ${h?"is-active":""}" data-select-echelon="${c.id}" role="button" tabindex="0" aria-label="${v(c.label)}. ${v(y)}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${c.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${c.tier} · ${v(c.title)}</span>

          </div>

          <span class="echelon-prog-card-badge ${c.badgeClass}">${b?"Скоро":u+"%"}</span>

        </div>

        <div class="echelon-prog-card-desc">${v(c.desc)}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${b?0:Math.max(5,u)}%;background:${c.gradient||c.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${y}</span>

          ${h?'<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>':`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${c.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `}).join(""),n=t==="all",s=B.length,a=B.filter(z).length,i=Math.round(a/Math.max(1,s)*100),p=`

    <div class="echelon-prog-card ${n?"is-active":""}" data-select-echelon="all" role="button" tabindex="0" style="margin-top:4px;" aria-label="Сквозной курс, все ${s} уроков.">

      <div class="echelon-prog-card-top">

        <div class="echelon-prog-card-title-wrap">

          <span class="echelon-prog-card-icon">🌐</span>

          <span class="echelon-prog-card-title">Сквозной курс · Все 4 эшелона</span>

        </div>

        <span class="echelon-prog-card-badge c-ech-pct-badge">${i}%</span>

      </div>

      <div class="echelon-prog-card-desc">Единый непрерывный маршрут через все ${s} доступных уроков от первого сервиса до уровня Middle и BigTech.</div>

      <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${Math.max(5,i)}%;"></div></div>

      <div class="echelon-prog-card-meta-row">

        <span class="echelon-prog-card-stats">${a} из ${s} уроков сдано</span>

        ${n?'<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>':'<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>'}

      </div>

    </div>

  `;return l+p}function ne(r,t){if(!r||!r.length)return"";let o=["I","II","III","IV","V","VI","VII","VIII"];return`
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам"><div class="pfc-rail-inner">
        ${r.map((n,s)=>{let a=n.units.length>0&&n.units.every(z),i=n.chapterNum===t,p=n.units.filter(z).length,c=n.units.length,e=Math.round(p/(c||1)*100),m=o[s]||s+1,g=a?"completed":i?"active":"locked",f=a?"Освоено 100%":i?`Текущая · ${p}/${c} (${e}%)`:`Заблокировано · 0/${c}`;return`
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${g} ${i?"is-active is-scroll-active":""}" 
              data-jump-chapter="${n.startIdx}"
              data-chapter-num="${n.chapterNum}"
              aria-label="Глава ${n.chapterNum}: ${v(n.shortTitle||"")}">
        <span class="pfc-rail-roman">${m}</span>
        <div class="pfc-rail-tooltip" role="tooltip"><span class="pfc-tooltip-title">Гл. ${n.chapterNum}: ${v(n.shortTitle||"")}</span>
          <span class="pfc-tooltip-sub">${f}</span>
        </div></button>
    `}).join("")}</div></nav>
  `}function ie(r,t,o){let l=_(lt()),n=t?`Эшелон ${t.tier} · ${v(t.title)}`:"Раздел",s=C();return`
    <div class="path-screen-layout"><div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty"><div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${o}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span style="font-size:11.5px; font-weight:700; color:#94a3b8;">В разработке</span>
          </div><button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro">
            <span>💼 Про</span>
          </button></header>
        <div class="c-path-empty-card"><div class="u-zen-emoji">${t?t.icon:"🛠️"}</div><div class="topic-badge u-mb-10">В разработке</div><h2 style="margin:0 0 10px;font-size:1.3rem;">${n}</h2><p class="meta" style="margin:0 auto 18px;max-width:440px;line-height:1.55;">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn btn-primary" data-select-echelon="${l.id}">${l.icon} Перейти к Эшелону ${l.tier} · ${v(l.shortTitle)} ➔</button><button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button></div>
        </div><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${st(r)}</div></div>
      </div></div>`}function ht(r,t){let o=t.x-r.x,l=t.y-r.y;if(Math.abs(o)<1||l<=0)return` L ${t.x} ${t.y}`;let n=Math.min(Math.abs(o),Math.max(24,l-44)),s=Math.max(24,l-n),a=Math.round(s*.62),i=s-a,p=r.y+a,c=t.y-i,e=c-p,m=Math.hypot(o,e)||1,g=o/m,f=e/m,b=Math.min(18,a*.65,i*.65,m*.35);return` L ${r.x} ${(p-b).toFixed(1)} Q ${r.x} ${p.toFixed(1)} ${(r.x+g*b).toFixed(1)} ${(p+f*b).toFixed(1)} L ${(t.x-g*b).toFixed(1)} ${(c-f*b).toFixed(1)} Q ${t.x} ${c.toFixed(1)} ${t.x} ${(c+b).toFixed(1)} L ${t.x} ${t.y}`}function oe(r,t,o){let s=[0,1,0,-1],a=70,i=[],p=[],c=[],e=[];t.forEach((h,y)=>{h.units.forEach((x,I)=>{e.length>0&&(a+=I===0?124:164);let S={x:380+(h.units.length===1?0:s[I%s.length])*94,y:a,type:"unit",unit:x,globalIdx:r.indexOf(x)};i.push(S),e.push(S)});let $=h.units[h.units.length-1];if($){a+=148;let x={x:380,y:a,type:"exam",chapter:h,endUnit:$};p.push(x),e.push(x)}if(y<t.length-1){a+=132;let x={x:380,y:a,type:"gate",chapter:t[y+1]};c.push(x),e.push(x)}});let m=e.length?e[e.length-1].y+160:800,g=e.length?`M ${e[0].x} ${e[0].y}`:"";for(let h=0;h<e.length-1;h++)g+=ht(e[h],e[h+1]);let f=e.indexOf(i[o]||i[0]),b="";if(f>0&&e.length>0){b=`M ${e[0].x} ${e[0].y}`;for(let h=0;h<Math.min(f,e.length-1);h++)b+=ht(e[h],e[h+1])}let u="";if(f<e.length-1&&e.length>0){u=`M ${e[f].x} ${e[f].y}`;for(let h=f;h<e.length-1;h++)u+=ht(e[h],e[h+1])}return{unitCoords:i,examCoords:p,gateCoords:c,totalH:m,dPath:g,dProgress:b,dFuture:u}}function re(r,t){let o=C();return r.map(l=>{let n=l.chapter,s=n.units.filter(z).length,a=n.units.length>0&&s===n.units.length,i=n.chapterNum===t,p=(n.shortTitle||n.title||"").replace(/^[^\wА-Яа-яЁё]+/,"").replace(/Матрица Мастерства\s*/i,"").trim(),c=o?"rgba(255, 255, 255, 0.96)":"rgba(13, 20, 34, 0.96)",e=o?"drop-shadow(0 6px 18px rgba(15,23,42,0.10))":"drop-shadow(0 8px 24px rgba(0,0,0,0.55))",m=o?"rgba(15, 23, 42, 0.16)":"rgba(148, 163, 184, 0.30)",g=o?"#334155":"#cbd5e1",f=o?"#475569":"#94a3b8",b=`${s}/${n.unitsCount}`;a?(m=o?"rgba(124, 58, 237, 0.48)":"rgba(52, 211, 153, 0.55)",g=o?"#4c1d95":"#d1fae5",f=o?"#6d28d9":"#34d399",b=`${s}/${n.unitsCount} ✓`):i&&(m=o?"rgba(217, 119, 6, 0.60)":"rgba(245, 158, 11, 0.60)",g=o?"#78350f":"#fef3c7",f=o?"#b45309":"#fbbf24");let u=`Глава ${n.chapterNum} · ${p}`,h=Math.max(340,Math.min(440,Math.round(u.length*7.8+96))),y=Math.round(h/2),$=h-36,x=-Math.round($/2);return`
        <g class="chapter-milestone-pill ${a?"milestone--done":i?"milestone--active":"milestone--future"}" id="chapter-${n.chapterNum}-pill" data-chapter-num="${n.chapterNum}" data-chapter-title="${v(p)}" data-done-count="${s}" data-total-count="${n.unitsCount}" data-chapter-status="${a?"done":i?"active":"future"}" transform="translate(${l.x}, ${l.y})"><rect class="milestone-hit" x="${-y-8}" y="-22" width="${h+16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-y}" y="-20" width="${h}" height="40" rx="20" fill="${c}" stroke="${m}" stroke-width="1.3" filter="${e}"/>
          <foreignObject x="${x}" y="-14" width="${$}" height="28" style="pointer-events:none;overflow:visible;">
            <div xmlns="http://www.w3.org/1999/xhtml" style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;height:100%;overflow:hidden;"><span class="c-gate-title${a?" c-gate-title--done":i?"":" c-gate-title--muted"}" title="${v(u)}">${v(u)}</span>
              <span class="c-gate-status${a?" c-gate-status--done":i?" c-gate-status--active":""}">${b}</span>
            </div></foreignObject>
        </g>`}).join("")}function le(r,t){let o=C(),l={hr:"💼",web:"🌐",backend:"⚡",architecture:"⚡",databases:"🗄️",infra:"⚙️",algorithms:"</>"};return r.map(n=>{let s=n.unit,a=n.globalIdx,i=J(s),p=i.fullyCompleted?"completed":a===t?"active":"unlocked",c=p==="completed",e=p==="active",m=!c&&!e&&i.unitPct>0,g=l[it(s.id).key]||"</>",f=U(s.id,s.title),b=o?c?"rgba(124, 58, 237, 0.42)":e?"#d97706":m?"rgba(217, 119, 6, 0.45)":"rgba(15, 23, 42, 0.14)":c?"rgba(16, 185, 129, 0.45)":e?"#f59e0b":m?"rgba(245, 158, 11, 0.42)":"rgba(51, 65, 85, 0.55)",u=o?c?"#0f172a":e||m?"#78350f":"#334155":c?"#e2e8f0":e?"#fef3c7":m?"#fde68a":"#94a3b8",h="";c?h=o?`<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`:`<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`:e?h=o?'<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>':'<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>':m?h=o?`<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${i.unitPct}%</text>`:`<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${i.unitPct}%</text>`:h=o?`<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${g}</text>`:`<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${g}</text>`;let y=o?e?"rgba(255, 251, 235, 0.98)":c?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.90)":e?"rgba(30, 19, 4, 0.96)":c?"rgba(15, 23, 42, 0.92)":"rgba(15, 23, 42, 0.85)",$=Math.max(e?156:134,Math.min(228,Math.round(f.length*(e?7.6:7)+34)));return`
        <g class="hex-3d-node path-node hex-node--${p} ${e?"hex-node--active active":""}" ${e?'id="active-target-lesson"':""} data-unit-id="${s.id}" data-node-idx="${a}" data-title="${v(f)}" data-status="${p}" data-desc="${v(s.desc||"Уроки темы и практические задачи.")}" transform="translate(${n.x}, ${n.y})" role="button" tabindex="0"><circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${h}</g><rect class="path-node-pill" x="${-Math.round($/2)}" y="${e?34:29}" width="${$}" height="${e?26:23}" rx="${e?13:11.5}" fill="${y}" stroke="${b}" stroke-width="${e?1.4:1}" ${e?'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"':""} pointer-events="none"/>
          <text class="path-node-text" y="${e?51:44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${e?11.5:10.5}" font-weight="${e?"800":"600"}" fill="${u}" pointer-events="none">${v(f)}</text></g>`}).join("")}function ce(r){let t=C();return r.map(o=>{let l=o.chapter,n=o.endUnit,s=it(n.id),a=(T.passedUnitTests||[]).includes(n.id),i=a?"done":"open";return`
        <g class="hex-challenge-node hex-challenge-node--${i}" data-challenge-route="#${s.routePrefix}/unittest/${n.id}" data-challenge-status="${i}" data-challenge-title="Аттестация: ${v(l.shortTitle||l.title)}" transform="translate(${o.x}, ${o.y})" role="button" tabindex="0"><circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none"><circle r="23" fill="${a?t?"#7c3aed":"#059669":t?"#d97706":"#b45309"}" stroke="${a?t?"#5b21b6":"#34d399":t?"#b45309":"#fde047"}" stroke-width="2.2" filter="drop-shadow(0 0 ${t?a?"14px rgba(109,40,217,0.62)":"16px rgba(217,119,6,0.68)":"16px rgba(245,158,11,0.75)"})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text></g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${t?a?"rgba(255,255,255,0.96)":"rgba(255,251,235,0.96)":"rgba(30, 41, 59, 0.95)"}" stroke="${a?t?"#7c3aed":"#34d399":t?"#d97706":"#fde047"}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${a?t?"#5b21b6":"#34d399":t?"#92400e":"#fde047"}" pointer-events="none">${a?"✓ Аттестация сдана":"Зачёт Главы (8 вопр.)"}</text></g>`}).join("")}function de(r,t){let o=C(),l=kt(),n=r==="all"?l.length-1:l.indexOf(r),s=n>=0&&n+1<l.length?l[n+1]:null,a=s?_(s):null,i=t?t.title:"Курс";return a?`
      <div class="next-echelons-bridge c-bridge-box" id="finale-section"><div class="u-zen-icon-26">${a.icon}</div><h3 class="u-zen-title-16">Следующий этап: ${v(a.title)}</h3><p class="u-zen-sub-12">После завершения «${v(i)}» переходите к Эшелону ${a.tier}.</p><button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-select-echelon="${a.id}">
          Перейти к Эшелону ${a.tier} · ${v(a.shortTitle)}
        </button></div>`:`
    <div class="next-echelons-bridge c-bridge-box" id="finale-section"><div class="u-zen-icon-26">🏆</div><h3 class="u-zen-title-16">Финальный рубеж подготовки</h3><p class="u-zen-sub-12">Проверьте готовность в симуляторе технического собеседования.</p><button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-ui-click="goto-mock">
        Открыть симулятор собеседования
      </button></div>`}function es(r){r=r||{},W();let t=r.echelon!==void 0?r.echelon:T&&T.selectedEchelon||lt(),o=t==="all"?"all":R(t),{units:l,chapters:n}=wt(o,B),s=o==="all"?null:_(o),a=o==="all"?"🌐 Все 4 эшелона":`${s.icon} Эшелон ${s.tier}`;if(!l||l.length===0)return ie(o,s,a);let i=l.findIndex(P=>!z(P));i===-1&&(i=Math.max(0,l.length-1));let p=l[i]||l[0]||B[0],c=n.find(P=>P.units.some(k=>k.id===p.id))||n[0]||{num:1,chapterNum:1,shortTitle:"Python Core",units:l},e=c.chapterNum||c.num||1,m=c.units?c.units.filter(z).length:0,g=c.units?c.units.length:1,{unitCoords:f,examCoords:b,gateCoords:u,totalH:h,dPath:y,dProgress:$,dFuture:x}=oe(l,n,i),I=re(u,e),M=le(f,i),S=ce(b),L=C();return`
    <div class="path-screen-layout"><div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud"><div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${a}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span style="font-size:11.5px; font-weight:700; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">Глава ${e}: ${m}/${g} ✓</span>
          </div><button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button></header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap" viewBox="0 0 760 ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%; max-width:760px; display:block; margin: 0 auto; overflow:visible;"><defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${L?"#8b5cf6":"#34d399"}"/><stop offset="100%" stop-color="${L?"#6d28d9":"#10b981"}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${L?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/><stop offset="50%" stop-color="${L?"rgba(124,58,237,0.05)":"rgba(16,185,129,0.05)"}"/><stop offset="100%" stop-color="${L?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/>
            </linearGradient>
          </defs>
          <path d="${y}" fill="none" stroke="${L?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${$?`<path d="${$}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>`:""}
          ${$?`<path d="${$}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>`:""}
          ${x?`<path d="${x}" fill="none" stroke="${L?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>`:""}
          ${I}
          ${M}
          ${S}</svg>

        ${de(o,s)}

        <button type="button" class="floating-beacon-fab is-pulsing c-beacon-fab" id="horizonBeacon" title="К текущему уроку">
          <span class="beacon-arrow c-beacon-arrow" id="beaconArrow">↑</span>
          <span>К уроку</span>
        </button>

        <div class="silk-backdrop" id="silkBackdrop"></div><div class="silk-sheet" id="silkSheet"><div class="popover-arrow"></div><div class="sheet-handle"></div><button type="button" class="sheet-close-btn" id="silkCloseBtn" aria-label="Закрыть">✕</button><div class="sheet-head-row"><div class="sheet-head-main"><div class="sheet-tag" id="sheetTag">Тема в работе</div><h3 class="sheet-title" id="sheetTitle">Название темы</h3></div><div class="sheet-pct-badge u-hidden" id="sheetPct" aria-label="Прогресс темы"></div></div>
          <div id="sheetTechChips" class="sheet-syllabus-list"></div><p class="sheet-desc" id="sheetDesc"></p><button type="button" class="sheet-action-btn sheet-action-btn--primary" id="silkBtn">Начать урок</button></div>

        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${st(t)}</div></div>
      </div>${ne(n,e)}</div>`}function Wt(r,t=""){return`<div class="mp-progress-track${t?" "+t:""}"><div class="mp-progress-fill" style="width:${r}%;"></div></div>`}function pe(r,t,o,l,n){let s=`
    <div class="panel u-pad-card u-mb-16"><div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap"><span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${t==="priority"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button><button class="btn ${t==="number"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${r.courseUnitRange})</button></div>
        <div class="u-row u-gap-6 u-wrap"><span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${q==="all"?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="all">Все</button>${l.map(i=>`
          <button class="btn ${o===i.id?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="${i.id}">${i.icon} Эшелон ${i.tier} · ${i.shortTitle}</button>`).join("")}</div></div>
      ${n}</div>`,a=r.key==="backend"?`
    <div class="panel u-pad-card u-mb-16"><div class="meta" style="margin-bottom:8px;font-weight:600;">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn ${D==="all"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button><button class="btn ${D==="3.1"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button><button class="btn ${D==="3.2"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button><button class="btn ${D==="3.3"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button><button class="btn ${D==="3.4"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button><button class="btn ${D==="prod"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button></div>
    </div>`:"";return`${s}${a}`}function he(r,t){let o=t.skills.reduce((p,c)=>p+O(c.id),0),l=t.skills.length*100,n=Math.round(o/(l||1)*100),s=T.passedUnitTests.includes(t.id),a=tt(t.id),i=t.skills.map(p=>{let c=O(p.id),e=ot(c),m=(T.diagnosticGaps||[]).includes(p.id)&&c<100;return`
        <div class="skill-row"><div class="skill-row__left">
            <button class="m-sq m-sq--${e}" data-py-open-skill="${p.id}" title="${rt(c)}">${c>=100?"👑":c}</button><div class="u-min-w-0 u-flex-grow"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0;">
                <a href="#${r.routePrefix}/skill/${p.id}" class="skill-row__title" style="font-weight:600;text-decoration:none;font-size:.96rem;">${p.id} · ${p.title}</a>
                ${m?'<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>':""}</div></div>
          </div><div class="skill-row__badges"><a href="#${r.routePrefix}/skill/${p.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div></div>`}).join("");return`
      <div class="unit-card" data-unit-card="${t.id}" data-unit-tier="${a}"><div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
              <span class="topic-badge u-m0">Урок ${t.id} · ${o}/${l} MP · ${n}%</span>
            </div><h2>${v(U(t.id,t.title))}</h2></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:none;"><a href="#${r.routePrefix}/unittest/${t.id}" class="btn ${s?"btn-primary":"btn-clay unit-test-btn"}" style="padding:7px 11px;font-size:.78rem;white-space:nowrap;">
              ${s?"👑 Зачёт сдан":"⚡ Рубежный зачёт "+t.id}
            </a>
          </div></div>
        ${Wt(n,"u-mb-10")}
        ${i}</div>`}function us(r){W();let t=nt[r]||nt.python;at&&at!==t.key&&ut("all"),mt(t.key);let o=t.skills,l=t.data,n=$t(t.key),s=xt(t.key),a=Math.round(n/(s||1)*100),i=o.filter(k=>O(k.id)>=100).length,p=o.filter(k=>{let w=O(k.id);return w>=80&&w<100}).length,c=o.filter(k=>{let w=O(k.id);return w>0&&w<80}).length,e=bt(X()),m=T.unitSortMode||"priority",g=Z(),f=o.map(k=>{let w=O(k.id),N=ot(w),A=et(k.id);return`<button class="m-sq m-sq--${N}" data-py-open-skill="${k.id}" title="[Эшелон ${A}] ${k.id} ${k.title} — ${rt(w)}">${w>=100?"👑":w||""}</button>`}).join(""),b=t.key==="backend"&&D!=="all"?l.units.filter(k=>D==="prod"?["3.5","3.6","3.7","3.8"].includes(k.id):k.id===D):l.units.slice(),u="",h=q==="all"?"all":R(q);if(q!=="all"){let k=_(h),w=b.filter(N=>Ct(N.id)===h);w.length>0?b=w:u=`<div class="notice" style="margin-top:10px;padding:8px 12px;font-size:.82rem;">В этом модуле нет уроков из «${v(k.title)}» — показаны все уроки модуля.</div>`}m==="priority"&&(b=b.slice().sort((k,w)=>{let N=tt(k.id),A=tt(w.id);if(N!==A)return N-A;let E=G[k.id]!==void 0?G[k.id]:999,Q=G[w.id]!==void 0?G[w.id]:999;return E-Q}));let y=pe(t,m,h,g,u),$=b.map(k=>he(t,k)),x=$.length>0?$[0]:"",I=$.length>1?`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${$.length-1} из ${$.length}) · раскрыть ▾</span></summary>${$.slice(1).join("")}</details>`:"",M=Nt(null,t.key)||o[0],S=M&&M.kIds&&M.kIds.find(k=>!T.readNotes.includes(k))||M&&M.kIds&&M.kIds[0]||"",L=S&&H&&H[S]||null,P=L?(L.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return`
    <div class="container"><div class="cd-box u-mb-10">
        <div class="cd-top"><span class="cd-title">${t.shortTitle||t.title}<span class="sr-only"> ${t.title}</span></span>
          <span class="cd-count">${n} / ${s} MP (${a}%)</span>
        </div><div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(6,a)}%;"></div></div></div>
      <div class="cocoon-focus-card u-mb-10"><div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${t.courseUnitRange}<span class="sr-only"> ${t.badge}</span></div><div class="cocoon-focus-title">${M?M.id+" · "+M.title:t.title}</div><div class="cocoon-focus-desc">${t.key==="hr"?`Следующий шаг: ${P?`«${v(P)}»`:"теория темы"} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`:`Следующий шаг: ${P?`«${v(P)}»`:"теория темы"} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`}</div><div style="display:flex;flex-direction:column;gap:8px;"><button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${t.key}">⚡ Быстрый микро-шаг ➔</button><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><a href="#${t.routePrefix}/unittest/course" class="btn-glass-ruby" style="flex:1;padding:8px 12px;font-size:.8rem;">🏆 Вызов (${t.courseUnitRange})</a>
            ${t.key==="hr"?'<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>':`<a href="#${t.routePrefix}/boss" class="btn ${(T.passedBosses||[]).includes(t.key)?"btn-primary":"btn-ghost"} u-btn-sm-tall">👑 ${(T.passedBosses||[]).includes(t.key)?"Босс взят":"Босс модуля"}</a>`}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div></div>
      </div><details class="cocoon-details cocoon-details--compact"><summary><span>🗺️ Матрица навыков (${o.length}) и эшелоны</span><span class="meta">${i}/${o.length} 👑 ▾</span></summary><div class="mastery-banner"><div style="flex:1;min-width:260px;">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div><div style="display:flex;align-items:baseline;gap:12px;margin-top:2px;"><span style="font-family:var(--font-d);font-size:2.2rem;font-weight:700;color:var(--moss-deep);">${n}</span>
              <span class="meta">из ${s} MP (${a}%) · Решено задач IDE: <b>${e}/401</b></span>
            </div>${Wt(a)}<div class="matrix-legend"><span><i class="m-sq m-sq--100" style="width:14px;height:14px;font-size:.55rem;">👑</i> Мастерство 100 MP (${i})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${p})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${c})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${o.length-i-p-c})</span>
            </div></div>
          <div><div class="meta" style="margin-bottom:6px;font-weight:600;">Карта ${o.length} навыков (нажми на клетку):</div><div style="display:grid;grid-template-columns:repeat(${t.cols||7}, 26px);gap:5px;">${f}</div></div>
        </div>${y}</details>${x}
      ${I}</div>`}export{Ee as a,st as b,es as c,us as d};
