import{a as oe,b as le}from"./chunk-chunk-3WLY2GA5.js";import{e as _t,i as he}from"./chunk-chunk-7Y7MVDJS.js";import{a as be,b as Ct}from"./chunk-chunk-KGJ6Y6MO.js";import{d as Mt,f as Lt}from"./chunk-chunk-IFZO4L73.js";import{a as ve,b as fe,c as ge,d as $e,e as xe,f as ye,g as ke,h as we,p as Se}from"./chunk-chunk-6OZ3P4U4.js";import{$ as Ot,$a as $t,$b as G,$f as ut,A as D,Ab as X,Ac as Vt,Af as ce,B as K,Bb as Ut,Df as H,Ea as N,Ef as pt,Fa as Rt,Fc as nt,Gc as kt,Hb as Gt,Hc as Zt,Hd as se,Ic as ot,Jc as A,Jd as St,Kb as B,Kd as ae,Lb as tt,Lc as lt,Ma as O,Mc as Jt,Na as Z,Nb as yt,Nc as j,Oa as Nt,Pa as jt,Pf as de,Q as Y,Qb as et,Qc as rt,R as W,Rc as F,Rf as pe,S as P,Tb as Qt,U as vt,Ub as U,V as z,Vb as Kt,Vf as ue,X as _,Xb as st,Y as b,Zb as at,Zf as me,_ as E,_b as it,a as Dt,aa as S,ab as Ft,ba as At,bb as xt,ca as Bt,cb as J,da as ft,ee as ct,f as Pt,fa as V,fe as Tt,ha as qt,ie,ja as zt,je as ne,jf as re,m as k,mb as w,p as Et,rd as Xt,sf as dt,ta as $,td as wt,ua as R,v as ht,va as gt,xa as p,xd as te,y as bt,yc as Yt,zc as Wt,zd as ee}from"./chunk-chunk-EWCOCHDH.js";function _e(){return`
    <div class="container"><a href="#/map" class="back-link">${k.chevronLeft} К карте навыков</a>
      <div class="topic-badge">Диагностика · развилка</div><h1 class="u-mb-12">Основная часть готова</h1><p>Можно сразу увидеть результат. А можно пройти ещё ${W.length} вопросов посложнее — про ООП и алгоритмы. Если пока рано, ничего страшного: эти темы всё равно ждут впереди по программе.</p><div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-goadv>Давай, посложнее</button><button class="btn btn-ghost" data-diag-skipadv>Сразу к результату</button></div>
    </div>`}function Me(){return _(),`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${k.chevronLeft} К результатам</a>
        <div class="topic-badge">Этап 0 · Калибровочная диагностика (Техскрининг)</div></div>
      <h1 class="u-mb-10">Калибровка приоритетов перед стартом</h1><p>${Y.length} вопросов по ключевым темам <b>⚡ Техскрининга</b> — Python Core, словари/хеширование, типизация/GIL, Git, базовый SQL/JOIN, HTTP/REST и Big-O. Это не экзамен, а умная калибровка твоего маршрута:</p><ul style="margin:8px 0 16px 20px;line-height:1.55;"><li>За каждый верный блок связанные навыки автоматически получают <b>50 MP (Знакомство)</b> — ты не тратишь время на очевидное;</li><li>Вопросы с ошибками формируют <b>Очередь приоритета №1 («Пробелы скрининга»)</b> на Дашборде и в модулях;</li><li>В конце по желанию можно открыть продвинутый блок (${W.length} вопросов по ООП и алгоритмам).</li></ul>
      <div class="panel" style="margin-bottom:18px;padding:14px 16px;"><div style="font-weight:700;margin-bottom:6px;">4 волны готовности к рынку:</div><p class="meta u-m0">Программа ведёт последовательно через 4 эшелона: <b>🌱 Старт</b> (первый сервис и отклики) → <b>⚡ Junior</b> (боевой стек и оффер) → <b>🚀 Junior+</b> (продакшен и глубина) → <b>🏛️ Middle и BigTech</b> (System Design, графы/DP и второй стек).</p></div>
      <div class="u-flex u-gap-10 u-wrap u-mt-18"><button class="btn btn-primary" data-diag-start>Начать калибровку (${Y.length} вопросов)</button><a href="#/" class="btn btn-ghost">Пропустить, вернусь позже</a>
      </div></div>`}function mt(){return _(),!E&&b.diagDraft&&typeof b.diagDraft=="object"&&b.diagDraft.stage&&Ot({stage:b.diagDraft.stage,idx:typeof b.diagDraft.idx=="number"?b.diagDraft.idx:0,coreAnswers:Array.isArray(b.diagDraft.coreAnswers)?b.diagDraft.coreAnswers.slice():[],advAnswers:Array.isArray(b.diagDraft.advAnswers)?b.diagDraft.advAnswers.slice():[],revealed:!!b.diagDraft.revealed}),E?E.stage==="core"?Te(Y,"Диагностика"):E.stage==="offer"?_e():E.stage==="advanced"?Te(W,"Диагностика · продвинутый блок"):Ce():Me()}function Te(t,s){if(!E)return Me();let e=E,n=t[e.idx],o=Math.round((e.idx+1)/t.length*100),l=e.stage==="advanced"?e.advAnswers:e.coreAnswers,i=l&&typeof l[e.idx]=="number"?l[e.idx]:void 0,a=i!=null,c=!!e.revealed,u=i===n.correct,v=n.options.map(function(g,m){let y="quiz-opt";return c?m===n.correct?y+=" quiz-opt--correct":m===i&&(y+=" quiz-opt--wrong"):m===i&&(y+=" quiz-opt--selected"),`<button class="${y}" data-diag-answer="${m}" ${c?"disabled":""}><b>${String.fromCharCode(65+m)}.</b> ${H(g)}</button>`}).join(""),d=i===-1,h=`<button class="quiz-opt ${c&&d?"quiz-opt--wrong":d?"quiz-opt--selected":""}" style="margin-top:4px;border-style:dashed;opacity:.92;" data-diag-answer="-1" ${c?"disabled":""}><b>🤷</b> Не знаю — разобрать эту тему с нуля (без угадывания)</button>`,r=e.idx>0?'<button class="btn btn-ghost" data-diag-prev>← Предыдущий вопрос</button>':"<span></span>",f=a?`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${r}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;">${c?"":'<button class="btn btn-clay" data-diag-confirm>✓ Проверить ответ</button>'}
          <button class="btn btn-primary" data-diag-next>${e.idx+1<t.length?"Следующий вопрос":"Завершить блок"} ${k.arrowRight}</button></div>
      </div>`:`<div class="u-mt-16 u-row-between u-gap-10 u-wrap">${r}
        <span class="meta">Выбери вариант ответа (можно изменить выбор до перехода дальше)</span>
      </div>`,x=c?`
    <div class="academy-bottom-sheet ${u?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${u?"✓ Правильно! (Ответ уровня Senior)":i===-1?"🤷 Честный выбор — тема добавлена в маршрут":"✕ Не совсем."}</span>
        <span class="bs-badge">${u?"✓ Верно":"Диагностика"}</span>
      </div><div class="bs-explain-text">${H(n.explain)}</div><div style="display:flex;gap:10px;align-items:center;width:100%;">${e.idx>0?'<button class="btn btn-ghost" style="padding:12px 16px;color:var(--ink-soft);" data-diag-prev>← Назад</button>':""}
        <button class="${u?"btn-action-emerald":"btn-action-ruby"} btn-sprint-cta u-flex-1" data-diag-next>
          ${e.idx+1<t.length?"Следующий вопрос ➔":"Завершить блок ➔"}
        </button></div>
    </div>`:"";return`
    <div class="container ${c?"u-pb-200":"u-pb-32"}"><div class="diag-header-row">
        <a href="#/" class="back-link">${k.chevronLeft} К результатам</a>
        <div class="topic-badge">${s} · вопрос ${e.idx+1} из ${t.length}</div></div>
      <div class="progress-bar"><div class="progress-bar__fill" style="width:${o}%"></div></div><div class="panel"><div class="quiz-question-prompt">${pt(n.text)}</div><div>${v}${h}</div>${c?"":f}</div>${x}</div>`}function Ce(){let t=le(),s=oe(),e=s.reduce(function(a,c){return a+c.score},0),n=s.reduce(function(a,c){return a+c.total},0),o=s.map(function(a){let c=a.total>0?Math.round(a.score/a.total*100):0,u;return a.perfect&&Yt(a.id)?u=`<p class="meta u-moss-deep">${k.check} Подтверждено (100% без ошибок)</p>`:a.perfect?u=`<p class="meta u-moss-deep">✓ Отличный результат (${a.score}/${a.total}). Базовое знакомство (50 MP) зачтено, практика кода впереди.</p>`:a.score===0?u=`<p class="meta" style="color:var(--Danger);">🚨 Тема не пройдена (${a.score}/${a.total}) — добавлена в приоритет №1 с самого начала.</p>`:a.optional?u=`<p class="meta">Частичное знакомство (${c}%) — тема включена в программу с разбором пробелов.</p>`:u=`<p class="meta">Есть пробелы (${a.score}/${a.total}) — добавлено в персональный маршрут Эшелона 1.</p>`,`<div class="panel u-mb-0"><h3>${a.title}</h3><p class="meta">${a.score} из ${a.total} верно (${c}%)</p>${u}</div>`}).join(""),l=(t.gaps||[]).slice(0,8).map(a=>{let c=et[a];return c?`<button class="btn btn-clay" style="padding:6px 11px;font-size:.8rem;" data-py-open-skill="${a}">🚨 ${a.replace("s-","")} · ${c.title}</button>`:""}).join(""),i=`
    <div class="panel" style="margin-top:18px;border-left:4px solid var(--moss);"><div class="topic-badge">Калибровка Матрицы Мастерства выполнена</div><h3 class="u-mb-6">Зачтено базовое знакомство (50 MP): ${t.passedSkills.length} · Пробелов в Очереди №1: ${t.gaps.length}</h3><p class="meta u-mb-10">${t.gaps.length>0?"Темы с ошибками или ответом «Не знаю» НЕ зачтены и поставлены в приоритет №1:":"Все проверенные навыки скрининга получили базовые 50 MP! Для полного мастерства (100 MP) нужно пройти практику кода и тесты."}</p>${l?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${l}</div>`:""}
      <button class="btn-quick-start" data-quick-microstep="">⚡ Начать закрывать пробелы по шагам</button></div>`;return`
    <div class="container"><div class="diag-header-row">
        <a href="#/" class="back-link">${k.chevronLeft} К результатам</a>
        <div class="topic-badge">Диагностика · результат калибровки</div></div>
      <h1 class="u-mb-6">Результат: ${e} из ${n} верно</h1><p class="meta u-mb-18">Честная калибровка: зачтены только темы со 100% верными ответами (на базовый уровень 50 MP), а все ошибки вынесены в очередь изучения.</p><div class="node-grid">${o}</div>${i}<div class="u-flex u-gap-10 u-mt-22 u-wrap"><a href="#/" class="btn btn-primary">К результатам ${k.arrowRight}</a>
        <button class="btn btn-ghost" data-diag-restart>Пройти ещё раз</button></div>
    </div>`}function It(){if(!S)return"";let t=P[S.lessonId];return`<a href="#/topic/${t.nodeId}" class="back-link">${k.chevronLeft} К теме «${D[t.nodeId].title}»</a>`}function Ie(t){if(P[t]){ee(t);let e=S?S.stage:"theory";return e==="theory"?Pe():e==="check"?Ee():e==="practice"?Q("practice"):e==="task"?Q("task"):e==="practice2"?Q("practice2"):e==="task2"?Q("task2"):e==="debug"?Q("debug"):Oe()}let s=Kt(t);return s?be(s.id):'<div class="container"><p>Урок не найден.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>'}function He(t){if(!S)return"";let s=P[S.lessonId],e=s[t],n=e.kind==="command",o=S[t+"Code"],l=Number(S[t+"HintLevel"])||0,i=S[t+"Status"],a=S[t+"Output"],c=S[t+"Message"],v={practice:"практика",task:"итоговое задание",practice2:"практика — часть 2",task2:"итоговое задание — часть 2",debug:"найди и почини ошибку"}[t],d="";for(let L=0;L<l;L++){let M=L===e.hints.length-1;d+=`<div class="hint-box">${M?"<strong>Решение:</strong>":"<strong>Подсказка "+(L+1)+":</strong>"}<pre>${e.hints[L]}</pre></div>`}let h="";i==="running"?h='<p class="meta u-mt-12">Загружаю Python и проверяю…</p>':i==="pass"?h=`<div class="result-box--pass">${k.check} Готово, тест пройден!${a?`

`+a:""}</div>`:i==="fail"?h=`<div class="result-box--fail">Пока не проходит: ${c}${a?`

`+a:""}</div>`:i==="error"&&(h=`<div class="result-box--fail">${a}</div>`);let r=i==="pass",f=wt(s),x=f.indexOf(t),g=x===f.length-1,m=g?"done":f[x+1],T=`<button class="btn btn-primary" data-lesson-next="${m}" ${r?"":"disabled"}>${g?"Завершить урок":m==="practice2"?"Дальше: ещё практика":"Дальше: итоговое задание"} ${k.arrowRight}</button>`,I=n?"data-lesson-verify-cmd":"data-lesson-verify",C=n?`<textarea id="lesson-code" class="code-editor" spellcheck="false" placeholder="${e.placeholder||""}">${o}</textarea>`:`<textarea id="lesson-code" class="code-editor" spellcheck="false">${o}</textarea>`;return`
    <div class="container">${It()}<div class="topic-badge">Урок · ${v}</div><p style="font-size:1.05rem;">${e.prompt}</p>${C}<div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;"><button class="btn btn-primary" ${I}="${t}">${k.play} Проверить</button><button class="btn btn-ghost" data-lesson-hint="${t}" ${l>=e.hints.length?"disabled":""}>Подсказка</button></div>
      ${h}
      ${d}<div class="u-mt-18">${T}</div></div>`}function De(){if(!S)return"";let t=P[S.lessonId],s=K[t.nodeId]||[],e=s.indexOf(S.lessonId),n=e>=0&&e+1<s.length?s[e+1]:null;return`
    <div class="container"><div class="topic-badge">Урок пройден</div><h1 class="u-mb-12">${k.check} «${t.title}» — готово!</h1><p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p><div class="u-flex u-gap-10 u-wrap u-mt-18">${n?`<a href="#/lesson/${n}" class="btn btn-primary">Следующий урок ${k.arrowRight}</a>`:""}
        <a href="#/topic/${t.nodeId}" class="btn btn-ghost">К теме «${D[t.nodeId].title}»</a>
      </div></div>`}function Pe(){if(!S)return"";let t=P[S.lessonId];if(N.lessonId!==S.lessonId){let M=b.lessonDrafts&&b.lessonDrafts[S.lessonId]||{};Rt({lessonId:S.lessonId,stepIdx:typeof M.stepIdx=="number"?M.stepIdx:0,chunkIdx:typeof M.chunkIdx=="number"?M.chunkIdx:0,fullMode:!!M.fullMode})}let s=ue(t.theory,t.title),e=Math.min(N.stepIdx,Math.max(0,s.length-1)),n=s[e],o=s.map((M,q)=>`<button class="microstep-dot ${q===e?"active":q<e?"done":""}" data-lstep-jump="${q}" title="${w(M.title)}"></button>`).join(""),l=pe(n.html),i=l.length,a=Math.min(N.chunkIdx||0,Math.max(0,i-1)),c=Math.min(100,Math.max(10,Math.round((e+(a+1)/Math.max(1,i))/Math.max(1,s.length)*100))),u='<div class="scroll-feed" id="lesson-theory-text">'+l.slice(0,a+1).map((M,q)=>`<div class="feed-chunk ${q<a?"feed-chunk-prev":"feed-chunk-new"} lesson-theory" data-chunk-idx="${q}">${M}</div>`).join("")+"</div>",v=a+1<i,d=a>0||e>0,h=`<button type="button" class="btn btn-ghost c-lesson-back-btn${d?" is-visible":""}" data-chunk-prev="lesson" ${d?"":'disabled aria-hidden="true"'}>← Назад</button>`,r="";v?r='<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-chunk-more="lesson">Понятно, дальше (+5°C) ➔</button>':e+1<s.length?r=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lstep-jump="${e+1}">Следующий шаг (${e+2}/${s.length}) (+5°C)</button>`:r=`<button type="button" class="btn-glass-emerald btn-sprint-cta u-flex-1" data-lesson-next="check">Дальше: мини-проверка (+5°C) ${k.arrowRight}</button>`;let f=e+1>=s.length&&!v,x=lt(1),g=x.skills.filter(M=>G(M.id)<100).length,m=b&&b.streak?b.streak:1,y=Math.min(6,Math.max(1,m%6||6)),T=f?`
    <div class="sprint-finish-card u-mt-12"><div class="sprint-finish-orb">👑</div><h3 class="u-mb-6">Минус 1 тема до скрининга!</h3><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${y} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(M=>`<div class="day-seg ${M<=y?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+10°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">${g} ${yt(g)} (-1)</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">01:45</div></div>
      </div><div class="countdown-shift-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-weight:800;font-size:.9rem;">
          <span>🎯 Готовность: ${x.pct}% ➔ ${Math.min(100,x.pct+2)}%</span>
          <span style="color:var(--moss);">⏳ Осталось ${g} ${yt(g)}!</span>
        </div><div class="cd-bar cd-bar-track"><div class="cd-fill cd-bar-fill" style="width:${Math.max(8,Math.min(100,x.pct+2))}%;"></div></div></div>
    </div>`:"",I=`
    <div class="floating-step-nav" style="display:flex;align-items:center;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--glass-border);flex-wrap:nowrap;flex:none;box-shadow:none;background:transparent;border-left:none;border-right:none;border-bottom:none;border-radius:0;padding-left:0;padding-right:0;">${h}<div style="display:flex;gap:10px;align-items:center;flex:1;justify-content:center;min-width:0;">${r}</div></div>`,C=`
    <details class="cocoon-details cocoon-details--compact u-mt-12"><summary><span>🧭 Навигация: ${w(D[t.nodeId].title)}</span><span class="meta">Все шаги (${s.length}) ▾</span></summary><div class="sprint-step-header"><div class="microstep-dots">${o}</div><span class="meta" style="font-size:.73rem;white-space:nowrap;">Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
      </div>${It()}<h1 style="font-size:1.15rem;margin:6px 0 8px;">${t.title}</h1><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;"><button class="link-quiet" data-lstep-toggle-full>${N.fullMode?"По шагам":"Показать весь текст"}</button><button class="btn btn-primary u-btn-compact" data-lesson-next="check">Дальше: мини-проверка ${k.arrowRight}</button></div>
    </details>`,L=N.fullMode?`${C}<div class="microstep-card"><div class="lesson-theory">${de(t.theory)}</div></div>`:`<div class="card interactive-step-card" style="margin-top:0;display:flex;flex-direction:column;justify-content:space-between;min-height:280px;"><div class="u-flex-1">${u}</div>${I}</div>${T}${C}`;return`
    <div class="container"><div class="sprint-focus-topbar sprint-topbar">
        <a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${w(D[t.nodeId].title)}">✕</a>
        <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
            <span>${w(t.title)}</span>
            <span>Шаг ${e+1}/${s.length}<span class="sr-only"> Микро-шаг ${e+1} из ${s.length}</span></span>
          </div>${Le(c)}</div><span class="sprint-xp-pill">🔥 +10°C</span>
      </div><div id="theory-audio-bar" class="theory-audio-bar ${b.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
        <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>
      ${L}</div>`}function Le(t){return`<div class="sprint-progress-track"><div class="sprint-progress-fill" style="width:${t}%;"></div></div>`}function Ht(t,s,e,n){return`
    <div class="sprint-focus-topbar sprint-topbar"><a href="#/topic/${t.nodeId}" class="sprint-close-btn" title="${w(D[t.nodeId].title)}">✕</a>
      <div class="sprint-progress-wrap"><div class="sprint-progress-meta">
          <span>${w(t.title)}</span>
          <span>${s}</span>
        </div>${Le(e)}</div>${n?`<span class="sprint-xp-pill">${n}</span>`:""}</div><div id="theory-audio-bar" class="theory-audio-bar ${b.audioBarOpen?"u-is-flex":"u-is-hidden"}"><button type="button" class="theory-audio-btn" data-audio-play title="Воспроизвести / Пауза">▶</button><button type="button" class="theory-audio-btn" data-audio-rewind title="Перемотка назад на 10 сек">⏪ -10с</button><button type="button" class="theory-audio-btn" data-audio-rate title="Скорость чтения">1.0x</button><span class="audio-status-text">Аудио-компаньон</span>
      <button type="button" class="theory-audio-btn u-ml-auto" data-audio-close title="Скрыть аудио-бар">✕</button></div>`}function Ee(){if(!S)return"";let t=P[S.lessonId],s=t.checks||[],e=S.checkIdx||0,n=s[e]||{q:"",options:[],correct:0,explain:""},o=S.checkAnswers&&typeof S.checkAnswers[e]=="number"?S.checkAnswers[e]:void 0,l=!!S.checkRevealed,i=o===n.correct,a=Math.min(95,Math.max(45,Math.round(45+(e+1)/Math.max(1,s.length)*20))),c=Ht(t,`Мини-проверка ${e+1}/${s.length}`,a,"🔥 +10°C"),u=n.chips||n.options.length<=6&&n.options.every(x=>x.length<=22&&!x.includes(`
