/* Phone (390) and desktop (1280) layout checks for the analyzer.
   Saves screenshots and fails if the page scrolls sideways. */
const fs = require('fs');
const path = require('path');
const puppeteer = require('/tmp/pptr/node_modules/puppeteer-core');

const BASE = process.env.ANALYZER_BASE || 'http://127.0.0.1:8765/bl-tools-access.html';
const OUT = process.env.ANALYZER_SHOTS || '/tmp/analyzer-shots';
const CHROME = process.env.CHROME || '/usr/local/bin/google-chrome';

const views = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 }
];
const pages = [
  { id: 'blood', query: '?example=critical', expect: ['Needs clinical follow-up', 'Biological age', 'Analyze reviewed values'] },
  { id: 'dna', query: '?example=dna', expect: ['APOE', 'ε3/ε3', 'Upload raw data'] }
];

function audit() {
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  document.querySelectorAll('body *').forEach(function (el) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    if (r.right > vw + 1 || r.left < -1) {
      offenders.push((el.className && el.className.toString ? el.className.toString().slice(0, 80) : el.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    }
  });
  const h1 = document.querySelector('h1');
  const font = h1 ? getComputedStyle(h1).fontFamily : '';
  const bodySize = parseFloat(getComputedStyle(document.body).fontSize);
  return {
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: vw,
    offenders: offenders.slice(0, 12),
    folds: document.querySelectorAll('details.az-fold').length,
    markers: document.querySelectorAll('.az-marker').length,
    h1: font,
    bodySize: bodySize,
    text: document.body.innerText.slice(0, 4000)
  };
}

(async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--host-resolver-rules=MAP www.googletagmanager.com 127.0.0.1, MAP fonts.googleapis.com 127.0.0.1, MAP fonts.gstatic.com 127.0.0.1']
  });
  let fail = 0;
  const page = await browser.newPage();
  for (const view of views) {
    await page.setViewport({ width: view.width, height: view.height, deviceScaleFactor: 1 });
    for (const spec of pages) {
      const url = BASE + spec.query;
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForFunction(function (needle) { return document.body.innerText.indexOf(needle) >= 0; }, { timeout: 8000 }, spec.expect[0]).catch(function () {});
      await page.evaluate(function () {
        var t = document.querySelector('.toast');
        if (t) t.classList.remove('show');
      });
      await new Promise(function (r) { setTimeout(r, 200); });
      const info = await page.evaluate(audit);
      await page.evaluate(function () { window.scrollTo(0, 0); });
      const shot = path.join(OUT, view.name + '-' + spec.id + '.png');
      await page.screenshot({ path: shot, fullPage: false });
      if (spec.id === 'blood') {
        await page.evaluate(function () {
          var el = document.getElementById('bwResultsCol');
          if (el) el.scrollIntoView();
        });
        await page.screenshot({ path: path.join(OUT, view.name + '-blood-results.png'), fullPage: false });
      }
      const wide = info.scrollWidth > info.clientWidth + 1;
      const missing = spec.expect.filter(function (s) { return info.text.indexOf(s) < 0; });
      const badFont = info.h1.toLowerCase().indexOf('garamond') < 0 && info.h1.toLowerCase().indexOf('cormorant') < 0;
      const problems = [];
      if (wide) problems.push('sideways scroll ' + info.scrollWidth + '>' + info.clientWidth);
      if (info.offenders.length) problems.push('overflow ' + info.offenders.join(' | '));
      if (missing.length) problems.push('missing text ' + missing.join(', '));
      if (badFont) problems.push('heading font ' + info.h1);
      if (view.name === 'phone' && info.bodySize < 15) problems.push('body ' + info.bodySize);
      if (spec.id === 'blood' && info.markers < 1) problems.push('no review cards');
      if (spec.id === 'dna' && info.folds < 1) problems.push('no collapsible sections');
      if (problems.length) {
        fail++;
        console.log('FAIL', view.name, spec.id, problems.join('; '));
      } else {
        console.log('PASS', view.name, spec.id, shot);
      }
    }
  }
  await browser.close();
  console.log(fail ? fail + ' layout checks failed' : 'layout checks passed');
  process.exit(fail ? 1 : 0);
})().catch(function (err) {
  console.error(err);
  process.exit(1);
});
