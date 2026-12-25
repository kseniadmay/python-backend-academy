import{d as jt,e as zt}from"./chunk-chunk-K5XY5LJW.js";import{g as Rt}from"./chunk-chunk-I7MGIC5K.js";import{$b as A,Aa as it,Ba as ft,Bc as ct,Cf as At,Dc as yt,Ec as Tt,Fd as Nt,Hb as N,Kc as K,Lc as wt,Of as ut,Pc as q,Qb as $t,Qc as U,Qd as Dt,Qf as ht,Rb as z,Rd as st,Sb as Z,Sc as Q,Sd as at,Sf as Ot,Tc as Mt,Uc as O,Uf as _t,Vb as ot,Vd as Ht,Wa as j,Xc as et,Yb as E,Yc as dt,Zb as G,_f as Ft,bc as vt,bg as Ut,cc as lt,dc as rt,ea as Y,ed as It,fa as M,fc as tt,fd as St,gc as F,gd as pt,hd as Lt,hf as Et,ib as J,ic as kt,ig as qt,jb as gt,jc as xt,jg as Vt,kd as Pt,ld as Ct,lg as Gt,m as T,ng as Kt,pg as Qt,r as w,rg as Wt,tf as W,tg as Xt,va as d,vf as Bt,wa as H,ya as V,za as mt}from"./chunk-chunk-7Q6VJDCO.js";function Jt(l,t,o,r,n,s,a){let i=[],p=0;if(a.forEach(c=>{let e=c.kId,b=E[e]||{title:e},g=M.readNotes.includes(e),f=d.tab==="theory"&&e===t,m=String(b.title||e).replace(/^К-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim()||e;f&&(p=i.length),i.push({isActive:f,isDone:g,title:`Конспект: ${m}`,attrs:`data-py-select-k="${e}" data-py-skill-id="${l.id}"`}),(c.deckIds||[]).forEach(h=>{let u=G[h]||{},k=Tt(h),$=d.tab==="cards"&&o===h,v=(u.title||h).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").replace(/`/g,"").trim();$&&(p=i.length),i.push({isActive:$,isDone:k,extraCls:"dot-card",title:`Карточки: ${v}`,attrs:`data-py-select-f="${h}"`})}),(c.taskIds||[]).forEach((h,u)=>{let k=j[h]||{},$=s[h]==="solved"||s[String(h)]==="solved",v=d.tab==="code"&&String(r)===String(h),S=String(k.title||"Задание "+(u+1)).replace(/`/g,"").trim();v&&(p=i.length),i.push({isActive:v,isDone:$,title:`Практика: ${S}`,attrs:`data-py-select-task="${h}"`})})}),d.tab==="exam"){let c=(M.passedUnitTests||[]).includes(l.unitId);p=i.length,i.push({isActive:!0,isDone:c,extraCls:"milestone",title:`Рубежный зачёт: ${n}`,attrs:`data-py-select-exam="${l.unitId}"`})}return Wt(i,p,Et(),"radar-dots-necklace")}function Zt(l,t,o,r,n,s){let a=N()?"linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)":"linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)",i=`
    <header class="srs-unified-header-bar u-plat-15"><div class="srs-header-left-spacer s-psk-21"></div>

      <div class="srs-header-title-wrap u-min-w-0 u-flex-grow u-row u-gap-10 u-h-30 u-justify-start"><span class="srs-header-mode-title u-stage-badge">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Урок курса</span>
        </span>
      </div>

      <div class="srs-header-right-cluster u-row u-gap-6 u-h-30 u-shrink-0"><a href="#/path" class="srs-header-close-btn s-psk-20" title="Закрыть (На Путь)" aria-label="Закрыть (На Путь)">✕</a>
      </div>

      ${At(o,a,{echelon:!0,title:`Прогресс эшелона: ${o}%`})}</header>
  `,p='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',c=`Эшелон ${t||1}`,e=String(l.title||l.name||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),b=e.match(/^(.*?)\s*\((.*?)\)$/),g=b&&b[1].trim()?b[1].trim():e,f=d.tab==="exam"?n:g||n,m=(s.split(/\s*[·•–—]\s*|:\s+/)[0]||s).trim(),h=!!(f&&f!==s&&f!==m),u=`
    <div class="topic-eyebrow-track s-psk-19"><div class="s-psk-18">
        <div class="s-psk-17">${r}</div><nav class="srs-note-breadcrumbs s-psk-16" aria-label="Путь урока"><a href="#/path" class="srs-breadcrumb-track u-plat-07" title="На Путь обучения">${p}<span>${T(c)}</span></a>
          <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          ${h?`
            <a href="#/path" class="srs-breadcrumb-topic u-plat-08" title="На Путь обучения: ${T(f)}">${T(f)}</a>
            <span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span>
          `:""}
          <span class="srs-breadcrumb-skill u-plat-09" title="${T(s)}">${T(m)}</span>
        </nav></div>
    </div>`;return{srsHeaderHTML:i,eyebrowDotsHTML:u}}function te(l,t,o,r,n,s,a,i,p){let c=M.readNotes.includes(t),e='<div class="scroll-feed lesson-theory" id="py-theory-text">'+i.slice(0,p+1).map((v,S)=>`<div class="feed-chunk ${S<p?"feed-chunk-prev":"feed-chunk-new"}" data-chunk-idx="${S}">${v}</div>`).join("")+"</div>",b=p+1<i.length,g="",f="Дальше";if(b)g='data-chunk-more="py"',f="Дальше";else if(n+1<r.length)g=`data-py-next-step="${n+1}"`,f="Следующий шаг";else{let v=Ct(t,l);g=`${v.attrName}="${v.attrVal}"`,f=v.text}let h=`
    <div class="srs-dock-action-wrapper u-stack-center u-w-full u-mw-480 u-mx-auto">${Vt({id:"py-quanta-beads",items:r,currentIdx:n,jumpAttr:"data-py-jump-step",isDoneAt:v=>!!(c||M.completedNoteSteps&&M.completedNoteSteps[`${t}:${v}`])})}
      <button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single u-btn-cta-full" ${g}>
        <span>${f}</span>
      </button></div>`,u=(o&&o.title?o.title:t).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),k=`
    <main class="srs-card-stage srs-stage-seamless u-stage-shell"><div class="srs-note-content-area srs-note-card-clean s-psk-15">
        <h2 class="s-psk-14">
          <span class="s-psk-13">${ut(s||a||u)}</span>
        </h2>

        ${e}</div></main>`,$=`
    <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">${h}</footer>`;return{bodyHTML:k,theoryFixedDockHTML:$}}function ee(l,t,o){if(d.sessionFid===t&&Array.isArray(d.sessionQueue)&&d.sessionQueueOriginalLen===o.length)return;let r=M.readingPositions&&M.readingPositions[l.id]||{},n=r.deckPositions&&r.deckPositions[t]||{},s=typeof n.sessionPos=="number"?n.sessionPos:r.fId===t&&typeof r.sessionPos=="number"?r.sessionPos:r.fId===t&&typeof r.cardIdx=="number"?r.cardIdx:d.sessionFid===t&&typeof d.sessionPos=="number"?d.sessionPos:0,a=typeof n.sessionDone=="boolean"?n.sessionDone:r.fId===t&&!!r.sessionDone;d.sessionFid=t,d.sessionQueue=o.map((i,p)=>p),d.sessionQueueOriginalLen=o.length,d.sessionRescuedMap={},d.sessionPos=a?o.length:Math.max(0,Math.min(s,Math.max(0,o.length-1))),d.cardIdx=d.sessionPos,d.sessionRepeats=typeof n.sessionRepeats=="number"?n.sessionRepeats:r.fId===t&&typeof r.sessionRepeats=="number"?r.sessionRepeats:d.sessionRepeats||0,d.sessionLearned=typeof n.sessionLearned=="number"?n.sessionLearned:r.fId===t&&typeof r.sessionLearned=="number"?r.sessionLearned:d.sessionLearned||0,d.sessionDone=!!a,d.cardFlipped=!1}function se(l,t,o,r,n){let s=Pt(t,l)||d.kId||l.kIds&&l.kIds[0]||null,a=r.find(m=>m.kId===s),i=a?a.deckIds:St(s,l),p=i.indexOf(t),c=p>=0&&p+1<i.length,e="",b="";if(c){let m=i[p+1];e=`К следующей колоде: «${((G[m]||{}).title||m).replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-select-f="${m}"`}else{let m=a?a.taskIds:pt(s,l);if(m.length>0){let h=m[0];e=`Перейти к практике: «${(j[h]||{}).title||"Задание "+(n.indexOf(h)+1)}»`,b=`data-py-select-task="${h}"`}else{let h=(l.kIds||[]).indexOf(s);if(h>=0&&h+1<(l.kIds||[]).length){let u=l.kIds[h+1];e=`К следующему конспекту: «${((E[u]||{}).title||u).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${u}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${l.unitId}"`}}let g=N();return`
    <div class="card srs-empty-glow-card srs-zen-rest-screen s-psk-11">${o.length===0?'<div class="s-psk-12">🗂</div><h2 class="u-zen-title-lg-tight">Карточки в разработке</h2><p class="u-zen-sub-muted">Колода для этой темы дополняется методистами. Вы можете сразу перейти к практическим задачам.</p>':'<div class="c-deck-done-circle">✓</div><h2 class="u-zen-title-lg-tight">Колода освоена</h2><p class="u-zen-sub-muted">Все карточки темы изучены. Материал перенесён в график интервальных повторений.</p>'}<div class="s-psk-10"><button type="button" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta c-sk-done-cta" ${b}>
          <span class="s-psk-9">${T(e)}</span>
        </button>${o.length>0?'<button type="button" class="btn btn-ghost s-psk-8" data-py-restart-deck title="Повторить все карточки этой колоды заново">🔄 Повторить карточки темы</button>':""}</div></div>`}function ae(l,t,o,r){let s=(G[t]||{id:t,title:t,cards:[]}).cards||[];if(ee(l,t,s),d.sessionDone||s.length===0)return se(l,t,s,o,r);let a=Array.isArray(d.sessionQueue)&&d.sessionQueue.length>0?d.sessionQueue.length:s.length,i=Math.max(0,Math.min(d.sessionPos,Math.max(0,a-1))),p=d.sessionQueue&&d.sessionQueue[i]!==void 0?d.sessionQueue[i]:Math.min(i,Math.max(0,s.length-1)),c=s[p]||{q:"Карточка не найдена",a:""},e=t+":"+p,b=!d.cardFlipped&&(d.rescueCardKey===e||Bt(e)),g=b?_t(c.a,c.q,e):"",f=N();return`
    <div class="cards-hub-content u-w100-700-c"><main class="srs-card-stage fc-stage u-w100-700-3d">
        <div class="fc-card demo-card ${d.cardFlipped?"is-flipped fc-card--flipped":""} s-psk-7" id="srs-active-card" data-flipped="${d.cardFlipped?"true":"false"}" data-py-flip-card><div class="card-face card-front fc-card-front">
            ${Qt(e,i,a,"data-py-rescue-card",b,!0,!1)}<div class="fc-card-body fc-q u-card-prompt-alt" id="srs-card-prompt">${ht(c.q)}</div>${g}</div>

          <div class="card-face card-back fc-card-back">${Xt(e,i,a,"data-py-flip-card",!0,!0,!1)}<div class="fc-card-body u-card-pad-y"><div class="fc-q-sub c-fc-q-sub">${ht(c.q)}</div><div class="fc-divider c-fc-divider"></div><div class="fc-a-mastery u-prompt-body" id="srs-card-answer">${Ot(c.a)}</div></div>
          </div></div>
      </main>

      ${Kt(null,d.cardFlipped,"data-py-rate-card","data-py-flip-card",qt({id:"py-card-quanta-beads",variant:"cards",ariaLabel:`Карточка ${i+1} из ${a}`,beadsHTML:Gt(i,a)}))}</div>`}function ne(l,t,o,r,n){let s=Lt(t,l)||d.kId||l.kIds&&l.kIds[0]||null,a=r.find(h=>h.kId===s),i=a?a.taskIds:pt(s,l),p=i.findIndex(h=>String(h)===String(t)),c=p>=0&&p+1<i.length,e="",b="";if(c){let h=i[p+1];e=`Следующая задача: «${(j[h]||{}).title||"Задание "+(o.indexOf(h)+1)}»`,b=`data-py-next-task-btn="${h}"`}else{let h=(l.kIds||[]).indexOf(s);if(h>=0&&h+1<(l.kIds||[]).length){let u=l.kIds[h+1];e=`К следующему конспекту: «${((E[u]||{}).title||u).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim()}»`,b=`data-py-to-next-note="${u}"`}else e="Рубежный зачёт",b=`data-py-to-exam="${l.unitId}"`}let g=j[t]||{id:t,title:"Задание "+(o.indexOf(t)+1),desc:"",initialCode:""},f=zt(g),m="";return s&&E[s]&&(m=(E[s].steps||[]).map((u,k)=>{let $=(u.title||"Шаг "+(k+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim();return`<div class="u-mb-14"><h4 class="s-psk-6">${ut($)}</h4><div>${Ft(u.html||"")}</div></div>`}).join("")),jt({task:g,editorId:"py-skill-editor",codeDraft:d.codeDraft,runStatus:d.runStatus,runOutput:d.runOutput,socraticHints:f,hintLevel:d.hintLevel||0,isSolved:n[g.id]==="solved",mobTab:d.mobPracticeTab,context:"sprint",nextBtnLabel:e,nextBtnAttr:b,runBtnAttr:`data-py-run-task="${g.id}"`,resetBtnAttr:`data-py-reset-task="${g.id}"`,hintBtnAttr:"data-py-task-hint",mobTabAttr:"data-py-practice-tab",drawerTab:d.drawerTab||"tests",drawerCollapsed:d.drawerCollapsed,accSliceOpen:!!d.accSliceOpen,accSocratesOpen:!!d.accSocratesOpen,ownerKid:s,noteHtml:m,failedAttempts:d.failedAttempts||0,lastSrsResult:d.lastSrsResult||null})}function ie(l,t,o){let r=(M.passedUnitTests||[]).includes(l.unitId),n=A.find(p=>p.id===l.unitId)||null,s=n?tt(n):null,a=[];s&&!s.allMaterialsDone&&(s.remainingNotes>0&&a.push(`конспектов: ${s.remainingNotes}`),s.remainingDecks>0&&a.push(`колод карточек: ${s.remainingDecks}`),s.remainingTasks>0&&a.push(`задач: ${s.remainingTasks}`));let i=r?s&&s.fullyCompleted?"Рубежный зачёт и все материалы темы пройдены — освоение 100%.":`Рубежный зачёт сдан (+20%, прогресс темы ${s?s.unitPct:20}%). Для 100% осталось пройти: ${a.join(", ")}.`:"Проверьте понимание материала на концептуальных вопросах (порог 75%). Зачёт добавляет +20% — 100% открывается после прохождения всех конспектов, карточек, задач и зачёта.";return`
    <div class="card srs-empty-glow-card s-psk-5"><div class="s-psk-4">${r?"👑":"🏆"}</div><h2 class="u-zen-title-lg">Рубежный зачёт: ${T(o)}</h2><p class="s-psk-3">${i}</p><a href="#${t.routePrefix}/unittest/${l.unitId}" class="btn-cta-dominant btn-glass-emerald btn-sprint-cta s-psk-2">
        <span>${r?"Пройти зачёт ещё раз":"Начать рубежный зачёт"}</span>
      </a>
    </div>`}function Ae(l){let t=Nt(l),o=vt(t.id),r=at(t.id),n=J(),s=Rt(d.sprintCelebration),a=d.kId||t.kIds&&t.kIds[0],i=E[a]||{id:a,title:a,steps:[{title:a,html:"<p>Конспект загружается.</p>"}]},p=i.steps||[],c=Math.min(d.stepIdx,Math.max(0,p.length-1)),e=p[c]||{title:i.title,html:""},b=(e.title||"Шаг "+(c+1)).replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),g=b.replace(/^\d+[.)\s\-·•]+\s*/,"").trim(),f=Ut(e,g),m=Math.min(d.chunkIdx||0,Math.max(0,f.length-1)),h=r||1,u=Q(h).pct||0,k=u>0?u:35,$=A.find(R=>R.id===t.unitId)||{skills:[t],title:t.title||""},v=z($.id,$.title||t.title||""),S=$t(t),I=d.fId&&S.includes(d.fId)?d.fId:S&&S[0],L=yt(t);d.tab==="code"&&L.length===0&&(d.tab="theory");let P=L.length?L.some(R=>String(R)===String(d.taskId))?d.taskId:L[0]:null,C=It(t),x=Jt(t,a,I,P,v,n,C),y="";d.tab==="theory"?y=(i&&i.title||a||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="cards"?y=((G[I]||{}).title||I||"").replace(/^Ф-\d+\s*[:·•-]\s*/i,"").trim():d.tab==="code"?y=(j[P]||{}).title||"Задание "+(L.indexOf(P)+1):d.tab==="exam"&&(y="Рубежный зачёт: "+v);let{srsHeaderHTML:D,eyebrowDotsHTML:_}=Zt(t,h,k,x,v,y),B="",X="";if(d.tab==="theory"){let R=te(t,a,i,p,c,g,b,f,m);B=R.bodyHTML,X=R.theoryFixedDockHTML}else d.tab==="cards"?B=ae(t,I,C,L):d.tab==="code"?B=String(ne(t,P,L,C,n)):d.tab==="exam"&&(B=ie(t,o,v));return d.tab==="theory"||d.tab==="exam"?`
      <div class="container cards-hub-container cards-hub-theory lesson-monolith-shell u-mw-760 u-mx-auto u-w-full u-box">${D}
        ${_}
        ${B}
        ${s}
        ${d.tab==="theory"?X:""}</div>`:d.tab==="cards"?`
      <div class="container cards-hub-container lesson-monolith-shell s-psk-1">${D}
        ${_}
        ${B}
        ${s}</div>`:`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${D}
      ${_}
      ${B}
      ${s}</div>`}function nt(l){let t=l==="all"?"all":q(l),r=et().map(c=>{let e=Q(c.id),b=e.units||[],g=b.filter(O).length,f=b.length,m=!!e.isInDevelopment,h=m?0:e.pct||0,u=t===c.id,k=m?`В разработке · ${e.plannedUnitsCount} ${Z(e.plannedUnitsCount,"урок","урока","уроков")}`:`${g} из ${f} ${Z(f,"урок","урока","уроков")} сдано`;return w`

      <div class="echelon-prog-card ${u?"is-active":""}" data-select-echelon="${c.id}" role="button" tabindex="0" aria-label="${c.label}. ${k}.">

        <div class="echelon-prog-card-top">

          <div class="echelon-prog-card-title-wrap">

            <span class="echelon-prog-card-icon">${c.icon}</span>

            <span class="echelon-prog-card-title">Эшелон ${c.tier} · ${c.title}</span>

          </div>

          <span class="echelon-prog-card-badge ${c.badgeClass}">${m?"Скоро":h+"%"}</span>

        </div>

        <div class="echelon-prog-card-desc">${c.desc}</div>

        <div class="cd-bar cd-bar-track u-progress-thin"><div class="cd-fill cd-bar-fill" style="width:${m?0:Math.max(5,h)}%;background:${c.gradient||c.color};"></div></div>

        <div class="echelon-prog-card-meta-row">

          <span class="echelon-prog-card-stats">${k}</span>

          ${u?w`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩАЯ ПРОГРАММА ✓</span>`:w`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="${c.id}">ВЫБРАТЬ ПРОГРАММУ ➔</button>`}

        </div>

      </div>

    `}),n=t==="all",s=A.length,a=A.filter(O).length,i=Math.round(a/Math.max(1,s)*100),p=w`

    <div class="echelon-prog-card ${n?"is-active":""} s-pem-1" data-select-echelon="all" role="button" tabindex="0" aria-label="Сквозной курс, все ${s} уроков.">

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

        <span class="echelon-prog-card-stats">${a} из ${s} уроков сдано</span>

        ${n?w`<span class="echelon-prog-card-btn echelon-prog-card-btn--active">ТЕКУЩИЙ МАРШРУТ ✓</span>`:w`<button type="button" class="echelon-prog-card-btn echelon-prog-card-btn--select" data-select-echelon="all">ВЫБРАТЬ ВСЕ ➔</button>`}

      </div>

    </div>

  `;return w`${r}${p}`}function oe(l,t){if(!l||!l.length)return"";let o=["I","II","III","IV","V","VI","VII","VIII"];return`
    <nav class="path-floating-chapter-rail" id="path-chapter-rail" aria-label="Быстрая навигация по главам"><div class="pfc-rail-inner">
        ${l.map((n,s)=>{let a=n.units.length>0&&n.units.every(O),i=n.chapterNum===t,p=n.units.filter(O).length,c=n.units.length,e=Math.round(p/(c||1)*100),b=o[s]||s+1,g=a?"completed":i?"active":"locked",f=a?"Освоено 100%":i?`Текущая · ${p}/${c} (${e}%)`:`Заблокировано · 0/${c}`;return`
      <button type="button" class="pfc-rail-btn pfc-rail-btn--${g} ${i?"is-active is-scroll-active":""}" 
              data-jump-chapter="${n.startIdx}"
              data-chapter-num="${n.chapterNum}"
              aria-label="Глава ${n.chapterNum}: ${T(n.shortTitle||"")}">
        <span class="pfc-rail-roman">${b}</span>
        <div class="pfc-rail-tooltip" role="tooltip"><span class="pfc-tooltip-title">Гл. ${n.chapterNum}: ${T(n.shortTitle||"")}</span>
          <span class="pfc-tooltip-sub">${f}</span>
        </div></button>
    `}).join("")}</div></nav>
  `}function le(l,t,o){let r=U(dt()),n=t?`Эшелон ${t.tier} · ${T(t.title)}`:"Раздел",s=N();return`
    <div class="path-screen-layout"><div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud c-trail-hud--empty"><div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${o}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="s-psp-8">В разработке</span>
          </div><button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro">
            <span>💼 Про</span>
          </button></header>
        <div class="c-path-empty-card"><div class="u-zen-emoji">${t?t.icon:"🛠️"}</div><div class="topic-badge u-mb-10">В разработке</div><h2 class="s-psp-7">${n}</h2><p class="meta s-psp-6">Раздел готовится: здесь появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p><div class="s-psp-5"><button type="button" class="btn btn-primary" data-select-echelon="${r.id}">${r.icon} Перейти к Эшелону ${r.tier} · ${T(r.shortTitle)} ➔</button><button type="button" class="btn btn-ghost" data-open-echelon-modal="1">Все эшелоны</button></div>
        </div><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${nt(l)}</div></div>
      </div></div>`}function bt(l,t){let o=t.x-l.x,r=t.y-l.y;if(Math.abs(o)<1||r<=0)return` L ${t.x} ${t.y}`;let n=Math.min(Math.abs(o),Math.max(24,r-44)),s=Math.max(24,r-n),a=Math.round(s*.62),i=s-a,p=l.y+a,c=t.y-i,e=c-p,b=Math.hypot(o,e)||1,g=o/b,f=e/b,m=Math.min(18,a*.65,i*.65,b*.35);return` L ${l.x} ${(p-m).toFixed(1)} Q ${l.x} ${p.toFixed(1)} ${(l.x+g*m).toFixed(1)} ${(p+f*m).toFixed(1)} L ${(t.x-g*m).toFixed(1)} ${(c-f*m).toFixed(1)} Q ${t.x} ${c.toFixed(1)} ${t.x} ${(c+m).toFixed(1)} L ${t.x} ${t.y}`}function re(l,t,o){let s=[0,1,0,-1],a=70,i=[],p=[],c=[],e=[];t.forEach((u,k)=>{u.units.forEach((v,S)=>{e.length>0&&(a+=S===0?124:164);let L={x:380+(u.units.length===1?0:s[S%s.length])*94,y:a,type:"unit",unit:v,globalIdx:l.indexOf(v)};i.push(L),e.push(L)});let $=u.units[u.units.length-1];if($){a+=148;let v={x:380,y:a,type:"exam",chapter:u,endUnit:$};p.push(v),e.push(v)}if(k<t.length-1){a+=132;let v={x:380,y:a,type:"gate",chapter:t[k+1]};c.push(v),e.push(v)}});let b=e.length?e[e.length-1].y+160:800,g=e.length?`M ${e[0].x} ${e[0].y}`:"";for(let u=0;u<e.length-1;u++)g+=bt(e[u],e[u+1]);let f=e.indexOf(i[o]||i[0]),m="";if(f>0&&e.length>0){m=`M ${e[0].x} ${e[0].y}`;for(let u=0;u<Math.min(f,e.length-1);u++)m+=bt(e[u],e[u+1])}let h="";if(f<e.length-1&&e.length>0){h=`M ${e[f].x} ${e[f].y}`;for(let u=f;u<e.length-1;u++)h+=bt(e[u],e[u+1])}return{unitCoords:i,examCoords:p,gateCoords:c,totalH:b,dPath:g,dProgress:m,dFuture:h}}function ce(l,t){let o=N();return l.map(r=>{let n=r.chapter,s=n.units.filter(O).length,a=n.units.length>0&&s===n.units.length,i=n.chapterNum===t,p=(n.shortTitle||n.title||"").replace(/^[^\wА-Яа-яЁё]+/,"").replace(/Матрица Мастерства\s*/i,"").trim(),c=o?"rgba(255, 255, 255, 0.96)":"rgba(13, 20, 34, 0.96)",e=o?"drop-shadow(0 6px 18px rgba(15,23,42,0.10))":"drop-shadow(0 8px 24px rgba(0,0,0,0.55))",b=o?"rgba(15, 23, 42, 0.16)":"rgba(148, 163, 184, 0.30)",g=o?"#334155":"#cbd5e1",f=o?"#475569":"#94a3b8",m=`${s}/${n.unitsCount}`;a?(b=o?"rgba(124, 58, 237, 0.48)":"rgba(52, 211, 153, 0.55)",g=o?"#4c1d95":"#d1fae5",f=o?"#6d28d9":"#34d399",m=`${s}/${n.unitsCount} ✓`):i&&(b=o?"rgba(217, 119, 6, 0.60)":"rgba(245, 158, 11, 0.60)",g=o?"#78350f":"#fef3c7",f=o?"#b45309":"#fbbf24");let h=`Глава ${n.chapterNum} · ${p}`,u=Math.max(340,Math.min(440,Math.round(h.length*7.8+96))),k=Math.round(u/2),$=u-36,v=-Math.round($/2);return`
        <g class="chapter-milestone-pill ${a?"milestone--done":i?"milestone--active":"milestone--future"}" id="chapter-${n.chapterNum}-pill" data-chapter-num="${n.chapterNum}" data-chapter-title="${T(p)}" data-done-count="${s}" data-total-count="${n.unitsCount}" data-chapter-status="${a?"done":i?"active":"future"}" transform="translate(${r.x}, ${r.y})"><rect class="milestone-hit" x="${-k-8}" y="-22" width="${u+16}" height="44" rx="22" fill="transparent" pointer-events="all"/>
          <rect class="milestone-rect" x="${-k}" y="-20" width="${u}" height="40" rx="20" fill="${c}" stroke="${b}" stroke-width="1.3" filter="${e}"/>
          <foreignObject x="${v}" y="-14" width="${$}" height="28" class="s-psp-4">
            <div xmlns="http://www.w3.org/1999/xhtml" class="s-psp-3"><span class="c-gate-title${a?" c-gate-title--done":i?"":" c-gate-title--muted"}" title="${T(h)}">${T(h)}</span>
              <span class="c-gate-status${a?" c-gate-status--done":i?" c-gate-status--active":""}">${m}</span>
            </div></foreignObject>
        </g>`}).join("")}function de(l,t){let o=N(),r={hr:"💼",web:"🌐",backend:"⚡",architecture:"⚡",databases:"🗄️",infra:"⚙️",algorithms:"</>"};return l.map(n=>{let s=n.unit,a=n.globalIdx,i=tt(s),p=i.fullyCompleted?"completed":a===t?"active":"unlocked",c=p==="completed",e=p==="active",b=!c&&!e&&i.unitPct>0,g=r[lt(s.id).key]||"</>",f=z(s.id,s.title),m=o?c?"rgba(124, 58, 237, 0.42)":e?"#d97706":b?"rgba(217, 119, 6, 0.45)":"rgba(15, 23, 42, 0.14)":c?"rgba(16, 185, 129, 0.45)":e?"#f59e0b":b?"rgba(245, 158, 11, 0.42)":"rgba(51, 65, 85, 0.55)",h=o?c?"#0f172a":e||b?"#78350f":"#334155":c?"#e2e8f0":e?"#fef3c7":b?"#fde68a":"#94a3b8",u="";c?u=o?`<circle class="node-circle" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(109,40,217,0.62))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#6d28d9">✓</text>`:`<circle class="node-circle" r="22" fill="#061c14" stroke="#10b981" stroke-width="2.2" filter="drop-shadow(0 0 12px rgba(16,185,129,0.55))"/><text y="4.5" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="800" fill="#34d399">✓</text>`:e?u=o?'<circle r="36" fill="none" stroke="#d97706" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#fffbeb" stroke="#d97706" stroke-width="2.8" filter="drop-shadow(0 0 18px rgba(217,119,6,0.72))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">⚡</text>':'<circle r="36" fill="none" stroke="#f59e0b" stroke-width="1" opacity="0.4" stroke-dasharray="4 6"/><circle class="node-circle node-active-laser" r="26" fill="#201404" stroke="#fbbf24" stroke-width="2.8" filter="drop-shadow(0 0 20px rgba(245,158,11,0.9))"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">⚡</text>':b?u=o?`<circle class="node-circle" r="21" fill="#fffbeb" stroke="#d97706" stroke-width="2" filter="drop-shadow(0 0 10px rgba(217,119,6,0.48))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#92400e">${i.unitPct}%</text>`:`<circle class="node-circle" r="21" fill="#17140b" stroke="#f59e0b" stroke-width="2" filter="drop-shadow(0 0 8px rgba(245,158,11,0.35))"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="800" fill="#fde68a">${i.unitPct}%</text>`:u=o?`<circle class="node-circle" r="20" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#475569">${g}</text>`:`<circle class="node-circle" r="20" fill="#0c1220" stroke="#334155" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#64748b">${g}</text>`;let k=o?e?"rgba(255, 251, 235, 0.98)":c?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.90)":e?"rgba(30, 19, 4, 0.96)":c?"rgba(15, 23, 42, 0.92)":"rgba(15, 23, 42, 0.85)",$=Math.max(e?156:134,Math.min(228,Math.round(f.length*(e?7.6:7)+34)));return`
        <g class="hex-3d-node path-node hex-node--${p} ${e?"hex-node--active active":""}" ${e?'id="active-target-lesson"':""} data-unit-id="${s.id}" data-node-idx="${a}" data-title="${T(f)}" data-status="${p}" data-desc="${T(s.desc||"Уроки темы и практические задачи.")}" transform="translate(${n.x}, ${n.y})" role="button" tabindex="0"><circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none">${u}</g><rect class="path-node-pill" x="${-Math.round($/2)}" y="${e?34:29}" width="${$}" height="${e?26:23}" rx="${e?13:11.5}" fill="${k}" stroke="${m}" stroke-width="${e?1.4:1}" ${e?'filter="drop-shadow(0 0 12px rgba(245,158,11,0.45))"':""} pointer-events="none"/>
          <text class="path-node-text" y="${e?51:44}" text-anchor="middle" font-family="'Onest', sans-serif" font-size="${e?11.5:10.5}" font-weight="${e?"800":"600"}" fill="${h}" pointer-events="none">${T(f)}</text></g>`}).join("")}function pe(l){let t=N();return l.map(o=>{let r=o.chapter,n=o.endUnit,s=lt(n.id),a=(M.passedUnitTests||[]).includes(n.id),i=a?"done":"open";return`
        <g class="hex-challenge-node hex-challenge-node--${i}" data-challenge-route="#${s.routePrefix}/unittest/${n.id}" data-challenge-status="${i}" data-challenge-title="Аттестация: ${T(r.shortTitle||r.title)}" transform="translate(${o.x}, ${o.y})" role="button" tabindex="0"><circle class="hit-target" r="38"/>
          <g class="bead-group" pointer-events="none"><circle r="23" fill="${a?t?"#7c3aed":"#059669":t?"#d97706":"#b45309"}" stroke="${a?t?"#5b21b6":"#34d399":t?"#b45309":"#fde047"}" stroke-width="2.2" filter="drop-shadow(0 0 ${t?a?"14px rgba(109,40,217,0.62)":"16px rgba(217,119,6,0.68)":"16px rgba(245,158,11,0.75)"})"/>
            <text y="5" text-anchor="middle" font-size="14">🏆</text></g>
          <rect x="-85" y="34" width="170" height="24" rx="12" fill="${t?a?"rgba(255,255,255,0.96)":"rgba(255,251,235,0.96)":"rgba(30, 41, 59, 0.95)"}" stroke="${a?t?"#7c3aed":"#34d399":t?"#d97706":"#fde047"}" stroke-width="1.2" pointer-events="none"/>
          <text y="50" text-anchor="middle" font-family="'Onest', sans-serif" font-size="10.5" font-weight="800" fill="${a?t?"#5b21b6":"#34d399":t?"#92400e":"#fde047"}" pointer-events="none">${a?"✓ Аттестация сдана":"Зачёт Главы (8 вопр.)"}</text></g>`}).join("")}function ue(l,t){let o=N(),r=wt(),n=l==="all"?r.length-1:r.indexOf(l),s=n>=0&&n+1<r.length?r[n+1]:null,a=s?U(s):null,i=t?t.title:"Курс";return a?`
      <div class="next-echelons-bridge c-bridge-box" id="finale-section"><div class="u-zen-icon-26">${a.icon}</div><h3 class="u-zen-title-16">Следующий этап: ${T(a.title)}</h3><p class="u-zen-sub-12">После завершения «${T(i)}» переходите к Эшелону ${a.tier}.</p><button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-select-echelon="${a.id}">
          Перейти к Эшелону ${a.tier} · ${T(a.shortTitle)}
        </button></div>`:`
    <div class="next-echelons-bridge c-bridge-box" id="finale-section"><div class="u-zen-icon-26">🏆</div><h3 class="u-zen-title-16">Финальный рубеж подготовки</h3><p class="u-zen-sub-12">Проверьте готовность в симуляторе технического собеседования.</p><button type="button" class="btn-next-echelon sheet-action-btn sheet-action-btn--primary u-w100" data-ui-click="goto-mock">
        Открыть симулятор собеседования
      </button></div>`}function ns(l){l=l||{},Y();let t=l.echelon!==void 0?l.echelon:M&&M.selectedEchelon||dt(),o=t==="all"?"all":q(t),{units:r,chapters:n}=Mt(o,A),s=o==="all"?null:U(o),a=o==="all"?"🌐 Все 4 эшелона":`${s.icon} Эшелон ${s.tier}`;if(!r||r.length===0)return le(o,s,a);let i=r.findIndex(C=>!O(C));i===-1&&(i=Math.max(0,r.length-1));let p=r[i]||r[0]||A[0],c=n.find(C=>C.units.some(x=>x.id===p.id))||n[0]||{num:1,chapterNum:1,shortTitle:"Python Core",units:r},e=c.chapterNum||c.num||1,b=c.units?c.units.filter(O).length:0,g=c.units?c.units.length:1,{unitCoords:f,examCoords:m,gateCoords:h,totalH:u,dPath:k,dProgress:$,dFuture:v}=re(r,n,i),S=ce(h,e),I=de(f,i),L=pe(m),P=N();return`
    <div class="path-screen-layout"><div class="container path-serpentine-wrap">
        <header class="trail-slim-hud c-trail-hud"><div class="u-row u-gap-8">
            <span class="echelon-interactive-pill u-pointer" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
              <span>${a}</span><span class="u-badge-tiny">▼</span>
            </span>
            <span class="s-psp-2">Глава ${e}: ${b}/${g} ✓</span>
          </div><button type="button" class="path-mode-btn c-path-mode-pill" data-set-path-mode="pro" title="Переключиться в Профессиональный режим">
            <span>💼 Про</span>
          </button></header>

        <svg class="path-serpentine-svg trail-svg-canvas hr-path-svg-wrap s-psp-1" viewBox="0 0 760 ${u}" xmlns="http://www.w3.org/2000/svg"><defs>
            <linearGradient id="zenPathProgressGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${P?"#8b5cf6":"#34d399"}"/><stop offset="100%" stop-color="${P?"#6d28d9":"#10b981"}"/>
            </linearGradient>
            <linearGradient id="portalGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/><stop offset="50%" stop-color="${P?"rgba(124,58,237,0.05)":"rgba(16,185,129,0.05)"}"/><stop offset="100%" stop-color="${P?"rgba(124,58,237,0.28)":"rgba(16,185,129,0.3)"}"/>
            </linearGradient>
          </defs>
          <path d="${k}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round"/>
          ${$?`<path d="${$}" fill="none" stroke="url(#zenPathProgressGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="c-path-progress-svg"/>`:""}
          ${$?`<path d="${$}" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="path-energy-ripple-beam" opacity="0.9"/>`:""}
          ${v?`<path d="${v}" fill="none" stroke="${P?"rgba(15,23,42,0.14)":"rgba(255,255,255,0.08)"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>`:""}
          ${S}
          ${I}
          ${L}</svg>

        ${ue(o,s)}

        <button type="button" class="floating-beacon-fab is-pulsing c-beacon-fab" id="horizonBeacon" title="К текущему уроку">
          <span class="beacon-arrow c-beacon-arrow" id="beaconArrow">↑</span>
          <span>К уроку</span>
        </button>

        <div class="silk-backdrop" id="silkBackdrop"></div><div class="silk-sheet" id="silkSheet"><div class="popover-arrow"></div><div class="sheet-handle"></div><button type="button" class="sheet-close-btn" id="silkCloseBtn" aria-label="Закрыть">✕</button><div class="sheet-head-row"><div class="sheet-head-main"><div class="sheet-tag" id="sheetTag">Тема в работе</div><h3 class="sheet-title" id="sheetTitle">Название темы</h3></div><div class="sheet-pct-badge u-hidden" id="sheetPct" aria-label="Прогресс темы"></div></div>
          <div id="sheetTechChips" class="sheet-syllabus-list"></div><p class="sheet-desc" id="sheetDesc"></p><button type="button" class="sheet-action-btn sheet-action-btn--primary" id="silkBtn">Начать урок</button></div>

        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${nt(t)}</div></div>
      </div>${oe(n,e)}</div>`}function Yt(l,t=""){return w`<div class="mp-progress-track${t?" "+t:""}">${W("mp-progress-fill",l)}</div>`}function he(l,t,o,r,n){let s=w`
    <div class="panel u-pad-card u-mb-16"><div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap"><span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${t==="priority"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button><button class="btn ${t==="number"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${l.courseUnitRange})</button></div>
        <div class="u-row u-gap-6 u-wrap"><span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${V==="all"?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="all">Все</button>${r.map(i=>w`
          <button class="btn ${o===i.id?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="${i.id}">${i.icon} Эшелон ${i.tier} · ${i.shortTitle}</button>`)}</div></div>
      ${n}</div>`,a=l.key==="backend"?w`
    <div class="panel u-pad-card u-mb-16"><div class="meta s-pms-16">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div><div class="s-pms-15"><button class="btn ${H==="all"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button><button class="btn ${H==="3.1"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button><button class="btn ${H==="3.2"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button><button class="btn ${H==="3.3"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button><button class="btn ${H==="3.4"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button><button class="btn ${H==="prod"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button></div>
    </div>`:"";return w`${s}${a}`}function be(l,t){let o=t.skills.reduce((p,c)=>p+F(c.id),0),r=t.skills.length*100,n=Math.round(o/(r||1)*100),s=M.passedUnitTests.includes(t.id),a=st(t.id),i=t.skills.map(p=>{let c=F(p.id),e=rt(c),b=(M.diagnosticGaps||[]).includes(p.id)&&c<100;return w`
        <div class="skill-row"><div class="skill-row__left">
            <button class="m-sq m-sq--${e}" data-py-open-skill="${p.id}" title="${ct(c)}">${c>=100?"👑":c}</button><div class="u-min-w-0 u-flex-grow"><div class="s-pms-14">
                <a href="#${l.routePrefix}/skill/${p.id}" class="skill-row__title s-pms-13">${p.id} · ${p.title}</a>
                ${b?w`<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>`:""}</div></div>
          </div><div class="skill-row__badges"><a href="#${l.routePrefix}/skill/${p.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div></div>`});return w`
      <div class="unit-card" data-unit-card="${t.id}" data-unit-tier="${a}"><div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow"><div class="s-pms-12">
              <span class="topic-badge u-m0">Урок ${t.id} · ${o}/${r} MP · ${n}%</span>
            </div><h2>${z(t.id,t.title)}</h2></div>
          <div class="s-pms-11"><a href="#${l.routePrefix}/unittest/${t.id}" class="btn ${s?"btn-primary":"btn-clay unit-test-btn"} s-pms-10">
              ${s?"👑 Зачёт сдан":"⚡ Рубежный зачёт "+t.id}
            </a>
          </div></div>
        ${Yt(n,"u-mb-10")}
        ${i}</div>`}function gs(l){Y();let t=ot[l]||ot.python;it&&it!==t.key&&mt("all"),ft(t.key);let o=t.skills,r=t.data,n=kt(t.key),s=xt(t.key),a=Math.round(n/(s||1)*100),i=o.filter(x=>F(x.id)>=100).length,p=o.filter(x=>{let y=F(x.id);return y>=80&&y<100}).length,c=o.filter(x=>{let y=F(x.id);return y>0&&y<80}).length,e=gt(J()),b=M.unitSortMode||"priority",g=et(),f=o.map(x=>{let y=F(x.id),D=rt(y),_=at(x.id);return w`<button class="m-sq m-sq--${D}" data-py-open-skill="${x.id}" title="[Эшелон ${_}] ${x.id} ${x.title} — ${ct(y)}">${y>=100?"👑":y||""}</button>`}),m=t.key==="backend"&&H!=="all"?r.units.filter(x=>H==="prod"?["3.5","3.6","3.7","3.8"].includes(x.id):x.id===H):r.units.slice(),h="",u=V==="all"?"all":q(V);if(V!=="all"){let x=U(u),y=m.filter(D=>Dt(D.id)===u);y.length>0?m=y:h=w`<div class="notice s-pms-9">В этом модуле нет уроков из «${x.title}» — показаны все уроки модуля.</div>`}b==="priority"&&(m=m.slice().sort((x,y)=>{let D=st(x.id),_=st(y.id);if(D!==_)return D-_;let B=K[x.id]!==void 0?K[x.id]:999,X=K[y.id]!==void 0?K[y.id]:999;return B-X}));let k=he(t,b,u,g,h),$=m.map(x=>be(t,x)),v=$.length>0?$[0]:"",S=$.length>1?w`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${$.length-1} из ${$.length}) · раскрыть ▾</span></summary>${$.slice(1)}</details>`:"",I=Ht(null,t.key)||o[0],L=I&&I.kIds&&I.kIds.find(x=>!M.readNotes.includes(x))||I&&I.kIds&&I.kIds[0]||"",P=L&&E&&E[L]||null,C=P?(P.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return w`
    <div class="container"><div class="cd-box u-mb-10">
        <div class="cd-top"><span class="cd-title">${t.shortTitle||t.title}<span class="sr-only"> ${t.title}</span></span>
          <span class="cd-count">${n} / ${s} MP (${a}%)</span>
        </div><div class="cd-bar cd-bar-track">${W("cd-fill cd-bar-fill",Math.max(6,a))}</div></div>
      <div class="cocoon-focus-card u-mb-10"><div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${t.courseUnitRange}<span class="sr-only"> ${t.badge}</span></div><div class="cocoon-focus-title">${I?I.id+" · "+I.title:t.title}</div><div class="cocoon-focus-desc">${t.key==="hr"?`Следующий шаг: ${C?`«${C}»`:"теория темы"} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`:`Следующий шаг: ${C?`«${C}»`:"теория темы"} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`}</div><div class="s-pms-8"><button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${t.key}">⚡ Быстрый микро-шаг ➔</button><div class="s-pms-7"><a href="#${t.routePrefix}/unittest/course" class="btn-glass-ruby s-pms-6">🏆 Вызов (${t.courseUnitRange})</a>
            ${t.key==="hr"?w`<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`:w`<a href="#${t.routePrefix}/boss" class="btn ${(M.passedBosses||[]).includes(t.key)?"btn-primary":"btn-ghost"} u-btn-sm-tall">👑 ${(M.passedBosses||[]).includes(t.key)?"Босс взят":"Босс модуля"}</a>`}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div></div>
      </div><details class="cocoon-details cocoon-details--compact"><summary><span>🗺️ Матрица навыков (${o.length}) и эшелоны</span><span class="meta">${i}/${o.length} 👑 ▾</span></summary><div class="mastery-banner"><div class="s-pms-5">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div><div class="s-pms-4"><span class="s-pms-3">${n}</span>
              <span class="meta">из ${s} MP (${a}%) · Решено задач IDE: <b>${e}/401</b></span>
            </div>${Yt(a)}<div class="matrix-legend"><span><i class="m-sq m-sq--100 s-pms-2">👑</i> Мастерство 100 MP (${i})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${p})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${c})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${o.length-i-p-c})</span>
            </div></div>
          <div><div class="meta s-pms-1">Карта ${o.length} навыков (нажми на клетку):</div><div style="display:grid;grid-template-columns:repeat(${t.cols||7}, 26px);gap:5px;">${f}</div></div>
        </div>${k}</details>${v}
      ${S}</div>`}export{Ae as a,nt as b,ns as c,gs as d};
