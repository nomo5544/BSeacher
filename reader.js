// 1. ОГОЛОШЕННЯ ЗМІННИХ ТА ЗБЕРЕЖЕННЯ ОСТАННЬОГО МІСЦЯ
const urlParams = new URLSearchParams(window.location.search);
let fullRef = decodeURIComponent(urlParams.get('ref') || "").replace(/\+/g, ' ');

const LANG_CONFIG = {
    ukr: {
        label: 'UA',
        htmlLang: 'uk',
        readerTitle: '🕇 Біблія говорить',
        file: 'bibleTextUA.json',
        notFound: 'Розділ не знайдено.',
        emptyFile: 'Файл перекладу порожній або відсутній.',
        loadError: 'Помилка завантаження тексту.',
        copied: 'Текст скопійовано!',
        shareTitle: 'Біблія',
        prevTitle: 'Попередній розділ',
        nextTitle: 'Наступний розділ',
        searchTitle: 'Пошук',
        bibleLangTitle: 'Змінити мову тексту',
        backLabel: 'Назад',
        closeLabel: 'Закрити',
        navHint: 'Вибрати книгу, розділ і вірш',
        navTitle: 'Книги Біблії',
        otLabel: 'Старий Завіт',
        ntLabel: 'Новий Завіт'
    },
    ru: {
        label: 'RU',
        htmlLang: 'ru',
        readerTitle: '🕇 Библия говорит',
        file: 'bibleTextRU.json',
        notFound: 'Глава не найдена.',
        emptyFile: 'Файл перевода пуст или отсутствует.',
        loadError: 'Ошибка загрузки текста.',
        copied: 'Текст скопирован!',
        shareTitle: 'Библия',
        prevTitle: 'Предыдущая глава',
        nextTitle: 'Следующая глава',
        searchTitle: 'Поиск',
        bibleLangTitle: 'Сменить язык текста',
        backLabel: 'Назад',
        closeLabel: 'Закрыть',
        navHint: 'Выбрать книгу, главу и стих',
        navTitle: 'Книги Библии',
        otLabel: 'Ветхий Завет',
        ntLabel: 'Новый Завет'
    },
    en: {
        label: 'EN',
        htmlLang: 'en',
        readerTitle: '🕇 The Bible Speaks',
        file: 'bibleTextEN.json',
        notFound: 'Chapter not found.',
        emptyFile: 'Translation file is empty.',
        loadError: 'Error loading text.',
        copied: 'Text copied!',
        shareTitle: 'Bible',
        prevTitle: 'Previous chapter',
        nextTitle: 'Next chapter',
        searchTitle: 'Search',
        bibleLangTitle: 'Change Bible language',
        backLabel: 'Back',
        closeLabel: 'Close',
        navHint: 'Select book, chapter, and verse',
        navTitle: 'Bible Books',
        otLabel: 'Old Testament',
        ntLabel: 'New Testament'
    },
    es: {
        label: 'ES',
        htmlLang: 'es',
        readerTitle: '🕇 La Biblia habla',
        file: 'bibleTextES.json',
        notFound: 'Capítulo no encontrado.',
        emptyFile: 'El archivo de traducción está vacío.',
        loadError: 'Error al cargar el texto.',
        copied: '¡Texto copiado!',
        shareTitle: 'Biblia',
        prevTitle: 'Capítulo anterior',
        nextTitle: 'Capítulo siguiente',
        searchTitle: 'Buscar',
        bibleLangTitle: 'Cambiar idioma del texto',
        backLabel: 'Atrás',
        closeLabel: 'Cerrar',
        navHint: 'Elegir libro, capítulo y versículo',
        navTitle: 'Libros de la Biblia',
        otLabel: 'Antiguo Testamento',
        ntLabel: 'Nuevo Testamento'
    },
    pl: {
        label: 'PL',
        htmlLang: 'pl',
        readerTitle: '🕇 Biblia mówi',
        file: 'bibleTextPL.json',
        notFound: 'Nie znaleziono rozdziału.',
        emptyFile: 'Plik tłumaczenia jest pusty.',
        loadError: 'Błąd ładowania tekstu.',
        copied: 'Tekst skopiowany!',
        shareTitle: 'Biblia',
        prevTitle: 'Poprzedni rozdział',
        nextTitle: 'Następny rozdział',
        searchTitle: 'Szukaj',
        bibleLangTitle: 'Zmień język tekstu',
        backLabel: 'Wstecz',
        closeLabel: 'Zamknij',
        navHint: 'Wybierz księgę, rozdział i werset',
        navTitle: 'Księgi Biblii',
        otLabel: 'Stary Testament',
        ntLabel: 'Nowy Testament'
    }
};

function normalizeLang(lang) {
    if (lang === 'rus') return 'ru';
    if (LANG_CONFIG[lang]) return lang;
    return 'ukr';
}

let currentLang = normalizeLang(urlParams.get('lang') || localStorage.getItem('lastBibleLang') || localStorage.getItem('selectedLang') || 'ukr');
const uiLang = normalizeLang(localStorage.getItem('uiLang') || 'ukr');
let bibleData = null;
const bibleDataCache = {};
const bibleIndexCache = {};

// Запам'ятовуємо розділ
if (fullRef) {
    localStorage.setItem('lastBibleRef', fullRef);
    localStorage.setItem('lastBibleLang', currentLang);
}

