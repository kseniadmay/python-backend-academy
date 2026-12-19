/* ================= EXTENDED EVENT HANDLERS ================= */

document.addEventListener('click', async function(e){

  // Навигация по боковой панели сайдбара (десктоп .navlink)

  const navLinkEl = e.target.closest('.navlink, .drawer-nav-link, .nav-sub-item');

  if(navLinkEl){

    const targetRoute = navLinkEl.getAttribute('data-route') || navLinkEl.getAttribute('href')?.replace(/^#/, '');

    if(targetRoute){

      if(targetRoute === '/cards'){

        if(typeof cardsHubState !== 'undefined' && cardsHubState){

          cardsHubState.hubTab = 'cards';

          cardsHubState.flipped = false;

          // Если очередь была помечена завершенной, проверяем наличие свежих карточек
          if(cardsHubState.completed){

            const freshDue = (typeof collectDueCardsQueue === 'function') ? collectDueCardsQueue() : [];

            if(freshDue.length > 0){

              cardsHubState.completed = false;

              cardsHubState.duePos = 0;

              cardsHubState.reviewedDueIndices = {};

              cardsHubState.reviewedCardIndices = {};

              cardsHubState.sprintFinished = false;

              cardsHubState.dueQueue = freshDue;

            } else {

              cardsHubState.dueQueue = [];

            }

          }

          if(typeof saveCardsHubPosState === 'function') saveCardsHubPosState();

        }

      } else if(targetRoute === '/srs'){

        if(typeof cardsHubState !== 'undefined' && cardsHubState){
          cardsHubState.forcedNoteId = null;
          cardsHubState.forcedCardKey = null;
        }

      } else if(targetRoute === '/notes-review'){

        if(typeof cardsHubState !== 'undefined' && cardsHubState){

          cardsHubState.hubTab = 'notes';
          cardsHubState.forcedNoteId = null;
          cardsHubState.forcedCardKey = null;

          if(typeof saveCardsHubPosState === 'function') saveCardsHubPosState();

        }

      } else if(targetRoute === '/mock' || targetRoute === '/mock/hr' || targetRoute === '/mock/tech' || navLinkEl.hasAttribute('data-screening-mode')){

        const explicitMode = navLinkEl.getAttribute('data-screening-mode')
          || (targetRoute === '/mock/tech' ? 'tech' : (targetRoute === '/mock/hr' ? 'hr' : null));
        if(typeof resetInterviewToPathRoot === 'function'){
          resetInterviewToPathRoot(explicitMode);
        }

      }

      try{ if(typeof playSound === 'function') playSound('tick'); }catch(err){}

      try { if(typeof closeMobileDrawer === 'function') closeMobileDrawer(true); } catch(_e){}

      const targetHash = '#' + targetRoute;

      if(location.hash !== targetHash){

        location.hash = targetHash;

        if(typeof render === 'function') render();

      } else {

        if(typeof render === 'function') render();

      }

      e.preventDefault();

      return;

    }

  }

  // Кнопка повторного запуска тренировки карточек

  const srsRestartBtn = e.target.closest('[data-action="restart-cards-practice"]');

  if(srsRestartBtn){

    if(typeof cardsHubState !== 'undefined' && cardsHubState){

      cardsHubState.completed = false;

      cardsHubState.duePos = 0;

      cardsHubState.reviewedDueIndices = {};

      cardsHubState.reviewedCardIndices = {};

      cardsHubState.sprintFinished = false;

      cardsHubState.sprintStep = 0;

      cardsHubState.flipped = false;

      let freshQueue = (typeof collectDueCardsQueue === 'function') ? collectDueCardsQueue() : [];

      if(freshQueue.length === 0){

        // Если суточная очередь уже закрыта, собираем карточки, повторённые сегодня (для дополнительной тренировки)

        const todayKey = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);

        if(typeof syncStage1LessonsToSrs === 'function') syncStage1LessonsToSrs();
  const srsMap = state.cardSrs || {};

        const ratings = state.cardRatings || {};

        const repeatTodayQueue = [];

        Object.keys(srsMap).forEach(k => {

          const item = srsMap[k];

          if(item && item.lastReview === todayKey){

            const parts = k.split(':');

            const did = parts[0];

            const cIdx = parseInt(parts[1], 10);

            if(ALL_DECKS_COMBINED[did] && ALL_DECKS_COMBINED[did].cards && ALL_DECKS_COMBINED[did].cards[cIdx]){

              repeatTodayQueue.push({ deckId: did, cardIdx: cIdx, dueDate: item.dueDate, rating: Number(ratings[k]) || 0 });

            }

          }

        });

        freshQueue = repeatTodayQueue;

      }

      cardsHubState.dueQueue = freshQueue;

      if(typeof saveCardsHubPosState === 'function') saveCardsHubPosState();

    }

    try{ if(typeof playSound === 'function') playSound('tick'); }catch(e){}

    if(typeof render === 'function') render();

    return;

  }

    // Клик по кнопке внутри бейджа в сайдбаре (.dominant-btn)
  const heroLaser = e.target.closest('.card-laser .dominant-btn, #sidebar-hero-action-container .dominant-btn');
  if(heroLaser){
    const href = heroLaser.getAttribute('href');
    if(href && href.startsWith('#')){
      if(location.hash === href){
        e.preventDefault();
        if(typeof render === 'function') render();
        return;
      }
    }
  }

  // Клик по Single Dominant CTA фокус-карточки (.cocoon-focus-cta)
  const focusDominantCta = e.target.closest('.cocoon-focus-cta');
  if(focusDominantCta){
    const href = focusDominantCta.getAttribute('href');
    if(href && href.startsWith('#')){
      if(location.hash === href){
        e.preventDefault();
        if(typeof render === 'function') render();
        return;
      }
    }
  }

  const copyBtn = e.target.closest('[data-copy-code]');
  if(copyBtn){
    e.preventDefault();
    e.stopPropagation();
    copySnippetCode(copyBtn);
    return;
  }

  // Комбо-Spotlight для длинных блоков кода: локальное переключение без перерисовки экрана
  const comboOpenBtn = e.target.closest('[data-code-combo-open]');
  if(comboOpenBtn){
    e.preventDefault();
    e.stopPropagation();
    const wrap = comboOpenBtn.closest('.code-combo-wrap');
    if(wrap){
      const coreP = wrap.querySelector('.code-combo-panel--core');
      const spotP = wrap.querySelector('.code-combo-panel--spot');
      if(coreP) coreP.classList.add('is-hidden');
      if(spotP) spotP.classList.remove('is-hidden');
    }
    return;
  }
  const comboCloseBtn = e.target.closest('[data-code-combo-close]');
  if(comboCloseBtn){
    e.preventDefault();
    e.stopPropagation();
    const wrap = comboCloseBtn.closest('.code-combo-wrap');
    if(wrap){
      const coreP = wrap.querySelector('.code-combo-panel--core');
      const spotP = wrap.querySelector('.code-combo-panel--spot');
      if(spotP) spotP.classList.add('is-hidden');
      if(coreP) coreP.classList.remove('is-hidden');
    }
    return;
  }
  const spotStepBtn = e.target.closest('[data-spot-step]');
  const spotNavBtn = e.target.closest('[data-spot-nav]');
  if(spotStepBtn || spotNavBtn){
    e.preventDefault();
    e.stopPropagation();
    const wrap = (spotStepBtn || spotNavBtn).closest('.code-combo-wrap');
    if(wrap){
      const pills = Array.from(wrap.querySelectorAll('.code-combo-panel--spot [data-spot-step]'));
      let targetKey = spotStepBtn ? spotStepBtn.getAttribute('data-spot-step') : null;
      if(spotNavBtn && pills.length > 0){
        const curKey = wrap.getAttribute('data-spot-active') || '0';
        const curIdx = Math.max(0, pills.findIndex(p => p.getAttribute('data-spot-step') === curKey));
        const delta = parseInt(spotNavBtn.getAttribute('data-spot-nav') || '1', 10) || 1;
        const nextIdx = (curIdx + delta + pills.length) % pills.length;
        targetKey = pills[nextIdx].getAttribute('data-spot-step');
      }
      if(targetKey !== null){
        wrap.setAttribute('data-spot-active', targetKey);
        let activeNote = '';
        pills.forEach(p => {
          const isAct = (p.getAttribute('data-spot-step') === targetKey);
          p.classList.toggle('is-active', isAct);
          if(isAct) activeNote = p.getAttribute('data-spot-note') || '';
        });
        const isAll = (targetKey === 'all');
        wrap.querySelectorAll('.code-combo-panel--spot .code-line').forEach(ln => {
          if(isAll){
            ln.classList.remove('is-dim', 'is-focus');
          } else {
            const match = (ln.getAttribute('data-spot-g') === targetKey);
            ln.classList.toggle('is-focus', match);
            ln.classList.toggle('is-dim', !match);
          }
        });
        const noteEl = wrap.querySelector('[data-spot-note-text]');
        if(noteEl && activeNote) noteEl.textContent = activeNote;
      }
    }
    return;
  }

  if(e.target.closest('[data-diag-confirm]')){ confirmDiagAnswer(); return; }

  if(e.target.closest('[data-diag-prev]')){ prevDiagQuestion(); return; }

  const srsToggleIntensiveBtn = e.target.closest('[data-action="toggle-srs-intensive-mode"]');
  if(srsToggleIntensiveBtn){
    ensureExtendedState();
    state.srsIntensiveMode = !state.srsIntensiveMode;
    saveState(state);
    if(document.getElementById('settings-modal')){
      openSettingsModal();
    }
    render();
    return;
  }

  const srsToggleFinishBtn = e.target.closest('[data-action="toggle-srs-finish-mode"]');

  if(srsToggleFinishBtn){

    ensureExtendedState();

    state.srsSprintFinishMode = ((state.srsSprintFinishMode || 'zen') === 'zen') ? 'triumph' : 'zen';

    saveState(state);

    if(document.getElementById('settings-modal')){

      openSettingsModal();

    }

    render();

    return;

  }

  const srsSkipZenBtn = e.target.closest('[data-action="skip-srs-zen-pause"]');

  if(srsSkipZenBtn){

    cardsHubState.sprintPhase = 'triumph';

    render();

    return;

  }

  const srsNextSprintBtn = e.target.closest('[data-action="start-next-srs-sprint"]');

  if(srsNextSprintBtn){

    cardsHubState.sprintFinished = false;

    cardsHubState.sprintPhase = null;

    cardsHubState.sprintStep = 0;

    cardsHubState.sprintStartPos = cardsHubState.duePos || 0;

    saveCardsHubPosState();

    render();

    return;

  }

  const srsSwitchTabBtn = e.target.closest('[data-srs-switch-tab]');

  if(srsSwitchTabBtn){

    const targetTab = srsSwitchTabBtn.getAttribute('data-srs-switch-tab') === 'notes' ? 'notes' : 'cards';

    cardsHubState.hubTab = targetTab;

    cardsHubState.rescueCardKey = null;

    if(targetTab === 'notes'){

      cardsHubState.notePos = 0;

      cardsHubState.noteStepIdx = 0;

      cardsHubState.noteChunkIdx = 0;

      cardsHubState.noteCompleted = false;

      cardsHubState.noteFullMode = false;

      cardsHubState._autoFocusedNoteId = null;

    }

    saveCardsHubPosState();

    try{ playSound('tick'); }catch(err){}

    if(location.hash.indexOf('#/cards') !== 0 && location.hash !== '#/notes-review'){

      location.hash = targetTab === 'notes' ? '#/cards?tab=notes' : '#/cards';

    }

    render();

    return;

  }

  const srsGotoNoteBtn = e.target.closest('[data-srs-goto-note]');

  if(srsGotoNoteBtn){

    cardsHubState.notePos = parseInt(srsGotoNoteBtn.getAttribute('data-srs-goto-note'), 10) || 0;

    cardsHubState.noteStepIdx = 0;

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    cardsHubState.noteFullMode = false;

    cardsHubState._autoFocusedNoteId = null;

    saveCardsHubPosState();

    render();

    return;

  }

  const srsForceNoteBtn = e.target.closest('[data-srs-force-note]');

  if(srsForceNoteBtn){

    const fnId = srsForceNoteBtn.getAttribute('data-srs-force-note');
    const fcKey = srsForceNoteBtn.getAttribute('data-srs-force-card') || '';

    if(fnId && ALL_NOTES_COMBINED[fnId]){

      let targetStepIdx = 0;
      const targetNoteObj = ALL_NOTES_COMBINED[fnId];
      if(fcKey && targetNoteObj && Array.isArray(targetNoteObj.steps) && targetNoteObj.steps.length > 1){
        const cardObj = (typeof _resolveCardObjectByKey === 'function') ? _resolveCardObjectByKey(fcKey) : null;
        if(cardObj && typeof selectBestNoteStepForCard === 'function'){
          const pick = selectBestNoteStepForCard(targetNoteObj.steps, cardObj, { noteId: fnId });
          if(pick && Number.isInteger(pick.stepIdx) && (pick.exact || pick.score > 0)){
            targetStepIdx = pick.stepIdx;
          }
        }
      }

      // Если кликнули внутри урока темы (любого трека #/<track>/skill/...)
      if(location.hash && location.hash.includes('/skill/') && typeof pySkillViewState !== 'undefined'){

        pySkillViewState.tab = 'theory';

        pySkillViewState.kId = fnId;

        pySkillViewState.stepIdx = targetStepIdx;

        pySkillViewState.chunkIdx = 0;

        pySkillViewState.sprintCelebration = null;

        if(typeof saveReadingPosition === 'function') saveReadingPosition();

        render();

        return;

      }

      // Переход из глобального хаба интервального повторения (#/cards или #/notes-review)
      cardsHubState.hubTab = 'notes';

      cardsHubState.forcedNoteId = fnId;

      cardsHubState.forcedCardKey = fcKey || null;

      cardsHubState.noteFullMode = false;

      cardsHubState._autoFocusedNoteId = null;

      cardsHubState.noteStepIdx = targetStepIdx;

      cardsHubState.noteChunkIdx = 0;

      cardsHubState.noteCompleted = false;

      saveCardsHubPosState();

      if(location.hash !== '#/notes-review' && location.hash !== '#/cards?tab=notes'){

        location.hash = '#/notes-review';

      } else {

        render();

      }

      scrollSrsNoteToTop();

    }

    return;

  }

  if(e.target.closest('[data-srs-exit-force-note]')){

    cardsHubState.forcedNoteId = null;

    cardsHubState.forcedCardKey = null;

    cardsHubState.noteFullMode = false;

    cardsHubState._autoFocusedNoteId = null;

    cardsHubState.hubTab = 'cards';

    cardsHubState.noteStepIdx = 0;

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();

    if(location.hash !== '#/cards'){

      location.hash = '#/cards';

    } else {

      render();

    }

    return;

  }

  // Пошаговое раскрытие квантов-шагов конспекта со звуком и анимацией

  const srsChunkMoreBtn = e.target.closest('[data-srs-note-chunk-more]');

  if(srsChunkMoreBtn){

    const forcedId = (cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]) ? cardsHubState.forcedNoteId : null;
    const curPos = cardsHubState.notePos || 0;
    const curQ = (typeof collectDueNotesQueue === 'function') ? collectDueNotesQueue() : [];
    const curItem = forcedId ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] } : (curQ[curPos] || {});
    const curNote = curItem.noteObj || (ALL_NOTES_COMBINED[curItem.noteId] || {});
    const srsCtx = (typeof resolveSrsNoteSessionContext === 'function')
      ? resolveSrsNoteSessionContext(curItem, curNote, !!cardsHubState.noteFullMode, forcedId)
      : {
          steps: (curNote.steps && curNote.steps.length > 0) ? curNote.steps : [],
          isFocusedNoteMode: false,
          sIdx: Math.min(Math.max(0, Number(cardsHubState.noteStepIdx) || 0), Math.max(0, ((curNote.steps && curNote.steps.length) || 1) - 1)),
          nextStepIdx: ((Number(cardsHubState.noteStepIdx) || 0) + 1 < ((curNote.steps && curNote.steps.length) || 0)) ? ((Number(cardsHubState.noteStepIdx) || 0) + 1) : -1
        };

    const steps = srsCtx.steps;
    const sIdx = srsCtx.sIdx;
    const curStep = steps[sIdx] || { html: '' };
    const cleanStepTitle = (curStep.title || ('Шаг ' + (sIdx + 1))).replace(/^К-\d+\s*[:·•\-]/i, '').replace(/[✦✧★]/g, '').trim();
    const pureStepTitle = cleanStepTitle.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();
    const chunks = (typeof getStepChunks === 'function') ? getStepChunks(curStep, pureStepTitle) : (typeof splitStepHtmlIntoChunks === 'function' ? splitStepHtmlIntoChunks(curStep.html, pureStepTitle) : [curStep.html || '']);
    const nextCIdx = (Number(cardsHubState.noteChunkIdx) || 0) + 1;

    try{ awardXp(10); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }
    try{ if(typeof playSound === 'function') playSound('tick'); else if(typeof SoundFx !== 'undefined' && SoundFx.playTick) SoundFx.playTick(); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }

    cardsHubState.noteChunkIdx = nextCIdx;
    saveCardsHubPosState();

    const feedContainer = document.getElementById('srs-note-feed') || document.getElementById('srs-note-text');
    if(feedContainer && nextCIdx < chunks.length){
      const decorateFn = (typeof decorateCodeBlocksWithRunBtn === 'function') ? decorateCodeBlocksWithRunBtn : (h => h);

      // Снимаем класс анимации со старых квантов (сохраняя их на экране без роллбэков)
      feedContainer.querySelectorAll('.feed-chunk-new').forEach(function(el){
        el.classList.remove('feed-chunk-new');
        el.classList.add('feed-chunk-prev');
      });

      // Добавляем новый кусочек текста СНИЗУ к текущей подтеме
      const newEl = document.createElement('div');
      newEl.className = 'feed-chunk feed-chunk-new lesson-theory';
      newEl.setAttribute('data-chunk-idx', nextCIdx);
      newEl.style.overflow = 'visible';
      newEl.innerHTML = decorateFn(chunks[nextCIdx] || '');
      feedContainer.appendChild(newEl);

      const srsBeadsEl = document.getElementById('srs-note-quanta-beads');
      if(srsBeadsEl && typeof buildSrsNoteChunkBeadsHTML === 'function'){
        srsBeadsEl.innerHTML = buildSrsNoteChunkBeadsHTML(nextCIdx, chunks.length);
        srsBeadsEl.setAttribute('aria-label', `Часть ${nextCIdx + 1} из ${chunks.length}`);
      }

      const hasMore = (nextCIdx + 1 < chunks.length);
      if(!hasMore){
        srsChunkMoreBtn.removeAttribute('data-srs-note-chunk-more');
        if(srsCtx.nextStepIdx >= 0){
          srsChunkMoreBtn.setAttribute('data-srs-note-next-step', srsCtx.nextStepIdx);
          srsChunkMoreBtn.innerHTML = `<span>${srsCtx.isFocusedNoteMode ? 'К следующему параграфу' : 'Следующий шаг'}</span>`;
        } else {
          srsChunkMoreBtn.setAttribute('data-srs-note-finish', '1');
          srsChunkMoreBtn.innerHTML = `<span>Дальше</span>`;
        }
      }

      const backBtn = document.querySelector('[data-srs-note-chunk-prev]');
      if(backBtn){
        backBtn.style.display = 'inline-flex';
        backBtn.style.visibility = 'visible';
        backBtn.style.opacity = '1';
        backBtn.style.pointerEvents = 'auto';
        backBtn.removeAttribute('disabled');
        backBtn.removeAttribute('aria-hidden');
      }

      followNoteChunkScroll(newEl);

      return;
    }

    render();
    return;
  }

  const srsNoteFinishBtn = e.target.closest('[data-srs-note-finish]');

  if(srsNoteFinishBtn){

    const curNotePos = cardsHubState.notePos || 0;
    const curNoteQ = (typeof collectDueNotesQueue === 'function') ? collectDueNotesQueue() : [];
    const curNoteItem = curNoteQ[curNotePos] || {};
    const nId = curNoteItem.noteId || cardsHubState.forcedNoteId || 'note';
    if(!cardsHubState.reviewedNoteSteps) cardsHubState.reviewedNoteSteps = {};
    cardsHubState.reviewedNoteSteps[`${nId}:${cardsHubState.noteStepIdx || 0}`] = true;

    cardsHubState.noteCompleted = true;

    try{ awardXp(15); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }

    try{ if(typeof playSound === 'function') playSound('fanfare'); else if(typeof SoundFx !== 'undefined' && SoundFx.playSuccess) SoundFx.playSuccess(); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }

    saveCardsHubPosState();

    render();

    return;

  }

  const srsChunkPrevBtn = e.target.closest('[data-srs-note-chunk-prev]');

  if(srsChunkPrevBtn){

    if(cardsHubState.noteCompleted){

      cardsHubState.noteCompleted = false;

    } else if(Number(cardsHubState.noteChunkIdx) > 0){

      cardsHubState.noteChunkIdx -= 1;

    } else {

      const forcedId = (cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]) ? cardsHubState.forcedNoteId : null;
      const curPos = cardsHubState.notePos || 0;
      const curQ = (typeof collectDueNotesQueue === 'function') ? collectDueNotesQueue() : [];
      const curItem = forcedId ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] } : (curQ[curPos] || {});
      const curNote = curItem.noteObj || (ALL_NOTES_COMBINED[curItem.noteId] || {});
      const srsCtx = (typeof resolveSrsNoteSessionContext === 'function')
        ? resolveSrsNoteSessionContext(curItem, curNote, !!cardsHubState.noteFullMode, forcedId)
        : { steps: (curNote.steps && curNote.steps.length > 0) ? curNote.steps : [], prevStepIdx: (Number(cardsHubState.noteStepIdx) || 0) - 1 };

      if(srsCtx.prevStepIdx >= 0){
        cardsHubState.noteStepIdx = srsCtx.prevStepIdx;
        const steps = srsCtx.steps;
        const prevStep = steps[cardsHubState.noteStepIdx];
        const prevClean = ((prevStep && prevStep.title) || '').replace(/^К-\d+\s*[:·•\-]/i, '').replace(/[✦✧★]/g, '').trim();
        const prevPure = prevClean.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();
        const prevChunks = prevStep ? ((typeof getStepChunks === 'function') ? getStepChunks(prevStep, prevPure) : splitStepHtmlIntoChunks(prevStep.html, prevPure)) : [];

        cardsHubState.noteChunkIdx = Math.max(0, prevChunks.length - 1);
      }

    }

    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();

    try{ if(typeof playSound === 'function') playSound('tick'); else if(typeof SoundFx !== 'undefined' && SoundFx.playTick) SoundFx.playTick(); }catch(err){}

    render();

    return;

  }

  const srsNoteNextStepBtn = e.target.closest('[data-srs-note-next-step]');

  if(srsNoteNextStepBtn){

    const nextIdx = parseInt(srsNoteNextStepBtn.getAttribute('data-srs-note-next-step'), 10) || 0;

    const forcedId = (cardsHubState && cardsHubState.forcedNoteId && ALL_NOTES_COMBINED[cardsHubState.forcedNoteId]) ? cardsHubState.forcedNoteId : null;
    const curNotePos = cardsHubState.notePos || 0;
    const curNoteQ = (typeof collectDueNotesQueue === 'function') ? collectDueNotesQueue() : [];
    const curNoteItem = forcedId ? { noteId: forcedId, noteObj: ALL_NOTES_COMBINED[forcedId] } : (curNoteQ[curNotePos] || {});
    const nId = curNoteItem.noteId || forcedId || 'note';
    if(!cardsHubState.reviewedNoteSteps) cardsHubState.reviewedNoteSteps = {};
    cardsHubState.reviewedNoteSteps[`${nId}:${cardsHubState.noteStepIdx || 0}`] = true;

    try{ awardXp(10); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }
    try{ if(typeof playSound === 'function') playSound('tick'); else if(typeof SoundFx !== 'undefined' && SoundFx.playTick) SoundFx.playTick(); }catch(err){ if(typeof console!=='undefined'&&console.warn) console.warn('[academy]', err); }

    cardsHubState.noteStepIdx = nextIdx;
    cardsHubState.noteChunkIdx = 0;
    cardsHubState.noteCompleted = false;

    saveCardsHubPosState();
    render();
    scrollSrsNoteToTop();
    return;
  }

  const srsNoteStepBtn = e.target.closest('[data-srs-note-step]');

  if(srsNoteStepBtn){

    cardsHubState.noteStepIdx = Math.max(0, parseInt(srsNoteStepBtn.getAttribute('data-srs-note-step'), 10) || 0);

    cardsHubState.noteChunkIdx = 0;

    cardsHubState.noteCompleted = false;

    cardsHubState.noteFullMode = false;

    saveCardsHubPosState();

    render();

    scrollSrsNoteToTop();

    return;

  }

  if(e.target.closest('[data-srs-note-toggle-full]')){

    cardsHubState.noteFullMode = !cardsHubState.noteFullMode;

    saveCardsHubPosState();

    render();

    return;

  }

  const srsNotePassBtn = e.target.closest('[data-srs-note-pass]');

  if(srsNotePassBtn){

    const nid = srsNotePassBtn.getAttribute('data-srs-note-pass');

    if(nid){
      const earnedDeg = (typeof computeNoteThermodynamicDelta === 'function') ? computeNoteThermodynamicDelta(nid, 'pass') : 7;
      try { triggerSparksBurst(srsNotePassBtn, 3, e); } catch(_e){}
      try { triggerSrsDegreeToast(srsNotePassBtn, 3, e, earnedDeg); } catch(_e){}
      applyNoteReview(nid, 'pass', srsNotePassBtn);
      advanceToNextSrsNote();
    }

    return;

  }

  const srsNoteEasyBtn = e.target.closest('[data-srs-note-easy]');

  if(srsNoteEasyBtn){

    const nid = srsNoteEasyBtn.getAttribute('data-srs-note-easy');

    if(nid){
      const earnedDeg = (typeof computeNoteThermodynamicDelta === 'function') ? computeNoteThermodynamicDelta(nid, 'easy') : 14;
      try { triggerSparksBurst(srsNoteEasyBtn, 4, e); } catch(_e){}
      try { triggerSrsDegreeToast(srsNoteEasyBtn, 4, e, earnedDeg); } catch(_e){}
      applyNoteReview(nid, 'easy', srsNoteEasyBtn);
      advanceToNextSrsNote();
    }

    return;

  }

  const srsNoteResetBtn = e.target.closest('[data-srs-note-reset]');

  if(srsNoteResetBtn){

    const nid = srsNoteResetBtn.getAttribute('data-srs-note-reset');

    if(nid){
      try { triggerSparksBurst(srsNoteResetBtn, 1, e); } catch(_e){}
      applyNoteReview(nid, 'reset', srsNoteResetBtn);
      advanceToNextSrsNote();
    }

    return;

  }

  const revealMaskBtn = e.target.closest('[data-reveal-rescue-mask]');

  if(revealMaskBtn){

    e.stopPropagation();

    const ck = revealMaskBtn.getAttribute('data-reveal-rescue-mask');

    if(ck){

      if (!uiSession.rescueMaskRevealed) uiSession.rescueMaskRevealed = Object.create(null);

      uiSession.rescueMaskRevealed[ck] = true;

      try{ playSound('tick'); }catch(err){}

      render();

    }

    return;

  }

  const pyRescueBtn = e.target.closest('[data-py-rescue-card]');

  if(pyRescueBtn){

    e.stopPropagation();

    const ck = pyRescueBtn.getAttribute('data-py-rescue-card');

    pySkillViewState.rescueCardKey = (pySkillViewState.rescueCardKey === ck) ? null : ck;

    try{ playSound('tick'); }catch(err){}

    render();

    return;

  }

  const hubRescueBtn = e.target.closest('[data-hub-rescue]');

  if(hubRescueBtn){

    e.stopPropagation();

    const ck = hubRescueBtn.getAttribute('data-hub-rescue');

    cardsHubState.rescueCardKey = (cardsHubState.rescueCardKey === ck) ? null : ck;

    try{ playSound('tick'); }catch(err){}

    render();

    return;

  }

  const srsDeckBtn = e.target.closest('[data-srs-open-deck]');

  if(srsDeckBtn){

    const did = srsDeckBtn.getAttribute('data-srs-open-deck');

    if(did && ALL_DECKS_COMBINED[did]){

      cardsHubState.hubTab = 'cards';

      cardsHubState.deckId = did;

      cardsHubState.cardIdx = 0;

      cardsHubState.dueMode = false;

      cardsHubState.completed = false;

      cardsHubState.flipped = false;

      cardsHubState.rescueCardKey = null;

      saveCardsHubPosState();

      try{ playSound('flip'); }catch(e){}

      location.hash = '#/cards';

      render();

      return;

    }

  }

  if(e.target.closest('[data-open-settings-modal]')){
    try { if(typeof closeMobileDrawer === 'function') closeMobileDrawer(true); } catch(_e){}
    openSettingsModal();
    return;
  }

  if(e.target.closest('[data-close-settings-modal]') || e.target.id === 'settings-modal'){ closeSettingsModal(); return; }

  if(e.target.closest('[data-open-settings-from-streak]')){
    const sm = document.getElementById('streak-modal');
    if(sm) sm.remove();
    openSettingsModal();
    return;
  }

  const setCutoffBtn = e.target.closest('[data-set-cutoff]');
  if(setCutoffBtn){
    const h = parseInt(setCutoffBtn.getAttribute('data-set-cutoff'), 10);
    if(!isNaN(h)){
      setDayCutoffHour(h);
      if(typeof updateCutoffInSettingsModal === 'function'){
        updateCutoffInSettingsModal(h, true);
      }
      if(typeof showTactileToast === 'function'){
        showTactileToast('✓ Окончание суток: ' + String(h).padStart(2, '0') + ':00');
      }
      if(typeof playSound === 'function') playSound('click');
    }
    return;
  }

  const adjCutoffBtn = e.target.closest('[data-action="adjust-cutoff"]');
  if(adjCutoffBtn){
    const delta = parseInt(adjCutoffBtn.getAttribute('data-delta'), 10) || 0;
    const cur = (typeof getDayCutoffHour === 'function') ? getDayCutoffHour() : 4;
    const next = (cur + delta + 24) % 24;
    setDayCutoffHour(next);
    if(typeof updateCutoffInSettingsModal === 'function'){
      updateCutoffInSettingsModal(next, true);
    }
    if(typeof showTactileToast === 'function'){
      showTactileToast('✓ Окончание суток: ' + String(next).padStart(2, '0') + ':00');
    }
    if(typeof playSound === 'function') playSound('click');
    return;
  }

  if(e.target.closest('#settings-theme-toggle')){

    toggleTheme();

    openSettingsModal();

    return;

  }

  if(e.target.closest('#settings-sound-toggle')){

    state.soundEnabled = !state.soundEnabled;

    saveState(state);

    openSettingsModal();

    return;

  }

  if(e.target.closest('#settings-snow-toggle')){
    if(typeof window.toggleAcademySnow === 'function'){ window.toggleAcademySnow(); }
    openSettingsModal();
    return;
  }

  if(e.target.closest('#settings-hotkeys-toggle') || e.target.closest('[data-toggle-hotkey-hints]')){

    state.showHotkeyHints = !state.showHotkeyHints;

    saveState(state);

    applyHotkeyHintsVisibility();

    openSettingsModal();

    return;

  }

  if(e.target.closest('#settings-reset-btn')){

    closeSettingsModal();

    const rBtn = document.getElementById('reset-btn-d');

    if(rBtn) rBtn.click();

    return;

  }

  // Echelon Program Selector Triggers & Modal Actions

  if(e.target.closest('[data-open-echelon-modal]')){

    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if(modal && backdrop){

      modal.style.display = 'block';

      backdrop.style.display = 'block';

      // Force repaint then add open class

      void modal.offsetWidth;

      modal.classList.add('is-open');

      backdrop.classList.add('is-open');

      if(typeof navigator !== 'undefined' && navigator.vibrate){

        try{ navigator.vibrate(10); }catch(vErr){}

      }

    }

    return;

  }

  if(e.target.closest('[data-close-echelon-modal]') || e.target.id === 'path-echelon-modal-backdrop'){

    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if(modal) modal.classList.remove('is-open');

    if(backdrop) backdrop.classList.remove('is-open');

    setTimeout(() => {

      if(modal && !modal.classList.contains('is-open')) modal.style.display = 'none';

      if(backdrop && !backdrop.classList.contains('is-open')) backdrop.style.display = 'none';

    }, 240);

    return;

  }

  const selectEchBtn = e.target.closest('[data-select-echelon]');

  if(selectEchBtn){

    const rawVal = selectEchBtn.getAttribute('data-select-echelon');

    const targetEch = (rawVal === 'all') ? 'all' : resolveEchelonId(rawVal);

    ensureExtendedState();

    state.selectedEchelon = targetEch;

    saveState(state);

    const modal = document.getElementById('path-echelon-modal');

    const backdrop = document.getElementById('path-echelon-modal-backdrop');

    if(modal) modal.classList.remove('is-open');

    if(backdrop) backdrop.classList.remove('is-open');

    if(modal) modal.style.display = 'none';

    if(backdrop) backdrop.style.display = 'none';

    if(typeof navigator !== 'undefined' && navigator.vibrate){

      try{ navigator.vibrate(12); }catch(vErr){}

    }

    render();

    if(typeof showTactileToast === 'function'){

      if(targetEch === 'all'){

        showTactileToast(`🌐 Выбран сквозной курс (все ${ALL_UNITS_COMBINED.length} уроков)`);

      } else {

        const em = getEchelonMeta(targetEch);

        showTactileToast(`${em.icon} Программа переключена: ${em.shortLabel}`);

      }

    }

    return;

  }

  const zenToggleBtn = e.target.closest('[data-toggle-zen-rail]');

  if(zenToggleBtn){

    ensureExtendedState();

    state.zenRailCollapsed = !state.zenRailCollapsed;

    saveState(state);

    if(typeof navigator !== 'undefined' && navigator.vibrate){

      try{ navigator.vibrate(10); }catch(vErr){}

    }

    render();

    if(typeof showTactileToast === 'function'){

      showTactileToast(state.zenRailCollapsed ? '🧘 Дзен-режим включён: фокус на Пути' : '🎯 Радар подготовки развёрнут');

    }

    return;

  }

  // Right Rail: Direct Launch Active Step Micro-Pipeline (Theory, Cards, Zen IDE)

  const railTabStep = e.target.closest('[data-rail-goto-tab]');

  if(railTabStep){

    const tabName = railTabStep.getAttribute('data-rail-goto-tab');

    const uid = railTabStep.getAttribute('data-rail-unit-id');

    if(uid && typeof ALL_UNITS_COMBINED !== 'undefined'){

      const unitObj = ALL_UNITS_COMBINED.find(x => x.id === uid);

      if(unitObj){

        if(typeof navigator !== 'undefined' && navigator.vibrate){

          try{ navigator.vibrate(10); }catch(vErr){}

        }

        const trk = getTrackForUnit(uid);

        const actSk = (unitObj.skills || []).find(sk => (typeof getSkillMP === 'function' ? getSkillMP(sk.id) : 0) < 80) || (unitObj.skills && unitObj.skills[0]);

        const targetSkId = actSk ? actSk.id : '';

        if(typeof pySkillViewState !== 'undefined'){

          pySkillViewState.tab = tabName;

        }

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return;

      }

    }

  }

  // Right Rail: Select unit from chapter segment indicator (Zero Friction Lens)

  const railSelectUnit = e.target.closest('[data-rail-select-unit]');

  if(railSelectUnit){

    const uid = railSelectUnit.getAttribute('data-rail-select-unit');

    if(uid){

      ensureExtendedState();

      state.railFocusedUnitId = uid;

      saveState(state);

      if(typeof navigator !== 'undefined' && navigator.vibrate){

        try{ navigator.vibrate(8); }catch(vErr){}

      }

      render();

      const targetNode = document.querySelector(`.hex-3d-node[data-unit-id="${uid}"]`);

      if(targetNode){

        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);

      }

      return;

    }

  }

  // Right Rail: Direct Launch Active Lesson (Hero Single CTA & Zen Play)

  const railStartBtn = e.target.closest('[data-rail-start-active]');

  if(railStartBtn){

    const uid = railStartBtn.getAttribute('data-rail-start-active');

    if(uid && typeof ALL_UNITS_COMBINED !== 'undefined'){

      const unitObj = ALL_UNITS_COMBINED.find(x => x.id === uid);

      if(unitObj){

        if(typeof navigator !== 'undefined' && navigator.vibrate){

          try{ navigator.vibrate(14); }catch(vErr){}

        }

        const trk = getTrackForUnit(uid);

        const actSk = (unitObj.skills || []).find(sk => (typeof getSkillMP === 'function' ? getSkillMP(sk.id) : 0) < 80) || (unitObj.skills && unitObj.skills[0]);

        const targetSkId = actSk ? actSk.id : '';

        location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;

        return;

      }

    }

  }

  // Right Rail: Jump to Path Node with highlight & spring camera

  const railJumpBtn = e.target.closest('[data-rail-jump-unit]');

  if(railJumpBtn && !e.target.closest('[data-rail-start-active]')){

    const uid = railJumpBtn.getAttribute('data-rail-jump-unit');

    if(uid){

      if(typeof navigator !== 'undefined' && navigator.vibrate){

        try{ navigator.vibrate(10); }catch(vErr){}

      }

      const targetNode = document.querySelector(`.hex-3d-node[data-unit-id="${uid}"]`);

      if(targetNode){

        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

        try{ targetNode.focus(); }catch(fErr){}

        targetNode.classList.add('hex-node--active-pop');

        setTimeout(() => targetNode.classList.remove('hex-node--active-pop'), 1200);

      }

    }

    return;

  }

  // Right Rail: Jump to Exam / Boss Node

  const railExamBtn = e.target.closest('[data-rail-jump-exam]');

  if(railExamBtn){

    if(typeof navigator !== 'undefined' && navigator.vibrate){

      try{ navigator.vibrate(12); }catch(vErr){}

    }

    const examNode = document.querySelector('.hex-challenge-node') || document.querySelector('.hex-3d-node:last-of-type');

    if(examNode){

      examNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      try{ examNode.focus(); }catch(fErr){}

      examNode.classList.add('hex-node--active-pop');

      setTimeout(() => examNode.classList.remove('hex-node--active-pop'), 1200);

    }

    return;

  }

  // Right Rail: Sync hover between rail CTA and active node on path (Zero Attention Conflict)

  document.addEventListener('mouseover', function(e) {

    const card = e.target.closest('[data-rail-focus-card], [data-rail-start-active]');

    if(card){

      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');

      if(uid){

        const node = document.querySelector('.hex-3d-node[data-unit-id="' + uid + '"]');

        if(node) node.classList.add('hex-node--linked-hover');

      }

    }

  });

  document.addEventListener('mouseout', function(e) {

    const card = e.target.closest('[data-rail-focus-card], [data-rail-start-active]');

    if(card){

      const uid = card.getAttribute('data-rail-focus-card') || card.getAttribute('data-rail-start-active');

      if(uid){

        const node = document.querySelector('.hex-3d-node[data-unit-id="' + uid + '"]');

        if(node) node.classList.remove('hex-node--linked-hover');

      }

    }

  });

  // Path Mode Switcher ('game' | 'pro') SSOT
  const modeBtn = e.target.closest('[data-set-path-mode]');
  if(modeBtn){
    const targetMode = modeBtn.getAttribute('data-set-path-mode');
    if(targetMode === 'game' || targetMode === 'pro'){
      ensureExtendedState();
      state.pathViewMode = targetMode;
      if(window.state && typeof window.state === 'object'){
        window.state.pathViewMode = targetMode;
      }
      saveState(state);

      const fromSettings = (typeof isSettingsModalOpen !== 'undefined' && isSettingsModalOpen) || !!e.target.closest('#settings-modal, .settings-modal-card');

      if(fromSettings){
        if(typeof closeSettingsModal === 'function') closeSettingsModal();
        if(location.hash !== '#/path'){
          location.hash = '#/path';
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
          render();
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
        render();
      }

      const toastMsg = targetMode === 'pro' ? '💼 Включён профессиональный режим' : '🎮 Включён игровой режим Пути';
      if(typeof showTactileToast === 'function'){
        showTactileToast(toastMsg, 'info');
      }
    }
    return;
  }

  const nodeStyleBtn = e.target.closest('[data-set-path-node-style]');

  if(nodeStyleBtn){

    const nodeStyle = nodeStyleBtn.getAttribute('data-set-path-node-style');

    if(nodeStyle === 'paw' || nodeStyle === 'button'){

      ensureExtendedState();

      state.pathNodeStyle = nodeStyle;

      saveState(state);

      render();

      if(typeof isSettingsModalOpen !== 'undefined' && isSettingsModalOpen) openSettingsModal();

      if(typeof showTactileToast === 'function') showTactileToast(nodeStyle === 'paw' ? '🐾 Стиль карты: лапки' : '◉ Стиль карты: кнопки');

    }

    return;

  }

  // Pro Mode Tap-to-Cycle echelon
  const proCycleBtn = e.target.closest('[data-cycle-echelon]');
  if(proCycleBtn){
    const curEchId = resolveEchelonId((state && state.selectedEchelon) || getDefaultActiveEchelonId());
    const availableIds = getOrderedEchelonIds().filter(id => !getEchelonProgress(id).isInDevelopment);
    const curIdx = availableIds.indexOf(curEchId);
    const nextEchId = availableIds.length > 0 ? availableIds[(curIdx + 1) % availableIds.length] : getDefaultActiveEchelonId();
    state.selectedEchelon = nextEchId;
    if(typeof saveState === 'function') saveState();
    if(typeof render === 'function') render();
    return;
  }

  // Pro Mode jump to active lesson via Floating Beacon
  if(e.target.closest('[data-open-echelon-modal]')){
    const modal = document.getElementById('path-echelon-modal');
    const backdrop = document.getElementById('path-echelon-modal-backdrop');
    if(modal){
      modal.style.display = 'block';
      setTimeout(() => { modal.classList.add('is-open'); }, 10);
    }
    if(backdrop){
      backdrop.style.display = 'block';
      setTimeout(() => { backdrop.classList.add('is-open'); }, 10);
    }
    return;
  }

  const proJumpBtn = e.target.closest('[data-pro-jump-active]');
  if(proJumpBtn){
    setTimeout(() => {
      const activeRow = document.querySelector('.pro-lesson-row--active') || document.querySelector('.pro-hero-card');
      if(activeRow){
        activeRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        activeRow.classList.remove('pulse-highlight');
        void activeRow.offsetWidth;
        activeRow.classList.add('pulse-highlight');
      }
    }, 40);
    return;
  }

  // Pro Mode CTA start
  const proStartBtn = e.target.closest('[data-pro-start]');
  if(proStartBtn){
    const uid = proStartBtn.getAttribute('data-pro-start');
    const u = ALL_UNITS_COMBINED.find(x => x.id === uid);
    if(u){
      const track = getTrackForUnit(uid);
      const activeSkill = (u.skills || []).find(s => (typeof getSkillMP === 'function' ? getSkillMP(s.id) : 0) < 80) || (u.skills && u.skills[0]);
      const targetSkillId = activeSkill ? activeSkill.id : '';
      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;
    }
    return;
  }

  // Прямой переход в Рубежный зачёт юнита из раскрытого списка Про-пути
  const unitExamBtn = e.target.closest('[data-open-unit-exam]');
  if(unitExamBtn){
    const uid = unitExamBtn.getAttribute('data-open-unit-exam');
    const tr = getTrackForUnit(uid);
    if(typeof playSound === 'function') playSound('tick');
    location.hash = `#${tr.routePrefix}/unittest/${uid}`;
    return;
  }

  // Pro Mode lesson row click
  const proRow = e.target.closest('.pro-lesson-row[data-unit-id]');
  if(proRow){
    const uid = proRow.getAttribute('data-unit-id');
    const u = ALL_UNITS_COMBINED.find(x => x.id === uid);
    if(u){
      const track = getTrackForUnit(uid);
      const uSum = (typeof getUnitCompletionSummary === 'function') ? getUnitCompletionSummary(u) : null;
      if(uSum && uSum.allMaterialsDone && !uSum.isUnitTestPassed){
        location.hash = `#${track.routePrefix}/unittest/${uid}`;
        return;
      }
      const activeSkill = (u.skills || []).find(s => {
        if(typeof getSkillCompletionBreakdown === 'function'){
          const bd = getSkillCompletionBreakdown(s.id);
          return !bd.fullyCompleted && !bd.allMaterialsDone;
        }
        return ((typeof getSkillMP === 'function') ? getSkillMP(s.id) : 0) < 80;
      }) || (u.skills && u.skills[0]);
      const targetSkillId = activeSkill ? activeSkill.id : '';
      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;
    }
    return;
  }

  if(e.target.closest('[data-open-bug-modal]')){ openBugReportModal(); return; }

  if(e.target.closest('[data-close-bug-modal]') || e.target.id === 'bug-report-modal'){

    const bm = document.getElementById('bug-report-modal');

    if(bm) bm.remove();

    return;

  }

  if(e.target.closest('[data-save-bug-report]')){

    const inp = document.getElementById('bug-report-input');

    const txt = inp ? inp.value.trim() : '';

    if(txt){

      ensureExtendedState();

      if(!Array.isArray(state.bugReports)) state.bugReports = [];

      const reportItem = {

        context: getCurrentBugContextString(),

        text: txt,

        createdAt: new Date().toLocaleString('ru-RU'),

        timestamp: new Date().toISOString()

      };

      state.bugReports.push(reportItem);

      saveState(state);

      // Submit immediately to local server API queue if reachable

      try {

        fetch('/api/bug-report', {

          method: 'POST',

          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify(reportItem)

        }).catch(function(err){

          console.warn('[BugReport] Local server offline, saved in localStorage:', err);

        });

      } catch(err){}

      // Submit to GitHub Gist if credentials present

      try {

        const gistToken = state.gistToken || localStorage.getItem('academy_gist_token');

        const gistId = state.gistId || localStorage.getItem('academy_gist_id');

        if(gistToken && gistId){

          fetch(`https://api.github.com/gists/${gistId}`, {

            method: 'PATCH',

            headers: {

              'Authorization': `Bearer ${gistToken}`,

              'Content-Type': 'application/json',

              'Accept': 'application/vnd.github+json'

            },

            body: JSON.stringify({

              files: {

                'user_feedback_queue.json': {

                  content: JSON.stringify(state.bugReports, null, 2)

                }

              }

            })

          }).catch(function(){});

        }

      } catch(err){}

      openBugReportModal();

    }

    return;

  }

  if(e.target.closest('[data-copy-bug-reports]')){

    const box = document.getElementById('bug-reports-export-box');

    if(box && navigator.clipboard){ navigator.clipboard.writeText(box.value); }

    e.target.closest('[data-copy-bug-reports]').textContent = '✓ Скопировано!';

    return;

  }

  if(e.target.closest('[data-download-bug-reports]')){

    try{

      const blob = new Blob([JSON.stringify(state.bugReports || [], null, 2)], { type: 'application/json' });

      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');

      a.href = url;

      a.download = 'academy_bug_reports_' + dateIsoKey(new Date()) + '.json';

      document.body.appendChild(a);

      a.click();

      a.remove();

      setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);

    }catch(err){}

    return;

  }

  const dsBtn = e.target.closest('[data-dash-stage]');

  if(dsBtn){

    dashStage = parseInt(dsBtn.getAttribute('data-dash-stage'), 10) || 1;

    try{ playSound('tick'); }catch(e){}

    render();

    return;

  }

  const chunkMoreBtn = e.target.closest('[data-chunk-more]');

  if(chunkMoreBtn){

    const mode = chunkMoreBtn.getAttribute('data-chunk-more');

    ensureExtendedState();

    if(!state.unlockedChunks) state.unlockedChunks = {};

    if(mode === 'lesson'){

      const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');

      const curSIdx = lessonMicroState.stepIdx || 0;

      const nextCIdx = (lessonMicroState.chunkIdx || 0) + 1;

      const chunkKey = `lesson:${curLid}:${curSIdx}:${nextCIdx}`;

      if(!state.unlockedChunks[chunkKey]){

        state.unlockedChunks[chunkKey] = true;

        awardXp(10);

      }

      lessonMicroState.chunkIdx = nextCIdx;

      saveLessonDraftState();

      const feedContainer = document.getElementById('lesson-theory-text');

      const l = (typeof LESSONS !== 'undefined' ? LESSONS[curLid] : null) || {theory:'', title:''};

      const steps = (typeof splitHtmlIntoMicroSteps === 'function') ? splitHtmlIntoMicroSteps(l.theory, l.title) : [];

      const curStep = steps[curSIdx] || {title:'', html:''};

      const chunks = (typeof splitStepHtmlIntoChunks === 'function') ? splitStepHtmlIntoChunks(curStep.html) : [];

      if(!feedContainer || !feedContainer.isConnected){

        render();

        return;

      }

      if(feedContainer && nextCIdx < chunks.length){

        feedContainer.querySelectorAll('.feed-chunk-new').forEach(function(el){

          el.classList.remove('feed-chunk-new');

          el.classList.add('feed-chunk-prev');

        });

        const newEl = document.createElement('div');

        newEl.className = 'feed-chunk feed-chunk-new lesson-theory';

        newEl.setAttribute('data-chunk-idx', nextCIdx);

        newEl.innerHTML = chunks[nextCIdx];

        feedContainer.appendChild(newEl);

        const hasMore = (nextCIdx + 1 < chunks.length);

        const cardParent = feedContainer.closest('.interactive-step-card');

        if(!hasMore){

          chunkMoreBtn.removeAttribute('data-chunk-more');

          if(curSIdx + 1 < steps.length){

            chunkMoreBtn.setAttribute('data-lstep-jump', curSIdx + 1);

            chunkMoreBtn.textContent = `Следующий шаг (${curSIdx+2}/${steps.length}) (+5°C)`;

          } else {

            chunkMoreBtn.setAttribute('data-lesson-next', 'check');

            chunkMoreBtn.innerHTML = `Дальше: мини-проверка (+5°C) ${ICONS.arrowRight}`;

          }

        }

        if(cardParent){

          const backBtn = cardParent.querySelector('[data-chunk-prev]');

          if(backBtn){

            backBtn.style.visibility = 'visible';

            backBtn.style.opacity = '1';

            backBtn.style.pointerEvents = 'auto';

            backBtn.removeAttribute('disabled');

            backBtn.removeAttribute('aria-hidden');

          }

        }

        const sprintPct = Math.min(100, Math.max(10, Math.round(((curSIdx + (nextCIdx + 1) / Math.max(1, chunks.length)) / Math.max(1, steps.length)) * 100)));

        const fillEl = document.querySelector('.sprint-progress-fill');

        if(fillEl) fillEl.style.width = sprintPct + '%';

        const xpPill = document.querySelector('.sprint-xp-pill');

        if(xpPill && typeof todayXp === 'function'){

          const dayXpVal = todayXp();

          xpPill.textContent = `🔥 +${dayXpVal}°C за сутки`;

          xpPill.title = `Заработано за сутки: ${dayXpVal} XP`;

        }

        followNoteChunkScroll(newEl);

        return;

      }

    } else {

      pySkillViewState.sprintCelebration = null;

      const activeK = pySkillViewState.kId || 'unknown';

      const curSIdx = pySkillViewState.stepIdx || 0;

      const nextCIdx = (pySkillViewState.chunkIdx || 0) + 1;

      const chunkKey = `skill:${activeK}:${curSIdx}:${nextCIdx}`;

      if(!state.unlockedChunks[chunkKey]){

        state.unlockedChunks[chunkKey] = true;

        awardXp(10);

      }

      pySkillViewState.chunkIdx = nextCIdx;

      saveReadingPosition();

      // Бесшовный инкрементальный append без стирания DOM и без дергания абзацев

      const feedContainer = document.getElementById('py-theory-text');

      const sk = (typeof ensurePySkillState === 'function') ? ensurePySkillState(pySkillViewState.sid) : {};

      const noteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' ? ALL_NOTES_COMBINED[activeK] : null) || {steps:[]};

      const steps = noteObj.steps || [];

      const curStep = steps[curSIdx] || {title:'', html:''};

      const cleanStepTitle = (curStep.title || ('Шаг ' + (curSIdx + 1))).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

      const pureStepTitle = cleanStepTitle.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();

      const chunks = (typeof getStepChunks === 'function')
        ? getStepChunks(curStep, pureStepTitle)
        : (typeof splitStepHtmlIntoChunks === 'function' ? splitStepHtmlIntoChunks(curStep.html, pureStepTitle) : [curStep.html || '']);

      if(!feedContainer || !feedContainer.isConnected){

        render();

        return;

      }

      if(feedContainer && nextCIdx < chunks.length){

        // Снимаем класс анимации со старых блоков

        feedContainer.querySelectorAll('.feed-chunk-new').forEach(function(el){

          el.classList.remove('feed-chunk-new');

          el.classList.add('feed-chunk-prev');

        });

        // Создаем и добавляем один новый блок

        const newEl = document.createElement('div');

        newEl.className = 'feed-chunk feed-chunk-new lesson-theory';

        newEl.setAttribute('data-chunk-idx', nextCIdx);

        newEl.innerHTML = chunks[nextCIdx];

        feedContainer.appendChild(newEl);

        // Нижние бусины показывают параграфы конспекта, поэтому при раскрытии кусочка не перерисовываются

        // Обновляем кнопку действия in-place без пересоздания DOM-узла
        const hasMore = (nextCIdx + 1 < chunks.length);

        if(!hasMore){

          if(typeof NOTE_STEP_CHECKS !== 'undefined' && NOTE_STEP_CHECKS[`${activeK}:${curSIdx}`]){

            saveReadingPosition();

            render();

            return;

          }

          chunkMoreBtn.removeAttribute('data-chunk-more');

          if(curSIdx + 1 < steps.length){

            chunkMoreBtn.setAttribute('data-py-next-step', curSIdx + 1);

            chunkMoreBtn.innerHTML = '<span>Следующий шаг</span>';

          } else {

            const cta = (typeof getNoteCompletionCta === 'function')
              ? getNoteCompletionCta(activeK, sk)
              : { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Закрепить в карточках' };

            chunkMoreBtn.setAttribute(cta.attrName, cta.attrVal);

            chunkMoreBtn.innerHTML = `<span>${cta.text}</span>`;

          }

        }

        // Показываем кнопку «Назад» на месте существующего слота
        const cardParent = feedContainer.closest('.interactive-step-card') || feedContainer.closest('.cards-hub-container') || document;
        if(cardParent){

          const backBtn = cardParent.querySelector('[data-chunk-prev]');

          if(backBtn){

            backBtn.style.visibility = 'visible';

            backBtn.style.opacity = '1';

            backBtn.style.pointerEvents = 'auto';

            backBtn.removeAttribute('disabled');

            backBtn.removeAttribute('aria-hidden');

          }

        }

        // Обновляем XP в шапке

        const xpPill = document.querySelector('.sprint-xp-pill');

        if(xpPill && typeof todayXp === 'function'){

          const dayXpVal = todayXp();

          xpPill.textContent = `🔥 +${dayXpVal}°C за сутки`;

          xpPill.title = `Заработано за сутки: ${dayXpVal} XP`;

        }

        followNoteChunkScroll(newEl);

        return;

      }

    }

    render();

    return;

  }

  const chunkPrevBtn = e.target.closest('[data-chunk-prev]');

  if(chunkPrevBtn){

    const mode = chunkPrevBtn.getAttribute('data-chunk-prev');

    if(mode === 'lesson'){

      const feedContainer = document.getElementById('lesson-theory-text');

      if(feedContainer && lessonMicroState.chunkIdx > 0){

        const lastChunkEl = feedContainer.querySelector(`[data-chunk-idx="${lessonMicroState.chunkIdx}"]`);

        if(lastChunkEl){

          lastChunkEl.remove();

        }

        lessonMicroState.chunkIdx -= 1;

        saveLessonDraftState();

        const curLastChunk = feedContainer.querySelector(`[data-chunk-idx="${lessonMicroState.chunkIdx}"]`);

        if(curLastChunk){

          curLastChunk.classList.remove('feed-chunk-prev');

          curLastChunk.classList.add('feed-chunk-new');

        }

        const cardParent = feedContainer.closest('.interactive-step-card');

        if(cardParent){

          if(lessonMicroState.chunkIdx === 0 && (lessonMicroState.stepIdx || 0) === 0){

            chunkPrevBtn.style.visibility = 'hidden';

            chunkPrevBtn.style.opacity = '0';

            chunkPrevBtn.style.pointerEvents = 'none';

            chunkPrevBtn.setAttribute('disabled', '');

            chunkPrevBtn.setAttribute('aria-hidden', 'true');

          }

          const actBtn = cardParent.querySelector('[data-lstep-jump], [data-lesson-next], [data-chunk-more]');

          if(actBtn){

            actBtn.removeAttribute('data-lstep-jump');

            actBtn.removeAttribute('data-lesson-next');

            actBtn.setAttribute('data-chunk-more', 'lesson');

            actBtn.textContent = 'Понятно, дальше (+5°C) ➔';

          }

        }

        const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');

        const l = (typeof LESSONS !== 'undefined' ? LESSONS[curLid] : null) || {theory:'', title:''};

        const steps = (typeof splitHtmlIntoMicroSteps === 'function') ? splitHtmlIntoMicroSteps(l.theory, l.title) : [];

        const curStep = steps[lessonMicroState.stepIdx || 0] || {title:'', html:''};

        const chunks = (typeof splitStepHtmlIntoChunks === 'function') ? splitStepHtmlIntoChunks(curStep.html) : [];

        const sprintPct = Math.min(100, Math.max(10, Math.round((((lessonMicroState.stepIdx || 0) + (lessonMicroState.chunkIdx + 1) / Math.max(1, chunks.length)) / Math.max(1, steps.length)) * 100)));

        const fillEl = document.querySelector('.sprint-progress-fill');

        if(fillEl) fillEl.style.width = sprintPct + '%';

        return;

      }

      if(lessonMicroState.chunkIdx > 0){

        lessonMicroState.chunkIdx -= 1;

      } else if(lessonMicroState.stepIdx > 0){

        lessonMicroState.stepIdx -= 1;

        lessonMicroState.chunkIdx = 0;

      }

      saveLessonDraftState();

    } else {

      const feedContainer = document.getElementById('py-theory-text');

      if(feedContainer && pySkillViewState.chunkIdx > 0){

        // Удаляем последний добавленный блок из DOM

        const lastChunkEl = feedContainer.querySelector(`[data-chunk-idx="${pySkillViewState.chunkIdx}"]`);

        if(lastChunkEl){

          lastChunkEl.remove();

        }

        pySkillViewState.chunkIdx -= 1;

        pySkillViewState.stepCheckRevealed = false;

        pySkillViewState.stepCheckChosen = null;

        saveReadingPosition();

        // Помечаем актуальный последний блок

        const curLastChunk = feedContainer.querySelector(`[data-chunk-idx="${pySkillViewState.chunkIdx}"]`);

        if(curLastChunk){

          curLastChunk.classList.remove('feed-chunk-prev');

          curLastChunk.classList.add('feed-chunk-new');

        }

        // Синхронизируем нижние бусины квантов при откате назад
        const beadsContainer = document.getElementById('py-quanta-beads');
        if(beadsContainer && !beadsContainer.querySelector('[data-py-jump-step]')){
          const curNoteForPrev = (typeof ALL_NOTES_COMBINED !== 'undefined' && pySkillViewState.kId) ? ALL_NOTES_COMBINED[pySkillViewState.kId] : null;
          const curStepForPrev = (curNoteForPrev && Array.isArray(curNoteForPrev.steps)) ? curNoteForPrev.steps[pySkillViewState.stepIdx || 0] : null;
          const prevChunks = (curStepForPrev && typeof splitStepHtmlIntoChunks === 'function')
            ? splitStepHtmlIntoChunks(curStepForPrev.html || '', curStepForPrev.title || '')
            : [];
          if(prevChunks.length > 1 && typeof buildSrsNoteChunkBeadsHTML === 'function'){
            beadsContainer.innerHTML = buildSrsNoteChunkBeadsHTML(pySkillViewState.chunkIdx, prevChunks.length);
            beadsContainer.setAttribute('aria-label', `Часть ${pySkillViewState.chunkIdx + 1} из ${prevChunks.length}`);
          } else {
            const beads = beadsContainer.querySelectorAll('.dock-quantum-bead');
            beads.forEach((b, idx) => {
              const targetClass = idx < pySkillViewState.chunkIdx ? 'dock-quantum-bead done' : (idx === pySkillViewState.chunkIdx ? 'dock-quantum-bead active' : 'dock-quantum-bead future');
              if(b.className !== targetClass){
                b.className = targetClass;
              }
            });
          }
        }

        const cardParent = feedContainer.closest('.interactive-step-card');

        if(cardParent){

          // Если откатились на нулевой чанк и нулевой шаг — плавно скрываем слот «Назад»

          if(pySkillViewState.chunkIdx === 0 && (pySkillViewState.stepIdx || 0) === 0){

            chunkPrevBtn.style.visibility = 'hidden';

            chunkPrevBtn.style.opacity = '0';

            chunkPrevBtn.style.pointerEvents = 'none';

            chunkPrevBtn.setAttribute('disabled', '');

            chunkPrevBtn.setAttribute('aria-hidden', 'true');

          }

          // Кнопка действия возвращается в состояние data-chunk-more

          const actBtn = cardParent.querySelector('[data-py-next-step], [data-py-finish-note], [data-py-select-task], [data-py-to-next-note], [data-py-to-exam], [data-chunk-more]');

          if(actBtn){

            actBtn.removeAttribute('data-py-next-step');

            actBtn.removeAttribute('data-py-finish-note');

            actBtn.removeAttribute('data-py-select-task');

            actBtn.removeAttribute('data-py-to-next-note');

            actBtn.removeAttribute('data-py-to-exam');

            actBtn.setAttribute('data-chunk-more', 'py');

            actBtn.innerHTML = '<span>Дальше</span>';

          }

        }

        return;

      }

      if(pySkillViewState.chunkIdx > 0){

        pySkillViewState.chunkIdx -= 1;

      } else if(pySkillViewState.stepIdx > 0){

        pySkillViewState.stepIdx -= 1;

        const sk = PY_SKILLS_BY_ID[pySkillViewState.sid] || {};

        const activeK = pySkillViewState.kId || (sk.kIds && sk.kIds[0]);

        const noteObj = ALL_NOTES_COMBINED[activeK];

        const prevStep = noteObj && noteObj.steps && noteObj.steps[pySkillViewState.stepIdx];

        const purePrevTitle = prevStep
          ? (prevStep.title || ('Шаг ' + (pySkillViewState.stepIdx + 1))).replace(/^К-\d+\s*[:·•\-]\s*/i, '').replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim()
          : '';

        const prevChunks = prevStep ? ((typeof getStepChunks === 'function') ? getStepChunks(prevStep, purePrevTitle) : splitStepHtmlIntoChunks(prevStep.html, purePrevTitle)) : [];

        pySkillViewState.chunkIdx = Math.max(0, prevChunks.length - 1);

      }

      saveReadingPosition();

    }

    render();

    return;

  }

  const tc = e.target.closest('[data-tap-chip-val]');

  if(tc){

    const val = tc.getAttribute('data-tap-chip-val');

    const key = tc.getAttribute('data-tap-chip-key');

    const correct = tc.getAttribute('data-tap-chip-correct');

    if(!uiSession.tapExState) uiSession.tapExState = {};

    const prevVal = uiSession.tapExState[key];

    const newVal = (prevVal === val) ? null : val;

    uiSession.tapExState[key] = newVal;

    const isNowCorrect = (newVal === correct);

    if(navigator && navigator.vibrate) try{ navigator.vibrate(isNowCorrect ? [15] : [30, 40, 30]); }catch(e){}

    if(!uiSession.tapExSolved) uiSession.tapExSolved = {};

    if(isNowCorrect && !uiSession.tapExSolved[key]){

      uiSession.tapExSolved[key] = true;

      awardXp(10);

    }

    render();

    return;

  }

  const chunkRevBtn = e.target.closest('[data-chunk-reveal-step]');

  if(chunkRevBtn){

    const mode = chunkRevBtn.getAttribute('data-chunk-reveal-step');

    if(mode === 'lesson'){

      lessonMicroState.chunkIdx = 999;

      saveLessonDraftState();

    } else {

      pySkillViewState.sprintCelebration = null;

      pySkillViewState.chunkIdx = 999;

      saveReadingPosition();

    }

    render();

    return;

  }

  const pnsBtn = e.target.closest('[data-priority-next-skill]');

  if(pnsBtn){

    const sid = pnsBtn.getAttribute('data-priority-next-skill');

    if(sid){

      const tr = getTrackForSkill(sid);

      location.hash = '#' + tr.routePrefix + '/skill/' + sid;

      render();

    }

    return;

  }

  const usBtn = e.target.closest('[data-unit-sort]');

  if(usBtn){

    ensureExtendedState();

    state.unitSortMode = usBtn.getAttribute('data-unit-sort') === 'number' ? 'number' : 'priority';

    saveState(state);

    render();

    return;

  }

  const ttfBtn = e.target.closest('[data-track-tier-filter]');

  if(ttfBtn){

    trackTierFilter = ttfBtn.getAttribute('data-track-tier-filter') || 'all';

    render();

    return;

  }

  const oenBtn = e.target.closest('[data-open-echelon-next]');

  if(oenBtn){

    const targetEchId = resolveEchelonId(oenBtn.getAttribute('data-open-echelon-next'));

    const p = getEchelonProgress(targetEchId);

    if(p.isInDevelopment){

      if(typeof showTactileToast === 'function'){

        showTactileToast(`🛠️ Раздел «${p.title}» пока в разработке`);

      }

      return;

    }

    const sk = p.nextSkill || (p.skills && p.skills[0]) || getFirstUnmasteredSkillInEchelon(targetEchId) || ALL_PY_SKILLS[0];

    if(sk){

      const tr = getTrackForSkill(sk.id);

      location.hash = '#' + tr.routePrefix + '/skill/' + sk.id;

      render();

    }

    return;

  }

  const bpf = e.target.closest('[data-backend-part-filter]');

  if(bpf){

    backendPartFilter = bpf.getAttribute('data-backend-part-filter') || 'all';

    render();

    return;

  }

    const optBtn = e.target.closest('[data-open-practice-task]');

  if(optBtn){

    const tid = parseInt(optBtn.getAttribute('data-open-practice-task'), 10);

    if(tid && IDE_TASKS_BY_ID[tid]){

      selectPracticeTask(tid);

    }

    try{ playSound('tick'); }catch(err){}

    location.hash = '#/practice?task=' + tid;

    render();

    return;

  }

  const qzBtn = e.target.closest('[data-open-quiz-modal]');

  if(qzBtn){

    const uid = qzBtn.getAttribute('data-open-quiz-modal') || '1.1';

    const trKey = qzBtn.getAttribute('data-track') || 'python';

    try{ playSound('tick'); }catch(err){}

    renderQuizModal(uid, trKey);

    return;

  }

  const lockedThemeEl = e.target.closest('[data-locked-clean-title], .dash-theme-link--locked');

  if(lockedThemeEl){

    e.preventDefault();

    e.stopPropagation();

    const cTitle = lockedThemeEl.getAttribute('data-locked-clean-title') || '';

    showToast('Сначала завершите текущую тему: ' + cTitle, 'info');

    return;

  }

  const qmBtn = e.target.closest('[data-quick-microstep]');

  if(qmBtn){

    pySkillViewState.sprintCelebration = null;

    const sid = qmBtn.getAttribute('data-quick-microstep') || '';

    const kid = qmBtn.getAttribute('data-quick-kid') || '';

    try{ playSound('tick'); }catch(e){}

    startTwoMinuteMicroStep(sid, kid);

    return;

  }

  if(e.target.closest('[data-open-handover]')){ openHandoverModal(); return; }

  if(e.target.closest('[data-close-handover]') || e.target.id === 'handover-modal'){

    const m = document.getElementById('handover-modal');

    if(m) m.remove();

    return;

  }

  if(e.target.closest('[data-copy-handover]')){

    const box = document.getElementById('handover-md-box');

    if(box && navigator.clipboard){ navigator.clipboard.writeText(box.value); }

    e.target.closest('[data-copy-handover]').textContent = '✓ Скопировано в буфер обмена!';

    return;

  }

  if(e.target.closest('[data-import-json]')){

    const box = document.getElementById('handover-json-box');

    const stEl = document.getElementById('handover-import-status');

    try{

      importAndMergeBackupJsonString(box ? box.value : '');

      const m = document.getElementById('handover-modal');

      if(m) m.remove();

      render();

    }catch(err){

      if(stEl){

        stEl.style.color = '#ef4444';

        stEl.textContent = 'Ошибка формата JSON: ' + String(err && err.message ? err.message : err);

      } else {

        alert('Ошибка формата JSON: ' + err);

      }

    }

    return;

  }

  if(e.target.closest('[data-action="quick-save-backup"]')){
    performFullProgressSave({ download: true });
    var fb = document.getElementById('settings-save-feedback');
    if(fb){
      fb.style.opacity = '1';
      fb.style.color = isLightThemeActive() ? '#6d28d9' : '#10b981';
      fb.textContent = '✓ Прогресс сохранён и скачан';
      setTimeout(function(){ if(fb) fb.style.opacity = '0'; }, 3000);
    }
    var btn = e.target.closest('[data-action="quick-save-backup"]');
    if(btn){
      var origHtml = btn.innerHTML;
      btn.innerHTML = '<span>✓</span> <span>Сохранено!</span>';
      btn.style.background = isLightThemeActive() ? '#6d28d9' : '#059669';
      setTimeout(function(){
        if(btn){
          btn.innerHTML = origHtml;
          btn.style.background = '';
        }
      }, 2000);
    }
    return;
  }
  if(e.target.closest('[data-action="quick-upload-backup"]')){
    var fi = document.getElementById('settings-file-input');
    if(fi) fi.click();
    return;
  }
  if(e.target.closest('[data-download-backup]')){

    try{

      syncActiveEditorDrafts();

      saveLessonDraftState();

      saveReadingPosition();

      saveUnitTestDraftState();

      saveCardsHubPosState();

      savePracticeHubPosState();

      const exportObj = {

        schemaVersion: ACADEMY_SCHEMA_VERSION,

        exportedAt: new Date().toISOString(),

        academyState: state,

        ideStatus: getIdeSolvedMap(),

        ideDrafts: safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {}

      };

      const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });

      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');

      a.href = url;

      a.download = 'python_backend_academy_backup_' + dateIsoKey(new Date()) + '.json';

      document.body.appendChild(a);

      a.click();

      a.remove();

      setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);

    }catch(err){}

    return;

  }

  if(e.target.closest('[data-upload-backup-btn]')){

    const fi = document.getElementById('handover-file-input');

    if(fi) fi.click();

    return;

  }

  if(e.target.closest('[data-restore-pre-reset]')){

    try{

      const raw = localStorage.getItem(PRE_RESET_BACKUP_KEY);

      const snap = safeParseJsonObj(raw);

      if(snap){

        if(snap.academyState){

          state = mergeProgressStates(state, snap.academyState);
          window.state = state;

          saveState(state);

        }

        if(snap.ideStatus){

          const mergedIde = mergeIdeStatusMaps(getIdeSolvedMap(), snap.ideStatus);

          const ideSer = JSON.stringify(mergedIde);

          localStorage.setItem('practice-ide-status', ideSer);

          try{ localStorage.setItem('practice-ide-status-backup', ideSer); }catch(ignore){}

        }

        if(snap.ideDrafts){

          const curDr = safeParseJsonObj(localStorage.getItem(IDE_DRAFTS_KEY)) || {};

          const mergedDr = mergeIdeDraftMaps(curDr, snap.ideDrafts);

          try{ localStorage.setItem(IDE_DRAFTS_KEY, JSON.stringify(mergedDr)); }catch(ignore){}

        }

        const m = document.getElementById('handover-modal');

        if(m) m.remove();

        render();

      }

    }catch(err){}

    return;

  }

  // Pomodoro & Zen & Sound

  if(e.target.closest('[data-pomo-toggle]')){ togglePomodoro(); return; }

  const ps = e.target.closest('[data-pomo-set]');

  if(ps){ togglePomodoro(parseInt(ps.getAttribute('data-pomo-set'), 10)); return; }

  if(e.target.closest('[data-toggle-zen]')){

    document.body.classList.toggle('zen-mode');

    try{ playSound('tick'); }catch(e){}

    render();

    return;

  }

  if(e.target.closest('[data-toggle-sound]')){

    state.soundEnabled = !state.soundEnabled;

    saveState(state);

    if(state.soundEnabled){

      try{ playSound('complete'); }catch(e){}

      if(typeof showTactileToast === 'function') showTactileToast('🔊 Звуковые эффекты включены');

    } else {

      if(typeof showTactileToast === 'function') showTactileToast('🔇 Звуковые эффекты выключены');

    }

    render();

    return;

  }

  // Lesson micro-steps

  const lj = e.target.closest('[data-lstep-jump]');

  if(lj){

    const nextIdx = parseInt(lj.getAttribute('data-lstep-jump'), 10);

    ensureExtendedState();

    if(!state.completedLessonSteps) state.completedLessonSteps = {};

    const curLid = lessonMicroState.lessonId || (lessonState ? lessonState.lessonId : 'unknown');

    const stepKey = `${curLid}:${nextIdx}`;

    if(nextIdx > lessonMicroState.stepIdx && !state.completedLessonSteps[stepKey]){

      state.completedLessonSteps[stepKey] = true;

      awardXp(10);

    }

    lessonMicroState.stepIdx = nextIdx;

    lessonMicroState.chunkIdx = 0;

    saveLessonDraftState();

    render();

    return;

  }

  if(e.target.closest('[data-lstep-toggle-full]')){

    lessonMicroState.fullMode = !lessonMicroState.fullMode;

    saveLessonDraftState();

    render();

    return;

  }

  // Mastery Matrix & Skill actions (Python, Web, Backend, Algorithms, Databases, Architecture, Infrastructure)

  const drt = e.target.closest('.dash-result-tile');

  if(drt){ try{ playSound('tick'); }catch(e){} }

  const hc = e.target.closest('[data-heat-day]');

  if(hc){

    const hDay = hc.getAttribute('data-heat-day');

    const hXp = parseInt(hc.getAttribute('data-heat-xp'), 10) || 0;

    const isToday = hc.getAttribute('data-heat-today') === '1';

    try{ playSound('tick'); }catch(e){}

    if(typeof showTactileToast === 'function'){

      if(isToday){

        if(hXp >= (state.dailyGoal || 50)){

          showTactileToast(`🎉 Сегодня: ${hXp} XP! Дневная цель выполнена на 100%!`);

        } else if(hXp > 0){

          showTactileToast(`⚡ Сегодня: ${hXp} из ${state.dailyGoal || 50} XP. Ещё один спринт до цели!`);

        } else {

          showTactileToast(`🔥 Сегодня пока 0 XP. Нажми «Начать спринт», чтобы зажечь огонёк!`);

        }

      } else {

        if(hXp >= (state.dailyGoal || 50)){

          showTactileToast(`✓ ${hDay}: ${hXp} XP · Цель дня закрыта!`);

        } else if(hXp > 0){

          showTactileToast(`⚡ ${hDay}: ${hXp} XP активности.`);

        } else {

          showTactileToast(`❄️ ${hDay}: день отдыха.`);

        }

      }

    }

    return;

  }

  const pos = e.target.closest('[data-py-open-skill]');

  if(pos){

    if(typeof window.closeSilkSheet === 'function') window.closeSilkSheet();

    const sid = pos.getAttribute('data-py-open-skill');

    const tr = getTrackForSkill(sid);

    try{ playSound('tick'); }catch(e){}

    location.hash = '#' + tr.routePrefix + '/skill/' + sid;

    return;

  }

  const pjn = e.target.closest('[data-py-jump-note]');

  if(pjn){

    const parts = pjn.getAttribute('data-py-jump-note').split(':');

    const tr = getTrackForSkill(parts[0]);

    ensurePySkillState(parts[0]);

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = parts[1];

    pySkillViewState.stepIdx = 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    location.hash = '#' + tr.routePrefix + '/skill/' + parts[0];

    render();

    return;

  }

  const pt = e.target.closest('[data-py-tab]');

  if(pt){

    const ed = document.getElementById('py-skill-editor');

    if(ed && ed.value){

      pySkillViewState.codeDraft = ed.value;

      if(pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, ed.value);

    }

    pySkillViewState.sprintCelebration = null;

    pySkillViewState.tab = pt.getAttribute('data-py-tab');

    saveReadingPosition();

    render();

    return;

  }

    const pse = e.target.closest('[data-py-select-exam]');

  if(pse){

    const unitId = pse.getAttribute('data-py-select-exam');

    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');

    location.hash = '#' + tr.routePrefix + '/unittest/' + unitId;

    return;

  }

const psk = e.target.closest('[data-py-select-k]');

  if(psk){

    const nextKId = psk.getAttribute('data-py-select-k');
    const explicitStepAttr = psk.getAttribute('data-py-select-step');
    const parsedStepIdx = explicitStepAttr !== null ? parseInt(explicitStepAttr, 10) : 0;
    const sameNoteTheory = (pySkillViewState.tab === 'theory' && pySkillViewState.kId === nextKId);

    pySkillViewState.tab = 'theory';

    pySkillViewState.kId = nextKId;

    pySkillViewState.stepIdx = (!Number.isNaN(parsedStepIdx) && parsedStepIdx >= 0) ? parsedStepIdx : 0;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if(sameNoteTheory && typeof patchPySkillTheoryStepInPlace === 'function' && patchPySkillTheoryStepInPlace()) return;

    render();

    return;

  }

  const pst = e.target.closest('[data-py-step]');

  if(pst){

    pySkillViewState.stepIdx = parseInt(pst.getAttribute('data-py-step'), 10);

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.stepCheckRevealed = false;

    pySkillViewState.stepCheckChosen = null;

    pySkillViewState.stepPhaseCheck = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    if(typeof patchPySkillTheoryStepInPlace === 'function' && patchPySkillTheoryStepInPlace()) return;

    render();

    return;

  }

  const pns = e.target.closest('[data-py-next-step]');

  if(pns){

    const nextStepIdx = parseInt(pns.getAttribute('data-py-next-step'), 10);

    ensureExtendedState();

    if(!state.completedNoteSteps) state.completedNoteSteps = {};

    const activeK = pySkillViewState.kId || 'unknown';

    const prevStepIdx = Math.max(0, Number(pySkillViewState.stepIdx) || 0);

    const stepKey = `${activeK}:${prevStepIdx}`;

    if(!state.completedNoteSteps[stepKey]){

      state.completedNoteSteps[stepKey] = true;

      awardXp(10);

    }

    pySkillViewState.stepIdx = nextStepIdx;

    pySkillViewState.chunkIdx = 0;

    pySkillViewState.sprintCelebration = null;

    saveState(state);

    saveReadingPosition();

    if(typeof patchPySkillTheoryStepInPlace === 'function' && patchPySkillTheoryStepInPlace()) return;

    render();
    return;
  }

  const pjc = e.target.closest('[data-py-jump-card]');
  if(pjc){
    const targetIdx = parseInt(pjc.getAttribute('data-py-jump-card'), 10);
    if(!isNaN(targetIdx)){
      pySkillViewState.sessionPos = targetIdx;
      pySkillViewState.cardIdx = targetIdx;
      pySkillViewState.cardFlipped = false;
      saveReadingPosition();
      render();
      return;
    }
  }

  const pjs = e.target.closest('[data-py-jump-step]');

  if(pjs){

    const targetIdx = parseInt(pjs.getAttribute('data-py-jump-step'), 10);

    if(!isNaN(targetIdx)){

      pySkillViewState.stepIdx = targetIdx;

      pySkillViewState.chunkIdx = 0;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      if(typeof patchPySkillTheoryStepInPlace === 'function' && patchPySkillTheoryStepInPlace()) return;

      render();

    }

    return;

  }

  if(e.target.closest('[data-py-toggle-fullnote]')){

    pySkillViewState.fullNoteMode = !pySkillViewState.fullNoteMode;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    render();

    return;

  }

  const pfn = e.target.closest('[data-py-finish-note]');

  if(pfn){

    const kid = pfn.getAttribute('data-py-finish-note');

    ensureExtendedState();

    const wasAlreadyRead = state.readNotes.includes(kid);

    if(kid && !wasAlreadyRead){

      state.readNotes.push(kid);

      awardXp(15);

    }

    // Помечаем все шаги завершённого конспекта пройденными
    if(kid){
      if(!state.completedNoteSteps) state.completedNoteSteps = {};
      const finishedNoteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[kid]) || null;
      const finishedStepsLen = (finishedNoteObj && Array.isArray(finishedNoteObj.steps)) ? finishedNoteObj.steps.length : 1;
      for(let si = 0; si < finishedStepsLen; si++){
        state.completedNoteSteps[`${kid}:${si}`] = true;
      }
    }

    if(typeof registerNoteInitialRead === 'function') registerNoteInitialRead(kid);

    saveState(state);

    // Прямой переход по единому плану бусин: Конспект ➔ Карточки ➔ Практика ➔ Следующий конспект ➔ Зачёт
    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];
    const plan = (sk && typeof getSkillBeadsPlan === 'function') ? getSkillBeadsPlan(sk) : [];
    const cluster = plan.find(c => c.kId === kid);
    const targetDecks = cluster ? cluster.deckIds : ((typeof getMatchingDecksForNote === 'function') ? getMatchingDecksForNote(kid, sk) : []);
    const noteTasks = cluster ? cluster.taskIds : ((typeof getMatchingTasksForNote === 'function') ? getMatchingTasksForNote(kid, sk) : []);

    if(targetDecks.length > 0){
      pySkillViewState.tab = 'cards';
      pySkillViewState.fId = targetDecks[0];
    } else if(noteTasks.length > 0){
      const firstTid = noteTasks[0];
      const nextTObj = IDE_TASKS_BY_ID[firstTid];
      pySkillViewState.tab = 'code';
      pySkillViewState.taskId = firstTid;
      pySkillViewState.codeDraft = nextTObj ? getIdeDraft(firstTid, nextTObj.initialCode) : '';
      pySkillViewState.hintLevel = 0;
      pySkillViewState.runStatus = null;
      pySkillViewState.runOutput = '';
      pySkillViewState.sprintCelebration = null;
      saveReadingPosition();
      render();
      return;
    } else {
      const kIds = (sk && Array.isArray(sk.kIds)) ? sk.kIds : [];
      const curKidx = kIds.indexOf(kid);
      if(curKidx >= 0 && curKidx + 1 < kIds.length){
        pySkillViewState.tab = 'theory';
        pySkillViewState.kId = kIds[curKidx + 1];
        pySkillViewState.stepIdx = 0;
        pySkillViewState.chunkIdx = 0;
      } else {
        pySkillViewState.tab = 'exam';
      }
      pySkillViewState.sprintCelebration = null;
      saveReadingPosition();
      render();
      return;
    }

    pySkillViewState.sessionFid = null;

    pySkillViewState.sessionQueue = null;

    const curDeckPos = (state.readingPositions && state.readingPositions[pySkillViewState.sid] && state.readingPositions[pySkillViewState.sid].deckPositions && pySkillViewState.fId && state.readingPositions[pySkillViewState.sid].deckPositions[pySkillViewState.fId]) || null;

    if(curDeckPos && typeof curDeckPos.sessionPos === 'number' && !curDeckPos.sessionDone){

      pySkillViewState.sessionPos = curDeckPos.sessionPos;

      pySkillViewState.cardIdx = curDeckPos.sessionPos;

      pySkillViewState.sessionRepeats = curDeckPos.sessionRepeats || 0;

      pySkillViewState.sessionLearned = curDeckPos.sessionLearned || 0;

      pySkillViewState.sessionDone = false;

    } else {

      pySkillViewState.sessionPos = 0;

      pySkillViewState.cardIdx = 0;

      pySkillViewState.sessionRepeats = 0;

      pySkillViewState.sessionLearned = 0;

      pySkillViewState.sessionDone = false;

    }

    pySkillViewState.cardFlipped = false;

    pySkillViewState.sprintCelebration = null;

    saveReadingPosition();

    render();

    return;

  }

  // (Comprehension check handlers completely removed in favor of direct thematic cards transition)

  // Skill Flashcards actions

  const psf = e.target.closest('[data-py-select-f]');

  if(psf){

    const targetFid = psf.getAttribute('data-py-select-f');

    pySkillViewState.tab = 'cards';

    pySkillViewState.fId = targetFid;

    pySkillViewState.cardFlipped = false;

    pySkillViewState.sprintCelebration = null;

    // Zero-Friction Replay: Всегда сбрасываем состояние сессии при ручном клике на бусину в ожерелье,
    // чтобы карточки моментально открывались с 1-й для комфортного повторения
    pySkillViewState.sessionFid = targetFid;

    pySkillViewState.sessionQueue = null;

    pySkillViewState.sessionRescuedMap = {};

    pySkillViewState.sessionPos = 0;

    pySkillViewState.cardIdx = 0;

    pySkillViewState.sessionDone = false;

    pySkillViewState.sessionRepeats = 0;

    pySkillViewState.sessionLearned = 0;

    if(state.readingPositions && state.readingPositions[pySkillViewState.sid] && state.readingPositions[pySkillViewState.sid].deckPositions){

      delete state.readingPositions[pySkillViewState.sid].deckPositions[targetFid];

    }

    saveReadingPosition();

    render();

    return;

  }

  if(e.target.closest('[data-py-prev-card]')){

    if(pySkillViewState.cardFlipped){

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();

      return;

    }

    if(typeof pySkillViewState.sessionPos === 'number' && pySkillViewState.sessionPos > 0){

      pySkillViewState.sessionPos--;

      pySkillViewState.cardIdx = pySkillViewState.sessionPos;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();

    } else if(pySkillViewState.cardIdx > 0){

      pySkillViewState.cardIdx--;

      pySkillViewState.sessionPos = pySkillViewState.cardIdx;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      render();

    }

    return;

  }

  if(e.target.closest('[data-py-next-card]')){

    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    // Фикс: регистрировать пропущенную карточку в SRS с рейтингом «Сложно» (2),

    // чтобы она попала в очередь повторений и не была потеряна

    const skipCIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : (pySkillViewState.cardIdx || 0);

    const skipFid = pySkillViewState.fId;

    if(skipFid){

      const ck = skipFid + ':' + skipCIdx;

      ensureExtendedState();

      const wasStudied = (state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0);

      if(!wasStudied){

        // Ещё не изучена — помечаем как «Сложно» чтобы появилась в dueQueue

        if(typeof applyRemNoteCardRating === 'function'){

          applyRemNoteCardRating(ck, 2);

        } else {

          state.cardRatings[ck] = 2;

        }

      }

    }

    if(qPos + 1 < curQueue.length){

      pySkillViewState.sessionPos = qPos + 1;

      const nextQPos = pySkillViewState.sessionPos;

      const fidCards = (skipFid && ALL_DECKS_COMBINED[skipFid] && ALL_DECKS_COMBINED[skipFid].cards) || [];

      const nextCIdx = curQueue[nextQPos] !== undefined

        ? curQueue[nextQPos]

        : Math.min(nextQPos, Math.max(0, fidCards.length - 1));

      pySkillViewState.cardIdx = nextCIdx;

      pySkillViewState.cardFlipped = false;

      pySkillViewState.sprintCelebration = null;

      saveReadingPosition();

      if(typeof patchPySkillCardInPlace === 'function' && patchPySkillCardInPlace()) return;

      render();

    } else {

      const fid = pySkillViewState.fId;

      const deck = ALL_DECKS_COMBINED[fid] || {cards:[]};

      if(pySkillViewState.cardIdx + 1 < (deck.cards || []).length){

        pySkillViewState.cardIdx++;

        pySkillViewState.sessionPos = pySkillViewState.cardIdx;

        pySkillViewState.cardFlipped = false;

        pySkillViewState.sprintCelebration = null;

        saveReadingPosition();

        if(typeof patchPySkillCardInPlace === 'function' && patchPySkillCardInPlace()) return;

        render();

      }

    }

    return;

  }

  
function transitionSrsActionDock(willBeFlipped){
  var showBtn = document.getElementById('btn-show-answer') || document.querySelector('[data-py-flip-card].btn-cta-dominant');
  var ratingPanel = document.getElementById('srs-rating-panel') || document.querySelector('.card-rating-grid');
  if(!showBtn && !ratingPanel) return;

  if(willBeFlipped){
    if(showBtn){
      showBtn.style.setProperty('display', 'none', 'important');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('transition');
      showBtn.style.removeProperty('pointer-events');
    }
    if(ratingPanel){
      ratingPanel.style.setProperty('display', 'grid', 'important');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('animation');
    }
  } else {
    if(ratingPanel){
      ratingPanel.style.setProperty('display', 'none', 'important');
      ratingPanel.style.removeProperty('opacity');
      ratingPanel.style.removeProperty('transform');
      ratingPanel.style.removeProperty('transition');
      ratingPanel.style.removeProperty('pointer-events');
    }
    if(showBtn){
      showBtn.style.setProperty('display', 'flex', 'important');
      showBtn.style.removeProperty('opacity');
      showBtn.style.removeProperty('transform');
      showBtn.style.removeProperty('animation');
    }
  }
}
window.transitionSrsActionDock = transitionSrsActionDock;

function animateCardFlip(cardEl, willBeFlipped, onComplete){
  if(!cardEl){
    if(onComplete) onComplete();
    return;
  }
  var frontFace = cardEl.querySelector('.card-front, .fc-card-front');
  var backFace = cardEl.querySelector('.card-back, .fc-card-back');
  if(!frontFace || !backFace){
    if(onComplete) onComplete();
    return;
  }

  if(cardEl._flipTimer){
    clearTimeout(cardEl._flipTimer);
    cardEl._flipTimer = null;
  }
  cardEl._isAnimatingFlip = true;

  // Плавный кросс-фейд кнопок в доке
  transitionSrsActionDock(willBeFlipped);

  if(willBeFlipped){
    cardEl.classList.add('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'true');
  } else {
    cardEl.classList.remove('is-flipped', 'fc-card--flipped');
    cardEl.setAttribute('data-flipped', 'false');
  }

  cardEl.style.setProperty('transition', 'transform 150ms cubic-bezier(0.2, 0.85, 0.35, 1)', 'important');

  cardEl._flipTimer = setTimeout(function(){
    cardEl._flipTimer = null;
    cardEl.style.height = '';
    cardEl.style.removeProperty('transition');
    cardEl._isAnimatingFlip = false;
    if(onComplete) onComplete();
  }, 155);
}
window.animateCardFlip = animateCardFlip;

function patchSrsActiveCardInPlace(isDueStream){
  const cardEl = document.getElementById('srs-active-card');
  if(!cardEl) return false;
  const frontFace = cardEl.querySelector('.fc-card-front');
  const backFace = cardEl.querySelector('.fc-card-back');
  if(!frontFace || !backFace) return false;

  let curCardKey = '';
  let curCard = null;
  let curIdx = 0;
  let total = 1;
  let showCounter = false;

  if(isDueStream){
    const q = cardsHubState.dueQueue || [];
    const duePos = Math.min(cardsHubState.duePos || 0, Math.max(0, q.length - 1));
    const item = q[duePos];
    if(!item) return false;
    const dObj = ALL_DECKS_COMBINED[item.deckId] || { cards: [] };
    curCard = (dObj.cards || [])[item.cardIdx];
    if(!curCard) return false;
    curCardKey = item.deckId + ':' + item.cardIdx;
    curIdx = duePos;
    total = q.length;
    showCounter = false;
  } else {
    const deck = ALL_DECKS_COMBINED[cardsHubState.deckId] || { cards: [] };
    const cards = deck.cards || [];
    const cIdx = Math.min(cardsHubState.cardIdx || 0, Math.max(0, cards.length - 1));
    curCard = cards[cIdx];
    if(!curCard) return false;
    curCardKey = cardsHubState.deckId + ':' + cIdx;
    curIdx = cIdx;
    total = cards.length;
    showCounter = false;
  }

  // 1. Мгновенный сброс переворота и дока без обратной анимации
  if(cardEl._flipTimer){
    clearTimeout(cardEl._flipTimer);
    cardEl._flipTimer = null;
  }
  cardEl._isAnimatingFlip = false;
  cardEl.classList.add('srs-instant-reset');
  cardEl.style.setProperty('transition', 'none', 'important');
  cardEl.style.height = '';
  cardEl.classList.remove('is-flipped', 'fc-card--flipped');
  cardEl.setAttribute('data-flipped', 'false');
  if(typeof transitionSrsActionDock === 'function') transitionSrsActionDock(false);

  const showRescue = !!(
    cardsHubState.rescueCardKey === curCardKey ||
    (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(curCardKey) : !!(uiSession.rescuePrimedCards && uiSession.rescuePrimedCards[curCardKey]))
  );
  const rescueHTML = (showRescue && typeof buildActiveRescueScaffoldHTML === 'function')
    ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, curCardKey)
    : '';
  const qHTML = (typeof formatCardQuestionHTML === 'function')
    ? formatCardQuestionHTML(curCard.q)
    : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.q) : curCard.q);
  const aHTML = (typeof formatCardAnswerHTML === 'function')
    ? formatCardAnswerHTML(curCard.a)
    : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a);

  // 2. Точечное обновление граней
  frontFace.innerHTML =
    buildFlashcardTopFrontHTML(curCardKey, curIdx, total, 'data-hub-rescue', showRescue, showCounter) +
    `<div class="fc-card-body fc-q" id="srs-card-prompt" class="u-d-358cbf">${qHTML}</div>` +
    rescueHTML;

  backFace.innerHTML =
    buildFlashcardTopBackHTML(curCardKey, curIdx, total, 'data-action="flip-card"', true, showCounter) +
    `<div class="fc-card-body u-card-pad-y">` +
    `<div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${qHTML}</div>` +
    `<div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>` +
    `<div class="fc-a-mastery" id="srs-card-answer" class="u-prompt-body">${aHTML}</div>` +
    `</div>`;

  // Фиксируем мгновенный сброс переворота и видимости граней до снятия .srs-instant-reset
  void cardEl.offsetWidth;
  cardEl.classList.remove('srs-instant-reset');
  cardEl.style.removeProperty('transition');

  // 3. Точечное обновление бусин спринта
  const necklace = document.querySelector('.srs-beads-necklace');
  if(necklace){
    const SPRINT_SIZE = 15;
    let startIdx = 0;
    let endIdx = total;
    if(isDueStream){
      const win = (typeof getSrsDueSprintWindow === 'function')
        ? getSrsDueSprintWindow(total, curIdx)
        : { startIdx: Math.floor(curIdx / SPRINT_SIZE) * SPRINT_SIZE, endIdx: Math.min(total, Math.floor(curIdx / SPRINT_SIZE) * SPRINT_SIZE + SPRINT_SIZE) };
      startIdx = win.startIdx;
      endIdx = win.endIdx;
    } else if(total > SPRINT_SIZE){
      const half = Math.floor(SPRINT_SIZE / 2);
      startIdx = Math.max(0, Math.min(total - SPRINT_SIZE, curIdx - half));
      endIdx = Math.min(total, startIdx + SPRINT_SIZE);
    }
    const attrName = isDueStream ? 'data-hub-goto-due' : 'data-hub-goto-card';
    const qArr = cardsHubState.dueQueue || [];
    const jewels = [];
    for(let i = startIdx; i < endIdx; i++){
      let cls = 'dot-jewel';
      const isPreReloadDone = (isDueStream && i < 0);
      const isCur = (!isPreReloadDone && i === curIdx);
      let isDone = false;
      if(isDueStream){
        const it = !isPreReloadDone ? qArr[i] : null;
        isDone = isPreReloadDone || Boolean((it && (it.reviewed === true || it.answered === true)) || (cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[i]));
      } else {
        isDone = Boolean(cardsHubState.reviewedCardIndices && cardsHubState.reviewedCardIndices[i]);
      }
      if(isDone) cls += ' done bead-done rating-easy';
      else cls += ' future bead-future';
      if(isCur) cls += ' active bead-active-leading';
      const stepDisp = isDueStream ? (i - startIdx + 1) : (i + 1);
      const titleText = isPreReloadDone
        ? `Шаг ${stepDisp} из ${endIdx - startIdx} · Пройдено в этом спринте`
        : `Шаг ${stepDisp} из ${endIdx - startIdx} (Карточка ${i + 1})`;
      const interactiveAttrs = isPreReloadDone
        ? 'aria-disabled="true"'
        : `${attrName}="${i}" role="button" tabindex="0"`;
      jewels.push(`<span class="${cls}" ${interactiveAttrs} title="${titleText}"></span>`);
    }
    necklace.innerHTML = jewels.join('');
  }

  // 4. Точечное обновление шапки (счётчик спринта и термодинамическая полоса)
  const daily = (typeof getSrsDailyProgressData === 'function') ? getSrsDailyProgressData() : null;
  if(daily){
    const hubDoneToday = (typeof cardsHubState.hubDoneToday === 'number') ? Math.max(0, cardsHubState.hubDoneToday) : 0;
    const cardsDueRem = daily.cardsDueRemaining || 0;
    const SPRINT_SIZE = 15;
    const totalSprintsToday = Math.max(1, Math.ceil((hubDoneToday + cardsDueRem) / SPRINT_SIZE));
    const computedSprint = Math.min(totalSprintsToday, Math.max(1, Math.floor(hubDoneToday / SPRINT_SIZE) + 1));
    cardsHubState.sprintNum = computedSprint;
    const curEl = document.querySelector('.srs-unified-header-bar .zen-counter-cur');
    const totEl = document.querySelector('.srs-unified-header-bar .zen-counter-tot');
    if(curEl) curEl.textContent = String(computedSprint);
    if(totEl) totEl.textContent = String(totalSprintsToday);

    const cdData = (typeof getThermodynamicCooldownData === 'function') ? getThermodynamicCooldownData() : { pct: 100 };
    const baseHeat = Math.max(0, Math.min(100, Number(cdData.pct) || 0));
    const totalToday = hubDoneToday + cardsDueRem;
    const sessionRatio = (totalToday > 0) ? Math.min(1, Math.max(0, hubDoneToday / totalToday)) : 1;
    const currentHeatPct = (sessionRatio >= 1) ? 100 : Math.round(baseHeat + (100 - baseHeat) * sessionRatio);
    const fillW = Math.max(8, Math.min(100, currentHeatPct)) + '%';
    const thermo = (typeof getThermodynamicProgressStyle === 'function') ? getThermodynamicProgressStyle(currentHeatPct) : null;
    const fillEl = document.querySelector('.srs-header-progress-fill');
    const glowEl = document.querySelector('.srs-header-progress-glow');
    if(fillEl){ fillEl.style.width = fillW; if(thermo) fillEl.style.background = thermo.bg; }
    if(glowEl){ glowEl.style.width = fillW; if(thermo) glowEl.style.background = thermo.bg; }
  }
  return true;
}
window.patchSrsActiveCardInPlace = patchSrsActiveCardInPlace;

function patchPySkillCardInPlace(){
  if(pySkillViewState.sessionDone) return false;
  const cardEl = document.getElementById('srs-active-card');
  if(!cardEl) return false;
  const frontFace = cardEl.querySelector('.fc-card-front');
  const backFace = cardEl.querySelector('.fc-card-back');
  if(!frontFace || !backFace) return false;

  const activeF = pySkillViewState.fId;
  const deck = (activeF && ALL_DECKS_COMBINED[activeF]) ? ALL_DECKS_COMBINED[activeF] : { cards: [] };
  const cards = deck.cards || [];
  if(!cards.length) return false;

  const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];
  const qLen = curQueue.length > 0 ? curQueue.length : cards.length;
  const qPos = Math.max(0, Math.min(pySkillViewState.sessionPos || 0, Math.max(0, qLen - 1)));
  const curCardRealIdx = (curQueue[qPos] !== undefined) ? curQueue[qPos] : Math.min(qPos, Math.max(0, cards.length - 1));
  const curCard = cards[curCardRealIdx];
  if(!curCard) return false;

  const pyCardKey = activeF + ':' + curCardRealIdx;
  const pyRescueOpen = !!(
    pySkillViewState.rescueCardKey === pyCardKey ||
    (typeof isCardRescuePrimed === 'function' ? isCardRescuePrimed(pyCardKey) : !!(uiSession.rescuePrimedCards && uiSession.rescuePrimedCards[pyCardKey]))
  );
  const pyRescueHTML = (pyRescueOpen && typeof buildActiveRescueScaffoldHTML === 'function')
    ? buildActiveRescueScaffoldHTML(curCard.a, curCard.q, pyCardKey)
    : '';
  const qHTML = (typeof formatCardQuestionHTML === 'function')
    ? formatCardQuestionHTML(curCard.q)
    : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.q) : curCard.q);
  const aHTML = (typeof formatCardAnswerHTML === 'function')
    ? formatCardAnswerHTML(curCard.a)
    : (typeof formatRichInlineText === 'function' ? formatRichInlineText(curCard.a) : curCard.a);

  if(cardEl._flipTimer){
    clearTimeout(cardEl._flipTimer);
    cardEl._flipTimer = null;
  }
  cardEl._isAnimatingFlip = false;
  cardEl.classList.add('srs-instant-reset');
  cardEl.style.setProperty('transition', 'none', 'important');
  cardEl.style.height = '';
  cardEl.classList.remove('is-flipped', 'fc-card--flipped');
  cardEl.setAttribute('data-flipped', 'false');
  if(typeof transitionSrsActionDock === 'function') transitionSrsActionDock(false);

  frontFace.innerHTML =
    buildFlashcardTopFrontHTML(pyCardKey, qPos, qLen, 'data-py-rescue-card', pyRescueOpen, true, false) +
    `<div class="fc-card-body fc-q" id="srs-card-prompt" class="u-d-9a42c3">${qHTML}</div>` +
    pyRescueHTML;

  backFace.innerHTML =
    buildFlashcardTopBackHTML(pyCardKey, qPos, qLen, 'data-py-flip-card', true, true, false) +
    `<div class="fc-card-body u-card-pad-y">` +
    `<div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${qHTML}</div>` +
    `<div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>` +
    `<div class="fc-a-mastery" id="srs-card-answer" class="u-prompt-body">${aHTML}</div>` +
    `</div>`;

  const cardBeadsEl = document.getElementById('py-card-quanta-beads');
  if(cardBeadsEl && typeof buildPySkillCardBeadsHTML === 'function'){
    cardBeadsEl.innerHTML = buildPySkillCardBeadsHTML(qPos, qLen);
    cardBeadsEl.setAttribute('aria-label', `Карточка ${qPos + 1} из ${qLen}`);
  }

  void cardEl.offsetWidth;
  cardEl.classList.remove('srs-instant-reset');
  cardEl.style.removeProperty('transition');
  return true;
}
window.patchPySkillCardInPlace = patchPySkillCardInPlace;

function patchPySkillTheoryStepInPlace(){
  if(typeof pySkillViewState === 'undefined' || pySkillViewState.tab !== 'theory') return false;
  if(document.querySelector('.sprint-finish-celebration, .sprint-celebration-banner, .step-check-box')) return false;
  const feedContainer = document.getElementById('py-theory-text');
  if(!feedContainer) return false;
  const cardClean = feedContainer.closest ? feedContainer.closest('.srs-note-card-clean') : null;
  if(!cardClean) return false;
  const ctaBtn = cardClean.querySelector('.btn-dock-cta-single') || document.querySelector('.srs-note-fixed-dock .btn-dock-cta-single, .srs-action-dock-container .btn-dock-cta-single');
  if(!ctaBtn) return false;

  const sk = (typeof ensurePySkillState === 'function') ? ensurePySkillState(pySkillViewState.sid) : { kIds: [] };
  const activeK = pySkillViewState.kId || (sk.kIds && sk.kIds[0]);
  if(!activeK) return false;
  const noteObj = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED[activeK])
    ? ALL_NOTES_COMBINED[activeK]
    : { id: activeK, title: activeK, steps: [{ title: activeK, html: '<p>Конспект загружается.</p>' }] };
  const steps = noteObj.steps || [];
  const stepIdx = Math.min(Math.max(0, Number(pySkillViewState.stepIdx) || 0), Math.max(0, steps.length - 1));
  const curStep = steps[stepIdx] || { title: noteObj.title, html: '' };

  const cleanStepTitle = (curStep.title || ('Шаг ' + (stepIdx + 1))).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();
  const pureStepTitle = cleanStepTitle.replace(/^\d+[\.\)\s\-·•]+\s*/, '').trim();
  const cleanNoteTitle = (noteObj && noteObj.title ? noteObj.title : activeK).replace(/^К-\d+\s*[:·•\-]\s*/i, '').trim();

  const chunks = (typeof getStepChunks === 'function')
    ? getStepChunks(curStep, pureStepTitle)
    : (typeof splitStepHtmlIntoChunks === 'function' ? splitStepHtmlIntoChunks(curStep.html, pureStepTitle) : [curStep.html || '']);
  const totalChunks = chunks.length;
  const curChunkIdx = Math.min(Math.max(0, Number(pySkillViewState.chunkIdx) || 0), Math.max(0, totalChunks - 1));

  const titleText = pureStepTitle || cleanStepTitle || cleanNoteTitle;
  const h2El = cardClean.querySelector('h2 > span') || cardClean.querySelector('h2');
  if(h2El){
    h2El.innerHTML = (typeof formatRichInlineText === 'function')
      ? formatRichInlineText(titleText)
      : escapeHtmlStr(titleText);
  }

  feedContainer.innerHTML = chunks.slice(0, curChunkIdx + 1).map((ch, ci) =>
    `<div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'}" data-chunk-idx="${ci}">${ch}</div>`
  ).join('');

  const isRead = (typeof state !== 'undefined' && Array.isArray(state.readNotes)) ? state.readNotes.includes(activeK) : false;
  const topNecklace = document.getElementById('radar-dots-necklace');
  if(topNecklace){
    topNecklace.querySelectorAll('.dot-jewel[data-py-select-k]').forEach(dot => {
      const dotK = dot.getAttribute('data-py-select-k');
      if(dotK !== activeK) return;
      dot.classList.toggle('done', isRead);
      dot.classList.toggle('bead-done', isRead);
      dot.classList.toggle('future', !isRead);
      dot.classList.toggle('bead-future', !isRead);
      dot.classList.add('active', 'bead-active-leading');
    });
  }

  const dockWrap = ctaBtn.closest ? ctaBtn.closest('.srs-dock-action-wrapper') : null;
  let beadsContainer = document.getElementById('py-quanta-beads');
  if(steps.length > 1 && typeof buildPySkillTheoryBeadsHTML === 'function'){
    if(!beadsContainer && dockWrap && typeof buildDockQuantaRowHTML === 'function'){
      dockWrap.insertAdjacentHTML('afterbegin', buildDockQuantaRowHTML({
        id: 'py-quanta-beads',
        ariaLabel: `Параграф ${stepIdx + 1} из ${steps.length}`,
        beadsHTML: buildPySkillTheoryBeadsHTML(steps, activeK, stepIdx, isRead)
      }));
    } else if(beadsContainer){
      beadsContainer.innerHTML = buildPySkillTheoryBeadsHTML(steps, activeK, stepIdx, isRead);
      beadsContainer.setAttribute('aria-label', `Параграф ${stepIdx + 1} из ${steps.length}`);
    }
  } else if(beadsContainer){
    const spacer = beadsContainer.closest ? beadsContainer.closest('.dock-quanta-spacer') : null;
    if(spacer) spacer.remove();
    else beadsContainer.remove();
  }

  ctaBtn.removeAttribute('data-chunk-more');
  ctaBtn.removeAttribute('data-py-next-step');
  ctaBtn.removeAttribute('data-py-finish-note');
  ctaBtn.removeAttribute('data-py-select-task');
  ctaBtn.removeAttribute('data-py-to-next-note');
  ctaBtn.removeAttribute('data-py-to-exam');

  const hasMoreChunks = (curChunkIdx + 1 < totalChunks);
  let finishBtnText = 'Дальше';
  if(hasMoreChunks){
    ctaBtn.setAttribute('data-chunk-more', 'py');
    finishBtnText = 'Дальше';
  } else if(stepIdx + 1 < steps.length){
    ctaBtn.setAttribute('data-py-next-step', String(stepIdx + 1));
    finishBtnText = 'Следующий шаг';
  } else {
    const cta = (typeof getNoteCompletionCta === 'function')
      ? getNoteCompletionCta(activeK, sk)
      : { attrName: 'data-py-finish-note', attrVal: activeK, text: 'Закрепить в карточках' };
    ctaBtn.setAttribute(cta.attrName, cta.attrVal);
    finishBtnText = cta.text;
  }
  ctaBtn.innerHTML = `<span>${finishBtnText}</span>`;

  const srStep = document.querySelector('.echelon-clean-meta .sr-only');
  if(srStep){
    srStep.textContent = `Шаг ${stepIdx + 1}/${steps.length}`;
  }

  if(typeof window !== 'undefined' && window.scrollY > 80 && typeof window.scrollTo === 'function'){
    window.scrollTo(0, 0);
  }
  return true;
}
window.patchPySkillTheoryStepInPlace = patchPySkillTheoryStepInPlace;

function followNoteChunkScroll(el){
  if(!el || typeof window === 'undefined' || typeof window.scrollBy !== 'function') return;
  const runScroll = () => {
    if(!el || !el.isConnected) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const topPad = (window.innerWidth <= 640) ? 72 : 84;
    let safeBottom = vh - 28;
    let targetBottom = rect.bottom + 24;

    const dock = document.querySelector('.srs-note-fixed-dock, .srs-action-dock, .sprint-actions-bar');
    if(dock){
      const dockStyle = window.getComputedStyle(dock);
      const dockRect = dock.getBoundingClientRect();
      if(dockStyle.position === 'fixed' && dockRect.height > 0){
        safeBottom = Math.max(topPad + 80, Math.min(vh, dockRect.top) - 16);
        targetBottom = rect.bottom + 16;
      } else if(dockRect.height > 0 && dockRect.top >= rect.bottom - 8 && (dockRect.bottom - rect.top) <= (safeBottom - topPad)){
        targetBottom = dockRect.bottom + 16;
      }
    }

    if(targetBottom > safeBottom){
      const needBottom = targetBottom - safeBottom;
      const maxToKeepTop = Math.max(0, rect.top - topPad);
      const delta = Math.min(needBottom, maxToKeepTop);
      if(delta > 6){
        const reduced = (typeof window.matchMedia === 'function') && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: Math.round(delta), behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  };
  if(typeof requestAnimationFrame === 'function'){
    requestAnimationFrame(runScroll);
  } else {
    setTimeout(runScroll, 16);
  }
}
window.followNoteChunkScroll = followNoteChunkScroll;

  if(e.target.closest('[data-py-flip-card]')){
    if(e.isTrusted && Date.now() < (uiSession.cardRateFlipGuardUntil || 0)){
      return;
    }
    if(e.target.closest('[data-py-rescue-card], [data-hub-rescue], [data-reveal-rescue-mask], .active-rescue-box, [data-srs-force-note], .srs-card-note-link-btn, .srs-card-top-note-btn')){
      return;
    }
    var pyTurnBackBtn = e.target.closest('.fc-flip-back-btn');
    var isPyTurnBack = !!pyTurnBackBtn;
    if(pyTurnBackBtn && typeof pyTurnBackBtn.blur === 'function'){
      try { pyTurnBackBtn.blur(); } catch(_e){}
    }
    if(pySkillViewState.cardFlipped && !isPyTurnBack && !e.target.closest('[data-py-flip-card].btn-cta-dominant')){
      return;
    }
    var willFlip = isPyTurnBack ? false : !pySkillViewState.cardFlipped;
    pySkillViewState.cardFlipped = willFlip;
    pySkillViewState.sprintCelebration = null;
    try { playSound('flip'); } catch(_e){}
    try { triggerTactileHaptic(10); } catch(_e){}

    var cardEl = document.getElementById('srs-active-card');

    if(cardEl && typeof animateCardFlip === 'function'){
      animateCardFlip(cardEl, willFlip);
    } else {
      render();
    }
    return;
  }

  // Внутрисессионная сортировка первичных карточек (Intra-Session Loop)

  const cardLoopBtn = e.target.closest('[data-py-card-loop]');

  if(cardLoopBtn){

    pySkillViewState.sprintCelebration = null;

    const action = cardLoopBtn.getAttribute('data-py-card-loop');

    const fid = pySkillViewState.fId;

    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    const cIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : (pySkillViewState.cardIdx || 0);

    if(action === 'repeat'){

      // Single-Pass: карточка оценивается и сразу уходит в SRS на повторение, без зацикливания внутри урока
      pySkillViewState.sessionRepeats = (pySkillViewState.sessionRepeats || 0) + 1;
      ensureExtendedState();
      if(fid){
        const ck = fid + ':' + cIdx;
        const rateVal = cardLoopBtn.getAttribute('data-rate') ? parseInt(cardLoopBtn.getAttribute('data-rate'), 10) : 1;
        if(typeof applyRemNoteCardRating === 'function'){
          applyRemNoteCardRating(ck, rateVal);
        } else {
          state.cardRatings[ck] = rateVal;
        }
      }
      pySkillViewState.sessionPos = qPos + 1;
      pySkillViewState.cardIdx = pySkillViewState.sessionPos;
      pySkillViewState.cardFlipped = false;

    } else if(action === 'pass'){

      // Single-Pass: карточка первично освоена и регистрируется в базе интервального повторения SRS
      pySkillViewState.sessionLearned = (pySkillViewState.sessionLearned || 0) + 1;
      ensureExtendedState();
      if(fid){
        const ck = fid + ':' + cIdx;
        const rateVal = cardLoopBtn.getAttribute('data-rate') ? parseInt(cardLoopBtn.getAttribute('data-rate'), 10) : 3;
        const wasStudied = (state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0);
        if(typeof applyRemNoteCardRating === 'function'){
          applyRemNoteCardRating(ck, rateVal);
        } else {
          state.cardRatings[ck] = Math.max(Number(state.cardRatings[ck]) || 0, rateVal);
        }
        if(!wasStudied) awardXp(5);
      }
      pySkillViewState.sessionPos = qPos + 1;
      pySkillViewState.cardIdx = pySkillViewState.sessionPos;
      pySkillViewState.cardFlipped = false;

    }

    if(pySkillViewState.sessionPos >= curQueue.length){

      // Вся пачка карточек успешно закреплена!

      pySkillViewState.sessionDone = true;

      awardXp(15);

      if(fid && !state.reviewedDecks.includes(fid)) state.reviewedDecks.push(fid);

      if(pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 50);

    }

    saveReadingPosition();

    if(typeof updateThermodynamicPills === 'function') updateThermodynamicPills();

    if(!pySkillViewState.sessionDone && typeof patchPySkillCardInPlace === 'function' && patchPySkillCardInPlace()){
      return;
    }

    render();

    return;

  }

  // Кнопка перезапуска карточек темы из экрана хэндовера

  const restartDeckBtn = e.target.closest('[data-py-restart-deck]');

  if(restartDeckBtn){

    pySkillViewState.sprintCelebration = null;

    pySkillViewState.sessionFid = null;

    pySkillViewState.sessionQueue = null;

    pySkillViewState.sessionRescuedMap = {};

    pySkillViewState.sessionPos = 0;

    pySkillViewState.cardIdx = 0;

    pySkillViewState.sessionDone = false;

    pySkillViewState.sessionRepeats = 0;

    pySkillViewState.sessionLearned = 0;

    pySkillViewState.cardFlipped = false;

    if(state.readingPositions && state.readingPositions[pySkillViewState.sid] && state.readingPositions[pySkillViewState.sid].deckPositions && pySkillViewState.fId){

      delete state.readingPositions[pySkillViewState.sid].deckPositions[pySkillViewState.fId];

    }

    saveReadingPosition();

    render();

    return;

  }

  // Кнопка перехода с экрана завершения карточек: к следующей теме или в IDE-практику

  const finishCardsBtn = e.target.closest('[data-py-finish-cards-btn]');

  if(finishCardsBtn){

    pySkillViewState.sprintCelebration = null;

    pySkillViewState.cardFlipped = false;

    const fid = pySkillViewState.fId;

    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];

    const kIds = (sk && sk.kIds) || [];

    const fIds = (sk && sk.fIds) || [];

    const curFidx = fIds.indexOf(fid);

    const curKidx = kIds.indexOf(pySkillViewState.kId);

    const topicIdx = (curFidx >= 0) ? curFidx : Math.max(0, curKidx);

    if(curFidx >= 0 && curFidx + 1 < fIds.length){

      // Переход к следующей связанной колоде текущего навыка

      const nextFid = fIds[curFidx + 1];

      pySkillViewState.tab = 'cards';

      pySkillViewState.fId = nextFid;

      pySkillViewState.sessionFid = null;

      pySkillViewState.sessionQueue = null;

      pySkillViewState.sessionPos = 0;

      pySkillViewState.cardIdx = 0;

      pySkillViewState.sessionRepeats = 0;

      pySkillViewState.sessionLearned = 0;

      pySkillViewState.sessionDone = false;

    } else if(topicIdx + 1 < kIds.length){

      // Переход к следующему конспекту (Следующая тема)

      const nextKid = kIds[topicIdx + 1];

      pySkillViewState.tab = 'theory';

      pySkillViewState.kId = nextKid;

      pySkillViewState.stepIdx = 0;

      pySkillViewState.chunkIdx = 0;

      pySkillViewState.sessionFid = null;

      pySkillViewState.sessionDone = false;

    } else {

      // Все темы и карточки освоены — переход к практике в IDE

      pySkillViewState.tab = 'code';

      if(sk && Array.isArray(sk.taskIds) && sk.taskIds.length > 0){

        pySkillViewState.taskId = sk.taskIds[0];

      }

    }

    saveReadingPosition();

    render();

    return;

  }

  // Обработка 4 кнопок интервального повторения SRS в уроке

  const prc = e.target.closest('[data-py-rate-card]');

  if(prc){

    uiSession.cardRateFlipGuardUntil = Date.now() + 35;

    pySkillViewState.sprintCelebration = null;

    try { triggerTactileHaptic(14); } catch(_e){}

    const rawRate = prc.getAttribute('data-py-rate-card');

    let rating = parseInt(rawRate, 10);

    if(isNaN(rating)){

      if(rawRate === 'hard') rating = 2;

      else if(rawRate === 'good') rating = 3;

      else if(rawRate === 'easy') rating = 4;

      else rating = 3;

    }

    // Искры летят в разные стороны только при нажатии кнопки Сходу (4)

    const fid = pySkillViewState.fId;

    const curQueue = Array.isArray(pySkillViewState.sessionQueue) ? pySkillViewState.sessionQueue : [];

    const qPos = pySkillViewState.sessionPos || 0;

    const cIdx = curQueue[qPos] !== undefined ? curQueue[qPos] : (pySkillViewState.cardIdx || 0);

    const ck = fid ? (fid + ':' + cIdx) : null;

    ensureExtendedState();

    let wasStudied = false;

    if(fid){

      wasStudied = (state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0);

      if(typeof applyRemNoteCardRating === 'function'){

        applyRemNoteCardRating(ck, rating);

      } else {

        state.cardRatings[ck] = rating || 0;

      }

    }

    // Исчерпывающе умная термодинамика памяти (логарифм стабильности без хардкода)
    const earnedDegrees = (typeof computeThermodynamicDegreeDelta === 'function')
      ? computeThermodynamicDegreeDelta(ck, rating)
      : (rating === 4 ? 6 : (rating === 3 ? 3 : (rating === 2 ? 2 : 0)));

    prc._skipSparksInAward = true;
    const _pySparksAnchor = prc;
    const _pySparksGrade = rating;
    const _pySparksEvt = e ? { clientX: e.clientX, clientY: e.clientY } : null;
    const _pySparksDeg = earnedDegrees;
    const _schedulePyEffects = () => {
      try { triggerSparksBurst(_pySparksAnchor, _pySparksGrade, _pySparksEvt); } catch(_e){}
      try { triggerSrsDegreeToast(_pySparksAnchor, _pySparksGrade, _pySparksEvt, _pySparksDeg); } catch(_e){}
    };
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(_schedulePyEffects);
    else setTimeout(_schedulePyEffects, 0);

    if(!wasStudied && earnedDegrees > 0){

      awardXp(earnedDegrees, prc);

    }

    if(rating === 1){

      // «Один спасательный круг»: максимум 1 возврат за сессию через 2–3 карточки с раскрытой зацепкой.
      // При повторном «Не знаю» или на последней карточке — без зацикливания, перенос в SRS на завтра.
      if(!pySkillViewState.sessionRescuedMap || typeof pySkillViewState.sessionRescuedMap !== 'object'){
        pySkillViewState.sessionRescuedMap = {};
      }
      if(!pySkillViewState.sessionRescuedMap[cIdx]){
        pySkillViewState.sessionRescuedMap[cIdx] = true;
        const remainingAfter = curQueue.length - (qPos + 1);
        if(remainingAfter > 0){
          const offset = Math.min(remainingAfter, 3);
          curQueue.splice(qPos + 1 + offset, 0, cIdx);
        }
        pySkillViewState.sessionRepeats = (pySkillViewState.sessionRepeats || 0) + 1;
      }

    } else {

      pySkillViewState.sessionLearned = (pySkillViewState.sessionLearned || 0) + 1;

    }

    pySkillViewState.sessionPos = qPos + 1;

    const nextQPos = pySkillViewState.sessionPos;

    const fidCards = (fid && ALL_DECKS_COMBINED[fid] && ALL_DECKS_COMBINED[fid].cards) || [];

    const nextCIdx = curQueue[nextQPos] !== undefined

      ? curQueue[nextQPos]

      : Math.min(nextQPos, Math.max(0, fidCards.length - 1));

    pySkillViewState.cardIdx = nextCIdx;

    pySkillViewState.cardFlipped = false;

    if(pySkillViewState.sessionPos >= curQueue.length){

      // Вся пачка карточек успешно закреплена!

      pySkillViewState.sessionDone = true;

      awardXp(15);

      if(fid && !state.reviewedDecks.includes(fid)) state.reviewedDecks.push(fid);

      if(pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 50);

    }

    saveReadingPosition();

    if(typeof updateThermodynamicPills === 'function') updateThermodynamicPills();

    if(!pySkillViewState.sessionDone && typeof patchPySkillCardInPlace === 'function' && patchPySkillCardInPlace()){
      return;
    }

    render();

    return;

  }

  // Skill Code Practice Mobile Tab switcher

  const ppt = e.target.closest('[data-py-practice-tab]');

  if(ppt){

    const ed = document.getElementById('py-skill-editor');

    if(ed && ed.value && pySkillViewState.taskId){

      saveIdeDraft(pySkillViewState.taskId, ed.value);

      pySkillViewState.codeDraft = ed.value;

    }

    pySkillViewState.mobPracticeTab = ppt.getAttribute('data-py-practice-tab');

    saveReadingPosition();

    render();

    return;

  }

  // Skill Code Practice actions

  const pstask = e.target.closest('[data-py-select-task]');

  if(pstask){

    pySkillViewState.tab = 'code';

    pySkillViewState.sprintCelebration = null;

    const ed = document.getElementById('py-skill-editor');

    if(ed && ed.value && pySkillViewState.taskId){

      saveIdeDraft(pySkillViewState.taskId, ed.value);

    }

    const tid = parseInt(pstask.getAttribute('data-py-select-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    pySkillViewState.taskId = tid;

    pySkillViewState.codeDraft = tObj ? getIdeDraft(tid, tObj.initialCode) : '';

    if(ed) ed.value = pySkillViewState.codeDraft;

    pySkillViewState.hintLevel = 0;

    pySkillViewState.runStatus = null;

    pySkillViewState.runOutput = '';

    saveReadingPosition();

    render();

    return;

  }

  if(e.target.closest('[data-py-task-hint]')){

    const ed = document.getElementById('py-skill-editor');

    if(ed && ed.value) pySkillViewState.codeDraft = ed.value;

    pySkillViewState.hintLevel = Math.min(4, pySkillViewState.hintLevel + 1);

    render();

    return;

  }

  const prst = e.target.closest('[data-py-reset-task]');

  if(prst){

    const tid = parseInt(prst.getAttribute('data-py-reset-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if(tObj){

      pySkillViewState.codeDraft = tObj.initialCode;

      saveIdeDraft(tid, tObj.initialCode);

      const ed = document.getElementById('py-skill-editor');

      if(ed) ed.value = tObj.initialCode;

      pySkillViewState.hintLevel = 0;

      pySkillViewState.runStatus = null;

      render();

    }

    return;

  }

  const prun = e.target.closest('[data-py-run-task]');

  if(prun){

    const tid = parseInt(prun.getAttribute('data-py-run-task'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('py-skill-editor');

    const code = (ed && ed.value) ? ed.value : pySkillViewState.codeDraft;

    pySkillViewState.codeDraft = code;

    saveIdeDraft(tid, code);

    pySkillViewState.runStatus = 'running';

    render();

    const res = await runIdeTaskVerification(tObj, code);

    pySkillViewState.runStatus = res.passed ? 'pass' : 'fail';

    pySkillViewState.runOutput = res.output;

    if(res.passed){

      const usedHelpFlag = !!(pySkillViewState.usedHelp || (pySkillViewState.hintLevel || 0) >= 2);
      const srsEntry = (typeof recordTaskSrsReview === 'function')
        ? recordTaskSrsReview(tid, { failedAttempts: pySkillViewState.failedAttempts || 0, usedHelp: usedHelpFlag, skillId: pySkillViewState.sid })
        : null;
      pySkillViewState.lastSrsResult = srsEntry;
      pySkillViewState.failedAttempts = 0;
      pySkillViewState.usedHelp = false;
      pySkillViewState.hintLevel = 0; // Scaffold Fading: reset support level on success

      setIdeTaskSolved(tid, code);

      awardXp(25);

      if(pySkillViewState.sid) setSkillMP(pySkillViewState.sid, 80);

    } else {

      pySkillViewState.failedAttempts = (pySkillViewState.failedAttempts || 0) + 1;
      pySkillViewState.lastSrsResult = null;

    }

    if(typeof renderNav === 'function') renderNav();
    render();

    return;

  }

    // Zen IDE Accordion toggler
  const zAcc = e.target.closest('[data-zen-toggle-acc]');
  if(zAcc){
    const which = zAcc.getAttribute('data-zen-toggle-acc');
    const isSprint = (pySkillViewState && pySkillViewState.tab === 'code');
    const targetState = isSprint ? pySkillViewState : practiceHubState;
    if(which === 'slice'){
      targetState.accSliceOpen = !targetState.accSliceOpen;
    } else if(which === 'socrates'){
      targetState.accSocratesOpen = !targetState.accSocratesOpen;
    }
    render();
    return;
  }

  // Zen IDE Drawer tabs (Урок курса, Хаб практики, Повтор практики)
  const zTab = e.target.closest('[data-zen-drawer-tab]');
  if(zTab){
    const tabName = zTab.getAttribute('data-zen-drawer-tab');
    const isPracRev = (typeof currentRoute === 'function' && currentRoute() === '/practice-review' && typeof practiceReviewState !== 'undefined' && practiceReviewState && practiceReviewState.active);
    const isSprint = !isPracRev && (pySkillViewState && pySkillViewState.tab === 'code');
    const targetState = isPracRev ? practiceReviewState : (isSprint ? pySkillViewState : practiceHubState);
    targetState.drawerTab = tabName;
    targetState.drawerCollapsed = false;
    render();
    return;
  }

  // Zen IDE Drawer toggle
  const zTog = e.target.closest('[data-zen-toggle-drawer]');
  if(zTog){
    const isPracRev = (typeof currentRoute === 'function' && currentRoute() === '/practice-review' && typeof practiceReviewState !== 'undefined' && practiceReviewState && practiceReviewState.active);
    const isSprint = !isPracRev && (pySkillViewState && pySkillViewState.tab === 'code');
    const targetState = isPracRev ? practiceReviewState : (isSprint ? pySkillViewState : practiceHubState);
    const isCurrentlyCollapsed = (targetState.drawerCollapsed === undefined || targetState.drawerCollapsed === null)
      ? !targetState.runStatus
      : !!targetState.drawerCollapsed;
    targetState.drawerCollapsed = !isCurrentlyCollapsed;
    render();
    return;
  }

  // Open Task in Zen IDE from Catalog
  const zOpenTask = e.target.closest('[data-open-prac-task]');
  if(zOpenTask){
    const tid = parseInt(zOpenTask.getAttribute('data-open-prac-task'), 10);
    const curTask = IDE_TASKS_BY_ID[tid];
    if(curTask){
      practiceHubState.taskId = tid;
      practiceHubState.codeDraft = getIdeDraft(tid, curTask.initialCode);
      practiceHubState.hintLevel = 0;
      practiceHubState.runStatus = null;
      practiceHubState.runOutput = '';
      practiceHubState.viewMode = 'ide';
      savePracticeHubPosState();
      render();
    }
    return;
  }

  // Back to Catalog from Zen IDE
  const zBackCat = e.target.closest('[data-prac-back-catalog]');
  if(zBackCat){
    practiceHubState.viewMode = 'catalog';
    savePracticeHubPosState();
    render();
    return;
  }

function advancePracticeReviewNextTask(){
  const freshNext = collectDuePracticeTasksQueue(practiceReviewState.domain, false);
  if(freshNext.length > 0 && typeof _loadPracticeReviewTaskAt === 'function'){
    _loadPracticeReviewTaskAt(freshNext, 0, practiceReviewState.domain);
  } else {
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    practiceReviewState.queue = [];
  }
  if(typeof renderNav === 'function') renderNav();
  if(typeof render === 'function') render();
}
window.advancePracticeReviewNextTask = advancePracticeReviewNextTask;

function advancePracticeHubNextTask(){
  const solvedMap = getIdeSolvedMap();
  const gapTaskIds = new Set();
  (state.diagnosticGaps || []).forEach(sid => {
    const sk = PY_SKILLS_BY_ID[sid];
    if(sk) (sk.taskIds || []).forEach(tid => gapTaskIds.add(tid));
  });
  const pracEchFilter = (practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps')
    ? resolveEchelonId(practiceHubState.echelonFilter)
    : practiceHubState.echelonFilter;
  const filtered = IDE_TASKS.filter(t => {
    if(pracEchFilter === 'gaps'){
      if(gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;
      if(gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;
    } else if(pracEchFilter !== 'all'){
      if(getTaskEchelonId(t.id) !== pracEchFilter) return false;
    }
    if(practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;
    const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');
    if(practiceHubState.catFilter === 'python' && !isPyCore) return false;
    if(practiceHubState.catFilter === 'backend' && isPyCore) return false;
    if(practiceHubState.statusFilter === 'solved' && solvedMap[t.id] !== 'solved') return false;
    if(practiceHubState.statusFilter === 'unsolved' && solvedMap[t.id] === 'solved') return false;
    if(practiceHubState.search){
      const q = practiceHubState.search.toLowerCase();
      if(!String(t.id).includes(q) && !t.title.toLowerCase().includes(q) && !t.topic.toLowerCase().includes(q)) return false;
    }
    return true;
  });
  const curIdx = filtered.findIndex(t => t.id === practiceHubState.taskId);
  if(curIdx >= 0 && curIdx + 1 < filtered.length){
    const nextTask = filtered[curIdx + 1];
    practiceHubState.taskId = nextTask.id;
    practiceHubState.codeDraft = getIdeDraft(nextTask.id, nextTask.initialCode);
    practiceHubState.hintLevel = 0;
    practiceHubState.runStatus = null;
    practiceHubState.runOutput = '';
    practiceHubState.lastSrsResult = null;
  } else {
    practiceHubState.viewMode = 'catalog';
    practiceHubState.runStatus = null;
    practiceHubState.lastSrsResult = null;
  }
  savePracticeHubPosState();
  if(typeof renderNav === 'function') renderNav();
  render();
}
window.advancePracticeHubNextTask = advancePracticeHubNextTask;

function advancePySkillFromTask(explicitTid){
  const tid = parseInt(explicitTid, 10);
  const sk = (typeof ensurePySkillState === 'function') ? ensurePySkillState(pySkillViewState.sid) : {};
  const tIds = (sk.taskIds && sk.taskIds.length) ? sk.taskIds : [20, 19, 39, 255, 258];
  const kIds = sk.kIds || [];

  if(!isNaN(tid) && IDE_TASKS_BY_ID[tid] && tid !== pySkillViewState.taskId){
    const nextTObj = IDE_TASKS_BY_ID[tid];
    pySkillViewState.tab = 'code';
    pySkillViewState.taskId = tid;
    pySkillViewState.codeDraft = nextTObj ? getIdeDraft(tid, nextTObj.initialCode) : '';
    pySkillViewState.hintLevel = 0;
    pySkillViewState.runStatus = null;
    pySkillViewState.runOutput = '';
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    if(typeof renderNav === 'function') renderNav();
    render();
    return;
  }

  const ownerKid = (typeof findOwnerNoteForTask === 'function')
    ? (findOwnerNoteForTask(pySkillViewState.taskId, sk) || pySkillViewState.kId)
    : pySkillViewState.kId;
  const noteTasks = (typeof getMatchingTasksForNote === 'function')
    ? getMatchingTasksForNote(ownerKid, sk)
    : tIds;
  const curTaskIdxInNote = noteTasks.indexOf(pySkillViewState.taskId);

  if(curTaskIdxInNote >= 0 && curTaskIdxInNote + 1 < noteTasks.length){
    const nextTid = noteTasks[curTaskIdxInNote + 1];
    const nextTObj = IDE_TASKS_BY_ID[nextTid];
    pySkillViewState.tab = 'code';
    pySkillViewState.taskId = nextTid;
    pySkillViewState.codeDraft = nextTObj ? getIdeDraft(nextTid, nextTObj.initialCode) : '';
    pySkillViewState.hintLevel = 0;
    pySkillViewState.runStatus = null;
    pySkillViewState.runOutput = '';
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    if(typeof renderNav === 'function') renderNav();
    render();
    return;
  }

  const curKidx = kIds.indexOf(ownerKid);
  if(curKidx >= 0 && curKidx + 1 < kIds.length){
    const nextKid = kIds[curKidx + 1];
    pySkillViewState.tab = 'theory';
    pySkillViewState.kId = nextKid;
    pySkillViewState.stepIdx = 0;
    pySkillViewState.chunkIdx = 0;
    pySkillViewState.sprintCelebration = null;
    pySkillViewState.runStatus = null;
    pySkillViewState.lastSrsResult = null;
    saveReadingPosition();
    if(typeof renderNav === 'function') renderNav();
    render();
    return;
  }

  pySkillViewState.tab = 'exam';
  pySkillViewState.sprintCelebration = null;
  pySkillViewState.runStatus = null;
  pySkillViewState.lastSrsResult = null;
  saveReadingPosition();
  if(typeof renderNav === 'function') renderNav();
  render();
}
window.advancePySkillFromTask = advancePySkillFromTask;

  // Practice Hub Next Task
  const zPracNext = e.target.closest('[data-prac-next-task]');
  if(zPracNext){
    advancePracticeHubNextTask();
    return;
  }

  const pntask = e.target.closest('[data-py-next-task-btn]');

  if(pntask){
    advancePySkillFromTask(pntask.getAttribute('data-py-next-task-btn'));
    return;
  }

  // Переход к следующему конспекту кванта (Конспект 2)
  const toNextNoteBtn = e.target.closest('[data-py-to-next-note]');
  if(toNextNoteBtn){
    if(pySkillViewState.tab === 'theory' && pySkillViewState.kId){
      ensureExtendedState();
      if(!state.readNotes.includes(pySkillViewState.kId)){
        state.readNotes.push(pySkillViewState.kId);
      }
      if(typeof registerNoteInitialRead === 'function') registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const nextKid = toNextNoteBtn.getAttribute('data-py-to-next-note');
    pySkillViewState.tab = 'theory';
    pySkillViewState.kId = nextKid;
    pySkillViewState.stepIdx = 0;
    pySkillViewState.chunkIdx = 0;
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    render();
    return;
  }

  // Переход к рубежному зачёту темы
  const toExamBtn = e.target.closest('[data-py-to-exam]');
  if(toExamBtn){
    if(pySkillViewState.tab === 'theory' && pySkillViewState.kId){
      ensureExtendedState();
      if(!state.readNotes.includes(pySkillViewState.kId)){
        state.readNotes.push(pySkillViewState.kId);
      }
      if(typeof registerNoteInitialRead === 'function') registerNoteInitialRead(pySkillViewState.kId);
      saveState(state);
    }
    const unitId = toExamBtn.getAttribute('data-py-to-exam') || '';
    const tr = getTrackForSkill(pySkillViewState.sid || '1.1.1');
    pySkillViewState.tab = 'exam';
    pySkillViewState.sprintCelebration = null;
    saveReadingPosition();
    if(unitId){
      const targetHash = '#' + tr.routePrefix + '/unittest/' + unitId;
      if(location.hash === targetHash) render();
      else location.hash = targetHash;
    } else {
      render();
    }
    return;
  }

  // Мобильный Bottom Sheet условия задачи (Sticky Problem Anchor)
  if(e.target.closest('[data-open-zen-problem-sheet]')){
    const sheet = document.getElementById('zen-problem-sheet');
    if(sheet) sheet.classList.add('is-open');
    return;
  }
  if(e.target.closest('[data-close-zen-problem-sheet]') && !e.target.closest('.zen-problem-sheet')){
    const sheet = document.getElementById('zen-problem-sheet');
    if(sheet) sheet.classList.remove('is-open');
    return;
  }
  if(e.target.closest('.zen-problem-sheet-close')){
    const sheet = document.getElementById('zen-problem-sheet');
    if(sheet) sheet.classList.remove('is-open');
    return;
  }

  // Открытие шторки-шпаргалки к текущему конспекту
  const openCheatsheetBtn = e.target.closest('[data-zen-open-cheatsheet]');
  if(openCheatsheetBtn){
    pySkillViewState.drawerTab = 'cheatsheet';
    pySkillViewState.drawerCollapsed = false;
    render();
    return;
  }

  // Универсальный обработчик data-py-next-deck (экран завершения колоды карточек)
  const pyNextDeckBtn = e.target.closest('[data-py-next-deck]');
  if(pyNextDeckBtn){
    const fid = pySkillViewState.fId;
    const sk = PY_SKILLS_BY_ID[pySkillViewState.sid];
    const ownerKid = (typeof findOwnerNoteForDeck === 'function')
      ? (findOwnerNoteForDeck(fid, sk) || pySkillViewState.kId)
      : pySkillViewState.kId;
    const noteDecks = (typeof getMatchingDecksForNote === 'function')
      ? getMatchingDecksForNote(ownerKid, sk)
      : (sk ? (sk.fIds || []) : []);
    const curDIdx = noteDecks.indexOf(fid);

    if(curDIdx >= 0 && curDIdx + 1 < noteDecks.length){
      const nextFid = noteDecks[curDIdx + 1];
      pySkillViewState.tab = 'cards';
      pySkillViewState.fId = nextFid;
      pySkillViewState.sessionFid = null;
      pySkillViewState.sessionQueue = null;
      pySkillViewState.sessionPos = 0;
      pySkillViewState.cardIdx = 0;
      pySkillViewState.sessionDone = false;
      pySkillViewState.cardFlipped = false;
      saveReadingPosition();
      render();
      return;
    } else {
      // Карточки конспекта завершены ➔ Задачи конспекта!
      const noteTasks = (typeof getMatchingTasksForNote === 'function')
        ? getMatchingTasksForNote(ownerKid, sk)
        : (sk ? (sk.taskIds || []) : []);
      if(noteTasks.length > 0){
        const firstTid = noteTasks[0];
        const nextTObj = IDE_TASKS_BY_ID[firstTid];
        pySkillViewState.tab = 'code';
        pySkillViewState.taskId = firstTid;
        pySkillViewState.codeDraft = nextTObj ? getIdeDraft(firstTid, nextTObj.initialCode) : '';
        pySkillViewState.hintLevel = 0;
        pySkillViewState.runStatus = null;
        pySkillViewState.runOutput = '';
        saveReadingPosition();
        render();
        return;
      } else {
        const kIds = (sk && sk.kIds) || [];
        const curKidx = kIds.indexOf(ownerKid);
        if(curKidx >= 0 && curKidx + 1 < kIds.length){
          const nextKid = kIds[curKidx + 1];
          pySkillViewState.tab = 'theory';
          pySkillViewState.kId = nextKid;
          pySkillViewState.stepIdx = 0;
          pySkillViewState.chunkIdx = 0;
          saveReadingPosition();
          render();
          return;
        } else {
          pySkillViewState.tab = 'exam';
          saveReadingPosition();
          render();
          return;
        }
      }
    }
  }

  // Module Boss Challenge actions

  if(e.target.closest('[data-boss-hint]')){

    const ed = document.getElementById('boss-code-editor');

    if(ed && ed.value) bossViewState.codeDraft = ed.value;

    bossViewState.hintLevel = Math.min(4, bossViewState.hintLevel + 1);

    render();

    return;

  }

  const bReset = e.target.closest('[data-boss-reset]');

  if(bReset){

    const tk = bReset.getAttribute('data-boss-reset');

    const boss = MODULE_BOSS_TASKS[tk];

    if(boss){

      bossViewState.codeDraft = boss.initialCode;

      saveIdeDraft(boss.id, boss.initialCode);

      const ed = document.getElementById('boss-code-editor');

      if(ed) ed.value = boss.initialCode;

      bossViewState.hintLevel = 0;

      bossViewState.runStatus = null;

      render();

    }

    return;

  }

  const bRun = e.target.closest('[data-boss-run]');

  if(bRun){

    const tk = bRun.getAttribute('data-boss-run');

    const boss = MODULE_BOSS_TASKS[tk];

    const tr = MASTERY_TRACKS[tk] || MASTERY_TRACKS.python;

    const ed = document.getElementById('boss-code-editor');

    const code = (ed && ed.value) ? ed.value : bossViewState.codeDraft;

    bossViewState.codeDraft = code;

    saveIdeDraft(boss.id, code);

    bossViewState.runStatus = 'running';

    render();

    const res = await runIdeTaskVerification(boss, code);

    bossViewState.runStatus = res.passed ? 'pass' : 'fail';

    bossViewState.runOutput = res.output;

    if(res.passed){

      bossViewState.hintLevel = 0; // Scaffold Fading

      setIdeTaskSolved(boss.id, code);

      if(!state.passedBosses.includes(tk)) state.passedBosses.push(tk);

      tr.data.units.forEach(u => {

        if(!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);

      });

      awardXp(100);

      saveState(state);

    }

    render();

    return;

  }

  // Sticky Python Accessory Bar token insertion & Consolidation Lab scratchpad runner

  const tokBtn = e.target.closest('[data-insert-token]');

  if(tokBtn){

    const token = tokBtn.getAttribute('data-insert-token') || '';

    const targetId = tokBtn.getAttribute('data-target-editor') || '';

    const ta = targetId ? document.getElementById(targetId) : document.querySelector('textarea.code-editor');

    if(ta){

      const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;

      const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;

      const before = ta.value.slice(0, start);

      const after = ta.value.slice(end);

      const isPair = (token === '()' || token === '[]' || token === '{}');

      const hasSelection = start !== end;

      let nextPos;

      if(isPair && hasSelection){

        const selected = ta.value.slice(start, end);

        ta.value = before + token[0] + selected + token[1] + after;

        nextPos = start + 1 + selected.length + 1;

      } else {

        ta.value = before + token + after;

        nextPos = start + (isPair ? 1 : token.length);

      }

      try{

        ta.focus();

        ta.setSelectionRange(nextPos, nextPos);

      }catch(err){}

      const gutter = document.getElementById(ta.id + '-gutter');

      if(gutter){

        const lc = Math.max(1, ta.value.split('\n').length);

        const nums = [];

        for(let i = 1; i <= lc; i++) nums.push(i);

        gutter.textContent = nums.join('\n');

      }

      try{

        if(typeof Event === 'function' && typeof ta.dispatchEvent === 'function'){

          ta.dispatchEvent(new Event('input', { bubbles: true }));

        }

      }catch(err){}

      syncActiveEditorDrafts();

    }

    return;

  }

  const labRunBtn = e.target.closest('[data-run-lab-scratchpad]');

  if(labRunBtn){

    syncActiveEditorDrafts();

    const ta = document.getElementById('skill-lab-scratchpad');

    const outBox = document.getElementById('skill-lab-output-box');

    const out = document.getElementById('skill-lab-output');

    if(ta && out){

      if(outBox) outBox.classList.remove('hidden');

      out.classList.remove('hidden');

      out.textContent = '⏳ Выполняю в Python 3.13…';

      labRunBtn.setAttribute('disabled', 'disabled');

      try{

        const runner = await getFastPythonRunner({ forcePyodide: /\bsqlite3\b/.test(String(ta.value || '')) });

        let buf = '';

        runner.setStdout({ batched: function(s){ buf += s + '\n'; } });

        runner.setStderr({ batched: function(s){ buf += s + '\n'; } });

        try{

          runner.runPython(ta.value);

        }catch(err){

          buf += String(err);

        }

        out.textContent = buf.trim() || '(программа ничего не вывела)';

        awardXp(5);

      }catch(err){

        out.textContent = 'Ошибка запуска: ' + String(err);

      }

      labRunBtn.removeAttribute('disabled');

    }

    return;

  }

  if(e.target.closest('[data-copy-lab-code]')){

    const ta = document.getElementById('skill-lab-scratchpad');

    if(ta && navigator.clipboard){

      navigator.clipboard.writeText(ta.value);

      const btn = e.target.closest('[data-copy-lab-code]');

      if(btn){

        const orig = btn.textContent;

        btn.textContent = '✓';

        setTimeout(() => { btn.textContent = orig; }, 1200);

      }

    }

    return;

  }

  if(e.target.closest('[data-reset-lab-code]')){

    const ta = document.getElementById('skill-lab-scratchpad');

    if(ta && pySkillViewState && pySkillViewState.sid){

      const activeK = pySkillViewState.kId || 'unknown';

      const stepIdx = pySkillViewState.stepIdx || 0;

      const noteObj = ALL_NOTES_COMBINED[activeK] || {};

      const steps = noteObj.steps || [];

      const curStep = steps[stepIdx] || {};

      const defCode = getStepDefaultScratchpadCode(activeK, pySkillViewState.sid, curStep, stepIdx);

      ta.value = defCode;

      const dKey = `${pySkillViewState.sid}:${activeK}:${stepIdx}`;

      if(!pySkillViewState.labDrafts) pySkillViewState.labDrafts = {};

      pySkillViewState.labDrafts[dKey] = defCode;

      const gut = document.getElementById('skill-lab-scratchpad-gutter');

      if(gut){

        const lc = Math.max(1, defCode.split('\n').length);

        const nums = [];

        for(let i = 1; i <= lc; i++) nums.push(i);

        gut.textContent = nums.join('\n');

      }

      const outBox = document.getElementById('skill-lab-output-box');

      if(outBox) outBox.classList.add('hidden');

    }

    return;

  }

  if(e.target.closest('[data-copy-lab-out]')){

    const out = document.getElementById('skill-lab-output');

    if(out && navigator.clipboard){

      navigator.clipboard.writeText(out.textContent);

      const btn = e.target.closest('[data-copy-lab-out]');

      if(btn){

        const orig = btn.textContent;

        btn.textContent = '✓ Скопировано';

        setTimeout(() => { btn.textContent = orig; }, 1200);

      }

    }

    return;

  }

  if(e.target.closest('[data-clear-lab-out]')){

    const outBox = document.getElementById('skill-lab-output-box');

    const out = document.getElementById('skill-lab-output');

    if(out) out.textContent = '';

    if(outBox) outBox.classList.add('hidden');

    return;

  }

  // Mock Interview Simulator actions

    // HR Sprint War Room actions
  // HR Sprint Full-Cycle Actions
  const hrPathNote = e.target.closest('[data-hr-path-open-note]');
  if(hrPathNote){
    const targetNoteId = hrPathNote.getAttribute('data-hr-path-open-note');
    if(targetNoteId !== mockInterviewState.hrNoteId){
      state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[targetNoteId] = 0;
    }
    mockInterviewState.hrNoteId = targetNoteId;
    mockInterviewState.hrSubTab = 'notes';
    render();
    return;
  }
  const hrSecBead = e.target.closest('[data-hr-note-section-idx]');
  if(hrSecBead){
    const targetSec = parseInt(hrSecBead.getAttribute('data-hr-note-section-idx'), 10);
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    if(!Number.isNaN(targetSec) && targetSec >= 0){
      state.hrNoteSectionPos = (state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object') ? state.hrNoteSectionPos : {};
      state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
      state.hrNoteSectionPos[curId] = targetSec;
      state.hrNoteChunkPos[curId] = 0;
      if(typeof saveState === 'function') saveState(state);
      if(typeof playSound === 'function') playSound('tick');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }
  const hrNextSecBtn = e.target.closest('[data-hr-note-next-section]');
  if(hrNextSecBtn){
    const nextSec = parseInt(hrNextSecBtn.getAttribute('data-hr-note-next-section'), 10);
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    state.hrNoteSectionPos = (state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object') ? state.hrNoteSectionPos : {};
    state.hrReadNoteSections = (state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object') ? state.hrReadNoteSections : {};
    state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
    const prevSec = Number(state.hrNoteSectionPos[curId]) || 0;
    state.hrReadNoteSections[`${curId}:${prevSec}`] = true;
    state.hrNoteSectionPos[curId] = Number.isNaN(nextSec) ? (prevSec + 1) : nextSec;
    state.hrNoteChunkPos[curId] = 0;
    if(typeof saveState === 'function') saveState(state);
    if(typeof playSound === 'function') playSound('tick');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const hrPathCards = e.target.closest('[data-hr-path-open-cards]');
  if(hrPathCards){
    mockInterviewState.hrTermFilter = hrPathCards.getAttribute('data-hr-path-open-cards');
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrSubTab = 'terms';
    render();
    return;
  }
  const hrOpenAllTasks = e.target.closest('[data-hr-open-all-tasks]');
  if(hrOpenAllTasks){
    const solvedMap = (typeof state !== 'undefined' && state && state.hrSolvedTasks) ? state.hrSolvedTasks : {};
    const firstUnsolved = (typeof HR_PRACTICE_TASKS !== 'undefined' && Array.isArray(HR_PRACTICE_TASKS))
      ? (HR_PRACTICE_TASKS.find(t => !solvedMap[t.id]) || HR_PRACTICE_TASKS[0])
      : null;
    if(firstUnsolved) mockInterviewState.hrTaskId = firstUnsolved.id;
    mockInterviewState.hrTasksAllMode = true;
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    mockInterviewState.hrSubTab = 'tasks';
    render();
    return;
  }
  const hrPathTask = e.target.closest('[data-hr-path-open-task]');
  if(hrPathTask){
    mockInterviewState.hrTaskId = hrPathTask.getAttribute('data-hr-path-open-task');
    mockInterviewState.hrTasksAllMode = false;
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    mockInterviewState.hrSubTab = 'tasks';
    render();
    return;
  }
  const hrNoteDoneBtn = e.target.closest('[data-hr-toggle-note-done]');
  if(hrNoteDoneBtn){
    const nid = hrNoteDoneBtn.getAttribute('data-hr-toggle-note-done');
    state.hrReadNotes = state.hrReadNotes || {};
    const willBeRead = !state.hrReadNotes[nid];
    state.hrReadNotes[nid] = willBeRead;
    if(willBeRead && typeof propagateHrNoteReadToAcademy === 'function'){
      const nObj = (typeof HR_NOTES !== 'undefined') ? HR_NOTES.find(n => n.id === nid) : null;
      if(nObj) propagateHrNoteReadToAcademy(nObj);
    } else if(typeof saveState === 'function'){
      saveState();
    }
    render();
    return;
  }
  if(e.target.closest('[data-hr-note-chunk-more]')){
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find(n => n.id === curId) || orderedNotes[0];
    const curIdx = Math.max(0, orderedNotes.findIndex(n => n.id === curNote.id));
    const rawNoteSections = (typeof resolveTechTheoryBeads === 'function')
      ? resolveTechTheoryBeads(curNote)
      : ((typeof resolveTechTheorySteps === 'function') ? resolveTechTheorySteps(curNote) : []);
    const noteSections = (Array.isArray(rawNoteSections) && rawNoteSections.length > 0)
      ? rawNoteSections
      : [{ title: curNote.title, html: '' }];
    state.hrNoteSectionPos = (state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object') ? state.hrNoteSectionPos : {};
    const curSecIdx = Math.min(Math.max(0, Number(state.hrNoteSectionPos[curNote.id]) || 0), noteSections.length - 1);
    const secMeta = (typeof getTechTheorySectionChunks === 'function')
      ? getTechTheorySectionChunks(noteSections[curSecIdx], curNote.title)
      : { title: (noteSections[curSecIdx] && noteSections[curSecIdx].title) || curNote.title, chunks: [(noteSections[curSecIdx] && noteSections[curSecIdx].html) || ''] };
    const sectionChunks = secMeta.chunks;
    const totalChunks = Math.max(1, sectionChunks.length);
    state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
    const nextChunkIdx = Math.min(totalChunks - 1, (Number(state.hrNoteChunkPos[curNote.id]) || 0) + 1);
    state.hrNoteChunkPos[curNote.id] = nextChunkIdx;
    if(typeof saveState === 'function') saveState(state);
    if(typeof playSound === 'function') playSound('tick');

    const feedEl = document.getElementById('hr-note-feed');
    const ctaBtn = document.getElementById('hr-note-dock-cta');
    if(feedEl && ctaBtn){
      feedEl.querySelectorAll('.feed-chunk-new').forEach(el => {
        el.classList.remove('feed-chunk-new');
        el.classList.add('feed-chunk-prev');
      });
      const newChunkEl = document.createElement('div');
      newChunkEl.className = 'feed-chunk feed-chunk-new lesson-theory';
      newChunkEl.setAttribute('data-chunk-idx', String(nextChunkIdx));
      newChunkEl.style.overflow = 'visible';
      newChunkEl.innerHTML = sectionChunks[nextChunkIdx] || '';
      feedEl.appendChild(newChunkEl);

      if(nextChunkIdx + 1 >= totalChunks){
        ctaBtn.removeAttribute('data-hr-note-chunk-more');
        if(curSecIdx + 1 < noteSections.length){
          ctaBtn.setAttribute('data-hr-note-next-section', String(curSecIdx + 1));
          const spanEl = ctaBtn.querySelector('span');
          if(spanEl) spanEl.textContent = 'Следующий раздел';
          else ctaBtn.textContent = 'Следующий раздел';
        } else {
          const finalMeta = getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx);
          ctaBtn.setAttribute(finalMeta.attrName, finalMeta.attrVal);
          const spanEl = ctaBtn.querySelector('span');
          if(spanEl) spanEl.textContent = finalMeta.label;
          else ctaBtn.textContent = finalMeta.label;
        }
      }

      followNoteChunkScroll(newChunkEl);
    } else {
      render();
    }
    return;
  }
  const hrFinishCardsBtn = e.target.closest('[data-hr-finish-to-cards]');
  if(hrFinishCardsBtn){
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find(n => n.id === curId) || orderedNotes[0];
    state.hrReadNoteSections = (state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object') ? state.hrReadNoteSections : {};
    const finSecIdx = (state.hrNoteSectionPos && Number.isFinite(Number(state.hrNoteSectionPos[curId]))) ? Number(state.hrNoteSectionPos[curId]) : 0;
    state.hrReadNoteSections[`${curId}:${finSecIdx}`] = true;
    if(curNote && typeof propagateHrNoteReadToAcademy === 'function'){
      propagateHrNoteReadToAcademy(curNote);
    }
    const filterKey = hrFinishCardsBtn.getAttribute('data-hr-finish-to-cards') || 'all';
    mockInterviewState.hrTermFilter = filterKey;
    mockInterviewState.hrTermOrder = null;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrSubTab = 'terms';
    if(typeof playSound === 'function') playSound('success');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const hrNoteStepBtn = e.target.closest('[data-hr-note-step-idx]');
  if(hrNoteStepBtn){
    const sIdx = parseInt(hrNoteStepBtn.getAttribute('data-hr-note-step-idx'), 10);
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    if(orderedNotes && orderedNotes[sIdx]){
      const nextId = orderedNotes[sIdx].id;
      if(nextId !== mockInterviewState.hrNoteId){
        state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
        state.hrNoteChunkPos[nextId] = 0;
      }
      mockInterviewState.hrNoteId = nextId;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
  }
  const hrNoteBtn = e.target.closest('[data-hr-note-id]');
  if(hrNoteBtn){
    const nextId = hrNoteBtn.getAttribute('data-hr-note-id');
    if(nextId !== mockInterviewState.hrNoteId){
      state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[nextId] = 0;
    }
    mockInterviewState.hrNoteId = nextId;
    render();
    return;
  }
  if(e.target.closest('[data-hr-prev-note]')){
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curIdx = orderedNotes.findIndex(n => n.id === (mockInterviewState.hrNoteId || (orderedNotes[0] && orderedNotes[0].id)));
    if(curIdx > 0){
      const prevId = orderedNotes[curIdx - 1].id;
      state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
      state.hrNoteChunkPos[prevId] = 0;
      mockInterviewState.hrNoteId = prevId;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }
  if(e.target.closest('[data-hr-next-note]')){
    const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
    const curId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
    const curNote = orderedNotes.find(n => n.id === curId) || orderedNotes[0];
    state.hrReadNoteSections = (state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object') ? state.hrReadNoteSections : {};
    const curSec = (state.hrNoteSectionPos && Number.isFinite(Number(state.hrNoteSectionPos[curId]))) ? Number(state.hrNoteSectionPos[curId]) : 0;
    state.hrReadNoteSections[`${curId}:${curSec}`] = true;
    if(curNote && typeof propagateHrNoteReadToAcademy === 'function'){
      propagateHrNoteReadToAcademy(curNote);
    } else {
      state.hrReadNotes = state.hrReadNotes || {};
      state.hrReadNotes[curId] = true;
      if(typeof saveState === 'function') saveState();
    }
    const curIdx = orderedNotes.findIndex(n => n.id === curId);
    if(curIdx < orderedNotes.length - 1){
      const nextId = orderedNotes[curIdx + 1].id;
      state.hrNoteSectionPos = (state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object') ? state.hrNoteSectionPos : {};
      state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
      if(!state.hrReadNotes || !state.hrReadNotes[nextId]) state.hrNoteSectionPos[nextId] = 0;
      state.hrNoteChunkPos[nextId] = 0;
      mockInterviewState.hrNoteId = nextId;
      if(typeof playSound === 'function') playSound('success');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }
  const hrTaskSel = e.target.closest('[data-hr-task-select]');
  if(hrTaskSel){
    const ed = document.getElementById('hr-task-editor');
    if(ed && mockInterviewState.hrTaskId){
      mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
      mockInterviewState.hrTaskDrafts[mockInterviewState.hrTaskId] = ed.value;
    }
    mockInterviewState.hrTaskId = hrTaskSel.getAttribute('data-hr-task-select');
    mockInterviewState.hrTaskRunStatus = null;
    mockInterviewState.hrTaskRunOutput = '';
    mockInterviewState.hrTaskHintLevel = 0;
    render();
    return;
  }
  if(e.target.closest('[data-hr-task-next-hint]')){
    const curTask = HR_PRACTICE_TASKS.find(t => t.id === mockInterviewState.hrTaskId) || HR_PRACTICE_TASKS[0];
    const totalHints = (curTask.hints && curTask.hints.length) ? curTask.hints.length : 1;
    mockInterviewState.hrTaskHintLevel = (mockInterviewState.hrTaskHintLevel || 0) + 1;
    if(mockInterviewState.hrTaskHintLevel > totalHints) mockInterviewState.hrTaskHintLevel = totalHints;
    render();
    return;
  }
  if(e.target.closest('[data-hr-task-reset-hints]')){
    mockInterviewState.hrTaskHintLevel = 0;
    render();
    return;
  }
  if(e.target.closest('[data-hr-task-toggle-hint]')){
    mockInterviewState.hrTaskHintLevel = (mockInterviewState.hrTaskHintLevel ? 0 : 1);
    render();
    return;
  }
  const hrTaskReset = e.target.closest('[data-hr-task-reset]');
  if(hrTaskReset){
    const tid = hrTaskReset.getAttribute('data-hr-task-reset');
    const taskObj = HR_PRACTICE_TASKS.find(t => t.id === tid);
    if(taskObj){
      mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
      mockInterviewState.hrTaskDrafts[tid] = taskObj.initialCode;
      mockInterviewState.hrTaskRunStatus = null;
      render();
    }
    return;
  }
  const hrDrawerTabBtn = e.target.closest('[data-hr-drawer-tab]');
  if(hrDrawerTabBtn){
    mockInterviewState.hrDrawerTab = hrDrawerTabBtn.getAttribute('data-hr-drawer-tab') || 'tests';
    mockInterviewState.hrDrawerCollapsed = false;
    render();
    return;
  }
  const hrDrawerTogBtn = e.target.closest('[data-hr-drawer-toggle]');
  if(hrDrawerTogBtn){
    const curCol = (mockInterviewState.hrDrawerCollapsed === undefined || mockInterviewState.hrDrawerCollapsed === null)
      ? !mockInterviewState.hrTaskRunStatus
      : !!mockInterviewState.hrDrawerCollapsed;
    mockInterviewState.hrDrawerCollapsed = !curCol;
    render();
    return;
  }
  const hrTaskRun = e.target.closest('[data-hr-task-run]');
  if(hrTaskRun){
    const tid = hrTaskRun.getAttribute('data-hr-task-run');
    const taskObj = HR_PRACTICE_TASKS.find(t => t.id === tid);
    const ed = document.getElementById('hr-task-editor');
    const code = (ed && ed.value) ? ed.value : (taskObj ? taskObj.initialCode : '');
    mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
    mockInterviewState.hrTaskDrafts[tid] = code;
    mockInterviewState.hrTaskRunStatus = 'running';
    mockInterviewState.hrDrawerTab = 'tests';
    mockInterviewState.hrDrawerCollapsed = false;
    render();
    const res = await runIdeTaskVerification(taskObj, code);
    mockInterviewState.hrTaskRunStatus = res.passed ? 'pass' : 'fail';
    mockInterviewState.hrTaskRunOutput = res.output;
    if(res.passed && tid){
      state.hrSolvedTasks = state.hrSolvedTasks || {};
      state.hrSolvedTasks[tid] = true;
      if(typeof saveState === 'function') saveState();
    }
    render();
    return;
  }
  const hrQSel = e.target.closest('[data-hr-q-select]');
  if(hrQSel){
    mockInterviewState.hrQIndex = parseInt(hrQSel.getAttribute('data-hr-q-select'), 10) || 0;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return;
  }
  if(e.target.closest('[data-hr-q-toggle-ideal]')){
    mockInterviewState.hrQShowIdeal = !mockInterviewState.hrQShowIdeal;
    render();
    return;
  }
  if(e.target.closest('[data-hr-q-prev]')){
    if(mockInterviewState.hrQIndex > 0) mockInterviewState.hrQIndex--;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return;
  }
  if(e.target.closest('[data-hr-q-next]')){
    if(mockInterviewState.hrQIndex < HR_GENERAL_QUESTIONS.length - 1) mockInterviewState.hrQIndex++;
    mockInterviewState.hrQShowIdeal = false;
    render();
    return;
  }

  if(e.target.closest('[data-toggle-inline-event-editor]')){
    mockInterviewState.showEventEditor = !mockInterviewState.showEventEditor;
    render();
    return;
  }
  if(e.target.closest('[data-save-inline-event]')){
    const compEl = document.getElementById('hr-inline-company');
    const titleEl = document.getElementById('hr-inline-title');
    const typeEl = document.getElementById('hr-inline-type');
    const dtEl = document.getElementById('hr-inline-datetime');
    const events = ensureScheduledEventsState();
    let ev = events.find(x => x.active && !x.completed) || events[0];
    if(compEl && compEl.value.trim()) ev.company = compEl.value.trim();
    if(titleEl && titleEl.value.trim()) ev.title = titleEl.value.trim();
    if(typeEl && typeEl.value) ev.type = typeEl.value;
    if(dtEl && dtEl.value) {
      const parsed = new Date(dtEl.value).getTime();
      if(!isNaN(parsed)) ev.date = parsed;
    }
    saveState(state);
    mockInterviewState.showEventEditor = false;
    render();
    return;
  }
  const presetBtn = e.target.closest('[data-hr-preset-hours]');
  if(presetBtn){
    const hours = parseInt(presetBtn.getAttribute('data-hr-preset-hours'), 10) || 48;
    const dtEl = document.getElementById('hr-inline-datetime');
    if(dtEl){
      dtEl.value = formatDatetimeLocal(Date.now() + hours * 3600 * 1000);
    }
    return;
  }
  const toggleThesesBtn = e.target.closest('[data-toggle-theses]');
  if(toggleThesesBtn){
    const cid = toggleThesesBtn.getAttribute('data-toggle-theses');
    mockInterviewState.hrShowTheses = mockInterviewState.hrShowTheses || {};
    mockInterviewState.hrShowTheses[cid] = !mockInterviewState.hrShowTheses[cid];
    render();
    return;
  }
  const rehBtn = e.target.closest('[data-hr-rehearsal-subtab]');
  if(rehBtn){
    mockInterviewState.hrRehearsalSubTab = rehBtn.getAttribute('data-hr-rehearsal-subtab');
    render();
    return;
  }
  const hrTabBtn = e.target.closest('[data-hr-subtab]');
  if(hrTabBtn){
    const sub = hrTabBtn.getAttribute('data-hr-subtab');
    if(['questions', 'pitch', 'offer', 'star', 'plan'].includes(sub)){
      mockInterviewState.hrSubTab = 'rehearsal';
      mockInterviewState.hrRehearsalSubTab = (sub === 'offer' ? 'plan' : sub);
    } else {
      mockInterviewState.hrSubTab = sub;
    }
    render();
    return;
  }
  const hrFilterBtn = e.target.closest('[data-hr-filter]');
  if(hrFilterBtn){
    mockInterviewState.hrTermFilter = hrFilterBtn.getAttribute('data-hr-filter');
    mockInterviewState.hrTermOrder = null;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if(hrFilterBtn.hasAttribute('data-hr-subtab')){
      mockInterviewState.hrSubTab = hrFilterBtn.getAttribute('data-hr-subtab');
    }
    render();
    return;
  }
  if(e.target.closest('[data-hr-flip]')){
    mockInterviewState.hrTermFlipped = !mockInterviewState.hrTermFlipped;
    if(typeof playSound === 'function') playSound('flip');
    render();
    return;
  }
  if(e.target.closest('[data-hr-prev]')){
    if(mockInterviewState.hrTermIndex > 0) mockInterviewState.hrTermIndex--;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    render();
    return;
  }
  if(e.target.closest('[data-hr-next]')){
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    render();
    return;
  }
  const hrGotoCardBtn = e.target.closest('[data-hr-goto-card]');
  if(hrGotoCardBtn){
    mockInterviewState.hrTermIndex = parseInt(hrGotoCardBtn.getAttribute('data-hr-goto-card'), 10) || 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  if(e.target.closest('[data-hr-restart-cards]') || e.target.closest('[data-hr-shuffle-cards]')){
    if(typeof getHrTermPoolCards === 'function') getHrTermPoolCards(true);
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  if(e.target.closest('[data-hr-toggle-hide-path]')){
    mockInterviewState.hrHidePathKnown = !mockInterviewState.hrHidePathKnown;
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    mockInterviewState.hrTermFinished = false;
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  const hrRateBtn = e.target.closest('[data-hr-rate]');
  if(hrRateBtn){
    const cardId = hrRateBtn.getAttribute('data-card-id');
    const rate = parseInt(hrRateBtn.getAttribute('data-hr-rate'), 10) || 3;
    state.hrKnownTerms = state.hrKnownTerms || {};
    state.hrTermRatings = state.hrTermRatings || {};
    state.hrKnownTerms[cardId] = (rate >= 3);
    state.hrTermRatings[cardId] = rate;
    if(rate >= 3 && typeof propagateInterviewKnownToPath === 'function'){
      const hrCard = (typeof HR_KEYWORD_CARDS !== 'undefined') ? HR_KEYWORD_CARDS.find(c => c.id === cardId) : null;
      if(hrCard) propagateInterviewKnownToPath(hrCard);
    }
    if(typeof addXp === 'function') addXp(rate >= 3 ? 10 : 2);
    if(typeof playSound === 'function') playSound('rate', rate);
    if(typeof saveState === 'function') saveState();

    const filtered = (typeof getHrTermPoolCards === 'function') ? getHrTermPoolCards(false) : HR_KEYWORD_CARDS;

    if(mockInterviewState.hrTermIndex >= filtered.length - 1){
      mockInterviewState.hrTermFinished = true;
      if(typeof playSound === 'function') playSound('success');
    } else {
      mockInterviewState.hrTermIndex++;
      mockInterviewState.hrTermFlipped = false;
    }
    render();
    return;
  }
  const hrEvalBtn = e.target.closest('[data-hr-term-eval]');
  if(hrEvalBtn){
    const cardId = hrEvalBtn.getAttribute('data-card-id');
    const evalType = hrEvalBtn.getAttribute('data-hr-term-eval');
    state.hrKnownTerms = state.hrKnownTerms || {};
    state.hrKnownTerms[cardId] = (evalType === 'known');
    if(evalType === 'known' && typeof propagateInterviewKnownToPath === 'function'){
      const hrCard = (typeof HR_KEYWORD_CARDS !== 'undefined') ? HR_KEYWORD_CARDS.find(c => c.id === cardId) : null;
      if(hrCard) propagateInterviewKnownToPath(hrCard);
    }
    if(typeof saveState === 'function') saveState();
    mockInterviewState.hrTermIndex++;
    mockInterviewState.hrTermFlipped = false;
    render();
    return;
  }
  if(e.target.closest('[data-open-hr-sprint]')){
    if(typeof resetInterviewToPathRoot === 'function') resetInterviewToPathRoot('hr');
    else { mockInterviewState.tab = 'hr'; mockInterviewState.hrSubTab = 'path'; }
    window.location.hash = '#/mock';
    render();
    return;
  }
  const screeningModeBtn = e.target.closest('[data-screening-mode]');
  if(screeningModeBtn){
    e.preventDefault();
    const nextMode = screeningModeBtn.getAttribute('data-screening-mode') === 'tech' ? 'tech' : 'hr';
    if(typeof resetInterviewToPathRoot === 'function'){
      resetInterviewToPathRoot(nextMode);
    } else {
      techInterviewState.activeMode = nextMode;
      techInterviewState.subView = 'path';
      techInterviewState.sprintFinished = false;
      saveTechInterviewState(techInterviewState);
      if(typeof mockInterviewState !== 'undefined' && mockInterviewState){
        mockInterviewState.tab = 'hr';
        mockInterviewState.hrSubTab = 'path';
      }
    }
    const targetHash = nextMode === 'tech' ? '#/mock/tech' : '#/mock/hr';
    const hashChanged = (window.location.hash !== targetHash);
    if(typeof closeMobileDrawer === 'function') closeMobileDrawer(true);
    if(typeof playSound === 'function') playSound('tick');
    if(hashChanged){
      window.location.hash = targetHash;
    } else {
      renderTiTopInstant();
    }
    return;
  }
  const tiSubviewBtn = e.target.closest('[data-ti-subview]');
  if(tiSubviewBtn){
    const nextSv = tiSubviewBtn.getAttribute('data-ti-subview');
    techInterviewState.subView = (nextSv === 'cards' || nextSv === 'tasks' || nextSv === 'lesson' || nextSv === 'srs') ? nextSv : 'path';
    if(techInterviewState.subView === 'path'){
      techInterviewState._fromSrsQueue = false;
      techInterviewState._srsStreamTotal = 0;
    }
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  if(e.target.closest('[data-ti-toggle-srs-drawer]')){
    techInterviewState._srsDrawerOpen = !techInterviewState._srsDrawerOpen;
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  if(e.target.closest('[data-ti-start-srs-stream]')){
    const info = collectTechTurboSrsDue(techInterviewState);
    techInterviewState._srsStreamTotal = Math.max(1, info.due.length);
    techInterviewState._srsDrawerOpen = false;
    if(typeof playSound === 'function') playSound('tick');
    advanceTechSrsStream(techInterviewState);
    return;
  }
  const tiOpenTasksBtn = e.target.closest('[data-ti-open-tasks]');
  if(tiOpenTasksBtn){
    const flt = tiOpenTasksBtn.getAttribute('data-ti-open-tasks') || 'all';
    const openTasksView = () => {
      techInterviewState.subView = 'tasks';
      techInterviewState.tasksFilter = flt;
      techInterviewState._tasksFiltersOpen = false;
      techInterviewState._fromSrsQueue = false;
      const pool = getFilteredTechInterviewTasks(techInterviewState);
      if(!pool.some(x => x.taskId === techInterviewState.activeTaskId)){
        const firstTodo = pool.find(x => !x.solved) || pool[0] || null;
        techInterviewState.activeTaskId = firstTodo ? firstTodo.taskId : null;
      }
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      renderTiTopInstant();
    };
    if(typeof ensureIdeTasksLoaded === 'function' && !window.__IDE_TASKS_READY__){
      ensureIdeTasksLoaded().then(openTasksView).catch(openTasksView);
    } else {
      openTasksView();
    }
    return;
  }
  if(e.target.closest('[data-ti-tasks-toggle-filters]')){
    techInterviewState._tasksFiltersOpen = !techInterviewState._tasksFiltersOpen;
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiTasksFilterBtn = e.target.closest('[data-ti-tasks-filter]');
  if(tiTasksFilterBtn){
    const nextFlt = tiTasksFilterBtn.getAttribute('data-ti-tasks-filter') || 'all';
    techInterviewState.tasksFilter = nextFlt;
    const pool = getFilteredTechInterviewTasks(techInterviewState);
    if(!pool.some(x => x.taskId === techInterviewState.activeTaskId)){
      const firstTodo = pool.find(x => !x.solved) || pool[0] || null;
      techInterviewState.activeTaskId = firstTodo ? firstTodo.taskId : null;
    }
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiTasksPickBtn = e.target.closest('[data-ti-tasks-pick]');
  if(tiTasksPickBtn){
    const tid = parseInt(tiTasksPickBtn.getAttribute('data-ti-tasks-pick'), 10);
    if(!isNaN(tid)){
      techInterviewState.activeTaskId = tid;
      techInterviewState._tasksFiltersOpen = false;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      renderTiTopInstant();
    }
    return;
  }
  if(e.target.closest('[data-ti-tasks-next]')){
    const pool = getFilteredTechInterviewTasks(techInterviewState);
    if(pool.length <= 1){
      techInterviewState.subView = 'path';
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      renderTiTopInstant();
      return;
    }
    const curIdx = pool.findIndex(x => x.taskId === techInterviewState.activeTaskId);
    const nextItem = pool[(curIdx + 1) % pool.length];
    techInterviewState.activeTaskId = nextItem ? nextItem.taskId : pool[0].taskId;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    renderTiTopInstant();
    return;
  }
  const tiStartLessonBtn = e.target.closest('[data-ti-start-lesson]');
  if(tiStartLessonBtn){
    const stId = tiStartLessonBtn.getAttribute('data-ti-start-lesson') || TECH_INTERVIEW_STAGES[0].id;
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === stId) || TECH_INTERVIEW_STAGES[0];
    const explicitStep = tiStartLessonBtn.getAttribute('data-ti-step-idx');
    const explicitTaskId = tiStartLessonBtn.getAttribute('data-ti-task-id');
    const fromSrsQueue = tiStartLessonBtn.getAttribute('data-ti-from-srs') === '1';
    const openAtStep = (stepIdx) => {
      techInterviewState.subView = 'lesson';
      techInterviewState.lessonStageId = stObj.id;
      techInterviewState.lessonStepIdx = Math.max(0, stepIdx);
      techInterviewState.lessonSectionIdx = 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      techInterviewState._fromSrsQueue = fromSrsQueue;
      if(fromSrsQueue){
        const curDue = collectTechTurboSrsDue(techInterviewState);
        techInterviewState._srsStreamTotal = Math.max(1, curDue.due.length);
        techInterviewState._srsDrawerOpen = false;
      } else {
        techInterviewState._srsStreamTotal = 0;
      }
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      render();
    };
    if(explicitTaskId && !isNaN(parseInt(explicitTaskId, 10))){
      const targetTid = parseInt(explicitTaskId, 10);
      const jumpToTask = () => {
        const stepsNow = getTechLessonSteps(stObj);
        const foundIdx = stepsNow.findIndex(s => s.type === 'ide_task' && s.task && Number(s.task.id) === targetTid);
        openAtStep(foundIdx >= 0 ? foundIdx : getTechLessonResumeStepIdx(stObj, techInterviewState));
      };
      const taskReady = (typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID && !!IDE_TASKS_BY_ID[targetTid]);
      if(typeof ensureIdeTasksLoaded === 'function' && (!window.__IDE_TASKS_READY__ || !taskReady)){
        ensureIdeTasksLoaded().then(jumpToTask).catch(jumpToTask);
      } else {
        jumpToTask();
      }
      return;
    }
    const targetStep = (explicitStep !== null && !isNaN(parseInt(explicitStep, 10)))
      ? parseInt(explicitStep, 10)
      : getTechLessonResumeStepIdx(stObj, techInterviewState);
    openAtStep(targetStep);
    return;
  }
  const tiIdeRetryBtn = e.target.closest('[data-ti-ide-retry]');
  if(tiIdeRetryBtn){
    if(typeof playSound === 'function') playSound('tick');
    techInterviewState._ideAutoLoadAttempted = false;
    if(typeof ensureIdeTasksLoaded === 'function'){
      ensureIdeTasksLoaded().then(() => render()).catch(() => render());
    } else {
      render();
    }
    return;
  }
  const tiLessonGotoBtn = e.target.closest('[data-ti-lesson-goto]');
  if(tiLessonGotoBtn){
    const idx = parseInt(tiLessonGotoBtn.getAttribute('data-ti-lesson-goto'), 10);
    const secAttr = tiLessonGotoBtn.getAttribute('data-ti-section-idx');
    const secIdx = secAttr !== null ? parseInt(secAttr, 10) : 0;
    if(!isNaN(idx)){
      techInterviewState.lessonStepIdx = Math.max(0, idx);
      techInterviewState.lessonSectionIdx = (!isNaN(secIdx) && secIdx >= 0) ? secIdx : 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      renderTiTopInstant();
    }
    return;
  }
  const tiNextSectionBtn = e.target.closest('[data-ti-theory-next-section]');
  if(tiNextSectionBtn){
    const nextSec = parseInt(tiNextSectionBtn.getAttribute('data-ti-theory-next-section'), 10);
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if(curStep && curStep.type === 'theory' && !isNaN(nextSec)){
      const prevSec = Math.max(0, Number(techInterviewState.lessonSectionIdx) || 0);
      techInterviewState.readTheorySections = techInterviewState.readTheorySections || {};
      techInterviewState.readTheorySections[`${stObj.id}:${curStep.theoryIdx}:${prevSec}`] = true;
      techInterviewState.lessonSectionIdx = Math.max(0, nextSec);
      techInterviewState.lessonChunkIdx = 0;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      renderTiTopInstant();
    }
    return;
  }
  if(e.target.closest('[data-ti-theory-chunk-more]')){
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const stepIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[stepIdx];
    if(curStep && curStep.type === 'theory'){
      const theorySections = (typeof resolveTechTheoryBeads === 'function')
        ? resolveTechTheoryBeads(curStep)
        : ((typeof resolveTechTheorySteps === 'function')
          ? resolveTechTheorySteps(curStep)
          : splitTechTheoryIntoChunks(curStep.detail).map(ch => ({ title: '', html: formatTechCardRichHTML(ch) })));
      const curSecIdx = Math.min(Math.max(0, Number(techInterviewState.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1));
      const secMeta = (typeof getTechTheorySectionChunks === 'function')
        ? getTechTheorySectionChunks(theorySections[curSecIdx], curStep.title)
        : { title: curStep.title, chunks: [(theorySections[curSecIdx] && theorySections[curSecIdx].html) || ''] };
      const sectionChunks = secMeta.chunks;
      const totalChunks = Math.max(1, sectionChunks.length);
      const nextChunkIdx = Math.min(totalChunks - 1, (Number(techInterviewState.lessonChunkIdx) || 0) + 1);
      techInterviewState.lessonChunkIdx = nextChunkIdx;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');

      const feedEl = document.getElementById('ti-note-feed');
      const ctaBtn = document.getElementById('ti-theory-dock-cta');
      if(feedEl && ctaBtn){
        feedEl.querySelectorAll('.feed-chunk-new').forEach(el => {
          el.classList.remove('feed-chunk-new');
          el.classList.add('feed-chunk-prev');
        });
        const newChunkEl = document.createElement('div');
        newChunkEl.className = 'feed-chunk feed-chunk-new lesson-theory';
        newChunkEl.setAttribute('data-chunk-idx', String(nextChunkIdx));
        newChunkEl.style.overflow = 'visible';
        newChunkEl.innerHTML = sectionChunks[nextChunkIdx] || '';
        feedEl.appendChild(newChunkEl);

        if(nextChunkIdx + 1 >= totalChunks){
          const hasMoreSections = (curSecIdx + 1 < theorySections.length);
          const theorySrsKey = `theory:${stObj.id}:${curStep.theoryIdx}`;
          const theoryEntry = (techInterviewState.srs && techInterviewState.srs[theorySrsKey]) ? techInterviewState.srs[theorySrsKey] : null;
          if(!hasMoreSections && hasTechTheoryErrorTrigger(theoryEntry)){
            ctaBtn.outerHTML = buildTechTheoryReviewDockHTML(theorySrsKey);
          } else if(hasMoreSections){
            ctaBtn.removeAttribute('data-ti-theory-chunk-more');
            ctaBtn.setAttribute('data-ti-theory-next-section', String(curSecIdx + 1));
            const spanEl = ctaBtn.querySelector('span');
            if(spanEl) spanEl.textContent = 'Следующий раздел';
            else ctaBtn.textContent = 'Следующий раздел';
          } else {
            const nextStepObj = steps[stepIdx + 1] || null;
            const nextLabel = (nextStepObj && nextStepObj.type === 'theory')
              ? 'Следующая тема'
              : ((nextStepObj && nextStepObj.type === 'practice') ? 'Завершить этап' : 'Дальше');
            ctaBtn.removeAttribute('data-ti-theory-chunk-more');
            ctaBtn.setAttribute('data-ti-lesson-next', 'true');
            const spanEl = ctaBtn.querySelector('span');
            if(spanEl) spanEl.textContent = nextLabel;
            else ctaBtn.textContent = nextLabel;
          }
        }

        followNoteChunkScroll(newChunkEl);
      } else {
        render();
      }
    }
    return;
  }
  if(e.target.closest('[data-ti-lesson-next]')){
    if(techInterviewState._fromSrsQueue){
      const info = collectTechTurboSrsDue(techInterviewState);
      const curStId = techInterviewState.lessonStageId;
      const curStepIdx = Number(techInterviewState.lessonStepIdx) || 0;
      const alt = info.due.find(x => !(x.stageId === curStId && x.stepIdx === curStepIdx)) || null;
      if(alt){
        techInterviewState.lessonStageId = alt.stageId;
        techInterviewState.lessonStepIdx = Math.max(0, alt.stepIdx);
        techInterviewState.lessonSectionIdx = 0;
        techInterviewState.lessonChunkIdx = 0;
        techInterviewState.cardFlipped = false;
        saveTechInterviewState(techInterviewState);
        if(typeof playSound === 'function') playSound('tick');
        renderTiTopInstant();
        return;
      }
      advanceTechSrsStream(techInterviewState);
      return;
    }
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    renderTiTopInstant();
    return;
  }
  const tiIdeRunBtn = e.target.closest('[data-ti-ide-run]');
  if(tiIdeRunBtn){
    const tid = parseInt(tiIdeRunBtn.getAttribute('data-ti-ide-run'), 10);
    const tObj = (typeof IDE_TASKS_BY_ID !== 'undefined') ? IDE_TASKS_BY_ID[tid] : null;
    if(tObj){
      const ed = document.getElementById('ti-ide-editor');
      const code = (ed && typeof ed.value === 'string') ? ed.value : (tObj.initialCode || '');
      if(typeof saveIdeDraft === 'function') saveIdeDraft(tid, code);
      const isSameTask = (techInterviewState._ideRunTaskId === tid);
      if(!isSameTask){
        techInterviewState._ideFailedAttempts = 0;
        techInterviewState._ideHintLevel = 0;
      }
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = 'running';
      techInterviewState._ideRunOutput = '';
      techInterviewState._ideDrawerTab = 'tests';
      techInterviewState._ideConsoleCollapsed = false;
      rerenderTiPreservingScroll();
      const res = await runIdeTaskVerification(tObj, code);
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = res.passed ? 'pass' : 'fail';
      techInterviewState._ideRunOutput = res.output || '';
      let fbStageId = '';
      let fbTheoryIdx = -1;
      if(techInterviewState.subView === 'tasks'){
        const taskMetaNow = getAllTechInterviewTasksMeta().find(x => x.taskId === tid) || null;
        fbStageId = taskMetaNow ? taskMetaNow.stageId : '';
        fbTheoryIdx = taskMetaNow ? taskMetaNow.theoryIdx : -1;
      } else {
        const stObjNow = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || null;
        const stepsNow = stObjNow ? getTechLessonSteps(stObjNow) : [];
        const curStepNow = stepsNow[Math.max(0, Math.min(stepsNow.length - 1, Number(techInterviewState.lessonStepIdx) || 0))] || null;
        fbStageId = (curStepNow && curStepNow.stageId) || (stObjNow && stObjNow.id) || '';
        fbTheoryIdx = (curStepNow && typeof curStepNow.theoryIdx === 'number') ? curStepNow.theoryIdx : -1;
      }
      if(res.passed){
        if(typeof recordTaskSrsReview === 'function'){
          recordTaskSrsReview(tid, { failedAttempts: techInterviewState._ideFailedAttempts || 0, usedHelp: false });
        }
        techInterviewState._ideFailedAttempts = 0;
        if(typeof setIdeTaskSolved === 'function') setIdeTaskSolved(tid, code);
        if(typeof awardXp === 'function') awardXp(25);
        if(typeof saveState === 'function') saveState(state);
        if(typeof playSound === 'function') playSound('success');
        if(typeof renderNav === 'function') renderNav();
      } else {
        techInterviewState._ideFailedAttempts = (techInterviewState._ideFailedAttempts || 0) + 1;
        if(typeof playSound === 'function') playSound('error');
      }
      rerenderTiPreservingScroll();
    }
    return;
  }
  const tiIdeResetBtn = e.target.closest('[data-ti-ide-reset]');
  if(tiIdeResetBtn){
    const tid = parseInt(tiIdeResetBtn.getAttribute('data-ti-ide-reset'), 10);
    const tObj = (typeof IDE_TASKS_BY_ID !== 'undefined') ? IDE_TASKS_BY_ID[tid] : null;
    if(tObj){
      if(typeof saveIdeDraft === 'function') saveIdeDraft(tid, tObj.initialCode || '');
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideRunStatus = null;
      techInterviewState._ideRunOutput = '';
      rerenderTiPreservingScroll();
    }
    return;
  }
  const tiDrawerTabBtn = e.target.closest('[data-ti-drawer-tab]');
  if(tiDrawerTabBtn){
    const nextTab = tiDrawerTabBtn.getAttribute('data-ti-drawer-tab') || 'tests';
    const curTab = techInterviewState._ideDrawerTab || 'tests';
    const curCol = (techInterviewState._ideConsoleCollapsed === undefined || techInterviewState._ideConsoleCollapsed === null)
      ? !techInterviewState._ideRunStatus
      : !!techInterviewState._ideConsoleCollapsed;
    if(!curCol && curTab === nextTab){
      techInterviewState._ideConsoleCollapsed = true;
    } else {
      techInterviewState._ideDrawerTab = nextTab;
      techInterviewState._ideConsoleCollapsed = false;
    }
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiConsoleToggleBtn = e.target.closest('[data-ti-console-toggle]');
  if(tiConsoleToggleBtn){
    const curCol = (techInterviewState._ideConsoleCollapsed === undefined || techInterviewState._ideConsoleCollapsed === null)
      ? !techInterviewState._ideRunStatus
      : !!techInterviewState._ideConsoleCollapsed;
    techInterviewState._ideConsoleCollapsed = !curCol;
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiIdeHintBtn = e.target.closest('[data-ti-ide-hint]');
  if(tiIdeHintBtn){
    const tid = parseInt(tiIdeHintBtn.getAttribute('data-ti-ide-hint'), 10);
    if(techInterviewState._ideRunTaskId !== tid){
      techInterviewState._ideRunTaskId = tid;
      techInterviewState._ideHintLevel = 1;
    } else {
      techInterviewState._ideHintLevel = (techInterviewState._ideHintLevel || 0) + 1;
    }
    rerenderTiPreservingScroll();
    return;
  }
  const tiJumpDueBtn = e.target.closest('[data-ti-jump-due]');
  if(tiJumpDueBtn){
    const raw = String(tiJumpDueBtn.getAttribute('data-ti-jump-due') || '');
    const parts = raw.split(':');
    const stId = parts[0] || '';
    const stepIdx = Math.max(0, parseInt(parts[1] || '0', 10) || 0);
    if(stId){
      techInterviewState.activeMode = 'tech';
      techInterviewState.subView = 'lesson';
      techInterviewState.lessonStageId = stId;
      techInterviewState.lessonStepIdx = stepIdx;
      techInterviewState.lessonSectionIdx = 0;
      techInterviewState.lessonChunkIdx = 0;
      techInterviewState.cardFlipped = false;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      if(location.hash !== '#/mock/tech'){
        location.hash = '#/mock/tech';
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        renderTiTopInstant();
      }
    }
    return;
  }
  const tiTheoryReviewBtn = e.target.closest('[data-ti-theory-review]');
  if(tiTheoryReviewBtn){
    const action = tiTheoryReviewBtn.getAttribute('data-ti-theory-review') || 'done';
    const theoryKey = tiTheoryReviewBtn.getAttribute('data-ti-theory-key') || '';
    resolveTechTheorySrsReview(techInterviewState, theoryKey, action);
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    if(techInterviewState._fromSrsQueue){
      if(typeof playSound === 'function') playSound(action === 'done' ? 'success' : 'tick');
      advanceTechSrsStream(techInterviewState);
      return;
    }
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound(action === 'done' ? 'success' : 'tick');
    renderTiTopInstant();
    return;
  }
  const tiSrsRateBtn = e.target.closest('[data-ti-srs-rate]');
  if(tiSrsRateBtn){
    if(tiSrsRateBtn.disabled) return;
    const parentGrid = tiSrsRateBtn.closest('.ti-srs-rate-grid');
    if(parentGrid){
      parentGrid.querySelectorAll('.ti-srs-rate-btn').forEach(b => { b.disabled = true; });
    }
    const grade = tiSrsRateBtn.getAttribute('data-ti-srs-rate') || 'good';
    const itemKey = tiSrsRateBtn.getAttribute('data-ti-srs-key') || '';
    const itemType = tiSrsRateBtn.getAttribute('data-ti-srs-type') || '';
    const cardId = tiSrsRateBtn.getAttribute('data-card-id') || '';
    const taskId = tiSrsRateBtn.getAttribute('data-task-id') || '';
    const entry = recordTechTurboSrs(techInterviewState, itemKey, grade, itemType);
    if(entry && entry._locked){
      if(typeof showToast === 'function'){
        const remText = formatTiTurboInterval(Math.max(60000, Number(entry.nextDue) - Date.now()));
        showToast(`Оценка уже выставлена · повтор через ${remText}`, 'info');
      }
      render();
      return;
    }
    const inFreeTasks = (techInterviewState.subView === 'tasks');
    let fbStageId = '';
    let fbTheoryIdx = -1;
    let stObj = null;
    let steps = [];
    let curIdx = 0;
    if(inFreeTasks && taskId){
      const taskMeta = getAllTechInterviewTasksMeta().find(x => x.taskId === Number(taskId)) || null;
      fbStageId = taskMeta ? taskMeta.stageId : '';
      fbTheoryIdx = taskMeta ? taskMeta.theoryIdx : -1;
    } else {
      stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
      steps = getTechLessonSteps(stObj);
      curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
      const curStep = steps[curIdx] || null;
      fbStageId = (curStep && curStep.stageId) || (stObj && stObj.id) || '';
      fbTheoryIdx = (curStep && typeof curStep.theoryIdx === 'number') ? curStep.theoryIdx : -1;
    }
    let theorySync = null;
    if(itemType === 'card' && cardId){
      techInterviewState.knownCards = techInterviewState.knownCards || {};
      techInterviewState.knownCards[cardId] = (grade !== 'again');
      theorySync = syncTechTheorySrsFromCardRating(techInterviewState, cardId, grade, fbStageId, fbTheoryIdx);
    } else if(itemType === 'task' && taskId){
      theorySync = syncTechTheorySrsFromTaskEvent(techInterviewState, taskId, grade, fbStageId, fbTheoryIdx);
    }
    if(typeof showToast === 'function' && entry){
      const ivText = formatTiTurboInterval(entry.intervalMs);
      const extraNote = (theorySync && theorySync.newlyTriggered) ? ' · Конспект добавлен на разбор' : '';
      showToast(`Турбо SRS: повтор через ${ivText}${extraNote}`, grade === 'again' ? 'info' : 'success');
    }
    if(typeof playSound === 'function') playSound((grade === 'good' || grade === 'easy') ? 'success' : 'tick');
    if(inFreeTasks){
      const pool = getFilteredTechInterviewTasks(techInterviewState);
      if(pool.length > 1){
        const pos = pool.findIndex(x => x.taskId === Number(taskId));
        const nextTask = pool[(pos + 1) % pool.length];
        if(nextTask) techInterviewState.activeTaskId = nextTask.taskId;
      }
      saveTechInterviewState(techInterviewState);
      renderTiTopInstant();
      return;
    }
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    if(techInterviewState._fromSrsQueue){
      advanceTechSrsStream(techInterviewState);
      return;
    }
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.lessonSectionIdx = 0;
    techInterviewState.lessonChunkIdx = 0;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    renderTiTopInstant();
    return;
  }
  const tiLessonRateBtn = e.target.closest('[data-ti-lesson-rate]');
  if(tiLessonRateBtn){
    const rate = tiLessonRateBtn.getAttribute('data-ti-lesson-rate');
    const cardId = tiLessonRateBtn.getAttribute('data-card-id');
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === techInterviewState.lessonStageId) || TECH_INTERVIEW_STAGES[0];
    const steps = getTechLessonSteps(stObj);
    const curIdx = Math.max(0, Math.min(steps.length - 1, Number(techInterviewState.lessonStepIdx) || 0));
    const curStep = steps[curIdx] || null;
    if(cardId){
      const isKnow = (rate === 'know');
      techInterviewState.knownCards = techInterviewState.knownCards || {};
      techInterviewState.knownCards[cardId] = isKnow;
      recordTechTurboSrs(techInterviewState, `card:${cardId}`, isKnow ? 'good' : 'again', 'card');
      syncTechTheorySrsFromCardRating(
        techInterviewState,
        cardId,
        isKnow ? 'good' : 'again',
        (curStep && curStep.stageId) || (stObj && stObj.id) || '',
        (curStep && typeof curStep.theoryIdx === 'number') ? curStep.theoryIdx : -1
      );
    }
    const nextIdx = Math.min(steps.length - 1, curIdx + 1);
    syncTechLessonProgressOnAdvance(techInterviewState, stObj, steps, curIdx, nextIdx);
    techInterviewState.lessonStepIdx = nextIdx;
    techInterviewState.cardFlipped = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound(rate === 'know' ? 'success' : 'tick');
    render();
    return;
  }
  const tiOpenNoteBtn = e.target.closest('[data-ti-open-note]');
  if(tiOpenNoteBtn){
    const stId = tiOpenNoteBtn.getAttribute('data-ti-open-note');
    techInterviewState.subView = 'notes';
    if(stId) techInterviewState.noteStageId = stId;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  const tiNoteStepBtn = e.target.closest('[data-ti-note-step-idx]');
  if(tiNoteStepBtn){
    const idx = parseInt(tiNoteStepBtn.getAttribute('data-ti-note-step-idx'), 10);
    if(!isNaN(idx) && TECH_INTERVIEW_STAGES[idx]){
      techInterviewState.subView = 'notes';
      techInterviewState.noteStageId = TECH_INTERVIEW_STAGES[idx].id;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      render();
    }
    return;
  }
  if(e.target.closest('[data-ti-prev-note]')){
    const curIdx = TECH_INTERVIEW_STAGES.findIndex(st => st.id === techInterviewState.noteStageId);
    if(curIdx > 0){
      techInterviewState.noteStageId = TECH_INTERVIEW_STAGES[curIdx - 1].id;
      saveTechInterviewState(techInterviewState);
      if(typeof playSound === 'function') playSound('tick');
      render();
    }
    return;
  }
  const tiToggleNoteDoneBtn = e.target.closest('[data-ti-toggle-note-done]');
  if(tiToggleNoteDoneBtn){
    const stId = tiToggleNoteDoneBtn.getAttribute('data-ti-toggle-note-done');
    techInterviewState.readNotes = techInterviewState.readNotes || {};
    techInterviewState.readNotes[stId] = !techInterviewState.readNotes[stId];
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound(techInterviewState.readNotes[stId] ? 'success' : 'tick');
    render();
    return;
  }
  const tiToggleDoneBtn = e.target.closest('[data-ti-toggle-stage-done]');
  if(tiToggleDoneBtn){
    const stId = tiToggleDoneBtn.getAttribute('data-ti-toggle-stage-done');
    techInterviewState.completedStages = techInterviewState.completedStages || {};
    techInterviewState.completedStages[stId] = !techInterviewState.completedStages[stId];
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound(techInterviewState.completedStages[stId] ? 'success' : 'tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiOpenStageCardsBtn = e.target.closest('[data-ti-open-stage-cards]');
  if(tiOpenStageCardsBtn){
    const stId = tiOpenStageCardsBtn.getAttribute('data-ti-open-stage-cards') || 'all';
    const rawCardIdx = tiOpenStageCardsBtn.getAttribute('data-ti-card-idx');
    const hasCardIdx = rawCardIdx !== null && rawCardIdx !== '' && !isNaN(Number(rawCardIdx));
    techInterviewState.subView = 'cards';
    techInterviewState.selectedStageId = stId;
    if(hasCardIdx && stId !== 'all'){
      const stageCards = getTechStageCards(stId);
      const targetIdx = Math.max(0, Math.min(stageCards.length - 1, Number(rawCardIdx)));
      techInterviewState.cardOrder = stageCards.map(c => c.id);
      techInterviewState.cardIndex = targetIdx;
    } else {
      techInterviewState.cardOrder = null;
      techInterviewState.cardIndex = 0;
    }
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  if(e.target.closest('[data-ti-toggle-hide-path]')){
    techInterviewState.hidePathKnown = !techInterviewState.hidePathKnown;
    techInterviewState.cardOrder = null;
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  if(e.target.closest('[data-ti-toggle-filters]')){
    techInterviewState._filtersOpen = !techInterviewState._filtersOpen;
    if(typeof playSound === 'function') playSound('tick');
    rerenderTiPreservingScroll();
    return;
  }
  const tiFilterBtn = e.target.closest('[data-ti-filter]');
  if(tiFilterBtn){
    const prevScrollEl = document.querySelector('.ti-filter-scroll');
    const savedScrollLeft = prevScrollEl ? prevScrollEl.scrollLeft : 0;
    const targetStageId = tiFilterBtn.getAttribute('data-ti-filter') || 'all';
    techInterviewState.selectedStageId = targetStageId;
    techInterviewState.cardOrder = null;
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    const nextScrollEl = document.querySelector('.ti-filter-scroll');
    if(nextScrollEl){
      nextScrollEl.scrollLeft = savedScrollLeft;
      const activeChip = nextScrollEl.querySelector(`[data-ti-filter="${targetStageId}"]`);
      if(activeChip && typeof activeChip.scrollIntoView === 'function'){
        try { activeChip.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch(_e){}
      }
    }
    return;
  }
  if(e.target.closest('[data-ti-flip]')){
    techInterviewState.cardFlipped = !techInterviewState.cardFlipped;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('flip');
    if(!patchTiCardFlipInPlace(techInterviewState.cardFlipped)){
      rerenderTiPreservingScroll();
    }
    return;
  }
  if(e.target.closest('[data-ti-prev]')){
    if(techInterviewState.cardIndex > 0) techInterviewState.cardIndex--;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    return;
  }
  if(e.target.closest('[data-ti-next]')){
    const pool = (typeof getTechInterviewPoolCards === 'function') ? getTechInterviewPoolCards(false) : TECH_INTERVIEW_CARDS;
    if(techInterviewState.cardIndex < pool.length - 1) techInterviewState.cardIndex++;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    render();
    return;
  }
  const tiGotoCardBtn = e.target.closest('[data-ti-goto-card]');
  if(tiGotoCardBtn){
    techInterviewState.cardIndex = parseInt(tiGotoCardBtn.getAttribute('data-ti-goto-card'), 10) || 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  if(e.target.closest('[data-ti-restart-cards]') || e.target.closest('[data-ti-shuffle-cards]')){
    if(typeof getTechInterviewPoolCards === 'function') getTechInterviewPoolCards(true);
    techInterviewState.cardIndex = 0;
    techInterviewState.cardFlipped = false;
    techInterviewState.sprintFinished = false;
    saveTechInterviewState(techInterviewState);
    if(typeof playSound === 'function') playSound('tick');
    render();
    return;
  }
  const tiRateBtn = e.target.closest('[data-ti-rate]');
  if(tiRateBtn){
    const cardId = tiRateBtn.getAttribute('data-card-id');
    const rateKind = tiRateBtn.getAttribute('data-ti-rate');
    const isKnown = (rateKind === 'know');
    techInterviewState.knownCards = techInterviewState.knownCards || {};
    techInterviewState.cardRatings = techInterviewState.cardRatings || {};
    techInterviewState.knownCards[cardId] = isKnown;
    techInterviewState.cardRatings[cardId] = isKnown ? 3 : 1;
    if(cardId){
      recordTechTurboSrs(techInterviewState, `card:${cardId}`, isKnown ? 'good' : 'again', 'card');
      const syncRes = syncTechTheorySrsFromCardRating(techInterviewState, cardId, isKnown ? 'good' : 'again');
      if(syncRes && syncRes.newlyTriggered && typeof showToast === 'function'){
        showToast('Конспект по этой теме добавлен в SRS на разбор ошибок', 'info');
      }
    }
    if(isKnown && typeof propagateInterviewKnownToPath === 'function'){
      const tiCard = (typeof TECH_INTERVIEW_CARDS !== 'undefined') ? TECH_INTERVIEW_CARDS.find(c => c.id === cardId) : null;
      if(tiCard) propagateInterviewKnownToPath(tiCard);
    }
    if(typeof addXp === 'function') addXp(isKnown ? 10 : 2);
    if(typeof playSound === 'function') playSound('rate', isKnown ? 3 : 1);
    const pool = (typeof getTechInterviewPoolCards === 'function') ? getTechInterviewPoolCards(false) : TECH_INTERVIEW_CARDS;
    if(techInterviewState.cardIndex >= pool.length - 1){
      techInterviewState.sprintFinished = true;
      if(typeof playSound === 'function') playSound('success');
    } else {
      techInterviewState.cardIndex++;
      techInterviewState.cardFlipped = false;
    }
    saveTechInterviewState(techInterviewState);
    render();
    return;
  }
  if(e.target.closest('[data-open-events-modal]')){
    const modalEl = ensureEventsModal();
    modalEl.innerHTML = renderEventsModalHTML();
    modalEl.style.display = 'flex';
    return;
  }
  if(e.target.closest('[data-close-events-modal]')){
    const modalEl = ensureEventsModal();
    modalEl.style.display = 'none';
    return;
  }
  const setActEv = e.target.closest('[data-set-active-event]');
  if(setActEv){
    const evId = setActEv.getAttribute('data-set-active-event');
    const events = ensureScheduledEventsState();
    events.forEach(x => { x.active = (x.id === evId); });
    saveState(state);
    const modalEl = ensureEventsModal();
    modalEl.innerHTML = renderEventsModalHTML();
    render();
    return;
  }
  const compEv = e.target.closest('[data-complete-event]');
  if(compEv){
    const evId = compEv.getAttribute('data-complete-event');
    const events = ensureScheduledEventsState();
    const target = events.find(x => x.id === evId);
    if(target) { target.completed = true; target.active = false; }
    saveState(state);
    const modalEl = ensureEventsModal();
    modalEl.innerHTML = renderEventsModalHTML();
    render();
    return;
  }
  const delEv = e.target.closest('[data-delete-event]');
  if(delEv){
    const evId = delEv.getAttribute('data-delete-event');
    state.scheduledEvents = (state.scheduledEvents || []).filter(x => x.id !== evId);
    saveState(state);
    const modalEl = ensureEventsModal();
    modalEl.innerHTML = renderEventsModalHTML();
    render();
    return;
  }
  if(e.target.closest('[data-add-event]')){
    const typeEl = document.getElementById('new-ev-type');
    const compEl = document.getElementById('new-ev-company');
    const titleEl = document.getElementById('new-ev-title');
    const presetEl = document.getElementById('new-ev-time-preset');
    const hours = parseInt(presetEl ? presetEl.value : '48', 10) || 48;
    const newEv = {
      id: 'ev-' + Date.now(),
      title: (titleEl && titleEl.value) ? titleEl.value.trim() : 'HR-скрининг',
      company: (compEl && compEl.value) ? compEl.value.trim() : 'IT-компания',
      type: (typeEl && typeEl.value) ? typeEl.value : 'hr',
      date: Date.now() + hours * 3600 * 1000,
      active: true,
      completed: false
    };
    const events = ensureScheduledEventsState();
    events.forEach(x => { x.active = false; });
    events.unshift(newEv);
    saveState(state);
    const modalEl = ensureEventsModal();
    modalEl.style.display = 'none';
    render();
    return;
  }
  const hrLvlBtn = e.target.closest('[data-hr-lvl]');
  if(hrLvlBtn){
    mockInterviewState._hrSalaryTouched = true;
    mockInterviewState.hrOfferLvl = hrLvlBtn.getAttribute('data-hr-lvl');
    if(mockInterviewState.hrOfferLvl === 'junior') mockInterviewState.hrOfferSalary = 75000;
    else if(mockInterviewState.hrOfferLvl === 'junior_plus') mockInterviewState.hrOfferSalary = 95000;
    else if(mockInterviewState.hrOfferLvl === 'middle') mockInterviewState.hrOfferSalary = 125000;
    render();
    return;
  }
  if(e.target.closest('[data-hr-filter-pitch]')){
    mockInterviewState.hrSubTab = 'terms';
    mockInterviewState.hrTermFilter = 'pitch';
    mockInterviewState.hrTermIndex = 0;
    mockInterviewState.hrTermFlipped = false;
    render();
    return;
  }
  if(e.target.closest('[data-auth-action="toggle"]')){
    handleAuthToggleAction();
    return;
  }
  const personaBtn = e.target.closest('[data-hr-pitch-persona]');
  if(personaBtn){
    const pType = personaBtn.getAttribute('data-hr-pitch-persona');
    const ed = document.getElementById('hr-pitch-editor');
    const newText = getHrPitchTemplate(pType === 'masc');
    mockInterviewState.hrPitchText = newText;
    state.hrPitchText = newText;
    saveState(state);
    if(ed) ed.value = newText;
    const statsEl = document.getElementById('hr-pitch-stats');
    if(statsEl){
      const wc = newText.trim().split(/\s+/).length;
      const sec = Math.round((wc / 120) * 60);
      statsEl.innerHTML = `<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`;
    }
    render();
    return;
  }
  if(e.target.closest('[data-copy-salary-phrase]')){
    const salary = getHrOfferSalary();
    const phrase = getHrOfferSalaryPhrase(salary);
    navigator.clipboard.writeText(phrase).then(() => {
      const btn = e.target.closest('[data-copy-salary-phrase]');
      if(btn){
        const oldText = btn.textContent;
        btn.textContent = '✓ Скопировано в буфер!';
        setTimeout(() => { btn.textContent = oldText; }, 2000);
      }
    }).catch(() => {});
    return;
  }
  if(e.target.closest('[data-paste-pitch-template]')){
    const tpl = getHrPitchTemplate(false);
    mockInterviewState.hrPitchText = tpl;
    state.hrPitchText = tpl;
    saveState(state);
    const ed = document.getElementById('hr-pitch-editor');
    if(ed) ed.value = tpl;
    render();
    return;
  }

  const mTab = e.target.closest('[data-mock-tab]');

  if(mTab){

    syncActiveEditorDrafts();

    mockInterviewState.tab = mTab.getAttribute('data-mock-tab');

    render();

    return;

  }

  if(e.target.closest('[data-mock-timer-toggle]')){ toggleMockTimer(); return; }

  if(e.target.closest('[data-mock-timer-reset]')){ resetMockTimer(); return; }

  if(e.target.closest('[data-star-pitch-toggle]')){ toggleStarPitchTimer(); return; }

  if(e.target.closest('[data-star-pitch-reset]')){ resetStarPitchTimer(); return; }

  if(e.target.closest('[data-mock-random-task]')){

    const pool = getMockCandidateTasks();

    const rTask = pool[Math.floor(Math.random() * pool.length)] || IDE_TASKS[0];

    mockInterviewState.taskId = rTask.id;

    mockInterviewState.codeDraft = getIdeDraft(rTask.id, rTask.initialCode);

    const ed = document.getElementById('mock-code-editor');

    if(ed) ed.value = mockInterviewState.codeDraft;

    mockInterviewState.hintLevel = 0;

    mockInterviewState.runStatus = null;

    mockInterviewState.runOutput = '';

    render();

    return;

  }

  if(e.target.closest('[data-mock-hint]')){

    const ed = document.getElementById('mock-code-editor');

    if(ed && ed.value) mockInterviewState.codeDraft = ed.value;

    mockInterviewState.hintLevel = Math.min(4, mockInterviewState.hintLevel + 1);

    render();

    return;

  }

  const mReset = e.target.closest('[data-mock-reset]');

  if(mReset){

    const tid = parseInt(mReset.getAttribute('data-mock-reset'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if(tObj){

      mockInterviewState.codeDraft = tObj.initialCode;

      saveIdeDraft(tid, tObj.initialCode);

      const ed = document.getElementById('mock-code-editor');

      if(ed) ed.value = tObj.initialCode;

      mockInterviewState.hintLevel = 0;

      mockInterviewState.runStatus = null;

      render();

    }

    return;

  }

  const mockDrawerTabBtn = e.target.closest('[data-mock-drawer-tab]');
  if(mockDrawerTabBtn){
    mockInterviewState.liveDrawerTab = mockDrawerTabBtn.getAttribute('data-mock-drawer-tab') || 'tests';
    mockInterviewState.liveDrawerCollapsed = false;
    render();
    return;
  }
  const mockDrawerTogBtn = e.target.closest('[data-mock-drawer-toggle]');
  if(mockDrawerTogBtn){
    const curCol = (mockInterviewState.liveDrawerCollapsed === undefined || mockInterviewState.liveDrawerCollapsed === null)
      ? !mockInterviewState.runStatus
      : !!mockInterviewState.liveDrawerCollapsed;
    mockInterviewState.liveDrawerCollapsed = !curCol;
    render();
    return;
  }

  const mRun = e.target.closest('[data-mock-run]');

  if(mRun){

    const tid = parseInt(mRun.getAttribute('data-mock-run'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('mock-code-editor');

    const code = (ed && ed.value) ? ed.value : mockInterviewState.codeDraft;

    mockInterviewState.codeDraft = code;

    saveIdeDraft(tid, code);

    mockInterviewState.runStatus = 'running';
    mockInterviewState.liveDrawerTab = 'tests';
    mockInterviewState.liveDrawerCollapsed = false;

    render();

    const res = await runIdeTaskVerification(tObj, code);

    mockInterviewState.runStatus = res.passed ? 'pass' : 'fail';

    mockInterviewState.runOutput = res.output;

    if(res.passed){

      mockInterviewState.hintLevel = 0; // Scaffold Fading

      if(typeof recordTaskSrsReview === 'function'){
        recordTaskSrsReview(tid, { failedAttempts: 0, usedHelp: false });
      }

      setIdeTaskSolved(tid, code);

      state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;

      awardXp(40);

      saveState(state);

      if(typeof renderNav === 'function') renderNav();

    }

    render();

    return;

  }

  const stScen = e.target.closest('[data-star-scenario]');

  if(stScen){

    syncActiveEditorDrafts();

    const prevId = mockInterviewState.starScenarioId;

    if(prevId){

      const prevStar = {

        s: mockInterviewState.starS,

        t: mockInterviewState.starT,

        a: mockInterviewState.starA,

        r: mockInterviewState.starR

      };

      mockInterviewState.starDraftsByScenario[prevId] = prevStar;

      state.starDrafts[prevId] = prevStar;

    }

    const nextId = stScen.getAttribute('data-star-scenario');

    mockInterviewState.starScenarioId = nextId;

    const saved = mockInterviewState.starDraftsByScenario[nextId] || state.starDrafts[nextId] || { s: '', t: '', a: '', r: '' };

    mockInterviewState.starS = saved.s;

    mockInterviewState.starT = saved.t;

    mockInterviewState.starA = saved.a;

    mockInterviewState.starR = saved.r;

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if(sEl) sEl.value = saved.s;

    if(tEl) tEl.value = saved.t;

    if(aEl) aEl.value = saved.a;

    if(rEl) rEl.value = saved.r;

    mockInterviewState.starEval = null;

    saveState(state);

    render();

    return;

  }

  if(e.target.closest('[data-star-fill-demo]')){

    const curScen = STAR_SCENARIOS.find(x => x.id === mockInterviewState.starScenarioId) || STAR_SCENARIOS[0];

    const demo = curScen.demo || STAR_SCENARIOS[0].demo;

    mockInterviewState.starS = demo.s;

    mockInterviewState.starT = demo.t;

    mockInterviewState.starA = demo.a;

    mockInterviewState.starR = demo.r;

    const demoStar = { s: demo.s, t: demo.t, a: demo.a, r: demo.r };

    mockInterviewState.starDraftsByScenario[curScen.id] = demoStar;

    state.starDrafts[curScen.id] = demoStar;

    saveState(state);

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if(sEl) sEl.value = demo.s;

    if(tEl) tEl.value = demo.t;

    if(aEl) aEl.value = demo.a;

    if(rEl) rEl.value = demo.r;

    mockInterviewState.starEval = evaluateStarResponse(mockInterviewState.starS, mockInterviewState.starT, mockInterviewState.starA, mockInterviewState.starR);

    render();

    return;

  }

  if(e.target.closest('[data-star-evaluate]')){

    const sEl = document.getElementById('star-s-input');

    const tEl = document.getElementById('star-t-input');

    const aEl = document.getElementById('star-a-input');

    const rEl = document.getElementById('star-r-input');

    if(sEl && sEl.value) mockInterviewState.starS = sEl.value;

    if(tEl && tEl.value) mockInterviewState.starT = tEl.value;

    if(aEl && aEl.value) mockInterviewState.starA = aEl.value;

    if(rEl && rEl.value) mockInterviewState.starR = rEl.value;

    if(mockInterviewState.starScenarioId){

      const curStar = { s: mockInterviewState.starS, t: mockInterviewState.starT, a: mockInterviewState.starA, r: mockInterviewState.starR };

      mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;

      state.starDrafts[mockInterviewState.starScenarioId] = curStar;

    }

    const ev = evaluateStarResponse(mockInterviewState.starS, mockInterviewState.starT, mockInterviewState.starA, mockInterviewState.starR);

    mockInterviewState.starEval = ev;

    if(ev.passed){

      state.mockCompletedCount = (state.mockCompletedCount || 0) + 1;

      awardXp(30);

    }

    saveState(state);

    render();

    return;

  }

  // Unit Test start modal actions («Готовы начать тест?»)

  if(e.target.closest('[data-ut-start]') && unitTestState){

    unitTestState.started = true;

    render();

    return;

  }

  if(e.target.closest('[data-ut-always-skip]')){

    ensureExtendedState();

    state.utSkipStartModal = true;

    saveState(state);

    if(unitTestState) unitTestState.started = true;

    render();

    return;

  }

  if(e.target.closest('[data-ut-toggle-explain]')){

    ensureExtendedState();

    state.utShowExplanations = !state.utShowExplanations;

    saveState(state);

    if(typeof isSettingsModalOpen !== 'undefined' && isSettingsModalOpen) openSettingsModal();

    render();

    return;

  }

  if(e.target.closest('[data-ut-toggle-skipmodal]')){

    ensureExtendedState();

    state.utSkipStartModal = !state.utSkipStartModal;

    saveState(state);

    if(typeof isSettingsModalOpen !== 'undefined' && isSettingsModalOpen) openSettingsModal();

    render();

    return;

  }

  // Unit Test actions (двухфазный выбор: подумать -> подтвердить)

  const utAns = e.target.closest('[data-ut-ans]');

  if(utAns && unitTestState && !unitTestState.revealed){

    unitTestState.pending = parseInt(utAns.getAttribute('data-ut-ans'), 10);

    render();

    return;

  }

  if(e.target.closest('[data-ut-confirm]') && unitTestState && typeof unitTestState.pending === 'number'){

    unitTestState.answers[unitTestState.idx] = unitTestState.pending;

    unitTestState.revealed = true;

    saveUnitTestDraftState();

    render();

    return;

  }

  if(e.target.closest('[data-ut-prev]') && unitTestState && unitTestState.idx > 0){

    unitTestState.idx--;

    unitTestState.revealed = (unitTestState.answers[unitTestState.idx] !== undefined);

    saveUnitTestDraftState();

    render();

    return;

  }

  if(e.target.closest('[data-ut-next]') && unitTestState){

    const tr = getTrackForUnit(unitTestState.unitId, unitTestState.trackKey);

    const isCourse = unitTestState.unitId === 'course';

    let qLen = 0;

    let questions = [];

    if(isCourse){

      Object.values(tr.data.unitTests).forEach(ut => { questions = questions.concat(ut.questions.slice(0,2)); });

      qLen = questions.length;

    } else {

      questions = (ALL_UNIT_TESTS_COMBINED[unitTestState.unitId] || tr.data.unitTests[unitTestState.unitId] || PY_MASTERY.unitTests['1.1']).questions;

      qLen = questions.length;

    }

    if(unitTestState.idx + 1 < qLen){

      unitTestState.idx++;

      unitTestState.revealed = false;

      saveUnitTestDraftState();

    } else {

      unitTestState.finished = true;

      const score = questions.filter((q, i) => unitTestState.answers[i] === q.correct).length;

      if(score / qLen >= 0.75){

        awardXp(50);

        if(isCourse){

          tr.data.units.forEach(u => {

            if(!state.passedUnitTests.includes(u.id)) state.passedUnitTests.push(u.id);

          });

        } else {

          if(!state.passedUnitTests.includes(unitTestState.unitId)) state.passedUnitTests.push(unitTestState.unitId);

        }

        saveState(state);

      }

      saveUnitTestDraftState();

    }

    render();

    return;

  }

  const utRest = e.target.closest('[data-ut-restart]');

  if(utRest){

    const uid = utRest.getAttribute('data-ut-restart');

    const tKey = (unitTestState && unitTestState.trackKey) || 'python';

    unitTestState = { stateKey: tKey + ':' + uid, unitId: uid, trackKey: tKey, idx: 0, answers: [], revealed: false, finished: false };

    saveUnitTestDraftState();

    render();

    return;

  }

  // Global Flashcards Hub actions

  const hGotoCard = e.target.closest('[data-hub-goto-card]');

  if(hGotoCard){

    const targetCard = parseInt(hGotoCard.getAttribute('data-hub-goto-card'), 10) || 0;
    cardsHubState.cardIdx = targetCard;
    cardsHubState.inRescueStep = false;
    cardsHubState.nextMainCardIdx = null;
    cardsHubState.sprintStep = targetCard % 15;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(false)){
      return;
    }

    render();

    return;

  }

  const hGotoDue = e.target.closest('[data-hub-goto-due]');

  if(hGotoDue){

    const targetDue = parseInt(hGotoDue.getAttribute('data-hub-goto-due'), 10) || 0;
    if(targetDue < 0) return;
    cardsHubState.duePos = targetDue;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(true)){
      return;
    }

    render();

    return;

  }

  const exitDueBtn = e.target.closest('[data-hub-exit-due]');

  if(exitDueBtn){

    cardsHubState.dueMode = false;

    cardsHubState.completed = false;

    cardsHubState.dueQueue = [];

    cardsHubState.duePos = 0;

    cardsHubState.reviewedDueIndices = {};

    cardsHubState.reviewedCardIndices = {};

    cardsHubState.sprintStartPos = 0;

    cardsHubState.flipped = false;

    saveCardsHubPosState();

    render();

    return;

  }

  if(e.target.closest('[data-hub-prev]')){

    if(cardsHubState.flipped){

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))){
        return;
      }

      render();

      return;

    }

    if(cardsHubState.dueMode){

      if(cardsHubState.duePos > 0){

        cardsHubState.duePos--;

        cardsHubState.flipped = false;

        saveCardsHubPosState();

        render();

      }

      return;

    }

    if(cardsHubState.cardIdx > 0){

      cardsHubState.cardIdx--;
      cardsHubState.sprintStep = cardsHubState.cardIdx % 15;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))){
        return;
      }

      render();

    }

    return;

  }

  if(e.target.closest('[data-action="show-hint"], [data-hub-rescue]')){

    const hRescue = e.target.closest('[data-action="show-hint"], [data-hub-rescue]');

    const curKey = hRescue.getAttribute('data-hub-rescue') || (

      cardsHubState.dueMode

        ? (cardsHubState.dueQueue && cardsHubState.dueQueue[cardsHubState.duePos] ? cardsHubState.dueQueue[cardsHubState.duePos].deckId + ':' + cardsHubState.dueQueue[cardsHubState.duePos].cardIdx : '')

        : (cardsHubState.deckId + ':' + (cardsHubState.cardIdx || 0))

    );

    if(curKey){

      if(cardsHubState.rescueCardKey === curKey){

        delete cardsHubState.rescueCardKey;

      } else {

        cardsHubState.rescueCardKey = curKey;

      }

      render();

      return;

    }

  }

  if(e.target.closest('[data-hub-flip], [data-action="flip-card"]')){
    if(e.isTrusted && Date.now() < (uiSession.cardRateFlipGuardUntil || 0)){
      return;
    }
    if(e.target.closest('[data-hub-rescue], [data-py-rescue-card], [data-reveal-rescue-mask], .active-rescue-box, [data-srs-force-note], .srs-card-theory-anchor')){
      return;
    }
    var hubTurnBackBtn = e.target.closest('.fc-flip-back-btn, [data-hub-turn-back]');
    var isTurnBack = !!hubTurnBackBtn;
    if(hubTurnBackBtn && typeof hubTurnBackBtn.blur === 'function'){
      try { hubTurnBackBtn.blur(); } catch(_e){}
    }
    if(isTurnBack){
      cardsHubState.flipped = false;
    } else {
      if(cardsHubState.flipped && !e.target.closest('#btn-show-answer, [data-py-flip-card]')){
        return;
      }
      cardsHubState.flipped = true;
    }
    saveCardsHubPosState();
    try { playSound('flip'); } catch(_e){}
    try { triggerTactileHaptic(10); } catch(_e){}

    var cardEl = document.getElementById('srs-active-card');

    if(cardEl && typeof animateCardFlip === 'function'){
      animateCardFlip(cardEl, cardsHubState.flipped);
    } else {
      render();
    }
    return;
  }

  if(e.target.closest('[data-hub-next]')){

    const d = ALL_DECKS_COMBINED[cardsHubState.deckId] || {cards:[]};

    if(cardsHubState.cardIdx + 1 < (d.cards || []).length){

      cardsHubState.cardIdx++;
      cardsHubState.sprintStep = cardsHubState.cardIdx % 15;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))){
        return;
      }

      render();

    }

    return;

  }

  const hRate = e.target.closest('[data-hub-rate]');

  if(hRate){

    uiSession.cardRateFlipGuardUntil = Date.now() + 35;

    const rawRate = hRate.getAttribute('data-hub-rate');

    let rSound = parseInt(rawRate, 10);

    if(isNaN(rSound)){

      if(rawRate === 'hard') rSound = 2;

      else if(rawRate === 'good') rSound = 3;

      else if(rawRate === 'easy') rSound = 4;

      else rSound = 3;

    }

    try { playSound('rate', rSound); } catch(_e){}

    try { triggerTactileHaptic(rSound === 4 ? 22 : (rSound === 3 ? 15 : (rSound === 2 ? 10 : 6))); } catch(_e){}

    let r = parseInt(rawRate, 10);

    if(isNaN(r)){

      if(rawRate === 'hard') r = 2;

      else if(rawRate === 'good') r = 3;

      else if(rawRate === 'easy') r = 4;

      else r = 3;

    }

    ensureExtendedState();

    const isRealDueActive = !!(cardsHubState.dueMode && cardsHubState.dueQueue && cardsHubState.dueQueue.length > 0 && !cardsHubState.completed && cardsHubState.duePos < cardsHubState.dueQueue.length);

    if(isRealDueActive){

      const q = cardsHubState.dueQueue || [];

      const curItem = q[cardsHubState.duePos];
      const wasAlreadyReviewedInSprint = Boolean(
        (curItem && (curItem.reviewed === true || curItem.answered === true)) ||
        (cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[cardsHubState.duePos])
      );

      if(curItem){

        curItem.reviewed = true;
        curItem.answered = true;
        if(!cardsHubState.reviewedDueIndices) cardsHubState.reviewedDueIndices = {};
        cardsHubState.reviewedDueIndices[cardsHubState.duePos] = true;

        const ck = curItem.deckId + ':' + curItem.cardIdx;

        const wasStudied = (state.cardRatings[ck] !== undefined && state.cardRatings[ck] > 0);

        if(typeof applyRemNoteCardRating === 'function'){

          applyRemNoteCardRating(ck, r);

        } else {

          state.cardRatings[ck] = r || 0;

        }

        // Исчерпывающе умная термодинамика памяти (логарифм стабильности без хардкода)
        const earnedDegrees = (typeof computeThermodynamicDegreeDelta === 'function')
          ? computeThermodynamicDegreeDelta(ck, r)
          : (r === 4 ? 6 : (r === 3 ? 3 : (r === 2 ? 2 : 0)));

        hRate._skipSparksInAward = true;
        const _sparksAnchorDue = hRate;
        const _sparksGradeDue = rSound;
        const _sparksEvtDue = e ? { clientX: e.clientX, clientY: e.clientY } : null;
        const _sparksDegDue = earnedDegrees;
        const _scheduleDueEffects = () => {
          try { triggerSparksBurst(_sparksAnchorDue, _sparksGradeDue, _sparksEvtDue); } catch(_e){}
          try { triggerSrsDegreeToast(_sparksAnchorDue, _sparksGradeDue, _sparksEvtDue, _sparksDegDue); } catch(_e){}
        };
        if(typeof requestAnimationFrame === 'function') requestAnimationFrame(_scheduleDueEffects);
        else setTimeout(_scheduleDueEffects, 0);

        if(earnedDegrees > 0){

          awardXp(earnedDegrees, hRate);

        }

        // В Single-Pass Pure Daily Due Stream карточка с оценкой «Не знаю» (r === 1)
        // фиксируется через applyRemNoteCardRating с интервалом 1 день (lastReview = today, dueDate = tomorrow)
        // и уходит на повторение на следующий день без зацикливания и накопления в хвосте текущей сессии.


        if(Boolean(state && state.srsIntensiveMode) && r === 1){
          const todayIso = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
          const insertIdx = Math.min(q.length, cardsHubState.duePos + 4);
          q.splice(insertIdx, 0, {
            deckId: curItem.deckId,
            cardIdx: curItem.cardIdx,
            dueDate: todayIso,
            rating: 1,
            _requeueCount: (Number(curItem._requeueCount) || 0) + 1
          });
          if(cardsHubState.reviewedDueIndices){
            const shifted = {};
            Object.keys(cardsHubState.reviewedDueIndices).forEach(k => {
              const n = parseInt(k, 10);
              if(!isNaN(n) && cardsHubState.reviewedDueIndices[k]){
                shifted[n >= insertIdx ? (n + 1) : n] = true;
              }
            });
            cardsHubState.reviewedDueIndices = shifted;
          }
        }
      }

      // Микро-спринт по 15 карточек (Инвариант 15 бусин):
      if(!wasAlreadyReviewedInSprint){
        cardsHubState.hubDoneToday = (Number(cardsHubState.hubDoneToday) || 0) + 1;
        cardsHubState.sprintStep = (Number(cardsHubState.sprintStep) || 0) + 1;
      }

      const isSprintFinish = cardsHubState.sprintStep >= 15;
      const curWinStart = (typeof cardsHubState.sprintStartPos === 'number' && !isNaN(cardsHubState.sprintStartPos))
        ? cardsHubState.sprintStartPos
        : Math.max(0, cardsHubState.duePos - Math.max(0, (Number(cardsHubState.sprintStep) || 0) - (wasAlreadyReviewedInSprint ? 0 : 1)));

      let nextDuePos = cardsHubState.duePos + 1;
      if(!isSprintFinish && nextDuePos >= Math.min(q.length, curWinStart + 15)){
        const winFrom = Math.max(0, curWinStart);
        const winTo = Math.min(q.length, curWinStart + 15);
        let firstUnreviewedInSprint = -1;
        for(let wi = winFrom; wi < winTo; wi++){
          const wIt = q[wi];
          const wDone = Boolean((wIt && (wIt.reviewed === true || wIt.answered === true)) || (cardsHubState.reviewedDueIndices && cardsHubState.reviewedDueIndices[wi]));
          if(!wDone){
            firstUnreviewedInSprint = wi;
            break;
          }
        }
        if(firstUnreviewedInSprint >= 0){
          nextDuePos = firstUnreviewedInSprint;
        }
      }

      if(nextDuePos < (cardsHubState.dueQueue || []).length){

        cardsHubState.duePos = nextDuePos;

        cardsHubState.flipped = false;

        if(isSprintFinish){

          cardsHubState.sprintFinished = true;

          cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;

          cardsHubState.sprintStep = 0;

          cardsHubState.sprintStartPos = cardsHubState.duePos;

          cardsHubState.sprintPhase = ((state && state.srsSprintFinishMode) || 'zen') === 'zen' ? 'zen' : 'triumph';

          // Динамический бонус консолидации спринта памяти
          const sprintConsolidationBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + (cardsHubState.sprintNum || 1) * 0.5)));
          awardXp(sprintConsolidationBonus);

        }

      } else {

        const sprintConsolidationBonus = Math.max(12, Math.min(24, Math.round(15 * 0.85 + (cardsHubState.sprintNum || 1) * 0.5)));
        awardXp(sprintConsolidationBonus);

        const remainingDue = (typeof collectDueCardsQueue === 'function') ? collectDueCardsQueue() : [];

        if(remainingDue.length > 0){

          cardsHubState.completed = false;

          cardsHubState.dueQueue = remainingDue;

          cardsHubState.duePos = 0;

          cardsHubState.reviewedDueIndices = {};

          cardsHubState.flipped = false;

          if(isSprintFinish){
            cardsHubState.sprintFinished = true;
            cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;
            cardsHubState.sprintStep = 0;
            cardsHubState.sprintStartPos = 0;
            cardsHubState.sprintPhase = ((state && state.srsSprintFinishMode) || 'zen') === 'zen' ? 'zen' : 'triumph';
          } else {
            cardsHubState.sprintFinished = false;
            cardsHubState.sprintStartPos = -Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));
          }

        } else {

          cardsHubState.completed = true;

          cardsHubState.dueQueue = [];

          cardsHubState.duePos = 0;

          cardsHubState.reviewedDueIndices = {};

          cardsHubState.reviewedCardIndices = {};

          cardsHubState.flipped = false;

          cardsHubState.sprintFinished = false;

          cardsHubState.sprintStep = 0;

          cardsHubState.sprintStartPos = 0;

        }

      }

      saveCardsHubPosState();

      if(!isSprintFinish && !cardsHubState.completed && (cardsHubState.dueQueue || []).length > 0 && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(true)){
        return;
      }

      render();

      return;

    }

    let wasStudied = false;
    let ckFree = null;

    if(cardsHubState.deckId){

      if(!cardsHubState.reviewedCardIndices) cardsHubState.reviewedCardIndices = {};
      cardsHubState.reviewedCardIndices[cardsHubState.cardIdx || 0] = true;

      ckFree = cardsHubState.deckId + ':' + (cardsHubState.cardIdx || 0);

      wasStudied = (state.cardRatings[ckFree] !== undefined && state.cardRatings[ckFree] > 0);

      if(typeof applyRemNoteCardRating === 'function'){

        applyRemNoteCardRating(ckFree, r);

      } else {

        state.cardRatings[ckFree] = r || 0;

      }

    }

    const earnedXpFree = (typeof computeThermodynamicDegreeDelta === 'function')
      ? computeThermodynamicDegreeDelta(ckFree, r)
      : (r === 4 ? 6 : (r === 3 ? 3 : (r === 2 ? 2 : 0)));

    hRate._skipSparksInAward = true;
    const _sparksAnchorFree = hRate;
    const _sparksGradeFree = rSound;
    const _sparksEvtFree = e ? { clientX: e.clientX, clientY: e.clientY } : null;
    const _sparksDegFree = earnedXpFree;
    const _scheduleFreeEffects = () => {
      try { triggerSparksBurst(_sparksAnchorFree, _sparksGradeFree, _sparksEvtFree); } catch(_e){}
      try { triggerSrsDegreeToast(_sparksAnchorFree, _sparksGradeFree, _sparksEvtFree, _sparksDegFree); } catch(_e){}
    };
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(_scheduleFreeEffects);
    else setTimeout(_scheduleFreeEffects, 0);

    if(earnedXpFree > 0){

      awardXp(earnedXpFree, hRate);

    }

    const d = ALL_DECKS_COMBINED[cardsHubState.deckId] || {cards:[]};
    const totalCards = (d.cards || []).length;
    const curFreeIdx = cardsHubState.cardIdx || 0;
    const wasRescueStep = !!cardsHubState.inRescueStep;

    if(!Array.isArray(cardsHubState.repeatQueue)) cardsHubState.repeatQueue = [];
    if(!cardsHubState.rescuedCardIndices || typeof cardsHubState.rescuedCardIndices !== 'object'){
      cardsHubState.rescuedCardIndices = {};
    }

    // Уменьшаем счётчик задержки для ранее отложенных карточек
    for(let i = 0; i < cardsHubState.repeatQueue.length; i++){
      const entry = cardsHubState.repeatQueue[i];
      if(entry && typeof entry === 'object'){
        entry.dueAfterSteps = Math.max(0, (Number(entry.dueAfterSteps) || 0) - 1);
      } else {
        cardsHubState.repeatQueue[i] = { cardIdx: Number(entry) || 0, dueAfterSteps: 0 };
      }
    }

    const nextMainIdx = wasRescueStep
      ? (typeof cardsHubState.nextMainCardIdx === 'number' ? cardsHubState.nextMainCardIdx : totalCards)
      : (curFreeIdx + 1);

    // «Один спасательный круг»: максимум 1 возврат за сессию через 3 карточки с раскрытой зацепкой.
    // При повторном «Не знаю» или если впереди нет других карточек — уходит в SRS на завтра без цикла.
    const isIntensiveFree = Boolean(state && state.srsIntensiveMode);
    const hasCardsAhead = (nextMainIdx < totalCards) || (cardsHubState.repeatQueue.length > 0);
    if(r === 1 && (isIntensiveFree || (!cardsHubState.rescuedCardIndices[curFreeIdx] && hasCardsAhead))){
      cardsHubState.rescuedCardIndices[curFreeIdx] = true;
      cardsHubState.repeatQueue.push({ cardIdx: curFreeIdx, dueAfterSteps: hasCardsAhead ? 3 : 0 });
    }

    // Микро-спринт по 15 карточек (Инвариант 15 бусин):
    cardsHubState.hubDoneToday = (Number(cardsHubState.hubDoneToday) || 0) + 1;
    cardsHubState.sprintStep = (Number(cardsHubState.sprintStep) || 0) + 1;
    const isSprintFinish = cardsHubState.sprintStep >= 15;

    let finishedDeckNow = false;
    const readyRescueIdx = cardsHubState.repeatQueue.findIndex(item => item && (Number(item.dueAfterSteps) || 0) <= 0);

    if(readyRescueIdx >= 0){
      const rescuedItem = cardsHubState.repeatQueue.splice(readyRescueIdx, 1)[0];
      cardsHubState.inRescueStep = true;
      cardsHubState.nextMainCardIdx = nextMainIdx;
      cardsHubState.cardIdx = rescuedItem.cardIdx;
      cardsHubState.flipped = false;
    } else if(nextMainIdx < totalCards){
      cardsHubState.inRescueStep = false;
      cardsHubState.nextMainCardIdx = null;
      cardsHubState.cardIdx = nextMainIdx;
      cardsHubState.flipped = false;
    } else if(cardsHubState.repeatQueue.length > 0){
      const tailRescue = cardsHubState.repeatQueue.shift();
      cardsHubState.isRepeatPhase = true;
      cardsHubState.inRescueStep = true;
      cardsHubState.nextMainCardIdx = totalCards;
      cardsHubState.cardIdx = (tailRescue && typeof tailRescue === 'object') ? tailRescue.cardIdx : (Number(tailRescue) || 0);
      cardsHubState.flipped = false;
    } else {
      finishedDeckNow = true;
    }

    if(finishedDeckNow){

      if(!state.reviewedDecks.includes(cardsHubState.deckId)) state.reviewedDecks.push(cardsHubState.deckId);

      cardsHubState.completed = true;

      cardsHubState.flipped = false;

      resetCardsHubDeckRescueState();

      cardsHubState.sprintFinished = false;

    } else if(isSprintFinish){

      cardsHubState.sprintFinished = true;

      cardsHubState.sprintNum = (Number(cardsHubState.sprintNum) || 1) + 1;

      cardsHubState.sprintStep = 0;

      cardsHubState.sprintPhase = ((state && state.srsSprintFinishMode) || 'zen') === 'zen' ? 'zen' : 'triumph';

      awardXp(25);

    }

    saveCardsHubPosState();

    if(!isSprintFinish && !finishedDeckNow && !cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(false)){
      return;
    }

    render();

    return;

  }

  if(e.target.closest('[data-hub-restart-deck]')){

    cardsHubState.completed = false;

    cardsHubState.cardIdx = 0;

    cardsHubState.flipped = false;

    resetCardsHubDeckRescueState();

    saveCardsHubPosState();

    render();

    return;

  }

  const nextDeckBtn = e.target.closest('[data-hub-next-deck]');

  if(nextDeckBtn){

    const nd = nextDeckBtn.getAttribute('data-hub-next-deck');

    if(nd && ALL_DECKS_COMBINED[nd]){

      cardsHubState.deckId = nd;

      cardsHubState.completed = false;

      cardsHubState.cardIdx = 0;

      cardsHubState.flipped = false;

      resetCardsHubDeckRescueState();

      saveCardsHubPosState();

      render();

    }

    return;

  }

  const revDueBtn = e.target.closest('[data-hub-review-due]');

  if(revDueBtn){

    const srsStats = typeof getSpacedRepetitionStats === 'function' ? getSpacedRepetitionStats() : null;

    const dueQueue = typeof collectDueCardsQueue === 'function' ? collectDueCardsQueue() : [];

    if(dueQueue.length > 0){

      cardsHubState.dueMode = true;

      cardsHubState.dueQueue = dueQueue;

      cardsHubState.duePos = 0;

      cardsHubState.reviewedDueIndices = {};

      cardsHubState.reviewedCardIndices = {};

      cardsHubState.flipped = false;

      cardsHubState.completed = false;

      saveCardsHubPosState();

      render();

      return;

    } else if(srsStats && srsStats.dueDecks && srsStats.dueDecks.length > 0){

      cardsHubState.dueMode = false;

      cardsHubState.deckId = srsStats.dueDecks[0];

      cardsHubState.completed = false;

      cardsHubState.cardIdx = 0;

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      if(!cardsHubState.completed && typeof patchSrsActiveCardInPlace === 'function' && patchSrsActiveCardInPlace(Boolean(cardsHubState.dueMode))){
        return;
      }

      render();

      return;

    }

    return;

  }

  // 401-Task Practice Hub actions

  if(e.target.closest('[data-prac-hint]')){

    const ed = document.getElementById('prac-code-editor');

    if(ed && ed.value) practiceHubState.codeDraft = ed.value;

    practiceHubState.hintLevel = Math.min(4, practiceHubState.hintLevel + 1);

    savePracticeHubPosState();

    if(typeof renderNav === 'function') renderNav();
    render();

    return;

  }

  const pReset = e.target.closest('[data-prac-reset]');

  if(pReset){

    const tid = parseInt(pReset.getAttribute('data-prac-reset'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    if(tObj){

      practiceHubState.codeDraft = tObj.initialCode;

      saveIdeDraft(tid, tObj.initialCode);

      const ed = document.getElementById('prac-code-editor');

      if(ed) ed.value = tObj.initialCode;

      practiceHubState.hintLevel = 0;

      practiceHubState.runStatus = null;

      savePracticeHubPosState();

      render();

    }

    return;

  }

  const pRun = e.target.closest('[data-prac-run]');

  if(pRun){

    const tid = parseInt(pRun.getAttribute('data-prac-run'), 10);

    const tObj = IDE_TASKS_BY_ID[tid];

    const ed = document.getElementById('prac-code-editor');

    const code = (ed && ed.value) ? ed.value : practiceHubState.codeDraft;

    practiceHubState.codeDraft = code;

    saveIdeDraft(tid, code);

    practiceHubState.runStatus = 'running';

    render();

    const res = await runIdeTaskVerification(tObj, code);

    practiceHubState.runStatus = res.passed ? 'pass' : 'fail';

    practiceHubState.runOutput = res.output;

    if(res.passed){

      const usedHelpFlag = !!(practiceHubState.usedHelp || (practiceHubState.hintLevel || 0) >= 2);
      const srsEntry = (typeof recordTaskSrsReview === 'function')
        ? recordTaskSrsReview(tid, { failedAttempts: practiceHubState.failedAttempts || 0, usedHelp: usedHelpFlag })
        : null;
      practiceHubState.lastSrsResult = srsEntry;
      practiceHubState.failedAttempts = 0;
      practiceHubState.usedHelp = false;
      practiceHubState.hintLevel = 0; // Scaffold Fading: reset support level on success

      setIdeTaskSolved(tid, code);

      awardXp(25);

    } else {

      practiceHubState.failedAttempts = (practiceHubState.failedAttempts || 0) + 1;
      practiceHubState.lastSrsResult = null;

    }

    savePracticeHubPosState();

    if(typeof renderNav === 'function') renderNav();
    render();

    return;

  }

  if(e.target.closest('[data-toggle-prac-search]')){

    practiceHubState.searchOpen = !practiceHubState.searchOpen;

    savePracticeHubPosState();

    render();

    if(practiceHubState.searchOpen){

      const inp = document.getElementById('prac-search-input');

      if(inp){ inp.focus(); }

    }

    return;

  }

  if(e.target.closest('[data-clear-prac-search]')){

    practiceHubState.search = '';

    practiceHubState.searchOpen = false;

    savePracticeHubPosState();

    if(typeof renderNav === 'function') renderNav();
    render();

    return;

  }

  const pStep = e.target.closest('[data-prac-step]');

  if(pStep){

    const delta = parseInt(pStep.getAttribute('data-prac-step'), 10) || 0;

    const gapTaskIds = new Set();

    (state.diagnosticGaps || []).forEach(sid => {

      const sk = PY_SKILLS_BY_ID[sid];

      if(sk) (sk.taskIds || []).forEach(tid => gapTaskIds.add(tid));

    });

    const pracEchFilter = (practiceHubState.echelonFilter !== 'all' && practiceHubState.echelonFilter !== 'gaps')
      ? resolveEchelonId(practiceHubState.echelonFilter)
      : practiceHubState.echelonFilter;

    const curFiltered = IDE_TASKS.filter(t => {

      if(pracEchFilter === 'gaps'){

        if(gapTaskIds.size > 0 && !gapTaskIds.has(t.id)) return false;

        if(gapTaskIds.size === 0 && getTaskEchelonId(t.id) !== 'start') return false;

      } else if(pracEchFilter !== 'all'){

        if(getTaskEchelonId(t.id) !== pracEchFilter) return false;

      }

      if(practiceHubState.tierFilter !== 'all' && t.tier !== practiceHubState.tierFilter) return false;

      const isPyCore = (t.id >= 240 && t.id <= 381) || String(t.topic).includes('Python Core');

      if(practiceHubState.catFilter === 'python' && !isPyCore) return false;

      if(practiceHubState.catFilter === 'backend' && isPyCore) return false;

      const sm = getIdeSolvedMap();

      if(practiceHubState.statusFilter === 'solved' && sm[t.id] !== 'solved') return false;

      if(practiceHubState.statusFilter === 'unsolved' && sm[t.id] === 'solved') return false;

      if(practiceHubState.search){

        const q = practiceHubState.search.toLowerCase();

        if(!String(t.id).includes(q) && !t.title.toLowerCase().includes(q) && !t.topic.toLowerCase().includes(q)) return false;

      }

      return true;

    });

    if(curFiltered.length > 0){

      const curIdx = curFiltered.findIndex(t => t.id === practiceHubState.taskId);

      let nextIdx = (curIdx >= 0 ? curIdx : 0) + delta;

      if(nextIdx < 0) nextIdx = curFiltered.length - 1;

      if(nextIdx >= curFiltered.length) nextIdx = 0;

      selectPracticeTask(curFiltered[nextIdx].id);

      render();

    }

    return;

  }

  // Map view mode toggle (Serpentine vs Tree)

  const mapModeBtn = e.target.closest('[data-map-mode]');

  if(mapModeBtn){

    const mode = mapModeBtn.getAttribute('data-map-mode');

    if(typeof mapViewState !== 'undefined'){

      mapViewState.mode = mode;

      render();

    }

    return;

  }

  // 4-Tab Mobile IDE tabs

  const pracMobTab = e.target.closest('[data-prac-mob-tab]');

  if(pracMobTab){

    syncActiveEditorDrafts();

    const tab = pracMobTab.getAttribute('data-prac-mob-tab');

    if(typeof practiceHubState !== 'undefined'){

      practiceHubState.mobileTab = tab;

      savePracticeHubPosState();

      render();

    }

    return;

  }

  // Practice plain explanation toggle

  if(e.target.closest('[data-prac-toggle-explain]')){

    if(typeof practiceHubState !== 'undefined'){

      practiceHubState.showPlainExplain = !practiceHubState.showPlainExplain;

      savePracticeHubPosState();

      render();

    }

    return;

  }

  // Practice solution unlock gate

  if(e.target.closest('[data-prac-unlock-solution]')){

    if(typeof practiceHubState !== 'undefined'){

      practiceHubState.solutionUnlocked = true;

      savePracticeHubPosState();

      render();

    }

    return;

  }

  // Practice Socratic hint advance

  if(e.target.closest('[data-prac-ask-ai]')){

    if(typeof practiceHubState !== 'undefined'){

      practiceHubState.hintLevel = Math.min(4, (practiceHubState.hintLevel || 0) + 1);

      savePracticeHubPosState();

      render();

    }

    return;

  }

  // Chapter Gate button click (navigate to track or show locked guidance with smart scroll)

  const gateBtn = e.target.closest('[data-gate-track]');

  if(gateBtn){

    const isLocked = gateBtn.getAttribute('data-gate-locked') === '1';

    const track = gateBtn.getAttribute('data-gate-track');

    const prevTitle = gateBtn.getAttribute('data-gate-prev-title') || 'предыдущей главы';

    const startIdx = gateBtn.getAttribute('data-gate-start-idx');

    const chapNum = gateBtn.getAttribute('data-gate-chap-num') || '';

    const chapTitle = gateBtn.getAttribute('data-gate-chap-title') || '';

    if(typeof navigator !== 'undefined' && navigator.vibrate){

      try{ navigator.vibrate(10); }catch(v){}

    }

    if(isLocked){

      if(typeof showTactileToast === 'function'){

        showTactileToast(`🔒 Завершите «${prevTitle}», чтобы открыть главу!`);

      }

      const activeTarget = document.querySelector('.hex-node--active') || document.querySelector('.hex-3d-node');

      if(activeTarget){

        activeTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });

        activeTarget.classList.add('hex-node--prereq-target');

        setTimeout(() => activeTarget.classList.remove('hex-node--prereq-target'), 2200);

      }

      return;

    }

    // Unlocked Breakthrough Flow (Variant 1: Ethereal Beacon & Fog Lift)
    if(typeof SoundFx !== 'undefined' && SoundFx.playBeacon){
      SoundFx.playBeacon();
    }
    const gateRibbon = gateBtn.closest('.path-section-gate');
    if(gateRibbon){
      gateRibbon.classList.add('gate-beacon-flash');
      setTimeout(() => gateRibbon.classList.remove('gate-beacon-flash'), 1600);
    }
    if(typeof showTactileToast === 'function' && chapNum){
      showTactileToast(`✨ Глава ${chapNum}: «${chapTitle}» открыта!`);
    }
    if(startIdx !== null && startIdx !== undefined && startIdx !== ''){
      const targetNode = document.querySelector(`.hex-3d-node[data-node-idx="${startIdx}"]`);
      if(targetNode){
        targetNode.classList.add('gate-breakthrough-target');
        targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          targetNode.classList.remove('gate-breakthrough-target');
          targetNode.click();
        }, 550);
        return;
      }
    }

    if(track) location.hash = `#/${track}`;

    return;

  }

  // Direct CTA click on active unit tooltip bubble (НАЧАТЬ / ПРОДОЛЖИТЬ)

  const directTooltip = e.target.closest('[data-direct-unit]');

  if(directTooltip){

    const uid = directTooltip.getAttribute('data-direct-unit');

    const u = (typeof ALL_UNITS_COMBINED !== 'undefined') && ALL_UNITS_COMBINED.find(x => x.id === uid);

    if(u){

      if(typeof navigator !== 'undefined' && navigator.vibrate){

        try{ navigator.vibrate(15); }catch(vErr){}

      }

      const popover = document.getElementById('path-anchored-popover');

      const backdrop = document.getElementById('path-popover-backdrop');

      if(backdrop) backdrop.style.display = 'none';

      if(popover) popover.style.display = 'none';

      const track = getTrackForUnit(uid);

      const activeSkill = (u.skills || []).find(s => (getSkillMP(s.id) || 0) < 80) || (u.skills && u.skills[0]);

      const targetSkillId = activeSkill ? activeSkill.id : '';

      location.hash = targetSkillId ? `#${track.routePrefix}/skill/${targetSkillId}` : `#${track.routePrefix}`;

      return;

    }

  }

  // Chapter Quick Jump trigger

  if(e.target.closest('#pcf-chap-dropdown-trigger')){

    const menu = document.getElementById('path-chap-menu');

    if(menu){

      const isOpen = menu.style.display !== 'none';

      menu.style.display = isOpen ? 'none' : 'block';

      if(!isOpen && typeof navigator !== 'undefined' && navigator.vibrate){

        try{ navigator.vibrate(8); }catch(v){}

      }

    }

    return;

  }

  if(e.target.closest('#path-chap-menu-close') || (!e.target.closest('#path-chap-menu') && !e.target.closest('#pcf-chap-dropdown-trigger'))){

    const menu = document.getElementById('path-chap-menu');

    if(menu && menu.style.display !== 'none'){

      menu.style.display = 'none';

    }

  }

    const railBtn = e.target.closest('.pfc-rail-btn');
  if(railBtn){
    if(typeof SoundFx !== 'undefined' && SoundFx.playNav) SoundFx.playNav();
    const startIdx = parseInt(railBtn.getAttribute('data-jump-chapter'), 10);
    const targetNode = document.querySelector(`.hex-3d-node[data-node-idx="${startIdx}"]`);
    if(targetNode){
      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetNode.classList.add('hex-node--prereq-target');
      setTimeout(() => targetNode.classList.remove('hex-node--prereq-target'), 1800);
    }
    return;
  }

  const chapItem = e.target.closest('.path-chap-menu-item');

  if(chapItem){

    const startIdx = parseInt(chapItem.getAttribute('data-jump-chapter'), 10);

    const menu = document.getElementById('path-chap-menu');

    if(menu) menu.style.display = 'none';

    const targetNode = document.querySelector(`.hex-3d-node[data-node-idx="${startIdx}"]`);

    if(targetNode){

      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      targetNode.classList.add('hex-node--prereq-target');

      setTimeout(() => targetNode.classList.remove('hex-node--prereq-target'), 1800);

    }

    return;

  }

  // Zen Silk Serpentine: Node click -> Silk Bottom Sheet
  const hexNode = e.target.closest('.hex-3d-node, .path-node');
  if(hexNode){
    const uid = hexNode.getAttribute('data-unit-id');
    const title = hexNode.getAttribute('data-title') || '';
    const desc = hexNode.getAttribute('data-desc') || '';
    const status = hexNode.getAttribute('data-status') || 'unlocked';
    if(typeof window.openSilkSheet === 'function'){
      window.openSilkSheet(uid, title, desc, status, null, hexNode);
    }
    return;
  }

  // Zen Silk Serpentine: Milestone pill click -> Chapter Bottom Sheet
  const milestonePill = e.target.closest('.chapter-milestone-pill');
  if(milestonePill){
    const chapNum = milestonePill.getAttribute('data-chapter-num');
    const chapTitle = milestonePill.getAttribute('data-chapter-title') || '';
    const doneCount = milestonePill.getAttribute('data-done-count') || 0;
    const totalCount = milestonePill.getAttribute('data-total-count') || 0;
    const chapStatus = milestonePill.getAttribute('data-chapter-status') || 'active';
    if(typeof window.openChapterSheet === 'function'){
      window.openChapterSheet(chapNum, chapTitle, doneCount, totalCount, chapStatus, milestonePill);
    }
    return;
  }

  // Zen Silk Serpentine: Challenge / Exam node click -> Silk Bottom Sheet
  const challengeNode = e.target.closest('.hex-challenge-node');
  if(challengeNode){
    const chStatus = challengeNode.getAttribute('data-challenge-status');
    const chRoute = challengeNode.getAttribute('data-challenge-route');
    const chTitle = challengeNode.getAttribute('data-challenge-title') || 'Аттестация Главы';
    const isHr = challengeNode.getAttribute('data-hr-challenge') === '1';
    if(typeof window.openSilkSheet === 'function'){
      window.openSilkSheet(
        isHr ? 'hr-exam' : null,
        chTitle,
        isHr ? 'Генеральная репетиция HR-скрининга: Самопрезентация на 120 секунд, карточки по стеку и каверзные вопросы.' : 'Рубежная аттестация по темам главы. 8 контрольных вопросов для закрепления мастерства.',
        chStatus === 'done' ? 'completed' : 'exam',
        chRoute,
        challengeNode
      );
    }
    return;
  }

  // Silk sheet close button or backdrop click
  if(e.target.closest('#silkCloseBtn') || e.target.closest('#silkBackdrop')){
    if(typeof window.closeSilkSheet === 'function') window.closeSilkSheet();
    return;
  }

  // Silk sheet action button click
  const silkActionBtn = e.target.closest('#silkBtn');
  if(silkActionBtn){
    if(typeof window.handleSilkActionClick === 'function'){
      window.handleSilkActionClick();
    }
    return;
  }

  // Horizon Beacon click
  if(e.target.closest('#horizonBeacon')){
    const act = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
    if(act) {
      act.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  // Jump to active unit button (with haptics and smooth scroll)

  if(e.target.closest('#path-jump-btn') || e.target.closest('#hudBeaconBtn') || e.target.closest('#horizonBeacon')){
    const activeTarget = document.querySelector('.hex-node--active') || document.querySelector('#active-target-lesson') || document.querySelector('.hex-3d-node');
    if(activeTarget){
      activeTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  if(e.target.closest('#path-jump-btn-legacy')){

    if(typeof navigator !== 'undefined' && navigator.vibrate){

      try{ navigator.vibrate(12); }catch(vErr){}

    }

    const targetNode = document.querySelector('.hex-node--active') || document.querySelector('.hex-3d-node');

    if(targetNode){

      targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });

      try{ targetNode.focus(); }catch(err){}

    }

    return;

  }

  // Dashboard Audio Companion button

  if(e.target.closest('#dashAudioCompanionBtn, .topbar-audio-btn')){

    const audioBtn = e.target.closest('#dashAudioCompanionBtn, .topbar-audio-btn');

    if(window.theoryAudioPlayer){

      const focusCardTitle = document.querySelector('.cocoon-focus-title');

      const focusText = 'Голосовой наставник Сократ. Текущий спринт-фокус: ' + (focusCardTitle ? focusCardTitle.innerText.trim() : 'коллекции Python');

      window.theoryAudioPlayer.togglePlay(focusText);

      const isNowActive = Boolean(window.theoryAudioPlayer.isPlaying && !window.theoryAudioPlayer.isPaused);

      if(audioBtn){

        audioBtn.classList.toggle('is-audio-active', isNowActive);

        audioBtn.style.borderColor = isNowActive ? (isLightThemeActive() ? 'rgba(124,58,237,0.48)' : 'rgba(16,185,129,0.5)') : '';
        audioBtn.style.color = isNowActive ? (isLightThemeActive() ? '#5b21b6' : '#34d399') : '';

      }

      showToast(isNowActive ? 'Голосовой наставник Сократ: аудио-сопровождение спринта' : 'Голосовой наставник Сократ: пауза', 'info');

    } else {

      showToast('Голосовой наставник Сократ готов к озвучке спринта', 'info');

    }

    return;

  }

  // Theory audio companion controls

  if(e.target.closest('[data-toggle-audio], [data-audio-toggle]')){

    state.audioBarOpen = !state.audioBarOpen;

    saveState(state);

    const bar = document.getElementById('theory-audio-bar');

    if(bar) bar.style.display = state.audioBarOpen ? 'flex' : 'none';

    if(state.audioBarOpen && window.theoryAudioPlayer && !window.theoryAudioPlayer.isPlaying){

      const theoryElem = document.getElementById('py-theory-text') || document.getElementById('py-theory-container') || document.getElementById('lesson-theory-content') || document.querySelector('.lesson-theory') || document.querySelector('.k-note-card');

      const textToRead = theoryElem ? (theoryElem.innerText || theoryElem.textContent || '') : '';

      if(textToRead) window.theoryAudioPlayer.play(textToRead);

    } else if(!state.audioBarOpen && window.theoryAudioPlayer){

      window.theoryAudioPlayer.stop();

    }

    return;

  }

  if(e.target.closest('[data-audio-play]')){

    if(window.theoryAudioPlayer){

      if(!window.theoryAudioPlayer.isPlaying && !window.theoryAudioPlayer.currentText){

        const theoryElem = document.getElementById('py-theory-container') || document.getElementById('lesson-theory-content') || document.querySelector('.lesson-theory') || document.querySelector('.k-note-card');

        const textToRead = theoryElem ? (theoryElem.innerText || theoryElem.textContent || '') : '';

        window.theoryAudioPlayer.play(textToRead);

      } else {

        window.theoryAudioPlayer.togglePlay();

      }

    }

    return;

  }

  if(e.target.closest('[data-audio-rewind]')){

    if(window.theoryAudioPlayer) window.theoryAudioPlayer.rewind10();

    return;

  }

  if(e.target.closest('[data-audio-rate]')){

    if(window.theoryAudioPlayer) window.theoryAudioPlayer.toggleRate();

    return;

  }

  if(e.target.closest('[data-audio-close]')){

    state.audioBarOpen = false;

    saveState(state);

    if(window.theoryAudioPlayer) window.theoryAudioPlayer.stop();

    const bar = document.getElementById('theory-audio-bar');

    if(bar) bar.style.display = 'none';

    return;

  }

});

// Change & Input events for selectors, file backup upload, and live code auto-save

document.addEventListener('change', function(e){

  if(e.target.id === 'settings-file-input'){
    const f = e.target.files && e.target.files[0];
    if(f && typeof FileReader !== 'undefined'){
      const reader = new FileReader();
      reader.onload = function(ev){
        const rawText = String(ev.target.result || '');
        const fb = document.getElementById('settings-save-feedback');
        try{
          importAndMergeBackupJsonString(rawText);
          if(fb){
            fb.style.opacity = '1';
            fb.style.color = isLightThemeActive() ? '#6d28d9' : '#34d399';
            fb.textContent = '✓ Бэкап успешно загружен и объединён';
            setTimeout(function(){ if(fb) fb.style.opacity = '0'; }, 3500);
          }
          setTimeout(function(){
            closeSettingsModal();
            if(typeof render === 'function') render();
          }, 600);
        }catch(err){
          if(fb){
            fb.style.opacity = '1';
            fb.style.color = '#f87171';
            fb.textContent = '✕ Ошибка импорта: ' + (err && err.message ? err.message : err);
          }
        }
      };
      reader.readAsText(f, 'utf-8');
    }
    return;
  }
  if(e.target.id === 'handover-file-input'){

    const f = e.target.files && e.target.files[0];

    if(f && typeof FileReader !== 'undefined'){

      const reader = new FileReader();

      reader.onload = function(ev){

        const rawText = String(ev.target.result || '');

        const box = document.getElementById('handover-json-box');

        if(box) box.value = rawText;

        const stEl = document.getElementById('handover-import-status');

        try{

          importAndMergeBackupJsonString(rawText);

          if(stEl){

            stEl.style.color = isLightThemeActive() ? '#6d28d9' : '#34d399';

            stEl.textContent = '✓ Файл бэкапа успешно проверен и объединён с текущим прогрессом!';

          }

          render();

        }catch(err){

          if(stEl){

            stEl.style.color = '#ef4444';

            stEl.textContent = 'Ошибка чтения .json файла: ' + String(err && err.message ? err.message : err);

          }

        }

      };

      reader.readAsText(f, 'utf-8');

    }

  } else if(e.target.id === 'cards-echelon-filter'){

    cardsHubState.echelonFilter = e.target.value;

    cardsHubState.cardIdx = 0;

    cardsHubState.flipped = false;

    cardsHubState.completed = false;

    saveCardsHubPosState();

    render();

  } else if(e.target.id === 'cards-unit-select'){

    cardsHubState.unitFilter = e.target.value;

    cardsHubState.cardIdx = 0;

    cardsHubState.flipped = false;

    cardsHubState.completed = false;

    saveCardsHubPosState();

    render();

  } else if(e.target.id === 'cards-deck-select'){

    cardsHubState.deckId = e.target.value;

    cardsHubState.cardIdx = 0;

    cardsHubState.flipped = false;

    cardsHubState.completed = false;

    resetCardsHubDeckRescueState();

    cardsHubState.dueMode = false;
    saveCardsHubPosState();
    render();

  } else if(e.target.id === 'prac-echelon-filter'){

    practiceHubState.echelonFilter = e.target.value;

    savePracticeHubPosState();

    render();

  } else if(e.target.id === 'prac-tier-filter'){

    practiceHubState.tierFilter = e.target.value;

    savePracticeHubPosState();

    render();

  } else if(e.target.id === 'prac-cat-filter'){

    practiceHubState.catFilter = e.target.value;

    savePracticeHubPosState();

    render();

  } else if(e.target.id === 'prac-status-filter'){

    practiceHubState.statusFilter = e.target.value;

    savePracticeHubPosState();

    render();

  } else if(e.target.id === 'mock-echelon-select'){

    syncActiveEditorDrafts();

    mockInterviewState.echelonFilter = e.target.value;

    const pool = getMockCandidateTasks();

    if(pool.length > 0){

      const nextT = pool[0];

      mockInterviewState.taskId = nextT.id;

      mockInterviewState.codeDraft = getIdeDraft(nextT.id, nextT.initialCode);

      const ed = document.getElementById('mock-code-editor');

      if(ed) ed.value = mockInterviewState.codeDraft;

      mockInterviewState.hintLevel = 0;

      mockInterviewState.runStatus = null;

      mockInterviewState.runOutput = '';

    }

    render();

  } else if(e.target.id === 'mock-task-select'){

    const ed = document.getElementById('mock-code-editor');

    if(ed && ed.value && mockInterviewState.taskId){

      saveIdeDraft(mockInterviewState.taskId, ed.value);

    }

    const tid = parseInt(e.target.value, 10);

    const tObj = IDE_TASKS_BY_ID[tid] || IDE_TASKS[0];

    mockInterviewState.taskId = tObj.id;

    mockInterviewState.codeDraft = getIdeDraft(tObj.id, tObj.initialCode);

    if(ed) ed.value = mockInterviewState.codeDraft;

    mockInterviewState.hintLevel = 0;

    mockInterviewState.runStatus = null;

    mockInterviewState.runOutput = '';

    render();

  }

});

document.addEventListener('input', function(e){
  if(e.target && e.target.id === 'hr-pitch-editor'){
    mockInterviewState.hrPitchText = e.target.value;
    state.hrPitchText = e.target.value;
    saveState(state);
    const statsEl = document.getElementById('hr-pitch-stats');
    if(statsEl){
      const wc = e.target.value.trim().length ? e.target.value.trim().split(/\s+/).length : 0;
      const sec = Math.round((wc / 120) * 60);
      statsEl.innerHTML = `<span>Слов: <b class="u-ink">${wc}</b></span> · <span>~<b class="u-ink">${sec}</b> сек</span>`;
    }
  }
  if(e.target && e.target.id === 'hr-salary-input'){
    const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
    const sal = parseInt(e.target.value, 10) || ui.defaultOfferSalary || 85000;
    mockInterviewState._hrSalaryTouched = true;
    mockInterviewState.hrOfferSalary = sal;
    const phraseEl = document.getElementById('hr-salary-phrase-text');
    if(phraseEl){
      phraseEl.textContent = getHrOfferSalaryPhrase(sal);
    }
    const taxBox = document.getElementById('hr-tax-breakdown-box');
    if(taxBox){
      taxBox.innerHTML = buildHrOfferTaxBreakdownHTML(sal);
    }
  }

  if(e.target && e.target.id){

    const gut = document.getElementById(e.target.id + '-gutter');

    if(gut){

      const lc = Math.max(1, String(e.target.value || '').split('\n').length);

      const nums = [];

      for(let i = 1; i <= lc; i++) nums.push(i);

      gut.textContent = nums.join('\n');

    }

  }

  if(e.target.id === 'prac-search-input'){

    practiceHubState.search = e.target.value;

    savePracticeHubPosState();

    render();

    const inp = document.getElementById('prac-search-input');

    if(inp){ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }

  } else if(e.target.id === 'prac-docs-search-input'){

    practiceHubState.docsSearch = e.target.value;

    savePracticeHubPosState();

    render();

    const inp = document.getElementById('prac-docs-search-input');

    if(inp){ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }

  } else if(e.target.id === 'code-input'){

    ensureExtendedState();

    state.sandboxDraft = e.target.value;

    saveState(state);

  } else if(e.target.id === 'lesson-code'){

    if(lessonState && lessonState.stage && ['practice','task','practice2','task2','debug'].includes(lessonState.stage)){

      lessonState[lessonState.stage + 'Code'] = e.target.value;

      saveLessonDraftState();

    }

  } else if(e.target.id === 'py-skill-editor'){

    pySkillViewState.codeDraft = e.target.value;

    if(pySkillViewState.taskId) saveIdeDraft(pySkillViewState.taskId, e.target.value);

  } else if(e.target.id === 'prac-code-editor'){

    practiceHubState.codeDraft = e.target.value;

    if(practiceHubState.taskId) saveIdeDraft(practiceHubState.taskId, e.target.value);

  } else if(e.target.id === 'prac-review-editor'){

    practiceReviewState.codeDraft = e.target.value;
    const revT = practiceReviewState.queue && practiceReviewState.queue[practiceReviewState.idx];
    if(revT) saveIdeDraft(revT.id, e.target.value);

  } else if(e.target.id === 'boss-code-editor'){

    bossViewState.codeDraft = e.target.value;

    const boss = MODULE_BOSS_TASKS[bossViewState.trackKey];

    if(boss) saveIdeDraft(boss.id, e.target.value);

  } else if(e.target.id === 'ti-ide-editor'){

    const tid = parseInt(e.target.getAttribute('data-ti-ide-task') || (techInterviewState && techInterviewState.activeTaskId), 10);

    if(!isNaN(tid) && typeof saveIdeDraft === 'function') saveIdeDraft(tid, e.target.value);

  } else if(e.target.id === 'mock-code-editor'){

    mockInterviewState.codeDraft = e.target.value;

    if(mockInterviewState.taskId) saveIdeDraft(mockInterviewState.taskId, e.target.value);

  } else if(e.target.id === 'star-s-input' || e.target.id === 'star-t-input' || e.target.id === 'star-a-input' || e.target.id === 'star-r-input'){

    if(e.target.id === 'star-s-input') mockInterviewState.starS = e.target.value;

    if(e.target.id === 'star-t-input') mockInterviewState.starT = e.target.value;

    if(e.target.id === 'star-a-input') mockInterviewState.starA = e.target.value;

    if(e.target.id === 'star-r-input') mockInterviewState.starR = e.target.value;

    if(mockInterviewState.starScenarioId){

      ensureExtendedState();

      const curStar = {

        s: mockInterviewState.starS || '',

        t: mockInterviewState.starT || '',

        a: mockInterviewState.starA || '',

        r: mockInterviewState.starR || ''

      };

      mockInterviewState.starDraftsByScenario[mockInterviewState.starScenarioId] = curStar;

      state.starDrafts[mockInterviewState.starScenarioId] = curStar;

      saveState(state);

    }

  }

});

// Synchronize line-number gutter scroll position with textarea scroll

document.addEventListener('scroll', function(e){

  if(e.target && e.target.id && e.target.classList && e.target.classList.contains('code-editor')){

    const gut = document.getElementById(e.target.id + '-gutter');

    if(gut) gut.scrollTop = e.target.scrollTop;

  }

}, true);

// Keyboard shortcuts: Ctrl+Enter to run/verify code, Space to flip card, 1..4 to rate card

document.addEventListener('keydown', function(e){

  if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){
    const runSelectors = [
      '[data-lesson-verify]',
      '[data-lesson-verify-cmd]',
      '[data-py-run-task]',
      '[data-prac-run]',
      '[data-boss-run]',
      '[data-hr-task-run]',
      '[data-mock-run]',
      '[data-ti-ide-run]',
      '#run-btn',
      '[data-run-lab-scratchpad]'
    ];
    for(const sel of runSelectors){
      const btn = document.querySelector(sel);
      if(btn){ e.preventDefault(); btn.click(); return; }
    }
  }

  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';

  if(e.key === 'Tab' && e.target && (e.target.id === 'skill-lab-scratchpad' || (e.target.classList && e.target.classList.contains('code-editor')))){

    e.preventDefault();

    const ta = e.target;

    const s = ta.selectionStart;

    const end = ta.selectionEnd;

    ta.value = ta.value.substring(0, s) + '    ' + ta.value.substring(end);

    ta.selectionStart = ta.selectionEnd = s + 4;

    try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch(err){}

    return;

  }

  if(tag === 'textarea' || tag === 'input' || tag === 'select') return;

  if(e.key === 'Escape'){

    if(typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped){

      e.preventDefault();

      cardsHubState.flipped = false;

      saveCardsHubPosState();

      try { playSound('flip'); } catch(_e){}

      const cardEl = document.getElementById('srs-active-card');

      if(cardEl && typeof animateCardFlip === 'function'){

        animateCardFlip(cardEl, false);

      } else {

        render();

      }

      return;

    }

    if(typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped){

      e.preventDefault();

      pySkillViewState.cardFlipped = false;

      try { playSound('flip'); } catch(_e){}

      const cardEl = document.getElementById('srs-active-card');

      if(cardEl && typeof animateCardFlip === 'function'){

        animateCardFlip(cardEl, false);

      } else {

        render();

      }

      return;

    }

    if(document.getElementById('ide-note-modal')){

      closeIdeNoteModal();

      return;

    }

    if(typeof isSettingsModalOpen !== 'undefined' && isSettingsModalOpen){

      closeSettingsModal();

      return;

    }

    const popover = document.getElementById('path-anchored-popover');

    const backdrop = document.getElementById('path-popover-backdrop');

    if(backdrop) backdrop.style.display = 'none';

    if(popover && popover.style && popover.style.display !== 'none'){

      popover.style.display = 'none';

      const returnId = popover.getAttribute('data-return-focus-unit');

      const returnNode = Array.from(document.querySelectorAll('.hex-3d-node')).find(node => node.getAttribute('data-unit-id') === returnId);

      if(returnNode && typeof returnNode.focus === 'function') returnNode.focus();

      return;

    }

  }

  const focusedPathNode = e.target && e.target.closest ? e.target.closest('.hex-3d-node') : null;

  if(focusedPathNode && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')){

    const nodes = Array.from(document.querySelectorAll('.hex-3d-node'));

    const currentIndex = nodes.indexOf(focusedPathNode);

    let nextIndex = currentIndex;

    if(e.key === 'ArrowDown') nextIndex = Math.min(nodes.length - 1, currentIndex + 1);

    else if(e.key === 'ArrowUp') nextIndex = Math.max(0, currentIndex - 1);

    else if(e.key === 'Home') nextIndex = 0;

    else if(e.key === 'End') nextIndex = nodes.length - 1;

    if(nextIndex !== currentIndex && nodes[nextIndex]){

      e.preventDefault();

      nodes[nextIndex].focus();

      nodes[nextIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });

      return;

    }

  }

  // Горячая клавиша Enter на дашборде для мгновенного запуска dominant CTA без мыши

  if(e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey){

    const activeModal = document.querySelector('.modal[style*="display: block"], #bug-report-modal, #settings-modal, #path-anchored-popover:not([style*="display: none"])');

    if(!activeModal){

      const dominantCta = document.querySelector('.dashboard-container .btn-dominant-cta, .dashboard-container .cocoon-focus-cta');

      if(dominantCta){

        e.preventDefault();

        dominantCta.click();

        return;

      }

    }

  }

  if((e.key === 'Enter' || e.code === 'Space') && e.target && e.target.closest && (e.target.closest('[data-direct-unit]') || e.target.closest('.hex-3d-node') || e.target.closest('.hex-challenge-node') || e.target.closest('[data-gate-track]') || e.target.closest('.path-popover-step') || e.target.closest('.pro-lesson-row') || e.target.closest('[data-pro-start]'))){
    e.preventDefault();
    const clickEv = (typeof MouseEvent !== 'undefined') ? new MouseEvent('click', { bubbles: true, cancelable: true }) : { type: 'click', bubbles: true };
    (e.target.closest('[data-direct-unit]') || e.target.closest('[data-gate-track]') || e.target.closest('.hex-challenge-node') || e.target.closest('.hex-3d-node') || e.target.closest('.path-popover-step') || e.target.closest('.pro-lesson-row') || e.target.closest('[data-pro-start]')).dispatchEvent(clickEv);
    return;
  }

  if((e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') && !e.ctrlKey && !e.metaKey && !e.altKey){

    const rescueBtn = document.querySelector('[data-py-rescue-card], [data-hub-rescue]');

    if(rescueBtn){ e.preventDefault(); rescueBtn.click(); return; }

  }

  if(e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'){

    const srsNoteCta = document.querySelector('[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]');

    if(srsNoteCta){ e.preventDefault(); srsNoteCta.click(); return; }

    const isFlippedHub = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped);

    const isFlippedSkill = (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    if(isFlippedHub){

      const rateGoodBtn = document.querySelector('[data-hub-rate="3"]');

      if(rateGoodBtn){ e.preventDefault(); rateGoodBtn.click(); return; }

    }

    if(isFlippedSkill){

      const rateGoodBtn = document.querySelector('[data-py-rate-card="3"]');

      if(rateGoodBtn){ e.preventDefault(); rateGoodBtn.click(); return; }

    }

    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');

    if(flipBtn){ e.preventDefault(); flipBtn.click(); return; }

    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');

    if(pyNextBtn){ e.preventDefault(); pyNextBtn.click(); return; }

  }

  if(e.key === 'ArrowLeft'){

    if(typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.hubTab === 'notes' && (currentRoute().indexOf('/cards') === 0 || currentRoute().indexOf('/notes-review') === 0)){

      const prevChunk = document.querySelector('[data-srs-note-chunk-prev]:not([disabled])');

      if(prevChunk){ e.preventDefault(); prevChunk.click(); return; }

      const prevStep = document.querySelector('[data-srs-note-prev-step]:not([disabled])');

      if(prevStep){ e.preventDefault(); prevStep.click(); return; }

    }

    const isFlippedHub = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped);

    const isFlippedSkill = (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    if(isFlippedHub || isFlippedSkill){

      const flipBackBtn = document.querySelector('.fc-flip-back-btn, [data-hub-turn-back]');

      if(flipBackBtn){ e.preventDefault(); flipBackBtn.click(); return; }

    }

    const prevBtn = document.querySelector('[data-py-prev-card]:not([disabled]), [data-hub-prev]:not([disabled])');

    if(prevBtn){ e.preventDefault(); prevBtn.click(); return; }

  }

  if(e.key === 'ArrowRight'){

    if(typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.hubTab === 'notes' && (currentRoute().indexOf('/cards') === 0 || currentRoute().indexOf('/notes-review') === 0)){

      const nextCta = document.querySelector('[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]');

      if(nextCta){ e.preventDefault(); nextCta.click(); return; }

    }

    const isFlippedHub = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped);

    const isFlippedSkill = (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    if(isFlippedHub || isFlippedSkill){

      const easyBtn = document.querySelector('[data-py-rate-card="4"], [data-hub-rate="4"]') || document.querySelector('[data-py-rate-card="3"], [data-hub-rate="3"]');

      if(easyBtn){ e.preventDefault(); easyBtn.click(); return; }

    }

    const nextBtn = document.querySelector('[data-py-next-card]:not([disabled]), [data-hub-next]:not([disabled])');

    if(nextBtn){ e.preventDefault(); nextBtn.click(); return; }

  }

  const digitKey = (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4')
    ? e.key
    : (e.code === 'Digit1' || e.code === 'Numpad1' ? '1' : (e.code === 'Digit2' || e.code === 'Numpad2' ? '2' : (e.code === 'Digit3' || e.code === 'Numpad3' ? '3' : (e.code === 'Digit4' || e.code === 'Numpad4' ? '4' : ''))));

  if(digitKey){

    const isFlippedHub = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped);

    const isFlippedSkill = (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    const taskRateDock = document.querySelector('.zen-rate-dock');
    if(taskRateDock){
      if(digitKey === '1'){
        const trAgain = taskRateDock.querySelector('[data-rate-task-srs$=":again"]');
        if(trAgain){ e.preventDefault(); trAgain.click(); return; }
      } else if(digitKey === '2'){
        const trGood = taskRateDock.querySelector('[data-rate-task-srs$=":good"]');
        if(trGood){ e.preventDefault(); trGood.click(); return; }
      } else if(digitKey === '3' || digitKey === '4'){
        const trEasy = taskRateDock.querySelector('[data-rate-task-srs$=":easy"]');
        if(trEasy){ e.preventDefault(); trEasy.click(); return; }
      }
    }

    if(typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.hubTab === 'notes' && (currentRoute().indexOf('/cards') === 0 || currentRoute().indexOf('/notes-review') === 0)){

      if(digitKey === '1'){

        const nr = document.querySelector('[data-srs-note-reset]');

        if(nr){ e.preventDefault(); nr.click(); return; }

      } else if(digitKey === '2'){

        const np = document.querySelector('[data-srs-note-pass]');

        if(np){ e.preventDefault(); np.click(); return; }

      } else if(digitKey === '3' || digitKey === '4'){

        const ne = document.querySelector('[data-srs-note-easy]');

        if(ne){ e.preventDefault(); ne.click(); return; }

      }

    }

    if(isFlippedHub || isFlippedSkill){

      let rateBtn = document.querySelector(`[data-hotkey="${digitKey}"]`);

      if(!rateBtn){

        let rateSel = `[data-py-rate-card="${digitKey}"], [data-hub-rate="${digitKey}"]`;

        if(digitKey === '1' || digitKey === '2'){

          rateSel += `, [data-py-rate-card="hard"], [data-hub-rate="hard"]`;

        } else if(digitKey === '3'){

          rateSel += `, [data-py-rate-card="good"], [data-hub-rate="good"]`;

        } else if(digitKey === '4'){

          rateSel += `, [data-py-rate-card="easy"], [data-hub-rate="easy"]`;

        }

        rateBtn = document.querySelector(rateSel);

      }

      if(rateBtn){ e.preventDefault(); rateBtn.click(); return; }

    }

  }

  if(e.key === 'Enter' && !e.ctrlKey && !e.metaKey){

    const bsNext = document.querySelector('.academy-bottom-sheet [data-lesson-next], .academy-bottom-sheet [data-diag-next], .academy-bottom-sheet [data-py-step-check-next]');

    if(bsNext){ e.preventDefault(); bsNext.click(); return; }

    const srsNoteCta = document.querySelector('[data-srs-note-chunk-more], [data-srs-note-next-step], [data-srs-note-finish]');

    if(srsNoteCta){ e.preventDefault(); srsNoteCta.click(); return; }

    const srsNotePass = document.querySelector('[data-srs-note-pass]');

    if(srsNotePass && typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.hubTab === 'notes'){

      e.preventDefault(); srsNotePass.click(); return;

    }

    const isFlippedHub = (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped);

    const isFlippedSkill = (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    if(isFlippedHub){

      const rateGoodBtn = document.querySelector('[data-hub-rate="3"]');

      if(rateGoodBtn){ e.preventDefault(); rateGoodBtn.click(); return; }

    }

    if(isFlippedSkill){

      const rateGoodBtn = document.querySelector('[data-py-rate-card="3"]');

      if(rateGoodBtn){ e.preventDefault(); rateGoodBtn.click(); return; }

    }

    const flipBtn = document.querySelector('[data-py-flip-card], [data-hub-flip]');

    if(flipBtn){ e.preventDefault(); flipBtn.click(); return; }

    const pyNextBtn = document.querySelector('[data-chunk-more="py"], [data-py-next-step], [data-py-finish-note]');

    if(pyNextBtn){ e.preventDefault(); pyNextBtn.click(); return; }

  }

});

// Mobile touch swipe gestures for interactive flashcards (Hub & Skill cards)

(function initFlashcardTouchGestures(){

  let touchStartX = 0;

  let touchStartY = 0;

  let touchStartTime = 0;

  let activeCard = null;

  let isSwipingCard = false;

  document.addEventListener('touchstart', function(e){

    const card = e.target.closest('.fc-card:not(.srs-note-card)');

    if(!card) return;

    const touch = e.changedTouches ? e.changedTouches[0] : e;

    touchStartX = touch.clientX;

    touchStartY = touch.clientY;

    touchStartTime = Date.now();

    activeCard = card;

    isSwipingCard = false;

    card.style.transition = 'none';

  }, { passive: true });

  document.addEventListener('touchmove', function(e){

    if(!activeCard) return;

    const touch = e.changedTouches ? e.changedTouches[0] : e;

    const dx = touch.clientX - touchStartX;

    const dy = touch.clientY - touchStartY;

    if(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.75){

      isSwipingCard = true;

      const rot = Math.max(-14, Math.min(14, dx * 0.07)).toFixed(2);

      activeCard.style.transform = 'translate3d(' + dx + 'px, ' + (dy * 0.15) + 'px, 0) rotate(' + rot + 'deg)';

      const isFlipped = activeCard.classList.contains('fc-card--flipped') || activeCard.classList.contains('fc-card--Answer') ||

        (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped) ||

        (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

      if(isFlipped){

        if(dx < -25){

          activeCard.style.boxShadow = '0 12px 32px rgba(225,29,72,0.38), 0 0 20px rgba(225,29,72,0.22)';

          activeCard.style.borderColor = 'rgba(244,63,94,0.7)';

        } else if(dx > 25){

          activeCard.style.boxShadow = (typeof isLightThemeActive === 'function' && isLightThemeActive()) ? '0 12px 32px rgba(124,58,237,0.28), 0 0 20px rgba(124,58,237,0.16)' : '0 12px 32px rgba(16,185,129,0.38), 0 0 20px rgba(16,185,129,0.22)';
          activeCard.style.borderColor = (typeof isLightThemeActive === 'function' && isLightThemeActive()) ? 'rgba(124,58,237,0.75)' : 'rgba(52,211,153,0.8)';

        } else {

          activeCard.style.boxShadow = '';

          activeCard.style.borderColor = '';

        }

      }

    }

  }, { passive: true });

  document.addEventListener('touchend', function(e){

    if(!activeCard) return;

    const card = activeCard;

    activeCard = null;

    const touch = e.changedTouches ? e.changedTouches[0] : e;

    const dx = touch.clientX - touchStartX;

    const dy = touch.clientY - touchStartY;

    const dt = Date.now() - touchStartTime;

    const isFlipped = card.classList.contains('fc-card--flipped') || card.classList.contains('fc-card--Answer') ||

      (typeof cardsHubState !== 'undefined' && cardsHubState && cardsHubState.flipped) ||

      (typeof pySkillViewState !== 'undefined' && pySkillViewState && pySkillViewState.tab === 'cards' && pySkillViewState.cardFlipped);

    // Горизонтальный свайп: |dx| > 50px при преобладании горизонтального вектора

    if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.15 && dt < 700){

      if(dx < -50){

        // Свайп влево

        if(isFlipped){

          // Ответная сторона: Снова (1)

          card.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.4, 1), opacity 0.2s';

          card.style.transform = 'translate3d(-120%, 0, 0) rotate(-16deg)';

          card.style.opacity = '0';

          try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(15); else if(navigator.vibrate) navigator.vibrate(15); } catch(_e){}

          setTimeout(function(){

            card.style.transform = ''; card.style.opacity = ''; card.style.boxShadow = ''; card.style.borderColor = '';

            const againBtn = document.querySelector('[data-py-rate-card="1"], [data-hub-rate="1"]');

            if(againBtn) againBtn.click();

          }, 180);

          return;

        } else {

          // Лицевая сторона: перевернуть к ответу

          card.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';

          card.style.transform = ''; card.style.boxShadow = ''; card.style.borderColor = '';

          const flipBtn = card.querySelector('[data-hub-flip]') || document.querySelector('[data-hub-flip], [data-py-flip-card]');

          if(flipBtn){

            try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(12); } catch(_e){}

            flipBtn.click();

            return;

          }

        }

      } else {

        // Свайп вправо

        if(isFlipped){

          // Ответная сторона: Легко (+10 XP) или Хорошо (+5 XP)

          card.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.4, 1), opacity 0.2s';

          card.style.transform = 'translate3d(120%, 0, 0) rotate(16deg)';

          card.style.opacity = '0';

          try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(15); else if(navigator.vibrate) navigator.vibrate([10, 25]); } catch(_e){}

          card.style.transform = ''; card.style.opacity = ''; card.style.boxShadow = ''; card.style.borderColor = '';

          const easyBtn = document.querySelector('[data-py-rate-card="4"], [data-hub-rate="4"]') || document.querySelector('[data-py-rate-card="3"], [data-hub-rate="3"]');

          if(easyBtn) easyBtn.click();

          return;

        } else {

          // Лицевая сторона: перевернуть к ответу

          card.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';

          card.style.transform = ''; card.style.boxShadow = ''; card.style.borderColor = '';

          const flipBtn = card.querySelector('[data-hub-flip]') || document.querySelector('[data-hub-flip], [data-py-flip-card]');

          if(flipBtn){

            try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(12); } catch(_e){}

            flipBtn.click();

            return;

          }

        }

      }

    } else if(dy < -45 && Math.abs(dy) > Math.abs(dx) * 1.2 && dt < 600 && !isFlipped){

      // Вертикальный свайп вверх на вопросе -> перевернуть к ответу

      card.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';

      card.style.transform = ''; card.style.boxShadow = ''; card.style.borderColor = '';

      const flipBtn = card.querySelector('[data-hub-flip]') || document.querySelector('[data-hub-flip], [data-py-flip-card]');

      if(flipBtn){

        try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(12); } catch(_e){}

        flipBtn.click();

        return;

      }

    }

    // Rebound только если карточка действительно сдвигалась при свайпе (0 дерганий при клике)
    if(isSwipingCard){
      card.style.transition = 'transform 0.32s cubic-bezier(0.2, 0.85, 0.35, 1), box-shadow 0.25s, border-color 0.25s';
      card.style.transform = '';
      card.style.boxShadow = '';
      card.style.borderColor = '';
      setTimeout(function(){
        try { if(card) card.style.transition = ''; } catch(_e){}
      }, 340);
    } else {
      card.style.transition = '';
      card.style.transform = '';
      card.style.boxShadow = '';
      card.style.borderColor = '';
    }

  }, { passive: true });

  document.addEventListener('touchcancel', function(){

    if(activeCard){

      activeCard.style.transition = 'transform 0.3s ease-out, box-shadow 0.25s, border-color 0.25s';

      activeCard.style.transform = '';

      activeCard.style.boxShadow = '';

      activeCard.style.borderColor = '';

      activeCard = null;

    }

  }, { passive: true });

})();


// Mobile touch swipe gestures for Mobile Navigation Drawer (Open & Close)
(function initMobileDrawerSwipeGestures(){
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let isTrackingOpenSwipe = false;
  let isTrackingCloseSwipe = false;
  let drawerPanelEl = null;

  document.addEventListener('touchstart', function(e){
    if(!e.touches || e.touches.length > 1) return;
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();
    isTrackingOpenSwipe = false;
    isTrackingCloseSwipe = false;
    drawerPanelEl = null;

    const drawerModal = document.getElementById('mobile-drawer-modal');
    if(drawerModal && !drawerModal.classList.contains('is-closing')){
      drawerPanelEl = drawerModal.querySelector('.mobile-side-drawer-panel');
      isTrackingCloseSwipe = true;
    } else {
      if(window.innerWidth <= 880){
        if(e.target.closest('input, textarea, select, .monaco-editor, .cm-editor, .zen-code-area, [contenteditable="true"]')) return;
        if(e.target.closest('.fc-card:not(.srs-note-card)')) return;

        if(touchStartX <= 75 || e.target.closest('.topbar, .topbar-menu-btn')){
          isTrackingOpenSwipe = true;
        }
      }
    }
  }, { passive: true });

  document.addEventListener('touchmove', function(e){
    if(!e.touches || e.touches.length > 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    if(isTrackingCloseSwipe && drawerPanelEl){
      if(dx < 0 && Math.abs(dx) > Math.abs(dy) * 0.85){
        drawerPanelEl.style.transition = 'none';
        drawerPanelEl.style.transform = 'translateX(' + dx + 'px)';
      }
    } else if(isTrackingOpenSwipe){
      if(dx > 55 && Math.abs(dx) > Math.abs(dy) * 1.2){
        isTrackingOpenSwipe = false;
        if(typeof openMobileDrawer === 'function'){
          openMobileDrawer();
          try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(15); else if(navigator.vibrate) navigator.vibrate(15); } catch(_e){}
        }
      }
    }
  }, { passive: true });

  document.addEventListener('touchend', function(e){
    const touch = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : (e.touches ? e.touches[0] : null);
    if(!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    const dt = Date.now() - touchStartTime;

    if(isTrackingCloseSwipe && drawerPanelEl){
      if((dx < -45 || (dx < -25 && dt < 350)) && Math.abs(dx) > Math.abs(dy) * 0.75){
        if(typeof closeMobileDrawer === 'function'){
          closeMobileDrawer();
          try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(12); else if(navigator.vibrate) navigator.vibrate(12); } catch(_e){}
        }
      } else {
        drawerPanelEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
        drawerPanelEl.style.transform = '';
      }
      isTrackingCloseSwipe = false;
      drawerPanelEl = null;
    } else if(isTrackingOpenSwipe){
      if(dx > 35 && Math.abs(dx) > Math.abs(dy) * 1.1 && dt < 450){
        if(typeof openMobileDrawer === 'function'){
          openMobileDrawer();
          try { if(typeof triggerTactileHaptic === 'function') triggerTactileHaptic(15); else if(navigator.vibrate) navigator.vibrate(15); } catch(_e){}
        }
      }
      isTrackingOpenSwipe = false;
    }
  }, { passive: true });

  document.addEventListener('touchcancel', function(){
    if(drawerPanelEl){
      drawerPanelEl.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
      drawerPanelEl.style.transform = '';
      drawerPanelEl = null;
    }
    isTrackingOpenSwipe = false;
    isTrackingCloseSwipe = false;
  }, { passive: true });
})();

// Register PWA Service Worker (HTTP/HTTPS only to prevent file:// SecurityError)

if('serviceWorker' in navigator && location.protocol.startsWith('http')){

  window.addEventListener('load', function(){

    navigator.serviceWorker.register('sw.js?v=146').then(function(reg){

      try { reg.update(); } catch(_e){}

    }).catch(function(){});

  });

}

// Sync theme icon before unified initial boot render
applyThemeIcon();

// Grill-Me Approved: Cool-down modal/flow & Enter hotkey for sidebar


document.addEventListener('keydown', function(e){
  // If Enter pressed outside of inputs/textareas, trigger primary action
  if(e.key === 'Enter' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable){
    const heroBtn = document.querySelector('#sidebar-hero-action-container .dominant-btn') || document.querySelector('#sidebar-hero-action-container .card-laser');
    if(heroBtn && !document.querySelector('.modal.is-open, .search-modal-backdrop.is-open')){
      heroBtn.click();
    }
  }
});

// ==================== ZEN SILK SERPENTINE CONTROLLERS ====================
let _currentSilkData = null;

function positionSilkPopover(triggerEl){
  const sheet = document.getElementById('silkSheet');
  if(!sheet) return;
  const wrap = document.querySelector('.path-serpentine-wrap');
  if(triggerEl && wrap){
    const wrapBox = wrap.getBoundingClientRect();
    const nodeBox = triggerEl.getBoundingClientRect();
    const popoverW = Math.min(410, window.innerWidth - 20);
    
    let left = (nodeBox.left + nodeBox.width / 2 - wrapBox.left) - (popoverW / 2);
    left = Math.max(12, Math.min(left, wrapBox.width - popoverW - 12));
    
    const estH = sheet.offsetHeight || 200;
    let top = (nodeBox.top - wrapBox.top) - estH - 14;
    if(top < 10){
      top = (nodeBox.bottom - wrapBox.top) + 14;
      sheet.classList.add('popover-below');
    } else {
      sheet.classList.remove('popover-below');
    }
    
    sheet.style.top = Math.round(top) + 'px';
    sheet.style.left = Math.round(left) + 'px';

    const arrow = sheet.querySelector('.popover-arrow');
    if(arrow){
      const beadCenterX = (nodeBox.left + nodeBox.width / 2 - wrapBox.left);
      const arrowLeft = beadCenterX - left - 6;
      arrow.style.left = Math.max(16, Math.min(popoverW - 24, arrowLeft)) + 'px';
    }
  }
}

window.openSilkSheet = function(uid, title, desc, status, customRoute, triggerEl){
  _currentSilkData = { uid, title, desc, status, customRoute, targetSkillId: null };
  const sheet = document.getElementById('silkSheet');
  const backdrop = document.getElementById('silkBackdrop');
  if(!sheet || !backdrop) return;

  const titleEl = document.getElementById('sheetTitle');
  const tagEl = document.getElementById('sheetTag');
  const descEl = document.getElementById('sheetDesc');
  const btn = document.getElementById('silkBtn');
  const chipsEl = document.getElementById('sheetTechChips');
  const pctEl = document.getElementById('sheetPct');
  const isLightTheme = typeof isLightThemeActive === 'function' ? isLightThemeActive() : (document.documentElement.getAttribute('data-theme') === 'light');
  const clrEmerald = isLightTheme ? '#6d28d9' : '#34d399';
  const clrAmber = isLightTheme ? '#b45309' : '#fbbf24';
  const clrMuted = isLightTheme ? '#64748b' : '#94a3b8';

  if(pctEl){
    pctEl.style.display = 'none';
    pctEl.textContent = '';
  }

  let syllabusSummary = null;

  if(chipsEl){
    chipsEl.innerHTML = '';
    const hrStageObj = (typeof HR_SCREENING_PATH !== 'undefined') ? HR_SCREENING_PATH.find(st => st.id === uid) : null;
    if(hrStageObj){
      chipsEl.className = 'sheet-cl-list hr-stage-step-chips';
      const readMap = (typeof state !== 'undefined' && state.hrReadNotes) || {};
      const knownMap = (typeof state !== 'undefined' && state.hrKnownTerms) || {};
      const solvedMap = (typeof state !== 'undefined' && state.hrSolvedTasks) || {};

      const stNotesDone = hrStageObj.noteIds.filter(id => readMap[id]).length;
      const stCards = getHrStageCards(hrStageObj);
      const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
      const stTasksDone = hrStageObj.taskIds.filter(id => solvedMap[id]).length;

      const firstUnreadNote = hrStageObj.noteIds.find(id => !readMap[id]) || hrStageObj.noteIds[0];
      const firstUnsolvedTask = hrStageObj.taskIds.find(id => !solvedMap[id]) || hrStageObj.taskIds[0];

      const notesDone = stNotesDone === hrStageObj.noteIds.length;
      const cardsDone = stCardsDone === stCards.length;
      const tasksDone = hrStageObj.taskIds.length > 0 ? stTasksDone === hrStageObj.taskIds.length : false;

      chipsEl.innerHTML = `
        <button type="button" class="hr-sheet-step-card ${notesDone ? 'step--done' : ''}" data-hr-path-open-note="${firstUnreadNote}">
          <div class="hr-step-left">
            <span class="hr-step-indicator">${notesDone ? '✓' : '1'}</span>
            <div class="hr-step-content">
              <span class="hr-step-title">📖 Теоретический конспект</span>
              <span class="hr-step-desc">Освоено ${stNotesDone} из ${hrStageObj.noteIds.length} тем · ~15 мин</span>
            </div>
          </div>
          <span class="hr-step-arrow">➔</span>
        </button>

        <button type="button" class="hr-sheet-step-card ${cardsDone ? 'step--done' : ''}" data-hr-path-open-cards="${getHrStageFilterKey(hrStageObj)}">
          <div class="hr-step-left">
            <span class="hr-step-indicator">${cardsDone ? '✓' : '2'}</span>
            <div class="hr-step-content">
              <span class="hr-step-title">🗂 Карточки: ${escapeHtmlStr(hrStageObj.cardLabel)}</span>
              <span class="hr-step-desc">Сдано ${stCardsDone} из ${stCards.length} карточек · ~10 мин</span>
            </div>
          </div>
          <span class="hr-step-arrow">➔</span>
        </button>

        ${hrStageObj.taskIds.length > 0 ? `
          <button type="button" class="hr-sheet-step-card ${tasksDone ? 'step--done' : ''}" data-hr-path-open-task="${firstUnsolvedTask}">
            <div class="hr-step-left">
              <span class="hr-step-indicator">${tasksDone ? '✓' : '3'}</span>
              <div class="hr-step-content">
                <span class="hr-step-title">⚡ Задачи в Zen IDE</span>
                <span class="hr-step-desc">Решено ${stTasksDone} из ${hrStageObj.taskIds.length} задач · ~25 мин</span>
              </div>
            </div>
            <span class="hr-step-arrow">➔</span>
          </button>
        ` : `
          <button type="button" class="hr-sheet-step-card" data-hr-subtab="${hrStageObj.practiceTab}">
            <div class="hr-step-left">
              <span class="hr-step-indicator">3</span>
              <div class="hr-step-content">
                <span class="hr-step-title">🎯 ${escapeHtmlStr(hrStageObj.practiceLabel)}</span>
                <span class="hr-step-desc">Репетиция и тайминг ответа · ~10 мин</span>
              </div>
            </div>
            <span class="hr-step-arrow">➔</span>
          </button>
        `}
      `;
    } else if(uid === 'hr-exam'){
      const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
      chipsEl.className = 'sheet-cl-list hr-screening-checklist';
      const readMap = (typeof state !== 'undefined' && state.hrReadNotes) || {};
      const knownMap = (typeof state !== 'undefined' && state.hrKnownTerms) || {};
      const solvedMap = (typeof state !== 'undefined' && state.hrSolvedTasks) || {};

      const doneNotes = Object.keys(readMap).filter(k => readMap[k]).length;
      const doneCards = Object.keys(knownMap).filter(k => knownMap[k] === true).length;
      const doneTasks = Object.keys(solvedMap).filter(k => solvedMap[k]).length;

      const lastItem = (ui.hrExamLastItem && typeof ui.hrExamLastItem === 'object') ? ui.hrExamLastItem : {
        title: 'Условия оффера: ожидания и формат работы',
        sub: 'Аргументация вилки, пересмотр после испытательного срока и формат договора',
        done: true,
        badge: 'Условия готовы'
      };
      const items = [
        {
          title: 'Самопрезентация и самопитч (90–120с)',
          sub: 'Опыт 2+ года без коммерции через живой FastAPI-проект RecipeAPI',
          done: !!(state && state.hrPitchText && state.hrPitchText.length > 50) || doneNotes >= 1,
          badge: 'Питч готов'
        },
        {
          title: 'Стек: FastAPI, Python 3.12, Celery, Redis',
          sub: 'Асинхронность, фоновые задачи и кэширование в микросервисах',
          done: doneCards >= 8 || doneNotes >= 2,
          badge: 'Стек закрыт'
        },
        {
          title: 'Архитектура: RecipeAPI и Docker',
          sub: 'Чистая архитектура, сервисный слой, DI и контейнеризация',
          done: doneNotes >= 3,
          badge: 'Проект готов'
        },
        {
          title: 'Базы данных: PostgreSQL, Индексы, ACID',
          sub: 'Скрининг-задачи CRM, изоляция транзакций и оптимизация запросов',
          done: doneTasks >= 1 || doneCards >= 12,
          badge: 'Практика сдана'
        },
        lastItem
      ];

      const readyCount = items.filter(x => x.done).length;
      const readyPct = Math.round((readyCount / items.length) * 100);

      chipsEl.innerHTML = `
        <div style="background:${isLightTheme ? 'rgba(124,58,237,0.08)' : 'rgba(16,185,129,0.08)'};border:1px solid ${isLightTheme ? 'rgba(124,58,237,0.3)' : 'rgba(16,185,129,0.3)'};border-radius:12px;padding:8px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:0.75rem;font-weight:800;color:var(--emerald);font-family:var(--font-m);">ГОТОВНОСТЬ К СОЗВОНУ: ${readyCount} ИЗ 5 РУБЕЖЕЙ (${readyPct}%)</span>
          <span style="font-size:0.70rem;color:var(--ink-muted);">${escapeHtmlStr(ui.hrExamSub || 'Screening Prep')}</span>
        </div>
        ${items.map((it, idx) => `
          <div class="hr-sheet-step-card ${it.done ? 'step--done' : ''}" style="cursor:default;margin-bottom:6px;">
            <div class="hr-step-left">
              <span class="hr-step-indicator" style="${it.done ? (isLightTheme ? 'background:rgba(124,58,237,0.14);color:#5b21b6;border-color:#7c3aed;' : 'background:rgba(16,185,129,0.2);color:#34d399;border-color:#10b981;') : ''}">${it.done ? '✓' : (idx + 1)}</span>
              <div class="hr-step-content">
                <span class="hr-step-title" style="font-size:0.84rem;">${it.title}</span>
                <span class="hr-step-desc" style="font-size:0.72rem;">${it.sub}</span>
              </div>
            </div>
            <span style="font-size:0.68rem;font-weight:800;font-family:var(--font-m);color:${it.done ? 'var(--emerald)' : 'var(--ink-muted)'};background:${it.done ? (isLightTheme ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)') : (isLightTheme ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.05)')};padding:2px 8px;border-radius:999px;border:1px solid ${it.done ? (isLightTheme ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.3)') : 'var(--line)'};flex-shrink:0;">
              ${it.done ? '✓ ' + it.badge : 'В процессе'}
            </span>
          </div>
        `).join('')}
      `;
    } else if(uid && typeof ALL_UNITS_COMBINED !== 'undefined'){
      const uObj = ALL_UNITS_COMBINED.find(x => x.id === uid);
      if(uObj && uObj.skills && uObj.skills.length > 0){
        const unitSum = (typeof getUnitCompletionSummary === 'function')
          ? getUnitCompletionSummary(uObj)
          : { isUnitTestPassed: ((state && state.passedUnitTests) || []).includes(uObj.id), allMaterialsDone: false, fullyCompleted: false, unitPct: 0 };
        const isUnitTestPassed = unitSum.isUnitTestPassed;
        const lessonsMeta = uObj.skills.map(s => {
          const sRaw = (s.title || s.name || s.id || '').replace(/^.*?:/, '').trim();
          let mainTitle = sRaw;
          const m = sRaw.match(/^(.*?)\s*\((.*?)\)$/);
          if(m && m[1].trim()){
            mainTitle = m[1].trim();
          }
          const bd = (typeof getSkillCompletionBreakdown === 'function')
            ? getSkillCompletionBreakdown(s.id)
            : { mp: (typeof getSkillMP === 'function') ? getSkillMP(s.id) : 0, allMaterialsDone: false, fullyCompleted: false, doneMaterials: 0 };
          const done = bd.fullyCompleted;
          const materialsDone = bd.allMaterialsDone;
          return { skill: s, rawTitle: sRaw, mainTitle, mp: bd.mp, done, materialsDone, doneMaterials: bd.doneMaterials };
        });

        const totalCount = lessonsMeta.length;
        const doneCount = lessonsMeta.filter(it => it.materialsDone).length;
        const allMaterialsDone = unitSum.allMaterialsDone;
        const allDone = unitSum.fullyCompleted;
        const nextIdx = lessonsMeta.findIndex(it => !it.materialsDone);
        const targetIdx = nextIdx >= 0 ? nextIdx : 0;
        const targetItem = lessonsMeta[targetIdx];
        const unitPct = unitSum.unitPct;

        _currentSilkData.targetSkillId = targetItem ? targetItem.skill.id : null;
        _currentSilkData.needsExamOnly = Boolean(allMaterialsDone && !isUnitTestPassed);
        syllabusSummary = { totalCount, doneCount, allDone, allMaterialsDone, isUnitTestPassed, targetIdx, targetItem, unitPct };

        chipsEl.className = 'sheet-syllabus-list';
        chipsEl.innerHTML = lessonsMeta.map((it, idx) => {
          const numStr = String(idx + 1).padStart(2, '0');
          const isNext = !allMaterialsDone && idx === nextIdx;
          const rowCls = (it.done || it.materialsDone) ? 'syl-row-btn--done' : (isNext ? 'syl-row-btn--next' : 'syl-row-btn--todo');
          let statusHtml = '<span class="syl-status syl-status--todo">—</span>';
          if(it.done){
            statusHtml = '<span class="syl-status syl-status--done">сдан</span>';
          } else if(it.materialsDone){
            statusHtml = '<span class="syl-status syl-status--done">материалы ✓</span>';
          } else if(isNext){
            statusHtml = it.doneMaterials > 0
              ? `<span class="syl-status syl-status--next">${it.mp}% · ▶</span>`
              : '<span class="syl-status syl-status--next">▶ далее</span>';
          } else if(it.doneMaterials > 0){
            statusHtml = `<span class="syl-status syl-status--next">${it.mp}%</span>`;
          }
          return `<button type="button" class="syl-row-btn ${rowCls}" data-py-open-skill="${it.skill.id}" title="${escapeHtmlStr(it.rawTitle)}"><span class="syl-left"><span class="syl-idx">${numStr}</span><span class="syl-name">${escapeHtmlStr(it.mainTitle)}</span></span>${statusHtml}</button>`;
        }).join('');
      }
    }
  }

  if(titleEl) titleEl.textContent = title;
  if(descEl){
    descEl.textContent = desc;
    descEl.style.display = syllabusSummary ? 'none' : (desc ? 'block' : 'none');
  }

  const hrStageCurrent = (typeof HR_SCREENING_PATH !== 'undefined' && uid) ? HR_SCREENING_PATH.find(st => st.id === uid) : null;
  let effectiveVisualStatus = status;

  if (uid === 'hr-exam') {
    const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
    if(tagEl) {
      tagEl.textContent = 'Допуск к скринингу · 5 тем';
      tagEl.style.color = clrEmerald;
    }
    if(titleEl) titleEl.textContent = ui.hrExamTitle || 'Чек-лист готовности к HR-скринингу';
    if(descEl) {
      descEl.style.display = 'block';
      descEl.textContent = ui.hrExamDesc || 'Финальный контроль 5 ключевых тезисов перед выходом на контакт с рекрутером.';
    }
    if(btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      btn.innerHTML = '<span class="silk-btn-label">Начать репетицию питча</span>';
      btn.style.background = '';
      btn.style.border = '';
      btn.style.boxShadow = '';
    }
  } else if (syllabusSummary) {
    const { totalCount, doneCount, allDone, allMaterialsDone, isUnitTestPassed, targetIdx, targetItem, unitPct } = syllabusSummary;
    const isWorking = !allDone && (doneCount > 0 || unitPct > 0 || isUnitTestPassed || status === 'active');
    effectiveVisualStatus = allDone ? 'completed' : (isWorking ? 'active' : 'unlocked');
    const accentColor = allDone ? clrEmerald : (isWorking ? clrAmber : clrMuted);

    if(tagEl) {
      if(allDone){
        tagEl.textContent = `Тема сдана · ${doneCount}/${totalCount}`;
      } else if(isUnitTestPassed && !allMaterialsDone){
        tagEl.textContent = `Зачёт сдан · материалы ${doneCount}/${totalCount}`;
      } else if(allMaterialsDone && !isUnitTestPassed){
        tagEl.textContent = `Материалы ${doneCount}/${totalCount} · нужен зачёт`;
      } else if(isWorking){
        tagEl.textContent = `Тема в работе · ${doneCount}/${totalCount}`;
      } else {
        tagEl.textContent = `Тема не начата · 0/${totalCount}`;
      }
      tagEl.style.color = accentColor;
    }
    if(pctEl) {
      pctEl.style.display = 'block';
      pctEl.textContent = `${unitPct}%`;
      pctEl.style.color = accentColor;
    }
    if(btn && targetItem) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      if(allMaterialsDone && !isUnitTestPassed){
        btn.innerHTML = `<span class="silk-btn-label">Сдать рубежный зачёт</span>`;
      } else {
        const targetNum = String(targetIdx + 1).padStart(2, '0');
        const verb = allDone ? 'Повторить' : (unitPct > 0 ? 'Продолжить' : 'Начать');
        btn.innerHTML = `<span class="silk-btn-label">${verb}: ${targetNum} · ${escapeHtmlStr(targetItem.mainTitle)}</span>`;
      }
      btn.style.background = '';
      btn.style.border = '';
      btn.style.borderRadius = '';
      btn.style.color = '';
      btn.style.boxShadow = '';
    }
  } else if (status === 'completed') {
    if(tagEl) {
      tagEl.textContent = hrStageCurrent
        ? `Этап ${hrStageCurrent.stepNum} из ${HR_SCREENING_PATH.length} сдан · 100%`
        : 'Этап сдан · 100%';
      tagEl.style.color = clrEmerald;
    }
    if(descEl) descEl.style.display = 'none';
    if(btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      btn.innerHTML = `<span class="silk-btn-label">${hrStageCurrent ? 'Повторить материалы этапа' : 'Повторить'}</span>`;
      btn.style.background = '';
      btn.style.border = '';
      btn.style.borderRadius = '';
      btn.style.color = '';
      btn.style.boxShadow = '';
    }
  } else if (status === 'active') {
    if(tagEl) {
      tagEl.textContent = hrStageCurrent
        ? `В фокусе · Этап ${hrStageCurrent.stepNum} из ${HR_SCREENING_PATH.length}`
        : 'В фокусе · Текущая тема';
      tagEl.style.color = clrAmber;
    }
    if(btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      btn.innerHTML = `<span class="silk-btn-label">${hrStageCurrent ? 'Продолжить этап' : 'Продолжить'}</span>`;
      btn.style.background = '';
      btn.style.border = '';
      btn.style.borderRadius = '';
      btn.style.color = '';
      btn.style.boxShadow = '';
    }
  } else if (status === 'exam') {
    if(tagEl) {
      tagEl.textContent = 'Рубежный зачёт · Аттестация';
      tagEl.style.color = clrAmber;
    }
    if(btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary';
      btn.innerHTML = '<span class="silk-btn-label">Начать аттестацию</span>';
      btn.style.background = isLightTheme ? '' : 'linear-gradient(180deg, rgba(245, 158, 11, 0.28) 0%, rgba(180, 83, 9, 0.25) 100%)';
      btn.style.border = isLightTheme ? '' : '1.5px solid rgba(251, 191, 36, 0.65)';
      btn.style.boxShadow = '';
    }
  } else {
    if(tagEl) {
      tagEl.textContent = hrStageCurrent
        ? `Доступен · Этап ${hrStageCurrent.stepNum}`
        : 'Доступно к изучению';
      tagEl.style.color = clrMuted;
    }
    if(btn) {
      btn.className = 'sheet-action-btn sheet-action-btn--primary dominant-btn';
      btn.innerHTML = `<span class="silk-btn-label">${hrStageCurrent ? 'Начать этап' : 'Начать урок'}</span>`;
      btn.style.background = '';
      btn.style.border = '';
      btn.style.boxShadow = '';
    }
  }

  if(sheet) {
    if(effectiveVisualStatus === 'completed') {
      sheet.style.borderColor = isLightTheme ? 'rgba(124, 58, 237, 0.45)' : 'rgba(52, 211, 153, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(16, 185, 129, 0.18)';
    } else if(effectiveVisualStatus === 'active' || effectiveVisualStatus === 'exam') {
      sheet.style.borderColor = isLightTheme ? 'rgba(217, 119, 6, 0.48)' : 'rgba(245, 158, 11, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(245, 158, 11, 0.20)';
    } else {
      sheet.style.borderColor = isLightTheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(100, 116, 139, 0.45)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75)';
    }
  }
  positionSilkPopover(triggerEl);
  backdrop.classList.add('open');
  sheet.classList.add('open');
};

window.openChapterSheet = function(chapNum, chapTitle, doneCount, totalCount, chapStatus, triggerEl){
  _currentSilkData = { type: 'chapter', chapNum, chapTitle, doneCount, totalCount, chapStatus };
  const sheet = document.getElementById('silkSheet');
  const backdrop = document.getElementById('silkBackdrop');
  if(!sheet || !backdrop) return;

  const titleEl = document.getElementById('sheetTitle');
  const tagEl = document.getElementById('sheetTag');
  const descEl = document.getElementById('sheetDesc');
  const btn = document.getElementById('silkBtn');
  const chipsEl = document.getElementById('sheetTechChips');
  const pctEl = document.getElementById('sheetPct');
  const isLightTheme = typeof isLightThemeActive === 'function' ? isLightThemeActive() : (document.documentElement.getAttribute('data-theme') === 'light');
  const clrEmerald = isLightTheme ? '#6d28d9' : '#34d399';
  const clrAmber = isLightTheme ? '#b45309' : '#fbbf24';
  const clrMuted = isLightTheme ? '#64748b' : '#94a3b8';

  const doneN = Number(doneCount) || 0;
  const totalN = Math.max(1, Number(totalCount) || 1);
  const chapPct = Math.round((doneN / totalN) * 100);
  const isChapDone = chapStatus === 'done' || chapStatus === 'completed' || doneN >= totalN;

  if(chipsEl){
    chipsEl.innerHTML = '';
    chipsEl.className = '';
  }
  if(pctEl){
    pctEl.style.display = 'block';
    pctEl.textContent = `${chapPct}%`;
    pctEl.style.color = isChapDone ? clrEmerald : (chapStatus === 'active' ? clrAmber : clrMuted);
  }
  if(titleEl) titleEl.textContent = `Глава ${chapNum} · ${chapTitle}`;
  if(descEl) {
    descEl.style.display = 'block';
    descEl.textContent = `Освоено ${doneN} из ${totalN} тем главы. Все темы открыты для прохождения.`;
  }

  if(tagEl) {
    tagEl.textContent = isChapDone
      ? `Глава сдана · ${doneN}/${totalN}`
      : (chapStatus === 'active' ? `Текущая глава · ${doneN}/${totalN}` : `Глава ${chapNum} · ${doneN}/${totalN}`);
    tagEl.style.color = isChapDone ? clrEmerald : (chapStatus === 'active' ? clrAmber : clrMuted);
  }
  if(btn) {
    btn.className = 'sheet-action-btn sheet-action-btn--primary';
    btn.innerHTML = `<span class="silk-btn-label">${isChapDone ? 'Обзор главы' : 'Перейти к главе'}</span>`;
    btn.style.background = '';
    btn.style.border = '';
    btn.style.boxShadow = '';
  }

  if(sheet) {
    if(isChapDone) {
      sheet.style.borderColor = isLightTheme ? 'rgba(124, 58, 237, 0.45)' : 'rgba(52, 211, 153, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(16, 185, 129, 0.18)';
    } else if(chapStatus === 'active') {
      sheet.style.borderColor = isLightTheme ? 'rgba(217, 119, 6, 0.48)' : 'rgba(245, 158, 11, 0.55)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75), 0 0 24px rgba(245, 158, 11, 0.20)';
    } else {
      sheet.style.borderColor = isLightTheme ? 'rgba(15, 23, 42, 0.14)' : 'rgba(100, 116, 139, 0.45)';
      sheet.style.boxShadow = isLightTheme ? '' : '0 16px 40px rgba(0,0,0,0.75)';
    }
  }
  positionSilkPopover(triggerEl);
  backdrop.classList.add('open');
  sheet.classList.add('open');
};

window.closeSilkSheet = function(){
  const sheet = document.getElementById('silkSheet');
  const backdrop = document.getElementById('silkBackdrop');
  if(sheet) sheet.classList.remove('open');
  if(backdrop) backdrop.classList.remove('open');
  _currentSilkData = null;
};

window.addEventListener('keydown', function(e){
  if(e.key === 'Escape' && typeof window.closeSilkSheet === 'function'){
    window.closeSilkSheet();
  }
});

window.handleSilkActionClick = function(){
  if(!_currentSilkData) return;
  const d = _currentSilkData;
  window.closeSilkSheet();
  if(d.uid === 'hr-exam'){
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'rehearsal';
    mockInterviewState.hrRehearsalSubTab = 'pitch';
    window.location.hash = '#mock';
    render();
    return;
  }

  if(d.uid && typeof HR_SCREENING_PATH !== 'undefined'){
    const hrStageObj = HR_SCREENING_PATH.find(st => st.id === d.uid);
    if(hrStageObj){
      const readMap = (typeof state !== 'undefined' && state.hrReadNotes) || {};
      const knownMap = (typeof state !== 'undefined' && state.hrKnownTerms) || {};
      const solvedMap = (typeof state !== 'undefined' && state.hrSolvedTasks) || {};

      const firstUnreadNote = hrStageObj.noteIds.find(id => !readMap[id]);
      const stCards = getHrStageCards(hrStageObj);
      const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
      const firstUnsolvedTask = hrStageObj.taskIds.find(id => !solvedMap[id]);

      if(firstUnreadNote){
        mockInterviewState.hrSubTab = 'notes';
        mockInterviewState.hrNoteId = firstUnreadNote;
      } else if(stCardsDone < stCards.length){
        mockInterviewState.hrSubTab = 'terms';
        mockInterviewState.hrTermFilter = getHrStageFilterKey(hrStageObj);
        mockInterviewState.hrTermIndex = 0;
        mockInterviewState.hrTermFlipped = false;
      } else if(firstUnsolvedTask){
        mockInterviewState.hrSubTab = 'tasks';
        mockInterviewState.hrTaskId = firstUnsolvedTask;
      } else if(hrStageObj.practiceTab){
        mockInterviewState.hrSubTab = hrStageObj.practiceTab;
      } else {
        mockInterviewState.hrSubTab = 'notes';
        mockInterviewState.hrNoteId = hrStageObj.noteIds[0];
      }
      if(typeof render === 'function') render();
      return;
    }
  }

  if(d.customRoute === '#mock' || d.type === 'hr_exam'){
    mockInterviewState.hrSubTab = 'rehearsal';
    mockInterviewState.hrRehearsalSubTab = 'pitch';
    if(typeof render === 'function') render();
    return;
  }

  if(d.type === 'chapter'){
    const act = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
    if(act){
      act.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const link = act.querySelector('a') || (act.tagName === 'A' ? act : null);
      if(link && link.getAttribute('href')){
        location.hash = link.getAttribute('href');
        return;
      }
    }
    const pill = document.getElementById(`chapter-${d.chapNum}-pill`);
    if(pill) pill.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  if(d.customRoute){
    location.hash = d.customRoute;
    return;
  }

  // Unlocked: free direct navigation to any lesson

  if(d.uid && typeof ALL_UNITS_COMBINED !== 'undefined'){
    const unitObj = ALL_UNITS_COMBINED.find(x => x.id === d.uid);
    if(unitObj){
      const trk = (typeof getTrackForUnit === 'function') ? getTrackForUnit(d.uid) : { routePrefix: 'python' };
      if(d.needsExamOnly){
        location.hash = `#${trk.routePrefix}/unittest/${d.uid}`;
        return;
      }
      const actSk = d.targetSkillId
        ? { id: d.targetSkillId }
        : ((unitObj.skills || []).find(sk => (typeof getSkillMP === 'function' ? getSkillMP(sk.id) : 0) < 100) || (unitObj.skills && unitObj.skills[0]));
      const targetSkId = actSk ? actSk.id : '';
      location.hash = targetSkId ? `#${trk.routePrefix}/skill/${targetSkId}` : `#${trk.routePrefix}`;
    }
  }
};

window.checkHorizonBeacon = function(){
  const beacon = document.getElementById('horizonBeacon');
  const beaconArrow = document.getElementById('beaconArrow');
  const activeTarget = document.getElementById('active-target-lesson') || document.querySelector('.hex-node--active');
  if (!beacon || !activeTarget) {
    if(beacon) beacon.style.display = 'none';
    return;
  }
  const rect = activeTarget.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const inView = (rect.top >= 60 && rect.bottom <= vh - 60);

  if (inView) {
    beacon.style.display = 'none';
  } else {
    beacon.style.display = 'flex';
    if (beaconArrow) {
      beaconArrow.textContent = (rect.top < 60) ? '↑' : '↓';
    }
  }
};

// === Phase 1.2 Delegated Handlers ===
document.addEventListener('click', async function(e){
  const setLimBtn = e.target.closest('[data-set-practice-limit]');
  if(setLimBtn){
    const val = parseInt(setLimBtn.getAttribute('data-set-practice-limit'), 10);
    setPracticeDailyLimit(isNaN(val) ? 0 : val);
    document.querySelectorAll('#settings-modal [data-set-practice-limit]').forEach(b => {
      b.classList.toggle('active', parseInt(b.getAttribute('data-set-practice-limit'), 10) === state.practiceDailyLimit);
    });
    if(typeof renderNav === 'function') renderNav();
    if(typeof render === 'function') render();
    return;
  }

  const openTiCheatBtn = e.target.closest('[data-ti-open-cheat-modal]');
  if(openTiCheatBtn){
    const raw = String(openTiCheatBtn.getAttribute('data-ti-open-cheat-modal') || '');
    const sep = raw.lastIndexOf(':');
    const cheatTaskId = parseInt(openTiCheatBtn.getAttribute('data-ti-cheat-task-id') || '0', 10) || 0;
    if(sep > 0){
      const stId = raw.slice(0, sep);
      const tIdx = parseInt(raw.slice(sep + 1), 10);
      if(!isNaN(tIdx) && typeof openTechCheatModal === 'function'){
        openTechCheatModal(stId, tIdx, cheatTaskId);
      }
    }
    return;
  }

  const tiTimerBtn = e.target.closest('[data-ti-timer-toggle]');
  if(tiTimerBtn){
    e.preventDefault();
    e.stopPropagation();
    const tid = tiTimerBtn.getAttribute('data-ti-timer-toggle');
    const store = window._tiTaskTimers || (window._tiTaskTimers = {});
    const rec = tid ? store[String(tid)] : null;
    if(rec && !rec.solved){
      rec.paused = !rec.paused;
      tiTimerBtn.classList.toggle('is-paused', rec.paused);
      const icoEl = document.getElementById('ti-ide-timer-ico');
      if(icoEl) icoEl.textContent = rec.paused ? '▶' : '⏱';
      tiTimerBtn.title = rec.paused
        ? 'Нажмите, чтобы продолжить таймер'
        : `Ориентир самостоятельного решения: ${Math.round(rec.budgetSec / 60)} мин. Клик — пауза.`;
    }
    return;
  }

  const tiNudgeDismiss = e.target.closest('[data-ti-nudge-dismiss]');
  if(tiNudgeDismiss){
    const tid = tiNudgeDismiss.getAttribute('data-ti-nudge-dismiss');
    if(tid && window._tiTaskTimers && window._tiTaskTimers[String(tid)]){
      window._tiTaskTimers[String(tid)].nudgeDismissed = true;
    }
    const nudgeBox = tiNudgeDismiss.closest('.ti-ide-budget-nudge');
    if(nudgeBox) nudgeBox.remove();
    return;
  }

  if(e.target.closest('[data-ti-nudge-hint]')){
    const hintBtn = document.querySelector('[data-ti-ide-hint]:not([disabled])');
    if(hintBtn) hintBtn.click();
    return;
  }

  if(e.target.closest('[data-ti-nudge-note]')){
    const noteBtn = document.querySelector('[data-ti-open-cheat-modal]');
    if(noteBtn) noteBtn.click();
    return;
  }

  const openNoteBtn = e.target.closest('[data-open-ide-note-modal]');
  if(openNoteBtn){
    const nid = openNoteBtn.getAttribute('data-open-ide-note-modal');
    const tid = parseInt(openNoteBtn.getAttribute('data-note-task-id') || '0', 10) || 0;
    openIdeNoteModal(nid, tid);
    return;
  }

  if(e.target.closest('[data-close-ide-note-modal]') || (e.target && e.target.id === 'ide-note-modal')){
    closeIdeNoteModal();
    return;
  }

  const boostBtn = e.target.closest('[data-boost-note-cards]');
  if(boostBtn){
    const nid = boostBtn.getAttribute('data-boost-note-cards');
    const tid = parseInt(boostBtn.getAttribute('data-boost-task-id') || '0', 10) || 0;
    const rawStep = boostBtn.getAttribute('data-boost-note-step');
    const stepIdx = (rawStep !== null && rawStep !== '' && !isNaN(Number(rawStep))) ? parseInt(rawStep, 10) : undefined;
    const n = boostNoteCardsIntoSrsQueue(nid, tid, stepIdx);
    boostBtn.textContent = n > 0 ? `✓ Поднято в очередь SRS (${n})` : '✓ Карточки уже в очереди SRS';
    boostBtn.disabled = true;
    if(typeof renderNav === 'function') renderNav();
    return;
  }

  const rateTaskBtn = e.target.closest('[data-rate-task-srs]');
  if(rateTaskBtn){
    const raw = String(rateTaskBtn.getAttribute('data-rate-task-srs') || '');
    const parts = raw.split(':');
    const tid = parseInt(parts[0], 10);
    const outcome = parts[1] || 'good';
    const ctx = String(rateTaskBtn.getAttribute('data-rate-ctx') || '');
    const nextTid = rateTaskBtn.getAttribute('data-rate-next-tid') || '';
    const isPracRev = (ctx === 'practice_review');
    if(!isNaN(tid)){
      const entry = recordTaskSrsReview(tid, {
        outcome: outcome,
        explicitRating: true,
        fromPracticeReview: isPracRev,
        skillId: (ctx === 'sprint' && typeof pySkillViewState !== 'undefined' && pySkillViewState) ? pySkillViewState.sid : ''
      });
      if(isPracRev && typeof practiceReviewState !== 'undefined' && practiceReviewState){
        practiceReviewState.lastReviewedTaskId = tid;
        practiceReviewState.lastSrsResult = entry;
      }
      const gradeNum = outcome === 'again' ? 1 : (outcome === 'easy' ? 4 : 3);
      try {
        if(typeof SoundFx !== 'undefined' && SoundFx && typeof SoundFx.playRate === 'function') SoundFx.playRate(gradeNum);
        else if(typeof playSound === 'function') playSound('rate', gradeNum);
      } catch(_e){}
      try { triggerSparksBurst(rateTaskBtn, gradeNum, e); } catch(_e){}
      if(outcome !== 'again'){
        try { triggerSrsDegreeToast(rateTaskBtn, gradeNum, e, outcome === 'easy' ? 14 : 7); } catch(_e){}
      }
      if(typeof showToast === 'function' && entry){
        const days = Number(entry.interval) || 1;
        const dWord = (typeof pluralizeRu === 'function') ? pluralizeRu(days, 'день', 'дня', 'дней') : 'дн.';
        if(outcome === 'again'){
          showToast(`Задача вернётся на повторение через ${days} ${dWord}`, 'info');
        } else {
          showToast(`Отлично! Повтор задачи через ${days} ${dWord}`, 'success');
        }
      }
    }
    if(ctx === 'practice_review' && typeof advancePracticeReviewNextTask === 'function'){
      advancePracticeReviewNextTask();
    } else if(ctx === 'sprint' && typeof advancePySkillFromTask === 'function'){
      advancePySkillFromTask(nextTid);
    } else if(ctx === 'hub' && typeof advancePracticeHubNextTask === 'function'){
      advancePracticeHubNextTask();
    } else {
      if(typeof renderNav === 'function') renderNav();
      if(typeof render === 'function') render();
    }
    return;
  }

  const adjBtn = e.target.closest('[data-adjust-task-srs]');
  if(adjBtn){
    const raw = String(adjBtn.getAttribute('data-adjust-task-srs') || '');
    const parts = raw.split(':');
    const tid = parseInt(parts[0], 10);
    const outcome = parts[1] || 'good';
    if(!isNaN(tid)){
      const entry = recordTaskSrsReview(tid, { outcome, explicitRating: true });
      if(practiceReviewState && practiceReviewState.active){
        practiceReviewState.lastSrsResult = entry;
      } else if(pySkillViewState && pySkillViewState.tab === 'code'){
        pySkillViewState.lastSrsResult = entry;
      } else if(practiceHubState){
        practiceHubState.lastSrsResult = entry;
      }
      if(typeof renderNav === 'function') renderNav();
      if(typeof render === 'function') render();
    }
    return;
  }

  const domBtn = e.target.closest('[data-prac-review-domain]');
  if(domBtn){
    practiceReviewState.domain = domBtn.getAttribute('data-prac-review-domain') || 'all';
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    practiceReviewState._activeDomain = null;
    if(typeof render === 'function') render();
    return;
  }

  if(e.target.closest('[data-prac-review-start]')){
    const q = collectDuePracticeTasksQueue(practiceReviewState.domain, false);
    if(q.length > 0 && typeof _loadPracticeReviewTaskAt === 'function'){
      _loadPracticeReviewTaskAt(q, 0, practiceReviewState.domain);
      if(typeof renderNav === 'function') renderNav();
      if(typeof render === 'function') render();
    }
    return;
  }

  if(e.target.closest('[data-prac-review-exit]')){
    practiceReviewState.active = false;
    practiceReviewState.runStatus = null;
    location.hash = '#/srs';
    if(typeof render === 'function') render();
    return;
  }

  const revRunBtn = e.target.closest('[data-prac-review-run]');
  if(revRunBtn){
    const tid = parseInt(revRunBtn.getAttribute('data-prac-review-run'), 10);
    const tObj = IDE_TASKS_BY_ID[tid];
    const ed = document.getElementById('prac-review-editor');
    const code = (ed && ed.value) ? ed.value : practiceReviewState.codeDraft;
    practiceReviewState.codeDraft = code;
    saveIdeDraft(tid, code);
    practiceReviewState.runStatus = 'running';
    if(typeof render === 'function') render();
    const res = await runIdeTaskVerification(tObj, code);
    practiceReviewState.runStatus = res.passed ? 'pass' : 'fail';
    practiceReviewState.runOutput = res.output;
    if(res.passed){
      const usedHelpFlag = !!(practiceReviewState.usedHelp || (practiceReviewState.hintLevel || 0) >= 2);
      practiceReviewState.lastSrsResult = recordTaskSrsReview(tid, {
        failedAttempts: practiceReviewState.failedAttempts || 0,
        usedHelp: usedHelpFlag,
        fromPracticeReview: true
      });
      practiceReviewState.lastReviewedTaskId = tid;
      practiceReviewState.failedAttempts = 0;
      practiceReviewState.usedHelp = false;
      practiceReviewState.hintLevel = 0;
      setIdeTaskSolved(tid, code);
      awardXp(25);
    } else {
      practiceReviewState.failedAttempts = (practiceReviewState.failedAttempts || 0) + 1;
      practiceReviewState.lastSrsResult = null;
    }
    if(typeof renderNav === 'function') renderNav();
    if(typeof render === 'function') render();
    return;
  }

  if(e.target.closest('[data-prac-review-next]')){
    if(typeof advancePracticeReviewNextTask === 'function') advancePracticeReviewNextTask();
    return;
  }

  const revResetBtn = e.target.closest('[data-prac-review-reset]');
  if(revResetBtn){
    const tid = parseInt(revResetBtn.getAttribute('data-prac-review-reset'), 10);
    const tObj = IDE_TASKS_BY_ID[tid];
    if(tObj){
      practiceReviewState.codeDraft = tObj.initialCode || '';
      saveIdeDraft(tid, practiceReviewState.codeDraft);
      practiceReviewState.runStatus = null;
      practiceReviewState.runOutput = '';
      if(typeof renderNav === 'function') renderNav();
      if(typeof render === 'function') render();
    }
    return;
  }

  if(e.target.closest('[data-prac-review-hint]')){
    practiceReviewState.hintLevel = (practiceReviewState.hintLevel || 0) + 1;
    practiceReviewState.accSocratesOpen = true;
    if(practiceReviewState.hintLevel >= 2) practiceReviewState.usedHelp = true;
    if(typeof render === 'function') render();
    return;
  }

  const revMobTab = e.target.closest('[data-prac-review-mob-tab]');
  if(revMobTab){
    practiceReviewState.mobileTab = revMobTab.getAttribute('data-prac-review-mob-tab') || 'spec';
    if(typeof render === 'function') render();
    return;
  }
});

if (!window._zenBeaconBound) {
  window._zenBeaconBound = true;
  window.addEventListener('scroll', function() {
    if (window.checkHorizonBeacon) window.checkHorizonBeacon();
  }, { passive: true });
  window.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && window.closeSilkSheet) {
      window.closeSilkSheet();
    }
  });
}

(function runUnifiedInitialBoot(){
  const revealApp = function(){
    try {
      if(window.__bootRevealFallback){
        clearTimeout(window.__bootRevealFallback);
        window.__bootRevealFallback = null;
      }
      const rootEl = document.documentElement;
      if(rootEl){
        rootEl.classList.remove('is-booting');
        rootEl.removeAttribute('data-boot-sprint');
      }
    } catch(_e){}
  };

  // 1. Синхронно применяем закэшированный приватный профиль ДО первого кадра
  if(typeof hydrateCachedPrivateProfileSync === 'function'){
    hydrateCachedPrivateProfileSync();
  }

  // 2. Сразу параллельно запрашиваем актуальный auth/profile с сервера
  if(typeof loadAuthAndPrivateProfile === 'function'){
    loadAuthAndPrivateProfile();
  }

  let initialRendered = false;
  let renderedBeforeTasksReady = false;
  const doFirstRender = function(){
    if(initialRendered) return;
    initialRendered = true;
    window.__initialBootRenderedOnce = true;
    if(!window.__IDE_TASKS_READY__) renderedBeforeTasksReady = true;
    window.__isInitialBootRender = true;
    try {
      render();
    } finally {
      window.__isInitialBootRender = false;
    }
    const scheduleReveal = function(){
      if(typeof requestAnimationFrame === 'function'){
        requestAnimationFrame(function(){ requestAnimationFrame(revealApp); });
      } else {
        revealApp();
      }
    };
    if(typeof document !== 'undefined' && document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function'){
      Promise.race([
        document.fonts.ready,
        new Promise(function(resolve){ setTimeout(resolve, 180); })
      ]).then(scheduleReveal, scheduleReveal);
    } else {
      scheduleReveal();
    }
  };

  if(!window.__IDE_TASKS_READY__ && typeof ensureIdeTasksLoaded === 'function'){
    const tasksPromise = ensureIdeTasksLoaded();
    const _bootH = (typeof location !== 'undefined' && location.hash) ? location.hash : '';
    const _needsTasksForBoot = (_bootH.indexOf('/mock') !== -1 || _bootH.indexOf('/path') !== -1 || _bootH.indexOf('/practice') !== -1 || _bootH.indexOf('/skill/') !== -1 || _bootH.indexOf('/lesson/') !== -1);
    const bootWaitTimeout = new Promise(function(resolve){ setTimeout(resolve, _needsTasksForBoot ? 1100 : 450); });
    Promise.race([tasksPromise, bootWaitTimeout]).then(doFirstRender, doFirstRender);
    tasksPromise.then(function(){
      if(renderedBeforeTasksReady && typeof runSilentUiRerender === 'function'){
        renderedBeforeTasksReady = false;
        const curH = (typeof location !== 'undefined' && location.hash) ? location.hash : '';
        if(!document.getElementById('ti-ide-editor') && !document.getElementById('py-skill-editor')){
          if(curH.indexOf('/path') === 0 || curH.indexOf('#/path') === 0 || curH.indexOf('/practice') === 0 || curH.indexOf('#/practice') === 0 || curH.indexOf('/mock') === 0 || curH.indexOf('#/mock') === 0){
            runSilentUiRerender();
          } else if(typeof renderNav === 'function'){
            renderNav();
          }
        }
      }
    }).catch(function(){});
  } else {
    doFirstRender();
  }
})();

})();

/* === SSOT UI EVENT DELEGATION === */
if (typeof document !== 'undefined' && !window.__uiDelegationBound) {
  window.__uiDelegationBound = true;
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    const stopEl = t.closest('[data-ui-stop="1"]');
    if (stopEl && !t.closest('[data-ui-click]')) {
      e.stopPropagation();
      return;
    }
    const el = t.closest('[data-ui-click]');
    if (!el) return;
    const act = el.getAttribute('data-ui-click');
    const arg = el.getAttribute('data-ui-arg') || '';
    if (act === 'close-settings-modal' && typeof closeSettingsModal === 'function') closeSettingsModal();
    else if (act === 'close-finale-modal' && typeof closeFinaleModal === 'function') closeFinaleModal();
    else if (act === 'close-mobile-drawer' && typeof closeMobileDrawer === 'function') closeMobileDrawer();
    else if (act === 'close-mobile-drawer-force' && typeof closeMobileDrawer === 'function') closeMobileDrawer(true);
    else if (act === 'toggle-theme' && typeof toggleTheme === 'function') toggleTheme();
    else if (act === 'reload-page') location.reload();
    else if (act === 'goto-mock') location.hash = '#/mock';
    else if (act === 'focus-matrix-srs' && window.focusMatrixSrs) window.focusMatrixSrs();
    else if (act === 'set-matrix-heat' && window.setMatrixHeatMode) window.setMatrixHeatMode(arg);
    else if (act === 'set-dash-track-filter' && window.setDashTrackFilter) window.setDashTrackFilter(arg);
    else if (act === 'close-echelon-triumph' && typeof closeEchelonTriumphModal === 'function') closeEchelonTriumphModal();
    else if (act === 'open-finale-diploma' && typeof openFinaleDiplomaModal === 'function') openFinaleDiplomaModal();
    else if (act === 'open-finale-portal' && typeof openFinalePortalModal === 'function') openFinalePortalModal();
  });
  document.addEventListener('input', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-ui-input]') : null;
    if (!el) return;
    if (el.getAttribute('data-ui-input') === 'search-matrix-skills' && window.searchMatrixSkills) {
      window.searchMatrixSkills(el.value);
    }
  });
}
/* === /SSOT UI EVENT DELEGATION === */

/* === WAVE23_PARAM_DELEGATION === */
(function() {
  document.addEventListener('click', function(e) {
    const raw = e.target;
    if (!raw || !raw.closest) return;
    const bc = raw.getAttribute && raw.getAttribute('data-ui-backdrop-close');
    if (bc && typeof window[bc] === 'function') { window[bc](); return; }
    const tr = raw.closest('[data-ui-track]');
    if (tr && typeof window.selectKhanTrack === 'function') { window.selectKhanTrack(tr.getAttribute('data-ui-track')); return; }
    const mf = raw.closest('[data-ui-mx-filter]');
    if (mf && typeof window.setMatrixFilter === 'function') { window.setMatrixFilter(mf.getAttribute('data-ui-mx-filter')); return; }
    const fc = raw.closest('[data-ui-finale-cluster]');
    if (fc && typeof window.handleFinaleClusterClick === 'function') { window.handleFinaleClusterClick(Number(fc.getAttribute('data-ui-finale-cluster'))); return; }
    const fl = raw.closest('[data-ui-finale-locked]');
    if (fl && typeof window.openFinaleLockedModal === 'function') {
      const p = (fl.getAttribute('data-ui-finale-locked') || '').split(',').map(Number);
      window.openFinaleLockedModal(p[0], p[1], p[2]);
    }
  });
  document.addEventListener('pointerenter', function(e) {
    const t = e.target && e.target.closest ? e.target.closest('[data-ui-heat-a]') : null;
    if (!t || typeof window.previewMatrixHeatTile !== 'function') return;
    const args = [t.getAttribute('data-ui-heat-a'), t.getAttribute('data-ui-heat-b')];
    if (t.hasAttribute('data-ui-heat-c')) args.push(t.getAttribute('data-ui-heat-c'));
    if (t.hasAttribute('data-ui-heat-d')) args.push(t.getAttribute('data-ui-heat-d'));
    window.previewMatrixHeatTile.apply(window, args);
  }, true);

})();
