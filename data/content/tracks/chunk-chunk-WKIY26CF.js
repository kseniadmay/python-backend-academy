import{a as Y,b as X}from"./chunk-chunk-4P7N3HIG.js";import{g as Z,i as H,m as J}from"./chunk-chunk-7K5QQYSD.js";import{Bc as B,Ec as j,K as P,Na as O,P as R,Qc as G,Sc as K,V as N,a as C,aa as q,ba as y,fa as z,ha as F,la as k,m as h,ma as g,n as M,oa as D,r as S,t as I,wa as L,yb as W,zb as $}from"./chunk-chunk-DPXEHG5V.js";function E(){let a=document.getElementById("ti-cheat-backdrop");if(a){let t=a.querySelector(".ti-cheat-float");X(t||a),a.remove()}y.tiCheatEscHandler&&(document.removeEventListener("keydown",y.tiCheatEscHandler),y.tiCheatEscHandler=null)}function A(a,t){if(!a)return"";let s=(t instanceof Function?t:l=>l)(String(a.html||"")).trim(),e=String(a.title||"").trim();return e&&!/^<h[1-5]\b/i.test(s)?`<h3 class="ide-note-step-heading zen-modal-heading">${h(e)}</h3>
${s}`:s}function U(a,t,i){let s=Array.isArray(P)?P.find(d=>d&&d.id===a):null;if(!s||!Array.isArray(s.cheatsheet)||!s.cheatsheet[t])return;let e=i&&L&&(L[Number(i)]||L[String(i)])||null,l=d=>{let u=J(d);if(Array.isArray(u)&&u.length>0)return u.filter(x=>x&&(x.html||x.title));let v=Z(d.detail||"");return[{title:d.title||"",html:v}]},f=t,o=s.cheatsheet[f],c=l(o),r=B(c,e);if(e&&!r.exact&&s.cheatsheet.length>1){let d=f,u=c,v=r;s.cheatsheet.forEach((x,_)=>{{if(_===t||!x)return;let w=l(x),T=B(w,e);(T.exact&&!v.exact||T.exact===v.exact&&T.score>v.score)&&(d=_,u=w,v=T)}}),(v.exact||r.score<=0&&v.score>0)&&(f=d,o=s.cheatsheet[f],c=u,r=v)}let m=H,b=Math.max(0,Math.min(c.length-1,r.stepIdx||0)),p=A(c[b],m),n=c.length>1?c.map((d,u)=>{let v=u===b;return`
          <div ${v?'id="ide-note-modal-focus-step" ':""}class="${v?"ide-note-focus-step ":""}c-ide-step-row${u>0?" c-ide-step-row--sep":""}">
            <div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${u+1} из ${c.length}${v?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div>
            <div class="lesson-theory">${A(d,m)}</div>
          </div>
        `}).join(""):p;V({kicker:c.length>1?`${s.shortTitle||s.title||"Техсобес"} · параграф ${f+1} · шаг ${b+1} из ${c.length}`:`${s.shortTitle||s.title||"Техсобес"} · параграф ${f+1}`,title:o.title||"Конспект параграфа",excerptHtml:p,fullHtml:n,hasMore:c.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",focusStepSelector:"#ide-note-modal-focus-step"})}function ee(a,t,i){let s=t.querySelector("[data-ti-cheat-pin]"),e=t.querySelector("[data-ti-cheat-close]"),l=t.querySelector(".ti-cheat-float__header");s.addEventListener("click",p=>{p.stopPropagation(),i.pinned=!i.pinned,a.classList.toggle("is-pinned",i.pinned),t.classList.toggle("is-pinned",i.pinned),s.classList.toggle("is-active",i.pinned);let n=i.pinned?"Открепить окно":"Закрепить поверх редактора";s.title=n,s.setAttribute("aria-label",n),s.setAttribute("aria-pressed",i.pinned?"true":"false")}),e.addEventListener("click",p=>{p.stopPropagation(),E()}),a.addEventListener("click",p=>{p.target===a&&!i.pinned&&E()}),y.tiCheatEscHandler=p=>{p.key==="Escape"&&!i.pinned&&E()},document.addEventListener("keydown",y.tiCheatEscHandler);let f=!1,o=0,c=0,r=0,m=0;l.addEventListener("pointerdown",p=>{if(p.target?.closest("button"))return;f=!0;let n=t.getBoundingClientRect();o=p.clientX,c=p.clientY,r=n.left,m=n.top,l.setPointerCapture&&l.setPointerCapture(p.pointerId)}),l.addEventListener("pointermove",p=>{if(!f)return;let n=t.offsetWidth||320,d=Math.max(8,(window.innerWidth||1280)-Math.min(n,120)),u=Math.max(8,(window.innerHeight||800)-56),v=Math.max(8-n+120,Math.min(d,r+(p.clientX-o))),x=Math.max(8,Math.min(u,m+(p.clientY-c)));t.style.left=v+"px",t.style.top=x+"px",i.left=v,i.top=x});let b=()=>{f=!1};l.addEventListener("pointerup",b),l.addEventListener("pointercancel",b)}function V(a){let t=a||{};E(),y.tiCheatFloatState||(y.tiCheatFloatState={pinned:!1,left:null,top:null});let i=y.tiCheatFloatState,s=!!(t.hasMore&&t.excerptHtml),e=document.createElement("div");e.id="ti-cheat-backdrop",e.className="ti-cheat-backdrop"+(i.pinned?" is-pinned":"");let l=document.createElement("div");l.className="ti-cheat-float"+(i.pinned?" is-pinned":""),l.setAttribute("role","dialog"),l.setAttribute("aria-label",t.title||"Конспект параграфа");let f=t.excerptPillText||"Нужный параграф для решения",o=t.expandLabel||"Показать весь конспект",c=t.collapseLabel||"Свернуть до нужного параграфа",r=s?S`<div class="ide-note-excerpt-pill">${f}</div><div data-ti-cheat-view="excerpt">${M(t.excerptHtml)}</div><div data-ti-cheat-view="full" class="u-hidden">${M(t.fullHtml)}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${o}</span><span>▾</span></button>`:M(t.fullHtml||"");I(l,S`<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${t.kicker||"Конспект"}</div>
        <div class="ti-cheat-float__title">${t.title||""}</div>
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
    <div class="ti-cheat-float__body lesson-theory">${t.headerExtraHtml?M(t.headerExtraHtml):""}${r}</div>`),e.appendChild(l),document.body.appendChild(e);let m=l.querySelector("[data-ti-cheat-toggle-full]");if(m){let d=!1;m.setAttribute("data-expanded","0"),m.addEventListener("click",u=>{u.stopPropagation(),d=!d,m.setAttribute("data-expanded",d?"1":"0");let v=l.querySelector('[data-ti-cheat-view="excerpt"]'),x=l.querySelector('[data-ti-cheat-view="full"]'),_=l.querySelector(".ide-note-excerpt-pill");if(v&&v.classList.toggle("u-hidden",d),x&&x.classList.toggle("u-hidden",!d),_&&_.classList.toggle("u-hidden",d),I(m,d?S`<span>${c}</span><span>▴</span>`:S`<span>${o}</span><span>▾</span>`),d&&t.focusStepSelector){let w=l.querySelector(t.focusStepSelector);if(w?.scrollIntoView)try{w.scrollIntoView({behavior:"smooth",block:"start"})}catch(T){C("ui/zen_ide",T)}}})}let b=window.innerWidth||1280,p=window.innerHeight||800,n=l.getBoundingClientRect();l.style.left=(typeof i.left=="number"?Math.max(8,Math.min(b-n.width-8,i.left)):Math.max(12,Math.round(b-n.width-24)))+"px",l.style.top=(typeof i.top=="number"?Math.max(8,Math.min(p-80,i.top)):Math.max(16,Math.round((p-n.height)*.18)))+"px",ee(e,l,i),Y(l)}function te(a,t,i){let s=document.querySelector("#ti-cheat-backdrop .ti-cheat-float");if(!s)return;let e=s.querySelectorAll("[data-note-ref-tab]"),l=s.querySelectorAll("[data-note-ref-panel]"),f=s.querySelectorAll('.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'),o=s.querySelector("[data-boost-note-cards]");e.forEach(c=>{c.addEventListener("click",r=>{r.stopPropagation();let m=c.getAttribute("data-note-ref-tab");if(e.forEach(n=>{n.classList.toggle("is-active",n===c)}),m==="primary"){l.forEach(u=>{u.classList.add("u-hidden")});let n=s.querySelector("[data-ti-cheat-toggle-full]"),d=!!(n&&n.getAttribute("data-expanded")==="1");f.forEach(u=>{let v=u.getAttribute("data-ti-cheat-view");v==="full"?u.classList.toggle("u-hidden",!d):v==="excerpt"||u.classList.contains("ide-note-excerpt-pill")?u.classList.toggle("u-hidden",d):u.classList.remove("u-hidden")}),o&&(o.setAttribute("data-boost-note-cards",t),o.setAttribute("data-boost-task-id",String(i||"")),o.removeAttribute("data-boost-note-step"),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS");return}let b=Number(m);f.forEach(n=>{n.classList.add("u-hidden")}),l.forEach(n=>{n.classList.toggle("u-hidden",Number(n.getAttribute("data-note-ref-panel"))!==b)});let p=a[b];p&&(j(i,p.noteId,p.stepIndex),o&&(o.setAttribute("data-boost-note-cards",p.noteId),o.setAttribute("data-boost-task-id",""),o.setAttribute("data-boost-note-step",String(Number.isInteger(p.stepIndex)&&p.stepIndex>=0?p.stepIndex:0)),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS"))})})}function Q(a,t){let i=$[a]||null;if(!i)return;if(i._stub&&"fetch"in globalThis){let n=G(a);if(n){K(n).then(d=>{d&&Q(a,t)});return}}F.techInterview&&F.techInterview.subView==="lesson"||(g?.active?g.usedHelp=!0:k&&k.tab==="code"?k.usedHelp=!0:D&&(D.usedHelp=!0));let e=null;t&&(e=L[Number(t)]||L[String(t)]||null,!e&&Array.isArray(R)&&(e=R.find(n=>String(n.id)===String(t))||null),!e&&N&&(e=Object.values(N).find(n=>n&&String(n.id)===String(t))||null));let l=Array.isArray(i.steps)?i.steps:[],f=B(l,e,{noteId:a}),o=Math.max(0,Math.min(Math.max(0,l.length-1),e&&f?.exact&&f.stepIdx||0)),c=l[o]?A(l[o],H):"",r=l.map((n,d)=>{let u=d===o;return`<div ${u?'id="ide-note-modal-focus-step" ':""}class="${u?"ide-note-focus-step ":""}c-ide-step-row${d>0?" c-ide-step-row--sep":""}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${d+1} из ${l.length}${u?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div><div class="lesson-theory">${A(n,H)}</div></div>`}).join(""),m=`
    <div class="zen-modal-toolbar">
      <span class="zen-modal-hint">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost zen-modal-mini-btn" data-boost-note-cards="${h(a)}" data-boost-task-id="${h(String(t||""))}">🃏 Поднять 3 карточки в SRS</button>
    </div>`,b=e&&Array.isArray(e.noteRefs)?e.noteRefs.filter(n=>n?.noteId&&$[n.noteId]&&Array.isArray($[n.noteId].steps)&&$[n.noteId].steps[n.stepIndex]):[],p="";if(b.length>0){let n=['<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной конспект</button>'];b.forEach((u,v)=>{n.push(`<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${v}">${v+2}. ${h(u.label||$[u.noteId].title||u.noteId)}</button>`)});let d=b.map((u,v)=>{let x=$[u.noteId];return`<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${v}"><div class="ide-note-excerpt-pill">${h(x.title||u.noteId)} · Шаг ${u.stepIndex+1}</div><div class="lesson-theory">${A(x.steps[u.stepIndex],H)}</div></div>`}).join("");p=`<div class="ide-note-ref-tabs" role="tablist">${n.join("")}</div>${d}`}V({kicker:l.length>1?`Конспект темы · Параграф ${o+1} из ${l.length}`:"Конспект темы",title:i.title||"Конспект",excerptHtml:c,fullHtml:r,hasMore:l.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",headerExtraHtml:p+m,focusStepSelector:"#ide-note-modal-focus-step"}),b.length>0&&te(b,a,t)}function se(){E();let a=document.getElementById("ide-note-modal");a&&a.remove()}function ie(a,t,i){let s=Array.isArray(a)?a:[],e=s[t];return e?(g.queue=s,g.idx=t,g.active=!0,g._activeDomain=i||g.domain||"all",g.codeDraft=O(e.id,e.initialCode),g.runStatus=null,g.runOutput="",g.hintLevel=0,g.failedAttempts=0,g.usedHelp=!1,g.lastSrsResult=null,!0):(g.active=!1,g.queue=[],g.idx=0,g._activeDomain=i||g.domain||"all",!1)}function ae(a,t){if(!a||!Array.isArray(a.examples)||a.examples.length===0||/io-flow-block/i.test(String(t||"")))return"";let i=a.examples.slice(0,3).map(s=>{let e=String(s.setup||"").trim(),l=String(s.input!==void 0?s.input:s.in!==void 0?s.in:"").trim(),f=String(s.output!==void 0?s.output:s.out!==void 0?s.out:"").trim(),o=String(s.note||"").trim();if(!l&&!f)return"";let c=s.kind==="sql"?"Запрос":s.kind==="var"?"Проверка":"Вызов",r=s.kind==="error"?"Ошибка":"Результат";return`
      <div class="task-io-item">
        ${o?`<div class="task-io-note">${h(o)}</div>`:""}
        ${e?`<div class="task-io-line task-io-setup"><span class="task-io-tag">Дано</span><code>${h(e)}</code></div>`:""}
        ${l?`<div class="task-io-line task-io-in"><span class="task-io-tag">${c}</span><code>${h(l)}</code></div>`:""}
        ${f?`<div class="task-io-line task-io-out"><span class="task-io-tag">${r}</span><code>${h(f)}</code></div>`:""}
      </div>`}).filter(Boolean).join("");return i?`
    <div class="task-io-examples" role="region" aria-label="Примеры входа и выхода">
      <div class="task-io-header">Примеры входа и выхода</div>
      <div class="task-io-list">${i}</div>
    </div>`:""}function Te(a,t,i,s,e){let l=String(t||""),f=Math.max(1,l.split(`
`).length),o=[];for(let n=1;n<=f;n++)o.push(n);let c=typeof i=="number"?i:parseInt(String(i||"").replace(/\D+/g,""),10)||200,r=[];Array.isArray(s)&&s.length>0&&s.forEach(n=>{n&&typeof n=="string"&&r.push({label:n,val:n,isSpecial:!0})}),[{label:"Tab ⇥",val:"    "},{label:":",val:":"},{label:"_",val:"_"},{label:"( )",val:"()"},{label:"[ ]",val:"[]"},{label:"{ }",val:"{}"},{label:"def",val:"def "},{label:"return",val:"return "},{label:"self.",val:"self."},{label:"in",val:"in "},{label:"==",val:" == "},{label:"->",val:" -> "}].forEach(n=>{r.some(d=>d.val===n.val)||r.push(n)});let b=r.map(n=>S`<button type="button" class="py-key-btn py-acc-btn ${n.isSpecial?"py-acc-btn--special":""}" data-insert-token="${n.val}" data-target-editor="${a}">${n.label}</button>`),p=e?"":S`<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${b}</div>`;return S`

    <div class="py-editor-shell ${e?"py-editor-shell--clean":""}" data-editor-shell="${a}">

      ${p}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${a}-gutter" aria-hidden="true">${o.join(`
`)}</div>

        <textarea id="${a}" class="code-editor" spellcheck="false" style="min-height:${c}px;">${l}</textarea>

      </div>

    </div>`}function Le(a){if(!a)return"";let t=!!(a.wasAlreadyRead||z.readNotes?.includes(a.kid)),i="",l=(($[a.kid]||{})?.title||a.kid||"Тема").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),f=null;try{let c=k?.sid?W[k.sid]:null;if(c?.kIds){let r=c.kIds.indexOf(a.kid);r>=0&&r+1<c.kIds.length&&(f=c.kIds[r+1])}}catch(c){C("ui/zen_ide",c)}let o=f?`

    <button type="button" class="btn-glass-emerald btn-lg zen-done-cta" data-py-select-k="${f}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  `:`

    <button type="button" class="btn-glass-emerald btn-lg u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;return`

    <div class="celebration-modal-overlay c-cel-modal-overlay" role="dialog" aria-modal="true" aria-label="Конспект закреплён">
      <div class="sprint-finish-card c-sprint-finish-card">

        <div class="sprint-finish-orb zen-done-emoji">✨</div>

        <div class="cocoon-focus-eyebrow u-mb-6">Конспект закреплён${i}</div>

        <h2 class="zen-done-title">«${h(l)}» ${t?"повторён":"усвоен"}!</h2>

        <p class="meta zen-done-desc">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div class="zen-done-center">

          ${o}

        </div>

      </div>

    </div>`}function Ee(a,t,i,s){if(i?.html){let f=i.html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/i);if(f?.[1]){let o=f[1].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim(),c=o.split(`
`);if(c.length>=1&&c.length<=15&&!/^(SELECT|INSERT|docker|git)/i.test(c[0]))return o}}if(/1\.1\.[1-4]|К-00[1-4]/.test(String(t)+" "+String(a))){if(s===0||s===1)return`# Быстрый эксперимент со списками (Шаг ${s+1})
items = [1, 2, 3, 4, 5]
items.append(6)
print("Список:", items, "Срез:", items[1:4])`;if(s===2)return`# Быстрый эксперимент со словарем (Шаг 3)
user = {"id": 42, "role": "admin"}
print("Ключи:", list(user.keys()), "Значения:", list(user.values()))`;if(s===3)return`# Быстрый эксперимент с множеством (Шаг 4)
a = {1, 2, 3}
b = {3, 4, 5}
print("Пересечение:", a & b, "Объединение:", a | b)`}let e=$[a]?.title?$[a].title.replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return`# Проверь идею из конспекта ${e?`«${e}»`:"теории"} (Шаг ${s+1})
items = [10, 20, 30]
print("Длина:", len(items), "Первый элемент:", items[0])`}function ne(){return`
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
    </div>`}function le(a){let t=[];return a&&(a.includes("[::-1]")&&t.push("[::-1]"),(a.match(/\[[^\]]+\]/g)||[]).forEach(i=>{i.length<=16&&!i.includes(",")&&!t.includes(i)&&t.push(i)}),(a.match(/\.[a-zA-Z_][a-zA-Z0-9_]*\(\)/g)||[]).forEach(i=>{t.includes(i)||t.push(i)})),t.length===0&&t.push("[::-1]","original","reversed()","list()"),Array.from(new Set(t)).slice(0,5)}function Ae(a){if(!a)return{ioCard:"",quickTokens:[]};let t=ae(a,String(a.desc||""));if(t)return{ioCard:t,quickTokens:[],sliceVisual:""};let i="",s="",e=String(a.desc||""),l=String(a.solution||""),f=l.match(/print\([^)]+\)\s*#\s*([^\n]+)/),o=l.match(/#\s*(?:Результат|Вывод|Output|Реверс|Пример|Expected|Ожидание)?\s*[:=-]?\s*([[{"'\d].*)$/m);f?.[1]?s=f[1].trim():o?.[1]&&(s=o[1].trim());let c=l.match(/(?:original|numbers|nums|items|data|lst|s|text|a|b|val)\s*=\s*([[{"'\d].*?)(?:\n|$)/);c?.[1]&&(i=c[1].trim().replace(/#.*$/,"").trim()),!i&&!s&&(/реверс|срез|\[::-1\]/i.test(a.title+" "+e)?(i="[1, 2, 3, 4, 5]",s="[5, 4, 3, 2, 1]"):/join|inner join/i.test(a.title)&&(i="users JOIN orders",s="id, name, order_id"));let r="",m="";return(i||s)&&((/реверс|\[::-1\]|reverse/i.test(a.title+" "+e)||l?.includes("[::-1]"))&&(m=ne()),r=i&&s?`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Поток данных (I/O Flow)</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">Вход</span><span class="df-val input-val">${h(i)}</span></div><div class="df-arrow">➔</div><div class="df-box"><span class="df-label">Ожидание (результат)</span><span class="df-val">${h(s)}</span></div></div></div>${m}`:`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Контракт задачи</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">${i?"Входные данные":"Ожидаемый результат"}</span><span class="df-val">${h(i||s)}</span></div></div></div>${m}`),{ioCard:r,quickTokens:le(l),sliceVisual:m}}function Me(a){let t=(q.ideRunReportsByOutput&&a?q.ideRunReportsByOutput[String(a).trim()]:null)||null;if(t?.error){let e=t.error,l=Array.isArray(t.cases)?t.cases.filter(r=>r&&r.status==="pass"):[],f=l.length>0?`<div class="ide-case-list">${l.slice(0,4).map(r=>{let m=r.op==="bool"?"":`<span class="ide-case-arrow">→</span><span class="ide-case-val">${h(r.actual||r.expected||"")}</span>`;return`<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${h(r.expr||"Проверка")}</span>${m}</span></div>`}).join("")}</div>`:"",o="";if(e.phase==="assert"){let r=!!e.structural,m=e.diagnosis||e.rawMsg||"Результат не совпал с ожидаемым.",b=!r&&e.expr?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">Проверка:</span>${h(e.expr)}</div>`:"",p="";if(!r&&e.op&&e.op!=="bool"){let n=e.actualType&&e.expectedType&&e.actualType!==e.expectedType&&!(e.op==="in"||e.op==="not in"),d=(e.op==="in"||e.op==="not in","− Ваш результат"),u=e.op==="in"?"+ Должно содержать":e.op==="not in"?"+ Не должно содержать":"+ Ожидалось",v=e.op==="in"||e.op==="not in"?e.expected||"":e.actual||"",x=e.op==="in"||e.op==="not in"?e.actual||"":e.expected||"",_=n?`<span class="ide-diff-type">${h(e.actualType)}</span>`:"",w=n?`<span class="ide-diff-type">${h(e.expectedType)}</span>`:"";p=`
          <div class="ide-diff-grid">
            <div class="ide-diff-col ide-diff-col--user">
              <div class="ide-diff-k"><span>${d}</span>${_}</div>
              <code class="ide-diff-v">${h(v)}</code>
            </div>
            <div class="ide-diff-col ide-diff-col--exp">
              <div class="ide-diff-k"><span>${u}</span>${w}</div>
              <code class="ide-diff-v">${h(x)}</code>
            </div>
          </div>`}o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${r?"Структура решения":"Тест не пройден"}</span>
        </div>
        <div class="ide-fail-diag">${h(m)}</div>
        ${b}
        ${p}
      `}else{let r=e.lineno?` · строка ${e.lineno}`:"",m=e.testLine?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">При проверке:</span>${h(e.testLine)}</div>`:"",b="";if(e.codeLine){let n=e.lineno?`${String(e.lineno).padStart(2," ")} | `:"   | ",d="";e.col&&e.col>0&&(d=`
`+" ".repeat(n.length+Math.max(0,e.col-1))+"^"),b=`<pre class="ide-fail-code">${h(n+e.codeLine+d)}</pre>`}let p=e.rawMsg&&e.rawMsg!==e.diagnosis&&!String(e.diagnosis||"").includes(e.rawMsg);o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${h((e.excType||"Ошибка")+r)}</span>
        </div>
        <div class="ide-fail-diag">${h(e.diagnosis||e.rawMsg||"Ошибка выполнения кода.")}</div>
        ${m}
        ${b}
        ${p?`<div class="ide-fail-raw">${h(e.excType+": "+e.rawMsg)}</div>`:""}
      `}let c=t.stdout?`<div class="ide-stdout-box"><div class="ide-stdout-k">Вывод print()</div><pre>${h(t.stdout)}</pre></div>`:"";return`${f}<div class="ide-fail-card">${o}</div>${c}`}if(!a)return"";let i=String(a),s=i.match(/assert\s+(.+?)\s*==\s*([^\n,]+)/);if(s){let e=s[1].trim(),l=s[2].trim();return`
      <div class="ide-diff-grid u-mt-6">
        <div class="ide-diff-col ide-diff-col--user">
          <div class="ide-diff-k"><span>− Ваш результат</span></div>
          <code class="ide-diff-v">${h(e)}</code>
        </div>
        <div class="ide-diff-col ide-diff-col--exp">
          <div class="ide-diff-k"><span>+ Ожидалось</span></div>
          <code class="ide-diff-v">${h(l)}</code>
        </div>
      </div>
    `}return`<div class="ide-fail-card"><div class="ide-fail-diag zen-out-pre">${h(i)}</div></div>`}export{U as a,Q as b,se as c,ie as d,ae as e,Te as f,Le as g,Ee as h,Ae as i,Me as j};
