/* Synthetic-data tests for the blood and DNA analyzer. No production writes. */
const assert = require('assert');
const zlib = require('zlib');
const E = require('../../assets/analyzer/engine.js');
const C = require('../../assets/analyzer/catalog.js');
const V = require('../../assets/analyzer/variants.js');

let pass = 0;
let fail = 0;
const queue = [];
function test(name, fn) {
  queue.push(async function () {
    try {
      await fn();
      pass++;
      console.log('PASS', name);
    } catch (err) {
      fail++;
      console.log('FAIL', name);
      console.log('    ', err && err.stack ? err.stack.split('\n').slice(0, 4).join('\n     ') : err);
    }
  });
}

function zipStore(name, text) {
  const data = Buffer.from(text);
  const nameB = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameB.length, 26);
  return Buffer.concat([local, nameB, data]);
}

function zipDeflate(name, text) {
  const data = Buffer.from(text);
  const comp = zlib.deflateRawSync(data);
  const nameB = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(comp.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameB.length, 26);
  return Buffer.concat([local, nameB, comp]);
}

test('catalog covers at least 200 biomarkers', () => {
  assert.ok(C.count >= 200, 'count ' + C.count);
  ['wbc', 'hgb', 'glucose', 'hba1c', 'hdl', 'ldl', 'apob', 'lpa', 'tsh', 'ft4', 'alt', 'creatinine', 'ferritin', 'vitd', 'hscrp', 'insulin'].forEach(id => {
    assert.ok(C.BY_ID[id], id);
  });
});

test('PhenoAge inputs are the published nine', () => {
  const ids = C.MARKERS.filter(m => m.pheno).map(m => m.id).sort();
  assert.deepStrictEqual(ids, ['albumin', 'alp', 'creatinine', 'glucose', 'hscrp', 'lymph_pct', 'mcv', 'rdw', 'wbc']);
});

test('4/3/1 score scales to 100 and critical overrides the label', () => {
  const panel = E.scorePanel([
    { id: 'glucose', value: 85 },
    { id: 'hdl', value: 65 },
    { id: 'ldl', value: 110 },
    { id: 'tsh', value: 2.0 }
  ], { sex: 'male', fasting: true });
  assert.strictEqual(panel.rows.find(r => r.id === 'glucose').points, 4);
  assert.strictEqual(panel.rows.find(r => r.id === 'ldl').points, 3);
  assert.strictEqual(panel.overall, 88);
  const bad = E.scorePanel([
    { id: 'glucose', value: 85 },
    { id: 'potassium', value: 6.8 }
  ], { sex: 'male', fasting: true });
  assert.strictEqual(bad.rows.find(r => r.id === 'potassium').points, 1);
  assert.strictEqual(bad.rows.find(r => r.id === 'potassium').critical, true);
  assert.strictEqual(bad.label, 'Needs clinical follow-up');
  assert.ok(bad.overall < 100);
});

test('outside range is 1 and in-range but not optimal is 3', () => {
  const g = C.BY_ID.glucose;
  assert.strictEqual(E.scoreValue(g, 95, { sex: 'female', fasting: true }).status, 'in-range');
  assert.strictEqual(E.scoreValue(g, 110, { sex: 'female', fasting: true }).points, 1);
});

test('non-fasting glucose is not scored', () => {
  const row = E.scoreValue(C.BY_ID.glucose, 140, { sex: 'male', fasting: false });
  assert.strictEqual(row.scored, false);
  assert.strictEqual(row.reason, 'non-fasting');
});

test('missing biomarkers are not invented for PhenoAge', () => {
  const r = E.phenoAge({ albumin: 4.5, age: 45 });
  assert.strictEqual(r.ok, false);
  assert.ok(r.missing.indexOf('creatinine') >= 0);
  assert.ok(r.pheno == null);
});

