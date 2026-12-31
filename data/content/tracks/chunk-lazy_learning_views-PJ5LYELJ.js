import{a as at,c as it}from"./chunk-chunk-UHURJ6KU.js";import"./chunk-chunk-PIJC33IY.js";import{a as nt,b as et,c as rt,d as lt,e as ot}from"./chunk-chunk-WH4KZ6W7.js";import"./chunk-chunk-VGNPQC66.js";import{c as st}from"./chunk-chunk-ZVUNKJVS.js";import{c as _}from"./chunk-chunk-LH3QH6K6.js";import"./chunk-chunk-F4KIHRWU.js";import{Ad as G,Bc as O,Cb as R,Jb as I,Ma as H,Mb as $,Na as N,Ob as A,Pb as K,fa as B,fc as E,ga as u,ka as a,oc as g,s as n,tb as F,tc as D,uc as C,ud as V,vd as P,wd as j,zb as S}from"./chunk-chunk-GEKOKOXI.js";function z(o,t=""){return n`<div class="mp-progress-track${t?" "+t:""}">${_("mp-progress-fill",o)}</div>`}function ct(o,t,e,b,d){let p=n`
    <div class="panel u-pad-card u-mb-16">
      <div class="u-row-between u-wrap u-gap-10">
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Порядок изучения:</span>
          <button class="btn ${t==="priority"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="priority">🎯 По приоритету собеседования (Эшелон 1 → 6)</button>
          <button class="btn ${t==="number"?"btn-primary":"btn-ghost"} u-btn-sm" data-unit-sort="number">📚 По порядку номеров (${o.courseUnitRange})</button>
        </div>
        <div class="u-row u-gap-6 u-wrap">
          <span class="meta u-fw-600">Фильтр эшелона:</span>
          <button class="btn ${a.tier==="all"?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="all">Все</button>
          ${b.map(l=>n`
          <button class="btn ${e===l.id?"btn-primary":"btn-ghost"} u-btn-xxs" data-track-tier-filter="${l.id}">${l.icon} Эшелон ${l.tier} · ${l.shortTitle}</button>`)}
        </div>
      </div>
      ${d}
    </div>`,m=o.key==="backend"?n`
    <div class="panel u-pad-card u-mb-16">
      <div class="meta pms-head-gap">Навигация по 8 частям Модуля 03 · ⚙️ Backend (от фреймворков с нуля до продакшен-архитектуры):</div>
      <div class="pms-chips-wrap">
        <button class="btn ${a.backendPart==="all"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="all">Все 8 частей (3.1–3.8)</button>
        <button class="btn ${a.backendPart==="3.1"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.1">⚡ Часть I: FastAPI и Pydantic v2 (3.1)</button>
        <button class="btn ${a.backendPart==="3.2"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.2">🎸 Часть II: Django и ORM (3.2)</button>
        <button class="btn ${a.backendPart==="3.3"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.3">🛡️ Часть III: Django REST Framework (3.3)</button>
        <button class="btn ${a.backendPart==="3.4"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="3.4">🌶️ Часть IV: Flask (3.4)</button>
        <button class="btn ${a.backendPart==="prod"?"btn-primary":"btn-ghost"} u-btn-compact" data-backend-part-filter="prod">🏛️ Части V–VIII: Auth, Архитектура и Production (3.5–3.8)</button>
      </div>
    </div>`:"";return n`${p}${m}`}function dt(o,t){let e=t.skills.reduce((r,c)=>r+$(c.id),0),b=t.skills.length*100,d=Math.round(e/(b||1)*100),p=u.passedUnitTests.includes(t.id),m=P(t.id),l=t.skills.map(r=>{let c=$(r.id),x=I(c),y=(u.diagnosticGaps||[]).includes(r.id)&&c<100;return n`
        <div class="skill-row">
          <div class="skill-row__left">
            <button class="m-sq m-sq--${x}" data-py-open-skill="${r.id}" title="${E(c)}">${c>=100?"👑":c}</button>
            <div class="u-min-w-0 u-flex-grow">
              <div class="pms-chips-min">
                <a href="#${o.routePrefix}/skill/${r.id}" class="skill-row__title pms-node-link">${r.id} · ${r.title}</a>
                ${y?n`<span class="echelon-badge echelon-badge--gap">🎯 Пробел диагностики</span>`:""}
              </div>
            </div>
          </div>
          <div class="skill-row__badges">
            <a href="#${o.routePrefix}/skill/${r.id}" class="btn btn-ghost skill-row__open-btn u-btn-sm">Открыть →</a>
          </div>
        </div>`});return n`
      <div class="unit-card" data-unit-card="${t.id}" data-unit-tier="${m}">
        <div class="unit-card__head">
          <div class="u-min-w-0 u-flex-grow">
            <div class="pms-meta-row">
              <span class="topic-badge u-m0">Урок ${t.id} · ${e}/${b} MP · ${d}%</span>
            </div>
            <h2>${F(t.id,t.title)}</h2>
          </div>
          <div class="pms-inline-fixed">
            <a href="#${o.routePrefix}/unittest/${t.id}" class="btn ${p?"btn-primary":"btn-clay unit-test-btn"} pms-chip-nowrap">
              ${p?"👑 Зачёт сдан":"⚡ Рубежный зачёт "+t.id}
            </a>
          </div>
        </div>
        ${z(d,"u-mb-10")}
        ${l}
      </div>`}function pt(o){B();let t=S[o]||S.python;a.lastTrackKey&&a.lastTrackKey!==t.key&&(a.tier="all"),a.lastTrackKey=t.key;let e=t.skills,b=t.data,d=A(t.key),p=K(t.key),m=Math.round(d/(p||1)*100),l=e.filter(s=>$(s.id)>=100).length,r=e.filter(s=>{let i=$(s.id);return i>=80&&i<100}).length,c=e.filter(s=>{let i=$(s.id);return i>0&&i<80}).length,x=N(H()),y=u.unitSortMode||"priority",J=O(),Y=e.map(s=>{let i=$(s.id),k=I(i),M=j(s.id);return n`<button class="m-sq m-sq--${k}" data-py-open-skill="${s.id}" title="[Эшелон ${M}] ${s.id} ${s.title} – ${E(i)}">${i>=100?"👑":i||""}</button>`}),f=t.key==="backend"&&a.backendPart!=="all"?b.units.filter(s=>a.backendPart==="prod"?["3.5","3.6","3.7","3.8"].includes(s.id):s.id===a.backendPart):b.units.slice(),q="",w=a.tier==="all"?"all":D(a.tier);if(a.tier!=="all"){let s=C(w),i=f.filter(k=>V(k.id)===w);i.length>0?f=i:q=n`<div class="notice pms-action-btn">В этом модуле нет уроков из «${s.title}» – показаны все уроки модуля.</div>`}y==="priority"&&(f=f.slice().sort((s,i)=>{let k=P(s.id),M=P(i.id);if(k!==M)return k-M;let Z=g[s.id]!==void 0?g[s.id]:999,tt=g[i.id]!==void 0?g[i.id]:999;return Z-tt}));let Q=ct(t,y,w,J,q),v=f.map(s=>dt(t,s)),W=v.length>0?v[0]:"",X=v.length>1?n`<details class="cocoon-details"><summary><span>📚 Остальные уроки (${v.length-1} из ${v.length}) · раскрыть ▾</span></summary>${v.slice(1)}</details>`:"",h=G(null,t.key)||e[0],L=h?.kIds?.find(s=>!u.readNotes.includes(s))||h?.kIds?.[0]||"",U=L&&R?.[L]||null,T=U?(U.title||"").replace(/^К-\d+\s*[:·•-]\s*/i,"").trim():"";return n`
    <div class="container">
      <div class="cd-box u-mb-10">
        <div class="cd-top">
          <span class="cd-title">${t.shortTitle||t.title}<span class="sr-only"> ${t.title}</span></span>
          <span class="cd-count">${d} / ${p} MP (${m}%)</span>
        </div>
        <div class="cd-bar cd-bar-track">${_("cd-fill cd-bar-fill",Math.max(6,m))}</div>
      </div>
      <div class="cocoon-focus-card u-mb-10">
        <div class="cocoon-focus-eyebrow">✨ Фокус модуля · ${t.courseUnitRange}<span class="sr-only"> ${t.badge}</span></div>
        <div class="cocoon-focus-title">${h?h.id+" · "+h.title:t.title}</div>
        <div class="cocoon-focus-desc">${t.key==="hr"?`Следующий шаг: ${T?`«${T}»`:"теория темы"} (1. Конспект → 2. Карточки → 3. Рубежный зачёт).`:`Следующий шаг: ${T?`«${T}»`:"теория темы"} (1. Теория → 2. Карточки для запоминания → 3. Практика в IDE) с разбором Junior vs Senior.`}</div>
        <div class="pms-stack-sm">
          <button class="btn-glass-emerald btn-sprint-cta" data-quick-microstep="${t.key}">⚡ Быстрый микро-шаг ➔</button>
          <div class="pms-tools-row">
            <a href="#${t.routePrefix}/unittest/course" class="btn-glass-ruby pms-input-pad">🏆 Вызов (${t.courseUnitRange})</a>
            ${t.key==="hr"?n`<a href="#/path" class="btn btn-ghost u-btn-sm-tall">🗺️ Путь обучения</a>`:n`<a href="#${t.routePrefix}/boss" class="btn ${(u.passedBosses||[]).includes(t.key)?"btn-primary":"btn-ghost"} u-btn-sm-tall">👑 ${(u.passedBosses||[]).includes(t.key)?"Босс взят":"Босс модуля"}</a>`}
            <a href="#/docs" class="btn btn-ghost u-btn-sm-tall">📚 Справочник Python</a>
          </div>
        </div>
      </div>
      <details class="cocoon-details cocoon-details--compact">
        <summary><span>🗺️ Матрица навыков (${e.length}) и эшелоны</span><span class="meta">${l}/${e.length} 👑 ▾</span></summary>
        <div class="mastery-banner">
          <div class="pms-flex-col">
            <div class="meta">Система Мастерства (4 ступени: Не начато → Знакомство → Практика → Мастерство)<span class="sr-only"> Khan Academy Mastery System</span></div>
            <div class="pms-stat-row">
              <span class="pms-hero-stat">${d}</span>
              <span class="meta">из ${p} MP (${m}%) · Решено задач IDE: <b>${x}/401</b></span>
            </div>
            ${z(m)}
            <div class="matrix-legend">
              <span><i class="m-sq m-sq--100 pms-dot-xs">👑</i> Мастерство 100 MP (${l})</span>
              <span><i class="m-sq m-sq--80 u-icon-14"></i> Практика 80 MP (${r})</span>
              <span><i class="m-sq m-sq--50 u-icon-14"></i> Знакомство 50 MP (${c})</span>
              <span><i class="m-sq m-sq--0 u-icon-14"></i> Не начато 0 MP (${e.length-l-r-c})</span>
            </div>
          </div>
          <div>
            <div class="meta pms-label-gap">Карта ${e.length} навыков (нажми на клетку):</div>
            <div style="display:grid;grid-template-columns:repeat(${t.cols||7}, 26px);gap:5px;">
              ${Y}
            </div>
          </div>
        </div>
        ${Q}
      </details>
      ${W}
      ${X}
    </div>`}export{ot as checkHorizonBeacon,st as closeIdeNoteModal,rt as closeSilkSheet,lt as handleSilkActionClick,et as openChapterSheet,nt as openSilkSheet,it as viewPathSerpentine,pt as viewPythonMastery,at as viewPythonSkill};
