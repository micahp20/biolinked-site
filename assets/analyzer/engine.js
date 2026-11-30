/* Deterministic blood and DNA engine.
   Scoring, unit conversion, PhenoAge, file parsing, and genotype matching
   live here. Nothing in this file calls a model or invents a missing result. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BLEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function catalog() {
    if (root.BLCatalog) return root.BLCatalog;
    return require('./catalog.js');
  }
  function variants() {
    if (root.BLVariants) return root.BLVariants;
    return require('./variants.js');
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Bold markers we add ourselves, after the text has been escaped. */
  function renderSafe(text) {
    var esc = escapeHtml(text);
    return esc
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }

  function normUnit(u) {
    return String(u || '').toLowerCase()
      .replace(/µ/g, 'u').replace(/μ/g, 'u')
      .replace(/\s+/g, '')
      .replace(/μ/g, 'u')
      .replace('iu/ml', 'miu/ml')
      .replace('uiu/ml', 'uiu/ml');
  }

  /* Multiply a value in `from` to get the marker's canonical unit. */
  var CONV = {
    glucose: { 'mg/dl': 1, 'mmol/l': 18.0182 },
    cholesterol: { 'mg/dl': 1, 'mmol/l': 38.67 },
    triglyceride: { 'mg/dl': 1, 'mmol/l': 88.57 },
    creatinine: { 'mg/dl': 1, 'umol/l': 1 / 88.4, 'µmol/l': 1 / 88.4 },
    bili: { 'mg/dl': 1, 'umol/l': 1 / 17.104 },
    bun: { 'mg/dl': 1, 'mmol/l': 2.801 },
    uric: { 'mg/dl': 1, 'umol/l': 1 / 59.48 },
    calcium: { 'mg/dl': 1, 'mmol/l': 4.008 },
    albumin: { 'g/dl': 1, 'g/l': 0.1 },
    protein: { 'g/dl': 1, 'g/l': 0.1 },
    hemoglobin: { 'g/dl': 1, 'g/l': 0.1, 'mmol/l': 1.611 },
    a1c: { '%': 1, 'mmol/mol': null },
    testosterone: { 'ng/dl': 1, 'nmol/l': 28.84, 'ng/ml': 100 },
    estradiol: { 'pg/ml': 1, 'pmol/l': 1 / 3.671 },
    vitd: { 'ng/ml': 1, 'nmol/l': 1 / 2.496 },
    b12: { 'pg/ml': 1, 'pmol/l': 1 / 0.7378, 'ng/l': 1 },
    insulin: { 'uiu/ml': 1, 'miu/l': 1, 'pmol/l': 1 / 6.945 },
    crp: { 'mg/l': 1, 'mg/dl': 10 },
    iron: { 'ug/dl': 1, 'umol/l': 5.587 },
    magnesium: { 'mg/dl': 1, 'mmol/l': 2.43 },
    folate: { 'ng/ml': 1, 'nmol/l': 1 / 2.266 }
  };

  function canonicalUnitKey(unit) {
    var u = normUnit(unit);
    if (u === '%' || u === 'percent') return '%';
    return u;
  }

  function convert(value, fromUnit, family) {
    if (value == null || !isFinite(value)) return { ok: false, reason: 'no value' };
    if (!family || !CONV[family]) return { ok: true, value: value, factor: 1, same: true };
    var key = canonicalUnitKey(fromUnit);
    var table = CONV[family];
    if (family === 'a1c' && key === 'mmol/mol') {
      return { ok: true, value: (value / 10.929) + 2.15, factor: null, from: key };
    }
    if (table[key] == null) return { ok: false, reason: 'unit not converted', unit: fromUnit };
    return { ok: true, value: value * table[key], factor: table[key], from: key };
  }

  function sexKey(sex) {
    var s = String(sex || '').toLowerCase();
    if (s.indexOf('f') === 0) return 'female';
    return 'male';
  }

  function rangeFor(marker, sex) {
    var r = marker.ranges[sexKey(sex)] || marker.ranges.male;
    return r;
  }

  function inBand(value, low, high) {
    if (low != null && value < low) return false;
    if (high != null && value > high) return false;
    if (low == null && high == null) return null;
    return true;
  }

  /* 4 optimal, 3 inside the reference range, 1 outside. Average / 4 * 100. */
  function scoreValue(marker, rawValue, ctx) {
    ctx = ctx || {};
    var sex = sexKey(ctx.sex);
    var catRange = rangeFor(marker, sex);
    var lab = ctx.labRef || null;
    var fasting = ctx.fasting;
    if (marker.fasting && fasting === false) {
      return {
        id: marker.id, name: marker.name, scored: false, reason: 'non-fasting',
        value: rawValue, unit: marker.unit, points: null,
        note: 'This draw was marked not fasting, so ' + marker.name + ' is shown and not scored.'
      };
    }
    var conv = convert(rawValue, ctx.unit || marker.unit, marker.family);
    if (!conv.ok) {
      return {
        id: marker.id, name: marker.name, scored: false, reason: 'unit',
        value: rawValue, unit: ctx.unit || marker.unit, points: null,
        note: 'The unit ' + (ctx.unit || '') + ' was not converted, so this result was not scored.'
      };
    }
    var value = conv.value;
    var useLab = lab && (lab.low != null || lab.high != null);
    var refLow, refHigh, refSource;
    if (useLab) {
      var lo = lab.low == null ? null : convert(lab.low, ctx.unit || marker.unit, marker.family);
      var hi = lab.high == null ? null : convert(lab.high, ctx.unit || marker.unit, marker.family);
      refLow = lo && lo.ok ? lo.value : null;
      refHigh = hi && hi.ok ? hi.value : null;
      refSource = 'report';
    } else if (marker.unitSpecific && ctx.unit) {
      var table = catalog().UNIT_REFS[marker.family] || catalog().UNIT_REFS[marker.id];
      var key = canonicalUnitKey(ctx.unit);
      var spec = table && table[key];
      if (!spec) {
        return {
          id: marker.id, name: marker.name, scored: false, reason: 'unit-specific',
          value: rawValue, unit: ctx.unit, points: null,
          note: marker.name + ' is scored only in mg/dL or nmol/L, and those units are not converted into each other.'
        };
      }
      refLow = spec.refLow == null ? null : spec.refLow;
      refHigh = spec.refHigh == null ? null : spec.refHigh;
      refSource = 'unit-specific';
      value = rawValue;
    } else if (catRange.labOnly || marker.labOnly) {
      return {
        id: marker.id, name: marker.name, scored: false, reason: 'needs-lab-range',
        value: value, unit: marker.unit, points: null,
        note: marker.name + ' depends on the assay. It is scored only against the reference range printed on the report.'
      };
    } else {
      refLow = catRange.refLow;
      refHigh = catRange.refHigh;
      refSource = 'catalog';
    }
    if (refLow == null && refHigh == null && !marker.unitSpecific) {
      return {
        id: marker.id, name: marker.name, scored: false, reason: 'no-range',
        value: value, unit: marker.unit, points: null,
        note: 'No reference range was available, so this result was not scored.'
      };
    }
    var inside = inBand(value, refLow, refHigh);
    var optLow = catRange.optLow;
    var optHigh = catRange.optHigh;
    var optimal = false;
    if (optLow != null || optHigh != null) {
      var inOpt = inBand(value, optLow, optHigh);
      optimal = inOpt === true && inside !== false;
    }
    var points = optimal ? 4 : (inside ? 3 : 1);
    var status = optimal ? 'optimal' : (inside ? 'in-range' : 'out-of-range');
    var critical = false;
    if (catRange.critLow != null && value < catRange.critLow) critical = true;
    if (catRange.critHigh != null && value > catRange.critHigh) critical = true;
    if (ctx.alertAboveRef && useLab && inside === false) critical = true;
    return {
      id: marker.id, name: marker.name, cat: marker.cat, scored: true,
      value: value, displayValue: rawValue, unit: marker.unit, inputUnit: ctx.unit || marker.unit,
      points: points, status: status, critical: critical,
      refLow: refLow, refHigh: refHigh, refSource: refSource,
      optLow: optLow, optHigh: optHigh,
      what: marker.what
    };
  }

  function scorePanel(entries, ctx) {
    ctx = ctx || {};
    var byId = catalog().BY_ID;
    var rows = [];
    entries.forEach(function (e) {
      var marker = byId[e.id];
      if (!marker || e.value == null || e.value === '' || !isFinite(Number(e.value))) return;
      rows.push(scoreValue(marker, Number(e.value), {
        sex: ctx.sex, fasting: ctx.fasting, unit: e.unit, labRef: e.labRef,
        alertAboveRef: marker.id === 'trop'
      }));
    });
    var scored = rows.filter(function (r) { return r.scored; });
    var sum = 0;
    scored.forEach(function (r) { sum += r.points; });
    var overall = scored.length ? Math.round((sum / scored.length) / 4 * 100) : null;
    var criticals = rows.filter(function (r) { return r.critical; });
    var label = 'Not scored';
    if (overall != null) {
      if (criticals.length) label = 'Needs clinical follow-up';
      else if (overall >= 85) label = 'Excellent';
      else if (overall >= 70) label = 'Good';
      else if (overall >= 55) label = 'Fair';
      else label = 'Needs attention';
    }
    var cats = {};
    catalog().CATEGORIES.forEach(function (c) { cats[c[0]] = { id: c[0], name: c[1], rows: [], sum: 0, n: 0 }; });
    scored.forEach(function (r) {
      var bucket = cats[r.cat];
      if (!bucket) return;
      bucket.rows.push(r);
      bucket.sum += r.points;
      bucket.n += 1;
    });
    var categories = Object.keys(cats).map(function (k) {
      var c = cats[k];
      return {
        id: c.id, name: c.name, n: c.n,
        score: c.n ? Math.round((c.sum / c.n) / 4 * 100) : null
      };
    }).filter(function (c) { return c.n > 0; });
    return {
      rows: rows,
      scoredCount: scored.length,
      overall: overall,
      label: label,
      criticals: criticals,
      categories: categories,
      disclaimer: 'This is a custom wellness score: optimal is 4 points, inside the reference range is 3, and outside it is 1. The average is scaled to 100. It is not a validated clinical risk score.'
    };
  }

  /* Levine 2018 PhenoAge. US inputs. CRP is mg/L and is divided by 10 to mg/dL.
     Published check: age 45, albumin 4.5, creatinine 0.9, glucose 90, CRP 1,
     lymphocytes 30, MCV 90, RDW 13, ALP 70, WBC 6 → 37.4 years. */
  function phenoAge(input) {
    var keys = ['albumin', 'creatinine', 'glucose', 'crp', 'lymph', 'mcv', 'rdw', 'alp', 'wbc', 'age'];
    var missing = keys.filter(function (k) {
      return input == null || input[k] == null || !isFinite(input[k]);
    });
    if (input && isFinite(input.crp) && input.crp <= 0) missing.push('crp');
    if (missing.length) {
      return { ok: false, missing: missing.filter(function (v, i, a) { return a.indexOf(v) === i; }) };
    }
    var xb = -19.907
      - 0.0336 * (input.albumin * 10)
      + 0.0095 * (input.creatinine * 88.4)
      + 0.1953 * (input.glucose / 18.016)
      + 0.0954 * Math.log(input.crp / 10)
      - 0.0120 * input.lymph
      + 0.0268 * input.mcv
      + 0.3306 * input.rdw
      + 0.00188 * input.alp
      + 0.0554 * input.wbc
      + 0.0804 * input.age;
    var mort = 1 - Math.exp(-1.51714 * Math.exp(xb) / 0.0076927);
    var age = 141.50225 + Math.log(-0.00553 * Math.log(1 - mort)) / 0.090165;
    if (!isFinite(age)) return { ok: false, missing: ['calculation'] };
    return {
      ok: true,
      pheno: age,
      diff: age - input.age,
      mortality: mort,
      source: 'Levine ME et al., Aging 2018. Nine biomarkers plus age. Not a diagnosis.'
    };
  }

  function phenoFromRows(rows, age) {
    var need = {
      albumin: 'albumin', creatinine: 'creatinine', glucose: 'glucose', hscrp: 'crp',
      lymph_pct: 'lymph', mcv: 'mcv', rdw: 'rdw', alp: 'alp', wbc: 'wbc'
    };
    var input = { age: age };
    rows.forEach(function (r) {
      if (need[r.id] && r.value != null && isFinite(r.value)) input[need[r.id]] = r.value;
    });
    return phenoAge(input);
  }

  function homaIr(glucoseMg, insulinUu) {
    if (!isFinite(glucoseMg) || !isFinite(insulinUu)) return null;
    return (glucoseMg * insulinUu) / 405;
  }

  /* ---------- lab text ---------- */

  function normLine(line) {
    return String(line || '').toLowerCase()
      .replace(/(\d)\s*[‐‑–—-]\s*(\d)/g, '$1-$2')
      .replace(/[‐‑–—]/g, ' ')
      .replace(/-(?!\d)/g, ' ')
      .replace(/[,:()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var SHORT_ALIAS = { inr: 1, tsh: 1, alt: 1, ast: 1, ggt: 1, ck: 1, ldh: 1, bun: 1, psa: 1, crp: 1, rdw: 1, mcv: 1, mch: 1, plt: 1, wbc: 1, rbc: 1, hgb: 1, hct: 1 };

  function findMarkers(line) {
    var lower = normLine(line);
    var hits = [];
    catalog().MARKERS.forEach(function (m) {
      m.aliases.forEach(function (a) {
        var alias = normLine(a);
        if (alias.length < 3 && !SHORT_ALIAS[alias]) return;
        var re = new RegExp('(^|[^a-z0-9])' + alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[^a-z0-9]|$)', 'ig');
        var match;
        while ((match = re.exec(lower))) {
          hits.push({ marker: m, alias: alias, index: match.index + match[1].length, line: lower });
          if (match.index === re.lastIndex) re.lastIndex++;
        }
      });
    });
    hits.sort(function (a, b) { return a.index - b.index || b.alias.length - a.alias.length; });
    var kept = [];
    hits.forEach(function (h) {
      var last = kept[kept.length - 1];
      if (last && h.index < last.index + last.alias.length) return;
      kept.push(h);
    });
    return kept;
  }

  function parseRangeToken(text) {
    var between = text.match(/(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)/);
    if (between) return { low: Number(between[1]), high: Number(between[2]), raw: between[0] };
    var lt = text.match(/[<≤]=?\s*(\d+(?:\.\d+)?)/);
    if (lt) return { low: null, high: Number(lt[1]), raw: lt[0] };
    var gt = text.match(/[>≥]=?\s*(\d+(?:\.\d+)?)/);
    if (gt) return { low: Number(gt[1]), high: null, raw: gt[0] };
    return null;
  }

  function repairLabOcr(text) {
    return String(text || '')
      .replace(/hemoglobin\s+a[l1|]c/gi, 'HEMOGLOBIN A1c')
      .replace(/\bgluc[o0]se\b/gi, 'GLUCOSE')
      .replace(/\bhd[l1]\s+cholesterol\b/gi, 'HDL CHOLESTEROL')
      .replace(/\bld[l1]\s*-?\s*cholesterol\b/gi, 'LDL-CHOLESTEROL')
      .replace(/\bts[h5]\b/gi, 'TSH')
      .replace(/\bmg\s*\/\s*d[l1|]\b/gi, 'mg/dL');
  }

  function parseLabText(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var panels = [{ date: null, rows: [] }];
    var seen = {};
    lines.forEach(function (line) {
      var date = line.match(/(?:collected|collection|draw|drawn|specimen)[:\s]+(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
      if (date) {
        if (panels[panels.length - 1].rows.length) panels.push({ date: date[1], rows: [] });
        else panels[panels.length - 1].date = date[1];
      }
      var found = findMarkers(line);
      found.forEach(function (hit, idx) {
        var marker = hit.marker;
        var end = found[idx + 1] ? found[idx + 1].index : hit.line.length;
        var rest = hit.line.slice(hit.index + hit.alias.length, end);
        rest = rest.replace(/\b25\s*oh\b/g, ' ').replace(/\ba1c\b/g, ' ').replace(/\bhs\b/g, ' ');
        var range = parseRangeToken(rest);
        var restForValue = range ? rest.replace(range.raw, ' ') : rest;
        var unitMatch = rest.match(/\b(mg\/dl|mg\/l|g\/dl|g\/l|mmol\/l|umol\/l|nmol\/l|ng\/ml|ng\/dl|pg\/ml|ug\/dl|miu\/l|uiu\/ml|%|u\/l|fl|pg|sec|ratio|ng\/l)\b/i);
        var nums = restForValue.match(/\d+(?:\.\d+)?/g) || [];
        if (!nums.length) return;
        var value = Number(nums[0]);
        if (!isFinite(value)) return;
        var key = (panels.length - 1) + ':' + marker.id;
        if (seen[key]) return;
        seen[key] = true;
        panels[panels.length - 1].rows.push({
          id: marker.id,
          name: marker.name,
          value: value,
          unit: unitMatch ? unitMatch[1] : marker.unit,
          labRef: range ? { low: range.low, high: range.high, raw: range.raw } : null,
          sourceLine: line.trim()
        });
      });
    });
    panels = panels.filter(function (p) { return p.rows.length; });
    return { panels: panels, markerCount: panels.reduce(function (n, p) { return n + p.rows.length; }, 0) };
  }

  /* ---------- DNA ---------- */

  var COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };

  function sortAlleles(a, b) {
    return [a, b].sort().join('');
  }

  function classifyGenotype(raw) {
    var g = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!g || g === '--' || g === '00' || g === '0' || g === 'NC' || g === 'N/A' || g === 'NOCALL' || g === '..') {
      return { status: 'nocall', raw: g };
    }
    if (g.indexOf('/') >= 0) {
      var bits = g.split('/');
      if (bits.length === 2 && bits[0] && bits[1]) g = bits[0] + bits[1];
    }
    if (g.length === 1) return { status: 'nocall', raw: g, note: 'A single allele is not a genotype.' };
    if (g.length !== 2) return { status: 'unrecognized', raw: g };
    if (!/^[ACGTDI]{2}$/.test(g)) return { status: 'unrecognized', raw: g };
    if (g === '--') return { status: 'nocall', raw: g };
    return { status: 'alleles', alleles: [g[0], g[1]], raw: g, sorted: sortAlleles(g[0], g[1]) };
  }

  function matchGenotype(snp, raw) {
    var parsed = classifyGenotype(raw);
    if (parsed.status !== 'alleles') return parsed;
    var key = parsed.sorted;
    var direct = snp.calls[key];
    var c0 = COMP[parsed.alleles[0]];
    var c1 = COMP[parsed.alleles[1]];
    var flipped = (c0 && c1) ? sortAlleles(c0, c1) : null;
    var flipCall = flipped && flipped !== key ? snp.calls[flipped] : null;
    if (direct && flipCall) {
      return { status: 'ambiguous', raw: parsed.raw, sorted: key, flipped: flipped };
    }
    if (direct) return { status: 'called', geno: key, call: direct, orientation: 'as-reported', raw: parsed.raw };
    if (flipCall) return { status: 'called', geno: flipped, call: flipCall, orientation: 'complemented', raw: parsed.raw };
    return { status: 'unrecognized', raw: parsed.raw, sorted: key };
  }

  function parseDnaText(text) {
    var src = String(text || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
    if (!/rs\d+/i.test(src)) {
      return { ok: false, reason: 'This file has no rsIDs. It does not look like 23andMe, AncestryDNA, MyHeritage, or FamilyTreeDNA raw data.' };
    }
    var build = null;
    var buildHit = src.match(/build\s*(3[678])/i);
    if (buildHit) build = 'GRCh' + buildHit[1];
    var lines = src.split('\n');
    var header = null;
    var delim = '\t';
    var map = {};
    var calls = 0;
    var nocalls = 0;
    lines.forEach(function (line) {
      if (!line || line[0] === '#') return;
      var lower = line.toLowerCase();
      if (!header && lower.indexOf('rsid') >= 0 && (lower.indexOf('chromosome') >= 0 || lower.indexOf('allele') >= 0 || lower.indexOf('result') >= 0 || lower.indexOf('genotype') >= 0)) {
        delim = line.indexOf('\t') >= 0 ? '\t' : ',';
        header = line.split(delim).map(function (h) { return h.trim().replace(/^"|"$/g, '').toLowerCase(); });
        return;
      }
      var parts = (delim === ',' ? line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/) : line.split('\t'))
        .map(function (p) { return p.trim().replace(/^"|"$/g, ''); });
      if (!header && parts.length >= 4 && /^rs\d+$/i.test(parts[0])) {
        delim = line.indexOf('\t') >= 0 ? '\t' : ',';
        header = parts.length >= 5 ? ['rsid', 'chromosome', 'position', 'allele1', 'allele2'] : ['rsid', 'chromosome', 'position', 'genotype'];
      }
      if (!header || !/^rs\d+$/i.test(parts[0] || '')) return;
      var idx = {};
      header.forEach(function (h, i) { idx[h] = i; });
      var rsid = parts[0].toLowerCase();
      var geno;
      if (idx.allele1 != null && idx.allele2 != null) {
        var a = parts[idx.allele1] || '';
        var b = parts[idx.allele2] || '';
        if (!a || !b || a === '0' || b === '0') geno = '--';
        else geno = (a + b).toUpperCase();
      } else {
        var col = idx.genotype != null ? idx.genotype : (idx.result != null ? idx.result : parts.length - 1);
        geno = parts[col] || '';
      }
      var parsed = classifyGenotype(geno);
      if (parsed.status === 'nocall') { nocalls++; map[rsid] = { raw: geno, status: 'nocall' }; return; }
      calls++;
      map[rsid] = { raw: geno, status: 'present' };
    });
    var format = 'text';
    if (header) {
      if (header.indexOf('allele1') >= 0) format = 'five-column';
      else if (header.indexOf('result') >= 0) format = 'result-column';
      else format = 'four-column';
    }
    return { ok: true, map: map, build: build, format: format, called: calls, nocalls: nocalls, header: header };
  }

  function concatBytes(chunks) {
    var n = 0;
    chunks.forEach(function (c) { n += c.length; });
    var out = new Uint8Array(n);
    var o = 0;
    chunks.forEach(function (c) { out.set(c, o); o += c.length; });
    return out;
  }

  function unzipEntries(buffer) {
    var u8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    var view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var o = 0;
    var files = [];
    while (o + 30 <= u8.length) {
      if (view.getUint32(o, true) !== 0x04034b50) break;
      var flags = view.getUint16(o + 6, true);
      var method = view.getUint16(o + 8, true);
      var compSize = view.getUint32(o + 18, true);
      var nameLen = view.getUint16(o + 26, true);
      var extraLen = view.getUint16(o + 28, true);
      var name = new TextDecoder().decode(u8.subarray(o + 30, o + 30 + nameLen));
      var start = o + 30 + nameLen + extraLen;
      if (flags & 0x8) {
        return { ok: false, reason: 'This zip stores sizes after the file. Unzip it on your computer and upload the text file.' };
      }
      files.push({ name: name, method: method, data: u8.subarray(start, start + compSize) });
      o = start + compSize;
    }
    if (!files.length) return { ok: false, reason: 'No file was found inside the zip.' };
    return { ok: true, files: files };
  }

  async function inflateRaw(data) {
    if (typeof DecompressionStream !== 'undefined') {
      var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      var buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    }
    var zlib = require('zlib');
    return new Uint8Array(zlib.inflateRawSync(Buffer.from(data)));
  }

  async function readDnaZip(buffer) {
    var unzipped = unzipEntries(buffer);
    if (!unzipped.ok) return unzipped;
    var candidates = unzipped.files.filter(function (f) {
      return /\.(txt|csv)$/i.test(f.name) && f.name.indexOf('__MACOSX') < 0 && !/(^|\/)\./.test(f.name);
    });
    if (!candidates.length) return { ok: false, reason: 'The zip did not contain a .txt or .csv raw-data file.' };
    candidates.sort(function (a, b) { return b.data.length - a.data.length; });
    var file = candidates[0];
    var bytes = file.method === 0 ? file.data : (file.method === 8 ? await inflateRaw(file.data) : null);
    if (!bytes) return { ok: false, reason: 'The zip uses a compression method this page does not read. Unzip it and upload the text file.' };
    var text = new TextDecoder().decode(bytes);
    var parsed = parseDnaText(text);
    parsed.zipName = file.name;
    return parsed;
  }

  function interpretDna(parsed) {
    if (!parsed || !parsed.ok) return { ok: false, reason: parsed && parsed.reason };
    var db = variants();
    var rows = [];
    db.SNPS.forEach(function (snp) {
      var hit = parsed.map[snp.rsid];
      if (!hit) {
        rows.push({ rsid: snp.rsid, gene: snp.gene, status: 'missing', snp: snp });
        return;
      }
      if (hit.status === 'nocall') {
        rows.push({ rsid: snp.rsid, gene: snp.gene, status: 'nocall', raw: hit.raw, snp: snp });
        return;
      }
      var matched = matchGenotype(snp, hit.raw);
      rows.push({
        rsid: snp.rsid, gene: snp.gene, name: snp.name, pathway: snp.pathway,
        evidence: snp.evidence, pmid: snp.pmid, limitation: snp.limitation,
        status: matched.status, geno: matched.geno || null, raw: matched.raw,
        orientation: matched.orientation || null, call: matched.call || null,
        apoe: snp.apoe || null, pharmacogene: snp.pharmacogene || null
      });
    });
    var notable = rows.filter(function (r) { return r.call && (r.call.level === 'notable'); });
    var moderate = rows.filter(function (r) { return r.call && r.call.level === 'moderate'; });
    var unrecognized = rows.filter(function (r) { return r.status === 'unrecognized' || r.status === 'ambiguous'; });
    return {
      ok: true,
      build: parsed.build,
      format: parsed.format,
      rows: rows,
      apoe: apoeType(parsed.map),
      hfe: hfePattern(parsed.map),
      cyp2c19: cyp2c19(parsed.map),
      cyp2d6: cyp2d6(parsed.map),
      cyp2c9: cyp2c9(parsed.map),
      cyp3a5: cyp3a5(parsed.map),
      tpmt: tpmt(parsed.map),
      notable: notable,
      moderate: moderate,
      unrecognized: unrecognized,
      found: rows.filter(function (r) { return r.status === 'called'; }).length,
      total: rows.length
    };
  }

  function alleleCall(map, rsid) {
    var hit = map[rsid];
    if (!hit || hit.status === 'nocall') return null;
    var snp = variants().BY_RS[rsid];
    if (!snp) return null;
    var matched = matchGenotype(snp, hit.raw);
    if (matched.status !== 'called') return null;
    return matched.geno;
  }

  function apoeType(map) {
    var a = alleleCall(map, 'rs429358');
    var b = alleleCall(map, 'rs7412');
    if (!a || !b) {
      return {
        called: false,
        rs429358: a,
        rs7412: b,
        text: 'APOE type is not called unless both rs429358 and rs7412 are present. One SNP is not enough, and the old reading that treated T at rs429358 as ε4 was wrong.'
      };
    }
    var key = a + '+' + b;
    var table = {
      'TT+CC': ['ε3/ε3', 'The most common type. This is not a risk label by itself.'],
      'TT+CT': ['ε2/ε3', 'One ε2. A clinician may look at triglycerides if they are high. Most people with one ε2 do not have a lipid disorder.'],
      'TT+TT': ['ε2/ε2', 'Two ε2 copies. A minority develop a lipid pattern called type III. Triglycerides and a clinician sort that out. This is not a diagnosis.'],
      'CT+CC': ['ε3/ε4', 'One ε4. Large studies found a higher rate of late-onset Alzheimer disease with one ε4. It is not a prediction for one person and it is not a diagnosis.'],
      'CC+CC': ['ε4/ε4', 'Two ε4 copies. The association in those studies is stronger than with one copy. It is not a diagnosis.'],
      'CT+CT': ['ε2/ε4', 'The usual reading is ε2/ε4. A chip cannot tell that apart from the rare ε1/ε3, because it cannot see which base sits on which copy.'],
      'CC+CT': ['rare pairing', 'Both copies have the ε4 base and one copy has the ε2 base. This is rare and should be confirmed before it is used.'],
      'CC+TT': ['not called', 'These two genotypes do not make a standard APOE type. The type is left uncalled.']
    };
    var hit = table[key];
    if (!hit || key === 'CC+TT') {
      return { called: false, rs429358: a, rs7412: b, key: key, text: hit ? hit[1] : 'These genotypes are not one of the standard APOE types. No type is assigned.' };
    }
    return { called: true, type: hit[0], text: hit[1], rs429358: a, rs7412: b, ambiguous: key === 'CT+CT' || key === 'CC+CT' };
  }

  function countAllele(geno, letter) {
    if (!geno) return null;
    return (geno[0] === letter ? 1 : 0) + (geno[1] === letter ? 1 : 0);
  }

  function hfePattern(map) {
    var y = alleleCall(map, 'rs1800562');
    var d = alleleCall(map, 'rs1799945');
    if (!y && !d) return null;
    var nY = countAllele(y, 'A');
    var nD = countAllele(d, 'G');
    var text = 'No C282Y or H63D was detected at the two SNPs that were read.';
    if (nY === 2) text = 'Two copies of C282Y. Iron studies are how a clinician sees whether iron is building up. This is not a diagnosis.';
    else if (nY === 1 && nD === 1) text = 'One C282Y and one H63D. This compound pattern is something a clinician can compare with ferritin and transferrin saturation.';
    else if (nY === 1) text = 'One C282Y. Most carriers do not have iron overload.';
    else if (nD === 2) text = 'Two copies of H63D. The effect is smaller than two copies of C282Y.';
    else if (nD === 1) text = 'One H63D.';
    return { c282y: y, h63d: d, text: text };
  }

  function cyp2c19(map) {
    var s2 = alleleCall(map, 'rs4244285');
    var s3 = alleleCall(map, 'rs4986893');
    var s17 = alleleCall(map, 'rs12248560');
    if (!s2 && !s3 && !s17) return null;
    var loss = (countAllele(s2, 'A') || 0) + (countAllele(s3, 'A') || 0);
    var gain = countAllele(s17, 'T') || 0;
    var phenotype = 'No *2, *3, or *17 was found at the sites that were tested. Other CYP2C19 alleles were not tested, so this is not a complete star-allele call.';
    if (loss >= 2 && gain === 0) phenotype = 'Poor metabolizer pattern at *2/*3, if no other allele is present. A pharmacist uses the full genotype. This is not a dose.';
    else if (loss === 1 && gain === 1) phenotype = 'One loss-of-function allele and one *17. An array cannot phase them. The metabolizer status is left for a pharmacist.';
    else if (loss === 1 && gain === 0) phenotype = 'Intermediate metabolizer pattern (one loss-of-function allele). Not a dose.';
    else if (loss === 0 && gain === 2) phenotype = 'Ultrarapid pattern (*17/*17) if no loss-of-function allele is present. Not a dose.';
    else if (loss === 0 && gain === 1) phenotype = 'Rapid pattern (one *17) if no loss-of-function allele is present. Not a dose.';
    return { phenotype: phenotype, star2: s2, star3: s3, star17: s17 };
  }

  function cyp2d6(map) {
    var s4 = alleleCall(map, 'rs3892097');
    var s41 = alleleCall(map, 'rs28371725');
    if (!s4 && !s41) return null;
    var n4 = countAllele(s4, 'T') || 0;
    var n41 = countAllele(s41, 'T') || 0;
    var phenotype = 'No *4 or *41 was found at the sites that were tested. Copy number and other CYP2D6 alleles were not tested, so this is not a metabolizer type and not a dose.';
    if (n4 >= 2) phenotype = 'Two copies of *4, a no-function allele, at the splice site that was tested. Copy number was not read. A pharmacist uses the full genotype. This is not a dose.';
    else if (n4 === 1 && n41 >= 1) phenotype = 'One *4 and at least one *41. An array cannot phase them or see extra copies. The metabolizer status is left for a pharmacist. This is not a dose.';
    else if (n4 === 1) phenotype = 'One *4 no-function allele. No *41 at the other site. Copy number and other alleles were not tested. This is not a dose.';
    else if (n41 >= 1) phenotype = (n41 === 2 ? 'Two copies of *41' : 'One *41') + ', a decreased-function allele. No *4 at the splice site. Copy number was not tested. This is not a dose.';
    return { phenotype: phenotype, star4: s4, star41: s41 };
  }

  function cyp2c9(map) {
    var s2 = alleleCall(map, 'rs1799853');
    var s3 = alleleCall(map, 'rs1057910');
    if (!s2 && !s3) return null;
    var n2 = countAllele(s2, 'T') || 0;
    var n3 = countAllele(s3, 'C') || 0;
    var phenotype = 'No *2 or *3 was found at the sites that were tested. Other CYP2C9 alleles were not tested. This is not a warfarin dose.';
    if (n2 + n3 >= 2) phenotype = 'Two decreased-function copies at *2 and *3 combined. Other alleles were not tested. This report does not calculate a warfarin dose.';
    else if (n3 === 1) phenotype = 'One *3, the stronger of the two decreased-function alleles tested here. Other alleles were not tested. This is not a dose.';
    else if (n2 === 1) phenotype = 'One *2 decreased-function allele. No *3 at the other site. Other alleles were not tested. This is not a dose.';
    return { phenotype: phenotype, star2: s2, star3: s3 };
  }

  function cyp3a5(map) {
    var geno = alleleCall(map, 'rs776746');
    if (!geno) return null;
    var n = countAllele(geno, 'C') || 0;
    var text = 'No *3 at rs776746. Other CYP3A5 alleles were not tested. This is not a dose.';
    if (n === 2) text = 'Two copies of *3. This is the non-expressor pattern at the site that was tested. Other alleles were not tested. This is not a dose.';
    else if (n === 1) text = 'One *3. Expression is usually reduced but not absent. Other alleles were not tested. This is not a dose.';
    return { text: text, geno: geno };
  }

  function tpmt(map) {
    var b = alleleCall(map, 'rs1800460');
    var c = alleleCall(map, 'rs1142345');
    if (!b && !c) return null;
    var nB = countAllele(b, 'T') || 0;
    var nC = countAllele(c, 'C') || 0;
    var text = 'No *3B or *3C was found at the two sites that were tested. *2 and other TPMT alleles were not tested. This is not a dose.';
    if (nB && nC) text = 'Both the 460 site (*3B) and the 719 site (*3C) show a variant allele. Together those two changes are the usual *3A allele, but an array cannot prove they sit on the same copy. A prescriber should see this before a thiopurine. This is not a dose.';
    else if (nC) text = 'The 719 site (*3C) has a variant allele. *2 was not tested. This is not a dose.';
    else if (nB) text = 'The 460 site (*3B) has a variant allele. *2 was not tested. This is not a dose.';
    return { text: text, star3b: b, star3c: c };
  }

  var COMBINE = [
    { id: 'methylation', title: 'Methylation and B vitamins', genes: ['MTHFR', 'MTR', 'MTRR', 'MTHFD1', 'TCN2'], markers: ['homocysteine', 'b12', 'folate', 'mma'],
      established: true,
      pathway: 'Folate and B12 feed the reactions that keep homocysteine down. A gene change in that pathway matters most when homocysteine, B12, or folate is actually off.',
      consider: 'Foods that contain folate, and a B12 check when homocysteine is high, are ordinary topics for a clinician. This is not a supplement dose.' },
    { id: 'glucose', title: 'Glucose regulation', genes: ['TCF7L2', 'SLC30A8', 'KCNJ11', 'PPARG', 'MTNR1B', 'GCKR'], markers: ['glucose', 'hba1c', 'insulin', 'homa'],
      established: true,
      pathway: 'These genes have been tied to insulin release or to fasting glucose in large studies. The blood sugar on the report is the current measurement.',
      consider: 'Walking, sleep, and fewer sugary drinks are the usual first conversation when fasting glucose is high. This is not a meal plan.' },
    { id: 'weight', title: 'Weight-related genes and the metabolic panel', genes: ['FTO', 'MC4R', 'ADRB3'], markers: ['glucose', 'hba1c', 'trig', 'hdl'],
      established: false,
      pathway: 'FTO and MC4R shifts in population studies are small next to the measured glucose and triglycerides.',
      consider: 'These two genes shift average weight by a small amount in population studies. The glucose and triglyceride numbers are the part to act on with a clinician.' },
    { id: 'lipids', title: 'Lipids and lipid genes', genes: ['APOE', 'LPA', 'PCSK9', 'LDLR', 'APOA5', 'LPL'], markers: ['ldl', 'hdl', 'trig', 'apob', 'lpa', 'tc', 'non_hdl'],
      established: true,
      pathway: 'APOE, LPA, and the triglyceride genes are compared with the lipid numbers that were measured. The blood result is the one that describes the present.',
      consider: 'A clinician may discuss activity and dietary pattern, and whether lipoprotein(a) has been measured. This page does not choose a medicine.' },
    { id: 'iron', title: 'Iron genes and the iron panel', genes: ['HFE', 'TMPRSS6'], markers: ['ferritin', 'sat', 'iron', 'tibc'],
      established: true,
      pathway: 'HFE and TMPRSS6 are read against ferritin and transferrin saturation. The genotype does not show whether iron stores are high today.',
      consider: 'Do not start or stop iron from a genotype. Ferritin and transferrin saturation are the numbers to review with a clinician.' },
    { id: 'vitd', title: 'Vitamin D genes and 25-OH vitamin D', genes: ['CYP2R1', 'GC', 'NADSYN1'], markers: ['vitd'],
      established: false,
      pathway: 'The gene effects on 25-OH vitamin D in genome-wide studies are small. The blood level is the result.',
      consider: 'Time outside, diet, and the 25-OH vitamin D result matter more than these small gene effects. A clinician decides any supplement.' },
    { id: 'liver', title: 'Liver-fat genes and liver enzymes', genes: ['PNPLA3', 'TM6SF2', 'MBOAT7'], markers: ['alt', 'ast', 'ggt'],
      established: true,
      pathway: 'PNPLA3 I148M has the strongest of these associations with liver fat. Enzymes and imaging are how the liver is checked.',
      consider: 'Alcohol intake and the liver enzymes are the practical discussion. The gene does not diagnose fatty liver.' },
    { id: 'inflam', title: 'Inflammation genes and CRP', genes: ['IL6', 'TNF', 'IL1B'], markers: ['hscrp', 'esr', 'fibrinogen'],
      established: false,
      pathway: 'The inflammation variants here have mixed evidence. hs-CRP is the measurement.',
      consider: 'CRP rises with infection, injury, and extra weight. One of these variants does not explain a high CRP by itself.' }
  ];

  function combine(blood, dna) {
    if (!blood || !dna || !dna.ok) return { ok: false };
    var byMarker = {};
    (blood.rows || []).forEach(function (r) { byMarker[r.id] = r; });
    var geneLevel = {};
    (dna.rows || []).forEach(function (r) {
      if (!r.call) return;
      var lvl = r.call.level;
      if (lvl === 'component' || lvl === 'informational' || lvl === 'pharmacogene') return;
      var prev = geneLevel[r.gene];
      var rank = { notable: 3, moderate: 2, typical: 1 };
      if (!prev || rank[lvl] > rank[prev]) geneLevel[r.gene] = lvl;
    });
    if (dna.apoe && dna.apoe.called && dna.apoe.type && dna.apoe.type.indexOf('ε4') >= 0) geneLevel.APOE = 'notable';
    if (dna.hfe && /C282Y|H63D/.test(dna.hfe.text) && !/No C282Y or H63D/.test(dna.hfe.text)) geneLevel.HFE = 'moderate';
    var sections = COMBINE.map(function (rule) {
      var geneHits = rule.genes.filter(function (g) { return geneLevel[g] && geneLevel[g] !== 'typical'; });
      var measured = rule.markers.map(function (id) { return byMarker[id]; }).filter(Boolean);
      var abnormal = measured.filter(function (r) { return r.scored && r.status === 'out-of-range'; });
      var relation = 'not compared';
      if (geneHits.length && abnormal.length) relation = 'matching';
      else if (geneHits.length && measured.length && !abnormal.length) relation = 'gene without an abnormal blood result';
      else if (!geneHits.length && abnormal.length) relation = 'blood result without this gene pattern';
      else if (measured.length) relation = 'no conflict in the markers that were tested';
      return {
        id: rule.id, title: rule.title, established: rule.established, pathway: rule.pathway, consider: rule.consider,
        genes: geneHits, measured: measured.map(function (r) { return { id: r.id, name: r.name, status: r.status, value: r.value, unit: r.unit }; }),
        relation: relation
      };
    });
    var followups = [];
    if (!byMarker.homocysteine) followups.push('Homocysteine, if methylation variants were found and it has not been measured.');
    if (!byMarker.lpa && geneLevel.LPA) followups.push('Lipoprotein(a), because an LPA variant was found and the blood level was not on this report.');
    if (!byMarker.ferritin && geneLevel.HFE) followups.push('Ferritin and transferrin saturation, because an HFE variant was found.');
    if (!byMarker.hba1c && (byMarker.glucose || geneLevel.TCF7L2)) followups.push('HbA1c, if it was not on this draw, when glucose or a glucose-related variant is in view.');
    if (!byMarker.vitd) followups.push('25-OH vitamin D, if it was not on this report.');
    return {
      ok: true,
      sections: sections,
      followups: followups,
      clinician: [
        'Which of these out-of-range results should be repeated, and which are already explained?',
        'Do any medicines, supplements, or the timing of the draw change how to read these numbers?',
        'If a pharmacogene was found, does it change a drug you already prescribe? This report does not give a dose.',
        'Are there symptoms or history that these labs and variants do not capture?'
      ]
    };
  }

  function compareDraws(currentRows, prior) {
    if (!prior || !prior.rows) return [];
    var old = {};
    prior.rows.forEach(function (r) { old[r.id] = r; });
    return (currentRows || []).filter(function (r) { return r && r.scored && old[r.id] && isFinite(old[r.id].value); }).map(function (r) {
      var prev = Number(old[r.id].value);
      return {
        id: r.id,
        name: r.name,
        value: r.value,
        prior: prev,
        unit: r.unit || old[r.id].unit || '',
        delta: Math.round((r.value - prev) * 100) / 100,
        date: prior.date || ''
      };
    });
  }

  function buildExplainPayload(kind, summary) {
    var text = String(summary || '');
    var rsLines = text.split('\n').filter(function (l) { return /^\s*rs\d+/.test(l); }).length;
    if (rsLines > 20) {
      return { ok: false, reason: 'This looks like a raw genotype file. Raw DNA is not sent. Send the short summary instead.' };
    }
    if (/suggested research dose|personalized dosing/i.test(text)) {
      return { ok: false, reason: 'Dose requests are not sent.' };
    }
    return {
      ok: true,
      purpose: 'explain',
      system: 'You explain a health summary that was already calculated. Do not invent laboratory numbers, genotypes, doses, or citations. Do not recommend experimental compounds or personalized dosing. Say when a clinician should review a result. If you are unsure, say so. Separate established findings from early research.',
      user: text.slice(0, 12000)
    };
  }

  function pdfSafe(s) {
    return String(s == null ? '' : s)
      .replace(/\u03b5/g, 'e')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function buildPdf(doc, fonts) {
    if (fonts && fonts.display && fonts.body) {
      var api = (typeof globalThis !== 'undefined' && globalThis.BLPdf) ? globalThis.BLPdf : null;
      if (!api && typeof require === 'function') {
        try { api = require('./pdf.js'); } catch (e) { api = null; }
      }
      if (api && api.build) return api.build(doc, fonts);
    }
    return buildPdfPlain(doc);
  }

  function buildPdfPlain(doc) {
    doc = doc || {};
    var pages = [];
    var cmds = [];
    var y = 730;
    function newPage() {
      if (cmds.length) pages.push(cmds);
      cmds = ['0.47 0.38 0.18 RG 54 752 m 558 752 l S 0 0 0 RG'];
      y = 730;
    }
    function line(str, size, font) {
      if (y < 64) newPage();
      cmds.push('BT /' + (font || 'F1') + ' ' + size + ' Tf 54 ' + y + ' Td (' + pdfSafe(str).slice(0, 110) + ') Tj ET');
      y -= size + 5;
    }
    function wrap(str, size, font) {
      var words = String(str || '').split(/\s+/).filter(Boolean);
      var buf = '';
      var max = 88;
      words.forEach(function (w) {
        var next = (buf ? buf + ' ' : '') + w;
        if (next.length > max) {
          if (buf) line(buf, size, font);
          buf = w;
        } else buf = next;
      });
      if (buf) line(buf, size, font);
    }
    newPage();
    line('BioLinked', 16, 'F2');
    wrap(doc.title || 'Health report', 14, 'F2');
    wrap('Educational report. Not a diagnosis. The wellness score is a custom 4/3/1 average, not a clinical risk score.', 9, 'F1');
    y -= 6;
    (doc.sections || []).forEach(function (sec) {
      y -= 4;
      line(sec.heading || 'Section', 12, 'F2');
      (sec.lines || []).forEach(function (row) { wrap(row, 10, 'F1'); });
    });
    wrap('Consumer DNA data does not diagnose disease. Unknown genotypes are not called typical. Missing biomarkers are not guessed.', 9, 'F1');
    pages.push(cmds);
    var objects = [];
    function add(body) { objects.push(body); return objects.length; }
    var font1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    var font2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    var pageIds = [];
    pages.forEach(function (content) {
      var stream = content.join('\n');
      var cid = add('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
      var pid = add('<< /Type /Page /Parent PAGES 0 R /MediaBox [0 0 612 792] /Contents ' + cid + ' 0 R /Resources << /Font << /F1 ' + font1 + ' 0 R /F2 ' + font2 + ' 0 R >> >> >>');
      pageIds.push(pid);
    });
    var kids = pageIds.map(function (id) { return id + ' 0 R'; }).join(' ');
    var pagesId = add('<< /Type /Pages /Count ' + pageIds.length + ' /Kids [' + kids + '] >>');
    var catalogId = add('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');
    var body = objects.map(function (obj, i) {
      return obj.replace('Parent PAGES 0 R', 'Parent ' + pagesId + ' 0 R');
    });
    var pdf = '%PDF-1.4\n';
    var offsets = [0];
    body.forEach(function (obj, i) {
      offsets.push(pdf.length);
      pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n';
    });
    var xref = pdf.length;
    pdf += 'xref\n0 ' + (body.length + 1) + '\n0000000000 65535 f \n';
    for (var i = 1; i <= body.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer << /Size ' + (body.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var out = new Uint8Array(pdf.length);
    for (var c = 0; c < pdf.length; c++) out[c] = pdf.charCodeAt(c);
    return out;
  }

  function reportHtml(kind, model) {
    model = model || {};
    var parts = [];
    parts.push('<h1>' + escapeHtml(kind === 'dna' ? 'DNA analysis' : kind === 'combined' ? 'Blood and DNA analysis' : 'Bloodwork analysis') + '</h1>');
    parts.push('<p>Custom wellness score, not a clinical risk score. Research and educational use. Not a diagnosis.</p>');
    if (model.summary) parts.push('<h2>Summary</h2><p>' + escapeHtml(model.summary) + '</p>');
    if (model.overall != null) parts.push('<p>Wellness score ' + escapeHtml(model.overall) + ' / 100. ' + escapeHtml(model.label || '') + '</p>');
    if (model.categories && model.categories.length) {
      parts.push('<h2>Category scores</h2><ul>');
      model.categories.forEach(function (c) {
        parts.push('<li>' + escapeHtml(c.name) + ': ' + escapeHtml(c.score) + '</li>');
      });
      parts.push('</ul>');
    }
    if (model.criticals && model.criticals.length) {
      parts.push('<h2>Needs clinical follow-up</h2><ul>');
      model.criticals.forEach(function (c) {
        parts.push('<li>' + escapeHtml(c.name) + ' ' + escapeHtml(c.value) + ' ' + escapeHtml(c.unit) + '</li>');
      });
      parts.push('</ul>');
    }
    if (model.rows && model.rows.length) {
      parts.push('<h2>Findings</h2><ul>');
      model.rows.forEach(function (r) {
        parts.push('<li>' + escapeHtml(r.name || r.gene) + ' ' + escapeHtml(r.value != null ? r.value : (r.geno || r.status)) + ' ' + escapeHtml(r.unit || r.evidence || '') + '</li>');
      });
      parts.push('</ul>');
    }
    if (model.apoe) parts.push('<h2>APOE</h2><p>' + escapeHtml(model.apoe) + '</p>');
    if (model.references && model.references.length) {
      parts.push('<h2>References</h2><ul>');
      model.references.forEach(function (r) { parts.push('<li>' + escapeHtml(r) + '</li>'); });
      parts.push('</ul>');
    }
    if (model.questions && model.questions.length) {
      parts.push('<h2>Questions for a clinician</h2><ul>');
      model.questions.forEach(function (q) { parts.push('<li>' + escapeHtml(q) + '</li>'); });
      parts.push('</ul>');
    }
    if (model.history) parts.push('<h2>Earlier draw</h2><p>' + escapeHtml(model.history) + '</p>');
    parts.push('<p>Consumer DNA data does not diagnose disease. Unknown genotypes are not called typical. Missing biomarkers are not guessed.</p>');
    return parts.join('');
  }

  function aiFailureMessage(err) {
    var msg = err && err.message ? String(err.message) : 'The explanation could not be completed.';
    return 'The written explanation did not come back (' + msg + '). The scores, biological age, and variant calls above were calculated on this device and are unchanged.';
  }

  return {
    escapeHtml: escapeHtml,
    renderSafe: renderSafe,
    convert: convert,
    scoreValue: scoreValue,
    scorePanel: scorePanel,
    phenoAge: phenoAge,
    phenoFromRows: phenoFromRows,
    homaIr: homaIr,
    repairLabOcr: repairLabOcr,
    parseLabText: parseLabText,
    parseDnaText: parseDnaText,
    readDnaZip: readDnaZip,
    unzipEntries: unzipEntries,
    matchGenotype: matchGenotype,
    classifyGenotype: classifyGenotype,
    interpretDna: interpretDna,
    apoeType: apoeType,
    hfePattern: hfePattern,
    cyp2c19: cyp2c19,
    cyp2d6: cyp2d6,
    cyp2c9: cyp2c9,
    cyp3a5: cyp3a5,
    tpmt: tpmt,
    combine: combine,
    compareDraws: compareDraws,
    buildExplainPayload: buildExplainPayload,
    aiFailureMessage: aiFailureMessage,
    reportHtml: reportHtml,
    buildPdf: buildPdf,
    catalog: catalog,
    variants: variants
  };
});
