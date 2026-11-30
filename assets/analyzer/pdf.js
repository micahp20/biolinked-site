/* Branded report PDFs. Fonts are the OFL Cormorant Garamond and Montserrat files in /assets/fonts/. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BLPdf = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var GOLD = '0.475 0.376 0.184';
  var GOLD2 = '0.537 0.427 0.216';
  var TRACK = '0.898 0.882 0.847';
  var INK = '0.141 0.153 0.161';
  var MUTED = '0.333 0.357 0.373';

  function viewOf(bytes) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    return { u8: u8, view: new DataView(u8.buffer, u8.byteOffset, u8.byteLength) };
  }

  function readFont(bytes) {
    var pack = viewOf(bytes);
    var view = pack.view;
    var numTables = view.getUint16(4);
    var tables = {};
    var i;
    for (i = 0; i < numTables; i++) {
      var rec = 12 + i * 16;
      var tag = String.fromCharCode(view.getUint8(rec), view.getUint8(rec + 1), view.getUint8(rec + 2), view.getUint8(rec + 3));
      tables[tag] = { offset: view.getUint32(rec + 8), length: view.getUint32(rec + 12) };
    }
    function u16(tag, pos) { return view.getUint16(tables[tag].offset + pos); }
    function s16(tag, pos) { return view.getInt16(tables[tag].offset + pos); }
    var units = u16('head', 18);
    var numGlyphs = u16('maxp', 4);
    var numH = u16('hhea', 34);
    var advances = [];
    var hmtx = tables.hmtx.offset;
    for (i = 0; i < numGlyphs; i++) {
      if (i < numH) advances.push(view.getUint16(hmtx + i * 4));
      else advances.push(advances[numH - 1]);
    }
    var map = {};
    var cmapOff = tables.cmap.offset;
    var nEnc = view.getUint16(cmapOff + 2);
    var chosen = 0;
    for (i = 0; i < nEnc; i++) {
      var er = cmapOff + 4 + i * 8;
      var fmtOff = cmapOff + view.getUint32(er + 4);
      if (view.getUint16(fmtOff) === 4) chosen = fmtOff;
    }
    var segCount = view.getUint16(chosen + 6) / 2;
    var endOff = chosen + 14;
    var startOff = endOff + segCount * 2 + 2;
    var deltaOff = startOff + segCount * 2;
    var rangeOff = deltaOff + segCount * 2;
    for (var s = 0; s < segCount; s++) {
      var end = view.getUint16(endOff + s * 2);
      var start = view.getUint16(startOff + s * 2);
      var delta = view.getInt16(deltaOff + s * 2);
      var ro = view.getUint16(rangeOff + s * 2);
      for (var cp = start; cp <= end && cp !== 0xFFFF; cp++) {
        var glyph;
        if (ro === 0) glyph = (cp + delta) & 0xFFFF;
        else {
          glyph = view.getUint16(rangeOff + s * 2 + ro + (cp - start) * 2);
          if (glyph) glyph = (glyph + delta) & 0xFFFF;
        }
        if (glyph) map[cp] = glyph;
      }
    }
    return {
      bytes: pack.u8,
      units: units,
      xMin: s16('head', 36), yMin: s16('head', 38), xMax: s16('head', 40), yMax: s16('head', 42),
      ascent: s16('hhea', 4), descent: s16('hhea', 6),
      advances: advances, map: map
    };
  }

  function ascii(s) {
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 255;
    return out;
  }

  function concat(parts) {
    var n = 0;
    var i;
    for (i = 0; i < parts.length; i++) n += parts[i].length;
    var out = new Uint8Array(n);
    var o = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], o); o += parts[i].length; }
    return out;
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

  function plain(str) {
    return String(str || '')
      .replace(/\u03b5/g, 'e')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[^\x20-\x7E]/g, ' ');
  }

  function glyphs(font, str) {
    var clean = plain(str);
    var ids = [];
    for (var i = 0; i < clean.length; i++) {
      var gid = font.map[clean.charCodeAt(i)] || font.map[32] || 0;
      ids.push(gid);
    }
    return { clean: clean, ids: ids };
  }

  function textWidth(font, str, size) {
    var g = glyphs(font, str);
    var w = 0;
    for (var i = 0; i < g.ids.length; i++) w += font.advances[g.ids[i]] || 0;
    return w * size / font.units;
  }

  function toUnicode(font) {
    var pairs = [];
    Object.keys(font.map).forEach(function (cp) {
      var gid = font.map[cp];
      if (!gid) return;
      pairs.push('<' + gid.toString(16).padStart(4, '0') + '> <' + Number(cp).toString(16).padStart(4, '0') + '>');
    });
    var body = '% ToUnicode\n/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for (var i = 0; i < pairs.length; i += 100) {
      var slice = pairs.slice(i, i + 100);
      body += slice.length + ' beginbfchar\n' + slice.join('\n') + '\nendbfchar\n';
    }
    body += 'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';
    return body;
  }

  function widthArray(font) {
    var parts = [];
    var g = 1;
    while (g < font.advances.length) {
      var start = g;
      var widths = [];
      while (g < font.advances.length && widths.length < 80) {
        widths.push(Math.round((font.advances[g] || 0) * 1000 / font.units));
        g++;
      }
      parts.push(start + ' [' + widths.join(' ') + ']');
    }
    return parts.join(' ');
  }

  function hexagon(cx, cy, r) {
    var parts = [];
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 180) * (i * 60);
      var x = cx + r * Math.cos(a);
      var y = cy + r * Math.sin(a);
      parts.push(x.toFixed(2) + ' ' + y.toFixed(2) + (i ? ' l' : ' m'));
    }
    return parts.join(' ');
  }

  function build(doc, fonts) {
    doc = doc || {};
    var display = readFont(fonts.display);
    var body = readFont(fonts.body);
    var bold = fonts.bold ? readFont(fonts.bold) : body;
    var faces = { F1: body, F2: display, F3: bold };
    var pages = [];
    var cmds = [];
    var y = 700;

    function startPage() {
      if (cmds.length) pages.push(cmds);
      cmds = [];
      y = 700;
      cmds.push('1 w ' + GOLD + ' RG');
      cmds.push(hexagon(68, 748, 14) + ' h S');
      paint('BioLinked', 'F2', 18, 90, 742, GOLD);
      cmds.push('0.8 w ' + GOLD + ' RG 54 728 m 558 728 l S');
      cmds.push(INK + ' RG');
    }

    function paint(str, face, size, x, yPos, color) {
      var font = faces[face];
      var g = glyphs(font, str);
      var hex = '';
      for (var i = 0; i < g.ids.length; i++) hex += g.ids[i].toString(16).padStart(4, '0');
      cmds.push('/Span << /ActualText (' + pdfSafe(g.clean) + ') >> BDC');
      cmds.push((color || INK) + ' rg');
      cmds.push('BT /' + face + ' ' + size + ' Tf 1 0 0 1 ' + x.toFixed(2) + ' ' + yPos.toFixed(2) + ' Tm <' + hex + '> Tj ET');
      cmds.push('EMC');
    }

    function ensure(need) {
      if (y - need < 52) startPage();
    }

    function wrap(str, face, size, color) {
      var font = faces[face];
      var words = String(str || '').split(/\s+/).filter(Boolean);
      var line = '';
      var max = 500;
      function flush() {
        if (!line) return;
        ensure(size + 8);
        paint(line, face, size, 54, y, color);
        y -= size + 6;
        line = '';
      }
      words.forEach(function (w) {
        var next = line ? line + ' ' + w : w;
        if (textWidth(font, next, size) > max && line) {
          flush();
          line = w;
        } else line = next;
      });
      flush();
    }

    function heading(str) {
      ensure(28);
      y -= 8;
      paint(str, 'F2', 16, 54, y, INK);
      y -= 8;
      cmds.push('0.6 w ' + GOLD + ' RG 54 ' + y.toFixed(2) + ' m 180 ' + y.toFixed(2) + ' l S');
      y -= 16;
    }

    function bar(x, yBar, w, h, pct, color) {
      var fw = Math.max(0, Math.min(1, pct)) * w;
      cmds.push(TRACK + ' rg');
      cmds.push(x.toFixed(2) + ' ' + yBar.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f');
      cmds.push(color + ' rg');
      if (fw > 0.5) cmds.push(x.toFixed(2) + ' ' + yBar.toFixed(2) + ' ' + fw.toFixed(2) + ' ' + h.toFixed(2) + ' re f');
      cmds.push(INK + ' rg');
    }

    startPage();
    wrap(doc.title || 'Health report', 'F2', 22, INK);
    wrap('Educational report. Not a diagnosis. The wellness score is a custom average, not a clinical risk score.', 'F1', 10, MUTED);
    y -= 6;

    if (doc.categories && doc.categories.length) {
      heading('Category scores');
      wrap('Each score is the average of the markers in that group. 100 means every marker was in the optimal part of its range.', 'F1', 10, MUTED);
      doc.categories.forEach(function (c) {
        var score = Number(c.score);
        if (!isFinite(score)) score = 0;
        ensure(32);
        paint(String(c.name || 'Category'), 'F3', 11, 54, y, INK);
        paint(String(Math.round(score)), 'F3', 11, 520, y, GOLD);
        y -= 14;
        bar(54, y, 504, 8, score / 100, GOLD);
        y -= 16;
      });
    }

    if (doc.markers && doc.markers.length) {
      heading('Findings');
      wrap('A full gold bar is in the optimal part of the range. A long gold bar is inside the reference range. A short dark bar is outside that range.', 'F1', 10, MUTED);
      doc.markers.forEach(function (m) {
        var points = Number(m.points);
        var pct = points === 4 ? 1 : points === 3 ? 0.72 : 0.28;
        var color = points === 4 ? GOLD : points === 3 ? GOLD2 : INK;
        ensure(30);
        var label = String(m.name || 'Marker') + '  ' + (m.value == null ? '' : m.value) + (m.unit ? ' ' + m.unit : '');
        paint(label, 'F1', 11, 54, y, INK);
        y -= 14;
        bar(54, y, 504, 8, pct, color);
        y -= 16;
      });
    }

    (doc.sections || []).forEach(function (sec) {
      heading(sec.heading || 'Section');
      (sec.lines || []).forEach(function (row) { wrap(row, 'F1', 11, INK); });
    });

    y -= 8;
    wrap('Consumer DNA data does not diagnose disease. Unknown genotypes are not called typical. Missing biomarkers are not guessed.', 'F1', 9, MUTED);
    pages.push(cmds);

    pages.forEach(function (content, index) {
      content.push(MUTED + ' rg');
      content.push('/Span << /ActualText (Page ' + (index + 1) + ' of ' + pages.length + ') >> BDC');
      content.push('BT /F1 9 Tf 1 0 0 1 54 36 Tm <' + glyphs(body, 'Page ' + (index + 1) + ' of ' + pages.length).ids.map(function (id) {
        return id.toString(16).padStart(4, '0');
      }).join('') + '> Tj ET');
      content.push('EMC');
    });

    var objects = [];
    function add(bodyBytes) { objects.push(bodyBytes); return objects.length; }
    function latin1(bytes) {
      var s = '';
      for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      return s;
    }
    function addFont(font, baseName) {
      var fileId = add(concat([
        ascii('<< /Length ' + font.bytes.length + ' /Length1 ' + font.bytes.length + ' >>\nstream\n'),
        font.bytes,
        ascii('\nendstream')
      ]));
      var uni = ascii(toUnicode(font));
      var uniId = add(concat([ascii('<< /Length ' + uni.length + ' >>\nstream\n'), uni, ascii('\nendstream')]));
      var descId = add(ascii('<< /Type /FontDescriptor /FontName /' + baseName + ' /Flags 32 /FontBBox [' +
        [font.xMin, font.yMin, font.xMax, font.yMax].join(' ') + '] /ItalicAngle 0 /Ascent ' + font.ascent +
        ' /Descent ' + font.descent + ' /CapHeight ' + font.ascent + ' /StemV 80 /FontFile2 ' + fileId + ' 0 R >>'));
      var cidId = add(ascii('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /' + baseName +
        ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + descId +
        ' 0 R /CIDToGIDMap /Identity /DW 500 /W [' + widthArray(font) + '] >>'));
      return add(ascii('<< /Type /Font /Subtype /Type0 /BaseFont /' + baseName + ' /Encoding /Identity-H /DescendantFonts [' +
        cidId + ' 0 R] /ToUnicode ' + uniId + ' 0 R >>'));
    }
    var fBody = addFont(body, 'Montserrat-Regular');
    var fDisplay = addFont(display, 'CormorantGaramond-SemiBold');
    var fBold = addFont(bold, fonts.bold ? 'Montserrat-SemiBold' : 'Montserrat-Regular');
    var pageIds = [];
    pages.forEach(function (content) {
      var stream = ascii(content.join('\n'));
      var cid = add(concat([ascii('<< /Length ' + stream.length + ' >>\nstream\n'), stream, ascii('\nendstream')]));
      var pid = add(ascii('<< /Type /Page /Parent PAGES 0 R /MediaBox [0 0 612 792] /Contents ' + cid +
        ' 0 R /Resources << /Font << /F1 ' + fBody + ' 0 R /F2 ' + fDisplay + ' 0 R /F3 ' + fBold + ' 0 R >> >> >>'));
      pageIds.push(pid);
    });
    var kids = pageIds.map(function (id) { return id + ' 0 R'; }).join(' ');
    var pagesId = add(ascii('<< /Type /Pages /Count ' + pageIds.length + ' /Kids [' + kids + '] >>'));
    var catalogId = add(ascii('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>'));
    var prepared = objects.map(function (obj) {
      var head = latin1(obj.subarray(0, Math.min(obj.length, 48)));
      if (head.indexOf('/Type /Page ') >= 0) return ascii(latin1(obj).replace('Parent PAGES 0 R', 'Parent ' + pagesId + ' 0 R'));
      return obj;
    });
    var chunks = [ascii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')];
    var offsets = [0];
    prepared.forEach(function (bodyBytes, i) {
      offsets.push(chunks.reduce(function (n, c) { return n + c.length; }, 0));
      chunks.push(ascii((i + 1) + ' 0 obj\n'));
      chunks.push(bodyBytes);
      chunks.push(ascii('\nendobj\n'));
    });
    var xrefAt = chunks.reduce(function (n, c) { return n + c.length; }, 0);
    var xref = 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (var k = 1; k <= objects.length; k++) xref += String(offsets[k]).padStart(10, '0') + ' 00000 n \n';
    xref += 'trailer << /Size ' + (objects.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xrefAt + '\n%%EOF';
    chunks.push(ascii(xref));
    return concat(chunks);
  }

  return { build: build, readFont: readFont };
});
