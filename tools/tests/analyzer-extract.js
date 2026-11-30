/* Browser check: a synthetic Quest-style PDF is read on the page and the value is shown for review before analysis. */
const fs = require('fs');
const puppeteer = require('/tmp/pptr/node_modules/puppeteer-core');

function questPdf() {
  const lines = [
    'QUEST DIAGNOSTICS',
    'Date Collected: 03/15/2026',
    'GLUCOSE 108 H 65-99 mg/dL',
    'HDL CHOLESTEROL 42 >39 mg/dL'
  ];
  const body = lines.map(function (line, i) {
    return 'BT /F1 11 Tf 72 ' + (720 - i * 18) + ' Td (' + line + ') Tj ET';
  }).join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    '4 0 obj << /Length ' + body.length + ' >> stream\n' + body + '\nendstream endobj\n',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach(function (obj) {
    offsets.push(pdf.length);
    pdf += obj;
  });
  const xref = pdf.length;
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer << /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return Buffer.from(pdf);
}

(async function main() {
  const file = '/tmp/quest-synthetic.pdf';
  fs.writeFileSync(file, questPdf());
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/usr/local/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8765/bl-tools-access.html', { waitUntil: 'domcontentloaded', timeout: 20000 });
  const input = await page.$('#labFileInput');
  await input.uploadFile(file);
  await page.evaluate(function () {
    document.getElementById('labFileInput').dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(function () {
    return Array.prototype.some.call(document.querySelectorAll('#reviewHost input[data-k="value"]'), function (el) { return el.value === '108'; });
  }, { timeout: 25000 });
  const auto = await page.evaluate(function () { return !!document.querySelector('#bwResultsCol .score-card'); });
  if (auto) throw new Error('analysis ran before the user confirmed the extracted values');
  console.log('PASS synthetic Quest PDF extracted for review and did not auto-analyze');
  await browser.close();
})().catch(function (err) {
  console.error('FAIL', err && err.message ? err.message : err);
  process.exit(1);
});
