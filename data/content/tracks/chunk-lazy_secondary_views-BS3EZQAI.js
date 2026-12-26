import{a as pe,b as ue}from"./chunk-chunk-VY6C4HCZ.js";import{e as Ht,i as ge}from"./chunk-chunk-2Q35MFSQ.js";import{a as xe,b as Ot}from"./chunk-chunk-OWPGUV2A.js";import{d as Pt,e as Dt}from"./chunk-chunk-CHDZB3U7.js";import{a as ye,b as ke,c as we,d as Se,e as Te,f as Me,g as Le,h as _e,p as Ce}from"./chunk-chunk-QCAHT7LT.js";import{d as $e,f as ft}from"./chunk-chunk-EQ5PSQPS.js";import{$ as E,$b as W,Bd as ie,Ca as g,Da as N,Dd as _t,Df as bt,E as gt,Ea as wt,Fc as Xt,Ga as m,Gc as te,H as xt,Hb as it,Hc as ee,Hd as ne,Ib as Wt,J as O,Jd as oe,K as J,Lf as he,Mc as dt,Na as G,Nc as Lt,Oa as Gt,Ob as Vt,Oc as se,Of as H,Pc as pt,Pf as vt,Qc as U,Rb as z,Rd as le,Sb as nt,Sc as ut,Tc as ae,Td as Ct,Ub as Mt,Uc as Q,Ud as re,Va as F,Wa as st,Xa as Qt,Xb as ot,Xc as mt,Ya as Kt,Yc as K,Z as X,_ as tt,_b as Zt,_f as be,a as Bt,ac as Jt,ag as ve,ba as yt,ca as j,cc as lt,ea as C,ec as rt,f as qt,fa as v,fc as ct,fg as fe,gc as V,ha as R,ia as Nt,ib as St,ja as T,jb as Yt,ka as Ft,kb as Tt,la as Ut,lb as at,m as M,ma as kt,o as q,oa as et,oe as ht,p as _,pe as It,qa as zt,r as o,sa as jt,se as ce,te as de,tf as A,uf as me,v as S,y as Rt}from"./chunk-chunk-I4DWIDWT.js";function Ae(){return o`
    <div class="container"><a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div><h1 class="u-mb-12">Основная часть готова</h1><p>Можно сразу увидеть результат. А можно пройти ещё ${tt.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p><div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button><button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button></div>
    </div>`}function Pe(){return C(),o`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div></div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1><p>${X.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p><ul class="s-dgn-11"><li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li><li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li><li>В конце по желанию можно открыть продвинутый блок (${tt.length} вопросов по ООП и алгоритмам).</li></ul>
      <div class="panel s-dgn-10"><div class="s-dgn-9">4 волны готовности к рынку:</div><p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p></div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-start>Начать калибровку (${X.length} вопросов)</button><a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div></div>`}function $t(){return C(),!R&&v.diagDraft&&typeof v.diagDraft=="object"&&v.diagDraft.stage&&Nt({stage:v.diagDraft.stage,idx:typeof v.diagDraft.idx=="number"?v.diagDraft.idx:0,coreAnswers:Array.isArray(v.diagDraft.coreAnswers)?v.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(v.diagDraft.advAnswers)?v.diagDraft.advAnswers.slice():[],revealed:!!v.diagDraft.revealed}),R?R.stage==="core"?Ie(X,"Диагностика"):R.stage==="offer"?Ae():R.stage==="advanced"?Ie(tt,"Диагностика · продвинутый блок"):Be():Pe()}function Ie(t,s){if(!R)return Pe();let e=R,i=t[e.idx],l=Math.round((e.idx+1)/t.length*100),n=e.stage==="advanced"?e.advAnswers:e.coreAnswers,r=n&&typeof n[e.idx]=="number"?n[e.idx]:void 0,a=r!=null,d=!!e.revealed,b=r===i.correct,x=i.options.map(function(k,c){let y="quiz-opt";return d?c===i.correct?y+=" quiz-opt--correct":c===r&&(y+=" quiz-opt--wrong"):c===r&&(y+=" quiz-opt--selected"),o`<button class="${y}" data-diag-answer="${c}"${_("disabled",d)}><b>${String.fromCharCode(65+c)}.</b> ${q(H(k))}</button>`}),h=r===-1,u=o`<button class="quiz-opt ${d&&h?"quiz-opt--wrong":h?"quiz-opt--selected":""} s-dgn-8" data-diag-answer="-1"${_("disabled",d)}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,p=e.idx>0?o`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:o`<span></span>`,$=a?o`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${p}<div class="s-dgn-7">${d?"":o`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${S.arrowRight}</button></div>
      </div>`:o`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${p}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,f=d?o`
    <div class="academy-bottom-sheet ${b?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${b?"✓ Правильно! (Ответ уровня Senior)":r===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${b?"✓ Верно":"Диагностика"}</span>
      </div><div class="bs-explain-text">${q(H(i.explain))}</div><div class="s-dgn-6">${e.idx>0?o`<button class="btn btn-ghost s-dgn-5" data-diag-prev>← Назад</button>`:""}
        <button class="${b?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button></div>
    </div>`:"";return o`
    <div class="container ${d?"u-pb-200":"u-pb-32"}"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div></div>
      <div class="progress-bar">${A("progress-bar__fill",l)}</div><div class="panel"><div class="quiz-question-prompt">${q(vt(i.text))}</div><div>${x}${u}</div>${d?"":$}</div>${f}</div>`}function Be(){let t=ue(),s=pe(),e=s.reduce(function(a,d){return a+d.score},0),i=s.reduce(function(a,d){return a+d.total},0),l=s.map(function(a){let d=a.total>0?Math.round(a.score/a.total*100):0,b;return a.perfect&&Xt(a.id)?b=o`<p class="meta u-moss-deep">${S.check} Подтверждено (100% без ошибок)</p>`:a.perfect?b=o`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?b=o`<p class="meta s-dgn-4">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?b=o`<p class="meta">Частичное знакомство (${d}%) — тема включена в программу с разбором пробелов.</p>`:b=o`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,o`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${d}%)</p>${b}</div>`}),n=(t.gaps||[]).slice(0,8).map(a=>{let d=ot[a];return d?o`<button class="btn btn-clay s-dgn-3" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${d.title}</button>`:""}).filter(Boolean),r=o`
    <div class="panel s-dgn-2"><div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div><h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3><p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>${n.length>0?o`<div class="s-dgn-1">${n}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button></div>`;return o`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div></div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1><p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p><div class="node-grid">${l}</div>${r}<div class="u-flex u-gap-10 u-mt-22 u-wrap"><a href="#/" class="btn btn-primary">К результатам ${S.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button></div>
    </div>`}function Et(){if(!T)return"";let t=E[T.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${S.chevronLeft} К теме «${O[t.nodeId].title}»</a>`}function qe(t){if(E[t]){oe(t);let e=T?T.stage:"theory";return e==="theory"?Fe():e==="check"?Ue():e==="practice"?Z("practice"):e==="task"?Z("task"):e==="practice2"?Z("practice2"):e==="task2"?Z("task2"):e==="debug"?Z("debug"):ze()}let s=Jt(t);return s?xe(s.id):'<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>'}function Re(t){if(!T)return"";let s=E[T.lessonId],e=s[t],i=e.kind==="command",l=T[t+"Code"],n=Number(T[t+"HintLevel"])||0,r=T[t+"Status"],a=T[t+"Output"],d=T[t+"Message"],x={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],h="";for(let Y=0;Y<n;Y++){let Ee=Y===e.hints.length-1;h+=`<div class="hint-box">${Ee?"<strong>Решение:</strong>":"<strong>Подсказка "+(Y+1)+":</strong>"}<pre>${M(e.hints[Y])}</pre></div>`}let u=a?M(a):"",p=d?M(d):"",$="";r==="running"?$='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':r==="pass"?$=`<div class="result-box--pass">${S.check} Готово, тест пройден!${u?`

`+u:""}</div>`:r==="fail"?$=`<div class="result-box--fail">Пока не проходит: ${p}${u?`

`+u:""}</div>`:r==="error"&&($=`<div class="result-box--fail">${u}</div>`);let f=r==="pass",k=_t(s),c=k.indexOf(t),y=c===k.length-1,w=y?"done":k[c+1],I=`<button class="btn btn-primary" data-lesson-next="${w}" ${f?"":"disabled"}>${y?"Завершить урок":w==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${S.arrowRight}</button>`,D=i?"data-lesson-verify-cmd":"data-lesson-verify",L=M(l||""),B=M(e.placeholder||""),Oe=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${B}">${L}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${L}</textarea>`;return`
    <div class="container">${Et()}<div class="topic-badge">Урок · ${x}</div><p class="s-lsn-13">${e.prompt}</p>${Oe}<div class="s-lsn-12"><button class="btn btn-primary" ${D}="${t}">${S.play} Проверить</button><button class="btn btn-ghost" data-lesson-hint="${t}" ${n>=e.hints.length?"disabled":""}>Подсказка</button></div>
      ${$}
      ${h}<div class="u-mt-18">${I}</div></div>`}function Ne(){if(!T)return"";let t=E[T.lessonId],s=J[t.nodeId]||[],e=s.indexOf(T.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container"><div class="topic-badge">Урок пройден</div><h1 class="u-mb-12">${S.check} «${t.title}» — готово!</h1><p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p><div class="u-flex u-gap-10 u-wrap u-mt-18">${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${S.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${O[t.nodeId].title}»</a>
      </div></div>`}function Fe(){if(!T)return"";let t=E[T.lessonId];if(G.lessonId!==T.lessonId){let L=v.lessonDrafts&&v.lessonDrafts[T.lessonId]||{};Gt({lessonId:T.lessonId,stepIdx:typeof L.stepIdx=="number"?L.stepIdx:0,chunkIdx:typeof L.chunkIdx=="number"?L.chunkIdx:0,fullMode:!!L.fullMode})}let s=fe(t.theory,t.title),e=Math.min(G.stepIdx,Math.max(0,s.length-1)),i=s[e],l=s.map((L,B)=>`<button class="microstep-dot ${B===e?"active":B<e?"done":""}" data-lstep-jump="${B}" title="${M(L.title)}"></button>`).join(""),n=ve(i.html),r=n.length,a=Math.min(G.chunkIdx||0,Math.max(0,r-1)),d=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,r))/Math.max(1,s.length)*100))),b='<div class="scroll-feed" id="lesson-theory-text">'+n.slice(0,a+1).map((L,B)=>`<div class="feed-chunk ${B<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${B}">${L}</div>`).join("")+"</div>",x=a+1<r,h=a>0||e>0,u=`<button type="button" class="btn btn-ghost c-lesson-back-btn${h?" is-visible":""}" data-chunk-prev="lesson" ${h?"":'disabled aria-hidden="true"'}>← Назад</button>`,p="";x?p='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${S.arrowRight}</button>`;let $=e+1>=s.length&&!x,f=ut(1),k=f.skills.filter(L=>V(L.id)<100).length,c=v&&v.streak?v.streak:1,y=Math.min(6,Math.max(1,c%6||6)),w=$?`
    <div class="sprint-finish-card u-mt-12"><div class="sprint-finish-orb">👑</div><h3 class="u-mb-6">Минус 1 тема до скрининга!</h3><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${y} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(L=>`<div class="day-seg ${L<=y?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+10°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">${k} ${Mt(k)} (-1)</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">01:45</div></div>
      </div><div class="countdown-shift-card"><div class="s-lsn-11">
          <span>🎯 Готовность: ${f.pct}% ➔ ${Math.min(100,f.pct+2)}%</span>
          <span class="s-lsn-10">⏳ Осталось ${k} ${Mt(k)}!</span>
        </div><div class="cd-bar cd-bar-track">${A("cd-fill cd-bar-fill",Math.max(8,Math.min(100,f.pct+2)))}</div></div>
    </div>`:"",P=`
    <div class="floating-step-nav s-lsn-9">${u}<div class="s-lsn-8">${p}</div></div>`,I=`
    <details class="cocoon-details cocoon-details--compact u-mt-12"><summary><span>🧭 Навигация: ${M(O[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary><div class="sprint-step-header"><div class="microstep-dots">${l}</div><span class="meta s-lsn-7">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>${Et()}<h1 class="s-lsn-6">${t.title}</h1><div class="s-lsn-5"><button class="link-quiet" data-lstep-toggle-full>${G.fullMode?"По шагам":"Показать весь текст"}</button><button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${S.arrowRight}</button></div>
    </details>`,D=G.fullMode?`${I}<div class="microstep-card"><div class="lesson-theory">${be(t.theory)}</div></div>`:`<div class="card interactive-step-card s-lsn-4"><div class="u-flex-1">${b}</div>${P}</div>${w}${I}`;return`
    <div class="container"><div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(O[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
            <span>${M(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>${De(d)}</div><span class="sprint-xp-pill">🔥 +10°C</span>
      </div><div id="theory-audio-bar" class="theory-audio-bar ${v.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>
      ${D}</div>`}function De(t){return`<div class="sprint-progress-track">${A("sprint-progress-fill",t)}</div>`}function At(t,s,e,i){return`
    <div class="sprint-focus-topbar sprint-topbar"><a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(O[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
          <span>${M(t.title)}</span>
          <span>${s}</span>
        </div>${De(e)}</div>${i?`<span class="sprint-xp-pill">${i}</span>`:""}</div><div id="theory-audio-bar" class="theory-audio-bar ${v.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>`}function Ue(){if(!T)return"";let t=E[T.lessonId],s=t.checks||[],e=T.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},l=T.checkAnswers&&typeof T.checkAnswers[e]=="number"?T.checkAnswers[e]:void 0,n=!!T.checkRevealed,r=l===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),d=At(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),b=i.chips||i.options.length<=6&&i.options.every(f=>f.length<=22&&!f.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),x="";if(b){let f=l!==void 0?i.options[l]:null,k=l!==void 0?n?r?"filled selected-correct":"filled selected-wrong":"filled":"empty",c=f?M(f):"[ ? ]",y=M(i.q);y.includes("`")&&(y=y.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let w=i.options.map(function(P,I){let D="tap-chip";return n?I===i.correct?D+=" selected-correct":I===l&&(D+=" selected-wrong"):I===l&&(D+=" selected"),`<button type="button" class="${D}" data-lesson-check="${I}" ${n?"disabled":""}>${M(P)}</button>`}).join("");x=`
      <div class="tap-chip-card"><p class="s-lsn-3">${y}</p><div class="tap-code-slot-container"><span class="s-lsn-2">Подстановка: </span>
          <span class="tap-code-slot ${k}">${c}</span>
        </div><div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div><div class="tap-chips-row">${w}</div></div>`}else{let f=i.options.map(function(k,c){let y="quiz-opt";return n?c===i.correct?y+=" quiz-opt--correct":c===l&&(y+=" quiz-opt--wrong"):c===l&&(y+=" quiz-opt--selected"),`<button class="${y}" data-lesson-check="${c}" ${n?"disabled":""}>${H(k)}</button>`}).join("");x=`
      <h2 class="u-mb-16">${H(i.q)}</h2><div class="u-stack u-gap-9">${f}</div>`}let h=e+1>=s.length,u=h?"practice":"next-check",p=h?"Дальше: практика":"Следующий вопрос",$=n?`
    <div class="academy-bottom-sheet lesson-drawer ${r?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${r?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${r?"✓ Верно":"Разбор"}</span>
      </div><div class="bs-explain-text">${H(i.explain)}</div><button class="${r?"btn-3d-emerald btn-action-emerald":"btn-3d-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${u}">
        ${r?"ПРОДОЛЖИТЬ ➔":h?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button></div>`:"";return`
    <div class="container ${n?"u-pb-200":"u-pb-32"}">${d}
      ${Et()}<div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>${x}
      ${$}</div>`}function Z(t){if(!T)return"";let s=E[T.lessonId],e=_t(s),i=Math.max(0,e.indexOf(t)),l=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),r=At(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",l,""),a=Re(t).replace('<div class="container">',`<div class="container">
      `+r);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(d,b){let x=b.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(ft("lesson-code",x,200))}),a}function ze(){if(!T)return"";let t=E[T.lessonId],s=At(t,"Завершено",100,"✨ Готово"),e=v&&v.streak?v.streak:1,i=Math.min(6,Math.max(1,e%6||6)),l=`
    <div class="sprint-finish-card u-mt-16"><div class="sprint-finish-orb">👑</div><h2 class="s-lsn-1">Урок завершён!</h2><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${i} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(r=>`<div class="day-seg ${r<=i?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+30°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">-1 урок</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">03:20</div></div>
      </div></div>`;return Ne().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+l)}function je(){return o`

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

              <tr><td>Добавление / Удаление</td><td>—</td><td><code>s.add(x)</code> / <code>s.discard(x)</code> / <code>s.remove(x)</code></td><td><code>discard(x)</code> не бросает <code>KeyError</code> при отсутствии ключа · <span class="math-formula">O(1)</span></td></tr>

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

              <tr><td><code>dict</code> (хеш-таблица пар)</td><td><span class="math-formula">O(1)</span> по ключу</td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Быстрый поиск по ключу, подсчёт частот, группировка, кэширование.</td></tr>

              <tr><td><code>set</code> (хеш-таблица ключей)</td><td><span class="math-formula">O(1)</span></td><td><span class="math-formula">O(1)</span></td><td>—</td><td>Дедупликация, мгновенная проверка принадлежности <code>x in seen</code>, операции <code>&amp; | - ^</code>.</td></tr>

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

    </div>`}function Ge(t,s,e){let i=Dt(t),l=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,n=l+g.queue.length,r=bt("practice",0,0,{current:l,total:n,remaining:g.queue.length}),a=St();return o`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${r}
      ${Pt({task:t,editorId:"prac-review-editor",codeDraft:g.codeDraft,runStatus:g.runStatus,runOutput:g.runOutput,socraticHints:i,hintLevel:g.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:g.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:g.idx+1<g.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:g.drawerTab||"tests",drawerCollapsed:g.drawerCollapsed,accSliceOpen:!!g.accSliceOpen,accSocratesOpen:!!g.accSocratesOpen,failedAttempts:g.failedAttempts||0,lastSrsResult:g.lastSrsResult||null})}</div>
  `}function Qe(t,s){let e=s.dailyLimit>0?o`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?It("all").availableToday:0,l=me("practice"),n="",r="";i>0?(n=o`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,r=o`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):l?(n=o`<a href="${l.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${l.nextLabel}</a>`,r=o`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(n=o`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,r=o`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",d=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",b=bt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return o`
    <div class="prac-review-wrap">${b}<div class="prac-review-card"><div class="prac-review-spark" aria-hidden="true">✨</div><h2 class="prac-review-card-h2">${a}</h2><p class="prac-review-card-p">${d}</p><div class="prac-review-pills">${s.reviewedToday>0?o`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:o`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?o`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}</div>${n}<div class="srs-today-zen-links">${r}</div></div>
    </div>
  `}function Ke(){if(C(),!j.ideTasksReady){g._tasksLoadingTriggered||(g._tasksLoadingTriggered=!0,Qt().then(()=>{g._tasksLoadingTriggered=!1,j.srsDailyMemo=null,he(),qt()}).catch(()=>{g._tasksLoadingTriggered=!1}));let n=bt("practice",0,0,{current:0,total:0,remaining:0});return o`
      <div class="prac-review-wrap">${n}<div class="prac-review-card"><p class="prac-review-card-p">Загружаем банк задач…</p></div>
      </div>
    `}let t=g.domain||"all",s=It(t),e=g.active&&g.queue?g.queue[g.idx]:null,i=!!(e&&yt.zenSurrenderedTasks&&yt.zenSurrenderedTasks[String(e.id)]),l=!!(g.active&&(g.runStatus==="pass"||i)&&g._activeDomain===t&&e);if(!l){let n=ht(t,!1);if(n.length>0){let r=g.active&&g.queue?g.queue[g.idx]:null;(!g.active||g._activeDomain!==t||!r||!n.some(d=>d&&d.id===r.id))&&$e(n,0,t)}else g.active=!1,g.queue=[],g.idx=0,g._activeDomain=t}if(g.active&&g.queue.length>0){let n=g.queue[g.idx];if(n)return Ge(n,s,l)}return Qe(t,s)}function Ye(t,s,e,i){let l=s.length>0?Math.max(0,s.findIndex(b=>b.id===t.id)):0,n=Dt(t),r=o`
    <div class="prac-inline-swiper s-prh-18"><button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${_("disabled",s.length<=1)} title="Предыдущая задача">‹</button><span class="s-prh-17">${s.length>0?`${l+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${_("disabled",s.length<=1)} title="Следующая задача">›</button></div>`,a=o`<button type="button" class="btn btn-ghost s-prh-16" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,d=Pt({task:t,editorId:"prac-code-editor",codeDraft:m.codeDraft,runStatus:m.runStatus,runOutput:m.runOutput,socraticHints:n,hintLevel:m.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:m.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:l+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:r,backBtnHTML:a,drawerTab:m.drawerTab||"tests",drawerCollapsed:m.drawerCollapsed,failedAttempts:m.failedAttempts||0,lastSrsResult:m.lastSrsResult||null,accSliceOpen:!!m.accSliceOpen,accSocratesOpen:!!m.accSocratesOpen});return o`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap s-prh-15"><div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10"><button type="button" class="btn btn-ghost s-prh-14" data-prac-back-catalog>← Каталог задач (${i} / ${F.length} решено)</button><span class="s-prh-13">Zen IDE тренажёр</span>
        </div></div>
      ${d}</div>`}function We(t,s){let e=mt(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=U(t);i=`${a.icon} Эшелон ${a.tier}`}let l="🌐 Все модули";m.catFilter==="python"?l="🐍 Python":m.catFilter==="backend"&&(l="⚙️ Backend");let n=m.tierFilter!=="all"?m.tierFilter.replace("Уровень ","Ур. "):"Все уровни",r="Все статусы";return m.statusFilter==="unsolved"?r="⏳ Не решено":m.statusFilter==="solved"&&(r="✓ Решено"),o`
    <div class="prac-chips-bar prac-quick-chips"><label class="prac-chip-select-pill prac-chip prac-chip--echelon ${m.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${_("selected",t==="all")}>🎯 Все 4 эшелона (${F.length})</option>${e.map(a=>o`<option value="${a.id}"${_("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
          <option value="gaps"${_("selected",t==="gaps")}>🎯 Пробелы диагностики</option></select>
        <span class="prac-chip-display">${i} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--cat ${m.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${_("selected",m.catFilter==="all")}>🌐 Все модули (401)</option><option value="python"${_("selected",m.catFilter==="python")}>🐍 Python Core 1.1–1.9</option><option value="backend"${_("selected",m.catFilter==="backend")}>⚙️ Backend, SQL, FastAPI, Docker</option></select>
        <span class="prac-chip-display">${l} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--tier ${m.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${_("selected",m.tierFilter==="all")}>Все уровни (🥚..👑)</option>${s.map(a=>o`<option value="${a}"${_("selected",m.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
        </select><span class="prac-chip-display">${n} ▾</span>
      </label><button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${m.searchOpen||m.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button><label class="prac-chip-select-pill prac-chip prac-chip--status ${m.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${_("selected",m.statusFilter==="all")}>Все статусы</option><option value="unsolved"${_("selected",m.statusFilter==="unsolved")}>⏳ Не решённые</option><option value="solved"${_("selected",m.statusFilter==="solved")}>✓ Решённые</option></select>
        <span class="prac-chip-display">${r} ▾</span>
      </label></div>`}function Ve(){let t=St(),s=Yt(t);!m.codeDraft&&st[m.taskId]&&(m.codeDraft=Tt(m.taskId,st[m.taskId].initialCode));let e=new Set;(v.diagnosticGaps||[]).forEach(h=>{{let u=ot[h];u&&(u.taskIds||[]).forEach(p=>{e.add(p)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],l=m.echelonFilter!=="all"&&m.echelonFilter!=="gaps"?pt(m.echelonFilter):m.echelonFilter,n=F.filter(h=>{if(l==="gaps"){if(e.size>0&&!e.has(h.id)||e.size===0&&Ct(h.id)!=="start")return!1}else if(l!=="all"&&Ct(h.id)!==l)return!1;if(m.tierFilter!=="all"&&h.tier!==m.tierFilter)return!1;let u=h.id>=240&&h.id<=381||String(h.topic).includes("Python Core");if(m.catFilter==="python"&&!u||m.catFilter==="backend"&&u||m.statusFilter==="solved"&&t[h.id]!=="solved"||m.statusFilter==="unsolved"&&t[h.id]==="solved")return!1;if(m.search){let p=m.search.toLowerCase();if(!String(h.id).includes(p)&&!h.title.toLowerCase().includes(p)&&!String(h.topic||"").toLowerCase().includes(p))return!1}return!0}),r=n.find(h=>h.id===m.taskId),a=r||n[0]||st[m.taskId]||F[0];if(!r&&n.length>0&&a&&a.id!==m.taskId&&(m.taskId=a.id,m.codeDraft=Tt(a.id,a.initialCode),m.hintLevel=0,m.runStatus=null,m.runOutput="",ne()),m.viewMode==="ide")return Ye(a,n,t,s);let d=We(l,i),b=m.searchOpen||m.search?o`
    <div class="prac-search-bar-row"><input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${m.search}">
      ${m.search?o`<button type="button" class="btn btn-ghost s-prh-11" data-clear-prac-search>✕ Очистить</button>`:""}</div>`:"",x=n.map(h=>{let u=t[h.id]==="solved",p=re(h.id);return o`
      <div class="panel prac-task-card c-prac-card ${u?"is-solved":""}" data-open-prac-task="${h.id}"><div>
          <div class="s-prh-10"><span class="badge s-prh-9">${h.tier}</span>
            ${u?o`<span class="state-tag state-tag--mastered s-prh-8">${S.checkSm}<span>Решено</span></span>`:o`<span class="u-fs-72 u-muted">Эшелон ${p}</span>`}</div><div class="s-prh-7">#${h.id} ${h.title}</div><div class="s-prh-6">${h.topic||""}</div></div>
        <div class="s-prh-5"><span class="s-prh-4">Решать в Zen IDE ➔</span>
        </div></div>
    `});return o`
    <div class="container"><div class="prac-hero-header">
        <div><div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(F)?F.length:404} задачи · 7 уровней (🥚 → 👑)</div><h1>💻 Банк задач (${s} / ${F.length} решено)</h1></div>
      </div>${d}
      ${b}<div class="prac-catalog-grid s-prh-2">${x.length>0?x:o`<div class="panel s-prh-1">Задачи по заданным фильтрам не найдены.</div>`}</div></div>`}function Ze(t,s,e){let{totalMastered:i,totalSrs:l,totalInProg:n,totalAhead:r,totalPct:a,wEm:d,wRb:b,wAm:x,wGr:h}=s;return o`
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта"><div class="mx-summary__top">
        <div><h1 class="mx-summary__title">Матрица навыков</h1><p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${i}</b> из <b class="mx-num u-ink">${t.length}</b> освоено</p></div>
        <div class="mx-summary__kpi"><span class="mx-summary__pct">${a}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков"><span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${i}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${n}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${r}</b> впереди</span>
            ${l>0?o`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${l}</b> освежить</button>`:""}</div></div>
      </div><div class="mx-seg-bar" aria-label="Шкала распределения уровней">${[["em",d],["rb",b],["am",x],["gr",h]].map(([u,p])=>A(`mx-seg-bar__p mx-seg-bar__p--${u}`,Number(p)))}</div><div class="mx-heat-wrap"><div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты"><button type="button" class="mx-seg__btn ${et==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button><button type="button" class="mx-seg__btn ${et==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button><button type="button" class="mx-seg__btn ${et==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button></div>
        </div><div id="mx-heat-body">${e}</div><div class="mx-heat-preview" id="mx-heat-preview"><span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div></div>
    </section>
  `}function Je(){C();let t=we(),s=ye(),e=Te();if(!e.some(c=>String(c.key)===String(Ft))){let c=kt==="domains"&&e.some(y=>y.key==="python")?"python":e[0]&&e[0].key;c&&Ut(c)}let i=0,l=0,n=0,r=0,a=0;s.forEach(c=>{{a+=V(c.id);let y=Se(c,t);y==="srs"?l++:y==="mastered"?i++:y==="inprogress"?n++:r++}});let d=s.length||1,b=(i/d*100).toFixed(1),x=(l/d*100).toFixed(1),h=(n/d*100).toFixed(1),u={totalMastered:i,totalSrs:l,totalInProg:n,totalAhead:r,totalPct:Math.round(a/d),wEm:b,wRb:x,wAm:h,wGr:Math.max(0,100-Number(b)-Number(x)-Number(h)).toFixed(1)},p=Le(e),$=_e(s,p.activeGroup?p.activeGroup.skills:s,t),f=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],k="mx-domains-grid"+(kt==="echelons"?" mx-domains-grid--echelons":"");return o`
    <div class="mx-page">${Ze(s,u,$)}<section aria-label="Направления и эшелоны"><div class="${k}">
          ${e.map(c=>{let y=String(c.key)===String(p.activeGroup&&p.activeGroup.key);return o`
              <button type="button" class="mx-crystal mx-domain-card ${y?"is-active":""}" data-ui-track="${c.key}">
                <div class="mx-domain-card__head"><div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${c.title}</span>
                    <span class="mx-domain-card__pct ${c.pct>=75?"is-strong":""}">${c.pct}%</span>
                  </div><div class="mx-domain-card__meta"><span class="mx-meta-full"><b class="mx-num">${c.mastered}</b> из <b class="mx-num">${c.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${c.mastered}</b> / <b class="mx-num">${c.total}</b></span>
                    ${c.srsCount>0?o`<span class="mx-srs-mini">SRS · ${c.srsCount}</span>`:""}</div></div>
                ${ke(c.pct)}
              </button>`})}</div></section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков"><div class="mx-skills-head">
          <div class="mx-skills-head__top"><div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${p.isGlobalSearch?"Результаты поиска по всем направлениям":p.activeGroup?p.activeGroup.title:""}</h2><p class="mx-skills-head__sub" id="mx-focus-sub">${p.isGlobalSearch?"Найдено навыков: "+p.filtered.length:"Показано "+p.filtered.length+" из "+p.counts.all+" навыков"}</p></div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input id="mx-search-input" type="search" class="mx-search-input" value="${jt}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label></div>
          <div class="mx-controls-bar"><div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${f.map(c=>o`
                <button type="button" class="mx-tab" role="tab" aria-selected="${zt===c.id}" data-mx-filter="${c.id}" data-ui-mx-filter="${c.id}">
                  <span>${c.label}</span>
                  <span class="mx-tab__cnt">${p.counts[c.id]}</span>
                </button>
              `)}</div></div>
        </div><div class="mx-skill-list" id="mx-skills-container">${Me(p.filtered,p.isGlobalSearch,p.todayKey)}</div></section>
    </div>
  `}function He(t,s=""){if(t==="diag")return $t();let e=O[t];if(!e)return o`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=te(e),l=xt[e.stage].title,n="";i==="mastered"?n=o`<span class="state-tag state-tag--mastered">${S.check} Пройдено</span>`:i==="available"?n=o`<span class="state-tag state-tag--available">${S.dot} Можно начинать</span>`:n=o`<span class="state-tag state-tag--locked">${S.lock} Пока закрыто</span>`;let r="";if(i==="locked"){let $=ee(e).map(f=>o`<a href="#/topic/${f}" class="prereq-pill">${O[f].title}</a>`);r=o`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${$}</div></div>`}let a=J[e.id]||[],d=i==="mastered"&&!v.mastered.includes(e.id),b="";i!=="locked"&&(i==="mastered"&&d?b=o`<div class="mastery-box"><p class="meta">${S.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?b=o`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:b=o`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let x=a.length>0,h=a.filter(function($){return v.completedLessons.includes($)}).length,u=e.outline.map(function($){if(typeof $=="string")return o`<li>${S.bullet}<span>${$} <span class="meta">— скоро</span></span></li>`;let f=v.completedLessons.includes($.lessonId);return o`<li><a href="#/lesson/${$.lessonId}">${f?S.check:S.dot}<span>${$.title}${f?o` <span class="meta">— пройдено</span>`:""}</span></a></li>`}),p;if(x){let $=e.outline.length-a.length;p=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${h} из ${a.length}.`+($>0?" Остальное появится в одной из ближайших сессий.":"")}else p="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return o`

    <div class="container">

      <a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${l} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

      <h1 class="u-mb-12">${e.title}</h1>

      ${n}

      <p>${e.summary}</p>

      <h3 class="s-smx-9">Что внутри</h3>

      <ul class="outline-list">

        ${u}

      </ul>

      ${r}

      <div class="notice u-mt-16">${p}</div>

      ${b}

      ${s}

    </div>`}function Xe(t){if(t==="diag")return $t();let s=se[t]||[];if(!s.length)return He(t);let e=s.map(l=>{let n=Vt[l];if(!n)return"";let r=lt(l),a=le(l),d=Lt[a]||Lt[2],b=n.skills.reduce((u,p)=>u+V(p.id),0),x=n.skills.length*100,h=n.skills[0];return o`

      <div class="panel s-smx-6">

        <div>

          <div class="s-smx-5">

            <span class="echelon-badge ${d.badgeClass}">${d.shortLabel}</span>

            <span class="meta">${b}/${x} MP</span>

          </div>

          <div class="s-smx-4">Урок ${n.id} · ${z(n.id,n.title)}</div>

          <div class="meta s-smx-3">Навыков: ${n.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div class="s-smx-2">

          ${h?o`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${h.id}">Открыть урок ${n.id}</button>`:""}

          <a href="#${r.routePrefix}/unittest/${n.id}" class="btn btn-ghost u-btn-xs">Unit Test ${n.id}</a>

        </div>

      </div>`}),i=o`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div class="s-smx-1">

        ${e}

      </div>

    </div>`;return He(t,i)}function ts(t){let s=U(t==="all"?K():t),e=U(K()),i=it();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        <div class="pro-hero-card"><div class="pro-hero-top">
            <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                <span>${s.icon} Эшелон ${s.tier} · ${M(s.shortTitle)}</span>
                <span class="s-prp-9">▼</span>
              </span>
              <span class="u-dim-35">•</span>
              <span>В разработке</span>
            </div><button type="button" class="path-mode-btn c-path-mode-pill c-path-mode-pill--sm" data-set-path-mode="game">
              <span>🎮 Змейка</span>
            </button></div>
          <div class="pro-hero-card-head"><div class="pro-hero-card-left">
              <h2 class="pro-hero-title">${s.icon} ${M(s.title)} — раздел в разработке</h2><p class="pro-hero-desc s-prp-8">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p></div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${e.id}">К ${M(e.shortTitle)} ➔</button></div>
        </div><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ot(t)}</div></div>
      </div></div>`}function es(t,s,e,i,l,n,r){let a=it(),d=`
    <div class="pro-echelon-bar"><nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${l.map(b=>`<button type="button" role="tab" aria-selected="${t===b.id?"true":"false"}" class="pro-echelon-tab-btn ${t===b.id?"is-active":""}" data-select-echelon="${b.id}" title="${M(b.title)}">Эшелон ${b.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button></nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button></div>`;if(!r){let b=n.filter(Q).length,x=n.length>0?Math.round(b/n.length*100):0;return`
      <div class="pro-hero-card"><div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span class="s-prp-7" aria-hidden="true">▾</span>
          </button><button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button></div>
        ${d}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
            <div class="pro-hero-title-row"><h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":M(e.title)}</h1></div>
          </div></div>
        ${Ht(x,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}</div>`}return`
    <div class="pro-hero-card c-pro-hero-done"><div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${e.icon} Эшелон ${s}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${n.length} УРОКОВ СДАНЫ</span>
        </div></div>
      ${d}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
          <h2 class="pro-hero-title s-prp-6">
            <span>${e.icon} Эшелон освоен на 100%</span>
            <span class="c-pro-ready-chip">100% READY</span>
          </h2><p class="pro-hero-desc s-prp-5">
            Поздравляем! Вы закрыли все ${n.length} уроков и задачи Zen IDE этапа «${M(e.title)}».
          </p><div class="pro-hero-meta-badges s-prp-4"><span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div></div>
      </div><div class="c-pro-done-foot"><button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${i.id}">
          <span>${i.icon} Открыть ${M(`Эшелон ${i.tier}`)}</span>
        </button></div>
      ${Ht(100,"Прогресс эшелона")}</div>`}function ss(t,s,e){let i=Q(t),l=s.findIndex(u=>u.id===t.id)===e,n=[];(t.skills||[]).forEach(u=>{let p=String(u.title||"").match(/\(([^)]+)\)/);if(p&&p[1])p[1].split(",").forEach($=>{let f=$.trim();f&&f.length<24&&!n.includes(f)&&n.push(f)});else{let $=String(u.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();$&&$.length<20&&!n.includes($)&&n.push($)}});let r=ct(t),a=Array.isArray(t.skills)?t.skills:[],d=[],b=!1;a.forEach(u=>{let p=String(u.title||u.name||u.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),$=p.match(/^(.*?)\s*\((.*?)\)$/),f=$&&$[1].trim()?$[1].trim():p,k=rt(u.id),c=!!(k.fullyCompleted||k.allMaterialsDone),y=l&&!c&&!b;y&&(b=!0);let w="";k.fullyCompleted?w="сдан":k.allMaterialsDone?w="готово":k.doneMaterials>0&&k.mp>0&&(w=`${k.mp}%`),d.push({title:f||"Тема",status:w,state:c?"done":y?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${u.id}"`})}),a.length>0&&d.push({title:"Рубежный зачёт",status:r.isUnitTestPassed?"сдан":"",state:r.isUnitTestPassed?"done":l&&r.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let x="",h="";return r.fullyCompleted?x="100%":r.unitPct>0&&(x=`${r.unitPct}%`,h=r.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:z(t.id,t.title),subtitleHTML:n.length?M(n.slice(0,4).join(", ")):"",chipText:x,chipTitle:h,isDone:i,isActive:l,hasPartial:!r.fullyCompleted&&r.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:d.length>=2?d:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function as(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){j.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(l=>{l.forEach(n=>{e.style.display=n.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),j.proBeaconObs=i}}catch(s){Bt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function is(){let t=ce().length,s=de().length,e=ht("all",!1).length,i=t+s+e;if(i<=0)return"";let l=[];return t>0&&l.push(`${t} ${nt(t,"карточка","карточки","карточек")}`),s>0&&l.push(`${s} ${nt(s,"конспект","конспекта","конспектов")}`),e>0&&l.push(`${e} ${nt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС"><div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div><div class="ti-bento-srs__sub">${l.join(" · ")}</div></div>
      <div class="ti-bento-srs__foot"><a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta s-prp-3">Повторить</a>
      </div></section>`}function ns(t){t=t||{},C();let s=t.echelon!==void 0?t.echelon:v&&v.selectedEchelon||K(),e=s==="all"?"all":pt(s),{units:i,chapters:l}=ae(e,W);if(l.forEach((w,P)=>{w.displayNum=P+1}),!i||i.length===0)return ts(e);let n=i.findIndex(w=>!Q(w));n===-1&&(n=Math.max(0,i.length-1));let r=i[n]||i[0]||W[0],a=l.find(w=>w.units.some(P=>P.id===r.id))||l[0]||{num:1,chapterNum:1,title:"Python Core",units:i},d=e==="all"?r.tier||dt("start"):dt(e),b=U(e==="all"?K():e),x=ut(e==="all"?K():e),h=x.pct>=100||i.length>0&&i.every(Q);h&&e!=="all"&&setTimeout(()=>{C(),v.celebratedEchelons=v.celebratedEchelons||{},v.celebratedEchelons[e]||(v.celebratedEchelons[e]=!0,at(v),Ce())},150);let u=mt(),p=u.map(w=>w.id),$=e==="all"?p.length-1:p.indexOf(e),f=U($>=0&&$+1<p.length?p[$+1]:p[0]||"all"),k=es(e,d,b,f,u,i,h),c=ge(l.map(w=>{let P=w.units.filter(Q).length,I=w.units.length,D=I>0&&P===I;return{eyebrowLabel:`Глава ${w.displayNum||w.chapterNum||w.num}`,title:(w.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(w.units||[]).slice(0,3).map(L=>z(L.id,L.title)).filter(Boolean).join(" · "),pct:D?100:Math.round(P/I*100),isDone:D,isActive:w===a,rows:w.units.map(L=>ss(L,i,n))}}));as();let y=it();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        ${k}
        ${is()}
        ${c}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${r.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${a.units.findIndex(w=>w.id===r.id)+1}</span>
        </button><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ot(s)}</div></div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal"><div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${b.icon}</div><h2 class="echelon-triumph-title">Эшелон ${d} · ${M(b.title)} закрыт!</h2><p class="echelon-triumph-sub">Вы полностью освоили волну «${M(b.title)}» (${M(b.focus.toLowerCase())}).</p><div class="echelon-triumph-metrics"><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${x.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${x.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${x.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div></div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${f.id}" data-ui-click="close-echelon-triumph">
              <span>${f.icon} Открыть Эшелон ${f.tier}: ${M(f.shortTitle)} ➔</span>
            </button><button type="button" class="btn-ghost s-prp-2" data-ui-click="close-echelon-triumph">Остаться на этом экране</button></div>
        </div></div>
    </div>`}function os(){C();let t=typeof v.sandboxDraft=="string"&&v.sandboxDraft.length>0?v.sandboxDraft:Rt;return o`
    <div class="container"><h1 class="u-mb-6">Песочница</h1><p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p><div class="sandbox-grid"><div>
          ${ft("code-input",t,"min-height:240px;","")}<div class="u-mt-10 u-row u-gap-10"><button class="btn btn-primary" id="run-btn">${S.play} Запустить</button><span class="meta" id="run-status"></span>
          </div></div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div></div>`}async function ls(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let l=i.value||"";C(),v.sandboxDraft=l,at(v),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let n=await Kt({forcePyodide:/\bsqlite3\b/.test(String(l||""))}),r="";n.setStdout({batched:function(a){r+=a+`
`}}),n.setStderr({batched:function(a){r+=a+`
`}});try{n.runPython(l)}catch(a){r+=String(a)}s.textContent=r.trim()||"(программа ничего не вывела)",e.textContent="",ie(2)}catch(n){s.textContent="Не получилось загрузить Python-движок: "+String(n),e.textContent=""}t.removeAttribute("disabled")}function rs(t,s,e,i,l){let n=N?N.answers:[],r=l.filter((k,c)=>n[c]===k.correct).length,a=l.length>0?Math.round(r/l.length*100):0,d=l.length>0&&a>=75,b=l.length-r,x=!!(N&&N.isDeltaRetest),h=e?null:W.find(k=>k.id===s),u=h?ct(h):null,p=[];u&&!u.allMaterialsDone&&(u.remainingNotes>0&&p.push(`конспектов: ${u.remainingNotes}`),u.remainingDecks>0&&p.push(`колод карточек: ${u.remainingDecks}`),u.remainingTasks>0&&p.push(`задач: ${u.remainingTasks}`));let $=h&&h.skills?h.skills.find(k=>!rt(k.id).allMaterialsDone):null,f="Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.";if(d)if(e)f="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(u&&u.fullyCompleted)f="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let k=u?`${u.unitPct}%`:"20%",c=p.length?` Осталось закрыть: ${p.join(", ")}.`:"";f=o`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${k}</b>.${c} 100% появится после прохождения всех материалов темы.`}return o`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}${x?" · дельта-ретест":""}</div></div>
      <div class="microstep-card"><h1>${d?u&&u.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1><p class="s-utt-4">Результат: <b>${r} из ${l.length}</b> (${a}%). ${f}</p><div class="s-utt-3">${!d&&b>0?o`<button type="button" class="btn btn-primary" data-ut-delta-retry="${s}">Закрыть пробелы (${b} вопр.)</button>`:d&&$?o`<a href="#${t.routePrefix}/skill/${$.id}" class="btn btn-primary">Допройти материалы темы</a>`:o`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button></div>
      </div></div>`}function cs(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return o`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?"><div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div><h2 class="ut-start-title">Готовы начать тест?</h2><p class="ut-start-sub">${t} ${s} · порог 75%</p><button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button><a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${v.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${v.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button><button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button><p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p></div>
    </div>`}function ds(t,s){let e=lt(t,s),i=t==="course",l=[],n="";if(i)n=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(c=>{l=l.concat(c.questions.slice(0,2))});else{let c=Zt[t]||e.data.unitTests[t]||Wt.unitTests["1.1"];n=`Рубежный зачёт: ${z(t,c.title)}`,l=c.questions}let r=e.key+":"+t;if(!N||N.stateKey!==r){C();let c=v.unitTestDrafts&&v.unitTestDrafts[r];c&&typeof c=="object"?wt({stateKey:r,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(c.idx)||0),Math.max(0,l.length-1)),answers:Array.isArray(c.answers)?c.answers.slice():[],revealed:!!c.revealed,finished:!!c.finished}):wt({stateKey:r,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let a=N;if(!a)return o``;let d=a.isDeltaRetest&&Array.isArray(a.retryIndices)&&a.retryIndices.length>0?a.retryIndices.map(c=>l[c]).filter(Boolean):l,b=(a.answers||[]).filter(c=>c!=null).length,x=!i&&(v.passedUnitTests||[]).includes(t),h=!a.finished&&!a.started&&b===0&&!x&&!v.utSkipStartModal;if(a.finished)return rs(e,t,i,n,d);let u=d[a.idx];if(!d.length||!u)return o`
      <div class="container"><div class="diag-header-row">
          <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
          <div class="topic-badge">${n}</div></div>
        <div class="microstep-card"><h1>Вопросы для этого зачёта пока не загружены</h1><div class="s-utt-3"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div></div>
      </div>`;let p=a.answers[a.idx],$=typeof a.pending=="number"?a.pending:p,f=a.revealed,k=u.options.map((c,y)=>{let w="quiz-opt";return f?y===u.correct?w+=" quiz-opt--correct":y===p&&(w+=" quiz-opt--wrong"):y===$&&(w+=" quiz-opt--pending"),o`<button type="button" class="${w}" data-ut-ans="${y}"${_("disabled",f)}>${y+1}. ${q(H(c))}</button>`});return o`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="s-utt-2">${a.isDeltaRetest?o`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>`:(v.passedUnitTests||[]).includes(t)&&!i?o`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}<div class="topic-badge">${n} · Вопрос ${a.idx+1} из ${d.length}</div></div>
      </div><div class="quiz-progress">${A("quiz-progress__bar",Math.round(a.idx/d.length*100))}</div><div class="microstep-card"><h2 class="u-mb-16">${q(vt(u.q))}</h2><div class="u-stack u-gap-9">${k}</div><div class="s-utt-1">${a.idx>0?o`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:o`<span></span>`}
          ${f?o`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=d.length?"Завершить зачёт":"Следующий вопрос"} ${S.arrowRight}</button>`:typeof $=="number"?o`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:o`<span></span>`}</div>${f&&v.utShowExplanations?o`<div class="notice u-mt-14">${p===u.correct?"✓ Верно! ":"✗ Обрати внимание: "}${q(H(u.explain))}</div>`:""}</div></div>${h?cs(d.length):""}`}export{ls as runSandbox,$t as viewDiagnostic,je as viewDocsHub,qe as viewLesson,Je as viewMap,Ve as viewPracticeHub,Ke as viewPracticeReview,ns as viewProPath,ds as viewPythonUnitTest,os as viewSandbox,Xe as viewTopic};
