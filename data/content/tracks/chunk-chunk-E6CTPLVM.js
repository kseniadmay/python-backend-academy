import{If as lt,Jc as w,Kb as et,Qb as at,Rc as X,Sc as S,Tb as rt,Ua as y,Vb as v,Xc as R,Zb as nt,ba as g,bc as I,be as it,da as Q,ea as u,f as b,gc as k,ib as P,ja as N,jb as tt,ka as G,la as z,lb as st,ma as M,md as ot,na as F,oa as Z,p as U,pa as D,qa as j,r as p,ra as J,s as E,sa as C,t as O,uf as A,w as K}from"./chunk-chunk-L6JY6CND.js";function ct(){let t=[],s=new Set;return Object.values(v).forEach(e=>{(e.skills||[]).forEach(a=>{s.has(a.id)||(s.add(a.id),t.push(a))})}),t}function T(t){return p`<div class="dash-progress">${A(`dash-progress__fill${t<=0?" is-zero":""}`,t)}</div>`}function V(){let t=new Date;return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}function L(t,s){if(!t)return!1;Q();let e=s||V();if(k(t.id)<100&&Array.isArray(u.diagnosticGaps)&&u.diagnosticGaps.includes(t.id))return!0;let o=at(t);if(o.length>0&&u.cardSrs&&typeof u.cardSrs=="object"){let n=Object.keys(u.cardSrs);for(let l=0;l<o.length;l++){let i=o[l]+":";for(let d=0;d<n.length;d++)if(n[d].indexOf(i)===0){let c=u.cardSrs[n[d]];if(c&&(Number(c.lastGrade)===1||c.dueDate&&String(c.dueDate)<=e))return!0}}}let r=Array.isArray(t.kIds)?t.kIds:[];if(r.length>0)for(let n=0;n<r.length;n++){let l=it(r[n]);if(l&&l.isDue)return!0}return!1}function Y(t,s){let e=k(t.id);return L(t,s)?"srs":e>=100?"mastered":e>0?"inprogress":"ahead"}function W(t){return String(t||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").trim()}function B(t){let s=K;if(s[t])return s[t].title;let e=v[t];return e?String(e.shortTitle||e.title||"").replace(/^[^\wА-Яа-яЁё]+\s*/,"").replace(/^Модуль\s+\d+\s*[·•:-]\s*/i,"").trim():"Направление"}function dt(t){let s=I(t.id);return"#"+(t.routePrefix||s&&s.routePrefix||"/python")+"/skill/"+t.id}function ht(){let t=V();return z==="echelons"?R().map(a=>{let o=S(a.id),r=o&&o.skills||[],n=r.filter(d=>k(d.id)>=100).length,l=r.filter(d=>L(d,t)).length,i=r.length>0?Math.round(r.reduce((d,c)=>d+k(c.id),0)/r.length):0;return{key:a.id,title:a.shortTitle||a.title,skills:r,total:r.length,mastered:n,srsCount:l,pct:i}}):["hr","python","web","backend","databases","algorithms","architecture","infra"].filter(e=>v[e]&&Array.isArray(v[e].skills)&&v[e].skills.length>0).map(e=>{let a=v[e].skills,o=a.filter(l=>k(l.id)>=100).length,r=a.filter(l=>L(l,t)).length,n=Math.round(a.reduce((l,i)=>l+k(i.id),0)/(a.length||1));return{key:e,title:B(e),skills:a,total:a.length,mastered:o,srsCount:r,pct:n}})}function ut(t,s,e){return t.length?E(t.map(a=>{let o=k(a.id),r=L(a,e),n=r?"srs":o>=100?"mastered":o>0?"inprogress":"ahead",l=n==="mastered"?" mx-skill-disc--done":n==="srs"?" mx-skill-disc--warn":n==="inprogress"?" mx-skill-disc--active":"",i=n==="mastered"?"✓":n==="srs"?"!":n==="inprogress"?"●":"○",d=n==="inprogress"?" mx-skill-link--active":"",c=W(a.title),m=B(a.trackKey),h=dt(a);return p`
      <a href="${h}" class="mx-skill-link${d}">
        <span class="mx-skill-link__left">
          <span class="mx-skill-disc${l}" aria-hidden="true">${i}</span>
          <span class="mx-skill-link__titles">
            <span class="mx-skill-link__name">${c}</span>
            ${s?p`<span class="mx-skill-link__domain">${m}</span>`:""}
          </span>
        </span>
        <span class="mx-skill-link__right">
          ${r?p`<span class="mx-srs-mini">SRS</span>`:""}
          <span class="mx-skill-link__pct">${o}%</span>
          <span class="mx-skill-link__go" aria-hidden="true"></span>
        </span>
      </a>`})):p`<div class="mx-empty-state">По выбранному фильтру или запросу навыки не найдены.</div>`}function mt(t){let s=V(),e=J.trim().toLowerCase(),a=e.length>0,o=ct(),r=t.find(c=>String(c.key)===String(N))||t[0],n=a?o:r?r.skills:o,l=a?n.filter(c=>{let m=W(c.title).toLowerCase(),h=B(c.trackKey).toLowerCase(),f=String(c.practiceDesc||"").toLowerCase();return m.indexOf(e)!==-1||h.indexOf(e)!==-1||f.indexOf(e)!==-1}):n,i={all:l.length,inprogress:0,srs:0,mastered:0,ahead:0};l.forEach(c=>{let m=Y(c,s);i[m]++});let d=l.filter(c=>D==="all"?!0:Y(c,s)===D);return{activeGroup:r,isGlobalSearch:a,counts:i,filtered:d,todayKey:s}}function q(){let t=ht(),s=mt(t),e=document.getElementById("mx-focus-title"),a=document.getElementById("mx-focus-sub"),o=document.getElementById("mx-skills-container"),r=document.getElementById("mx-filter-tablist");e&&(e.textContent=s.isGlobalSearch?"Результаты поиска по всем направлениям":s.activeGroup?s.activeGroup.title:"Навыки"),a&&(a.textContent=s.isGlobalSearch?`Найдено навыков: ${s.filtered.length}`:`Показано ${s.filtered.length} из ${s.counts.all} навыков`),r&&r.querySelectorAll("[data-mx-filter]").forEach(n=>{let l=n.getAttribute("data-mx-filter");n.setAttribute("aria-selected",String(l===D));let i=n.querySelector(".mx-tab__cnt");i&&s.counts[l]!==void 0&&(i.textContent=String(s.counts[l]))}),o&&O(o,ut(s.filtered,s.isGlobalSearch,s.todayKey))}function Nt(t,s,e){let a=function(r){let n=k(r.id),l=Y(r,e),i=W(r.title),d=B(r.trackKey),c=dt(r);return p`<a href="${c}" class="mx-heat-tile mx-heat-tile--${l}" title="${i} · ${n}%" aria-label="${i} (${n}%)" data-ui-heat-title="${i}" data-ui-heat-dom="${d}" data-ui-heat-pct="${n}"></a>`};return p`<div class="mx-heat-grid" role="list" aria-label="Тепловая карта навыков">${(F==="all"?t:s||t).map(a)}</div>`}function ft(t){if(t==="all"){if(X){let a=[];if(X("all").forEach(o=>{(o.skills||[]).forEach(r=>{a.push(r)})}),a.length>0)return a}return ct()}if(w[String(t)]){let a=S(String(t));return a&&a.skills||[]}let s=String(t).match(/^(?:tier)?([1-4])$/);if(s){let a=S(Number(s[1]));return a&&a.skills||[]}let e=v[String(t)]||v.python;return e&&e.skills||[]}function pt(t="all"){let s=g.stateRevision||1,e=P(),a=Array.isArray(y)?y.length:0,o=globalThis.window?g.khanMasteryMemo||(g.khanMasteryMemo={rev:-1,solvedRef:null,ideLen:-1,map:Object.create(null)}):null;if(o){if(o.rev!==s||o.solvedRef!==e||o.ideLen!==a)o.rev=s,o.solvedRef=e,o.ideLen=a,o.map=Object.create(null);else if(Object.prototype.hasOwnProperty.call(o.map,t))return o.map[t]}let r=ft(t),n=r.length||1,l=0,i=0,d=0,c=0,m=0,h=0;r.forEach(H=>{let x=k(H.id);h+=x,x>=100?l++:x>=80?i++:x>=50?d++:x>0?c++:m++});let f=n*100,_=Math.round(h/f*100),$={targetKey:t,total:n,m:l,p:i,f:d,pr:c,n:m,sumMp:h,maxMp:f,pct:_,skills:r};return o&&(o.map[t]=$),$}function Gt(t,s,e){let a=document.getElementById("mx-heat-preview");a&&O(a,p`<span class="u-fw-600 u-ink">${t}</span><span class="mx-num u-muted u-shrink-0">${s} · ${e}%</span>`)}function zt(t){Z(t==="domains"||t==="echelons"?t:"all"),M(F==="echelons"?"echelons":"domains"),b()}function Ft(t){G(t||"python"),z==="echelons"&&w[String(t)]?M("echelons"):v[String(t)]?M("domains"):w[String(t)]&&M("echelons"),C(""),(location.hash.startsWith("#/map")||location.hash.startsWith("#/matrix")||location.hash.startsWith("#/skills"))&&b()}function jt(t){j(t||"all"),q()}function Xt(t){C(String(t||"")),q()}function Yt(){j("srs"),C("");let t=document.getElementById("mx-search-input");t&&(t.value="");let s=ht(),e=s.find(a=>String(a.key)===String(N));if(!e||!e.srsCount){let a=s.find(o=>o.srsCount>0);if(a){G(a.key),b(),setTimeout(()=>{document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})},40);return}}q(),document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})}function gt(t){let s=Math.abs(Number(t)||0)%100,e=s%10;return s>=11&&s<=19?"тем":e===1?"тема":e>=2&&e<=4?"темы":"тем"}function kt(t){let s=t.activeEchProg?t.activeEchProg.tier:1,e=t.activeEchProg?t.activeEchProg.shortTitle||"":"Старт",a=t.activeEchProg&&Number(t.activeEchProg.pct)||0,o=R().map(i=>S(i.id)).filter(i=>i&&!i.isInDevelopment&&i.totalSkills>0),r=t.activeEchProg?Math.max(0,(Number(t.activeEchProg.totalSkills)||0)-(Number(t.activeEchProg.masteredCount)||0)):0,n=t.activeEchProg?r>0?`Осталось ${r} ${gt(r)} до закрытия эшелона`:"Эшелон закрыт ✓":"",l=o.map(i=>{let d=i.pct>=100,c=!d&&t.activeEchProg&&i.id===t.activeEchProg.id,m=i.shortTitle||i.title||"Эшелон "+i.tier,h=d?"✓":c?"●":"Э"+i.tier;return p`
        <a href="#/map" class="dash-horizon__node${d?" is-done":c?" is-current":""}">
          <div class="dash-horizon__node-top">
            <span class="dash-horizon__node-name"><span class="dash-horizon__node-mark" aria-hidden="true">${h}</span><span>${m}</span></span>
            <span class="dash-horizon__node-pct">${i.pct>0?i.pct+"%":"—"}</span>
          </div>
          ${T(i.pct)}
        </a>`});return p`
    <div class="dash-glass dash-horizon">
      <div class="dash-horizon__head">
        <div class="dash-rhythm__left">
          <span class="dash-rhythm__rank">${t.readinessRank}</span>
          ${t.activeEchProg?p`<span class="dash-rhythm__ech-pill">Эшелон ${s} · ${e} <b>${a}%</b></span>`:""}
        </div>
        ${n?p`<span class="dash-horizon__remaining">${n}</span>`:""}
      </div>
      ${l.length>0?p`<div class="dash-horizon__rail" style="--ech-count:${Math.max(1,Math.min(6,o.length))};">${l}</div>`:""}
    </div>`}function vt(t){let s=u&&u.dailyXpByDate&&typeof u.dailyXpByDate=="object"?u.dailyXpByDate:{},e=[],a=!1,o=new Date;for(let n=6;n>=0;n--){let l=new Date(o.getFullYear(),o.getMonth(),o.getDate()-n),i=l.getFullYear()+"-"+String(l.getMonth()+1).padStart(2,"0")+"-"+String(l.getDate()).padStart(2,"0"),d=Number(s[i])||0;d>0&&(a=!0),e.push({iso:i,xp:d})}let r=Math.min(7,Math.max(0,t.streakDays));return E(e.map((n,l)=>{if(a){let i=n.xp>=t.dailyGoal?" is-goal":n.xp>0?" is-hit":"";return p`<span class="dash-rhythm-cell${i}" title="${n.iso}: ${n.xp} XP"></span>`}return p`<span class="dash-rhythm-cell${r>0&&l>=7-r?" is-hit":""}"></span>`}))}function _t(){let t=g.stateRevision||1,s=P(),e=Array.isArray(y)?y.length:404,a=g.dashCapitalMemo||null;if(a&&a.rev===t&&a.solvedRef===s&&a.totalIdeTasks===e)return a;let o=u&&u.cardSrs&&typeof u.cardSrs=="object"?u.cardSrs:{},r=u&&u.cardRatings&&typeof u.cardRatings=="object"?u.cardRatings:{},n=nt||{},l=Object.keys(n).length>0,i=new Set,d=new Set,c=h=>{if(!l)return!0;let f=h.split(":"),_=f[0],$=parseInt(f[1],10);return ot(n[_],$)};Object.keys(o).forEach(h=>{let f=o[h];f&&typeof f=="object"&&c(h)&&(d.add(h),((Number(r[h])||0)>=3||Number(f.reps)>=1||Number(f.interval)>=1||Number(f.stability)>0)&&i.add(h))}),Object.keys(r).forEach(h=>{let f=Number(r[h])||0;f>0&&c(h)&&(d.add(h),f>=3&&i.add(h))});let m={rev:t,solvedRef:s,totalIdeTasks:e,knownCardsCount:i.size,studiedCardsCount:d.size,solvedIdeCount:tt(s)};return g.dashCapitalMemo=m,m}function $t(){let s=[{key:"python",name:"Python Core",baseRole:"Фундамент"},{key:"web",name:"Web & HTTP",baseRole:"Фундамент"},{key:"backend",name:"FastAPI & DRF",baseRole:"Следующий этап"},{key:"databases",name:"SQL и БД",baseRole:"Следующий этап"},{key:"algorithms",name:"Алгоритмы",baseRole:"Следующий этап"},{key:"architecture",name:"Архитектура",baseRole:"Следующий этап"},{key:"infra",name:"Docker & Инфра",baseRole:"Следующий этап"}].map(r=>{let n=pt(r.key),l=Number(n.pct)||0,i=Number(n.m)||0,d=Number(n.total)||0,c=l>=100?"Закрыто":l>=60?"Фундамент":l>0?"В фокусе":r.baseRole,m=d%10===1&&d%100!==11?"темы":"тем";return{...r,pct:l,role:c,countLabel:d>0?`${i} из ${d} ${m}`:"—"}}),e=g.dashTrackFilter||"all",a=s.filter(r=>e==="high"?r.pct>=60:e==="active"?r.pct<60:!0),o=a.length>0?a.map(r=>p`
          <a href="#/map" data-ui-track="${r.key}" class="dash-glass dash-track-item">
            <div class="dash-track-item__top">
              <span class="dash-track-item__name">${r.name}</span>
              <span class="dash-track-item__pct${r.pct>0?" is-pos":""}">${r.pct>0?r.pct+"%":"—"}</span>
            </div>
            ${T(r.pct)}
            <div class="dash-track-item__sub"><span class="dash-track-item__role">${r.role}</span><span class="dash-track-item__count">${r.countLabel}</span></div>
          </a>`):p`<div class="dash-glass dash-tracks-empty">В этой категории пока нет направлений — продолжай текущий маршрут.</div>`;return p`
    <div class="dash-tracks-wrap">
      <div class="dash-tracks-head">
        <span class="dash-tracks__title">Направления бэкенда</span>
        <div class="dash-tabs" role="group" aria-label="Фильтр направлений">
          <button type="button" class="dash-tab-btn${e==="all"?" is-active":""}" aria-pressed="${e==="all"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="all">Все (7)</button>
          <button type="button" class="dash-tab-btn${e==="high"?" is-active":""}" aria-pressed="${e==="high"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="high">Освоено &gt; 60%</button>
          <button type="button" class="dash-tab-btn${e==="active"?" is-active":""}" aria-pressed="${e==="active"?"true":"false"}" data-ui-click="set-dash-track-filter" data-ui-arg="active">В процессе</button>
        </div>
      </div>
      <div class="dash-tracks">${o}</div>
    </div>`}function is(){let t=lt(),s=_t(),e=s.totalIdeTasks>0?Math.min(100,Math.round(s.solvedIdeCount/s.totalIdeTasks*100)):0,a=s.studiedCardsCount>0?Math.min(100,Math.round(s.knownCardsCount/s.studiedCardsCount*100)):e,o=t.dailyGoal>0?Math.floor(t.tXp/t.dailyGoal):0,r=t.goalPct>=100?o>=2?`Цель дня закрыта · ×${o}`:"Цель дня закрыта ✓":`${t.tXp} из ${t.dailyGoal} XP сегодня`,n=t.isSrs?"":p`<div class="dash-stages${t.stages.length===3?" dash-stages--3":""}">${t.stages.map((c,m)=>{let h=c.key==="theory"?"ТЕОРИЯ":c.key==="cards"?"КАРТОЧКИ":c.key==="practice"?"ПРАКТИКА":"ЗАЧЁТ";return p`<a href="${c.href}" class="dash-stage-pill${c.done?" is-done":c.active?" is-active":""}"><span>${c.done?"✓":c.active?"●":"○"}</span><span>${String(m+1).padStart(2,"0")} ${h}</span></a>`})}</div>`,l=t.curUnitSkills.map((c,m)=>{let h=String(c.title||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").replace(/^[·•-]\s*/,"").replace(/\s*\([^)]*\)\s*$/,"").trim(),f=k(c.id)>=100,_=t.focusTargetSk&&c.id===t.focusTargetSk.id,$=I(c.id),H=$?`#${$.routePrefix}/skill/${c.id}`:`#/lesson/${c.id}`;return p`<a href="${H}" class="dash-spoiler__row${_?" is-cur":""}"><span>${m+1}. ${h}</span><span class="c-dash-spoiler-mark${f||_?" c-dash-spoiler-mark--active":""}">${f?"✓":_?"●":"○"}</span></a>`}),i=t.isSrs&&t.srsDue>15?"Спокойный мини-спринт из 15 карточек — остальное подождёт":t.sub,d=t.isSrs&&t.srsDue>15?"Начать спринт (15)":t.dashBtnText||"Продолжить";return p`
    <div class="container dashboard-container dash-stage">
      ${kt(t)}
      <div class="dash-glass dash-dock">
        <a href="#/path" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Ритм</span>
            <span class="dash-dock__val dash-dock__val--amber">${t.streakDays}<em> ${t.streakDays>0?"дн. подряд":"дн."}</em></span>
          </div>
          <div class="dash-rhythm-strip" role="img" aria-label="Активность за 7 дней">${vt(t)}</div>
          <div class="dash-dock__sub">${t.streakDays>0?"Серия активности · последние 7 дн.":"Сделай первый шаг сегодня"}</div>
        </a>
        <a href="${t.lessonDirectRoute}" class="dash-dock__col${t.goalPct>=100?" is-goal-done":""}">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Итог дня</span>
            <span class="dash-dock__val${t.tXp>0?" dash-dock__val--accent":""}">${t.tXp}<em> XP</em></span>
          </div>
          ${T(t.goalPct)}
          <div class="dash-dock__sub">${r}</div>
        </a>
        <a href="#/practice" class="dash-dock__col">
          <div class="dash-dock__top">
            <span class="dash-dock__label">Освоенный капитал</span>
            <span class="dash-dock__val dash-dock__val--accent">${s.knownCardsCount}<em> ${rt(s.knownCardsCount)}</em></span>
          </div>
          ${T(a)}
          <div class="dash-dock__sub">Zen IDE: ${s.solvedIdeCount} из ${s.totalIdeTasks} задач</div>
        </a>
      </div>
      <div class="dash-card ${t.isSrs?"dash-card--srs":""}">
        <div class="dash-eyebrow"><span class="pulse-dot ${t.isSrs?"dash-dot--amber":""}" aria-hidden="true"></span><span>${t.eyebrow}</span></div>
        <h1 class="dash-title">${t.dashTitle}</h1>
        <p class="dash-sub">${i}</p>
        ${n}
        ${t.pct>0?p`<div class="dash-progress-row"><div class="dash-progress" role="progressbar" aria-valuenow="${t.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Прогресс">${A("dash-progress__fill",t.pct)}</div><span class="dash-progress-pct">${t.pct}%</span></div>`:""}
        <div class="dash-cta-row">
          <a href="${t.href}" class="dominant-btn btn-dominant-cta cocoon-focus-cta dash-cta" title="${t.tip}"><span>${d}</span></a>
          <a href="${t.secondaryHref}" class="dash-secondary">${t.secondaryHtml}</a>
        </div>
      </div>
      ${t.curUnitSkills.length>0?p`<details class="dash-glass dash-spoiler"${U("open",!!u.dashAccordionOpen)} data-dash-accordion="1">
          <summary>
            <span class="dash-spoiler__title"><span class="dash-spoiler__chev" aria-hidden="true">▸</span><span>Темы модуля: ${t.cleanUnitTitle}</span></span>
            <span class="dash-spoiler__meta"><span>${t.unitDoneCount} из ${t.unitTotal}</span><a href="#/path" class="dash-spoiler__path" data-ui-stop="1">Путь обучения</a></span>
          </summary>
          <div class="dash-spoiler__list">${l}</div>
        </details>`:""}
      ${$t()}
    </div>`}globalThis.document&&!g.__dashAccordionToggleBound&&(g.__dashAccordionToggleBound=!0,document.addEventListener("toggle",t=>{let s=t&&t.target;if(s&&s.matches&&s.matches("details[data-dash-accordion]")){u.dashAccordionOpen=!!s.open;try{st(u)}catch(e){globalThis.console?.warn?.("[academy]",e)}}},!0));function ls(){let t=document.getElementById("echelon-triumph-modal-backdrop");t&&(t.style.display="flex",et("mastery"))}function cs(){let t=document.getElementById("echelon-triumph-modal-backdrop");t&&(t.style.display="none")}function ds(t){g.dashTrackFilter=t||"all",b()}export{ct as a,T as b,V as c,Y as d,ht as e,ut as f,mt as g,Nt as h,Gt as i,zt as j,Ft as k,jt as l,Xt as m,Yt as n,is as o,ls as p,cs as q,ds as r};
