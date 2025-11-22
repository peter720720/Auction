const addcolor = document.querySelector(".butt");
const bodyColor = document.querySelector("body");


addcolor.addEventListener("click", () => {
    // Generate a full 6-digit hex color
    const color = '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
    bodyColor.style.backgroundColor = color;

    // Ensure text color is readable: pick black or white based on contrast
    function hexToRgb(hex) {
        const cleaned = hex.replace('#', '');
        const r = parseInt(cleaned.substring(0, 2), 16);
        const g = parseInt(cleaned.substring(2, 4), 16);
        const b = parseInt(cleaned.substring(4, 6), 16);
        return { r, g, b };
    }

    function srgbToLinear(c) {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    function relativeLuminance({ r, g, b }) {
        const R = srgbToLinear(r);
        const G = srgbToLinear(g);
        const B = srgbToLinear(b);
        return 0.2126 * R + 0.7152 * G + 0.0722 * B;
    }

    function contrastRatio(l1, l2) {
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        return (lighter + 0.05) / (darker + 0.05);
    }

    const rgb = hexToRgb(color);
    const lum = relativeLuminance(rgb);

    // Contrast of background with white (1) and black (0)
    const contrastWithWhite = contrastRatio(1, lum);
    const contrastWithBlack = contrastRatio(lum, 0);

    // Prefer the text color that gives higher contrast. If equal, use black for light backgrounds.
    const textColor = (contrastWithWhite >= contrastWithBlack) ? '#ffffff' : '#000000';
    bodyColor.style.color = textColor;

});

// Toggle 'out' class on images when clicked
// Dropdown toggle behavior: open/close the `nav` when the flag image is clicked
const trigger = document.querySelector('.image img');
const dropdown = document.querySelector('nav');

if (trigger && dropdown) {
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    });

    // Prevent clicks inside dropdown from closing it
    dropdown.addEventListener('click', (e) => e.stopPropagation());

    // Close dropdown when clicking outside
    document.addEventListener('click', () => dropdown.classList.remove('show'));

    // Close with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') dropdown.classList.remove('show');
    });
}

// Translations for flags inside `.drop`
const translations = {
    nigeria: {
        lang: 'en',
        pageTitle: 'Auction (EN)',
        mainText: 'How are you',
        introText: 'my name is peter',
        buttonText: 'Change Color',
        modalTitle: 'Human verification',
        modalInstructions: 'Please click the box to confirm you are human.',
        modalCheckbox: 'I am not a robot',
        modalVerify: 'Verify'
    },
    spain: {
        lang: 'es',
        pageTitle: 'Subasta (ES)',
        mainText: '¿Cómo estás?',
        introText: 'Me llamo Peter',
        buttonText: 'Cambiar color',
        modalTitle: 'Verificación humana',
        modalInstructions: 'Haga clic en la casilla para confirmar que es humano.',
        modalCheckbox: 'No soy un robot',
        modalVerify: 'Verificar',
        good_of_you: 'Qué amable'
    },
    chines: {
        lang: 'zh',
        pageTitle: '拍卖 (中文)',
        mainText: '你好吗？',
        introText: '我的名字是彼得',
        buttonText: '更改颜色',
        modalTitle: '人工验证',
        modalInstructions: '请点击框以确认您是人类。',
        modalCheckbox: '我不是机器人',
        modalVerify: '验证',
        good_of_you: '你真好'
    }
};

const mainTextEl = document.getElementById('main-text');
const dropFlags = document.querySelectorAll('.drop img');

function detectCountryFromSrc(src) {
    const s = src.toLowerCase();
    if (s.includes('spain')) return 'spain';
    if (s.includes('chines') || s.includes('china') || s.includes('chinese')) return 'chines';
    if (s.includes('nigeria')) return 'nigeria';
    return 'nigeria';
}

dropFlags.forEach(img => {
    img.addEventListener('click', (e) => {
        const country = detectCountryFromSrc(img.getAttribute('src') || img.src || '');
        applyTranslations(country);
        // Close the dropdown after selection
        if (dropdown) dropdown.classList.remove('show');
    });
});

