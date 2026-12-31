import{e as Jt,i as Ne}from"./chunk-chunk-57EB5SOJ.js";import{a as Ge,b as te}from"./chunk-chunk-WL5MA3HX.js";import{d as Zt,e as Xt}from"./chunk-chunk-5GA3MSJD.js";import{a as Fe,b as Ue}from"./chunk-chunk-2YO3O2TF.js";import{b as ze}from"./chunk-chunk-WYEJZLYD.js";import{c as Je,d as qe,f as Ct}from"./chunk-chunk-W6VK6FOS.js";import{c as R,d as Vt}from"./chunk-chunk-WJFJEOY7.js";import{b as E,c as Lt,i as Ae,k as Be,p as Re}from"./chunk-chunk-6ST2UZ6U.js";import{$b as xe,Ca as k,Cd as Te,D as Ot,Da as U,Ea as qt,Ed as Qt,G as At,Ga as b,Gc as ye,Hc as zt,I as A,Ic as Se,Id as _e,J as ut,Jb as fe,Kc as jt,Kd as Le,Lf as _t,Na as X,Nc as St,Oa as me,Oc as Kt,Pb as ge,Pc as we,Qc as wt,Rb as $e,Rc as z,Sb as K,Sd as Ce,Tb as $t,Tc as J,Tf as Oe,Uc as Me,Ud as Yt,Va as G,Vb as Ut,Vc as tt,Vd as Ie,Wa as ft,Wb as Q,Xa as he,Y as mt,Ya as be,Yb as lt,Yc as et,Z as ht,Zc as st,Zd as Mt,_ as B,a as le,aa as Bt,ac as rt,ba as W,bc as Gt,cc as ke,dc as xt,ea as L,f as Y,fa as v,fc as kt,fe as De,gc as yt,ha as F,hc as D,ia as pe,ja as w,jb as Nt,ka as it,kb as ve,la as nt,lb as Ft,m as T,ma as V,mb as gt,n as O,na as ot,o as I,oa as j,p as _,pa as ue,qa as Z,r,ra as Rt,s as re,sa as bt,t as Et,ta as vt,te as Tt,u as S,ue as Wt,w as ce,x as de,xe as He,ye as Pe,yf as Ee}from"./chunk-chunk-DNXCW5R2.js";function ts(){return r`
    <div class="container">
      <a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div>
      <h1 class="u-mb-12">Основная часть готова</h1>
      <p>Можно сразу увидеть результат. А можно пройти ещё ${ht.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>
        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>
      </div>
    </div>`}function Ke(){return L(),r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${mt.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul class="diag-bullet-list">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${ht.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel diag-summary-card">
        <div class="diag-box-title">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${mt.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`}function It(){return L(),!F&&v.diagDraft&&typeof v.diagDraft=="object"&&v.diagDraft.stage&&pe({stage:v.diagDraft.stage,idx:typeof v.diagDraft.idx=="number"?v.diagDraft.idx:0,coreAnswers:Array.isArray(v.diagDraft.coreAnswers)?v.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(v.diagDraft.advAnswers)?v.diagDraft.advAnswers.slice():[],revealed:!!v.diagDraft.revealed}),F?F.stage==="core"?je(mt,"Диагностика"):F.stage==="offer"?ts():F.stage==="advanced"?je(ht,"Диагностика · продвинутый блок"):es():Ke()}function je(t,s){if(!F)return Ke();let e=F,i=t[e.idx],l=Math.round((e.idx+1)/t.length*100),o=e.stage==="advanced"?e.advAnswers:e.coreAnswers,n=o&&typeof o[e.idx]=="number"?o[e.idx]:void 0,a=n!=null,c=!!e.revealed,p=n===i.correct,f=i.options.map(function(y,d){let $="quiz-opt";return c?d===i.correct?$+=" quiz-opt--correct":d===n&&($+=" quiz-opt--wrong"):d===n&&($+=" quiz-opt--selected"),r`<button class="${$}" data-diag-answer="${d}"${_("disabled",c)}><b>${String.fromCharCode(65+d)}.</b> ${I(E(y))}</button>`}),h=n===-1,u=r`<button class="quiz-opt ${c&&h?"quiz-opt--wrong":h?"quiz-opt--selected":""} diag-dashed-box" data-diag-answer="-1"${_("disabled",c)}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,m=e.idx>0?r`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:r`<span></span>`,g=a?r`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${m}
        <div class="diag-item-actions">
          ${c?"":r`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${S.arrowRight}</button>
        </div>
      </div>`:r`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${m}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,x=c?r`
    <div class="academy-bottom-sheet ${p?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${p?"✓ Правильно! (Ответ уровня Senior)":n===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${p?"✓ Верно":"Диагностика"}</span>
      </div>
      <div class="bs-explain-text">${I(E(i.explain))}</div>
      <div class="diag-item-row">
        ${e.idx>0?r`<button class="btn btn-ghost diag-muted-pad" data-diag-prev>← Назад</button>`:""}
        <button class="${p?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button>
      </div>
    </div>`:"";return r`
    <div class="container ${c?"u-pb-200":"u-pb-32"}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div>
      </div>
      <div class="progress-bar">${R("progress-bar__fill",l)}</div>
      <div class="panel">
        <div class="quiz-question-prompt">${I(Lt(i.text))}</div>
        <div>${f}${u}</div>
        ${c?"":g}
      </div>
      ${x}
    </div>`}function es(){let t=Ue(),s=Fe(),e=s.reduce(function(a,c){return a+c.score},0),i=s.reduce(function(a,c){return a+c.total},0),l=s.map(function(a){let c=a.total>0?Math.round(a.score/a.total*100):0,p;return a.perfect&&ye(a.id)?p=r`<p class="meta u-moss-deep">${S.check} Подтверждено (100% без ошибок)</p>`:a.perfect?p=r`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?p=r`<p class="meta diag-danger-text">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?p=r`<p class="meta">Частичное знакомство (${c}%) — тема включена в программу с разбором пробелов.</p>`:p=r`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,r`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${c}%)</p>${p}</div>`}),o=(t.gaps||[]).slice(0,8).map(a=>{let c=lt[a];return c?r`<button class="btn btn-clay diag-mini-btn" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${c.title}</button>`:""}).filter(Boolean),n=r`
    <div class="panel diag-result-box">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3>
      <p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>
      ${o.length>0?r`<div class="diag-chips-row">${o}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${S.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div>
      </div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1>
      <p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>
      <div class="node-grid">${l}</div>
      ${n}
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/" class="btn btn-primary">К результатам ${S.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`}function ee(){if(!w)return"";let t=B[w.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${S.chevronLeft} К теме «${A[t.nodeId].title}»</a>`}function ss(t){if(B[t]){Le(t);let e=w?w.stage:"theory";return e==="theory"?O(ns()):e==="check"?O(os()):e==="practice"?O(ct("practice")):e==="task"?O(ct("task")):e==="practice2"?O(ct("practice2")):e==="task2"?O(ct("task2")):e==="debug"?O(ct("debug")):O(ls())}let s=Gt(t);return s?Ge(s.id):r`<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`}function as(t){if(!w)return"";let s=B[w.lessonId],e=s[t],i=e.kind==="command",l=w[t+"Code"],o=Number(w[t+"HintLevel"])||0,n=w[t+"Status"],a=w[t+"Output"],c=w[t+"Message"],f={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],h="";for(let at=0;at<o;at++){let Xe=at===e.hints.length-1;h+=`<div class="hint-box">${Xe?"<strong>Решение:</strong>":"<strong>Подсказка "+(at+1)+":</strong>"}<pre>${T(e.hints[at])}</pre></div>`}let u=a?T(a):"",m=c?T(c):"",g="";n==="running"?g='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':n==="pass"?g=`<div class="result-box--pass">${S.check} Готово, тест пройден!${u?`

`+u:""}</div>`:n==="fail"?g=`<div class="result-box--fail">Пока не проходит: ${m}${u?`

`+u:""}</div>`:n==="error"&&(g=`<div class="result-box--fail">${u}</div>`);let x=n==="pass",y=Qt(s),d=y.indexOf(t),$=d===y.length-1,M=$?"done":y[d+1],H=`<button class="btn btn-primary" data-lesson-next="${M}" ${x?"":"disabled"}>${$?"Завершить урок":M==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${S.arrowRight}</button>`,q=i?"data-lesson-verify-cmd":"data-lesson-verify",C=T(l||""),N=T(e.placeholder||""),Ze=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${N}">${C}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${C}</textarea>`;return`
    <div class="container">
      ${ee()}
      <div class="topic-badge">Урок · ${f}</div>
      <p class="lsn-icon-lg">${e.prompt}</p>
      ${Ze}
      <div class="lsn-actions-row">
        <button class="btn btn-primary" ${q}="${t}">${S.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${t}" ${o>=e.hints.length?"disabled":""}>Подсказка</button>
      </div>
      ${g}
      ${h}
      <div class="u-mt-18">${H}</div>
    </div>`}function is(){if(!w)return"";let t=B[w.lessonId],s=ut[t.nodeId]||[],e=s.indexOf(w.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${S.check} «${t.title}» — готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${S.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${A[t.nodeId].title}»</a>
      </div>
    </div>`}function ns(){if(!w)return"";let t=B[w.lessonId];if(X.lessonId!==w.lessonId){let C=v.lessonDrafts&&v.lessonDrafts[w.lessonId]||{};me({lessonId:w.lessonId,stepIdx:typeof C.stepIdx=="number"?C.stepIdx:0,chunkIdx:typeof C.chunkIdx=="number"?C.chunkIdx:0,fullMode:!!C.fullMode})}let s=Re(t.theory,t.title),e=Math.min(X.stepIdx,Math.max(0,s.length-1)),i=s[e],l=s.map((C,N)=>`<button class="microstep-dot ${N===e?"active":N<e?"done":""}" data-lstep-jump="${N}" title="${T(C.title)}"></button>`).join(""),o=Be(i.html),n=o.length,a=Math.min(X.chunkIdx||0,Math.max(0,n-1)),c=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,n))/Math.max(1,s.length)*100))),p='<div class="scroll-feed" id="lesson-theory-text">'+o.slice(0,a+1).map((C,N)=>`<div class="feed-chunk ${N<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${N}">${C}</div>`).join("")+"</div>",f=a+1<n,h=a>0||e>0,u=`<button type="button" class="btn btn-ghost c-lesson-back-btn${h?" is-visible":""}" data-chunk-prev="lesson" ${h?"":'disabled aria-hidden="true"'}>← Назад</button>`,m="";f?m='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?m=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:m=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${S.arrowRight}</button>`;let g=e+1>=s.length&&!f,x=J(1),y=x.skills.filter(C=>D(C.id)<100).length,d=v&&v.streak?v.streak:1,$=Math.min(6,Math.max(1,d%6||6)),M=g?`
    <div class="sprint-finish-card u-mt-12">
      <div class="sprint-finish-orb">👑</div>
      <h3 class="u-mb-6">Минус 1 тема до скрининга!</h3>
      <div class="daily-activity-strip">
        <div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${$} / 6</span>
        </div>
        <div class="daily-week-segments">
          ${[1,2,3,4,5,6].map(C=>`<div class="day-seg ${C<=$?"done":""}"></div>`).join("")}
        </div>
      </div>
      <div class="stats-grid-2x2">
        <div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div>
          <div class="stat-val">+10°C</div>
        </div>
        <div class="stat-card emerald">
          <div class="stat-head">ДО СКРИНИНГА</div>
          <div class="stat-val">${y} ${Ut(y)} (-1)</div>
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
          <span>🎯 Готовность: ${x.pct}% ➔ ${Math.min(100,x.pct+2)}%</span>
          <span class="lsn-moss-text">⏳ Осталось ${y} ${Ut(y)}!</span>
        </div>
        <div class="cd-bar cd-bar-track">${R("cd-fill cd-bar-fill",Math.max(8,Math.min(100,x.pct+2)))}</div>
      </div>
    </div>`:"",P=`
    <div class="floating-step-nav lsn-foot-bar">
      ${u}
      <div class="lsn-mid-cluster">
        ${m}
      </div>
    </div>`,H=`
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${T(A[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${l}</div>
        <span class="meta lsn-badge-nowrap">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>
      ${ee()}
      <h1 class="lsn-sub-title">${t.title}</h1>
      <div class="lsn-head-row">
        <button class="link-quiet" data-lstep-toggle-full>${X.fullMode?"По шагам":"Показать весь текст"}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${S.arrowRight}</button>
      </div>
    </details>`,q=X.fullMode?`${H}<div class="microstep-card"><div class="lesson-theory">${Ae(t.theory)}</div></div>`:`<div class="card interactive-step-card lsn-card-flex">
        <div class="u-flex-1">${p}</div>
        ${P}
      </div>
      ${M}${H}`;return`
    <div class="container">
      <div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${T(A[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap">
          <div class="sprint-progress-meta">
            <span>${T(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>
          ${Qe(c)}
        </div>
        <span class="sprint-xp-pill">🔥 +10°C</span>
      </div>
      <div id="theory-audio-bar" class="theory-audio-bar ${v.audioBarOpen?"u-is-flex":"u-is-hidden"}">
        <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
        <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
        <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
        <span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
      </div>
      ${q}
    </div>`}function Qe(t){return`<div class="sprint-progress-track">${R("sprint-progress-fill",t)}</div>`}function se(t,s,e,i){return`
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${T(A[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap">
        <div class="sprint-progress-meta">
          <span>${T(t.title)}</span>
          <span>${s}</span>
        </div>
        ${Qe(e)}
      </div>
      ${i?`<span class="sprint-xp-pill">${i}</span>`:""}
    </div>
    <div id="theory-audio-bar" class="theory-audio-bar ${v.audioBarOpen?"u-is-flex":"u-is-hidden"}">
      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
      <span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
    </div>`}function os(){if(!w)return"";let t=B[w.lessonId],s=t.checks||[],e=w.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},l=w.checkAnswers&&typeof w.checkAnswers[e]=="number"?w.checkAnswers[e]:void 0,o=!!w.checkRevealed,n=l===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),c=se(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),p=i.chips||i.options.length<=6&&i.options.every(g=>g.length<=22&&!g.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),f="";if(p){let g=l!==void 0?i.options[l]:null,x=l!==void 0?o?n?"filled selected-correct":"filled selected-wrong":"filled":"empty",y=g?T(g):"[ ? ]",d=T(i.q);d.includes("`")&&(d=d.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let $=i.options.map(function(M,P){let H="tap-chip";return o?P===i.correct?H+=" selected-correct":P===l&&(H+=" selected-wrong"):P===l&&(H+=" selected"),`<button type="button" class="${H}" data-lesson-check="${P}" ${o?"disabled":""}>${T(M)}</button>`}).join("");f=`
      <div class="tap-chip-card">
        <p class="lsn-body-lead">${d}</p>
        <div class="tap-code-slot-container">
          <span class="lsn-soft-sm">Подстановка: </span>
          <span class="tap-code-slot ${x}">${y}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${$}</div>
      </div>`}else{let g=i.options.map(function(x,y){let d="quiz-opt";return o?y===i.correct?d+=" quiz-opt--correct":y===l&&(d+=" quiz-opt--wrong"):y===l&&(d+=" quiz-opt--selected"),`<button class="${d}" data-lesson-check="${y}" ${o?"disabled":""}>${E(x)}</button>`}).join("");f=`
      <h2 class="u-mb-16">${E(i.q)}</h2>
      <div class="u-stack u-gap-9">${g}</div>`}let h=e+1>=s.length,u=h?"practice":"next-check",m=o?`
    <div class="academy-bottom-sheet lesson-drawer ${n?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${n?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${n?"✓ Верно":"Разбор"}</span>
      </div>
      <div class="bs-explain-text">${E(i.explain)}</div>
      <button class="${n?"btn-tactile-emerald btn-action-emerald":"btn-tactile-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${u}">
        ${n?"ПРОДОЛЖИТЬ ➔":h?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button>
    </div>`:"";return`
    <div class="container ${o?"u-pb-200":"u-pb-32"}">
      ${c}
      ${ee()}
      <div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>
      ${f}
      ${m}
    </div>`}function ct(t){if(!w)return"";let s=B[w.lessonId],e=Qt(s),i=Math.max(0,e.indexOf(t)),l=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),n=se(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",l,""),a=as(t).replace('<div class="container">',`<div class="container">
      `+n);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(c,p){let f=p.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(Ct("lesson-code",f,200))}),a}function ls(){if(!w)return"";let t=B[w.lessonId],s=se(t,"Завершено",100,"✨ Готово"),e=v&&v.streak?v.streak:1,i=Math.min(6,Math.max(1,e%6||6)),l=`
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
    </div>`;return is().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+l)}function pt(){let t=new Date;return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}function Dt(t,s){if(!t)return!1;L();let e=s||pt();if(D(t.id)<100&&Array.isArray(v.diagnosticGaps)&&v.diagnosticGaps.includes(t.id))return!0;let l=$e(t);if(l.length>0&&v.cardSrs&&typeof v.cardSrs=="object"){let n=Object.keys(v.cardSrs);for(let a=0;a<l.length;a++){let c=l[a]+":";for(let p=0;p<n.length;p++)if(n[p].indexOf(c)===0){let f=v.cardSrs[n[p]];if(f&&(Number(f.lastGrade)===1||f.dueDate&&String(f.dueDate)<=e))return!0}}}let o=Array.isArray(t.kIds)?t.kIds:[];if(o.length>0)for(let n=0;n<o.length;n++){let a=De(o[n]);if(a&&a.isDue)return!0}return!1}function dt(t,s){let e=D(t.id);return Dt(t,s)?"srs":e>=100?"mastered":e>0?"inprogress":"ahead"}function ae(t){return String(t||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").trim()}function Ht(t){let s=ce;if(s[t])return s[t].title;let e=Q[t];return e?String(e.shortTitle||e.title||"").replace(/^[^\wА-Яа-яЁё]+\s*/,"").replace(/^Модуль\s+\d+\s*[·•:-]\s*/i,"").trim():"Направление"}function Ye(t){let s=ke(t.id);return"#"+(t.routePrefix||s&&s.routePrefix||"/python")+"/skill/"+t.id}function Pt(){let t=pt();return V==="echelons"?et().map(i=>{let l=J(i.id),o=l&&l.skills||[],n=o.filter(p=>D(p.id)>=100).length,a=o.filter(p=>Dt(p,t)).length,c=o.length>0?Math.round(o.reduce((p,f)=>p+D(f.id),0)/o.length):0;return{key:i.id,title:i.shortTitle||i.title,skills:o,total:o.length,mastered:n,srsCount:a,pct:c}}):["hr","python","web","backend","databases","algorithms","architecture","infra"].filter(e=>Q[e]&&Array.isArray(Q[e].skills)&&Q[e].skills.length>0).map(e=>{let i=Q[e].skills,l=i.filter(a=>D(a.id)>=100).length,o=i.filter(a=>Dt(a,t)).length,n=Math.round(i.reduce((a,c)=>a+D(c.id),0)/(i.length||1));return{key:e,title:Ht(e),skills:i,total:i.length,mastered:l,srsCount:o,pct:n}})}function ie(t,s,e){return t.length?re(t.map(i=>{let l=D(i.id),o=Dt(i,e),n=o?"srs":l>=100?"mastered":l>0?"inprogress":"ahead",a=n==="mastered"?" mx-skill-disc--done":n==="srs"?" mx-skill-disc--warn":n==="inprogress"?" mx-skill-disc--active":"",c=n==="mastered"?"✓":n==="srs"?"!":n==="inprogress"?"●":"○",p=n==="inprogress"?" mx-skill-link--active":"",f=ae(i.title),h=Ht(i.trackKey),u=Ye(i);return r`
      <a href="${u}" class="mx-skill-link${p}">
        <span class="mx-skill-link__left">
          <span class="mx-skill-disc${a}" aria-hidden="true">${c}</span>
          <span class="mx-skill-link__titles">
            <span class="mx-skill-link__name">${f}</span>
            ${s?r`<span class="mx-skill-link__domain">${h}</span>`:""}
          </span>
        </span>
        <span class="mx-skill-link__right">
          ${o?r`<span class="mx-srs-mini">SRS</span>`:""}
          <span class="mx-skill-link__pct">${l}%</span>
          <span class="mx-skill-link__go" aria-hidden="true"></span>
        </span>
      </a>`})):r`<div class="mx-empty-state">По выбранному фильтру или запросу навыки не найдены.</div>`}function ne(t){let s=pt(),e=bt.trim().toLowerCase(),i=e.length>0,l=Mt(),o=t.find(f=>String(f.key)===String(it))||t[0],n=i?l:o?o.skills:l,a=i?n.filter(f=>{let h=ae(f.title).toLowerCase(),u=Ht(f.trackKey).toLowerCase(),m=String(f.practiceDesc||"").toLowerCase();return h.indexOf(e)!==-1||u.indexOf(e)!==-1||m.indexOf(e)!==-1}):n,c={all:a.length,inprogress:0,srs:0,mastered:0,ahead:0};a.forEach(f=>{let h=dt(f,s);c[h]++});let p=a.filter(f=>Z==="all"?!0:dt(f,s)===Z);return{activeGroup:o,isGlobalSearch:i,counts:c,filtered:p,todayKey:s}}function oe(){let t=Pt(),s=ne(t),e=document.getElementById("mx-focus-title"),i=document.getElementById("mx-focus-sub"),l=document.getElementById("mx-skills-container"),o=document.getElementById("mx-filter-tablist");e&&(e.textContent=s.isGlobalSearch?"Результаты поиска по всем направлениям":s.activeGroup?s.activeGroup.title:"Навыки"),i&&(i.textContent=s.isGlobalSearch?`Найдено навыков: ${s.filtered.length}`:`Показано ${s.filtered.length} из ${s.counts.all} навыков`),o&&o.querySelectorAll("[data-mx-filter]").forEach(n=>{let a=n.getAttribute("data-mx-filter");n.setAttribute("aria-selected",String(a===Z));let c=n.querySelector(".mx-tab__cnt");c&&s.counts[a]!==void 0&&(c.textContent=String(s.counts[a]))}),l&&Et(l,ie(s.filtered,s.isGlobalSearch,s.todayKey))}function We(t,s,e){let i=function(o){let n=D(o.id),a=dt(o,e),c=ae(o.title),p=Ht(o.trackKey),f=Ye(o);return r`<a href="${f}" class="mx-heat-tile mx-heat-tile--${a}" title="${c} · ${n}%" aria-label="${c} (${n}%)" data-ui-heat-title="${c}" data-ui-heat-dom="${p}" data-ui-heat-pct="${n}"></a>`};return r`<div class="mx-heat-grid" role="list" aria-label="Тепловая карта навыков">${(j==="all"?t:s||t).map(i)}</div>`}function cs(t,s,e){let i=document.getElementById("mx-heat-preview");i&&Et(i,r`<span class="u-fw-600 u-ink">${t}</span><span class="mx-num u-muted u-shrink-0">${s} · ${e}%</span>`)}function ds(t){ue(t==="domains"||t==="echelons"?t:"all"),ot(j==="echelons"?"echelons":"domains"),Y()}function ps(t){nt(t||"python"),V==="echelons"&&jt[String(t)]?ot("echelons"):Q[String(t)]?ot("domains"):jt[String(t)]&&ot("echelons"),vt(""),(location.hash.startsWith("#/map")||location.hash.startsWith("#/matrix")||location.hash.startsWith("#/skills"))&&Y()}function us(t){Rt(t||"all"),oe()}function ms(t){vt(String(t||"")),oe()}function hs(){Rt("srs"),vt("");let t=document.getElementById("mx-search-input");t&&(t.value="");let s=Pt(),e=s.find(i=>String(i.key)===String(it));if(!e||!e.srsCount){let i=s.find(l=>l.srsCount>0);if(i){nt(i.key),Y(),setTimeout(()=>{document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})},40);return}}oe(),document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})}function bs(){return r`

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

    </div>`}function vs(t,s,e){let i=Xt(t),l=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,o=l+k.queue.length,n=_t("practice",0,0,{current:l,total:o,remaining:k.queue.length}),a=Nt();return r`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${n}
      ${Zt({task:t,editorId:"prac-review-editor",codeDraft:k.codeDraft,runStatus:k.runStatus,runOutput:k.runOutput,socraticHints:i,hintLevel:k.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:k.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:k.idx+1<k.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:k.drawerTab||"tests",drawerCollapsed:k.drawerCollapsed,accSliceOpen:!!k.accSliceOpen,accSocratesOpen:!!k.accSocratesOpen,failedAttempts:k.failedAttempts||0,lastSrsResult:k.lastSrsResult||null})}
    </div>
  `}function fs(t,s){let e=s.dailyLimit>0?r`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?Wt("all").availableToday:0,l=Ee("practice"),o="",n="";i>0?(o=r`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,n=r`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):l?(o=r`<a href="${l.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${l.nextLabel}</a>`,n=r`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(o=r`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,n=r`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",c=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",p=_t("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return r`
    <div class="prac-review-wrap">
      ${p}
      <div class="prac-review-card">
        <div class="prac-review-spark" aria-hidden="true">✨</div>
        <h2 class="prac-review-card-h2">${a}</h2>
        <p class="prac-review-card-p">${c}</p>
        <div class="prac-review-pills">
          ${s.reviewedToday>0?r`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:r`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?r`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}
        </div>
        ${o}
        <div class="srs-today-zen-links">${n}</div>
      </div>
    </div>
  `}function gs(){if(L(),!W.ideTasksReady){k._tasksLoadingTriggered||(k._tasksLoadingTriggered=!0,he().then(()=>{k._tasksLoadingTriggered=!1,W.srsDailyMemo=null,Oe(),Y()}).catch(()=>{k._tasksLoadingTriggered=!1}));let o=_t("practice",0,0,{current:0,total:0,remaining:0});return r`
      <div class="prac-review-wrap">
        ${o}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `}let t=k.domain||"all",s=Wt(t),e=k.active&&k.queue?k.queue[k.idx]:null,i=!!(e&&Bt.zenSurrenderedTasks&&Bt.zenSurrenderedTasks[String(e.id)]),l=!!(k.active&&(k.runStatus==="pass"||i)&&k._activeDomain===t&&e);if(!l){let o=Tt(t,!1);if(o.length>0){let n=k.active&&k.queue?k.queue[k.idx]:null;(!k.active||k._activeDomain!==t||!n||!o.some(c=>c&&c.id===n.id))&&qe(o,0,t)}else k.active=!1,k.queue=[],k.idx=0,k._activeDomain=t}if(k.active&&k.queue.length>0){let o=k.queue[k.idx];if(o)return vs(o,s,l)}return fs(t,s)}function $s(t,s,e,i){let l=s.length>0?Math.max(0,s.findIndex(p=>p.id===t.id)):0,o=Xt(t),n=r`
    <div class="prac-inline-swiper prh-inline-gap">
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${_("disabled",s.length<=1)} title="Предыдущая задача">‹</button>
      <span class="prh-label-xs">${s.length>0?`${l+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${_("disabled",s.length<=1)} title="Следующая задача">›</button>
    </div>`,a=r`<button type="button" class="btn btn-ghost prh-chip-sm" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,c=Zt({task:t,editorId:"prac-code-editor",codeDraft:b.codeDraft,runStatus:b.runStatus,runOutput:b.runOutput,socraticHints:o,hintLevel:b.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:b.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:l+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:n,backBtnHTML:a,drawerTab:b.drawerTab||"tests",drawerCollapsed:b.drawerCollapsed,failedAttempts:b.failedAttempts||0,lastSrsResult:b.lastSrsResult||null,accSliceOpen:!!b.accSliceOpen,accSocratesOpen:!!b.accSocratesOpen});return r`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap prh-container-max">
      <div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10">
          <button type="button" class="btn btn-ghost prh-btn-bold" data-prac-back-catalog>← Каталог задач (${i} / ${G.length} решено)</button>
          <span class="prh-muted-text">Zen IDE тренажёр</span>
        </div>
      </div>
      ${c}
    </div>`}function xs(t,s){let e=et(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=z(t);i=`${a.icon} Эшелон ${a.tier}`}let l="🌐 Все модули";b.catFilter==="python"?l="🐍 Python":b.catFilter==="backend"&&(l="⚙️ Backend");let o=b.tierFilter!=="all"?b.tierFilter.replace("Уровень ","Ур. "):"Все уровни",n="Все статусы";return b.statusFilter==="unsolved"?n="⏳ Не решено":b.statusFilter==="solved"&&(n="✓ Решено"),r`
    <div class="prac-chips-bar prac-quick-chips">
      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${b.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${_("selected",t==="all")}>🎯 Все 4 эшелона (${G.length})</option>
          ${e.map(a=>r`<option value="${a.id}"${_("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
          <option value="gaps"${_("selected",t==="gaps")}>🎯 Пробелы диагностики</option>
        </select>
        <span class="prac-chip-display">${i} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--cat ${b.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all"${_("selected",b.catFilter==="all")}>🌐 Все модули (401)</option>
          <option value="python"${_("selected",b.catFilter==="python")}>🐍 Python Core 1.1–1.9</option>
          <option value="backend"${_("selected",b.catFilter==="backend")}>⚙️ Backend, SQL, FastAPI, Docker</option>
        </select>
        <span class="prac-chip-display">${l} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${b.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${_("selected",b.tierFilter==="all")}>Все уровни (🥚..👑)</option>
          ${s.map(a=>r`<option value="${a}"${_("selected",b.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
        </select>
        <span class="prac-chip-display">${o} ▾</span>
      </label>
      <button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${b.searchOpen||b.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button>
      <label class="prac-chip-select-pill prac-chip prac-chip--status ${b.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all"${_("selected",b.statusFilter==="all")}>Все статусы</option>
          <option value="unsolved"${_("selected",b.statusFilter==="unsolved")}>⏳ Не решённые</option>
          <option value="solved"${_("selected",b.statusFilter==="solved")}>✓ Решённые</option>
        </select>
        <span class="prac-chip-display">${n} ▾</span>
      </label>
    </div>`}function ks(){let t=Nt(),s=ve(t);!b.codeDraft&&ft[b.taskId]&&(b.codeDraft=Ft(b.taskId,ft[b.taskId].initialCode));let e=new Set;(v.diagnosticGaps||[]).forEach(h=>{{let u=lt[h];u&&(u.taskIds||[]).forEach(m=>{e.add(m)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],l=b.echelonFilter!=="all"&&b.echelonFilter!=="gaps"?wt(b.echelonFilter):b.echelonFilter,o=G.filter(h=>{if(l==="gaps"){if(e.size>0&&!e.has(h.id)||e.size===0&&Yt(h.id)!=="start")return!1}else if(l!=="all"&&Yt(h.id)!==l)return!1;if(b.tierFilter!=="all"&&h.tier!==b.tierFilter)return!1;let u=h.id>=240&&h.id<=381||String(h.topic).includes("Python Core");if(b.catFilter==="python"&&!u||b.catFilter==="backend"&&u||b.statusFilter==="solved"&&t[h.id]!=="solved"||b.statusFilter==="unsolved"&&t[h.id]==="solved")return!1;if(b.search){let m=b.search.toLowerCase();if(!String(h.id).includes(m)&&!h.title.toLowerCase().includes(m)&&!String(h.topic||"").toLowerCase().includes(m))return!1}return!0}),n=o.find(h=>h.id===b.taskId),a=n||o[0]||ft[b.taskId]||G[0];if(!n&&o.length>0&&a&&a.id!==b.taskId&&(b.taskId=a.id,b.codeDraft=Ft(a.id,a.initialCode),b.hintLevel=0,b.runStatus=null,b.runOutput="",_e()),b.viewMode==="ide")return $s(a,o,t,s);let c=xs(l,i),p=b.searchOpen||b.search?r`
    <div class="prac-search-bar-row">
      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${b.search}">
      ${b.search?r`<button type="button" class="btn btn-ghost prh-btn-xs" data-clear-prac-search>✕ Очистить</button>`:""}
    </div>`:"",f=o.map(h=>{let u=t[h.id]==="solved",m=Ie(h.id);return r`
      <div class="panel prac-task-card c-prac-card ${u?"is-solved":""}" data-open-prac-task="${h.id}">
        <div>
          <div class="prh-card-head">
            <span class="badge prh-amber-pill">${h.tier}</span>
            ${u?r`<span class="state-tag state-tag--mastered prh-tag-inline">${S.checkSm}<span>Решено</span></span>`:r`<span class="u-fs-72 u-muted">Эшелон ${m}</span>`}
          </div>
          <div class="prh-card-title">#${h.id} ${h.title}</div>
          <div class="prh-card-sub">${h.topic||""}</div>
        </div>
        <div class="prh-card-foot">
          <span class="prh-emerald-text">Решать в Zen IDE ➔</span>
        </div>
      </div>
    `});return r`
    <div class="container">
      <div class="prac-hero-header">
        <div>
          <div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(G)?G.length:404} задачи · 7 уровней (🥚 → 👑)</div>
          <h1>💻 Банк задач (${s} / ${G.length} решено)</h1>
        </div>
      </div>
      ${c}
      ${p}
      <div class="prac-catalog-grid prh-cards-grid">
        ${f.length>0?f:r`<div class="panel prh-empty-cell">Задачи по заданным фильтрам не найдены.</div>`}
      </div>
    </div>`}function ys(t,s,e){let{totalMastered:i,totalSrs:l,totalInProg:o,totalAhead:n,totalPct:a,wEm:c,wRb:p,wAm:f,wGr:h}=s;return r`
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
            ${l>0?r`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${l}</b> освежить</button>`:""}
          </div>
        </div>
      </div>
      <div class="mx-seg-bar" aria-label="Шкала распределения уровней">
        ${[["em",c],["rb",p],["am",f],["gr",h]].map(([u,m])=>R(`mx-seg-bar__p mx-seg-bar__p--${u}`,Number(m)))}
      </div>
      <div class="mx-heat-wrap">
        <div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты">
            <button type="button" class="mx-seg__btn ${j==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button>
            <button type="button" class="mx-seg__btn ${j==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button>
            <button type="button" class="mx-seg__btn ${j==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button>
          </div>
        </div>
        <div id="mx-heat-body">${e}</div>
        <div class="mx-heat-preview" id="mx-heat-preview">
          <span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div>
      </div>
    </section>
  `}function Ss(){L();let t=pt(),s=Mt(),e=Pt();if(!e.some(d=>String(d.key)===String(it))){let d=V==="domains"&&e.some($=>$.key==="python")?"python":e[0]&&e[0].key;d&&nt(d)}let i=0,l=0,o=0,n=0,a=0;s.forEach(d=>{{a+=D(d.id);let $=dt(d,t);$==="srs"?l++:$==="mastered"?i++:$==="inprogress"?o++:n++}});let c=s.length||1,p=(i/c*100).toFixed(1),f=(l/c*100).toFixed(1),h=(o/c*100).toFixed(1),u={totalMastered:i,totalSrs:l,totalInProg:o,totalAhead:n,totalPct:Math.round(a/c),wEm:p,wRb:f,wAm:h,wGr:Math.max(0,100-Number(p)-Number(f)-Number(h)).toFixed(1)},m=ne(e),g=We(s,m.activeGroup?m.activeGroup.skills:s,t),x=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],y="mx-domains-grid"+(V==="echelons"?" mx-domains-grid--echelons":"");return r`
    <div class="mx-page">
      ${ys(s,u,g)}
      <section aria-label="Направления и эшелоны">
        <div class="${y}">
          ${e.map(d=>{let $=String(d.key)===String(m.activeGroup&&m.activeGroup.key);return r`
              <button type="button" class="mx-crystal mx-domain-card ${$?"is-active":""}" data-ui-track="${d.key}">
                <div class="mx-domain-card__head">
                  <div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${d.title}</span>
                    <span class="mx-domain-card__pct ${d.pct>=75?"is-strong":""}">${d.pct}%</span>
                  </div>
                  <div class="mx-domain-card__meta">
                    <span class="mx-meta-full"><b class="mx-num">${d.mastered}</b> из <b class="mx-num">${d.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${d.mastered}</b> / <b class="mx-num">${d.total}</b></span>
                    ${d.srsCount>0?r`<span class="mx-srs-mini">SRS · ${d.srsCount}</span>`:""}
                  </div>
                </div>
                ${Vt(d.pct)}
              </button>`})}
        </div>
      </section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков">
        <div class="mx-skills-head">
          <div class="mx-skills-head__top">
            <div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${m.isGlobalSearch?"Результаты поиска по всем направлениям":m.activeGroup?m.activeGroup.title:""}</h2>
              <p class="mx-skills-head__sub" id="mx-focus-sub">${m.isGlobalSearch?"Найдено навыков: "+m.filtered.length:"Показано "+m.filtered.length+" из "+m.counts.all+" навыков"}</p>
            </div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="mx-search-input" type="search" class="mx-search-input" value="${bt}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label>
          </div>
          <div class="mx-controls-bar">
            <div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${x.map(d=>r`
                <button type="button" class="mx-tab" role="tab" aria-selected="${Z===d.id}" data-mx-filter="${d.id}" data-ui-mx-filter="${d.id}">
                  <span>${d.label}</span>
                  <span class="mx-tab__cnt">${m.counts[d.id]}</span>
                </button>
              `)}
            </div>
          </div>
        </div>
        <div class="mx-skill-list" id="mx-skills-container">
          ${ie(m.filtered,m.isGlobalSearch,m.todayKey)}
        </div>
      </section>
    </div>
  `}function Ve(t,s=""){if(t==="diag")return It();let e=A[t];if(!e)return r`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=zt(e),l=At[e.stage].title,o="";i==="mastered"?o=r`<span class="state-tag state-tag--mastered">${S.check} Пройдено</span>`:i==="available"?o=r`<span class="state-tag state-tag--available">${S.dot} Можно начинать</span>`:o=r`<span class="state-tag state-tag--locked">${S.lock} Пока закрыто</span>`;let n="";if(i==="locked"){let g=Se(e).map(x=>r`<a href="#/topic/${x}" class="prereq-pill">${A[x].title}</a>`);n=r`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${g}</div></div>`}let a=ut[e.id]||[],c=i==="mastered"&&!v.mastered.includes(e.id),p="";i!=="locked"&&(i==="mastered"&&c?p=r`<div class="mastery-box"><p class="meta">${S.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?p=r`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:p=r`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let f=a.length>0,h=a.filter(function(g){return v.completedLessons.includes(g)}).length,u=e.outline.map(function(g){if(typeof g=="string")return r`<li>${S.bullet}<span>${g} <span class="meta">— скоро</span></span></li>`;let x=v.completedLessons.includes(g.lessonId);return r`<li><a href="#/lesson/${g.lessonId}">${x?S.check:S.dot}<span>${g.title}${x?r` <span class="meta">— пройдено</span>`:""}</span></a></li>`}),m;if(f){let g=e.outline.length-a.length;m=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${h} из ${a.length}.`+(g>0?" Остальное появится в одной из ближайших сессий.":"")}else m="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return r`

    <div class="container">

      <a href="#/map" class="back-link">${S.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${l} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

      <h1 class="u-mb-12">${e.title}</h1>

      ${o}

      <p>${e.summary}</p>

      <h3 class="skm-section-gap">Что внутри</h3>

      <ul class="outline-list">

        ${u}

      </ul>

      ${n}

      <div class="notice u-mt-16">${m}</div>

      ${p}

      ${s}

    </div>`}function ws(t){if(t==="diag")return It();let e=we[t]||[];if(!e.length)return Ve(t);let i=e.map(o=>{let n=ge[o];if(!n)return"";let a=xt(o),c=Ce(o),p=Kt[c]||Kt[2],f=n.skills.reduce((m,g)=>m+D(g.id),0),h=n.skills.length*100,u=n.skills[0];return r`

      <div class="panel skm-card-body">

        <div>

          <div class="skm-card-head">

            <span class="echelon-badge ${p.badgeClass}">${p.shortLabel}</span>

            <span class="meta">${f}/${h} MP</span>

          </div>

          <div class="skm-card-title">Урок ${n.id} · ${K(n.id,n.title)}</div>

          <div class="meta skm-text-sm">Навыков: ${n.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div class="skm-chips-wrap">

          ${u?r`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${u.id}">Открыть урок ${n.id}</button>`:""}

          <a href="#${a.routePrefix}/unittest/${n.id}" class="btn btn-ghost u-btn-xs">Unit Test ${n.id}</a>

        </div>

      </div>`}),l=r`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div class="skm-cards-grid">

        ${i}

      </div>

    </div>`;return Ve(t,l)}function Ms(t){let s=z(t==="all"?st():t),e=z(st());return r`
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
          <div class="path-echelon-cards-list">${I(te(t))}</div>
        </div>
      </div>
    </div>`}function Ts(t,s,e,i,l,o,n){let a=`
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${l.map(c=>`<button type="button" role="tab" aria-selected="${t===c.id?"true":"false"}" class="pro-echelon-tab-btn ${t===c.id?"is-active":""}" data-select-echelon="${c.id}" title="${T(c.title)}">Эшелон ${c.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${Ot.snake}<span>Змейка</span></button>
    </div>`;if(!n){let c=o.filter(tt).length,p=o.length>0?Math.round(c/o.length*100):0;return`
      <div class="pro-hero-card">
        <div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span class="pp-badge-sub" aria-hidden="true">▾</span>
          </button>
          <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${Ot.snake}<span>Змейка</span></button>
        </div>
        ${a}
        <div class="pro-hero-card-head">
          <div class="pro-hero-card-left">
            <div class="pro-hero-title-row">
              <h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":T(e.title)}</h1>
            </div>
          </div>
        </div>
        ${Jt(p,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}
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
            Поздравляем! Вы закрыли все ${o.length} уроков и задачи Zen IDE этапа «${T(e.title)}».
          </p>
          <div class="pro-hero-meta-badges pp-meta-row">
            <span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div>
        </div>
      </div>
      <div class="c-pro-done-foot">
        <button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${i.id}">
          <span>${i.icon} Открыть ${T(`Эшелон ${i.tier}`)}</span>
        </button>
      </div>
      ${Jt(100,"Прогресс эшелона")}
    </div>`}function _s(t,s,e){let i=tt(t),l=s.findIndex(u=>u.id===t.id)===e,o=[];(t.skills||[]).forEach(u=>{let m=String(u.title||"").match(/\(([^)]+)\)/);if(m&&m[1])m[1].split(",").forEach(g=>{let x=g.trim();x&&x.length<24&&!o.includes(x)&&o.push(x)});else{let g=String(u.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();g&&g.length<20&&!o.includes(g)&&o.push(g)}});let n=yt(t),a=Array.isArray(t.skills)?t.skills:[],c=[],p=!1;a.forEach(u=>{let m=String(u.title||u.name||u.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),g=m.match(/^(.*?)\s*\((.*?)\)$/),x=g&&g[1].trim()?g[1].trim():m,y=kt(u.id),d=!!(y.fullyCompleted||y.allMaterialsDone),$=l&&!d&&!p;$&&(p=!0);let M="";y.fullyCompleted?M="сдан":y.allMaterialsDone?M="готово":y.doneMaterials>0&&y.mp>0&&(M=`${y.mp}%`),c.push({title:x||"Тема",status:M,state:d?"done":$?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${u.id}"`})}),a.length>0&&c.push({title:"Рубежный зачёт",status:n.isUnitTestPassed?"сдан":"",state:n.isUnitTestPassed?"done":l&&n.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let f="",h="";return n.fullyCompleted?f="100%":n.unitPct>0&&(f=`${n.unitPct}%`,h=n.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:K(t.id,t.title),subtitleHTML:o.length?T(o.slice(0,4).join(", ")):"",chipText:f,chipTitle:h,isDone:i,isActive:l,hasPartial:!n.fullyCompleted&&n.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:c.length>=2?c:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function Ls(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){W.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(l=>{l.forEach(o=>{e.style.display=o.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),W.proBeaconObs=i}}catch(s){le("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function Cs(){let t=He().length,s=Pe().length,e=Tt("all",!1).length,i=t+s+e;if(i<=0)return"";let l=[];return t>0&&l.push(`${t} ${$t(t,"карточка","карточки","карточек")}`),s>0&&l.push(`${s} ${$t(s,"конспект","конспекта","конспектов")}`),e>0&&l.push(`${e} ${$t(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div>
        <div class="ti-bento-srs__sub">${l.join(" · ")}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta pp-link-plain">Повторить</a>
      </div>
    </section>`}function Is(t){t=t||{},L();let s=t.echelon!==void 0?t.echelon:v&&v.selectedEchelon||st(),e=s==="all"?"all":wt(s),{units:i,chapters:l}=Me(e,rt);if(l.forEach(($,M)=>{$.displayNum=M+1}),!i||i.length===0)return Ms(e);let o=i.findIndex($=>!tt($));o===-1&&(o=Math.max(0,i.length-1));let n=i[o]||i[0]||rt[0],a=l.find($=>$.units.some(M=>M.id===n.id))||l[0]||{num:1,chapterNum:1,title:"Python Core",units:i},c=e==="all"?n.tier||St("start"):St(e),p=z(e==="all"?st():e),f=J(e==="all"?st():e),h=f.pct>=100||i.length>0&&i.every(tt);h&&e!=="all"&&setTimeout(()=>{L(),v.celebratedEchelons=v.celebratedEchelons||{},v.celebratedEchelons[e]||(v.celebratedEchelons[e]=!0,gt(v),ze())},150);let u=et(),m=u.map($=>$.id),g=e==="all"?m.length-1:m.indexOf(e),x=z(g>=0&&g+1<m.length?m[g+1]:m[0]||"all"),y=Ts(e,c,p,x,u,i,h),d=Ne(l.map($=>{let M=$.units.filter(tt).length,P=$.units.length,H=P>0&&M===P;return{eyebrowLabel:`Глава ${$.displayNum||$.chapterNum||$.num}`,title:($.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:($.units||[]).slice(0,3).map(q=>K(q.id,q.title)).filter(Boolean).join(" · "),pct:H?100:Math.round(M/P*100),isDone:H,isActive:$===a,rows:$.units.map(q=>_s(q,i,o))}}));return Ls(),r`
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        ${I(y)}
        ${I(Cs())}
        ${I(d)}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${n.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${a.units.findIndex($=>$.id===n.id)+1}</span>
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
          <div class="path-echelon-cards-list">${I(te(s))}</div>
        </div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal">
          <div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${p.icon}</div>
            <h2 class="echelon-triumph-title">Эшелон ${c} · ${p.title} закрыт!</h2>
            <p class="echelon-triumph-sub">Вы полностью освоили волну «${p.title}» (${p.focus.toLowerCase()}).</p>
            <div class="echelon-triumph-metrics">
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div>
              <div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div>
            </div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${x.id}" data-ui-click="close-echelon-triumph">
              <span>${x.icon} Открыть Эшелон ${x.tier}: ${x.shortTitle} ➔</span>
            </button>
            <button type="button" class="btn-ghost pp-ghost-btn" data-ui-click="close-echelon-triumph">Остаться на этом экране</button>
          </div>
        </div>
      </div>
    </div>`}function Ds(){L();let t=typeof v.sandboxDraft=="string"&&v.sandboxDraft.length>0?v.sandboxDraft:de;return r`
    <div class="container">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          ${Ct("code-input",t,"min-height:240px;","")}
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn btn-primary" id="run-btn">${S.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`}async function Hs(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let l=i.value||"";L(),v.sandboxDraft=l,gt(v),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let o=await be({forcePyodide:/\bsqlite3\b/.test(String(l||""))}),n="";o.setStdout({batched:function(a){n+=a+`
`}}),o.setStderr({batched:function(a){n+=a+`
`}});try{o.runPython(l)}catch(a){n+=String(a)}s.textContent=n.trim()||"(программа ничего не вывела)",e.textContent="",Te(2)}catch(o){s.textContent="Не получилось загрузить Python-движок: "+String(o),e.textContent=""}t.removeAttribute("disabled")}function Ps(t,s,e,i,l){let o=U?U.answers:[],n=l.filter((y,d)=>o[d]===y.correct).length,a=l.length>0?Math.round(n/l.length*100):0,c=l.length>0&&a>=75,p=l.length-n,f=!!(U&&U.isDeltaRetest),h=e?null:rt.find(y=>y.id===s),u=h?yt(h):null,m=[];u&&!u.allMaterialsDone&&(u.remainingNotes>0&&m.push(`конспектов: ${u.remainingNotes}`),u.remainingDecks>0&&m.push(`колод карточек: ${u.remainingDecks}`),u.remainingTasks>0&&m.push(`задач: ${u.remainingTasks}`));let g=h&&h.skills?h.skills.find(y=>!kt(y.id).allMaterialsDone):null,x="Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.";if(c)if(e)x="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(u&&u.fullyCompleted)x="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let y=u?`${u.unitPct}%`:"20%",d=m.length?` Осталось закрыть: ${m.join(", ")}.`:"";x=r`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${y}</b>.${d} 100% появится после прохождения всех материалов темы.`}return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}${f?" · дельта-ретест":""}</div>
      </div>
      <div class="microstep-card">
        <h1>${c?u&&u.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1>
        <p class="ut-finish-score">Результат: <b>${n} из ${l.length}</b> (${a}%). ${x}</p>
        <div class="ut-finish-actions">
          ${!c&&p>0?r`<button type="button" class="btn btn-primary" data-ut-delta-retry="${s}">Закрыть пробелы (${p} вопр.)</button>`:c&&g?r`<a href="#${t.routePrefix}/skill/${g.id}" class="btn btn-primary">Допройти материалы темы</a>`:r`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`}function Es(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return r`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?">
      <div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div>
        <h2 class="ut-start-title">Готовы начать тест?</h2>
        <p class="ut-start-sub">${t} ${s} · порог 75%</p>
        <button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button>
        <a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${v.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${v.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button>
        <button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button>
        <p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p>
      </div>
    </div>`}function Os(t,s){let e=xt(t,s),i=t==="course",l=[],o="";if(i)o=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(d=>{l=l.concat(d.questions.slice(0,2))});else{let d=xe[t]||e.data.unitTests[t]||fe.unitTests["1.1"];o=`Рубежный зачёт: ${K(t,d.title)}`,l=d.questions}let n=e.key+":"+t;if(!U||U.stateKey!==n){L();let d=v.unitTestDrafts&&v.unitTestDrafts[n];d&&typeof d=="object"?qt({stateKey:n,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(d.idx)||0),Math.max(0,l.length-1)),answers:Array.isArray(d.answers)?d.answers.slice():[],revealed:!!d.revealed,finished:!!d.finished}):qt({stateKey:n,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let a=U;if(!a)return r``;let c=a.isDeltaRetest&&Array.isArray(a.retryIndices)&&a.retryIndices.length>0?a.retryIndices.map(d=>l[d]).filter(Boolean):l,p=(a.answers||[]).filter(d=>d!=null).length,f=!i&&(v.passedUnitTests||[]).includes(t),h=!a.finished&&!a.started&&p===0&&!f&&!v.utSkipStartModal;if(a.finished)return Ps(e,t,i,o,c);let u=c[a.idx];if(!c.length||!u)return r`
      <div class="container">
        <div class="diag-header-row">
          <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
          <div class="topic-badge">${o}</div>
        </div>
        <div class="microstep-card">
          <h1>Вопросы для этого зачёта пока не загружены</h1>
          <div class="ut-finish-actions"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div>
        </div>
      </div>`;let m=a.answers[a.idx],g=typeof a.pending=="number"?a.pending:m,x=a.revealed,y=u.options.map((d,$)=>{let M="quiz-opt";return x?$===u.correct?M+=" quiz-opt--correct":$===m&&(M+=" quiz-opt--wrong"):$===g&&(M+=" quiz-opt--pending"),r`<button type="button" class="${M}" data-ut-ans="${$}"${_("disabled",x)}>${$+1}. ${I(E(d))}</button>`});return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${S.chevronLeft} На Путь</a>
        <div class="ut-badges-row">
          ${a.isDeltaRetest?r`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>`:(v.passedUnitTests||[]).includes(t)&&!i?r`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}
          <div class="topic-badge">${o} · Вопрос ${a.idx+1} из ${c.length}</div>
        </div>
      </div>
      <div class="quiz-progress">${R("quiz-progress__bar",Math.round(a.idx/c.length*100))}</div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${I(Lt(u.q))}</h2>
        <div class="u-stack u-gap-9">${y}</div>
        <div class="ut-actions-row">
          ${a.idx>0?r`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:r`<span></span>`}
          ${x?r`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=c.length?"Завершить зачёт":"Следующий вопрос"} ${S.arrowRight}</button>`:typeof g=="number"?r`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:r`<span></span>`}
        </div>
        ${x&&v.utShowExplanations?r`<div class="notice u-mt-14">${m===u.correct?"✓ Верно! ":"✗ Обрати внимание: "}${I(E(u.explain))}</div>`:""}
      </div>
    </div>${h?Es(c.length):""}`}export{Je as closeIdeNoteModal,hs as focusMatrixSrs,cs as previewMatrixHeatTile,Hs as runSandbox,ms as searchMatrixSkills,ps as selectKhanTrack,us as setMatrixFilter,ds as setMatrixHeatMode,It as viewDiagnostic,bs as viewDocsHub,ss as viewLesson,Ss as viewMap,ks as viewPracticeHub,gs as viewPracticeReview,Is as viewProPath,Os as viewPythonUnitTest,Ds as viewSandbox,ws as viewTopic};
