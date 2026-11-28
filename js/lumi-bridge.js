// Мост между сайтом и виджетом Люми (https://github.com/underwtrs/lumi-widget).
// Подключается ДО lumi.js: задаёт настройки виджета под наш сайт, переносит сохранённые
// у посетителя настройки старого маскота и следит за словом и счётчиками ответов в любом режиме.
(function () {
    // ---------- настройки виджета ----------
    window.LumiConfig = {
        // 0 — верхний край главного контейнера, 1 — верх карточки активного экрана
        platforms: [
            '.app',
            '.screen.active .study-card, .screen.active .quiz-card, .screen.active .main-menu-grid, .screen.active .module-selector-grid'
        ],
        floor: false,                       // по низу окна не гуляет — только по краям сайта
        stealFrom: '.app',                  // крадёт слова только с самого сайта
        stealIgnore: '#cheatsheetModal',    // и не из шпаргалки
        zIndex: 5                           // под всплывающими панелями сайта, как раньше
    };

    // ---------- перенос настроек старого маскота (один раз) ----------
    // Раньше вид, звук, частоты и «включена ли» хранились под ключами mascot*.
    try {
        const MOVE = { mascotLook: 'lumi:look', mascotRates: 'lumi:rates', mascotEnabled: 'lumi:enabled', mascotMuted: 'lumi:muted' };
        for (const from in MOVE) {
            const v = localStorage.getItem(from);
            if (v != null && localStorage.getItem(MOVE[from]) == null) localStorage.setItem(MOVE[from], v);
        }
    } catch (_) { }

    // ---------- слежение за сайтом ----------
    const text = id => { const el = document.getElementById(id); return el ? el.textContent.trim() : ''; };
    // текущее немецкое слово на любом экране
    function currentWord() {
        const el = document.querySelector('.screen.active .word-de, .screen.active .word, .screen.active .perf-inf');
        const t = el ? el.textContent.trim() : '';
        return t && t !== '—' && t !== '...' ? t : '';
    }
    function currentTranslation() {
        const s = document.querySelector('.screen.active');
        return s && s.id === 'studyCard' ? text('study_ru') : '';
    }
    function scoreOf(cls) {
        const el = document.querySelector('.screen.active .' + cls + ' strong');
        return el ? parseInt(el.textContent, 10) || 0 : 0;
    }

    let lastWord = '', lastTr = '', lastOk = 0, lastBad = 0, lastScreen = null;
    function watch() {
        const L = window.Lumi;
        if (!L) return;
        const scr = document.querySelector('.screen.active');
        const sid = scr ? scr.id : '';
        const w = currentWord(), tr = currentTranslation();
        const ok = scoreOf('score-correct'), bad = scoreOf('score-wrong');
        if (sid !== lastScreen) {
            // другой экран: просто запоминаем, ни на что не реагируем
            L.word(w, tr, true);
        } else if (ok > lastOk) {
            L.word(w, tr, true);
            L.right();
        } else if (bad > lastBad) {
            L.word(w, tr, true);
            L.wrong();
        } else if (w !== lastWord) {
            L.word(w, tr);                  // новое слово — она прыгает к нему
        } else if (tr !== lastTr) {
            L.word(w, tr, true);
        }
        lastScreen = sid; lastWord = w; lastTr = tr; lastOk = ok; lastBad = bad;
    }
    setInterval(watch, 300);
})();