const BOOKS = [
    { ukr: "Буття", ru: "Бытие", en: "Genesis", es: "Génesis", pl: "1 Mojżeszowa – Rodzaju" },
    { ukr: "Вихід", ru: "Исход", en: "Exodus", es: "Éxodo", pl: "2 Mojżeszowa - Wyjścia" },
    { ukr: "Левит", ru: "Левит", en: "Leviticus", es: "Levítico", pl: "3 Mojżeszowa - Kapłańska" },
    { ukr: "Числа", ru: "Числа", en: "Numbers", es: "Números", pl: "4 Mojżeszowa - Liczb" },
    { ukr: "Повторення Закону", ru: "Второзаконие", en: "Deuteronomy", es: "Deuteronomio", pl: "5 Mojżeszowa - Powtórzonego Prawa" },
    { ukr: "Ісус Навин", ru: "Иисус Навин", en: "Joshua", es: "Josué", pl: "Jozuego" },
    { ukr: "Судді", ru: "Судьи", en: "Judges", es: "Jueces", pl: "Sędziów" },
    { ukr: "Рут", ru: "Руфь", en: "Ruth", es: "Rut", pl: "Ruty" },
    { ukr: "1 Самуїлова", ru: "1 Царств", en: "1 Samuel", es: "1 Samuel", pl: "1. Samuelowa" },
    { ukr: "2 Самуїлова", ru: "2 Царств", en: "2 Samuel", es: "2 Samuel", pl: "2. Samuelowa" },
    { ukr: "1 Царів", ru: "3 Царств", en: "1 Kings", es: "1 Reyes", pl: "1. Królewska" },
    { ukr: "2 Царів", ru: "4 Царств", en: "2 Kings", es: "2 Reyes", pl: "2. Królewska" },
    { ukr: "1 Хронік", ru: "1 Паралипоменон", en: "1 Chronicles", es: "1 Crónicas", pl: "1. Kronik" },
    { ukr: "2 Хронік", ru: "2 Паралипоменон", en: "2 Chronicles", es: "2 Crónicas", pl: "2. Kronik" },
    { ukr: "Ездра", ru: "Ездра", en: "Ezra", es: "Esdras", pl: "Ezdraszowa" },
    { ukr: "Неемія", ru: "Неемия", en: "Nehemiah", es: "Nehemías", pl: "Nehemijaszowa" },
    { ukr: "Естер", ru: "Есфирь", en: "Esther", es: "Esther", pl: "Estery" },
    { ukr: "Йов", ru: "Иов", en: "Job", es: "Job", pl: "Ijobowa" },
    { ukr: "Псалми", ru: "Псалтирь", en: "Psalms", es: "Salmos", pl: "Psalmów" },
    { ukr: "Приповісті", ru: "Притчи", en: "Proverbs", es: "Proverbios", pl: "Przypowieści Salomonowych" },
    { ukr: "Екклезіяст", ru: "Екклезиаст", en: "Ecclesiastes", es: "Ecclesiastés", pl: "Kaznodziei Salomona" },
    { ukr: "Пісня Над Піснями", ru: "Песнь Песней", en: "Song of Solomon", es: "Canción de canciones", pl: "Pieśń Salomona" },
    { ukr: "Ісая", ru: "Исаия", en: "Isaiah", es: "Isaías", pl: "Izajasz" },
    { ukr: "Єремія", ru: "Иеремия", en: "Jeremiah", es: "Jeremías", pl: "Jeremijasz" },
    { ukr: "Плач Єремії", ru: "Плач Иеремии", en: "Lamentations", es: "Lamentaciones", pl: "Treny Jeremijaszowe" },
    { ukr: "Єзекіїль", ru: "Иезекииль", en: "Ezekiel", es: "Ezequiel", pl: "Ezechyjel" },
    { ukr: "Даниїл", ru: "Даниил", en: "Daniel", es: "Daniel", pl: "Danijel" },
    { ukr: "Осія", ru: "Осия", en: "Hosea", es: "Oseas", pl: "Ozeasza" },
    { ukr: "Йоїл", ru: "Иоиль", en: "Joel", es: "Joel", pl: "Joel" },
    { ukr: "Амос", ru: "Амос", en: "Amos", es: "Amós", pl: "Amos" },
    { ukr: "Овадія", ru: "Авдий", en: "Obadiah", es: "Abdías", pl: "Abdyjasz" },
    { ukr: "Йона", ru: "Иона", en: "Jonah", es: "Jonás", pl: "Jonasz" },
    { ukr: "Михей", ru: "Михей", en: "Micah", es: "Miqueas", pl: "Micheasz" },
    { ukr: "Наум", ru: "Наум", en: "Nahum", es: "Nahum", pl: "Nahum" },
    { ukr: "Авакум", ru: "Аввакум", en: "Habakkuk", es: "Habacuc", pl: "Abakuk" },
    { ukr: "Софонія", ru: "Софония", en: "Zephaniah", es: "Sofonías", pl: "Sofonijasz" },
    { ukr: "Огій", ru: "Аггей", en: "Haggai", es: "Haggeo", pl: "Aggieusz" },
    { ukr: "Захарія", ru: "Захария", en: "Zechariah", es: "Zacarías", pl: "Zacharyjasz" },
    { ukr: "Малахія", ru: "Малахия", en: "Malachi", es: "Malaquías", pl: "Malachyjasz" },
    { ukr: "Від Матвія", ru: "Матфея", en: "Matthew", es: "Mateo", pl: "Mateusza" },
    { ukr: "Від Марка", ru: "Марка", en: "Mark", es: "Marcos", pl: "Marka" },
    { ukr: "Від Луки", ru: "Луки", en: "Luke", es: "Lucas", pl: "Łukasza" },
    { ukr: "Від Івана", ru: "Иоанна", en: "John", es: "Juan", pl: "Jana" },
    { ukr: "Дії Апостолів", ru: "Деяния", en: "Acts", es: "Hechos", pl: "Dzieje Apostolskie" },
    { ukr: "До Римлян", ru: "Римлянам", en: "Romans", es: "Romanos", pl: "Rzymian" },
    { ukr: "1 до Коринтян", ru: "1 Коринфянам", en: "1 Corinthians", es: "1 Corintios", pl: "1. Koryntów" },
    { ukr: "2 до Коринтян", ru: "2 Коринфянам", en: "2 Corinthians", es: "2 Corintios", pl: "2. Koryntów" },
    { ukr: "До Галатів", ru: "Галатам", en: "Galatians", es: "Gálatas", pl: "Galatów" },
    { ukr: "До Ефесян", ru: "Ефесянам", en: "Ephesians", es: "Efesios", pl: "Efezów" },
    { ukr: "До Филип'ян", ru: "Филиппийцам", en: "Philippians", es: "Filipenses", pl: "Filipensów" },
    { ukr: "До Колосян", ru: "Колоссянам", en: "Colossians", es: "Colosenses", pl: "Kolosensów" },
    { ukr: "1 до Солунян", ru: "1 Фессалоникийцам", en: "1 Thessalonians", es: "1 Tesalonicenses", pl: "1. Tesalonicensów" },
    { ukr: "2 до Солунян", ru: "2 Фессалоникийцам", en: "2 Thessalonians", es: "2 Tesalonicenses", pl: "2. Tesalonicensów" },
    { ukr: "1 до Тимофія", ru: "1 Тимофею", en: "1 Timothy", es: "1 Timoteo", pl: "1. Tymoteusza" },
    { ukr: "2 до Тимофія", ru: "2 Тимофею", en: "2 Timothy", es: "2 Timoteo", pl: "2. Tymoteusza" },
    { ukr: "До Тита", ru: "Титу", en: "Titus", es: "Tito", pl: "Tytusa" },
    { ukr: "До Филимона", ru: "Филимону", en: "Philemon", es: "Filemón", pl: "Filemona" },
    { ukr: "До Євреїв", ru: "Евреям", en: "Hebrews", es: "Hebreos", pl: "Żydów" },
    { ukr: "Якова", ru: "Иакова", en: "James", es: "Santiago", pl: "Jakóba" },
    { ukr: "1 Петра", ru: "1 Петра", en: "1 Peter", es: "1 Pedro", pl: "1. Piotra" },
    { ukr: "2 Петра", ru: "2 Петра", en: "2 Peter", es: "2 Pedro", pl: "2. Piotra" },
    { ukr: "1 Івана", ru: "1 Иоанна", en: "1 John", es: "1 Juan", pl: "1. Jana" },
    { ukr: "2 Івана", ru: "2 Иоанна", en: "2 John", es: "2 Juan", pl: "2. Jana" },
    { ukr: "3 Івана", ru: "3 Иоанна", en: "3 John", es: "3 Juan", pl: "3. Jana" },
    { ukr: "Юди", ru: "Иуды", en: "Jude", es: "Judas", pl: "Judasa" },
    { ukr: "Об'явлення", ru: "Откровение", en: "Revelation", es: "Revelación", pl: "Objawienie Jana" }
];