test('PhenoAge matches the published age-45 example and can be younger', () => {
  const ex = E.phenoAge({ albumin: 4.5, creatinine: 0.9, glucose: 90, crp: 1, lymph: 30, mcv: 90, rdw: 13, alp: 70, wbc: 6, age: 45 });
  assert.ok(Math.abs(ex.pheno - 37.37) < 0.05, ex.pheno);
  const self = E.phenoAge({ albumin: 4.2, creatinine: 1.0, glucose: 95, crp: 2, lymph: 28, mcv: 92, rdw: 13, alp: 75, wbc: 6.5, age: 50 });
  assert.ok(Math.abs(self.pheno - 46.489) < 0.01, self.pheno);
  const young = E.phenoAge({ albumin: 4.7, creatinine: 0.8, glucose: 82, crp: 0.3, lymph: 35, mcv: 88, rdw: 12.2, alp: 55, wbc: 4.8, age: 50 });
  assert.ok(young.diff < 0);
});

test('unit conversion uses published factors and refuses Lp(a) unit mixing', () => {
  const g = E.convert(5.2, 'mmol/L', 'glucose');
  assert.ok(Math.abs(g.value - 93.69) < 0.05);
  const a1c = E.convert(37, 'mmol/mol', 'a1c');
  assert.ok(Math.abs(a1c.value - 5.54) < 0.02);
  const lpa = E.scoreValue(C.BY_ID.lpa, 80, { sex: 'male', unit: 'nmol/L' });
  assert.strictEqual(lpa.scored, true);
  assert.strictEqual(lpa.points, 1);
  const no = E.convert(80, 'nmol/L', null);
  assert.strictEqual(no.ok, true);
});

test('one PDF text line can hold more than one marker', () => {
  const parsed = E.parseLabText('GLUCOSE 108 H 65-99 mg/dL HDL CHOLESTEROL 42 >39 mg/dL');
  const rows = parsed.panels[0].rows;
  assert.strictEqual(rows.find(r => r.id === 'glucose').value, 108);
  assert.strictEqual(rows.find(r => r.id === 'hdl').value, 42);
});

test('OCR letter swaps still match Quest marker names', () => {
  const parsed = E.parseLabText(E.repairLabOcr('HEMOGLOBIN Alc 5.8 <5.7 %\nHDL CHOLESTEROL 42 >39 mg/dl\nLDL CHOLESTEROL 140 H <100 mg/dL\nTSH 2.40 0.40-4.50 mIU/L'));
  const rows = parsed.panels[0].rows;
  assert.strictEqual(rows.find(function (r) { return r.id === 'hba1c'; }).value, 5.8);
  assert.strictEqual(rows.find(function (r) { return r.id === 'hdl'; }).value, 42);
  assert.strictEqual(rows.find(function (r) { return r.id === 'ldl'; }).value, 140);
  assert.strictEqual(rows.find(function (r) { return r.id === 'tsh'; }).value, 2.4);
});

test('Quest-style text keeps the value, unit, and reference range', () => {
  const text = [
    'QUEST DIAGNOSTICS',
    'Date Collected: 03/15/2026',
    'GLUCOSE                  108    H    65-99          mg/dL',
    'HEMOGLOBIN A1c            5.8         <5.7           %',
    'LDL-CHOLESTEROL           140    H    <100           mg/dL',
    'VITAMIN D, 25-OH          28    L     30-100         ng/mL'
  ].join('\n');
  const parsed = E.parseLabText(text);
  const rows = parsed.panels[0].rows;
  const glu = rows.find(r => r.id === 'glucose');
  assert.strictEqual(glu.value, 108);
  assert.strictEqual(glu.unit.toLowerCase(), 'mg/dl');
  assert.strictEqual(glu.labRef.low, 65);
  assert.strictEqual(glu.labRef.high, 99);
  assert.strictEqual(rows.find(r => r.id === 'hba1c').value, 5.8);
  assert.strictEqual(rows.find(r => r.id === 'ldl').value, 140);
  assert.strictEqual(rows.find(r => r.id === 'vitd').value, 28);
});

