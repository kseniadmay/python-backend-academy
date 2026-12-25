import{a as pe,b as ue}from"./chunk-chunk-QOL7SFBV.js";import{e as Dt,i as ge}from"./chunk-chunk-45QT3YSQ.js";import{a as xe,b as Ot}from"./chunk-chunk-2SBGQP36.js";import{d as Pt,e as Ht}from"./chunk-chunk-K5XY5LJW.js";import{a as ye,b as ke,c as Se,d as we,e as Te,f as Me,g as Le,h as _e,p as Ce}from"./chunk-chunk-HWLZ5STZ.js";import{d as $e,f as ft}from"./chunk-chunk-I7MGIC5K.js";import{$ as E,$b as W,Bd as ie,Ca as y,Da as j,Dd as _t,Df as bt,E as gt,Ea as St,Fc as Xt,Ga as u,Gc as te,H as xt,Hb as it,Hc as ee,Hd as ne,Ib as Wt,J as O,Jd as oe,K as J,Lf as he,Mc as dt,Na as G,Nc as Lt,Oa as Gt,Ob as Vt,Oc as se,Of as D,Pc as pt,Pf as vt,Qc as F,Rb as U,Rd as le,Sb as nt,Sc as ut,Tc as ae,Td as Ct,Ub as Mt,Uc as Q,Ud as re,Va as N,Wa as st,Xa as Qt,Xb as ot,Xc as mt,Ya as Kt,Yc as K,Z as X,_ as tt,_b as Zt,_f as be,a as Bt,ac as Jt,ag as ve,ba as yt,ca as z,cc as lt,ea as C,ec as rt,f as qt,fa as f,fc as ct,fg as fe,gc as V,ha as R,ia as Nt,ib as wt,ja as T,jb as Yt,ka as Ft,kb as Tt,la as Ut,lb as at,m as M,ma as kt,o as q,oa as et,oe as ht,p as _,pe as It,qa as zt,r as l,sa as jt,se as ce,te as de,tf as A,uf as me,v as S,y as Rt}from"./chunk-chunk-7Q6VJDCO.js";function Ae(){return l`
    <div class="container"><a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div><h1 class="u-mb-12">Основная часть готова</h1><p>Можно сразу увидеть результат. А можно пройти ещё ${tt.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p><div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button><button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button></div>
    </div>`}function Pe(){return C(),l`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div></div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1><p>${X.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p><ul class="s-dgn-11"><li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li><li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li><li>В конце по желанию можно открыть продвинутый блок (${tt.length} вопросов по ООП и алгоритмам).</li></ul>
      <div class="panel s-dgn-10"><div class="s-dgn-9">4 волны готовности к рынку:</div><p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p></div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-start>Начать калибровку (${X.length} вопросов)</button><a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div></div>`}function $t(){return C(),!R&&f.diagDraft&&typeof f.diagDraft=="object"&&f.diagDraft.stage&&Nt({stage:f.diagDraft.stage,idx:typeof f.diagDraft.idx=="number"?f.diagDraft.idx:0,coreAnswers:Array.isArray(f.diagDraft.coreAnswers)?f.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(f.diagDraft.advAnswers)?f.diagDraft.advAnswers.slice():[],revealed:!!f.diagDraft.revealed}),R?R.stage==="core"?Ie(X,"Диагностика"):R.stage==="offer"?Ae():R.stage==="advanced"?Ie(tt,"Диагностика · продвинутый блок"):Be():Pe()}function Ie(t,s){if(!R)return Pe();let e=R,i=t[e.idx],o=Math.round((e.idx+1)/t.length*100),n=e.stage==="advanced"?e.advAnswers:e.coreAnswers,r=n&&typeof n[e.idx]=="number"?n[e.idx]:void 0,a=r!=null,d=!!e.revealed,m=r===i.correct,v=i.options.map(function(g,h){let k="quiz-opt";return d?h===i.correct?k+=" quiz-opt--correct":h===r&&(k+=" quiz-opt--wrong"):h===r&&(k+=" quiz-opt--selected"),l`<button class="${k}" data-diag-answer="${h}"${_("disabled",d)}><b>${String.fromCharCode(65+h)}.</b> ${q(D(g))}</button>`}),c=r===-1,$=l`<button class="quiz-opt ${d&&c?"quiz-opt--wrong":c?"quiz-opt--selected":""} s-dgn-8" data-diag-answer="-1"${_("disabled",d)}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,p=e.idx>0?l`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:l`<span></span>`,b=a?l`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${p}<div class="s-dgn-7">${d?"":l`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${S.arrowRight}</button></div>
      </div>`:l`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${p}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,x=d?l`
    <div class="academy-bottom-sheet ${m?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${m?"✓ Правильно! (Ответ уровня Senior)":r===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${m?"✓ Верно":"Диагностика"}</span>
      </div><div class="bs-explain-text">${q(D(i.explain))}</div><div class="s-dgn-6">${e.idx>0?l`<button class="btn btn-ghost s-dgn-5" data-diag-prev>← Назад</button>`:""}
        <button class="${m?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button></div>
    </div>`:"";return l`
    <div class="container ${d?"u-pb-200":"u-pb-32"}"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div></div>
      <div class="progress-bar">${A("progress-bar__fill",o)}</div><div class="panel"><div class="quiz-question-prompt">${q(vt(i.text))}</div><div>${v}${$}</div>${d?"":b}</div>${x}</div>`}function Be(){let t=ue(),s=pe(),e=s.reduce(function(a,d){return a+d.score},0),i=s.reduce(function(a,d){return a+d.total},0),o=s.map(function(a){let d=a.total>0?Math.round(a.score/a.total*100):0,m;return a.perfect&&Xt(a.id)?m=l`<p class="meta u-moss-deep">${S.check} Подтверждено (100% без ошибок)</p>`:a.perfect?m=l`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?m=l`<p class="meta s-dgn-4">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?m=l`<p class="meta">Частичное знакомство (${d}%) — тема включена в программу с разбором пробелов.</p>`:m=l`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,l`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${d}%)</p>${m}</div>`}),n=(t.gaps||[]).slice(0,8).map(a=>{let d=ot[a];return d?l`<button class="btn btn-clay s-dgn-3" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${d.title}</button>`:""}).filter(Boolean),r=l`
    <div class="panel s-dgn-2"><div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div><h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3><p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>${n.length>0?l`<div class="s-dgn-1">${n}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button></div>`;return l`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div></div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1><p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p><div class="node-grid">${o}</div>${r}<div class="u-flex u-gap-10 u-mt-22 u-wrap"><a href="#/" class="btn btn-primary">К результатам ${S.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button></div>
    </div>`}function Et(){if(!T)return"";let t=E[T.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${S.chevronLeft} К теме «${O[t.nodeId].title}»</a>`}function qe(t){if(E[t]){oe(t);let e=T?T.stage:"theory";return e==="theory"?Fe():e==="check"?Ue():e==="practice"?Z("practice"):e==="task"?Z("task"):e==="practice2"?Z("practice2"):e==="task2"?Z("task2"):e==="debug"?Z("debug"):ze()}let s=Jt(t);return s?xe(s.id):'<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>'}function Re(t){if(!T)return"";let s=E[T.lessonId],e=s[t],i=e.kind==="command",o=T[t+"Code"],n=Number(T[t+"HintLevel"])||0,r=T[t+"Status"],a=T[t+"Output"],d=T[t+"Message"],v={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],c="";for(let Y=0;Y<n;Y++){let Ee=Y===e.hints.length-1;c+=`<div class="hint-box">${Ee?"<strong>Решение:</strong>":"<strong>Подсказка "+(Y+1)+":</strong>"}<pre>${M(e.hints[Y])}</pre></div>`}let $=a?M(a):"",p=d?M(d):"",b="";r==="running"?b='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':r==="pass"?b=`<div class="result-box--pass">${S.check} Готово, тест пройден!${$?`

`+$:""}</div>`:r==="fail"?b=`<div class="result-box--fail">Пока не проходит: ${p}${$?`

`+$:""}</div>`:r==="error"&&(b=`<div class="result-box--fail">${$}</div>`);let x=r==="pass",g=_t(s),h=g.indexOf(t),k=h===g.length-1,w=k?"done":g[h+1],I=`<button class="btn btn-primary" data-lesson-next="${w}" ${x?"":"disabled"}>${k?"Завершить урок":w==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${S.arrowRight}</button>`,H=i?"data-lesson-verify-cmd":"data-lesson-verify",L=M(o||""),B=M(e.placeholder||""),Oe=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${B}">${L}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${L}</textarea>`;return`
    <div class="container">${Et()}<div class="topic-badge">Урок · ${v}</div><p class="s-lsn-13">${e.prompt}</p>${Oe}<div class="s-lsn-12"><button class="btn btn-primary" ${H}="${t}">${S.play} Проверить</button><button class="btn btn-ghost" data-lesson-hint="${t}" ${n>=e.hints.length?"disabled":""}>Подсказка</button></div>
      ${b}
      ${c}<div class="u-mt-18">${I}</div></div>`}function Ne(){if(!T)return"";let t=E[T.lessonId],s=J[t.nodeId]||[],e=s.indexOf(T.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container"><div class="topic-badge">Урок пройден</div><h1 class="u-mb-12">${S.check} «${t.title}» — готово!</h1><p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p><div class="u-flex u-gap-10 u-wrap u-mt-18">${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${S.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${O[t.nodeId].title}»</a>
      </div></div>`}function Fe(){if(!T)return"";let t=E[T.lessonId];if(G.lessonId!==T.lessonId){let L=f.lessonDrafts&&f.lessonDrafts[T.lessonId]||{};Gt({lessonId:T.lessonId,stepIdx:typeof L.stepIdx=="number"?L.stepIdx:0,chunkIdx:typeof L.chunkIdx=="number"?L.chunkIdx:0,fullMode:!!L.fullMode})}let s=fe(t.theory,t.title),e=Math.min(G.stepIdx,Math.max(0,s.length-1)),i=s[e],o=s.map((L,B)=>`<button class="microstep-dot ${B===e?"active":B<e?"done":""}" data-lstep-jump="${B}" title="${M(L.title)}"></button>`).join(""),n=ve(i.html),r=n.length,a=Math.min(G.chunkIdx||0,Math.max(0,r-1)),d=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,r))/Math.max(1,s.length)*100))),m='<div class="scroll-feed" id="lesson-theory-text">'+n.slice(0,a+1).map((L,B)=>`<div class="feed-chunk ${B<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${B}">${L}</div>`).join("")+"</div>",v=a+1<r,c=a>0||e>0,$=`<button type="button" class="btn btn-ghost c-lesson-back-btn${c?" is-visible":""}" data-chunk-prev="lesson" ${c?"":'disabled aria-hidden="true"'}>← Назад</button>`,p="";v?p='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${S.arrowRight}</button>`;let b=e+1>=s.length&&!v,x=ut(1),g=x.skills.filter(L=>V(L.id)<100).length,h=f&&f.streak?f.streak:1,k=Math.min(6,Math.max(1,h%6||6)),w=b?`
    <div class="sprint-finish-card u-mt-12"><div class="sprint-finish-orb">👑</div><h3 class="u-mb-6">Минус 1 тема до скрининга!</h3><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${k} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(L=>`<div class="day-seg ${L<=k?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+10°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">${g} ${Mt(g)} (-1)</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">01:45</div></div>
      </div><div class="countdown-shift-card"><div class="s-lsn-11">
          <span>🎯 Готовность: ${x.pct}% ➔ ${Math.min(100,x.pct+2)}%</span>
          <span class="s-lsn-10">⏳ Осталось ${g} ${Mt(g)}!</span>
        </div><div class="cd-bar cd-bar-track">${A("cd-fill cd-bar-fill",Math.max(8,Math.min(100,x.pct+2)))}</div></div>
    </div>`:"",P=`
    <div class="floating-step-nav s-lsn-9">${$}<div class="s-lsn-8">${p}</div></div>`,I=`
    <details class="cocoon-details cocoon-details--compact u-mt-12"><summary><span>🧭 Навигация: ${M(O[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary><div class="sprint-step-header"><div class="microstep-dots">${o}</div><span class="meta s-lsn-7">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>${Et()}<h1 class="s-lsn-6">${t.title}</h1><div class="s-lsn-5"><button class="link-quiet" data-lstep-toggle-full>${G.fullMode?"По шагам":"Показать весь текст"}</button><button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${S.arrowRight}</button></div>
    </details>`,H=G.fullMode?`${I}<div class="microstep-card"><div class="lesson-theory">${be(t.theory)}</div></div>`:`<div class="card interactive-step-card s-lsn-4"><div class="u-flex-1">${m}</div>${P}</div>${w}${I}`;return`
    <div class="container"><div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(O[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
            <span>${M(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>${He(d)}</div><span class="sprint-xp-pill">🔥 +10°C</span>
      </div><div id="theory-audio-bar" class="theory-audio-bar ${f.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>
      ${H}</div>`}function He(t){return`<div class="sprint-progress-track">${A("sprint-progress-fill",t)}</div>`}function At(t,s,e,i){return`
    <div class="sprint-focus-topbar sprint-topbar"><a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(O[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
          <span>${M(t.title)}</span>
          <span>${s}</span>
        </div>${He(e)}</div>${i?`<span class="sprint-xp-pill">${i}</span>`:""}</div><div id="theory-audio-bar" class="theory-audio-bar ${f.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>`}function Ue(){if(!T)return"";let t=E[T.lessonId],s=t.checks||[],e=T.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},o=T.checkAnswers&&typeof T.checkAnswers[e]=="number"?T.checkAnswers[e]:void 0,n=!!T.checkRevealed,r=o===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),d=At(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),m=i.chips||i.options.length<=6&&i.options.every(x=>x.length<=22&&!x.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),v="";if(m){let x=o!==void 0?i.options[o]:null,g=o!==void 0?n?r?"filled selected-correct":"filled selected-wrong":"filled":"empty",h=x?M(x):"[ ? ]",k=M(i.q);k.includes("`")&&(k=k.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let w=i.options.map(function(P,I){let H="tap-chip";return n?I===i.correct?H+=" selected-correct":I===o&&(H+=" selected-wrong"):I===o&&(H+=" selected"),`<button type="button" class="${H}" data-lesson-check="${I}" ${n?"disabled":""}>${M(P)}</button>`}).join("");v=`
      <div class="tap-chip-card"><p class="s-lsn-3">${k}</p><div class="tap-code-slot-container"><span class="s-lsn-2">Подстановка: </span>
          <span class="tap-code-slot ${g}">${h}</span>
        </div><div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div><div class="tap-chips-row">${w}</div></div>`}else{let x=i.options.map(function(g,h){let k="quiz-opt";return n?h===i.correct?k+=" quiz-opt--correct":h===o&&(k+=" quiz-opt--wrong"):h===o&&(k+=" quiz-opt--selected"),`<button class="${k}" data-lesson-check="${h}" ${n?"disabled":""}>${D(g)}</button>`}).join("");v=`
      <h2 class="u-mb-16">${D(i.q)}</h2><div class="u-stack u-gap-9">${x}</div>`}let c=e+1>=s.length,$=c?"practice":"next-check",p=c?"Дальше: практика":"Следующий вопрос",b=n?`
    <div class="academy-bottom-sheet lesson-drawer ${r?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${r?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${r?"✓ Верно":"Разбор"}</span>
      </div><div class="bs-explain-text">${D(i.explain)}</div><button class="${r?"btn-3d-emerald btn-action-emerald":"btn-3d-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${$}">
        ${r?"ПРОДОЛЖИТЬ ➔":c?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button></div>`:"";return`
    <div class="container ${n?"u-pb-200":"u-pb-32"}">${d}
      ${Et()}<div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>${v}
      ${b}</div>`}function Z(t){if(!T)return"";let s=E[T.lessonId],e=_t(s),i=Math.max(0,e.indexOf(t)),o=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),r=At(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",o,""),a=Re(t).replace('<div class="container">',`<div class="container">
      `+r);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(d,m){let v=m.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(ft("lesson-code",v,200))}),a}function ze(){if(!T)return"";let t=E[T.lessonId],s=At(t,"Завершено",100,"✨ Готово"),e=f&&f.streak?f.streak:1,i=Math.min(6,Math.max(1,e%6||6)),o=`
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
`+o)}function je(){return l`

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

    </div>`}function Ge(t,s,e){let i=Ht(t),o=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,n=o+y.queue.length,r=bt("practice",0,0,{current:o,total:n,remaining:y.queue.length}),a=wt();return l`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${r}
      ${Pt({task:t,editorId:"prac-review-editor",codeDraft:y.codeDraft,runStatus:y.runStatus,runOutput:y.runOutput,socraticHints:i,hintLevel:y.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:y.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:y.idx+1<y.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:y.drawerTab||"tests",drawerCollapsed:y.drawerCollapsed,accSliceOpen:!!y.accSliceOpen,accSocratesOpen:!!y.accSocratesOpen,failedAttempts:y.failedAttempts||0,lastSrsResult:y.lastSrsResult||null})}</div>
  `}function Qe(t,s){let e=s.dailyLimit>0?l`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?It("all").availableToday:0,o=me("practice"),n="",r="";i>0?(n=l`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,r=l`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):o?(n=l`<a href="${o.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${o.nextLabel}</a>`,r=l`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(n=l`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,r=l`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",d=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",m=bt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return l`
    <div class="prac-review-wrap">${m}<div class="prac-review-card"><div class="prac-review-spark" aria-hidden="true">✨</div><h2 class="prac-review-card-h2">${a}</h2><p class="prac-review-card-p">${d}</p><div class="prac-review-pills">${s.reviewedToday>0?l`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:l`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?l`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}</div>${n}<div class="srs-today-zen-links">${r}</div></div>
    </div>
  `}function Ke(){if(C(),!z.ideTasksReady){y._tasksLoadingTriggered||(y._tasksLoadingTriggered=!0,Qt().then(()=>{y._tasksLoadingTriggered=!1,z.srsDailyMemo=null,he(),qt()}).catch(()=>{y._tasksLoadingTriggered=!1}));let n=bt("practice",0,0,{current:0,total:0,remaining:0});return l`
      <div class="prac-review-wrap">${n}<div class="prac-review-card"><p class="prac-review-card-p">Загружаем банк задач…</p></div>
      </div>
    `}let t=y.domain||"all",s=It(t),e=y.active&&y.queue?y.queue[y.idx]:null,i=!!(e&&yt.zenSurrenderedTasks&&yt.zenSurrenderedTasks[String(e.id)]),o=!!(y.active&&(y.runStatus==="pass"||i)&&y._activeDomain===t&&e);if(!o){let n=ht(t,!1);if(n.length>0){let r=y.active&&y.queue?y.queue[y.idx]:null;(!y.active||y._activeDomain!==t||!r||!n.some(d=>d&&d.id===r.id))&&$e(n,0,t)}else y.active=!1,y.queue=[],y.idx=0,y._activeDomain=t}if(y.active&&y.queue.length>0){let n=y.queue[y.idx];if(n)return Ge(n,s,o)}return Qe(t,s)}function Ye(t,s,e,i){let o=s.length>0?Math.max(0,s.findIndex(m=>m.id===t.id)):0,n=Ht(t),r=l`
    <div class="prac-inline-swiper s-prh-18"><button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${_("disabled",s.length<=1)} title="Предыдущая задача">‹</button><span class="s-prh-17">${s.length>0?`${o+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${_("disabled",s.length<=1)} title="Следующая задача">›</button></div>`,a=l`<button type="button" class="btn btn-ghost s-prh-16" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,d=Pt({task:t,editorId:"prac-code-editor",codeDraft:u.codeDraft,runStatus:u.runStatus,runOutput:u.runOutput,socraticHints:n,hintLevel:u.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:u.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:o+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:r,backBtnHTML:a,drawerTab:u.drawerTab||"tests",drawerCollapsed:u.drawerCollapsed,failedAttempts:u.failedAttempts||0,lastSrsResult:u.lastSrsResult||null,accSliceOpen:!!u.accSliceOpen,accSocratesOpen:!!u.accSocratesOpen});return l`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap s-prh-15"><div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10"><button type="button" class="btn btn-ghost s-prh-14" data-prac-back-catalog>← Каталог задач (${i} / ${N.length} решено)</button><span class="s-prh-13">Zen IDE тренажёр</span>
        </div></div>
      ${d}</div>`}function We(t,s){let e=mt(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=F(t);i=`${a.icon} Эшелон ${a.tier}`}let o="🌐 Все модули";u.catFilter==="python"?o="🐍 Python":u.catFilter==="backend"&&(o="⚙️ Backend");let n=u.tierFilter!=="all"?u.tierFilter.replace("Уровень ","Ур. "):"Все уровни",r="Все статусы";return u.statusFilter==="unsolved"?r="⏳ Не решено":u.statusFilter==="solved"&&(r="✓ Решено"),l`
    <div class="prac-chips-bar prac-quick-chips"><label class="prac-chip-select-pill prac-chip prac-chip--echelon ${u.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${_("selected",t==="all")}>🎯 Все 4 эшелона (${N.length})</option>${e.map(a=>l`<option value="${a.id}"${_("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
          <option value="gaps"${_("selected",t==="gaps")}>🎯 Пробелы диагностики</option></select>
        <span class="prac-chip-display">${i} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--cat ${u.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${_("selected",u.catFilter==="all")}>🌐 Все модули (401)</option><option value="python"${_("selected",u.catFilter==="python")}>🐍 Python Core 1.1–1.9</option><option value="backend"${_("selected",u.catFilter==="backend")}>⚙️ Backend, SQL, FastAPI, Docker</option></select>
        <span class="prac-chip-display">${o} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--tier ${u.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${_("selected",u.tierFilter==="all")}>Все уровни (🥚..👑)</option>${s.map(a=>l`<option value="${a}"${_("selected",u.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
        </select><span class="prac-chip-display">${n} ▾</span>
      </label><button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${u.searchOpen||u.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button><label class="prac-chip-select-pill prac-chip prac-chip--status ${u.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${_("selected",u.statusFilter==="all")}>Все статусы</option><option value="unsolved"${_("selected",u.statusFilter==="unsolved")}>⏳ Не решённые</option><option value="solved"${_("selected",u.statusFilter==="solved")}>✓ Решённые</option></select>
        <span class="prac-chip-display">${r} ▾</span>
      </label></div>`}function Ve(){let t=wt(),s=Yt(t);!u.codeDraft&&st[u.taskId]&&(u.codeDraft=Tt(u.taskId,st[u.taskId].initialCode));let e=new Set;(f.diagnosticGaps||[]).forEach(c=>{{let $=ot[c];$&&($.taskIds||[]).forEach(p=>{e.add(p)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],o=u.echelonFilter!=="all"&&u.echelonFilter!=="gaps"?pt(u.echelonFilter):u.echelonFilter,n=N.filter(c=>{if(o==="gaps"){if(e.size>0&&!e.has(c.id)||e.size===0&&Ct(c.id)!=="start")return!1}else if(o!=="all"&&Ct(c.id)!==o)return!1;if(u.tierFilter!=="all"&&c.tier!==u.tierFilter)return!1;let $=c.id>=240&&c.id<=381||String(c.topic).includes("Python Core");if(u.catFilter==="python"&&!$||u.catFilter==="backend"&&$||u.statusFilter==="solved"&&t[c.id]!=="solved"||u.statusFilter==="unsolved"&&t[c.id]==="solved")return!1;if(u.search){let p=u.search.toLowerCase();if(!String(c.id).includes(p)&&!c.title.toLowerCase().includes(p)&&!String(c.topic||"").toLowerCase().includes(p))return!1}return!0}),r=n.find(c=>c.id===u.taskId),a=r||n[0]||st[u.taskId]||N[0];if(!r&&n.length>0&&a&&a.id!==u.taskId&&(u.taskId=a.id,u.codeDraft=Tt(a.id,a.initialCode),u.hintLevel=0,u.runStatus=null,u.runOutput="",ne()),u.viewMode==="ide")return Ye(a,n,t,s);let d=We(o,i),m=u.searchOpen||u.search?l`
    <div class="prac-search-bar-row"><input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${u.search}">
      ${u.search?l`<button type="button" class="btn btn-ghost s-prh-11" data-clear-prac-search>✕ Очистить</button>`:""}</div>`:"",v=n.map(c=>{let $=t[c.id]==="solved",p=re(c.id);return l`
      <div class="panel prac-task-card c-prac-card ${$?"is-solved":""}" data-open-prac-task="${c.id}"><div>
          <div class="s-prh-10"><span class="badge s-prh-9">${c.tier}</span>
            ${$?l`<span class="state-tag state-tag--mastered s-prh-8">${S.checkSm}<span>Решено</span></span>`:l`<span class="u-fs-72 u-muted">Эшелон ${p}</span>`}</div><div class="s-prh-7">#${c.id} ${c.title}</div><div class="s-prh-6">${c.topic||""}</div></div>
        <div class="s-prh-5"><span class="s-prh-4">Решать в Zen IDE ➔</span>
        </div></div>
    `});return l`
    <div class="container"><div class="prac-hero-header">
        <div><div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(N)?N.length:404} задачи · 7 уровней (🥚 → 👑)</div><h1>💻 Банк задач (${s} / ${N.length} решено)</h1></div>
      </div>${d}
      ${m}<div class="prac-catalog-grid s-prh-2">${v.length>0?v:l`<div class="panel s-prh-1">Задачи по заданным фильтрам не найдены.</div>`}</div></div>`}function Ze(t,s,e){let{totalMastered:i,totalSrs:o,totalInProg:n,totalAhead:r,totalPct:a,wEm:d,wRb:m,wAm:v,wGr:c}=s;return l`
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта"><div class="mx-summary__top">
        <div><h1 class="mx-summary__title">Матрица навыков</h1><p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${i}</b> из <b class="mx-num u-ink">${t.length}</b> освоено</p></div>
        <div class="mx-summary__kpi"><span class="mx-summary__pct">${a}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков"><span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${i}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${n}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${r}</b> впереди</span>
            ${o>0?l`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${o}</b> освежить</button>`:""}</div></div>
      </div><div class="mx-seg-bar" aria-label="Шкала распределения уровней">${[["em",d],["rb",m],["am",v],["gr",c]].map(([$,p])=>A(`mx-seg-bar__p mx-seg-bar__p--${$}`,Number(p)))}</div><div class="mx-heat-wrap"><div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты"><button type="button" class="mx-seg__btn ${et==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button><button type="button" class="mx-seg__btn ${et==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button><button type="button" class="mx-seg__btn ${et==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button></div>
        </div><div id="mx-heat-body">${e}</div><div class="mx-heat-preview" id="mx-heat-preview"><span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div></div>
    </section>
  `}function Je(){C();let t=Se(),s=ye(),e=Te();if(!e.some(h=>String(h.key)===String(Ft))){let h=kt==="domains"&&e.some(k=>k.key==="python")?"python":e[0]&&e[0].key;h&&Ut(h)}let i=0,o=0,n=0,r=0,a=0;s.forEach(h=>{{a+=V(h.id);let k=we(h,t);k==="srs"?o++:k==="mastered"?i++:k==="inprogress"?n++:r++}});let d=s.length||1,m=(i/d*100).toFixed(1),v=(o/d*100).toFixed(1),c=(n/d*100).toFixed(1),$={totalMastered:i,totalSrs:o,totalInProg:n,totalAhead:r,totalPct:Math.round(a/d),wEm:m,wRb:v,wAm:c,wGr:Math.max(0,100-Number(m)-Number(v)-Number(c)).toFixed(1)},p=Le(e),b=_e(s,p.activeGroup?p.activeGroup.skills:s,t),x=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],g="mx-domains-grid"+(kt==="echelons"?" mx-domains-grid--echelons":"");return l`
    <div class="mx-page">${Ze(s,$,b)}<section aria-label="Направления и эшелоны"><div class="${g}">
          ${e.map(h=>{let k=String(h.key)===String(p.activeGroup&&p.activeGroup.key);return l`
              <button type="button" class="mx-crystal mx-domain-card ${k?"is-active":""}" data-ui-track="${h.key}">
                <div class="mx-domain-card__head"><div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${h.title}</span>
                    <span class="mx-domain-card__pct ${h.pct>=75?"is-strong":""}">${h.pct}%</span>
                  </div><div class="mx-domain-card__meta"><span class="mx-meta-full"><b class="mx-num">${h.mastered}</b> из <b class="mx-num">${h.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${h.mastered}</b> / <b class="mx-num">${h.total}</b></span>
                    ${h.srsCount>0?l`<span class="mx-srs-mini">SRS · ${h.srsCount}</span>`:""}</div></div>
                ${ke(h.pct)}
              </button>`})}</div></section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков"><div class="mx-skills-head">
          <div class="mx-skills-head__top"><div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${p.isGlobalSearch?"Результаты поиска по всем направлениям":p.activeGroup?p.activeGroup.title:""}</h2><p class="mx-skills-head__sub" id="mx-focus-sub">${p.isGlobalSearch?"Найдено навыков: "+p.filtered.length:"Показано "+p.filtered.length+" из "+p.counts.all+" навыков"}</p></div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input id="mx-search-input" type="search" class="mx-search-input" value="${jt}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label></div>
          <div class="mx-controls-bar"><div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${x.map(h=>l`
                <button type="button" class="mx-tab" role="tab" aria-selected="${zt===h.id}" data-mx-filter="${h.id}" data-ui-mx-filter="${h.id}">
                  <span>${h.label}</span>
                  <span class="mx-tab__cnt">${p.counts[h.id]}</span>
                </button>
              `)}</div></div>
        </div><div class="mx-skill-list" id="mx-skills-container">${Me(p.filtered,p.isGlobalSearch,p.todayKey)}</div></section>
    </div>
  `}function De(t,s=""){if(t==="diag")return $t();let e=O[t];if(!e)return l`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=te(e),o=xt[e.stage].title,n="";i==="mastered"?n=l`<span class="state-tag state-tag--mastered">${S.check} Пройдено</span>`:i==="available"?n=l`<span class="state-tag state-tag--available">${S.dot} Можно начинать</span>`:n=l`<span class="state-tag state-tag--locked">${S.lock} Пока закрыто</span>`;let r="";if(i==="locked"){let b=ee(e).map(x=>l`<a href="#/topic/${x}" class="prereq-pill">${O[x].title}</a>`);r=l`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${b}</div></div>`}let a=J[e.id]||[],d=i==="mastered"&&!f.mastered.includes(e.id),m="";i!=="locked"&&(i==="mastered"&&d?m=l`<div class="mastery-box"><p class="meta">${S.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?m=l`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:m=l`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let v=a.length>0,c=a.filter(function(b){return f.completedLessons.includes(b)}).length,$=e.outline.map(function(b){if(typeof b=="string")return l`<li>${S.bullet}<span>${b} <span class="meta">— скоро</span></span></li>`;let x=f.completedLessons.includes(b.lessonId);return l`<li><a href="#/lesson/${b.lessonId}">${x?S.check:S.dot}<span>${b.title}${x?l` <span class="meta">— пройдено</span>`:""}</span></a></li>`}),p;if(v){let b=e.outline.length-a.length;p=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${c} из ${a.length}.`+(b>0?" Остальное появится в одной из ближайших сессий.":"")}else p="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return l`

    <div class="container">

      <a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${o} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

      <h1 class="u-mb-12">${e.title}</h1>

      ${n}

      <p>${e.summary}</p>

      <h3 class="s-smx-9">Что внутри</h3>

      <ul class="outline-list">

        ${$}

      </ul>

      ${r}

      <div class="notice u-mt-16">${p}</div>

      ${m}

      ${s}

    </div>`}function Xe(t){if(t==="diag")return $t();let s=se[t]||[];if(!s.length)return De(t);let e=s.map(o=>{let n=Vt[o];if(!n)return"";let r=lt(o),a=le(o),d=Lt[a]||Lt[2],m=n.skills.reduce(($,p)=>$+V(p.id),0),v=n.skills.length*100,c=n.skills[0];return l`

      <div class="panel s-smx-6">

        <div>

          <div class="s-smx-5">

            <span class="echelon-badge ${d.badgeClass}">${d.shortLabel}</span>

            <span class="meta">${m}/${v} MP</span>

          </div>

          <div class="s-smx-4">Урок ${n.id} · ${U(n.id,n.title)}</div>

          <div class="meta s-smx-3">Навыков: ${n.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div class="s-smx-2">

          ${c?l`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${c.id}">Открыть урок ${n.id}</button>`:""}

          <a href="#${r.routePrefix}/unittest/${n.id}" class="btn btn-ghost u-btn-xs">Unit Test ${n.id}</a>

        </div>

      </div>`}),i=l`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div class="s-smx-1">

        ${e}

      </div>

    </div>`;return De(t,i)}function ts(t){let s=F(t==="all"?K():t),e=F(K()),i=it();return`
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
      </div></div>`}function es(t,s,e,i,o,n,r){let a=it(),d=`
    <div class="pro-echelon-bar"><nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${o.map(m=>`<button type="button" role="tab" aria-selected="${t===m.id?"true":"false"}" class="pro-echelon-tab-btn ${t===m.id?"is-active":""}" data-select-echelon="${m.id}" title="${M(m.title)}">Эшелон ${m.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button></nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button></div>`;if(!r){let m=n.filter(Q).length,v=n.length>0?Math.round(m/n.length*100):0;return`
      <div class="pro-hero-card"><div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span class="s-prp-7" aria-hidden="true">▾</span>
          </button><button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button></div>
        ${d}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
            <div class="pro-hero-title-row"><h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":M(e.title)}</h1></div>
          </div></div>
        ${Dt(v,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}</div>`}return`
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
      ${Dt(100,"Прогресс эшелона")}</div>`}function ss(t,s,e){let i=Q(t),o=s.findIndex($=>$.id===t.id)===e,n=[];(t.skills||[]).forEach($=>{let p=String($.title||"").match(/\(([^)]+)\)/);if(p&&p[1])p[1].split(",").forEach(b=>{let x=b.trim();x&&x.length<24&&!n.includes(x)&&n.push(x)});else{let b=String($.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();b&&b.length<20&&!n.includes(b)&&n.push(b)}});let r=ct(t),a=Array.isArray(t.skills)?t.skills:[],d=[],m=!1;a.forEach($=>{let p=String($.title||$.name||$.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),b=p.match(/^(.*?)\s*\((.*?)\)$/),x=b&&b[1].trim()?b[1].trim():p,g=rt($.id),h=!!(g.fullyCompleted||g.allMaterialsDone),k=o&&!h&&!m;k&&(m=!0);let w="";g.fullyCompleted?w="сдан":g.allMaterialsDone?w="готово":g.doneMaterials>0&&g.mp>0&&(w=`${g.mp}%`),d.push({title:x||"Тема",status:w,state:h?"done":k?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${$.id}"`})}),a.length>0&&d.push({title:"Рубежный зачёт",status:r.isUnitTestPassed?"сдан":"",state:r.isUnitTestPassed?"done":o&&r.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let v="",c="";return r.fullyCompleted?v="100%":r.unitPct>0&&(v=`${r.unitPct}%`,c=r.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:U(t.id,t.title),subtitleHTML:n.length?M(n.slice(0,4).join(", ")):"",chipText:v,chipTitle:c,isDone:i,isActive:o,hasPartial:!r.fullyCompleted&&r.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:d.length>=2?d:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function as(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){z.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(o=>{o.forEach(n=>{e.style.display=n.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),z.proBeaconObs=i}}catch(s){Bt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function is(){let t=ce().length,s=de().length,e=ht("all",!1).length,i=t+s+e;if(i<=0)return"";let o=[];return t>0&&o.push(`${t} ${nt(t,"карточка","карточки","карточек")}`),s>0&&o.push(`${s} ${nt(s,"конспект","конспекта","конспектов")}`),e>0&&o.push(`${e} ${nt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС"><div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div><div class="ti-bento-srs__sub">${o.join(" · ")}</div></div>
      <div class="ti-bento-srs__foot"><a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta s-prp-3">Повторить</a>
      </div></section>`}function ns(t){t=t||{},C();let s=t.echelon!==void 0?t.echelon:f&&f.selectedEchelon||K(),e=s==="all"?"all":pt(s),{units:i,chapters:o}=ae(e,W);if(o.forEach((w,P)=>{w.displayNum=P+1}),!i||i.length===0)return ts(e);let n=i.findIndex(w=>!Q(w));n===-1&&(n=Math.max(0,i.length-1));let r=i[n]||i[0]||W[0],a=o.find(w=>w.units.some(P=>P.id===r.id))||o[0]||{num:1,chapterNum:1,title:"Python Core",units:i},d=e==="all"?r.tier||dt("start"):dt(e),m=F(e==="all"?K():e),v=ut(e==="all"?K():e),c=v.pct>=100||i.length>0&&i.every(Q);c&&e!=="all"&&setTimeout(()=>{C(),f.celebratedEchelons=f.celebratedEchelons||{},f.celebratedEchelons[e]||(f.celebratedEchelons[e]=!0,at(f),Ce())},150);let $=mt(),p=$.map(w=>w.id),b=e==="all"?p.length-1:p.indexOf(e),x=F(b>=0&&b+1<p.length?p[b+1]:p[0]||"all"),g=es(e,d,m,x,$,i,c),h=ge(o.map(w=>{let P=w.units.filter(Q).length,I=w.units.length,H=I>0&&P===I;return{eyebrowLabel:`Глава ${w.displayNum||w.chapterNum||w.num}`,title:(w.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(w.units||[]).slice(0,3).map(L=>U(L.id,L.title)).filter(Boolean).join(" · "),pct:H?100:Math.round(P/I*100),isDone:H,isActive:w===a,rows:w.units.map(L=>ss(L,i,n))}}));as();let k=it();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        ${g}
        ${is()}
        ${h}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${r.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${a.units.findIndex(w=>w.id===r.id)+1}</span>
        </button><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ot(s)}</div></div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal"><div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${m.icon}</div><h2 class="echelon-triumph-title">Эшелон ${d} · ${M(m.title)} закрыт!</h2><p class="echelon-triumph-sub">Вы полностью освоили волну «${M(m.title)}» (${M(m.focus.toLowerCase())}).</p><div class="echelon-triumph-metrics"><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div></div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${x.id}" data-ui-click="close-echelon-triumph">
              <span>${x.icon} Открыть Эшелон ${x.tier}: ${M(x.shortTitle)} ➔</span>
            </button><button type="button" class="btn-ghost s-prp-2" data-ui-click="close-echelon-triumph">Остаться на этом экране</button></div>
        </div></div>
    </div>`}function os(){C();let t=typeof f.sandboxDraft=="string"&&f.sandboxDraft.length>0?f.sandboxDraft:Rt;return l`
    <div class="container"><h1 class="u-mb-6">Песочница</h1><p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p><div class="sandbox-grid"><div>
          ${ft("code-input",t,"min-height:240px;","")}<div class="u-mt-10 u-row u-gap-10"><button class="btn btn-primary" id="run-btn">${S.play} Запустить</button><span class="meta" id="run-status"></span>
          </div></div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div></div>`}async function ls(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let o=i.value||"";C(),f.sandboxDraft=o,at(f),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let n=await Kt({forcePyodide:/\bsqlite3\b/.test(String(o||""))}),r="";n.setStdout({batched:function(a){r+=a+`
`}}),n.setStderr({batched:function(a){r+=a+`
`}});try{n.runPython(o)}catch(a){r+=String(a)}s.textContent=r.trim()||"(программа ничего не вывела)",e.textContent="",ie(2)}catch(n){s.textContent="Не получилось загрузить Python-движок: "+String(n),e.textContent=""}t.removeAttribute("disabled")}function rs(t,s,e,i,o){let n=j?j.answers:[],r=o.filter((b,x)=>n[x]===b.correct).length,a=o.length>0?Math.round(r/o.length*100):0,d=o.length>0&&a>=75,m=e?null:W.find(b=>b.id===s),v=m?ct(m):null,c=[];v&&!v.allMaterialsDone&&(v.remainingNotes>0&&c.push(`конспектов: ${v.remainingNotes}`),v.remainingDecks>0&&c.push(`колод карточек: ${v.remainingDecks}`),v.remainingTasks>0&&c.push(`задач: ${v.remainingTasks}`));let $=m&&m.skills?m.skills.find(b=>!rt(b.id).allMaterialsDone):null,p="Для зачёта нужно набрать не менее 75%.";if(d)if(e)p="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(v&&v.fullyCompleted)p="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let b=v?`${v.unitPct}%`:"20%",x=c.length?` Осталось закрыть: ${c.join(", ")}.`:"";p=l`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${b}</b>.${x} 100% появится после прохождения всех материалов темы.`}return l`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}</div></div>
      <div class="microstep-card"><h1>${d?v&&v.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1><p class="s-utt-4">Результат: <b>${r} из ${o.length}</b> (${a}%). ${p}</p><div class="s-utt-3">${d&&$?l`<a href="#${t.routePrefix}/skill/${$.id}" class="btn btn-primary">Допройти материалы темы</a>`:l`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button></div>
      </div></div>`}function cs(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return l`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?"><div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div><h2 class="ut-start-title">Готовы начать тест?</h2><p class="ut-start-sub">${t} ${s} · порог 75%</p><button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button><a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${f.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${f.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button><button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button><p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p></div>
    </div>`}function ds(t,s){let e=lt(t,s),i=t==="course",o=[],n="";if(i)n=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(g=>{o=o.concat(g.questions.slice(0,2))});else{let g=Zt[t]||e.data.unitTests[t]||Wt.unitTests["1.1"];n=`Рубежный зачёт: ${U(t,g.title)}`,o=g.questions}let r=e.key+":"+t;if(!j||j.stateKey!==r){C();let g=f.unitTestDrafts&&f.unitTestDrafts[r];g&&typeof g=="object"?St({stateKey:r,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(g.idx)||0),Math.max(0,o.length-1)),answers:Array.isArray(g.answers)?g.answers.slice():[],revealed:!!g.revealed,finished:!!g.finished}):St({stateKey:r,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let a=j;if(!a)return l``;let d=(a.answers||[]).filter(g=>g!=null).length,m=!i&&(f.passedUnitTests||[]).includes(t),v=!a.finished&&!a.started&&d===0&&!m&&!f.utSkipStartModal;if(a.finished)return rs(e,t,i,n,o);let c=o[a.idx];if(!o.length||!c)return l`
      <div class="container"><div class="diag-header-row">
          <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
          <div class="topic-badge">${n}</div></div>
        <div class="microstep-card"><h1>Вопросы для этого зачёта пока не загружены</h1><div class="s-utt-3"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div></div>
      </div>`;let $=a.answers[a.idx],p=typeof a.pending=="number"?a.pending:$,b=a.revealed,x=c.options.map((g,h)=>{let k="quiz-opt";return b?h===c.correct?k+=" quiz-opt--correct":h===$&&(k+=" quiz-opt--wrong"):h===p&&(k+=" quiz-opt--pending"),l`<button type="button" class="${k}" data-ut-ans="${h}"${_("disabled",b)}>${h+1}. ${q(D(g))}</button>`});return l`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="s-utt-2">${(f.passedUnitTests||[]).includes(t)&&!i?l`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}<div class="topic-badge">${n} · Вопрос ${a.idx+1} из ${o.length}</div></div>
      </div><div class="quiz-progress">${A("quiz-progress__bar",Math.round(a.idx/o.length*100))}</div><div class="microstep-card"><h2 class="u-mb-16">${q(vt(c.q))}</h2><div class="u-stack u-gap-9">${x}</div><div class="s-utt-1">${a.idx>0?l`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:l`<span></span>`}
          ${b?l`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=o.length?"Завершить зачёт":"Следующий вопрос"} ${S.arrowRight}</button>`:typeof p=="number"?l`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:l`<span></span>`}</div>${b&&f.utShowExplanations?l`<div class="notice u-mt-14">${$===c.correct?"✓ Верно! ":"✗ Обрати внимание: "}${q(D(c.explain))}</div>`:""}</div></div>${v?cs(o.length):""}`}export{ls as runSandbox,$t as viewDiagnostic,je as viewDocsHub,qe as viewLesson,Je as viewMap,Ve as viewPracticeHub,Ke as viewPracticeReview,ns as viewProPath,ds as viewPythonUnitTest,os as viewSandbox,Xe as viewTopic};
