// ПЕРШИЙ РЯДОК ФАЙЛУ script.js
const urlParams = new URLSearchParams(window.location.search);
if (!urlParams.has('fromSearch')) {
    const lastRef = localStorage.getItem('lastBibleRef');
    const lastLang = localStorage.getItem('lastBibleLang');
    if (lastRef) {
        window.location.href = `reader.html?ref=${encodeURIComponent(lastRef)}&lang=${lastLang || 'ukr'}`;
    }
}
// --- 1. ОГОЛОШЕННЯ ЗМІННИХ ---
(function() {
    const searchInput = document.getElementById('searchInput');
    const resultsDiv = document.getElementById('results');
    const countDisplay = document.getElementById('resultCount');
    const langToggle = document.getElementById('langToggle');
    const langMenu = document.getElementById('langMenu');
    const menuBtn = document.getElementById('menuBtn');
    const appMenu = document.getElementById('appMenu');
    const fontSizeItem = document.getElementById('fontSizeItem');
    const fontSizeVal = document.getElementById('fontSizeVal');
    const uiLangBtn = document.getElementById('uiLangBtn');
    const uiLangList = document.getElementById('uiLangList');
    const aboutBtn = document.getElementById('aboutBtn');
    const exactMatch = document.getElementById('exactMatch');
    const copyRefsBtn = document.getElementById('copyRefsBtn');
    const fontSizeRange = document.getElementById('fontSizeRange');
    const titleHeading = document.querySelector('.main-container h1');

    const LANG_CONFIG = {
        ukr: {
            label: 'UA',
            htmlLang: 'uk',
            appTitle: 'Біблійний Пошук',
            file: 'bibleTextUA.json',
            placeholder: 'Введи слово чи посилання...',
            copyTitle: 'Копіювати посилання до всіх знайдених віршів',
            copyBtnText: 'Копіювати посилання',
            copiedBtnText: '✓ Скопійовано',
            menuTitle: 'Меню',
            fontSizeLabel: 'Розмір шрифту',
            uiLangBtnText: 'Мова інтерфейсу',
            uiLangTitle: 'Вибрати мову інтерфейсу',
            aboutBtnText: 'Про програму',
            clearTitle: 'Очистити результати пошуку',
            langTitle: 'Змінити мову пошуку',
            exactTitle: 'Точний пошук',
            emptyFilePrefix: 'Файл перекладу',
            emptyFileSuffix: 'порожній або відсутній.'
        },
        ru: {
            label: 'RU',
            htmlLang: 'ru',
            appTitle: 'Библейский Поиск',
            file: 'bibleTextRU.json',
            placeholder: 'Введите слово или ссылку...',
            copyTitle: 'Копировать ссылки на все найденные стихи',
            copyBtnText: 'Копировать ссылки',
            copiedBtnText: '✓ Скопировано',
            menuTitle: 'Меню',
            fontSizeLabel: 'Размер шрифта',
            uiLangBtnText: 'Язык интерфейса',
            uiLangTitle: 'Выбрать язык интерфейса',
            aboutBtnText: 'О программе',
            clearTitle: 'Очистить результаты поиска',
            langTitle: 'Сменить язык поиска',
            exactTitle: 'Точный поиск',
            emptyFilePrefix: 'Файл перевода',
            emptyFileSuffix: 'пуст или отсутствует.'
        },
        en: {
            label: 'EN',
            htmlLang: 'en',
            appTitle: 'Bible Search',
            file: 'bibleTextEN.json',
            placeholder: 'Enter a word or reference...',
            copyTitle: 'Copy references to all found verses',
            copyBtnText: 'Copy references',
            copiedBtnText: '✓ Copied',
            menuTitle: 'Menu',
            fontSizeLabel: 'Font size',
            uiLangBtnText: 'Interface language',
            uiLangTitle: 'Select interface language',
            aboutBtnText: 'About',
            clearTitle: 'Clear search results',
            langTitle: 'Change search language',
            exactTitle: 'Exact match',
            emptyFilePrefix: 'Translation file',
            emptyFileSuffix: 'is empty or missing.'
        },
        es: {
            label: 'ES',
            htmlLang: 'es',
            appTitle: 'Búsqueda Bíblica',
            file: 'bibleTextES.json',
            placeholder: 'Introduce una palabra o referencia...',
            copyTitle: 'Copiar referencias de todos los versículos encontrados',
            copyBtnText: 'Copiar referencias',
            copiedBtnText: '✓ Copiado',
            menuTitle: 'Menú',
            fontSizeLabel: 'Tamaño de fuente',
            uiLangBtnText: 'Idioma de interfaz',
            uiLangTitle: 'Seleccionar idioma de interfaz',
            aboutBtnText: 'Acerca de',
            clearTitle: 'Limpiar resultados de búsqueda',
            langTitle: 'Cambiar idioma de búsqueda',
            exactTitle: 'Búsqueda exacta',
            emptyFilePrefix: 'El archivo de traducción',
            emptyFileSuffix: 'está vacío o falta.'
        },
        pl: {
            label: 'PL',
            htmlLang: 'pl',
            appTitle: 'Wyszukiwarka Biblijna',
            file: 'bibleTextPL.json',
            placeholder: 'Wpisz słowo lub odnośnik...',
            copyTitle: 'Kopiuj odnośniki do wszystkich znalezionych wersetów',
            copyBtnText: 'Kopiuj odnośniki',
            copiedBtnText: '✓ Skopiowano',
            menuTitle: 'Menu',
            fontSizeLabel: 'Rozmiar czcionki',
            uiLangBtnText: 'Język interfejsu',
            uiLangTitle: 'Wybierz język interfejsu',
            aboutBtnText: 'O programie',
            clearTitle: 'Wyczyść wyniki wyszukiwania',
            langTitle: 'Zmień język wyszukiwania',
            exactTitle: 'Dokładne wyszukiwanie',
            emptyFilePrefix: 'Plik tłumaczenia',
            emptyFileSuffix: 'jest pusty lub go brakuje.'
        }
    };

    function normalizeLang(lang) {
        if (lang === 'rus') return 'ru';
        if (LANG_CONFIG[lang]) return lang;
        return 'ukr';
    }

    function normalizeAscii(str) {
        return str
            .toLowerCase()
            .replace(/ł/g, 'l')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\./g, '')
            .replace(/[–—]/g, '-')
            .replace(/\s+/g, ' ')
            .trim();
    }

    let searchDebounceTimer = null;
    let saveStateTimer = null;

    function clearSavedSearch() {
        clearTimeout(saveStateTimer);
        saveStateTimer = null;
        sessionStorage.removeItem('lastSearchResults');
        sessionStorage.removeItem('lastSearchQuery');
        sessionStorage.removeItem('lastResultCount');
        sessionStorage.removeItem('lastSearchLang');
        sessionStorage.removeItem('lastSearchExact');
        sessionStorage.removeItem('lastSearchScroll');
    }

    function saveScrollPosition() {
        const y = Math.round(window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0);
        sessionStorage.setItem('lastSearchScroll', String(y));
    }

    function restoreScrollPosition(scrollY) {
        if (!(scrollY > 0)) return;
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        if (document.activeElement === searchInput) {
            searchInput.blur();
        }
        window.scrollTo(0, scrollY);
        requestAnimationFrame(() => window.scrollTo(0, scrollY));
    }

    // Логіка очищення при кліку на квадрат-лічильник
    if (countDisplay) {
        countDisplay.onclick = () => {
            if (parseInt(countDisplay.textContent, 10) > 0) {
                clearTimeout(searchDebounceTimer);
                searchDebounceTimer = null;
                searchInput.value = "";
                resultsDiv.textContent = "";
                window.updateCounterUI(0);
                document.body.classList.remove('has-results');

                clearSavedSearch();

                searchInput.focus();
            }
        };
    }

    // Допоміжна функція для керування станом квадрата
    window.updateCounterUI = (count) => {
        if (countDisplay) {
            countDisplay.textContent = count;
            if (count > 0) {
                countDisplay.classList.add('active');
            } else {
                countDisplay.classList.remove('active');
            }
        }
    };

    const savedSearchLang = sessionStorage.getItem('lastSearchLang');
    const savedSearchQuery = sessionStorage.getItem('lastSearchQuery') || '';
    const hasSavedSearch = Boolean(sessionStorage.getItem('lastSearchResults') || savedSearchQuery.trim().length >= 2);
    window.currentLang = normalizeLang(
        (urlParams.has('fromSearch') && hasSavedSearch && savedSearchLang)
            ? savedSearchLang
            : (localStorage.getItem('selectedLang') || 'ukr')
    );
    window.currentUILang = normalizeLang(localStorage.getItem('uiLang') || 'ukr');
    window.currentEmptyFile = null;
    window.currentLangData = {};
    const dataCacheByLang = {};
    const searchIndexByLang = {};

    function getSearchIndex(lang, data) {
        if (searchIndexByLang[lang]) return searchIndexByLang[lang];
        const refs = Object.keys(data);
        const len = refs.length;
        const texts = new Array(len);
        const lowerTexts = new Array(len);
        for (let i = 0; i < len; i++) {
            const t = data[refs[i]];
            texts[i] = t;
            lowerTexts[i] = t.toLowerCase();
        }
        const index = { refs, texts, lowerTexts };
        searchIndexByLang[lang] = index;
        return index;
    }

    const maps = {
        ukr: {
            "бут": "Буття", "буття": "Буття",
            "вих": "Вихід", "вихід": "Вихід",
            "лев": "Левит", "левит": "Левит",
            "чис": "Числа", "числа": "Числа",
            "повт": "Повторення Закону", "повторення": "Повторення Закону", "втор": "Повторення Закону",
            "існ": "Ісус Навин", "нав": "Ісус Навин", "ісус навин": "Ісус Навин",
            "суд": "Судді", "суддів": "Судді", "судді": "Судді",
            "рут": "Рут", "рути": "Рут",
            "1сам": "1 Самуїлова", "1самуїлова": "1 Самуїлова", "1 сам": "1 Самуїлова",
            "2сам": "2 Самуїлова", "2самуїлова": "2 Самуїлова", "2 сам": "2 Самуїлова",
            "1цар": "1 Царів", "1царів": "1 Царів", "1 цар": "1 Царів",
            "2цар": "2 Царів", "2царів": "2 Царів", "2 цар": "2 Царів",
            "1хр": "1 Хронік", "1хронік": "1 Хронік", "1 хр": "1 Хронік",
            "2хр": "2 Хронік", "2хронік": "2 Хронік", "2 хр": "2 Хронік",
            "езд": "Ездра", "ездри": "Ездра", "ездра": "Ездра",
            "неем": "Неемія", "неемії": "Неемія", "неемія": "Неемія",
            "ест": "Естер", "естер": "Естер",
            "йов": "Йов", "йова": "Йов",
            "пс": "Псалми", "псалом": "Псалми", "псалми": "Псалми",
            "прип": "Приповісті", "приповістей": "Приповісті", "приповісті": "Приповісті",
            "еккл": "Екклезіяст", "екклезіяст": "Екклезіяст", "екк": "Екклезіяст", "ек": "Екклезіяст", "екл": "Екклезіяст",
            "пісн": "Пісня Над Піснями", "пісня": "Пісня Над Піснями", "пісня пісень": "Пісня Над Піснями", "пісня над піснями": "Пісня Над Піснями",
            "іс": "Ісая", "ісаї": "Ісая", "ісая": "Ісая",
            "єр": "Єремія", "єремії": "Єремія", "єремія": "Єремія",
            "плач": "Плач Єремії", "плач єремії": "Плач Єремії",
            "єзк": "Єзекіїль", "єзек": "Єзекіїль", "єзекіїля": "Єзекіїль", "єзекіїль": "Єзекіїль",
            "дан": "Даниїл", "даниїла": "Даниїл", "даниїл": "Даниїл",
            "ос": "Осія", "осії": "Осія", "осія": "Осія",
            "йоіл": "Йоїл", "йоїл": "Йоїл", "йоіла": "Йоїл", "йоїла": "Йоїл",
            "ам": "Амос", "амоса": "Амос", "амос": "Амос",
            "ов": "Овадія", "овд": "Овадія", "овдій": "Овадія", "овадія": "Овадія", "овадії": "Овадія",
            "йона": "Йона", "йони": "Йона",
            "мих": "Михей", "михея": "Михей", "михей": "Михей",
            "наум": "Наум", "наума": "Наум",
            "авк": "Авакум", "авакума": "Авакум", "авакум": "Авакум",
            "соф": "Софонія", "софонії": "Софонія", "софонія": "Софонія",
            "ог": "Огій", "огія": "Огій", "огій": "Огій",
            "зах": "Захарія", "захарії": "Захарія", "захарія": "Захарія",
            "мал": "Малахія", "малахії": "Малахія", "малахія": "Малахія",
            "мат": "Від Матвія", "матвія": "Від Матвія", "від матвія": "Від Матвія", "мт": "Від Матвія", "мф": "Від Матвія",
            "мар": "Від Марка", "марка": "Від Марка", "від марка": "Від Марка", "мр": "Від Марка", "марк": "Від Марка", "мк": "Від Марка",
            "лук": "Від Луки", "луки": "Від Луки", "від луки": "Від Луки", "лк": "Від Луки",
            "ів": "Від Івана", "івана": "Від Івана", "від івана": "Від Івана",
            "дії": "Дії Апостолів", "дії апостолів": "Дії Апостолів",
            "рим": "До Римлян", "римлянам": "До Римлян", "до римлян": "До Римлян",
            "1кор": "1 до Коринтян", "1коринтянам": "1 до Коринтян", "1 коринтянам": "1 до Коринтян", "1 кор": "1 до Коринтян", "1 до коринтян": "1 до Коринтян",
            "2кор": "2 до Коринтян", "2коринтянам": "2 до Коринтян", "2 коринтянам": "2 до Коринтян", "2 кор": "2 до Коринтян", "2 до коринтян": "2 до Коринтян",
            "гал": "До Галатів", "галатів": "До Галатів", "до галатів": "До Галатів",
            "еф": "До Ефесян", "ефесянам": "До Ефесян", "до ефесян": "До Ефесян",
            "фил": "До Филип'ян", "филип'янам": "До Филип'ян", "до филип'ян": "До Филип'ян", "флп": "До Филип'ян",
            "кол": "До Колосян", "колосянам": "До Колосян", "колосян": "До Колосян", "до колосян": "До Колосян",
            "1сол": "1 до Солунян", "1солунянам": "1 до Солунян", "1 солунянам": "1 до Солунян", "1 сол": "1 до Солунян", "1 до солунян": "1 до Солунян",
            "2сол": "2 до Солунян", "2солунянам": "2 до Солунян", "2 сол": "2 до Солунян", "2 до солунян": "2 до Солунян",
            "1тим": "1 до Тимофія", "1тимофію": "1 до Тимофія", "1 тимофію": "1 до Тимофія", "1 тим": "1 до Тимофія", "1 до тимофія": "1 до Тимофія",
            "2тим": "2 до Тимофія", "2тимофію": "2 до Тимофія", "2 тим": "2 до Тимофія", "2 до тимофія": "2 до Тимофія",
            "тит": "До Тита", "титу": "До Тита", "до тита": "До Тита",
            "флм": "До Филимона", "филимону": "До Филимона", "до филимона": "До Филимона",
            "євр": "До Євреїв", "євреям": "До Євреїв", "до євреїв": "До Євреїв",
            "як": "Якова", "якова": "Якова",
            "1пет": "1 Петра", "1петра": "1 Петра", "1 петра": "1 Петра", "1 пет": "1 Петра",
            "2пет": "2 Петра", "2петра": "2 Петра", "2 петра": "2 Петра", "2 пет": "2 Петра",
            "1ів": "1 Івана", "1івана": "1 Івана", "1 івана": "1 Івана", "1 ів": "1 Івана",
            "2ів": "2 Івана", "2івана": "2 Івана", "2 івана": "2 Івана", "2 ів": "2 Івана",
            "3ів": "3 Івана", "3івана": "3 Івана", "3 івана": "3 Івана", "3 ів": "3 Івана",
            "юди": "Юди", "юд": "Юди",
            "об": "Об'явлення", "об'яв": "Об'явлення", "об'явл": "Об'явлення", "одкр": "Об'явлення", "об'явлення": "Об'явлення"
        },
        ru: {
            "быт": "Бытие", "бытие": "Бытие",
            "исх": "Исход", "исход": "Исход",
            "лев": "Левит", "левит": "Левит",
            "чис": "Числа", "числа": "Числа",
            "втор": "Второзаконие", "второзаконие": "Второзаконие",
            "нав": "Иисус Навин", "иисн": "Иисус Навин", "иисус навин": "Иисус Навин",
            "суд": "Судьи", "судьи": "Судьи",
            "руф": "Руфь", "руфь": "Руфь",
            "1цар": "1 Царств", "1 цар": "1 Царств", "1 царств": "1 Царств",
            "2цар": "2 Царств", "2 цар": "2 Царств", "2 царств": "2 Царств",
            "3цар": "3 Царств", "3 цар": "3 Царств", "3 царств": "3 Царств",
            "4цар": "4 Царств", "4 цар": "4 Царств", "4 царств": "4 Царств",
            "1пар": "1 Паралипоменон", "1 пар": "1 Паралипоменон", "1 паралипоменон": "1 Паралипоменон", "1хр": "1 Паралипоменон",
            "2пар": "2 Паралипоменон", "2 пар": "2 Паралипоменон", "2 паралипоменон": "2 Паралипоменон", "2хр": "2 Паралипоменон",
            "езд": "Ездра", "ездры": "Ездра", "ездра": "Ездра",
            "неем": "Неемия", "неемии": "Неемия", "неемия": "Неемия",
            "есф": "Есфирь", "есфири": "Есфирь", "есфирь": "Есфирь",
            "иов": "Иов", "иова": "Иов",
            "пс": "Псалтирь", "псал": "Псалтирь", "псалтирь": "Псалтирь", "псалом": "Псалтирь",
            "прит": "Притчи", "притчи": "Притчи", "притчей": "Притчи",
            "еккл": "Екклезиаст", "екклезиаст": "Екклезиаст", "екк": "Екклезиаст",
            "песн": "Песнь Песней", "песня": "Песнь Песней", "песнь песней": "Песнь Песней",
            "ис": "Исаия", "исаия": "Исаия", "исаии": "Исаия",
            "иер": "Иеремия", "иеремии": "Иеремия", "иеремия": "Иеремия",
            "плач": "Плач Иеремии", "плач иеремии": "Плач Иеремии",
            "иез": "Иезекииль", "иезекииль": "Иезекииль",
            "дан": "Даниил", "даниила": "Даниил", "даниил": "Даниил",
            "ос": "Осия", "осии": "Осия", "осия": "Осия",
            "иоил": "Иоиль", "иоиля": "Иоиль", "иоиль": "Иоиль",
            "ам": "Амос", "амоса": "Амос", "амос": "Амос",
            "авд": "Авдий", "авдия": "Авдий", "авдий": "Авдий",
            "ион": "Иона", "ионы": "Иона", "иона": "Иона",
            "мих": "Михей", "михея": "Михей", "михей": "Михей",
            "наум": "Наум", "наума": "Наум",
            "авв": "Авакум", "аввакума": "Авакум", "аввакум": "Авакум",
            "соф": "Софония", "софонии": "Софония", "софония": "Софония",
            "агг": "Аггей", "аггея": "Аггей", "аггей": "Аггей",
            "зах": "Захария", "захарии": "Захария", "захария": "Захария",
            "мал": "Малахия", "малахии": "Малахия", "малахия": "Малахия",
            "мф": "Матфея", "матф": "Матфея", "матфея": "Матфея", "мат": "Матфея",
            "мк": "Марка", "марк": "Марка", "марка": "Марка", "мр": "Марка",
            "лк": "Луки", "лук": "Луки", "луки": "Луки",
            "ин": "Иоанна", "иоан": "Иоанна", "иоанна": "Иоанна",
            "деян": "Деяния", "деяния": "Деяния",
            "иак": "Иакова", "иакова": "Иакова", "як": "Иакова",
            "1пет": "1 Петра", "1 пет": "1 Петра", "1 петра": "1 Петра",
            "2пет": "2 Петра", "2 пет": "2 Петра", "2 петра": "2 Петра",
            "1иоан": "1 Иоанна", "1 ин": "1 Иоанна", "1 иоанна": "1 Иоанна",
            "2иоан": "2 Иоанна", "2 ин": "2 Иоанна", "2 иоанна": "2 Иоанна",
            "3иоан": "3 Иоанна", "3 ин": "3 Иоанна", "3 иоанна": "3 Иоанна",
            "иуд": "Иуды", "иуды": "Иуды",
            "рим": "Римлянам", "римлянам": "Римлянам",
            "1кор": "1 Коринфянам", "1 кор": "1 Коринфянам", "1 коринфянам": "1 Коринфянам",
            "2кор": "2 Коринфянам", "2 кор": "2 Коринфянам", "2 коринфянам": "2 Коринфянам",
            "гал": "Галатам", "галатам": "Галатам",
            "еф": "Ефесянам", "ефесянам": "Ефесянам",
            "фил": "Филиппийцам", "филиппийцам": "Филиппийцам", "флп": "Филиппийцам",
            "кол": "Колоссянам", "колоссянам": "Колоссянам",
            "1фес": "1 Фессалоникийцам", "1 фес": "1 Фессалоникийцам", "1 фессалоникийцам": "1 Фессалоникийцам",
            "2фес": "2 Фессалоникийцам", "2 фес": "2 Фессалоникийцам", "2 фессалоникийцам": "2 Фессалоникийцам",
            "1тим": "1 Тимофею", "1 тим": "1 Тимофею", "1 тимофею": "1 Тимофею",
            "2тим": "2 Тимофею", "2 тим": "2 Тимофею", "2 тимофею": "2 Тимофею",
            "тит": "Титу", "титу": "Титу",
            "флм": "Филимону", "филимону": "Филимону",
            "евр": "Евреям", "евреям": "Евреям",
            "откр": "Откровение", "откровение": "Откровение", "отк": "Откровение"
        },
        en: {
            "gen": "Genesis", "ge": "Genesis", "gn": "Genesis", "genesis": "Genesis",
            "ex": "Exodus", "exod": "Exodus", "exo": "Exodus", "exodus": "Exodus",
            "lev": "Leviticus", "le": "Leviticus", "lv": "Leviticus", "leviticus": "Leviticus",
            "num": "Numbers", "nu": "Numbers", "nm": "Numbers", "nb": "Numbers", "numbers": "Numbers",
            "deut": "Deuteronomy", "deu": "Deuteronomy", "dt": "Deuteronomy", "deuteronomy": "Deuteronomy",
            "josh": "Joshua", "jos": "Joshua", "jsh": "Joshua", "joshua": "Joshua",
            "judg": "Judges", "jdg": "Judges", "jg": "Judges", "jdgs": "Judges", "judges": "Judges",
            "ruth": "Ruth", "ru": "Ruth", "rth": "Ruth",
            "1 sam": "1 Samuel", "1sam": "1 Samuel", "1sa": "1 Samuel", "1 samuel": "1 Samuel", "1samuel": "1 Samuel",
            "2 sam": "2 Samuel", "2sam": "2 Samuel", "2sa": "2 Samuel", "2 samuel": "2 Samuel", "2samuel": "2 Samuel",
            "1 kgs": "1 Kings", "1kgs": "1 Kings", "1ki": "1 Kings", "1 kings": "1 Kings", "1kings": "1 Kings",
            "2 kgs": "2 Kings", "2kgs": "2 Kings", "2ki": "2 Kings", "2 kings": "2 Kings", "2kings": "2 Kings",
            "1 chr": "1 Chronicles", "1chr": "1 Chronicles", "1ch": "1 Chronicles", "1 chron": "1 Chronicles", "1 chronicles": "1 Chronicles", "1chronicles": "1 Chronicles",
            "2 chr": "2 Chronicles", "2chr": "2 Chronicles", "2ch": "2 Chronicles", "2 chron": "2 Chronicles", "2 chronicles": "2 Chronicles", "2chronicles": "2 Chronicles",
            "ezra": "Ezra", "ezr": "Ezra",
            "neh": "Nehemiah", "ne": "Nehemiah", "nehemiah": "Nehemiah",
            "esth": "Esther", "est": "Esther", "es": "Esther", "esther": "Esther",
            "job": "Job", "jb": "Job",
            "ps": "Psalms", "psa": "Psalms", "psm": "Psalms", "pss": "Psalms", "psalm": "Psalms", "psalms": "Psalms",
            "prov": "Proverbs", "pro": "Proverbs", "prv": "Proverbs", "pr": "Proverbs", "proverbs": "Proverbs",
            "eccl": "Ecclesiastes", "ecc": "Ecclesiastes", "ec": "Ecclesiastes", "ecclesiastes": "Ecclesiastes",
            "song": "Song of Solomon", "sos": "Song of Solomon", "so": "Song of Solomon", "canticles": "Song of Solomon", "song of solomon": "Song of Solomon", "song of songs": "Song of Solomon",
            "isa": "Isaiah", "is": "Isaiah", "isaiah": "Isaiah",
            "jer": "Jeremiah", "je": "Jeremiah", "jr": "Jeremiah", "jeremiah": "Jeremiah",
            "lam": "Lamentations", "la": "Lamentations", "lamentations": "Lamentations",
            "ezek": "Ezekiel", "eze": "Ezekiel", "ezk": "Ezekiel", "ezekiel": "Ezekiel",
            "dan": "Daniel", "da": "Daniel", "dn": "Daniel", "daniel": "Daniel",
            "hos": "Hosea", "ho": "Hosea", "hosea": "Hosea",
            "joel": "Joel", "joe": "Joel", "jl": "Joel",
            "amos": "Amos", "am": "Amos",
            "obad": "Obadiah", "ob": "Obadiah", "obadiah": "Obadiah",
            "jonah": "Jonah", "jon": "Jonah", "jnh": "Jonah",
            "mic": "Micah", "mc": "Micah", "micah": "Micah",
            "nah": "Nahum", "na": "Nahum", "nahum": "Nahum",
            "hab": "Habakkuk", "hb": "Habakkuk", "habakkuk": "Habakkuk",
            "zeph": "Zephaniah", "zep": "Zephaniah", "zp": "Zephaniah", "zephaniah": "Zephaniah",
            "hag": "Haggai", "hg": "Haggai", "haggai": "Haggai",
            "zech": "Zechariah", "zec": "Zechariah", "zc": "Zechariah", "zechariah": "Zechariah",
            "mal": "Malachi", "ml": "Malachi", "malachi": "Malachi",
            "matt": "Matthew", "mat": "Matthew", "mt": "Matthew", "matthew": "Matthew",
            "mark": "Mark", "mrk": "Mark", "mk": "Mark", "mr": "Mark",
            "luke": "Luke", "luk": "Luke", "lk": "Luke",
            "john": "John", "jn": "John", "jhn": "John",
            "acts": "Acts", "act": "Acts", "ac": "Acts",
            "rom": "Romans", "ro": "Romans", "rm": "Romans", "romans": "Romans",
            "1 cor": "1 Corinthians", "1cor": "1 Corinthians", "1co": "1 Corinthians", "1 corinthians": "1 Corinthians", "1corinthians": "1 Corinthians",
            "2 cor": "2 Corinthians", "2cor": "2 Corinthians", "2co": "2 Corinthians", "2 corinthians": "2 Corinthians", "2corinthians": "2 Corinthians",
            "gal": "Galatians", "ga": "Galatians", "galatians": "Galatians",
            "eph": "Ephesians", "ephes": "Ephesians", "ephesians": "Ephesians",
            "phil": "Philippians", "php": "Philippians", "pp": "Philippians", "philippians": "Philippians",
            "col": "Colossians", "co": "Colossians", "colossians": "Colossians",
            "1 thess": "1 Thessalonians", "1thess": "1 Thessalonians", "1th": "1 Thessalonians", "1 thes": "1 Thessalonians", "1thessalonians": "1 Thessalonians", "1 thessalonians": "1 Thessalonians",
            "2 thess": "2 Thessalonians", "2thess": "2 Thessalonians", "2th": "2 Thessalonians", "2 thes": "2 Thessalonians", "2thessalonians": "2 Thessalonians", "2 thessalonians": "2 Thessalonians",
            "1 tim": "1 Timothy", "1tim": "1 Timothy", "1ti": "1 Timothy", "1 timothy": "1 Timothy", "1timothy": "1 Timothy",
            "2 tim": "2 Timothy", "2tim": "2 Timothy", "2ti": "2 Timothy", "2 timothy": "2 Timothy", "2timothy": "2 Timothy",
            "titus": "Titus", "tit": "Titus", "ti": "Titus",
            "phlm": "Philemon", "phm": "Philemon", "pm": "Philemon", "philemon": "Philemon",
            "heb": "Hebrews", "hebrews": "Hebrews",
            "jas": "James", "jam": "James", "jm": "James", "james": "James",
            "1 pet": "1 Peter", "1pet": "1 Peter", "1pe": "1 Peter", "1pt": "1 Peter", "1 peter": "1 Peter", "1peter": "1 Peter",
            "2 pet": "2 Peter", "2pet": "2 Peter", "2pe": "2 Peter", "2pt": "2 Peter", "2 peter": "2 Peter", "2peter": "2 Peter",
            "1 john": "1 John", "1john": "1 John", "1jn": "1 John", "1jo": "1 John", "1 jn": "1 John",
            "2 john": "2 John", "2john": "2 John", "2jn": "2 John", "2jo": "2 John", "2 jn": "2 John",
            "3 john": "3 John", "3john": "3 John", "3jn": "3 John", "3jo": "3 John", "3 jn": "3 John",
            "jude": "Jude", "jud": "Jude", "jd": "Jude",
            "rev": "Revelation", "re": "Revelation", "apoc": "Revelation", "revelation": "Revelation"
        },
        es: {
            "gen": "Génesis", "gn": "Génesis", "gén": "Génesis", "génesis": "Génesis", "genesis": "Génesis",
            "ex": "Éxodo", "éx": "Éxodo", "exo": "Éxodo", "exod": "Éxodo", "éxodo": "Éxodo", "exodo": "Éxodo",
            "lev": "Levítico", "lv": "Levítico", "levítico": "Levítico", "levitico": "Levítico",
            "num": "Números", "nm": "Números", "núm": "Números", "números": "Números", "numeros": "Números",
            "deut": "Deuteronomio", "dt": "Deuteronomio", "deuteronomio": "Deuteronomio",
            "jos": "Josué", "josué": "Josué", "josue": "Josué",
            "jue": "Jueces", "jueces": "Jueces", "jc": "Jueces",
            "rut": "Rut", "rt": "Rut",
            "1 sam": "1 Samuel", "1sam": "1 Samuel", "1s": "1 Samuel", "1 s": "1 Samuel", "1 samuel": "1 Samuel", "1samuel": "1 Samuel",
            "2 sam": "2 Samuel", "2sam": "2 Samuel", "2s": "2 Samuel", "2 s": "2 Samuel", "2 samuel": "2 Samuel", "2samuel": "2 Samuel",
            "1 rey": "1 Reyes", "1rey": "1 Reyes", "1r": "1 Reyes", "1 r": "1 Reyes", "1 reyes": "1 Reyes", "1reyes": "1 Reyes",
            "2 rey": "2 Reyes", "2rey": "2 Reyes", "2r": "2 Reyes", "2 r": "2 Reyes", "2 reyes": "2 Reyes", "2reyes": "2 Reyes",
            "1 cr": "1 Crónicas", "1cr": "1 Crónicas", "1 cro": "1 Crónicas", "1crónicas": "1 Crónicas", "1 crónicas": "1 Crónicas", "1 cronicas": "1 Crónicas", "1cronicas": "1 Crónicas",
            "2 cr": "2 Crónicas", "2cr": "2 Crónicas", "2 cro": "2 Crónicas", "2crónicas": "2 Crónicas", "2 crónicas": "2 Crónicas", "2 cronicas": "2 Crónicas", "2cronicas": "2 Crónicas",
            "esd": "Esdras", "esdras": "Esdras",
            "neh": "Nehemías", "ne": "Nehemías", "nehemías": "Nehemías", "nehemias": "Nehemías",
            "est": "Esther", "ester": "Esther", "esther": "Esther",
            "job": "Job", "jb": "Job",
            "sal": "Salmos", "sl": "Salmos", "salmo": "Salmos", "salmos": "Salmos",
            "prov": "Proverbios", "pr": "Proverbios", "pro": "Proverbios", "proverbios": "Proverbios",
            "ecl": "Ecclesiastés", "ec": "Ecclesiastés", "eclesiastés": "Ecclesiastés", "eclesiastes": "Ecclesiastés", "ecclesiastés": "Ecclesiastés", "ecclesiastes": "Ecclesiastés",
            "cant": "Canción de canciones", "cnt": "Canción de canciones", "cantar": "Canción de canciones", "cantares": "Canción de canciones", "canción de canciones": "Canción de canciones", "cancion de canciones": "Canción de canciones",
            "is": "Isaías", "isa": "Isaías", "isaías": "Isaías", "isaias": "Isaías",
            "jer": "Jeremías", "jr": "Jeremías", "jeremías": "Jeremías", "jeremias": "Jeremías",
            "lam": "Lamentaciones", "lm": "Lamentaciones", "lamentaciones": "Lamentaciones",
            "ez": "Ezequiel", "eze": "Ezequiel", "ezeq": "Ezequiel", "ezequiel": "Ezequiel",
            "dan": "Daniel", "dn": "Daniel", "daniel": "Daniel",
            "os": "Oseas", "oseas": "Oseas",
            "joel": "Joel", "jl": "Joel",
            "am": "Amós", "amós": "Amós", "amos": "Amós",
            "abd": "Abdías", "abdías": "Abdías", "abdias": "Abdías",
            "jon": "Jonás", "jonás": "Jonás", "jonas": "Jonás",
            "miq": "Miqueas", "mi": "Miqueas", "miqueas": "Miqueas",
            "nah": "Nahum", "na": "Nahum", "nahum": "Nahum", "nahúm": "Nahum",
            "hab": "Habacuc", "habacuc": "Habacuc",
            "sof": "Sofonías", "sofonías": "Sofonías", "sofonias": "Sofonías",
            "hag": "Haggeo", "ag": "Haggeo", "ageo": "Haggeo", "hageo": "Haggeo", "haggeo": "Haggeo",
            "zac": "Zacarías", "zc": "Zacarías", "zacarías": "Zacarías", "zacarias": "Zacarías",
            "mal": "Malaquías", "ml": "Malaquías", "malaquías": "Malaquías", "malaquias": "Malaquías",
            "mat": "Mateo", "mt": "Mateo", "mateo": "Mateo",
            "mar": "Marcos", "mc": "Marcos", "mr": "Marcos", "marcos": "Marcos",
            "luc": "Lucas", "lc": "Lucas", "lucas": "Lucas",
            "juan": "Juan", "jn": "Juan",
            "hch": "Hechos", "hech": "Hechos", "hechos": "Hechos",
            "rom": "Romanos", "ro": "Romanos", "rm": "Romanos", "romanos": "Romanos",
            "1 cor": "1 Corintios", "1cor": "1 Corintios", "1co": "1 Corintios", "1 corintios": "1 Corintios", "1corintios": "1 Corintios",
            "2 cor": "2 Corintios", "2cor": "2 Corintios", "2co": "2 Corintios", "2 corintios": "2 Corintios", "2corintios": "2 Corintios",
            "gal": "Gálatas", "gál": "Gálatas", "gálatas": "Gálatas", "galatas": "Gálatas",
            "ef": "Efesios", "efesios": "Efesios",
            "fil": "Filipenses", "flp": "Filipenses", "filipenses": "Filipenses",
            "col": "Colosenses", "colosenses": "Colosenses",
            "1 tes": "1 Tesalonicenses", "1tes": "1 Tesalonicenses", "1ts": "1 Tesalonicenses", "1 tesalonicenses": "1 Tesalonicenses", "1tesalonicenses": "1 Tesalonicenses",
            "2 tes": "2 Tesalonicenses", "2tes": "2 Tesalonicenses", "2ts": "2 Tesalonicenses", "2 tesalonicenses": "2 Tesalonicenses", "2tesalonicenses": "2 Tesalonicenses",
            "1 tim": "1 Timoteo", "1tim": "1 Timoteo", "1ti": "1 Timoteo", "1 timoteo": "1 Timoteo", "1timoteo": "1 Timoteo",
            "2 tim": "2 Timoteo", "2tim": "2 Timoteo", "2ti": "2 Timoteo", "2 timoteo": "2 Timoteo", "2timoteo": "2 Timoteo",
            "tit": "Tito", "tito": "Tito",
            "flm": "Filemón", "filemón": "Filemón", "filemon": "Filemón",
            "heb": "Hebreos", "hebreos": "Hebreos",
            "sant": "Santiago", "stg": "Santiago", "santiago": "Santiago",
            "1 ped": "1 Pedro", "1ped": "1 Pedro", "1p": "1 Pedro", "1 p": "1 Pedro", "1 pedro": "1 Pedro", "1pedro": "1 Pedro",
            "2 ped": "2 Pedro", "2ped": "2 Pedro", "2p": "2 Pedro", "2 p": "2 Pedro", "2 pedro": "2 Pedro", "2pedro": "2 Pedro",
            "1 jn": "1 Juan", "1jn": "1 Juan", "1 juan": "1 Juan", "1juan": "1 Juan",
            "2 jn": "2 Juan", "2jn": "2 Juan", "2 juan": "2 Juan", "2juan": "2 Juan",
            "3 jn": "3 Juan", "3jn": "3 Juan", "3 juan": "3 Juan", "3juan": "3 Juan",
            "jud": "Judas", "judas": "Judas",
            "ap": "Revelación", "apoc": "Revelación", "apocalipsis": "Revelación", "rev": "Revelación", "revelación": "Revelación", "revelacion": "Revelación"
        },
        pl: {
            "rdz": "1 Mojżeszowa – Rodzaju", "rodzaju": "1 Mojżeszowa – Rodzaju", "1 moj": "1 Mojżeszowa – Rodzaju", "1moj": "1 Mojżeszowa – Rodzaju", "1 mojzeszowa": "1 Mojżeszowa – Rodzaju", "1 mojżeszowa": "1 Mojżeszowa – Rodzaju", "1 mojzeszowa - rodzaju": "1 Mojżeszowa – Rodzaju", "1 mojżeszowa – rodzaju": "1 Mojżeszowa – Rodzaju",
            "wyj": "2 Mojżeszowa - Wyjścia", "wj": "2 Mojżeszowa - Wyjścia", "wyjscia": "2 Mojżeszowa - Wyjścia", "wyjścia": "2 Mojżeszowa - Wyjścia", "2 moj": "2 Mojżeszowa - Wyjścia", "2moj": "2 Mojżeszowa - Wyjścia", "2 mojzeszowa": "2 Mojżeszowa - Wyjścia", "2 mojżeszowa": "2 Mojżeszowa - Wyjścia", "2 mojzeszowa - wyjscia": "2 Mojżeszowa - Wyjścia", "2 mojżeszowa - wyjścia": "2 Mojżeszowa - Wyjścia",
            "kpl": "3 Mojżeszowa - Kapłańska", "kpł": "3 Mojżeszowa - Kapłańska", "kaplanska": "3 Mojżeszowa - Kapłańska", "kapłańska": "3 Mojżeszowa - Kapłańska", "3 moj": "3 Mojżeszowa - Kapłańska", "3moj": "3 Mojżeszowa - Kapłańska", "3 mojzeszowa": "3 Mojżeszowa - Kapłańska", "3 mojżeszowa": "3 Mojżeszowa - Kapłańska", "3 mojzeszowa - kaplanska": "3 Mojżeszowa - Kapłańska", "3 mojżeszowa - kapłańska": "3 Mojżeszowa - Kapłańska",
            "lb": "4 Mojżeszowa - Liczb", "liczb": "4 Mojżeszowa - Liczb", "4 moj": "4 Mojżeszowa - Liczb", "4moj": "4 Mojżeszowa - Liczb", "4 mojzeszowa": "4 Mojżeszowa - Liczb", "4 mojżeszowa": "4 Mojżeszowa - Liczb", "4 mojzeszowa - liczb": "4 Mojżeszowa - Liczb", "4 mojżeszowa - liczb": "4 Mojżeszowa - Liczb",
            "pwt": "5 Mojżeszowa - Powtórzonego Prawa", "powtorzonego prawa": "5 Mojżeszowa - Powtórzonego Prawa", "powtórzonego prawa": "5 Mojżeszowa - Powtórzonego Prawa", "5 moj": "5 Mojżeszowa - Powtórzonego Prawa", "5moj": "5 Mojżeszowa - Powtórzonego Prawa", "5 mojzeszowa": "5 Mojżeszowa - Powtórzonego Prawa", "5 mojżeszowa": "5 Mojżeszowa - Powtórzonego Prawa", "5 mojzeszowa - powtorzonego prawa": "5 Mojżeszowa - Powtórzonego Prawa", "5 mojżeszowa - powtórzonego prawa": "5 Mojżeszowa - Powtórzonego Prawa",
            "joz": "Jozuego", "jozuego": "Jozuego",
            "sdz": "Sędziów", "sedz": "Sędziów", "sędz": "Sędziów", "sedziow": "Sędziów", "sędziów": "Sędziów",
            "rut": "Ruty", "rt": "Ruty", "ruty": "Ruty",
            "1 sm": "1. Samuelowa", "1sm": "1. Samuelowa", "1 sam": "1. Samuelowa", "1sam": "1. Samuelowa", "1 samuelowa": "1. Samuelowa", "1. samuelowa": "1. Samuelowa", "1samuelowa": "1. Samuelowa",
            "2 sm": "2. Samuelowa", "2sm": "2. Samuelowa", "2 sam": "2. Samuelowa", "2sam": "2. Samuelowa", "2 samuelowa": "2. Samuelowa", "2. samuelowa": "2. Samuelowa", "2samuelowa": "2. Samuelowa",
            "1 krl": "1. Królewska", "1krl": "1. Królewska", "1 krol": "1. Królewska", "1 król": "1. Królewska", "1 krolewska": "1. Królewska", "1 królewska": "1. Królewska", "1. królewska": "1. Królewska",
            "2 krl": "2. Królewska", "2krl": "2. Królewska", "2 krol": "2. Królewska", "2 król": "2. Królewska", "2 krolewska": "2. Królewska", "2 królewska": "2. Królewska", "2. królewska": "2. Królewska",
            "1 krn": "1. Kronik", "1krn": "1. Kronik", "1 kron": "1. Kronik", "1 kronik": "1. Kronik", "1. kronik": "1. Kronik", "1kronik": "1. Kronik",
            "2 krn": "2. Kronik", "2krn": "2. Kronik", "2 kron": "2. Kronik", "2 kronik": "2. Kronik", "2. kronik": "2. Kronik", "2kronik": "2. Kronik",
            "ezd": "Ezdraszowa", "ezdr": "Ezdraszowa", "ezdrasza": "Ezdraszowa", "ezdraszowa": "Ezdraszowa",
            "ne": "Nehemijaszowa", "neh": "Nehemijaszowa", "nehemiasza": "Nehemijaszowa", "nehemijaszowa": "Nehemijaszowa",
            "est": "Estery", "estery": "Estery",
            "hi": "Ijobowa", "hioba": "Ijobowa", "ijob": "Ijobowa", "ijobowa": "Ijobowa", "job": "Ijobowa",
            "ps": "Psalmów", "psalm": "Psalmów", "psalmy": "Psalmów", "psalmow": "Psalmów", "psalmów": "Psalmów",
            "prz": "Przypowieści Salomonowych", "przyp": "Przypowieści Salomonowych", "przypowiesci": "Przypowieści Salomonowych", "przypowieści": "Przypowieści Salomonowych", "przypowiesci salomonowych": "Przypowieści Salomonowych", "przypowieści salomonowych": "Przypowieści Salomonowych",
            "kzn": "Kaznodziei Salomona", "kazn": "Kaznodziei Salomona", "kaznodziei": "Kaznodziei Salomona", "kaznodziei salomona": "Kaznodziei Salomona", "koh": "Kaznodziei Salomona",
            "pnp": "Pieśń Salomona", "piesn": "Pieśń Salomona", "pieśń": "Pieśń Salomona", "piesn salomona": "Pieśń Salomona", "pieśń salomona": "Pieśń Salomona",
            "iz": "Izajasz", "izajasza": "Izajasz", "izajasz": "Izajasz",
            "jr": "Jeremijasz", "jer": "Jeremijasz", "jeremiasza": "Jeremijasz", "jeremijasz": "Jeremijasz",
            "lm": "Treny Jeremijaszowe", "treny": "Treny Jeremijaszowe", "treny jeremijaszowe": "Treny Jeremijaszowe",
            "ez": "Ezechyjel", "ezech": "Ezechyjel", "ezechiela": "Ezechyjel", "ezechyjel": "Ezechyjel",
            "dn": "Danijel", "dan": "Danijel", "daniela": "Danijel", "danijel": "Danijel",
            "oz": "Ozeasza", "ozeasza": "Ozeasza",
            "jl": "Joel", "joela": "Joel", "joel": "Joel",
            "am": "Amos", "amosa": "Amos", "amos": "Amos",
            "ab": "Abdyjasz", "abd": "Abdyjasz", "abdiasza": "Abdyjasz", "abdyjasz": "Abdyjasz",
            "jon": "Jonasz", "jonasza": "Jonasz", "jonasz": "Jonasz",
            "mi": "Micheasz", "mich": "Micheasz", "micheasza": "Micheasz", "micheasz": "Micheasz",
            "na": "Nahum", "nah": "Nahum", "nahuma": "Nahum", "nahum": "Nahum",
            "ha": "Abakuk", "hab": "Abakuk", "abakuka": "Abakuk", "abakuk": "Abakuk", "habakuk": "Abakuk",
            "so": "Sofonijasz", "sof": "Sofonijasz", "sofoniasza": "Sofonijasz", "sofonijasz": "Sofonijasz",
            "ag": "Aggieusz", "agg": "Aggieusz", "aggeusza": "Aggieusz", "aggieusz": "Aggieusz",
            "za": "Zacharyjasz", "zach": "Zacharyjasz", "zachariasza": "Zacharyjasz", "zacharyjasz": "Zacharyjasz",
            "ml": "Malachyjasz", "mal": "Malachyjasz", "malachiasza": "Malachyjasz", "malachyjasz": "Malachyjasz",
            "mt": "Mateusza", "mat": "Mateusza", "mateusza": "Mateusza",
            "mk": "Marka", "mar": "Marka", "marka": "Marka",
            "lk": "Łukasza", "łk": "Łukasza", "luk": "Łukasza", "łuk": "Łukasza", "lukasza": "Łukasza", "łukasza": "Łukasza",
            "j": "Jana", "jn": "Jana", "jana": "Jana",
            "dz": "Dzieje Apostolskie", "dzieje": "Dzieje Apostolskie", "dzieje apostolskie": "Dzieje Apostolskie",
            "rz": "Rzymian", "rzym": "Rzymian", "rzymian": "Rzymian",
            "1 kor": "1. Koryntów", "1kor": "1. Koryntów", "1 koryntow": "1. Koryntów", "1 koryntów": "1. Koryntów", "1. koryntów": "1. Koryntów",
            "2 kor": "2. Koryntów", "2kor": "2. Koryntów", "2 koryntow": "2. Koryntów", "2 koryntów": "2. Koryntów", "2. koryntów": "2. Koryntów",
            "ga": "Galatów", "gal": "Galatów", "galatow": "Galatów", "galatów": "Galatów",
            "ef": "Efezów", "efezow": "Efezów", "efezów": "Efezów", "efezjan": "Efezów",
            "flp": "Filipensów", "fil": "Filipensów", "filipensow": "Filipensów", "filipensów": "Filipensów", "filipian": "Filipensów",
            "kol": "Kolosensów", "kolosensow": "Kolosensów", "kolosensów": "Kolosensów", "kolosan": "Kolosensów",
            "1 tes": "1. Tesalonicensów", "1tes": "1. Tesalonicensów", "1 tesalonicensow": "1. Tesalonicensów", "1 tesalonicensów": "1. Tesalonicensów", "1. tesalonicensów": "1. Tesalonicensów",
            "2 tes": "2. Tesalonicensów", "2tes": "2. Tesalonicensów", "2 tesalonicensow": "2. Tesalonicensów", "2 tesalonicensów": "2. Tesalonicensów", "2. tesalonicensów": "2. Tesalonicensów",
            "1 tm": "1. Tymoteusza", "1tm": "1. Tymoteusza", "1 tym": "1. Tymoteusza", "1tym": "1. Tymoteusza", "1 tymoteusza": "1. Tymoteusza", "1. tymoteusza": "1. Tymoteusza",
            "2 tm": "2. Tymoteusza", "2tm": "2. Tymoteusza", "2 tym": "2. Tymoteusza", "2tym": "2. Tymoteusza", "2 tymoteusza": "2. Tymoteusza", "2. tymoteusza": "2. Tymoteusza",
            "tt": "Tytusa", "tyt": "Tytusa", "tytusa": "Tytusa",
            "flm": "Filemona", "filemona": "Filemona",
            "hbr": "Żydów", "hebr": "Żydów", "zydow": "Żydów", "żydów": "Żydów",
            "jk": "Jakóba", "jak": "Jakóba", "jakuba": "Jakóba", "jakoba": "Jakóba", "jakóba": "Jakóba",
            "1 p": "1. Piotra", "1p": "1. Piotra", "1 pt": "1. Piotra", "1pt": "1. Piotra", "1 piotra": "1. Piotra", "1. piotra": "1. Piotra",
            "2 p": "2. Piotra", "2p": "2. Piotra", "2 pt": "2. Piotra", "2pt": "2. Piotra", "2 piotra": "2. Piotra", "2. piotra": "2. Piotra",
            "1 j": "1. Jana", "1j": "1. Jana", "1 jn": "1. Jana", "1jn": "1. Jana", "1 jana": "1. Jana", "1. jana": "1. Jana",
            "2 j": "2. Jana", "2j": "2. Jana", "2 jn": "2. Jana", "2jn": "2. Jana", "2 jana": "2. Jana", "2. jana": "2. Jana",
            "jud": "Judasa", "judy": "Judasa", "judasa": "Judasa",
            "ap": "Objawienie Jana", "obj": "Objawienie Jana", "objawienie": "Objawienie Jana", "objawienie jana": "Objawienie Jana"
        }
    };

    // Build normalized lookup index per language (handles diacritics & dots automatically)
    const normalizedMaps = {};
    for (const [lang, mapObj] of Object.entries(maps)) {
        normalizedMaps[lang] = {};
        for (const [k, v] of Object.entries(mapObj)) {
            normalizedMaps[lang][k] = v;
            normalizedMaps[lang][normalizeAscii(k)] = v;
        }
    }

    function lookupBook(rawBook, lang) {
        const directKey = rawBook.trim().toLowerCase().replace(/\.$/, '').replace(/\s+/g, ' ');
        const langMap = maps[lang];
        if (langMap && langMap[directKey]) return langMap[directKey];
        const normKey = normalizeAscii(rawBook);
        const normMap = normalizedMaps[lang];
        return normMap ? normMap[normKey] || null : null;
    }

    const refRegex = /^(.+?)(?:\s*[\s.:]\s*|(?<=[^\d\s.:]))(\d+)(?:[\s:.\-]+(\d+)(?:-(\d+))?)?$/;

    function getClickedRefs() {
        try {
            const parsed = JSON.parse(sessionStorage.getItem('clickedRefs') || '[]');
            if (!Array.isArray(parsed)) return [];
            const cleaned = parsed.filter(r => typeof r === 'string' && r.trim() !== '');
            if (cleaned.length !== parsed.length) {
                sessionStorage.setItem('clickedRefs', JSON.stringify(cleaned));
            }
            return cleaned;
        } catch (e) {
            return [];
        }
    }

    // Допоміжна функція для обробки кліку та збереження стану
    function handleRefClick(el, ref) {
        const cleanRef = (ref || '').replace('● ', '').trim();
        if (!cleanRef) return;
        const clickedRefs = getClickedRefs();
        if (!clickedRefs.includes(cleanRef)) {
            clickedRefs.push(cleanRef);
            sessionStorage.setItem('clickedRefs', JSON.stringify(clickedRefs));
        }
        el.classList.add('clicked');
        saveScrollPosition();
        flushSaveState();
        // Щоб апаратна кнопка "Назад" на мобільному повертала до збереженого пошуку без автопереходу в читалку
        history.replaceState(null, '', '?fromSearch=true');
        window.location.href = `reader.html?ref=${encodeURIComponent(cleanRef)}&lang=${window.currentLang}`;
    }

    function renderDirectResult(ref, text) {
        if (!resultsDiv) return;
        const clickedRefs = getClickedRefs();
        const isClicked = clickedRefs.includes(ref) ? ' clicked' : '';
        resultsDiv.innerHTML = `<div class="verse"><span class="ref${isClicked}">${ref}</span> ${text}</div>`;
    }

    if (resultsDiv) {
        resultsDiv.onclick = function(e) {
            const refEl = e.target.closest('.ref');
            if (!refEl || !resultsDiv.contains(refEl)) return;
            e.preventDefault();
            const ref = (refEl.textContent || '').replace('● ', '').trim();
            handleRefClick(refEl, ref);
        };
    }

    window.performSearch = function(preserveScroll) {
        const isRestoring = preserveScroll === true;
        const query = searchInput.value.trim();
        if (!resultsDiv) return;
        if (!isRestoring) {
            sessionStorage.setItem('lastSearchScroll', '0');
            if (window.scrollY > 0) window.scrollTo(0, 0);
        }
        if (query.length < 2) {
            if (resultsDiv.firstChild) resultsDiv.textContent = '';
            document.body.classList.remove('has-results');
            if (countDisplay) window.updateCounterUI(0);
            clearSavedSearch();
            return;
        }
        document.body.classList.add('has-results');

        const match = query.match(refRegex);
        if (match && /\p{L}/u.test(match[1])) {
            const fullBookName = lookupBook(match[1], window.currentLang);
            const chapter = match[2];
            const vStart = parseInt(match[3] || "1", 10);
            const vEnd = match[4] ? parseInt(match[4], 10) : vStart;

            if (fullBookName) {
                let combinedText = "";
                let foundAny = false;
                for (let v = vStart; v <= vEnd; v++) {
                    const ref = `${fullBookName} ${chapter}:${v}`;
                    const refPadded = `${fullBookName} ${chapter}:${String(v).padStart(2, '0')}`;
                    const text = window.currentLangData[ref] || window.currentLangData[refPadded];
                    if (text) {
                        combinedText += `<b style="color: #888; font-size: 0.8em; margin-left: 5px;">${v}</b> ${text} `;
                        foundAny = true;
                    }
                }
                if (foundAny) {
                    let displayRef = `${fullBookName} ${chapter}:${vStart}`;
                    if (match[4]) displayRef += `-${vEnd}`;
                    renderDirectResult(displayRef, combinedText);
                    if (countDisplay) window.updateCounterUI(1);
                    scheduleSaveState();
                    return;
                }
            }
        }

        const index = getSearchIndex(window.currentLang, window.currentLangData);
        const refs = index.refs;
        const texts = index.texts;
        const lowerTexts = index.lowerTexts;
        const total = refs.length;
        const clickedSet = new Set(getClickedRefs());
        const htmlParts = [];
        let count = 0;
        const isExact = exactMatch ? exactMatch.checked : false;

        if (isExact) {
            let testRegex;
            let highlightRegex;
            try {
                const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                testRegex = new RegExp(`(?<![\\p{L}\\p{N}])${escapedQuery}(?![\\p{L}\\p{N}])`, 'iu');
                highlightRegex = new RegExp(`(?<![\\p{L}\\p{N}])${escapedQuery}(?![\\p{L}\\p{N}])`, 'giu');
            } catch (e) { return; }
            for (let i = 0; i < total; i++) {
                const text = texts[i];
                if (testRegex.test(text)) {
                    count++;
                    const ref = refs[i];
                    const cls = clickedSet.has(ref) ? 'ref clicked' : 'ref';
                    htmlParts.push(`<div class="verse"><span class="${cls}">${ref}</span> ${text.replace(highlightRegex, '<mark>$&</mark>')}</div>`);
                    if (count >= 999) break;
                }
            }
        } else {
            const searchWords = Array.from(new Set(query.toLowerCase().split(/\s+/).filter(w => w.length > 1)));
            const wordCount = searchWords.length;
            if (wordCount === 0) {
                if (resultsDiv.firstChild) resultsDiv.textContent = '';
                if (countDisplay) window.updateCounterUI(0);
                return;
            }
            const sortedWords = searchWords.slice().sort((a, b) => b.length - a.length);
            const pattern = sortedWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
            const highlightRegex = new RegExp(`(${pattern})`, 'gi');

            for (let i = 0; i < total; i++) {
                const textLower = lowerTexts[i];
                let matched = true;
                for (let w = 0; w < wordCount; w++) {
                    if (textLower.indexOf(searchWords[w]) === -1) {
                        matched = false;
                        break;
                    }
                }
                if (matched) {
                    count++;
                    const ref = refs[i];
                    const cls = clickedSet.has(ref) ? 'ref clicked' : 'ref';
                    htmlParts.push(`<div class="verse"><span class="${cls}">${ref}</span> ${texts[i].replace(highlightRegex, '<mark>$1</mark>')}</div>`);
                    if (count >= 999) break;
                }
            }
        }

        resultsDiv.innerHTML = htmlParts.join('');
        if (countDisplay) window.updateCounterUI(count);
        scheduleSaveState();
    };

    function saveState() {
        try {
            sessionStorage.setItem('lastSearchResults', resultsDiv.innerHTML);
        } catch (e) {
            sessionStorage.removeItem('lastSearchResults');
        }
        sessionStorage.setItem('lastSearchQuery', searchInput.value);
        sessionStorage.setItem('lastResultCount', countDisplay ? countDisplay.textContent : '0');
        sessionStorage.setItem('lastSearchLang', window.currentLang);
        sessionStorage.setItem('lastSearchExact', exactMatch && exactMatch.checked ? '1' : '0');
    }

    function scheduleSaveState() {
        clearTimeout(saveStateTimer);
        saveStateTimer = setTimeout(() => {
            saveStateTimer = null;
            if (searchInput && searchInput.value.trim().length >= 2) {
                saveState();
            }
        }, 250);
    }

    function flushSaveState() {
        if (saveStateTimer) {
            clearTimeout(saveStateTimer);
            saveStateTimer = null;
        }
        if (searchInput && searchInput.value.trim().length >= 2) {
            saveState();
        }
    }

    function syncResultRefLinks() {
        if (!resultsDiv) return;
        const clickedSet = new Set(getClickedRefs());
        resultsDiv.querySelectorAll('.ref').forEach(el => {
            const ref = (el.textContent || '').replace('● ', '').trim();
            el.classList.toggle('clicked', Boolean(ref && clickedSet.has(ref)));
        });
    }

    function applySearchLangIndicator(langCode) {
        const cfg = LANG_CONFIG[langCode] || LANG_CONFIG.ukr;
        if (langToggle) {
            langToggle.innerText = cfg.label;
        }
        if (langMenu) {
            langMenu.querySelectorAll('.lang-option').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.lang === langCode);
            });
        }
    }

    function updateEmptyFileHeading() {
        if (!titleHeading) return;
        if (!window.currentEmptyFile) {
            titleHeading.textContent = '';
            return;
        }
        const uiCfg = LANG_CONFIG[window.currentUILang] || LANG_CONFIG.ukr;
        titleHeading.textContent = `${uiCfg.emptyFilePrefix} ${window.currentEmptyFile} ${uiCfg.emptyFileSuffix}`;
    }

    window.applyUILanguage = function(uiLangCode) {
        const normalizedUI = normalizeLang(uiLangCode);
        window.currentUILang = normalizedUI;
        const cfg = LANG_CONFIG[normalizedUI] || LANG_CONFIG.ukr;

        document.documentElement.lang = cfg.htmlLang;
        document.title = cfg.appTitle;
        if (langToggle) langToggle.title = cfg.langTitle;
        if (searchInput) searchInput.placeholder = cfg.placeholder;
        if (menuBtn) menuBtn.title = cfg.menuTitle;
        if (copyRefsBtn) {
            copyRefsBtn.title = cfg.copyTitle;
            copyRefsBtn.innerText = cfg.copyBtnText;
        }
        if (fontSizeItem) fontSizeItem.title = cfg.fontSizeLabel;
        if (uiLangBtn) {
            uiLangBtn.innerText = cfg.uiLangBtnText;
            uiLangBtn.title = cfg.uiLangTitle;
        }
        if (uiLangList) {
            uiLangList.querySelectorAll('.app-menu-subbtn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.uilang === normalizedUI);
            });
        }
        if (aboutBtn) aboutBtn.innerText = cfg.aboutBtnText;
        if (countDisplay) countDisplay.title = cfg.clearTitle;
        const exactLabel = document.querySelector('.toggle-label');
        if (exactLabel) exactLabel.title = cfg.exactTitle;

        updateEmptyFileHeading();

        if (typeof window.updateInstallUI === 'function') {
            window.updateInstallUI(normalizedUI);
        }
        if (typeof window.updateAboutUI === 'function') {
            window.updateAboutUI(normalizedUI);
        }
    };

    function closeLangMenu() {
        if (langMenu) langMenu.classList.remove('open');
        if (langToggle) langToggle.setAttribute('aria-expanded', 'false');
    }

    function closeUILangList() {
        if (uiLangList) uiLangList.classList.remove('open');
        if (uiLangBtn) uiLangBtn.setAttribute('aria-expanded', 'false');
    }

    function closeAppMenu() {
        closeUILangList();
        if (appMenu) appMenu.classList.remove('open');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    window.loadLanguage = function(langCode) {
        const normalized = normalizeLang(langCode);
        window.currentLang = normalized;
        const cfg = LANG_CONFIG[normalized];
        applySearchLangIndicator(normalized);

        const preSavedHTML = sessionStorage.getItem('lastSearchResults');
        const preSavedLang = sessionStorage.getItem('lastSearchLang');
        const preSavedQuery = sessionStorage.getItem('lastSearchQuery') || '';
        const preSavedExact = sessionStorage.getItem('lastSearchExact') === '1';
        const preSavedScroll = parseInt(sessionStorage.getItem('lastSearchScroll') || '0', 10);

        let restoredSynchronously = false;
        if (preSavedHTML && preSavedLang === normalized && resultsDiv && resultsDiv.innerHTML === "") {
            if (preSavedScroll > 0) resultsDiv.style.visibility = 'hidden';
            resultsDiv.innerHTML = preSavedHTML;
            document.body.classList.add('has-results');
            if (searchInput) searchInput.value = preSavedQuery;
            if (exactMatch) exactMatch.checked = preSavedExact;
            const restoredCount = parseInt(sessionStorage.getItem('lastResultCount') || '0', 10);
            window.updateCounterUI(restoredCount);
            restoreScrollPosition(preSavedScroll);
            resultsDiv.style.visibility = 'visible';
            syncResultRefLinks();
            restoredSynchronously = true;
        }

        const applyLoadedData = (data) => {
            if (window.currentLang !== normalized) return;
            window.currentLangData = data;

            window.currentEmptyFile = Object.keys(data).length === 0 ? cfg.file : null;
            updateEmptyFileHeading();

            if (restoredSynchronously) {
                return;
            }

            const savedHTML = sessionStorage.getItem('lastSearchResults');
            const savedLang = sessionStorage.getItem('lastSearchLang');
            const savedQuery = sessionStorage.getItem('lastSearchQuery') || '';
            const savedExact = sessionStorage.getItem('lastSearchExact') === '1';
            const savedScroll = parseInt(sessionStorage.getItem('lastSearchScroll') || '0', 10);

            if (savedHTML && savedLang === normalized && resultsDiv.innerHTML === "") {
                if (savedScroll > 0) resultsDiv.style.visibility = 'hidden';
                resultsDiv.innerHTML = savedHTML;
                document.body.classList.add('has-results');
                searchInput.value = savedQuery;
                if (exactMatch) exactMatch.checked = savedExact;
                const savedCount = parseInt(sessionStorage.getItem('lastResultCount') || '0', 10);
                window.updateCounterUI(savedCount);
                restoreScrollPosition(savedScroll);
                resultsDiv.style.visibility = 'visible';
                syncResultRefLinks();
            } else if (resultsDiv.innerHTML === "" && savedQuery.trim().length >= 2) {
                if (savedScroll > 0) resultsDiv.style.visibility = 'hidden';
                searchInput.value = savedQuery;
                if (exactMatch) exactMatch.checked = savedExact;
                window.performSearch(true);
                restoreScrollPosition(savedScroll);
                resultsDiv.style.visibility = 'visible';
            } else if (searchInput.value.trim().length >= 2) {
                window.performSearch();
            } else {
                if (resultsDiv.firstChild) resultsDiv.textContent = '';
                document.body.classList.remove('has-results');
                if (countDisplay) window.updateCounterUI(0);
            }
        };

        if (dataCacheByLang[normalized]) {
            applyLoadedData(dataCacheByLang[normalized]);
            return;
        }

        fetch(cfg.file)
            .then(res => {
                if (res.status === 404) return '';
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            })
            .then(raw => {
                const trimmed = (raw || '').trim();
                const data = trimmed ? JSON.parse(trimmed) : {};
                dataCacheByLang[normalized] = data;
                applyLoadedData(data);
            })
            .catch(err => console.error(err));
    };

    if (langToggle && langMenu) {
        langToggle.onclick = (e) => {
            e.stopPropagation();
            closeAppMenu();
            const isOpen = langMenu.classList.toggle('open');
            langToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        };

        langMenu.querySelectorAll('.lang-option').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const nextLang = normalizeLang(btn.dataset.lang);
                closeLangMenu();
                if (nextLang !== window.currentLang) {
                    window.currentLang = nextLang;
                    localStorage.setItem('selectedLang', nextLang);
                    window.loadLanguage(nextLang);
                }
            };
        });
    }

    if (menuBtn && appMenu) {
        menuBtn.onclick = (e) => {
            e.stopPropagation();
            closeLangMenu();
            const isOpen = appMenu.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (!isOpen) closeUILangList();
        };

        appMenu.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    if (uiLangBtn && uiLangList) {
        uiLangBtn.onclick = () => {
            const isOpen = uiLangList.classList.toggle('open');
            uiLangBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        };

        uiLangList.querySelectorAll('.app-menu-subbtn').forEach(btn => {
            btn.onclick = () => {
                const nextUILang = normalizeLang(btn.dataset.uilang);
                localStorage.setItem('uiLang', nextUILang);
                window.applyUILanguage(nextUILang);
                closeUILangList();
            };
        });
    }

    if (aboutBtn) {
        aboutBtn.onclick = () => {
            closeAppMenu();
            if (typeof window.openAboutModal === 'function') {
                window.openAboutModal();
            }
        };
    }

    document.addEventListener('click', (e) => {
        if (langMenu && !langMenu.contains(e.target) && e.target !== langToggle) {
            closeLangMenu();
        }
        if (appMenu && !appMenu.contains(e.target) && menuBtn && !menuBtn.contains(e.target)) {
            closeAppMenu();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLangMenu();
            closeAppMenu();
        }
    });

    if (searchInput) {
        searchInput.oninput = () => {
            clearTimeout(searchDebounceTimer);
            const q = searchInput.value.trim();
            if (q.length < 2) {
                window.performSearch();
                return;
            }
            searchDebounceTimer = setTimeout(() => {
                searchDebounceTimer = null;
                window.performSearch();
            }, 70);
        };
        searchInput.onkeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                clearTimeout(searchDebounceTimer);
                searchDebounceTimer = null;
                const query = searchInput.value.trim();
                const match = query.match(refRegex);
                if (match && /\p{L}/u.test(match[1])) {
                    const book = lookupBook(match[1], window.currentLang);
                    if (book) {
                        let r = `${book} ${match[2]}:${match[3] || "1"}`;
                        if (match[4]) r += `-${match[4]}`;
                        saveScrollPosition();
                        flushSaveState();
                        history.replaceState(null, '', '?fromSearch=true');
                        window.location.href = `reader.html?ref=${encodeURIComponent(r)}&lang=${window.currentLang}`;
                        return;
                    }
                }
                window.performSearch();
            }
        };
    }

    if (exactMatch) {
        exactMatch.onchange = () => {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = null;
            window.performSearch();
        };
    }
    if (fontSizeRange) {
        const savedSize = localStorage.getItem('searchFontSize') || '19';
        fontSizeRange.value = savedSize;
        resultsDiv.style.fontSize = savedSize + 'px';
        if (fontSizeVal) fontSizeVal.textContent = savedSize;
        fontSizeRange.oninput = () => {
            resultsDiv.style.fontSize = fontSizeRange.value + 'px';
            if (fontSizeVal) fontSizeVal.textContent = fontSizeRange.value;
        };
        fontSizeRange.onchange = () => {
            localStorage.setItem('searchFontSize', fontSizeRange.value);
        };
    }

    if (copyRefsBtn) {
        let copyFeedbackTimer = null;
        copyRefsBtn.onclick = () => {
            const refs = Array.from(resultsDiv.querySelectorAll('.ref')).map(el => (el.textContent || '').replace('● ', '').trim()).filter(Boolean).join(', ');
            if (!refs) return;
            navigator.clipboard.writeText(refs).then(() => {
                const cfg = LANG_CONFIG[window.currentUILang] || LANG_CONFIG.ukr;
                copyRefsBtn.innerText = cfg.copiedBtnText;
                clearTimeout(copyFeedbackTimer);
                copyFeedbackTimer = setTimeout(() => {
                    const activeCfg = LANG_CONFIG[window.currentUILang] || LANG_CONFIG.ukr;
                    copyRefsBtn.innerText = activeCfg.copyBtnText;
                }, 1500);
            });
        };
    }

    window.addEventListener('pagehide', () => {
        flushSaveState();
        if (fontSizeRange) localStorage.setItem('searchFontSize', fontSizeRange.value);
    });

    window.addEventListener('pageshow', (e) => {
        if (e.persisted) {
            syncResultRefLinks();
            if (resultsDiv && resultsDiv.innerHTML !== '') {
                const savedScroll = parseInt(sessionStorage.getItem('lastSearchScroll') || '0', 10);
                if (savedScroll > 0 && Math.abs(window.scrollY - savedScroll) > 5) {
                    restoreScrollPosition(savedScroll);
                }
            }
        }
    });

    window.applyUILanguage(window.currentUILang);
    window.loadLanguage(window.currentLang);
})();