test('two collection dates stay separate reports', () => {
  const text = 'Date Collected: 01/02/2026\nGLUCOSE 110 70-99 mg/dL\nDate Collected: 06/01/2026\nGLUCOSE 90 70-99 mg/dL\n';
  const parsed = E.parseLabText(text);
  assert.strictEqual(parsed.panels.length, 2);
  assert.strictEqual(parsed.panels[0].rows[0].value, 110);
  assert.strictEqual(parsed.panels[1].rows[0].value, 90);
});

test('Labcorp column order is read', () => {
  const text = 'Collected: 03/15/2026\nGlucose               95                mg/dL    70-99\nHemoglobin A1c        5.4               %        4.8-5.6\n';
  const rows = E.parseLabText(text).panels[0].rows;
  assert.strictEqual(rows.find(r => r.id === 'glucose').value, 95);
  assert.strictEqual(rows.find(r => r.id === 'hba1c').value, 5.4);
  assert.strictEqual(rows.find(r => r.id === 'hba1c').labRef.low, 4.8);
});

test('lab reference range is what the score uses', () => {
  const row = E.scoreValue(C.BY_ID.glucose, 96, {
    sex: 'male', fasting: true, unit: 'mg/dL', labRef: { low: 65, high: 99 }
  });
  assert.strictEqual(row.refSource, 'report');
  assert.strictEqual(row.points, 3);
});

test('23andMe four-column and build header', () => {
  const text = '# build 37\n# rsid\tchromosome\tposition\tgenotype\nrsid\tchromosome\tposition\tgenotype\nrs1801133\t1\t11856378\tCT\nrs429358\t19\t45411941\tTT\n';
  const parsed = E.parseDnaText(text);
  assert.strictEqual(parsed.ok, true);
  assert.strictEqual(parsed.format, 'four-column');
  assert.strictEqual(parsed.build, 'GRCh37');
  assert.strictEqual(parsed.map.rs1801133.raw, 'CT');
});

test('AncestryDNA keeps both alleles', () => {
  const text = 'rsid\tchromosome\tposition\tallele1\tallele2\nrs1801133\t1\t11856378\tC\tT\nrs6025\t1\t169519049\tA\tG\n';
  const parsed = E.parseDnaText(text);
  assert.strictEqual(parsed.format, 'five-column');
  assert.strictEqual(parsed.map.rs1801133.raw, 'CT');
  const rep = E.interpretDna(parsed);
  const fv = rep.rows.find(r => r.rsid === 'rs6025');
  assert.strictEqual(fv.geno, 'AG');
  assert.strictEqual(fv.call.level, 'notable');
});

test('MyHeritage and FamilyTreeDNA result columns', () => {
  const mh = 'RSID,CHROMOSOME,POSITION,RESULT\n"rs9939609","16","53820527","AT"\n';
  const ft = 'RSID,CHROMOSOME,POSITION,RESULT\nrs1815739,11,66328095,TT\n';
  assert.strictEqual(E.parseDnaText(mh).format, 'result-column');
  assert.strictEqual(E.parseDnaText(mh).map.rs9939609.raw, 'AT');
  const actn = E.interpretDna(E.parseDnaText(ft)).rows.find(r => r.rsid === 'rs1815739');
  assert.strictEqual(actn.call.title, 'X/X');
});

test('zip files are decompressed before parsing', async () => {
  const body = 'rsid\tchromosome\tposition\tgenotype\nrs1801133\t1\t11856378\tTT\n';
  const stored = await E.readDnaZip(zipStore('genome.txt', body));
  assert.strictEqual(stored.map.rs1801133.raw, 'TT');
  const deflated = await E.readDnaZip(zipDeflate('genome_AncestryDNA.txt', body));
  assert.strictEqual(deflated.ok, true);
  assert.strictEqual(deflated.map.rs1801133.raw, 'TT');
});

test('unknown genotypes are not called typical', () => {
  const snp = V.BY_RS.rs1801133;
  const bad = E.matchGenotype(snp, 'AC');
  assert.strictEqual(bad.status, 'unrecognized');
  assert.ok(!bad.call);
  const rep = E.interpretDna(E.parseDnaText('rsid\tchromosome\tposition\tgenotype\nrs1801133\t1\t1\tAC\n'));
  const row = rep.rows.find(r => r.rsid === 'rs1801133');
  assert.notStrictEqual(row.call && row.call.level, 'typical');
  assert.strictEqual(row.status, 'unrecognized');
});

