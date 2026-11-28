function initQuizRuDe() {
    quizRuDe_idx = 0;
    quizRuDe_score = 0;
    quizRuDe_correctCount = 0;
    quizRuDe_wrongCount = 0;
    wrongWords_RuDe = new Set();
    setErrorMode(false);
    quizRuDe_backToFullBtn.style.display = 'none';
    savedStats_RuDe = null;
    fullPool_saved = [];
    currentQuizType = 'ru-de';
    quizRuDe_finished = false;
    quizRuDe_nextBtn.textContent = i18n[currentLang].quizNext;
    total.textContent = activeWordsPool.length;   // ярлыки из обучения/выбора модулей сюда не доходили с верным числом
    updateMistakesBtn('ru-de');
    updateQuizRuDeStats();
    showQuizRuDeItem();
    showScreen('quizRuDeCard');
}

function updateQuizRuDeStats() {
    scoreEl.textContent = quizRuDe_score;
    qnum.textContent = quizRuDe_idx + 1;
    quizRuDe_correct.textContent = quizRuDe_correctCount;
    quizRuDe_wrong.textContent = quizRuDe_wrongCount;
}

function showQuizRuDeItem() {
    updateQuizRuDeStats();
    quizRuDe_selectedChoice = null;
    quizRuDe_currentChoices = [];
    quizRuDe_nextBtn.disabled = true;
    quizRuDe_revealBtn.disabled = false;

    const item = activeWordsPool[quizRuDe_idx];

    refreshQuizRuDeCard(); // Тепер ця функція спрацює коректно

    quizRuDe_currentChoices = buildQuizChoices(item);

    renderQuizRuDeChoices();
}

function renderQuizRuDeChoices() {
    const item = activeWordsPool[quizRuDe_idx];

    quizRuDe_choices.innerHTML = '';
    quizRuDe_currentChoices.forEach(wordObj => {
        const b = document.createElement('button');
        b.className = 'choice';
        b.type = 'button';
        b.innerHTML = colorizeArticle(wordObj.de);

        if (quizRuDe_selectedChoice) {
            b.disabled = true;
            if (wordObj.de === item.de) {
                b.classList.add('correct');
            } else if (wordObj.de === quizRuDe_selectedChoice.de) {
                b.classList.add('wrong');
            }
        } else {
            b.onclick = () => selectQuizRuDe(b, wordObj, item);
        }
        quizRuDe_choices.appendChild(b);
    });
}

function selectQuizRuDe(btn, selectedObj, item) {
    quizRuDe_selectedChoice = selectedObj;
    quizRuDe_nextBtn.disabled = false;
    Array.from(quizRuDe_choices.children).forEach(b => b.disabled = true);
    quizRuDe_revealBtn.disabled = true;

    const isCorrect = (selectedObj.de === item.de);

    if (isCorrect) {
        btn.classList.add('correct');
        playRightSound();
        quizRuDe_score += 10; quizRuDe_correctCount++;
    } else {
        btn.classList.add('wrong');
        playWrongSound();
        Array.from(quizRuDe_choices.children).forEach((b, index) => {
            if (quizRuDe_currentChoices[index].de === item.de) {
                b.classList.add('correct');
            }
        });
        quizRuDe_wrongCount++;
        if (!isErrorMode) wrongWords_RuDe.add(item);
        updateMistakesBtn('ru-de');
    }

    updateQuizRuDeInfo(isCorrect, item.de);
    updateQuizRuDeStats();
}

function updateQuizRuDeInfo(isCorrect, correctWord) {
    const item = activeWordsPool[quizRuDe_idx];
    let infoHTML = '';

    if (isCorrect) {
        infoHTML = `<strong>${i18n[currentLang].quizResultCorrect}</strong> — <code>${colorizeArticle(correctWord)}</code>.`;
    } else if (quizRuDe_selectedChoice && quizRuDe_selectedChoice.de === "---REVEALED---") {
        infoHTML = `<strong>${i18n[currentLang].quizResultReveal} <code>${colorizeArticle(correctWord)}</code>.</strong>`;
    } else {
        infoHTML = `<strong>${i18n[currentLang].quizResultWrong}</strong> ${i18n[currentLang].quizResultReveal} <code>${colorizeArticle(correctWord)}</code>.`;
    }

    const exDE = item.exDE;
    const exTR = getTranslation(item.exTR, currentLang);
    if (exDE) {
        infoHTML += `<br><em>${exDE}</em><br><span style="color:var(--muted)">${exTR || ''}</span>`;
    }
    quizRuDe_info.innerHTML = infoHTML;
}

function refreshQuizRuDeCard() {
    // Если тест завершён — пересобираем финальное сообщение на текущем языке
    if (quizRuDe_finished) {
        const modeLabel = isErrorMode ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>` : '';
        quizRuDe_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} ${i18n[currentLang].quizResultPoints} ${quizRuDe_score}. ${i18n[currentLang].quizResultCorrectCount} ${quizRuDe_correctCount} / ${activeWordsPool.length}.`;
        quizRuDe_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizRuDe_revealBtn.disabled = true;
        qnum.textContent = activeWordsPool.length;
        const item = activeWordsPool[quizRuDe_idx];
        if (item) {
            quizRuDe_word.textContent = getTranslation(item.tr, currentLang);
            let posText = getTranslation(item.posTR, currentLang) || getTranslation(item.pos, currentLang);
            quizRuDe_pos.textContent = posText || '...';
            const moduleTitle = getTranslation(ALL_MODULES[item.moduleKey].title, currentLang);
            quizRuDe_moduleTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${moduleTitle}`;
            quizRuDe_choices.innerHTML = '';
            quizRuDe_currentChoices.forEach(wordObj => {
                const btn = document.createElement('button');
                btn.className = 'choice';
                btn.type = 'button';
                btn.innerHTML = colorizeArticle(wordObj.de);
                btn.disabled = true;
                const isCorrectWord = (wordObj.de === item.de);
                const isSelected = quizRuDe_selectedChoice && (wordObj.de === quizRuDe_selectedChoice.de);
                if (isCorrectWord) btn.classList.add('correct');
                else if (isSelected) btn.classList.add('wrong');
                quizRuDe_choices.appendChild(btn);
            });
        }
        return;
    }

    const item = activeWordsPool[quizRuDe_idx];

    quizRuDe_word.textContent = getTranslation(item.tr, currentLang);

    let posText = getTranslation(item.posTR, currentLang) || getTranslation(item.pos, currentLang);
    quizRuDe_pos.textContent = posText || '...';

    const moduleTitle = getTranslation(ALL_MODULES[item.moduleKey].title, currentLang);
    quizRuDe_moduleTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${moduleTitle}`;

    renderQuizRuDeChoices();

    if (quizRuDe_revealBtn.disabled === true) {
        const isCorrect = (quizRuDe_selectedChoice && quizRuDe_selectedChoice.de === item.de);
        updateQuizRuDeInfo(isCorrect, item.de);
    } else {
        quizRuDe_info.innerHTML = i18n[currentLang].quizInfoDefaultRuDe(cardsCount);
    }
}
