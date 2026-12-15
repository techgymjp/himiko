// ストア用スクリーンショットの元画像（アプリ用ビルド www/ を言語ごとに撮る）
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const LANGS = process.argv.slice(3);
const URL = 'http://localhost:8766/';
const game = fs.readFileSync('/home/user/himiko/www/js/game.js', 'utf8') + '\nwindow.__st=st;';
async function page(b, lang, vp) {
  const ctx = await b.newContext(vp || { viewport: { width: 360, height: 585 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', lang, e.message));
  await p.route('**/js/game.js', (r) => r.fulfill({ body: game, contentType: 'text/javascript' }));
  await p.goto(`${URL}?lang=${lang}&r=${Math.random()}`);
  await p.addStyleTag({ content: '#toast{display:none!important}' });
  await p.waitForTimeout(1200); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  return p;
}
const key = (p, i, k) => p.evaluate(([i, k]) => document.querySelector(`.tile[data-i="${i}"]`).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), [i, k]);
async function progress(p, start, ratio, flags, sec = 0) {
  await key(p, start, 'Enter'); await p.waitForTimeout(300);
  if (sec) await p.evaluate((sec) => { window.__st.startTime = performance.now() - sec * 1000; }, sec);
  const plan = await p.evaluate(([start, ratio, flags]) => {
    const st = window.__st; const tiles = [...document.querySelectorAll('.tile')];
    const pos = (i) => { const t = tiles[i].transform.baseVal[0].matrix; return [t.e, t.f]; };
    const [sx, sy] = pos(start); const d = (i) => { const [x, y] = pos(i); return Math.hypot(x - sx, y - sy); };
    const order = st.cells.map((c, i) => i).filter((i) => !st.cells[i].treasure).sort((a, b) => d(a) - d(b));
    const tre = st.cells.map((c, i) => i).filter((i) => st.cells[i].treasure).sort((a, b) => d(a) - d(b));
    return { open: order.slice(0, Math.floor(order.length * ratio)), flag: tre.slice(0, flags), tre };
  }, [start, ratio, flags]);
  for (const i of plan.open) if (!(await p.evaluate((i) => window.__st.cells[i].open, i))) await key(p, i, 'Enter');
  for (const i of plan.flag) await key(p, i, 'f');
  await p.waitForTimeout(900);
  return plan;
}
async function center(p, i, dy = 0) {
  await p.evaluate(([i, dy]) => {
    const w = document.getElementById('board-wrap'); const r = document.querySelector(`.tile[data-i="${i}"]`).getBoundingClientRect(); const wr = w.getBoundingClientRect();
    w.scrollLeft += r.left + r.width / 2 - (wr.left + wr.width / 2); w.scrollTop += r.top + r.height / 2 - (wr.top + wr.height / 2) + dy;
  }, [i, dy]);
  await p.waitForTimeout(200);
}
(async () => {
  const b = await chromium.launch();
  for (const lang of LANGS) {
    let p = await page(b, lang);
    await p.click('.level[data-mines="9"]'); await p.waitForTimeout(400);
    await progress(p, 29, 0.55, 4, 74); await center(p, 29, 60);
    await p.screenshot({ path: `${OUT}/${lang}-1.png` }); await p.context().close();

    p = await page(b, lang, { viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
    await p.click('.level[data-mines="9"]'); await p.waitForTimeout(400);
    await progress(p, 29, 0.4, 3, 40);
    await p.locator('#board-wrap').screenshot({ path: `${OUT}/${lang}-2.png` });
    await p.evaluate(() => { document.querySelector('.legend-title').parentNode.style.display = 'none'; });
    await p.locator('#board-wrap').screenshot({ path: `${OUT}/${lang}-2m.png` });
    await p.context().close();

    p = await page(b, lang);
    await p.click('.level[data-mines="9"]'); await p.waitForTimeout(400);
    const plan = await progress(p, 29, 0.45, 2, 51);
    const hit = plan.tre[2]; await center(p, hit, 60);
    await key(p, hit, 'Enter'); await p.waitForTimeout(2050);
    await p.screenshot({ path: `${OUT}/${lang}-3.png` }); await p.context().close();

    p = await page(b, lang);
    await p.click('.level[data-mines="12"]'); await p.waitForTimeout(400);
    await progress(p, 29, 1, 0, 167); await p.waitForTimeout(7000);
    await p.screenshot({ path: `${OUT}/${lang}-4.png` }); await p.context().close();

    p = await page(b, lang);
    await p.screenshot({ path: `${OUT}/${lang}-5.png` }); await p.context().close();
    console.log('done', lang);
  }
  await b.close();
})();
