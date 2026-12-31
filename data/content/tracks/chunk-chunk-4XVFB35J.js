import{a as H,b as N,c as B,d as k}from"./chunk-chunk-H25BCYZE.js";import{Lb as C,Pf as F,Tc as w,Ub as P,Va as b,Yc as x,_b as E,_d as L,ba as g,cc as R,f,fa as h,hc as I,jb as D,kb as S,mb as M,nd as z,p as y,r as l,s as T}from"./chunk-chunk-XCU4AE5T.js";function X(a){let s=Math.abs(Number(a)||0)%100,o=s%10;return s>=11&&s<=19?"тем":o===1?"тема":o>=2&&o<=4?"темы":"тем"}function j(a){let s=a.activeEchProg?a.activeEchProg.tier:1,o=a.activeEchProg?a.activeEchProg.shortTitle||"":"Старт",p=a.activeEchProg&&Number(a.activeEchProg.pct)||0,u=x().map(e=>w(e.id)).filter(e=>e&&!e.isInDevelopment&&e.totalSkills>0),t=a.activeEchProg?Math.max(0,(Number(a.activeEchProg.totalSkills)||0)-(Number(a.activeEchProg.masteredCount)||0)):0,c=a.activeEchProg?t>0?`Осталось ${t} ${X(t)} до закрытия эшелона`:"Эшелон закрыт ✓":"",i=u.map(e=>{let d=e.pct>=100,r=!d&&a.activeEchProg&&e.id===a.activeEchProg.id,v=e.shortTitle||e.title||"Эшелон "+e.tier,n=d?"✓":r?"●":"Э"+e.tier;return l`
        <a href="#/map" class="dash-horizon__node${d?" is-done":r?" is-current":""}">
          <div class="dash-horizon__node-top">
            <span class="dash-horizon__node-name"><span class="dash-horizon__node-mark" aria-hidden="true">${n}</span><span>${v}</span></span>
            <span class="dash-horizon__node-pct">${e.pct>0?e.pct+"%":"—"}</span>
          </div>
          ${k(e.pct)}
        </a>`});return l`
    <div class="dash-glass dash-horizon">
      <div class="dash-horizon__head">
        <div class="dash-rhythm__left">
          <span class="dash-rhythm__rank">${a.readinessRank}</span>
          ${a.activeEchProg?l`<span class="dash-rhythm__ech-pill">Эшелон ${s} · ${o} <b>${p}%</b></span>`:""}
        </div>
        ${c?l`<span class="dash-horizon__remaining">${c}</span>`:""}
      </div>
      ${i.length>0?l`<div class="dash-horizon__rail" style="--ech-count:${Math.max(1,Math.min(6,u.length))};">${i}</div>`:""}
    </div>`}function O(a){let s=h&&h.dailyXpByDate&&typeof h.dailyXpByDate=="object"?h.dailyXpByDate:{},o=[],p=!1,u=new Date;for(let c=6;c>=0;c--){let i=new Date(u.getFullYear(),u.getMonth(),u.getDate()-c),e=i.getFullYear()+"-"+String(i.getMonth()+1).padStart(2,"0")+"-"+String(i.getDate()).padStart(2,"0"),d=Number(s[e])||0;d>0&&(p=!0),o.push({iso:e,xp:d})}let t=Math.min(7,Math.max(0,a.streakDays));return T(o.map((c,i)=>{if(p){let e=c.xp>=a.dailyGoal?" is-goal":c.xp>0?" is-hit":"";return l`<span class="dash-rhythm-cell${e}" title="${c.iso}: ${c.xp} XP"></span>`}return l`<span class="dash-rhythm-cell${t>0&&i>=7-t?" is-hit":""}"></span>`}))}function G(){let a=g.stateRevision||1,s=D(),o=Array.isArray(b)?b.length:404,p=g.dashCapitalMemo||null;if(p&&p.rev===a&&p.solvedRef===s&&p.totalIdeTasks===o)return p;let u=h&&h.cardSrs&&typeof h.cardSrs=="object"?h.cardSrs:{},t=h&&h.cardRatings&&typeof h.cardRatings=="object"?h.cardRatings:{},c=E||{},i=Object.keys(c).length>0,e=new Set,d=new Set,r=n=>{if(!i)return!0;let m=n.split(":"),$=m[0],_=parseInt(m[1],10);return z(c[$],_)};Object.keys(u).forEach(n=>{let m=u[n];m&&typeof m=="object"&&r(n)&&(d.add(n),((Number(t[n])||0)>=3||Number(m.reps)>=1||Number(m.interval)>=1||Number(m.stability)>0)&&e.add(n))}),Object.keys(t).forEach(n=>{let m=Number(t[n])||0;m>0&&r(n)&&(d.add(n),m>=3&&e.add(n))});let v={rev:a,solvedRef:s,totalIdeTasks:o,knownCardsCount:e.size,studiedCardsCount:d.size,solvedIdeCount:S(s)};return g.dashCapitalMemo=v,v}function V(){let s=[{key:"python",name:"Python Core",baseRole:"Фундамент"},{key:"web",name:"Web & HTTP",baseRole:"Фундамент"},{key:"backend",name:"FastAPI & DRF",baseRole:"Следующий этап"},{key:"databases",name:"SQL и БД",baseRole:"Следующий этап"},{key:"algorithms",name:"Алгоритмы",baseRole:"Следующий этап"},{key:"architecture",name:"Архитектура",baseRole:"Следующий этап"},{key:"infra",name:"Docker & Инфра",baseRole:"Следующий этап"}].map(t=>{let c=L(t.key),i=Number(c.pct)||0,e=Number(c.m)||0,d=Number(c.total)||0,r=i>=100?"Закрыто":i>=60?"Фундамент":i>0?"В фокусе":t.baseRole,v=d%10===1&&d%100!==11?"темы":"тем";return{...t,pct:i,role:r,countLabel:d>0?`${e} из ${d} ${v}`:"—"}}),o=g.dashTrackFilter||"all",p=s.filter(t=>o==="high"?t.pct>=60:o==="active"?t.pct<60:!0),u=p.length>0?p.map(t=>l`
          <a href="#/map" data-ui-track="${t.key}" class="dash-glass dash-track-item">
            <div class="dash-track-item__top">
              <span class="dash-track-item__name">${t.name}</span>
              <span class="dash-track-item__pct${t.pct>0?" is-pos":""}">${t.pct>0?t.pct+"%":"—"}</span>
            </div>
            ${k(t.pct)}
            <div class="dash-track-item__sub"><span class="dash-track-item__role">${t.role}</span><span class="dash-track-item__count">${t.countLabel}</span></div>
          </a>`):l`<div class="dash-glass dash-tracks-empty">В этой категории пока нет направлений — продолжай текущий маршрут.</div>`;return l`
    <div class="dash-tracks-wrap">
      <div class="dash-tracks-head">
        <span class="dash-tracks__title">Направления бэкенда</span>
        <div class="dash-tabs" role="group" aria-label="Фильтр направлений">
          <button type="button" class="dash-tab-btn${o==="all"?" is-active":""}" aria-pressed="${o==="all"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="all">Все (7)</button>
          <button type="button" class="dash-tab-btn${o==="high"?" is-active":""}" aria-pressed="${o==="high"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="high">Освоено &gt; 60%</button>
          <button type="button" class="dash-tab-btn${o==="active"?" is-active":""}" aria-pressed="${o==="active"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="active">В процессе</button>
        </div>
      </div>
      <div class="dash-tracks">${u}</div>
    </div>`}function na(){let a=F(),s=G(),o=s.totalIdeTasks>0?Math.min(100,Math.round(s.solvedIdeCount/s.totalIdeTasks*100)):0,p=s.studiedCardsCount>0?Math.min(100,Math.round(s.knownCardsCount/s.studiedCardsCount*100)):o,u=a.dailyGoal>0?Math.floor(a.tXp/a.dailyGoal):0,t=a.goalPct>=100?u>=2?`Цель дня закрыта · ×${u}`:"Цель дня закрыта ✓":`${a.tXp} из ${a.dailyGoal} XP сегодня`,c=a.isSrs?"":l`<div class="dash-stages${a.stages.length===3?" dash-stages--3":""}">${a.stages.map((r,v)=>{let n=r.key==="theory"?"ТЕОРИЯ":r.key==="cards"?"КАРТОЧКИ":r.key==="practice"?"ПРАКТИКА":"ЗАЧЁТ";return l`<a href="${r.href}" class="dash-stage-pill${r.done?" is-done":r.active?" is-active":""}"><span>${r.done?"✓":r.active?"●":"○"}</span><span>${String(v+1).padStart(2,"0")} ${n}</span></a>`})}</div>`,i=a.curUnitSkills.map((r,v)=>{let n=String(r.title||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").replace(/^[·•-]\s*/,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),m=I(r.id)>=100,$=a.focusTargetSk&&r.id===a.focusTargetSk.id,_=R(r.id),A=_?`#${_.routePrefix}/skill/${r.id}`:`#/lesson/${r.id}`;return l`<a href="${A}" class="dash-spoiler__row${$?" is-cur":""}"><span>${v+1}. ${n}</span><span class="c-dash-spoiler-mark${m||$?" c-dash-spoiler-mark--active":""}">${m?"✓":$?"●":"○"}</span></a>`}),e=a.isSrs&&a.srsDue>15?"Спокойный мини-спринт из 15 карточек — остальное подождёт":a.sub,d=a.isSrs&&a.srsDue>15?"Начать спринт (15)":a.dashBtnText||"Продолжить";return l`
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
          <div class="dash-dock__sub">${t}</div>
        </a>
        <a href="#/practice" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Освоенный капитал</span>
            <span class="dash-dock__val dash-dock__val--accent">${s.knownCardsCount}<em> ${P(s.knownCardsCount)}</em></span>
          </div>
          ${k(p)}
          <div class="dash-dock__sub">Zen IDE: ${s.solvedIdeCount} из ${s.totalIdeTasks} задач</div>
        </a>
      </div>
      <div class="dash-card ${a.isSrs?"dash-card--srs":""}">
        <div class="dash-eyebrow"><span class="pulse-dot ${a.isSrs?"dash-dot--amber":""}" aria-hidden="true"></span><span>${a.eyebrow}</span></div>
        <h1 class="dash-title">${a.dashTitle}</h1>
        <p class="dash-sub">${e}</p>
        ${c}
        ${a.pct>0?l`<div class="dash-progress-row"><div class="dash-progress" role="progressbar" aria-valuenow="${a.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогресс">${B("dash-progress__fill",a.pct)}</div><span class="dash-progress-pct">${a.pct}%</span></div>`:""}
        <div class="dash-cta-row">
          <a href="${a.href}" class="dominant-btn btn-dominant-cta cocoon-focus-cta dash-cta" title="${a.tip}"><span>${d}</span></a>
          <a href="${a.secondaryHref}" class="dash-secondary">${a.secondaryHtml}</a>
        </div>
      </div>
      ${a.curUnitSkills.length>0?l`<details class="dash-glass dash-spoiler"${y("open",!!h.dashAccordionOpen)} data-dash-accordion="1">
          <summary>
            <span class="dash-spoiler__title"><span class="dash-spoiler__chev" aria-hidden="true">▸</span><span>Темы модуля: ${a.cleanUnitTitle}</span></span>
            <span class="dash-spoiler__meta"><span>${a.unitDoneCount} из ${a.unitTotal}</span><a href="#/path" class="dash-spoiler__path" data-ui-stop="1">Путь обучения</a></span>
          </summary>
          <div class="dash-spoiler__list">${i}</div>
        </details>`:""}
      ${V()}
    </div>`}globalThis.document&&!g.__dashAccordionToggleBound&&(g.__dashAccordionToggleBound=!0,document.addEventListener("toggle",a=>{let s=a&&a.target;if(s&&s.matches&&s.matches("details[data-dash-accordion]")){h.dashAccordionOpen=!!s.open;try{M(h)}catch(o){globalThis.console?.warn?.("[academy]",o)}}},!0));function ia(){let a=document.getElementById("echelon-triumph-modal-backdrop");a&&(a.style.display="flex",H(a),C("mastery"))}function da(){let a=document.getElementById("echelon-triumph-modal-backdrop");a&&(N(a),a.style.display="none")}function la(a){g.dashTrackFilter=a||"all",f()}export{na as a,ia as b,da as c,la as d};
