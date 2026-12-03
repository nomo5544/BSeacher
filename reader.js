// 1. ОГОЛОШЕННЯ ЗМІННИХ ТА ЗБЕРЕЖЕННЯ ОСТАННЬОГО МІСЦЯ
const urlParams = new URLSearchParams(window.location.search);
let fullRef = decodeURIComponent(urlParams.get('ref') || "").replace(/\+/g, ' ');

const LANG_CONFIG = {
    ukr: {
        label: 'UA',
        htmlLang: 'uk',
        file: 'bibleTextUA.json',
        notFound: 'Розділ не знайдено.',
        emptyFile: 'Файл перекладу порожній або відсутній.',
        loadError: 'Помилка завантаження тексту.',
        copied: 'Текст скопійовано!',
        shareTitle: 'Біблія'
    },
    ru: {
        label: 'RU',
        htmlLang: 'ru',
        file: 'bibleTextRU.json',
        notFound: 'Глава не найдена.',
        emptyFile: 'Файл перевода пуст или отсутствует.',
        loadError: 'Ошибка загрузки текста.',
        copied: 'Текст скопирован!',
        shareTitle: 'Библия'
    },
    en: {
        label: 'EN',
        htmlLang: 'en',
        file: 'bibleTextEN.json',
        notFound: 'Chapter not found.',
        emptyFile: 'Translation file is empty.',
        loadError: 'Error loading text.',
        copied: 'Text copied!',
        shareTitle: 'Bible'
    },
    es: {
        label: 'ES',
        htmlLang: 'es',
        file: 'bibleTextES.json',
        notFound: 'Capítulo no encontrado.',
        emptyFile: 'El archivo de traducción está vacío.',
        loadError: 'Error al cargar el texto.',
        copied: '¡Texto copiado!',
        shareTitle: 'Biblia'
    },
    pl: {
        label: 'PL',
        htmlLang: 'pl',
        file: 'bibleTextPL.json',
        notFound: 'Nie znaleziono rozdziału.',
        emptyFile: 'Plik tłumaczenia jest pusty.',
        loadError: 'Błąd ładowania tekstu.',
        copied: 'Tekst skopiowany!',
        shareTitle: 'Biblia'
    }
};

function normalizeLang(lang) {
    if (lang === 'rus') return 'ru';
    if (LANG_CONFIG[lang]) return lang;
    return 'ukr';
}

let currentLang = normalizeLang(urlParams.get('lang') || localStorage.getItem('lastBibleLang') || localStorage.getItem('selectedLang') || 'ukr');
let bibleData = null;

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
const match = fullRef.trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/);

if (match) {
    bookName = match[1];
    chapterNum = match[2];
    vStart = match[3] ? parseInt(match[3]) : null;
    vEnd = match[4] ? parseInt(match[4]) : vStart;
}

function showCopiedNotice(message) {
    const header = document.getElementById('refHeader');
    if (!header) return;
    const prev = header.innerText;
    header.innerText = message;
    setTimeout(() => {
        header.innerText = prev;
    }, 1500);
}

async function shareVerse(text, ref) {
    const cfg = LANG_CONFIG[currentLang];
    const shareText = `«${text}» (${ref})\n\n`;
    if (navigator.share) {
        try { await navigator.share({ title: cfg.shareTitle, text: shareText }); }
        catch (err) { console.log("Скасовано"); }
    } else {
        try {
            await navigator.clipboard.writeText(shareText);
            showCopiedNotice(cfg.copied);
        } catch (err) { console.error("Помилка копіювання"); }
    }
}

function loadBible() {
    const cfg = LANG_CONFIG[currentLang];
    document.documentElement.lang = cfg.htmlLang;
    const btn = document.getElementById('langBtn');
    const menu = document.getElementById('langMenu');
    if (btn) btn.innerText = cfg.label;
    if (menu) {
        menu.querySelectorAll('.lang-option').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.lang === currentLang);
        });
    }

    fetch(cfg.file)
        .then(r => {
            if (r.status === 404) return '';
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.text();
        })
        .then(raw => {
            const trimmed = (raw || '').trim();
            bibleData = trimmed ? JSON.parse(trimmed) : {};
            renderContent();
        })
        .catch(err => {
            console.error("Помилка:", err);
            const layout = document.getElementById('reader-layout');
            if (layout) layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.6;">${cfg.loadError}</div>`;
        });
}