const BOOK_ABBR = [
    { ukr: "Бут", ru: "Быт", en: "Gen", es: "Gén", pl: "Rdz" },
    { ukr: "Вих", ru: "Исх", en: "Exod", es: "Éxo", pl: "Wj" },
    { ukr: "Лев", ru: "Лев", en: "Lev", es: "Lev", pl: "Kpł" },
    { ukr: "Чис", ru: "Чис", en: "Num", es: "Núm", pl: "Lb" },
    { ukr: "Повт", ru: "Втор", en: "Deut", es: "Deut", pl: "Pwt" },
    { ukr: "Іс.Н", ru: "Нав", en: "Josh", es: "Jos", pl: "Joz" },
    { ukr: "Суд", ru: "Суд", en: "Judg", es: "Jue", pl: "Sdz" },
    { ukr: "Рут", ru: "Руф", en: "Ruth", es: "Rut", pl: "Rt" },
    { ukr: "1Сам", ru: "1Цар", en: "1Sam", es: "1Sam", pl: "1Sm" },
    { ukr: "2Сам", ru: "2Цар", en: "2Sam", es: "2Sam", pl: "2Sm" },
    { ukr: "1Цар", ru: "3Цар", en: "1Kgs", es: "1Rey", pl: "1Krl" },
    { ukr: "2Цар", ru: "4Цар", en: "2Kgs", es: "2Rey", pl: "2Krl" },
    { ukr: "1Хр", ru: "1Пар", en: "1Chr", es: "1Cr", pl: "1Krn" },
    { ukr: "2Хр", ru: "2Пар", en: "2Chr", es: "2Cr", pl: "2Krn" },
    { ukr: "Езд", ru: "Езд", en: "Ezra", es: "Esd", pl: "Ezd" },
    { ukr: "Неєм", ru: "Неем", en: "Neh", es: "Neh", pl: "Ne" },
    { ukr: "Ест", ru: "Есф", en: "Esth", es: "Est", pl: "Est" },
    { ukr: "Йов", ru: "Иов", en: "Job", es: "Job", pl: "Hi" },
    { ukr: "Пс", ru: "Пс", en: "Ps", es: "Sal", pl: "Ps" },
    { ukr: "Прип", ru: "Прит", en: "Prov", es: "Prov", pl: "Prz" },
    { ukr: "Еккл", ru: "Еккл", en: "Eccl", es: "Ecl", pl: "Kzn" },
    { ukr: "Пісн", ru: "Песн", en: "Song", es: "Cant", pl: "Pnp" },
    { ukr: "Іс", ru: "Ис", en: "Isa", es: "Isa", pl: "Iz" },
    { ukr: "Єр", ru: "Иер", en: "Jer", es: "Jer", pl: "Jr" },
    { ukr: "Плач", ru: "Плач", en: "Lam", es: "Lam", pl: "Lm" },
    { ukr: "Єзк", ru: "Иез", en: "Ezek", es: "Ez", pl: "Ez" },
    { ukr: "Дан", ru: "Дан", en: "Dan", es: "Dan", pl: "Dn" },
    { ukr: "Ос", ru: "Ос", en: "Hos", es: "Os", pl: "Oz" },
    { ukr: "Йоїл", ru: "Иоил", en: "Joel", es: "Joel", pl: "Jl" },
    { ukr: "Ам", ru: "Ам", en: "Amos", es: "Am", pl: "Am" },
    { ukr: "Овд", ru: "Авд", en: "Obad", es: "Abd", pl: "Ab" },
    { ukr: "Йона", ru: "Ион", en: "Jonah", es: "Jon", pl: "Jon" },
    { ukr: "Мих", ru: "Мих", en: "Mic", es: "Miq", pl: "Mi" },
    { ukr: "Наум", ru: "Наум", en: "Nah", es: "Nah", pl: "Na" },
    { ukr: "Авк", ru: "Авв", en: "Hab", es: "Hab", pl: "Ha" },
    { ukr: "Соф", ru: "Соф", en: "Zeph", es: "Sof", pl: "So" },
    { ukr: "Ог", ru: "Агг", en: "Hag", es: "Hag", pl: "Ag" },
    { ukr: "Зах", ru: "Зах", en: "Zech", es: "Zac", pl: "Za" },
    { ukr: "Мал", ru: "Мал", en: "Mal", es: "Mal", pl: "Ml" },
    { ukr: "Мт", ru: "Мф", en: "Matt", es: "Mat", pl: "Mt" },
    { ukr: "Мр", ru: "Мк", en: "Mark", es: "Mar", pl: "Mk" },
    { ukr: "Лк", ru: "Лк", en: "Luke", es: "Luc", pl: "Łk" },
    { ukr: "Ів", ru: "Ин", en: "John", es: "Juan", pl: "J" },
    { ukr: "Дії", ru: "Деян", en: "Acts", es: "Hch", pl: "Dz" },
    { ukr: "Рим", ru: "Рим", en: "Rom", es: "Rom", pl: "Rz" },
    { ukr: "1Кор", ru: "1Кор", en: "1Cor", es: "1Cor", pl: "1Kor" },
    { ukr: "2Кор", ru: "2Кор", en: "2Cor", es: "2Cor", pl: "2Kor" },
    { ukr: "Гал", ru: "Гал", en: "Gal", es: "Gál", pl: "Ga" },
    { ukr: "Еф", ru: "Еф", en: "Eph", es: "Ef", pl: "Ef" },
    { ukr: "Фил", ru: "Флп", en: "Phil", es: "Fil", pl: "Flp" },
    { ukr: "Кол", ru: "Кол", en: "Col", es: "Col", pl: "Kol" },
    { ukr: "1Сол", ru: "1Фес", en: "1Thes", es: "1Tes", pl: "1Tes" },
    { ukr: "2Сол", ru: "2Фес", en: "2Thes", es: "2Tes", pl: "2Tes" },
    { ukr: "1Тим", ru: "1Тим", en: "1Tim", es: "1Tim", pl: "1Tm" },
    { ukr: "2Тим", ru: "2Тим", en: "2Tim", es: "2Tim", pl: "2Tm" },
    { ukr: "Тит", ru: "Тит", en: "Titus", es: "Tit", pl: "Tt" },
    { ukr: "Флм", ru: "Флм", en: "Phlm", es: "Flm", pl: "Flm" },
    { ukr: "Євр", ru: "Евр", en: "Heb", es: "Heb", pl: "Hbr" },
    { ukr: "Як", ru: "Иак", en: "Jas", es: "Sant", pl: "Jk" },
    { ukr: "1Пет", ru: "1Пет", en: "1Pet", es: "1Ped", pl: "1P" },
    { ukr: "2Пет", ru: "2Пет", en: "2Pet", es: "2Ped", pl: "2P" },
    { ukr: "1Ів", ru: "1Ин", en: "1John", es: "1Jn", pl: "1J" },
    { ukr: "2Ів", ru: "2Ин", en: "2John", es: "2Jn", pl: "2J" },
    { ukr: "3Ів", ru: "3Ин", en: "3John", es: "3Jn", pl: "3J" },
    { ukr: "Юди", ru: "Иуд", en: "Jude", es: "Jud", pl: "Jud" },
    { ukr: "Об'яв", ru: "Откр", en: "Rev", es: "Apoc", pl: "Ap" }
];

