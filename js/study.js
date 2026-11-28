function initStudyMode() {
    studyModuleIndex = 0;
    studyWordIndex = 0;
    studyShortcutDeRuBtn.textContent = i18n[currentLang].studyShortcutDeRu;
    studyShortcutRuDeBtn.textContent = i18n[currentLang].studyShortcutRuDe;
    studyShortcutArticleBtn.textContent = i18n[currentLang].studyShortcutArticle;
    studyShortcutPerfTypeBtn.textContent = i18n[currentLang].studyShortcutPerfType;
    studyShortcutPerfTrBtn.textContent = i18n[currentLang].studyShortcutPerfTr;
    studyShortcutPraetBtn.textContent = i18n[currentLang].studyShortcutPraet;
    populateStudyDropdown();
    showStudyWord();
    showScreen('studyCard');
}
function populateStudyDropdown() {
    const currentModule = activeStudyModules[studyModuleIndex];
    study_jumpSelect.innerHTML = '';
    currentModule.words.forEach((word, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${index + 1}. ${word.inf || word.de}`;
        study_jumpSelect.appendChild(option);
    });
}
function navigateStudy(direction) {
    if (direction === 1) { // Вперед
        const currentModule = activeStudyModules[studyModuleIndex];
        studyWordIndex++;
        if (studyWordIndex >= currentModule.words.length) {
            studyModuleIndex++;
            if (studyModuleIndex >= activeStudyModules.length) {
                studyModuleIndex--;
                studyWordIndex--;
                alert(i18n[currentLang].studyAlertDone);
                return;
            }
            studyWordIndex = 0;
            populateStudyDropdown();
        }
    } else if (direction === -1) { // Назад
        studyWordIndex--;
        if (studyWordIndex < 0) {
            studyModuleIndex--;
            if (studyModuleIndex < 0) {
                studyModuleIndex = 0;
                studyWordIndex = 0;
                return;
            }
            const prevModule = activeStudyModules[studyModuleIndex];
            studyWordIndex = prevModule.words.length - 1;
            populateStudyDropdown();
        }
    }
    showStudyWord();
}

function showStudyWord() {
    const currentModule = activeStudyModules[studyModuleIndex];
    const item = currentModule.words[studyWordIndex];
    const isPraetStudy = currentMode === 'study-praet';
    const isPerfekt = !!item.inf;

    study_moduleTitle.textContent = isPraetStudy
        ? `${i18n[currentLang].studyPraetModuleLabel} ${getTranslation(currentModule.title, currentLang)}`
        : `${i18n[currentLang].currentModuleLabel} ${getTranslation(currentModule.title, currentLang)}`;
    study_deLabel.style.display = isPraetStudy ? 'block' : 'none';
    study_ruLabel.style.display = isPraetStudy ? 'block' : 'none';

    if (isPraetStudy) {
        study_deLabel.textContent = i18n[currentLang].studyInfinitiveLabel;
        study_ruLabel.textContent = i18n[currentLang].studyPraetFormLabel;
        study_de.textContent = item.inf;
        study_ru.textContent = item.praet;
        study_pos.textContent = `${i18n[currentLang].studyTranslationLabel}: ${getTranslation(item.trInf, currentLang)}`;
        study_exDE.textContent = item.perf
            ? `${i18n[currentLang].studyPerfCompareLabel}: ${item.perf}`
            : i18n[currentLang].studyExDeMissing;
        study_exRU.textContent = getTranslation(item.trPerf, currentLang) || i18n[currentLang].studyExRuMissing;

        studyShortcutDeRuBtn.style.display = 'none';
        studyShortcutRuDeBtn.style.display = 'none';
        studyShortcutArticleBtn.style.display = 'none';
        studyShortcutPerfTypeBtn.style.display = 'none';
        studyShortcutPerfTrBtn.style.display = 'none';
        studyShortcutPraetBtn.style.display = 'inline-block';
    } else if (isPerfekt) {
        study_de.innerHTML = `<span style="color:#e6eef8">${item.inf}</span>`;
        study_ru.innerHTML = `<span style="color:var(--accent)">${item.perf}</span>`;
        study_pos.textContent = '';

        const trInf = getTranslation(item.trInf, currentLang) || '';
        const trPerf = getTranslation(item.trPerf, currentLang) || '';
        study_exDE.textContent = trInf ? `${item.inf} — ${trInf}` : i18n[currentLang].studyExDeMissing;
        study_exRU.textContent = trPerf ? `${item.perf} — ${trPerf}` : i18n[currentLang].studyExRuMissing;

        studyShortcutDeRuBtn.style.display = 'none';
        studyShortcutRuDeBtn.style.display = 'none';
        studyShortcutArticleBtn.style.display = 'none';
        studyShortcutPerfTypeBtn.style.display = 'inline-block';
        studyShortcutPerfTrBtn.style.display = 'inline-block';
        studyShortcutPraetBtn.style.display = item.praet ? 'inline-block' : 'none';
    } else {
        study_de.innerHTML = colorizeArticle(item.de);
        study_ru.textContent = getTranslation(item.tr, currentLang);

        let posText = getTranslation(item.posTR, currentLang) || getTranslation(item.pos, currentLang);
        study_pos.textContent = posText || '...';

        study_exDE.textContent = item.exDE || i18n[currentLang].studyExDeMissing;
        study_exRU.textContent = getTranslation(item.exTR, currentLang) || i18n[currentLang].studyExRuMissing;

        studyShortcutDeRuBtn.style.display = 'inline-block';
        studyShortcutRuDeBtn.style.display = 'inline-block';
        studyShortcutArticleBtn.style.display = 'inline-block';
        studyShortcutPerfTypeBtn.style.display = 'none';
        studyShortcutPerfTrBtn.style.display = 'none';
        studyShortcutPraetBtn.style.display = 'none';
    }

    study_jumpSelect.value = studyWordIndex;

    const isFirstWord = (studyModuleIndex === 0 && studyWordIndex === 0);
    const isLastWord = (studyModuleIndex === activeStudyModules.length - 1 && studyWordIndex === currentModule.words.length - 1);

    study_prevBtn.disabled = isFirstWord;
    // на последнем слове кнопка «Завершить» активна: по ней — сообщение, что всё пройдено
    study_nextBtn.disabled = false;
    study_nextBtn.textContent = isLastWord ? i18n[currentLang].studyFinish : i18n[currentLang].studyNext;

    study_counter_module.textContent = `${i18n[currentLang].studyCounterModule} ${studyWordIndex + 1} / ${currentModule.words.length}`;
    let globalWordCount = 0;
    for (let i = 0; i < studyModuleIndex; i++) {
        globalWordCount += activeStudyModules[i].words.length;
    }
    globalWordCount += studyWordIndex + 1;
    study_counter_global.textContent = `${i18n[currentLang].studyCounterGlobal} ${globalWordCount} / ${totalStudyWords}`;}

function handleStudyKeys(e) {
    // в списке слов / полях ввода стрелки работают по-своему — иначе одно нажатие листало на 2 слова
    if (e.target && e.target.closest && e.target.closest('select, input, textarea')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') study_nextBtn.click();
    else if (e.key === 'ArrowLeft') study_prevBtn.click();
}
