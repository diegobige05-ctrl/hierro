/* Pegar entrenamientos como texto normal: de las notas del móvil, de WhatsApp, de otra app…
   Entiende, entre otros:
     Pierna · 7/12 18:30 · 60 min          (cabecera opcional: fecha, hora, rutina y duración)
     Sentadilla 3x8 80kg                   (series × reps con peso)
     Press banca: 60x8, 60x8 @8, 65x6 F    (peso × reps, RPE con @, C/D/F = calentamiento/drop/fallo)
     Prensa 120 kg x 10, 140x8
     Dominadas PCx8 +5x6                    (PC = peso corporal, +N lastre, -N asistencia)
     Curl femoral                           (nombre en una línea…)
     Serie 1: 40 kg x 12                    (…y las series debajo, como al compartir desde otras apps)
     Plancha 60s 45s · Cinta 2.5km 15min
   Las series se separan con comas, punto y coma o espacios. Decimales con punto o coma. */
(function (root) {
  var G = root.GYM;
  function num(s) { return parseFloat(String(s).replace(',', '.')); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var STOP = { de: 1, del: 1, con: 1, para: 1, por: 1, la: 1, el: 1, en: 1, a: 1, al: 1, los: 1, las: 1, y: 1, the: 1, with: 1, of: 1 };
  function toks(s) { return G.norm(s).replace(/[()\[\],.\/·:-]/g, ' ').split(/\s+/).filter(function (t) { return t && !STOP[t]; }).map(function (t) { return t.length > 4 && /es$/.test(t) && !/ces$/.test(t) ? t.slice(0, -2) : t.length > 3 && /s$/.test(t) ? t.slice(0, -1) : t; }); }
  var IDX = null;
  function loose(name) {
    var q = toks(name); if (!q.length) return null;
    if (!IDX) IDX = G.CATALOG.map(function (e, i) { return { e: e, t: toks(e.es), i: i }; });
    var best = null, bs = 1e9;
    for (var k = 0; k < IDX.length; k++) {
      var c = IDX[k], ok = true;
      for (var j = 0; j < q.length; j++) if (c.t.indexOf(q[j]) < 0) { ok = false; break; }
      if (!ok) continue;
      var extra = 0; for (var m = 0; m < c.t.length; m++) if (q.indexOf(c.t[m]) < 0) extra += c.t[m] === 'barra' ? 0.3 : c.t[m] === 'bicep' || c.t[m] === 'biceps' ? 0.2 : c.t[m] === 'polea' ? 0.8 : c.t[m] === 'maquina' ? 1.2 : 1;
      var sc = extra + c.i / 10000; if (sc < bs) { bs = sc; best = c.e; }
    }
    return best;
  }
  function canon(name) {
    var n = G.norm(name); if (!n) return '';
    for (var i = 0; i < G.CATALOG.length; i++) { var e = G.CATALOG[i]; if (G.norm(e.es) === n || G.norm(e.hevy) === n) return e.hevy; }
    var r = G.resolve(name, {});
    if (r.known && r.hevy) return r.hevy;
    var l = loose(name); if (l) return l.hevy;
    return String(name).trim().replace(/\s+/g, ' ');
  }

  /* ---------- series ---------- */
  var W = '([+\\-]?\\d+(?:[.,]\\d+)?)', U = '\\s*(kg|kgs|kilos?|lbs?|libras?)';
  var PAT = [
    ['sxrw', new RegExp('^(\\d{1,2})\\s*(?:x|series?\\s*(?:de|x)|sets?\\s*(?:of|x))\\s*(\\d{1,3})\\s*(?:reps?|repeticiones)?\\s*(?:@|con|a|with|at|de|-)?\\s*' + W + U)],
    ['wsxr', new RegExp('^' + W + U + '\\s*(?:x|-|:)?\\s*(\\d{1,2})\\s*x\\s*(\\d{1,3})(?!\\s*(?:kg|lb))')],
    ['sxrk', new RegExp('^(\\d{1,2})\\s*x\\s*(\\d{1,3})\\s*(?:@|con|with|at)\\s*(\\d+(?:[.,]\\d+)?)(?!\\s*(?:kg|lb))')],
    ['sxrn', /^(\d{1,2})\s*x\s*(\d{1,2})\s+(\d{2,3}(?:[.,]\d+)?)(?=$|[\s,;|])(?!\s*x)/],
    ['wr', new RegExp('^(pc|bw|peso corporal|bodyweight|' + W.slice(1, -1) + ')(?:' + U + ')?\\s*(?:x|por)\\s*(\\d{1,3})\\s*(?:reps?|repeticiones)?')],
    ['sr', /^(\d{1,2})\s*(?:series?|sets?)\s*(?:de|x|of)\s*(\d{1,3})\s*(?:reps?|repeticiones)?/],
    ['mmss', /^(\d{1,2}):(\d{2})(?![\d:])/],
    ['km', /^(\d+(?:[.,]\d+)?)\s*km(?:\s*(?:en|in)?\s*(\d+(?:[.,]\d+)?)\s*(?:min|mins|minutos))?/],
    ['time', /^(\d+(?:[.,]\d+)?)\s*(s|seg|segs|segundos|sec|secs|min|mins|minutos)\b/],
    ['reps', /^(\d{1,3})\s*(?:reps?|repeticiones)?(?![\d.,x])/]
  ];
  var TAG = /^\s*[\[(]?\s*(calentamiento|warm[\- ]?up|fallo|failure|drop(?:\s*set)?|c|w|d|f)\s*[\])]?(?=$|[\s,;|])/;
  var RPE = /^\s*(?:@|rpe)\s*(\d+(?:[.,]\d+)?)(?!\s*(?:kg|lb))/;
  // descarta lecturas absurdas: «60x8 @8» no son 60 series
  function valid(k, m) {
    if (k === 'sxrk') return +m[1] <= 10 && num(m[3]) > 10;
    if (k === 'sxrn') return +m[1] <= 10 && +m[2] <= 30 && num(m[3]) > +m[2];
    if (k === 'sxrw' || k === 'sr') return +m[1] <= 12;
    return true;
  }
  function kgOf(v, unit) { return unit && /^l/.test(unit) ? Math.round(v * 0.4536 * 2) / 2 : v; }
  // Convierte un trozo de texto en series. Devuelve { sets, bad, rest }
  function sets(str) {
    var s = String(str).toLowerCase().replace(/\s+/g, ' '), out = [], bad = [], guard = 0;
    while (s.length && guard++ < 80) {
      var sep = s.match(/^[\s,;|\/+&]+(?![\d])|^[\s,;|]+/); if (sep) { s = s.slice(sep[0].length); continue; }
      var mult = 1, mm = s.match(/^(\d{1,2})\s*\*\s*/); if (mm) { mult = Math.min(20, +mm[1]); s = s.slice(mm[0].length); }
      var hit = null, m = null;
      for (var i = 0; i < PAT.length && !hit; i++) { m = s.match(PAT[i][1]); if (m && valid(PAT[i][0], m)) hit = PAT[i][0]; }
      if (!hit) { var junk = s.match(/^\S+/)[0]; bad.push(junk); s = s.slice(junk.length); continue; }
      s = s.slice(m[0].length);
      var list = [], one;
      if (hit === 'sxrw') { for (var a = 0; a < Math.min(20, +m[1]); a++) list.push({ w: kgOf(Math.abs(num(m[3])), m[4]), r: +m[2], sign: m[3].charAt(0) }); }
      else if (hit === 'wsxr') { for (var b = 0; b < Math.min(20, +m[3]); b++) list.push({ w: kgOf(Math.abs(num(m[1])), m[2]), r: +m[4], sign: m[1].charAt(0) }); }
      else if (hit === 'sxrn') { for (var e2 = 0; e2 < +m[1]; e2++) list.push({ w: num(m[3]), r: +m[2] }); }
      else if (hit === 'sxrk') { for (var c = 0; c < Math.min(20, +m[1]); c++) list.push({ w: num(m[3]), r: +m[2] }); }
      else if (hit === 'wr') { var pc = /^(pc|bw|peso|body)/.test(m[1]); one = { w: pc ? 0 : kgOf(Math.abs(num(m[1])), m[2]), r: +m[3], sign: pc ? '' : m[1].charAt(0) }; if (!pc && !m[2] && /^\d+$/.test(m[1]) && +m[1] <= 6) one._amb = +m[1]; list.push(one); }
      else if (hit === 'sr') { for (var d = 0; d < Math.min(20, +m[1]); d++) list.push({ w: 0, r: +m[2] }); }
      else if (hit === 'mmss') list.push({ w: 0, r: 0, sec: +m[1] * 60 + +m[2] });
      else if (hit === 'km') { one = { w: 0, r: 0, dist: num(m[1]) }; if (m[2]) one.sec = Math.round(num(m[2]) * 60); list.push(one); }
      else if (hit === 'time') list.push({ w: 0, r: 0, sec: Math.round(num(m[1]) * (m[2].charAt(0) === 'm' ? 60 : 1)) });
      else list.push({ w: 0, r: +m[1] });
      var tp = 'n', rpe = null, k2;
      for (var z = 0; z < 2; z++) {
        if ((k2 = s.match(RPE))) { var v = num(k2[1]); if (v >= 1 && v <= 10) rpe = v; s = s.slice(k2[0].length); }
        if ((k2 = s.match(TAG))) { var f = k2[1].charAt(0); tp = f === 'c' || f === 'w' ? 'w' : f === 'd' ? 'd' : 'f'; s = s.slice(k2[0].length); }
      }
      list.forEach(function (x) { x.tp = tp; if (rpe != null) x.rpe = rpe; for (var q = 0; q < mult; q++) out.push(JSON.parse(JSON.stringify(x))); });
    }
    return { sets: out, bad: bad };
  }
  function parseSet(tok) { var r = sets(tok); return r.sets.length && !r.bad.length ? r.sets : null; }

  /* ---------- fechas ---------- */
  var MES = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
  function timeIn(s) {
    var m = s.match(/(\d{1,2})[:.h](\d{2})\s*(a\.?\s?m\.?|p\.?\s?m\.?)?/i) || s.match(/\b(\d{1,2})\s*(am|pm)\b/i);
    if (!m) return null; var h = +m[1], mi = m[2] && /^\d+$/.test(m[2]) ? +m[2] : 0; var ap = (m[3] || (/^\d+$/.test(m[2] || '') ? '' : m[2]) || '').toLowerCase();
    if (/^p/.test(ap) && h < 12) h += 12; if (/^a/.test(ap) && h === 12) h = 0;
    return h < 24 && mi < 60 ? { h: h, m: mi } : null;
  }
  function dateIn(line, today) {
    var n = G.norm(line), y = +today.slice(0, 4), m, d, mo, yy = null, idx = -1, len = 0;
    if ((m = n.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { yy = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = n.match(/\b(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/)) && !/^\s*(x|kg|lb|k\b)/.test(n.slice(m.index + m[0].length)) && !/x\s*$/.test(n.slice(0, m.index))) { d = +m[1]; mo = +m[2]; if (m[3]) yy = +m[3] < 100 ? 2000 + +m[3] : +m[3]; }
    else if ((m = n.match(/\b(\d{1,2})\s*(?:de\s+)?(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic|jan|apr|aug|dec)[a-z]*\.?(?:\s*(?:de\s+)?(\d{4}))?/))) { d = +m[1]; mo = MES[m[2]]; if (m[3]) yy = +m[3]; }
    else if ((m = n.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?(?:\s*(\d{4}))?/))) { mo = MES[m[1]]; d = +m[2]; if (m[3]) yy = +m[3]; }
    else if (/\bhoy\b|\btoday\b/.test(n)) { return { ini: today, t: timeIn(line) }; }
    else if (/\bayer\b|\byesterday\b/.test(n)) { return { ini: G.addDays(today, -1), t: timeIn(line) }; }
    if (!m || !(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null;
    if (yy == null) { yy = y; var k = yy + '-' + pad(mo) + '-' + pad(d); if (k > today) yy--; }
    return { ini: yy + '-' + pad(mo) + '-' + pad(d), t: timeIn(line.slice(0)), at: m.index, len: m[0].length };
  }
  // Cabecera: línea con fecha (y opcionalmente hora, rutina y duración)
  function parseHeader(line, today) {
    var dt = dateIn(line, today); if (!dt) return null;
    if (sets(line.replace(/\d{1,2}[:.]\d{2}/g, '')).sets.length > 2 && /x\s*\d/i.test(line)) return null;
    var rest = line.replace(/\d{4}-\d{1,2}-\d{1,2}|\b\d{1,2}[\/.]\d{1,2}(?:[\/.]\d{2,4})?\b/, ' ').replace(/(\d{1,2})[:.h](\d{2})\s*(a\.?\s?m\.?|p\.?\s?m\.?)?/i, ' ');
    var parts = rest.split(/\s*[·|•,]\s*|\s+-\s+|\s+at\s+|\s+a las\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var t = '', dur = null;
    parts.forEach(function (p) {
      var dm = p.match(/^(\d+)\s*(min|m|mins|minutos)$/i), hm = p.match(/^(\d+)\s*h(?:\s*(\d+))?/i);
      if (dm) dur = +dm[1]; else if (hm) dur = +hm[1] * 60 + (+hm[2] || 0);
      else if (!t && !/^(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|monday|tuesday|wednesday|thursday|friday|saturday|sunday|hoy|ayer|today|yesterday)$/i.test(p) && !/\d/.test(p) && !/^(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|jan|apr|aug|dec)/i.test(G.norm(p))) t = p;
    });
    var tm = dt.t || { h: 12, m: 0 };
    return { ini: dt.ini + 'T' + pad(tm.h) + ':' + pad(tm.m), t: t, dur: dur };
  }

  /* ---------- texto completo ---------- */
  function setLine(line) {
    var tp = null, s = line, m;
    if ((m = s.match(/^(?:set|serie|s)\s*\d+\s*(?:\(([^)]*)\))?\s*[:.)\-]\s*/i))) { s = s.slice(m[0].length); if (m[1]) tp = m[1]; }
    else if ((m = s.match(/^(warm[\- ]?up|calentamiento|drop\s*set|fallo|failure)(?:\s*(?:set|serie))?\s*\d*\s*[:.)\-]\s*/i))) { s = s.slice(m[0].length); tp = m[1]; }
    else if (!/^(pc|bw|peso corporal|[+\-−]?\d)/i.test(s)) return null;
    var r = sets(s); if (!r.sets.length || (r.bad.length && !m)) return null;
    if (tp) { var f = G.norm(tp).charAt(0); var t2 = f === 'c' || f === 'w' ? 'w' : f === 'd' ? 'd' : f === 'f' ? 'f' : null; if (t2) r.sets.forEach(function (x) { x.tp = t2; }); }
    return r;
  }
  function splitNameSets(line) {
    var re = /\s(?=(?:pc|bw|[+\-−]?\d))/gi, m;
    while ((m = re.exec(line))) {
      var name = line.slice(0, m.index).trim(), rest = line.slice(m.index + 1);
      if (!name || /^\d/.test(name)) continue;
      var r = sets(rest); if (r.sets.length && !r.bad.length) return { name: name.replace(/[:\-–]+$/, '').trim(), sets: r.sets };
    }
    return null;
  }
  function parse(text, todayKey) {
    var lines = String(text || '').replace(/\r/g, '').replace(/ /g, ' ').replace(/[×✕]/g, 'x').replace(/[–—]/g, '-').split('\n');
    var out = [], errors = [], cur = null, pending = null;
    function start(h) { cur = { t: h ? h.t || 'Entreno' : 'Entreno', ini: h ? h.ini : todayKey + 'T12:00', dur: h ? h.dur : null, nota: '', src: 'texto', ej: [], _noDate: !h }; out.push(cur); }
    function add(name, ss) {
      if (!cur) start(null);
      var n = canon(name), en = G.resolve(n, {});
      // «3x12» sin kg: en ejercicios de peso corporal o compuestos con barra son series × repeticiones
      var amb = en.kind !== 'w' || en.cat === 'c';
      ss = ss.reduce(function (acc, s) { if (s._amb && amb) { for (var q = 0; q < s._amb; q++) acc.push({ w: 0, r: s.r, tp: s.tp, rpe: s.rpe }); } else acc.push(s); return acc; }, []);
      ss.forEach(function (s) { delete s.sign; delete s._amb; if (s.rpe == null) delete s.rpe; });
      var last = cur.ej[cur.ej.length - 1];
      if (last && last.n === n) last.s = last.s.concat(ss); else cur.ej.push({ n: n, s: ss });
    }
    var clean = lines.map(function (raw) { return raw.replace(/^\s*(?:[-*•▪◦>]|\d+[.)])\s+/, '').replace(/\s+/g, ' ').trim(); });
    clean.forEach(function (line, i) {
      if (!line) return;
      if (/^https?:\/\//i.test(line) || /^@\w+$/.test(line) || /hevy\.com|#hevy|hevyapp|strong app|^\W+$/i.test(line)) return;
      if (/^#\s*hierro/i.test(line)) { if (cur && cur.ej.length) cur = null; return; }
      var k = line.match(/^(t[ií]tulo|rutina|duraci[oó]n|nota|notas|title|notes?)\s*:\s*(.*)$/i);
      if (k) { if (!cur) start(null); var key = G.norm(k[1]); if (/^not/.test(key)) cur.nota = k[2]; else if (/^dura/.test(key)) { var dm = k[2].match(/\d+/); if (dm) cur.dur = +dm[0]; } else cur.t = k[2] || cur.t; return; }
      var sl = setLine(line);
      if (sl) {
        var target = pending || (cur && cur.ej.length ? cur.ej[cur.ej.length - 1].n : null);
        if (!target) { errors.push({ line: i + 1, text: line, msg: 'Series sin ejercicio: pon el nombre antes' }); return; }
        add(target, sl.sets); if (sl.bad.length) errors.push({ line: i + 1, text: line, msg: 'No entiendo: ' + sl.bad.join(', ') }); return;
      }
      var h = parseHeader(line, todayKey);
      if (h) { pending = null; if (cur && !cur.ej.length) { cur.ini = h.ini; if (h.t) cur.t = h.t; if (h.dur) cur.dur = h.dur; cur._noDate = false; } else start(h); return; }
      var c = line.indexOf(':');
      if (c > 0 && !/^\d/.test(line) && !/\d:\d{2}/.test(line.slice(c - 1, c + 3))) {
        var name = line.slice(0, c).trim(), rest = line.slice(c + 1).trim();
        if (!rest) { pending = name; if (!cur) start(null); return; }
        var r = sets(rest.replace(/,\s+/g, ', '));
        if (r.sets.length) { add(name, r.sets); pending = null; if (r.bad.length) errors.push({ line: i + 1, text: line, msg: 'No entiendo: ' + r.bad.join(', ') }); return; }
      }
      var sp = splitNameSets(line);
      if (sp) { add(sp.name, sp.sets); pending = null; return; }
      var next = clean.slice(i + 1).find(function (x) { return !!x; });
      if (!/\d/.test(line) && ((G.resolve(line, {}).known) || (next && setLine(next)))) { pending = line.replace(/:$/, ''); if (!cur) start(null); return; }
      if (!cur || !cur.ej.length) { if (!cur) start(null); if (cur.t === 'Entreno' && line.length <= 40 && !/\d{2,}/.test(line)) { cur.t = line; return; } }
      errors.push({ line: i + 1, text: line, msg: 'No entiendo esta línea' });
    });
    out = out.filter(function (w) { return w.ej.length; });
    return { workouts: out, errors: errors };
  }

  function fmtW(x) { return String(Math.round(x * 100) / 100); }
  function toText(w) {
    var L = [w.ini.slice(0, 10) + ' ' + (w.ini.slice(11, 16) || '12:00') + ' · ' + (w.t || 'Entreno') + (w.dur ? ' · ' + w.dur + ' min' : '')];
    (w.ej || []).forEach(function (e) {
      var en = G.resolve(e.n, {});
      var ss = (e.s || []).map(function (s) {
        var tag = s.tp === 'w' ? ' C' : s.tp === 'd' ? ' D' : s.tp === 'f' ? ' F' : '', rpe = s.rpe != null ? ' @' + s.rpe : '';
        if (en.kind === 't') return (s.sec || 0) + 's' + tag;
        if (en.kind === 'd') return (s.dist ? s.dist + 'km ' : '') + (s.sec ? Math.round(s.sec / 60) + 'min' : '') + tag;
        var wt = en.kind === 'bw' ? (s.w ? '+' + fmtW(s.w) : 'PC') : en.kind === 'as' ? '-' + fmtW(s.w || 0) : en.kind === 'r' ? '' : fmtW(s.w || 0);
        return (wt ? wt + 'x' : '') + s.r + rpe + tag;
      });
      L.push((en.known ? en.es : e.n) + ': ' + ss.join(', '));
    });
    if (w.nota) L.push('Nota: ' + w.nota);
    return L.join('\n');
  }

  root.Paste = { parse: parse, toText: toText, canon: canon, sets: sets, parseSet: parseSet, loose: loose };
})(window);
