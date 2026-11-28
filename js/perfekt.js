// ============================================================
//  QUIZ: ПЕРФЕКТ / PRÄTERITUM
//  Mode 1: perf-type  — показан инфинитив → вводишь Perfekt
//  Mode 2: perf-tr    — показан инфинитив + Perfekt → вводишь перевод
//  Mode 3: perf-praet — показан инфинитив → вводишь Präteritum
// ============================================================

// --- Состояние ---
let perfQuiz_mode = 'perf-type'; // 'perf-type' | 'perf-tr' | 'perf-praet'
let perfQuiz_pool = [];
let perfQuiz_idx = 0;
let perfQuiz_score = 0;
let perfQuiz_correct = 0;
let perfQuiz_wrong = 0;
let perfQuiz_finished = false;
let perfQuiz_answered = false;
let wrongWords_Perf = new Set();
let perfQuiz_isErrMode = false;
let perfQuiz_savedPool = [];
let perfQuiz_savedStats = null;

// --- DOM (объявим после DOMContentLoaded) ---
let perfQuiz_modeTitle, perfQuiz_inf, perfQuiz_perfRow, perfQuiz_perfShown,
    perfQuiz_input, perfQuiz_umlautBtns, perfQuiz_submitBtn,
    perfQuiz_nextBtn, perfQuiz_revealBtn, perfQuiz_info,
    perfQuiz_correctEl, perfQuiz_wrongEl, perfQuiz_mistakesBtn,
    perfQuiz_mistakesLabel, perfQuiz_backFullBtn;

function refreshPerfLanguage() {
    const card = document.getElementById('quizPerfCard');
    if (!card || !card.classList.contains('active')) return;

    const prompt = document.getElementById('perfQuiz_promptLabel');
    const next = document.getElementById('perfQuiz_nextBtn');

    if (prompt) {
        prompt.textContent = perfQuiz_mode === 'perf-type'
            ? (currentLang === 'ru' ? 'Напишите форму Perfekt:' : 'Напишіть форму Perfekt:')
            : perfQuiz_mode === 'perf-praet'
                ? (currentLang === 'ru' ? 'Напишите форму Präteritum:' : 'Напишіть форму Präteritum:')
                : (currentLang === 'ru' ? 'Напишите перевод (прошедшее):' : 'Напишіть переклад (минулий час):');
    }
    if (next) {
        next.textContent = next.dataset.action === 'restart'
            ? (currentLang === 'ru' ? 'Начать заново' : 'Почати знову')
            : (currentLang === 'ru' ? 'Далее →' : 'Далі →');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    perfQuiz_modeTitle = document.getElementById('perfQuiz_modeTitle');
    perfQuiz_inf = document.getElementById('perfQuiz_inf');
    perfQuiz_perfRow = document.getElementById('perfQuiz_perfRow');
    perfQuiz_perfShown = document.getElementById('perfQuiz_perfShown');
    perfQuiz_input = document.getElementById('perfQuiz_input');
    perfQuiz_umlautBtns = document.querySelectorAll('.perf-umlaut-btn');
    perfQuiz_submitBtn = document.getElementById('perfQuiz_submitBtn');
    perfQuiz_nextBtn = document.getElementById('perfQuiz_nextBtn');
    perfQuiz_revealBtn = document.getElementById('perfQuiz_revealBtn');
    perfQuiz_info = document.getElementById('perfQuiz_info');
    perfQuiz_correctEl = document.getElementById('perfQuiz_correct');
    perfQuiz_wrongEl = document.getElementById('perfQuiz_wrong');
    perfQuiz_mistakesBtn = document.getElementById('perfQuiz_mistakesBtn');
    perfQuiz_mistakesLabel = document.getElementById('perfQuiz_mistakesLabel');
    perfQuiz_backFullBtn = document.getElementById('perfQuiz_backFullBtn');

    // Умлауты — вставляем символ в поле ввода
    perfQuiz_umlautBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (perfQuiz_answered) return;
            const char = btn.dataset.char;
            const inp = perfQuiz_input;
            const start = inp.selectionStart;
            const end = inp.selectionEnd;
            inp.value = inp.value.slice(0, start) + char + inp.value.slice(end);
            inp.selectionStart = inp.selectionEnd = start + char.length;
            inp.focus();
        });
    });

    // Enter → submit или далее (слушаем на document, чтобы работало и после disabled инпута)
    document.addEventListener('keydown', (e) => {
        // Работаем только если активен экран перфект-квиза
        if (!document.getElementById('quizPerfCard').classList.contains('active')) return;
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!perfQuiz_answered) {
                submitPerfAnswer();
            } else {
                advancePerfQuiz();
            }
        }
    });

    perfQuiz_submitBtn.addEventListener('click', () => {
        if (!perfQuiz_answered) submitPerfAnswer();
    });

    perfQuiz_nextBtn.addEventListener('click', () => {
        if (perfQuiz_nextBtn.dataset.action === 'restart') {
            initPerfQuiz(perfQuiz_mode);
        } else {
            advancePerfQuiz();
        }
    });

    perfQuiz_revealBtn.addEventListener('click', () => {
        revealPerfAnswer();
    });

    perfQuiz_mistakesBtn.addEventListener('click', () => {
        if (!perfQuiz_isErrMode) enterPerfErrorMode();
    });

    perfQuiz_backFullBtn.addEventListener('click', () => {
        exitPerfErrorMode();
    });
});