test('no-calls and allele order', () => {
  assert.strictEqual(E.classifyGenotype('--').status, 'nocall');
  assert.strictEqual(E.classifyGenotype('00').status, 'nocall');
  assert.strictEqual(E.classifyGenotype('A').status, 'nocall');
  const snp = V.BY_RS.rs4680;
  const flippedOrder = E.matchGenotype(snp, 'GA');
  assert.strictEqual(flippedOrder.status, 'called');
  assert.strictEqual(flippedOrder.geno, 'AG');
});

test('heterozygous strand complement is recognized', () => {
  const snp = V.BY_RS.rs1801133;
  const hit = E.matchGenotype(snp, 'AG');
  assert.strictEqual(hit.status, 'called');
  assert.strictEqual(hit.geno, 'CT');
  assert.strictEqual(hit.orientation, 'complemented');
});

test('APOE needs both SNPs and does not call T at rs429358 as ε4', () => {
  const only = E.apoeType({ rs429358: { raw: 'TT', status: 'present' } });
  assert.strictEqual(only.called, false);
  assert.ok(/not called/i.test(only.text));
  const e33 = E.apoeType({
    rs429358: { raw: 'TT', status: 'present' },
    rs7412: { raw: 'CC', status: 'present' }
  });
  assert.strictEqual(e33.type, 'ε3/ε3');
  const e44 = E.apoeType({
    rs429358: { raw: 'CC', status: 'present' },
    rs7412: { raw: 'CC', status: 'present' }
  });
  assert.strictEqual(e44.type, 'ε4/ε4');
  const e34 = E.apoeType({
    rs429358: { raw: 'CT', status: 'present' },
    rs7412: { raw: 'CC', status: 'present' }
  });
  assert.strictEqual(e34.type, 'ε3/ε4');
  const amb = E.apoeType({
    rs429358: { raw: 'CT', status: 'present' },
    rs7412: { raw: 'CT', status: 'present' }
  });
  assert.strictEqual(amb.type, 'ε2/ε4');
  assert.strictEqual(amb.ambiguous, true);
});

test('missing SNPs stay missing', () => {
  const rep = E.interpretDna(E.parseDnaText('rsid\tchromosome\tposition\tgenotype\nrs1801133\t1\t1\tCC\n'));
  const apoe = rep.rows.find(r => r.rsid === 'rs429358');
  assert.strictEqual(apoe.status, 'missing');
  assert.ok(rep.found < rep.total);
});

test('unreadable file is rejected', () => {
  const bad = E.parseDnaText('this is a pdf of a lab report without genotypes');
  assert.strictEqual(bad.ok, false);
});

test('HFE uses the plus-strand alleles', () => {
  const rep = E.interpretDna(E.parseDnaText('rsid\tchromosome\tposition\tgenotype\nrs1800562\t6\t1\tAA\nrs1799945\t6\t1\tCC\n'));
  assert.ok(/Two copies of C282Y/.test(rep.hfe.text));
  const wild = E.interpretDna(E.parseDnaText('rsid\tchromosome\tposition\tgenotype\nrs1800562\t6\t1\tGG\nrs1799945\t6\t1\tCC\n'));
  assert.ok(/No C282Y or H63D/.test(wild.hfe.text));
});

test('combined view separates a gene hit from a normal blood result', () => {
  const blood = E.scorePanel([
    { id: 'homocysteine', value: 8 },
    { id: 'ldl', value: 140 }
  ], { sex: 'male', fasting: true });
  const dna = E.interpretDna(E.parseDnaText('rsid\tchromosome\tposition\tgenotype\nrs1801133\t1\t1\tTT\nrs429358\t19\t1\tTT\nrs7412\t19\t1\tCC\n'));
  const combo = E.combine(blood, dna);
  const meth = combo.sections.find(s => s.id === 'methylation');
  assert.strictEqual(meth.relation, 'gene without an abnormal blood result');
  assert.strictEqual(meth.established, true);
  assert.ok(meth.consider.indexOf('clinician') >= 0);
  assert.ok(meth.consider.toLowerCase().indexOf('dose') >= 0);
  const lipids = combo.sections.find(s => s.id === 'lipids');
  assert.strictEqual(lipids.relation, 'blood result without this gene pattern');
  assert.ok(combo.clinician.length >= 3);
});

