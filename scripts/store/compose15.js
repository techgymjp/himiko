// 15 言語のストア画像（スクリーンショット 5 枚・フィーチャーグラフィック）を作る
//   node compose15.js RAW OUT_DIR [titles.json]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [RAW, OUT, TITLES] = process.argv.slice(2);
const CAPS = JSON.parse(fs.readFileSync(path.join(__dirname, 'caps.json'), 'utf8'));
const titles = TITLES ? JSON.parse(fs.readFileSync(TITLES, 'utf8')) : {};
const LOCALE = { ja: 'ja-JP', en: 'en-US', es: 'es-419', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', ko: 'ko-KR', 'zh-TW': 'zh-TW', id: 'id', ru: 'ru-RU', vi: 'vi', tr: 'tr-TR', th: 'th', ar: 'ar' };
const FONT = {
  ja: ['Shippori Mincho B1', 'Shippori+Mincho+B1:wght@700;800'], 'zh-TW': ['Noto Serif TC', 'Noto+Serif+TC:wght@700;900'],
  ko: ['Noto Serif KR', 'Noto+Serif+KR:wght@700;900'], th: ['Noto Serif Thai', 'Noto+Serif+Thai:wght@700;800'],
  ar: ['Noto Naskh Arabic', 'Noto+Naskh+Arabic:wght@700'], ru: ['Noto Serif', 'Noto+Serif:wght@700;800'],
  vi: ['Noto Serif', 'Noto+Serif:wght@700;800'], tr: ['Noto Serif', 'Noto+Serif:wght@700;800'],
};
const DEF = ['Noto Serif', 'Noto+Serif:wght@700;800'];
const NAMES = ['1-play', '2-map', '3-start-over', '4-clear', '5-levels'];
const SCENE = [1, 2, 3, 4, 5];
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const WAVE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40">' + [[0,40],[80,40],[40,20],[0,0],[80,0]].map(([x,y])=>[38,28,18].map(r=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d4a437" stroke-width="2" opacity=".10"/>`).join('')).join('') + '</svg>')}")`;
const head = (lang) => {
  const [fam, css] = FONT[lang] || DEF;
  return `<link href="https://fonts.googleapis.com/css2?family=${css}&display=block" rel="stylesheet">
  <style>*{box-sizing:border-box}html,body{margin:0}body{font-family:'${fam}',serif;background:#2a1d14 ${WAVE};color:#f3e6c8}</style>`;
};
// 見出しを指定の行数・幅に収まるまで小さくする
const FIT = `<script>function fit(el,max,min,lines){let s=max;el.style.fontSize=s+'px';const lh=()=>parseFloat(getComputedStyle(el).lineHeight);while(s>min&&(el.scrollHeight>lh()*(lines+0.45)||el.scrollWidth>el.clientWidth+1)){s-=2;el.style.fontSize=s+'px';}}</script>`;

function shot(lang, k) {
  const cap = CAPS[lang][k];
  const scene = SCENE[k];
  const raw = img(path.join(RAW, `${lang}-${scene}.png`));
  const wide = scene === 2;
  const rtl = lang === 'ar';
  const body = wide
    ? `<div class="wide"><img src="${raw}"></div>`
    : `<div class="phone"><img src="${raw}"></div>`;
  return `<html dir="${rtl ? 'rtl' : 'ltr'}" lang="${lang}"><head>${head(lang)}${FIT}<style>
  body{width:1080px;height:1920px;overflow:hidden;display:flex;flex-direction:column;align-items:center}
  .cap{height:${wide ? 620 : 400}px;width:100%;display:flex;align-items:center;justify-content:center;padding:40px 60px 10px}
  h1{margin:0;width:100%;text-align:center;line-height:1.22;font-weight:800;color:#e9bb4a;text-shadow:0 4px 0 #0008}
  .phone{width:880px;border-radius:44px;overflow:hidden;border:10px solid #8a6a3a;box-shadow:0 30px 60px #000c}
  .phone img,.wide img{display:block;width:100%}
  .wide{width:1020px;margin-top:60px;border-radius:30px;overflow:hidden;border:8px solid #8a6a3a;box-shadow:0 30px 60px #000c}
  </style></head><body><div class="cap"><h1 id="h">${cap}</h1></div>${body}
  <script>document.fonts.ready.then(()=>fit(document.getElementById('h'),92,40,${wide ? 3 : 2}))</script></body></html>`;
}

function feature(lang) {
  const map = img(path.join(RAW, `${lang}-2m.png`));
  const icon = img('/home/user/himiko/assets/icon-foreground.png');
  const L = JSON.parse(fs.readFileSync(`/home/user/himiko/www/js/lang/${lang}.js`, 'utf8').replace(/^\/\/.*\n/gm, '').replace('export default ', '').replace(/;\s*$/, '').replace(/,\s*}$/, '}'));
  const title = titles[LOCALE[lang]] || L['doc.title'];
  const sub = L['title.catch'];
  const rtl = lang === 'ar';
  return `<html dir="${rtl ? 'rtl' : 'ltr'}" lang="${lang}"><head>${head(lang)}${FIT}<style>
  body{width:1024px;height:500px;overflow:hidden;position:relative}
  .map{position:absolute;${rtl ? 'left:-30px' : 'right:-30px'};top:-10px;width:700px;height:520px;background:url(${map}) ${rtl ? '30%' : '72%'} 30%/1040px auto no-repeat}
  .fade{position:absolute;inset:0;background:linear-gradient(${rtl ? '270deg' : '90deg'},#2a1d14 0 52%,#2a1d14c0 60%,#2a1d1400 74%)}
  .left{position:absolute;${rtl ? 'right:40px' : 'left:40px'};top:0;bottom:0;width:560px;display:flex;align-items:center;gap:10px}
  .left img{width:180px;height:180px;flex:none;margin-${rtl ? 'right' : 'left'}:-28px}
  .txt{flex:1;min-width:0}
  h1{margin:0;line-height:1.12;font-weight:800;color:#e9bb4a;text-shadow:0 3px 0 #0009}
  p{margin:16px 0 0;font-size:26px;line-height:1.3;font-weight:700;color:#f0a58f}
  </style></head><body><div class="map"></div><div class="fade"></div>
  <div class="left"><img src="${icon}"><div class="txt"><h1 id="h">${title}</h1><p id="s">${sub}</p></div></div>
  <script>document.fonts.ready.then(()=>{fit(document.getElementById('h'),64,26,2);fit(document.getElementById('s'),28,16,2)})</script></body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const lang of Object.keys(LOCALE)) {
    const dir = path.join(OUT, LOCALE[lang]);
    fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });
    for (let k = 0; k < 5; k++) {
      await p.setViewportSize({ width: 1080, height: 1920 });
      await p.setContent(shot(lang, k), { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(dir, 'screenshots', `${NAMES[k]}.png`) });
    }
    await p.setViewportSize({ width: 1024, height: 500 });
    await p.setContent(feature(lang), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(dir, 'feature-graphic.png') });
    console.log('done', LOCALE[lang]);
  }
  await b.close();
})();
