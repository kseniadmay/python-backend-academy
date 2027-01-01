import{b as Lt}from"./chunk-chunk-IV3N46MB.js";import{l as Dt}from"./chunk-chunk-KQAFAYCJ.js";import{a as b,b as y}from"./chunk-chunk-CQB645ZQ.js";import{b as Bt}from"./chunk-chunk-JWYF5W7A.js";import{$ as X,$b as ht,$d as Tt,A as $,Ab as _,B as V,Bc as wt,Cb as ot,Da as G,Db as nt,Ea as Z,Ee as Ot,Fa as tt,Fb as H,G as x,Ga as I,Hb as it,I as M,Ia as C,Ib as N,Id as Ct,Ja as A,Ma as v,Mb as j,Na as et,Pa as st,Rb as ct,Sb as rt,Tb as dt,Ub as lt,Vb as ut,Vd as At,Wb as pt,Xb as gt,Yb as mt,Za as T,Zb as bt,_a as at,_b as ft,a as f,ab as R,ac as vt,bb as O,bc as yt,c as Q,ca as W,cc as St,dc as kt,ea as z,ec as $t,f as S,fa as E,ga as i,gd as xt,ha as Y,ia as p,id as Mt,kd as Et,ld as Pt,ma as m,mb as D,md as It,oa as w,pa as P,s as r,t as k,tb as L,te as U,u as g,ua as h,ue as Rt,wc as q,z as K,zb as B}from"./chunk-chunk-XON2P5F4.js";function Nt(e){let s=[],n=Array.isArray(H)?H:[],a=[],o=new Set;return n.forEach(t=>{Array.isArray(t?.skills)&&t.skills.forEach(c=>{c?.id&&!o.has(c.id)&&(o.add(c.id),a.push(c))})}),Array.isArray(_)&&_.forEach(t=>{t?.id&&!o.has(t.id)&&(o.add(t.id),a.push(t))}),e?(n.forEach(t=>{let c=String(t.id||"").toLowerCase();if((t.title||"").toLowerCase().includes(e)||(t.desc||"").toLowerCase().includes(e)||c===e||("урок "+c).includes(e)){let d=N(t.id),u=d?d.routePrefix:"/python",l=t.skills?.find(F=>j(F.id)<80)||t.skills?.[0];s.push({href:l?`#${u}/skill/${l.id}`:`#/lesson/${t.id}`,title:L(t.id,t.title),summary:t.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+t.id})}}),a.forEach(t=>{if((t.title||"").toLowerCase().includes(e)||(t.practiceDesc||"").toLowerCase().includes(e)||String(t.id||"").toLowerCase().includes(e)){let c=it(t.id),d=t.routePrefix||c?.routePrefix||"/python";s.push({href:`#${d}/skill/${t.id}`,title:t.title,summary:t.practiceDesc||"Тема интервального повторения и практики в IDE",badge:"Тема "+t.id})}}),s.length<5&&Array.isArray(M)&&M.forEach(t=>{((t.title||"").toLowerCase().includes(e)||(t.summary||"").toLowerCase().includes(e))&&s.push({href:"#/topic/"+encodeURIComponent(t.id),title:t.title,summary:t.summary||"",badge:"Раздел"})}),s.slice(0,10)):(n.slice(0,6).forEach(t=>{let c=N(t.id),d=c?c.routePrefix:"/python",u=t.skills?.find(l=>j(l.id)<80)||t.skills?.[0];s.push({href:u?`#${d}/skill/${u.id}`:`#/lesson/${t.id}`,title:L(t.id,t.title),summary:t.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+t.id})}),s.slice(0,10))}function jt(){let e=document.getElementById("sidebar-search-modal");if(e)return e;e=document.createElement("div"),e.id="sidebar-search-modal",e.className="search-modal-backdrop",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label","Быстрый поиск по курсу"),g(e,r`<div class="search-modal-card">
      <div class="search-modal-input-row">
        <svg class="icon qsh-search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd qsh-kbd-chip" id="sidebar-search-esc-btn">ESC</span>
      </div>
      <div class="search-modal-results" id="sidebar-search-results"></div>
    </div>`),document.body.appendChild(e),e.addEventListener("click",o=>{let t=o.target;(t===e||t?.closest?.("#sidebar-search-esc-btn"))&&J()});let s=e.querySelector("#sidebar-search-input"),n=e.querySelector("#sidebar-search-results"),a=o=>{if(!n)return;let t=(o||"").trim().toLowerCase(),c=Nt(t);if(c.length===0){g(n,r`<div class="u-p-18 u-muted u-fs-85 u-tc">Ничего не найдено по запросу «${t}»</div>`);return}g(n,k(c.map((d,u)=>r`<a href="${d.href}" class="search-result-item" data-search-idx="${u}"><div class="qsh-item-col"><strong class="qsh-item-title">${d.title||""}</strong><span class="qsh-item-sub">${d.summary||""}</span></div><span class="qsh-item-meta">${d.badge}</span></a>`))),n.querySelectorAll(".search-result-item").forEach(d=>{d.addEventListener("click",()=>J())})};return s&&s.addEventListener("input",()=>a(s.value||"")),e}function qt(){let e=jt();e.classList.add("is-open");let s=e.querySelector("#sidebar-search-input");s&&(s.value="",s.dispatchEvent(new Event("input"))),b(e,{initialFocusEl:s}),s&&setTimeout(function(){e.classList.contains("is-open")&&s.focus({preventScroll:!0})},50)}function J(){let e=document.getElementById("sidebar-search-modal");e&&(e.classList.remove("is-open"),y(e))}function Ut(){let e=v(),s=et(e);return`# Контекст для продолжения работы в новом чате – Academy Python Backend

## 1. Ключевые файлы и структура проекта

- **Корневая директория проекта**: \`<PROJECT_ROOT>\`

- **Подробный файл хэндовера**: \`<PROJECT_ROOT>/HANDOVER_CONTEXT.md\` (и \`PROJECT_CONTEXT.md\`)

- **Главный интерактивный курс (Single-File SPA)**: \`<PROJECT_ROOT>/academy.html\` (собирается через \`<PROJECT_ROOT>/scripts/build.py\`)

- **Каноническая база конспектов и карточек**: \`<PROJECT_ROOT>/knowledge_base\` (\`00 · 🗺️ Карта Мастерства.md\`: 8 модулей \`00 · 💼 Карьера и HR\` + \`01 · 🐍 Python\` .. \`07 · 🚀 Инфраструктура\`; всего 246 \`К-*\`, 295 \`Ф-*\`)

## 2. Что уже реализовано и верифицировано на 100% (Все 8 модулей 00–07 + Боссы + Mock Interview + 6 Эшелонов Приоритетов!)

0. **Модуль 00 (\`00 · 💼 Карьера и HR\`) – Вшит в \`#/hr\`**:

   - **4 юнита (0.1–0.4)**, **8 навыков (800 MP)**, **8 конспектов \`К-*\` (\`К-239\`..\`К-246\`)**, **8 колод \`Ф-*\` (\`Ф-286\`..\`Ф-293\`, 96 карточек)**, 4 рубежных \`Unit Tests 0.1–0.4\`.

1. **Модуль 01 (\`01 · 🐍 Python\`) – Вычитан на диске и вшит в \`#/python\`**:

   - **9 юнитов (1.1–1.9)**, **28 навыков (2800 MP)**, **68 конспектов \`К-*\` (381 микро-шаг)**, **126 колод \`Ф-*\` (2 181 карточка)**, 9 рубежных \`Unit Tests 1.1–1.9\`, \`Course Challenge\` и \`#/python/boss\`.

2. **Модуль 02 (\`02 · 🌐 Web\`) – Вычитан на диске и вшит в \`#/web\`**:

   - **4 юнита (2.1–2.4)**, **10 навыков (1000 MP)**, **23 конспекта \`К-*\`**, **25 колод \`Ф-*\` (491 карточка)**, 4 рубежных \`Unit Tests 2.1–2.4\`, \`Course Challenge\` и \`#/web/boss\`.

3. **Модуль 03 (\`03 · ⚙️ Backend\`) – Вычитан с нуля по 8 частям и вшит в \`#/backend\`**:

   - **8 частей/юнитов (3.1–3.8)**, **24 навыка (2400 MP)**, **40 конспектов \`К-*\`**, **43 колоды \`Ф-*\` (890 карточек)**, 8 рубежных \`Unit Tests 3.1–3.8\`, \`Course Challenge\` и \`#/backend/boss\`.

4. **Модуль 04 (\`04 · ⚡ Алгоритмы\`) – Вычитан на диске и вшит в \`#/algorithms\`**:

   - **6 юнитов (4.1–4.6)**, **12 навыков (1200 MP)**, **14 конспектов \`К-*\` (\`К-110\`..\`К-123\`)**, **16 колод \`Ф-*\` (463 карточки)**, 6 рубежных \`Unit Tests 4.1–4.6\`, \`Course Challenge\` и \`#/algorithms/boss\`.

5. **Модуль 05 (\`05 · 🗄️ Базы данных\`) – Вычитан с нуля на диске и вшит в \`#/databases\`**:

   - **6 юнитов (5.1–5.6)**, **17 навыков (1700 MP)**, **32 конспекта \`К-*\` (\`К-124\`..\`К-155\`)**, **32 колоды \`Ф-*\` (927 карточек)**, 6 рубежных \`Unit Tests 5.1–5.6\`, \`Course Challenge\` и \`#/databases/boss\`.

6. **Модуль 06 (\`06 · 🏛️ Архитектура\`) – Вычитан с нуля на диске и вшит в \`#/architecture\`**:

   - **6 юнитов (6.1–6.6)**, **14 навыков (1400 MP)**, **14 конспектов \`К-*\` (\`К-156\`..\`К-169\`, 56 микро-шагов)**, **17 колод \`Ф-*\` (263 карточки)**, 6 рубежных \`Unit Tests 6.1–6.6\`, \`Course Challenge\` и \`#/architecture/boss\`.

7. **Модуль 07 (\`07 · 🚀 Инфраструктура\`) – Вычитан с нуля на диске и вшит в \`#/infra\`**:

   - **6 юнитов (7.1–7.6)**, **21 навык (2100 MP)**, **47 конспектов \`К-*\` (\`К-170\`..\`К-216\`, 188 микро-шагов)**, **45 колод \`Ф-*\` в треке (34 уникальных в Модуле 07 + 11 кросс-модульных = 1 286 карточек, включая \`Ф-020@07\` на 43 карточки)**, 6 рубежных \`Unit Tests 7.1–7.6\`, \`Course Challenge\` и \`#/infra/boss\`.

8. **Сквозная Архитектура 4 Волн Выхода на Рынок (4 Эшелона со строковыми ID · 49 юнитов) + Калибровочная Диагностика (\`#/topic/diag\`)**:

   - **🌱 \`start\` (Старт)**, **⚡ \`junior\` (Junior)**, **🚀 \`junior_plus\` (Junior+)**, **🏛️ \`middle_bigtech\` (Middle и BigTech)**.

   - Единый линейный маршрут от первого рабочего сервиса и откликов до уровня Middle и BigTech без скрытых веток.

9. **Тренажёр кода с IDE (\`#/practice\`) + Симулятор собеседования (\`#/mock\`)**:

   - **401 задача** (\`🥚 Уровень 1\` .. \`👑 Уровень 7\`) + **7 Боссов модулей (\`#/<track>/boss\`)** + **Mock Interview Simulator (\`#/mock\`: Live-Coding 20 мин + STAR)**, шимы под **Brython 3.13.0** + резервный **Pyodide 0.26.4**, 4-уровневые сократовские подсказки (Scaffold Fading).

10. **Полная Карта Навыков (\`#/map\` – 18 узлов, 64 интерактивных урока)** и анти-прокрастинационный контур («Правило 2 минут», Помодоро 15/25 мин, Дзен-режим, стрики, 50 XP/день).

## 3. Текущий прогресс ученика

- **Текущий ранг**: ${q("start").pct>=60?"🌱 Старт почти готов":"🌱 Старт подготовки"}

- **Фокус на дашборде**: Основы Python · **Этап подготовки**: ${h.dashStage!==void 0?h.dashStage:1}

- **Пробелов диагностики в очереди**: ${(i.diagnosticGaps||[]).length}

${wt().map(n=>{let a=q(n.id);return`- **Эшелон ${a.tier} (${a.title})**: ${a.isInDevelopment?"В разработке":`${a.curMp} / ${a.maxMp} MP (${a.pct}%)`}`}).join(`
`)}

- **Очки мастерства Карьера и HR**: ${ct()} / ${rt()} MP

- **Очки мастерства Python**: ${dt()} / ${lt()} MP

- **Очки мастерства Web**: ${ut()} / ${pt()} MP

- **Очки мастерства Backend**: ${gt()} / ${mt()} MP

- **Очки мастерства Алгоритмы**: ${bt()} / ${ft()} MP

- **Очки мастерства Базы данных**: ${ht()} / ${vt()} MP

- **Очки мастерства Архитектура**: ${yt()} / ${St()} MP

- **Очки мастерства Инфраструктура**: ${kt()} / ${$t()} MP

- **Пройдено Боссов модулей**: ${(i.passedBosses||[]).length} / 7 · **Раундов собеседования**: ${i.mockCompletedCount||0}

- **Всего XP**: ${i.xp} XP · **Стрик**: ${i.streak} дн.

- **Пройдено уроков дерева**: ${i.completedLessons.length} / ${Object.keys(X).length}

- **Изучено конспектов теории**: ${i.readNotes.length} / ${Object.keys(ot).length}

- **Пройдено колод карточек**: ${i.reviewedDecks.length} / ${Object.keys(nt).length}

- **Решено задач IDE**: ${s} / 401

`}function Jt(e){let s=JSON.parse(e);if(!s||typeof s!="object"||Array.isArray(s))throw new Error("JSON должен быть объектом с данными прогресса");let n=s?.academyState&&typeof s.academyState=="object"?s.academyState:s;if(n&&typeof n=="object"&&(Y.setState(G(i,n)),z(i),st(i)),s?.ideStatus&&typeof s.ideStatus=="object"){let a=v(),o=Z(a,s.ideStatus),t=JSON.stringify(o);localStorage.setItem("practice-ide-status",t);try{localStorage.setItem("practice-ide-status-backup",t)}catch(c){f("views/settings_and_search",c)}C(i,o),A(i,o)}if(s?.ideDrafts&&typeof s.ideDrafts=="object"){let a=I(localStorage.getItem($))||{},o=tt(a,s.ideDrafts);try{localStorage.setItem($,JSON.stringify(o))}catch(t){f("views/settings_and_search",t)}C(i,v(),o),A(i,v(),o)}if(s?.techInterviewState&&typeof s.techInterviewState=="object"){let a=U(),o=Ot(a,s.techInterviewState);p.techInterview!==void 0&&(p.techInterview=o),Rt(o)}}function Ft(){let e=document.getElementById("handover-modal");e&&e.remove(),Bt(),It(),Mt(),Et(),Ct(),Pt();let s=Ut(),n={schemaVersion:K,exportedAt:new Date().toISOString(),academyState:i,ideStatus:v(),ideDrafts:I(localStorage.getItem($))||{},techInterviewState:U()},a=JSON.stringify(n),o=!1;try{o=!!localStorage.getItem(V)}catch(c){f("views/settings_and_search",c)}let t=document.createElement("div");t.id="handover-modal",t.className="modal-backdrop",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Контекст и резервная копия прогресса"),g(t,r`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor qsh-area-lg" readonly>${s}</textarea>

      <div class="qsh-actions-row">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 class="u-mb-6">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor qsh-area-sm">${a}</textarea>

      <div id="handover-import-status" class="meta qsh-status-line"></div>

      <div class="qsh-tools-row">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" class="u-hidden">

        ${o?r`<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>`:""}

      </div>

    </div>`),document.body.appendChild(t),b(t)}function Qt(e,s){let n=e||"1.1",a=s||"python",o=B[a]?B[a]:{routePrefix:"/python"},t="#"+(o.routePrefix?o.routePrefix.replace(/^#/,""):"python")+"/unittest/"+n;p.unitTest&&(p.unitTest.unitId=n,p.unitTest.trackKey=a,p.unitTest.started=!1,p.unitTest.idx=0,p.unitTest.selected=null),location.hash===t?S():location.hash=t}function _t(){let e=Q(),s="";return e.indexOf("/skill/")!==-1&&m?s=` | skill=${m.sid} tab=${m.tab} note=${m.kId||""} step=${(m.stepIdx||0)+1} chunk=${(m.chunkIdx||0)+1} deck=${m.fId||""} card=${(m.cardIdx||0)+1} task=${m.taskId||""}`:e==="/cards"&&w?s=` | deck=${w.deckId||""} card=${(w.cardIdx||0)+1}`:e==="/practice"&&P?s=` | task=${P.taskId||""}`:(e==="/diagnostic"||e==="/topic/diag")&&p.diag&&(s=` | diagStage=${p.diag.stage} qIdx=${(p.diag.idx||0)+1}`),`#${e}${s}`}function Kt(){E(),Array.isArray(i.bugReports)||(i.bugReports=[]);let e=document.getElementById("bug-report-modal");e&&e.remove();let s=_t(),n=i.bugReports.length===0?r`<p class="meta">Пока нет сохранённых заметок об ошибках.</p>`:k(i.bugReports.slice().reverse().map((t,c)=>r`<div class="panel cfg-item-pad">

          <div class="meta cfg-meta-split">

            <span><b>${t.context||""}</b></span>

            <span>${t.createdAt||""}</span>

          </div>

          <div class="cfg-pre-body">${t.text||""}</div>

        </div>`)),a=i.bugReports.map((t,c)=>`${c+1}. [${t.context}] (${t.createdAt}): ${t.text}`).join(`
`),o=document.createElement("div");o.id="bug-report-modal",o.className="modal-backdrop",o.setAttribute("role","dialog"),o.setAttribute("aria-modal","true"),o.setAttribute("aria-label","Журнал замечаний и багов"),g(o,r`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${i.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${s}</code></p>

      <textarea id="bug-report-input" class="code-editor cfg-textarea-md" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div class="cfg-toolbar-row">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${i.bugReports.length>0?r`<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${i.bugReports.length})</button>`:""}

        ${i.bugReports.length>0?r`<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>`:""}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${a}</textarea>

      <div class="cfg-scroll-box">${n}</div>

    </div>`),document.body.appendChild(o),b(o,{initialFocusEl:o.querySelector("#bug-report-input")})}function Vt(e,s,n){return r`
    <div class="settings-section">
      <div class="settings-section-title">🧭 Разделы платформы</div>
      <div class="cfg-stats-grid">
        <a href="#/" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🏠 Дашборд</a>
        <a href="#/path" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🗺️ Путь</a>
        <a href="#/map" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📚 Карта модулей</a>
        <a href="#/practice" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💻 Практика IDE</a>
        <a href="#/cards" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🃏 Карточки</a>
        <a href="#/mock" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💼 Собеседование</a>
        <a href="#/docs" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📖 Справочник</a>
        <a href="#/sandbox" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🧪 Песочница</a>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">🎓 Режим экрана «Путь»</div>
      <p class="meta cfg-field-gap">Выберите предпочтительный стиль отображения программы обучения:</p>
      <div class="settings-mode-grid">
        <button type="button" class="settings-mode-card ${e?"active":""}" data-set-path-mode="game">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${e?r`<span class="settings-mode-badge">Активен</span>`:""}
          </div>
          <div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div>
        </button>
        <button type="button" class="settings-mode-card ${s?"active":""}" data-set-path-mode="pro">
          <div class="settings-mode-card-header">
            <span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${s?r`<span class="settings-mode-badge">Активен</span>`:""}
          </div>
          <div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div>
        </button>
      </div>
      <div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути">
        <div class="path-node-style-label">Форма узлов</div>
        <button type="button" class="path-node-style-btn ${n==="paw"?"active":""} s-cfg-40" data-set-path-node-style="paw" aria-pressed="${n==="paw"}">🐾 Лапки</button>
        <button type="button" class="path-node-style-btn ${n==="button"?"active":""} s-cfg-39" data-set-path-node-style="button" aria-pressed="${n==="button"}">◉ Кнопки</button>
      </div>
    </div>`}function Xt(){let e=(i.srsSprintFinishMode||"zen")==="zen";return r`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🎨 Интерфейс и звук</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute("data-theme")==="light"?"Пергамент (Светлая)":"Обсидиан (Тёмная)"}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${i.soundEnabled?"🔊 Звук: Включён":"🔇 Звук: Выключен"}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled?.()?"❄️ Снег: Включён":"❄️ Снег: Выключен"}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${i.showHotkeyHints?"⌨️ Подсказки клавиш: Вкл":"⌨️ Подсказки клавиш: Выкл"}</button>
      </div>
      <p class="meta cfg-hint-muted">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p>
    </div>
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🃏 Интервальное повторение (SRS)</div>
      <div class="sidebar-srs-settings cfg-row-card-md">
        <div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div>
          <div class="u-row-sub">Передышка и осмысление после повторения карточек</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${e?" c-toggle-chip--emerald":""}" data-action="toggle-srs-finish-mode">${e?"ВКЛ":"ВЫКЛ"}</button>
      </div>
      <div class="sidebar-srs-settings cfg-row-card-sm">
        <div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div>
          <div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div>
        </div>
        <button type="button" class="btn btn-ghost c-toggle-chip${i.srsIntensiveMode?" c-toggle-chip--amber":""}" data-action="toggle-srs-intensive-mode">${i.srsIntensiveMode?"ВКЛ":"ВЫКЛ"}</button>
      </div>
    </div>`}function Wt(e){let s=[{h:0,label:"00:00 (Полночь)"},{h:2,label:"02:00"},{h:4,label:"04:00 (Anki)"},{h:5,label:"05:00"},{h:6,label:"06:00 (Утро)"}],n=`${String(e).padStart(2,"0")}:00`;return r`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title u-row-between">
        <span class="cfg-inline-sm"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge cfg-amber-pill" id="settings-cutoff-badge">${n}</span>
      </div>
      <p class="meta cfg-note-prose">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня – это защищает стрик от сгорания при ночной учёбе.
      </p>
      <div class="settings-cutoff-controller cfg-surface-card">
        <div class="cfg-split-row">
          <div class="cfg-inline-lg">
            <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button>
            <div class="cfg-col">
              <span id="settings-cutoff-display" class="cfg-stat-mono">${n}</span>
              <span id="settings-cutoff-desc" class="cfg-caption-muted">${x(e)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button>
        </div>
        <div class="u-row u-gap-10">
          <span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${e}" class="cfg-range-amber">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div>
        <div class="cfg-chips-row" role="group" aria-label="Быстрый выбор времени смены суток">
          ${s.map(a=>r`<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${e===a.h?"active":""}" data-set-cutoff="${a.h}">${a.label}</button>`)}
        </div>
        <div id="settings-cutoff-status-info" class="cfg-soft-bar">
          <span class="u-muted">🗓 Учебный день: <strong class="u-ink">${O()}</strong></span>
          <span class="u-emerald u-fw-700">⏳ До смены дня: ${R(e)}</span>
        </div>
      </div>
    </div>`}function zt(){let e=At(),s=[{val:0,label:"Без лимита"},{val:3,label:"3 задачи"},{val:5,label:"5 задач"},{val:10,label:"10 задач"}],n=!!globalThis.location&&(location.protocol==="http:"||location.protocol==="https:"),a=!!W.authStatus?.authenticated;return r`
    <div class="settings-section u-mt-20">
      <div class="settings-section-title">🧪 Рубежные тесты</div>
      <div class="u-flex u-gap-12 u-wrap u-mt-8">
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${i.utShowExplanations?"📝 Разбор после ответа: Вкл":"📝 Разбор после ответа: Выкл"}</button>
        <button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${i.utSkipStartModal?"⏭️ Открывать тест без модалки: Вкл":"⏭️ Открывать тест без модалки: Выкл"}</button>
      </div>
      <p class="meta cfg-hint-sm">Стартовая модалка – окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p>
    </div>
    <div class="settings-section cfg-divider-md">
      <div class="settings-section-title">⏱️ Дневной лимит практического SRS</div>
      <p class="meta cfg-note-md">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p>
      <div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">
        ${s.map(o=>r`<button type="button" class="settings-limit-btn ${e===o.val?"active":""}" data-set-practice-limit="${o.val}">${o.label}</button>`)}
      </div>
    </div>
    <div class="settings-section u-divider-top">
      <div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" class="cfg-saved-badge">✓ Прогресс сохранён</span>
      </div>
      <p class="meta cfg-note-lg">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p>
      <div class="cfg-actions-row">
        <button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button>
        <button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button>
        <input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div>
    </div>
    ${n?r`<div class="settings-section cfg-divider-lg" id="settings-auth-section">
        <div class="settings-section-title">🔐 Сессия</div>
        <p class="meta u-caption-sm">${a?"Завершить текущую сессию доступа на этом устройстве.":"Войти для доступа к личному профилю и синхронизации."}</p>
        <div class="cfg-row-md">
          <button type="button" class="btn btn-ghost cfg-action-btn" id="settings-auth-toggle" data-auth-action="toggle">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span class="auth-btn-label">${a?"Выйти из сессии":"Войти"}</span>
          </button>
        </div>
      </div>`:""}
    <div class="settings-section cfg-danger-divider">
      <div class="settings-section-title cfg-danger-label"><span>🚨 Опасная зона</span></div>
      <p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p>
      <div class="cfg-row-lg">
        <button type="button" class="btn btn-ghost cfg-alert-amber" id="settings-reset-srs-queue-btn">🔄 Обнулить очередь SRS (сохранить историю)</button>
        <button type="button" class="btn btn-ghost cfg-alert-danger" id="settings-reset-btn">⚠️ Сбросить прогресс</button>
      </div>
    </div>`}function Yt(){try{Lt(!0)}catch(u){f("views/settings_and_search",u)}E(),h.isSettingsModalOpen=!0;let e=document.getElementById("settings-modal");e&&e.remove();let s=i.pathViewMode!=="pro",n=i.pathViewMode==="pro",a=i.pathNodeStyle==="button"?"button":"paw",o=T(),t=document.createElement("div");t.id="settings-modal",t.className="modal-backdrop",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),g(t,r`<div class="modal-card settings-modal-card">
      <div class="cfg-head-row">
        <h2 class="cfg-page-title"><span>⚙️</span> Настройки платформы</h2>
        <button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button>
      </div>
      ${Vt(s,n,a)}
      ${Xt()}
      ${Wt(o)}
      ${zt()}
    </div>`),document.body.appendChild(t),b(t);let c=t.querySelector("#settings-reset-srs-queue-btn");c&&c.addEventListener("click",()=>{Tt(),D("click")});let d=t.querySelector("#settings-cutoff-slider");d&&(d.addEventListener("input",u=>{let l=parseInt(u.target?.value||"",10);Number.isNaN(l)||(at(l),Ht(l,!1))}),d.addEventListener("change",u=>{let l=parseInt(u.target?.value||"",10);Number.isNaN(l)||(Dt("✓ Окончание суток: "+String(l).padStart(2,"0")+":00"),D("click"))}))}function Ht(e,s){let n=Math.max(0,Math.min(23,Math.floor(Number(e)||0))),a=String(n).padStart(2,"0")+":00",o=document.getElementById("settings-cutoff-badge");o&&(o.textContent=a);let t=document.getElementById("settings-cutoff-display");t&&(t.textContent=a);let c=document.getElementById("settings-cutoff-desc");c&&(c.textContent=x(n));let d=document.getElementById("settings-cutoff-slider");d&&s!==!1&&(d.value=String(n)),document.querySelectorAll("[data-set-cutoff]").forEach(l=>{parseInt(l.getAttribute("data-set-cutoff")||"",10)===n?(l.classList.add("active"),l.style.borderColor="#f59e0b",l.style.color="#f59e0b"):(l.classList.remove("active"),l.style.borderColor="",l.style.color="")});let u=document.getElementById("settings-cutoff-status-info");u&&g(u,r`
      <span class="u-muted">
        🗓 Учебный день: <strong class="u-ink">${O()}</strong>
      </span>
      <span class="u-emerald u-fw-700">
        ⏳ До смены дня: ${R(n)}
      </span>
    `),S()}function Gt(){h.isSettingsModalOpen=!1;let e=document.getElementById("settings-modal");e&&(y(e),e.remove()),S()}function Zt(){let e=document.getElementById("streak-modal");e&&e.remove();let s=i.streak||0,n=s%10===1&&s%100!==11?"день":s%10>=2&&s%10<=4&&(s%100<10||s%100>=20)?"дня":"дней",a=document.createElement("div");a.id="streak-modal",a.className="modal-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),g(a,r`

    <div class="modal-card streak-modal-card c-streak-modal">

      <div class="cfg-hero-glow">🔥</div>

      <h3 class="cfg-modal-title">Ударный режим: ${s} ${n} подряд</h3>

      <p class="cfg-muted-lead">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div class="cfg-amber-banner">

        ⚡ Опыт за сутки: ${xt()} XP (Цель: ${i.dailyGoal||50} XP)

      </div>

      <div class="cfg-center-note">
        <span>🌙 Окончание суток: <strong class="u-ink">${String(T()).padStart(2,"0")}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak class="cfg-link-btn">
          настроить
        </button>
      </div>

      <button type="button" class="btn btn-primary cfg-amber-cta" data-close-streak-modal>

        Продолжить ➔

      </button>

    </div>

  `),document.body.appendChild(a),b(a);let o=a.querySelector("[data-close-streak-modal]"),t=()=>{y(a),a.remove()};o&&(o.onclick=t),a.onclick=c=>{c.target===a&&t()}}export{J as closeQuickSearchModal,Gt as closeSettingsModal,_t as getCurrentBugContextString,Jt as importAndMergeBackupJsonString,Kt as openBugReportModal,Ft as openHandoverModal,qt as openQuickSearchModal,Yt as openSettingsModal,Zt as openStreakModal,Qt as renderQuizModal,Ht as updateCutoffInSettingsModal};
