import{a as pe,b as ue}from"./chunk-chunk-43PHLRFH.js";import{e as Ht,i as ge}from"./chunk-chunk-MZGDCEDB.js";import{a as xe,b as Ot}from"./chunk-chunk-QW2A2PX7.js";import{d as Pt,e as Dt}from"./chunk-chunk-45QE3LI3.js";import{a as ye,b as ke,c as we,d as Se,e as Te,f as Me,g as Le,h as _e,p as Ce}from"./chunk-chunk-E6CTPLVM.js";import{d as $e,f as ft}from"./chunk-chunk-PVWWG63R.js";import{$b as V,$f as be,Ba as x,Bd as ie,Ca as F,D as gt,Da as wt,Dd as _t,Ef as bt,Fa as m,Fc as Xt,G as xt,Gc as te,Hc as ee,Hd as ne,I as E,Ib as Wt,J as X,Jd as oe,Ma as Q,Mc as dt,Mf as he,Na as Gt,Nc as Lt,Ob as Vt,Oc as se,Pc as pt,Pf as H,Qc as z,Qf as vt,Rb as j,Rd as le,Sb as nt,Sc as ut,Tc as ae,Td as Ct,Ua as U,Ub as Mt,Uc as K,Ud as re,Va as at,Wa as Qt,Xa as Kt,Xb as ot,Xc as mt,Y as tt,Yc as Y,Z as et,_ as A,_b as Zt,a as Bt,aa as yt,ac as Jt,ba as G,bg as ve,cc as lt,da as C,ea as f,ec as rt,f as qt,fc as ct,ga as N,gc as Z,gg as fe,ha as Nt,ia as S,ib as St,ja as Ft,jb as Yt,ka as Ut,kb as Tt,la as kt,lb as it,m as M,n as O,na as st,o as I,p as L,pa as zt,pe as ht,qe as It,r as n,ra as jt,te as ce,u as w,ue as de,uf as B,vf as me,x as Rt}from"./chunk-chunk-L6JY6CND.js";function Ae(){return n`
    <div class="container">
      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div>
      <h1 class="u-mb-12">Основная часть готова</h1>
      <p>Можно сразу увидеть результат. А можно пройти ещё ${et.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>
        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>
      </div>
    </div>`}function Pe(){return C(),n`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${tt.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul class="diag-bullet-list">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${et.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel diag-summary-card">
        <div class="diag-box-title">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${tt.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`}function $t(){return C(),!N&&f.diagDraft&&typeof f.diagDraft=="object"&&f.diagDraft.stage&&Nt({stage:f.diagDraft.stage,idx:typeof f.diagDraft.idx=="number"?f.diagDraft.idx:0,coreAnswers:Array.isArray(f.diagDraft.coreAnswers)?f.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(f.diagDraft.advAnswers)?f.diagDraft.advAnswers.slice():[],revealed:!!f.diagDraft.revealed}),N?N.stage==="core"?Ie(tt,"Диагностика"):N.stage==="offer"?Ae():N.stage==="advanced"?Ie(et,"Диагностика · продвинутый блок"):Be():Pe()}function Ie(t,s){if(!N)return Pe();let e=N,i=t[e.idx],r=Math.round((e.idx+1)/t.length*100),l=e.stage==="advanced"?e.advAnswers:e.coreAnswers,o=l&&typeof l[e.idx]=="number"?l[e.idx]:void 0,a=o!=null,d=!!e.revealed,v=o===i.correct,k=i.options.map(function(y,c){let $="quiz-opt";return d?c===i.correct?$+=" quiz-opt--correct":c===o&&($+=" quiz-opt--wrong"):c===o&&($+=" quiz-opt--selected"),n`<button class="${$}" data-diag-answer="${c}"${L("disabled",d)}><b>${String.fromCharCode(65+c)}.</b> ${I(H(y))}</button>`}),h=o===-1,u=n`<button class="quiz-opt ${d&&h?"quiz-opt--wrong":h?"quiz-opt--selected":""} diag-dashed-box" data-diag-answer="-1"${L("disabled",d)}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,p=e.idx>0?n`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:n`<span></span>`,b=a?n`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${p}
        <div class="diag-item-actions">
          ${d?"":n`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${w.arrowRight}</button>
        </div>
      </div>`:n`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${p}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,g=d?n`
    <div class="academy-bottom-sheet ${v?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${v?"✓ Правильно! (Ответ уровня Senior)":o===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${v?"✓ Верно":"Диагностика"}</span>
      </div>
      <div class="bs-explain-text">${I(H(i.explain))}</div>
      <div class="diag-item-row">
        ${e.idx>0?n`<button class="btn btn-ghost diag-muted-pad" data-diag-prev>← Назад</button>`:""}
        <button class="${v?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button>
      </div>
    </div>`:"";return n`
    <div class="container ${d?"u-pb-200":"u-pb-32"}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div>
      </div>
      <div class="progress-bar">${B("progress-bar__fill",r)}</div>
      <div class="panel">
        <div class="quiz-question-prompt">${I(vt(i.text))}</div>
        <div>${k}${u}</div>
        ${d?"":b}
      </div>
      ${g}
    </div>`}function Be(){let t=ue(),s=pe(),e=s.reduce(function(a,d){return a+d.score},0),i=s.reduce(function(a,d){return a+d.total},0),r=s.map(function(a){let d=a.total>0?Math.round(a.score/a.total*100):0,v;return a.perfect&&Xt(a.id)?v=n`<p class="meta u-moss-deep">${w.check} Подтверждено (100% без ошибок)</p>`:a.perfect?v=n`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?v=n`<p class="meta diag-danger-text">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?v=n`<p class="meta">Частичное знакомство (${d}%) — тема включена в программу с разбором пробелов.</p>`:v=n`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,n`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${d}%)</p>${v}</div>`}),l=(t.gaps||[]).slice(0,8).map(a=>{let d=ot[a];return d?n`<button class="btn btn-clay diag-mini-btn" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${d.title}</button>`:""}).filter(Boolean),o=n`
    <div class="panel diag-result-box">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3>
      <p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>
      ${l.length>0?n`<div class="diag-chips-row">${l}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;return n`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div>
      </div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1>
      <p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>
      <div class="node-grid">${r}</div>
      ${o}
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/" class="btn btn-primary">К результатам ${w.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`}function Et(){if(!S)return"";let t=A[S.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${w.chevronLeft} К теме «${E[t.nodeId].title}»</a>`}function qe(t){if(A[t]){oe(t);let e=S?S.stage:"theory";return e==="theory"?O(Fe()):e==="check"?O(Ue()):e==="practice"?O(J("practice")):e==="task"?O(J("task")):e==="practice2"?O(J("practice2")):e==="task2"?O(J("task2")):e==="debug"?O(J("debug")):O(ze())}let s=Jt(t);return s?xe(s.id):n`<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`}function Re(t){if(!S)return"";let s=A[S.lessonId],e=s[t],i=e.kind==="command",r=S[t+"Code"],l=Number(S[t+"HintLevel"])||0,o=S[t+"Status"],a=S[t+"Output"],d=S[t+"Message"],k={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],h="";for(let W=0;W<l;W++){let Ee=W===e.hints.length-1;h+=`<div class="hint-box">${Ee?"<strong>Решение:</strong>":"<strong>Подсказка "+(W+1)+":</strong>"}<pre>${M(e.hints[W])}</pre></div>`}let u=a?M(a):"",p=d?M(d):"",b="";o==="running"?b='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':o==="pass"?b=`<div class="result-box--pass">${w.check} Готово, тест пройден!${u?`

`+u:""}</div>`:o==="fail"?b=`<div class="result-box--fail">Пока не проходит: ${p}${u?`

`+u:""}</div>`:o==="error"&&(b=`<div class="result-box--fail">${u}</div>`);let g=o==="pass",y=_t(s),c=y.indexOf(t),$=c===y.length-1,T=$?"done":y[c+1],P=`<button class="btn btn-primary" data-lesson-next="${T}" ${g?"":"disabled"}>${$?"Завершить урок":T==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${w.arrowRight}</button>`,q=i?"data-lesson-verify-cmd":"data-lesson-verify",_=M(r||""),R=M(e.placeholder||""),Oe=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${R}">${_}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${_}</textarea>`;return`
    <div class="container">
      ${Et()}
      <div class="topic-badge">Урок · ${k}</div>
      <p class="lsn-icon-lg">${e.prompt}</p>
      ${Oe}
      <div class="lsn-actions-row">
        <button class="btn btn-primary" ${q}="${t}">${w.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${t}" ${l>=e.hints.length?"disabled":""}>Подсказка</button>
      </div>
      ${b}
      ${h}
      <div class="u-mt-18">${P}</div>
    </div>`}function Ne(){if(!S)return"";let t=A[S.lessonId],s=X[t.nodeId]||[],e=s.indexOf(S.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${w.check} «${t.title}» — готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${w.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${E[t.nodeId].title}»</a>
      </div>
    </div>`}function Fe(){if(!S)return"";let t=A[S.lessonId];if(Q.lessonId!==S.lessonId){let _=f.lessonDrafts&&f.lessonDrafts[S.lessonId]||{};Gt({lessonId:S.lessonId,stepIdx:typeof _.stepIdx=="number"?_.stepIdx:0,chunkIdx:typeof _.chunkIdx=="number"?_.chunkIdx:0,fullMode:!!_.fullMode})}let s=fe(t.theory,t.title),e=Math.min(Q.stepIdx,Math.max(0,s.length-1)),i=s[e],r=s.map((_,R)=>`<button class="microstep-dot ${R===e?"active":R<e?"done":""}" data-lstep-jump="${R}" title="${M(_.title)}"></button>`).join(""),l=ve(i.html),o=l.length,a=Math.min(Q.chunkIdx||0,Math.max(0,o-1)),d=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,o))/Math.max(1,s.length)*100))),v='<div class="scroll-feed" id="lesson-theory-text">'+l.slice(0,a+1).map((_,R)=>`<div class="feed-chunk ${R<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${R}">${_}</div>`).join("")+"</div>",k=a+1<o,h=a>0||e>0,u=`<button type="button" class="btn btn-ghost c-lesson-back-btn${h?" is-visible":""}" data-chunk-prev="lesson" ${h?"":'disabled aria-hidden="true"'}>← Назад</button>`,p="";k?p='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:p=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${w.arrowRight}</button>`;let b=e+1>=s.length&&!k,g=ut(1),y=g.skills.filter(_=>Z(_.id)<100).length,c=f&&f.streak?f.streak:1,$=Math.min(6,Math.max(1,c%6||6)),T=b?`
    <div class="sprint-finish-card u-mt-12">
      <div class="sprint-finish-orb">👑</div>
      <h3 class="u-mb-6">Минус 1 тема до скрининга!</h3>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${$} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1,2,3,4,5,6].map(_=>`<div class="day-seg ${_<=$?"done":""}"></div>`).join("")}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+10°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">${y} ${Mt(y)} (-1)</div>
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
          <span>🎯 Готовность: ${g.pct}% ➔ ${Math.min(100,g.pct+2)}%</span>
          <span class="lsn-moss-text">⏳ Осталось ${y} ${Mt(y)}!</span>
        </div>
        <div class="cd-bar cd-bar-track">${B("cd-fill cd-bar-fill",Math.max(8,Math.min(100,g.pct+2)))}</div>
      </div>
    </div>`:"",D=`
    <div class="floating-step-nav lsn-foot-bar">
      ${u}
      <div class="lsn-mid-cluster">
        ${p}
      </div>
    </div>`,P=`
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${M(E[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${r}</div>
        <span class="meta lsn-badge-nowrap">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>
      ${Et()}
      <h1 class="lsn-sub-title">${t.title}</h1>
      <div class="lsn-head-row">
        <button class="link-quiet" data-lstep-toggle-full>${Q.fullMode?"По шагам":"Показать весь текст"}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${w.arrowRight}</button>
      </div>
    </details>`,q=Q.fullMode?`${P}<div class="microstep-card"><div class="lesson-theory">${be(t.theory)}</div></div>`:`<div class="card interactive-step-card lsn-card-flex">
        <div class="u-flex-1">${v}</div>
        ${D}
      </div>
      ${T}${P}`;return`
    <div class="container">
      <div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(E[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap">
          <div class="sprint-progress-meta">
            <span>${M(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>
          ${De(d)}
        </div>
        <span class="sprint-xp-pill">🔥 +10°C</span>
      </div>
      <div id="theory-audio-bar" class="theory-audio-bar ${f.audioBarOpen?"u-is-flex":"u-is-hidden"}">
        <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
        <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
        <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
        <span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
      </div>
      ${q}
    </div>`}function De(t){return`<div class="sprint-progress-track">${B("sprint-progress-fill",t)}</div>`}function At(t,s,e,i){return`
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${M(E[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap">
        <div class="sprint-progress-meta">
          <span>${M(t.title)}</span>
          <span>${s}</span>
        </div>
        ${De(e)}
      </div>
      ${i?`<span class="sprint-xp-pill">${i}</span>`:""}
    </div>
    <div id="theory-audio-bar" class="theory-audio-bar ${f.audioBarOpen?"u-is-flex":"u-is-hidden"}">
      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
      <span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
    </div>`}function Ue(){if(!S)return"";let t=A[S.lessonId],s=t.checks||[],e=S.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},r=S.checkAnswers&&typeof S.checkAnswers[e]=="number"?S.checkAnswers[e]:void 0,l=!!S.checkRevealed,o=r===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),d=At(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),v=i.chips||i.options.length<=6&&i.options.every(b=>b.length<=22&&!b.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),k="";if(v){let b=r!==void 0?i.options[r]:null,g=r!==void 0?l?o?"filled selected-correct":"filled selected-wrong":"filled":"empty",y=b?M(b):"[ ? ]",c=M(i.q);c.includes("`")&&(c=c.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let $=i.options.map(function(T,D){let P="tap-chip";return l?D===i.correct?P+=" selected-correct":D===r&&(P+=" selected-wrong"):D===r&&(P+=" selected"),`<button type="button" class="${P}" data-lesson-check="${D}" ${l?"disabled":""}>${M(T)}</button>`}).join("");k=`
      <div class="tap-chip-card">
        <p class="lsn-body-lead">${c}</p>
        <div class="tap-code-slot-container">
          <span class="lsn-soft-sm">Подстановка: </span>
          <span class="tap-code-slot ${g}">${y}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${$}</div>
      </div>`}else{let b=i.options.map(function(g,y){let c="quiz-opt";return l?y===i.correct?c+=" quiz-opt--correct":y===r&&(c+=" quiz-opt--wrong"):y===r&&(c+=" quiz-opt--selected"),`<button class="${c}" data-lesson-check="${y}" ${l?"disabled":""}>${H(g)}</button>`}).join("");k=`
      <h2 class="u-mb-16">${H(i.q)}</h2>
      <div class="u-stack u-gap-9">${b}</div>`}let h=e+1>=s.length,u=h?"practice":"next-check",p=l?`
    <div class="academy-bottom-sheet lesson-drawer ${o?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${o?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${o?"✓ Верно":"Разбор"}</span>
      </div>
      <div class="bs-explain-text">${H(i.explain)}</div>
      <button class="${o?"btn-tactile-emerald btn-action-emerald":"btn-tactile-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${u}">
        ${o?"ПРОДОЛЖИТЬ ➔":h?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button>
    </div>`:"";return`
    <div class="container ${l?"u-pb-200":"u-pb-32"}">
      ${d}
      ${Et()}
      <div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>
      ${k}
      ${p}
    </div>`}function J(t){if(!S)return"";let s=A[S.lessonId],e=_t(s),i=Math.max(0,e.indexOf(t)),r=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),o=At(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",r,""),a=Re(t).replace('<div class="container">',`<div class="container">
      `+o);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(d,v){let k=v.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(ft("lesson-code",k,200))}),a}function ze(){if(!S)return"";let t=A[S.lessonId],s=At(t,"Завершено",100,"✨ Готово"),e=f&&f.streak?f.streak:1,i=Math.min(6,Math.max(1,e%6||6)),r=`
    <div class="sprint-finish-card u-mt-16">
      <div class="sprint-finish-orb">👑</div>
      <h2 class="lsn-hero-title">Урок завершён!</h2>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${i} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1,2,3,4,5,6].map(o=>`<div class="day-seg ${o<=i?"done":""}"></div>`).join("")}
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
    </div>`;return Ne().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+r)}function je(){return n`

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

    </div>`}function Ge(t,s,e){let i=Dt(t),r=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,l=r+x.queue.length,o=bt("practice",0,0,{current:r,total:l,remaining:x.queue.length}),a=St();return n`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${o}
      ${Pt({task:t,editorId:"prac-review-editor",codeDraft:x.codeDraft,runStatus:x.runStatus,runOutput:x.runOutput,socraticHints:i,hintLevel:x.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:x.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:x.idx+1<x.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:x.drawerTab||"tests",drawerCollapsed:x.drawerCollapsed,accSliceOpen:!!x.accSliceOpen,accSocratesOpen:!!x.accSocratesOpen,failedAttempts:x.failedAttempts||0,lastSrsResult:x.lastSrsResult||null})}
    </div>
  `}function Qe(t,s){let e=s.dailyLimit>0?n`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?It("all").availableToday:0,r=me("practice"),l="",o="";i>0?(l=n`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,o=n`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):r?(l=n`<a href="${r.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${r.nextLabel}</a>`,o=n`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(l=n`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,o=n`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",d=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",v=bt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return n`
    <div class="prac-review-wrap">
      ${v}
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">${a}</h2>
        <p class="prac-review-card-p">${d}</p>
        <div class="prac-review-pills">
          ${s.reviewedToday>0?n`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:n`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?n`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}
        </div>
        ${l}
        <div class="srs-today-zen-links">${o}</div>
      </div>
    </div>
  `}function Ke(){if(C(),!G.ideTasksReady){x._tasksLoadingTriggered||(x._tasksLoadingTriggered=!0,Qt().then(()=>{x._tasksLoadingTriggered=!1,G.srsDailyMemo=null,he(),qt()}).catch(()=>{x._tasksLoadingTriggered=!1}));let l=bt("practice",0,0,{current:0,total:0,remaining:0});return n`
      <div class="prac-review-wrap">
        ${l}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `}let t=x.domain||"all",s=It(t),e=x.active&&x.queue?x.queue[x.idx]:null,i=!!(e&&yt.zenSurrenderedTasks&&yt.zenSurrenderedTasks[String(e.id)]),r=!!(x.active&&(x.runStatus==="pass"||i)&&x._activeDomain===t&&e);if(!r){let l=ht(t,!1);if(l.length>0){let o=x.active&&x.queue?x.queue[x.idx]:null;(!x.active||x._activeDomain!==t||!o||!l.some(d=>d&&d.id===o.id))&&$e(l,0,t)}else x.active=!1,x.queue=[],x.idx=0,x._activeDomain=t}if(x.active&&x.queue.length>0){let l=x.queue[x.idx];if(l)return Ge(l,s,r)}return Qe(t,s)}function Ye(t,s,e,i){let r=s.length>0?Math.max(0,s.findIndex(v=>v.id===t.id)):0,l=Dt(t),o=n`
    <div class="prac-inline-swiper prh-inline-gap">
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${L("disabled",s.length<=1)} title="Предыдущая задача">‹</button>
      <span class="prh-label-xs">${s.length>0?`${r+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${L("disabled",s.length<=1)} title="Следующая задача">›</button>
    </div>`,a=n`<button type="button" class="btn btn-ghost prh-chip-sm" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,d=Pt({task:t,editorId:"prac-code-editor",codeDraft:m.codeDraft,runStatus:m.runStatus,runOutput:m.runOutput,socraticHints:l,hintLevel:m.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:m.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:r+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:o,backBtnHTML:a,drawerTab:m.drawerTab||"tests",drawerCollapsed:m.drawerCollapsed,failedAttempts:m.failedAttempts||0,lastSrsResult:m.lastSrsResult||null,accSliceOpen:!!m.accSliceOpen,accSocratesOpen:!!m.accSocratesOpen});return n`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap prh-container-max">
      <div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10">
          <button type="button" class="btn btn-ghost prh-btn-bold" data-prac-back-catalog>← Каталог задач (${i} / ${U.length} решено)</button>
          <span class="prh-muted-text">Zen IDE тренажёр</span>
        </div>
      </div>
      ${d}
    </div>`}function We(t,s){let e=mt(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=z(t);i=`${a.icon} Эшелон ${a.tier}`}let r="🌐 Все модули";m.catFilter==="python"?r="🐍 Python":m.catFilter==="backend"&&(r="⚙️ Backend");let l=m.tierFilter!=="all"?m.tierFilter.replace("Уровень ","Ур. "):"Все уровни",o="Все статусы";return m.statusFilter==="unsolved"?o="⏳ Не решено":m.statusFilter==="solved"&&(o="✓ Решено"),n`
    <div class="prac-chips-bar prac-quick-chips">
      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${m.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${L("selected",t==="all")}>🎯 Все 4 эшелона (${U.length})</option>
          ${e.map(a=>n`<option value="${a.id}"${L("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
          <option value="gaps"${L("selected",t==="gaps")}>🎯 Пробелы диагностики</option>
        </select>
        <span class="prac-chip-display">${i} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--cat ${m.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${L("selected",m.catFilter==="all")}>🌐 Все модули (401)</option>
          <option value="python"${L("selected",m.catFilter==="python")}>🐍 Python Core 1.1–1.9</option>
          <option value="backend"${L("selected",m.catFilter==="backend")}>⚙️ Backend, SQL, FastAPI, Docker</option>
        </select>
        <span class="prac-chip-display">${r} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${m.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${L("selected",m.tierFilter==="all")}>Все уровни (🥚..👑)</option>
          ${s.map(a=>n`<option value="${a}"${L("selected",m.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
        </select>
        <span class="prac-chip-display">${l} ▾</span>
      </label>
      <button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${m.searchOpen||m.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button>
      <label class="prac-chip-select-pill prac-chip prac-chip--status ${m.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${L("selected",m.statusFilter==="all")}>Все статусы</option>
          <option value="unsolved"${L("selected",m.statusFilter==="unsolved")}>⏳ Не решённые</option>
          <option value="solved"${L("selected",m.statusFilter==="solved")}>✓ Решённые</option>
        </select>
        <span class="prac-chip-display">${o} ▾</span>
      </label>
    </div>`}function Ve(){let t=St(),s=Yt(t);!m.codeDraft&&at[m.taskId]&&(m.codeDraft=Tt(m.taskId,at[m.taskId].initialCode));let e=new Set;(f.diagnosticGaps||[]).forEach(h=>{{let u=ot[h];u&&(u.taskIds||[]).forEach(p=>{e.add(p)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],r=m.echelonFilter!=="all"&&m.echelonFilter!=="gaps"?pt(m.echelonFilter):m.echelonFilter,l=U.filter(h=>{if(r==="gaps"){if(e.size>0&&!e.has(h.id)||e.size===0&&Ct(h.id)!=="start")return!1}else if(r!=="all"&&Ct(h.id)!==r)return!1;if(m.tierFilter!=="all"&&h.tier!==m.tierFilter)return!1;let u=h.id>=240&&h.id<=381||String(h.topic).includes("Python Core");if(m.catFilter==="python"&&!u||m.catFilter==="backend"&&u||m.statusFilter==="solved"&&t[h.id]!=="solved"||m.statusFilter==="unsolved"&&t[h.id]==="solved")return!1;if(m.search){let p=m.search.toLowerCase();if(!String(h.id).includes(p)&&!h.title.toLowerCase().includes(p)&&!String(h.topic||"").toLowerCase().includes(p))return!1}return!0}),o=l.find(h=>h.id===m.taskId),a=o||l[0]||at[m.taskId]||U[0];if(!o&&l.length>0&&a&&a.id!==m.taskId&&(m.taskId=a.id,m.codeDraft=Tt(a.id,a.initialCode),m.hintLevel=0,m.runStatus=null,m.runOutput="",ne()),m.viewMode==="ide")return Ye(a,l,t,s);let d=We(r,i),v=m.searchOpen||m.search?n`
    <div class="prac-search-bar-row">
      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${m.search}">
      ${m.search?n`<button type="button" class="btn btn-ghost prh-btn-xs" data-clear-prac-search>✕ Очистить</button>`:""}
    </div>`:"",k=l.map(h=>{let u=t[h.id]==="solved",p=re(h.id);return n`
      <div class="panel prac-task-card c-prac-card ${u?"is-solved":""}" data-open-prac-task="${h.id}">
        <div>
          <div class="prh-card-head">
            <span class="badge prh-amber-pill">${h.tier}</span>
            ${u?n`<span class="state-tag state-tag--mastered prh-tag-inline">${w.checkSm}<span>Решено</span></span>`:n`<span class="u-fs-72 u-muted">Эшелон ${p}</span>`}
          </div>
          <div class="prh-card-title">#${h.id} ${h.title}</div>
          <div class="prh-card-sub">${h.topic||""}</div>
        </div>
        <div class="prh-card-foot">
          <span class="prh-emerald-text">Решать в Zen IDE ➔</span>
        </div>
      </div>
    `});return n`
    <div class="container">
      <div class="prac-hero-header">
        <div>
          <div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(U)?U.length:404} задачи · 7 уровней (🥚 → 👑)</div>
          <h1>💻 Банк задач (${s} / ${U.length} решено)</h1>
        </div>
      </div>
      ${d}
      ${v}
      <div class="prac-catalog-grid prh-cards-grid">
        ${k.length>0?k:n`<div class="panel prh-empty-cell">Задачи по заданным фильтрам не найдены.</div>`}
      </div>
    </div>`}function Ze(t,s,e){let{totalMastered:i,totalSrs:r,totalInProg:l,totalAhead:o,totalPct:a,wEm:d,wRb:v,wAm:k,wGr:h}=s;return n`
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
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${l}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${o}</b> впереди</span>
            ${r>0?n`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${r}</b> освежить</button>`:""}
          </div>
        </div>
      </div>
      <div class="mx-seg-bar" aria-label="Шкала распределения уровней">
        ${[["em",d],["rb",v],["am",k],["gr",h]].map(([u,p])=>B(`mx-seg-bar__p mx-seg-bar__p--${u}`,Number(p)))}
      </div>
      <div class="mx-heat-wrap">
        <div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты">
            <button type="button" class="mx-seg__btn ${st==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button>
            <button type="button" class="mx-seg__btn ${st==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button>
            <button type="button" class="mx-seg__btn ${st==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button>
          </div>
        </div>
        <div id="mx-heat-body">${e}</div>
        <div class="mx-heat-preview" id="mx-heat-preview">
          <span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div>
      </div>
    </section>
  `}function Je(){C();let t=we(),s=ye(),e=Te();if(!e.some(c=>String(c.key)===String(Ft))){let c=kt==="domains"&&e.some($=>$.key==="python")?"python":e[0]&&e[0].key;c&&Ut(c)}let i=0,r=0,l=0,o=0,a=0;s.forEach(c=>{{a+=Z(c.id);let $=Se(c,t);$==="srs"?r++:$==="mastered"?i++:$==="inprogress"?l++:o++}});let d=s.length||1,v=(i/d*100).toFixed(1),k=(r/d*100).toFixed(1),h=(l/d*100).toFixed(1),u={totalMastered:i,totalSrs:r,totalInProg:l,totalAhead:o,totalPct:Math.round(a/d),wEm:v,wRb:k,wAm:h,wGr:Math.max(0,100-Number(v)-Number(k)-Number(h)).toFixed(1)},p=Le(e),b=_e(s,p.activeGroup?p.activeGroup.skills:s,t),g=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],y="mx-domains-grid"+(kt==="echelons"?" mx-domains-grid--echelons":"");return n`
    <div class="mx-page">
      ${Ze(s,u,b)}
      <section aria-label="Направления и эшелоны">
        <div class="${y}">
          ${e.map(c=>{let $=String(c.key)===String(p.activeGroup&&p.activeGroup.key);return n`
              <button type="button" class="mx-crystal mx-domain-card ${$?"is-active":""}" data-ui-track="${c.key}">
                <div class="mx-domain-card__head">
                  <div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${c.title}</span>
                    <span class="mx-domain-card__pct ${c.pct>=75?"is-strong":""}">${c.pct}%</span>
                  </div>
                  <div class="mx-domain-card__meta">
                    <span class="mx-meta-full"><b class="mx-num">${c.mastered}</b> из <b class="mx-num">${c.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${c.mastered}</b> / <b class="mx-num">${c.total}</b></span>
                    ${c.srsCount>0?n`<span class="mx-srs-mini">SRS · ${c.srsCount}</span>`:""}
                  </div>
                </div>
                ${ke(c.pct)}
              </button>`})}
        </div>
      </section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков">
        <div class="mx-skills-head">
          <div class="mx-skills-head__top">
            <div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${p.isGlobalSearch?"Результаты поиска по всем направлениям":p.activeGroup?p.activeGroup.title:""}</h2>
              <p class="mx-skills-head__sub" id="mx-focus-sub">${p.isGlobalSearch?"Найдено навыков: "+p.filtered.length:"Показано "+p.filtered.length+" из "+p.counts.all+" навыков"}</p>
            </div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="mx-search-input" type="search" class="mx-search-input" value="${jt}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label>
          </div>
          <div class="mx-controls-bar">
            <div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${g.map(c=>n`
                <button type="button" class="mx-tab" role="tab" aria-selected="${zt===c.id}" data-mx-filter="${c.id}" data-ui-mx-filter="${c.id}">
                  <span>${c.label}</span>
                  <span class="mx-tab__cnt">${p.counts[c.id]}</span>
                </button>
              `)}
            </div>
          </div>
        </div>
        <div class="mx-skill-list" id="mx-skills-container">
          ${Me(p.filtered,p.isGlobalSearch,p.todayKey)}
        </div>
      </section>
    </div>
  `}function He(t,s=""){if(t==="diag")return $t();let e=E[t];if(!e)return n`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=te(e),r=xt[e.stage].title,l="";i==="mastered"?l=n`<span class="state-tag state-tag--mastered">${w.check} Пройдено</span>`:i==="available"?l=n`<span class="state-tag state-tag--available">${w.dot} Можно начинать</span>`:l=n`<span class="state-tag state-tag--locked">${w.lock} Пока закрыто</span>`;let o="";if(i==="locked"){let b=ee(e).map(g=>n`<a href="#/topic/${g}" class="prereq-pill">${E[g].title}</a>`);o=n`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${b}</div></div>`}let a=X[e.id]||[],d=i==="mastered"&&!f.mastered.includes(e.id),v="";i!=="locked"&&(i==="mastered"&&d?v=n`<div class="mastery-box"><p class="meta">${w.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?v=n`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:v=n`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let k=a.length>0,h=a.filter(function(b){return f.completedLessons.includes(b)}).length,u=e.outline.map(function(b){if(typeof b=="string")return n`<li>${w.bullet}<span>${b} <span class="meta">— скоро</span></span></li>`;let g=f.completedLessons.includes(b.lessonId);return n`<li><a href="#/lesson/${b.lessonId}">${g?w.check:w.dot}<span>${b.title}${g?n` <span class="meta">— пройдено</span>`:""}</span></a></li>`}),p;if(k){let b=e.outline.length-a.length;p=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${h} из ${a.length}.`+(b>0?" Остальное появится в одной из ближайших сессий.":"")}else p="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return n`

    <div class="container">

      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${r} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

      <h1 class="u-mb-12">${e.title}</h1>

      ${l}

      <p>${e.summary}</p>

      <h3 class="skm-section-gap">Что внутри</h3>

      <ul class="outline-list">

        ${u}

      </ul>

      ${o}

      <div class="notice u-mt-16">${p}</div>

      ${v}

      ${s}

    </div>`}function Xe(t){if(t==="diag")return $t();let e=se[t]||[];if(!e.length)return He(t);let i=e.map(l=>{let o=Vt[l];if(!o)return"";let a=lt(l),d=le(l),v=Lt[d]||Lt[2],k=o.skills.reduce((p,b)=>p+Z(b.id),0),h=o.skills.length*100,u=o.skills[0];return n`

      <div class="panel skm-card-body">

        <div>

          <div class="skm-card-head">

            <span class="echelon-badge ${v.badgeClass}">${v.shortLabel}</span>

            <span class="meta">${k}/${h} MP</span>

          </div>

          <div class="skm-card-title">Урок ${o.id} · ${j(o.id,o.title)}</div>

          <div class="meta skm-text-sm">Навыков: ${o.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div class="skm-chips-wrap">

          ${u?n`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${u.id}">Открыть урок ${o.id}</button>`:""}

          <a href="#${a.routePrefix}/unittest/${o.id}" class="btn btn-ghost u-btn-xs">Unit Test ${o.id}</a>

        </div>

      </div>`}),r=n`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div class="skm-cards-grid">

        ${i}

      </div>

    </div>`;return He(t,r)}function ts(t){let s=z(t==="all"?Y():t),e=z(Y());return n`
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
              <h2 class="pro-hero-title">${s.icon} ${s.title} — раздел в разработке</h2>
              <p class="pro-hero-desc pp-note-text">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p>
            </div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${e.id}">К ${e.shortTitle} ➔</button>
          </div>
        </div>
        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div>
        <div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
          <div class="path-echelon-modal-handle"></div>
          <div class="path-echelon-modal-head">
            <div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
            </div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
          </div>
          <div class="path-echelon-cards-list">${I(Ot(t))}</div>
        </div>
      </div>
    </div>`}function es(t,s,e,i,r,l,o){let a=`
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${r.map(d=>`<button type="button" role="tab" aria-selected="${t===d.id?"true":"false"}" class="pro-echelon-tab-btn ${t===d.id?"is-active":""}" data-select-echelon="${d.id}" title="${M(d.title)}">Эшелон ${d.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button>
    </div>`;if(!o){let d=l.filter(K).length,v=l.length>0?Math.round(d/l.length*100):0;return`
      <div class="pro-hero-card">
        <div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span class="pp-badge-sub" aria-hidden="true">▾</span>
          </button>
          <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${gt.snake}<span>Змейка</span></button>
        </div>
        ${a}
        <div class="pro-hero-card-head">
          <div class="pro-hero-card-left">
            <div class="pro-hero-title-row">
              <h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":M(e.title)}</h1>
            </div>
          </div>
        </div>
        ${Ht(v,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}
      </div>`}return`
    <div class="pro-hero-card c-pro-hero-done">
      <div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono">
          <span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${e.icon} Эшелон ${s}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${l.length} УРОКОВ СДАНЫ</span>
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
            Поздравляем! Вы закрыли все ${l.length} уроков и задачи Zen IDE этапа «${M(e.title)}».
          </p>
          <div class="pro-hero-meta-badges pp-meta-row">
            <span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div>
        </div>
      </div>
      <div class="c-pro-done-foot">
        <button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${i.id}">
          <span>${i.icon} Открыть ${M(`Эшелон ${i.tier}`)}</span>
        </button>
      </div>
      ${Ht(100,"Прогресс эшелона")}
    </div>`}function ss(t,s,e){let i=K(t),r=s.findIndex(u=>u.id===t.id)===e,l=[];(t.skills||[]).forEach(u=>{let p=String(u.title||"").match(/\(([^)]+)\)/);if(p&&p[1])p[1].split(",").forEach(b=>{let g=b.trim();g&&g.length<24&&!l.includes(g)&&l.push(g)});else{let b=String(u.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();b&&b.length<20&&!l.includes(b)&&l.push(b)}});let o=ct(t),a=Array.isArray(t.skills)?t.skills:[],d=[],v=!1;a.forEach(u=>{let p=String(u.title||u.name||u.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),b=p.match(/^(.*?)\s*\((.*?)\)$/),g=b&&b[1].trim()?b[1].trim():p,y=rt(u.id),c=!!(y.fullyCompleted||y.allMaterialsDone),$=r&&!c&&!v;$&&(v=!0);let T="";y.fullyCompleted?T="сдан":y.allMaterialsDone?T="готово":y.doneMaterials>0&&y.mp>0&&(T=`${y.mp}%`),d.push({title:g||"Тема",status:T,state:c?"done":$?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${u.id}"`})}),a.length>0&&d.push({title:"Рубежный зачёт",status:o.isUnitTestPassed?"сдан":"",state:o.isUnitTestPassed?"done":r&&o.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let k="",h="";return o.fullyCompleted?k="100%":o.unitPct>0&&(k=`${o.unitPct}%`,h=o.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:j(t.id,t.title),subtitleHTML:l.length?M(l.slice(0,4).join(", ")):"",chipText:k,chipTitle:h,isDone:i,isActive:r,hasPartial:!o.fullyCompleted&&o.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:d.length>=2?d:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function as(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){G.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(r=>{r.forEach(l=>{e.style.display=l.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),G.proBeaconObs=i}}catch(s){Bt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function is(){let t=ce().length,s=de().length,e=ht("all",!1).length,i=t+s+e;if(i<=0)return"";let r=[];return t>0&&r.push(`${t} ${nt(t,"карточка","карточки","карточек")}`),s>0&&r.push(`${s} ${nt(s,"конспект","конспекта","конспектов")}`),e>0&&r.push(`${e} ${nt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div>
        <div class="ti-bento-srs__sub">${r.join(" · ")}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta pp-link-plain">Повторить</a>
      </div>
    </section>`}function ns(t){t=t||{},C();let s=t.echelon!==void 0?t.echelon:f&&f.selectedEchelon||Y(),e=s==="all"?"all":pt(s),{units:i,chapters:r}=ae(e,V);if(r.forEach(($,T)=>{$.displayNum=T+1}),!i||i.length===0)return ts(e);let l=i.findIndex($=>!K($));l===-1&&(l=Math.max(0,i.length-1));let o=i[l]||i[0]||V[0],a=r.find($=>$.units.some(T=>T.id===o.id))||r[0]||{num:1,chapterNum:1,title:"Python Core",units:i},d=e==="all"?o.tier||dt("start"):dt(e),v=z(e==="all"?Y():e),k=ut(e==="all"?Y():e),h=k.pct>=100||i.length>0&&i.every(K);h&&e!=="all"&&setTimeout(()=>{C(),f.celebratedEchelons=f.celebratedEchelons||{},f.celebratedEchelons[e]||(f.celebratedEchelons[e]=!0,it(f),Ce())},150);let u=mt(),p=u.map($=>$.id),b=e==="all"?p.length-1:p.indexOf(e),g=z(b>=0&&b+1<p.length?p[b+1]:p[0]||"all"),y=es(e,d,v,g,u,i,h),c=ge(r.map($=>{let T=$.units.filter(K).length,D=$.units.length,P=D>0&&T===D;return{eyebrowLabel:`Глава ${$.displayNum||$.chapterNum||$.num}`,title:($.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:($.units||[]).slice(0,3).map(q=>j(q.id,q.title)).filter(Boolean).join(" · "),pct:P?100:Math.round(T/D*100),isDone:P,isActive:$===a,rows:$.units.map(q=>ss(q,i,l))}}));return as(),n`
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        ${I(y)}
        ${I(is())}
        ${I(c)}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${o.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${a.units.findIndex($=>$.id===o.id)+1}</span>
        </button>
        <div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div>
        <div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title">
          <div class="path-echelon-modal-handle"></div>
          <div class="path-echelon-modal-head">
            <div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3>
              <p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p>
            </div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button>
          </div>
          <div class="path-echelon-cards-list">${I(Ot(s))}</div>
        </div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal">
          <div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${v.icon}</div>
            <h2 class="echelon-triumph-title">Эшелон ${d} · ${v.title} закрыт!</h2>
            <p class="echelon-triumph-sub">Вы полностью освоили волну «${v.title}» (${v.focus.toLowerCase()}).</p>
            <div class="echelon-triumph-metrics">
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${k.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${k.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${k.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div>
            </div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${g.id}" data-ui-click="close-echelon-triumph">
              <span>${g.icon} Открыть Эшелон ${g.tier}: ${g.shortTitle} ➔</span>
            </button>
            <button type="button" class="btn-ghost pp-ghost-btn" data-ui-click="close-echelon-triumph">Остаться на этом экране</button>
          </div>
        </div>
      </div>
    </div>`}function os(){C();let t=typeof f.sandboxDraft=="string"&&f.sandboxDraft.length>0?f.sandboxDraft:Rt;return n`
    <div class="container">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          ${ft("code-input",t,"min-height:240px;","")}
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn btn-primary" id="run-btn">${w.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`}async function ls(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let r=i.value||"";C(),f.sandboxDraft=r,it(f),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let l=await Kt({forcePyodide:/\bsqlite3\b/.test(String(r||""))}),o="";l.setStdout({batched:function(a){o+=a+`
`}}),l.setStderr({batched:function(a){o+=a+`
`}});try{l.runPython(r)}catch(a){o+=String(a)}s.textContent=o.trim()||"(программа ничего не вывела)",e.textContent="",ie(2)}catch(l){s.textContent="Не получилось загрузить Python-движок: "+String(l),e.textContent=""}t.removeAttribute("disabled")}function rs(t,s,e,i,r){let l=F?F.answers:[],o=r.filter((y,c)=>l[c]===y.correct).length,a=r.length>0?Math.round(o/r.length*100):0,d=r.length>0&&a>=75,v=r.length-o,k=!!(F&&F.isDeltaRetest),h=e?null:V.find(y=>y.id===s),u=h?ct(h):null,p=[];u&&!u.allMaterialsDone&&(u.remainingNotes>0&&p.push(`конспектов: ${u.remainingNotes}`),u.remainingDecks>0&&p.push(`колод карточек: ${u.remainingDecks}`),u.remainingTasks>0&&p.push(`задач: ${u.remainingTasks}`));let b=h&&h.skills?h.skills.find(y=>!rt(y.id).allMaterialsDone):null,g="Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.";if(d)if(e)g="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(u&&u.fullyCompleted)g="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let y=u?`${u.unitPct}%`:"20%",c=p.length?` Осталось закрыть: ${p.join(", ")}.`:"";g=n`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${y}</b>.${c} 100% появится после прохождения всех материалов темы.`}return n`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}${k?" · дельта-ретест":""}</div>
      </div>
      <div class="microstep-card">
        <h1>${d?u&&u.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1>
        <p class="ut-finish-score">Результат: <b>${o} из ${r.length}</b> (${a}%). ${g}</p>
        <div class="ut-finish-actions">
          ${!d&&v>0?n`<button type="button" class="btn btn-primary" data-ut-delta-retry="${s}">Закрыть пробелы (${v} вопр.)</button>`:d&&b?n`<a href="#${t.routePrefix}/skill/${b.id}" class="btn btn-primary">Допройти материалы темы</a>`:n`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`}function cs(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return n`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?">
      <div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div>
        <h2 class="ut-start-title">Готовы начать тест?</h2>
        <p class="ut-start-sub">${t} ${s} · порог 75%</p>
        <button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button>
        <a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${f.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${f.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button>
        <button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button>
        <p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p>
      </div>
    </div>`}function ds(t,s){let e=lt(t,s),i=t==="course",r=[],l="";if(i)l=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(c=>{r=r.concat(c.questions.slice(0,2))});else{let c=Zt[t]||e.data.unitTests[t]||Wt.unitTests["1.1"];l=`Рубежный зачёт: ${j(t,c.title)}`,r=c.questions}let o=e.key+":"+t;if(!F||F.stateKey!==o){C();let c=f.unitTestDrafts&&f.unitTestDrafts[o];c&&typeof c=="object"?wt({stateKey:o,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(c.idx)||0),Math.max(0,r.length-1)),answers:Array.isArray(c.answers)?c.answers.slice():[],revealed:!!c.revealed,finished:!!c.finished}):wt({stateKey:o,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let a=F;if(!a)return n``;let d=a.isDeltaRetest&&Array.isArray(a.retryIndices)&&a.retryIndices.length>0?a.retryIndices.map(c=>r[c]).filter(Boolean):r,v=(a.answers||[]).filter(c=>c!=null).length,k=!i&&(f.passedUnitTests||[]).includes(t),h=!a.finished&&!a.started&&v===0&&!k&&!f.utSkipStartModal;if(a.finished)return rs(e,t,i,l,d);let u=d[a.idx];if(!d.length||!u)return n`
      <div class="container">
        <div class="diag-header-row">
          <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
          <div class="topic-badge">${l}</div>
        </div>
        <div class="microstep-card">
          <h1>Вопросы для этого зачёта пока не загружены</h1>
          <div class="ut-finish-actions"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div>
        </div>
      </div>`;let p=a.answers[a.idx],b=typeof a.pending=="number"?a.pending:p,g=a.revealed,y=u.options.map((c,$)=>{let T="quiz-opt";return g?$===u.correct?T+=" quiz-opt--correct":$===p&&(T+=" quiz-opt--wrong"):$===b&&(T+=" quiz-opt--pending"),n`<button type="button" class="${T}" data-ut-ans="${$}"${L("disabled",g)}>${$+1}. ${I(H(c))}</button>`});return n`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="ut-badges-row">
          ${a.isDeltaRetest?n`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>`:(f.passedUnitTests||[]).includes(t)&&!i?n`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}
          <div class="topic-badge">${l} · Вопрос ${a.idx+1} из ${d.length}</div>
        </div>
      </div>
      <div class="quiz-progress">${B("quiz-progress__bar",Math.round(a.idx/d.length*100))}</div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${I(vt(u.q))}</h2>
        <div class="u-stack u-gap-9">${y}</div>
        <div class="ut-actions-row">
          ${a.idx>0?n`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:n`<span></span>`}
          ${g?n`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=d.length?"Завершить зачёт":"Следующий вопрос"} ${w.arrowRight}</button>`:typeof b=="number"?n`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:n`<span></span>`}
        </div>
        ${g&&f.utShowExplanations?n`<div class="notice u-mt-14">${p===u.correct?"✓ Верно! ":"✗ Обрати внимание: "}${I(H(u.explain))}</div>`:""}
      </div>
    </div>${h?cs(d.length):""}`}export{ls as runSandbox,$t as viewDiagnostic,je as viewDocsHub,qe as viewLesson,Je as viewMap,Ve as viewPracticeHub,Ke as viewPracticeReview,ns as viewProPath,ds as viewPythonUnitTest,os as viewSandbox,Xe as viewTopic};
