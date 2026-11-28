// ============================================================
//  QUIZ: АРТИКЛЬ  (der / die / das / die Pl.)
// ============================================================

const ARTICLE_CHOICES = ['der', 'die', 'das', 'die (Pl.)'];
const ARTICLE_COLORS = {
    'der':      { bg: '#1e3a5f', border: '#3b82f6', text: '#93c5fd' },
    'die':      { bg: '#4a1028', border: '#ec4899', text: '#f9a8d4' },
    'das':      { bg: '#14391a', border: '#22c55e', text: '#86efac' },
    'die (Pl.)':{ bg: '#2d2d2d', border: '#9ca3af', text: '#d1d5db' }
};

function buildArticlePool(wordsPool) {
    const pool = [];
    wordsPool.forEach(wordObj => {
        const cards = parseArticleCards(wordObj);
        cards.forEach(card => {
            card.moduleKey = wordObj.moduleKey;
            pool.push(card);
        });
    });
    return pool;
}

// --- Состояние ---
let quizArticle_pool     = [];   // [{word, article, hint?, source, moduleKey}]
let quizArticle_idx      = 0;
let quizArticle_score    = 0;
let quizArticle_correct  = 0;
let quizArticle_wrong    = 0;
let quizArticle_selected = null; // выбранный артикль (строка)
let quizArticle_finished = false;
let wrongWords_Article   = new Set();
let savedStats_Article   = null;
let fullPool_Article_saved = [];

// --- DOM ---
const quizArticle_moduleTitle = document.getElementById('quizArticle_moduleTitle');
const quizArticle_word        = document.getElementById('quizArticle_word');
const quizArticle_hint        = document.getElementById('quizArticle_hint');
const quizArticle_choices     = document.getElementById('quizArticle_choices');
const quizArticle_info        = document.getElementById('quizArticle_info');
const quizArticle_nextBtn     = document.getElementById('quizArticle_nextBtn');
const quizArticle_revealBtn   = document.getElementById('quizArticle_revealBtn');
const quizArticle_correctEl   = document.getElementById('quizArticle_correctCount');
const quizArticle_wrongEl     = document.getElementById('quizArticle_wrongCount');
const quizArticle_mistakesBtn = document.getElementById('quizArticle_mistakesBtn');
const quizArticle_backToFullBtn = document.getElementById('quizArticle_backToFullBtn');

// --- Инициализация ---
function initQuizArticle() {
    const pool = buildArticlePool(activeWordsPool);
    // в выбранных модулях нет существительных (например, «→ Артикль» из обучения по местоимениям)
    if (pool.length === 0) {
        alert(i18n[currentLang].quizArticleNoWords);
        return;
    }
    quizArticle_pool     = pool;
    shuffle(quizArticle_pool);
    quizArticle_idx      = 0;
    quizArticle_score    = 0;
    quizArticle_correct  = 0;
    quizArticle_wrong    = 0;
    quizArticle_selected = null;
    quizArticle_finished = false;
    wrongWords_Article   = new Set();
    fullPool_Article_saved = [];
    savedStats_Article   = null;
    setErrorMode(false);
    quizArticle_backToFullBtn.style.display = 'none';
    quizArticle_mistakesBtn.style.display = 'inline-block';
    quizArticle_nextBtn.textContent = i18n[currentLang].quizNext;
    updateArticleMistakesBtn();

    total.textContent = quizArticle_pool.length;
    updateArticleStats();
    showArticleItem();
    showScreen('quizArticleCard');
}

function updateArticleStats() {
    scoreEl.textContent     = quizArticle_score;
    qnum.textContent        = quizArticle_idx + 1;
    quizArticle_correctEl.textContent = quizArticle_correct;
    quizArticle_wrongEl.textContent   = quizArticle_wrong;
}

function showArticleItem() {
    quizArticle_selected = null;
    quizArticle_nextBtn.disabled = true;
    quizArticle_revealBtn.disabled = false;
    updateArticleStats();
    refreshArticleCard();
    renderArticleChoices();
    quizArticle_info.textContent = i18n[currentLang].quizArticleInfoDefault;
}

