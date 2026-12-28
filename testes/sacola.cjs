const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright-core');

const sizes = [
  [320,568],[360,800],[390,844],[430,932],[768,1024],[820,1180],[1024,768],
  [1024,600],[1280,720],[1280,800],[1366,768],[1440,900],[1536,864],
  [1920,1080],[2560,1440],[3840,2160],[358,568],[509,479],[511,479],[511,481],
];
const origin = 'http://127.0.0.1:4310';
const root = path.resolve(__dirname, '../public');

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    await page.route('**/*',route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || !/^\/[\w-]+\.(html|css|js)$/.test(url.pathname)) return route.abort();
      return route.fulfill({path:path.join(root,url.pathname)});
    });
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('edy.sacola.1')) {
        sessionStorage.setItem('edy.sacola.1', JSON.stringify([
          ['oni','M','Original',1,1], ['atlas','P','Original',1,1]
        ]));
      }
    });
    const read = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('edy.sacola.1')));
    const first = page.locator('.shop-remove').first();
    const remove = async (accept,expected) => {
      await first.focus();
      const pending = page.waitForEvent('dialog');
      const press = first.press('Enter');
      const dialog = await pending;
      assert.equal(dialog.type(),'confirm');
      assert.match(dialog.message(),expected);
      if (accept) await dialog.accept();
      else await dialog.dismiss();
      await press;
    };

    await page.goto(origin+'/index.html');
    await page.click('#bag');
    await page.locator('.shop-more').first().click();
    const saved = await read();
    assert.equal(saved[0][3],2);
    const total = await page.locator('.shop-total strong').textContent();
    await remove(false,/Moletom Oni, cor Original, tamanho M\n2 peças/);
    assert.deepEqual(await read(),saved);
    assert.equal(await page.locator('.shop-total strong').textContent(),total);
    assert(await first.evaluate(el => el === document.activeElement));

    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      for (const scale of [1,2]) {
        const fits = await first.evaluate((button,scale) => {
          const name = button.closest('li').querySelector('strong');
          name.style.fontSize = 23 * scale + 'px';
          button.scrollIntoView({block:'center',behavior:'instant'});
          const box = button.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return document.documentElement.scrollWidth <= innerWidth + 1 &&
            box.left >= 0 && box.right <= innerWidth + 1 && box.width >= 44 &&
            box.height >= 44 && button.contains(hit) && name.scrollWidth <= name.clientWidth + 1;
        },scale);
        assert(fits,[width,height,scale].join('/'));
      }
    }
    await page.setViewportSize({width:390,height:844});
    await remove(true,/Moletom Oni, cor Original, tamanho M\n2 peças/);
    assert.deepEqual(await read(),[saved[1]]);
    assert(await first.evaluate(el => el === document.activeElement));
    await page.reload();
    await first.waitFor();
    await remove(true,/Camiseta Atlas, cor Original, tamanho P\n1 peça$/);
    assert.deepEqual(await read(),[]);
    assert(await page.locator('.shop-empty button').evaluate(el => el === document.activeElement));
    assert.deepEqual(errors,[]);
    console.log('OK: cancelar, confirmar, persistir a sessão, foco e sacola vazia. 20 telas e duas escalas do nome.');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