function getTranslatedBookName(name, toLang) {
    const clean = (name || '').trim();
    const entry = BOOKS.find(b =>
        Object.values(b).some(val => val.toLowerCase() === clean.toLowerCase()) ||
        (clean === "1 до Тімофія" && b.en === "1 Timothy") ||
        (clean === "2 до Тімофія" && b.en === "2 Timothy")
    );
    return (entry && entry[toLang]) ? entry[toLang] : name;
}

let bookName = "", chapterNum = "1", vStart = null, vEnd = null;
function parseRef(refStr) {
    fullRef = (refStr || '').trim();
    bookName = "";
    chapterNum = "1";
    vStart = null;
    vEnd = null;
    const match = fullRef.match(/^(.+?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/);
    if (match) {
        bookName = match[1];
        chapterNum = match[2];
        vStart = match[3] ? parseInt(match[3], 10) : null;
        vEnd = match[4] ? parseInt(match[4], 10) : vStart;
    }
}
parseRef(fullRef);

let copiedNoticeTimer = null;
function showCopiedNotice(message) {
    const header = document.getElementById('refHeader');
    if (!header) return;
    clearTimeout(copiedNoticeTimer);
    header.innerText = message;
    copiedNoticeTimer = setTimeout(() => {
        copiedNoticeTimer = null;
        header.innerText = bookName ? `${bookName} ${chapterNum}` : '';
    }, 1500);
}

async function shareVerse(text, ref) {
    const uiCfg = LANG_CONFIG[uiLang];
    const shareText = `«${text}» (${ref})\n\n`;
    if (navigator.share) {
        try { await navigator.share({ title: uiCfg.shareTitle, text: shareText }); }
        catch (err) { console.log("Скасовано"); }
    } else {
        try {
            await navigator.clipboard.writeText(shareText);
            showCopiedNotice(uiCfg.copied);
        } catch (err) { console.error("Помилка копіювання"); }
    }
}

function applyReaderUILanguage() {
    const uiCfg = LANG_CONFIG[uiLang];
    document.documentElement.lang = uiCfg.htmlLang;
    document.title = uiCfg.readerTitle;
    const prevEl = document.getElementById('prevBtn');
    const nextEl = document.getElementById('nextBtn');
    const searchEl = document.getElementById('searchBackBtn');
    const langEl = document.getElementById('langBtn');
    const backEl = document.getElementById('navBackBtn');
    const closeEl = document.getElementById('navCloseBtn');
    if (prevEl) { prevEl.title = uiCfg.prevTitle; prevEl.setAttribute('aria-label', uiCfg.prevTitle); }
    if (nextEl) { nextEl.title = uiCfg.nextTitle; nextEl.setAttribute('aria-label', uiCfg.nextTitle); }
    if (searchEl) { searchEl.title = uiCfg.searchTitle; searchEl.setAttribute('aria-label', uiCfg.searchTitle); }
    if (langEl) langEl.title = uiCfg.bibleLangTitle;
    if (backEl) { backEl.title = uiCfg.backLabel; backEl.setAttribute('aria-label', uiCfg.backLabel); }
    if (closeEl) { closeEl.title = uiCfg.closeLabel; closeEl.setAttribute('aria-label', uiCfg.closeLabel); }
}

function syncLangControls() {
    const cfg = LANG_CONFIG[currentLang];
    const btn = document.getElementById('langBtn');
    const menu = document.getElementById('langMenu');
    if (btn) btn.innerText = cfg.label;
    if (menu) {
        menu.querySelectorAll('.lang-option').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.lang === currentLang);
        });
    }
}

