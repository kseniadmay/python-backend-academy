import{e as Rt,i as Le}from"./chunk-chunk-KTXFWXM6.js";import{a as Ie,b as Ft}from"./chunk-chunk-U2EEK2V6.js";import{d as At,e as qt}from"./chunk-chunk-JBHNZDXF.js";import{a as _e,b as Ce}from"./chunk-chunk-US2UWHG7.js";import{b as Pe}from"./chunk-chunk-AMZT7ZXO.js";import{c as Fe,d as Me,f as xt}from"./chunk-chunk-3J7QEO5A.js";import{c as R,d as Ot,e as Bt}from"./chunk-chunk-WLTX3NON.js";import{b as B,c as $t,i as Se,k as we,p as Te}from"./chunk-chunk-XJTW5RDO.js";import{$d as $e,$e as ye,Ab as dt,Ac as Z,Bc as X,Bd as vt,D as Mt,Db as ne,Eb as tt,Fb as oe,G as Zt,Gb as re,Hb as pt,I as O,J as it,Jb as ut,Jd as ge,Kb as mt,La as Lt,Lb as D,Ma as ee,Na as _t,Oa as lt,Xd as ft,Y as nt,Yd as Et,Z as ot,_ as q,a as Kt,aa as Xt,ae as xe,ba as Y,ea as I,ed as me,f as K,fa as g,gd as Dt,ha as $,ia as T,ic as le,jb as se,jc as ce,kc as de,kd as he,m as _,ma as y,mc as It,md as be,mf as gt,n as A,o as E,oa as b,p as C,pb as ae,pc as ht,qc as Pt,r as l,rb as ie,rc as pe,s as Yt,sa as G,sb as z,sc as bt,t as Tt,tc as U,u as w,ud as ve,uf as ke,va as N,vb as ct,vc as W,w as Wt,wa as rt,wc as ue,wd as Ht,x as Vt,xa as Jt,xb as Ct,xc as V,xd as fe,ya as te,yb as j}from"./chunk-chunk-MUAQCZXB.js";function Ne(){return l`
    <div class="container">
      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div>
      <h1 class="u-mb-12">Основная часть готова</h1>
      <p>Можно сразу увидеть результат. А можно пройти ещё ${ot.length} вопросов посложнее – про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>
        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>
      </div>
    </div>`}function He(){return I(),l`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${nt.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> – Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul class="diag-bullet-list">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> – ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${ot.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel diag-summary-card">
        <div class="diag-box-title">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${nt.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`}function yt(){return I(),!$.diag&&g.diagDraft&&typeof g.diagDraft=="object"&&g.diagDraft.stage&&($.diag={stage:g.diagDraft.stage,idx:typeof g.diagDraft.idx=="number"?g.diagDraft.idx:0,coreAnswers:Array.isArray(g.diagDraft.coreAnswers)?g.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(g.diagDraft.advAnswers)?g.diagDraft.advAnswers.slice():[],revealed:!!g.diagDraft.revealed}),$.diag?$.diag.stage==="core"?De(nt,"Диагностика"):$.diag.stage==="offer"?Ne():$.diag.stage==="advanced"?De(ot,"Диагностика · продвинутый блок"):Ue():He()}function De(t,s){if(!$.diag)return He();let e=$.diag,i=t[e.idx],r=Math.round((e.idx+1)/t.length*100),o=e.stage==="advanced"?e.advAnswers:e.coreAnswers,n=o&&typeof o[e.idx]=="number"?o[e.idx]:void 0,a=n!=null,c=!!e.revealed,p=n===i.correct,v=i.options.map(function(x,d){let M="quiz-opt";return c?d===i.correct?M+=" quiz-opt--correct":d===n&&(M+=" quiz-opt--wrong"):d===n&&(M+=" quiz-opt--selected"),l`<button class="${M}" data-diag-answer="${d}"${C("disabled",c)}><b>${String.fromCharCode(65+d)}.</b> ${E(B(x))}</button>`}),m=n===-1,u=l`<button class="quiz-opt ${c&&m?"quiz-opt--wrong":m?"quiz-opt--selected":""} diag-dashed-box" data-diag-answer="-1"${C("disabled",c)}><b>🤷</b> Не знаю – разобрать эту тему с нуля (без угадывания)</button>`,h=e.idx>0?l`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:l`<span></span>`,f=a?l`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${h}
        <div class="diag-item-actions">
          ${c?"":l`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${w.arrowRight}</button>
        </div>
      </div>`:l`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${h}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,k=c?l`
    <div class="academy-bottom-sheet ${p?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${p?"✓ Правильно! (Ответ уровня Senior)":n===-1?"🤷 Честный выбор – тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${p?"✓ Верно":"Диагностика"}</span>
      </div>
      <div class="bs-explain-text">${E(B(i.explain))}</div>
      <div class="diag-item-row">
        ${e.idx>0?l`<button class="btn btn-ghost diag-muted-pad" data-diag-prev>← Назад</button>`:""}
        <button class="${p?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button>
      </div>
    </div>`:"";return l`
    <div class="container ${c?"u-pb-200":"u-pb-32"}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div>
      </div>
      <div class="progress-bar">${R("progress-bar__fill",r)}</div>
      <div class="panel">
        <div class="quiz-question-prompt">${E($t(String(i.text||i.q||"")))}</div>
        <div>${v}${u}</div>
        ${c?"":f}
      </div>
      ${k}
    </div>`}function Ue(){let t=Ce(),s=_e(),e=s.reduce(function(a,c){return a+c.score},0),i=s.reduce(function(a,c){return a+c.total},0),r=s.map(function(a){let c=a.total>0?Math.round(a.score/a.total*100):0,p;return a.perfect&&le(a.id)?p=l`<p class="meta u-moss-deep">${w.check} Подтверждено (100% без ошибок)</p>`:a.perfect?p=l`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?p=l`<p class="meta diag-danger-text">🚨 Тема не пройдена (${a.score}/${a.total}) – добавлена в приоритет №1 с самого начала.</p>`:a.optional?p=l`<p class="meta">Частичное знакомство (${c}%) – тема включена в программу с разбором пробелов.</p>`:p=l`<p class="meta">Есть пробелы (${a.score}/${a.total}) – добавлено в персональный маршрут Эшелона 1.</p>`,l`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${c}%)</p>${p}</div>`}),o=(t.gaps||[]).slice(0,8).map(a=>{let c=dt[a];return c?l`<button class="btn btn-clay diag-mini-btn" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${c.title}</button>`:""}).filter(Boolean),n=l`
    <div class="panel diag-result-box">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3>
      <p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>
      ${o.length>0?l`<div class="diag-chips-row">${o}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;return l`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div>
      </div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1>
      <p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>
      <div class="node-grid">${r}</div>
      ${n}
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/" class="btn btn-primary">К результатам ${w.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`}function Nt(){if(!$.lesson)return"";let t=q[$.lesson.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${w.chevronLeft} К теме «${O[t.nodeId].title}»</a>`}function Ge(t){if(q[t]){be(t);let e=$.lesson?$.lesson.stage:"theory";return e==="theory"?A(Qe()):e==="check"?A(Ke()):e==="practice"?A(et("practice")):e==="task"?A(et("task")):e==="practice2"?A(et("practice2")):e==="task2"?A(et("task2")):e==="debug"?A(et("debug")):A(Ye())}let s=oe(t);return s?Ie(s.id):l`<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`}function ze(t){if(!$.lesson)return"";let s=q[$.lesson.lessonId],e=s[t],i=e.kind==="command",r=$.lesson[t+"Code"],o=Number($.lesson[t+"HintLevel"])||0,n=$.lesson[t+"Status"],a=$.lesson[t+"Output"],c=$.lesson[t+"Message"],v={practice:"практика",task:"итоговое задание",practice2:"практика – часть 2",task2:"итоговое задание – часть 2",debug:"найди и почини ошибку"}[t],m="";for(let J=0;J<o;J++){let Re=J===e.hints.length-1;m+=`<div class="hint-box">${Re?"<strong>Решение:</strong>":"<strong>Подсказка "+(J+1)+":</strong>"}<pre>${_(e.hints[J])}</pre></div>`}let u=a?_(a):"",h=c?_(c):"",f="";n==="running"?f='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':n==="pass"?f=`<div class="result-box--pass">${w.check} Готово, тест пройден!${u?`

`+u:""}</div>`:n==="fail"?f=`<div class="result-box--fail">Пока не проходит: ${h}${u?`

`+u:""}</div>`:n==="error"&&(f=`<div class="result-box--fail">${u}</div>`);let k=n==="pass",x=Dt(s),d=x.indexOf(t),M=d===x.length-1,S=M?"done":x[d+1],H=`<button class="btn btn-primary" data-lesson-next="${S}" ${k?"":"disabled"}>${M?"Завершить урок":S==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${w.arrowRight}</button>`,Q=i?"data-lesson-verify-cmd":"data-lesson-verify",L=_(r||""),F=_(e.placeholder||""),qe=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${F}">${L}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${L}</textarea>`;return`
    <div class="container">
      ${Nt()}
      <div class="topic-badge">Урок · ${v}</div>
      <p class="lsn-icon-lg">${e.prompt}</p>
      ${qe}
      <div class="lsn-actions-row">
        <button class="btn btn-primary" ${Q}="${t}">${w.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${t}" ${o>=e.hints.length?"disabled":""}>Подсказка</button>
      </div>
      ${f}
      ${m}
      <div class="u-mt-18">${H}</div>
    </div>`}function je(){if(!$.lesson)return"";let t=q[$.lesson.lessonId],s=it[t.nodeId]||[],e=s.indexOf($.lesson.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${w.check} «${t.title}» – готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${w.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${O[t.nodeId].title}»</a>
      </div>
    </div>`}function Qe(){if(!$.lesson)return"";let t=q[$.lesson.lessonId];if(G.lessonId!==$.lesson.lessonId){let L=g.lessonDrafts?.[$.lesson.lessonId]||{};Object.assign(G,{lessonId:$.lesson.lessonId,stepIdx:typeof L.stepIdx=="number"?L.stepIdx:0,chunkIdx:typeof L.chunkIdx=="number"?L.chunkIdx:0,fullMode:!!L.fullMode})}let s=Te(t.theory,t.title),e=Math.min(G.stepIdx,Math.max(0,s.length-1)),i=s[e],r=s.map((L,F)=>`<button class="microstep-dot ${F===e?"active":F<e?"done":""}" data-lstep-jump="${F}" title="${_(L.title)}"></button>`).join(""),o=we(i.html),n=o.length,a=Math.min(G.chunkIdx||0,Math.max(0,n-1)),c=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,n))/Math.max(1,s.length)*100))),p='<div class="scroll-feed" id="lesson-theory-text">'+o.slice(0,a+1).map((L,F)=>`<div class="feed-chunk ${F<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${F}">${L}</div>`).join("")+"</div>",v=a+1<n,m=a>0||e>0,u=`<button type="button" class="btn btn-ghost c-lesson-back-btn${m?" is-visible":""}" data-chunk-prev="lesson" ${m?"":'disabled aria-hidden="true"'}>← Назад</button>`,h="";v?h='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?h=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:h=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${w.arrowRight}</button>`;let f=e+1>=s.length&&!v,k=W(1),x=k.skills.filter(L=>D(L.id)<100).length,d=g?.streak?g.streak:1,M=Math.min(6,Math.max(1,d%6||6)),S=f?`
    <div class="sprint-finish-card u-mt-12">
      <div class="sprint-finish-orb">👑</div>
      <h3 class="u-mb-6">Минус 1 тема до скрининга!</h3>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${M} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1,2,3,4,5,6].map(L=>`<div class="day-seg ${L<=M?"done":""}"></div>`).join("")}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+10°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">${x} ${Ct(x)} (-1)</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ТОЧНОСТЬ</div>
          <div class="stat-val">100 %</div>
        </div>
        <div class="stat-card">
          <div class="stat-head">ВРЕМЯ СЕССИИ</div>
          <div class="stat-val">01:45</div>
        </div>
      </div>
      <div class="countdown-shift-card">
        <div class="lsn-section-head">
          <span>🎯 Готовность: ${k.pct}% ➔ ${Math.min(100,k.pct+2)}%</span>
          <span class="lsn-moss-text">⏳ Осталось ${x} ${Ct(x)}!</span>
        </div>
        <div class="cd-bar cd-bar-track">${R("cd-fill cd-bar-fill",Math.max(8,Math.min(100,k.pct+2)))}</div>
      </div>
    </div>`:"",P=`
    <div class="floating-step-nav lsn-foot-bar">
      ${u}
      <div class="lsn-mid-cluster">
        ${h}
      </div>
    </div>`,H=`
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${_(O[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${r}</div>
        <span class="meta lsn-badge-nowrap">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>
      ${Nt()}
      <h1 class="lsn-sub-title">${t.title}</h1>
      <div class="lsn-head-row">
        <button class="link-quiet" data-lstep-toggle-full>${G.fullMode?"По шагам":"Показать весь текст"}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${w.arrowRight}</button>
      </div>
    </details>`,Q=G.fullMode?`${H}<div class="microstep-card"><div class="lesson-theory">${Se(t.theory)}</div></div>`:`<div class="card interactive-step-card lsn-card-flex">
        <div class="u-flex-1">${p}</div>
        ${P}
      </div>
      ${S}${H}`;return`
    <div class="container">
      <div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${_(O[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap">
          <div class="sprint-progress-meta">
            <span>${_(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>
          ${Ee(c)}
        </div>
        <span class="sprint-xp-pill">🔥 +10°C</span>
      </div>
      <div id="theory-audio-bar" class="theory-audio-bar ${g.audioBarOpen?"u-is-flex":"u-is-hidden"}">
        <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
        <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
        <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
        <span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
      </div>
      ${Q}
    </div>`}function Ee(t){return`<div class="sprint-progress-track">${R("sprint-progress-fill",t)}</div>`}function Ut(t,s,e,i){let r=t.nodeId||"",o=r&&O[r]?O[r].title:"";return`
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${r}" class="sprint-close-btn" title="${_(o)}">✕</a>
      <div class="sprint-progress-wrap">
        <div class="sprint-progress-meta">
          <span>${_(t.title)}</span>
          <span>${s}</span>
        </div>
        ${Ee(e)}
      </div>
      ${i?`<span class="sprint-xp-pill">${i}</span>`:""}
    </div>
    <div id="theory-audio-bar" class="theory-audio-bar ${g.audioBarOpen?"u-is-flex":"u-is-hidden"}">
      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
      <span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
    </div>`}function Ke(){if(!$.lesson)return"";let t=q[$.lesson.lessonId],s=t.checks||[],e=$.lesson.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},r=$.lesson.checkAnswers&&typeof $.lesson.checkAnswers[e]=="number"?$.lesson.checkAnswers[e]:void 0,o=!!$.lesson.checkRevealed,n=r===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),c=Ut(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),p=i.chips||i.options.length<=6&&i.options.every(f=>f.length<=22&&!f.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),v="";if(p){let f=r!==void 0?i.options[r]:null,k=r!==void 0?o?n?"filled selected-correct":"filled selected-wrong":"filled":"empty",x=f?_(f):"[ ? ]",d=_(i.q);d.includes("`")&&(d=d.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let M=i.options.map(function(S,P){let H="tap-chip";return o?P===i.correct?H+=" selected-correct":P===r&&(H+=" selected-wrong"):P===r&&(H+=" selected"),`<button type="button" class="${H}" data-lesson-check="${P}" ${o?"disabled":""}>${_(S)}</button>`}).join("");v=`
      <div class="tap-chip-card">
        <p class="lsn-body-lead">${d}</p>
        <div class="tap-code-slot-container">
          <span class="lsn-soft-sm">Подстановка: </span>
          <span class="tap-code-slot ${k}">${x}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${M}</div>
      </div>`}else{let f=i.options.map(function(k,x){let d="quiz-opt";return o?x===i.correct?d+=" quiz-opt--correct":x===r&&(d+=" quiz-opt--wrong"):x===r&&(d+=" quiz-opt--selected"),`<button class="${d}" data-lesson-check="${x}" ${o?"disabled":""}>${B(k)}</button>`}).join("");v=`
      <h2 class="u-mb-16">${B(i.q)}</h2>
      <div class="u-stack u-gap-9">${f}</div>`}let m=e+1>=s.length,u=m?"practice":"next-check",h=o?`
    <div class="academy-bottom-sheet lesson-drawer ${n?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${n?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${n?"✓ Верно":"Разбор"}</span>
      </div>
      <div class="bs-explain-text">${B(i.explain)}</div>
      <button class="${n?"btn-tactile-emerald btn-action-emerald":"btn-tactile-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${u}">
        ${n?"ПРОДОЛЖИТЬ ➔":m?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button>
    </div>`:"";return`
    <div class="container ${o?"u-pb-200":"u-pb-32"}">
      ${c}
      ${Nt()}
      <div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>
      ${v}
      ${h}
    </div>`}function et(t){if(!$.lesson)return"";let s=q[$.lesson.lessonId],e=Dt(s),i=Math.max(0,e.indexOf(t)),r=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),n=Ut(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",r,""),a=ze(t).replace('<div class="container">',`<div class="container">
      `+n);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(c,p){let v=p.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(xt("lesson-code",v,200))}),a}function Ye(){if(!$.lesson)return"";let t=q[$.lesson.lessonId],s=Ut(t,"Завершено",100,"✨ Готово"),e=g?.streak?g.streak:1,i=Math.min(6,Math.max(1,e%6||6)),r=`
    <div class="sprint-finish-card u-mt-16">
      <div class="sprint-finish-orb">👑</div>
      <h2 class="lsn-hero-title">Урок завершён!</h2>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${i} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1,2,3,4,5,6].map(n=>`<div class="day-seg ${n<=i?"done":""}"></div>`).join("")}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+30°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">-1 урок</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ТОЧНОСТЬ</div>
          <div class="stat-val">100 %</div>
        </div>
        <div class="stat-card">
          <div class="stat-head">ВРЕМЯ СЕССИИ</div>
          <div class="stat-val">03:20</div>
        </div>
      </div>
    </div>`;return je().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание – всё пройдено.</p>
`+r)}function at(){let t=new Date;return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}function kt(t,s){if(!t)return!1;I();let e=s||at();if(D(t.id)<100&&Array.isArray(g.diagnosticGaps)&&g.diagnosticGaps.includes(t.id))return!0;let r=ie(t);if(r.length>0&&g.cardSrs&&typeof g.cardSrs=="object"){let n=Object.keys(g.cardSrs);for(let a=0;a<r.length;a++){let c=r[a]+":";for(let p=0;p<n.length;p++)if(n[p].indexOf(c)===0){let v=g.cardSrs[n[p]];if(v&&(Number(v.lastGrade)===1||v.dueDate&&String(v.dueDate)<=e))return!0}}}let o=Array.isArray(t.kIds)?t.kIds:[];if(o.length>0){for(let n=0;n<o.length;n++)if(ge(o[n])?.isDue)return!0}return!1}function st(t,s){let e=D(t.id);return kt(t,s)?"srs":e>=100?"mastered":e>0?"inprogress":"ahead"}function Gt(t){return String(t||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").trim()}function St(t){let s=Wt;if(s[t])return s[t].title;let e=j[t];return e?String(e.shortTitle||e.title||"").replace(/^[^\wА-Яа-яЁё]+\s*/,"").replace(/^Модуль\s+\d+\s*[·•:-]\s*/i,"").trim():"Направление"}function Oe(t){let s=re(t.id);return"#"+(t.routePrefix||s?.routePrefix||"/python")+"/skill/"+t.id}function wt(){let t=at();return T.groupBy==="echelons"?Z().map(i=>{let o=W(i.id)?.skills||[],n=o.filter(p=>D(p.id)>=100).length,a=o.filter(p=>kt(p,t)).length,c=o.length>0?Math.round(o.reduce((p,v)=>p+D(v.id),0)/o.length):0;return{key:i.id,title:i.shortTitle||i.title,skills:o,total:o.length,mastered:n,srsCount:a,pct:c}}):["hr","python","web","backend","databases","algorithms","architecture","infra"].filter(e=>j[e]&&Array.isArray(j[e].skills)&&j[e].skills.length>0).map(e=>{let i=j[e].skills,r=i.filter(a=>D(a.id)>=100).length,o=i.filter(a=>kt(a,t)).length,n=Math.round(i.reduce((a,c)=>a+D(c.id),0)/(i.length||1));return{key:e,title:St(e),skills:i,total:i.length,mastered:r,srsCount:o,pct:n}})}function zt(t,s,e){return t.length?Yt(t.map(i=>{let r=D(i.id),o=kt(i,e),n=o?"srs":r>=100?"mastered":r>0?"inprogress":"ahead",a=n==="mastered"?" mx-skill-disc--done":n==="srs"?" mx-skill-disc--warn":n==="inprogress"?" mx-skill-disc--active":"",c=n==="mastered"?"✓":n==="srs"?"!":n==="inprogress"?"●":"○",p=n==="inprogress"?" mx-skill-link--active":"",v=Gt(i.title),m=St(i.trackKey||""),u=Oe(i);return l`
      <a href="${u}" class="mx-skill-link${p}">
        <span class="mx-skill-link__left">
          <span class="mx-skill-disc${a}" aria-hidden="true">${c}</span>
          <span class="mx-skill-link__titles">
            <span class="mx-skill-link__name">${v}</span>
            ${s?l`<span class="mx-skill-link__domain">${m}</span>`:""}
          </span>
        </span>
        <span class="mx-skill-link__right">
          ${o?l`<span class="mx-srs-mini">SRS</span>`:""}
          <span class="mx-skill-link__pct">${r}%</span>
          <span class="mx-skill-link__go" aria-hidden="true"></span>
        </span>
      </a>`})):l`<div class="mx-empty-state">По выбранному фильтру или запросу навыки не найдены.</div>`}function jt(t){let s=at(),e=T.searchQuery.trim().toLowerCase(),i=e.length>0,r=vt(),o=t.find(v=>String(v.key)===String(T.activeTrack))||t[0],n=i?r:o?o.skills:r,a=i?n.filter(v=>{let m=Gt(v.title).toLowerCase(),u=St(v.trackKey||"").toLowerCase(),h=String(v.practiceDesc||"").toLowerCase();return m.indexOf(e)!==-1||u.indexOf(e)!==-1||h.indexOf(e)!==-1}):n,c={all:a.length,inprogress:0,srs:0,mastered:0,ahead:0};a.forEach(v=>{let m=st(v,s);c[m]++});let p=a.filter(v=>T.currentFilter==="all"?!0:st(v,s)===T.currentFilter);return{activeGroup:o,isGlobalSearch:i,counts:c,filtered:p,todayKey:s}}function Qt(){let t=wt(),s=jt(t),e=document.getElementById("mx-focus-title"),i=document.getElementById("mx-focus-sub"),r=document.getElementById("mx-skills-container"),o=document.getElementById("mx-filter-tablist");e&&(e.textContent=s.isGlobalSearch?"Результаты поиска по всем направлениям":s.activeGroup&&s.activeGroup.title||"Навыки"),i&&(i.textContent=s.isGlobalSearch?`Найдено навыков: ${s.filtered.length}`:`Показано ${s.filtered.length} из ${s.counts.all} навыков`),o&&o.querySelectorAll("[data-mx-filter]").forEach(n=>{let a=n.getAttribute("data-mx-filter");n.setAttribute("aria-selected",String(a===T.currentFilter));let c=n.querySelector(".mx-tab__cnt");c&&s.counts[a]!==void 0&&(c.textContent=String(s.counts[a]))}),r&&Tt(r,zt(s.filtered,s.isGlobalSearch,s.todayKey))}function Be(t,s,e){let i=function(o){let n=D(o.id),a=st(o,e),c=Gt(o.title),p=St(o.trackKey||""),v=Oe(o);return l`<a href="${v}" class="mx-heat-tile mx-heat-tile--${a}" title="${c} · ${n}%" aria-label="${c} (${n}%)" data-ui-heat-title="${c}" data-ui-heat-dom="${p}" data-ui-heat-pct="${n}"></a>`},r=T.heatMode==="all"?t:s||t;return l`<div class="mx-heat-grid" role="list" aria-label="Тепловая карта навыков">${r.map(i)}</div>`}function We(t,s,e){let i=document.getElementById("mx-heat-preview");i&&Tt(i,l`<span class="u-fw-600 u-ink">${t}</span><span class="mx-num u-muted u-shrink-0">${s} · ${e}%</span>`)}function Ve(t){T.heatMode=t==="domains"||t==="echelons"?t:"all",T.groupBy=T.heatMode==="echelons"?"echelons":"domains",K()}function Ze(t){T.activeTrack=t||"python",T.groupBy==="echelons"&&It[String(t)]?T.groupBy="echelons":j[String(t)]?T.groupBy="domains":It[String(t)]&&(T.groupBy="echelons"),T.searchQuery="",(location.hash.startsWith("#/map")||location.hash.startsWith("#/matrix")||location.hash.startsWith("#/skills"))&&K()}function Xe(t){T.currentFilter=t||"all",Qt()}function Je(t){T.searchQuery=String(t||""),Qt()}function ts(){T.currentFilter="srs",T.searchQuery="";let t=document.getElementById("mx-search-input");t&&(t.value="");let s=wt();if(!s.find(i=>String(i.key)===String(T.activeTrack))?.srsCount){let i=s.find(r=>r.srsCount>0);if(i){T.activeTrack=i.key,K(),setTimeout(()=>{document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})},40);return}}Qt(),document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})}function es(){return l`

    <div class="container docs-hub">

      <div class="topic-badge">Инженерный справочник · Шпаргалка по структурам данных, Big-O, SQL и Git</div>

      <h1 class="u-mb-8">📚 Справочник Python Backend</h1>

      <p class="meta u-mb-18">Полные таблицы операций, асимптотики <span class="math-formula">O(1)</span> / <span class="math-formula">O(n)</span> и синтаксиса, чтобы всегда держать под рукой во время практики и повторения карточек.</p>

      <div class="panel">

        <h2>1. Операции над множествами (<code>set</code>) и их сложность</h2>

        <p class="meta">Хеш-таблица уникальных элементов: проверка <code>x in s</code> работает за <span class="math-formula">O(1)</span> в среднем.</p>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Операция</th><th>Оператор</th><th>Метод</th><th>Описание и сложность</th></tr>

            </thead>

            <tbody>

              <tr><td>Объединение (Union)</td><td><code>a | b</code></td><td><code>a.union(b)</code></td><td>Все уникальные элементы из <code>a</code> и <code>b</code> · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Пересечение (Intersection)</td><td><code>a &amp; b</code></td><td><code>a.intersection(b)</code></td><td>Только элементы, входящие и в <code>a</code>, и в <code>b</code> · <span class="math-formula">O(min(len(a),len(b)))</span></td></tr>

              <tr><td>Разность (Difference)</td><td><code>a - b</code></td><td><code>a.difference(b)</code></td><td>Элементы из <code>a</code>, которых нет в <code>b</code> · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Симметрическая разность (XOR)</td><td><code>a ^ b</code></td><td><code>a.symmetric_difference(b)</code></td><td>Элементы, входящие ровно в одно из множеств (без общих) · <span class="math-formula">O(len(a)+len(b))</span></td></tr>

              <tr><td>Подмножество / Надмножество</td><td><code>a &lt;= b</code> / <code>a &gt;= b</code></td><td><code>a.issubset(b)</code> / <code>a.issuperset(b)</code></td><td>Проверка включения всех элементов · <span class="math-formula">O(len(a))</span></td></tr>

              <tr><td>Добавление / Удаление</td><td>–</td><td><code>s.add(x)</code> / <code>s.discard(x)</code> / <code>s.remove(x)</code></td><td><code>discard(x)</code> не бросает <code>KeyError</code> при отсутствии ключа · <span class="math-formula">O(1)</span></td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>2. Сравнение <code>list</code>, <code>dict</code>, <code>set</code> и <code>collections.deque</code></h2>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Структура</th><th>Поиск <code>x in c</code></th><th>Вставка в конец</th><th>Вставка/удаление в начало</th><th>Когда применять</th></tr>

            </thead>

            <tbody>

              <tr><td><code>list</code> (динамический массив)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span> амортиз.</td><td><span class="math-formula">O(n)</span> (сдвиг элементов)</td><td>Последовательный доступ по индексу <code>arr[i]</code> за <span class="math-formula">O(1)</span>, стек (<code>append</code>/<code>pop</code>).</td></tr>

              <tr><td><code>dict</code> (хеш-таблица пар)</td><td><span class="math-formula">O(1)</span> по ключу</td><td><span class="math-formula">O(1)</span></td><td>–</td><td>Быстрый поиск по ключу, подсчёт частот, группировка, кэширование.</td></tr>

              <tr><td><code>set</code> (хеш-таблица ключей)</td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span></td><td>–</td><td>Дедупликация, мгновенная проверка принадлежности <code>x in seen</code>, операции <code>&amp; | - ^</code>.</td></tr>

              <tr><td><code>deque</code> (двусвязный список блоков)</td><td><span class="math-formula">O(n)</span></td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span> (<code>popleft</code> / <code>appendleft</code>)</td><td>Очередь FIFO, BFS-обход графа, скользящее окно.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

      <div class="panel">

        <h2>3. Генераторы коллекций (Comprehensions) vs Generator Expression</h2>

        <div class="u-overflow-x">

          <table>

            <thead>

              <tr><th>Конструкция</th><th>Синтаксис</th><th>Память и поведение</th></tr>

            </thead>

            <tbody>

              <tr><td>Фильтрация (<code>if</code> в конце)</td><td><code>[x for x in items if x &gt; 0]</code></td><td>Оставляет только элементы, прошедшие условие (размер списка может уменьшиться). <code>else</code> здесь запрещён.</td></tr>

              <tr><td>Тернарная замена (<code>if..else</code> в начале)</td><td><code>[x if x &gt; 0 else 0 for x in items]</code></td><td>Преобразует каждый элемент, сохраняя длину списка (обязателен <code>else</code>).</td></tr>

              <tr><td>Генераторное выражение</td><td><code>(x * x for x in range(10**6))</code></td><td>Ленивый итератор (<span class="math-formula">O(1)</span> дополнительной памяти), вычисляет значения по одному в <code>sum(...)</code> / <code>any(...)</code>.</td></tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>`}function ss(t,s,e){let i=qt(t),r=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,o=r+y.queue.length,n=gt("practice",0,0,{current:r,total:o,remaining:y.queue.length}),a=Lt();return l`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${n}
      ${At({task:t,editorId:"prac-review-editor",codeDraft:y.codeDraft,runStatus:y.runStatus,runOutput:y.runOutput,socraticHints:i,hintLevel:y.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:y.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:y.idx+1<y.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:y.drawerTab||"tests",drawerCollapsed:y.drawerCollapsed,accSliceOpen:!!y.accSliceOpen,accSocratesOpen:!!y.accSocratesOpen,failedAttempts:y.failedAttempts||0,lastSrsResult:y.lastSrsResult||null})}
    </div>
  `}function as(t,s){let e=s.dailyLimit>0?l`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?Et("all").availableToday:0,r=ye("practice"),o="",n="";i>0?(o=l`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,n=l`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):r?(o=l`<a href="${r.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${r.nextLabel}</a>`,n=l`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(o=l`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,n=l`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",c=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",p=gt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return l`
    <div class="prac-review-wrap">
      ${p}
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">${a}</h2>
        <p class="prac-review-card-p">${c}</p>
        <div class="prac-review-pills">
          ${s.reviewedToday>0?l`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:l`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?l`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}
        </div>
        ${o}
        <div class="srs-today-zen-links">${n}</div>
      </div>
    </div>
  `}function is(){if(I(),!Y.ideTasksReady){y._tasksLoadingTriggered||(y._tasksLoadingTriggered=!0,Jt().then(()=>{y._tasksLoadingTriggered=!1,Y.srsDailyMemo=null,ke(),K()}).catch(()=>{y._tasksLoadingTriggered=!1}));let o=gt("practice",0,0,{current:0,total:0,remaining:0});return l`
      <div class="prac-review-wrap">
        ${o}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `}let t=y.domain||"all",s=Et(t),e=y.active&&y.queue?y.queue[y.idx]:null,i=!!(e&&Xt.zenSurrenderedTasks?.[String(e.id)]),r=!!(y.active&&(y.runStatus==="pass"||i)&&y._activeDomain===t&&e);if(!r){let o=ft(t,!1);if(o.length>0){let n=y.active&&y.queue?y.queue[y.idx]:null;(!y.active||y._activeDomain!==t||!n||!o.some(c=>c&&c.id===n.id))&&Me(o,0,t)}else y.active=!1,y.queue=[],y.idx=0,y._activeDomain=t}if(y.active&&y.queue.length>0){let o=y.queue[y.idx];if(o)return ss(o,s,r)}return as(t,s)}function ns(t,s,e,i){let r=s.length>0?Math.max(0,s.findIndex(p=>p.id===t.id)):0,o=qt(t),n=l`
    <div class="prac-inline-swiper prh-inline-gap">
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${C("disabled",s.length<=1)} title="Предыдущая задача">‹</button>
      <span class="prh-label-xs">${s.length>0?`${r+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${C("disabled",s.length<=1)} title="Следующая задача">›</button>
    </div>`,a=l`<button type="button" class="btn btn-ghost prh-chip-sm" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,c=At({task:t,editorId:"prac-code-editor",codeDraft:b.codeDraft,runStatus:b.runStatus,runOutput:b.runOutput,socraticHints:o,hintLevel:b.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:b.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:r+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:n,backBtnHTML:a,drawerTab:b.drawerTab||"tests",drawerCollapsed:b.drawerCollapsed,failedAttempts:b.failedAttempts||0,lastSrsResult:b.lastSrsResult||null,accSliceOpen:!!b.accSliceOpen,accSocratesOpen:!!b.accSocratesOpen});return l`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap prh-container-max">
      <div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10">
          <button type="button" class="btn btn-ghost prh-btn-bold" data-prac-back-catalog>← Каталог задач (${i} / ${N.length} решено)</button>
          <span class="prh-muted-text">Zen IDE тренажёр</span>
        </div>
      </div>
      ${c}
    </div>`}function os(t,s){let e=Z(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=U(t);i=`${a.icon} Эшелон ${a.tier}`}let r="🌐 Все модули";b.catFilter==="python"?r="🐍 Python":b.catFilter==="backend"&&(r="⚙️ Backend");let o=b.tierFilter!=="all"?b.tierFilter.replace("Уровень ","Ур. "):"Все уровни",n="Все статусы";return b.statusFilter==="unsolved"?n="⏳ Не решено":b.statusFilter==="solved"&&(n="✓ Решено"),l`
    <div class="prac-chips-bar prac-quick-chips">
      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${b.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${C("selected",t==="all")}>🎯 Все 4 эшелона (${N.length})</option>
          ${e.map(a=>l`<option value="${a.id}"${C("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
          <option value="gaps"${C("selected",t==="gaps")}>🎯 Пробелы диагностики</option>
        </select>
        <span class="prac-chip-display">${i} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--cat ${b.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${C("selected",b.catFilter==="all")}>🌐 Все модули (401)</option>
          <option value="python"${C("selected",b.catFilter==="python")}>🐍 Python Core 1.1–1.9</option>
          <option value="backend"${C("selected",b.catFilter==="backend")}>⚙️ Backend, SQL, FastAPI, Docker</option>
        </select>
        <span class="prac-chip-display">${r} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${b.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${C("selected",b.tierFilter==="all")}>Все уровни (🥚..👑)</option>
          ${s.map(a=>l`<option value="${a}"${C("selected",b.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
        </select>
        <span class="prac-chip-display">${o} ▾</span>
      </label>
      <button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${b.searchOpen||b.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button>
      <label class="prac-chip-select-pill prac-chip prac-chip--status ${b.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${C("selected",b.statusFilter==="all")}>Все статусы</option>
          <option value="unsolved"${C("selected",b.statusFilter==="unsolved")}>⏳ Не решённые</option>
          <option value="solved"${C("selected",b.statusFilter==="solved")}>✓ Решённые</option>
        </select>
        <span class="prac-chip-display">${n} ▾</span>
      </label>
    </div>`}function rs(){let t=Lt(),s=ee(t);!b.codeDraft&&rt[b.taskId]&&(b.codeDraft=_t(b.taskId,rt[b.taskId].initialCode));let e=new Set;(g.diagnosticGaps||[]).forEach(m=>{{let u=dt[m];u&&(u.taskIds||[]).forEach(h=>{e.add(h)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],r=b.echelonFilter!=="all"&&b.echelonFilter!=="gaps"?bt(b.echelonFilter):b.echelonFilter,o=N.filter(m=>{if(r==="gaps"){if(e.size>0&&!e.has(m.id)||e.size===0&&Ht(m.id)!=="start")return!1}else if(r!=="all"&&Ht(m.id)!==r)return!1;if(b.tierFilter!=="all"&&m.tier!==b.tierFilter)return!1;let u=m.id>=240&&m.id<=381||String(m.topic).includes("Python Core");if(b.catFilter==="python"&&!u||b.catFilter==="backend"&&u||b.statusFilter==="solved"&&t[m.id]!=="solved"||b.statusFilter==="unsolved"&&t[m.id]==="solved")return!1;if(b.search){let h=b.search.toLowerCase();if(!String(m.id).includes(h)&&!m.title.toLowerCase().includes(h)&&!String(m.topic||"").toLowerCase().includes(h))return!1}return!0}),n=o.find(m=>m.id===b.taskId),a=n||o[0]||rt[b.taskId]||N[0];if(!n&&o.length>0&&a&&a.id!==b.taskId&&(b.taskId=a.id,b.codeDraft=_t(a.id,a.initialCode),b.hintLevel=0,b.runStatus=null,b.runOutput="",he()),b.viewMode==="ide")return ns(a,o,t,s);let c=os(r,i),p=b.searchOpen||b.search?l`
    <div class="prac-search-bar-row">
      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${b.search}">
      ${b.search?l`<button type="button" class="btn btn-ghost prh-btn-xs" data-clear-prac-search>✕ Очистить</button>`:""}
    </div>`:"",v=o.map(m=>{let u=t[m.id]==="solved",h=fe(m.id);return l`
      <div class="panel prac-task-card c-prac-card ${u?"is-solved":""}" data-open-prac-task="${m.id}">
        <div>
          <div class="prh-card-head">
            <span class="badge prh-amber-pill">${m.tier}</span>
            ${u?l`<span class="state-tag state-tag--mastered prh-tag-inline">${w.checkSm}<span>Решено</span></span>`:l`<span class="u-fs-72 u-muted">Эшелон ${h}</span>`}
          </div>
          <div class="prh-card-title">#${m.id} ${m.title}</div>
          <div class="prh-card-sub">${m.topic||""}</div>
        </div>
        <div class="prh-card-foot">
          <span class="prh-emerald-text">Решать в Zen IDE ➔</span>
        </div>
      </div>
    `});return l`
    <div class="container">
      <div class="prac-hero-header">
        <div>
          <div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(N)?N.length:404} задачи · 7 уровней (🥚 → 👑)</div>
          <h1>💻 Банк задач (${s} / ${N.length} решено)</h1>
        </div>
      </div>
      ${c}
      ${p}
      <div class="prac-catalog-grid prh-cards-grid">
        ${v.length>0?v:l`<div class="panel prh-empty-cell">Задачи по заданным фильтрам не найдены.</div>`}
      </div>
    </div>`}function ls(t){let s=U(t==="all"?X():t),e=U(X());return l`
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        <div class="pro-hero-card">
          <div class="pro-hero-top">
            <div class="pro-hero-breadcrumb-line u-kicker-mono">
              <span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                <span>${s.icon} Эшелон ${s.tier} · ${s.shortTitle}</span>
                <span class="pp-tag-micro">▼</span>
              </span>
              <span class="u-dim-35">•</span>
              <span>В разработке</span>
            </div>
            <button type="button" class="path-mode-btn c-path-mode-pill c-path-mode-pill--sm" data-set-path-mode="game">
              <span>🎮 Змейка</span>
            </button>
          </div>
          <div class="pro-hero-card-head">
            <div class="pro-hero-card-left">
              <h2 class="pro-hero-title">${s.icon} ${s.title} – раздел в разработке</h2>
              <p class="pro-hero-desc pp-note-text">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
            </div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${e.id}">К ${e.shortTitle} ➔</button>
          </div>
        </div>
        ${Bt(Ft(t))}
      </div>
    </div>`}function cs(t,s,e,i,r,o,n){let a=`
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${r.map(c=>`<button type="button" role="tab" aria-selected="${t===c.id?"true":"false"}" class="pro-echelon-tab-btn ${t===c.id?"is-active":""}" data-select-echelon="${c.id}" title="${_(c.title)}">Эшелон ${c.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${Mt.snake}<span>Змейка</span></button>
    </div>`;if(!n){let c=o.filter(V).length,p=o.length>0?Math.round(c/o.length*100):0;return`
      <div class="pro-hero-card">
        <div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span class="pp-badge-sub" aria-hidden="true">▾</span>
          </button>
          <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${Mt.snake}<span>Змейка</span></button>
        </div>
        ${a}
        <div class="pro-hero-card-head">
          <div class="pro-hero-card-left">
            <div class="pro-hero-title-row">
              <h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":_(e.title)}</h1>
            </div>
          </div>
        </div>
        ${Rt(p,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}
      </div>`}return`
    <div class="pro-hero-card c-pro-hero-done">
      <div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono">
          <span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${e.icon} Эшелон ${s}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${o.length} УРОКОВ СДАНЫ</span>
        </div>
      </div>
      ${a}
      <div class="pro-hero-card-head">
        <div class="pro-hero-card-left">
          <h2 class="pro-hero-title pp-actions-row">
            <span>${e.icon} Эшелон освоен на 100%</span>
            <span class="c-pro-ready-chip">100% READY</span>
          </h2>
          <p class="pro-hero-desc pp-lead-text">
            Поздравляем! Вы закрыли все ${o.length} уроков и задачи Zen IDE этапа «${_(e.title)}».
          </p>
          <div class="pro-hero-meta-badges pp-meta-row">
            <span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div>
        </div>
      </div>
      <div class="c-pro-done-foot">
        <button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${i.id}">
          <span>${i.icon} Открыть ${_(`Эшелон ${i.tier}`)}</span>
        </button>
      </div>
      ${Rt(100,"Прогресс эшелона")}
    </div>`}function ds(t,s,e){let i=V(t),r=s.findIndex(u=>u.id===t.id)===e,o=[];(t.skills||[]).forEach(u=>{let h=String(u.title||"").match(/\(([^)]+)\)/);if(h?.[1])h[1].split(",").forEach(f=>{let k=f.trim();k&&k.length<24&&!o.includes(k)&&o.push(k)});else{let f=String(u.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();f&&f.length<20&&!o.includes(f)&&o.push(f)}});let n=mt(t),a=Array.isArray(t.skills)?t.skills:[],c=[],p=!1;a.forEach(u=>{let h=String(u.title||u.name||u.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),f=h.match(/^(.*?)\s*\((.*?)\)$/),k=f?.[1].trim()?f[1].trim():h,x=ut(u.id),d=!!(x.fullyCompleted||x.allMaterialsDone),M=r&&!d&&!p;M&&(p=!0);let S="";x.fullyCompleted?S="сдан":x.allMaterialsDone?S="готово":x.doneMaterials>0&&x.mp>0&&(S=`${x.mp}%`),c.push({title:k||"Тема",status:S,state:d?"done":M?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${u.id}"`})}),a.length>0&&c.push({title:"Рубежный зачёт",status:n.isUnitTestPassed?"сдан":"",state:n.isUnitTestPassed?"done":r&&n.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let v="",m="";return n.fullyCompleted?v="100%":n.unitPct>0&&(v=`${n.unitPct}%`,m=n.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:z(t.id,t.title),subtitleHTML:o.length?_(o.slice(0,4).join(", ")):"",chipText:v,chipTitle:m,isDone:i,isActive:r,hasPartial:!n.fullyCompleted&&n.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:c.length>=2?c:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function ps(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){Y.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(r=>{r.forEach(o=>{e.style.display=o.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),Y.proBeaconObs=i}}catch(s){Kt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function us(){let t=$e().length,s=xe().length,e=ft("all",!1).length,i=t+s+e;if(i<=0)return"";let r=[];return t>0&&r.push(`${t} ${ct(t,"карточка","карточки","карточек")}`),s>0&&r.push(`${s} ${ct(s,"конспект","конспекта","конспектов")}`),e>0&&r.push(`${e} ${ct(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div>
        <div class="ti-bento-srs__sub">${r.join(" · ")}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta pp-link-plain">Повторить</a>
      </div>
    </section>`}function ms(t){let s=t||{};I();let e=s.echelon!==void 0?s.echelon:g?.selectedEchelon||X(),i=e==="all"?"all":bt(e),{units:r,chapters:o}=ue(i,tt);if(o.forEach((S,P)=>{S.displayNum=P+1}),!r||r.length===0)return ls(i);let n=r.findIndex(S=>!V(S));n===-1&&(n=Math.max(0,r.length-1));let a=r[n]||r[0]||tt[0],c=o.find(S=>S.units.some(P=>P.id===a.id))||o[0]||{num:1,chapterNum:1,title:"Python Core",units:r},p=i==="all"?a.tier||ht("start"):ht(i),v=U(i==="all"?X():i),m=W(i==="all"?X():i),u=m.pct>=100||r.length>0&&r.every(V);u&&i!=="all"&&setTimeout(()=>{I(),g.celebratedEchelons=g.celebratedEchelons||{},g.celebratedEchelons[i]||(g.celebratedEchelons[i]=!0,lt(g),Pe())},150);let h=Z(),f=h.map(S=>S.id),k=i==="all"?f.length-1:f.indexOf(i),x=U(k>=0&&k+1<f.length?f[k+1]:f[0]||"all"),d=cs(i,p,v,x,h,r,u),M=Le(o.map(S=>{let P=S.units.filter(V).length,H=S.units.length,Q=H>0&&P===H;return{eyebrowLabel:`Глава ${S.displayNum||S.chapterNum||S.num}`,title:(S.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(S.units||[]).slice(0,3).map(L=>z(L.id,L.title)).filter(Boolean).join(" · "),pct:Q?100:Math.round(P/H*100),isDone:Q,isActive:S===c,rows:S.units.map(L=>ds(L,r,n))}}));return ps(),l`
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        ${E(d)}
        ${E(us())}
        ${E(M)}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${a.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${c.units.findIndex(S=>S.id===a.id)+1}</span>
        </button>
        ${Bt(Ft(String(e)))}
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal">
          <div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${v.icon}</div>
            <h2 class="echelon-triumph-title">Эшелон ${p} · ${v.title} закрыт!</h2>
            <p class="echelon-triumph-sub">Вы полностью освоили волну «${v.title}» (${v.focus.toLowerCase()}).</p>
            <div class="echelon-triumph-metrics">
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${m.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${m.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${m.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div>
            </div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${x.id}" data-ui-click="close-echelon-triumph">
              <span>${x.icon} Открыть Эшелон ${x.tier}: ${x.shortTitle} ➔</span>
            </button>
            <button type="button" class="btn-ghost pp-ghost-btn" data-ui-click="close-echelon-triumph">Остаться на этом экране</button>
          </div>
        </div>
      </div>
    </div>`}function hs(){I();let t=typeof g.sandboxDraft=="string"&&g.sandboxDraft.length>0?g.sandboxDraft:Vt;return l`
    <div class="container">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки – на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          ${xt("code-input",t,"min-height:240px;","")}
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn btn-primary" id="run-btn">${w.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» – при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`}async function bs(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let r=i.value||"";I(),g.sandboxDraft=r,lt(g),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let o=await te({forcePyodide:/\bsqlite3\b/.test(String(r||""))}),n="";o.setStdout({batched:function(a){n+=a+`
`}}),o.setStderr({batched:function(a){n+=a+`
`}});try{o.runPython(r)}catch(a){n+=String(a)}s.textContent=n.trim()||"(программа ничего не вывела)",e.textContent="",me(2)}catch(o){s.textContent="Не получилось загрузить Python-движок: "+String(o),e.textContent=""}t.removeAttribute("disabled")}function vs(t,s,e){let{totalMastered:i,totalSrs:r,totalInProg:o,totalAhead:n,totalPct:a,wEm:c,wRb:p,wAm:v,wGr:m}=s;return l`
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта">
      <div class="mx-summary__top">
        <div>
          <h1 class="mx-summary__title">Матрица навыков</h1>
          <p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${i}</b> из <b class="mx-num u-ink">${t.length}</b> освоено</p>
        </div>
        <div class="mx-summary__kpi">
          <span class="mx-summary__pct">${a}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков">
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${i}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${o}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${n}</b> впереди</span>
            ${r>0?l`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${r}</b> освежить</button>`:""}
          </div>
        </div>
      </div>
      <div class="mx-seg-bar" aria-label="Шкала распределения уровней">
        ${[["em",c],["rb",p],["am",v],["gr",m]].map(([u,h])=>R(`mx-seg-bar__p mx-seg-bar__p--${u}`,Number(h)))}
      </div>
      <div class="mx-heat-wrap">
        <div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты">
            <button type="button" class="mx-seg__btn ${T.heatMode==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button>
            <button type="button" class="mx-seg__btn ${T.heatMode==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button>
            <button type="button" class="mx-seg__btn ${T.heatMode==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button>
          </div>
        </div>
        <div id="mx-heat-body">${e}</div>
        <div class="mx-heat-preview" id="mx-heat-preview">
          <span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div>
      </div>
    </section>
  `}function fs(){I();let t=at(),s=vt(),e=wt();if(!e.some(d=>String(d.key)===String(T.activeTrack))){let d=T.groupBy==="domains"&&e.some(M=>M.key==="python")?"python":e[0]?.key;d&&(T.activeTrack=d)}let i=0,r=0,o=0,n=0,a=0;s.forEach(d=>{{a+=D(d.id);let M=st(d,t);M==="srs"?r++:M==="mastered"?i++:M==="inprogress"?o++:n++}});let c=s.length||1,p=(i/c*100).toFixed(1),v=(r/c*100).toFixed(1),m=(o/c*100).toFixed(1),u={totalMastered:i,totalSrs:r,totalInProg:o,totalAhead:n,totalPct:Math.round(a/c),wEm:p,wRb:v,wAm:m,wGr:Math.max(0,100-Number(p)-Number(v)-Number(m)).toFixed(1)},h=jt(e),f=Be(s,h.activeGroup?h.activeGroup.skills:s,t),k=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],x="mx-domains-grid"+(T.groupBy==="echelons"?" mx-domains-grid--echelons":"");return l`
    <div class="mx-page">
      ${vs(s,u,f)}
      <section aria-label="Направления и эшелоны">
        <div class="${x}">
          ${e.map(d=>{let M=String(d.key)===String(h.activeGroup?.key);return l`
              <button type="button" class="mx-crystal mx-domain-card ${M?"is-active":""}" data-ui-track="${d.key}">
                <div class="mx-domain-card__head">
                  <div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${d.title}</span>
                    <span class="mx-domain-card__pct ${d.pct>=75?"is-strong":""}">${d.pct}%</span>
                  </div>
                  <div class="mx-domain-card__meta">
                    <span class="mx-meta-full"><b class="mx-num">${d.mastered}</b> из <b class="mx-num">${d.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${d.mastered}</b> / <b class="mx-num">${d.total}</b></span>
                    ${d.srsCount>0?l`<span class="mx-srs-mini">SRS · ${d.srsCount}</span>`:""}
                  </div>
                </div>
                ${Ot(d.pct)}
              </button>`})}
        </div>
      </section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков">
        <div class="mx-skills-head">
          <div class="mx-skills-head__top">
            <div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${h.isGlobalSearch?"Результаты поиска по всем направлениям":h.activeGroup?h.activeGroup.title:""}</h2>
              <p class="mx-skills-head__sub" id="mx-focus-sub">${h.isGlobalSearch?"Найдено навыков: "+h.filtered.length:"Показано "+h.filtered.length+" из "+h.counts.all+" навыков"}</p>
            </div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="mx-search-input" type="search" class="mx-search-input" value="${T.searchQuery}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label>
          </div>
          <div class="mx-controls-bar">
            <div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${k.map(d=>l`
                <button type="button" class="mx-tab" role="tab" aria-selected="${T.currentFilter===d.id}" data-mx-filter="${d.id}" data-ui-mx-filter="${d.id}">
                  <span>${d.label}</span>
                  <span class="mx-tab__cnt">${h.counts[d.id]}</span>
                </button>
              `)}
            </div>
          </div>
        </div>
        <div class="mx-skill-list" id="mx-skills-container">
          ${zt(h.filtered,h.isGlobalSearch,h.todayKey)}
        </div>
      </section>
    </div>
  `}function Ae(t,s=""){if(t==="diag")return yt();let e=O[t];if(!e)return l`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=ce(e),r=Zt[e.stage].title,o="";i==="mastered"?o=l`<span class="state-tag state-tag--mastered">${w.check} Пройдено</span>`:i==="available"?o=l`<span class="state-tag state-tag--available">${w.dot} Можно начинать</span>`:o=l`<span class="state-tag state-tag--locked">${w.lock} Пока закрыто</span>`;let n="";if(i==="locked"){let f=de(e).map(k=>l`<a href="#/topic/${k}" class="prereq-pill">${O[k].title}</a>`);n=l`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${f}</div></div>`}let a=it[e.id]||[],c=i==="mastered"&&!g.mastered.includes(e.id),p="";i!=="locked"&&(i==="mastered"&&c?p=l`<div class="mastery-box"><p class="meta">${w.check} Все уроки модуля пройдены по-настоящему – эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?p=l`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:p=l`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком – отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let v=a.length>0,m=a.filter(function(f){return g.completedLessons.includes(f)}).length,u=e.outline.map(function(f){if(typeof f=="string")return l`<li>${w.bullet}<span>${f} <span class="meta">– скоро</span></span></li>`;let k=g.completedLessons.includes(f.lessonId);return l`<li><a href="#/lesson/${f.lessonId}">${k?w.check:w.dot}<span>${f.title}${k?l` <span class="meta">– пройдено</span>`:""}</span></a></li>`}),h;if(v){let f=e.outline.length-a.length;h=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${m} из ${a.length}.`+(f>0?" Остальное появится в одной из ближайших сессий.":"")}else h="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return l`

    <div class="container">

      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${r} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

      <h1 class="u-mb-12">${e.title}</h1>

      ${o}

      <p>${e.summary}</p>

      <h3 class="skm-section-gap">Что внутри</h3>

      <ul class="outline-list">

        ${u}

      </ul>

      ${n}

      <div class="notice u-mt-16">${h}</div>

      ${p}

      ${s}

    </div>`}function gs(t){if(t==="diag")return yt();let e=pe[t]||[];if(!e.length)return Ae(t);let i=e.map(o=>{let n=ae[o];if(!n)return"";let a=pt(o),c=ve(o),p=Pt[c]||Pt[2],v=n.skills.reduce((h,f)=>h+D(f.id),0),m=n.skills.length*100,u=n.skills[0];return l`

      <div class="panel skm-card-body">

        <div>

          <div class="skm-card-head">

            <span class="echelon-badge ${p.badgeClass}">${p.shortLabel}</span>

            <span class="meta">${v}/${m} MP</span>

          </div>

          <div class="skm-card-title">Урок ${n.id} · ${z(n.id,n.title)}</div>

          <div class="meta skm-text-sm">Навыков: ${n.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div class="skm-chips-wrap">

          ${u?l`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${u.id}">Открыть урок ${n.id}</button>`:""}

          <a href="#${a.routePrefix}/unittest/${n.id}" class="btn btn-ghost u-btn-xs">Unit Test ${n.id}</a>

        </div>

      </div>`}),r=l`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div class="skm-cards-grid">

        ${i}

      </div>

    </div>`;return Ae(t,r)}function $s(t,s,e,i,r){let o=$.unitTest?$.unitTest.answers:[],n=r.filter((x,d)=>o[d]===x.correct).length,a=r.length>0?Math.round(n/r.length*100):0,c=r.length>0&&a>=75,p=r.length-n,v=!!$.unitTest?.isDeltaRetest,m=e?null:tt.find(x=>x.id===s),u=m?mt(m):null,h=[];u&&!u.allMaterialsDone&&(u.remainingNotes>0&&h.push(`конспектов: ${u.remainingNotes}`),u.remainingDecks>0&&h.push(`колод карточек: ${u.remainingDecks}`),u.remainingTasks>0&&h.push(`задач: ${u.remainingTasks}`));let f=m?.skills?m.skills.find(x=>!ut(x.id).allMaterialsDone):null,k="Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.";if(c)if(e)k="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(u?.fullyCompleted)k="Все конспекты, карточки, задачи и рубежный зачёт пройдены – тема освоена на 100%!";else{let x=u?`${u.unitPct}%`:"20%",d=h.length?` Осталось закрыть: ${h.join(", ")}.`:"";k=l`Рубежный зачёт засчитан (+20%), текущий прогресс темы – <b>${x}</b>.${d} 100% появится после прохождения всех материалов темы.`}return l`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}${v?" · дельта-ретест":""}</div>
      </div>
      <div class="microstep-card">
        <h1>${c?u?.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось – попробуй ещё раз"}</h1>
        <p class="ut-finish-score">Результат: <b>${n} из ${r.length}</b> (${a}%). ${k}</p>
        <div class="ut-finish-actions">
          ${!c&&p>0?l`<button type="button" class="btn btn-primary" data-ut-delta-retry="${s}">Закрыть пробелы (${p} вопр.)</button>`:c&&f?l`<a href="#${t.routePrefix}/skill/${f.id}" class="btn btn-primary">Допройти материалы темы</a>`:l`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`}function xs(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return l`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?">
      <div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div>
        <h2 class="ut-start-title">Готовы начать тест?</h2>
        <p class="ut-start-sub">${t} ${s} · порог 75%</p>
        <button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button>
        <a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${g.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${g.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button>
        <button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button>
        <p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p>
      </div>
    </div>`}function ys(t,s){let e=pt(t,s),i=t==="course",r=[],o="";if(i)o=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(d=>{r=r.concat(d.questions.slice(0,2))});else{let d=ne[t]||e.data.unitTests[t]||se.unitTests["1.1"];o=`Рубежный зачёт: ${z(t,d.title)}`,r=d.questions}let n=e.key+":"+t;if(!$.unitTest||$.unitTest.stateKey!==n){I();let d=g.unitTestDrafts?.[n];d&&typeof d=="object"?$.unitTest={stateKey:n,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(d.idx)||0),Math.max(0,r.length-1)),answers:Array.isArray(d.answers)?d.answers.slice():[],revealed:!!d.revealed,finished:!!d.finished}:$.unitTest={stateKey:n,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1}}let a=$.unitTest;if(!a)return l``;let c=a.isDeltaRetest&&Array.isArray(a.retryIndices)&&a.retryIndices.length>0?a.retryIndices.map(d=>r[d]).filter(Boolean):r,p=(a.answers||[]).filter(d=>d!=null).length,v=!i&&(g.passedUnitTests||[]).includes(t),m=!a.finished&&!a.started&&p===0&&!v&&!g.utSkipStartModal;if(a.finished)return $s(e,t,i,o,c);let u=c[a.idx];if(!c.length||!u)return l`
      <div class="container">
        <div class="diag-header-row">
          <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
          <div class="topic-badge">${o}</div>
        </div>
        <div class="microstep-card">
          <h1>Вопросы для этого зачёта пока не загружены</h1>
          <div class="ut-finish-actions"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div>
        </div>
      </div>`;let h=a.answers[a.idx],f=typeof a.pending=="number"?a.pending:h,k=a.revealed,x=u.options.map((d,M)=>{let S="quiz-opt";return k?M===u.correct?S+=" quiz-opt--correct":M===h&&(S+=" quiz-opt--wrong"):M===f&&(S+=" quiz-opt--pending"),l`<button type="button" class="${S}" data-ut-ans="${M}"${C("disabled",k)}>${M+1}. ${E(B(d))}</button>`});return l`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="ut-badges-row">
          ${a.isDeltaRetest?l`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>`:(g.passedUnitTests||[]).includes(t)&&!i?l`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}
          <div class="topic-badge">${o} · Вопрос ${a.idx+1} из ${c.length}</div>
        </div>
      </div>
      <div class="quiz-progress">${R("quiz-progress__bar",Math.round(a.idx/c.length*100))}</div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${E($t(u.q))}</h2>
        <div class="u-stack u-gap-9">${x}</div>
        <div class="ut-actions-row">
          ${a.idx>0?l`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:l`<span></span>`}
          ${k?l`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=c.length?"Завершить зачёт":"Следующий вопрос"} ${w.arrowRight}</button>`:typeof f=="number"?l`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:l`<span></span>`}
        </div>
        ${k&&g.utShowExplanations?l`<div class="notice u-mt-14">${h===u.correct?"✓ Верно! ":"✗ Обрати внимание: "}${E(B(u.explain))}</div>`:""}
      </div>
    </div>${m?xs(c.length):""}`}export{Fe as closeIdeNoteModal,ts as focusMatrixSrs,We as previewMatrixHeatTile,bs as runSandbox,Je as searchMatrixSkills,Ze as selectKhanTrack,Xe as setMatrixFilter,Ve as setMatrixHeatMode,yt as viewDiagnostic,es as viewDocsHub,Ge as viewLesson,fs as viewMap,rs as viewPracticeHub,is as viewPracticeReview,ms as viewProPath,ys as viewPythonUnitTest,hs as viewSandbox,gs as viewTopic};