// --- Построить пул из активных модулей ---
// Может работать двумя способами:
// 1. Из activeStudyModules (когда вызываем из study-режима)
// 2. Из DOM selected (когда вызываем из экрана выбора модулей)
function buildPerfPool() {
    const pool = [];

    // Сначала пробуем взять из activeStudyModules (study-режим)
    if (activeStudyModules && activeStudyModules.length > 0) {
        const fromStudy = [];
        activeStudyModules.forEach(mod => {
            if (mod.isPerfekt) {
                mod.words.forEach(w => fromStudy.push(w));
            }
        });
        if (fromStudy.length > 0) return fromStudy;
    }

    // Иначе — из DOM (экран выбора модулей)
    Object.keys(ALL_MODULES).forEach(key => {
        const mod = ALL_MODULES[key];
        if (mod.group !== 'perfekt') return;
        const el = document.querySelector(`#module-container .module-item[data-key="${key}"]`);
        if (!el || !el.classList.contains('selected')) return;
        mod.words.forEach(w => {
            pool.push({ ...w, moduleKey: key });
        });
    });
    return pool;
}

// --- Инициализация ---
function initPerfQuiz(mode) {
    perfQuiz_mode = mode;
    perfQuiz_pool = buildPerfPool();
    if (perfQuiz_pool.length === 0) {
        alert(currentLang === 'ru' ? 'Выберите хотя бы один Perfekt-модуль!' : 'Виберіть хоча б один Perfekt-модуль!');
        return;
    }
    shuffle(perfQuiz_pool);
    perfQuiz_idx = 0;
    perfQuiz_score = 0;
    perfQuiz_correct = 0;
    perfQuiz_wrong = 0;
    perfQuiz_finished = false;
    perfQuiz_answered = false;
    wrongWords_Perf = new Set();
    perfQuiz_isErrMode = false;
    perfQuiz_savedPool = [];
    perfQuiz_savedStats = null;
    setErrorMode(false);

    perfQuiz_backFullBtn.style.display = 'none';
    perfQuiz_mistakesBtn.style.display = 'inline-block';
    perfQuiz_nextBtn.dataset.action = '';
    updatePerfMistakesBtn();

    total.textContent = perfQuiz_pool.length;
    updatePerfStats();
    showPerfItem();
    showScreen('quizPerfCard');
}

function updatePerfStats() {
    scoreEl.textContent = perfQuiz_score;
    qnum.textContent = perfQuiz_idx + 1;
    perfQuiz_correctEl.textContent = perfQuiz_correct;
    perfQuiz_wrongEl.textContent = perfQuiz_wrong;
}

function showPerfItem() {
    perfQuiz_answered = false;
    perfQuiz_nextBtn.disabled = true;
    perfQuiz_input.value = '';
    perfQuiz_input.disabled = false;
    perfQuiz_input.classList.remove('inp-correct', 'inp-wrong');
    perfQuiz_submitBtn.disabled = false;
    perfQuiz_revealBtn.disabled = false;
    perfQuiz_nextBtn.textContent = currentLang === 'ru' ? 'Далее →' : 'Далі →';
    perfQuiz_nextBtn.dataset.action = '';
    perfQuiz_info.textContent = '';
    perfQuiz_info.className = 'perf-info';

    const item = perfQuiz_pool[perfQuiz_idx];
    const modTitle = getTranslation(ALL_MODULES[item.moduleKey].title, currentLang);
    perfQuiz_modeTitle.textContent = `${i18n[currentLang].currentModuleLabel} ${modTitle}`;

    if (perfQuiz_mode === 'perf-type') {
        // Показываем инфинитив, нужно написать Perfekt
        perfQuiz_inf.textContent = item.inf;
        perfQuiz_perfRow.style.display = 'none';
        document.getElementById('perfQuiz_promptLabel').textContent =
            currentLang === 'ru' ? 'Напишите форму Perfekt:' : 'Напишіть форму Perfekt:';
    } else if (perfQuiz_mode === 'perf-praet') {
        perfQuiz_inf.textContent = item.inf;
        perfQuiz_perfRow.style.display = 'none';
        document.getElementById('perfQuiz_promptLabel').textContent =
            currentLang === 'ru' ? 'Напишите форму Präteritum:' : 'Напишіть форму Präteritum:';
    } else {
        // Показываем инфинитив + Perfekt, нужно написать перевод
        perfQuiz_inf.textContent = item.inf + '  →  ' + item.perf;
        perfQuiz_perfRow.style.display = 'none';
        document.getElementById('perfQuiz_promptLabel').textContent =
            currentLang === 'ru' ? 'Напишите перевод (прошедшее):' : 'Напишіть переклад (минулий час):';
    }

    updatePerfStats();
    setTimeout(() => perfQuiz_input.focus(), 50);
}