function loadBible() {
    const targetLang = currentLang;
    const cfg = LANG_CONFIG[targetLang];
    const uiCfg = LANG_CONFIG[uiLang];
    applyReaderUILanguage();
    syncLangControls();

    if (bibleDataCache[targetLang]) {
        bibleData = bibleDataCache[targetLang];
        cachedBibleIndex = bibleIndexCache[targetLang] || null;
        renderContent();
        return;
    }

    fetch(cfg.file)
        .then(r => {
            if (r.status === 404) return '';
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.text();
        })
        .then(raw => {
            const trimmed = (raw || '').trim();
            const parsed = trimmed ? JSON.parse(trimmed) : {};
            bibleDataCache[targetLang] = parsed;
            if (currentLang !== targetLang) return;
            bibleData = parsed;
            cachedBibleIndex = bibleIndexCache[targetLang] || null;
            renderContent();
        })
        .catch(err => {
            console.error("Помилка:", err);
            const layout = document.getElementById('reader-layout');
            if (layout) layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.6;">${uiCfg.loadError}</div>`;
        });
}

function openRefInPlace(nextRef, nextLang, pushHistory) {
    const targetLang = normalizeLang(nextLang || currentLang);
    parseRef(nextRef);
    currentLang = targetLang;
    if (fullRef) {
        localStorage.setItem('lastBibleRef', fullRef);
        localStorage.setItem('lastBibleLang', currentLang);
    }
    if (pushHistory) {
        const nextUrl = `reader.html?ref=${encodeURIComponent(fullRef)}&lang=${currentLang}`;
        history.pushState({ ref: fullRef, lang: currentLang }, '', nextUrl);
    }
    if (vStart === null) {
        window.scrollTo(0, 0);
    }
    loadBible();
}

