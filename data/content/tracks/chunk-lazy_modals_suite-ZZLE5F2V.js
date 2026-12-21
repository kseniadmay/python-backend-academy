import{l as _t,n as Bt}from"./chunk-chunk-HUOIJWAV.js";import{f as Lt}from"./chunk-chunk-2DQTRPOO.js";import{$ as W,$b as j,$d as At,A as y,Ac as xt,B as V,Cd as Mt,Da as b,Ed as Et,Fa as k,G as $,Ga as E,Gd as Pt,Hd as Ct,I as x,Id as It,Ka as K,Kb as _,La as G,Le as U,Me as Ot,Pa as P,Rb as B,Sa as C,Sc as J,Vb as L,Wb as H,We as Dt,Xc as wt,Yb as ot,Zb as it,a as m,ab as Z,bb as tt,bc as ct,c as X,ca as w,cb as et,cc as N,da as z,db as I,ea as M,f as h,fa as i,fb as A,ga as Y,gb as T,gc as q,ha as S,ib as f,jb as st,lb as at,lc as dt,le as Tt,mc as rt,nc as lt,oc as ut,pc as pt,qc as gt,r as d,rc as bt,re as Rt,s as v,sc as mt,t as p,tc as ft,uc as ht,va as g,vb as R,vc as vt,wb as nt,wc as yt,xc as St,yb as O,yc as kt,z as F,zb as D,zc as $t}from"./chunk-chunk-KFCNOAKD.js";function Nt(t){let s=[],o=Array.isArray(j)?j:[],n=Array.isArray(H)?H:[];return t?(o.forEach(e=>{let a=String(e.id||"").toLowerCase();if((e.title||"").toLowerCase().includes(t)||(e.desc||"").toLowerCase().includes(t)||a===t||("урок "+a).includes(t)){let c=N(e.id),r=c?c.routePrefix:"/python",l=e.skills&&e.skills.find(u=>q(u.id)<80)||e.skills&&e.skills[0];s.push({href:l?`#${r}/skill/${l.id}`:`#/lesson/${e.id}`,title:B(e.id,e.title),summary:e.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+e.id})}}),n.forEach(e=>{if((e.title||"").toLowerCase().includes(t)||(e.practiceDesc||"").toLowerCase().includes(t)||String(e.id||"").toLowerCase().includes(t)){let a=ct(e.id),c=e.routePrefix||a&&a.routePrefix||"/python";s.push({href:`#${c}/skill/${e.id}`,title:e.title,summary:e.practiceDesc||"Тема интервального повторения и практики в IDE",badge:"Тема "+e.id})}}),s.length<5&&Array.isArray(x)&&x.forEach(e=>{((e.title||"").toLowerCase().includes(t)||(e.summary||"").toLowerCase().includes(t))&&s.push({href:"#/topic/"+encodeURIComponent(e.id),title:e.title,summary:e.summary||"",badge:"Раздел"})}),s.slice(0,10)):(o.slice(0,6).forEach(e=>{let a=N(e.id),c=a?a.routePrefix:"/python",r=e.skills&&e.skills.find(l=>q(l.id)<80)||e.skills&&e.skills[0];s.push({href:r?`#${c}/skill/${r.id}`:`#/lesson/${e.id}`,title:B(e.id,e.title),summary:e.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+e.id})}),s.slice(0,10))}function qt(){let t=document.getElementById("sidebar-search-modal");if(t)return t;t=document.createElement("div"),t.id="sidebar-search-modal",t.className="search-modal-backdrop",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Быстрый поиск по курсу"),p(t,d`<div class="search-modal-card"><div class="search-modal-input-row">
        <svg class="icon s-qsh-11" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd s-qsh-10" id="sidebar-search-esc-btn">ESC</span>
      </div><div class="search-modal-results" id="sidebar-search-results"></div></div>`),document.body.appendChild(t),t.addEventListener("click",e=>{let a=e.target;(a===t||a&&a.closest?.("#sidebar-search-esc-btn"))&&Q()});let s=t.querySelector("#sidebar-search-input"),o=t.querySelector("#sidebar-search-results"),n=e=>{if(!o)return;let a=(e||"").trim().toLowerCase(),c=Nt(a);if(c.length===0){p(o,d`<div class="u-p-18 u-muted u-fs-85 u-tc">Ничего не найдено по запросу «${a}»</div>`);return}p(o,v(c.map((r,l)=>d`<a href="${r.href}" class="search-result-item" data-search-idx="${l}"><div class="s-qsh-9"><strong class="s-qsh-8">${r.title||""}</strong><span class="s-qsh-7">${r.summary||""}</span></div><span class="s-qsh-6">${r.badge}</span></a>`))),o.querySelectorAll(".search-result-item").forEach(r=>{r.addEventListener("click",()=>Q())})};return s&&s.addEventListener("input",()=>n(s.value)),t}function Jt(){let t=qt();t.classList.add("is-open");let s=t.querySelector("#sidebar-search-input");s&&(s.value="",s.dispatchEvent(new Event("input")),setTimeout(function(){s.focus()},50))}function Q(){let t=document.getElementById("sidebar-search-modal");t&&t.classList.remove("is-open")}function Ut(){let t=f(),s=st(t);return`# Контекст для продолжения работы в новом чате — Academy Python Backend

## 1. Ключевые файлы и структура проекта

- **Корневая директория проекта**: \`<PROJECT_ROOT>\`

- **Подробный файл хэндовера**: \`<PROJECT_ROOT>/HANDOVER_CONTEXT.md\` (и \`PROJECT_CONTEXT.md\`)

- **Главный интерактивный курс (Single-File SPA)**: \`<PROJECT_ROOT>/academy.html\` (собирается через \`<PROJECT_ROOT>/scripts/build.py\`)

- **Каноническая база конспектов и карточек**: \`<PROJECT_ROOT>/knowledge_base\` (\`00 · 🗺️ Карта Мастерства.md\`: 8 модулей \`00 · 💼 Карьера и HR\` + \`01 · 🐍 Python\` .. \`07 · 🚀 Инфраструктура\`; всего 246 \`К-*\`, 295 \`Ф-*\`)

## 2. Что уже реализовано и верифицировано на 100% (Все 8 модулей 00–07 + Боссы + Mock Interview + 6 Эшелонов Приоритетов!)

0. **Модуль 00 (\`00 · 💼 Карьера и HR\`) — Вшит в \`#/hr\`**:

   - **4 юнита (0.1–0.4)**, **8 навыков (800 MP)**, **8 конспектов \`К-*\` (\`К-239\`..\`К-246\`)**, **8 колод \`Ф-*\` (\`Ф-286\`..\`Ф-293\`, 96 карточек)**, 4 рубежных \`Unit Tests 0.1–0.4\`.

1. **Модуль 01 (\`01 · 🐍 Python\`) — Вычитан на диске и вшит в \`#/python\`**:

   - **9 юнитов (1.1–1.9)**, **28 навыков (2800 MP)**, **68 конспектов \`К-*\` (381 микро-шаг)**, **126 колод \`Ф-*\` (2 181 карточка)**, 9 рубежных \`Unit Tests 1.1–1.9\`, \`Course Challenge\` и \`#/python/boss\`.

2. **Модуль 02 (\`02 · 🌐 Web\`) — Вычитан на диске и вшит в \`#/web\`**:

   - **4 юнита (2.1–2.4)**, **10 навыков (1000 MP)**, **23 конспекта \`К-*\`**, **25 колод \`Ф-*\` (491 карточка)**, 4 рубежных \`Unit Tests 2.1–2.4\`, \`Course Challenge\` и \`#/web/boss\`.

3. **Модуль 03 (\`03 · ⚙️ Backend\`) — Вычитан с нуля по 8 частям и вшит в \`#/backend\`**:

   - **8 частей/юнитов (3.1–3.8)**, **24 навыка (2400 MP)**, **40 конспектов \`К-*\`**, **43 колоды \`Ф-*\` (890 карточек)**, 8 рубежных \`Unit Tests 3.1–3.8\`, \`Course Challenge\` и \`#/backend/boss\`.

4. **Модуль 04 (\`04 · ⚡ Алгоритмы\`) — Вычитан на диске и вшит в \`#/algorithms\`**:

   - **6 юнитов (4.1–4.6)**, **12 навыков (1200 MP)**, **14 конспектов \`К-*\` (\`К-110\`..\`К-123\`)**, **16 колод \`Ф-*\` (463 карточки)**, 6 рубежных \`Unit Tests 4.1–4.6\`, \`Course Challenge\` и \`#/algorithms/boss\`.

5. **Модуль 05 (\`05 · 🗄️ Базы данных\`) — Вычитан с нуля на диске и вшит в \`#/databases\`**:

   - **6 юнитов (5.1–5.6)**, **17 навыков (1700 MP)**, **32 конспекта \`К-*\` (\`К-124\`..\`К-155\`)**, **32 колоды \`Ф-*\` (927 карточек)**, 6 рубежных \`Unit Tests 5.1–5.6\`, \`Course Challenge\` и \`#/databases/boss\`.

6. **Модуль 06 (\`06 · 🏛️ Архитектура\`) — Вычитан с нуля на диске и вшит в \`#/architecture\`**:

   - **6 юнитов (6.1–6.6)**, **14 навыков (1400 MP)**, **14 конспектов \`К-*\` (\`К-156\`..\`К-169\`, 56 микро-шагов)**, **17 колод \`Ф-*\` (263 карточки)**, 6 рубежных \`Unit Tests 6.1–6.6\`, \`Course Challenge\` и \`#/architecture/boss\`.

7. **Модуль 07 (\`07 · 🚀 Инфраструктура\`) — Вычитан с нуля на диске и вшит в \`#/infra\`**:

   - **6 юнитов (7.1–7.6)**, **21 навык (2100 MP)**, **47 конспектов \`К-*\` (\`К-170\`..\`К-216\`, 188 микро-шагов)**, **45 колод \`Ф-*\` в треке (34 уникальных в Модуле 07 + 11 кросс-модульных = 1 286 карточек, включая \`Ф-020@07\` на 43 карточки)**, 6 рубежных \`Unit Tests 7.1–7.6\`, \`Course Challenge\` и \`#/infra/boss\`.

8. **Сквозная Архитектура 4 Волн Выхода на Рынок (4 Эшелона со строковыми ID · 49 юнитов) + Калибровочная Диагностика (\`#/topic/diag\`)**:

   - **🌱 \`start\` (Старт)**, **⚡ \`junior\` (Junior)**, **🚀 \`junior_plus\` (Junior+)**, **🏛️ \`middle_bigtech\` (Middle и BigTech)**.

   - Единый линейный маршрут от первого рабочего сервиса и откликов до уровня Middle и BigTech без скрытых веток.

9. **Тренажёр кода с IDE (\`practice_ide.html\` и \`#/practice\`) + Симулятор собеседования (\`#/mock\`)**:

   - **401 задача** (\`🥚 Уровень 1\` .. \`👑 Уровень 7\`) + **7 Боссов модулей (\`#/<track>/boss\`)** + **Mock Interview Simulator (\`#/mock\`: Live-Coding 20 мин + STAR)**, шимы под **Brython 3.13.0** + резервный **Pyodide 0.26.4**, 4-уровневые сократовские подсказки (Scaffold Fading).

10. **Полная Карта Навыков (\`#/map\` — 18 узлов, 64 интерактивных урока)** и анти-прокрастинационный контур («Правило 2 минут», Помодоро 15/25 мин, Дзен-режим, стрики, 50 XP/день).

## 3. Текущий прогресс ученика

- **Текущий ранг**: ${J("start").pct>=60?"🌱 Старт почти готов":"🌱 Старт подготовки"}

- **Фокус на дашборде**: Основы Python · **Этап подготовки**: ${P!==void 0?P:1}

- **Пробелов диагностики в очереди**: ${(i.diagnosticGaps||[]).length}

${wt().map(o=>{let n=J(o.id);return`- **Эшелон ${n.tier} (${n.title})**: ${n.isInDevelopment?"В разработке":`${n.curMp} / ${n.maxMp} MP (${n.pct}%)`}`}).join(`
`)}

- **Очки мастерства Карьера и HR**: ${dt()} / ${rt()} MP

- **Очки мастерства Python**: ${lt()} / ${ut()} MP

- **Очки мастерства Web**: ${pt()} / ${gt()} MP

- **Очки мастерства Backend**: ${bt()} / ${mt()} MP

- **Очки мастерства Алгоритмы**: ${ft()} / ${ht()} MP

- **Очки мастерства Базы данных**: ${vt()} / ${yt()} MP

- **Очки мастерства Архитектура**: ${St()} / ${kt()} MP

- **Очки мастерства Инфраструктура**: ${$t()} / ${xt()} MP

- **Пройдено Боссов модулей**: ${(i.passedBosses||[]).length} / 7 · **Раундов собеседования**: ${i.mockCompletedCount||0}

- **Всего XP**: ${i.xp} XP · **Стрик**: ${i.streak} дн.

- **Пройдено уроков дерева**: ${i.completedLessons.length} / ${Object.keys(W).length}

- **Изучено конспектов теории**: ${i.readNotes.length} / ${Object.keys(ot).length}

- **Пройдено колод карточек**: ${i.reviewedDecks.length} / ${Object.keys(it).length}

- **Решено задач IDE**: ${s} / 401

`}function Qt(t){let s=JSON.parse(t);if(!s||typeof s!="object"||Array.isArray(s))throw new Error("JSON должен быть объектом с данными прогресса");let o=s&&s.academyState&&typeof s.academyState=="object"?s.academyState:s;if(o&&typeof o=="object"&&(Y(Z(i,o)),z(i),at(i)),s&&s.ideStatus&&typeof s.ideStatus=="object"){let n=f(),e=tt(n,s.ideStatus),a=JSON.stringify(e);localStorage.setItem("practice-ide-status",a);try{localStorage.setItem("practice-ide-status-backup",a)}catch(c){m("views/settings_and_search",c)}A(i,e),T(i,e)}if(s&&s.ideDrafts&&typeof s.ideDrafts=="object"){let n=I(localStorage.getItem(y))||{},e=et(n,s.ideDrafts);try{localStorage.setItem(y,JSON.stringify(e))}catch(a){m("views/settings_and_search",a)}A(i,f(),e),T(i,f(),e)}if(s&&s.techInterviewState&&typeof s.techInterviewState=="object"){let n=U(),e=Dt(n,s.techInterviewState);K!==void 0&&G(e),Ot(e)}}function Xt(){let t=document.getElementById("handover-modal");t&&t.remove(),Lt(),It(),Et(),Pt(),At(),Ct();let s=Ut(),o={schemaVersion:F,exportedAt:new Date().toISOString(),academyState:i,ideStatus:f(),ideDrafts:I(localStorage.getItem(y))||{},techInterviewState:U()},n=JSON.stringify(o),e=!1;try{e=!!localStorage.getItem(V)}catch(c){m("views/settings_and_search",c)}let a=document.createElement("div");a.id="handover-modal",a.className="modal-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Контекст и резервная копия прогресса"),p(a,d`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor s-qsh-5" readonly>${s}</textarea>

      <div class="s-qsh-4">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 class="u-mb-6">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor s-qsh-3">${n}</textarea>

      <div id="handover-import-status" class="meta s-qsh-2"></div>

      <div class="s-qsh-1">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" class="u-hidden">

        ${e?d`<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>`:""}

      </div>

    </div>`),document.body.appendChild(a)}function Ft(t,s){t=t||"1.1",s=s||"python";let o=L[s]?L[s]:{routePrefix:"/python"},n="#"+(o.routePrefix?o.routePrefix.replace(/^#/,""):"python")+"/unittest/"+t;b&&(b.unitId=t,b.trackKey=s,b.started=!1,b.idx=0,b.selected=null),location.hash===n?h():location.hash=n}function Ht(){let t=X(),s="";return t.indexOf("/skill/")!==-1&&g?s=` | skill=${g.sid} tab=${g.tab} note=${g.kId||""} step=${(g.stepIdx||0)+1} chunk=${(g.chunkIdx||0)+1} deck=${g.fId||""} card=${(g.cardIdx||0)+1} task=${g.taskId||""}`:t==="/cards"&&k?s=` | deck=${k.deckId||""} card=${(k.cardIdx||0)+1}`:t==="/practice"&&E?s=` | task=${E.taskId||""}`:(t==="/diagnostic"||t==="/topic/diag")&&S&&(s=` | diagStage=${S.stage} qIdx=${(S.idx||0)+1}`),`#${t}${s}`}function Vt(){M(),Array.isArray(i.bugReports)||(i.bugReports=[]);let t=document.getElementById("bug-report-modal");t&&t.remove();let s=Ht(),o=i.bugReports.length===0?d`<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`:v(i.bugReports.slice().reverse().map((a,c)=>d`<div class="panel s-cfg-48">

          <div class="meta s-cfg-47">

            <span><b>${a.context||""}</b></span>

            <span>${a.createdAt||""}</span>

          </div>

          <div class="s-cfg-46">${a.text||""}</div>

        </div>`)),n=i.bugReports.map((a,c)=>`${c+1}. [${a.context}] (${a.createdAt}): ${a.text}`).join(`
`),e=document.createElement("div");e.id="bug-report-modal",e.className="modal-backdrop",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label","Журнал замечаний и багов"),p(e,d`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${i.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${s}</code></p>

      <textarea id="bug-report-input" class="code-editor s-cfg-45" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div class="s-cfg-44">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${i.bugReports.length>0?d`<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${i.bugReports.length})</button>`:""}

        ${i.bugReports.length>0?d`<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>`:""}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${n}</textarea>

      <div class="s-cfg-43">${o}</div>

    </div>`),document.body.appendChild(e)}function Wt(t,s,o){return d`
    <div class="settings-section"><div class="settings-section-title">🧭 Разделы платформы</div><div class="s-cfg-42"><a href="#/" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🏠 Дашборд</a>
        <a href="#/path" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🗺️ Путь</a>
        <a href="#/map" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📚 Карта модулей</a>
        <a href="#/practice" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💻 Практика IDE</a>
        <a href="#/cards" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🃏 Карточки</a>
        <a href="#/mock" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💼 Собеседование</a>
        <a href="#/docs" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📖 Справочник</a>
        <a href="#/sandbox" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🧪 Песочница</a>
      </div></div>
    <div class="settings-section"><div class="settings-section-title">🎓 Режим экрана «Путь»</div><p class="meta s-cfg-41">Выберите предпочтительный стиль отображения программы обучения:</p><div class="settings-mode-grid"><button type="button" class="settings-mode-card ${t?"active":""}" data-set-path-mode="game">
          <div class="settings-mode-card-header"><span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${t?d`<span class="settings-mode-badge">Активен</span>`:""}</div><div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div></button>
        <button type="button" class="settings-mode-card ${s?"active":""}" data-set-path-mode="pro">
          <div class="settings-mode-card-header"><span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${s?d`<span class="settings-mode-badge">Активен</span>`:""}</div><div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div></button>
      </div><div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути"><div class="path-node-style-label">Форма узлов</div><button type="button" class="path-node-style-btn ${o==="paw"?"active":""} s-cfg-40" data-set-path-node- aria-pressed="${o==="paw"}">🐾 Лапки</button><button type="button" class="path-node-style-btn ${o==="button"?"active":""} s-cfg-39" data-set-path-node- aria-pressed="${o==="button"}">◉ Кнопки</button></div>
    </div>`}function zt(){let t=(i.srsSprintFinishMode||"zen")==="zen";return d`
    <div class="settings-section u-mt-20"><div class="settings-section-title">🎨 Интерфейс и звук</div><div class="u-flex u-gap-12 u-wrap u-mt-8"><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute("data-theme")==="light"?"Пергамент (Светлая)":"Обсидиан (Тёмная)"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-lang-toggle">🌐 Язык: ${i.lang==="en"?"English (EN)":"Русский (RU)"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${i.soundEnabled?"🔊 Звук: Включён":"🔇 Звук: Выключен"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled&&window.isAcademySnowEnabled()?"❄️ Снег: Включён":"❄️ Снег: Выключен"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-action="toggle-srs-finish-mode" title="Переключить режим завершения спринта (Дзен-пауза для глаз)">${t?"🧘 Дзен-пауза: Вкл":"🧘 Дзен-пауза: Выкл"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${i.showHotkeyHints?"⌨️ Подсказки клавиш: Вкл":"⌨️ Подсказки клавиш: Выкл"}</button></div>
      <p class="meta s-cfg-38">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p></div>
    <div class="settings-section u-mt-20"><div class="settings-section-title">🃏 Интервальное повторение (SRS)</div><div class="sidebar-srs-settings s-cfg-37"><div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div><div class="u-row-sub">Передышка и осмысление после повторения карточек</div></div>
        <button type="button" class="btn btn-ghost c-toggle-chip${t?" c-toggle-chip--emerald":""}" data-action="toggle-srs-finish-mode">${t?"ВКЛ":"ВЫКЛ"}</button></div>
      <div class="sidebar-srs-settings s-cfg-36"><div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div><div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div></div>
        <button type="button" class="btn btn-ghost c-toggle-chip${i.srsIntensiveMode?" c-toggle-chip--amber":""}" data-action="toggle-srs-intensive-mode">${i.srsIntensiveMode?"ВКЛ":"ВЫКЛ"}</button></div>
    </div>`}function Yt(t){let s=[{h:0,label:"00:00 (Полночь)"},{h:2,label:"02:00"},{h:4,label:"04:00 (Anki)"},{h:5,label:"05:00"},{h:6,label:"06:00 (Утро)"}],o=`${String(t).padStart(2,"0")}:00`;return d`
    <div class="settings-section u-mt-20"><div class="settings-section-title u-row-between">
        <span class="s-cfg-35"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge s-cfg-34" id="settings-cutoff-badge">${o}</span>
      </div><p class="meta s-cfg-33">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня — это защищает стрик от сгорания при ночной учёбе.
      </p><div class="settings-cutoff-controller s-cfg-32"><div class="s-cfg-31">
          <div class="s-cfg-30"><button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button><div class="s-cfg-29"><span id="settings-cutoff-display" class="s-cfg-28">${o}</span>
              <span id="settings-cutoff-desc" class="s-cfg-27">${$(t)}</span>
            </div></div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button></div>
        <div class="u-row u-gap-10"><span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${t}" class="s-cfg-26">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div><div class="s-cfg-25" role="group" aria-label="Быстрый выбор времени смены суток">${s.map(n=>d`<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${t===n.h?"active":""}" data-set-cutoff="${n.h}">${n.label}</button>`)}</div><div id="settings-cutoff-status-info" class="s-cfg-24"><span class="u-muted">🗓 Учебный день: <strong class="u-ink">${D()}</strong></span>
          <span class="u-emerald u-fw-700">⏳ До смены дня: ${O(t)}</span>
        </div></div>
    </div>`}function Kt(){let t=Tt(),s=[{val:0,label:"Без лимита"},{val:3,label:"3 задачи"},{val:5,label:"5 задач"},{val:10,label:"10 задач"}],o=!!globalThis.location&&(location.protocol==="http:"||location.protocol==="https:"),n=!!(w.authStatus&&w.authStatus.authenticated);return d`
    <div class="settings-section u-mt-20"><div class="settings-section-title">🧪 Рубежные тесты</div><div class="u-flex u-gap-12 u-wrap u-mt-8"><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${i.utShowExplanations?"📝 Разбор после ответа: Вкл":"📝 Разбор после ответа: Выкл"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${i.utSkipStartModal?"⏭️ Открывать тест без модалки: Вкл":"⏭️ Открывать тест без модалки: Выкл"}</button></div>
      <p class="meta s-cfg-23">Стартовая модалка — окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p></div>
    <div class="settings-section s-cfg-22"><div class="settings-section-title">⏱️ Дневной лимит практического SRS</div><p class="meta s-cfg-21">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p><div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">${s.map(e=>d`<button type="button" class="settings-limit-btn ${t===e.val?"active":""}" data-set-practice-limit="${e.val}">${e.label}</button>`)}</div></div>
    <div class="settings-section u-divider-top"><div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" class="s-cfg-20">✓ Прогресс сохранён</span>
      </div><p class="meta s-cfg-19">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p><div class="s-cfg-18"><button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button><input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div></div>
    ${o?d`<div class="settings-section s-cfg-17" id="settings-auth-section"><div class="settings-section-title">🔐 Сессия</div><p class="meta u-caption-sm">${n?"Завершить текущую сессию доступа на этом устройстве.":"Войти для доступа к личному профилю и синхронизации."}</p><div class="s-cfg-16"><button type="button" class="btn btn-ghost s-cfg-15" id="settings-auth-toggle" data-auth-action="toggle">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span class="auth-btn-label">${n?"Выйти из сессии":"Войти"}</span>
          </button></div>
      </div>`:""}<div class="settings-section s-cfg-14"><div class="settings-section-title s-cfg-13"><span>🚨 Опасная зона</span></div><p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p><div class="s-cfg-12"><button type="button" class="btn btn-ghost s-cfg-11" id="settings-reset-srs-queue-btn">🔄 Обнулить очередь SRS (сохранить историю)</button><button type="button" class="btn btn-ghost s-cfg-10" id="settings-reset-btn">⚠️ Сбросить прогресс</button></div>
    </div>`}function Gt(){try{Bt(!0)}catch(l){m("views/settings_and_search",l)}M(),C(!0);let t=document.getElementById("settings-modal");t&&t.remove();let s=i.pathViewMode!=="pro",o=i.pathViewMode==="pro",n=i.pathNodeStyle==="button"?"button":"paw",e=R(),a=document.createElement("div");a.id="settings-modal",a.className="modal-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),p(a,d`<div class="modal-card settings-modal-card"><div class="s-cfg-9">
        <h2 class="s-cfg-8"><span>⚙️</span> Настройки платформы</h2><button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button></div>
      ${Wt(s,o,n)}
      ${zt()}
      ${Yt(e)}
      ${Kt()}</div>`),document.body.appendChild(a);let c=a.querySelector("#settings-reset-srs-queue-btn");c&&c.addEventListener("click",()=>{Rt(),_("click")});let r=a.querySelector("#settings-cutoff-slider");r&&(r.addEventListener("input",l=>{let u=parseInt(l.target&&l.target.value||"",10);isNaN(u)||(nt(u),jt(u,!1))}),r.addEventListener("change",l=>{let u=parseInt(l.target&&l.target.value||"",10);isNaN(u)||(_t("✓ Окончание суток: "+String(u).padStart(2,"0")+":00"),_("click"))}))}function jt(t,s){let o=Math.max(0,Math.min(23,Math.floor(Number(t)||0))),n=String(o).padStart(2,"0")+":00",e=document.getElementById("settings-cutoff-badge");e&&(e.textContent=n);let a=document.getElementById("settings-cutoff-display");a&&(a.textContent=n);let c=document.getElementById("settings-cutoff-desc");c&&(c.textContent=$(o));let r=document.getElementById("settings-cutoff-slider");r&&s!==!1&&(r.value=String(o)),document.querySelectorAll("[data-set-cutoff]").forEach(u=>{parseInt(u.getAttribute("data-set-cutoff")||"",10)===o?(u.classList.add("active"),u.style.borderColor="#f59e0b",u.style.color="#f59e0b"):(u.classList.remove("active"),u.style.borderColor="",u.style.color="")});let l=document.getElementById("settings-cutoff-status-info");l&&p(l,d`
      <span class="u-muted">
        🗓 Учебный день: <strong class="u-ink">${D()}</strong>
      </span>
      <span class="u-emerald u-fw-700">
        ⏳ До смены дня: ${O(o)}
      </span>
    `),h()}function Zt(){C(!1);let t=document.getElementById("settings-modal");t&&t.remove(),h()}function te(){let t=document.getElementById("streak-modal");t&&t.remove();let s=i.streak||0,o=s%10===1&&s%100!==11?"день":s%10>=2&&s%10<=4&&(s%100<10||s%100>=20)?"дня":"дней",n=document.createElement("div");n.id="streak-modal",n.className="modal-backdrop",n.setAttribute("role","dialog"),n.setAttribute("aria-modal","true"),p(n,d`

    <div class="modal-card streak-modal-card c-streak-modal">

      <div class="s-cfg-7">🔥</div>

      <h3 class="s-cfg-6">Ударный режим: ${s} ${o} подряд</h3>

      <p class="s-cfg-5">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div class="s-cfg-4">

        ⚡ Опыт за сутки: ${Mt()} XP (Цель: ${i.dailyGoal||50} XP)

      </div>

      <div class="s-cfg-3"><span>🌙 Окончание суток: <strong class="u-ink">${String(R()).padStart(2,"0")}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak class="s-cfg-2">
          настроить
        </button></div>

      <button type="button" class="btn btn-primary s-cfg-1" data-close-streak-modal>

        Продолжить ➔

      </button>

    </div>

  `),document.body.appendChild(n);let e=n.querySelector("[data-close-streak-modal]"),a=()=>{n.remove()};e&&(e.onclick=a),n.onclick=c=>{c.target===n&&a()}}export{Q as closeQuickSearchModal,Zt as closeSettingsModal,Ht as getCurrentBugContextString,Qt as importAndMergeBackupJsonString,Vt as openBugReportModal,Xt as openHandoverModal,Jt as openQuickSearchModal,Gt as openSettingsModal,te as openStreakModal,Ft as renderQuizModal,jt as updateCutoffInSettingsModal};