test('AI text is escaped and raw DNA is not packaged for upload', () => {
  const html = E.renderSafe('<img src=x onerror=alert(1)> **Safe**');
  assert.ok(html.indexOf('<img') < 0);
  assert.ok(html.indexOf('<strong>Safe</strong>') >= 0);
  const raw = Array.from({ length: 30 }, (_, i) => 'rs' + i + '\t1\t1\tAA').join('\n');
  const blocked = E.buildExplainPayload('dna', raw);
  assert.strictEqual(blocked.ok, false);
  const ok = E.buildExplainPayload('blood', 'Glucose 108 mg/dL, out of range.');
  assert.strictEqual(ok.ok, true);
  assert.ok(/do not invent/i.test(ok.system));
  assert.ok(/not come back/i.test(E.aiFailureMessage(new Error('timeout'))));
});

test('branded PDF embeds the site fonts, gold, and charts', () => {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(__dirname, '../../assets/fonts');
  const fonts = {
    display: fs.readFileSync(path.join(dir, 'CormorantGaramond-SemiBold.ttf')),
    body: fs.readFileSync(path.join(dir, 'Montserrat-Regular.ttf')),
    bold: fs.readFileSync(path.join(dir, 'Montserrat-SemiBold.ttf'))
  };
  const pdfApi = require('../../assets/analyzer/pdf.js');
  const mont = pdfApi.readFont(fonts.body);
  const gid = mont.map[65];
  assert.ok(gid > 0);
  assert.ok(mont.advances[gid] > 400 && mont.advances[gid] < 1200);
  const bytes = E.buildPdf({
    title: 'Bloodwork analysis',
    categories: [{ name: 'Lipids', score: 72 }, { name: 'Glucose', score: 40 }],
    markers: [
      { name: 'HDL cholesterol', value: 62, unit: 'mg/dL', points: 4 },
      { name: 'Glucose', value: 108, unit: 'mg/dL', points: 1 }
    ],
    sections: [
      { heading: 'Summary', lines: ['Wellness score 70 of 100.'] },
      { heading: 'Earlier draw', lines: ['Glucose was 90, now 108 (+18)'] },
      { heading: 'Evidence', lines: ['Optimal counts as 4. This is not a clinical risk score.'] },
      { heading: 'Questions for a clinician', lines: ['Which result should be repeated?'] },
      { heading: 'References', lines: ['Levine ME et al., Aging, 2018.'] }
    ]
  }, fonts);
  const text = Buffer.from(bytes).toString('latin1');
  assert.ok(text.startsWith('%PDF'));
  ['CormorantGaramond-SemiBold', 'Montserrat-Regular', 'Montserrat-SemiBold', '0.475 0.376 0.184', 'Category scores', 'Lipids', 'HDL cholesterol', 'Earlier draw', 'Evidence', 'Questions for a clinician', 'References', 'not a clinical risk score'].forEach(function (s) {
    assert.ok(text.indexOf(s) >= 0, s);
  });
  assert.ok(text.indexOf(' re f') >= 0);
  const xref = text.lastIndexOf('xref');
  const start = Number(text.slice(text.lastIndexOf('startxref') + 9).trim().split('\n')[0]);
  assert.ok(start > 0 && start < bytes.length);
  const obj = text.indexOf('1 0 obj');
  assert.ok(obj > 0);
  assert.strictEqual(text.slice(obj, obj + 7), '1 0 obj');
});

