function initQuizDeRu() {
    quizDeRu_idx = 0;
    quizDeRu_score = 0;
    quizDeRu_correctCount = 0;
    quizDeRu_wrongCount = 0;
    wrongWords_DeRu = new Set();
    setErrorMode(false);
    quizDeRu_backToFullBtn.style.display = 'none';
    savedStats_DeRu = null;
    fullPool_saved = [];
    currentQuizType = 'de-ru';
    quizDeRu_finished = false;
    quizDeRu_nextBtn.textContent = i18n[currentLang].quizNext;
    total.textContent = activeWordsPool.length;   // ярлыки из обучения/выбора модулей сюда не доходили с верным числом
    updateMistakesBtn('de-ru');
    updateQuizDeRuStats();
    showQuizDeRuItem();
    showScreen('quizDeRuCard');
}

function updateQuizDeRuStats() {
    scoreEl.textContent = quizDeRu_score;
    qnum.textContent = quizDeRu_idx + 1;
    quizDeRu_correct.textContent = quizDeRu_correctCount;
    quizDeRu_wrong.textContent = quizDeRu_wrongCount;
}

function showQuizDeRuItem() {
    updateQuizDeRuStats();
    quizDeRu_selectedChoice = null;
    quizDeRu_currentChoices = [];
    quizDeRu_nextBtn.disabled = true;
    quizDeRu_revealBtn.disabled = false;

    const item = activeWordsPool[quizDeRu_idx];
    quizDeRu_word.innerHTML = colorizeArticle(item.de);

    refreshQuizDeRuCard(); // Тепер ця функція спрацює коректно

    quizDeRu_currentChoices = buildQuizChoices(item);

    renderQuizDeRuChoices();
}

function renderQuizDeRuChoices() {
    const item = activeWordsPool[quizDeRu_idx];
    const correctTranslation = getTranslation(item.tr, currentLang);

    quizDeRu_choices.innerHTML = '';
    quizDeRu_currentChoices.forEach(wordObj => {
        const btn = document.createElement('button');
        btn.className = 'choice';
        btn.type = 'button';
        const translation = getTranslation(wordObj.tr, currentLang);
        btn.textContent = translation;

        if (quizDeRu_selectedChoice) {
            btn.disabled = true;
            if (wordObj.de === item.de) {
                btn.classList.add('correct');
            } else if (wordObj.de === quizDeRu_selectedChoice.de) {
                btn.classList.add('wrong');
            }
        } else {
            btn.onclick = () => selectQuizDeRu(btn, wordObj, item);
        }
        quizDeRu_choices.appendChild(btn);
    });
}

function selectQuizDeRu(btn, selectedObj, item) {
    quizDeRu_selectedChoice = selectedObj;
    quizDeRu_nextBtn.disabled = false;
    Array.from(quizDeRu_choices.children).forEach(b => b.disabled = true);
    quizDeRu_revealBtn.disabled = true;

    const correctTranslation = getTranslation(item.tr, currentLang);
    const isCorrect = (selectedObj.de === item.de);

    if (isCorrect) {
        btn.classList.add('correct');
        playRightSound();
        quizDeRu_score += 10;
        quizDeRu_correctCount++;
    } else {
        btn.classList.add('wrong');
        playWrongSound();
        Array.from(quizDeRu_choices.children).forEach((b, index) => {
            if (quizDeRu_currentChoices[index].de === item.de) {
                b.classList.add('correct');
            }
        });
        quizDeRu_wrongCount++;
        if (!isErrorMode) wrongWords_DeRu.add(item);
        updateMistakesBtn('de-ru');
    }

    updateQuizDeRuInfo(isCorrect, correctTranslation);
    updateQuizDeRuStats();
}

function updateQuizDeRuInfo(isCorrect, correctTranslation) {
    const item = activeWordsPool[quizDeRu_idx];
    let infoHTML = '';

    if (isCorrect) {
        infoHTML = `<strong>${i18n[currentLang].quizResultCorrect}</strong>`;
    } else if (quizDeRu_selectedChoice && quizDeRu_selectedChoice.de === "---REVEALED---") {
        infoHTML = `<strong>${i18n[currentLang].quizResultReveal} ${correctTranslation}.</strong>`;
    } else {
        infoHTML = `<strong>${i18n[currentLang].quizResultWrong}</strong> ${i18n[currentLang].quizResultCorrectIs} <strong>${correctTranslation}</strong>.`;
    }

    const exDE = item.exDE;
    const exTR = getTranslation(item.exTR, currentLang);
    if (exDE) {
        infoHTML += `<br><em>${exDE}</em><br><span style="color:var(--muted)">${exTR || ''}</span>`;
    }
    quizDeRu_info.innerHTML = infoHTML;
}

function refreshQuizDeRuCard() {
    // Если тест завершён — пересобираем финальное сообщение на текущем языке
    if (quizDeRu_finished) {
        const modeLabel = isErrorMode ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>` : '';
        quizDeRu_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} ${i18n[currentLang].quizResultPoints} ${quizDeRu_score}. ${i18n[currentLang].quizResultCorrectCount} ${quizDeRu_correctCount} / ${activeWordsPool.length}.`;
        quizDeRu_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizDeRu_revealBtn.disabled = true;
        qnum.textContent = activeWordsPool.length;
        const item = activeWordsPool[quizDeRu_idx];
        if (item) {
            quizDeRu_word.innerHTML = colorizeArticle(item.de);
            quizDeRu_choices.innerHTML = '';
            quizDeRu_currentChoices.forEach(wordObj => {
                const btn = document.createElement('button');
                btn.className = 'choice';
                btn.type = 'button';
                btn.textContent = getTranslation(wordObj.tr, currentLang);
                btn.disabled = true;
                const isCorrectWord = (wordObj.de === item.de);
                const isSelected = quizDeRu_selectedChoice && (wordObj.de === quizDeRu_selectedChoice.de);
                if (isCorrectWord) btn.classList.add('correct');
                else if (isSelected) btn.classList.add('wrong');
                quizDeRu_choices.appendChild(btn);
            });
        }
        return;
    }

    const item = activeWordsPool[quizDeRu_idx];
    const correctTranslation = getTranslation(item.tr, currentLang);

    quizDeRu_word.innerHTML = colorizeArticle(item.de);

    let posText = getTranslation(item.posTR, currentLang) || getTranslation(item.pos, currentLang);
    quizDeRu_pos.textContent = posText || '...';

    const moduleTitle = getTranslation(ALL_MODULES[item.moduleKey].title, currentLang);
    quizDeRu_moduleTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${moduleTitle}`;

    renderQuizDeRuChoices();

    if (quizDeRu_revealBtn.disabled === true) {
        const isCorrect = (quizDeRu_selectedChoice && quizDeRu_selectedChoice.de === item.de);
        updateQuizDeRuInfo(isCorrect, correctTranslation);
    } else {
        quizDeRu_info.innerHTML = i18n[currentLang].quizInfoDefaultDeRu(cardsCount);
    }
}
