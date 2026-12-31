import{a as K,b as X}from"./chunk-chunk-H25BCYZE.js";import{g as Z,i as H,m as J}from"./chunk-chunk-BTPVBEAO.js";import{$c as B,Ca as g,Ga as D,K as I,Ka as z,P as R,V as N,Wa as L,Yb as W,Zb as $,a as C,aa as q,ba as _,cd as j,fa as F,lb as O,m as h,n as M,od as G,qd as Y,r as y,t as P,va as w}from"./chunk-chunk-XCU4AE5T.js";function E(){let a=document.getElementById("ti-cheat-backdrop");if(a){let s=a.querySelector(".ti-cheat-float");X(s||a),a.remove()}_.tiCheatEscHandler&&(document.removeEventListener("keydown",_.tiCheatEscHandler),_.tiCheatEscHandler=null)}function A(a,s){if(!a)return"";let t=(s instanceof Function?s:l=>l)(String(a.html||"")).trim(),e=String(a.title||"").trim();return e&&!/^<h[1-5]\b/i.test(t)?`<h3 class="ide-note-step-heading zen-modal-heading">${h(e)}</h3>
${t}`:t}function U(a,s,i){let t=Array.isArray(I)?I.find(d=>d&&d.id===a):null;if(!t||!Array.isArray(t.cheatsheet)||!t.cheatsheet[s])return;let e=i&&L&&(L[Number(i)]||L[String(i)])||null,l=d=>{let f=J(d);if(Array.isArray(f)&&f.length>0)return f.filter(x=>x&&(x.html||x.title));let v=Z(d.detail||"");return[{title:d.title||"",html:v}]},p=s,o=t.cheatsheet[p],c=l(o),r=B(c,e);if(e&&!r.exact&&t.cheatsheet.length>1){let d=p,f=c,v=r;t.cheatsheet.forEach((x,k)=>{{if(k===s||!x)return;let S=l(x),T=B(S,e);(T.exact&&!v.exact||T.exact===v.exact&&T.score>v.score)&&(d=k,f=S,v=T)}}),(v.exact||r.score<=0&&v.score>0)&&(p=d,o=t.cheatsheet[p],c=f,r=v)}let m=H,b=Math.max(0,Math.min(c.length-1,r.stepIdx||0)),u=A(c[b],m),n=c.length>1?c.map((d,f)=>{let v=f===b;return`
          <div ${v?'id="ide-note-modal-focus-step" ':""}class="${v?"ide-note-focus-step ":""}c-ide-step-row${f>0?" c-ide-step-row--sep":""}">
            <div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${f+1} из ${c.length}${v?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div>
            <div class="lesson-theory">${A(d,m)}</div>
          </div>
        `}).join(""):u;V({kicker:c.length>1?`${t.shortTitle||t.title||"Техсобес"} · параграф ${p+1} · шаг ${b+1} из ${c.length}`:`${t.shortTitle||t.title||"Техсобес"} · параграф ${p+1}`,title:o.title||"Конспект параграфа",excerptHtml:u,fullHtml:n,hasMore:c.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",focusStepSelector:"#ide-note-modal-focus-step"})}function ee(a,s,i){let t=s.querySelector("[data-ti-cheat-pin]"),e=s.querySelector("[data-ti-cheat-close]"),l=s.querySelector(".ti-cheat-float__header");t.addEventListener("click",u=>{u.stopPropagation(),i.pinned=!i.pinned,a.classList.toggle("is-pinned",i.pinned),s.classList.toggle("is-pinned",i.pinned),t.classList.toggle("is-active",i.pinned);let n=i.pinned?"Открепить окно":"Закрепить поверх редактора";t.title=n,t.setAttribute("aria-label",n),t.setAttribute("aria-pressed",i.pinned?"true":"false")}),e.addEventListener("click",u=>{u.stopPropagation(),E()}),a.addEventListener("click",u=>{u.target===a&&!i.pinned&&E()}),_.tiCheatEscHandler=u=>{u.key==="Escape"&&!i.pinned&&E()},document.addEventListener("keydown",_.tiCheatEscHandler);let p=!1,o=0,c=0,r=0,m=0;l.addEventListener("pointerdown",u=>{if(u.target?.closest("button"))return;p=!0;let n=s.getBoundingClientRect();o=u.clientX,c=u.clientY,r=n.left,m=n.top,l.setPointerCapture&&l.setPointerCapture(u.pointerId)}),l.addEventListener("pointermove",u=>{if(!p)return;let n=s.offsetWidth||320,d=Math.max(8,(window.innerWidth||1280)-Math.min(n,120)),f=Math.max(8,(window.innerHeight||800)-56),v=Math.max(8-n+120,Math.min(d,r+(u.clientX-o))),x=Math.max(8,Math.min(f,m+(u.clientY-c)));s.style.left=v+"px",s.style.top=x+"px",i.left=v,i.top=x});let b=()=>{p=!1};l.addEventListener("pointerup",b),l.addEventListener("pointercancel",b)}function V(a){let s=a||{};E();let i=_.tiCheatFloatState||(_.tiCheatFloatState={pinned:!1,left:null,top:null}),t=!!(s.hasMore&&s.excerptHtml),e=document.createElement("div");e.id="ti-cheat-backdrop",e.className="ti-cheat-backdrop"+(i.pinned?" is-pinned":"");let l=document.createElement("div");l.className="ti-cheat-float"+(i.pinned?" is-pinned":""),l.setAttribute("role","dialog"),l.setAttribute("aria-label",s.title||"Конспект параграфа");let p=s.excerptPillText||"Нужный параграф для решения",o=s.expandLabel||"Показать весь конспект",c=s.collapseLabel||"Свернуть до нужного параграфа",r=t?y`<div class="ide-note-excerpt-pill">${p}</div><div data-ti-cheat-view="excerpt">${M(s.excerptHtml)}</div><div data-ti-cheat-view="full" class="u-hidden">${M(s.fullHtml)}</div><button type="button" class="ide-note-expand-btn" data-ti-cheat-toggle-full="1"><span>${o}</span><span>▾</span></button>`:M(s.fullHtml||"");P(l,y`<div class="ti-cheat-float__header" title="Потяните, чтобы переместить окно">
      <div class="ti-cheat-float__title-wrap">
        <div class="ti-cheat-float__kicker">${s.kicker||"Конспект"}</div>
        <div class="ti-cheat-float__title">${s.title||""}</div>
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
    <div class="ti-cheat-float__body lesson-theory">${s.headerExtraHtml?M(s.headerExtraHtml):""}${r}</div>`),e.appendChild(l),document.body.appendChild(e);let m=l.querySelector("[data-ti-cheat-toggle-full]");if(m){let d=!1;m.setAttribute("data-expanded","0"),m.addEventListener("click",f=>{f.stopPropagation(),d=!d,m.setAttribute("data-expanded",d?"1":"0");let v=l.querySelector('[data-ti-cheat-view="excerpt"]'),x=l.querySelector('[data-ti-cheat-view="full"]'),k=l.querySelector(".ide-note-excerpt-pill");if(v&&v.classList.toggle("u-hidden",d),x&&x.classList.toggle("u-hidden",!d),k&&k.classList.toggle("u-hidden",d),P(m,d?y`<span>${c}</span><span>▴</span>`:y`<span>${o}</span><span>▾</span>`),d&&s.focusStepSelector){let S=l.querySelector(s.focusStepSelector);if(S&&S.scrollIntoView)try{S.scrollIntoView({behavior:"smooth",block:"start"})}catch(T){C("ui/zen_ide",T)}}})}let b=window.innerWidth||1280,u=window.innerHeight||800,n=l.getBoundingClientRect();l.style.left=(typeof i.left=="number"?Math.max(8,Math.min(b-n.width-8,i.left)):Math.max(12,Math.round(b-n.width-24)))+"px",l.style.top=(typeof i.top=="number"?Math.max(8,Math.min(u-80,i.top)):Math.max(16,Math.round((u-n.height)*.18)))+"px",ee(e,l,i),K(l)}function te(a,s,i){let t=document.querySelector("#ti-cheat-backdrop .ti-cheat-float");if(!t)return;let e=t.querySelectorAll("[data-note-ref-tab]"),l=t.querySelectorAll("[data-note-ref-panel]"),p=t.querySelectorAll('.ide-note-excerpt-pill:not(.ide-note-ref-panel .ide-note-excerpt-pill), [data-ti-cheat-view="excerpt"], [data-ti-cheat-view="full"], [data-ti-cheat-toggle-full]'),o=t.querySelector("[data-boost-note-cards]");e.forEach(c=>{c.addEventListener("click",r=>{r.stopPropagation();let m=c.getAttribute("data-note-ref-tab");if(e.forEach(n=>{n.classList.toggle("is-active",n===c)}),m==="primary"){l.forEach(f=>{f.classList.add("u-hidden")});let n=t.querySelector("[data-ti-cheat-toggle-full]"),d=!!(n&&n.getAttribute("data-expanded")==="1");p.forEach(f=>{let v=f.getAttribute("data-ti-cheat-view");v==="full"?f.classList.toggle("u-hidden",!d):v==="excerpt"||f.classList.contains("ide-note-excerpt-pill")?f.classList.toggle("u-hidden",d):f.classList.remove("u-hidden")}),o&&(o.setAttribute("data-boost-note-cards",s),o.setAttribute("data-boost-task-id",String(i||"")),o.removeAttribute("data-boost-note-step"),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS");return}let b=Number(m);p.forEach(n=>{n.classList.add("u-hidden")}),l.forEach(n=>{n.classList.toggle("u-hidden",Number(n.getAttribute("data-note-ref-panel"))!==b)});let u=a[b];u&&(j(i,u.noteId,u.stepIndex),o&&(o.setAttribute("data-boost-note-cards",u.noteId),o.setAttribute("data-boost-task-id",""),o.setAttribute("data-boost-note-step",String(Number.isInteger(u.stepIndex)&&u.stepIndex>=0?u.stepIndex:0)),o.disabled=!1,o.textContent="🃏 Поднять 3 карточки в SRS"))})})}function Q(a,s){let i=$[a]||null;if(!i)return;if(i._stub&&"fetch"in globalThis){let n=G(a);if(n){Y(n).then(d=>{d&&Q(a,s)});return}}z&&z.subView==="lesson"||(g&&g.active?g.usedHelp=!0:w&&w.tab==="code"?w.usedHelp=!0:D&&(D.usedHelp=!0));let e=null;s&&(e=L[Number(s)]||L[String(s)]||null,!e&&Array.isArray(R)&&(e=R.find(n=>String(n.id)===String(s))||null),!e&&N&&(e=Object.values(N).find(n=>n&&String(n.id)===String(s))||null));let l=Array.isArray(i.steps)?i.steps:[],p=B(l,e,{noteId:a}),o=Math.max(0,Math.min(Math.max(0,l.length-1),e&&p&&p.exact&&p.stepIdx||0)),c=l[o]?A(l[o],H):"",r=l.map((n,d)=>{let f=d===o;return`<div ${f?'id="ide-note-modal-focus-step" ':""}class="${f?"ide-note-focus-step ":""}c-ide-step-row${d>0?" c-ide-step-row--sep":""}"><div class="u-fs-78 u-muted u-mb-4 u-fw-700">Шаг ${d+1} из ${l.length}${f?'<span class="ide-note-focus-badge">Нужный параграф</span>':""}</div><div class="lesson-theory">${A(n,H)}</div></div>`}).join(""),m=`
    <div class="zen-modal-toolbar">
      <span class="zen-modal-hint">Закрепить теорию перед попыткой?</span>
      <button type="button" class="btn btn-ghost zen-modal-mini-btn" data-boost-note-cards="${h(a)}" data-boost-task-id="${h(String(s||""))}">🃏 Поднять 3 карточки в SRS</button>
    </div>`,b=e&&Array.isArray(e.noteRefs)?e.noteRefs.filter(n=>n&&n.noteId&&$[n.noteId]&&Array.isArray($[n.noteId].steps)&&$[n.noteId].steps[n.stepIndex]):[],u="";if(b.length>0){let n=['<button type="button" class="ide-note-ref-tab is-active" data-note-ref-tab="primary">1. Основной конспект</button>'];b.forEach((f,v)=>{n.push(`<button type="button" class="ide-note-ref-tab" data-note-ref-tab="${v}">${v+2}. ${h(f.label||$[f.noteId].title||f.noteId)}</button>`)});let d=b.map((f,v)=>{let x=$[f.noteId];return`<div class="ide-note-ref-panel u-hidden" data-note-ref-panel="${v}"><div class="ide-note-excerpt-pill">${h(x.title||f.noteId)} · Шаг ${f.stepIndex+1}</div><div class="lesson-theory">${A(x.steps[f.stepIndex],H)}</div></div>`}).join("");u=`<div class="ide-note-ref-tabs" role="tablist">${n.join("")}</div>${d}`}V({kicker:l.length>1?`Конспект темы · Параграф ${o+1} из ${l.length}`:"Конспект темы",title:i.title||"Конспект",excerptHtml:c,fullHtml:r,hasMore:l.length>1,excerptPillText:"Нужный параграф для решения",expandLabel:"Показать весь конспект",collapseLabel:"Свернуть до нужного параграфа",headerExtraHtml:u+m,focusStepSelector:"#ide-note-modal-focus-step"}),b.length>0&&te(b,a,s)}function se(){E();let a=document.getElementById("ide-note-modal");a&&a.remove()}function ie(a,s,i){let t=Array.isArray(a)?a:[],e=t[s];return e?(g.queue=t,g.idx=s,g.active=!0,g._activeDomain=i||g.domain||"all",g.codeDraft=O(e.id,e.initialCode),g.runStatus=null,g.runOutput="",g.hintLevel=0,g.failedAttempts=0,g.usedHelp=!1,g.lastSrsResult=null,!0):(g.active=!1,g.queue=[],g.idx=0,g._activeDomain=i||g.domain||"all",!1)}function ae(a,s){if(!a||!Array.isArray(a.examples)||a.examples.length===0||/io-flow-block/i.test(String(s||"")))return"";let i=a.examples.slice(0,3).map(t=>{let e=String(t.setup||"").trim(),l=String(t.input!==void 0?t.input:t.in!==void 0?t.in:"").trim(),p=String(t.output!==void 0?t.output:t.out!==void 0?t.out:"").trim(),o=String(t.note||"").trim();if(!l&&!p)return"";let c=t.kind==="sql"?"Запрос":t.kind==="var"?"Проверка":"Вызов",r=t.kind==="error"?"Ошибка":"Результат";return`
      <div class="task-io-item">
        ${o?`<div class="task-io-note">${h(o)}</div>`:""}
        ${e?`<div class="task-io-line task-io-setup"><span class="task-io-tag">Дано</span><code>${h(e)}</code></div>`:""}
        ${l?`<div class="task-io-line task-io-in"><span class="task-io-tag">${c}</span><code>${h(l)}</code></div>`:""}
        ${p?`<div class="task-io-line task-io-out"><span class="task-io-tag">${r}</span><code>${h(p)}</code></div>`:""}
      </div>`}).filter(Boolean).join("");return i?`
    <div class="task-io-examples" role="region" aria-label="Примеры входа и выхода">
      <div class="task-io-header">Примеры входа и выхода</div>
      <div class="task-io-list">${i}</div>
    </div>`:""}function Te(a,s,i,t,e){let l=String(s||""),p=Math.max(1,l.split(`
`).length),o=[];for(let n=1;n<=p;n++)o.push(n);let c=typeof i=="number"?i:parseInt(String(i||"").replace(/\D+/g,""),10)||200,r=[];Array.isArray(t)&&t.length>0&&t.forEach(n=>{n&&typeof n=="string"&&r.push({label:n,val:n,isSpecial:!0})}),[{label:"Tab ⇥",val:"    "},{label:":",val:":"},{label:"_",val:"_"},{label:"( )",val:"()"},{label:"[ ]",val:"[]"},{label:"{ }",val:"{}"},{label:"def",val:"def "},{label:"return",val:"return "},{label:"self.",val:"self."},{label:"in",val:"in "},{label:"==",val:" == "},{label:"->",val:" -> "}].forEach(n=>{r.some(d=>d.val===n.val)||r.push(n)});let b=r.map(n=>y`<button type="button" class="py-key-btn py-acc-btn ${n.isSpecial?"py-acc-btn--special":""}" data-insert-token="${n.val}" data-target-editor="${a}">${n.label}</button>`),u=e?"":y`<div class="py-accessory-bar" role="toolbar" aria-label="Быстрый ввод символов Python">${b}</div>`;return y`

    <div class="py-editor-shell ${e?"py-editor-shell--clean":""}" data-editor-shell="${a}">

      ${u}

      <div class="editor-with-gutter code-editor-shell">

        <div class="line-numbers-gutter" id="${a}-gutter" aria-hidden="true">${o.join(`
`)}</div>

        <textarea id="${a}" class="code-editor" spellcheck="false" style="min-height:${c}px;">${l}</textarea>

      </div>

    </div>`}function Le(a){if(!a)return"";let s=!!(a.wasAlreadyRead||F.readNotes&&F.readNotes.includes(a.kid)),i="",t=$[a.kid]||{},l=(t&&t.title||a.kid||"Тема").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim(),p=null;try{let c=w&&w.sid?W[w.sid]:null;if(c&&c.kIds){let r=c.kIds.indexOf(a.kid);r>=0&&r+1<c.kIds.length&&(p=c.kIds[r+1])}}catch(c){C("ui/zen_ide",c)}let o=p?`

    <button type="button" class="btn-glass-emerald btn-lg zen-done-cta" data-py-select-k="${p}" data-dismiss-celebration>📖 Продолжить чтение конспектов ➔</button>

    <button type="button" class="btn btn-ghost u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Перейти к карточкам</button>

  `:`

    <button type="button" class="btn-glass-emerald btn-lg u-w-full u-mw-380 u-justify-center" data-py-tab="cards" data-dismiss-celebration>🃏 Закрепить на карточках ➔</button>

  `;return`

    <div class="celebration-modal-overlay c-cel-modal-overlay" role="dialog" aria-modal="true" aria-label="Конспект закреплён">
      <div class="sprint-finish-card c-sprint-finish-card">

        <div class="sprint-finish-orb zen-done-emoji">✨</div>

        <div class="cocoon-focus-eyebrow u-mb-6">Конспект закреплён${i}</div>

        <h2 class="zen-done-title">«${h(l)}» ${s?"повторён":"усвоен"}!</h2>

        <p class="meta zen-done-desc">Отличный темп! Закрепи изученное или переходи к следующей теме:</p>

        <div class="zen-done-center">

          ${o}

        </div>

      </div>

    </div>`}function Ee(a,s,i,t){if(i&&i.html){let p=i.html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/i);if(p&&p[1]){let o=p[1].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim(),c=o.split(`
`);if(c.length>=1&&c.length<=15&&!/^(SELECT|INSERT|docker|git)/i.test(c[0]))return o}}if(/1\.1\.[1-4]|К-00[1-4]/.test(String(s)+" "+String(a))){if(t===0||t===1)return`# Быстрый эксперимент со списками (Шаг ${t+1})
items = [1, 2, 3, 4, 5]
items.append(6)
print("Список:", items, "Срез:", items[1:4])`;if(t===2)return`# Быстрый эксперимент со словарем (Шаг 3)
user = {"id": 42, "role": "admin"}
print("Ключи:", list(user.keys()), "Значения:", list(user.values()))`;if(t===3)return`# Быстрый эксперимент с множеством (Шаг 4)
a = {1, 2, 3}
b = {3, 4, 5}
print("Пересечение:", a & b, "Объединение:", a | b)`}let e=$[a]&&$[a].title?$[a].title.replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return`# Проверь идею из конспекта ${e?`«${e}»`:"теории"} (Шаг ${t+1})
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
    </div>`}function le(a){let s=[];return a&&(a.includes("[::-1]")&&s.push("[::-1]"),(a.match(/\[[^\]]+\]/g)||[]).forEach(i=>{i.length<=16&&!i.includes(",")&&!s.includes(i)&&s.push(i)}),(a.match(/\.[a-zA-Z_][a-zA-Z0-9_]*\(\)/g)||[]).forEach(i=>{s.includes(i)||s.push(i)})),s.length===0&&s.push("[::-1]","original","reversed()","list()"),Array.from(new Set(s)).slice(0,5)}function Ae(a){if(!a)return{ioCard:"",quickTokens:[]};let s=ae(a,String(a.desc||""));if(s)return{ioCard:s,quickTokens:[],sliceVisual:""};let i="",t="",e=String(a.desc||""),l=String(a.solution||""),p=l.match(/print\([^)]+\)\s*#\s*([^\n]+)/),o=l.match(/#\s*(?:Результат|Вывод|Output|Реверс|Пример|Expected|Ожидание)?\s*[:=-]?\s*([[{"'\d].*)$/m);p&&p[1]?t=p[1].trim():o&&o[1]&&(t=o[1].trim());let c=l.match(/(?:original|numbers|nums|items|data|lst|s|text|a|b|val)\s*=\s*([[{"'\d].*?)(?:\n|$)/);c&&c[1]&&(i=c[1].trim().replace(/#.*$/,"").trim()),!i&&!t&&(/реверс|срез|\[::-1\]/i.test(a.title+" "+e)?(i="[1, 2, 3, 4, 5]",t="[5, 4, 3, 2, 1]"):/join|inner join/i.test(a.title)&&(i="users JOIN orders",t="id, name, order_id"));let r="",m="";return(i||t)&&((/реверс|\[::-1\]|reverse/i.test(a.title+" "+e)||l&&l.includes("[::-1]"))&&(m=ne()),r=i&&t?`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Поток данных (I/O Flow)</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">Вход</span><span class="df-val input-val">${h(i)}</span></div><div class="df-arrow">➔</div><div class="df-box"><span class="df-label">Ожидание (результат)</span><span class="df-val">${h(t)}</span></div></div></div>${m}`:`<div class="dataflow-card"><div class="dataflow-header"><span>⚡ Контракт задачи</span></div><div class="dataflow-stream"><div class="df-box"><span class="df-label">${i?"Входные данные":"Ожидаемый результат"}</span><span class="df-val">${h(i||t)}</span></div></div></div>${m}`),{ioCard:r,quickTokens:le(l),sliceVisual:m}}function Me(a){let s=(q.ideRunReportsByOutput&&a?q.ideRunReportsByOutput[String(a).trim()]:null)||null;if(s&&s.error){let e=s.error,l=Array.isArray(s.cases)?s.cases.filter(r=>r&&r.status==="pass"):[],p=l.length>0?`<div class="ide-case-list">${l.slice(0,4).map(r=>{let m=r.op==="bool"?"":`<span class="ide-case-arrow">→</span><span class="ide-case-val">${h(r.actual||r.expected||"")}</span>`;return`<div class="ide-case-row ide-case-row--pass"><span class="ide-case-ico">✓</span><span><span class="ide-case-expr">${h(r.expr||"Проверка")}</span>${m}</span></div>`}).join("")}</div>`:"",o="";if(e.phase==="assert"){let r=!!e.structural,m=e.diagnosis||e.rawMsg||"Результат не совпал с ожидаемым.",b=!r&&e.expr?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">Проверка:</span>${h(e.expr)}</div>`:"",u="";if(!r&&e.op&&e.op!=="bool"){let n=e.actualType&&e.expectedType&&e.actualType!==e.expectedType&&!(e.op==="in"||e.op==="not in"),d=(e.op==="in"||e.op==="not in","− Ваш результат"),f=e.op==="in"?"+ Должно содержать":e.op==="not in"?"+ Не должно содержать":"+ Ожидалось",v=e.op==="in"||e.op==="not in"?e.expected||"":e.actual||"",x=e.op==="in"||e.op==="not in"?e.actual||"":e.expected||"",k=n?`<span class="ide-diff-type">${h(e.actualType)}</span>`:"",S=n?`<span class="ide-diff-type">${h(e.expectedType)}</span>`:"";u=`
          <div class="ide-diff-grid">
            <div class="ide-diff-col ide-diff-col--user">
              <div class="ide-diff-k"><span>${d}</span>${k}</div>
              <code class="ide-diff-v">${h(v)}</code>
            </div>
            <div class="ide-diff-col ide-diff-col--exp">
              <div class="ide-diff-k"><span>${f}</span>${S}</div>
              <code class="ide-diff-v">${h(x)}</code>
            </div>
          </div>`}o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${r?"Структура решения":"Тест не пройден"}</span>
        </div>
        <div class="ide-fail-diag">${h(m)}</div>
        ${b}
        ${u}
      `}else{let r=e.lineno?` · строка ${e.lineno}`:"",m=e.testLine?`<div class="ide-fail-ctx"><span class="ide-fail-ctx-label">При проверке:</span>${h(e.testLine)}</div>`:"",b="";if(e.codeLine){let n=e.lineno?`${String(e.lineno).padStart(2," ")} | `:"   | ",d="";e.col&&e.col>0&&(d=`
`+" ".repeat(n.length+Math.max(0,e.col-1))+"^"),b=`<pre class="ide-fail-code">${h(n+e.codeLine+d)}</pre>`}let u=e.rawMsg&&e.rawMsg!==e.diagnosis&&!String(e.diagnosis||"").includes(e.rawMsg);o=`
        <div class="ide-fail-head">
          <span class="ide-fail-badge">${h((e.excType||"Ошибка")+r)}</span>
        </div>
        <div class="ide-fail-diag">${h(e.diagnosis||e.rawMsg||"Ошибка выполнения кода.")}</div>
        ${m}
        ${b}
        ${u?`<div class="ide-fail-raw">${h(e.excType+": "+e.rawMsg)}</div>`:""}
      `}let c=s.stdout?`<div class="ide-stdout-box"><div class="ide-stdout-k">Вывод print()</div><pre>${h(s.stdout)}</pre></div>`:"";return`${p}<div class="ide-fail-card">${o}</div>${c}`}if(!a)return"";let i=String(a),t=i.match(/assert\s+(.+?)\s*==\s*([^\n,]+)/);if(t){let e=t[1].trim(),l=t[2].trim();return`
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