// Collect all elements with `data-i18n` and also all headings and paragraphs
function makeKeyFromText(text) {
    const s = (text || '').trim().toLowerCase();
    // Try a Unicode-aware cleanup first; fall back to ASCII-safe cleanup if not supported
    try {
        // remove diacritics, then non-letters/digits/spaces (Unicode-aware)
        const noDiacritics = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return noDiacritics.replace(/[^\p{L}0-9\s]/gu, '').replace(/\s+/g, '_');
    } catch (err) {
        // Fallback for older engines: strip common punctuation, keep word chars and spaces
        return s.replace(/[\W_]+/g, ' ').trim().replace(/\s+/g, '_');
    }
}

const autoElems = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,p'));
const i18nElements = Array.from(document.querySelectorAll('[data-i18n]'));

// Merge unique elements (avoid duplicates)
autoElems.forEach(el => { if (!i18nElements.includes(el)) i18nElements.push(el); });

i18nElements.forEach(el => {
    // store default text
    if (!el.dataset.i18nDefault) el.dataset.i18nDefault = el.textContent.trim();

    // if element doesn't have a data-i18n key, generate one from default text
    if (!el.dataset.i18n) {
        const genKey = makeKeyFromText(el.dataset.i18nDefault || el.textContent);
        // ensure key is non-empty
        el.dataset.i18n = genKey || ('key_' + Math.random().toString(36).slice(2,8));
        // ensure translations object has an entry for nigeria baseline
        if (!translations.nigeria.hasOwnProperty(el.dataset.i18n)) {
            translations.nigeria[el.dataset.i18n] = el.dataset.i18nDefault;
        }
    }
});

function applyTranslations(countryKey) {
    const t = translations[countryKey] || translations['nigeria'];
    // apply strings for each `data-i18n` element
    i18nElements.forEach(el => {
        const key = el.dataset.i18n;
        const text = (t && t[key]) || el.dataset.i18nDefault || '';
        el.textContent = text;
    });
    if (t && t.pageTitle) document.title = t.pageTitle;
    if (t && t.lang) document.documentElement.lang = t.lang;
}

// --- Checkbox verification modal shown on page load ---
const modal = document.getElementById('captcha-modal');
const checkbox = document.getElementById('captcha-checkbox');
const verifyBtn = document.getElementById('captcha-verify');
const messageEl = document.getElementById('captcha-message');

function openVerification() {
    if (modal) {
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    }
    if (checkbox) checkbox.checked = false;
    if (verifyBtn) verifyBtn.disabled = true;
    if (messageEl) { messageEl.textContent = ''; messageEl.classList.add('hidden'); }
}

function closeVerification() {
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    }
}

// If user was already verified previously, mark body accordingly
if (localStorage.getItem('verified') === '1') {
    document.body.classList.add('verified');
}

// Open verification only when logo is clicked (or redirect if already verified)
const logoImg = document.querySelector('.logo img');
if (logoImg) {
    logoImg.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (localStorage.getItem('verified') === '1') {
            // already verified — go straight to verified page
            window.location.href = 'verified.html';
        } else {
            openVerification();
        }
    });
}

if (checkbox && verifyBtn) {
    checkbox.addEventListener('change', () => {
        verifyBtn.disabled = !checkbox.checked;
        if (!verifyBtn.disabled) verifyBtn.focus();
    });

    verifyBtn.addEventListener('click', () => {
        if (checkbox.checked) {
            // mark verified, persist, close, then redirect to verified page
            document.body.classList.add('verified');
            localStorage.setItem('verified', '1');
            closeVerification();
            // small delay so closing animation (if any) can run
            setTimeout(() => {
                window.location.href = 'verified.html';
            }, 200);
        } else {
            if (messageEl) { messageEl.textContent = 'Please check the box to verify.'; messageEl.classList.remove('hidden'); }
        }
    });

    // allow closing modal with Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeVerification();
    });

    // allow clicking outside modal content to close it
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeVerification();
        });
    }
}