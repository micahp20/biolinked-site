/* A failed explanation leaves the calculated score in place. */
const puppeteer = require('/tmp/pptr/node_modules/puppeteer-core');

(async function main() {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/usr/local/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8765/bl-tools-access.html?example=critical', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForSelector('#ai-consent');
  await page.evaluate(function () {
    window.fetch = function () { return Promise.reject(new Error('timeout')); };
  });
  await page.click('#ai-consent');
  await page.evaluate(function () { window.bwExplain(); });
  await page.waitForFunction(function () {
    var box = document.getElementById('ai-out');
    return box && box.textContent.indexOf('did not come back') >= 0;
  }, { timeout: 8000 });
  const still = await page.evaluate(function () {
    var note = document.getElementById('azPrivacy');
    return document.body.innerText.indexOf('Potassium') >= 0 && document.body.innerText.indexOf('Your privacy') >= 0 && note && !note.open && note.textContent.indexOf('not a HIPAA service') >= 0;
  });
  if (!still) throw new Error('score or privacy notice disappeared after the AI failure');
  console.log('PASS AI failure keeps the calculated result and the privacy notice');
  await browser.close();
})().catch(function (err) {
  console.error('FAIL', err && err.message ? err.message : err);
  process.exit(1);
});
