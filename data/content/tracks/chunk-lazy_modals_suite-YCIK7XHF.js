import{e as k}from"./chunk-chunk-WFHBSKHW.js";import{l as jt,n as _t}from"./chunk-chunk-XAPODFIU.js";import{f as Bt}from"./chunk-chunk-C2V2JCXF.js";import{$a as f,$b as N,Ba as K,Be as U,Ca as G,Ce as Ot,Db as j,Ga as P,Ja as C,Kb as _,Lc as J,Me as Dt,Ob as B,Pb as L,Qc as $t,Rb as ot,Rd as At,S as V,Sb as it,Ta as Z,Ua as tt,Ub as H,V as $,Va as et,W,Wa as I,Wb as rt,X as M,Xb as z,Y as o,Ya as A,Z as Y,Za as T,_ as y,a as b,ab as st,be as Tt,c as Q,cb as at,ec as lt,f as h,fc as dt,gc as ct,hc as pt,he as Rt,ic as ut,jc as gt,kc as mt,lc as bt,ma as p,mb as g,mc as ft,nb as u,nc as ht,ob as R,oc as vt,pb as nt,pc as yt,q as X,qc as xt,r as v,rb as O,rc as kt,s as F,sb as D,sc as St,sd as Mt,tc as wt,ua as m,ud as Et,wa as x,wd as Pt,x as S,xa as E,xd as Ct,yd as It,z as w}from"./chunk-chunk-CWYY4EOT.js";function zt(t){let s=[],i=Array.isArray(H)?H:[],a=Array.isArray(L)?L:[];return t?(i.forEach(e=>{let n=String(e.id||"").toLowerCase();if((e.title||"").toLowerCase().includes(t)||(e.desc||"").toLowerCase().includes(t)||n===t||("урок "+n).includes(t)){let r=z(e.id),l=r?r.routePrefix:"/python",c=e.skills&&e.skills.find(d=>N(d.id)<80)||e.skills&&e.skills[0];s.push({href:c?`#${l}/skill/${c.id}`:`#/lesson/${e.id}`,title:_(e.id,e.title),summary:e.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+e.id})}}),a.forEach(e=>{if((e.title||"").toLowerCase().includes(t)||(e.practiceDesc||"").toLowerCase().includes(t)||String(e.id||"").toLowerCase().includes(t)){let n=rt(e.id),r=e.routePrefix||n&&n.routePrefix||"/python";s.push({href:`#${r}/skill/${e.id}`,title:e.title,summary:e.practiceDesc||"Тема интервального повторения и практики в IDE",badge:"Тема "+e.id})}}),s.length<5&&Array.isArray(w)&&w.forEach(e=>{((e.title||"").toLowerCase().includes(t)||(e.summary||"").toLowerCase().includes(t))&&s.push({href:"#/topic/"+encodeURIComponent(e.id),title:e.title,summary:e.summary||"",badge:"Раздел"})}),s.slice(0,10)):(i.slice(0,6).forEach(e=>{let n=z(e.id),r=n?n.routePrefix:"/python",l=e.skills&&e.skills.find(c=>N(c.id)<80)||e.skills&&e.skills[0];s.push({href:l?`#${r}/skill/${l.id}`:`#/lesson/${e.id}`,title:_(e.id,e.title),summary:e.desc||"Урок курса с интерактивной теорией и практикой",badge:"Урок "+e.id})}),s.slice(0,10))}function Nt(){let t=document.getElementById("sidebar-search-modal");if(t)return t;t=document.createElement("div"),t.id="sidebar-search-modal",t.className="search-modal-backdrop",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Быстрый поиск по курсу"),u(t,`<div class="search-modal-card"><div class="search-modal-input-row">
        <svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px;stroke:var(--ink-muted);flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="text" class="search-modal-input" id="sidebar-search-input" placeholder="Поиск тем, навыков и модулей..." autocomplete="off" />
        <span class="search-kbd" style="font-size:0.68rem;cursor:pointer;" id="sidebar-search-esc-btn">ESC</span>
      </div><div class="search-modal-results" id="sidebar-search-results"></div></div>`),document.body.appendChild(t),t.addEventListener("click",e=>{(e.target===t||e.target.closest("#sidebar-search-esc-btn"))&&q()});let s=t.querySelector("#sidebar-search-input"),i=t.querySelector("#sidebar-search-results"),a=e=>{let n=(e||"").trim().toLowerCase(),r=zt(n);if(r.length===0){u(i,'<div class="u-p-18 u-muted u-fs-85 u-tc">Ничего не найдено по запросу «'+k(n)+"»</div>");return}u(i,r.map((l,c)=>`<a href="${l.href}" class="search-result-item" data-search-idx="${c}"><div style="display:flex;flex-direction:column;gap:3px;overflow:hidden;"><strong style="font-size:0.9rem;color:var(--ink);">${k(l.title||"")}</strong><span style="font-size:0.75rem;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${k(l.summary||"")}</span></div><span style="font-size:0.7rem;color:var(--ink-soft);font-family:var(--font-m);flex-shrink:0;margin-left:12px;">${l.badge}</span></a>`).join("")),i.querySelectorAll(".search-result-item").forEach(l=>{l.addEventListener("click",()=>q())})};return s.addEventListener("input",()=>a(s.value)),t}function Jt(){let t=Nt();t.classList.add("is-open");let s=t.querySelector("#sidebar-search-input");s&&(s.value="",s.dispatchEvent(new Event("input")),setTimeout(function(){s.focus()},50))}function q(){let t=document.getElementById("sidebar-search-modal");t&&t.classList.remove("is-open")}function Ut(){let t=f(),s=st(t);return`# Контекст для продолжения работы в новом чате — Academy Python Backend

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

- **Пробелов диагностики в очереди**: ${(o.diagnosticGaps||[]).length}

${$t().map(i=>{let a=J(i.id);return`- **Эшелон ${a.tier} (${a.title})**: ${a.isInDevelopment?"В разработке":`${a.curMp} / ${a.maxMp} MP (${a.pct}%)`}`}).join(`
`)}

- **Очки мастерства Карьера и HR**: ${lt()} / ${dt()} MP

- **Очки мастерства Python**: ${ct()} / ${pt()} MP

- **Очки мастерства Web**: ${ut()} / ${gt()} MP

- **Очки мастерства Backend**: ${mt()} / ${bt()} MP

- **Очки мастерства Алгоритмы**: ${ft()} / ${ht()} MP

- **Очки мастерства Базы данных**: ${vt()} / ${yt()} MP

- **Очки мастерства Архитектура**: ${xt()} / ${kt()} MP

- **Очки мастерства Инфраструктура**: ${St()} / ${wt()} MP

- **Пройдено Боссов модулей**: ${(o.passedBosses||[]).length} / 7 · **Раундов собеседования**: ${o.mockCompletedCount||0}

- **Всего XP**: ${o.xp} XP · **Стрик**: ${o.streak} дн.

- **Пройдено уроков дерева**: ${o.completedLessons.length} / ${Object.keys(V).length}

- **Изучено конспектов теории**: ${o.readNotes.length} / ${Object.keys(ot).length}

- **Пройдено колод карточек**: ${o.reviewedDecks.length} / ${Object.keys(it).length}

- **Решено задач IDE**: ${s} / 401

`}function qt(t){let s=JSON.parse(t);if(!s||typeof s!="object"||Array.isArray(s))throw new Error("JSON должен быть объектом с данными прогресса");let i=s&&s.academyState&&typeof s.academyState=="object"?s.academyState:s;if(i&&typeof i=="object"&&(Y(Z(o,i)),W(o),at(o)),s&&s.ideStatus&&typeof s.ideStatus=="object"){let a=f(),e=tt(a,s.ideStatus),n=JSON.stringify(e);localStorage.setItem("practice-ide-status",n);try{localStorage.setItem("practice-ide-status-backup",n)}catch(r){b("views/settings_and_search",r)}A(o,e),T(o,e)}if(s&&s.ideDrafts&&typeof s.ideDrafts=="object"){let a=I(localStorage.getItem(v))||{},e=et(a,s.ideDrafts);try{localStorage.setItem(v,JSON.stringify(e))}catch(n){b("views/settings_and_search",n)}A(o,f(),e),T(o,f(),e)}if(s&&s.techInterviewState&&typeof s.techInterviewState=="object"){let a=U(),e=Dt(a,s.techInterviewState);K!==void 0&&G(e),Ot(e)}}function Qt(){let t=document.getElementById("handover-modal");t&&t.remove(),Bt(),It(),Et(),Pt(),At(),Ct();let s=Ut(),i={schemaVersion:X,exportedAt:new Date().toISOString(),academyState:o,ideStatus:f(),ideDrafts:I(localStorage.getItem(v))||{},techInterviewState:U()},a=JSON.stringify(i),e=!1;try{e=!!localStorage.getItem(F)}catch(r){b("views/settings_and_search",r)}let n=document.createElement("div");n.id="handover-modal",n.className="modal-backdrop",u(n,`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🔄 Контекст для переноса в новый чат и бэкап</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-handover>✕ Закрыть</button>

      </div>

      <p class="meta">Скопируй этот блок и вставь в начале нового чата с ИИ-ассистентом, чтобы он мгновенно понял архитектуру курса и твой текущий прогресс:</p>

      <textarea id="handover-md-box" class="code-editor" style="min-height:190px;font-size:.8rem;" readonly>${g(s)}</textarea>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 18px;">

        <button class="btn btn-primary" data-copy-handover>📋 Скопировать промпт для нового чата</button>

      </div>

      <h3 class="u-mb-6">Экспорт / Импорт прогресса (JSON · безопасное слияние без потери данных)</h3>

      <textarea id="handover-json-box" class="code-editor" style="min-height:80px;font-size:.78rem;">${g(a)}</textarea>

      <div id="handover-import-status" class="meta" style="margin-top:6px;min-height:1.2em;"></div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;align-items:center;">

        <button class="btn btn-clay" data-import-json>📥 Восстановить / объединить из JSON</button>

        <button class="btn btn-ghost" data-download-backup>💾 Скачать .json файл бэкапа</button>

        <button class="btn btn-ghost" data-upload-backup-btn>📂 Загрузить .json файл</button>

        <input type="file" id="handover-file-input" accept=".json,application/json" class="u-hidden">

        ${e?'<button class="btn btn-ghost" data-restore-pre-reset>🛟 Восстановить до последнего сброса</button>':""}

      </div>

    </div>`),document.body.appendChild(n)}function Xt(t,s){t=t||"1.1",s=s||"python";let i=B[s]?B[s]:{routePrefix:"/python"},a="#"+(i.routePrefix?i.routePrefix.replace(/^#/,""):"python")+"/unittest/"+t;m&&(m.unitId=t,m.trackKey=s,m.started=!1,m.idx=0,m.selected=null),location.hash===a?h():location.hash=a}function Lt(){let t=Q(),s="";return t.indexOf("/skill/")!==-1&&p?s=` | skill=${p.sid} tab=${p.tab} note=${p.kId||""} step=${(p.stepIdx||0)+1} chunk=${(p.chunkIdx||0)+1} deck=${p.fId||""} card=${(p.cardIdx||0)+1} task=${p.taskId||""}`:t==="/cards"&&x?s=` | deck=${x.deckId||""} card=${(x.cardIdx||0)+1}`:t==="/practice"&&E?s=` | task=${E.taskId||""}`:(t==="/diagnostic"||t==="/topic/diag")&&y&&(s=` | diagStage=${y.stage} qIdx=${(y.idx||0)+1}`),`#${t}${s}`}function Ft(){M(),Array.isArray(o.bugReports)||(o.bugReports=[]);let t=document.getElementById("bug-report-modal");t&&t.remove();let s=Lt(),i=o.bugReports.length===0?'<p class="meta">Пока нет сохранённых заметок об ошибках.</p>':o.bugReports.slice().reverse().map((n,r)=>`<div class="panel" style="padding:10px 12px;margin-bottom:8px;">

          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.75rem;" class="meta">

            <span><b>${g(n.context||"")}</b></span>

            <span>${g(n.createdAt||"")}</span>

          </div>

          <div style="margin-top:4px;font-size:.88rem;white-space:pre-wrap;">${g(n.text||"")}</div>

        </div>`).join(""),a=o.bugReports.map((n,r)=>`${r+1}. [${n.context}] (${n.createdAt}): ${n.text}`).join(`
`),e=document.createElement("div");e.id="bug-report-modal",e.className="modal-backdrop",u(e,`

    <div class="modal-card">

      <div class="u-row-between u-mb-10">

        <h2>🐞 Журнал замечаний и багов (${o.bugReports.length})</h2>

        <button class="btn btn-ghost u-pad-sm" data-close-bug-modal>✕ Закрыть</button>

      </div>

      <p class="meta u-mb-8">Текущий экран зафиксирован автоматически: <code>${g(s)}</code></p>

      <textarea id="bug-report-input" class="code-editor" style="min-height:88px;font-family:var(--font-b);" placeholder="Опиши ошибку, опечатку или неудобство на этом экране…"></textarea>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px;">

        <button class="btn btn-primary" data-save-bug-report>💾 Сохранить замечание</button>

        ${o.bugReports.length>0?`<button class="btn btn-clay" data-copy-bug-reports>📋 Скопировать все (${o.bugReports.length})</button>`:""}

        ${o.bugReports.length>0?'<button class="btn btn-ghost" data-download-bug-reports>⬇️ Скачать .json</button>':""}

      </div>

      <textarea id="bug-reports-export-box" class="sr-only" readonly>${g(a)}</textarea>

      <div style="max-height:240px;overflow-y:auto;">${i}</div>

    </div>`),document.body.appendChild(e)}function Vt(t,s,i){return`
    <div class="settings-section"><div class="settings-section-title">🧭 Разделы платформы</div><div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;margin-top:10px;"><a href="#/" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🏠 Дашборд</a>
        <a href="#/path" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🗺️ Путь</a>
        <a href="#/map" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📚 Карта модулей</a>
        <a href="#/practice" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💻 Практика IDE</a>
        <a href="#/cards" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🃏 Карточки</a>
        <a href="#/mock" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">💼 Собеседование</a>
        <a href="#/docs" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">📖 Справочник</a>
        <a href="#/sandbox" class="btn btn-ghost u-nav-chip-link" data-ui-click="close-settings-modal">🧪 Песочница</a>
      </div></div>
    <div class="settings-section"><div class="settings-section-title">🎓 Режим экрана «Путь»</div><p class="meta" style="margin-bottom:12px;font-size:0.82rem;">Выберите предпочтительный стиль отображения программы обучения:</p><div class="settings-mode-grid"><button type="button" class="settings-mode-card ${t?"active":""}" data-set-path-mode="game">
          <div class="settings-mode-card-header"><span class="settings-mode-icon">🎮</span><span class="settings-mode-name">Игровой режим</span>
            ${t?'<span class="settings-mode-badge">Активен</span>':""}</div><div class="settings-mode-desc">Извилистая игровой путь с анимированными узлами и карточками юнитов.</div></button>
        <button type="button" class="settings-mode-card ${s?"active":""}" data-set-path-mode="pro">
          <div class="settings-mode-card-header"><span class="settings-mode-icon">💼</span><span class="settings-mode-name">Профессиональный</span>
            ${s?'<span class="settings-mode-badge">Активен</span>':""}</div><div class="settings-mode-desc">Структурированный список уроков по главам с верхней Hero-карточкой фокуса и бейджами «Теория + Практика».</div></button>
      </div><div class="path-node-style-picker" role="group" aria-label="Форма узлов игрового Пути"><div class="path-node-style-label">Форма узлов</div><button type="button" class="path-node-style-btn ${i==="paw"?"active":""}" data-set-path-node-style="paw" aria-pressed="${i==="paw"}">🐾 Лапки</button><button type="button" class="path-node-style-btn ${i==="button"?"active":""}" data-set-path-node-style="button" aria-pressed="${i==="button"}">◉ Кнопки</button></div>
    </div>`}function Wt(){let t=(o.srsSprintFinishMode||"zen")==="zen";return`
    <div class="settings-section u-mt-20"><div class="settings-section-title">🎨 Интерфейс и звук</div><div class="u-flex u-gap-12 u-wrap u-mt-8"><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-theme-toggle">🌓 Тема: ${document.documentElement.getAttribute("data-theme")==="light"?"Пергамент (Светлая)":"Обсидиан (Тёмная)"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-lang-toggle">🌐 Язык: ${o.lang==="en"?"English (EN)":"Русский (RU)"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-sound-toggle">${o.soundEnabled?"🔊 Звук: Включён":"🔇 Звук: Выключен"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-140" id="settings-snow-toggle">${window.isAcademySnowEnabled&&window.isAcademySnowEnabled()?"❄️ Снег: Включён":"❄️ Снег: Выключен"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-action="toggle-srs-finish-mode" title="Переключить режим завершения спринта (Дзен-пауза для глаз)">${t?"🧘 Дзен-пауза: Вкл":"🧘 Дзен-пауза: Выкл"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" id="settings-hotkeys-toggle" data-toggle-hotkey-hints title="Отображать подсказки горячих клавиш на карточках">${o.showHotkeyHints?"⌨️ Подсказки клавиш: Вкл":"⌨️ Подсказки клавиш: Выкл"}</button></div>
      <p class="meta" style="margin:8px 0 0;font-size:0.78rem;color:var(--ink-muted);">Подсказки горячих клавиш (<kbd>Пробел</kbd>, <kbd>Esc</kbd>, <kbd>1</kbd>–<kbd>4</kbd>) на кнопках карточек. Сами клавиши активны всегда.</p></div>
    <div class="settings-section u-mt-20"><div class="settings-section-title">🃏 Интервальное повторение (SRS)</div><div class="sidebar-srs-settings" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;"><div>
          <div class="u-row-title"><span>🧘</span> <span>Дзен-пауза при завершении спринта</span></div><div class="u-row-sub">Передышка и осмысление после повторения карточек</div></div>
        <button type="button" class="btn btn-ghost c-toggle-chip${t?" c-toggle-chip--emerald":""}" data-action="toggle-srs-finish-mode">${t?"ВКЛ":"ВЫКЛ"}</button></div>
      <div class="sidebar-srs-settings" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;"><div>
          <div class="u-row-title"><span>⚡</span> <span>Режим «Интенсив» (до скрининга)</span></div><div class="u-row-sub">«Не знаю» возвращает карточку через 2–3 шага, короткие интервалы (0/1/1–2/2–3 дн)</div></div>
        <button type="button" class="btn btn-ghost c-toggle-chip${o.srsIntensiveMode?" c-toggle-chip--amber":""}" data-action="toggle-srs-intensive-mode">${o.srsIntensiveMode?"ВКЛ":"ВЫКЛ"}</button></div>
    </div>`}function Yt(t){let s=[{h:0,label:"00:00 (Полночь)"},{h:2,label:"02:00"},{h:4,label:"04:00 (Anki)"},{h:5,label:"05:00"},{h:6,label:"06:00 (Утро)"}],i=`${String(t).padStart(2,"0")}:00`;return`
    <div class="settings-section u-mt-20"><div class="settings-section-title u-row-between">
        <span style="display:flex;align-items:center;gap:6px;"><span>🌙</span> <span>Окончание суток (смена учебного дня)</span></span>
        <span class="settings-cutoff-badge" id="settings-cutoff-badge" style="font-size:0.80rem;font-weight:800;color:#f59e0b;font-family:var(--font-m);background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.30);padding:3px 9px;border-radius:999px;">${i}</span>
      </div><p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);line-height:1.45;">
        Час смены суток для ударного режима (стрика), суточного опыта и очереди повторений. Занятия до этого часа засчитываются в зачёт предыдущего дня — это защищает стрик от сгорания при ночной учёбе.
      </p><div class="settings-cutoff-controller" style="display:flex;flex-direction:column;gap:12px;padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--line);"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;"><button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="-1" title="Уменьшить на 1 час">−</button><div style="display:flex;flex-direction:column;"><span id="settings-cutoff-display" style="font-size:1.25rem;font-weight:900;color:var(--ink);font-family:var(--font-m);letter-spacing:0.02em;line-height:1.2;">${i}</span>
              <span id="settings-cutoff-desc" style="font-size:0.74rem;color:var(--ink-muted);font-weight:600;margin-top:2px;">${S(t)}</span>
            </div></div>
          <button type="button" class="btn btn-ghost u-btn-square-38" data-action="adjust-cutoff" data-delta="1" title="Увеличить на 1 час">+</button></div>
        <div class="u-row u-gap-10"><span class="u-mono-xs u-muted u-shrink-0">00:00</span>
          <input type="range" id="settings-cutoff-slider" min="0" max="23" step="1" value="${t}" style="flex:1;accent-color:#f59e0b;cursor:pointer;height:6px;border-radius:999px;">
          <span class="u-mono-xs u-muted u-shrink-0">23:00</span>
        </div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;" role="group" aria-label="Быстрый выбор времени смены суток">${s.map(a=>`<button type="button" class="btn btn-ghost cutoff-preset-chip c-cutoff-chip ${t===a.h?"active":""}" data-set-cutoff="${a.h}">${a.label}</button>`).join("")}</div><div id="settings-cutoff-status-info" style="margin-top:4px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);font-size:0.76rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span class="u-muted">🗓 Учебный день: <strong class="u-ink">${D()}</strong></span>
          <span class="u-emerald u-fw-700">⏳ До смены дня: ${O(t)}</span>
        </div></div>
    </div>`}function Kt(){let t=Tt(),s=[{val:0,label:"Без лимита"},{val:3,label:"3 задачи"},{val:5,label:"5 задач"},{val:10,label:"10 задач"}],i=!!globalThis.location&&(location.protocol==="http:"||location.protocol==="https:"),a=!!($.authStatus&&$.authStatus.authenticated);return`
    <div class="settings-section u-mt-20"><div class="settings-section-title">🧪 Рубежные тесты</div><div class="u-flex u-gap-12 u-wrap u-mt-8"><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-explain>${o.utShowExplanations?"📝 Разбор после ответа: Вкл":"📝 Разбор после ответа: Выкл"}</button><button type="button" class="btn btn-ghost u-flex-grow u-minw-170" data-ut-toggle-skipmodal>${o.utSkipStartModal?"⏭️ Открывать тест без модалки: Вкл":"⏭️ Открывать тест без модалки: Выкл"}</button></div>
      <p class="meta" style="margin:10px 0 0;font-size:0.78rem;">Стартовая модалка — окно «Готовы начать тест?» перед рубежным тестом. Дублирует тихую ссылку под её кнопками.</p></div>
    <div class="settings-section" style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px;"><div class="settings-section-title">⏱️ Дневной лимит практического SRS</div><p class="meta" style="margin:4px 0 10px;font-size:0.80rem;color:var(--ink-muted);">Ограничивает количество остывших задач на повторение в день в разделе «Интервалка → Практика».</p><div class="settings-limit-grid" role="group" aria-label="Дневной лимит практического SRS">${s.map(e=>`<button type="button" class="settings-limit-btn ${t===e.val?"active":""}" data-set-practice-limit="${e.val}">${e.label}</button>`).join("")}</div></div>
    <div class="settings-section u-divider-top"><div class="settings-section-title u-row-between">
        <span>💾 Управление данными и сохранение</span>
        <span id="settings-save-feedback" style="font-size:0.78rem;font-weight:700;color:var(--emerald);opacity:0;transition:opacity 0.25s ease;">✓ Прогресс сохранён</span>
      </div><p class="meta" style="margin:4px 0 12px;font-size:0.80rem;color:var(--ink-muted);">Мгновенная фиксация прогресса в памяти браузера и скачивание резервной копии .json:</p><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;"><button type="button" class="btn btn-primary c-quick-save-btn" id="btn-settings-quick-save" data-action="quick-save-backup"><span>💾</span> <span>Сохраниться</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" id="btn-settings-quick-upload" data-action="quick-upload-backup"><span>📂</span> <span>Загрузить бэкап</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" data-open-handover><span>🔄</span> <span>Перенос контекста</span></button><button type="button" class="btn btn-ghost u-btn-icon-md" data-open-bug-modal><span>🐞</span> <span>Журнал замечаний</span></button><input type="file" id="settings-file-input" accept=".json,application/json" class="u-hidden">
      </div></div>
    ${i?`<div class="settings-section" id="settings-auth-section" style="margin-top:20px;border-top:1px solid var(--line);padding-top:16px;"><div class="settings-section-title">🔐 Сессия</div><p class="meta u-caption-sm">${a?"Завершить текущую сессию доступа на этом устройстве.":"Войти для доступа к личному профилю и синхронизации."}</p><div style="display:flex;gap:10px;flex-wrap:wrap;"><button type="button" class="btn btn-ghost" id="settings-auth-toggle" data-auth-action="toggle" style="font-size:0.84rem;padding:9px 14px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span class="auth-btn-label">${a?"Выйти из сессии":"Войти"}</span>
          </button></div>
      </div>`:""}<div class="settings-section" style="margin-top:20px;border-top:1px solid rgba(239, 68, 68, 0.25);padding-top:16px;"><div class="settings-section-title" style="color:#f87171;display:flex;align-items:center;gap:6px;"><span>🚨 Опасная зона</span></div><p class="meta u-caption-sm">Сброс обнулит пройденные микро-шаги, карточки и решения. Резервная копия будет сохранена автоматически.</p><div style="display:flex;gap:12px;flex-wrap:wrap;"><button type="button" class="btn btn-ghost" id="settings-reset-srs-queue-btn" style="font-size:0.85rem;color:#fbbf24;border-color:rgba(245,158,11,0.34);background:rgba(245,158,11,0.08);">🔄 Обнулить очередь SRS (сохранить историю)</button><button type="button" class="btn btn-ghost" id="settings-reset-btn" style="font-size:0.85rem;color:#f87171;border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);">⚠️ Сбросить прогресс</button></div>
    </div>`}function Gt(){try{_t(!0)}catch(c){b("views/settings_and_search",c)}M(),C(!0);let t=document.getElementById("settings-modal");t&&t.remove();let s=o.pathViewMode!=="pro",i=o.pathViewMode==="pro",a=o.pathNodeStyle==="button"?"button":"paw",e=R(),n=document.createElement("div");n.id="settings-modal",n.className="modal-backdrop",n.setAttribute("role","dialog"),n.setAttribute("aria-modal","true"),u(n,`<div class="modal-card settings-modal-card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <h2 style="margin:0;font-size:1.35rem;display:flex;align-items:center;gap:10px;"><span>⚙️</span> Настройки платформы</h2><button class="btn btn-ghost u-pad-sm" data-close-settings-modal aria-label="Закрыть">✕ Закрыть</button></div>
      ${Vt(s,i,a)}
      ${Wt()}
      ${Yt(e)}
      ${Kt()}</div>`),document.body.appendChild(n);let r=n.querySelector("#settings-reset-srs-queue-btn");r&&r.addEventListener("click",()=>{Rt(),j("click")});let l=n.querySelector("#settings-cutoff-slider");l&&(l.addEventListener("input",c=>{let d=parseInt(c.target.value,10);isNaN(d)||(nt(d),Ht(d,!1))}),l.addEventListener("change",c=>{let d=parseInt(c.target.value,10);isNaN(d)||(jt("✓ Окончание суток: "+String(d).padStart(2,"0")+":00"),j("click"))}))}function Ht(t,s){let i=Math.max(0,Math.min(23,Math.floor(Number(t)||0))),a=String(i).padStart(2,"0")+":00",e=document.getElementById("settings-cutoff-badge");e&&(e.textContent=a);let n=document.getElementById("settings-cutoff-display");n&&(n.textContent=a);let r=document.getElementById("settings-cutoff-desc");r&&(r.textContent=S(i));let l=document.getElementById("settings-cutoff-slider");l&&s!==!1&&(l.value=i),document.querySelectorAll("[data-set-cutoff]").forEach(d=>{parseInt(d.getAttribute("data-set-cutoff"),10)===i?(d.classList.add("active"),d.style.borderColor="#f59e0b",d.style.color="#f59e0b"):(d.classList.remove("active"),d.style.borderColor="",d.style.color="")});let c=document.getElementById("settings-cutoff-status-info");c&&u(c,`
      <span class="u-muted">
        🗓 Учебный день: <strong class="u-ink">${D()}</strong>
      </span>
      <span class="u-emerald u-fw-700">
        ⏳ До смены дня: ${O(i)}
      </span>
    `),h()}function Zt(){C(!1);let t=document.getElementById("settings-modal");t&&t.remove(),h()}function te(){let t=document.getElementById("streak-modal");t&&t.remove();let s=o.streak||0,i=s%10===1&&s%100!==11?"день":s%10>=2&&s%10<=4&&(s%100<10||s%100>=20)?"дня":"дней",a=document.createElement("div");a.id="streak-modal",a.className="modal-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),u(a,`

    <div class="modal-card streak-modal-card c-streak-modal">

      <div style="font-size:3.2rem;margin-bottom:10px;line-height:1;filter:drop-shadow(0 0 16px rgba(245,158,11,0.65));">🔥</div>

      <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:800;color:var(--ink);">Ударный режим: ${s} ${i} подряд</h3>

      <p style="font-size:0.85rem;color:var(--ink-muted);line-height:1.5;margin:0 0 18px;">

        Занимайтесь каждый день хотя бы по 2 минуты (1 микро-шаг), чтобы сохранять прогресс и приумножать стрик!

      </p>

      <div style="padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);margin-bottom:12px;font-size:0.80rem;color:#fbbf24;font-weight:700;">

        ⚡ Опыт за сутки: ${Mt()} XP (Цель: ${o.dailyGoal||50} XP)

      </div>

      <div style="margin-bottom:20px;font-size:0.75rem;color:var(--ink-muted);display:flex;align-items:center;justify-content:center;gap:6px;"><span>🌙 Окончание суток: <strong class="u-ink">${String(R()).padStart(2,"0")}:00</strong></span>
        <span>·</span>
        <button type="button" data-open-settings-from-streak style="background:none;border:none;padding:0;color:#f59e0b;font-weight:700;font-size:0.75rem;cursor:pointer;text-decoration:underline;">
          настроить
        </button></div>

      <button type="button" class="btn btn-primary" data-close-streak-modal style="width:100%;padding:11px 16px;border-radius:12px;font-weight:700;font-size:0.9rem;background:linear-gradient(135deg, #f59e0b 0%, #d97706 100%);border:none;color:#000;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,0.35);">

        Продолжить ➔

      </button>

    </div>

  `),document.body.appendChild(a);let e=a.querySelector("[data-close-streak-modal]"),n=()=>{a.remove()};e&&(e.onclick=n),a.onclick=r=>{r.target===a&&n()}}export{q as closeQuickSearchModal,Zt as closeSettingsModal,Lt as getCurrentBugContextString,qt as importAndMergeBackupJsonString,Ft as openBugReportModal,Qt as openHandoverModal,Jt as openQuickSearchModal,Gt as openSettingsModal,te as openStreakModal,Xt as renderQuizModal,Ht as updateCutoffInSettingsModal};
