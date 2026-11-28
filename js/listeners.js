startBtn.addEventListener('click', () => {
    // Perfekt квизы строят свой пул сами
    if (currentMode === 'perf-type' || currentMode === 'perf-tr' || currentMode === 'perf-praet') {
        const totalWords = 0;
        total.textContent = 0;
        qnum.textContent = 0;
        scoreEl.textContent = 0;
        initPerfQuiz(currentMode);
        return;
    }

    if (!getSelectedWords()) return;

    const isStudyMode = currentMode === 'study' || currentMode === 'study-praet';
    const totalWords = isStudyMode ? totalStudyWords : activeWordsPool.length;
    total.textContent = totalWords;
    qnum.textContent = 0;
    scoreEl.textContent = 0;

    if (isStudyMode) {
        initStudyMode();
    } else {
        shuffle(activeWordsPool);
        if (currentMode === 'de-ru') {
            initQuizDeRu();
        } else if (currentMode === 'ru-de') {
            initQuizRuDe();
        } else if (currentMode === 'article') {
            initQuizArticle();
        }
    }
});

study_prevBtn.onclick = () => navigateStudy(-1);

study_nextBtn.onclick = () => navigateStudy(1);

study_jumpSelect.onchange = (e) => {
    studyWordIndex = parseInt(e.target.value);
    showStudyWord();
};

studyShortcutDeRuBtn.addEventListener('click', () => {
    if (!activeWordsPool || activeWordsPool.length === 0) return;
    shuffle(activeWordsPool);
    initQuizDeRu();
});

studyShortcutRuDeBtn.addEventListener('click', () => {
    if (!activeWordsPool || activeWordsPool.length === 0) return;
    shuffle(activeWordsPool);
    initQuizRuDe();
});

studyShortcutArticleBtn.addEventListener('click', () => {
    if (!activeWordsPool || activeWordsPool.length === 0) return;
    initQuizArticle();
});

studyShortcutPerfTypeBtn.addEventListener('click', () => {
    initPerfQuiz('perf-type');
});

studyShortcutPerfTrBtn.addEventListener('click', () => {
    initPerfQuiz('perf-tr');
});

studyShortcutPraetBtn.addEventListener('click', () => {
    initPerfQuiz('perf-praet');
});

quizDeRu_nextBtn.addEventListener('click', () => {
    if (quizDeRu_nextBtn.textContent === i18n[currentLang].quizResultRestart) {
        if (isErrorMode) {
            // Restart error mode quiz
            const wrongSet = wrongWords_DeRu;
            activeWordsPool = Array.from(wrongSet);
            shuffle(activeWordsPool);
            total.textContent = activeWordsPool.length;
            quizDeRu_idx = 0;
            quizDeRu_score = 0;
            quizDeRu_correctCount = 0;
            quizDeRu_wrongCount = 0;
            quizDeRu_finished = false;
            quizDeRu_nextBtn.textContent = i18n[currentLang].quizNext;
            updateQuizDeRuStats();
            showQuizDeRuItem();
        } else {
            shuffle(activeWordsPool);
            initQuizDeRu();
        }
        return;
    }

    if (!quizDeRu_selectedChoice) return;

    if (quizDeRu_idx < activeWordsPool.length - 1) {
        quizDeRu_idx++;
        showQuizDeRuItem();
    } else {
        quizDeRu_finished = true;
        const modeLabel = isErrorMode ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>` : '';
        quizDeRu_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} ${i18n[currentLang].quizResultPoints} ${quizDeRu_score}. ${i18n[currentLang].quizResultCorrectCount} ${quizDeRu_correctCount} / ${activeWordsPool.length}.`;
        quizDeRu_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizDeRu_nextBtn.disabled = false;
        qnum.textContent = activeWordsPool.length;
        quizDeRu_revealBtn.disabled = true;
    }
});

quizDeRu_mistakesBtn.addEventListener('click', () => {
    if (!isErrorMode) {
        currentTestMode = 'de-ru';
        enterErrorMode();
    }
});

quizDeRu_backToFullBtn.addEventListener('click', () => {
    currentTestMode = 'de-ru';
    exitErrorMode();
});

document.querySelectorAll('.back-to-menu').forEach(btn => {
    btn.addEventListener('click', () => {
        if (document.getElementById('quizArticleCard').classList.contains('active')) {
            if (isErrorMode) exitArticleErrorMode();
        } else if (document.getElementById('quizPerfCard').classList.contains('active')) {
            if (perfQuiz_isErrMode) exitPerfErrorMode();
        } else if (isErrorMode &&
                   (document.getElementById('quizDeRuCard').classList.contains('active') ||
                    document.getElementById('quizRuDeCard').classList.contains('active'))) {
            exitErrorMode();
        }
        setErrorMode(false);
        showScreen('mainMenu');
    });
});

quizDeRu_revealBtn.addEventListener('click', () => {
    quizDeRu_selectedChoice = { de: "---REVEALED---" };
    const item = activeWordsPool[quizDeRu_idx];
    const correctTranslation = getTranslation(item.tr, currentLang);

    Array.from(quizDeRu_choices.children).forEach((b, index) => {
        b.disabled = true;
        if (quizDeRu_currentChoices[index].de === item.de) {
            b.classList.add('correct');
        }
    });

    updateQuizDeRuInfo(false, correctTranslation);
    quizDeRu_nextBtn.disabled = false;
    quizDeRu_revealBtn.disabled = true;
    quizDeRu_wrongCount++;
    if (!isErrorMode) wrongWords_DeRu.add(item);
    updateMistakesBtn('de-ru');
    updateQuizDeRuStats();
});