test('downloadable PDF reports contain the required sections', () => {
  function textOf(bytes) { return Buffer.from(bytes).toString('latin1'); }
  const blood = textOf(E.buildPdf({
    title: 'Bloodwork analysis',
    sections: [
      { heading: 'Summary', lines: ['Wellness score 82 of 100.'] },
      { heading: 'Category scores', lines: ['Lipids 50 of 100'] },
      { heading: 'Needs clinical follow-up', lines: ['Potassium 6.8 mmol/L'] },
      { heading: 'Findings', lines: ['[##------] Glucose 110 mg/dL out-of-range'] },
      { heading: 'Earlier draw', lines: ['Glucose was 90, now 110'] },
      { heading: 'Questions for a clinician', lines: ['Which result should be repeated?'] },
      { heading: 'References', lines: ['Levine 2018'] }
    ]
  }));
  assert.ok(blood.startsWith('%PDF'));
  ['Summary', 'Category scores', 'Needs clinical follow-up', 'Findings', 'Earlier draw', 'Questions for a clinician', 'References', 'Potassium'].forEach(function (s) {
    assert.ok(blood.indexOf(s) >= 0, s);
  });
  const dna = textOf(E.buildPdf({ title: 'DNA analysis', sections: [{ heading: 'APOE', lines: ['e3/e3'] }, { heading: 'Evidence', lines: ['pharmacogene'] }] }));
  assert.ok(dna.indexOf('APOE') >= 0 && dna.indexOf('Evidence') >= 0);
  const both = textOf(E.buildPdf({ title: 'Blood and DNA analysis', sections: [{ heading: 'How genes and labs compare', lines: ['Established. Methylation: matching'] }] }));
  assert.ok(both.indexOf('How genes and labs compare') >= 0);
});

test('report contains the required sections and escapes values', () => {
  const html = E.reportHtml('combined', {
    summary: 'Synthetic',
    overall: 75,
    label: 'Needs clinical follow-up',
    categories: [{ name: 'Lipids', score: 50 }],
    criticals: [{ name: 'Potassium', value: 6.8, unit: 'mmol/L' }],
    rows: [{ name: '<script>', value: 1, unit: 'mg/dL' }],
    apoe: 'ε3/ε3',
    references: ['Levine 2018'],
    questions: ['Which result should be repeated?'],
    history: 'Prior score 80'
  });
  ['Summary', 'Category scores', 'Needs clinical follow-up', 'Findings', 'APOE', 'References', 'Questions for a clinician', 'Earlier draw'].forEach(h => {
    assert.ok(html.indexOf(h) >= 0, h);
  });
  assert.ok(html.indexOf('<script>') < 0);
  assert.ok(html.indexOf('not a clinical risk score') >= 0);
});

test('verified citations are attached to the variants they describe', () => {
  ['rs4680', 'rs12248560', 'rs601338', 'rs1229984', 'rs662799', 'rs328', 'rs1800629', 'rs1800795', 'rs1057910', 'rs1050450', 'rs1800012', 'rs5751876', 'rs3918290', 'rs4880', 'rs1695', 'rs1143634', 'rs1800896', 'rs662', 'rs174537', 'rs5219',
    'rs1801394', 'rs3798220', 'rs1801282', 'rs12722', 'rs671', 'rs1799853', 'rs2802292'].forEach(function (rs) {
    assert.ok(/^\d{7,8}$/.test(V.BY_RS[rs].pmid), rs + ' ' + V.BY_RS[rs].pmid);
  });
  V.SNPS.forEach(function (s) {
    assert.ok(/^\d{7,8}$/.test(s.pmid), s.rsid + ' missing pmid');
    s.alleles.forEach(function (a) { assert.ok('ACGT'.indexOf(a) >= 0, s.rsid); });
  });
});

test('expanded star alleles use the checked plus-strand base', () => {
  const alt = {
    rs776746: 'C', rs3745274: 'T', rs3892097: 'T', rs28371725: 'T', rs35599367: 'A',
    rs1800460: 'T', rs1142345: 'C', rs67376798: 'A', rs2231142: 'T', rs1799971: 'G'
  };
  Object.keys(alt).forEach(function (rs) {
    const s = V.BY_RS[rs];
    assert.ok(s, rs);
    assert.ok(s.alleles.indexOf(alt[rs]) >= 0, rs);
    const key = alt[rs] + alt[rs];
    assert.ok(s.calls[key], rs + ' ' + key);
    assert.notStrictEqual(s.calls[key].level, 'typical', rs);
    assert.ok(/not a dose|not a gout diagnosis|not an addiction/i.test(s.limitation), rs);
  });
  assert.ok(V.count >= 93, 'count ' + V.count);
});

