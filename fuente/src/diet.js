  /* ================= DIETA ================= */
  const FD = window.FOODS, BF = window.BODYFIG;
  const MEAL_SETS = { 3: [['Desayuno', 0.3], ['Comida', 0.4], ['Cena', 0.3]], 4: [['Desayuno', 0.25], ['Comida', 0.35], ['Merienda', 0.15], ['Cena', 0.25]], 5: [['Desayuno', 0.2], ['Media mañana', 0.1], ['Comida', 0.3], ['Merienda', 0.15], ['Cena', 0.25]] };
  const MEAL_TYPE = { 'Desayuno': 'des', 'Media mañana': 'snk', 'Comida': 'com', 'Merienda': 'mer', 'Cena': 'cen' };
  const ACT_F = { sentado: [1.2, 'Trabajo o estudio sentado', 'Casi todo el día en una silla'], ligero: [1.3, 'Algo de movimiento', 'Caminas a menudo, de pie a ratos'], activo: [1.45, 'Activo', 'Trabajo de pie o caminas mucho'], muy: [1.6, 'Muy activo', 'Trabajo físico o mucho deporte extra'] };
  const RITMO = { suave: ['Tranquilo', 'Más fácil de mantener', 0.0025, 0.001], normal: ['Normal', 'El equilibrio recomendado', 0.005, 0.0025], rapido: ['Rápido', 'Más exigente', 0.0075, 0.004] };
  const PREF = { todo: ['Como de todo', ''], pesc: ['Sin carne', 'Pescado sí'], vege: ['Vegetariano', 'Huevos y lácteos sí'], vegan: ['Vegano', 'Nada de origen animal'] };
  const TAG = {
    carne: ['pollo_c', 'pollo_a', 'muslo', 'pavo', 'picada5', 'picada20', 'filete', 'solomillo_t', 'solomillo_c', 'lomo', 'jamon_c', 'chorizo', 'bacon', 'cordero', 'hamburguesa'],
    pescado: ['atun_l', 'salmon', 'salmon_a', 'bacalao', 'atun_f', 'sardinas', 'gambas', 'gambas_c', 'mejillones', 'pulpo', 'calamar'],
    huevo: ['huevo', 'huevo_c', 'huevo_f', 'revuelto', 'clara'],
    lacteo: ['leche_e', 'leche_s', 'leche_d', 'yogur', 'griego', 'griego0', 'cottage', 'mozzarella', 'cheddar', 'parmesano', 'feta', 'crema_q', 'mantequilla', 'batido_c', 'whey', 'helado', 'pizza'],
    gluten: ['pan', 'pan_i', 'pasta', 'pasta_c', 'avena', 'cornflakes', 'tortilla_t', 'croissant', 'galletas', 'galletas_ch', 'donut', 'pizza', 'hamburguesa', 'cerveza']
  };
  // plantillas de comidas: [alimento, papel] · papel P/C/F se ajusta a los macros; un número = gramos fijos
  const TPL = {
    des: [
      ['Avena con leche, plátano y proteína', [['avena', 'C'], ['leche_s', 200], ['platano', 118], ['whey', 'P']]],
      ['Tostadas con huevos y fruta', [['pan', 'C'], ['huevo', 100], ['clara', 'P'], ['naranja', 140], ['aceite', 'F']]],
      ['Yogur griego con avena y arándanos', [['griego0', 'P'], ['avena', 'C'], ['arandanos', 75], ['nueces', 'F']]],
      ['Tostadas con jamón cocido, tomate y zumo', [['pan', 'C'], ['zumo', 200], ['jamon_c', 'P'], ['tomate', 60], ['aceite', 'F']]],
      ['Avena con bebida de soja y crema de cacahuete', [['avena', 'C'], ['soja', 250], ['platano', 118], ['crema_cac', 'F']]],
      ['Huevos con boniato y aguacate', [['boniato_a', 'C'], ['huevo', 50], ['clara', 'P'], ['aguacate', 'F']]]
    ],
    snk: [
      ['Fruta y almendras', [['manzana', 'C'], ['almendras', 'F']]],
      ['Yogur griego con fruta', [['griego0', 'P'], ['platano', 'C']]],
      ['Tortitas de arroz con crema de cacahuete', [['tortitas', 'C'], ['crema_cac', 'F']]]
    ],
    com: [
      ['Arroz con pollo y brócoli', [['arroz', 'C'], ['pollo_c', 'P'], ['brocoli', 150], ['aceite', 'F']]],
      ['Pasta con carne picada y tomate', [['pasta', 'C'], ['picada5', 'P'], ['tomate_s', 100], ['aceite', 'F']]],
      ['Salmón con patata y espárragos', [['patata', 'C'], ['salmon', 'P'], ['esparragos', 120], ['aceite', 'F']]],
      ['Ternera con boniato y ensalada', [['boniato', 'C'], ['filete', 'P'], ['lechuga', 80], ['tomate', 120], ['aceite', 'F']]],
      ['Lentejas con arroz y tofu', [['lentejas', 250], ['arroz', 'C'], ['tofu', 'P'], ['aceite', 'F']]],
      ['Quinoa con garbanzos, tofu y pimiento', [['quinoa', 'C'], ['garbanzos', 150], ['tofu', 'P'], ['pimiento_r', 100], ['aceite', 'F']]],
      ['Arroz con atún y verduras', [['arroz', 'C'], ['atun_l', 'P'], ['calabacin', 150], ['aceite', 'F']]]
    ],
    mer: [
      ['Yogur griego con plátano y nueces', [['griego0', 'P'], ['platano', 'C'], ['nueces', 'F']]],
      ['Batido de proteína con plátano', [['whey', 'P'], ['leche_s', 250], ['platano', 'C']]],
      ['Bocadillo de jamón cocido', [['pan', 'C'], ['jamon_c', 'P'], ['aguacate', 'F']]],
      ['Tortitas de arroz con crema de cacahuete y plátano', [['tortitas', 'C'], ['platano', 118], ['crema_cac', 'F']]]
    ],
    cen: [
      ['Tortilla de claras con patata y ensalada', [['patata_c', 'C'], ['huevo', 50], ['clara', 'P'], ['lechuga', 80], ['aceite', 'F']]],
      ['Pescado blanco con arroz y calabacín', [['arroz', 'C'], ['bacalao', 'P'], ['calabacin', 150], ['aceite', 'F']]],
      ['Pavo con boniato y judías verdes', [['boniato', 'C'], ['pavo', 'P'], ['judias_v', 150], ['aceite', 'F']]],
      ['Wrap de pollo con aguacate', [['tortilla_t', 'C'], ['pollo_a', 'P'], ['lechuga', 40], ['tomate', 60], ['aguacate', 'F']]],
      ['Tofu salteado con arroz y brócoli', [['arroz', 'C'], ['tofu', 'P'], ['brocoli', 150], ['aceite', 'F']]],
      ['Atún con patata y tomate', [['patata_c', 'C'], ['atun_l', 'P'], ['tomate', 120], ['aceite', 'F']]]
    ]
  };
  const tagOf = id => Object.keys(TAG).filter(t => TAG[t].includes(id));
  function foodOk(id, d) {
    const t = tagOf(id), p = d.pref || 'todo', sin = d.sin || [];
    if (p !== 'todo' && t.includes('carne')) return false;
    if ((p === 'vege' || p === 'vegan') && t.includes('pescado')) return false;
    if (p === 'vegan' && (t.includes('huevo') || t.includes('lacteo') || id === 'miel')) return false;
    if (sin.includes('lactosa') && t.includes('lacteo') && id !== 'whey') return false;
    if (sin.includes('gluten') && t.includes('gluten')) return false;
    if (sin.includes('pescado') && t.includes('pescado')) return false;
    if (sin.includes('huevo') && t.includes('huevo')) return false;
    if (sin.includes('frutos') && ['almendras', 'nueces', 'cacahuetes', 'anacardos', 'pistachos', 'crema_cac'].includes(id)) return false;
    return true;
  }
  const dietGet = () => Store.meta('diet') || null;
  const dlogAll = () => Store.meta('dlog') || {};
  const myFoods = () => Store.meta('dfoods') || [];
  const foodById = id => FD.BY[id] || myFoods().find(f => f.id === id) || null;
  const mac = (f, g) => ({ k: f.k * g / 100, p: f.p * g / 100, c: f.c * g / 100, f: f.f * g / 100 });
  const sumE = list => list.reduce((a, e) => ({ k: a.k + (e.k || 0), p: a.p + (e.p || 0), c: a.c + (e.c || 0), f: a.f + (e.fa || 0) }), { k: 0, p: 0, c: 0, f: 0 });
  const r5 = (g, id) => id === 'aceite' || id === 'aceite_g' || g < 25 ? Math.max(0, Math.round(g)) : Math.max(0, Math.round(g / 5) * 5);
  function planDays() {
    const set = new Set(); try { routinesList().forEach(r => (r.dias || []).forEach(i => set.add(i))); } catch (e) { }
    if (!set.size) { const n = (S.prof && S.prof.dias) || 3; [[0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]][Math.max(0, Math.min(3, n - 3))].forEach(i => set.add(i)); }
    return set;
  }
  const isTrain = day => (M.daily && M.daily.has(day)) || planDays().has(dowOf(day));
  // necesidades: Mifflin-St Jeor × actividad (+ entrenos), objetivo por ritmo de cambio de peso. Todo son estimaciones.
  function dietCalc(d) {
    const w = (M && M.bwNow) || +d.peso, h = +d.altura, age = +d.edad, wm = d.sexo === 'm';
    const bmr = 10 * w + 6.25 * h - 5 * age + (wm ? -161 : 5);
    const days = planDays().size;
    const factor = (ACT_F[d.act] || ACT_F.ligero)[0] + 0.025 * days;
    const tdee = bmr * factor;
    const tgt = +d.pesoMeta || w; const goal = BF.GOAL.find(g => g.id === d.meta) || BF.GOAL[2];
    const dir = tgt < w - 0.5 ? -1 : tgt > w + 0.5 ? 1 : 0;
    const rt = RITMO[d.ritmo] || RITMO.normal; const rate = dir < 0 ? rt[2] * w : dir > 0 ? rt[3] * w : 0; // kg por semana
    let kcal = tdee + dir * rate * 7700 / 7;
    const floor = Math.max(bmr, wm ? 1200 : 1500); const floorHit = kcal < floor; kcal = Math.max(kcal, floor);
    const heavy = ['sobrepeso', 'obesidad'].includes(d.ahora);
    const base = heavy ? Math.max(tgt, w * 0.8) : w;
    const gk = dir < 0 ? 2.2 : dir > 0 ? 1.8 : 2;
    const p = Math.round(gk * base);
    let f = Math.max(0.8 * w, 0.25 * kcal / 9); f = Math.min(f, 0.35 * kcal / 9); f = Math.round(f);
    const c = Math.max(50, Math.round((kcal - p * 4 - f * 9) / 4));
    kcal = p * 4 + c * 4 + f * 9;
    const nT = days, nR = 7 - days, x = nR ? Math.min(0.15, 0.2 * nR / Math.max(1, nT)) : 0;
    const cT = Math.round(c * (1 + x)), cR = nR ? Math.max(40, Math.round(c - (cT - c) * nT / nR)) : c;
    const day = cc => ({ k: p * 4 + cc * 4 + f * 9, p, c: cc, f });
    const weeks = dir ? Math.abs(tgt - w) / rate : 0;
    return { w, bmr, tdee, factor, kcal, p, c, f, dir, rate, weeks, eta: dir ? G.addDays(M.today, Math.round(weeks * 7)) : null, floorHit, train: day(cT), rest: day(cR), goal, tgt };
  }
  const dayTarget = (P, day) => isTrain(day) ? P.train : P.rest;
  const MAXG = { pan: 150, pan_i: 150, tortilla_t: 135, tortitas: 45, avena: 120, arroz: 160, integral: 160, pasta: 160, quinoa: 140, whey: 45, clara: 300, aguacate: 120, crema_cac: 40, nueces: 40, almendras: 40, platano: 240, manzana: 360, griego0: 350, jamon_c: 150 };
  // ajusta los gramos de una plantilla a los macros de la comida
  function solveTpl(items, T) {
    const g = items.map(([id, r]) => typeof r === 'number' ? r : 0);
    const F = items.map(([id]) => FD.BY[id]);
    for (let it = 0; it < 6; it++) {
      items.forEach(([id, r], i) => {
        if (typeof r === 'number') return;
        const key = r === 'P' ? 'p' : r === 'C' ? 'c' : 'f';
        const other = items.reduce((a, _, j) => j === i ? a : a + F[j][key] * g[j] / 100, 0);
        const dens = F[i][key] / 100; if (!(dens > 0)) return;
        g[i] = Math.max(0, Math.min(MAXG[id] || (r === 'F' ? 60 : 450), (T[key] - other) / dens));
      });
    }
    return items.map(([id], i) => ({ id, g: r5(g[i], id) })).filter(x => x.g > 0);
  }
  function mealPlan(d, P, day) {
    const T = dayTarget(P, day); const set = MEAL_SETS[d.comidas] || MEAL_SETS[4]; const di = dowOf(day);
    return set.map(([n, share], mi) => {
      const type = MEAL_TYPE[n]; const opts = TPL[type].filter(t => t[1].every(([id]) => foodOk(id, d)));
      const list = opts.length ? opts : TPL[type];
      const t = list[(di * 3 + mi * 2) % list.length];
      const MT = { p: T.p * share, c: T.c * share, f: T.f * share };
      const items = solveTpl(t[1], MT).map(x => { const f = FD.BY[x.id]; return { ...x, n: f.n, ...mac(f, x.g) }; });
      return { n, tpl: t[0], items, tot: items.reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { k: 0, p: 0, c: 0, f: 0 }) };
    });
  }
  /* ---------- anillos y barras ---------- */
  function ring(val, tgt, size, color, inner) {
    const r = size / 2 - 7, C = 2 * Math.PI * r, p = tgt > 0 ? val / tgt : 0, a = Math.min(1, p), over = p > 1 ? Math.min(1, p - 1) : 0;
    return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="${size > 120 ? 13 : 9}"/>
<circle class="ringp" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${size > 120 ? 13 : 9}" stroke-linecap="round" stroke-dasharray="${(a * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
${over ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#ff5d73" stroke-width="${size > 120 ? 13 : 9}" stroke-linecap="round" stroke-dasharray="${(over * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" opacity=".9"/>` : ''}${inner || ''}</svg>`;
  }
  const MC = { k: '#8b5cf6', p: '#60a5fa', c: '#34d399', f: '#fbbf24' };
  const left = (v, t, u) => { const d = t - v; return Math.abs(d) < (u === 'kcal' ? 20 : 3) ? '<span class="ok">¡Justo!</span>' : d > 0 ? `faltan <b>${nf(d, 0)}</b> ${u}` : `<span class="bad">te pasas <b>${nf(-d, 0)}</b> ${u}</span>`; };
  function dayRings(eat, T) {
    const kl = T.k - eat.k;
    return `<div class="dring">${ring(eat.k, T.k, 190, 'url(#kgr)', `<defs><linearGradient id="kgr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>`)}
<div class="dri"><b class="num" data-count="${Math.round(Math.abs(kl))}">${nf(Math.abs(kl), 0)}</b><span>${kl >= 0 ? 'kcal por comer' : 'kcal de más'}</span><small>${nf(eat.k, 0)} de ${nf(T.k, 0)}</small></div></div>
<div class="dmac">${[['p', 'Proteína'], ['c', 'Hidratos'], ['f', 'Grasa']].map(([k, n]) => `<div class="dm"><div class="dmr">${ring(eat[k], T[k], 78, MC[k])}<b class="num">${nf(eat[k], 0)}</b></div><span class="dmn">${n}</span><span class="dml">${nf(eat[k], 0)}/${nf(T[k], 0)} g</span><span class="dmx">${left(eat[k], T[k], 'g')}</span></div>`).join('')}</div>`;
  }
  /* ---------- cuestionario ---------- */
  const DOB_STEPS = ['hola', 'sexo', 'edad', 'altura', 'peso', 'ahora', 'meta', 'pesoMeta', 'ritmo', 'act', 'comidas', 'pref', 'listo'];
  function dobInit(old) {
    const P = S.prof || {}; const w = (M && M.bwNow) || 72;
    return { step: 0, dir: 1, anim: true, tw: {}, d: old ? { ...old } : { sexo: P.sexo === 'm' ? 'm' : 'h', edad: (M && M.age) || 25, altura: +P.altura || 176, peso: Math.round(w * 2) / 2, ahora: 'normal', meta: 'atletico', pesoMeta: Math.round(w * 2) / 2, ritmo: 'normal', act: 'ligero', comidas: 4, pref: 'todo', sin: [] } };
  }
  const dobSteps = d => DOB_STEPS.filter(k => k !== 'ritmo' || Math.abs((+d.pesoMeta || 0) - (+d.peso || 0)) > 0.5);
  const bfCard = (x, sex, on, k, extra) => `<button class="bfc${on ? ' on' : ''}" data-act="dset" data-k="${k}" data-v="${x.id}">${BF.svg(sex, x.f, x.m, 74)}<b>${esc(x.n)}</b>${extra || ''}<i class="ck">${CHK}</i></button>`;
  const DOBS = {
    hola: () => ({ top: 'x', html: `<div class="dhero">${BF.svg(S.prof && S.prof.sexo === 'm' ? 'm' : 'h', 0.45, 0.2, 92)}<span class="darr">→</span>${BF.svg(S.prof && S.prof.sexo === 'm' ? 'm' : 'h', 0.15, 0.8, 92)}</div>
<p class="obk">Hierro · dieta</p><h1 class="obt big">Tu plan de comidas</h1>
<p class="obsub">Te hago unas preguntas, calculo lo que necesitas comer cada día y te preparo un plan semanal. Luego apuntas lo que comes y ves cómo se rellenan tus anillos.</p>
<div class="obfeat"><div><i style="--c:#a78bfa">◎</i><span><b>Calorías y macros a tu medida</b>según tu cuerpo, tus entrenos y adónde quieres llegar</span></div>
<div><i style="--c:#34d399">✓</i><span><b>Plan semanal</b>más hidratos los días de entreno, menos los de descanso</span></div>
<div><i style="--c:#60a5fa">⌕</i><span><b>${FD.LIST.length} alimentos</b>con datos oficiales del USDA, y puedes añadir los tuyos</span></div></div>`, next: 'Empezar' }),
    sexo: d => ({ title: '¿Eres hombre o mujer?', sub: 'Las necesidades de energía cambian según el sexo.', html: `<div class="osx">${[['h', 'Hombre'], ['m', 'Mujer']].map(([v, l]) => `<button class="ocard${d.sexo === v ? ' on' : ''}" data-act="dset" data-k="sexo" data-v="${v}">${BF.svg(v, 0.25, 0.45, 70)}<b>${l}</b><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    edad: d => ({ title: '¿Cuántos años tienes?', html: wheel('edad', 13, 90, 1, d.edad, 'años') }),
    altura: d => ({ title: '¿Cuánto mides?', html: wheel('altura', 130, 220, 1, d.altura, 'cm') }),
    peso: d => ({ title: '¿Cuánto pesas ahora?', sub: 'Si te pesas en la app, el plan se ajusta solo.', html: wheel('peso', 35, 180, 0.5, d.peso, 'kg') }),
    ahora: d => ({ title: '¿En qué punto estás?', sub: 'Elige el muñeco que más se parezca a ti hoy.', html: `<div class="bfgrid">${BF.NOW.map(x => bfCard(x, d.sexo, d.ahora === x.id, 'ahora', `<span>~${(d.sexo === 'm' ? x.bfm : x.bf).join('–')} % grasa</span>`)).join('')}</div><p class="note">El % de grasa es orientativo.</p>` }),
    meta: d => ({ title: '¿A qué punto quieres llegar?', sub: 'Tu físico objetivo.', html: `<div class="bfgrid g5">${BF.GOAL.map(x => bfCard(x, d.sexo, d.meta === x.id, 'meta', `<span>${esc(x.d)}</span>`)).join('')}</div>` }),
    pesoMeta: d => { const g = BF.GOAL.find(x => x.id === d.meta) || BF.GOAL[2]; return { title: '¿Cuánto quieres pesar?', sub: g.kind === 'cut' ? 'Para perder grasa, lo normal es un peso algo menor que el actual.' : g.kind === 'bulk' ? 'Para ganar músculo, lo normal es subir de peso poco a poco.' : 'Para recomponer, puedes quedarte en tu peso: perder grasa y ganar músculo a la vez.', html: wheel('pesoMeta', 35, 180, 0.5, d.pesoMeta, 'kg') + `<p class="note" style="text-align:center">Ahora: ${nf(+d.peso, 1)} kg</p>` }; },
    ritmo: d => { const lose = +d.pesoMeta < +d.peso; return { title: lose ? '¿A qué ritmo quieres bajar?' : '¿A qué ritmo quieres subir?', html: `<div class="olist">${Object.keys(RITMO).map(k => { const r = RITMO[k]; const kgw = (lose ? r[2] : r[3]) * +d.peso; const wk = Math.abs(+d.pesoMeta - +d.peso) / kgw; return `<button class="orow big${d.ritmo === k ? ' on' : ''}" data-act="dset" data-k="ritmo" data-v="${k}"><span class="grow"><b>${r[0]}</b><span>${lose ? '−' : '+'}${nf(kgw, 2)} kg por semana · unas ${nf(Math.max(1, Math.round(wk)), 0)} semanas · ${esc(r[1].toLowerCase())}</span></span><i class="ck">${CHK}</i></button>`; }).join('')}</div><p class="note">Son estimaciones: cada cuerpo responde distinto.</p>` }; },
    act: d => ({ title: '¿Cuánto te mueves fuera del gimnasio?', sub: `Los entrenos ya los cuento aparte (${planDays().size} días por semana).`, html: `<div class="olist">${Object.keys(ACT_F).map(k => `<button class="orow big${d.act === k ? ' on' : ''}" data-act="dset" data-k="act" data-v="${k}"><span class="grow"><b>${esc(ACT_F[k][1])}</b><span>${esc(ACT_F[k][2])}</span></span><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    comidas: d => ({ title: '¿Cuántas comidas haces al día?', html: `<div class="odays">${[3, 4, 5].map(n => `<button class="${+d.comidas === n ? 'on' : ''}" data-act="dset" data-k="comidas" data-v="${n}"><b class="num">${n}</b><span>comidas</span></button>`).join('')}</div><p class="note" style="text-align:center;margin-top:12px">${esc((MEAL_SETS[d.comidas] || MEAL_SETS[4]).map(x => x[0]).join(' · '))}</p>` }),
    pref: d => ({ title: '¿Cómo comes?', sub: 'Para que el plan solo lleve cosas que comes.', html: `<div class="olist">${Object.keys(PREF).map(k => `<button class="orow${d.pref === k ? ' on' : ''}" data-act="dpref" data-v="${k}"><span class="grow"><b>${PREF[k][0]}</b>${PREF[k][1] ? `<span>${PREF[k][1]}</span>` : ''}</span><i class="ck">${CHK}</i></button>`).join('')}</div>
<h4>Sin…</h4><div class="chips">${[['lactosa', 'Lactosa'], ['gluten', 'Gluten'], ['huevo', 'Huevo'], ['pescado', 'Pescado'], ['frutos', 'Frutos secos']].map(([k, l]) => `<button class="chip${(d.sin || []).includes(k) ? ' on' : ''}" data-act="dsin" data-v="${k}">${l}</button>`).join('')}</div>` }),
    listo: d => {
      const P = dietCalc(d); const g = P.goal; const nowS = BF.NOW.find(x => x.id === d.ahora) || BF.NOW[2];
      return { top: true, html: `<div class="dhero">${BF.svg(d.sexo, nowS.f, nowS.m, 96)}<span class="darr">→</span>${BF.svg(d.sexo, g.f, g.m, 96)}</div>
<p class="obk">Tu plan</p><h1 class="obt">${nf(P.kcal, 0)} kcal al día</h1>
<p class="obsub">${P.dir < 0 ? `Para bajar de ${nf(P.w, 1)} a ${nf(P.tgt, 1)} kg a unos ${nf(P.rate, 2)} kg por semana.` : P.dir > 0 ? `Para subir de ${nf(P.w, 1)} a ${nf(P.tgt, 1)} kg a unos ${nf(P.rate, 2)} kg por semana.` : 'Para mantener tu peso mientras ganas músculo y pierdes grasa.'}${P.eta ? ` Llegarías hacia el <b>${esc(dlong(P.eta))}</b>.` : ''}</p>
<div class="obsum">${[[nf(P.p, 0) + ' g', 'Proteína'], [nf(P.c, 0) + ' g', 'Hidratos'], [nf(P.f, 0) + ' g', 'Grasa'], [nf(P.train.k, 0), 'kcal día de entreno'], [nf(P.rest.k, 0), 'kcal día de descanso'], [nf(P.tdee, 0), 'Gasto estimado']].map(([v, l]) => `<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>
${P.floorHit ? '<p class="note warn">He subido las calorías al mínimo saludable: no conviene comer menos que esto.</p>' : ''}
<p class="note">Todo son estimaciones (fórmula de Mifflin-St Jeor y tu actividad). Revisa tu peso cada semana: si no cambia como esperas, ajusta el plan.</p>`, next: 'Ver mi plan' };
    }
  };
  function vDietOnb() {
    const O = V.dob || (V.dob = dobInit(dietGet()));
    const steps = dobSteps(O.d); if (O.step >= steps.length) O.step = steps.length - 1;
    const k = steps[O.step]; const S1 = DOBS[k](O.d); const n = steps.length;
    const anim = O.anim === false ? '' : O.dir < 0 ? ' bk' : ' fw'; O.anim = true;
    const XI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    return `<div class="ob dob ob-${k}">
<div class="obtop">${O.step === 0 ? `<button class="obb" data-act="dclose" aria-label="Cerrar">${XI}</button><div class="grow"></div>` : `<button class="obb" data-act="dprev" aria-label="Atrás">${BACKI}</button><div class="obprog"><i style="width:${(O.step / (n - 1) * 100).toFixed(1)}%"></i></div><span class="obn num">${O.step}/${n - 1}</span>`}</div>
<div class="obs${anim}">${S1.title ? `<h1 class="obt">${S1.title}</h1>` : ''}${S1.sub ? `<p class="obsub">${S1.sub}</p>` : ''}${S1.html}</div>
<div class="obfoot"><button class="btn pri wide big" data-act="dnext">${S1.next || 'Continuar'}</button></div></div>`;
  }
  const dietOnbOn = () => V.tab === 'dieta' && (!dietGet() || !!V.dob);
  function dietMount(root) { root.querySelectorAll('.dob .wh').forEach(w => { w.scrollTop = +w.dataset.i * WH; w._on = w.querySelector('.whi.on'); }); }
  function dobGo(delta) { const O = V.dob; if (!O) return; const steps = dobSteps(O.d); O.step = Math.max(0, Math.min(steps.length - 1, O.step + delta)); O.dir = delta; render(); window.scrollTo(0, 0); }
  let dobAuto = null;
  function dobSet(k, v) {
    const O = V.dob; if (!O) return; const d = O.d;
    if (k === 'comidas') { d.comidas = +v; O.anim = false; return render(); }
    d[k] = v;
    if (k === 'meta') { const g = BF.GOAL.find(x => x.id === v); if (g && !O.tw.pesoMeta) { const w = +d.peso; d.pesoMeta = Math.round((g.kind === 'cut' ? w * 0.93 : g.kind === 'bulk' ? w * 1.06 : w) * 2) / 2; } }
    O.anim = false; render();
    clearTimeout(dobAuto); dobAuto = setTimeout(() => { if (V.dob === O && ['sexo', 'ahora', 'meta', 'ritmo', 'act'].includes(k)) dobGo(1); }, 380);
  }
  function dobFinish() {
    const O = V.dob; if (!O) return; const d = { ...O.d, creado: (dietGet() || {}).creado || M.today, editado: M.today };
    try { Store.setMeta('diet', d); } catch (e) { return toast(failMsg(e)); }
    V.dob = null; V.dday = M.today; celebrate(); render(); window.scrollTo(0, 0); toast('¡Tu plan está listo!', 3000);
  }
  /* ---------- vista principal ---------- */
  function vDieta() {
    if (dietOnbOn()) return vDietOnb();
    const d = dietGet(); const P = dietCalc(d);
    const day = V.dday || (V.dday = M.today); const L = dlogAll(); const list = L[day] || [];
    const T = dayTarget(P, day); const eat = sumE(list); const plan = mealPlan(d, P, day);
    const mon = G.mondayOf(M.today);
    const week = DOW.map((x, i) => { const k = G.addDays(mon, i); const e = sumE(L[k] || []); const t = dayTarget(P, k);
      return `<button class="dwd${k === day ? ' on' : ''}${k === M.today ? ' td' : ''}" data-act="dday" data-d="${k}">${ring(e.k, t.k, 40, k > M.today ? 'rgba(255,255,255,.12)' : e.k > t.k * 1.08 ? '#ff5d73' : '#8b5cf6')}<b>${x}</b><span>${isTrain(k) ? '●' : '·'}</span></button>`; }).join('');
    const meals = (MEAL_SETS[d.comidas] || MEAL_SETS[4]).map(([n], mi) => {
      const es = list.map((e, i) => ({ ...e, _i: i })).filter(e => (e.m || 0) === mi); const s = sumE(es); const pm = plan[mi];
      return `<div class="card dmeal"><div class="dmh"><h2>${esc(n)}</h2><span class="num">${nf(s.k, 0)} kcal</span><button class="btn sm" data-act="dadd" data-m="${mi}">+ Añadir</button></div>
${es.length ? es.map(e => `<button class="mrow dent" data-act="dedit" data-i="${e._i}"><span><b>${esc(e.n)}</b><br><span class="note">${nf(e.g, 0)} g · P ${nf(e.p, 0)} · H ${nf(e.c, 0)} · G ${nf(e.fa, 0)}</span></span><span class="num">${nf(e.k, 0)}</span></button>`).join('') : ''}
${pm ? `<details class="dplan"${es.length ? '' : ' open'}><summary><span>Plan: <b>${esc(pm.tpl)}</b></span><span class="num">${nf(pm.tot.k, 0)} kcal</span></summary><div class="dpl">${pm.items.map(x => `<div><span>${esc(x.n)}</span><b class="num">${nf(x.g, 0)} g</b></div>`).join('')}</div><button class="btn sm wide" data-act="dplanadd" data-m="${mi}">Me lo he comido: añadir</button></details>` : ''}</div>`;
    }).join('');
    const nowS = BF.NOW.find(x => x.id === d.ahora) || BF.NOW[2]; const g = P.goal;
    const prog = P.dir ? Math.max(0, Math.min(1, 1 - Math.abs(P.tgt - P.w) / Math.max(0.5, Math.abs(P.tgt - +d.peso)))) : 1;
    // semana
    let wk = { k: 0, t: 0, p: 0, n: 0 }; for (let i = 0; i < 7; i++) { const k = G.addDays(mon, i); if (k > M.today) break; const e = sumE(L[k] || []); if (!(L[k] || []).length) continue; wk.k += e.k; wk.p += e.p; wk.t += dayTarget(P, k).k; wk.n++; }
    return `<h1 class="vt">Dieta</h1>
<div class="dweek">${week}</div>
<section class="card dtoday"><div class="dth"><b>${day === M.today ? 'Hoy' : esc(dlong(day))}</b><span class="chip ${isTrain(day) ? 'on' : ''}">${isTrain(day) ? 'Día de entreno' : 'Día de descanso'}</span></div>${dayRings(eat, T)}</section>
${meals}
<div class="btns" style="margin:4px -8px 4px 0"><button class="btn grow" data-act="dquick">Añadir rápido (kcal y macros)</button><button class="btn" data-act="dweekplan">Plan de la semana</button></div>
<div class="card"><h2>Esta semana<small>${wk.n} días apuntados</small></h2>${wk.n ? `<div class="kpis">${kpi(nf(wk.k / wk.n, 0), 'kcal de media', `objetivo ${nf(wk.t / wk.n, 0)}`)}${kpi(nf(wk.p / wk.n, 0) + ' g', 'Proteína de media', `objetivo ${nf(P.p, 0)} g`)}</div><p class="note" style="margin-top:10px">${wk.k > wk.t * 1.05 ? 'Vas por encima de lo previsto esta semana.' : wk.k < wk.t * 0.9 ? 'Vas por debajo de lo previsto esta semana.' : 'Vas en línea con tu plan esta semana.'}</p>` : '<p class="note">Cuando apuntes comidas verás aquí tu media.</p>'}</div>
<div class="card dgoal"><h2>Tu objetivo<small>${esc(g.n)}</small></h2><div class="dhero sm">${BF.svg(d.sexo, nowS.f, nowS.m, 70)}<div class="dgp"><div class="bar"><b style="width:${(prog * 100).toFixed(0)}%"></b></div><p><b class="num">${nf(P.w, 1)}</b> → <b class="num">${nf(P.tgt, 1)}</b> kg</p><span class="note">${P.dir ? (P.eta ? `Llegada estimada: ${esc(dlong(P.eta))}` : '') : 'Mantener peso'}</span></div>${BF.svg(d.sexo, g.f, g.m, 70)}</div>
<div class="kpis" style="margin-top:12px">${kpi(nf(P.kcal, 0), 'kcal de media al día')}${kpi(nf(P.tdee, 0), 'Gasto estimado', '<span class="mute">estimación</span>')}</div>
<div class="btns"><button class="btn" data-act="go" data-go="cuerpo">Apuntar peso</button><button class="btn" data-act="dredo">Cambiar mi plan</button></div></div>
<p class="note" style="text-align:center">Calorías y macros: USDA FoodData (SR28). Las necesidades son estimaciones; no sustituyen a un dietista.</p>`;
  }
  /* ---------- hojas: añadir, editar, plan semanal ---------- */
  const dlogPut = (day, list) => { const L = { ...dlogAll() }; if (list.length) L[day] = list; else delete L[day]; Store.setMeta('dlog', L); };
  function dlogAdd(day, entries) { const L = dlogAll(); dlogPut(day, (L[day] || []).concat(entries)); }
  const entryOf = (f, g, m) => { const x = mac(f, g); return { f: f.id, n: f.n, g: Math.round(g), m, k: Math.round(x.k), p: Math.round(x.p * 10) / 10, c: Math.round(x.c * 10) / 10, fa: Math.round(x.f * 10) / 10 }; };
  function recentFoods() { const L = dlogAll(); const seen = new Map(); Object.keys(L).sort().reverse().forEach(k => L[k].slice().reverse().forEach(e => { if (e.f && !seen.has(e.f)) seen.set(e.f, e.g); })); return [...seen.keys()].map(foodById).filter(Boolean).slice(0, 12); }
  function sheetAddFood(m) {
    const d = dietGet() || {}; const st = { q: '', m: +m || 0 };
    const sets = MEAL_SETS[d.comidas] || MEAL_SETS[4];
    const Sh = openSheet('Añadir comida', () => {
      const q = G.norm(st.q); const all = FD.LIST.concat(myFoods());
      const res = q ? all.filter(f => G.norm(f.n + ' ' + (f.q || '')).includes(q) || q.split(' ').every(w => G.norm(f.n + ' ' + (f.q || '')).includes(w))).slice(0, 40) : recentFoods();
      const row = f => `<button class="mrow dfood" data-act="dpick" data-id="${esc(f.id)}"><span><b>${esc(f.n)}</b><br><span class="note">${nf(f.k, 0)} kcal · P ${nf(f.p, 1)} · H ${nf(f.c, 1)} · G ${nf(f.f, 1)} por 100 g${f.mine ? ' · tuyo' : ''}</span></span><span class="dplus">+</span></button>`;
      return `<div class="chips" style="margin:2px 0 10px">${sets.map(([n], i) => `<button class="chip${st.m === i ? ' on' : ''}" data-act="dmeal" data-m="${i}">${esc(n)}</button>`).join('')}</div>
<input class="in" id="dq" type="search" placeholder="Buscar alimento: pollo, arroz, plátano…" value="${esc(st.q)}" autocomplete="off">
<div class="card list" style="margin-top:10px">${q ? '' : `<h4 style="margin-top:0">${res.length ? 'Recientes' : 'Escribe para buscar'}</h4>`}${res.map(row).join('') || (q ? '<p class="note">No lo encuentro. Créalo con los datos de la etiqueta.</p>' : `<div class="chips">${['Pollo', 'Arroz', 'Huevo', 'Avena', 'Plátano', 'Yogur', 'Atún', 'Pan'].map(x => `<button class="chip" data-act="dsug" data-v="${x}">${x}</button>`).join('')}</div>`)}</div>
<div class="btns"><button class="btn" data-act="dnewfood">Crear alimento</button><button class="btn" data-act="dquick">Añadir rápido</button></div>`;
    }, { live: false });
    Sh.dadd = st;
    Sh.repaint = () => { const sb = Sh.el.querySelector('.sb'); sb.innerHTML = Sh.render(); };
    Sh.el.addEventListener('input', ev => { if (ev.target.id === 'dq') { st.q = ev.target.value; const box = Sh.el.querySelector('.card.list'); const tmp = document.createElement('div'); tmp.innerHTML = Sh.render(); const nb = tmp.querySelector('.card.list'); if (box && nb) box.innerHTML = nb.innerHTML; } });
    setTimeout(() => { const i = Sh.el.querySelector('#dq'); if (i) i.focus(); }, 80);
    return Sh;
  }
  function sheetFoodAmount(id, m, day, editIdx) {
    const f = foodById(id); if (!f) return;
    const d = dietGet() || {}; const sets = MEAL_SETS[d.comidas] || MEAL_SETS[4];
    const L = dlogAll(); const ed = editIdx != null ? (L[day] || [])[editIdx] : null;
    const st = { g: ed ? ed.g : (f.por && f.por[0] ? f.por[0][1] : 100), m: ed ? ed.m || 0 : +m || 0 };
    const Sh = openSheet(ed ? 'Editar' : 'Cantidad', () => {
      const x = mac(f, +st.g || 0);
      return `<div class="card dfa"><h2>${esc(f.n)}</h2><div class="dfk"><b class="num">${nf(x.k, 0)}</b><span>kcal</span></div>
<div class="dfm">${[['p', 'Proteína'], ['c', 'Hidratos'], ['f', 'Grasa']].map(([k, n]) => `<div style="--c:${MC[k]}"><b class="num">${nf(x[k], 1)} g</b><span>${n}</span></div>`).join('')}</div>
<div class="stp"><span class="stl">Cantidad</span><div class="stw"><button class="stb" data-act="dgstep" data-d="-1">−</button><input class="stv num" id="dg" type="number" inputmode="decimal" value="${esc(st.g)}"><span class="stu">g</span><button class="stb" data-act="dgstep" data-d="1">+</button></div></div>
${(f.por || []).length ? `<div class="chips" style="margin-top:10px">${f.por.map(([l, g]) => `<button class="chip${+st.g === g ? ' on' : ''}" data-act="dpor" data-g="${g}">${esc(l)} · ${nf(g, 0)} g</button>`).join('')}</div>` : ''}
<h4>Comida</h4><div class="chips">${sets.map(([n], i) => `<button class="chip${st.m === i ? ' on' : ''}" data-act="dmeal2" data-m="${i}">${esc(n)}</button>`).join('')}</div>
<p class="note">Por 100 g: ${nf(f.k, 0)} kcal · P ${nf(f.p, 1)} · H ${nf(f.c, 1)} · G ${nf(f.f, 1)}${f.mine ? '' : ' · USDA'}</p></div>
<div class="btns"><button class="btn pri big wide" data-act="dsave">${ed ? 'Guardar' : 'Añadir'}</button>${ed ? '<button class="btn wide" data-act="ddel">Quitar</button>' : ''}</div>`;
    }, { live: false });
    Sh.dfa = { f, st, day, editIdx };
    Sh.repaint = () => { const sb = Sh.el.querySelector('.sb'); sb.innerHTML = Sh.render(); };
    Sh.el.addEventListener('input', ev => { if (ev.target.id === 'dg') { st.g = ev.target.value; const x = mac(f, +st.g || 0); const k = Sh.el.querySelector('.dfk b'); if (k) k.textContent = nf(x.k, 0); const ms = Sh.el.querySelectorAll('.dfm b'); [x.p, x.c, x.f].forEach((v, i) => { if (ms[i]) ms[i].textContent = nf(v, 1) + ' g'; }); } });
    return Sh;
  }
  function sheetEditEntry(day, i) {
    const e = (dlogAll()[day] || [])[i]; if (!e) return;
    if (e.f && foodById(e.f)) return sheetFoodAmount(e.f, e.m, day, i);
    const Sh = openSheet('Editar', () => `<div class="card"><h2>${esc(e.n)}</h2><p>${nf(e.k, 0)} kcal · P ${nf(e.p, 0)} g · H ${nf(e.c, 0)} g · G ${nf(e.fa, 0)} g</p></div><div class="btns"><button class="btn wide" data-act="ddel">Quitar</button></div>`, { live: false });
    Sh.dfa = { st: {}, day, editIdx: i }; return Sh;
  }
  function sheetQuick(m) {
    const d = dietGet() || {}; const sets = MEAL_SETS[d.comidas] || MEAL_SETS[4]; const st = { m: +m || 0 };
    const Sh = openSheet('Añadir rápido', () => `<div class="card"><p class="note" style="margin-top:0">Para cuando sabes las calorías y los macros (por ejemplo, de la etiqueta o del restaurante).</p>
<label class="f" for="dqn">Qué es</label><input class="in" id="dqn" maxlength="60" placeholder="Ej.: menú del día">
<div class="grid2"><div><label class="f" for="dqk">kcal</label><input class="in" id="dqk" type="number" inputmode="decimal"></div><div><label class="f" for="dqp">Proteína (g)</label><input class="in" id="dqp" type="number" inputmode="decimal"></div>
<div><label class="f" for="dqc">Hidratos (g)</label><input class="in" id="dqc" type="number" inputmode="decimal"></div><div><label class="f" for="dqf">Grasa (g)</label><input class="in" id="dqf" type="number" inputmode="decimal"></div></div>
<h4>Comida</h4><div class="chips">${sets.map(([n], i) => `<button class="chip${st.m === i ? ' on' : ''}" data-act="dmeal3" data-m="${i}">${esc(n)}</button>`).join('')}</div></div>
<div class="btns"><button class="btn pri big wide" data-act="dqsave">Añadir</button></div>`, { live: false });
    Sh.dq = st; Sh.repaint = () => { const v = {}; Sh.el.querySelectorAll('input').forEach(i => { v[i.id] = i.value; }); Sh.el.querySelector('.sb').innerHTML = Sh.render(); Object.keys(v).forEach(k => { const i = Sh.el.querySelector('#' + k); if (i) i.value = v[k]; }); };
    return Sh;
  }
  function sheetNewFood() {
    return openSheet('Crear alimento', () => `<div class="card"><p class="note" style="margin-top:0">Copia los datos de la etiqueta (por 100 g). Se guarda para buscarlo después.</p>
<label class="f" for="nfn">Nombre</label><input class="in" id="nfn" maxlength="60" placeholder="Ej.: Yogur proteico de fresa">
<div class="grid2"><div><label class="f" for="nfk">kcal / 100 g</label><input class="in" id="nfk" type="number" inputmode="decimal"></div><div><label class="f" for="nfp">Proteína / 100 g</label><input class="in" id="nfp" type="number" inputmode="decimal"></div>
<div><label class="f" for="nfc">Hidratos / 100 g</label><input class="in" id="nfc" type="number" inputmode="decimal"></div><div><label class="f" for="nff">Grasa / 100 g</label><input class="in" id="nff" type="number" inputmode="decimal"></div></div>
<label class="f" for="nfr">Ración habitual (g, opcional)</label><input class="in" id="nfr" type="number" inputmode="decimal" placeholder="Ej.: 120"></div>
<div class="btns"><button class="btn pri big wide" data-act="dnfsave">Guardar alimento</button></div>`, { live: false });
  }
  function sheetWeekPlan() {
    const d = dietGet(); const P = dietCalc(d); const mon = G.mondayOf(M.today);
    openSheet('Plan de la semana', () => DOW.map((x, i) => { const k = G.addDays(mon, i); const T = dayTarget(P, k); const pl = mealPlan(d, P, k);
      return `<div class="card"><h2>${esc(dlong(k))}<small>${isTrain(k) ? 'Entreno' : 'Descanso'} · ${nf(T.k, 0)} kcal</small></h2>${pl.map(m => `<div class="dwp"><b>${esc(m.n)}</b> · ${esc(m.tpl)}<br><span class="note">${m.items.map(it => `${esc(it.n.replace(/ \(.*\)$/, ''))} ${nf(it.g, 0)} g`).join(' · ')}</span></div>`).join('')}<p class="note">P ${nf(T.p, 0)} g · H ${nf(T.c, 0)} g · G ${nf(T.f, 0)} g</p></div>`; }).join('') + '<p class="note" style="text-align:center">Los gramos son en crudo salvo que el alimento diga «cocido» o «asado».</p>', { live: false });
  }
  const numv = id => { const i = document.getElementById(id); return i ? parseFloat(String(i.value).replace(',', '.')) : NaN; };
  const DIET_ACT = {
    dnext: () => { const O = V.dob; if (!O) return; const k = dobSteps(O.d)[O.step]; if (k === 'listo') return dobFinish(); dobGo(1); },
    dprev: () => dobGo(-1),
    dclose: () => { if (dietGet()) { V.dob = null; render(); } else location.hash = '#inicio'; },
    dset: a => dobSet(a.dataset.k, a.dataset.v),
    dpref: a => { const O = V.dob; if (!O) return; O.d.pref = a.dataset.v; O.anim = false; render(); },
    dsin: a => { const O = V.dob; if (!O) return; const s = O.d.sin || (O.d.sin = []); const i = s.indexOf(a.dataset.v); if (i >= 0) s.splice(i, 1); else s.push(a.dataset.v); O.anim = false; render(); },
    dredo: () => { V.dob = dobInit(dietGet()); V.dob.step = 1; render(); window.scrollTo(0, 0); },
    dday: a => { V.dday = a.dataset.d; render(); },
    dadd: a => sheetAddFood(a.dataset.m),
    dmeal: a => { const s = top(); if (s && s.dadd) { s.dadd.m = +a.dataset.m; const q = s.el.querySelector('#dq'); if (q) s.dadd.q = q.value; s.repaint(); } },
    dsug: a => { const s = top(); if (s && s.dadd) { s.dadd.q = a.dataset.v; s.repaint(); } },
    dpick: a => { const s = top(); const m = s && s.dadd ? s.dadd.m : 0; sheetFoodAmount(a.dataset.id, m, V.dday || M.today); },
    dgstep: a => { const s = top(); if (!s || !s.dfa) return; const st = s.dfa.st; const g = +st.g || 0; const step = g >= 100 ? 10 : 5; st.g = Math.max(0, Math.round((g + +a.dataset.d * step) / step) * step); s.repaint(); },
    dpor: a => { const s = top(); if (!s || !s.dfa) return; s.dfa.st.g = +a.dataset.g; s.repaint(); },
    dmeal2: a => { const s = top(); if (!s || !s.dfa) return; const i = s.el.querySelector('#dg'); if (i) s.dfa.st.g = i.value; s.dfa.st.m = +a.dataset.m; s.repaint(); },
    dsave: () => {
      const s = top(); if (!s || !s.dfa) return; const { f, st, day, editIdx } = s.dfa; const i = s.el.querySelector('#dg'); const g = parseFloat(String(i ? i.value : st.g).replace(',', '.'));
      if (!(g > 0 && g < 5000)) return toast('Pon una cantidad en gramos.');
      const e = entryOf(f, g, st.m);
      try { if (editIdx != null) { const list = (dlogAll()[day] || []).slice(); list[editIdx] = e; dlogPut(day, list); } else dlogAdd(day, [e]); } catch (er) { return toast(failMsg(er)); }
      while (sheets.length) closeSheet(); toast(`${editIdx != null ? 'Guardado' : 'Añadido'}: ${nf(e.k, 0)} kcal`);
    },
    ddel: () => { const s = top(); if (!s || !s.dfa) return; const { day, editIdx } = s.dfa; const list = (dlogAll()[day] || []).slice(); list.splice(editIdx, 1); try { dlogPut(day, list); } catch (e) { return toast(failMsg(e)); } while (sheets.length) closeSheet(); toast('Quitado'); },
    dedit: a => sheetEditEntry(V.dday || M.today, +a.dataset.i),
    dplanadd: a => { const d = dietGet(); const day = V.dday || M.today; const pm = mealPlan(d, dietCalc(d), day)[+a.dataset.m]; if (!pm) return; try { dlogAdd(day, pm.items.map(x => entryOf(FD.BY[x.id], x.g, +a.dataset.m))); } catch (e) { return toast(failMsg(e)); } toast(`${pm.n} añadido: ${nf(pm.tot.k, 0)} kcal`); },
    dquick: a => { const s = top(); const m = s && s.dadd ? s.dadd.m : (a.dataset.m || 0); sheetQuick(m); },
    dmeal3: a => { const s = top(); if (!s || !s.dq) return; s.dq.m = +a.dataset.m; s.repaint(); },
    dqsave: () => {
      const s = top(); if (!s || !s.dq) return; const k = numv('dqk'), p = numv('dqp') || 0, c = numv('dqc') || 0, f = numv('dqf') || 0;
      const kk = k > 0 ? k : p * 4 + c * 4 + f * 9; if (!(kk > 0)) return toast('Pon las kcal o los macros.');
      const n = (document.getElementById('dqn').value || '').trim() || 'Añadido rápido';
      try { dlogAdd(V.dday || M.today, [{ f: null, n, g: 0, m: s.dq.m, k: Math.round(kk), p, c, fa: f }]); } catch (e) { return toast(failMsg(e)); }
      while (sheets.length) closeSheet(); toast(`Añadido: ${nf(kk, 0)} kcal`);
    },
    dnewfood: () => sheetNewFood(),
    dnfsave: () => {
      const n = (document.getElementById('nfn').value || '').trim(); const k = numv('nfk'), p = numv('nfp') || 0, c = numv('nfc') || 0, f = numv('nff') || 0, r = numv('nfr');
      if (!n) return toast('Ponle un nombre.'); const kk = k > 0 ? k : p * 4 + c * 4 + f * 9; if (!(kk > 0)) return toast('Pon las kcal o los macros por 100 g.');
      const food = { id: 'my-' + Date.now().toString(36), n, k: Math.round(kk), p, c, f, por: r > 0 ? [['1 ración', r]] : [], mine: true };
      try { Store.setMeta('dfoods', myFoods().concat([food])); } catch (e) { return toast(failMsg(e)); }
      closeSheet(); const s = top(); if (s && s.dadd) { s.dadd.q = n; s.repaint(); } toast('Alimento guardado');
    },
    dweekplan: () => sheetWeekPlan()
  };
  // el cuestionario usa las mismas ruedas que la bienvenida
  document.addEventListener('scroll', ev => {
    const w = ev.target; if (!w || !w.classList || !w.classList.contains('wh') || !V.dob || !w.closest('.dob')) return;
    const items = w.children; const n = +w.dataset.n; const i = Math.max(0, Math.min(n - 1, Math.round(w.scrollTop / WH)));
    const el = items[i + 1]; if (!el || el === w._on) return;
    if (w._on) w._on.classList.remove('on'); el.classList.add('on'); w._on = el;
    V.dob.d[w.dataset.wh] = +el.dataset.v; V.dob.tw[w.dataset.wh] = true;
  }, true);
