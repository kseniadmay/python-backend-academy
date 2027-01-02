import{e as z,f as K,i as W,j as Y}from"./chunk-chunk-3J7QEO5A.js";import{a as V,e as M}from"./chunk-chunk-XJTW5RDO.js";import{Ab as A,Eb as k,Ic as Z,aa as m,m as h,o as b,p as f,q as g,r as o,s as R,sb as _,tb as I,ub as N,vd as U}from"./chunk-chunk-MUAQCZXB.js";function lt(e){let t=e.runStatus||null,a=String(e.runOutput||""),s=e.drawerTab==="stdout"?"stdout":"tests",n=e.drawerCollapsed===void 0||e.drawerCollapsed===null?!t:!!e.drawerCollapsed,l=e.tabAttr||"data-zen-drawer-tab",i=e.toggleAttr||"data-zen-toggle-drawer",r=e.dataAttr||'data-zen-drawer="ide"',p=t==="pass"?"drawer-status-dot--pass":t==="fail"?"drawer-status-dot--fail":t==="running"?"drawer-status-dot--running":"",$=t==="pass"?"Тесты пройдены":t==="fail"?"Есть ошибки":t==="running"?"Проверка…":n?"Тесты · ожидание запуска":"Тесты",u=e.runReport||(m.ideRunReportsByOutput&&a?m.ideRunReportsByOutput[a.trim()]:null)||(t==="pass"&&m.ideRunReportsByOutput?m.ideRunReportsByOutput.__PASS__:null)||null,d="";if(s==="stdout"){let c=u?.stdout?u.stdout:a||`[Python 3.12 Sandboxed Session]
>>> Вывод print() появится здесь после запуска.`;d=o`<pre class="zshell-pre-wrap">${c}</pre>`}else if(t==="running")d=o`<div class="test-running-shimmer zshell-warn-text">⚡ Выполняю проверки в песочнице…</div>`;else if(t==="pass"){let c=u?.passed&&Array.isArray(u.cases)?u.cases.filter(L=>L&&L.status==="pass"):[],T=c.length>0?o`<div class="ide-case-list">${c.slice(0,5).map(L=>{let w=L.op==="bool"?"":o`<span class="ide-case-arrow">→</span><span class="ide-case-val">${L.actual||L.expected||""}</span>`;return o`<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${L.expr||"Проверка"}</span>${w}</span></div>`})}</div>`:"",H=c.length>0?` (${c.length} из ${c.length})`:"";d=e.passHTML?b(e.passHTML):o`
      <div class="c-ide-tests-pass">✓ Все тесты пройдены${H}</div>
      <div class="zshell-hint-sub">${e.passSubtitle||"Задание успешно решено и закреплено."}</div>
      ${T}
      ${e.passExtraHTML?b(e.passExtraHTML):""}
    `}else t==="fail"?d=e.failHTML?b(e.failHTML):o`
      ${b(Y(a))}
      ${e.failExtraHTML!==void 0?b(e.failExtraHTML):o`<div class="zshell-warn-row"><span>💡</span> <span>Нужна подсказка? Нажмите иконку лампочки рядом с условием.</span></div>`}
    `:d=o`<div class="zshell-muted-sm">Готов к проверке. Нажмите «Проверить решение» или Ctrl+Enter.</div>`;return o`
    <div class="vscode-mini-drawer ${n?"is-collapsed":""}"${g(r)}>
      <div class="drawer-nav-bar">
        <div class="drawer-tabs-group">
          <button type="button" class="drawer-tab-btn ${s!=="stdout"?"is-active ":""}${t==="pass"?"c-drawer-tab--pass":t==="fail"?"c-drawer-tab--fail":"c-drawer-tab--idle"}"${f(l,"tests")}>
            <span class="drawer-status-dot ${p}"></span>
            <span>${$}</span>
          </button>
          <button type="button" class="drawer-tab-btn ${s==="stdout"?"is-active":""}"${f(l,"stdout")}>Терминал</button>
        </div>
        ${n?"":o`<button type="button" class="drawer-toggle-btn"${g(i)} title="Свернуть терминал">Свернуть</button>`}
      </div>
      <div class="drawer-body-panel${n?" u-is-hidden":""}">
        ${d}
      </div>
    </div>
  `}function ct(e,t,a){let s=Array.isArray(e)?e:[],n=Math.max(0,Math.min(Number(t)||0,s.length));if(n===0)return o``;let l=a||{},i=l.formatFn instanceof Function?l.formatFn:r=>r;return R(s.slice(0,n).map((r,p)=>o`
    <div class="socratic-hint ti-socratic-hint">
      <div class="ti-socratic-hint__head">Подсказка ${p+1} / ${s.length}</div>
      <div>${b(i(r))}</div>
    </div>`))}function dt(e){let t=e||{},a=t.barClass||"zen-editor-topbar",s=t.filename||"solution.py",n=t.dotClass||"zen-editor-file-dot",l=t.toolsClass||"zen-editor-top-tools",i=t.kbdClass||"zen-editor-kbd-hint hide-on-mobile",r=t.resetBtnClass||"zen-editor-reset-btn btn-reset-code",p=t.resetAttr||"",$=t.resetTitle||"Сбросить код к исходному шаблону",u=t.resetAriaLabel?f("aria-label",t.resetAriaLabel):"",d=t.resetLabel!==void 0?t.resetLabel:o` <span>Сбросить</span>`,c=t.toolsExtraHTML?b(t.toolsExtraHTML):"",T=t.customFileHTML?b(t.customFileHTML):o`
    <div class="zen-editor-filename">
      <span class="${n}"></span>
      <span>${s}</span>
    </div>`;return o`
    <div class="${a}">
      ${T}
      <div class="${l}">
        ${c}
        <span class="${i}">Ctrl+Enter</span>
        <button type="button" class="${r}"${g(p)} title="${$}"${u}>↺${d}</button>
      </div>
    </div>`}function ut(e){let t=e||{},a=t.tag==="section",s=t.frameClass||"zen-editor-frame",n=dt(t),l=K(t.editorId||"py-skill-editor",t.codeDraft||"",t.minHeight||270,null,!0),i=t.drawerHTML?b(t.drawerHTML):"",r=t.afterDrawerHTML?b(t.afterDrawerHTML):"";return a?o`<section class="${s}">${n}${l}${i}${r}</section>`:o`<div class="${s}">${n}${l}${i}${r}</div>`}function pt(e){let t=e||{};if(t.customDockHTML)return b(t.customDockHTML);let a=!!t.isPassed,s=t.runAttr||"",l=(t.runStatus||null)==="running",i=t.nextAttr||"",r=t.nextLabel||"Далее",p=i?o`<button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec"${g(i)}${f("disabled",!!t.nextDisabled)}><span>${r}</span></button>`:"",$=t.passedTopHTML?b(t.passedTopHTML):"";return a?t.passedDockHTML?b(t.passedDockHTML):o`
      <div class="zshell-stack-col">
        ${$}
        <div class="ti-ide-dock${p?"":" u-grid-1"}">
          <button type="button" class="btn btn-ghost ti-touch-btn ti-ide-dock-sec u-flex-1"${g(s)}>
            <span>${l?"Проверяю...":"Проверить снова"}</span>
          </button>
          ${p}
        </div>
      </div>`:o`
    <div class="ti-ide-dock ${p?"":"u-grid-1"}">
      <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn u-w-full u-row-center"${g(s)}>
        <span>${l?"Проверяю...":"Проверить решение"}</span>
      </button>
      ${p}
    </div>`}function bt(e){let t=e||{},a=Array.isArray(t.socraticHints)?t.socraticHints:[],s=Number(t.hintLevel)||0,n=t.hintAttr||"",l=t.noteBtnAttr||"",i=t.noteBtnTitle||"Открыть конспект темы",r=t.stageBadgeHTML?b(t.stageBadgeHTML):"",p=!!t.isSolved,$=t.topRightExtraHTML?b(t.topRightExtraHTML):"",u=p||r||$?o`<div class="ti-ide-spec-top zshell-head-row">
         <div class="u-inline-row u-gap-8 u-wrap">${r}</div>
         <div class="u-inline-row u-gap-8 u-wrap">
           ${p?o`<span class="ti-ide-spec-badge">✓ Решена</span>`:""}
           ${$}
         </div>
       </div>`:"",d=a.length>0&&n,c=!!l,T=d||c?o`<div class="ti-ide-icon-cluster">
         ${d?o`
           <button type="button" class="ti-ide-icon-chip ${s>0?"is-active":""}"${g(n)} title="Наставник Сократ (${s}/${a.length})" aria-label="Наставник Сократ (${s} из ${a.length})"${f("disabled",s>=a.length)}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
           </button>
         `:""}
         ${c?o`
           <button type="button" class="ti-ide-icon-chip"${g(l)} title="${i}" aria-label="${i}">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
           </button>
         `:""}
       </div>`:"",H=ut({tag:"section",frameClass:"zen-editor-frame ti-ide-editor-frame",barClass:"ti-ide-editor-bar",customFileHTML:o`<span class="zshell-head-label"><span class="srs-live-status-dot"></span>solution.py</span>`,toolsClass:"ti-ide-editor-tools",toolsExtraHTML:t.toolsExtraHTML||"",kbdClass:"ti-ide-kbd-hint hide-on-mobile",resetBtnClass:"ti-ide-reset-icon",resetAttr:t.resetAttr||"",resetTitle:"Сбросить код",resetAriaLabel:"Сбросить код",resetLabel:"",editorId:t.editorId||"py-skill-editor",codeDraft:t.codeDraft||"",minHeight:t.minHeight||270,drawerHTML:t.drawerHTML||"",afterDrawerHTML:t.afterDrawerHTML||""}),L=pt({customDockHTML:t.customDockHTML,passedDockHTML:t.passedDockHTML,isPassed:t.isPassed,runAttr:t.runAttr,runStatus:t.runStatus,nextAttr:t.nextAttr,nextLabel:t.nextLabel,nextDisabled:t.nextDisabled,passedTopHTML:t.passedTopHTML});return o`
    ${t.mobileSheetHTML?b(t.mobileSheetHTML):""}
    <div class="ti-ide-split">
      <div class="ti-ide-col-left">
        <section class="ti-ide-spec-card">
          ${t.breadcrumbsHTML?b(t.breadcrumbsHTML):""}
          ${u}
          <div class="ti-ide-head-row">
            <h2 class="ti-ide-spec-title">${t.title||"Задача"}</h2>
            ${T}
          </div>
          <div class="ti-ide-spec-desc">${t.descHTML?b(t.descHTML):""}</div>
          ${t.examplesHTML?b(t.examplesHTML):""}
          ${t.leftExtraHTML?b(t.leftExtraHTML):""}
          ${t.hintsHTML?o`<div class="ti-ide-socrat-wrap">${b(t.hintsHTML)}</div>`:""}
        </section>
      </div>
      <div class="ti-ide-col-right">
        ${H}
        ${L}
      </div>
    </div>`}function ht(e){let t=String(e.skillId||"").trim(),a=t&&A?A[t]:null,s=null;if(t&&Array.isArray(k)&&(s=k.find(d=>d&&Array.isArray(d.skills)&&d.skills.some(c=>c&&c.id===t))||null,!s&&t.includes("."))){let d=t.split(".").slice(0,2).join(".");s=k.find(c=>c&&c.id===d)||null}let n=t?U(t)||s?.tier||1:s?.tier||1,l='<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',i=_(s?.id,s?s.title:"").replace(/^Часть\s+[IVX]+\s*[—–-]\s*/i,"").trim(),r=I(String(a?a.title||"":e.topic||"").replace(/^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\uFE0F|\s)+/u,"")),p=N(r),$=!!(i&&i!==r&&i!==p),u="#"+(a?.routePrefix||s?.routePrefix||"/path");return!$&&!p?"":`
    <nav class="srs-note-breadcrumbs zen-task-breadcrumbs zshell-crumb-bar" aria-label="Путь задачи">
      <a href="${u}" class="srs-breadcrumb-track crumb-track" title="К юнитам">${l}<span>Эшелон ${n}</span></a>
      ${$?`<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><a href="${u}" class="srs-breadcrumb-topic crumb-topic" title="К юнитам: ${h(i)}">${h(i)}</a>`:""}
      ${p?`<span class="srs-breadcrumb-sep u-crumb-sep-dark">/</span><span class="srs-breadcrumb-skill crumb-skill" title="${h(r)}">${h(p)}</span>`:""}
    </nav>`}function $t(e,t,a,s,n){if(t.context==="mock"||a!=="pass"&&!s)return"";let l=e&&typeof e.explanation=="string"?e.explanation.trim():"",i=e&&typeof e.solution=="string"?e.solution.replace(/\r\n/g,`
`).trim():"";if(i){let d=i.split(`
`),c=d[0].trim(),T=String(e.title||"").trim().toLowerCase();d.length>1&&c.startsWith("#")&&T&&c.replace(/^#+\s*/,"").trim().toLowerCase()===T&&(i=d.slice(1).join(`
`).trim())}if(!i&&!l)return"";let r=t.context==="sprint"?String(n||"").match(/data-py-next-task-btn="([^"]+)"/):null,p=r?`data-rate-next-tid="${h(r[1])}"`:"",$=t.nextBtnLabel&&String(t.nextBtnLabel).trim()?String(t.nextBtnLabel).trim():"Следующая задача",u=s&&a!=="pass"?`<div class="zen-solution-actions"><button type="button" class="btn btn-zen-sol-again" data-rate-task-srs="${e.id}:again" data-rate-ctx="${h(t.context||"sprint")}" ${p}>Не знаю</button><button type="button" class="btn btn-zen-sol-next" ${n}>${h($)}</button></div>`:"";return`
    <div class="snippet-wrap zen-solution-card" role="region" aria-label="Эталонное решение">
      <div class="code-run-bar zen-solution-bar">
        <span class="zen-solution-title"><span>Эталон решения</span></span>
        ${i?'<button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать эталон">Копировать</button>':""}
      </div>
      ${i?`<pre class="zen-solution-pre" data-code-decorated="1"><code>${V(h(i))}</code></pre>`:""}
      ${l?`<div class="zen-solution-explain">${M(l)}</div>`:""}
      ${u}
    </div>`}function vt(e,t,a,s){let n=t==="practice_review"?"Оцени задачу – и сразу к следующей":"Оцени задачу, чтобы перейти дальше",l=t==="sprint"?String(s||"").match(/data-py-next-task-btn="([^"]+)"/):null,i=l?.[1]?`data-rate-next-tid="${h(l[1])}"`:"";return`
    <div class="zen-rate-dock finish-rating-panel" role="group" aria-label="Оценка сложности задачи">
      <div class="zen-rate-meta"><span>${n}</span><button type="button" class="zen-rate-retry-btn" ${a}>Проверить снова</button></div>
      <div class="fc-rate-row note-rate-row rating-buttons-grid u-grid-3">
        <button type="button" class="btn-solid-again fc-rate-btn card-rating-btn card-rating-btn--again rate-btn rate-btn-again u-rate-btn-fail" data-rate-task-srs="${e}:again" data-rate-ctx="${h(t)}" ${i}><span class="srs-btn-title rate-label u-title-sm">Сложно</span></button>
        <button type="button" class="btn-solid-good fc-rate-btn card-rating-btn card-rating-btn--good action-accent rate-btn rate-btn-good u-rate-btn-ok" data-rate-task-srs="${e}:good" data-rate-ctx="${h(t)}" ${i}><span class="srs-btn-title rate-label u-title-sm">Нормально</span></button>
        <button type="button" class="btn-solid-easy fc-rate-btn card-rating-btn card-rating-btn--easy rate-btn rate-btn-easy c-btn-easy" data-rate-task-srs="${e}:easy" data-rate-ctx="${h(t)}" ${i} ><span class="srs-btn-title rate-label u-title-sm">Легко</span></button>
      </div>
    </div>`}function St(e){let t=e.task||{id:0,title:""},a=t.id,s=e.editorId||"py-skill-editor",n=String(e.codeDraft||"");n.includes("�")&&(n=n.split(`
`).filter(ot=>!ot.includes("�")).join(`
`).trim()||String(t.initialCode||""));let l=e.socraticHints||[],i=e.hintLevel||0,r=e.runStatus,p=e.runOutput||"",$=!!e.isSolved,u=e.context||"sprint",d=(e.nextBtnLabel||"Следующая задача").replace(/\s*[➔→]+$/u,""),c=e.nextBtnAttr||`data-py-next-task-btn="${a}"`,T=e.runBtnAttr||`data-py-run-task="${a}"`,H=e.resetBtnAttr||`data-py-reset-task="${a}"`,L=e.hintBtnAttr||"data-py-task-hint",w=e.swiperHTML||"",G=e.backBtnHTML||"",X=e.drawerTab||"tests",q=e.drawerCollapsed===void 0||e.drawerCollapsed===null?!r:!!e.drawerCollapsed,x=!!e.accSliceOpen,y=W(t),v=String(t.desc||"").replace(/^<p>\s*<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i,"<p>").replace(/^<p>\s*Задание\s*[:.-]?\s*/i,"<p>").replace(/^<strong>\s*Задание\s*[:.-]?\s*<\/strong>\s*/i,"").replace(/^Задание\s*[:.-]?\s*/i,"").trim();/^<p>[\s\S]*<\/p>$/i.test(v)&&!/<\/p>[\s\S]*<p\b/i.test(v)&&!/<(?:ul|ol|pre|div|table)\b/i.test(v)&&(v=v.replace(/^<p>/i,"").replace(/<\/p>$/i,"").trim()),v=M(v);let B=/io-flow-block|io-flow-row|dataflow-card/i.test(v)?"":y.ioCard||"",J=String(t.tier||"Уровень 1").replace(/^[^\p{L}\p{N}]+/u,"").trim()||"Уровень 1",C=/^(?:Следующая задача|К следующему конспекту)/i.test(d)?"Далее":String(d||"").replace(/\s*[➔→]+$/u,""),Q=ct(l,i,{mode:"count"}),S=u!=="mock"?Z(t,e.ownerKid):"",D=Number(e.failedAttempts)||0,O=u!=="mock"&&!(u==="sprint"&&s==="py-skill-editor")?ht(t):"",j=`<div class="lesson-theory zen-task-desc"><h3 class="zen-task-title">${h(t.title||"Задание")}</h3>${v?`<div>${v}</div>`:""}</div>${B||z(t,v)}`,E=y.sliceVisual?`<div class="zen-accordion ${x?"is-open":""}" data-zen-accordion="slice"><div class="zen-accordion-header" data-zen-toggle-acc="slice"><span>📐 Анатомия среза <span class="zshell-mono-dim">[start:stop:step]</span></span><span class="acc-meta-right"><span class="acc-icon">${x?"▲":"▾"}</span></span></div><div class="zen-accordion-content ${x?"u-is-block":"u-is-hidden"}">${y.sliceVisual}</div></div>`:"",tt=lt({runStatus:r,runOutput:p,drawerTab:X,drawerCollapsed:q,tabAttr:"data-zen-drawer-tab",toggleAttr:"data-zen-toggle-drawer",dataAttr:`data-zen-drawer="${s}"`}),F=u!=="mock"&&!!m?.zenSurrenderedTasks?.[String(t.id)],et=u!=="mock"&&r==="fail"&&D>=2&&!F?`<div class="ide-note-ref-banner ide-note-ref-banner--minimal" role="region" aria-label="Показать эталонное решение"><div class="ide-note-ref-actions"><button type="button" class="btn btn-zen-surrender" data-zen-surrender-task="${t.id}" data-zen-surrender-skill="${h(t.skillId||"")}" data-zen-surrender-fails="${D}">Сдаюсь</button></div></div>`:"",st=$t(t,e,r,F,c),nt=u!=="mock"&&r==="pass"?vt(a,u,T,c):"",at=u==="mock"?`<div class="triumph-celebration-banner ${r==="pass"?"is-active":""}"><div><div class="triumph-text-title">🏆 Задача решена чисто!</div><div class="zshell-meta-sub">Задание решено и добавлено в прогресс эшелона</div></div><button type="button" class="btn-triumph-next" ${c} title="${h(d)}">${h(C)}</button></div>`:"",it=`<div class="zen-problem-sheet-backdrop" id="zen-problem-sheet" data-close-zen-problem-sheet role="dialog" aria-modal="true" aria-label="Условие задачи"><div class="zen-problem-sheet" data-ui-stop="1"><div class="zen-problem-sheet-head"><span>📋 Условие задачи</span><button type="button" class="btn btn-ghost zen-problem-sheet-close" data-close-zen-problem-sheet aria-label="Закрыть">✕ Закрыть</button></div><div class="zen-problem-sheet-body">${j}${E}</div></div></div>`,rt=S?`data-open-ide-note-modal="${h(S)}" data-note-task-id="${t.id}"`:e.ownerKid?`data-zen-open-cheatsheet="${h(e.ownerKid)}"`:"",P=u==="practice_review";return bt({mobileSheetHTML:it,breadcrumbsHTML:O,stageBadgeHTML:P?"":`${G}<span class="u-fs-74 u-fw-700 u-muted">${h(J)}</span>`,isSolved:P?!1:$,topRightExtraHTML:w,title:t.title||"Задание",socraticHints:l,hintLevel:i,hintAttr:L,noteBtnAttr:rt,noteBtnTitle:S?"Открыть конспект темы без потери кода":"Открыть конспект текущей темы в шпаргалке",descHTML:v,examplesHTML:B||z(t,v),leftExtraHTML:E,hintsHTML:Q,editorId:s,codeDraft:n,minHeight:270,resetAttr:H,drawerHTML:tt,afterDrawerHTML:`${et}${st}`,isPassed:r==="pass",passedDockHTML:nt,passedTopHTML:at,runAttr:T,runStatus:r,nextAttr:c,nextLabel:C})}function At(e){let t=e&&Array.isArray(e.socraticSteps)&&e.socraticSteps.length?e.socraticSteps.map(n=>String(n||"").trim()).filter(Boolean):e&&Array.isArray(e.hints)&&e.hints.length?e.hints.map(n=>String(n||"").trim()).filter(Boolean):[];if(t.length>0)return t.slice(0,4).map(n=>M(n,{inline:!0}));let a=String(e?.hint||"").trim();if(!a)return[];let s=a.split(/(?:^|\s+)Шаг\s+\d+\s*:\s*/).map(n=>n.trim()).filter(Boolean);return(s.length?s:[a]).slice(0,4).map(n=>M(n,{inline:!0}))}export{lt as a,ct as b,bt as c,St as d,At as e};
