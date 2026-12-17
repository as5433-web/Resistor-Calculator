const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('C:/Users/qwert/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async () => {
  const out = path.resolve('docs/report-images');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  try {
    for (const [name, viewport] of [['laptop', { width: 1440, height: 1100 }], ['phone-emulation', { width: 400, height: 704 }]]) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
      await page.goto('https://resistor-calculator-nu.vercel.app/', { waitUntil: 'networkidle' });
      await page.locator('#clear-all').click();
      await page.locator('#catalog-list input[value="1000"]').check();
      await page.locator('#target-value').fill('1500');
      await page.locator('#max-resistors').selectOption('3');
      await page.locator('#max-error').fill('0');
      const request = page.waitForResponse(r => r.url().endsWith('/api/calculate') && r.request().method() === 'POST');
      await page.locator('#calculate-button').click();
      const response = await request;
      const body = await response.json();
      if (response.status() !== 200 || body.results[0].equivalentResistanceOhms !== 1500) throw Error('Unexpected live calculation');
      await page.locator('.result-card').first().waitFor();
      if (name === 'laptop') await page.screenshot({ path: path.join(out, 'laptop-mixed-circuit.png'), fullPage: true });
      else {
        await page.locator('.results').scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(out, 'phone-mixed-circuit.png') });
        await page.locator('.diagram-scroll').evaluate(element => { element.scrollLeft = element.scrollWidth; });
        await page.screenshot({ path: path.join(out, 'phone-mixed-circuit-right.png') });
      }
      fs.writeFileSync(path.join(out, `${name}-capture.json`), JSON.stringify({ url: page.url(), capturedAt: new Date().toISOString(), viewport, status: response.status(), request: response.request().postDataJSON(), response: body }, null, 2));
      await page.close();
    }
  } finally { await browser.close(); }
  console.log('Captured live laptop and phone-size schematics.');
})().catch(error => { console.error(error); process.exitCode = 1; });
