import{a as oe,b as le}from"./chunk-chunk-23VBVZH7.js";import{e as _t,i as he}from"./chunk-chunk-A326ITOX.js";import{a as be,b as Ct}from"./chunk-chunk-6QOOIUHG.js";import{d as Mt,f as Lt}from"./chunk-chunk-WFHBSKHW.js";import{a as ve,b as fe,c as ge,d as $e,e as xe,f as ye,g as ke,h as we,p as Se}from"./chunk-chunk-447V7EHW.js";import{$ as Ot,$a as $t,$b as G,$f as ut,A as E,Ab as X,Ac as Vt,Af as ce,B as K,Bb as Ut,Df as P,Ea as N,Ef as pt,Fa as Rt,Fc as nt,Gc as kt,Hb as Gt,Hc as Zt,Hd as ae,Ic as ot,Jc as B,Jd as St,Kb as q,Kd as se,Lb as tt,Lc as lt,Ma as A,Mc as Jt,Na as Z,Nb as yt,Nc as j,Oa as Nt,Pa as jt,Pf as de,Q as Y,Qb as et,Qc as rt,R as W,Rc as F,Rf as pe,S as O,Tb as Qt,U as vt,Ub as U,V as R,Vb as Kt,Vf as ue,X as I,Xb as at,Y as b,Zb as st,Zf as me,_ as L,_b as it,a as Dt,aa as T,ab as Ft,ba as At,bb as xt,ca as Bt,cb as J,da as ft,ee as ct,f as Pt,fa as V,fe as Tt,ha as qt,ie,ja as zt,je as ne,jf as re,m as y,mb as k,p as Et,rd as Xt,sf as dt,ta as g,td as wt,ua as _,v as ht,va as gt,xa as p,xd as te,y as bt,yc as Yt,zc as Wt,zd as ee}from"./chunk-chunk-CWYY4EOT.js";function Le(){return`
    <div class="container"><a href="#/map" class="back-link">${y.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div><h1 class="u-mb-12">Основная часть готова</h1><p>Можно сразу увидеть результат. А можно пройти ещё ${W.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p><div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button><button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button></div>
    </div>`}function _e(){return I(),`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${y.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div></div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1><p>${Y.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p><ul style="margin:8px 0 16px 20px;line-height:1.55;"><li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li><li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li><li>В конце по желанию можно открыть продвинутый блок (${W.length} вопросов по ООП и алгоритмам).</li></ul>
      <div class="panel" style="margin-bottom:18px;padding:14px 16px;"><div style="font-weight:700;margin-bottom:6px;">4 волны готовности к рынку:</div><p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p></div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-start>Начать калибровку (${Y.length} вопросов)</button><a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div></div>`}function mt(){return I(),!L&&b.diagDraft&&typeof b.diagDraft=="object"&&b.diagDraft.stage&&Ot({stage:b.diagDraft.stage,idx:typeof b.diagDraft.idx=="number"?b.diagDraft.idx:0,coreAnswers:Array.isArray(b.diagDraft.coreAnswers)?b.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(b.diagDraft.advAnswers)?b.diagDraft.advAnswers.slice():[],revealed:!!b.diagDraft.revealed}),L?L.stage==="core"?Te(Y,"Диагностика"):L.stage==="offer"?Le():L.stage==="advanced"?Te(W,"Диагностика · продвинутый блок"):Ce():_e()}function Te(t,a){let e=t[L.idx],n=Math.round((L.idx+1)/t.length*100),i=L.stage==="advanced"?L.advAnswers:L.coreAnswers,o=i&&typeof i[L.idx]=="number"?i[L.idx]:void 0,l=o!=null,s=!!L.revealed,d=o===e.correct,c=e.options.map(function(v,x){let h="quiz-opt";return s?x===e.correct?h+=" quiz-opt--correct":x===o&&(h+=" quiz-opt--wrong"):x===o&&(h+=" quiz-opt--selected"),`<button class="${h}" data-diag-answer="${x}" ${s?"disabled":""}><b>${String.fromCharCode(65+x)}.</b> ${P(v)}</button>`}).join(""),f=o===-1,u=`<button class="quiz-opt ${s&&f?"quiz-opt--wrong":f?"quiz-opt--selected":""}" style="margin-top:4px;border-style:dashed;opacity:.92;" data-diag-answer="-1" ${s?"disabled":""}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,m=L.idx>0?'<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>':"<span></span>",r=l?`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${m}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;">${s?"":'<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>'}
          <button class="btn btn-primary" data-diag-next>${L.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${y.arrowRight}</button></div>
      </div>`:`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${m}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,$=s?`
    <div class="academy-bottom-sheet ${d?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${d?"✓ Правильно! (Ответ уровня Senior)":o===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${d?"✓ Верно":"Диагностика"}</span>
      </div><div class="bs-explain-text">${P(e.explain)}</div><div style="display:flex;gap:10px;align-items:center;width:100%;">${L.idx>0?'<button class="btn btn-ghost" style="padding:12px 16px;color:var(--ink-soft);" data-diag-prev>← Назад</button>':""}
        <button class="${d?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${L.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button></div>
    </div>`:"";return`
    <div class="container ${s?"u-pb-200":"u-pb-32"}"><div class="diag-header-row">
        <a href="#/" class="back-link">${y.chevronLeft} К результатам</a>
        <div class="topic-badge">${a} · вопрос ${L.idx+1} из ${t.length}</div></div>
      <div class="progress-bar"><div class="progress-bar__fill" style="width:${n}%"></div></div><div class="panel"><div class="quiz-question-prompt">${pt(e.text)}</div><div>${c}${u}</div>${s?"":r}</div>${$}</div>`}function Ce(){let t=le(),a=oe(),e=a.reduce(function(s,d){return s+d.score},0),n=a.reduce(function(s,d){return s+d.total},0),i=a.map(function(s){let d=s.total>0?Math.round(s.score/s.total*100):0,c;return s.perfect&&Yt(s.id)?c=`<p class="meta u-moss-deep">${y.check} Подтверждено (100% без ошибок)</p>`:s.perfect?c=`<p class="meta u-moss-deep">✓ Отличный результат (${s.score}/${s.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:s.score===0?c=`<p class="meta" style="color:var(--Danger);">🚨 Тема не пройдена (${s.score}/${s.total}) — добавлена в приоритет №1 с самого начала.</p>`:s.optional?c=`<p class="meta">Частичное знакомство (${d}%) — тема включена в программу с разбором пробелов.</p>`:c=`<p class="meta">Есть пробелы (${s.score}/${s.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,`<div class="panel u-mb-0"><h3>${s.title}</h3><p class="meta">${s.score} из ${s.total} верно (${d}%)</p>${c}</div>`}).join(""),o=(t.gaps||[]).slice(0,8).map(s=>{let d=et[s];return d?`<button class="btn btn-clay" style="padding:6px 11px;font-size:.8rem;" data-py-open-skill="${s}">🚨 ${s.replace("s-","")} · ${d.title}</button>`:""}).join(""),l=`
    <div class="panel" style="margin-top:18px;border-left:4px solid var(--moss);"><div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div><h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3><p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>${o?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${o}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button></div>`;return`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${y.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div></div>
      <h1 class="u-mb-6">Результат: ${e} из ${n} верно</h1><p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p><div class="node-grid">${i}</div>${l}<div class="u-flex u-gap-10 u-mt-22 u-wrap"><a href="#/" class="btn btn-primary">К результатам ${y.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button></div>
    </div>`}function It(){let t=O[T.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${y.chevronLeft} К теме «${E[t.nodeId].title}»</a>`}function Ie(t){if(O[t]){ee(t);let e=T.stage;return e==="theory"?Pe():e==="check"?Ee():e==="practice"?Q("practice"):e==="task"?Q("task"):e==="practice2"?Q("practice2"):e==="task2"?Q("task2"):e==="debug"?Q("debug"):Oe()}let a=Kt(t);return a?be(a.id):'<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>'}function He(t){let a=O[T.lessonId],e=a[t],n=e.kind==="command",i=T[t+"Code"],o=T[t+"HintLevel"],l=T[t+"Status"],s=T[t+"Output"],d=T[t+"Message"],f={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],u="";for(let C=0;C<o;C++){let M=C===e.hints.length-1;u+=`<div class="hint-box">${M?"<strong>Решение:</strong>":"<strong>Подсказка "+(C+1)+":</strong>"}<pre>${e.hints[C]}</pre></div>`}let m="";l==="running"?m='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':l==="pass"?m=`<div class="result-box--pass">${y.check} Готово, тест пройден!${s?`

`+s:""}</div>`:l==="fail"?m=`<div class="result-box--fail">Пока не проходит: ${d}${s?`

`+s:""}</div>`:l==="error"&&(m=`<div class="result-box--fail">${s}</div>`);let r=l==="pass",$=wt(a),v=$.indexOf(t),x=v===$.length-1,h=x?"done":$[v+1],w=`<button class="btn btn-primary" data-lesson-next="${h}" ${r?"":"disabled"}>${x?"Завершить урок":h==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${y.arrowRight}</button>`,D=n?"data-lesson-verify-cmd":"data-lesson-verify",H=n?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${e.placeholder||""}">${i}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${i}</textarea>`;return`
    <div class="container">${It()}<div class="topic-badge">Урок · ${f}</div><p style="font-size:1.05rem;">${e.prompt}</p>${H}<div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;"><button class="btn btn-primary" ${D}="${t}">${y.play} Проверить</button><button class="btn btn-ghost" data-lesson-hint="${t}" ${o>=e.hints.length?"disabled":""}>Подсказка</button></div>
      ${m}
      ${u}<div class="u-mt-18">${w}</div></div>`}function De(){let t=O[T.lessonId],a=K[t.nodeId]||[],e=a.indexOf(T.lessonId),n=e>=0&&e+1<a.length?a[e+1]:null;return`
    <div class="container"><div class="topic-badge">Урок пройден</div><h1 class="u-mb-12">${y.check} «${t.title}» — готово!</h1><p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p><div class="u-flex u-gap-10 u-wrap u-mt-18">${n?`<a href="#/lesson/${n}" class="btn btn-primary">Следующий урок ${y.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${E[t.nodeId].title}»</a>
      </div></div>`}function Pe(){let t=O[T.lessonId];if(N.lessonId!==T.lessonId){let M=b.lessonDrafts&&b.lessonDrafts[T.lessonId]||{};Rt({lessonId:T.lessonId,stepIdx:typeof M.stepIdx=="number"?M.stepIdx:0,chunkIdx:typeof M.chunkIdx=="number"?M.chunkIdx:0,fullMode:!!M.fullMode})}let a=ue(t.theory,t.title),e=Math.min(N.stepIdx,Math.max(0,a.length-1)),n=a[e],i=a.map((M,z)=>`<button class="microstep-dot ${z===e?"active":z<e?"done":""}" data-lstep-jump="${z}" title="${k(M.title)}"></button>`).join(""),o=pe(n.html),l=o.length,s=Math.min(N.chunkIdx||0,Math.max(0,l-1)),d=Math.min(100,Math.max(10,Math.round((e+(s+1)/Math.max(1,l))/Math.max(1,a.length)*100))),c='<div class="scroll-feed" id="lesson-theory-text">'+o.slice(0,s+1).map((M,z)=>`<div class="feed-chunk ${z<s?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${z}">${M}</div>`).join("")+"</div>",f=s+1<l,u=s>0||e>0,m=`<button type="button" class="btn btn-ghost c-lesson-back-btn${u?" is-visible":""}" data-chunk-prev="lesson" ${u?"":'disabled aria-hidden="true"'}>← Назад</button>`,r="";f?r='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<a.length?r=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${a.length}) (+5°C)</button>`:r=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${y.arrowRight}</button>`;let $=e+1>=a.length&&!f,v=lt(1),x=v.skills.filter(M=>G(M.id)<100).length,h=b&&b.streak?b.streak:1,S=Math.min(6,Math.max(1,h%6||6)),w=$?`
    <div class="sprint-finish-card u-mt-12"><div class="sprint-finish-orb">👑</div><h3 class="u-mb-6">Минус 1 тема до скрининга!</h3><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${S} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(M=>`<div class="day-seg ${M<=S?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+10°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">${x} ${yt(x)} (-1)</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">01:45</div></div>
      </div><div class="countdown-shift-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-weight:800;font-size:.9rem;">
          <span>🎯 Готовность: ${v.pct}% ➔ ${Math.min(100,v.pct+2)}%</span>
          <span style="color:var(--moss);">⏳ Осталось ${x} ${yt(x)}!</span>
        </div><div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(8,Math.min(100,v.pct+2))}%;"></div></div></div>
    </div>`:"",D=`
    <div class="floating-step-nav" style="display:flex;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--glass-border);flex-wrap:nowrap;flex:none;box-shadow:none;background:transparent;border-left:none;border-right:none;border-bottom:none;border-radius:0;padding-left:0;padding-right:0;">${m}<div style="display:flex;gap:10px;align-items:center;flex:1;justify-content:center;min-width:0;">${r}</div></div>`,H=`
    <details class="cocoon-details cocoon-details--compact u-mt-12"><summary><span>🧭 Навигация: ${k(E[t.nodeId].title)}</span><span class="meta">Все шаги (${a.length}) ▾</span></summary><div class="sprint-step-header"><div class="microstep-dots">${i}</div><span class="meta" style="font-size:.73rem;white-space:nowrap;">Шаг ${e+1}/${a.length}<span class="sr-only"> Микро-шаг ${e+1} из ${a.length}</span></span>
      </div>${It()}<h1 style="font-size:1.15rem;margin:6px 0 8px;">${t.title}</h1><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;"><button class="link-quiet" data-lstep-toggle-full>${N.fullMode?"По шагам":"Показать весь текст"}</button><button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${y.arrowRight}</button></div>
    </details>`,C=N.fullMode?`${H}<div class="microstep-card"><div class="lesson-theory">${de(t.theory)}</div></div>`:`<div class="card interactive-step-card" style="margin-top:0;display:flex;flex-direction:column;justify-content:space-between;min-height:280px;"><div class="u-flex-1">${c}</div>${D}</div>${w}${H}`;return`
    <div class="container"><div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${k(E[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
            <span>${k(t.title)}</span>
            <span>Шаг ${e+1}/${a.length}<span class="sr-only"> Микро-шаг ${e+1} из ${a.length}</span></span>
          </div>${Me(d)}</div><span class="sprint-xp-pill">🔥 +10°C</span>
      </div><div id="theory-audio-bar" class="theory-audio-bar ${b.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>
      ${C}</div>`}function Me(t){return`<div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${t}%;"></div></div>`}function Ht(t,a,e,n){return`
    <div class="sprint-focus-topbar sprint-topbar"><a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${k(E[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
          <span>${k(t.title)}</span>
          <span>${a}</span>
        </div>${Me(e)}</div>${n?`<span class="sprint-xp-pill">${n}</span>`:""}</div><div id="theory-audio-bar" class="theory-audio-bar ${b.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>`}function Ee(){let t=O[T.lessonId],a=t.checks||[],e=T.checkIdx||0,n=a[e]||{q:"",options:[],correct:0,explain:""},i=T.checkAnswers&&typeof T.checkAnswers[e]=="number"?T.checkAnswers[e]:void 0,o=!!T.checkRevealed,l=i===n.correct,s=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,a.length)*20))),d=Ht(t,`Мини-проверка ${e+1}/${a.length}`,s,"🔥 +10°C"),c=n.chips||n.options.length<=6&&n.options.every(v=>v.length<=22&&!v.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(n.q)||n.options.length<=4),f="";if(c){let v=i!==void 0?n.options[i]:null,x=i!==void 0?o?l?"filled selected-correct":"filled selected-wrong":"filled":"empty",h=v?k(v):"[ ? ]",S=n.q;S.includes("`")&&(S=S.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let w=n.options.map(function(D,H){let C="tap-chip";return o?H===n.correct?C+=" selected-correct":H===i&&(C+=" selected-wrong"):H===i&&(C+=" selected"),`<button type="button" class="${C}" data-lesson-check="${H}" ${o?"disabled":""}>${k(D)}</button>`}).join("");f=`
      <div class="tap-chip-card"><p style="font-size:1.02rem;line-height:1.52;margin-bottom:12px;color:var(--ink);">${S}</p><div class="tap-code-slot-container"><span style="color:var(--ink-soft);font-size:.84rem;">Подстановка: </span>
          <span class="tap-code-slot ${x}">${h}</span>
        </div><div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div><div class="tap-chips-row">${w}</div></div>`}else{let v=n.options.map(function(x,h){let S="quiz-opt";return o?h===n.correct?S+=" quiz-opt--correct":h===i&&(S+=" quiz-opt--wrong"):h===i&&(S+=" quiz-opt--selected"),`<button class="${S}" data-lesson-check="${h}" ${o?"disabled":""}>${P(x)}</button>`}).join("");f=`
      <h2 class="u-mb-16">${P(n.q)}</h2><div class="u-stack u-gap-9">${v}</div>`}let u=e+1>=a.length,m=u?"practice":"next-check",r=u?"Дальше: практика":"Следующий вопрос",$=o?`
    <div class="academy-bottom-sheet lesson-drawer ${l?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${l?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${l?"✓ Верно":"Разбор"}</span>
      </div><div class="bs-explain-text">${P(n.explain)}</div><button class="${l?"btn-3d-emerald btn-action-emerald":"btn-3d-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${m}">
        ${l?"ПРОДОЛЖИТЬ ➔":u?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button></div>`:"";return`
    <div class="container ${o?"u-pb-200":"u-pb-32"}">${d}
      ${It()}<div class="topic-badge">Урок · мини-проверка ${e+1} из ${a.length}</div>${f}
      ${$}</div>`}function Q(t){let a=O[T.lessonId],e=wt(a),n=Math.max(0,e.indexOf(t)),i=Math.min(98,Math.round(70+(n+1)/Math.max(1,e.length)*25)),l=Ht(a,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",i,""),s=He(t).replace('<div class="container">',`<div class="container">
      `+l);return s=s.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(d,c){let f=c.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return ut("lesson-code",f,200)}),s}function Oe(){let t=O[T.lessonId],a=Ht(t,"Завершено",100,"✨ Готово"),e=b&&b.streak?b.streak:1,n=Math.min(6,Math.max(1,e%6||6)),i=`
    <div class="sprint-finish-card u-mt-16"><div class="sprint-finish-orb">👑</div><h2 style="font-size:1.45rem;font-weight:800;margin-bottom:8px;">Урок завершён!</h2><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${n} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(l=>`<div class="day-seg ${l<=n?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+30°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">-1 урок</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">03:20</div></div>
      </div></div>`;return De().replace('<div class="container">',`<div class="container">
      `+a).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+i)}function Ae(){return`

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

    </div>`}function Be(t,a,e){let n=Lt(t),i=e?Math.max(0,(a.reviewedToday||1)-1):a.reviewedToday||0,o=i+g.queue.length,l=dt("practice",0,0,{current:i,total:o,remaining:g.queue.length}),s=$t();return`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${l}
      ${Mt({task:t,editorId:"prac-review-editor",codeDraft:g.codeDraft,runStatus:g.runStatus,runOutput:g.runOutput,socraticHints:n,hintLevel:g.hintLevel||0,isSolved:s[t.id]==="solved",mobTab:g.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:g.idx+1<g.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:g.drawerTab||"tests",drawerCollapsed:g.drawerCollapsed,accSliceOpen:!!g.accSliceOpen,accSocratesOpen:!!g.accSocratesOpen,failedAttempts:g.failedAttempts||0,lastSrsResult:g.lastSrsResult||null})}</div>
  `}function qe(t,a){let e=a.dailyLimit>0?`<span class="prac-review-pill">🎯 Лимит: <b>${a.dailyLimit}/день</b></span>`:"",n=t!=="all"?Tt("all").availableToday:0,i=re("practice"),o="",l="";n>0?(o=`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${n})</button>`,l='<a href="#/srs" class="srs-today-zen-link">К плану на день</a>'):i?(o=`<a href="${i.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${k(i.nextLabel)}</a>`,l='<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>'):(o='<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>',l='<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>');let s=n>0?"В этом модуле на сегодня задач нет":a.totalDue>0&&a.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",d=n>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":a.totalDue>0&&a.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.";return`
    <div class="prac-review-wrap">${dt("practice",0,0,{current:a.reviewedToday||0,total:(a.reviewedToday||0)+(a.availableToday||0),remaining:a.availableToday||0})}<div class="prac-review-card"><div class="prac-review-spark" aria-hidden="true">✨</div><h2 class="prac-review-card-h2">${s}</h2><p class="prac-review-card-p">${d}</p><div class="prac-review-pills">${a.reviewedToday>0?`<span class="prac-review-pill">✓ Сделано сегодня: <b>${a.reviewedToday}</b></span>`:`<span class="prac-review-pill">⚡ В очереди: <b>${a.availableToday}</b></span>`}
          ${a.scheduledCount>0?`<span class="prac-review-pill">📅 В расписании: <b>${a.scheduledCount}</b></span>`:""}
          ${e}</div>${o}<div class="srs-today-zen-links">${l}</div></div>
    </div>
  `}function ze(){if(I(),!R.ideTasksReady)return g._tasksLoadingTriggered||(g._tasksLoadingTriggered=!0,Nt().then(()=>{g._tasksLoadingTriggered=!1,R.srsDailyMemo=null,ce(),Pt()}).catch(()=>{g._tasksLoadingTriggered=!1})),`
      <div class="prac-review-wrap">${dt("practice",0,0,{current:0,total:0,remaining:0})}<div class="prac-review-card"><p class="prac-review-card-p">Загружаем банк задач…</p></div>
      </div>
    `;let t=g.domain||"all",a=Tt(t),e=g.active&&g.queue?g.queue[g.idx]:null,n=!!(e&&vt.zenSurrenderedTasks&&vt.zenSurrenderedTasks[String(e.id)]),i=!!(g.active&&(g.runStatus==="pass"||n)&&g._activeDomain===t&&e);if(!i){let o=ct(t,!1);if(o.length>0){let l=g.active&&g.queue?g.queue[g.idx]:null;(!g.active||g._activeDomain!==t||!l||!o.some(d=>d&&d.id===l.id))&&me(o,0,t)}else g.active=!1,g.queue=[],g.idx=0,g._activeDomain=t}if(g.active&&g.queue.length>0){let o=g.queue[g.idx];if(o)return Be(o,a,i)}return qe(t,a)}function Re(t,a,e,n){let i=a.length>0?Math.max(0,a.findIndex(c=>c.id===t.id)):0,o=Lt(t),l=`
    <div style="display:inline-flex;gap:4px;align-items:center;" class="prac-inline-swiper"><button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1" ${a.length<=1?"disabled":""} title="Предыдущая задача">‹</button><span style="font-size:.75rem;font-weight:700;color:var(--ink-muted);">${a.length>0?`${i+1}/${a.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1" ${a.length<=1?"disabled":""} title="Следующая задача">›</button></div>`,d=Mt({task:t,editorId:"prac-code-editor",codeDraft:p.codeDraft,runStatus:p.runStatus,runOutput:p.runOutput,socraticHints:o,hintLevel:p.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:p.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:i+1<a.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:l,backBtnHTML:'<button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:4px 10px;font-size:0.76rem;margin-right:4px;" title="Вернуться к каталогу задач">← К каталогу</button>',drawerTab:p.drawerTab||"tests",drawerCollapsed:p.drawerCollapsed,failedAttempts:p.failedAttempts||0,lastSrsResult:p.lastSrsResult||null,accSliceOpen:!!p.accSliceOpen,accSocratesOpen:!!p.accSocratesOpen});return`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap" style="max-width:1180px;"><div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10"><button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:6px 12px;font-size:0.82rem;font-weight:700;">← Каталог задач (${n} / ${A.length} решено)</button><span style="font-size:0.82rem;color:var(--ink-muted);">Zen IDE тренажёр</span>
        </div><a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:6px 12px;font-size:0.78rem;">Открыть полноэкранный тренажёр ↗</a>
      </div>${d}</div>`}function Ne(t,a){let e=rt(),n="🎯 Все 4 эшелона";if(t==="gaps")n="🎯 Пробелы";else if(t!=="all"){let s=B(t);n=`${s.icon} Эшелон ${s.tier}`}let i="🌐 Все модули";p.catFilter==="python"?i="🐍 Python":p.catFilter==="backend"&&(i="⚙️ Backend");let o=p.tierFilter!=="all"?p.tierFilter.replace("Уровень ","Ур. "):"Все уровни",l="Все статусы";return p.statusFilter==="unsolved"?l="⏳ Не решено":p.statusFilter==="solved"&&(l="✓ Решено"),`
    <div class="prac-chips-bar prac-quick-chips"><label class="prac-chip-select-pill prac-chip prac-chip--echelon ${p.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all" ${t==="all"?"selected":""}>🎯 Все 4 эшелона (${A.length})</option>${e.map(s=>`<option value="${s.id}" ${t===s.id?"selected":""}>${s.icon} Эшелон ${s.tier} · ${s.shortTitle}</option>`).join("")}
          <option value="gaps" ${t==="gaps"?"selected":""}>🎯 Пробелы диагностики</option></select>
        <span class="prac-chip-display">${n} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--cat ${p.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all" ${p.catFilter==="all"?"selected":""}>🌐 Все модули (401)</option><option value="python" ${p.catFilter==="python"?"selected":""}>🐍 Python Core 1.1–1.9</option><option value="backend" ${p.catFilter==="backend"?"selected":""}>⚙️ Backend, SQL, FastAPI, Docker</option></select>
        <span class="prac-chip-display">${i} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--tier ${p.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all" ${p.tierFilter==="all"?"selected":""}>Все уровни (🥚..👑)</option>${a.map(s=>`<option value="${s}" ${p.tierFilter===s?"selected":""}>${s.replace("Уровень ","Ур. ")}</option>`).join("")}
        </select><span class="prac-chip-display">${o} ▾</span>
      </label><button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${p.searchOpen||p.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button><label class="prac-chip-select-pill prac-chip prac-chip--status ${p.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all" ${p.statusFilter==="all"?"selected":""}>Все статусы</option><option value="unsolved" ${p.statusFilter==="unsolved"?"selected":""}>⏳ Не решённые</option><option value="solved" ${p.statusFilter==="solved"?"selected":""}>✓ Решённые</option></select>
        <span class="prac-chip-display">${l} ▾</span>
      </label></div>`}function je(){let t=$t(),a=Ft(t);!p.codeDraft&&Z[p.taskId]&&(p.codeDraft=xt(p.taskId,Z[p.taskId].initialCode));let e=new Set;(b.diagnosticGaps||[]).forEach(u=>{{let m=et[u];m&&(m.taskIds||[]).forEach(r=>{e.add(r)})}});let n=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],i=p.echelonFilter!=="all"&&p.echelonFilter!=="gaps"?ot(p.echelonFilter):p.echelonFilter,o=A.filter(u=>{if(i==="gaps"){if(e.size>0&&!e.has(u.id)||e.size===0&&St(u.id)!=="start")return!1}else if(i!=="all"&&St(u.id)!==i)return!1;if(p.tierFilter!=="all"&&u.tier!==p.tierFilter)return!1;let m=u.id>=240&&u.id<=381||String(u.topic).includes("Python Core");if(p.catFilter==="python"&&!m||p.catFilter==="backend"&&m||p.statusFilter==="solved"&&t[u.id]!=="solved"||p.statusFilter==="unsolved"&&t[u.id]==="solved")return!1;if(p.search){let r=p.search.toLowerCase();if(!String(u.id).includes(r)&&!u.title.toLowerCase().includes(r)&&!u.topic.toLowerCase().includes(r))return!1}return!0}),l=o.find(u=>u.id===p.taskId),s=l||o[0]||Z[p.taskId]||A[0];if(!l&&o.length>0&&s&&s.id!==p.taskId&&(p.taskId=s.id,p.codeDraft=xt(s.id,s.initialCode),p.hintLevel=0,p.runStatus=null,p.runOutput="",te()),p.viewMode==="ide")return Re(s,o,t,a);let d=Ne(i,n),c=p.searchOpen||p.search?`
    <div class="prac-search-bar-row"><input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${k(p.search)}">
      ${p.search?'<button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size:.78rem;" data-clear-prac-search>✕ Очистить</button>':""}</div>`:"",f=o.map(u=>{let m=t[u.id]==="solved",r=se(u.id);return`
      <div class="panel prac-task-card c-prac-card ${m?"is-solved":""}" data-open-prac-task="${u.id}"><div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span class="badge" style="background:rgba(217,119,6,0.15);color:var(--amber);font-size:0.72rem;padding:2px 7px;border-radius:6px;font-weight:700;">${k(u.tier)}</span>
            ${m?`<span class="state-tag state-tag--mastered" style="margin:0;font-size:0.72rem;display:inline-flex;align-items:center;gap:4px;">${y.checkSm}<span>Решено</span></span>`:`<span class="u-fs-72 u-muted">Эшелон ${r}</span>`}</div><div style="font-weight:700;font-size:0.92rem;color:var(--ink);line-height:1.35;">#${u.id} ${k(u.title)}</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;">${k(u.topic||"")}</div></div>
        <div style="display:flex;justify-content:flex-end;align-items:center;font-size:0.75rem;padding-top:8px;border-top:1px solid rgba(255,255,255,0.05);"><span style="color:var(--accent);font-weight:600;">Решать в Zen IDE ➔</span>
        </div></div>
    `}).join("");return`
    <div class="container"><div class="prac-hero-header">
        <div><div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(A)?A.length:404} задачи · 7 уровней (🥚 → 👑)</div><h1>💻 Банк задач (${a} / ${A.length} решено)</h1></div>
        <a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:8px 13px;font-size:.82rem;">Открыть полноэкранный IDE-тренажёр ↗</a>
      </div>${d}
      ${c}<div class="prac-catalog-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));gap:14px;margin-top:16px;">${f||'<div class="panel" style="padding:32px;text-align:center;grid-column:1/-1;color:var(--ink-muted);">Задачи по заданным фильтрам не найдены.</div>'}</div></div>`}function Fe(t,a,e){let{totalMastered:n,totalSrs:i,totalInProg:o,totalAhead:l,totalPct:s,wEm:d,wRb:c,wAm:f,wGr:u}=a;return`
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта"><div class="mx-summary__top">
        <div><h1 class="mx-summary__title">Матрица навыков</h1><p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${n}</b> из <b class="mx-num u-ink">${t.length}</b> освоено</p></div>
        <div class="mx-summary__kpi"><span class="mx-summary__pct">${s}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков"><span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${n}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${o}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${l}</b> впереди</span>
            ${i>0?`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${i}</b> освежить</button>`:""}</div></div>
      </div><div class="mx-seg-bar" aria-label="Шкала распределения уровней">${[["em",d],["rb",c],["am",f],["gr",u]].map(([m,r])=>`<div class="mx-seg-bar__p mx-seg-bar__p--${m}" style="width:${r}%"></div>`).join("")}</div><div class="mx-heat-wrap"><div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты"><button type="button" class="mx-seg__btn ${V==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button><button type="button" class="mx-seg__btn ${V==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button><button type="button" class="mx-seg__btn ${V==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button></div>
        </div><div id="mx-heat-body">${e}</div><div class="mx-heat-preview" id="mx-heat-preview"><span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div></div>
    </section>
  `}function Ue(){I();let t=ge(),a=ve(),e=xe();if(!e.some(h=>String(h.key)===String(At))){let h=ft==="domains"&&e.some(S=>S.key==="python")?"python":e[0]&&e[0].key;h&&Bt(h)}let n=0,i=0,o=0,l=0,s=0;a.forEach(h=>{{s+=G(h.id);let S=$e(h,t);S==="srs"?i++:S==="mastered"?n++:S==="inprogress"?o++:l++}});let d=a.length||1,c=(n/d*100).toFixed(1),f=(i/d*100).toFixed(1),u=(o/d*100).toFixed(1),m={totalMastered:n,totalSrs:i,totalInProg:o,totalAhead:l,totalPct:Math.round(s/d),wEm:c,wRb:f,wAm:u,wGr:Math.max(0,100-Number(c)-Number(f)-Number(u)).toFixed(1)},r=ke(e),$=we(a,r.activeGroup?r.activeGroup.skills:a,t),v=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],x="mx-domains-grid"+(ft==="echelons"?" mx-domains-grid--echelons":"");return`
    <div class="mx-page">${Fe(a,m,$)}<section aria-label="Направления и эшелоны"><div class="${x}">
          ${e.map(h=>`
              <button type="button" class="mx-crystal mx-domain-card ${String(h.key)===String(r.activeGroup&&r.activeGroup.key)?"is-active":""}" data-ui-track="${k(h.key)}">
                <div class="mx-domain-card__head"><div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${k(h.title)}</span>
                    <span class="mx-domain-card__pct ${h.pct>=75?"is-strong":""}">${h.pct}%</span>
                  </div><div class="mx-domain-card__meta"><span class="mx-meta-full"><b class="mx-num">${h.mastered}</b> из <b class="mx-num">${h.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${h.mastered}</b> / <b class="mx-num">${h.total}</b></span>
                    ${h.srsCount>0?`<span class="mx-srs-mini">SRS · ${h.srsCount}</span>`:""}</div></div>
                ${fe(h.pct)}
              </button>`).join("")}</div></section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков"><div class="mx-skills-head">
          <div class="mx-skills-head__top"><div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${r.isGlobalSearch?"Результаты поиска по всем направлениям":k(r.activeGroup?r.activeGroup.title:"")}</h2><p class="mx-skills-head__sub" id="mx-focus-sub">${r.isGlobalSearch?"Найдено навыков: "+r.filtered.length:"Показано "+r.filtered.length+" из "+r.counts.all+" навыков"}</p></div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input id="mx-search-input" type="search" class="mx-search-input" value="${k(zt)}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label></div>
          <div class="mx-controls-bar"><div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${v.map(h=>`
                <button type="button" class="mx-tab" role="tab" aria-selected="${qt===h.id}" data-mx-filter="${h.id}" data-ui-mx-filter="${h.id}">
                  <span>${h.label}</span>
                  <span class="mx-tab__cnt">${r.counts[h.id]}</span>
                </button>
              `).join("")}</div></div>
        </div><div class="mx-skill-list" id="mx-skills-container">${ye(r.filtered,r.isGlobalSearch,r.todayKey)}</div></section>
    </div>
  `}function Ge(t){if(t==="diag")return mt();let a=E[t];if(!a)return'<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>';let e=Wt(a),n=bt[a.stage].title,i="";e==="mastered"?i=`<span class="state-tag state-tag--mastered">${y.check} Пройдено</span>`:e==="available"?i=`<span class="state-tag state-tag--available">${y.dot} Можно начинать</span>`:i=`<span class="state-tag state-tag--locked">${y.lock} Пока закрыто</span>`;let o="";e==="locked"&&(o=`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${Vt(a).map($=>`<a href="#/topic/${$}" class="prereq-pill">${E[$].title}</a>`).join("")}</div></div>`);let l=K[a.id]||[],s=e==="mastered"&&!b.mastered.includes(a.id),d="";e!=="locked"&&(e==="mastered"&&s?d=`<div class="mastery-box"><p class="meta">${y.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:e==="mastered"?d=`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${a.id}">Отменить отметку</button></div>`:d=`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${a.id}">Я уже уверенно знаю эту тему</button></div>`);let c=l.length>0,f=l.filter(function(r){return b.completedLessons.includes(r)}).length,u=a.outline.map(function(r){if(typeof r=="string")return`<li>${y.bullet}<span>${r} <span class="meta">— скоро</span></span></li>`;let $=b.completedLessons.includes(r.lessonId);return`<li><a href="#/lesson/${r.lessonId}">${$?y.check:y.dot}<span>${r.title}${$?' <span class="meta">— пройдено</span>':""}</span></a></li>`}).join(""),m;if(c){let r=a.outline.length-l.length;m=`Готово ${l.length} из ${a.outline.length} уроков модуля, пройдено ${f} из ${l.length}.`+(r>0?" Остальное появится в одной из ближайших сессий.":"")}else m="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return`

    <div class="container">

      <a href="#/map" class="back-link">${y.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${n} · ${a.bonus?"бонус":"модуль № "+a.num}</div>

      <h1 class="u-mb-12">${a.title}</h1>

      ${i}

      <p>${a.summary}</p>

      <h3 style="margin:20px 0 4px;">Что внутри</h3>

      <ul class="outline-list">

        ${u}

      </ul>

      ${o}

      <div class="notice u-mt-16">${m}</div>

      ${d}

    </div>`}function Qe(t){if(t==="diag")return mt();let a=Ge(t),e=Zt[t]||[];if(!e.length)return a;let i=`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">

        ${e.map(o=>{let l=Gt[o];if(!l)return"";let s=at(o),d=ae(o),c=kt[d]||kt[2],f=l.skills.reduce((r,$)=>r+G($.id),0),u=l.skills.length*100,m=l.skills[0];return`

      <div class="panel" style="margin:0;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">

        <div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">

            <span class="echelon-badge ${c.badgeClass}">${c.shortLabel}</span>

            <span class="meta">${f}/${u} MP</span>

          </div>

          <div style="font-weight:700;font-size:.92rem;">Урок ${l.id} · ${q(l.id,l.title)}</div>

          <div class="meta" style="font-size:.78rem;">Навыков: ${l.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">

          ${m?`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${m.id}">Открыть урок ${l.id}</button>`:""}

          <a href="#${s.routePrefix}/unittest/${l.id}" class="btn btn-ghost u-btn-xs">Unit Test ${l.id}</a>

        </div>

      </div>`}).join("")}

      </div>

    </div>`;return a.replace(/<\/div>\s*$/,i+"</div>")}function Ke(t){let a=B(t==="all"?F():t),e=B(F()),n=X();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        <div class="pro-hero-card"><div class="pro-hero-top">
            <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                <span>${a.icon} Эшелон ${a.tier} · ${k(a.shortTitle)}</span>
                <span style="font-size:0.6rem;opacity:0.8;">▼</span>
              </span>
              <span class="u-dim-35">•</span>
              <span>В разработке</span>
            </div><button type="button" class="path-mode-btn c-path-mode-pill c-path-mode-pill--sm" data-set-path-mode="game">
              <span>🎮 Змейка</span>
            </button></div>
          <div class="pro-hero-card-head"><div class="pro-hero-card-left">
              <h2 class="pro-hero-title">${a.icon} ${k(a.title)} — раздел в разработке</h2><p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin:6px 0 12px;">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p></div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${e.id}">К ${k(e.shortTitle)} ➔</button></div>
        </div><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ct(t)}</div></div>
      </div></div>`}function Ye(t,a,e,n,i,o,l){let s=X(),d=`
    <div class="pro-echelon-bar"><nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${i.map(c=>`<button type="button" role="tab" aria-selected="${t===c.id?"true":"false"}" class="pro-echelon-tab-btn ${t===c.id?"is-active":""}" data-select-echelon="${c.id}" title="${k(c.title)}">Эшелон ${c.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button></nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ht.snake}<span>Змейка</span></button></div>`;if(!l){let c=o.filter(j).length,f=o.length>0?Math.round(c/o.length*100):0;return`
      <div class="pro-hero-card"><div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${a}`}</span>
            <span style="font-size:0.62rem;opacity:0.65;" aria-hidden="true">▾</span>
          </button><button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ht.snake}<span>Змейка</span></button></div>
        ${d}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
            <div class="pro-hero-title-row"><h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":k(e.title)}</h1></div>
          </div></div>
        ${_t(f,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}</div>`}return`
    <div class="pro-hero-card c-pro-hero-done"><div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${e.icon} Эшелон ${a}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${o.length} УРОКОВ СДАНЫ</span>
        </div></div>
      ${d}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
          <h2 class="pro-hero-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>${e.icon} Эшелон освоен на 100%</span>
            <span class="c-pro-ready-chip">100% READY</span>
          </h2><p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin-bottom:12px;">
            Поздравляем! Вы закрыли все ${o.length} уроков и задачи Zen IDE этапа «${k(e.title)}».
          </p><div class="pro-hero-meta-badges" style="display:flex;gap:10px;margin-bottom:16px;font-family:var(--font-m,monospace);font-size:0.72rem;"><span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div></div>
      </div><div class="c-pro-done-foot"><button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${n.id}">
          <span>${n.icon} Открыть ${k(`Эшелон ${n.tier}`)}</span>
        </button></div>
      ${_t(100,"Прогресс эшелона")}</div>`}function We(t,a,e){let n=j(t),i=a.findIndex(m=>m.id===t.id)===e,o=[];(t.skills||[]).forEach(m=>{let r=String(m.title||"").match(/\(([^)]+)\)/);if(r&&r[1])r[1].split(",").forEach($=>{let v=$.trim();v&&v.length<24&&!o.includes(v)&&o.push(v)});else{let $=String(m.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();$&&$.length<20&&!o.includes($)&&o.push($)}});let l=it(t),s=Array.isArray(t.skills)?t.skills:[],d=[],c=!1;s.forEach(m=>{let r=String(m.title||m.name||m.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),$=r.match(/^(.*?)\s*\((.*?)\)$/),v=$&&$[1].trim()?$[1].trim():r,x=st(m.id),h=!!(x.fullyCompleted||x.allMaterialsDone),S=i&&!h&&!c;S&&(c=!0);let w="";x.fullyCompleted?w="сдан":x.allMaterialsDone?w="готово":x.doneMaterials>0&&x.mp>0&&(w=`${x.mp}%`),d.push({title:v||"Тема",status:w,state:h?"done":S?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${m.id}"`})}),s.length>0&&d.push({title:"Рубежный зачёт",status:l.isUnitTestPassed?"сдан":"",state:l.isUnitTestPassed?"done":i&&l.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let f="",u="";return l.fullyCompleted?f="100%":l.unitPct>0&&(f=`${l.unitPct}%`,u=l.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:q(t.id,t.title),subtitleHTML:o.length?k(o.slice(0,4).join(", ")):"",chipText:f,chipTitle:u,isDone:n,isActive:i,hasPartial:!l.fullyCompleted&&l.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:d.length>=2?d:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function Ve(){let t=()=>{try{let a=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(a&&e&&globalThis.IntersectionObserver){R.proBeaconObs?.disconnect?.();let n=new IntersectionObserver(i=>{i.forEach(o=>{e.style.display=o.isIntersecting?"none":"inline-flex"})},{threshold:.1});n.observe(a),R.proBeaconObs=n}}catch(a){Dt("views/pro_path",a)}};globalThis.requestAnimationFrame?requestAnimationFrame(t):setTimeout(t,0)}function Ze(){let t=ie().length,a=ne().length,e=ct("all",!1).length,n=t+a+e;if(n<=0)return"";let i=[];return t>0&&i.push(`${t} ${tt(t,"карточка","карточки","карточек")}`),a>0&&i.push(`${a} ${tt(a,"конспект","конспекта","конспектов")}`),e>0&&i.push(`${e} ${tt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС"><div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${n}</span></div><div class="ti-bento-srs__sub">${i.join(" · ")}</div></div>
      <div class="ti-bento-srs__foot"><a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta" style="text-decoration:none;">Повторить</a>
      </div></section>`}function Je(t){t=t||{},I();let a=t.echelon!==void 0?t.echelon:b&&b.selectedEchelon||F(),e=a==="all"?"all":ot(a),{units:n,chapters:i}=Jt(e,U);if(i.forEach((w,D)=>{w.displayNum=D+1}),!n||n.length===0)return Ke(e);let o=n.findIndex(w=>!j(w));o===-1&&(o=Math.max(0,n.length-1));let l=n[o]||n[0]||U[0],s=i.find(w=>w.units.some(D=>D.id===l.id))||i[0]||{num:1,chapterNum:1,title:"Python Core",units:n},d=e==="all"?l.tier||nt("start"):nt(e),c=B(e==="all"?F():e),f=lt(e==="all"?F():e),u=f.pct>=100||n.length>0&&n.every(j);u&&e!=="all"&&setTimeout(()=>{I(),b.celebratedEchelons=b.celebratedEchelons||{},b.celebratedEchelons[e]||(b.celebratedEchelons[e]=!0,J(b),Se())},150);let m=rt(),r=m.map(w=>w.id),$=e==="all"?r.length-1:r.indexOf(e),v=B($>=0&&$+1<r.length?r[$+1]:r[0]||"all"),x=Ye(e,d,c,v,m,n,u),h=he(i.map(w=>{let D=w.units.filter(j).length,H=w.units.length,C=H>0&&D===H;return{eyebrowLabel:`Глава ${w.displayNum||w.chapterNum||w.num}`,title:(w.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(w.units||[]).slice(0,3).map(M=>q(M.id,M.title)).filter(Boolean).join(" · "),pct:C?100:Math.round(D/H*100),isDone:C,isActive:w===s,rows:w.units.map(M=>We(M,n,o))}}));Ve();let S=X();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        ${x}
        ${Ze()}
        ${h}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${l.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${s.units.findIndex(w=>w.id===l.id)+1}</span>
        </button><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ct(a)}</div></div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal"><div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${c.icon}</div><h2 class="echelon-triumph-title">Эшелон ${d} · ${k(c.title)} закрыт!</h2><p class="echelon-triumph-sub">Вы полностью освоили волну «${k(c.title)}» (${k(c.focus.toLowerCase())}).</p><div class="echelon-triumph-metrics"><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${f.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div></div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${v.id}" data-ui-click="close-echelon-triumph">
              <span>${v.icon} Открыть Эшелон ${v.tier}: ${k(v.shortTitle)} ➔</span>
            </button><button type="button" class="btn-ghost" data-ui-click="close-echelon-triumph" style="color:#94a3b8;font-size:0.85rem;cursor:pointer;background:transparent;border:none;">Остаться на этом экране</button></div>
        </div></div>
    </div>`}function Xe(){I();let t=typeof b.sandboxDraft=="string"&&b.sandboxDraft.length>0?b.sandboxDraft:Et;return`
    <div class="container"><h1 class="u-mb-6">Песочница</h1><p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p><div class="sandbox-grid"><div>
          ${ut("code-input",t,"min-height:240px;","")}<div class="u-mt-10 u-row u-gap-10"><button class="btn btn-primary" id="run-btn">${y.play} Запустить</button><span class="meta" id="run-status"></span>
          </div></div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div></div>`}async function ta(){let t=document.getElementById("run-btn"),a=document.getElementById("code-output"),e=document.getElementById("run-status"),n=document.getElementById("code-input").value;I(),b.sandboxDraft=n,J(b),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",a.textContent="";try{let i=await jt({forcePyodide:/\bsqlite3\b/.test(String(n||""))}),o="";i.setStdout({batched:function(l){o+=l+`
`}}),i.setStderr({batched:function(l){o+=l+`
`}});try{i.runPython(n)}catch(l){o+=String(l)}a.textContent=o.trim()||"(программа ничего не вывела)",e.textContent="",Xt(2)}catch(i){a.textContent="Не получилось загрузить Python-движок: "+String(i),e.textContent=""}t.removeAttribute("disabled")}function ea(t,a,e,n,i){let o=i.filter((r,$)=>_.answers[$]===r.correct).length,l=Math.round(o/i.length*100),s=l>=75,d=e?null:U.find(r=>r.id===a),c=d?it(d):null,f=[];c&&!c.allMaterialsDone&&(c.remainingNotes>0&&f.push(`конспектов: ${c.remainingNotes}`),c.remainingDecks>0&&f.push(`колод карточек: ${c.remainingDecks}`),c.remainingTasks>0&&f.push(`задач: ${c.remainingTasks}`));let u=d&&d.skills?d.skills.find(r=>!st(r.id).allMaterialsDone):null,m="Для зачёта нужно набрать не менее 75%.";if(s)if(e)m="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(c&&c.fullyCompleted)m="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let r=c?`${c.unitPct}%`:"20%",$=f.length?` Осталось закрыть: ${f.join(", ")}.`:"";m=`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${r}</b>.${$} 100% появится после прохождения всех материалов темы.`}return`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${y.chevronLeft} На Путь</a>
        <div class="topic-badge">${n}</div></div>
      <div class="microstep-card"><h1>${s?c&&c.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1><p style="font-size:1.04rem;line-height:1.55;margin-top:8px;">Результат: <b>${o} из ${i.length}</b> (${l}%). ${m}</p><div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">${s&&u?`<a href="#${t.routePrefix}/skill/${u.id}" class="btn btn-primary">Допройти материалы темы</a>`:`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${a}">Пройти ещё раз</button></div>
      </div></div>`}function aa(t){let a=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?"><div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div><h2 class="ut-start-title">Готовы начать тест?</h2><p class="ut-start-sub">${t} ${a} · порог 75%</p><button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button><a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${b.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${b.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button><button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button><p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p></div>
    </div>`}function sa(t,a){let e=at(t,a),n=t==="course",i=[],o="";if(n)o=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(v=>{i=i.concat(v.questions.slice(0,2))});else{let v=Qt[t]||e.data.unitTests[t]||Ut.unitTests["1.1"];o=`Рубежный зачёт: ${q(t,v.title)}`,i=v.questions}let l=e.key+":"+t;if(!_||_.stateKey!==l){I();let v=b.unitTestDrafts&&b.unitTestDrafts[l];v&&typeof v=="object"?gt({stateKey:l,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(v.idx)||0),Math.max(0,i.length-1)),answers:Array.isArray(v.answers)?v.answers.slice():[],revealed:!!v.revealed,finished:!!v.finished}):gt({stateKey:l,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let s=(_.answers||[]).filter(v=>v!=null).length,d=!n&&(b.passedUnitTests||[]).includes(t),c=!_.finished&&!_.started&&s===0&&!d&&!b.utSkipStartModal;if(_.finished)return ea(e,t,n,o,i);let f=i[_.idx],u=_.answers[_.idx],m=typeof _.pending=="number"?_.pending:u,r=_.revealed,$=f.options.map((v,x)=>{let h="quiz-opt";return r?x===f.correct?h+=" quiz-opt--correct":x===u&&(h+=" quiz-opt--wrong"):x===m&&(h+=" quiz-opt--pending"),`<button type="button" class="${h}" data-ut-ans="${x}" ${r?"disabled":""}>${x+1}. ${P(v)}</button>`}).join("");return`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${y.chevronLeft} На Путь</a>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:nowrap;min-width:0;">${(b.passedUnitTests||[]).includes(t)&&!n?'<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>':""}<div class="topic-badge">${o} · Вопрос ${_.idx+1} из ${i.length}</div></div>
      </div><div class="quiz-progress"><div class="quiz-progress__bar" style="width:${Math.round(_.idx/i.length*100)}%;"></div></div><div class="microstep-card"><h2 class="u-mb-16">${pt(f.q)}</h2><div class="u-stack u-gap-9">${$}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">${_.idx>0?'<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>':"<span></span>"}
          ${r?`<button type="button" class="btn btn-primary" data-ut-next>${_.idx+1>=i.length?"Завершить зачёт":"Следующий вопрос"} ${y.arrowRight}</button>`:typeof m=="number"?'<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>':"<span></span>"}</div>${r&&b.utShowExplanations?`<div class="notice u-mt-14">${u===f.correct?"✓ Верно! ":"✗ Обрати внимание: "}${P(f.explain)}</div>`:""}</div></div>`+(c?aa(i.length):"")}export{ta as runSandbox,mt as viewDiagnostic,Ae as viewDocsHub,Ie as viewLesson,Ue as viewMap,je as viewPracticeHub,ze as viewPracticeReview,Je as viewProPath,sa as viewPythonUnitTest,Xe as viewSandbox,Qe as viewTopic};