function renderArticleChoices() {
    quizArticle_choices.innerHTML = '';
    const card = quizArticle_pool[quizArticle_idx];

    ARTICLE_CHOICES.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice article-choice';
        btn.type = 'button';
        btn.textContent = choice;

        const colors = ARTICLE_COLORS[choice];
        btn.style.setProperty('--art-bg',     colors.bg);
        btn.style.setProperty('--art-border', colors.border);
        btn.style.setProperty('--art-text',   colors.text);

        if (quizArticle_selected !== null) {
            btn.disabled = true;
            if (choice === card.article) btn.classList.add('correct');
            else if (choice === quizArticle_selected) btn.classList.add('wrong');
        } else {
            btn.onclick = () => selectArticle(choice);
        }

        quizArticle_choices.appendChild(btn);
    });
}

function selectArticle(choice) {
    quizArticle_selected = choice;
    quizArticle_nextBtn.disabled = false;
    quizArticle_revealBtn.disabled = true;
    Array.from(quizArticle_choices.children).forEach(b => b.disabled = true);

    const card = quizArticle_pool[quizArticle_idx];
    const isCorrect = (choice === card.article);

    // Подсветка
    Array.from(quizArticle_choices.children).forEach((btn, i) => {
        const c = ARTICLE_CHOICES[i];
        if (c === card.article) btn.classList.add('correct');
        else if (c === choice)  btn.classList.add('wrong');
    });

    if (isCorrect) {
        playRightSound();
        quizArticle_score += 10;
        quizArticle_correct++;
    } else {
        playWrongSound();
        quizArticle_wrong++;
        if (!isErrorMode) wrongWords_Article.add(card);
        updateArticleMistakesBtn();
    }

    updateArticleInfo(isCorrect, card);
    updateArticleStats();
}

function updateArticleInfo(isCorrect, card) {
    const src = card.source;
    let html = '';
    if (isCorrect) {
        html = `<strong>${i18n[currentLang].quizResultCorrect}</strong> — <code>${card.article} ${card.word}</code>`;
    } else if (quizArticle_selected === '---REVEALED---') {
        html = `<strong>${i18n[currentLang].quizResultReveal} <code>${card.article} ${card.word}</code></strong>`;
    } else {
        html = `<strong>${i18n[currentLang].quizResultWrong}</strong> ${i18n[currentLang].quizResultCorrectIs} <code>${card.article} ${card.word}</code>`;
    }

    const exDE = src.exDE;
    const exTR = getTranslation(src.exTR, currentLang);
    if (exDE) {
        html += `<br><em>${exDE}</em>`;
        if (exTR) html += `<br><span style="color:var(--muted)">${exTR}</span>`;
    }
    quizArticle_info.innerHTML = html;
}

