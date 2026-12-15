// 15 言語の切り替え（文言は js/lang/<言語>.js）
// 選ぶ順番：URL の ?lang= → 前回選んだ言語（保存）→ 端末の言語 → 英語
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const DICT = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };

// 言語の一覧（タイトル画面の選択肢。名前はその言語で書く）
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português (Brasil)'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '中文（繁體）'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];

// その言語の文字を正しく描けるフォント（Web では Google Fonts から読む。アプリで読めないときは端末のフォント）
const SERIF = "'Noto Serif', serif";
const FONTS = {
  ja: { family: "'Shippori Mincho B1', 'Hiragino Mincho ProN', 'Yu Mincho', serif" },
  'zh-TW': { family: "'Noto Serif TC', 'Shippori Mincho B1', serif", css: 'Noto+Serif+TC:wght@500;700;900' },
  ko: { family: "'Noto Serif KR', 'Shippori Mincho B1', serif", css: 'Noto+Serif+KR:wght@500;700;900' },
  th: { family: "'Noto Serif Thai', 'Shippori Mincho B1', serif", css: 'Noto+Serif+Thai:wght@500;700;800' },
  ar: { family: "'Noto Naskh Arabic', 'Noto Serif', serif", css: 'Noto+Naskh+Arabic:wght@500;700' },
  ru: { family: SERIF, css: 'Noto+Serif:wght@500;700;800' },
  vi: { family: SERIF, css: 'Noto+Serif:wght@500;700;800' },
  tr: { family: SERIF, css: 'Noto+Serif:wght@500;700;800' },
};
const DEFAULT_FONT = "'Shippori Mincho B1', 'Noto Serif', serif";

// 国名を漢字で出す言語（それ以外はハングル・ローマ字で、文字の大きさを国ごとに変える）
export const isKanjiLang = (l) => l === 'ja' || l === 'zh-TW';

function normalize(code) {
  if (!code) return null;
  const c = String(code).toLowerCase();
  if (c.startsWith('zh')) return 'zh-TW';
  if (c.startsWith('pt')) return 'pt';
  if (c.startsWith('es')) return 'es';
  if (c === 'in' || c.startsWith('id')) return 'id';
  const short = c.split(/[-_]/)[0];
  return DICT[short] ? short : null;
}

function detect() {
  try {
    const q = normalize(new URLSearchParams(location.search).get('lang'));
    if (q) return q;
  } catch { /* noop */ }
  try {
    const saved = JSON.parse(localStorage.getItem('yamatai:lang'));
    if (DICT[saved]) return saved;
  } catch { /* noop */ }
  for (const l of navigator.languages || [navigator.language]) {
    const n = normalize(l);
    if (n) return n;
  }
  return 'en';
}

let lang = detect();
const listeners = [];

export const getLang = () => lang;

// どの文にも使える値（Web 版とアプリで変わる操作の説明など）。関数ならそのつど呼ぶ
const globals = {};
export const setGlobals = (g) => Object.assign(globals, g);

export function t(key, vars = {}) {
  const s = DICT[lang][key] ?? DICT.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => {
    const v = vars[k] ?? globals[k];
    return v === undefined ? '' : typeof v === 'function' ? v() : v;
  });
}

const loadedFonts = new Set();
function applyFont() {
  const f = FONTS[lang];
  document.documentElement.style.setProperty('--font', f ? f.family : DEFAULT_FONT);
  if (f && f.css && !loadedFonts.has(f.css)) {
    loadedFonts.add(f.css);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${f.css}&display=swap`;
    document.head.appendChild(link);
  }
}

// data-i18n（文字）・data-i18n-html（タグ入り）・data-i18n-title・data-i18n-href の付いた要素を書き換える
export function applyI18n(root = document) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.classList.toggle('kanji', isKanjiLang(lang));
  applyFont();
  document.title = t('doc.title');
  root.querySelectorAll('[data-i18n]').forEach((e) => (e.textContent = t(e.dataset.i18n)));
  root.querySelectorAll('[data-i18n-html]').forEach((e) => (e.innerHTML = t(e.dataset.i18nHtml)));
  root.querySelectorAll('[data-i18n-title]').forEach((e) => {
    e.title = t(e.dataset.i18nTitle);
    e.setAttribute('aria-label', e.title);
  });
  root.querySelectorAll('[data-i18n-href]').forEach((e) => (e.href = t(e.dataset.i18nHref)));
  const sel = document.getElementById('lang-select');
  if (sel) sel.value = lang;
}

export function setLang(l) {
  if (l === lang || !DICT[l]) return;
  lang = l;
  try { localStorage.setItem('yamatai:lang', JSON.stringify(l)); } catch { /* noop */ }
  applyI18n();
  listeners.forEach((f) => f(lang));
}

export const onLangChange = (f) => listeners.push(f);