window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const refParam = decodeURIComponent(params.get('ref') || "").replace(/\+/g, ' ');
    const langParam = params.get('lang') || currentLang;
    if (isNavModalOpen()) closeNavModal();
    closeLangMenu();
    openRefInPlace(refParam, langParam, false);
});

const readerLayoutEl = document.getElementById('reader-layout');
if (readerLayoutEl) {
    let pressTimer = null;
    let activePressEl = null;
    let pressStartX = 0;
    let pressStartY = 0;

    const cancelVersePress = () => {
        if (pressTimer) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }
        if (activePressEl) {
            activePressEl.classList.remove('pressing');
            activePressEl = null;
        }
    };

    const startVersePress = (e) => {
        const item = e.target.closest('.verse-item');
        if (!item || !readerLayoutEl.contains(item)) return;
        cancelVersePress();
        activePressEl = item;
        if (e.touches && e.touches[0]) {
            pressStartX = e.touches[0].clientX;
            pressStartY = e.touches[0].clientY;
        }
        item.classList.add('pressing');
        pressTimer = setTimeout(() => {
            pressTimer = null;
            const key = item.dataset.key;
            const vNum = item.dataset.vnum;
            if (navigator.vibrate) navigator.vibrate(40);
            item.classList.replace('pressing', 'shared-flash');
            activePressEl = null;
            if (key && bibleData && bibleData[key]) {
                shareVerse(bibleData[key], `${bookName} ${chapterNum}:${vNum}`);
            }
            setTimeout(() => item.classList.remove('shared-flash'), 1000);
        }, 800);
    };

    readerLayoutEl.addEventListener('touchstart', startVersePress, { passive: true });
    readerLayoutEl.addEventListener('touchmove', (e) => {
        if (!activePressEl || !e.touches || !e.touches[0]) return;
        if (Math.abs(e.touches[0].clientX - pressStartX) > 10 || Math.abs(e.touches[0].clientY - pressStartY) > 10) {
            cancelVersePress();
        }
    }, { passive: true });
    readerLayoutEl.addEventListener('touchend', cancelVersePress, { passive: true });
    readerLayoutEl.addEventListener('touchcancel', cancelVersePress, { passive: true });
    readerLayoutEl.addEventListener('mousedown', startVersePress);
    readerLayoutEl.addEventListener('mouseup', cancelVersePress);
    readerLayoutEl.addEventListener('mouseleave', cancelVersePress);
}

function renderContent() {
    const uiCfg = LANG_CONFIG[uiLang];
    const layout = document.getElementById('reader-layout');
    const refHeader = document.getElementById('refHeader');
    if (!layout || !bibleData) return;

    clearTimeout(copiedNoticeTimer);
    copiedNoticeTimer = null;

    layout.style.transform = "none";
    layout.style.opacity = "1";
    layout.classList.remove('no-transition');

    layout.textContent = "";
    if (refHeader) {
        refHeader.innerText = bookName ? `${bookName} ${chapterNum}` : '';
        refHeader.title = uiCfg.navHint;
    }

    if (Object.keys(bibleData).length === 0) {
        layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.6;">${uiCfg.emptyFile}</div>`;
        return;
    }

    const index = getBibleIndex();
    const chapMap = bookName ? index.get(bookName) : null;
    const chapInt = parseInt(chapterNum, 10);
    const verses = chapMap ? chapMap.get(chapInt) : null;

    if (!verses || verses.length === 0) {
        layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.5;">${uiCfg.notFound}</div>`;
        return;
    }

    if (vStart !== null) {
        layout.style.visibility = "hidden";
    }

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < verses.length; i++) {
        const vNum = verses[i];
        const key = `${bookName} ${chapterNum}:${vNum}`;
        const text = bibleData[key];
        if (text === undefined) continue;

        const isHighlighted = vStart !== null && (vNum >= vStart && vNum <= vEnd);

        const div = document.createElement('div');
        div.className = isHighlighted ? 'verse-item highlight' : 'verse-item';
        div.dataset.key = key;
        div.dataset.vnum = vNum;
        if (vStart !== null && vNum === vStart) div.id = "target";

        const spanNum = document.createElement('span');
        spanNum.className = 'verse-num';
        spanNum.textContent = vNum;

        div.appendChild(spanNum);
        div.appendChild(document.createTextNode(" " + text));
        fragment.appendChild(div);
    }
    layout.appendChild(fragment);

    if (vStart !== null) {
        const el = document.getElementById('target');
        if (el) {
            const rect = el.getBoundingClientRect();
            const headerOffset = 57;
            const availableHeight = window.innerHeight - headerOffset;
            const targetY = rect.top + window.scrollY - headerOffset - Math.max(12, (availableHeight - rect.height) / 2);
            window.scrollTo(0, Math.max(0, targetY));
        }
        layout.style.visibility = "visible";
    }
}

