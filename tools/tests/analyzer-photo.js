/* Synthetic Quest/Labcorp-style photos must land in the review form before scoring.
   Images are rendered here: a straight PNG screenshot and a skewed JPEG that looks like a phone photo. */
const fs = require('fs');
const puppeteer = require('/tmp/pptr/node_modules/puppeteer-core');

const REPORT = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;background:#fff;color:#111;font-family:Arial,Helvetica,sans-serif;}
  .page{width:1100px;padding:48px 56px;}
  h1{font-size:28px;letter-spacing:.08em;margin:0 0 8px;}
  .sub{font-size:18px;margin:0 0 28px;}
  table{border-collapse:collapse;width:100%;font-size:26px;}
  td{padding:10px 12px;border-bottom:1px solid #ddd;}
  td.name{width:46%;font-weight:700;}
  td.val{width:14%;}
  td.flag{width:8%;}
  td.ref{width:16%;}
  td.unit{width:16%;}
</style></head><body><div class="page">
  <h1>QUEST DIAGNOSTICS</h1>
  <p class="sub">Date Collected: 03/15/2026</p>
  <table>
    <tr><td class="name">GLUCOSE</td><td class="val">108</td><td class="flag">H</td><td class="ref">65-99</td><td class="unit">mg/dL</td></tr>
    <tr><td class="name">HEMOGLOBIN A1c</td><td class="val">5.8</td><td class="flag"></td><td class="ref">&lt;5.7</td><td class="unit">%</td></tr>
    <tr><td class="name">HDL CHOLESTEROL</td><td class="val">42</td><td class="flag"></td><td class="ref">&gt;39</td><td class="unit">mg/dL</td></tr>
    <tr><td class="name">LDL-CHOLESTEROL</td><td class="val">140</td><td class="flag">H</td><td class="ref">&lt;100</td><td class="unit">mg/dL</td></tr>
    <tr><td class="name">TSH</td><td class="val">2.40</td><td class="flag"></td><td class="ref">0.40-4.50</td><td class="unit">mIU/L</td></tr>
  </table>
</div></body></html>`;

async function makeImages(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900, deviceScaleFactor: 2 });
  await page.setContent(REPORT, { waitUntil: 'domcontentloaded' });
  const png = '/tmp/quest-report.png';
  await page.screenshot({ path: png, fullPage: true });
  const jpeg = '/tmp/quest-report-skew.jpg';
  const dataUrl = await page.evaluate(function () {
    var src = document.querySelector('.page');
    var rect = src.getBoundingClientRect();
    var canvas = document.createElement('canvas');
    var scale = 2;
    canvas.width = Math.ceil((rect.width + 80) * scale);
    canvas.height = Math.ceil((rect.height + 80) * scale);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-6 * Math.PI / 180);
    ctx.translate(-rect.width * scale / 2, -rect.height * scale / 2);
    return html2canvasNotAvailable();
  }).catch(function () { return null; });
  void dataUrl;
  const pngBuf = fs.readFileSync(png);
  const b64 = pngBuf.toString('base64');
  const skewed = await page.evaluate(async function (b64png) {
    var img = new Image();
    img.src = 'data:image/png;base64,' + b64png;
    await new Promise(function (res, rej) { img.onload = res; img.onerror = rej; });
    var canvas = document.createElement('canvas');
    var angle = -5.5 * Math.PI / 180;
    var boundsW = Math.abs(img.width * Math.cos(angle)) + Math.abs(img.height * Math.sin(angle));
    var boundsH = Math.abs(img.width * Math.sin(angle)) + Math.abs(img.height * Math.cos(angle));
    canvas.width = Math.ceil(boundsW + 80);
    canvas.height = Math.ceil(boundsH + 80);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#efe8dc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width * 0.52, canvas.height * 0.48);
    ctx.rotate(-5.5 * Math.PI / 180);
    ctx.translate(-img.width / 2, -img.height / 2);
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.82);
  }, b64);
  fs.writeFileSync(jpeg, Buffer.from(skewed.split(',')[1], 'base64'));
  await page.close();
  return { png: png, jpeg: jpeg };
}

async function expectReview(page, file) {
  const input = await page.$('#labFileInput');
  await input.uploadFile(file);
  await page.evaluate(function () {
    document.getElementById('labFileInput').dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(function () {
    var values = Array.prototype.map.call(document.querySelectorAll('#reviewHost input[data-k="value"]'), function (el) { return el.value; });
    return values.indexOf('108') >= 0 && values.indexOf('5.8') >= 0 && values.indexOf('42') >= 0 && values.indexOf('140') >= 0;
  }, { timeout: 90000 });
  const scored = await page.evaluate(function () { return !!document.querySelector('#bwResultsCol .score-card'); });
  if (scored) throw new Error('photo was scored before review');
}

(async function main() {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/usr/local/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });
  const images = await makeImages(browser);
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 390, height: 844 });
  page.on('pageerror', function (err) { console.log('PAGE', err.message); });
  await page.goto('http://127.0.0.1:8765/bl-tools-access.html', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await expectReview(page, images.png);
  console.log('PASS straight PNG extracted into review');
  await page.goto('http://127.0.0.1:8765/bl-tools-access.html', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await expectReview(page, images.jpeg);
  console.log('PASS skewed JPEG extracted into review');
  await browser.close();
})().catch(function (err) {
  console.error('FAIL', err && err.message ? err.message : err);
  process.exit(1);
});
