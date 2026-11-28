function setErrorMode(active) {
    isErrorMode = active;
    document.body.classList.toggle('error-mode', active);
}

function enterErrorMode() {
    const wrongSet = currentTestMode === 'de-ru' ? wrongWords_DeRu : wrongWords_RuDe;
    if (wrongSet.size === 0) return;

    setErrorMode(true);
    if (currentTestMode === 'de-ru') quizDeRu_mistakesBtn.style.display = 'none';
    else quizRuDe_mistakesBtn.style.display = 'none';

    currentQuizType = currentTestMode;

    // Save current pool and stats
    fullPool_saved = [...activeWordsPool];

    if (currentTestMode === 'de-ru') {
        savedStats_DeRu = {
            idx: quizDeRu_idx,
            score: quizDeRu_score,
            correctCount: quizDeRu_correctCount,
            wrongCount: quizDeRu_wrongCount,
            finished: quizDeRu_finished,
            // --- ЗБЕРІГАЄМО СТАН ПОТОЧНОЇ КАРТКИ ---
            selectedChoice: quizDeRu_selectedChoice,
            currentChoices: [...quizDeRu_currentChoices],
            revealDisabled: quizDeRu_revealBtn.disabled
        };
        // Start error quiz with wrong words
        activeWordsPool = Array.from(wrongSet);
        shuffle(activeWordsPool);
        total.textContent = activeWordsPool.length;
        quizDeRu_idx = 0;
        quizDeRu_score = 0;
        quizDeRu_correctCount = 0;
        quizDeRu_wrongCount = 0;
        quizDeRu_finished = false;
        quizDeRu_nextBtn.textContent = i18n[currentLang].quizNext;
        quizDeRu_backToFullBtn.style.display = 'inline-block';
        updateQuizDeRuStats();
        showQuizDeRuItem();
    }
    else {
        savedStats_RuDe = {
            idx: quizRuDe_idx,
            score: quizRuDe_score,
            correctCount: quizRuDe_correctCount,
            wrongCount: quizRuDe_wrongCount,
            finished: quizRuDe_finished,
            // --- ЗБЕРІГАЄМО СТАН ПОТОЧНОЇ КАРТКИ ---
            selectedChoice: quizRuDe_selectedChoice,
            currentChoices: [...quizRuDe_currentChoices],
            revealDisabled: quizRuDe_revealBtn.disabled
        };
        activeWordsPool = Array.from(wrongSet);
        shuffle(activeWordsPool);
        total.textContent = activeWordsPool.length;
        quizRuDe_idx = 0;
        quizRuDe_score = 0;
        quizRuDe_correctCount = 0;
        quizRuDe_wrongCount = 0;
        quizRuDe_finished = false;
        quizRuDe_nextBtn.textContent = i18n[currentLang].quizNext;
        quizRuDe_backToFullBtn.style.display = 'inline-block';
        updateQuizRuDeStats();
        showQuizRuDeItem();
    }
}

function exitErrorMode() {
    setErrorMode(false);

    // Restore full pool
    if (currentTestMode === 'de-ru') quizDeRu_mistakesBtn.style.display = 'inline-block';
    else quizRuDe_mistakesBtn.style.display = 'inline-block';

    activeWordsPool = fullPool_saved;
    total.textContent = activeWordsPool.length;
    fullPool_saved = [];

    if (currentTestMode === 'de-ru') {
        quizDeRu_backToFullBtn.style.display = 'none';
        if (savedStats_DeRu) {
            quizDeRu_idx = savedStats_DeRu.idx;
            quizDeRu_score = savedStats_DeRu.score;
            quizDeRu_correctCount = savedStats_DeRu.correctCount;
            quizDeRu_wrongCount = savedStats_DeRu.wrongCount;
            quizDeRu_finished = savedStats_DeRu.finished;

            // --- ВІДНОВЛЮЄМО СТАН ПОТОЧНОЇ КАРТКИ ---
            quizDeRu_selectedChoice = savedStats_DeRu.selectedChoice;
            quizDeRu_currentChoices = savedStats_DeRu.currentChoices;
            quizDeRu_nextBtn.disabled = !quizDeRu_selectedChoice && !quizDeRu_finished;
            quizDeRu_revealBtn.disabled = savedStats_DeRu.revealDisabled;
            quizDeRu_nextBtn.textContent = quizDeRu_finished
                ? i18n[currentLang].quizResultRestart
                : i18n[currentLang].quizNext;

            savedStats_DeRu = null;
        }
        updateQuizDeRuStats();
        updateMistakesBtn('de-ru'); // Оновлюємо текст на кнопці помилок
        refreshQuizDeRuCard();      // ВИПРАВЛЕННЯ: оновлюємо DOM без створення нового питання
    } else {
        quizRuDe_backToFullBtn.style.display = 'none';
        if (savedStats_RuDe) {
            quizRuDe_idx = savedStats_RuDe.idx;
            quizRuDe_score = savedStats_RuDe.score;
            quizRuDe_correctCount = savedStats_RuDe.correctCount;
            quizRuDe_wrongCount = savedStats_RuDe.wrongCount;
            quizRuDe_finished = savedStats_RuDe.finished;

            // --- ВІДНОВЛЮЄМО СТАН ПОТОЧНОЇ КАРТКИ ---
            quizRuDe_selectedChoice = savedStats_RuDe.selectedChoice;
            quizRuDe_currentChoices = savedStats_RuDe.currentChoices;
            quizRuDe_nextBtn.disabled = !quizRuDe_selectedChoice && !quizRuDe_finished;
            quizRuDe_revealBtn.disabled = savedStats_RuDe.revealDisabled;
            quizRuDe_nextBtn.textContent = quizRuDe_finished
                ? i18n[currentLang].quizResultRestart
                : i18n[currentLang].quizNext;

            savedStats_RuDe = null;
        }
        updateQuizRuDeStats();
        updateMistakesBtn('ru-de'); // Оновлюємо текст на кнопці помилок
        refreshQuizRuDeCard();      // ВИПРАВЛЕННЯ: оновлюємо DOM без створення нового питання
    }
}

function updateMistakesBtn(quizType) {
    if (quizType === 'de-ru') {
        const count = wrongWords_DeRu.size;
        quizDeRu_mistakesBtn.disabled = (count === 0);
        document.getElementById('quizDeRu_mistakesBtnLabel').textContent =
            count > 0 ? `${i18n[currentLang].reviewMistakes} (${count})` : i18n[currentLang].reviewMistakes;
    } else {
        const count = wrongWords_RuDe.size;
        quizRuDe_mistakesBtn.disabled = (count === 0);
        document.getElementById('quizRuDe_mistakesBtnLabel').textContent =
            count > 0 ? `${i18n[currentLang].reviewMistakes} (${count})` : i18n[currentLang].reviewMistakes;
    }
}
