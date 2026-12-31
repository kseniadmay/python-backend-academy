import{e as Nt,i as Me}from"./chunk-chunk-G2SSTEZL.js";import{a as Ce,b as Ut}from"./chunk-chunk-BRFHOSEE.js";import{d as qt,e as Ft}from"./chunk-chunk-TJLLJZT6.js";import{a as Le,b as _e}from"./chunk-chunk-TG4YPBGT.js";import{b as Ie}from"./chunk-chunk-PUAPOFXD.js";import{c as qe,d as Te,f as xt}from"./chunk-chunk-WKIY26CF.js";import{c as q,d as Rt}from"./chunk-chunk-4P7N3HIG.js";import{b as O,c as $t,i as ke,k as Se,p as we}from"./chunk-chunk-7K5QQYSD.js";import{Bb as oe,Cb as et,D as Mt,Db as Pt,Eb as le,Fb as pt,G as Lt,Hb as ut,Hd as fe,I as A,Ib as mt,J as nt,Jb as H,La as _t,Ma as se,Na as Ct,Oa as ct,Vd as ft,Wd as At,Y as ot,Z as lt,Zd as ge,_ as R,_d as $e,_e as xe,a as Vt,aa as Jt,ba as Y,cd as ue,ea as I,ed as Ot,f as K,fa as g,gc as re,ha as $,hc as Dt,ia as T,ic as ce,id as me,jb as ae,kc as Ht,kd as he,lf as gt,m as _,ma as y,n as B,nc as ht,o as D,oa as b,oc as Et,p as C,pb as ie,pc as de,qc as bt,r,rb as ne,rc as U,s as Wt,sa as G,sb as z,sd as be,t as Tt,tb as dt,tc as V,tf as ye,u as w,uc as pe,ud as Bt,va as N,vb as It,vc as W,vd as ve,w as Zt,wa as rt,wb as j,x as Xt,xa as te,ya as ee,yb as tt,yc as Z,zc as X,zd as vt}from"./chunk-chunk-DPXEHG5V.js";function Fe(){return r`
    <div class="container">
      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div>
      <h1 class="u-mb-12">Основная часть готова</h1>
      <p>Можно сразу увидеть результат. А можно пройти ещё ${lt.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button>
        <button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button>
      </div>
    </div>`}function De(){return I(),r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div>
      </div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1>
      <p>${ot.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p>
      <ul class="diag-bullet-list">
        <li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li>
        <li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li>
        <li>В конце по желанию можно открыть продвинутый блок (${lt.length} вопросов по ООП и алгоритмам).</li>
      </ul>
      <div class="panel diag-summary-card">
        <div class="diag-box-title">4 волны готовности к рынку:</div>
        <p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p>
      </div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        <button class="btn btn-primary" data-diag-start>Начать калибровку (${ot.length} вопросов)</button>
        <a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div>
    </div>`}function yt(){return I(),!$.diag&&g.diagDraft&&typeof g.diagDraft=="object"&&g.diagDraft.stage&&($.diag={stage:g.diagDraft.stage,idx:typeof g.diagDraft.idx=="number"?g.diagDraft.idx:0,coreAnswers:Array.isArray(g.diagDraft.coreAnswers)?g.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(g.diagDraft.advAnswers)?g.diagDraft.advAnswers.slice():[],revealed:!!g.diagDraft.revealed}),$.diag?$.diag.stage==="core"?Pe(ot,"Диагностика"):$.diag.stage==="offer"?Fe():$.diag.stage==="advanced"?Pe(lt,"Диагностика · продвинутый блок"):Ne():De()}function Pe(t,s){if(!$.diag)return De();let e=$.diag,i=t[e.idx],l=Math.round((e.idx+1)/t.length*100),o=e.stage==="advanced"?e.advAnswers:e.coreAnswers,n=o&&typeof o[e.idx]=="number"?o[e.idx]:void 0,a=n!=null,c=!!e.revealed,p=n===i.correct,v=i.options.map(function(x,d){let M="quiz-opt";return c?d===i.correct?M+=" quiz-opt--correct":d===n&&(M+=" quiz-opt--wrong"):d===n&&(M+=" quiz-opt--selected"),r`<button class="${M}" data-diag-answer="${d}"${C("disabled",c)}><b>${String.fromCharCode(65+d)}.</b> ${D(O(x))}</button>`}),m=n===-1,u=r`<button class="quiz-opt ${c&&m?"quiz-opt--wrong":m?"quiz-opt--selected":""} diag-dashed-box" data-diag-answer="-1"${C("disabled",c)}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,h=e.idx>0?r`<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>`:r`<span></span>`,f=a?r`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${h}
        <div class="diag-item-actions">
          ${c?"":r`<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>`}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${w.arrowRight}</button>
        </div>
      </div>`:r`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">
        ${h}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,k=c?r`
    <div class="academy-bottom-sheet ${p?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${p?"✓ Правильно! (Ответ уровня Senior)":n===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${p?"✓ Верно":"Диагностика"}</span>
      </div>
      <div class="bs-explain-text">${D(O(i.explain))}</div>
      <div class="diag-item-row">
        ${e.idx>0?r`<button class="btn btn-ghost diag-muted-pad" data-diag-prev>← Назад</button>`:""}
        <button class="${p?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button>
      </div>
    </div>`:"";return r`
    <div class="container ${c?"u-pb-200":"u-pb-32"}">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div>
      </div>
      <div class="progress-bar">${q("progress-bar__fill",l)}</div>
      <div class="panel">
        <div class="quiz-question-prompt">${D($t(i.text))}</div>
        <div>${v}${u}</div>
        ${c?"":f}
      </div>
      ${k}
    </div>`}function Ne(){let t=_e(),s=Le(),e=s.reduce(function(a,c){return a+c.score},0),i=s.reduce(function(a,c){return a+c.total},0),l=s.map(function(a){let c=a.total>0?Math.round(a.score/a.total*100):0,p;return a.perfect&&re(a.id)?p=r`<p class="meta u-moss-deep">${w.check} Подтверждено (100% без ошибок)</p>`:a.perfect?p=r`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?p=r`<p class="meta diag-danger-text">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?p=r`<p class="meta">Частичное знакомство (${c}%) — тема включена в программу с разбором пробелов.</p>`:p=r`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,r`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${c}%)</p>${p}</div>`}),o=(t.gaps||[]).slice(0,8).map(a=>{let c=tt[a];return c?r`<button class="btn btn-clay diag-mini-btn" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${c.title}</button>`:""}).filter(Boolean),n=r`
    <div class="panel diag-result-box">
      <div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div>
      <h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3>
      <p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>
      ${o.length>0?r`<div class="diag-chips-row">${o}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button>
    </div>`;return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/" class="back-link">${w.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div>
      </div>
      <h1 class="u-mb-6">Результат: ${e} из ${i} верно</h1>
      <p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p>
      <div class="node-grid">${l}</div>
      ${n}
      <div class="u-flex u-gap-10 u-mt-22 u-wrap">
        <a href="#/" class="btn btn-primary">К результатам ${w.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button>
      </div>
    </div>`}function Gt(){if(!$.lesson)return"";let t=R[$.lesson.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${w.chevronLeft} К теме «${A[t.nodeId].title}»</a>`}function Ue(t){if(R[t]){he(t);let e=$.lesson?$.lesson.stage:"theory";return e==="theory"?B(je()):e==="check"?B(Qe()):e==="practice"?B(st("practice")):e==="task"?B(st("task")):e==="practice2"?B(st("practice2")):e==="task2"?B(st("task2")):e==="debug"?B(st("debug")):B(Ke())}let s=Pt(t);return s?Ce(s.id):r`<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`}function Ge(t){if(!$.lesson)return"";let s=R[$.lesson.lessonId],e=s[t],i=e.kind==="command",l=$.lesson[t+"Code"],o=Number($.lesson[t+"HintLevel"])||0,n=$.lesson[t+"Status"],a=$.lesson[t+"Output"],c=$.lesson[t+"Message"],v={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],m="";for(let J=0;J<o;J++){let Re=J===e.hints.length-1;m+=`<div class="hint-box">${Re?"<strong>Решение:</strong>":"<strong>Подсказка "+(J+1)+":</strong>"}<pre>${_(e.hints[J])}</pre></div>`}let u=a?_(a):"",h=c?_(c):"",f="";n==="running"?f='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':n==="pass"?f=`<div class="result-box--pass">${w.check} Готово, тест пройден!${u?`

`+u:""}</div>`:n==="fail"?f=`<div class="result-box--fail">Пока не проходит: ${h}${u?`

`+u:""}</div>`:n==="error"&&(f=`<div class="result-box--fail">${u}</div>`);let k=n==="pass",x=Ot(s),d=x.indexOf(t),M=d===x.length-1,S=M?"done":x[d+1],E=`<button class="btn btn-primary" data-lesson-next="${S}" ${k?"":"disabled"}>${M?"Завершить урок":S==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${w.arrowRight}</button>`,Q=i?"data-lesson-verify-cmd":"data-lesson-verify",L=_(l||""),F=_(e.placeholder||""),Ae=i?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${F}">${L}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${L}</textarea>`;return`
    <div class="container">
      ${Gt()}
      <div class="topic-badge">Урок · ${v}</div>
      <p class="lsn-icon-lg">${e.prompt}</p>
      ${Ae}
      <div class="lsn-actions-row">
        <button class="btn btn-primary" ${Q}="${t}">${w.play} Проверить</button>
        <button class="btn btn-ghost" data-lesson-hint="${t}" ${o>=e.hints.length?"disabled":""}>Подсказка</button>
      </div>
      ${f}
      ${m}
      <div class="u-mt-18">${E}</div>
    </div>`}function ze(){if(!$.lesson)return"";let t=R[$.lesson.lessonId],s=nt[t.nodeId]||[],e=s.indexOf($.lesson.lessonId),i=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container">
      <div class="topic-badge">Урок пройден</div>
      <h1 class="u-mb-12">${w.check} «${t.title}» — готово!</h1>
      <p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
      <div class="u-flex u-gap-10 u-wrap u-mt-18">
        ${i?`<a href="#/lesson/${i}" class="btn btn-primary">Следующий урок ${w.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${A[t.nodeId].title}»</a>
      </div>
    </div>`}function je(){if(!$.lesson)return"";let t=R[$.lesson.lessonId];if(G.lessonId!==$.lesson.lessonId){let L=g.lessonDrafts?.[$.lesson.lessonId]||{};Object.assign(G,{lessonId:$.lesson.lessonId,stepIdx:typeof L.stepIdx=="number"?L.stepIdx:0,chunkIdx:typeof L.chunkIdx=="number"?L.chunkIdx:0,fullMode:!!L.fullMode})}let s=we(t.theory,t.title),e=Math.min(G.stepIdx,Math.max(0,s.length-1)),i=s[e],l=s.map((L,F)=>`<button class="microstep-dot ${F===e?"active":F<e?"done":""}" data-lstep-jump="${F}" title="${_(L.title)}"></button>`).join(""),o=Se(i.html),n=o.length,a=Math.min(G.chunkIdx||0,Math.max(0,n-1)),c=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,n))/Math.max(1,s.length)*100))),p='<div class="scroll-feed" id="lesson-theory-text">'+o.slice(0,a+1).map((L,F)=>`<div class="feed-chunk ${F<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${F}">${L}</div>`).join("")+"</div>",v=a+1<n,m=a>0||e>0,u=`<button type="button" class="btn btn-ghost c-lesson-back-btn${m?" is-visible":""}" data-chunk-prev="lesson" ${m?"":'disabled aria-hidden="true"'}>← Назад</button>`,h="";v?h='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?h=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:h=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${w.arrowRight}</button>`;let f=e+1>=s.length&&!v,k=V(1),x=k.skills.filter(L=>H(L.id)<100).length,d=g?.streak?g.streak:1,M=Math.min(6,Math.max(1,d%6||6)),S=f?`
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
          <div class="stat-val">${x} ${It(x)} (-1)</div>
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
          <span class="lsn-moss-text">⏳ Осталось ${x} ${It(x)}!</span>
        </div>
        <div class="cd-bar cd-bar-track">${q("cd-fill cd-bar-fill",Math.max(8,Math.min(100,k.pct+2)))}</div>
      </div>
    </div>`:"",P=`
    <div class="floating-step-nav lsn-foot-bar">
      ${u}
      <div class="lsn-mid-cluster">
        ${h}
      </div>
    </div>`,E=`
    <details class="cocoon-details cocoon-details--compact u-mt-12">
      <summary><span>🧭 Навигация: ${_(A[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary>
      <div class="sprint-step-header">
        <div class="microstep-dots">${l}</div>
        <span class="meta lsn-badge-nowrap">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>
      ${Gt()}
      <h1 class="lsn-sub-title">${t.title}</h1>
      <div class="lsn-head-row">
        <button class="link-quiet" data-lstep-toggle-full>${G.fullMode?"По шагам":"Показать весь текст"}</button>
        <button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${w.arrowRight}</button>
      </div>
    </details>`,Q=G.fullMode?`${E}<div class="microstep-card"><div class="lesson-theory">${ke(t.theory)}</div></div>`:`<div class="card interactive-step-card lsn-card-flex">
        <div class="u-flex-1">${p}</div>
        ${P}
      </div>
      ${S}${E}`;return`
    <div class="container">
      <div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${_(A[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap">
          <div class="sprint-progress-meta">
            <span>${_(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>
          ${He(c)}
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
    </div>`}function He(t){return`<div class="sprint-progress-track">${q("sprint-progress-fill",t)}</div>`}function zt(t,s,e,i){return`
    <div class="sprint-focus-topbar sprint-topbar">
      <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${_(A[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap">
        <div class="sprint-progress-meta">
          <span>${_(t.title)}</span>
          <span>${s}</span>
        </div>
        ${He(e)}
      </div>
      ${i?`<span class="sprint-xp-pill">${i}</span>`:""}
    </div>
    <div id="theory-audio-bar" class="theory-audio-bar ${g.audioBarOpen?"u-is-flex":"u-is-hidden"}">
      <button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button>
      <button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button>
      <button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button>
      <span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button>
    </div>`}function Qe(){if(!$.lesson)return"";let t=R[$.lesson.lessonId],s=t.checks||[],e=$.lesson.checkIdx||0,i=s[e]||{q:"",options:[],correct:0,explain:""},l=$.lesson.checkAnswers&&typeof $.lesson.checkAnswers[e]=="number"?$.lesson.checkAnswers[e]:void 0,o=!!$.lesson.checkRevealed,n=l===i.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),c=zt(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),p=i.chips||i.options.length<=6&&i.options.every(f=>f.length<=22&&!f.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(i.q)||i.options.length<=4),v="";if(p){let f=l!==void 0?i.options[l]:null,k=l!==void 0?o?n?"filled selected-correct":"filled selected-wrong":"filled":"empty",x=f?_(f):"[ ? ]",d=_(i.q);d.includes("`")&&(d=d.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let M=i.options.map(function(S,P){let E="tap-chip";return o?P===i.correct?E+=" selected-correct":P===l&&(E+=" selected-wrong"):P===l&&(E+=" selected"),`<button type="button" class="${E}" data-lesson-check="${P}" ${o?"disabled":""}>${_(S)}</button>`}).join("");v=`
      <div class="tap-chip-card">
        <p class="lsn-body-lead">${d}</p>
        <div class="tap-code-slot-container">
          <span class="lsn-soft-sm">Подстановка: </span>
          <span class="tap-code-slot ${k}">${x}</span>
        </div>
        <div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div>
        <div class="tap-chips-row">${M}</div>
      </div>`}else{let f=i.options.map(function(k,x){let d="quiz-opt";return o?x===i.correct?d+=" quiz-opt--correct":x===l&&(d+=" quiz-opt--wrong"):x===l&&(d+=" quiz-opt--selected"),`<button class="${d}" data-lesson-check="${x}" ${o?"disabled":""}>${O(k)}</button>`}).join("");v=`
      <h2 class="u-mb-16">${O(i.q)}</h2>
      <div class="u-stack u-gap-9">${f}</div>`}let m=e+1>=s.length,u=m?"practice":"next-check",h=o?`
    <div class="academy-bottom-sheet lesson-drawer ${n?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}">
      <div class="bs-title-row">
        <span>${n?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${n?"✓ Верно":"Разбор"}</span>
      </div>
      <div class="bs-explain-text">${O(i.explain)}</div>
      <button class="${n?"btn-tactile-emerald btn-action-emerald":"btn-tactile-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${u}">
        ${n?"ПРОДОЛЖИТЬ ➔":m?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button>
    </div>`:"";return`
    <div class="container ${o?"u-pb-200":"u-pb-32"}">
      ${c}
      ${Gt()}
      <div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>
      ${v}
      ${h}
    </div>`}function st(t){if(!$.lesson)return"";let s=R[$.lesson.lessonId],e=Ot(s),i=Math.max(0,e.indexOf(t)),l=Math.min(98,Math.round(70+(i+1)/Math.max(1,e.length)*25)),n=zt(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",l,""),a=Ge(t).replace('<div class="container">',`<div class="container">
      `+n);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(c,p){let v=p.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return String(xt("lesson-code",v,200))}),a}function Ke(){if(!$.lesson)return"";let t=R[$.lesson.lessonId],s=zt(t,"Завершено",100,"✨ Готово"),e=g?.streak?g.streak:1,i=Math.min(6,Math.max(1,e%6||6)),l=`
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
    </div>`;return ze().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+l)}function it(){let t=new Date;return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}function kt(t,s){if(!t)return!1;I();let e=s||it();if(H(t.id)<100&&Array.isArray(g.diagnosticGaps)&&g.diagnosticGaps.includes(t.id))return!0;let l=ne(t);if(l.length>0&&g.cardSrs&&typeof g.cardSrs=="object"){let n=Object.keys(g.cardSrs);for(let a=0;a<l.length;a++){let c=l[a]+":";for(let p=0;p<n.length;p++)if(n[p].indexOf(c)===0){let v=g.cardSrs[n[p]];if(v&&(Number(v.lastGrade)===1||v.dueDate&&String(v.dueDate)<=e))return!0}}}let o=Array.isArray(t.kIds)?t.kIds:[];if(o.length>0){for(let n=0;n<o.length;n++)if(fe(o[n])?.isDue)return!0}return!1}function at(t,s){let e=H(t.id);return kt(t,s)?"srs":e>=100?"mastered":e>0?"inprogress":"ahead"}function jt(t){return String(t||"").replace(/^[\d.]+\s*[:·•-]\s*/i,"").trim()}function St(t){let s=Zt;if(s[t])return s[t].title;let e=j[t];return e?String(e.shortTitle||e.title||"").replace(/^[^\wА-Яа-яЁё]+\s*/,"").replace(/^Модуль\s+\d+\s*[·•:-]\s*/i,"").trim():"Направление"}function Ee(t){let s=le(t.id);return"#"+(t.routePrefix||s?.routePrefix||"/python")+"/skill/"+t.id}function wt(){let t=it();return T.groupBy==="echelons"?Z().map(i=>{let o=V(i.id)?.skills||[],n=o.filter(p=>H(p.id)>=100).length,a=o.filter(p=>kt(p,t)).length,c=o.length>0?Math.round(o.reduce((p,v)=>p+H(v.id),0)/o.length):0;return{key:i.id,title:i.shortTitle||i.title,skills:o,total:o.length,mastered:n,srsCount:a,pct:c}}):["hr","python","web","backend","databases","algorithms","architecture","infra"].filter(e=>j[e]&&Array.isArray(j[e].skills)&&j[e].skills.length>0).map(e=>{let i=j[e].skills,l=i.filter(a=>H(a.id)>=100).length,o=i.filter(a=>kt(a,t)).length,n=Math.round(i.reduce((a,c)=>a+H(c.id),0)/(i.length||1));return{key:e,title:St(e),skills:i,total:i.length,mastered:l,srsCount:o,pct:n}})}function Qt(t,s,e){return t.length?Wt(t.map(i=>{let l=H(i.id),o=kt(i,e),n=o?"srs":l>=100?"mastered":l>0?"inprogress":"ahead",a=n==="mastered"?" mx-skill-disc--done":n==="srs"?" mx-skill-disc--warn":n==="inprogress"?" mx-skill-disc--active":"",c=n==="mastered"?"✓":n==="srs"?"!":n==="inprogress"?"●":"○",p=n==="inprogress"?" mx-skill-link--active":"",v=jt(i.title),m=St(i.trackKey),u=Ee(i);return r`
      <a href="${u}" class="mx-skill-link${p}">
        <span class="mx-skill-link__left">
          <span class="mx-skill-disc${a}" aria-hidden="true">${c}</span>
          <span class="mx-skill-link__titles">
            <span class="mx-skill-link__name">${v}</span>
            ${s?r`<span class="mx-skill-link__domain">${m}</span>`:""}
          </span>
        </span>
        <span class="mx-skill-link__right">
          ${o?r`<span class="mx-srs-mini">SRS</span>`:""}
          <span class="mx-skill-link__pct">${l}%</span>
          <span class="mx-skill-link__go" aria-hidden="true"></span>
        </span>
      </a>`})):r`<div class="mx-empty-state">По выбранному фильтру или запросу навыки не найдены.</div>`}function Kt(t){let s=it(),e=T.searchQuery.trim().toLowerCase(),i=e.length>0,l=vt(),o=t.find(v=>String(v.key)===String(T.activeTrack))||t[0],n=i?l:o?o.skills:l,a=i?n.filter(v=>{let m=jt(v.title).toLowerCase(),u=St(v.trackKey).toLowerCase(),h=String(v.practiceDesc||"").toLowerCase();return m.indexOf(e)!==-1||u.indexOf(e)!==-1||h.indexOf(e)!==-1}):n,c={all:a.length,inprogress:0,srs:0,mastered:0,ahead:0};a.forEach(v=>{let m=at(v,s);c[m]++});let p=a.filter(v=>T.currentFilter==="all"?!0:at(v,s)===T.currentFilter);return{activeGroup:o,isGlobalSearch:i,counts:c,filtered:p,todayKey:s}}function Yt(){let t=wt(),s=Kt(t),e=document.getElementById("mx-focus-title"),i=document.getElementById("mx-focus-sub"),l=document.getElementById("mx-skills-container"),o=document.getElementById("mx-filter-tablist");e&&(e.textContent=s.isGlobalSearch?"Результаты поиска по всем направлениям":s.activeGroup?s.activeGroup.title:"Навыки"),i&&(i.textContent=s.isGlobalSearch?`Найдено навыков: ${s.filtered.length}`:`Показано ${s.filtered.length} из ${s.counts.all} навыков`),o&&o.querySelectorAll("[data-mx-filter]").forEach(n=>{let a=n.getAttribute("data-mx-filter");n.setAttribute("aria-selected",String(a===T.currentFilter));let c=n.querySelector(".mx-tab__cnt");c&&s.counts[a]!==void 0&&(c.textContent=String(s.counts[a]))}),l&&Tt(l,Qt(s.filtered,s.isGlobalSearch,s.todayKey))}function Oe(t,s,e){let i=function(o){let n=H(o.id),a=at(o,e),c=jt(o.title),p=St(o.trackKey),v=Ee(o);return r`<a href="${v}" class="mx-heat-tile mx-heat-tile--${a}" title="${c} · ${n}%" aria-label="${c} (${n}%)" data-ui-heat-title="${c}" data-ui-heat-dom="${p}" data-ui-heat-pct="${n}"></a>`},l=T.heatMode==="all"?t:s||t;return r`<div class="mx-heat-grid" role="list" aria-label="Тепловая карта навыков">${l.map(i)}</div>`}function Ve(t,s,e){let i=document.getElementById("mx-heat-preview");i&&Tt(i,r`<span class="u-fw-600 u-ink">${t}</span><span class="mx-num u-muted u-shrink-0">${s} · ${e}%</span>`)}function We(t){T.heatMode=t==="domains"||t==="echelons"?t:"all",T.groupBy=T.heatMode==="echelons"?"echelons":"domains",K()}function Ze(t){T.activeTrack=t||"python",T.groupBy==="echelons"&&Ht[String(t)]?T.groupBy="echelons":j[String(t)]?T.groupBy="domains":Ht[String(t)]&&(T.groupBy="echelons"),T.searchQuery="",(location.hash.startsWith("#/map")||location.hash.startsWith("#/matrix")||location.hash.startsWith("#/skills"))&&K()}function Xe(t){T.currentFilter=t||"all",Yt()}function Je(t){T.searchQuery=String(t||""),Yt()}function ts(){T.currentFilter="srs",T.searchQuery="";let t=document.getElementById("mx-search-input");t&&(t.value="");let s=wt();if(!s.find(i=>String(i.key)===String(T.activeTrack))?.srsCount){let i=s.find(l=>l.srsCount>0);if(i){T.activeTrack=i.key,K(),setTimeout(()=>{document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})},40);return}}Yt(),document.getElementById("mx-skills-section")?.scrollIntoView?.({behavior:"smooth",block:"start"})}function es(){return r`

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

    </div>`}function ss(t,s,e){let i=Ft(t),l=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,o=l+y.queue.length,n=gt("practice",0,0,{current:l,total:o,remaining:y.queue.length}),a=_t();return r`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">
      ${n}
      ${qt({task:t,editorId:"prac-review-editor",codeDraft:y.codeDraft,runStatus:y.runStatus,runOutput:y.runOutput,socraticHints:i,hintLevel:y.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:y.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:y.idx+1<y.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:y.drawerTab||"tests",drawerCollapsed:y.drawerCollapsed,accSliceOpen:!!y.accSliceOpen,accSocratesOpen:!!y.accSocratesOpen,failedAttempts:y.failedAttempts||0,lastSrsResult:y.lastSrsResult||null})}
    </div>
  `}function as(t,s){let e=s.dailyLimit>0?r`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",i=t!=="all"?At("all").availableToday:0,l=xe("practice"),o="",n="";i>0?(o=r`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${i})</button>`,n=r`<a href="#/srs" class="srs-today-zen-link">К плану на день</a>`):l?(o=r`<a href="${l.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${l.nextLabel}</a>`,n=r`<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>`):(o=r`<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>`,n=r`<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>`);let a=i>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",c=i>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.",p=gt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0});return r`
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
  `}function is(){if(I(),!Y.ideTasksReady){y._tasksLoadingTriggered||(y._tasksLoadingTriggered=!0,te().then(()=>{y._tasksLoadingTriggered=!1,Y.srsDailyMemo=null,ye(),K()}).catch(()=>{y._tasksLoadingTriggered=!1}));let o=gt("practice",0,0,{current:0,total:0,remaining:0});return r`
      <div class="prac-review-wrap">
        ${o}
        <div class="prac-review-card">
          <p class="prac-review-card-p">Загружаем банк задач…</p>
        </div>
      </div>
    `}let t=y.domain||"all",s=At(t),e=y.active&&y.queue?y.queue[y.idx]:null,i=!!(e&&Jt.zenSurrenderedTasks?.[String(e.id)]),l=!!(y.active&&(y.runStatus==="pass"||i)&&y._activeDomain===t&&e);if(!l){let o=ft(t,!1);if(o.length>0){let n=y.active&&y.queue?y.queue[y.idx]:null;(!y.active||y._activeDomain!==t||!n||!o.some(c=>c&&c.id===n.id))&&Te(o,0,t)}else y.active=!1,y.queue=[],y.idx=0,y._activeDomain=t}if(y.active&&y.queue.length>0){let o=y.queue[y.idx];if(o)return ss(o,s,l)}return as(t,s)}function ns(t,s,e,i){let l=s.length>0?Math.max(0,s.findIndex(p=>p.id===t.id)):0,o=Ft(t),n=r`
    <div class="prac-inline-swiper prh-inline-gap">
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1"${C("disabled",s.length<=1)} title="Предыдущая задача">‹</button>
      <span class="prh-label-xs">${s.length>0?`${l+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1"${C("disabled",s.length<=1)} title="Следующая задача">›</button>
    </div>`,a=r`<button type="button" class="btn btn-ghost prh-chip-sm" data-prac-back-catalog title="Вернуться к каталогу задач">← К каталогу</button>`,c=qt({task:t,editorId:"prac-code-editor",codeDraft:b.codeDraft,runStatus:b.runStatus,runOutput:b.runOutput,socraticHints:o,hintLevel:b.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:b.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:l+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:n,backBtnHTML:a,drawerTab:b.drawerTab||"tests",drawerCollapsed:b.drawerCollapsed,failedAttempts:b.failedAttempts||0,lastSrsResult:b.lastSrsResult||null,accSliceOpen:!!b.accSliceOpen,accSocratesOpen:!!b.accSocratesOpen});return r`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap prh-container-max">
      <div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10">
          <button type="button" class="btn btn-ghost prh-btn-bold" data-prac-back-catalog>← Каталог задач (${i} / ${N.length} решено)</button>
          <span class="prh-muted-text">Zen IDE тренажёр</span>
        </div>
      </div>
      ${c}
    </div>`}function os(t,s){let e=Z(),i="🎯 Все 4 эшелона";if(t==="gaps")i="🎯 Пробелы";else if(t!=="all"){let a=U(t);i=`${a.icon} Эшелон ${a.tier}`}let l="🌐 Все модули";b.catFilter==="python"?l="🐍 Python":b.catFilter==="backend"&&(l="⚙️ Backend");let o=b.tierFilter!=="all"?b.tierFilter.replace("Уровень ","Ур. "):"Все уровни",n="Все статусы";return b.statusFilter==="unsolved"?n="⏳ Не решено":b.statusFilter==="solved"&&(n="✓ Решено"),r`
    <div class="prac-chips-bar prac-quick-chips">
      <label class="prac-chip-select-pill prac-chip prac-chip--echelon ${b.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all"${C("selected",t==="all")}>🎯 Все 4 эшелона (${N.length})</option>
          ${e.map(a=>r`<option value="${a.id}"${C("selected",t===a.id)}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`)}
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
        <span class="prac-chip-display">${l} ▾</span>
      </label>
      <label class="prac-chip-select-pill prac-chip prac-chip--tier ${b.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all"${C("selected",b.tierFilter==="all")}>Все уровни (🥚..👑)</option>
          ${s.map(a=>r`<option value="${a}"${C("selected",b.tierFilter===a)}>${a.replace("Уровень ","Ур. ")}</option>`)}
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
    </div>`}function ls(){let t=_t(),s=se(t);!b.codeDraft&&rt[b.taskId]&&(b.codeDraft=Ct(b.taskId,rt[b.taskId].initialCode));let e=new Set;(g.diagnosticGaps||[]).forEach(m=>{{let u=tt[m];u&&(u.taskIds||[]).forEach(h=>{e.add(h)})}});let i=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],l=b.echelonFilter!=="all"&&b.echelonFilter!=="gaps"?bt(b.echelonFilter):b.echelonFilter,o=N.filter(m=>{if(l==="gaps"){if(e.size>0&&!e.has(m.id)||e.size===0&&Bt(m.id)!=="start")return!1}else if(l!=="all"&&Bt(m.id)!==l)return!1;if(b.tierFilter!=="all"&&m.tier!==b.tierFilter)return!1;let u=m.id>=240&&m.id<=381||String(m.topic).includes("Python Core");if(b.catFilter==="python"&&!u||b.catFilter==="backend"&&u||b.statusFilter==="solved"&&t[m.id]!=="solved"||b.statusFilter==="unsolved"&&t[m.id]==="solved")return!1;if(b.search){let h=b.search.toLowerCase();if(!String(m.id).includes(h)&&!m.title.toLowerCase().includes(h)&&!String(m.topic||"").toLowerCase().includes(h))return!1}return!0}),n=o.find(m=>m.id===b.taskId),a=n||o[0]||rt[b.taskId]||N[0];if(!n&&o.length>0&&a&&a.id!==b.taskId&&(b.taskId=a.id,b.codeDraft=Ct(a.id,a.initialCode),b.hintLevel=0,b.runStatus=null,b.runOutput="",me()),b.viewMode==="ide")return ns(a,o,t,s);let c=os(l,i),p=b.searchOpen||b.search?r`
    <div class="prac-search-bar-row">
      <input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${b.search}">
      ${b.search?r`<button type="button" class="btn btn-ghost prh-btn-xs" data-clear-prac-search>✕ Очистить</button>`:""}
    </div>`:"",v=o.map(m=>{let u=t[m.id]==="solved",h=ve(m.id);return r`
      <div class="panel prac-task-card c-prac-card ${u?"is-solved":""}" data-open-prac-task="${m.id}">
        <div>
          <div class="prh-card-head">
            <span class="badge prh-amber-pill">${m.tier}</span>
            ${u?r`<span class="state-tag state-tag--mastered prh-tag-inline">${w.checkSm}<span>Решено</span></span>`:r`<span class="u-fs-72 u-muted">Эшелон ${h}</span>`}
          </div>
          <div class="prh-card-title">#${m.id} ${m.title}</div>
          <div class="prh-card-sub">${m.topic||""}</div>
        </div>
        <div class="prh-card-foot">
          <span class="prh-emerald-text">Решать в Zen IDE ➔</span>
        </div>
      </div>
    `});return r`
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
        ${v.length>0?v:r`<div class="panel prh-empty-cell">Задачи по заданным фильтрам не найдены.</div>`}
      </div>
    </div>`}function rs(t,s,e){let{totalMastered:i,totalSrs:l,totalInProg:o,totalAhead:n,totalPct:a,wEm:c,wRb:p,wAm:v,wGr:m}=s;return r`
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
        ${[["em",c],["rb",p],["am",v],["gr",m]].map(([u,h])=>q(`mx-seg-bar__p mx-seg-bar__p--${u}`,Number(h)))}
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
  `}function cs(){I();let t=it(),s=vt(),e=wt();if(!e.some(d=>String(d.key)===String(T.activeTrack))){let d=T.groupBy==="domains"&&e.some(M=>M.key==="python")?"python":e[0]?.key;d&&(T.activeTrack=d)}let i=0,l=0,o=0,n=0,a=0;s.forEach(d=>{{a+=H(d.id);let M=at(d,t);M==="srs"?l++:M==="mastered"?i++:M==="inprogress"?o++:n++}});let c=s.length||1,p=(i/c*100).toFixed(1),v=(l/c*100).toFixed(1),m=(o/c*100).toFixed(1),u={totalMastered:i,totalSrs:l,totalInProg:o,totalAhead:n,totalPct:Math.round(a/c),wEm:p,wRb:v,wAm:m,wGr:Math.max(0,100-Number(p)-Number(v)-Number(m)).toFixed(1)},h=Kt(e),f=Oe(s,h.activeGroup?h.activeGroup.skills:s,t),k=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],x="mx-domains-grid"+(T.groupBy==="echelons"?" mx-domains-grid--echelons":"");return r`
    <div class="mx-page">
      ${rs(s,u,f)}
      <section aria-label="Направления и эшелоны">
        <div class="${x}">
          ${e.map(d=>{let M=String(d.key)===String(h.activeGroup?.key);return r`
              <button type="button" class="mx-crystal mx-domain-card ${M?"is-active":""}" data-ui-track="${d.key}">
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
                ${Rt(d.pct)}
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
              ${k.map(d=>r`
                <button type="button" class="mx-tab" role="tab" aria-selected="${T.currentFilter===d.id}" data-mx-filter="${d.id}" data-ui-mx-filter="${d.id}">
                  <span>${d.label}</span>
                  <span class="mx-tab__cnt">${h.counts[d.id]}</span>
                </button>
              `)}
            </div>
          </div>
        </div>
        <div class="mx-skill-list" id="mx-skills-container">
          ${Qt(h.filtered,h.isGlobalSearch,h.todayKey)}
        </div>
      </section>
    </div>
  `}function Be(t,s=""){if(t==="diag")return yt();let e=A[t];if(!e)return r`<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>`;let i=Dt(e),l=Lt[e.stage].title,o="";i==="mastered"?o=r`<span class="state-tag state-tag--mastered">${w.check} Пройдено</span>`:i==="available"?o=r`<span class="state-tag state-tag--available">${w.dot} Можно начинать</span>`:o=r`<span class="state-tag state-tag--locked">${w.lock} Пока закрыто</span>`;let n="";if(i==="locked"){let f=ce(e).map(k=>r`<a href="#/topic/${k}" class="prereq-pill">${A[k].title}</a>`);n=r`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${f}</div></div>`}let a=nt[e.id]||[],c=i==="mastered"&&!g.mastered.includes(e.id),p="";i!=="locked"&&(i==="mastered"&&c?p=r`<div class="mastery-box"><p class="meta">${w.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:i==="mastered"?p=r`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${e.id}">Отменить отметку</button></div>`:p=r`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${e.id}">Я уже уверенно знаю эту тему</button></div>`);let v=a.length>0,m=a.filter(function(f){return g.completedLessons.includes(f)}).length,u=e.outline.map(function(f){if(typeof f=="string")return r`<li>${w.bullet}<span>${f} <span class="meta">— скоро</span></span></li>`;let k=g.completedLessons.includes(f.lessonId);return r`<li><a href="#/lesson/${f.lessonId}">${k?w.check:w.dot}<span>${f.title}${k?r` <span class="meta">— пройдено</span>`:""}</span></a></li>`}),h;if(v){let f=e.outline.length-a.length;h=`Готово ${a.length} из ${e.outline.length} уроков модуля, пройдено ${m} из ${a.length}.`+(f>0?" Остальное появится в одной из ближайших сессий.":"")}else h="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return r`

    <div class="container">

      <a href="#/map" class="back-link">${w.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${l} · ${e.bonus?"бонус":"модуль № "+e.num}</div>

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

    </div>`}function ds(t){if(t==="diag")return yt();let e=de[t]||[];if(!e.length)return Be(t);let i=e.map(o=>{let n=ie[o];if(!n)return"";let a=pt(o),c=be(o),p=Et[c]||Et[2],v=n.skills.reduce((h,f)=>h+H(f.id),0),m=n.skills.length*100,u=n.skills[0];return r`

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

    </div>`;return Be(t,l)}function ps(t){let s=U(t==="all"?X():t),e=U(X());return r`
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
          <div class="path-echelon-cards-list">${D(Ut(t))}</div>
        </div>
      </div>
    </div>`}function us(t,s,e,i,l,o,n){let a=`
    <div class="pro-echelon-bar">
      <nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${l.map(c=>`<button type="button" role="tab" aria-selected="${t===c.id?"true":"false"}" class="pro-echelon-tab-btn ${t===c.id?"is-active":""}" data-select-echelon="${c.id}" title="${_(c.title)}">Эшелон ${c.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button>
      </nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${Mt.snake}<span>Змейка</span></button>
    </div>`;if(!n){let c=o.filter(W).length,p=o.length>0?Math.round(c/o.length*100):0;return`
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
        ${Nt(p,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}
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
      ${Nt(100,"Прогресс эшелона")}
    </div>`}function ms(t,s,e){let i=W(t),l=s.findIndex(u=>u.id===t.id)===e,o=[];(t.skills||[]).forEach(u=>{let h=String(u.title||"").match(/\(([^)]+)\)/);if(h?.[1])h[1].split(",").forEach(f=>{let k=f.trim();k&&k.length<24&&!o.includes(k)&&o.push(k)});else{let f=String(u.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();f&&f.length<20&&!o.includes(f)&&o.push(f)}});let n=mt(t),a=Array.isArray(t.skills)?t.skills:[],c=[],p=!1;a.forEach(u=>{let h=String(u.title||u.name||u.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),f=h.match(/^(.*?)\s*\((.*?)\)$/),k=f?.[1].trim()?f[1].trim():h,x=ut(u.id),d=!!(x.fullyCompleted||x.allMaterialsDone),M=l&&!d&&!p;M&&(p=!0);let S="";x.fullyCompleted?S="сдан":x.allMaterialsDone?S="готово":x.doneMaterials>0&&x.mp>0&&(S=`${x.mp}%`),c.push({title:k||"Тема",status:S,state:d?"done":M?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${u.id}"`})}),a.length>0&&c.push({title:"Рубежный зачёт",status:n.isUnitTestPassed?"сдан":"",state:n.isUnitTestPassed?"done":l&&n.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let v="",m="";return n.fullyCompleted?v="100%":n.unitPct>0&&(v=`${n.unitPct}%`,m=n.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:z(t.id,t.title),subtitleHTML:o.length?_(o.slice(0,4).join(", ")):"",chipText:v,chipTitle:m,isDone:i,isActive:l,hasPartial:!n.fullyCompleted&&n.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:c.length>=2?c:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function hs(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){Y.proBeaconObs?.disconnect?.();let i=new IntersectionObserver(l=>{l.forEach(o=>{e.style.display=o.isIntersecting?"none":"inline-flex"})},{threshold:.1});i.observe(s),Y.proBeaconObs=i}}catch(s){Vt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function bs(){let t=ge().length,s=$e().length,e=ft("all",!1).length,i=t+s+e;if(i<=0)return"";let l=[];return t>0&&l.push(`${t} ${dt(t,"карточка","карточки","карточек")}`),s>0&&l.push(`${s} ${dt(s,"конспект","конспекта","конспектов")}`),e>0&&l.push(`${e} ${dt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС">
      <div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${i}</span></div>
        <div class="ti-bento-srs__sub">${l.join(" · ")}</div>
      </div>
      <div class="ti-bento-srs__foot">
        <a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta pp-link-plain">Повторить</a>
      </div>
    </section>`}function vs(t){let s=t||{};I();let e=s.echelon!==void 0?s.echelon:g?.selectedEchelon||X(),i=e==="all"?"all":bt(e),{units:l,chapters:o}=pe(i,et);if(o.forEach((S,P)=>{S.displayNum=P+1}),!l||l.length===0)return ps(i);let n=l.findIndex(S=>!W(S));n===-1&&(n=Math.max(0,l.length-1));let a=l[n]||l[0]||et[0],c=o.find(S=>S.units.some(P=>P.id===a.id))||o[0]||{num:1,chapterNum:1,title:"Python Core",units:l},p=i==="all"?a.tier||ht("start"):ht(i),v=U(i==="all"?X():i),m=V(i==="all"?X():i),u=m.pct>=100||l.length>0&&l.every(W);u&&i!=="all"&&setTimeout(()=>{I(),g.celebratedEchelons=g.celebratedEchelons||{},g.celebratedEchelons[i]||(g.celebratedEchelons[i]=!0,ct(g),Ie())},150);let h=Z(),f=h.map(S=>S.id),k=i==="all"?f.length-1:f.indexOf(i),x=U(k>=0&&k+1<f.length?f[k+1]:f[0]||"all"),d=us(i,p,v,x,h,l,u),M=Me(o.map(S=>{let P=S.units.filter(W).length,E=S.units.length,Q=E>0&&P===E;return{eyebrowLabel:`Глава ${S.displayNum||S.chapterNum||S.num}`,title:(S.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(S.units||[]).slice(0,3).map(L=>z(L.id,L.title)).filter(Boolean).join(" · "),pct:Q?100:Math.round(P/E*100),isDone:Q,isActive:S===c,rows:S.units.map(L=>ms(L,l,n))}}));return hs(),r`
    <div class="path-screen-layout pro-path-screen-layout">
      <div class="container path-pro-wrap">
        ${D(d)}
        ${D(bs())}
        ${D(M)}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${a.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${c.units.findIndex(S=>S.id===a.id)+1}</span>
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
          <div class="path-echelon-cards-list">${D(Ut(e))}</div>
        </div>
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
    </div>`}function fs(){I();let t=typeof g.sandboxDraft=="string"&&g.sandboxDraft.length>0?g.sandboxDraft:Xt;return r`
    <div class="container">
      <h1 class="u-mb-6">Песочница</h1>
      <p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p>
      <div class="sandbox-grid">
        <div>
          ${xt("code-input",t,"min-height:240px;","")}
          <div class="u-mt-10 u-row u-gap-10">
            <button class="btn btn-primary" id="run-btn">${w.play} Запустить</button>
            <span class="meta" id="run-status"></span>
          </div>
        </div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div>
    </div>`}async function gs(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),i=document.getElementById("code-input");if(!t||!s||!e||!i)return;let l=i.value||"";I(),g.sandboxDraft=l,ct(g),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let o=await ee({forcePyodide:/\bsqlite3\b/.test(String(l||""))}),n="";o.setStdout({batched:function(a){n+=a+`
`}}),o.setStderr({batched:function(a){n+=a+`
`}});try{o.runPython(l)}catch(a){n+=String(a)}s.textContent=n.trim()||"(программа ничего не вывела)",e.textContent="",ue(2)}catch(o){s.textContent="Не получилось загрузить Python-движок: "+String(o),e.textContent=""}t.removeAttribute("disabled")}function $s(t,s,e,i,l){let o=$.unitTest?$.unitTest.answers:[],n=l.filter((x,d)=>o[d]===x.correct).length,a=l.length>0?Math.round(n/l.length*100):0,c=l.length>0&&a>=75,p=l.length-n,v=!!$.unitTest?.isDeltaRetest,m=e?null:et.find(x=>x.id===s),u=m?mt(m):null,h=[];u&&!u.allMaterialsDone&&(u.remainingNotes>0&&h.push(`конспектов: ${u.remainingNotes}`),u.remainingDecks>0&&h.push(`колод карточек: ${u.remainingDecks}`),u.remainingTasks>0&&h.push(`задач: ${u.remainingTasks}`));let f=m?.skills?m.skills.find(x=>!ut(x.id).allMaterialsDone):null,k="Для зачёта нужно набрать не менее 75%. Пройдите дельта-ретест только по ошибочным вопросам.";if(c)if(e)k="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(u?.fullyCompleted)k="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let x=u?`${u.unitPct}%`:"20%",d=h.length?` Осталось закрыть: ${h.join(", ")}.`:"";k=r`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${x}</b>.${d} 100% появится после прохождения всех материалов темы.`}return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="topic-badge">${i}${v?" · дельта-ретест":""}</div>
      </div>
      <div class="microstep-card">
        <h1>${c?u?.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1>
        <p class="ut-finish-score">Результат: <b>${n} из ${l.length}</b> (${a}%). ${k}</p>
        <div class="ut-finish-actions">
          ${!c&&p>0?r`<button type="button" class="btn btn-primary" data-ut-delta-retry="${s}">Закрыть пробелы (${p} вопр.)</button>`:c&&f?r`<a href="#${t.routePrefix}/skill/${f.id}" class="btn btn-primary">Допройти материалы темы</a>`:r`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button>
        </div>
      </div>
    </div>`}function xs(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return r`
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
    </div>`}function ys(t,s){let e=pt(t,s),i=t==="course",l=[],o="";if(i)o=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(d=>{l=l.concat(d.questions.slice(0,2))});else{let d=oe[t]||e.data.unitTests[t]||ae.unitTests["1.1"];o=`Рубежный зачёт: ${z(t,d.title)}`,l=d.questions}let n=e.key+":"+t;if(!$.unitTest||$.unitTest.stateKey!==n){I();let d=g.unitTestDrafts?.[n];d&&typeof d=="object"?$.unitTest={stateKey:n,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(d.idx)||0),Math.max(0,l.length-1)),answers:Array.isArray(d.answers)?d.answers.slice():[],revealed:!!d.revealed,finished:!!d.finished}:$.unitTest={stateKey:n,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1}}let a=$.unitTest;if(!a)return r``;let c=a.isDeltaRetest&&Array.isArray(a.retryIndices)&&a.retryIndices.length>0?a.retryIndices.map(d=>l[d]).filter(Boolean):l,p=(a.answers||[]).filter(d=>d!=null).length,v=!i&&(g.passedUnitTests||[]).includes(t),m=!a.finished&&!a.started&&p===0&&!v&&!g.utSkipStartModal;if(a.finished)return $s(e,t,i,o,c);let u=c[a.idx];if(!c.length||!u)return r`
      <div class="container">
        <div class="diag-header-row">
          <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
          <div class="topic-badge">${o}</div>
        </div>
        <div class="microstep-card">
          <h1>Вопросы для этого зачёта пока не загружены</h1>
          <div class="ut-finish-actions"><a href="#/path" class="btn btn-primary">Вернуться к маршруту</a></div>
        </div>
      </div>`;let h=a.answers[a.idx],f=typeof a.pending=="number"?a.pending:h,k=a.revealed,x=u.options.map((d,M)=>{let S="quiz-opt";return k?M===u.correct?S+=" quiz-opt--correct":M===h&&(S+=" quiz-opt--wrong"):M===f&&(S+=" quiz-opt--pending"),r`<button type="button" class="${S}" data-ut-ans="${M}"${C("disabled",k)}>${M+1}. ${D(O(d))}</button>`});return r`
    <div class="container">
      <div class="diag-header-row">
        <a href="#/path" class="back-link">${w.chevronLeft} На Путь</a>
        <div class="ut-badges-row">
          ${a.isDeltaRetest?r`<span class="topic-badge c-ut-retake-badge">Дельта-ретест</span>`:(g.passedUnitTests||[]).includes(t)&&!i?r`<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>`:""}
          <div class="topic-badge">${o} · Вопрос ${a.idx+1} из ${c.length}</div>
        </div>
      </div>
      <div class="quiz-progress">${q("quiz-progress__bar",Math.round(a.idx/c.length*100))}</div>
      <div class="microstep-card">
        <h2 class="u-mb-16">${D($t(u.q))}</h2>
        <div class="u-stack u-gap-9">${x}</div>
        <div class="ut-actions-row">
          ${a.idx>0?r`<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>`:r`<span></span>`}
          ${k?r`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=c.length?"Завершить зачёт":"Следующий вопрос"} ${w.arrowRight}</button>`:typeof f=="number"?r`<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>`:r`<span></span>`}
        </div>
        ${k&&g.utShowExplanations?r`<div class="notice u-mt-14">${h===u.correct?"✓ Верно! ":"✗ Обрати внимание: "}${D(O(u.explain))}</div>`:""}
      </div>
    </div>${m?xs(c.length):""}`}export{qe as closeIdeNoteModal,ts as focusMatrixSrs,Ve as previewMatrixHeatTile,gs as runSandbox,Je as searchMatrixSkills,Ze as selectKhanTrack,Xe as setMatrixFilter,We as setMatrixHeatMode,yt as viewDiagnostic,es as viewDocsHub,Ue as viewLesson,cs as viewMap,ls as viewPracticeHub,is as viewPracticeReview,vs as viewProPath,ys as viewPythonUnitTest,fs as viewSandbox,ds as viewTopic};