// --- НАВІГАЦІЯ ТА КНОПКИ ---
function navigate(step) {
    if (!bookName) return;
    const nextChap = parseInt(chapterNum, 10) + step;
    if (nextChap < 1) return;
    openRefInPlace(`${bookName} ${nextChap}`, currentLang, true);
}

const langBtn = document.getElementById('langBtn');
const langMenu = document.getElementById('langMenu');

function closeLangMenu() {
    if (langMenu) langMenu.classList.remove('open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
}

if (langBtn && langMenu) {
    langBtn.onclick = (e) => {
        e.stopPropagation();
        const isOpen = langMenu.classList.toggle('open');
        langBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };

    langMenu.querySelectorAll('.lang-option').forEach(opt => {
        opt.onclick = (e) => {
            e.stopPropagation();
            const nextLang = normalizeLang(opt.dataset.lang);
            closeLangMenu();
            if (nextLang === currentLang) return;
            const translatedBook = getTranslatedBookName(bookName, nextLang);
            const versePart = vStart ? `:${vStart}${vEnd !== vStart ? '-' + vEnd : ''}` : "";
            openRefInPlace(`${translatedBook} ${chapterNum}${versePart}`, nextLang, true);
        };
    });

    document.addEventListener('click', (e) => {
        if (!langMenu.contains(e.target) && e.target !== langBtn) {
            closeLangMenu();
        }
    });
}

// --- ДІАЛОГОВЕ ВІКНО ПЕРЕХОДУ ПО КНИГАХ, РОЗДІЛАХ І ВІРШАХ ---
const refHeaderEl = document.getElementById('refHeader');
const navModal = document.getElementById('bibleNavModal');
const navBackBtn = document.getElementById('navBackBtn');
const navCloseBtn = document.getElementById('navCloseBtn');
const navModalTitle = document.getElementById('navModalTitle');
const navModalBody = document.getElementById('navModalBody');

let cachedBibleIndex = null;
const navState = {
    step: 'books',
    book: null,
    bookLabel: null,
    chapter: null
};

function getBibleIndex() {
    if (bibleIndexCache[currentLang]) {
        cachedBibleIndex = bibleIndexCache[currentLang];
        return cachedBibleIndex;
    }
    const index = new Map();
    if (!bibleData) return index;

    const keys = Object.keys(bibleData);
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const colonIdx = key.lastIndexOf(':');
        if (colonIdx === -1) continue;
        const spaceIdx = key.lastIndexOf(' ', colonIdx);
        if (spaceIdx === -1) continue;

        const bName = key.slice(0, spaceIdx);
        const chap = parseInt(key.slice(spaceIdx + 1, colonIdx), 10);
        const verse = parseInt(key.slice(colonIdx + 1), 10);
        if (isNaN(chap) || isNaN(verse)) continue;

        let chapMap = index.get(bName);
        if (!chapMap) {
            chapMap = new Map();
            index.set(bName, chapMap);
        }
        let verses = chapMap.get(chap);
        if (!verses) {
            verses = [];
            chapMap.set(chap, verses);
        }
        verses.push(verse);
    }

    for (const chapMap of index.values()) {
        for (const verses of chapMap.values()) {
            verses.sort((a, b) => a - b);
        }
    }

    bibleIndexCache[currentLang] = index;
    cachedBibleIndex = index;
    return index;
}

function isNavModalOpen() {
    return Boolean(navModal && navModal.classList.contains('open'));
}

function closeNavModal() {
    if (!navModal) return;
    navModal.classList.remove('open');
    document.body.style.overflow = '';
}

function createSectionLabel(text, extraClass) {
    const label = document.createElement('div');
    label.className = extraClass ? `nav-section-label ${extraClass}` : 'nav-section-label';
    label.innerText = text;
    return label;
}