`))&&(/\[|`|%|==|\+=|def|hash|len|index/.test(n.q)||n.options.length<=4),v="";if(u){let x=o!==void 0?n.options[o]:null,g=o!==void 0?l?i?"filled selected-correct":"filled selected-wrong":"filled":"empty",m=x?w(x):"[ ? ]",y=n.q;y.includes("`")&&(y=y.replace(/`([^`]+)`/g,'<span class="inline-code-pill">$1</span>'));let T=n.options.map(function(I,C){let L="tap-chip";return l?C===n.correct?L+=" selected-correct":C===o&&(L+=" selected-wrong"):C===o&&(L+=" selected"),`<button type="button" class="${L}" data-lesson-check="${C}" ${l?"disabled":""}>${w(I)}</button>`}).join("");v=`
      <div class="tap-chip-card"><p style="font-size:1.02rem;line-height:1.52;margin-bottom:12px;color:var(--ink);">${y}</p><div class="tap-code-slot-container"><span style="color:var(--ink-soft);font-size:.84rem;">Подстановка: </span>
          <span class="tap-code-slot ${g}">${m}</span>
        </div><div class="tap-chips-bank-label">Банк токенов (Zero-Keyboard Scaffolding):</div><div class="tap-chips-row">${T}</div></div>`}else{let x=n.options.map(function(g,m){let y="quiz-opt";return l?m===n.correct?y+=" quiz-opt--correct":m===o&&(y+=" quiz-opt--wrong"):m===o&&(y+=" quiz-opt--selected"),`<button class="${y}" data-lesson-check="${m}" ${l?"disabled":""}>${H(g)}</button>`}).join("");v=`
      <h2 class="u-mb-16">${H(n.q)}</h2><div class="u-stack u-gap-9">${x}</div>`}let d=e+1>=s.length,h=d?"practice":"next-check",r=d?"Дальше: практика":"Следующий вопрос",f=l?`
    <div class="academy-bottom-sheet lesson-drawer ${i?"academy-bottom-sheet--correct":"academy-bottom-sheet--wrong"}"><div class="bs-title-row">
        <span>${i?"✓ Правильно!":"✕ Не совсем."}</span>
        <span class="bs-badge">${i?"✓ Верно":"Разбор"}</span>
      </div><div class="bs-explain-text">${H(n.explain)}</div><button class="${i?"btn-3d-emerald btn-action-emerald":"btn-3d-ruby btn-action-ruby"} btn-sprint-cta" data-lesson-next="${h}">
        ${i?"ПРОДОЛЖИТЬ ➔":d?"ПРОДОЛЖИТЬ (ПРАКТИКА) ➔":"ПРОДОЛЖИТЬ ➔"}
      </button></div>`:"";return`
    <div class="container ${l?"u-pb-200":"u-pb-32"}">${c}
      ${It()}<div class="topic-badge">Урок · мини-проверка ${e+1} из ${s.length}</div>${v}
      ${f}</div>`}function Q(t){if(!S)return"";let s=P[S.lessonId],e=wt(s),n=Math.max(0,e.indexOf(t)),o=Math.min(98,Math.round(70+(n+1)/Math.max(1,e.length)*25)),i=Ht(s,{practice:"Практика",task:"Задание",practice2:"Практика 2",task2:"Задание 2",debug:"Отладка"}[t]||"Практика",o,""),a=He(t).replace('<div class="container">',`<div class="container">
      `+i);return a=a.replace(/<textarea id="lesson-code"[^>]*>([\s\S]*?)<\/textarea>/,function(c,u){let v=u.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");return ut("lesson-code",v,200)}),a}function Oe(){if(!S)return"";let t=P[S.lessonId],s=Ht(t,"Завершено",100,"✨ Готово"),e=b&&b.streak?b.streak:1,n=Math.min(6,Math.max(1,e%6||6)),o=`
    <div class="sprint-finish-card u-mt-16"><div class="sprint-finish-orb">👑</div><h2 style="font-size:1.45rem;font-weight:800;margin-bottom:8px;">Урок завершён!</h2><div class="daily-activity-strip"><div class="daily-activity-head">
          <span>✓ Дневная активность выполнена!</span>
          <span class="active-accent">${n} / 6</span>
        </div><div class="daily-week-segments">${[1,2,3,4,5,6].map(i=>`<div class="day-seg ${i<=n?"done":""}"></div>`).join("")}</div></div>
      <div class="stats-grid-2x2"><div class="stat-card">
          <div class="stat-head">ПРОГРЕВ ТЕМЫ</div><div class="stat-val">+30°C</div></div>
        <div class="stat-card emerald"><div class="stat-head">ДО СКРИНИНГА</div><div class="stat-val">-1 урок</div></div>
        <div class="stat-card emerald"><div class="stat-head">ТОЧНОСТЬ</div><div class="stat-val">100 %</div></div>
        <div class="stat-card"><div class="stat-head">ВРЕМЯ СЕССИИ</div><div class="stat-val">03:20</div></div>
      </div></div>`;return De().replace('<div class="container">',`<div class="container">
      `+s).replace("<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>",`<p>Теория, мини-проверка, практика и итоговое задание — всё пройдено.</p>
`+o)}function Ae(){return`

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

    </div>`}function Be(t,s,e){let n=Lt(t),o=e?Math.max(0,(s.reviewedToday||1)-1):s.reviewedToday||0,l=o+$.queue.length,i=dt("practice",0,0,{current:o,total:l,remaining:$.queue.length}),a=$t();return`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide u-mw-1180 u-mx-auto u-w-full u-box">${i}
      ${Mt({task:t,editorId:"prac-review-editor",codeDraft:$.codeDraft,runStatus:$.runStatus,runOutput:$.runOutput,socraticHints:n,hintLevel:$.hintLevel||0,isSolved:a[t.id]==="solved",mobTab:$.mobileTab==="code"?"code":"spec",context:"practice_review",nextBtnLabel:$.idx+1<$.queue.length?"Следующая задача":"Завершить повтор",nextBtnAttr:"data-prac-review-next",runBtnAttr:`data-prac-review-run="${t.id}"`,resetBtnAttr:`data-prac-review-reset="${t.id}"`,hintBtnAttr:"data-prac-review-hint",mobTabAttr:"data-prac-review-mob-tab",backBtnHTML:"",drawerTab:$.drawerTab||"tests",drawerCollapsed:$.drawerCollapsed,accSliceOpen:!!$.accSliceOpen,accSocratesOpen:!!$.accSocratesOpen,failedAttempts:$.failedAttempts||0,lastSrsResult:$.lastSrsResult||null})}</div>
  `}function qe(t,s){let e=s.dailyLimit>0?`<span class="prac-review-pill">🎯 Лимит: <b>${s.dailyLimit}/день</b></span>`:"",n=t!=="all"?Tt("all").availableToday:0,o=re("practice"),l="",i="";n>0?(l=`<button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta" data-prac-review-domain="all">Показать все модули (${n})</button>`,i='<a href="#/srs" class="srs-today-zen-link">К плану на день</a>'):o?(l=`<a href="${o.href}" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">${w(o.nextLabel)}</a>`,i='<a href="#/srs" class="srs-today-zen-link">К плану на день</a><a href="#/practice" class="srs-today-zen-link">Новые задачи</a>'):(l='<a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta prac-review-cta">К плану на день</a>',i='<a href="#/practice" class="srs-today-zen-link">Перейти к новым задачам</a>');let a=n>0?"В этом модуле на сегодня задач нет":s.totalDue>0&&s.dailyLimit>0?"Дневной лимит на сегодня выполнен":"Очередь практики чиста",c=n>0?"Можно переключиться на «Все модули» или вернуться к плану на день.":s.totalDue>0&&s.dailyLimit>0?"Оставшиеся задачи перенесены на следующий учебный день. При желании можно продолжить другие потоки или решить новые задачи.":"Все изученные задачи в тонусе. Решайте новые задачи, и они появятся здесь по расписанию повторений.";return`
    <div class="prac-review-wrap">${dt("practice",0,0,{current:s.reviewedToday||0,total:(s.reviewedToday||0)+(s.availableToday||0),remaining:s.availableToday||0})}<div class="prac-review-card"><div class="prac-review-spark" aria-hidden="true">✨</div><h2 class="prac-review-card-h2">${a}</h2><p class="prac-review-card-p">${c}</p><div class="prac-review-pills">${s.reviewedToday>0?`<span class="prac-review-pill">✓ Сделано сегодня: <b>${s.reviewedToday}</b></span>`:`<span class="prac-review-pill">⚡ В очереди: <b>${s.availableToday}</b></span>`}
          ${s.scheduledCount>0?`<span class="prac-review-pill">📅 В расписании: <b>${s.scheduledCount}</b></span>`:""}
          ${e}</div>${l}<div class="srs-today-zen-links">${i}</div></div>
    </div>
  `}function ze(){if(_(),!z.ideTasksReady)return $._tasksLoadingTriggered||($._tasksLoadingTriggered=!0,Nt().then(()=>{$._tasksLoadingTriggered=!1,z.srsDailyMemo=null,ce(),Pt()}).catch(()=>{$._tasksLoadingTriggered=!1})),`
      <div class="prac-review-wrap">${dt("practice",0,0,{current:0,total:0,remaining:0})}<div class="prac-review-card"><p class="prac-review-card-p">Загружаем банк задач…</p></div>
      </div>
    `;let t=$.domain||"all",s=Tt(t),e=$.active&&$.queue?$.queue[$.idx]:null,n=!!(e&&vt.zenSurrenderedTasks&&vt.zenSurrenderedTasks[String(e.id)]),o=!!($.active&&($.runStatus==="pass"||n)&&$._activeDomain===t&&e);if(!o){let l=ct(t,!1);if(l.length>0){let i=$.active&&$.queue?$.queue[$.idx]:null;(!$.active||$._activeDomain!==t||!i||!l.some(c=>c&&c.id===i.id))&&me(l,0,t)}else $.active=!1,$.queue=[],$.idx=0,$._activeDomain=t}if($.active&&$.queue.length>0){let l=$.queue[$.idx];if(l)return Be(l,s,o)}return qe(t,s)}function Re(t,s,e,n){let o=s.length>0?Math.max(0,s.findIndex(u=>u.id===t.id)):0,l=Lt(t),i=`
    <div style="display:inline-flex;gap:4px;align-items:center;" class="prac-inline-swiper"><button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="-1" ${s.length<=1?"disabled":""} title="Предыдущая задача">‹</button><span style="font-size:.75rem;font-weight:700;color:var(--ink-muted);">${s.length>0?`${o+1}/${s.length}`:"0/0"}</span>
      <button type="button" class="btn btn-ghost u-btn-micro" data-prac-step="1" ${s.length<=1?"disabled":""} title="Следующая задача">›</button></div>`,c=Mt({task:t,editorId:"prac-code-editor",codeDraft:p.codeDraft,runStatus:p.runStatus,runOutput:p.runOutput,socraticHints:l,hintLevel:p.hintLevel||0,isSolved:e[t.id]==="solved",mobTab:p.mobileTab==="code"?"code":"spec",context:"hub",nextBtnLabel:o+1<s.length?"Следующая задача":"К каталогу задач",nextBtnAttr:`data-prac-next-task="${t.id}"`,runBtnAttr:`data-prac-run="${t.id}"`,resetBtnAttr:`data-prac-reset="${t.id}"`,hintBtnAttr:"data-prac-hint",mobTabAttr:"data-prac-mob-tab",swiperHTML:i,backBtnHTML:'<button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:4px 10px;font-size:0.76rem;margin-right:4px;" title="Вернуться к каталогу задач">← К каталогу</button>',drawerTab:p.drawerTab||"tests",drawerCollapsed:p.drawerCollapsed,failedAttempts:p.failedAttempts||0,lastSrsResult:p.lastSrsResult||null,accSliceOpen:!!p.accSliceOpen,accSocratesOpen:!!p.accSocratesOpen});return`
    <div class="container cards-hub-container lesson-monolith-shell lesson-monolith-shell--wide practice-hub-ide-wrap" style="max-width:1180px;"><div class="u-row-between u-mb-12">
        <div class="u-row u-gap-10"><button type="button" class="btn btn-ghost" data-prac-back-catalog style="padding:6px 12px;font-size:0.82rem;font-weight:700;">← Каталог задач (${n} / ${O.length} решено)</button><span style="font-size:0.82rem;color:var(--ink-muted);">Zen IDE тренажёр</span>
        </div><a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:6px 12px;font-size:0.78rem;">Открыть полноэкранный тренажёр ↗</a>
      </div>${c}</div>`}function Ne(t,s){let e=rt(),n="🎯 Все 4 эшелона";if(t==="gaps")n="🎯 Пробелы";else if(t!=="all"){let a=A(t);n=`${a.icon} Эшелон ${a.tier}`}let o="🌐 Все модули";p.catFilter==="python"?o="🐍 Python":p.catFilter==="backend"&&(o="⚙️ Backend");let l=p.tierFilter!=="all"?p.tierFilter.replace("Уровень ","Ур. "):"Все уровни",i="Все статусы";return p.statusFilter==="unsolved"?i="⏳ Не решено":p.statusFilter==="solved"&&(i="✓ Решено"),`
    <div class="prac-chips-bar prac-quick-chips"><label class="prac-chip-select-pill prac-chip prac-chip--echelon ${p.echelonFilter!=="all"?"is-active active":""}" title="Фильтр по эшелону собеседования">
        <select id="prac-echelon-filter" class="prac-chip-select">
          <option value="all" ${t==="all"?"selected":""}>🎯 Все 4 эшелона (${O.length})</option>${e.map(a=>`<option value="${a.id}" ${t===a.id?"selected":""}>${a.icon} Эшелон ${a.tier} · ${a.shortTitle}</option>`).join("")}
          <option value="gaps" ${t==="gaps"?"selected":""}>🎯 Пробелы диагностики</option></select>
        <span class="prac-chip-display">${n} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--cat ${p.catFilter!=="all"?"is-active active":""}" title="Фильтр по стеку">
        <select id="prac-cat-filter" class="prac-chip-select">
          <option value="all" ${p.catFilter==="all"?"selected":""}>🌐 Все модули (401)</option><option value="python" ${p.catFilter==="python"?"selected":""}>🐍 Python Core 1.1–1.9</option><option value="backend" ${p.catFilter==="backend"?"selected":""}>⚙️ Backend, SQL, FastAPI, Docker</option></select>
        <span class="prac-chip-display">${o} ▾</span>
      </label><label class="prac-chip-select-pill prac-chip prac-chip--tier ${p.tierFilter!=="all"?"is-active active":""}" title="Фильтр по уровню сложности">
        <select id="prac-tier-filter" class="prac-chip-select">
          <option value="all" ${p.tierFilter==="all"?"selected":""}>Все уровни (🥚..👑)</option>${s.map(a=>`<option value="${a}" ${p.tierFilter===a?"selected":""}>${a.replace("Уровень ","Ур. ")}</option>`).join("")}
        </select><span class="prac-chip-display">${l} ▾</span>
      </label><button type="button" class="prac-chip-btn prac-chip prac-search-toggle ${p.searchOpen||p.search?"is-active active":""}" data-toggle-prac-search title="Поиск задачи">🔍</button><label class="prac-chip-select-pill prac-chip prac-chip--status ${p.statusFilter!=="all"?"is-active active":""}" title="Фильтр по статусу решения">
        <select id="prac-status-filter" class="prac-chip-select">
          <option value="all" ${p.statusFilter==="all"?"selected":""}>Все статусы</option><option value="unsolved" ${p.statusFilter==="unsolved"?"selected":""}>⏳ Не решённые</option><option value="solved" ${p.statusFilter==="solved"?"selected":""}>✓ Решённые</option></select>
        <span class="prac-chip-display">${i} ▾</span>
      </label></div>`}function je(){let t=$t(),s=Ft(t);!p.codeDraft&&Z[p.taskId]&&(p.codeDraft=xt(p.taskId,Z[p.taskId].initialCode));let e=new Set;(b.diagnosticGaps||[]).forEach(d=>{{let h=et[d];h&&(h.taskIds||[]).forEach(r=>{e.add(r)})}});let n=["🥚 Уровень 1","🐣 Уровень 2","🐢 Уровень 3","🦊 Уровень 4","🦅 Уровень 5","🦁 Уровень 6","👑 Уровень 7"],o=p.echelonFilter!=="all"&&p.echelonFilter!=="gaps"?ot(p.echelonFilter):p.echelonFilter,l=O.filter(d=>{if(o==="gaps"){if(e.size>0&&!e.has(d.id)||e.size===0&&St(d.id)!=="start")return!1}else if(o!=="all"&&St(d.id)!==o)return!1;if(p.tierFilter!=="all"&&d.tier!==p.tierFilter)return!1;let h=d.id>=240&&d.id<=381||String(d.topic).includes("Python Core");if(p.catFilter==="python"&&!h||p.catFilter==="backend"&&h||p.statusFilter==="solved"&&t[d.id]!=="solved"||p.statusFilter==="unsolved"&&t[d.id]==="solved")return!1;if(p.search){let r=p.search.toLowerCase();if(!String(d.id).includes(r)&&!d.title.toLowerCase().includes(r)&&!String(d.topic||"").toLowerCase().includes(r))return!1}return!0}),i=l.find(d=>d.id===p.taskId),a=i||l[0]||Z[p.taskId]||O[0];if(!i&&l.length>0&&a&&a.id!==p.taskId&&(p.taskId=a.id,p.codeDraft=xt(a.id,a.initialCode),p.hintLevel=0,p.runStatus=null,p.runOutput="",te()),p.viewMode==="ide")return Re(a,l,t,s);let c=Ne(o,n),u=p.searchOpen||p.search?`
    <div class="prac-search-bar-row"><input id="prac-search-input" type="text" class="code-editor prac-search-field" placeholder="Поиск по названию или #ID…" value="${w(p.search)}">
      ${p.search?'<button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size:.78rem;" data-clear-prac-search>✕ Очистить</button>':""}</div>`:"",v=l.map(d=>{let h=t[d.id]==="solved",r=ae(d.id);return`
      <div class="panel prac-task-card c-prac-card ${h?"is-solved":""}" data-open-prac-task="${d.id}"><div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span class="badge" style="background:rgba(217,119,6,0.15);color:var(--amber);font-size:0.72rem;padding:2px 7px;border-radius:6px;font-weight:700;">${w(d.tier)}</span>
            ${h?`<span class="state-tag state-tag--mastered" style="margin:0;font-size:0.72rem;display:inline-flex;align-items:center;gap:4px;">${k.checkSm}<span>Решено</span></span>`:`<span class="u-fs-72 u-muted">Эшелон ${r}</span>`}</div><div style="font-weight:700;font-size:0.92rem;color:var(--ink);line-height:1.35;">#${d.id} ${w(d.title)}</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;">${w(d.topic||"")}</div></div>
        <div style="display:flex;justify-content:flex-end;align-items:center;font-size:0.75rem;padding-top:8px;border-top:1px solid rgba(255,255,255,0.05);"><span style="color:var(--accent);font-weight:600;">Решать в Zen IDE ➔</span>
        </div></div>
    `}).join("");return`
    <div class="container"><div class="prac-hero-header">
        <div><div class="topic-badge">Интегрированный тренажёр с IDE · ${Array.isArray(O)?O.length:404} задачи · 7 уровней (🥚 → 👑)</div><h1>💻 Банк задач (${s} / ${O.length} решено)</h1></div>
        <a href="practice_ide.html" target="_blank" class="btn btn-ghost" style="padding:8px 13px;font-size:.82rem;">Открыть полноэкранный IDE-тренажёр ↗</a>
      </div>${c}
      ${u}<div class="prac-catalog-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));gap:14px;margin-top:16px;">${v||'<div class="panel" style="padding:32px;text-align:center;grid-column:1/-1;color:var(--ink-muted);">Задачи по заданным фильтрам не найдены.</div>'}</div></div>`}function Fe(t,s,e){let{totalMastered:n,totalSrs:o,totalInProg:l,totalAhead:i,totalPct:a,wEm:c,wRb:u,wAm:v,wGr:d}=s;return`
    <section class="mx-summary" aria-label="Сводка зрелости и тепловая карта"><div class="mx-summary__top">
        <div><h1 class="mx-summary__title">Матрица навыков</h1><p class="mx-summary__sub">Карта зрелости Python Backend · <b class="mx-num u-ink">${n}</b> из <b class="mx-num u-ink">${t.length}</b> освоено</p></div>
        <div class="mx-summary__kpi"><span class="mx-summary__pct">${a}<span class="mx-summary__pct-sign">%</span></span>
          <div class="mx-kpi-dock" role="group" aria-label="Сводка статусов навыков"><span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--emerald u-m0"></span><b>${n}</b> освоено</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--amber u-m0"></span><b>${l}</b> в работе</span>
            <span class="mx-kpi-dock__item"><span class="mx-st-dot mx-st-dot--graphite u-m0"></span><b>${i}</b> впереди</span>
            ${o>0?`<button type="button" class="mx-kpi-dock__item mx-kpi-dock__item--ruby" data-ui-click="focus-matrix-srs"><span class="mx-st-dot mx-st-dot--ruby u-m0"></span><b class="mx-num">${o}</b> освежить</button>`:""}</div></div>
      </div><div class="mx-seg-bar" aria-label="Шкала распределения уровней">${[["em",c],["rb",u],["am",v],["gr",d]].map(([h,r])=>`<div class="mx-seg-bar__p mx-seg-bar__p--${h}" style="width:${r}%"></div>`).join("")}</div><div class="mx-heat-wrap"><div class="mx-heat-head">
          <div class="mx-seg" id="mx-heat-seg" role="tablist" aria-label="Срез тепловой карты"><button type="button" class="mx-seg__btn ${V==="all"?"is-active":""}" data-mx-heatmode="all" data-ui-click="set-matrix-heat" data-ui-arg="all">Общая</button><button type="button" class="mx-seg__btn ${V==="domains"?"is-active":""}" data-mx-heatmode="domains" data-ui-click="set-matrix-heat" data-ui-arg="domains">Направления</button><button type="button" class="mx-seg__btn ${V==="echelons"?"is-active":""}" data-mx-heatmode="echelons" data-ui-click="set-matrix-heat" data-ui-arg="echelons">Эшелоны</button></div>
        </div><div id="mx-heat-body">${e}</div><div class="mx-heat-preview" id="mx-heat-preview"><span class="mx-heat-hint--desktop u-muted">Наведите на квадратик для просмотра темы</span>
          <span class="mx-heat-hint--touch u-muted">Нажмите на ячейку, чтобы открыть навык</span>
        </div></div>
    </section>
  `}function Ue(){_();let t=ge(),s=ve(),e=xe();if(!e.some(m=>String(m.key)===String(At))){let m=ft==="domains"&&e.some(y=>y.key==="python")?"python":e[0]&&e[0].key;m&&Bt(m)}let n=0,o=0,l=0,i=0,a=0;s.forEach(m=>{{a+=G(m.id);let y=$e(m,t);y==="srs"?o++:y==="mastered"?n++:y==="inprogress"?l++:i++}});let c=s.length||1,u=(n/c*100).toFixed(1),v=(o/c*100).toFixed(1),d=(l/c*100).toFixed(1),h={totalMastered:n,totalSrs:o,totalInProg:l,totalAhead:i,totalPct:Math.round(a/c),wEm:u,wRb:v,wAm:d,wGr:Math.max(0,100-Number(u)-Number(v)-Number(d)).toFixed(1)},r=ke(e),f=we(s,r.activeGroup?r.activeGroup.skills:s,t),x=[{id:"all",label:"Все"},{id:"inprogress",label:"В работе"},{id:"srs",label:"Освежить"},{id:"mastered",label:"Освоено"},{id:"ahead",label:"Впереди"}],g="mx-domains-grid"+(ft==="echelons"?" mx-domains-grid--echelons":"");return`
    <div class="mx-page">${Fe(s,h,f)}<section aria-label="Направления и эшелоны"><div class="${g}">
          ${e.map(m=>`
              <button type="button" class="mx-crystal mx-domain-card ${String(m.key)===String(r.activeGroup&&r.activeGroup.key)?"is-active":""}" data-ui-track="${w(m.key)}">
                <div class="mx-domain-card__head"><div class="mx-domain-card__top">
                    <span class="mx-domain-card__name">${w(m.title)}</span>
                    <span class="mx-domain-card__pct ${m.pct>=75?"is-strong":""}">${m.pct}%</span>
                  </div><div class="mx-domain-card__meta"><span class="mx-meta-full"><b class="mx-num">${m.mastered}</b> из <b class="mx-num">${m.total}</b> освоено</span>
                    <span class="mx-meta-short"><b class="mx-num">${m.mastered}</b> / <b class="mx-num">${m.total}</b></span>
                    ${m.srsCount>0?`<span class="mx-srs-mini">SRS · ${m.srsCount}</span>`:""}</div></div>
                ${fe(m.pct)}
              </button>`).join("")}</div></section>
      <section class="mx-crystal mx-skills-panel" id="mx-skills-section" aria-label="Список навыков"><div class="mx-skills-head">
          <div class="mx-skills-head__top"><div>
              <h2 class="mx-skills-head__title" id="mx-focus-title">${r.isGlobalSearch?"Результаты поиска по всем направлениям":w(r.activeGroup?r.activeGroup.title:"")}</h2><p class="mx-skills-head__sub" id="mx-focus-sub">${r.isGlobalSearch?"Найдено навыков: "+r.filtered.length:"Показано "+r.filtered.length+" из "+r.counts.all+" навыков"}</p></div>
            <label class="mx-search-wrap" aria-label="Поиск по всем навыкам">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="u-muted u-shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input id="mx-search-input" type="search" class="mx-search-input" value="${w(zt)}" data-ui-input="search-matrix-skills" placeholder="Найти навык...">
            </label></div>
          <div class="mx-controls-bar"><div class="mx-tablist" id="mx-filter-tablist" role="tablist" aria-label="Фильтр навыков">
              ${x.map(m=>`
                <button type="button" class="mx-tab" role="tab" aria-selected="${qt===m.id}" data-mx-filter="${m.id}" data-ui-mx-filter="${m.id}">
                  <span>${m.label}</span>
                  <span class="mx-tab__cnt">${r.counts[m.id]}</span>
                </button>
              `).join("")}</div></div>
        </div><div class="mx-skill-list" id="mx-skills-container">${ye(r.filtered,r.isGlobalSearch,r.todayKey)}</div></section>
    </div>
  `}function Ge(t){if(t==="diag")return mt();let s=D[t];if(!s)return'<div class="container"><p>Тема не найдена.</p><a href="#/map" class="btn btn-ghost">К карте</a></div>';let e=Wt(s),n=bt[s.stage].title,o="";e==="mastered"?o=`<span class="state-tag state-tag--mastered">${k.check} Пройдено</span>`:e==="available"?o=`<span class="state-tag state-tag--available">${k.dot} Можно начинать</span>`:o=`<span class="state-tag state-tag--locked">${k.lock} Пока закрыто</span>`;let l="";e==="locked"&&(l=`<div class="notice"><strong>Нужно сначала закрыть:</strong><div class="prereq-list">${Vt(s).map(f=>`<a href="#/topic/${f}" class="prereq-pill">${D[f].title}</a>`).join("")}</div></div>`);let i=K[s.id]||[],a=e==="mastered"&&!b.mastered.includes(s.id),c="";e!=="locked"&&(e==="mastered"&&a?c=`<div class="mastery-box"><p class="meta">${k.check} Все уроки модуля пройдены по-настоящему — эта тема закрыта честно, без ручной отметки.</p></div>`:e==="mastered"?c=`<div class="mastery-box"><p class="meta u-mb-8">Отмечено как известная тема.</p><button class="btn btn-ghost" data-unmaster="${s.id}">Отменить отметку</button></div>`:c=`<div class="mastery-box"><p class="meta u-mb-8">Можно пройти по урокам ниже, а если тема и так знакома целиком — отметить вручную, чтобы двигаться по дереву дальше.</p><button class="btn btn-clay" data-master="${s.id}">Я уже уверенно знаю эту тему</button></div>`);let u=i.length>0,v=i.filter(function(r){return b.completedLessons.includes(r)}).length,d=s.outline.map(function(r){if(typeof r=="string")return`<li>${k.bullet}<span>${r} <span class="meta">— скоро</span></span></li>`;let f=b.completedLessons.includes(r.lessonId);return`<li><a href="#/lesson/${r.lessonId}">${f?k.check:k.dot}<span>${r.title}${f?' <span class="meta">— пройдено</span>':""}</span></a></li>`}).join(""),h;if(u){let r=s.outline.length-i.length;h=`Готово ${i.length} из ${s.outline.length} уроков модуля, пройдено ${v} из ${i.length}.`+(r>0?" Остальное появится в одной из ближайших сессий.":"")}else h="Полный урок ещё не готов: сначала короткая теория и мгновенная мини-проверка, потом практика с подсказками и итоговое задание. Появится в одной из ближайших сессий.";return`

    <div class="container">

      <a href="#/map" class="back-link">${k.chevronLeft} К карте навыков</a>

      <div class="topic-badge">${n} · ${s.bonus?"бонус":"модуль № "+s.num}</div>

      <h1 class="u-mb-12">${s.title}</h1>

      ${o}

      <p>${s.summary}</p>

      <h3 style="margin:20px 0 4px;">Что внутри</h3>

      <ul class="outline-list">

        ${d}

      </ul>

      ${l}

      <div class="notice u-mt-16">${h}</div>

      ${c}

    </div>`}function Qe(t){if(t==="diag")return mt();let s=Ge(t),e=Zt[t]||[];if(!e.length)return s;let o=`

    <div class="panel u-mt-18">

      <div class="topic-badge">Двусторонняя синхронизация с 7 модулями Мастерства</div>

      <h3 class="u-mb-8">Связанные уроки (теория, флеш-карточки и задачи в IDE)</h3>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">

        ${e.map(l=>{let i=Gt[l];if(!i)return"";let a=st(l),c=se(l),u=kt[c]||kt[2],v=i.skills.reduce((r,f)=>r+G(f.id),0),d=i.skills.length*100,h=i.skills[0];return`

      <div class="panel" style="margin:0;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">

        <div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">

            <span class="echelon-badge ${u.badgeClass}">${u.shortLabel}</span>

            <span class="meta">${v}/${d} MP</span>

          </div>

          <div style="font-weight:700;font-size:.92rem;">Урок ${i.id} · ${B(i.id,i.title)}</div>

          <div class="meta" style="font-size:.78rem;">Навыков: ${i.skills.length} · Конспекты + Карточки + Практика IDE</div>

        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">

          ${h?`<button class="btn btn-primary u-btn-xs" data-py-open-skill="${h.id}">Открыть урок ${i.id}</button>`:""}

          <a href="#${a.routePrefix}/unittest/${i.id}" class="btn btn-ghost u-btn-xs">Unit Test ${i.id}</a>

        </div>

      </div>`}).join("")}

      </div>

    </div>`;return s.replace(/<\/div>\s*$/,o+"</div>")}function Ke(t){let s=A(t==="all"?F():t),e=A(F()),n=X();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        <div class="pro-hero-card"><div class="pro-hero-top">
            <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
                <span>${s.icon} Эшелон ${s.tier} · ${w(s.shortTitle)}</span>
                <span style="font-size:0.6rem;opacity:0.8;">▼</span>
              </span>
              <span class="u-dim-35">•</span>
              <span>В разработке</span>
            </div><button type="button" class="path-mode-btn c-path-mode-pill c-path-mode-pill--sm" data-set-path-mode="game">
              <span>🎮 Змейка</span>
            </button></div>
          <div class="pro-hero-card-head"><div class="pro-hero-card-left">
              <h2 class="pro-hero-title">${s.icon} ${w(s.title)} — раздел в разработке</h2><p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin:6px 0 12px;">Скоро появятся 4 урока по самопрезентации, разбору опыта, поведенческим вопросам и переговорам об оффере.</p></div>
            <button type="button" class="pro-hero-cta" data-select-echelon="${e.id}">К ${w(e.shortTitle)} ➔</button></div>
        </div><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ct(t)}</div></div>
      </div></div>`}function Ye(t,s,e,n,o,l,i){let a=X(),c=`
    <div class="pro-echelon-bar"><nav class="pro-echelon-tabs" role="tablist" aria-label="Эшелоны программы">
        ${o.map(u=>`<button type="button" role="tab" aria-selected="${t===u.id?"true":"false"}" class="pro-echelon-tab-btn ${t===u.id?"is-active":""}" data-select-echelon="${u.id}" title="${w(u.title)}">Эшелон ${u.tier}</button>`).join("")}
        <button type="button" role="tab" aria-selected="${t==="all"?"true":"false"}" class="pro-echelon-tab-btn ${t==="all"?"is-active":""}" data-select-echelon="all">Все</button></nav>
      <button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ht.snake}<span>Змейка</span></button></div>`;if(!i){let u=l.filter(j).length,v=l.length>0?Math.round(u/l.length*100):0;return`
      <div class="pro-hero-card"><div class="pro-hero-top pro-hero-top--has-tabs">
          <button type="button" class="pro-echelon-mobile-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон">
            <span>${t==="all"?"Все эшелоны":`Эшелон ${s}`}</span>
            <span style="font-size:0.62rem;opacity:0.65;" aria-hidden="true">▾</span>
          </button><button type="button" class="path-mode-btn" data-set-path-mode="game" title="Переключиться в игровой режим (Змейка)">${ht.snake}<span>Змейка</span></button></div>
        ${c}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
            <div class="pro-hero-title-row"><h1 class="pro-hero-title">${t==="all"?"Все 4 эшелона":w(e.title)}</h1></div>
          </div></div>
        ${_t(v,`Прогресс эшелона: ${t==="all"?"Все эшелоны":e.title}`)}</div>`}return`
    <div class="pro-hero-card c-pro-hero-done"><div class="pro-hero-top">
        <div class="pro-hero-breadcrumb-line u-kicker-mono"><span class="echelon-interactive-pill pro-echelon-mobile-pill c-pro-done-pill" data-open-echelon-modal="1" title="Нажмите, чтобы сменить программу/эшелон" >
            <span>${e.icon} Эшелон ${s}</span>
            <span class="c-pro-done-pct">100% ✓</span>
          </span>
          <span class="u-emerald u-fw-700">ВСЕ ${l.length} УРОКОВ СДАНЫ</span>
        </div></div>
      ${c}<div class="pro-hero-card-head"><div class="pro-hero-card-left">
          <h2 class="pro-hero-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>${e.icon} Эшелон освоен на 100%</span>
            <span class="c-pro-ready-chip">100% READY</span>
          </h2><p class="pro-hero-desc" style="font-size:0.88rem;color:var(--ink-soft);line-height:1.5;max-width:580px;margin-bottom:12px;">
            Поздравляем! Вы закрыли все ${l.length} уроков и задачи Zen IDE этапа «${w(e.title)}».
          </p><div class="pro-hero-meta-badges" style="display:flex;gap:10px;margin-bottom:16px;font-family:var(--font-m,monospace);font-size:0.72rem;"><span class="c-pro-mastery-tag">💎 100% мастерства</span>
            <span class="c-pro-market-tag">⚡ Market Ready</span>
          </div></div>
      </div><div class="c-pro-done-foot"><button type="button" class="pro-hero-cta c-pro-done-cta" data-select-echelon="${n.id}">
          <span>${n.icon} Открыть ${w(`Эшелон ${n.tier}`)}</span>
        </button></div>
      ${_t(100,"Прогресс эшелона")}</div>`}function We(t,s,e){let n=j(t),o=s.findIndex(h=>h.id===t.id)===e,l=[];(t.skills||[]).forEach(h=>{let r=String(h.title||"").match(/\(([^)]+)\)/);if(r&&r[1])r[1].split(",").forEach(f=>{let x=f.trim();x&&x.length<24&&!l.includes(x)&&l.push(x)});else{let f=String(h.title||"").replace(/^[\d.]+\s*[:·•-]\s*/,"").trim();f&&f.length<20&&!l.includes(f)&&l.push(f)}});let i=it(t),a=Array.isArray(t.skills)?t.skills:[],c=[],u=!1;a.forEach(h=>{let r=String(h.title||h.name||h.id||"").replace(/^[\d.]+\s*[:·•-]?\s*/,"").trim(),f=r.match(/^(.*?)\s*\((.*?)\)$/),x=f&&f[1].trim()?f[1].trim():r,g=at(h.id),m=!!(g.fullyCompleted||g.allMaterialsDone),y=o&&!m&&!u;y&&(u=!0);let T="";g.fullyCompleted?T="сдан":g.allMaterialsDone?T="готово":g.doneMaterials>0&&g.mp>0&&(T=`${g.mp}%`),c.push({title:x||"Тема",status:T,state:m?"done":y?"next":"todo",isExam:!1,attrs:`data-py-open-skill="${h.id}"`})}),a.length>0&&c.push({title:"Рубежный зачёт",status:i.isUnitTestPassed?"сдан":"",state:i.isUnitTestPassed?"done":o&&i.allMaterialsDone?"next":"exam",isExam:!0,attrs:`data-open-unit-exam="${t.id}"`});let v="",d="";return i.fullyCompleted?v="100%":i.unitPct>0&&(v=`${i.unitPct}%`,d=i.isUnitTestPassed?"Зачёт сдан, остались материалы":"В процессе"),{title:B(t.id,t.title),subtitleHTML:l.length?w(l.slice(0,4).join(", ")):"",chipText:v,chipTitle:d,isDone:n,isActive:o,hasPartial:!i.fullyCompleted&&i.unitPct>0,attrs:`data-unit-id="${t.id}"`,subitems:c.length>=2?c:null,doneLabel:"Пройден",activeLabel:"Текущий урок",unlockedLabel:"Урок"}}function Ve(){let t=()=>{try{let s=document.querySelector(".pro-hero-card"),e=document.getElementById("pro-floating-beacon");if(s&&e&&globalThis.IntersectionObserver){z.proBeaconObs?.disconnect?.();let n=new IntersectionObserver(o=>{o.forEach(l=>{e.style.display=l.isIntersecting?"none":"inline-flex"})},{threshold:.1});n.observe(s),z.proBeaconObs=n}}catch(s){Dt("views/pro_path",s)}};"requestAnimationFrame"in globalThis?requestAnimationFrame(t):setTimeout(t,0)}function Ze(){let t=ie().length,s=ne().length,e=ct("all",!1).length,n=t+s+e;if(n<=0)return"";let o=[];return t>0&&o.push(`${t} ${tt(t,"карточка","карточки","карточек")}`),s>0&&o.push(`${s} ${tt(s,"конспект","конспекта","конспектов")}`),e>0&&o.push(`${e} ${tt(e,"задача","задачи","задач")}`),`
    <section class="ti-bento-srs u-mb-14" aria-label="Очередь повторения СРС"><div>
        <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${n}</span></div><div class="ti-bento-srs__sub">${o.join(" · ")}</div></div>
      <div class="ti-bento-srs__foot"><a href="#/srs" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta" style="text-decoration:none;">Повторить</a>
      </div></section>`}function Je(t){t=t||{},_();let s=t.echelon!==void 0?t.echelon:b&&b.selectedEchelon||F(),e=s==="all"?"all":ot(s),{units:n,chapters:o}=Jt(e,U);if(o.forEach((T,I)=>{T.displayNum=I+1}),!n||n.length===0)return Ke(e);let l=n.findIndex(T=>!j(T));l===-1&&(l=Math.max(0,n.length-1));let i=n[l]||n[0]||U[0],a=o.find(T=>T.units.some(I=>I.id===i.id))||o[0]||{num:1,chapterNum:1,title:"Python Core",units:n},c=e==="all"?i.tier||nt("start"):nt(e),u=A(e==="all"?F():e),v=lt(e==="all"?F():e),d=v.pct>=100||n.length>0&&n.every(j);d&&e!=="all"&&setTimeout(()=>{_(),b.celebratedEchelons=b.celebratedEchelons||{},b.celebratedEchelons[e]||(b.celebratedEchelons[e]=!0,J(b),Se())},150);let h=rt(),r=h.map(T=>T.id),f=e==="all"?r.length-1:r.indexOf(e),x=A(f>=0&&f+1<r.length?r[f+1]:r[0]||"all"),g=Ye(e,c,u,x,h,n,d),m=he(o.map(T=>{let I=T.units.filter(j).length,C=T.units.length,L=C>0&&I===C;return{eyebrowLabel:`Глава ${T.displayNum||T.chapterNum||T.num}`,title:(T.title||"").replace(/^Глава\s+\d+:\s*/,""),subtitle:(T.units||[]).slice(0,3).map(M=>B(M.id,M.title)).filter(Boolean).join(" · "),pct:L?100:Math.round(I/C*100),isDone:L,isActive:T===a,rows:T.units.map(M=>We(M,n,l))}}));Ve();let y=X();return`
    <div class="path-screen-layout pro-path-screen-layout"><div class="container path-pro-wrap">
        ${g}
        ${Ze()}
        ${m}
        <button type="button" id="pro-floating-beacon" class="pro-floating-beacon u-hidden" data-pro-jump-active="${i.id}" title="Вернуться к текущему фокусному уроку">
          <span>⚡</span> <span>К уроку ${a.units.findIndex(T=>T.id===i.id)+1}</span>
        </button><div id="path-echelon-modal-backdrop" class="path-echelon-modal-backdrop u-hidden" aria-hidden="true"></div><div id="path-echelon-modal" class="path-echelon-modal u-hidden" role="dialog" aria-modal="true" aria-labelledby="path-echelon-modal-title"><div class="path-echelon-modal-handle"></div><div class="path-echelon-modal-head"><div>
              <h3 class="path-echelon-modal-title" id="path-echelon-modal-title">Программы подготовки к собеседованию</h3><p class="path-echelon-modal-sub">Выберите целевой эшелон. Маршрут обучения перестроится под выбранную программу.</p></div>
            <button type="button" class="path-echelon-modal-close" data-close-echelon-modal="1" aria-label="Закрыть">✕</button></div>
          <div class="path-echelon-cards-list">${Ct(s)}</div></div>
        <div id="echelon-triumph-modal-backdrop" class="echelon-triumph-backdrop u-hidden" data-ui-backdrop-close="closeEchelonTriumphModal"><div class="echelon-triumph-sheet-card">
            <div class="echelon-triumph-icon">${u.icon}</div><h2 class="echelon-triumph-title">Эшелон ${c} · ${w(u.title)} закрыт!</h2><p class="echelon-triumph-sub">Вы полностью освоили волну «${w(u.title)}» (${w(u.focus.toLowerCase())}).</p><div class="echelon-triumph-metrics"><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.unitsCount}</div><div class="echelon-triumph-metric-lbl">Уроков сдано</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.totalSkills}</div><div class="echelon-triumph-metric-lbl">Навыков MP</div></div><div class="echelon-triumph-metric"><div class="echelon-triumph-metric-num">${v.pct}%</div><div class="echelon-triumph-metric-lbl">Готовность</div></div></div>
            <button type="button" class="pro-hero-cta c-pro-done-cta c-pro-done-cta--full" data-select-echelon="${x.id}" data-ui-click="close-echelon-triumph">
              <span>${x.icon} Открыть Эшелон ${x.tier}: ${w(x.shortTitle)} ➔</span>
            </button><button type="button" class="btn-ghost" data-ui-click="close-echelon-triumph" style="color:#94a3b8;font-size:0.85rem;cursor:pointer;background:transparent;border:none;">Остаться на этом экране</button></div>
        </div></div>
    </div>`}function Xe(){_();let t=typeof b.sandboxDraft=="string"&&b.sandboxDraft.length>0?b.sandboxDraft:Et;return`
    <div class="container"><h1 class="u-mb-6">Песочница</h1><p class="meta u-mb-18">Настоящий Python прямо в браузере, без установки — на этом будет держаться вся практика с кодом. Удобнее за компьютером, но можно и с телефона.</p><div class="sandbox-grid"><div>
          ${ut("code-input",t,"min-height:240px;","")}<div class="u-mt-10 u-row u-gap-10"><button class="btn btn-primary" id="run-btn">${k.play} Запустить</button><span class="meta" id="run-status"></span>
          </div></div>
        <pre id="code-output">Нажми «Запустить» — при первом разе Python-движок грузится 5–15 секунд.</pre>
      </div></div>`}async function ts(){let t=document.getElementById("run-btn"),s=document.getElementById("code-output"),e=document.getElementById("run-status"),n=document.getElementById("code-input");if(!t||!s||!e||!n)return;let o=n.value||"";_(),b.sandboxDraft=o,J(b),t.setAttribute("disabled","disabled"),e.textContent="Выполняю…",s.textContent="";try{let l=await jt({forcePyodide:/\bsqlite3\b/.test(String(o||""))}),i="";l.setStdout({batched:function(a){i+=a+`
`}}),l.setStderr({batched:function(a){i+=a+`
`}});try{l.runPython(o)}catch(a){i+=String(a)}s.textContent=i.trim()||"(программа ничего не вывела)",e.textContent="",Xt(2)}catch(l){s.textContent="Не получилось загрузить Python-движок: "+String(l),e.textContent=""}t.removeAttribute("disabled")}function es(t,s,e,n,o){let l=R?R.answers:[],i=o.filter((f,x)=>l[x]===f.correct).length,a=Math.round(i/o.length*100),c=a>=75,u=e?null:U.find(f=>f.id===s),v=u?it(u):null,d=[];v&&!v.allMaterialsDone&&(v.remainingNotes>0&&d.push(`конспектов: ${v.remainingNotes}`),v.remainingDecks>0&&d.push(`колод карточек: ${v.remainingDecks}`),v.remainingTasks>0&&d.push(`задач: ${v.remainingTasks}`));let h=u&&u.skills?u.skills.find(f=>!at(f.id).allMaterialsDone):null,r="Для зачёта нужно набрать не менее 75%.";if(c)if(e)r="Зачёт курса засчитан (+20% к каждой теме). Полные 100% открываются после прохождения всех конспектов, карточек и задач.";else if(v&&v.fullyCompleted)r="Все конспекты, карточки, задачи и рубежный зачёт пройдены — тема освоена на 100%!";else{let f=v?`${v.unitPct}%`:"20%",x=d.length?` Осталось закрыть: ${d.join(", ")}.`:"";r=`Рубежный зачёт засчитан (+20%), текущий прогресс темы — <b>${f}</b>.${x} 100% появится после прохождения всех материалов темы.`}return`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${k.chevronLeft} На Путь</a>
        <div class="topic-badge">${n}</div></div>
      <div class="microstep-card"><h1>${c?v&&v.fullyCompleted?"👑 Тема освоена на 100%!":"✓ Рубежный зачёт сдан!":"Почти получилось — попробуй ещё раз"}</h1><p style="font-size:1.04rem;line-height:1.55;margin-top:8px;">Результат: <b>${i} из ${o.length}</b> (${a}%). ${r}</p><div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">${c&&h?`<a href="#${t.routePrefix}/skill/${h.id}" class="btn btn-primary">Допройти материалы темы</a>`:`<a href="#${t.routePrefix}" class="btn btn-primary">Вернуться к маршруту</a>`}
          <button class="btn btn-ghost" data-ut-restart="${s}">Пройти ещё раз</button></div>
      </div></div>`}function ss(t){let s=t%10===1&&t%100!==11?"вопрос":[2,3,4].includes(t%10)&&![12,13,14].includes(t%100)?"вопроса":"вопросов";return`
    <div class="modal-backdrop ut-start-backdrop" role="dialog" aria-modal="true" aria-label="Готовы начать зачёт?"><div class="ut-start-card">
        <div class="ut-start-emoji" aria-hidden="true">🧪</div><h2 class="ut-start-title">Готовы начать тест?</h2><p class="ut-start-sub">${t} ${s} · порог 75%</p><button type="button" class="btn-glass-emerald ut-start-btn" data-ut-start>▶ Начать тест</button><a href="#/path" class="btn btn-ghost ut-skip-btn">Пропустить</a>
        <button type="button" class="ut-toggle-row" data-ut-toggle-explain aria-pressed="${b.utShowExplanations?"true":"false"}">
          <span>Показывать разбор после ответа</span>
          <span class="ut-switch ${b.utShowExplanations?"ut-switch--on":""}" aria-hidden="true"><span class="ut-switch-knob"></span></span>
        </button><button type="button" class="link-quiet" data-ut-always-skip>Всегда открывать зачёт без этой модалки</button><p class="ut-start-hint">Это можно изменить в «⚙️ Настройки платформы»</p></div>
    </div>`}function as(t,s){let e=st(t,s),n=t==="course",o=[],l="";if(n)l=`🏆 Итоговый зачёт курса (Course Challenge · ${e.courseUnitRange})`,Object.values(e.data.unitTests).forEach(g=>{o=o.concat(g.questions.slice(0,2))});else{let g=Qt[t]||e.data.unitTests[t]||Ut.unitTests["1.1"];l=`Рубежный зачёт: ${B(t,g.title)}`,o=g.questions}let i=e.key+":"+t;if(!R||R.stateKey!==i){_();let g=b.unitTestDrafts&&b.unitTestDrafts[i];g&&typeof g=="object"?gt({stateKey:i,unitId:t,trackKey:e.key,idx:Math.min(Math.max(0,Number(g.idx)||0),Math.max(0,o.length-1)),answers:Array.isArray(g.answers)?g.answers.slice():[],revealed:!!g.revealed,finished:!!g.finished}):gt({stateKey:i,unitId:t,trackKey:e.key,idx:0,answers:[],revealed:!1,finished:!1})}let a=R;if(!a)return"";let c=(a.answers||[]).filter(g=>g!=null).length,u=!n&&(b.passedUnitTests||[]).includes(t),v=!a.finished&&!a.started&&c===0&&!u&&!b.utSkipStartModal;if(a.finished)return es(e,t,n,l,o);let d=o[a.idx],h=a.answers[a.idx],r=typeof a.pending=="number"?a.pending:h,f=a.revealed,x=d.options.map((g,m)=>{let y="quiz-opt";return f?m===d.correct?y+=" quiz-opt--correct":m===h&&(y+=" quiz-opt--wrong"):m===r&&(y+=" quiz-opt--pending"),`<button type="button" class="${y}" data-ut-ans="${m}" ${f?"disabled":""}>${m+1}. ${H(g)}</button>`}).join("");return`
    <div class="container"><div class="diag-header-row">
        <a href="#/path" class="back-link">${k.chevronLeft} На Путь</a>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:nowrap;min-width:0;">${(b.passedUnitTests||[]).includes(t)&&!n?'<span class="topic-badge c-ut-retake-badge">✓ Сдан · ретейк</span>':""}<div class="topic-badge">${l} · Вопрос ${a.idx+1} из ${o.length}</div></div>
      </div><div class="quiz-progress"><div class="quiz-progress__bar" style="width:${Math.round(a.idx/o.length*100)}%;"></div></div><div class="microstep-card"><h2 class="u-mb-16">${pt(d.q)}</h2><div class="u-stack u-gap-9">${x}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">${a.idx>0?'<button type="button" class="btn btn-ghost" data-ut-prev>← Предыдущий вопрос</button>':"<span></span>"}
          ${f?`<button type="button" class="btn btn-primary" data-ut-next>${a.idx+1>=o.length?"Завершить зачёт":"Следующий вопрос"} ${k.arrowRight}</button>`:typeof r=="number"?'<button type="button" class="btn btn-primary" data-ut-confirm>Ответить</button>':"<span></span>"}</div>${f&&b.utShowExplanations?`<div class="notice u-mt-14">${h===d.correct?"✓ Верно! ":"✗ Обрати внимание: "}${H(d.explain)}</div>`:""}</div></div>`+(v?ss(o.length):"")}export{ts as runSandbox,mt as viewDiagnostic,Ae as viewDocsHub,Ie as viewLesson,Ue as viewMap,je as viewPracticeHub,ze as viewPracticeReview,Je as viewProPath,as as viewPythonUnitTest,Xe as viewSandbox,Qe as viewTopic};