function refreshArticleCard() {
    if (quizArticle_finished) {
        const modeLabel = isErrorMode
            ? ` <span class="error-mode-badge">🔴 ${i18n[currentLang].reviewModeLabel}</span>`
            : '';
        quizArticle_info.innerHTML = `<strong>${i18n[currentLang].quizResultFinished}</strong>${modeLabel} `
            + `${i18n[currentLang].quizResultPoints} ${quizArticle_score}. `
            + `${i18n[currentLang].quizResultCorrectCount} ${quizArticle_correct} / ${quizArticle_pool.length}.`;
        quizArticle_nextBtn.textContent = i18n[currentLang].quizResultRestart;
        quizArticle_revealBtn.disabled = true;
        qnum.textContent = quizArticle_pool.length;

        // Показываем последнюю карточку
        const card = quizArticle_pool[quizArticle_idx];
        if (card) {
            quizArticle_word.textContent = card.word;
            quizArticle_hint.textContent = card.sameForm ? '(Sg. = Pl.)' : '';
            const moduleTitle = getTranslation(ALL_MODULES[card.moduleKey].title, currentLang);
            quizArticle_moduleTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${moduleTitle}`;
            // Перерисовываем кнопки в финальном состоянии
            quizArticle_choices.innerHTML = '';
            ARTICLE_CHOICES.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice article-choice';
                btn.type = 'button';
                btn.textContent = choice;
                const colors = ARTICLE_COLORS[choice];
                btn.style.setProperty('--art-bg',     colors.bg);
                btn.style.setProperty('--art-border', colors.border);
                btn.style.setProperty('--art-text',   colors.text);
                btn.disabled = true;
                if (choice === card.article) btn.classList.add('correct');
                else if (choice === quizArticle_selected) btn.classList.add('wrong');
                quizArticle_choices.appendChild(btn);
            });
        }
        return;
    }

    const card = quizArticle_pool[quizArticle_idx];
    if (!card) return;

    quizArticle_word.textContent = card.word;
    quizArticle_hint.textContent = card.sameForm ? '(Sg. = Pl.)' : '';

    const moduleTitle = getTranslation(ALL_MODULES[card.moduleKey].title, currentLang);
    quizArticle_moduleTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${moduleTitle}`;
}

function updateArticleMistakesBtn() {
    const count = wrongWords_Article.size;
    quizArticle_mistakesBtn.disabled = (count === 0);
    document.getElementById('quizArticle_mistakesBtnLabel').textContent =
        count > 0
            ? `${i18n[currentLang].reviewMistakes} (${count})`
            : i18n[currentLang].reviewMistakes;
}

// --- Режим ошибок ---
function enterArticleErrorMode() {
    if (wrongWords_Article.size === 0) return;
    setErrorMode(true);
    quizArticle_mistakesBtn.style.display = 'none';

    fullPool_Article_saved = [...quizArticle_pool];
    savedStats_Article = {
        idx:      quizArticle_idx,
        score:    quizArticle_score,
        correct:  quizArticle_correct,
        wrong:    quizArticle_wrong,
        finished: quizArticle_finished,
        selected: quizArticle_selected
    };

    quizArticle_pool     = Array.from(wrongWords_Article);
    shuffle(quizArticle_pool);
    quizArticle_idx      = 0;
    quizArticle_score    = 0;
    quizArticle_correct  = 0;
    quizArticle_wrong    = 0;
    quizArticle_finished = false;
    quizArticle_selected = null;
    quizArticle_nextBtn.textContent = i18n[currentLang].quizNext;
    quizArticle_backToFullBtn.style.display = 'inline-block';

    total.textContent = quizArticle_pool.length;
    updateArticleStats();
    showArticleItem();
}

function exitArticleErrorMode() {
    setErrorMode(false);
    quizArticle_mistakesBtn.style.display = 'inline-block';

    quizArticle_pool = fullPool_Article_saved;
    fullPool_Article_saved = [];
    total.textContent = quizArticle_pool.length;
    quizArticle_backToFullBtn.style.display = 'none';

    if (savedStats_Article) {
        quizArticle_idx      = savedStats_Article.idx;
        quizArticle_score    = savedStats_Article.score;
        quizArticle_correct  = savedStats_Article.correct;
        quizArticle_wrong    = savedStats_Article.wrong;
        quizArticle_finished = savedStats_Article.finished;
        quizArticle_selected = savedStats_Article.selected;
        quizArticle_nextBtn.disabled = quizArticle_selected === null && !quizArticle_finished;
        quizArticle_nextBtn.textContent = quizArticle_finished
            ? i18n[currentLang].quizResultRestart
            : i18n[currentLang].quizNext;
        savedStats_Article = null;
    }

    updateArticleStats();
    updateArticleMistakesBtn();
    refreshArticleCard();
    renderArticleChoices();
    if (!quizArticle_finished) {
        if (quizArticle_selected !== null) {
            const card = quizArticle_pool[quizArticle_idx];
            updateArticleInfo(quizArticle_selected === card.article, card);
        } else {
            quizArticle_info.textContent = i18n[currentLang].quizArticleInfoDefault;
        }
    }
}