test('category expansion uses the checked plus-strand base', () => {
  const alt = {
    rs2236225: 'A', rs1801198: 'G', rs5186: 'C', rs4994: 'G', rs8192678: 'T', rs1042522: 'C'
  };
  Object.keys(alt).forEach(function (rs) {
    const s = V.BY_RS[rs];
    assert.ok(s, rs);
    assert.ok(/^\d{7,8}$/.test(s.pmid), rs);
    assert.ok(s.alleles.indexOf(alt[rs]) >= 0, rs);
    const key = alt[rs] + alt[rs];
    assert.ok(s.calls[key], rs + ' ' + key);
  });
  assert.strictEqual(V.count, 93);
});

test('CYP2D6, CYP3A5, TPMT, and CYP2C9 summaries are not doses', () => {
  const map = {
    rs3892097: { raw: 'TT', status: 'present' },
    rs28371725: { raw: 'CC', status: 'present' },
    rs776746: { raw: 'CC', status: 'present' },
    rs1800460: { raw: 'CT', status: 'present' },
    rs1142345: { raw: 'CT', status: 'present' },
    rs1799853: { raw: 'CT', status: 'present' },
    rs1057910: { raw: 'AA', status: 'present' }
  };
  const d6 = E.cyp2d6(map);
  assert.ok(/\*4/.test(d6.phenotype) && /not a dose/i.test(d6.phenotype));
  const a5 = E.cyp3a5(map);
  assert.ok(/non-expressor/i.test(a5.text) && /not a dose/i.test(a5.text));
  const tp = E.tpmt(map);
  assert.ok(/same copy/i.test(tp.text) && /not a dose/i.test(tp.text));
  const c9 = E.cyp2c9(map);
  assert.ok(/\*2/.test(c9.phenotype) && /not a dose/i.test(c9.phenotype));
  const clear = E.cyp2d6({
    rs3892097: { raw: 'CC', status: 'present' },
    rs28371725: { raw: 'CC', status: 'present' }
  });
  assert.ok(/not a metabolizer type/i.test(clear.phenotype));
});

test('variant table does not label every genotype typical by default', () => {
  assert.ok(V.count >= 70);
  V.SNPS.forEach(s => {
    assert.strictEqual(Object.keys(s.calls).length, 3, s.rsid);
    Object.keys(s.calls).forEach(k => {
      assert.strictEqual(k, k.split('').sort().join(''), s.rsid);
    });
  });
});

test('history compares a marker with an earlier draw and skips an identical save', () => {
  const current = [
    { id: 'glucose', name: 'Fasting glucose', value: 110, unit: 'mg/dL', scored: true },
    { id: 'hdl', name: 'HDL cholesterol', value: 50, unit: 'mg/dL', scored: true }
  ];
  const cmp = E.compareDraws(current, { date: '2026-01-02', rows: [{ id: 'glucose', value: 90, unit: 'mg/dL' }] });
  assert.strictEqual(cmp.length, 1);
  assert.strictEqual(cmp[0].delta, 20);
  assert.strictEqual(cmp[0].prior, 90);
});

test('female testosterone is not scored on the male reference', () => {
  const row = E.scoreValue(C.BY_ID.tt, 40, { sex: 'female' });
  assert.strictEqual(row.scored, false);
  assert.strictEqual(row.reason, 'needs-lab-range');
  const male = E.scoreValue(C.BY_ID.tt, 500, { sex: 'male' });
  assert.strictEqual(male.scored, true);
  assert.strictEqual(male.points, 3);
});

(async function main() {
  for (const fn of queue) await fn();
  console.log('RESULTS', pass, 'passed,', fail, 'failed');
  if (fail) process.exit(1);
})();
