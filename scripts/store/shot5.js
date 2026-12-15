const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const game = fs.readFileSync('/home/user/himiko/www/js/game.js', 'utf8') + '\nwindow.__st=st;';
const key = (p, i, k) => p.evaluate(([i, k]) => document.querySelector(`.tile[data-i="${i}"]`).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), [i, k]);
(async () => {
  const b = await chromium.launch();
  for (const lang of ['ja','en','es','pt','de','fr','it','ko','zh-TW','id','ru','vi','tr','th','ar']) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 585 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    await p.route('**/js/game.js', (r) => r.fulfill({ body: game, contentType: 'text/javascript' }));
    await p.goto(`http://localhost:8766/?lang=${lang}&r=${Math.random()}`);
    await p.addStyleTag({ content: '#toast{display:none!important}' });
    await p.waitForTimeout(1300); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${lang}-5.png` });
    if (lang === 'vi') {
      await p.click('.level[data-mines="12"]'); await p.waitForTimeout(400);
      await key(p, 29, 'Enter'); await p.waitForTimeout(400);
      await p.evaluate(() => { window.__st.startTime = performance.now() - 167000; });
      const safe = await p.evaluate(() => window.__st.cells.map((c, i) => i).filter((i) => !window.__st.cells[i].treasure));
      for (const i of safe) if (!(await p.evaluate((i) => window.__st.cells[i].open, i))) await key(p, i, 'Enter');
      await p.waitForTimeout(7500);
      await p.screenshot({ path: `${OUT}/${lang}-4.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