function renderNavModal() {
    if (!navModal || !navModalBody || !navModalTitle || !navBackBtn) return;
    const uiCfg = LANG_CONFIG[uiLang];
    const index = getBibleIndex();
    navModalBody.innerHTML = '';

    if (navState.step === 'books') {
        navBackBtn.classList.add('hidden');
        navModalTitle.innerText = uiCfg.navTitle;

        const renderBookRange = (startIdx, endIdx) => {
            const grid = document.createElement('div');
            grid.className = 'nav-books-grid';
            for (let i = startIdx; i < endIdx; i++) {
                const fullBook = BOOKS[i][currentLang];
                if (!index.has(fullBook)) continue;

                const uiBookName = BOOKS[i][uiLang] || fullBook;
                const abbr = (BOOK_ABBR[i] && BOOK_ABBR[i][uiLang]) || uiBookName;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'nav-grid-btn';
                if (bookName && fullBook.toLowerCase() === bookName.toLowerCase()) {
                    btn.classList.add('active');
                }
                btn.innerText = abbr;
                btn.title = uiBookName;
                btn.onclick = () => {
                    navState.book = fullBook;
                    navState.bookLabel = uiBookName;
                    navState.step = 'chapters';
                    renderNavModal();
                    navModalBody.scrollTop = 0;
                };
                grid.appendChild(btn);
            }
            return grid;
        };

        const otGrid = renderBookRange(0, 39);
        if (otGrid.children.length > 0) {
            navModalBody.appendChild(createSectionLabel(uiCfg.otLabel));
            navModalBody.appendChild(otGrid);
        }

        const ntGrid = renderBookRange(39, BOOKS.length);
        if (ntGrid.children.length > 0) {
            navModalBody.appendChild(createSectionLabel(uiCfg.ntLabel, 'nt-label'));
            navModalBody.appendChild(ntGrid);
        }
    } else if (navState.step === 'chapters') {
        navBackBtn.classList.remove('hidden');
        navModalTitle.innerText = navState.bookLabel || navState.book;

        const chapMap = index.get(navState.book);
        const chapters = chapMap ? Array.from(chapMap.keys()).sort((a, b) => a - b) : [];
        const grid = document.createElement('div');
        grid.className = 'nav-num-grid';

        const currentChapInt = parseInt(chapterNum, 10);
        const isCurrentBook = bookName && navState.book.toLowerCase() === bookName.toLowerCase();

        chapters.forEach(ch => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'nav-grid-btn';
            if (isCurrentBook && ch === currentChapInt) {
                btn.classList.add('active');
            }
            btn.innerText = ch;
            btn.onclick = () => {
                navState.chapter = ch;
                navState.step = 'verses';
                renderNavModal();
                navModalBody.scrollTop = 0;
            };
            grid.appendChild(btn);
        });

        navModalBody.appendChild(grid);
    } else if (navState.step === 'verses') {
        navBackBtn.classList.remove('hidden');
        navModalTitle.innerText = `${navState.bookLabel || navState.book} ${navState.chapter}`;

        const chapMap = index.get(navState.book);
        const verses = (chapMap && chapMap.get(navState.chapter)) || [];
        const grid = document.createElement('div');
        grid.className = 'nav-num-grid';

        const currentChapInt = parseInt(chapterNum, 10);
        const isCurrentChapter = bookName &&
            navState.book.toLowerCase() === bookName.toLowerCase() &&
            navState.chapter === currentChapInt;

        verses.forEach(v => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'nav-grid-btn';
            if (isCurrentChapter && vStart !== null && v >= vStart && v <= vEnd) {
                btn.classList.add('active');
            }
            btn.innerText = v;
            btn.onclick = () => {
                const targetRef = `${navState.book} ${navState.chapter}:${v}`;
                closeNavModal();
                openRefInPlace(targetRef, currentLang, true);
            };
            grid.appendChild(btn);
        });

        navModalBody.appendChild(grid);
    }
}

function openNavModal() {
    if (!navModal || !bibleData || Object.keys(bibleData).length === 0) return;
    closeLangMenu();
    navState.step = 'books';
    navState.book = null;
    navState.bookLabel = null;
    navState.chapter = null;
    renderNavModal();
    if (navModalBody) navModalBody.scrollTop = 0;
    navModal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

if (refHeaderEl) {
    refHeaderEl.onclick = openNavModal;
}

if (navBackBtn) {
    navBackBtn.onclick = () => {
        if (navState.step === 'verses') {
            navState.step = 'chapters';
            renderNavModal();
            if (navModalBody) navModalBody.scrollTop = 0;
        } else if (navState.step === 'chapters') {
            navState.step = 'books';
            renderNavModal();
            if (navModalBody) navModalBody.scrollTop = 0;
        }
    };
}

if (navCloseBtn) {
    navCloseBtn.onclick = closeNavModal;
}

if (navModal) {
    navModal.addEventListener('click', (e) => {
        if (e.target === navModal) closeNavModal();
    });
}

document.getElementById('prevBtn').onclick = () => navigate(-1);
document.getElementById('nextBtn').onclick = () => navigate(1);

// --- ОБРОБКА КЛАВІАТУРИ ---
document.addEventListener('keydown', (e) => {
    if (isNavModalOpen()) {
        if (e.key === "Escape") {
            closeNavModal();
        }
        return;
    }
    if (e.key === "ArrowLeft") {
        navigate(-1);
    } else if (e.key === "ArrowRight") {
        navigate(1);
    } else if (e.key === "Escape") {
        if (langMenu && langMenu.classList.contains('open')) {
            closeLangMenu();
            return;
        }
        if (typeof clearLastRead === "function") {
            clearLastRead();
        } else {
            window.location.href = 'index.html?fromSearch=true';
        }
    }
});

// --- ОБРОБКА СВАЙПІВ ---
let xDown = null;
document.addEventListener('touchstart', (e) => {
    if (isNavModalOpen()) return;
    xDown = e.touches[0].clientX;
}, { passive: true });
document.addEventListener('touchend', (e) => {
    if (!xDown || isNavModalOpen()) {
        xDown = null;
        return;
    }
    let xDiff = xDown - e.changedTouches[0].clientX;
    if (Math.abs(xDiff) > 100) {
        xDiff > 0 ? navigate(1) : navigate(-1);
    }
    xDown = null;
}, { passive: true });

// Єдиний виклик запуску
loadBible();
