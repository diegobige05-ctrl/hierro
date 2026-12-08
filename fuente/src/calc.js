/* Motor de cálculo: 1RM, rangos, récords y estadísticas. Sin acceso al DOM. */
(function (root) {
  const G = root.GYM;
  // 10 rangos nobiliarios en 5 colores. Umbrales en la escala 0–1000: los primeros llegan rápido, los últimos cuestan muchísimo.
  // Anclas de la escala: Principiante 125, Novato 300, Intermedio 475, Avanzado 675, Élite 850 (Strength Level).
  // Emperador (900) queda por encima de Élite: nivel de competición.
  const RANKS = ['Campesino', 'Escudero', 'Caballero', 'Barón', 'Conde', 'Marqués', 'Duque', 'Príncipe', 'Rey', 'Emperador'];
  const RANK_MIN = [0, 60, 125, 210, 300, 400, 475, 600, 760, 900];
  const GROUP_NAMES = ['Gris', 'Verde', 'Azul', 'Morado', 'Dorado'];
  const GROUP_COLORS = ['#aab3bf', '#3fcf7f', '#4f8dff', '#b07cff', '#f5c542'];
  const RANK_COLORS = RANKS.map((_, i) => GROUP_COLORS[i >> 1]);
  const LEVELS = ['Principiante', 'Novato', 'Intermedio', 'Avanzado', 'Élite'];
  const ANCH = [0, 125, 300, 475, 675, 850];

  /* ---------- fechas (siempre locales) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parseDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const parseIni = s => { const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0)) : null; };
  const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const diffDays = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
  const mondayOf = k => addDays(k, -((parseDay(k).getDay() + 6) % 7));
  const weekIndex = k => Math.floor(diffDays('2024-01-01', mondayOf(k)) / 7);

  /* ---------- 1RM ---------- */
  const FORMULAS = {
    Epley: r => 1 + r / 30,
    Brzycki: r => 36 / (37 - r),
    Lombardi: r => Math.pow(r, 0.10),
    Mayhew: r => 100 / (52.2 + 41.9 * Math.exp(-0.055 * r)),
    Wathan: r => 100 / (48.8 + 53.8 * Math.exp(-0.075 * r))
  };
  const GF = [0, 1];
  for (let r = 2; r <= 30; r++) { let s = 0; for (const f of Object.values(FORMULAS)) s += f(r); GF[r] = s / 5; }
  const repsOk = r => r >= 1 && r <= 30;
  const e1rm = (load, r) => (load > 0 && repsOk(r)) ? load * GF[Math.round(r)] : 0;
  function e1rmAll(load, r) {
    const o = {};
    for (const [k, f] of Object.entries(FORMULAS)) o[k] = r <= 1 ? load : load * f(r);
    o.Media = e1rm(load, r);
    return o;
  }
  const loadForReps = (e1, r) => e1 / GF[r];
  function repsFor(load, e1) { for (let r = 30; r >= 1; r--) if (e1rm(load, r) <= e1 + 1e-9) return r; return 0; }
  function repsToReach(load, target) { for (let r = 1; r <= 30; r++) if (e1rm(load, r) >= target - 1e-9) return r; return null; }

  /* ---------- coeficientes ---------- */
  function ageCoef(a) {
    if (!a) return 1;
    const J = { 14: 1.23, 15: 1.18, 16: 1.13, 17: 1.08, 18: 1.06, 19: 1.04, 20: 1.03, 21: 1.02, 22: 1.01 };
    if (a < 14) return 1.23;
    if (a < 23) return J[Math.floor(a)];
    if (a <= 40) return 1;
    const T = [[40, 1], [45, 1.068], [50, 1.147], [55, 1.24], [60, 1.36], [65, 1.5], [70, 1.68], [80, 2.1]];
    for (let i = 1; i < T.length; i++) if (a <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (a - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
    return 2.1;
  }
  function dotsCoef(bw, sex) {
    const c = sex === 'm' ? [-0.0000010706, 0.0005158568, -0.1126655495, 13.6175032, -57.96288] : [-0.0000010930, 0.0007391293, -0.1918759221, 24.0900756, -307.75076];
    const b = Math.min(Math.max(bw, 40), sex === 'm' ? 150 : 210);
    return 500 / (c[0] * b ** 4 + c[1] * b ** 3 + c[2] * b ** 2 + c[3] * b + c[4]);
  }

  /* ---------- estándares y puntuación ---------- */
  function levels(e, bw, sex) {
    if (!e || !e.std) return null;
    const [base, f] = String(e.std).split(':'); const k = +f || 1;
    let L;
    if (G.REF75[base]) {
      L = G.REF75[base].map((v, i) => v * k * Math.pow(bw / 75, G.BW_EXP[i]));
      if (sex === 'm') L = L.map(v => v * (G.LOWER_BASE[base] ? 0.68 : 0.58));
    } else if (G.BW_MULT[base]) {
      L = G.BW_MULT[base].map(m => m * k * bw);
      if (sex === 'm') L = L.map(v => v * 0.8);
    } else return null;
    return L;
  }
  const isExact = e => !!e && !!e.std && /:1$/.test(e.std) && e.known && !e.custom && ['bench', 'squat', 'deadlift', 'ohp', 'curl', 'row', 'clean'].includes(e.std.split(':')[0]);
  function scoreFrom(load, L) {
    if (!L || !(load > 0)) return 0;
    if (load >= L[4]) return Math.min(1000, 850 + 150 * (load - L[4]) / (L[4] * 0.25));
    const xs = [0, ...L];
    for (let i = 1; i < xs.length; i++) if (load <= xs[i]) return ANCH[i - 1] + (ANCH[i] - ANCH[i - 1]) * (load - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return 0;
  }
  function loadForScore(s, L) {
    if (s >= 850) return L[4] * (1 + 0.25 * (Math.min(s, 1000) - 850) / 150);
    const xs = [0, ...L];
    for (let i = 1; i < 6; i++) if (s <= ANCH[i]) return xs[i - 1] + (xs[i] - xs[i - 1]) * (s - ANCH[i - 1]) / (ANCH[i] - ANCH[i - 1]);
    return L[4];
  }
  function rankOf(score) {
    score = Math.max(0, Math.min(1000, score || 0));
    let r = 0; for (let i = 0; i < RANK_MIN.length; i++) if (score >= RANK_MIN[i] - 1e-9) r = i;
    const top = r === RANKS.length - 1, next = top ? 1000 : RANK_MIN[r + 1];
    return {
      tier: r, r, g: r >> 1, num: r + 1, name: RANKS[r], label: 'Rango ' + (r + 1) + ' · ' + RANKS[r], color: RANK_COLORS[r], group: GROUP_NAMES[r >> 1],
      next, toNext: top ? 0 : Math.max(0, next - score), pct: top ? Math.min(1, (score - RANK_MIN[r]) / (1000 - RANK_MIN[r])) : Math.min(1, (score - RANK_MIN[r]) / (next - RANK_MIN[r])),
      nextLabel: top ? null : 'Rango ' + (r + 2) + ' · ' + RANKS[r + 1], nextName: top ? null : RANKS[r + 1], score
    };
  }
  const rankAt = t => rankOf(RANK_MIN[Math.max(0, Math.min(RANKS.length - 1, t))] + 0.01);
  function levelName(load, L) {
    if (!L) return null;
    let i = -1; for (let k = 0; k < 5; k++) if (load >= L[k]) i = k;
    return i < 0 ? 'Por debajo de principiante' : LEVELS[i];
  }
  // Nivel esperado según el tiempo entrenando (definiciones de Strength Level: 1 mes principiante, 6 meses novato, 2 años intermedio, 5 años avanzado)
  function expectedScore(months) {
    const P = [[1, 125], [6, 300], [24, 475], [60, 675]];
    if (!(months > 0)) return 0;
    if (months <= 1) return 125 * months;
    for (let i = 1; i < P.length; i++) if (months <= P[i][0]) {
      const a = Math.log(P[i - 1][0]), b = Math.log(P[i][0]);
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (Math.log(months) - a) / (b - a);
    }
    return 675;
  }
  function percentile(score) {
    const P = [[0, 0], [125, 5], [300, 20], [475, 50], [675, 80], [850, 95], [1000, 99.5]];
    for (let i = 1; i < P.length; i++) if (score <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (score - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    return 99.5;
  }

  const setLoad = (kind, w, bw) => kind === 'w' ? (+w || 0) : kind === 'bw' ? bw + (+w || 0) : kind === 'as' ? Math.max(0, bw - (+w || 0)) : 0;
  const incOf = e => {
    if (e.kind === 'as') return 5;
    if (e.equip === 'db') return 2;
    if (/leg press|prensa|hack|calf press|gemelos en prensa|belt squat/i.test(e.hevy + ' ' + e.es)) return 5;
    return 2.5;
  };
  const roundUp = (v, inc) => Math.ceil(v / inc - 1e-9) * inc;
  const roundTo = (v, inc) => Math.round(v / inc) * inc;

  function linreg(pts) {
    const n = pts.length; if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
    const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-9) return null;
    const slope = (n * sxy - sx * sy) / d; return { slope, icpt: (sy - slope * sx) / n };
  }
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;

  const DOTS_LIFTS = {
    squat: ['Squat (Barbell)', 'Full Squat'],
    bench: ['Bench Press (Barbell)'],
    deadlift: ['Deadlift (Barbell)', 'Sumo Deadlift']
  };
  const MAIN_LIFTS = [['bench', 'Banca', ['Bench Press (Barbell)']], ['squat', 'Sentadilla', ['Squat (Barbell)', 'Full Squat']], ['deadlift', 'Peso muerto', ['Deadlift (Barbell)', 'Sumo Deadlift']], ['ohp', 'Press militar', ['Overhead Press (Barbell)']]];

  /* ========================================================= */
  function analyze(state, nowDate) {
    const now = nowDate || new Date();
    const today = dayKey(now);
    const P = Object.assign({ sexo: 'h', edad: 21, altura: 182 }, state.profile || {});
    const sex = P.sexo === 'm' ? 'm' : 'h';
    const age = (+P.edad || 21) + (P.edadRef ? Math.max(0, Math.floor(diffDays(P.edadRef, today) / 365.25)) : 0);
    const ageC = ageCoef(age);
    const custom = state.custom || {};
    const entryCache = new Map();
    const entry = n => { if (!entryCache.has(n)) entryCache.set(n, G.resolve(n, custom)); return entryCache.get(n); };

    /* peso corporal */
    const bws = (state.bw || []).filter(b => b && b.fecha && +b.kg > 0).map(b => ({ fecha: String(b.fecha).slice(0, 10), kg: +b.kg, nota: b.nota || '' }))
      .sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    const defBW = bws.length ? bws[bws.length - 1].kg : 73;
    function bwAt(k) {
      if (!bws.length) return defBW;
      let v = bws[0].kg;
      for (const b of bws) { if (b.fecha <= k) v = b.kg; else break; }
      return v;
    }
    const bwNow = bwAt(today);

    /* entrenos */
    const ws = (state.workouts || []).filter(w => w && w.ini && parseIni(w.ini) && Array.isArray(w.ej))
      .map(w => ({ ...w })).sort((a, b) => a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : 0);
    const ex = new Map(); // key → stats
    const prs = [];
    const prEx = []; // un "récord" = un ejercicio mejorado en una sesión (agrupa 1RM, peso, reps y volumen)
    const daily = new Map();

    for (const w of ws) {
      w.date = parseIni(w.ini); w.day = w.ini.slice(0, 10);
      const bw = bwAt(w.day); w.bw = bw;
      let dur = +w.dur || 0;
      if (!dur && w.fin) { const f = parseIni(w.fin); if (f) dur = Math.round((f - w.date) / 6e4); }
      w.durMin = dur > 0 && dur < 600 ? dur : 0;
      w.vol = 0; w.nSets = 0; w.nReps = 0; w.prs = []; w.msets = {};
      w.exs = [];
      for (const e of w.ej) {
        if (!e || !e.n) continue;
        const en = entry(e.n);
        const L = levels(en, bw, sex);
        const X = { key: e.n, en, sets: [], vol: 0, best: null, top: 0, work: 0, nota: e.nota || '' };
        for (const s0 of (e.s || [])) {
          const tp = s0.tp || 'n'; const r = Math.round(+s0.r || 0); const wt = +s0.w || 0;
          const load = setLoad(en.kind, wt, bw);
          const warm = tp === 'w';
          const e1 = (!warm && ['w', 'bw', 'as'].includes(en.kind)) ? e1rm(load, r) : 0;
          const sc = e1 && L ? scoreFrom(e1 * ageC, L) : null;
          const vol = warm ? 0 : (['w', 'bw', 'as'].includes(en.kind) ? load * r : 0);
          const S = { w: wt, r, rpe: s0.rpe != null && s0.rpe !== '' ? +s0.rpe : null, tp, load, e1, sc, vol, sec: +s0.sec || 0, dist: +s0.dist || 0 };
          X.sets.push(S);
          if (!warm && (r > 0 || S.sec > 0 || S.dist > 0)) {
            X.work++; w.nSets++; w.nReps += r;
            if (r > 0 || S.sec > 0) {
              for (const m of en.prim) w.msets[m] = (w.msets[m] || 0) + 1;
              for (const m of en.sec) w.msets[m] = (w.msets[m] || 0) + 0.5;
            }
          }
          X.vol += vol;
          if (e1 && (!X.best || e1 > X.best.e1)) X.best = S;
          if (!warm && load > X.top && r > 0) X.top = load;
        }
        w.vol += X.vol;
        w.exs.push(X);
      }
      w.density = w.durMin ? w.vol / w.durMin : 0;
      w.prCount = 0;
      const d = daily.get(w.day) || { vol: 0, n: 0, wids: [], sets: 0 };
      d.vol += w.vol; d.n++; d.wids.push(w.id); d.sets += w.nSets; daily.set(w.day, d);

      /* récords (frente a todo lo anterior a esta sesión) */
      for (const X of w.exs) {
        let st = ex.get(X.key);
        if (!st) { st = { key: X.key, en: X.en, sessions: [], best: null, repRec: {}, volSess: null, volSet: null, maxW: null, firstDay: w.day }; ex.set(X.key, st); }
        const first = st.sessions.length === 0;
        const ev = [];
        if (X.best && !first && (!st.best || X.best.e1 > st.best.e1 + 1e-6)) ev.push({ type: 'e1', value: X.best.e1, prev: st.best ? st.best.e1 : 0, w: X.best.w, r: X.best.r });
        if (X.en.kind === 'w' || X.en.kind === 'bw') {
          const top = X.sets.filter(s => s.tp !== 'w' && s.r > 0 && s.w > 0).reduce((m, s) => Math.max(m, s.w), 0);
          if (top > 0 && !first && (st.maxW == null || top > st.maxW + 1e-6)) ev.push({ type: 'peso', value: top, prev: st.maxW || 0 });
          if (top > 0 && (st.maxW == null || top > st.maxW)) st.maxW = top;
        }
        for (const s of X.sets) {
          if (s.tp === 'w' || !s.e1 || s.r > 12) continue;
          const prev = st.repRec[s.r];
          if (!first && (!prev || s.load > prev.load + 1e-6) && !ev.some(e => e.type === 'reps' && e.r === s.r)) ev.push({ type: 'reps', r: s.r, value: s.load, w: s.w, prev: prev ? prev.load : 0 });
          for (let k = 1; k <= s.r; k++) if (!st.repRec[k] || s.load > st.repRec[k].load) st.repRec[k] = { load: s.load, w: s.w, r: s.r, day: w.day, wid: w.id };
        }
        if (X.vol > 0 && !first && st.volSess && X.vol > st.volSess.v + 1e-6) ev.push({ type: 'vol', value: X.vol, prev: st.volSess.v });
        // repRec con reps 13-30 también cuentan para el récord de 1–12 reps (≥ reps)
        for (const s of X.sets) if (s.tp !== 'w' && s.e1 && s.r > 12) for (let k = 1; k <= 12; k++) if (!st.repRec[k] || s.load > st.repRec[k].load) st.repRec[k] = { load: s.load, w: s.w, r: s.r, day: w.day, wid: w.id };
        if (X.best && (!st.best || X.best.e1 > st.best.e1)) st.best = { ...X.best, day: w.day, wid: w.id };
        if (X.vol > 0 && (!st.volSess || X.vol > st.volSess.v)) st.volSess = { v: X.vol, day: w.day, wid: w.id };
        for (const s of X.sets) if (s.vol > 0 && (!st.volSet || s.vol > st.volSet.v)) st.volSet = { v: s.vol, w: s.w, r: s.r, day: w.day, wid: w.id };
        st.sessions.push({ wid: w.id, day: w.day, e1: X.best ? X.best.e1 : 0, best: X.best, top: X.top, vol: X.vol, work: X.work, bw: w.bw, sets: X.sets, reps: X.sets.filter(s => s.tp !== 'w').reduce((a, s) => a + s.r, 0) });
        for (const e of ev) { const p = { ...e, key: X.key, name: X.en.es, wid: w.id, day: w.day }; prs.push(p); w.prs.push(p); }
        X.prs = ev; X.first = first;
        if (ev.length) { prEx.push({ key: X.key, name: X.en.es, wid: w.id, day: w.day, ev }); w.prCount++; }
      }
    }

    /* estadísticas por ejercicio */
    const exList = [];
    for (const st of ex.values()) {
      const en = st.en;
      st.name = en.es; st.count = st.sessions.length; st.lastDay = st.sessions[st.count - 1].day;
      st.L = levels(en, bwNow, sex);
      st.exact = isExact(en);
      st.lifts = ['w', 'bw', 'as'].includes(en.kind) && !!st.best;
      st.score = st.L && st.best ? scoreFrom(st.best.e1 * ageC, st.L) : null;
      st.rank = st.score != null ? rankOf(st.score) : null;
      st.level = st.L && st.best ? levelName(st.best.e1 * ageC, st.L) : null;
      const pts = st.sessions.filter(s => s.e1 > 0);
      const recent = pts.filter(s => diffDays(s.day, today) <= 42);
      const use = recent.length >= 3 && diffDays(recent[0].day, recent[recent.length - 1].day) >= 7 ? recent
        : (pts.length >= 3 && diffDays(pts[0].day, pts[pts.length - 1].day) >= 7 ? pts : null);
      st.rate = null;
      if (use) {
        const lr = linreg(use.map(s => [diffDays(today, s.day), s.e1]));
        if (lr) st.rate = { kgw: lr.slope * 7, pctw: lr.slope * 7 / mean(use.map(s => s.e1)) * 100, n: use.length, from: use[0].day, now: lr.icpt };
      }
      // estancamiento: 3+ sesiones y 10+ días sin nuevo récord de 1RM
      st.stall = null;
      if (pts.length >= 4) {
        let lastPR = 0, best = 0;
        pts.forEach((s, i) => { if (s.e1 > best + 1e-6) { best = s.e1; lastPR = i; } });
        const since = pts.length - 1 - lastPR;
        const days = diffDays(pts[lastPR].day, pts[pts.length - 1].day);
        if (since >= 3 && days >= 10) st.stall = { sessions: since, days, best, since: pts[lastPR].day };
      }
      st.relative = st.best ? st.best.e1 / bwNow : null;
      // proyección
      if (st.best && st.rate) {
        const base = st.best.e1; const kd = st.rate.kgw / 7;
        st.proj = [4, 8, 12].map(wk => ({ wk, e1: Math.max(0, base + kd * wk * 7) }));
        if (st.L && kd > 0 && st.rank && st.rank.nextLabel) {
          const need = loadForScore(st.rank.next, st.L) / ageC;
          const days = Math.max(0, (need - base) / kd);
          st.nextDate = days < 3650 ? addDays(today, Math.ceil(days)) : null;
        }
      }
      // lo que falta para el siguiente rango
      if (st.L && st.best && st.rank && st.rank.nextLabel) st.need = needFor(st, st.rank.next + 0.01);
      // tabla de cargas
      if (st.best) st.loadTable = [1, 3, 5, 8, 10, 12].map(r => { const ld = loadForReps(st.best.e1, r); return { r, load: ld, w: en.kind === 'w' ? ld : en.kind === 'bw' ? ld - bwNow : bwNow - ld }; });
      st.reco = recommend(st, en);
      st.trend = null;
      if (pts.length >= 2) {
        const last28 = pts.filter(s => diffDays(s.day, today) <= 28), before = pts.filter(s => diffDays(s.day, today) > 28);
        if (last28.length && before.length) { const a = Math.max(...before.map(s => s.e1)), b = Math.max(...last28.map(s => s.e1)); st.trend = (b - a) / a * 100; }
      }
      st.expected = null;
      exList.push(st);
    }
    exList.sort((a, b) => b.lastDay < a.lastDay ? -1 : b.lastDay > a.lastDay ? 1 : b.count - a.count);

    function needFor(st, targetScore) {
      const en = st.en; const needLoad = loadForScore(Math.min(1000, targetScore), st.L) / ageC;
      const inc = incOf(en); const out = { e1: needLoad, opts: [], key: st.key, name: st.name, kind: en.kind };
      for (const r of [1, 3, 5, 8, 10, 12]) {
        const ld = loadForReps(needLoad, r);
        if (en.kind === 'w') out.opts.push({ r, w: roundUp(ld, inc) });
        else if (en.kind === 'bw') { const add = ld - bwNow; out.opts.push({ r, w: add <= 0 ? 0 : roundUp(add, 2.5), bwOnly: add <= 0 }); }
        else if (en.kind === 'as') { const asst = bwNow - ld; out.opts.push({ r, w: Math.max(0, Math.floor(asst / 5) * 5), assist: true }); }
      }
      const lastS = st.sessions[st.sessions.length - 1];
      if (lastS && lastS.top > 0) { const rr = repsToReach(lastS.top, needLoad); out.atTop = { load: lastS.top, w: en.kind === 'w' ? lastS.top : null, r: rr }; }
      return out;
    }
    function recommend(st, en) {
      const last = st.sessions[st.sessions.length - 1];
      if (!last || !['w', 'bw', 'as'].includes(en.kind)) return null;
      const work = last.sets.filter(s => s.tp !== 'w' && s.r > 0);
      if (!work.length) return null;
      const reps = work.map(s => s.r).sort((a, b) => a - b); const med = reps[Math.floor(reps.length / 2)];
      let lo = en.cat === 'i' ? 8 : 6, hi = en.cat === 'i' ? 12 : 10;
      if (med <= 5) { lo = 3; hi = 6; } else if (med >= 14) { lo = 12; hi = 20; }
      const inc = incOf(en);
      const W = en.kind === 'as' ? Math.min(...work.map(s => s.w)) : Math.max(...work.map(s => s.w));
      const atW = work.filter(s => s.w === W);
      const minR = Math.min(...atW.map(s => s.r));
      const rpeTop = atW.map(s => s.rpe).filter(x => x != null);
      const hard = rpeTop.length && Math.max(...rpeTop) >= 9.5;
      const fmt = x => (Math.round(x * 100) / 100).toString().replace('.', ',');
      let txt, w2 = W, r2;
      if (en.kind === 'as') {
        if (minR >= hi) { w2 = Math.max(0, W - inc); r2 = lo; txt = `Baja la asistencia a ${fmt(w2)} kg y busca ${lo}–${hi} reps.`; }
        else { r2 = Math.min(hi, minR + 1); txt = `Mantén ${fmt(W)} kg de asistencia e intenta ${r2} reps en todas las series.`; }
      } else if (minR >= hi && !hard) {
        w2 = W + inc; r2 = lo;
        txt = en.kind === 'bw' && W === 0 ? `Añade ${fmt(inc)} kg de lastre y busca ${lo}–${hi} reps.` : `Sube a ${fmt(w2)} kg y apunta a ${lo} reps; cuando llegues a ${hi} en todas las series, vuelve a subir.`;
      } else if (minR < lo - 1 && hard) {
        w2 = Math.max(0, roundTo(W * 0.95, inc)); r2 = lo;
        txt = `La última vez fue muy duro (RPE ≥ 9,5) y no llegaste a ${lo} reps: prueba ${fmt(w2)} kg × ${lo}.`;
      } else {
        r2 = Math.min(hi, minR + 1);
        txt = en.kind === 'bw' && W === 0 ? `Sin lastre: intenta ${r2} reps en todas las series (objetivo ${lo}–${hi}).`
          : `Mantén ${fmt(W)} kg${en.kind === 'bw' ? ' de lastre' : ''} e intenta ${r2} reps en todas las series (objetivo ${lo}–${hi}).`;
      }
      return { w: w2, r: r2, lo, hi, txt, base: { w: W, minR, sets: work.length, day: last.day } };
    }

    /* músculos */
    const trainedDays = [...daily.keys()].sort();
    const firstDay = trainedDays[0] || null;
    const startDay = P.inicio && /^\d{4}-\d{2}-\d{2}$/.test(P.inicio) ? (firstDay && P.inicio > firstDay ? firstDay : P.inicio) : firstDay;
    const monthsTraining = startDay ? Math.max(0.1, diffDays(startDay, today) / 30.44) : 0;
    const expScore = expectedScore(monthsTraining);

    const muscles = {};
    for (const [id] of G.MUSCLES) muscles[id] = { id, name: G.MUSCLE_NAME[id], sets7: 0, setsWeeks: [], days: new Set(), last: null, exs: [], score: null };
    const weekStarts = []; { let m = mondayOf(today); for (let i = 0; i < 12; i++) { weekStarts.unshift(m); m = addDays(m, -7); } }
    for (const w of ws) {
      const dd = diffDays(w.day, today);
      for (const [m, v] of Object.entries(w.msets)) {
        const M = muscles[m]; if (!M) continue;
        if (dd >= 0 && dd < 7) M.sets7 += v;
        if (dd >= 0 && dd < 28) M.days.add(w.day);
        if (!M.last || w.day > M.last) M.last = w.day;
      }
    }
    for (const M of Object.values(muscles)) {
      M.weeks = weekStarts.map(ws0 => ws.filter(w => w.day >= ws0 && w.day < addDays(ws0, 7)).reduce((a, w) => a + (w.msets[M.id] || 0), 0));
      const last4 = []; for (let i = 0; i < 4; i++) { const a = addDays(today, -7 * (i + 1) + 1), b = addDays(today, -7 * i); last4.push(ws.filter(w => w.day >= a && w.day <= b).reduce((s, w) => s + (w.msets[M.id] || 0), 0)); }
      const span = firstDay ? Math.min(4, Math.max(1, Math.ceil((diffDays(firstDay, today) + 1) / 7))) : 4;
      M.avg4 = last4.slice(0, span).reduce((a, b) => a + b, 0) / span;
      M.freq = M.days.size / Math.min(4, span);
      M.since = M.last ? diffDays(M.last, today) : null;
      M.target = G.SET_TARGET[M.id];
      M.status = M.sets7 < M.target[0] ? 'bajo' : M.sets7 > M.target[1] ? 'alto' : 'ok';
      const scored = exList.filter(st => st.score != null && st.en.prim.includes(M.id)).sort((a, b) => b.score - a.score);
      M.exs = exList.filter(st => st.en.prim.includes(M.id) || st.en.sec.includes(M.id));
      M.scored = scored;
      if (scored.length) {
        M.score = mean(scored.slice(0, 2).map(s => s.score)); M.rank = rankOf(M.score);
        if (M.rank.nextLabel) {
          const T = M.rank.next + 0.01, A = scored[0], B = scored[1];
          let pick = A, sc = T;
          if (B) { const needB = 2 * T - A.score; if (needB <= 1000) { pick = B; sc = needB; } else { pick = A; sc = Math.min(1000, 2 * T - B.score); } }
          M.need = needFor(pick, sc);
        }
      }
      delete M.days;
    }
    const groups = G.GROUPS.map(g => {
      const sc = g.m.map(m => muscles[m].score).filter(x => x != null);
      const s = sc.length ? mean(sc) : null;
      return { ...g, score: s, rank: s != null ? rankOf(s) : null };
    });
    const gs = groups.filter(g => g.id !== 'core' && g.score != null);
    const globalScore = gs.length ? mean(gs.map(g => g.score)) : null;
    const global = globalScore != null ? { ...rankOf(globalScore), groups: gs.length, provisional: gs.length < 3 } : null;
    const withScore = Object.values(muscles).filter(m => m.score != null).sort((a, b) => b.score - a.score);
    const strongest = withScore[0] || null, weakest = withScore.length > 1 ? withScore[withScore.length - 1] : null;

    /* equilibrios (últimos 28 días, series efectivas) */
    const sets28 = {}; for (const [id] of G.MUSCLES) sets28[id] = 0;
    for (const w of ws) if (diffDays(w.day, today) >= 0 && diffDays(w.day, today) < 28) for (const [m, v] of Object.entries(w.msets)) sets28[m] = (sets28[m] || 0) + v;
    const sum = arr => arr.reduce((a, m) => a + (sets28[m] || 0), 0);
    const bal = (name, a, b, an, bn, lo, hi, perMuscle) => {
      let A = sum(a), B = sum(b);
      if (perMuscle) { A /= a.length; B /= b.length; }
      const ratio = B > 0 ? A / B : null;
      return { name, an, bn, A, B, ratio, lo, hi, ok: ratio != null && ratio >= lo && ratio <= hi, empty: A + B === 0 };
    };
    const balances = [
      bal('Empuje / tirón', G.PUSH, G.PULL, 'Empuje', 'Tirón', 0.8, 1.2),
      bal('Cuádriceps / isquios', ['cuadriceps'], ['isquios'], 'Cuádriceps', 'Isquios', 0.8, 1.5),
      bal('Tren superior / inferior', G.UPPER, G.LOWER, 'Superior', 'Inferior', 0.8, 1.25, true),
      bal('Delantera / trasera', G.FRONT, G.BACK, 'Delantera', 'Trasera', 0.8, 1.25, true)
    ];

    /* calendario, rachas, constancia */
    const daySet = new Set(trainedDays);
    function streakBack(gapAllowed) {
      const past = trainedDays.filter(d => d <= today);
      if (!past.length) return 0;
      const last = past[past.length - 1];
      if (diffDays(last, today) > gapAllowed) return 0;
      let start = last;
      for (let i = past.length - 2; i >= 0; i--) { if (diffDays(past[i], start) <= gapAllowed) start = past[i]; else break; }
      return diffDays(start, last) + 1;
    }
    function bestStreak(gapAllowed) {
      let best = 0, start = null, prev = null;
      for (const d of trainedDays) {
        if (prev && diffDays(prev, d) <= gapAllowed) { /* sigue */ } else start = d;
        prev = d; best = Math.max(best, diffDays(start, d) + 1);
      }
      return best;
    }
    const streak = {
      daily: streakBack(1), dailyBest: bestStreak(1),
      active: streakBack(2), activeBest: bestStreak(2)
    };
    // semanas seguidas con ≥3 entrenos
    { let n = 0, m = mondayOf(today); const cnt = k => trainedDays.filter(d => d >= k && d < addDays(k, 7)).length;
      if (cnt(m) < 3) m = addDays(m, -7);
      while (firstDay && m >= mondayOf(firstDay) && cnt(m) >= 3) { n++; m = addDays(m, -7); }
      streak.weeks = n; }
    const totalDays = firstDay ? diffDays(firstDay, today) + 1 : 0;
    const last30 = trainedDays.filter(d => diffDays(d, today) < 30 && diffDays(d, today) >= 0).length;
    const consistency = { all: totalDays ? trainedDays.length / totalDays * 100 : 0, d30: last30 / Math.min(30, totalDays || 30) * 100, days: trainedDays.length, totalDays, last30 };

    /* volumen semanal/mensual, carga aguda:crónica */
    const weekly = []; { let m = mondayOf(today); for (let i = 0; i < 16; i++) { const e = addDays(m, 7); const W = ws.filter(w => w.day >= m && w.day < e); weekly.unshift({ start: m, vol: W.reduce((a, w) => a + w.vol, 0), sets: W.reduce((a, w) => a + w.nSets, 0), n: W.length, prs: W.reduce((a, w) => a + w.prCount, 0) }); m = addDays(m, -7); } }
    const monthly = []; { const d = parseDay(today); for (let i = 0; i < 12; i++) { const y = d.getFullYear(), mo = d.getMonth() - i; const s = new Date(y, mo, 1), e = new Date(y, mo + 1, 1); const sk = dayKey(s), ek = dayKey(e); const W = ws.filter(w => w.day >= sk && w.day < ek); monthly.unshift({ start: sk, vol: W.reduce((a, w) => a + w.vol, 0), sets: W.reduce((a, w) => a + w.nSets, 0), n: W.length }); } }
    const volIn = (a, b) => ws.filter(w => w.day >= a && w.day <= b).reduce((s, w) => s + w.vol, 0);
    const acute = volIn(addDays(today, -6), today), chronic = volIn(addDays(today, -27), today) / 4;
    const acwr = { acute, chronic, ratio: chronic > 0 ? acute / chronic : null, enough: firstDay ? diffDays(firstDay, today) >= 21 : false };
    let weeksInRow = 0; { let m = mondayOf(today); const cnt = k => trainedDays.filter(d => d >= k && d < addDays(k, 7)).length; if (cnt(m) < 2) m = addDays(m, -7); while (firstDay && m >= mondayOf(firstDay) && cnt(m) >= 2) { weeksInRow++; m = addDays(m, -7); } }
    const stalled = exList.filter(s => s.stall && diffDays(s.lastDay, today) <= 21);
    acwr.weeksInRow = weeksInRow; acwr.stalled = stalled.length;
    acwr.zone = acwr.ratio == null ? null : acwr.ratio < 0.8 ? 'baja' : acwr.ratio <= 1.3 ? 'optima' : acwr.ratio <= 1.5 ? 'alta' : 'pico';
    acwr.deload = acwr.enough && acwr.zone !== 'baja' && ((acwr.ratio != null && acwr.ratio > 1.5) || (weeksInRow >= 6 && stalled.length >= 2) || weeksInRow >= 8);

    /* instantánea en una fecha (para comparaciones y evolución) */
    function bestTo(st, k) { let b = 0; for (const s of st.sessions) { if (s.day > k) break; if (s.e1 > b) b = s.e1; } return b; }
    function snapshot(k) {
      const bw = bwAt(k);
      const sc = {};
      for (const st of exList) {
        const L = levels(st.en, bw, sex); if (!L) continue;
        const b = bestTo(st, k); if (b > 0) sc[st.key] = scoreFrom(b * ageC, L);
      }
      const mus = {};
      for (const [id] of G.MUSCLES) { const arr = exList.filter(st => st.en.prim.includes(id) && sc[st.key] != null).map(st => sc[st.key]).sort((a, b) => b - a); if (arr.length) mus[id] = mean(arr.slice(0, 2)); }
      const gsc = G.GROUPS.filter(g => g.id !== 'core').map(g => { const v = g.m.map(m => mus[m]).filter(x => x != null); return v.length ? mean(v) : null; }).filter(x => x != null);
      const lift = {};
      for (const [id, , keys] of MAIN_LIFTS) { let b = 0; for (const key of keys) { const st = ex.get(key); if (st) b = Math.max(b, bestTo(st, k)); } lift[id] = b || null; }
      const dl = {}; let tot = 0, have = 0;
      for (const [id, keys] of Object.entries(DOTS_LIFTS)) { let b = 0; for (const key of keys) { const st = ex.get(key); if (st) b = Math.max(b, bestTo(st, k)); } dl[id] = b; if (b) { tot += b; have++; } }
      const dots = have ? tot * dotsCoef(bw, sex) : null;
      return { day: k, bw, global: gsc.length ? mean(gsc) : null, dots, dotsFull: have === 3, dotsMissing: Object.entries(dl).filter(([, v]) => !v).map(([k2]) => k2), lift, total: tot, vol7: volIn(addDays(k, -6), k), n28: ws.filter(w => w.day <= k && w.day > addDays(k, -28)).length };
    }
    const snapNow = snapshot(today);
    const compare = [['Hoy', today], ['Primer día', firstDay], ['Hace 1 semana', addDays(today, -7)], ['Hace 1 mes', addDays(today, -30)], ['Hace 3 meses', addDays(today, -91)]]
      .map(([label, k]) => ({ label, day: k, snap: k && firstDay && k >= firstDay ? (k === today ? snapNow : snapshot(k)) : null }));
    const evo = [];
    if (firstDay) {
      const pts = new Set([firstDay]); let m = mondayOf(today); for (let i = 0; i < 26; i++) { const e = addDays(m, 6) > today ? today : addDays(m, 6); if (e >= firstDay) pts.add(e); m = addDays(m, -7); }
      pts.add(today);
      for (const k of [...pts].sort()) evo.push(k === today ? snapNow : snapshot(k));
    }

    /* resúmenes automáticos */
    function summary(a, b, pa, pb) {
      const W = ws.filter(w => w.day >= a && w.day <= b), PW = ws.filter(w => w.day >= pa && w.day <= pb);
      const vol = W.reduce((s, w) => s + w.vol, 0), pvol = PW.reduce((s, w) => s + w.vol, 0);
      const sets = W.reduce((s, w) => s + w.nSets, 0), psets = PW.reduce((s, w) => s + w.nSets, 0);
      const days = new Set(W.map(w => w.day)).size;
      const rec = prEx.filter(p => p.day >= a && p.day <= b);
      const better = [], worse = [];
      for (const st of exList) {
        const inW = st.sessions.filter(s => s.day >= a && s.day <= b && s.e1 > 0), before = st.sessions.filter(s => s.day < a && s.e1 > 0);
        if (!inW.length || !before.length) continue;
        const nb = Math.max(...inW.map(s => s.e1)), ob = Math.max(...before.map(s => s.e1));
        const lastBefore = before[before.length - 1].e1;
        if (nb > ob + 1e-6) better.push({ name: st.name, key: st.key, from: ob, to: nb, pct: (nb - ob) / ob * 100 });
        else if (nb < lastBefore * 0.95) worse.push({ name: st.name, key: st.key, from: lastBefore, to: nb, pct: (nb - lastBefore) / lastBefore * 100 });
      }
      better.sort((x, y) => y.pct - x.pct);
      return { a, b, n: W.length, days, vol, pvol, dvol: pvol ? (vol - pvol) / pvol * 100 : null, sets, psets, pn: PW.length, rec, better, worse, stalled: stalled.filter(s => s.sessions.some(x => x.day >= a && x.day <= b)) };
    }
    const weekSum = summary(addDays(today, -6), today, addDays(today, -13), addDays(today, -7));
    const td = parseDay(today);
    const mStart = dayKey(new Date(td.getFullYear(), td.getMonth(), 1));
    const pmStart = dayKey(new Date(td.getFullYear(), td.getMonth() - 1, 1)), pmEnd = addDays(mStart, -1);
    const monthSum = summary(mStart, today, pmStart, pmEnd);
    const prevMonthSum = summary(pmStart, pmEnd, dayKey(new Date(td.getFullYear(), td.getMonth() - 2, 1)), addDays(pmStart, -1));

    /* cuerpo */
    const bwSeries = bws.map(b => {
      const win = bws.filter(x => x.fecha <= b.fecha && diffDays(x.fecha, b.fecha) < 7);
      return { ...b, avg7: mean(win.map(x => x.kg)) };
    });
    let bwRate = null;
    { const rec = bws.filter(b => diffDays(b.fecha, today) <= 28); if (rec.length >= 3 && diffDays(rec[0].fecha, rec[rec.length - 1].fecha) >= 7) { const lr = linreg(rec.map(b => [diffDays(today, b.fecha), b.kg])); if (lr) bwRate = lr.slope * 7; } }
    const hM = (+P.altura || 182) / 100;
    const meas = (state.measures || []).filter(m => m && m.fecha).map(m => ({ ...m, fecha: String(m.fecha).slice(0, 10) })).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    function navy(m) {
      const h = (+P.altura || 182), nk = +m.cuello, wa = +m.cintura, hip = +m.cadera;
      if (!(nk > 0 && wa > 0)) return null;
      let bf;
      if (sex === 'm') { if (!(hip > 0) || wa + hip - nk <= 0) return null; bf = 495 / (1.29579 - 0.35004 * Math.log10(wa + hip - nk) + 0.22100 * Math.log10(h)) - 450; }
      else { if (wa - nk <= 0) return null; bf = 495 / (1.0324 - 0.19077 * Math.log10(wa - nk) + 0.15456 * Math.log10(h)) - 450; }
      if (!(bf > 2 && bf < 60)) return null;
      const bw = bwAt(m.fecha); const lean = bw * (1 - bf / 100); const ffmi = lean / (hM * hM);
      return { fecha: m.fecha, bf, lean, fat: bw - lean, ffmi, ffmiN: ffmi + 6.1 * (1.8 - hM), bw };
    }
    const comp = meas.map(navy).filter(Boolean);
    let growth = null;
    if (comp.length >= 2) {
      const a = comp[0], b = comp[comp.length - 1]; const months = Math.max(0.25, diffDays(a.fecha, b.fecha) / 30.44);
      growth = { from: a, to: b, months, dLean: b.lean - a.lean, perMonth: (b.lean - a.lean) / months, mcd: [0.75 * months, 0.92 * months], aragon: [0.01 * a.bw * months, 0.015 * a.bw * months] };
    }
    const measDelta = {};
    if (meas.length >= 2) for (const f of ['brazo', 'antebrazo', 'pecho', 'hombros', 'cintura', 'cadera', 'muslo', 'gemelo', 'cuello']) {
      const have = meas.filter(m => +m[f] > 0); if (have.length >= 2) measDelta[f] = { from: +have[0][f], to: +have[have.length - 1][f], d: +have[have.length - 1][f] - +have[0][f], since: have[0].fecha };
    }

    /* misiones diarias (se renuevan cada día) */
    const bwDays = new Set(bws.map(b => b.fecha));
    const prDays = new Map(); for (const p of prEx) prDays.set(p.day, (prDays.get(p.day) || 0) + 1);
    const questsFor = k => {
      const d = daily.get(k); const sets = d ? d.sets : 0;
      return [
        { id: 'q1', t: 'Entrena hoy', prog: d ? 1 : 0, goal: 1 },
        { id: 'q2', t: 'Completa 12 series efectivas', prog: Math.min(sets, 12), goal: 12, unit: 'series' },
        { id: 'q3', t: 'Bate un récord', prog: Math.min(prDays.get(k) || 0, 1), goal: 1 },
        { id: 'q4', t: 'Registra tu peso', prog: bwDays.has(k) ? 1 : 0, goal: 1 }
      ].map(q => ({ ...q, done: q.prog >= q.goal }));
    };
    const dailyQuests = questsFor(today);
    let qDone = 0; for (const k of new Set([...daily.keys(), ...bwDays])) qDone += questsFor(k).filter(q => q.done).length;

    /* recuperación muscular estimada: horas desde el último entreno de cada músculo frente a lo que suele necesitar según sus series */
    const nowMs = now.getTime(); const recovery = {};
    for (const [id, name] of G.MUSCLES) {
      let last = 0, sets = 0;
      for (let i = ws.length - 1; i >= 0; i--) {
        const w = ws[i]; const v = w.msets[id] || 0; if (!v) continue;
        const end = w.date.getTime() + (w.durMin || 60) * 6e4;
        if (end > nowMs + 36e5) continue;
        if (!last) { last = end; sets = v; } else if (last - end < 20 * 36e5) sets += v; else break;
      }
      if (!last || nowMs - last > 7 * 864e5) { recovery[id] = { id, name, pct: 1, h: null, sets: 0, need: 0, left: 0 }; continue; }
      const need = Math.max(36, Math.min(84, 24 + 6 * sets)); const h = Math.max(0, (nowMs - last) / 36e5);
      recovery[id] = { id, name, pct: Math.min(1, h / need), h, sets, need, left: Math.max(0, need - h) };
    }

    /* XP, niveles, retos, logros */
    const weekStats = k => {
      const e = addDays(k, 6); const W = ws.filter(w => w.day >= k && w.day <= e);
      const days = new Set(W.map(w => w.day)).size;
      const legDays = new Set(W.filter(w => (w.msets.cuadriceps || 0) + (w.msets.isquios || 0) + (w.msets.gluteos || 0) >= 3).map(w => w.day)).size;
      const gr = new Set(); for (const w of W) for (const g of G.GROUPS) if (g.id !== 'core' && g.m.some(m => (w.msets[m] || 0) >= 1)) gr.add(g.id);
      return { days, vol: W.reduce((a, w) => a + w.vol, 0), sets: W.reduce((a, w) => a + w.nSets, 0), prs: W.reduce((a, w) => a + w.prCount, 0), legDays, groups: gr.size };
    };
    function challenges(k) {
      const cur = weekStats(k), prev = weekStats(addDays(k, -7));
      const prev4 = [1, 2, 3, 4].map(i => weekStats(addDays(k, -7 * i)));
      const avgDays = mean(prev4.map(x => x.days)), avgSets = mean(prev4.map(x => x.sets));
      const nd = avgDays >= 4.5 ? 5 : 4;
      const ns = Math.max(30, Math.round(avgSets * 1.1 / 5) * 5);
      const pool = [
        { id: 'dias', t: `Entrena ${nd} días`, prog: cur.days, goal: nd, unit: 'días' },
        { id: 'vol', t: 'Supera el volumen de la semana pasada', prog: Math.round(cur.vol), goal: Math.max(5000, Math.round(prev.vol) + 1), unit: 'kg' },
        { id: 'prs', t: 'Bate 3 récords', prog: cur.prs, goal: 3, unit: 'récords' },
        { id: 'sets', t: `Haz ${ns} series efectivas`, prog: cur.sets, goal: ns, unit: 'series' },
        { id: 'pierna', t: 'Entrena pierna 2 días', prog: cur.legDays, goal: 2, unit: 'días' },
        { id: 'grupos', t: 'Trabaja los 5 grupos principales', prog: cur.groups, goal: 5, unit: 'grupos' }
      ];
      const i = weekIndex(k);
      return [pool[i % 6], pool[(i + 2) % 6], pool[(i + 4) % 6]].map(c => ({ ...c, done: c.prog >= c.goal }));
    }
    const thisWeek = mondayOf(today);
    const weekChallenges = challenges(thisWeek);
    let chDone = 0;
    if (firstDay) { let m = mondayOf(firstDay); while (m <= thisWeek) { chDone += challenges(m).filter(c => c.done).length; m = addDays(m, 7); } }
    let xp = 0; for (const w of ws) { w.xp = 100 + 3 * w.nSets + 30 * w.prCount; xp += w.xp; }
    xp += chDone * 150 + qDone * 40;
    let lvl = 1, need = 500, acc = xp; while (acc >= need) { acc -= need; lvl++; need = 400 + 100 * lvl; }
    const level = { xp, lvl, into: acc, need, chDone, qDone };

    const maxW = keys => Math.max(0, ...keys.map(k => ex.get(k)).filter(Boolean).map(st => st.maxW || 0));
    const bestE1 = keys => Math.max(0, ...keys.map(k => ex.get(k)).filter(Boolean).map(st => st.best ? st.best.e1 : 0));
    const totVol = ws.reduce((a, w) => a + w.vol, 0);
    const maxSess = Math.max(0, ...ws.map(w => w.vol));
    const maxWeekVol = (() => { let best = 0; if (!firstDay) return 0; let m = mondayOf(firstDay); while (m <= thisWeek) { best = Math.max(best, volIn(m, addDays(m, 6))); m = addDays(m, 7); } return best; })();
    const weeks4 = (() => { let best = 0, run = 0; if (!firstDay) return 0; let m = mondayOf(firstDay); while (m <= thisWeek) { const c = trainedDays.filter(d => d >= m && d < addDays(m, 7)).length; run = c >= 4 ? run + 1 : 0; best = Math.max(best, run); m = addDays(m, 7); } return best; })();
    const bestRank = Math.max(-1, ...exList.filter(s => s.rank).map(s => s.rank.r));
    const hours = ws.map(w => w.date.getHours());
    const benchE1 = bestE1(['Bench Press (Barbell)']);
    const sq = ['Squat (Barbell)', 'Full Squat'], dlk = ['Deadlift (Barbell)', 'Sumo Deadlift'], bk = ['Bench Press (Barbell)'];
    const A = (id, n, d, prog, goal, unit) => ({ id, n, d, prog: Math.min(prog, goal), goal, unit: unit || '', done: prog >= goal });
    const achievements = [
      A('primer', 'Primer entreno', 'Registra tu primer entrenamiento', ws.length, 1),
      A('e10', '10 entrenos', 'Completa 10 entrenamientos', ws.length, 10),
      A('e25', '25 entrenos', 'Completa 25 entrenamientos', ws.length, 25),
      A('e50', '50 entrenos', 'Completa 50 entrenamientos', ws.length, 50),
      A('e100', '100 entrenos', 'Completa 100 entrenamientos', ws.length, 100),
      A('e250', '250 entrenos', 'Completa 250 entrenamientos', ws.length, 250),
      A('d5', '5 días seguidos', '5 días seguidos entrenando, sin descanso', streak.dailyBest, 5, 'días'),
      A('r7', 'Racha de 7 días', 'Racha de 7 días (se permite 1 día de descanso entre entrenos)', streak.activeBest, 7, 'días'),
      A('r30', 'Racha de 30 días', 'Racha de 30 días (se permite 1 día de descanso entre entrenos)', streak.activeBest, 30, 'días'),
      A('r100', 'Racha de 100 días', 'Racha de 100 días (se permite 1 día de descanso entre entrenos)', streak.activeBest, 100, 'días'),
      A('s4', 'Un mes de hierro', '4 semanas seguidas con 4 o más entrenos', weeks4, 4, 'semanas'),
      A('c100', 'Club de los 100 kg', 'Mueve 100 kg en sentadilla, banca o peso muerto con barra', Math.max(maxW(sq), maxW(dlk), maxW(bk)), 100, 'kg'),
      A('b60', 'Banca 60', 'Levanta 60 kg en press de banca', maxW(bk), 60, 'kg'),
      A('b80', 'Banca 80', 'Levanta 80 kg en press de banca', maxW(bk), 80, 'kg'),
      A('b100', 'Banca 100', 'Levanta 100 kg en press de banca', maxW(bk), 100, 'kg'),
      A('bbw', 'Tu peso en banca', '1RM estimado de banca igual o mayor que tu peso corporal', Math.round(benchE1 / bwNow * 100), 100, '%'),
      A('s100', 'Sentadilla 100', 'Levanta 100 kg en sentadilla', maxW(sq), 100, 'kg'),
      A('s140', 'Sentadilla 140', 'Levanta 140 kg en sentadilla', maxW(sq), 140, 'kg'),
      A('p100', 'Peso muerto 100', 'Levanta 100 kg en peso muerto', maxW(dlk), 100, 'kg'),
      A('p140', 'Peso muerto 140', 'Levanta 140 kg en peso muerto', maxW(dlk), 140, 'kg'),
      A('p180', 'Peso muerto 180', 'Levanta 180 kg en peso muerto', maxW(dlk), 180, 'kg'),
      A('pr10', 'Cazador de récords', 'Mejora un ejercicio con récord 10 veces', prEx.length, 10),
      A('pr50', '50 récords', 'Mejora un ejercicio con récord 50 veces', prEx.length, 50),
      A('pr100', '100 récords', 'Mejora un ejercicio con récord 100 veces', prEx.length, 100),
      A('v10', 'Sesión de 10 toneladas', '10.000 kg de volumen en un entreno', Math.round(maxSess), 10000, 'kg'),
      A('v50', 'Semana de 50 toneladas', '50.000 kg de volumen en una semana', Math.round(maxWeekVol), 50000, 'kg'),
      A('v100', '100 toneladas', '100.000 kg de volumen acumulado', Math.round(totVol), 100000, 'kg'),
      A('v1000', '1.000 toneladas', '1.000.000 kg de volumen acumulado', Math.round(totVol), 1000000, 'kg'),
      A('rk2', 'Armado caballero', 'Llega a Rango 3 · Caballero en algún ejercicio', bestRank >= 2 ? 1 : 0, 1),
      A('rk4', 'Título de conde', 'Llega a Rango 5 · Conde en algún ejercicio', bestRank >= 4 ? 1 : 0, 1),
      A('rk6', 'Ducado propio', 'Llega a Rango 7 · Duque en algún ejercicio', bestRank >= 6 ? 1 : 0, 1),
      A('rk8', 'Coronado', 'Llega a Rango 9 · Rey en algún ejercicio', bestRank >= 8 ? 1 : 0, 1),
      A('g4', 'Conde del reino', 'Llega a Rango 5 · Conde en el rango global', global && global.r >= 4 ? 1 : 0, 1),
      A('reto1', 'Primer reto', 'Completa un reto semanal', chDone, 1),
      A('reto10', '10 retos', 'Completa 10 retos semanales', chDone, 10),
      A('mis25', 'Constancia diaria', 'Completa 25 misiones diarias', qDone, 25),
      A('mis100', 'Señor del castillo', 'Completa 100 misiones diarias', qDone, 100),
      A('peso7', 'Báscula constante', 'Registra tu peso 7 veces', bws.length, 7),
      A('medidas', 'Cinta métrica', 'Registra tus primeras medidas', meas.length, 1),
      A('foto', 'Primera foto', 'Sube una foto de progreso', (state.photos || []).length, 1),
      A('madrug', 'Madrugador', 'Entrena antes de las 8:00', hours.some(h => h < 8) ? 1 : 0, 1),
      A('noct', 'Búho', 'Entrena a partir de las 22:00', hours.some(h => h >= 22) ? 1 : 0, 1)
    ];

    /* estado de rangos para detectar subidas */
    const tiers = { global: global ? global.tier : null, ex: {} };
    for (const st of exList) if (st.rank) tiers.ex[st.key] = st.rank.tier;

    for (const st of exList) if (st.score != null) st.expected = expScore;

    return {
      today, P, sex, age, ageC, bwNow, bws: bwSeries, bwRate, bwAt, meas, comp, growth, measDelta, hM,
      ws, wById: new Map(ws.map(w => [w.id, w])), ex, exList, prs, prEx, daily, trainedDays, firstDay, startDay, monthsTraining, expScore,
      muscles, groups, global, strongest, weakest, balances, sets28,
      streak, consistency, weekly, monthly, acwr, stalled, snapNow, compare, evo,
      weekSum, monthSum, prevMonthSum, level, weekChallenges, achievements, tiers, totVol, dailyQuests, recovery
    };
  }

  /* comparación de una sesión con la última de la misma rutina y la de la semana pasada */
  function sessionCompare(M, wid) {
    const w = M.wById.get(wid); if (!w) return null;
    const nt = G.norm(w.t || '');
    const before = M.ws.filter(x => x.ini < w.ini);
    const overlap = (a, b) => { const A = new Set(a.exs.map(e => e.key)), B = new Set(b.exs.map(e => e.key)); let i = 0; for (const k of A) if (B.has(k)) i++; return i / Math.max(1, new Set([...A, ...B]).size); };
    let prev = null;
    for (let i = before.length - 1; i >= 0; i--) { const x = before[i]; if ((nt && G.norm(x.t || '') === nt) || overlap(x, w) >= 0.5) { prev = x; break; } }
    let week = null;
    for (let i = before.length - 1; i >= 0; i--) { const x = before[i]; const dd = diffDays(x.day, w.day); if (dd >= 5 && dd <= 9 && ((nt && G.norm(x.t || '') === nt) || overlap(x, w) >= 0.5)) { week = x; break; } if (dd > 9) break; }
    const cmp = o => o ? {
      w: o, dvol: o.vol ? (w.vol - o.vol) / o.vol * 100 : null, dsets: w.nSets - o.nSets, dreps: w.nReps - o.nReps,
      ddur: o.durMin && w.durMin ? w.durMin - o.durMin : null, ddens: o.density && w.density ? (w.density - o.density) / o.density * 100 : null,
      ex: w.exs.map(X => { const Y = o.exs.find(e => e.key === X.key); return Y && X.best && Y.best ? { key: X.key, name: X.en.es, d: (X.best.e1 - Y.best.e1) / Y.best.e1 * 100, from: Y.best.e1, to: X.best.e1 } : null; }).filter(Boolean)
    } : null;
    return { w, prev: cmp(prev), week: cmp(week && week !== prev ? week : week) };
  }

  /* ---------- CSV de Hevy ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], f = '', q = false;
    text = String(text).replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  const MONTHS = { jan: 1, ene: 1, feb: 2, mar: 3, apr: 4, abr: 4, may: 5, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12, dic: 12 };
  function parseHevyDate(s) {
    s = String(s || '').trim(); let m;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}T${pad(m[4])}:${m[5]}`;
    if ((m = s.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})\s*([ap]\.?\s?m\.?)?/i))) {
      const mo = MONTHS[G.norm(m[2]).slice(0, 4)] || MONTHS[G.norm(m[2]).slice(0, 3)]; if (!mo) return null;
      let h = +m[4]; if (m[6]) { const pm = /p/i.test(m[6]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; }
      return `${m[3]}-${pad(mo)}-${pad(m[1])}T${pad(h)}:${m[5]}`;
    }
    if ((m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})\s*([ap]m)?/i))) {
      const mo = MONTHS[G.norm(m[1]).slice(0, 3)]; if (!mo) return null;
      let h = +m[4]; if (m[6]) { const pm = /p/i.test(m[6]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; }
      return `${m[3]}-${pad(mo)}-${pad(m[2])}T${pad(h)}:${m[5]}`;
    }
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})/))) return `${m[3]}-${pad(m[2])}-${pad(m[1])}T${pad(m[4])}:${m[5]}`;
    return null;
  }
  const idFor = ini => 'w' + ini.replace(/[-:T]/g, '');
  function parseHevy(text) {
    const rows = parseCSV(text);
    if (rows.length < 2) throw new Error('El archivo está vacío.');
    const h = rows[0].map(x => G.norm(x));
    const col = n => h.indexOf(n);
    const need = ['title', 'start_time', 'exercise_title'];
    for (const n of need) if (col(n) < 0) throw new Error('No parece un CSV de Hevy: falta la columna "' + n + '".');
    const iW = col('weight_kg'), iWl = col('weight_lbs'), iD = col('distance_km'), iDm = col('distance_miles');
    const g = new Map(); const bad = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]; if (!r || r.length < 3) continue;
      const v = n => { const k = col(n); return k >= 0 ? (r[k] || '').trim() : ''; };
      const ini = parseHevyDate(v('start_time')); if (!ini) { bad.push(i + 1); continue; }
      const t = v('title') || 'Entreno';
      const k = ini + '|' + t;
      if (!g.has(k)) {
        const fin = parseHevyDate(v('end_time'));
        let dur = null; if (fin) { const d = (parseIni(fin) - parseIni(ini)) / 6e4; if (d > 0 && d < 600) dur = Math.round(d); }
        g.set(k, { id: idFor(ini), t, ini, fin: fin || null, dur, nota: v('description'), src: 'csv', ej: [] });
      }
      const w = g.get(k);
      const en = v('exercise_title'); if (!en) continue;
      let E = w.ej[w.ej.length - 1];
      if (!E || E.n !== en) { E = { n: en, s: [] }; const note = v('exercise_notes'); if (note) E.nota = note; w.ej.push(E); }
      let kg = iW >= 0 ? parseFloat((r[iW] || '').replace(',', '.')) : NaN;
      if (isNaN(kg) && iWl >= 0) { const lb = parseFloat((r[iWl] || '').replace(',', '.')); if (!isNaN(lb)) kg = Math.round(lb * 0.45359237 * 100) / 100; }
      const reps = parseInt(v('reps'), 10); const rpe = parseFloat(v('rpe').replace(',', '.'));
      const tpRaw = G.norm(v('set_type'));
      const tp = tpRaw.startsWith('warm') ? 'w' : tpRaw.startsWith('drop') ? 'd' : tpRaw.startsWith('fail') ? 'f' : 'n';
      const S = { w: isNaN(kg) ? 0 : kg, r: isNaN(reps) ? 0 : reps, tp };
      if (!isNaN(rpe)) S.rpe = rpe;
      const sec = parseInt(v('duration_seconds'), 10); if (sec > 0) S.sec = sec;
      let dist = iD >= 0 ? parseFloat((r[iD] || '').replace(',', '.')) : NaN;
      if (isNaN(dist) && iDm >= 0) { const mi = parseFloat((r[iDm] || '').replace(',', '.')); if (!isNaN(mi)) dist = mi * 1.609344; }
      if (dist > 0) S.dist = Math.round(dist * 1000) / 1000;
      E.s.push(S);
    }
    const ids = new Map();
    const out = [...g.values()].map(w => { let id = w.id, n = 1; while (ids.has(id)) id = w.id + '-' + (++n); ids.set(id, 1); return { ...w, id }; });
    return { workouts: out.sort((a, b) => a.ini < b.ini ? -1 : 1), bad };
  }
  function toHevyCSV(workouts) {
    const q = v => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fmt = ini => { const d = parseIni(ini); return d ? `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}` : ''; };
    const lines = ['"title","start_time","end_time","description","exercise_title","superset_id","exercise_notes","set_index","set_type","weight_kg","reps","distance_km","duration_seconds","rpe"'];
    const T = { n: 'normal', w: 'warmup', d: 'dropset', f: 'failure' };
    for (const w of [...workouts].sort((a, b) => a.ini < b.ini ? -1 : 1)) {
      let fin = w.fin; if (!fin && w.dur) { const d = parseIni(w.ini); d.setMinutes(d.getMinutes() + (+w.dur)); fin = dayKey(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
      for (const e of (w.ej || [])) (e.s || []).forEach((s, i) => lines.push([w.t, fmt(w.ini), fin ? fmt(fin) : '', w.nota || '', e.n, '', e.nota || '', i, T[s.tp || 'n'] || 'normal', s.w || '', s.r || '', s.dist || '', s.sec || '', s.rpe != null ? s.rpe : ''].map(q).join(',')));
    }
    return lines.join('\n');
  }

  root.GYM = Object.assign(root.GYM || {}, {
    RANKS, RANK_MIN, RANK_COLORS, GROUP_NAMES, GROUP_COLORS, rankAt, LEVELS, FORMULAS, GF, e1rm, e1rmAll, loadForReps, repsFor, repsToReach,
    ageCoef, dotsCoef, levels, scoreFrom, loadForScore, rankOf, levelName, expectedScore, percentile, setLoad, incOf, roundUp,
    analyze, sessionCompare, parseCSV, parseHevy, parseHevyDate, toHevyCSV, idFor,
    dayKey, parseDay, parseIni, addDays, diffDays, mondayOf, MAIN_LIFTS, isExact
  });
})(typeof window !== 'undefined' ? window : globalThis);
