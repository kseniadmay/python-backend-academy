import{a as X,b as G}from"./chunk-chunk-WTPVHIDB.js";import{g as Z,i as _,m as J}from"./chunk-chunk-MZ4ZSMU7.js";import{Ab as j,Bb as $,Dc as B,Gc as O,K as I,Na as W,P as N,Sc as Y,Uc as K,V as q,a as C,aa as P,ba as y,fa as z,ha as F,la as T,m as h,ma as b,n as H,oa as V,r as S,t as R,wa as M}from"./chunk-chunk-IELFY6BI.js";function A(){let a=document.getElementById("ti-cheat-backdrop");if(a){let e=a.querySelector(".ti-cheat-float");G(e||a),a.remove()}y.tiCheatEscHandler&&(document.removeEventListener("keydown",y.tiCheatEscHandler),y.tiCheatEscHandler=null)}function E(a,e){if(!a)return"";let s=(e instanceof Function?e:l=>l)(String(a.html||"")).trim(),t=String(a.title||"").trim();return t&&!/^<h[1-5]\b/i.test(s)?`<h3 class="ide-note-step-heading zen-modal-heading">${h(t)}</h3>
${s}`:s}function U(a,e,i){let s=Array.isArray(I)?I.find(r=>r&&r.id===a):null;if(!s||!Array.isArray(s.cheatsheet)||!s.cheatsheet[e])return;let t=i&&M&&(M[Number(i)]||M[String(i)])||null,l=r=>{let u=J(r);if(Array.isArray(u)&&u.length>0)return u.filter(x=>x&&(x.html||x.title));let v=Z(r.detail||"");return[{title:r.title||"",html:v}]},f=e,o=s.cheatsheet[f],d=l(o),c=B(d,t);if(t&&!c.exact&&s.cheatsheet.length>1){let r=f,u=d,v=c;s.cheatsheet.forEach((x,k)=>{{if(k===e||!x)return;let w=l(x),L=B(w,t);(L.exact&&!v.exact||L.exact===v.exact&&L.score>v.score)&&(r=k,u=w,v=L)}}),(v.exact||c.score<=0&&v.score>0)&&(f=r,o=s.cheatsheet[f],d=u,c=v)}let m=_,g=Math.max(0,Math.min(d.length-1,c.stepIdx||0)),p=E(d[g],m),n=d.length>1?d.map((r,u)=>{let v=u===g;return`
          <div ${v?'id="ide-note-modal-focus-step" ':""}class="${v?"ide-note-focus-step ":""}c-ide-step-row${u>0?" c-ide-step-row--sep":""}">
            <div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${u+1} из ${d.length}${v?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div>
            <div class="lesson-theory">${E(r,m)}</div>
          </div>
        `}).join(""):p;D({kicker:d.length>1?`${s.shortTitle||s.title||"Техсобес"} · параграф ${f+1} · шаг ${g+1} из ${d.length}`:`${s.shortTitle||s.title||"Техсобес"} · параграф ${f+1}`,title:o.title||"Конспект параграфа",excerptHtml:p,fullHtml:n,hasMore:d.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",focusStepSelector:"#ide-note-modal-focus-step"})}function tt(a,e,i){let s=e.querySelector("[data-ti-cheat-pin]"),t=e.querySelector("[data-ti-cheat-close]"),l=e.querySelector(".ti-cheat-float__header");s.addEventListener("click",p=>{p.stopPropagation(),i.pinned=!i.pinned,a.classList.toggle("is-pinned",i.pinned),e.classList.toggle("is-pinned",i.pinned),s.classList.toggle("is-active",i.pinned);let n=i.pinned?"Открепить окно":"Закрепить поверх редактора";s.title=n,s.setAttribute("aria-label",n),s.setAttribute("aria-pressed",i.pinned?"true":"false")}),t.addEventListener("click",p=>{p.stopPropagation(),A()}),a.addEventListener("click",p=>{p.target===a&&!i.pinned&&A()}),y.tiCheatEscHandler=p=>{p.key==="Escape"&&!i.pinned&&A()},document.addEventListener("keydown",y.tiCheatEscHandler);let f=!1,o=0,d=0,c=0,m=0;l.addEventListener("pointerdown",p=>{if(p.target?.closest("button"))return;f=!0;let n=e.getBoundingClientRect();o=p.clientX,d=p.clientY,c=n.left,m=n.top,l.setPointerCapture&&l.setPointerCapture(p.pointerId)}),l.addEventListener("pointermove",p=>{if(!f)return;let n=e.offsetWidth||320,r=Math.max(8,(window.innerWidth||1280)-Math.min(n,120)),u=Math.max(8,(window.innerHeight||800)-56),v=Math.max(8-n+120,Math.min(r,c+(p.clientX-o))),x=Math.max(8,Math.min(u,m+(p.clientY-d)));e.style.left=v+"px",e.style.top=x+"px",i.left=v,i.top=x});let g=()=>{f=!1};l.addEventListener("pointerup",g),l.addEventListener("pointercancel",g)}function D(a){let e=a||{};A(),y.tiCheatFloatState||(y.tiCheatFloatState={pinned:!1,left:null,top:null});let i=y.tiCheatFloatState,s=!!(e.hasMore&&e.excerptHtml),t=document.createElement("div");t.id="ti-cheat-backdrop",t.className="ti-cheat-backdrop"+(i.pinned?" is-pinned":"");let l=document.createElement("div");l.className="ti-cheat-float"+(i.pinned?" is-pinned":""),l.setAttribute("role","dialog"),l.setAttribute("aria-label",e.title||"Конспект параграфа");let f=e.excerptPillText||"Нужный параграф для решения",o=e.expandLabel||"Показать весь конспект",d=e.collapseLabel||"Свернуть до нужного параграфа",c=s?S`<div class="ide-note-excerpt-pill">${f}</div><div data-ti-cheat-view="excerpt">${H(e.excerptHtml)}</div><div data-ti-cheat-view="full" class="u-hidden">${H(e.fullHtml)}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${o}</span><span>▾</span></button>`:H(e.fullHtml||"");R(l,S`<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${e.kicker||"Конспект"}</div>
        <div class="ti-cheat-float__title">${e.title||""}</div>
      </div>
      <div class="ti-cheat-float__actions">
        <button type="button" class="ti-ide-icon-chip ${i.pinned?"is-active":""}" data-ti-cheat-pin="1" title="${i.pinned?"Открепить окно":"Закрепить поверх редактора"}" aria-label="${i.pinned?"Открепить окно":"Закрепить поверх редактора"}" aria-pressed="${i.pinned?"true":"false"}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
        </button>
        <button type="button" class="ti-ide-icon-chip" data-ti-cheat-close="1" title="Закрыть" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
    <div class="ti-cheat-float__body lesson-theory">${e.headerExtraHtml?H(e.headerExtraHtml):""}${c}</div>`),t.appendChild(l),document.body.appendChild(t);let m=l.querySelector("[data-ti-cheat-toggle-full]");if(m){let r=!1;m.setAttribute("data-expanded","0"),m.addEventListener("click",u=>{u.stopPropagation(),r=!r,m.setAttribute("data-expanded",r?"1":"0");let v=l.querySelector('[data-ti-cheat-view="excerpt"]'),x=l.querySelector('[data-ti-cheat-view="full"]'),k=l.querySelector(".ide-note-excerpt-pill");if(v&&v.classList.toggle("u-hidden",r),x&&x.classList.toggle("u-hidden",!r),k&&k.classList.toggle("u-hidden",r),R(m,r?S`<span>${d}</span><span>▴</span>`:S`<span>${o}</span><span>▾</span>`),r&&e.focusStepSelector){let w=l.querySelector(e.focusStepSelector);if(w?.scrollIntoView)try{w.scrollIntoView({behavior:"smooth",block:"start"})}catch(L){C("ui/zen_ide",L)}}})}let g=window.innerWidth||1280,p=window.innerHeight||800,n=l.getBoundingClientRect();l.style.left=(typeof i.left=="number"?Math.max(8,Math.min(g-n.width-8,i.left)):Math.max(12,Math.round(g-n.width-24)))+"px",l.style.top=(typeof i.top=="number"?Math.max(8,Math.min(p-80,i.top)):Math.max(16,Math.round((p-n.height)*.18)))+"px",tt(t,l,i),X(l)}function et(a,e,i){let s=document.querySelector("#ti-cheat-backdrop .ti-cheat-float");if(!s)return;let t=s.querySelectorAll("[data-note-ref-tab]"),l=s.querySelectorAll("[data-note-ref-panel]"),f=s.querySelectorAll('.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'),o=s.querySelector("[data-boost-note-cards]");t.forEach(d=>{d.addEventListener("click",c=>{c.stopPropagation();let m=d.getAttribute("data-note-ref-tab");if(t.forEach(n=>{n.classList.toggle("is-active",n===d)}),m==="primary"){l.forEach(u=>{u.classList.add("u-hidden")});let n=s.querySelector("[data-ti-cheat-toggle-full]"),r=!!(n&&n.getAttribute("data-expanded")==="1");f.forEach(u=>{let v=u.getAttribute("data-ti-cheat-view");v==="full"?u.classList.toggle("u-hidden",!r):v==="excerpt"||u.classList.contains("ide-note-excerpt-pill")?u.classList.toggle("u-hidden",r):u.classList.remove("u-hidden")}),o&&(o.setAttribute("data-boost-note-cards",e),o.setAttribute("data-boost-task-id",String(i||"")),o.removeAttribute("data-boost-note-step"),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS");return}let g=Number(m);f.forEach(n=>{n.classList.add("u-hidden")}),l.forEach(n=>{n.classList.toggle("u-hidden",Number(n.getAttribute("data-note-ref-panel"))!==g)});let p=a[g];p&&(O(i,p.noteId,p.stepIndex),o&&(o.setAttribute("data-boost-note-cards",p.noteId),o.setAttribute("data-boost-task-id",""),o.setAttribute("data-boost-note-step",String(Number.isInteger(p.stepIndex)&&p.stepIndex>=0?p.stepIndex:0)),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS"))})})}function Q(a,e){let i=$[a]||null;if(!i)return;if(i._stub&&"fetch"in globalThis){let n=Y(a);if(n){K(n).then(r=>{r&&Q(a,e)});return}}F.techInterview&&F.techInterview.subView==="lesson"||(b?.active?b.usedHelp=!0:T&&T.tab==="code"?T.usedHelp=!0:V&&(V.usedHelp=!0));let t=null;e&&(t=M[Number(e)]||M[String(e)]||null,!t&&Array.isArray(N)&&(t=N.find(n=>String(n.id)===String(e))||null),!t&&q&&(t=Object.values(q).find(n=>n&&String(n.id)===String(e))||null));let l=Array.isArray(i.steps)?i.steps:[],f=B(l,t,{noteId:a}),o=Math.max(0,Math.min(Math.max(0,l.length-1),t&&f?.exact&&f.stepIdx||0)),d=l[o]?E(l[o],_):"",c=l.map((n,r)=>{let u=r===o;return`<div ${u?'id="ide-note-modal-focus-step" ':""}class="${u?"ide-note-focus-step ":""}c-ide-step-row${r>0?" c-ide-step-row--sep":""}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${r+1} из ${l.length}${u?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div><div class="lesson-theory">${E(n,_)}</div></div>`}).join(""),m=`
    <div class="zen-modal-toolbar">
      <span class="zen-modal-hint">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost zen-modal-mini-btn" data-boost-note-cards="${h(a)}" data-boost-task-id="${h(String(e||""))}">🃏 Поднять 3 карточки в SRS</button>
    </div>`,g=t&&Array.isArray(t.noteRefs)?t.noteRefs.filter(n=>n?.noteId&&$[n.noteId]&&Array.isArray($[n.noteId].steps)&&$[n.noteId].steps[n.stepIndex]):[],p="";if(g.length>0){let n=['<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной конспект</button>'];g.forEach((u,v)=>{n.push(`<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${v}">${v+2}. ${h(u.label||$[u.noteId].title||u.noteId)}</button>`)});let r=g.map((u,v)=>{let x=$[u.noteId];return`<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${v}"><div class="ide-note-excerpt-pill">${h(x.title||u.noteId)} · Шаг ${u.stepIndex+1}</div><div class="lesson-theory">${E(x.steps[u.stepIndex],_)}</div></div>`}).join("");p=`<div class="ide-note-ref-tabs" role="tablist">${n.join("")}</div>${r}`}D({kicker:l.length>1?`Конспект темы · Параграф ${o+1} из ${l.length}`:"Конспект темы",title:i.title||"Конспект",excerptHtml:d,fullHtml:c,hasMore:l.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",headerExtraHtml:p+m,focusStepSelector:"#ide-note-modal-focus-step"}),g.length>0&&et(g,a,e)}function st(){A();let a=document.getElementById("ide-note-modal");a&&a.remove()}function it(a,e,i){let s=Array.isArray(a)?a:[],t=s[e];return t?(b.queue=s,b.idx=e,b.active=!0,b._activeDomain=i||b.domain||"all",b.codeDraft=W(t.id,t.initialCode),b.runStatus=null,b.runOutput="",b.hintLevel=0,b.failedAttempts=0,b.usedHelp=!1,b.lastSrsResult=null,!0):(b.active=!1,b.queue=[],b.idx=0,b._activeDomain=i||b.domain||"all",!1)}function at(a,e){if(!a||!Array.isArray(a.examples)||a.examples.length===0||/io-flow-block/i.test(String(e||"")))return"";let i=a.examples.slice(0,3).map(s=>{let t=String(s.setup||"").trim(),l=String(s.input!==void 0?s.input:s.in!==void 0?s.in:"").trim(),f=String(s.output!==void 0?s.output:s.out!==void 0?s.out:"").trim(),o=String(s.note||"").trim();if(!l&&!f)return"";let d=s.kind==="sql"?"Запрос":s.kind==="var"?"Проверка":"Вызов",c=s.kind==="error"?"Ошибка":"Результат";return`
      <div class="task-io-item">
        ${o?`<div class="task-io-note">${h(o)}</div>`:""}
        ${t?`<div class="task-io-line task-io-setup"><span class="task-io-tag">Дано</span><code>${h(t)}</code></div>`:""}
        ${l?`<div class="task-io-line task-io-in"><span class="task-io-tag">${d}</span><code>${h(l)}</code></div>`:""}
        ${f?`<div class="task-io-line task-io-out"><span class="task-io-tag">${c}</span><code>${h(f)}</code></div>`:""}
      </div>`}).filter(Boolean).join("");return i?`
    <div class="task-io-examples" role="region" aria-label="Примеры входа и выхода">
      <div class="task-io-header">Примеры входа и выхода</div>
      <div class="task-io-list">${i}</div>
    </div>`:""}function Lt(a,e,i,s,t){let l=String(e||""),f=Math.max(1,l.split(`
`).length),o=[];for(let n=1;n<=f;n++)o.push(n);let d=typeof i=="number"?i:parseInt(String(i||"").replace(/\D+/g,""),10)||200,c=[];Array.isArray(s)&&s.length>0&&s.forEach(n=>{n&&typeof n=="string"&&c.push({label:n,val:n,isSpecial:!0})}),[{label:"Tab ⇥",val:"    "},{label:":",val:":"},{label:"_",val:"_"},{label:"( )",val:"()"},{label:"[ ]",val:"[]"},{label:"{ }",val:"{}"},{label:"def",val:"def "},{label:"return",val:"return "},{label:"self.",val:"self."},{label:"in",val:"in "},{label:"==",val:" == "},{label:"->",val:" -> "}].forEach(n=>{c.some(r=>r.val===n.val)||c.push(n)});let g=c.map(n=>S`<button type="button" class="py-key-btn py-acc-btn ${n.isSpecial?"py-acc-btn--special":""}" data-insert-token="${n.val}" data-target-editor="${a}">${n.label}</button>`),p=t?"":S`<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${g}</div>`;return S`

    <div class="py-editor-shell ${t?"py-editor-shell--clean":""}" data-editor-shell="${a}">

      ${p}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${a}-gutter" aria-hidden="true">${o.join(`
`)}</div>

        <textarea id="${a}" class="code-editor" spellcheck="false" style="min-height:${d}px;">${l}</textarea>

      </div>

    </div>`}function Mt(a){if(!a)return"";let e=!!(a.wasAlreadyRead||z.readNotes?.includes(a.kid)),i="",l=(($[a.kid]||{})?.title||a.kid||"Тема").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),f=null;try{let d=T?.sid?j[T.sid]:null;if(d?.kIds){let c=d.kIds.indexOf(a.kid);c>=0&&c+1<d.kIds.length&&(f=d.kIds[c+1])}}catch(d){C("ui/zen_ide",d)}let o=f?`

    <button type="button" class="btn-glass-emerald btn-lg zen-done-cta" data-py-select-k="${f}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  `:`

    <button type="button" class="btn-glass-emerald btn-lg u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;return`

    <div class="celebration-modal-overlay c-cel-modal-overlay" role="dialog" aria-modal="true" aria-label="Конспект закреплён">
      <div class="sprint-finish-card c-sprint-finish-card">

        <div class="sprint-finish-orb zen-done-emoji">✨</div>

        <div class="cocoon-focus-eyebrow u-mb-6">Конспект закреплён${i}</div>

        <h2 class="zen-done-title">«${h(l)}» ${e?"повторён":"усвоен"}!</h2>

        <p class="meta zen-done-desc">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div class="zen-done-center">

          ${o}

        </div>

      </div>

    </div>`}function At(a,e,i,s){if(i?.html){let f=i.html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/i);if(f?.[1]){let o=f[1].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim(),d=o.split(`
`);if(d.length>=1&&d.length<=15&&!/^(SELECT|INSERT|docker|git)/i.test(d[0]))return o}}if(/1\.1\.[1-4]|К-00[1-4]/.test(String(e)+" "+String(a))){if(s===0||s===1)return`# Быстрый эксперимент со списками (Шаг ${s+1})
items = [1, 2, 3, 4, 5]
items.append(6)
print("Список:", items, "Срез:", items[1:4])`;if(s===2)return`# Быстрый эксперимент со словарем (Шаг 3)
user = {"id": 42, "role": "admin"}
print("Ключи:", list(user.keys()), "Значения:", list(user.values()))`;if(s===3)return`# Быстрый эксперимент с множеством (Шаг 4)
a = {1, 2, 3}
b = {3, 4, 5}
print("Пересечение:", a & b, "Объединение:", a | b)`}let t=$[a]?.title?$[a].title.replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return`# Проверь идею из конспекта ${t?`«${t}»`:"теории"} (Шаг ${s+1})
items = [10, 20, 30]
print("Длина:", len(items), "Первый элемент:", items[0])`}function nt(){return`
    <div class="slice-anatomy-widget">
      <div class="slice-anatomy-header"><span>📐 Анатомия среза [start:stop:step]</span><span class="slice-step-badge">step = -1 (реверс)</span></div>
      <div class="slice-grid">
        <div class="slice-col"><span class="slice-pos-idx">0</span><span class="slice-cell">1</span><span class="slice-neg-idx">-5</span></div>
        <div class="slice-col"><span class="slice-pos-idx">1</span><span class="slice-cell">2</span><span class="slice-neg-idx">-4</span></div>
        <div class="slice-col"><span class="slice-pos-idx">2</span><span class="slice-cell">3</span><span class="slice-neg-idx">-3</span></div>
        <div class="slice-col"><span class="slice-pos-idx">3</span><span class="slice-cell">4</span><span class="slice-neg-idx">-2</span></div>
        <div class="slice-col"><span class="slice-pos-idx">4</span><span class="slice-cell">5</span><span class="slice-neg-idx">-1</span></div>
      </div>
      <div class="slice-flow-cue">⟵ Обход справа налево от конца списка: original[::-1]</div>
    </div>`}function lt(a){let e=[];return a&&(a.includes("[::-1]")&&e.push("[::-1]"),(a.match(/\[[^\]]+\]/g)||[]).forEach(i=>{i.length<=16&&!i.includes(",")&&!e.includes(i)&&e.push(i)}),(a.match(/\.[a-zA-Z_][a-zA-Z0-9_]*\(\)/g)||[]).forEach(i=>{e.includes(i)||e.push(i)})),e.length===0&&e.push("[::-1]","original","reversed()","list()"),Array.from(new Set(e)).slice(0,5)}function Et(a){if(!a)return{ioCard:"",quickTokens:[]};let e=at(a,String(a.desc||""));if(e)return{ioCard:e,quickTokens:[],sliceVisual:""};let i="",s="",t=String(a.desc||""),l=String(a.solution||""),f=l.match(/print\([^)]+\)\s*#\s*([^\n]+)/),o=l.match(/#\s*(?:Результат|Вывод|Output|Реверс|Пример|Expected|Ожидание)?\s*[:=-]?\s*([[{"'\d].*)$/m);f?.[1]?s=f[1].trim():o?.[1]&&(s=o[1].trim());let d=l.match(/(?:original|numbers|nums|items|data|lst|s|text|a|b|val)\s*=\s*([[{"'\d].*?)(?:\n|$)/);d?.[1]&&(i=d[1].trim().replace(/#.*$/,"").trim()),!i&&!s&&(/реверс|срез|\[::-1\]/i.test(a.title+" "+t)?(i="[1, 2, 3, 4, 5]",s="[5, 4, 3, 2, 1]"):/join|inner join/i.test(a.title)&&(i="users JOIN orders",s="id, name, order_id"));let c="",m="";return(i||s)&&((/реверс|\[::-1\]|reverse/i.test(a.title+" "+t)||l?.includes("[::-1]"))&&(m=nt()),c=i&&s?`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Поток данных (I/O Flow)</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">Вход</span><span class="df-val input-val">${h(i)}</span></div><div class="df-arrow">➔</div><div class="df-box"><span class="df-label">Ожидание (результат)</span><span class="df-val">${h(s)}</span></div></div></div>${m}`:`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Контракт задачи</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">${i?"Входные данные":"Ожидаемый результат"}</span><span class="df-val">${h(i||s)}</span></div></div></div>${m}`),{ioCard:c,quickTokens:lt(l),sliceVisual:m}}function Ht(a){let e=(P.ideRunReportsByOutput&&a?P.ideRunReportsByOutput[String(a).trim()]:null)||null;if(e?.error){let t=e.error,l=Array.isArray(e.cases)?e.cases.filter(c=>c&&c.status==="pass"):[],f=l.length>0?`<div class="ide-case-list">${l.slice(0,4).map(c=>{let m=c.op==="bool"?"":`<span class="ide-case-arrow">→</span><span class="ide-case-val">${h(c.actual||c.expected||"")}</span>`;return`<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${h(c.expr||"Проверка")}</span>${m}</span></div>`}).join("")}</div>`:"",o="";if(t.phase==="assert"){let c=!!t.structural,m=t.diagnosis||t.rawMsg||"Результат не совпал с ожидаемым.",g=!c&&t.expr?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">Проверка:</span>${h(t.expr)}</div>`:"",p="";if(!c&&t.op&&t.op!=="bool"){let n=t.actualType&&t.expectedType&&t.actualType!==t.expectedType&&!(t.op==="in"||t.op==="not in"),r=(t.op==="in"||t.op==="not in","− Ваш результат"),u=t.op==="in"?"+ Должно содержать":t.op==="not in"?"+ Не должно содержать":"+ Ожидалось",v=t.op==="in"||t.op==="not in"?t.expected||"":t.actual||"",x=t.op==="in"||t.op==="not in"?t.actual||"":t.expected||"",k=n?`<span class="ide-diff-type">${h(t.actualType)}</span>`:"",w=n?`<span class="ide-diff-type">${h(t.expectedType)}</span>`:"";p=`
          <div class="ide-diff-grid">
            <div class="ide-diff-col ide-diff-col--user">
              <div class="ide-diff-k"><span>${r}</span>${k}</div>
              <code class="ide-diff-v">${h(v)}</code>
            </div>
            <div class="ide-diff-col ide-diff-col--exp">
              <div class="ide-diff-k"><span>${u}</span>${w}</div>
              <code class="ide-diff-v">${h(x)}</code>
            </div>
          </div>`}o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${c?"Структура решения":"Тест не пройден"}</span>
        </div>
        <div class="ide-fail-diag">${h(m)}</div>
        ${g}
        ${p}
      `}else{let c=t.lineno?` · строка ${t.lineno}`:"",m=t.testLine?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">При проверке:</span>${h(t.testLine)}</div>`:"",g="";if(t.codeLine){let n=t.lineno?`${String(t.lineno).padStart(2," ")} | `:"   | ",r="";t.col&&t.col>0&&(r=`
`+" ".repeat(n.length+Math.max(0,t.col-1))+"^"),g=`<pre class="ide-fail-code">${h(n+t.codeLine+r)}</pre>`}let p=t.rawMsg&&t.rawMsg!==t.diagnosis&&!String(t.diagnosis||"").includes(t.rawMsg);o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${h((t.excType||"Ошибка")+c)}</span>
        </div>
        <div class="ide-fail-diag">${h(t.diagnosis||t.rawMsg||"Ошибка выполнения кода.")}</div>
        ${m}
        ${g}
        ${p?`<div class="ide-fail-raw">${h(t.excType+": "+t.rawMsg)}</div>`:""}
      `}let d=e.stdout?`<div class="ide-stdout-box"><div class="ide-stdout-k">Вывод print()</div><pre>${h(e.stdout)}</pre></div>`:"";return`${f}<div class="ide-fail-card">${o}</div>${d}`}if(!a)return"";let i=String(a),s=i.match(/assert\s+(.+?)\s*==\s*([^\n,]+)/);if(s){let t=s[1].trim(),l=s[2].trim();return`
      <div class="ide-diff-grid u-mt-6">
        <div class="ide-diff-col ide-diff-col--user">
          <div class="ide-diff-k"><span>− Ваш результат</span></div>
          <code class="ide-diff-v">${h(t)}</code>
        </div>
        <div class="ide-diff-col ide-diff-col--exp">
          <div class="ide-diff-k"><span>+ Ожидалось</span></div>
          <code class="ide-diff-v">${h(l)}</code>
        </div>
      </div>
    `}return`<div class="ide-fail-card"><div class="ide-fail-diag zen-out-pre">${h(i)}</div></div>`}export{U as a,Q as b,st as c,it as d,at as e,Lt as f,Mt as g,At as h,Et as i,Ht as j};