quizRuDe_nextBtn.addEventListener('click', () => {
    if (quizRuDe_nextBtn.textContent === i18n[currentLang].quizResultRestart) {
        if (isErrorMode) {
            activeWordsPool = Array.from(wrongWords_RuDe);
            shuffle(activeWordsPool);
            total.textContent = activeWordsPool.length;
            quizRuDe_idx = 0;
            quizRuDe_score = 0;
            quizRuDe_correctCount = 0;
            quizRuDe_wrongCount = 0;
            quizRuDe_finished = false;
            quizRuDe_nextBtn.textContent = i18n[currentLang].quizNext;
            updateQuizRuDeStats();
            showQuizRuDeItem();
        } else {
            shuffle(activeWordsPool);
            initQuizRuDe();
        }
        return;
    }

    if (!quizRuDe_selectedChoice) return;

    if (quizRuDe_idx < activeWordsPool.length - 1) {
        quizRuDe_idx++;
        showQuizRuDeItem();
    } else {
        quizRuDe_finished = true;
        const modeLabel = isErrorMode ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>` : '';
        quizRuDe_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} ${i18n[currentLang].quizResultPoints} ${quizRuDe_score}. ${i18n[currentLang].quizResultCorrectCount} ${quizRuDe_correctCount} / ${activeWordsPool.length}.`;
        quizRuDe_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizRuDe_nextBtn.disabled = false;
        qnum.textContent = activeWordsPool.length;
        quizRuDe_revealBtn.disabled = true;
    }
});

quizRuDe_mistakesBtn.addEventListener('click', () => {
    if (!isErrorMode) {
        currentTestMode = 'ru-de';
        enterErrorMode();
    }
});

quizRuDe_backToFullBtn.addEventListener('click', () => {
    currentTestMode = 'ru-de';
    exitErrorMode();
});

quizRuDe_revealBtn.addEventListener('click', () => {
    quizRuDe_selectedChoice = { de: "---REVEALED---" };
    const item = activeWordsPool[quizRuDe_idx];

    Array.from(quizRuDe_choices.children).forEach((b, index) => {
        b.disabled = true;
        if (quizRuDe_currentChoices[index].de === item.de) {
            b.classList.add('correct');
        }
    });

    updateQuizRuDeInfo(false, item.de);
    quizRuDe_nextBtn.disabled = false;
    quizRuDe_revealBtn.disabled = true;
    quizRuDe_wrongCount++;
    if (!isErrorMode) wrongWords_RuDe.add(item);
    updateMistakesBtn('ru-de');
    updateQuizRuDeStats();
});

shortcutDeRuBtn.addEventListener('click', () => {
    if (!getSelectedWords()) return;
    shuffle(activeWordsPool);
    initQuizDeRu(); // Запускаємо квіз DE-RU
});

shortcutRuDeBtn.addEventListener('click', () => {
    if (!getSelectedWords()) return;
    shuffle(activeWordsPool);
    initQuizRuDe(); // Запускаємо квіз RU-DE
});

selectAllBtn.addEventListener('click', () => {
    document.querySelectorAll('#module-container .module-item:not(.disabled)').forEach(item => {
        item.classList.add('selected');
    });
});

deselectAllBtn.addEventListener('click', () => {
    document.querySelectorAll('#module-container .module-item').forEach(item => {
        item.classList.remove('selected');
    });
});

// --- ARTICLE QUIZ LISTENERS ---

quizArticle_nextBtn.addEventListener('click', () => {
    if (quizArticle_nextBtn.textContent === i18n[currentLang].quizResultRestart) {
        if (isErrorMode) {
            quizArticle_pool     = Array.from(wrongWords_Article);
            shuffle(quizArticle_pool);
            quizArticle_idx      = 0;
            quizArticle_score    = 0;
            quizArticle_correct  = 0;
            quizArticle_wrong    = 0;
            quizArticle_finished = false;
            quizArticle_selected = null;
            quizArticle_nextBtn.textContent = i18n[currentLang].quizNext;
            total.textContent = quizArticle_pool.length;
            updateArticleStats();
            showArticleItem();
        } else {
            initQuizArticle();
        }
        return;
    }

    if (quizArticle_selected === null) return;

    if (quizArticle_idx < quizArticle_pool.length - 1) {
        quizArticle_idx++;
        showArticleItem();
    } else {
        quizArticle_finished = true;
        const modeLabel = isErrorMode
            ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>`
            : '';
        quizArticle_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} `
            + `${i18n[currentLang].quizResultPoints} ${quizArticle_score}. `
            + `${i18n[currentLang].quizResultCorrectCount} ${quizArticle_correct} / ${quizArticle_pool.length}.`;
        quizArticle_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizArticle_nextBtn.disabled = false;
        qnum.textContent = quizArticle_pool.length;
        quizArticle_revealBtn.disabled = true;
    }
});

quizArticle_revealBtn.addEventListener('click', () => {
    quizArticle_selected = '---REVEALED---';
    const card = quizArticle_pool[quizArticle_idx];

    Array.from(quizArticle_choices.children).forEach((btn, i) => {
        btn.disabled = true;
        if (ARTICLE_CHOICES[i] === card.article) btn.classList.add('correct');
    });

    updateArticleInfo(false, card);
    quizArticle_nextBtn.disabled = false;
    quizArticle_revealBtn.disabled = true;
    quizArticle_wrong++;
    if (!isErrorMode) wrongWords_Article.add(card);
    updateArticleMistakesBtn();
    updateArticleStats();
});

quizArticle_mistakesBtn.addEventListener('click', () => {
    if (!isErrorMode) enterArticleErrorMode();
});

quizArticle_backToFullBtn.addEventListener('click', () => {
    exitArticleErrorMode();
});

document.getElementById('quizArticle_cheatBtn').addEventListener('click', () => {
    document.getElementById('cheatsheetModal').style.display = 'flex';
});
