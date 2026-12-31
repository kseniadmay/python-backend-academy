import{a as H,b as N,c as B,d as k}from"./chunk-chunk-SSNOV3E6.js";import{Bc as x,Db as E,Dd as L,Hb as R,Ma as D,Mb as I,Na as S,Pa as M,Sc as z,ca as g,f,ga as m,mb as C,q as y,rf as F,s as l,t as T,wa as b,wc as w,xb as P}from"./chunk-chunk-IR53S3FV.js";function X(a){let e=Math.abs(Number(a)||0)%100,o=e%10;return e>=11&&e<=19?"тем":o===1?"тема":o>=2&&o<=4?"темы":"тем"}function j(a){let e=a.activeEchProg?a.activeEchProg.tier:1,o=a.activeEchProg?a.activeEchProg.shortTitle||"":"Старт",h=a.activeEchProg&&Number(a.activeEchProg.pct)||0,p=x().map(t=>w(t.id)).filter(t=>t&&!t.isInDevelopment&&t.totalSkills>0),s=a.activeEchProg?Math.max(0,(Number(a.activeEchProg.totalSkills)||0)-(Number(a.activeEchProg.masteredCount)||0)):0,c=a.activeEchProg?s>0?`Осталось ${s} ${X(s)} до закрытия эшелона`:"Эшелон закрыт ✓":"",i=p.map(t=>{let d=t.pct>=100,r=!d&&a.activeEchProg&&t.id===a.activeEchProg.id,v=t.shortTitle||t.title||"Эшелон "+t.tier,n=d?"✓":r?"●":"Э"+t.tier;return l`
        <a href="#/map" class="dash-horizon__node${d?" is-done":r?" is-current":""}">
          <div class="dash-horizon__node-top">
            <span class="dash-horizon__node-name"><span class="dash-horizon__node-mark" aria-hidden="true">${n}</span><span>${v}</span></span>
            <span class="dash-horizon__node-pct">${t.pct>0?t.pct+"%":"–"}</span>
          </div>
          ${k(t.pct)}
        </a>`});return l`
    <div class="dash-glass dash-horizon">
      <div class="dash-horizon__head">
        <div class="dash-rhythm__left">
          <span class="dash-rhythm__rank">${a.readinessRank}</span>
          ${a.activeEchProg?l`<span class="dash-rhythm__ech-pill">Эшелон ${e} · ${o} <b>${h}%</b></span>`:""}
        </div>
        ${c?l`<span class="dash-horizon__remaining">${c}</span>`:""}
      </div>
      ${i.length>0?l`<div class="dash-horizon__rail" style="--ech-count:${Math.max(1,Math.min(6,p.length))};">${i}</div>`:""}
    </div>`}function O(a){let e=m?.dailyXpByDate&&typeof m.dailyXpByDate=="object"?m.dailyXpByDate:{},o=[],h=!1,p=new Date;for(let c=6;c>=0;c--){let i=new Date(p.getFullYear(),p.getMonth(),p.getDate()-c),t=i.getFullYear()+"-"+String(i.getMonth()+1).padStart(2,"0")+"-"+String(i.getDate()).padStart(2,"0"),d=Number(e[t])||0;d>0&&(h=!0),o.push({iso:t,xp:d})}let s=Math.min(7,Math.max(0,a.streakDays));return T(o.map((c,i)=>{if(h){let t=c.xp>=a.dailyGoal?" is-goal":c.xp>0?" is-hit":"";return l`<span class="dash-rhythm-cell${t}" title="${c.iso}: ${c.xp} XP"></span>`}return l`<span class="dash-rhythm-cell${s>0&&i>=7-s?" is-hit":""}"></span>`}))}function G(){let a=g.stateRevision||1,e=D(),o=Array.isArray(b)?b.length:404,h=g.dashCapitalMemo||null;if(h&&h.rev===a&&h.solvedRef===e&&h.totalIdeTasks===o)return h;let p=m?.cardSrs&&typeof m.cardSrs=="object"?m.cardSrs:{},s=m?.cardRatings&&typeof m.cardRatings=="object"?m.cardRatings:{},c=E||{},i=Object.keys(c).length>0,t=new Set,d=new Set,r=n=>{if(!i)return!0;let u=n.split(":"),$=u[0],_=parseInt(u[1],10);return z(c[$],_)};Object.keys(p).forEach(n=>{let u=p[n];u&&typeof u=="object"&&r(n)&&(d.add(n),((Number(s[n])||0)>=3||Number(u.reps)>=1||Number(u.interval)>=1||Number(u.stability)>0)&&t.add(n))}),Object.keys(s).forEach(n=>{let u=Number(s[n])||0;u>0&&r(n)&&(d.add(n),u>=3&&t.add(n))});let v={rev:a,solvedRef:e,totalIdeTasks:o,knownCardsCount:t.size,studiedCardsCount:d.size,solvedIdeCount:S(e)};return g.dashCapitalMemo=v,v}function V(){let e=[{key:"python",name:"Python Core",baseRole:"Фундамент"},{key:"web",name:"Web & HTTP",baseRole:"Фундамент"},{key:"backend",name:"FastAPI & DRF",baseRole:"Следующий этап"},{key:"databases",name:"SQL и БД",baseRole:"Следующий этап"},{key:"algorithms",name:"Алгоритмы",baseRole:"Следующий этап"},{key:"architecture",name:"Архитектура",baseRole:"Следующий этап"},{key:"infra",name:"Docker & Инфра",baseRole:"Следующий этап"}].map(s=>{let c=L(s.key),i=Number(c.pct)||0,t=Number(c.m)||0,d=Number(c.total)||0,r=i>=100?"Закрыто":i>=60?"Фундамент":i>0?"В фокусе":s.baseRole,v=d%10===1&&d%100!==11?"темы":"тем";return{...s,pct:i,role:r,countLabel:d>0?`${t} из ${d} ${v}`:"–"}}),o=g.dashTrackFilter||"all",h=e.filter(s=>o==="high"?s.pct>=60:o==="active"?s.pct<60:!0),p=h.length>0?h.map(s=>l`
          <a href="#/map" data-ui-track="${s.key}" class="dash-glass dash-track-item">
            <div class="dash-track-item__top">
              <span class="dash-track-item__name">${s.name}</span>
              <span class="dash-track-item__pct${s.pct>0?" is-pos":""}">${s.pct>0?s.pct+"%":"–"}</span>
            </div>
            ${k(s.pct)}
            <div class="dash-track-item__sub"><span class="dash-track-item__role">${s.role}</span><span class="dash-track-item__count">${s.countLabel}</span></div>
          </a>`):l`<div class="dash-glass dash-tracks-empty">В этой категории пока нет направлений – продолжай текущий маршрут.</div>`;return l`
    <div class="dash-tracks-wrap">
      <div class="dash-tracks-head">
        <span class="dash-tracks__title">Направления бэкенда</span>
        <div class="dash-tabs" role="group" aria-label="Фильтр направлений">
          <button type="button" class="dash-tab-btn${o==="all"?" is-active":""}" aria-pressed="${o==="all"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="all">Все (7)</button>
          <button type="button" class="dash-tab-btn${o==="high"?" is-active":""}" aria-pressed="${o==="high"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="high">Освоено &gt; 60%</button>
          <button type="button" class="dash-tab-btn${o==="active"?" is-active":""}" aria-pressed="${o==="active"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="active">В процессе</button>
        </div>
      </div>
      <div class="dash-tracks">${p}</div>
    </div>`}function na(){let a=F(),e=G(),o=e.totalIdeTasks>0?Math.min(100,Math.round(e.solvedIdeCount/e.totalIdeTasks*100)):0,h=e.studiedCardsCount>0?Math.min(100,Math.round(e.knownCardsCount/e.studiedCardsCount*100)):o,p=a.dailyGoal>0?Math.floor(a.tXp/a.dailyGoal):0,s=a.goalPct>=100?p>=2?`Цель дня закрыта · ×${p}`:"Цель дня закрыта ✓":`${a.tXp} из ${a.dailyGoal} XP сегодня`,c=a.isSrs?"":l`<div class="dash-stages${a.stages.length===3?" dash-stages--3":""}">${a.stages.map((r,v)=>{let n=r.key==="theory"?"ТЕОРИЯ":r.key==="cards"?"КАРТОЧКИ":r.key==="practice"?"ПРАКТИКА":"ЗАЧЁТ";return l`<a href="${r.href}" class="dash-stage-pill${r.done?" is-done":r.active?" is-active":""}"><span>${r.done?"✓":r.active?"●":"○"}</span><span>${String(v+1).padStart(2,"0")} ${n}</span></a>`})}</div>`,i=a.curUnitSkills.map((r,v)=>{let n=String(r.title||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").replace(/^[·•-]\s*/,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),u=I(r.id)>=100,$=a.focusTargetSk&&r.id===a.focusTargetSk.id,_=R(r.id),A=_?`#${_.routePrefix}/skill/${r.id}`:`#/lesson/${r.id}`;return l`<a href="${A}" class="dash-spoiler__row${$?" is-cur":""}"><span>${v+1}. ${n}</span><span class="c-dash-spoiler-mark${u||$?" c-dash-spoiler-mark--active":""}">${u?"✓":$?"●":"○"}</span></a>`}),t=a.isSrs&&a.srsDue>15?"Спокойный мини-спринт из 15 карточек – остальное подождёт":a.sub,d=a.isSrs&&a.srsDue>15?"Начать спринт (15)":a.dashBtnText||"Продолжить";return l`
    <div class="container dashboard-container dash-stage">
      ${j(a)}
      <div class="dash-glass dash-dock">
        <a href="#/path" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Ритм</span>
            <span class="dash-dock__val dash-dock__val--amber">${a.streakDays}<em> ${a.streakDays>0?"дн. подряд":"дн."}</em></span>
          </div>
          <div class="dash-rhythm-strip" role="img" aria-label="Активность за 7 дней">${O(a)}</div>
          <div class="dash-dock__sub">${a.streakDays>0?"Серия активности · последние 7 дн.":"Сделай первый шаг сегодня"}</div>
        </a>
        <a href="${a.lessonDirectRoute}" class="dash-dock__col${a.goalPct>=100?" is-goal-done":""}">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Итог дня</span>
            <span class="dash-dock__val${a.tXp>0?" dash-dock__val--accent":""}">${a.tXp}<em> XP</em></span>
          </div>
          ${k(a.goalPct)}
          <div class="dash-dock__sub">${s}</div>
        </a>
        <a href="#/practice" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Освоенный капитал</span>
            <span class="dash-dock__val dash-dock__val--accent">${e.knownCardsCount}<em> ${P(e.knownCardsCount)}</em></span>
          </div>
          ${k(h)}
          <div class="dash-dock__sub">Zen IDE: ${e.solvedIdeCount} из ${e.totalIdeTasks} задач</div>
        </a>
      </div>
      <div class="dash-card ${a.isSrs?"dash-card--srs":""}">
        <div class="dash-eyebrow"><span class="pulse-dot ${a.isSrs?"dash-dot--amber":""}" aria-hidden="true"></span><span>${a.eyebrow}</span></div>
        <h1 class="dash-title">${a.dashTitle}</h1>
        <p class="dash-sub">${t}</p>
        ${c}
        ${a.pct>0?l`<div class="dash-progress-row"><div class="dash-progress" role="progressbar" aria-valuenow="${a.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогресс">${B("dash-progress__fill",a.pct)}</div><span class="dash-progress-pct">${a.pct}%</span></div>`:""}
        <div class="dash-cta-row">
          <a href="${a.href}" class="dominant-btn btn-dominant-cta cocoon-focus-cta dash-cta" title="${a.tip}"><span>${d}</span></a>
          <a href="${a.secondaryHref}" class="dash-secondary">${a.secondaryHtml}</a>
        </div>
      </div>
      ${a.curUnitSkills.length>0?l`<details class="dash-glass dash-spoiler"${y("open",!!m.dashAccordionOpen)} data-dash-accordion="1">
          <summary>
            <span class="dash-spoiler__title"><span class="dash-spoiler__chev" aria-hidden="true">▸</span><span>Темы модуля: ${a.cleanUnitTitle}</span></span>
            <span class="dash-spoiler__meta"><span>${a.unitDoneCount} из ${a.unitTotal}</span><a href="#/path" class="dash-spoiler__path" data-ui-stop="1">Путь обучения</a></span>
          </summary>
          <div class="dash-spoiler__list">${i}</div>
        </details>`:""}
      ${V()}
    </div>`}globalThis.document&&!g.__dashAccordionToggleBound&&(g.__dashAccordionToggleBound=!0,document.addEventListener("toggle",a=>{let e=a?.target;if(e?.matches?.("details[data-dash-accordion]")){m.dashAccordionOpen=!!e.open;try{M(m)}catch(o){globalThis.console?.warn?.("[academy]",o)}}},!0));function ia(){let a=document.getElementById("echelon-triumph-modal-backdrop");a&&(a.style.display="flex",H(a),C("mastery"))}function da(){let a=document.getElementById("echelon-triumph-modal-backdrop");a&&(N(a),a.style.display="none")}function la(a){g.dashTrackFilter=a||"all",f()}export{na as a,ia as b,da as c,la as d};
