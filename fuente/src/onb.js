  /* ================= BIENVENIDA EN DIAPOSITIVAS ================= */
  const ART = window.EQART;
  const OB_TRAIN = [['0', 'Empiezo ahora', 'Nunca he entrenado en serio', 0], ['0.5', 'Menos de 1 mes', 'Acabo de empezar', 1], ['2', '1–3 meses', 'Principiante', 2], ['4.5', '3–6 meses', 'Cogiendo ritmo', 3], ['9', '6–12 meses', 'Novato con base', 4], ['18', '1–2 años', 'Intermedio', 5], ['42', '2–5 años', 'Avanzado', 6], ['72', 'Más de 5 años', 'Veterano', 7]];
  const GOAL_D = { fuerza: 'Mover más peso: pocas repeticiones y descansos largos.', hipertrofia: 'Ganar masa muscular: series de 6 a 15 repeticiones.', general: 'Estar en forma: fuerza, salud y energía.' };
  const GOAL_N = { fuerza: 'Fuerza', hipertrofia: 'Músculo', general: 'Forma general' };
  const WH = 52;
  const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const BACKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  function obInit() { return { step: 0, dir: 1, anim: true, tw: {}, d: { nombre: '', sexo: 'h', edad: 25, peso: 75, altura: 176, meses: '2', objetivo: 'hipertrofia', lugar: 'gym', items: E.ALL.slice(), dias: 4, plan: true } }; }
  const obSteps = d => ['hola', 'nombre', 'sexo', 'edad', 'peso', 'altura', 'tiempo', 'objetivo', 'lugar'].concat(d.lugar !== 'gym' ? ['material'] : [], ['dias', 'listo']);
  const numEs = (v, dec) => dec ? String(v).replace('.', ',') : String(v);
  function wheel(k, min, max, st, val, unit) {
    const n = Math.round((max - min) / st) + 1; const cur = Math.max(0, Math.min(n - 1, Math.round((val - min) / st))); const dec = st < 1;
    let items = ''; for (let i = 0; i < n; i++) { const v = Math.round((min + i * st) * 10) / 10; items += `<div class="whi${i === cur ? ' on' : ''}" data-v="${v}">${numEs(v, dec)}</div>`; }
    return `<div class="whw"><div class="whsel"></div><div class="wh" data-wh="${k}" data-i="${cur}" data-n="${n}" role="listbox" aria-label="${unit}"><div class="whsp"></div>${items}<div class="whsp"></div></div><span class="whu">${unit}</span>
<button class="whb whm" data-act="owh" data-k="${k}" data-d="-1" aria-label="Menos">−</button><button class="whb whp" data-act="owh" data-k="${k}" data-d="1" aria-label="Más">+</button></div>`;
  }
  function eqTile(id, on, act) {
    return `<button class="eqt${on ? ' on' : ''}" data-act="${act}" data-id="${id}" aria-pressed="${on}">${ART.item(id)}<span>${esc(E.NAME[id])}</span><i class="ck">${CHK}</i></button>`;
  }
  const eqCount = items => G.CATALOG.filter(e => E.available(e, items)).length;
  const say = (txt) => `<div class="obsay">${ART.herald}<div class="bub">${txt}</div></div>`;
  const OBS = {
    hola: () => ({ top: false, html: `<div class="parade">${[0, 2, 4, 6, 8, 9].map((t, i) => `<span style="-webkit-animation-delay:${(i * 0.09).toFixed(2)}s;animation-delay:${(i * 0.09).toFixed(2)}s">${medal(G.rankAt(t), [46, 52, 60, 68, 80, 100][i], { shine: i === 5 })}</span>`).join('')}</div>
<p class="obk">Hierro · gimnasio <span class="frb">Gratis por ahora</span></p><h1 class="obt big">Forja tu fuerza</h1>
<p class="obsub">Diez rangos, de <b>Campesino</b> a <b>Emperador</b>. Registra tus entrenos, bate récords y mira cómo subes de rango.</p>
<div class="obfeat"><div><i style="--c:#f5c542">♛</i><span><b>Rangos de verdad</b>por ejercicio, músculo y global, con estándares públicos de fuerza</span></div>
<div><i style="--c:#8b6cff">▶</i><span><b>Rutinas y entreno en directo</b>con descansos, sugerencias de peso y la técnica de cada ejercicio</span></div>
<div><i style="--c:#47d98a">✓</i><span><b>Dieta y amigos</b>tu plan de comidas con anillos de macros, y clasificación de rangos con tus amigos</span></div></div>`, next: 'Empezar', extra: '<button class="lnk obl" data-act="restore">¿Vienes de otro móvil? Importar copia</button>' }),
    nombre: d => ({ say: '¡Bienvenido al castillo! Soy tu heraldo y te acompañaré en el camino. Primero, lo importante:', title: '¿Cómo te llamas?', html: `<input class="in obin" id="obName" data-ob="nombre" maxlength="40" autocomplete="given-name" autocapitalize="words" placeholder="Tu nombre" value="${esc(d.nombre)}" enterkeyhint="next">` }),
    sexo: d => ({ say: `Encantado, <b>${esc(d.nombre)}</b>. Los estándares de fuerza no son iguales para hombres y mujeres.`, title: '¿Eres hombre o mujer?', html: `<div class="osx">${[['h', 'Hombre'], ['m', 'Mujer']].map(([v, l]) => `<button class="ocard${d.sexo === v ? ' on' : ''}" data-act="oset" data-k="sexo" data-v="${v}">${ART.sex(v)}<b>${l}</b><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    edad: d => ({ say: 'La edad ajusta tus puntos: no compites igual con 16 años que con 50.', title: '¿Cuántos años tienes?', html: wheel('edad', 13, 90, 1, d.edad, 'años') }),
    peso: d => ({ say: 'Tu peso cuenta mucho: no es lo mismo levantar 100 kg pesando 60 que pesando 100.', title: '¿Cuánto pesas?', sub: 'Podrás actualizarlo cuando quieras; guardo todo el historial.', html: wheel('peso', 35, 180, 0.5, d.peso, 'kg') }),
    altura: d => ({ say: 'Con tu altura estimo tu % de grasa y tu índice de masa magra.', title: '¿Cuánto mides?', html: wheel('altura', 130, 220, 1, d.altura, 'cm') }),
    tiempo: d => ({ say: 'Así sabré si vas por delante de lo normal para tu experiencia.', title: '¿Cuánto llevas entrenando?', html: `<div class="olist">${OB_TRAIN.map(([v, l, s, n]) => `<button class="orow${d.meses === v ? ' on' : ''}" data-act="oset" data-k="meses" data-v="${v}"><span class="lvl8">${Array.from({ length: 8 }, (_, i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span><span class="grow"><b>${l}</b><span>${s}</span></span><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    objetivo: d => ({ say: '¿Qué te trae por aquí? Adaptaré las series y las repeticiones.', title: 'Tu objetivo', html: `<div class="olist">${Object.keys(GOAL_D).map(v => `<button class="orow big${d.objetivo === v ? ' on' : ''}" data-act="oset" data-k="objetivo" data-v="${v}">${ART.goal(v)}<span class="grow"><b>${GOAL_N[v]}</b><span>${GOAL_D[v]}</span></span><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    lugar: d => ({ say: 'Así solo te propondré ejercicios que puedas hacer de verdad.', title: '¿Dónde entrenas?', html: `<div class="oplaces">${Object.keys(E.PRESETS).map(k => `<button class="ocard pl${d.lugar === k ? ' on' : ''}" data-act="oset" data-k="lugar" data-v="${k}">${ART.place(k)}<b>${esc(E.PRESETS[k].n)}</b><span>${esc(E.PRESETS[k].d)}</span><i class="ck">${CHK}</i></button>`).join('')}</div>` }),
    material: d => ({ say: `Te he marcado lo típico de <b>${esc(E.PRESETS[d.lugar] ? E.PRESETS[d.lugar].n.toLowerCase() : 'tu sitio')}</b>. Toca para añadir o quitar.`, title: '¿Qué material tienes?', html: `<div class="obcnt"><b class="num" id="obcnt">${eqCount(d.items)}</b><span>ejercicios disponibles con tu material</span></div>
${E.GROUPS.map(([gn, list]) => `<div class="obgrp"><div class="ct"><h4>${esc(gn)}</h4><button class="lnk" data-act="otgall" data-g="${esc(gn)}">${list.every(([id]) => d.items.includes(id)) ? 'Quitar todo' : 'Marcar todo'}</button></div><div class="eqt-grid">${list.map(([id]) => eqTile(id, d.items.includes(id), 'otg')).join('')}</div></div>`).join('')}` }),
    dias: d => {
      const plan = PL.make({ goal: d.objetivo, days: d.dias, split: 'auto', level: PL.levelFor(parseFloat(d.meses) || 0), items: d.lugar === 'gym' ? null : d.items });
      const byDay = {}; plan.routines.forEach(r => r.dias.forEach(i => { byDay[i] = r.n; }));
      return { say: 'Mejor pocos días y constantes que muchos a medias. Siempre podrás cambiarlo.', title: '¿Cuántos días por semana?', html: `<div class="odays">${[2, 3, 4, 5, 6].map(n => `<button class="${d.dias === n ? 'on' : ''}" data-act="oset" data-k="dias" data-v="${n}"><b class="num">${n}</b><span>días</span></button>`).join('')}</div>
<div class="card obweek"><div class="ct"><b>${esc(plan.splitName)}</b><span class="note">${plan.routines.length} rutinas</span></div><div class="week">${DOW.map((x, i) => `<div class="wd${byDay[i] ? ' pl' : ''}"><b>${x}</b><i>${byDay[i] ? '●' : '·'}</i><span>${byDay[i] ? esc(byDay[i].split(' ')[0]) : '—'}</span></div>`).join('')}</div></div>
<label class="chk obchk"><input type="checkbox" id="obPlan" ${d.plan ? 'checked' : ''}> Prepárame este plan de entrenamiento</label>` };
    },
    listo: d => {
      const months = parseFloat(d.meses) || 0; const er = G.rankOf(G.expectedScore(months));
      const plan = d.plan ? PL.make({ goal: d.objetivo, days: d.dias, split: 'auto', level: PL.levelFor(months), items: d.lugar === 'gym' ? null : d.items }) : null;
      return { top: true, html: `<div class="obdone"><div class="obmed">${medal(er, 168, { ring: true, shine: true })}</div>
<p class="obk">Todo listo</p><h1 class="obt">¡A por ello, ${esc(d.nombre)}!</h1>
<p class="obsub">${months ? `Con ${esc(OB_TRAIN.find(x => x[0] === d.meses)[1].toLowerCase())} entrenando lo normal es <b style="color:${er.color}">${esc(er.label)}</b>.` : 'Todo el mundo empieza como <b>Campesino</b>.'} Tu rango real sale de lo que levantes: registra tu primer entreno y lo descubrirás.</p></div>
<div class="obsum">${[[d.edad + ' años', 'Edad'], [numEs(d.peso, d.peso % 1) + ' kg', 'Peso'], [d.altura + ' cm', 'Altura'], [GOAL_N[d.objetivo], 'Objetivo'], [E.PRESETS[d.lugar] ? E.PRESETS[d.lugar].n : 'A tu manera', 'Dónde'], [d.dias + ' días', 'Por semana']].map(([v, l]) => `<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>
${plan ? `<div class="card"><h2>Tu plan<small>${esc(plan.splitName)}</small></h2>${plan.routines.map(r => `<div class="mrow" style="cursor:default"><span><b>${esc(r.n)}</b><br><span class="note">${esc(r.ej.slice(0, 4).map(x => exName(x.n)).join(' · '))}${r.ej.length > 4 ? '…' : ''}</span></span><span class="note">${esc(daysTxt(r.dias))}</span></div>`).join('')}</div>` : ''}
${STANDALONE ? '' : `<details class="card obinst"><summary><b>Consejo:</b> instálala como app</summary>${installEvt ? '<button class="btn pri wide" data-act="install">Instalar Hierro</button>' : installSteps()}</details>`}`, next: '¡A entrenar!' };
    }
  };
  function vOnboarding() {
    const O = V.ob || (V.ob = obInit());
    const steps = obSteps(O.d); if (O.step >= steps.length) O.step = steps.length - 1;
    const k = steps[O.step]; const S1 = OBS[k](O.d); const n = steps.length;
    const anim = O.anim === false ? '' : O.dir < 0 ? ' bk' : ' fw'; O.anim = true;
    return `<div class="ob ob-${k}">
${S1.top === false ? '<div class="obtop"></div>' : `<div class="obtop"><button class="obb" data-act="oprev" aria-label="Atrás">${BACKI}</button><div class="obprog"><i style="width:${(O.step / (n - 1) * 100).toFixed(1)}%"></i></div><span class="obn num">${O.step}/${n - 1}</span></div>`}
<div class="obs${anim}">${S1.say ? say(S1.say) : ''}${S1.title ? `<h1 class="obt">${S1.title}</h1>` : ''}${S1.sub ? `<p class="obsub">${S1.sub}</p>` : ''}${S1.html}</div>
<div class="obfoot"><button class="btn pri wide big" data-act="onext">${S1.next || 'Continuar'}</button>${S1.extra || ''}</div></div>`;
  }
  function obMount(root) {
    root.querySelectorAll('.wh').forEach(w => { w.scrollTop = +w.dataset.i * WH; w._on = w.querySelector('.whi.on'); });
    const nm = root.querySelector('#obName'); if (nm && !nm.value) setTimeout(() => { try { nm.focus(); } catch (e) { } }, 420);
  }
  document.addEventListener('scroll', ev => {
    const w = ev.target; if (!w || !w.classList || !w.classList.contains('wh') || !V.ob) return;
    const items = w.children; const n = +w.dataset.n;
    const i = Math.max(0, Math.min(n - 1, Math.round(w.scrollTop / WH)));
    const el = items[i + 1]; if (!el || el === w._on) return;
    if (w._on) w._on.classList.remove('on'); el.classList.add('on'); w._on = el;
    V.ob.d[w.dataset.wh] = +el.dataset.v; V.ob.tw[w.dataset.wh] = true;
  }, true);
  function obGo(delta) {
    const O = V.ob; if (!O) return;
    const steps = obSteps(O.d);
    O.step = Math.max(0, Math.min(steps.length - 1, O.step + delta)); O.dir = delta;
    render(); window.scrollTo(0, 0);
  }
  function obNext() {
    const O = V.ob; if (!O) return; const d = O.d; const k = obSteps(d)[O.step];
    if (k === 'nombre') { const el = $('#obName'); if (el) d.nombre = el.value; d.nombre = (d.nombre || '').trim(); if (!d.nombre) { toast('Escribe tu nombre.'); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); el.focus(); } return; } }
    if (k === 'listo') return obFinish();
    obGo(1);
  }
  let obAuto = null;
  function obSet(k, v) {
    const O = V.ob; if (!O) return; const d = O.d;
    if (k === 'dias') { d.dias = +v; O.anim = false; return render(); }
    d[k] = v;
    if (k === 'sexo') { if (!O.tw.peso) d.peso = v === 'm' ? 62 : 75; if (!O.tw.altura) d.altura = v === 'm' ? 164 : 176; }
    if (k === 'lugar') d.items = v === 'gym' ? E.ALL.slice() : E.PRESETS[v].items.slice();
    O.anim = false; render();
    clearTimeout(obAuto); obAuto = setTimeout(() => { if (V.ob === O && obSteps(d)[O.step] !== 'listo') obGo(1); }, 380);
  }
  function obFinish() {
    const O = V.ob; if (!O) return; const d = O.d;
    const t0 = M.today, months = parseFloat(d.meses) || 0, nivel = PL.levelFor(months), nombre = d.nombre.trim();
    const items = d.lugar === 'gym' ? E.ALL.slice() : d.items.slice();
    const pre = E.PRESETS[d.lugar] ? E.PRESETS[d.lugar].items : [];
    const same = d.lugar === 'gym' || (pre.length === items.length && pre.every(x => items.includes(x)));
    try {
      Store.batch(() => {
        Store.setProfile({ nombre, sexo: d.sexo === 'm' ? 'm' : 'h', edad: d.edad, edadRef: t0, altura: d.altura, inicio: G.addDays(t0, -Math.round(months * 30.44)), creado: t0, equipo: { lugar: same ? d.lugar : 'custom', items }, objetivo: d.objetivo, dias: d.dias, nivel });
        Store.put('bodyweight', t0, { fecha: t0, kg: Math.round(d.peso * 10) / 10 });
      });
    } catch (e) { return toast(failMsg(e)); }
    let plan = null; if (d.plan && !S.rt.size) { try { plan = savePlan({ goal: d.objetivo, days: d.dias, split: 'auto', level: nivel }, true); } catch (e) { } }
    V.ob = null; celebrate();
    location.hash = SO.invite ? '#amigos' : plan ? '#entrenar' : '#inicio'; window.scrollTo(0, 0);
    toast(plan ? `¡Bienvenido, ${nombre}! Te he preparado ${plan.routines.length} rutinas` : `¡Bienvenido, ${nombre}!`, 4000);
  }
  function celebrate() {
    const o = $('#overlay'); const el = document.createElement('div'); el.className = 'cfx'; el.setAttribute('aria-hidden', 'true');
    const C = ['#7c5cff', '#f5c542', '#4f8dff', '#47d98a', '#b07cff', '#fff4bf'];
    el.innerHTML = Array.from({ length: 48 }, (_, i) => `<i style="left:${(i * 37 + 7) % 100}%;background:${C[i % 6]};-webkit-animation-delay:${((i % 9) * 0.07).toFixed(2)}s;animation-delay:${((i % 9) * 0.07).toFixed(2)}s;-webkit-animation-duration:${(1.9 + (i % 5) * 0.35).toFixed(2)}s;animation-duration:${(1.9 + (i % 5) * 0.35).toFixed(2)}s"></i>`).join('');
    o.appendChild(el); setTimeout(() => el.remove(), 4200);
  }
  const OB_ACT = {
    onext: () => obNext(),
    oprev: () => obGo(-1),
    oset: a => obSet(a.dataset.k, a.dataset.v),
    owh: a => { const w = document.querySelector(`.wh[data-wh="${a.dataset.k}"]`); if (!w) return; const i = Math.max(0, Math.min(+w.dataset.n - 1, Math.round(w.scrollTop / WH) + +a.dataset.d)); w.scrollTop = i * WH; },
    otg: a => { const O = V.ob; if (!O) return; const id = a.dataset.id; const it = O.d.items; const k = it.indexOf(id); if (k >= 0) it.splice(k, 1); else it.push(id); a.classList.toggle('on', k < 0); a.setAttribute('aria-pressed', String(k < 0)); const c = $('#obcnt'); if (c) c.textContent = eqCount(it); },
    otgall: a => { const O = V.ob; if (!O) return; const g = E.GROUPS.find(x => x[0] === a.dataset.g); if (!g) return; const ids = g[1].map(x => x[0]); const all = ids.every(id => O.d.items.includes(id)); O.d.items = all ? O.d.items.filter(x => !ids.includes(x)) : [...new Set([...O.d.items, ...ids])]; O.anim = false; render(); }
  };
  document.addEventListener('input', ev => { const t = ev.target; if (t && t.dataset && t.dataset.ob && V.ob) V.ob.d[t.dataset.ob] = t.value; });
  document.addEventListener('change', ev => { if (ev.target && ev.target.id === 'obPlan' && V.ob) V.ob.d.plan = ev.target.checked; });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'obName') { ev.preventDefault(); obNext(); } });