function normalizeAnswer(s) {
    return s.trim().toLowerCase()
        .replace(/[()]/g, '')  // убираем скобки
        .replace(/\s+/g, ' ')
        .trim();
}

function submitPerfAnswer() {
    if (perfQuiz_answered || perfQuiz_finished) return;
    const raw = perfQuiz_input.value;
    if (!raw.trim()) return;

    const item = perfQuiz_pool[perfQuiz_idx];
    let correct, correctDisplay;

    if (perfQuiz_mode === 'perf-type') {
        correct = normalizeAnswer(item.perf);
        correctDisplay = item.perf;
    } else if (perfQuiz_mode === 'perf-praet') {
        correct = normalizeAnswer(item.praet);
        correctDisplay = item.praet;
    } else {
        const trField = getTranslation(item.trPerf, currentLang);
        correct = normalizeAnswer(trField);
        correctDisplay = trField;
    }

    const given = normalizeAnswer(raw);
    const isCorrect = (given === correct);

    perfQuiz_answered = true;
    perfQuiz_nextBtn.disabled = false;
    perfQuiz_input.disabled = true;
    perfQuiz_submitBtn.disabled = true;
    perfQuiz_revealBtn.disabled = true;

    if (isCorrect) {
        playRightSound();
        perfQuiz_score += 10;
        perfQuiz_correct++;
        perfQuiz_input.classList.add('inp-correct');
        perfQuiz_info.innerHTML = `<strong>✅ ${currentLang === 'ru' ? 'Правильно!' : 'Правильно!'}</strong>`;
        perfQuiz_info.className = 'perf-info info-correct';
        showPerfExtra(item);
    } else {
        playWrongSound();
        perfQuiz_wrong++;
        if (!perfQuiz_isErrMode) wrongWords_Perf.add(item);
        updatePerfMistakesBtn();
        perfQuiz_input.classList.add('inp-wrong');
        perfQuiz_info.innerHTML = `<strong>❌ ${currentLang === 'ru' ? 'Неправильно.' : 'Неправильно.'}</strong> `
            + `${currentLang === 'ru' ? 'Правильно:' : 'Правильно:'} <code>${correctDisplay}</code>`;
        perfQuiz_info.className = 'perf-info info-wrong';
        showPerfExtra(item);
    }

    updatePerfStats();
}

function showPerfExtra(item) {
    // Показываем доп. информацию
    let extra = '';
    if (perfQuiz_mode === 'perf-type') {
        const tr = getTranslation(item.trInf, currentLang);
        const trP = getTranslation(item.trPerf, currentLang);
        extra = `<br><span class="perf-extra-inf">${item.inf}</span> — <em>${tr}</em>`
            + `<br><span class="perf-extra-perf">${item.perf}</span> — <em>${trP}</em>`;
    } else if (perfQuiz_mode === 'perf-praet') {
        extra = `<br><span class="perf-extra-inf">${item.inf}</span> → <span class="perf-extra-perf">${item.praet}</span>`;
    } else {
        extra = `<br><span class="perf-extra-inf">${item.inf}</span> → <span class="perf-extra-perf">${item.perf}</span>`;
    }
    perfQuiz_info.innerHTML += extra;
}