function renderContent() {
    const cfg = LANG_CONFIG[currentLang];
    const layout = document.getElementById('reader-layout');
    const refHeader = document.getElementById('refHeader');
    if (!layout || !bibleData) return;

    layout.style.transform = "none";
    layout.style.opacity = "1";
    layout.classList.remove('no-transition');

    layout.innerHTML = "";
    if (refHeader) refHeader.innerText = bookName ? `${bookName} ${chapterNum}` : '';

    if (Object.keys(bibleData).length === 0) {
        layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.6;">${cfg.emptyFile}</div>`;
        return;
    }

    const prefix = `${bookName} ${chapterNum}:`;
    const keys = Object.keys(bibleData).filter(k => k.startsWith(prefix));
    keys.sort((a, b) => parseInt(a.split(':')[1]) - parseInt(b.split(':')[1]));

    if (keys.length === 0) {
        layout.innerHTML = `<div style="text-align:center; padding:40px; opacity:0.5;">${cfg.notFound}</div>`;
        return;
    }

    if (vStart !== null) {
        layout.style.visibility = "hidden";
    }

    const fragment = document.createDocumentFragment();
    keys.forEach(key => {
        const vNum = parseInt(key.split(':')[1]);
        let isHighlighted = vStart !== null && (vNum >= vStart && vNum <= vEnd);

        const div = document.createElement('div');
        div.className = `verse-item ${isHighlighted ? 'highlight' : ''}`;
        if (vStart !== null && vNum === vStart) div.id = "target";

        const spanNum = document.createElement('span');
        spanNum.className = 'verse-num';
        spanNum.innerText = vNum;

        const textNode = document.createTextNode(" " + bibleData[key]);
        div.appendChild(spanNum);
        div.appendChild(textNode);

        let pressTimer;
        const startPress = () => {
            div.classList.add('pressing');
            pressTimer = setTimeout(() => {
                if (navigator.vibrate) navigator.vibrate(40);
                div.classList.replace('pressing', 'shared-flash');
                shareVerse(bibleData[key], `${bookName} ${chapterNum}:${vNum}`);
                setTimeout(() => div.classList.remove('shared-flash'), 1000);
            }, 800);
        };

        const cancelPress = () => {
            clearTimeout(pressTimer);
            div.classList.remove('pressing');
        };

        div.addEventListener('touchstart', startPress, { passive: true });
        div.addEventListener('touchend', cancelPress, { passive: true });
        div.addEventListener('mousedown', startPress);
        div.addEventListener('mouseup', cancelPress);
        fragment.appendChild(div);
    });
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
    const nextChap = parseInt(chapterNum) + step;
    if (nextChap < 1) return;
    window.location.href = `reader.html?ref=${encodeURIComponent(bookName + ' ' + nextChap)}&lang=${currentLang}`;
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
            let versePart = vStart ? `:${vStart}${vEnd !== vStart ? '-' + vEnd : ''}` : "";
            localStorage.setItem('lastBibleLang', nextLang);
            window.location.href = `reader.html?ref=${encodeURIComponent(translatedBook + ' ' + chapterNum + versePart)}&lang=${nextLang}`;
        };
    });

    document.addEventListener('click', (e) => {
        if (!langMenu.contains(e.target) && e.target !== langBtn) {
            closeLangMenu();
        }
    });
}

document.getElementById('prevBtn').onclick = () => navigate(-1);
document.getElementById('nextBtn').onclick = () => navigate(1);

// --- ОБРОБКА КЛАВІАТУРИ ---
document.addEventListener('keydown', (e) => {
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
document.addEventListener('touchstart', (e) => { xDown = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
    if (!xDown) return;
    let xDiff = xDown - e.changedTouches[0].clientX;
    if (Math.abs(xDiff) > 100) {
        xDiff > 0 ? navigate(1) : navigate(-1);
    }
    xDown = null;
}, { passive: true });

// Єдиний виклик запуску
loadBible();