function revealPerfAnswer() {
    if (perfQuiz_answered || perfQuiz_finished) return;
    const item = perfQuiz_pool[perfQuiz_idx];
    perfQuiz_answered = true;
    perfQuiz_nextBtn.disabled = false;
    perfQuiz_wrong++;
    if (!perfQuiz_isErrMode) wrongWords_Perf.add(item);
    updatePerfMistakesBtn();

    perfQuiz_input.disabled = true;
    perfQuiz_submitBtn.disabled = true;
    perfQuiz_revealBtn.disabled = true;

    let correctDisplay;
    if (perfQuiz_mode === 'perf-praet') {
        correctDisplay = item.praet;
    } else if (perfQuiz_mode === 'perf-type') {
        correctDisplay = item.perf;
    } else {
        correctDisplay = getTranslation(item.trPerf, currentLang);
    }

    perfQuiz_input.value = correctDisplay;
    perfQuiz_input.classList.add('inp-wrong');
    perfQuiz_info.innerHTML = `<strong>👁 ${currentLang === 'ru' ? 'Правильный ответ:' : 'Правильна відповідь:'}</strong> <code>${correctDisplay}</code>`;
    perfQuiz_info.className = 'perf-info info-wrong';
    showPerfExtra(item);
    updatePerfStats();
}

function advancePerfQuiz() {
    if (!perfQuiz_answered) return;
    if (perfQuiz_idx < perfQuiz_pool.length - 1) {
        perfQuiz_idx++;
        showPerfItem();
    } else {
        perfQuiz_finished = true;
        showPerfFinished();
    }
}

// Финальный экран квиза (и после возврата из режима ошибок в уже пройденный квиз)
function showPerfFinished() {
    perfQuiz_info.innerHTML = `<strong>🏁 ${currentLang === 'ru' ? 'Игра окончена!' : 'Гру закінчено!'}</strong> `
        + `${currentLang === 'ru' ? 'Очки:' : 'Очки:'} ${perfQuiz_score}. `
        + `${currentLang === 'ru' ? 'Правильных:' : 'Правильних:'} ${perfQuiz_correct} / ${perfQuiz_pool.length}.`;
    perfQuiz_info.className = 'perf-info';
    perfQuiz_input.disabled = true;
    perfQuiz_submitBtn.disabled = true;
    perfQuiz_revealBtn.disabled = true;
    perfQuiz_answered = true;
    perfQuiz_nextBtn.disabled = false;
    perfQuiz_nextBtn.textContent = currentLang === 'ru' ? 'Начать заново' : 'Почати знову';
    perfQuiz_nextBtn.dataset.action = 'restart';
    qnum.textContent = perfQuiz_pool.length;
}

function updatePerfMistakesBtn() {
    const count = wrongWords_Perf.size;
    perfQuiz_mistakesBtn.disabled = (count === 0);
    perfQuiz_mistakesLabel.textContent = count > 0
        ? `${currentLang === 'ru' ? 'Ошибки' : 'Помилки'} (${count})`
        : (currentLang === 'ru' ? 'Ошибки' : 'Помилки');
}

function enterPerfErrorMode() {
    if (wrongWords_Perf.size === 0) return;
    perfQuiz_isErrMode = true;
    setErrorMode(true);
    perfQuiz_mistakesBtn.style.display = 'none';
    perfQuiz_backFullBtn.style.display = 'inline-block';

    perfQuiz_savedPool = [...perfQuiz_pool];
    perfQuiz_savedStats = { idx: perfQuiz_idx, score: perfQuiz_score, correct: perfQuiz_correct, wrong: perfQuiz_wrong, finished: perfQuiz_finished };

    perfQuiz_pool = Array.from(wrongWords_Perf);
    shuffle(perfQuiz_pool);
    perfQuiz_idx = 0;
    perfQuiz_score = 0;
    perfQuiz_correct = 0;
    perfQuiz_wrong = 0;
    perfQuiz_finished = false;
    total.textContent = perfQuiz_pool.length;
    updatePerfStats();
    showPerfItem();
}

function exitPerfErrorMode() {
    perfQuiz_isErrMode = false;
    setErrorMode(false);
    perfQuiz_mistakesBtn.style.display = 'inline-block';
    perfQuiz_backFullBtn.style.display = 'none';

    perfQuiz_pool = perfQuiz_savedPool;
    total.textContent = perfQuiz_pool.length;
    if (perfQuiz_savedStats) {
        perfQuiz_idx = perfQuiz_savedStats.idx;
        perfQuiz_score = perfQuiz_savedStats.score;
        perfQuiz_correct = perfQuiz_savedStats.correct;
        perfQuiz_wrong = perfQuiz_savedStats.wrong;
        perfQuiz_finished = perfQuiz_savedStats.finished;
        perfQuiz_savedStats = null;
    }
    updatePerfStats();
    updatePerfMistakesBtn();
    // квиз уже был пройден — возвращаемся к финальному экрану, а не к «зависшей» карточке
    if (perfQuiz_finished) showPerfFinished();
    else showPerfItem();
}
