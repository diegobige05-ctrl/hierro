  /* ================= ENTRENAR · material, rutinas, entreno en directo, guías y herramientas ================= */
  const E = window.EQUIP, GD = window.GUIDES, PL = window.PLANS;
  const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], DOWN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const dowOf = k => (G.parseDay(k).getDay() + 6) % 7;
  const equipo = () => (S.prof && S.prof.equipo) || null;
  // null = sin límite (gimnasio completo o sin configurar)
  const myItems = () => { const q = equipo(); return !q || q.lugar === 'gym' || !Array.isArray(q.items) ? null : q.items; };
  const hasEquip = en => E.available(en, myItems());
  const exEn = key => G.resolve(key, customMap());
  const exName = key => { const en = exEn(key); return en.known || en.custom ? en.es : key; };
  const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const fmtRest = s => s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + ' s';
  const daysTxt = d => !d || !d.length ? 'Sin día fijo' : d.length === 7 ? 'Todos los días' : d.slice().sort().map(i => DOWN[i].slice(0, 3)).join(', ');
  const routinesList = () => [...S.rt.values()].sort((a, b) => (Math.min(...(a.dias && a.dias.length ? a.dias : [9])) - Math.min(...(b.dias && b.dias.length ? b.dias : [9]))) || String(a.n).localeCompare(String(b.n), 'es'));
  const estMin = r => Math.max(10, Math.round(r.ej.reduce((a, x) => a + (+x.series || 3) * (45 + (+x.desc || 90)), 0) / 60 / 5) * 5);
  const ICO = {
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
    gym: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20 24 9l18 11M10 18v21h28V18"/><path d="M15 29h18"/><rect x="13" y="25" width="3" height="8" rx="1"/><rect x="32" y="25" width="3" height="8" rx="1"/></svg>',
    garaje: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 24 8l19 11v20H5z"/><path d="M12 39V24h24v15M12 29h24M12 34h24"/></svg>',
    casa: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 22 24 9l17 13M11 19v20h26V19"/><path d="M17 31h14"/><rect x="15" y="28" width="3" height="6" rx="1"/><rect x="30" y="28" width="3" height="6" rx="1"/></svg>',
    corporal: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="9" r="4"/><path d="M10 18c8-3 20-3 28 0M24 17v12M24 29l-7 12M24 29l7 12"/></svg>',
    custom: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M10 14h28M10 24h28M10 34h28"/><circle cx="18" cy="14" r="3.5" fill="currentColor"/><circle cx="30" cy="24" r="3.5" fill="currentColor"/><circle cx="20" cy="34" r="3.5" fill="currentColor"/></svg>'
  };

  /* ---------- material ---------- */
  function saveEquip(q) { try { Store.setProfile({ ...S.prof, equipo: q }); } catch (e) { toast(failMsg(e)); } }
  function vMaterial() {
    const q = equipo() || { lugar: 'gym', items: E.ALL.slice() };
    const items = q.lugar === 'gym' ? E.ALL : (q.items || []);
    const n = G.CATALOG.filter(e => E.available(e, q.lugar === 'gym' ? null : items)).length;
    return `<h1 class="vt">Tu material</h1><p class="mute" style="margin:0 2px 6px">Dónde entrenas y qué tienes. El generador de planes, las rutinas y el buscador de ejercicios se adaptan a esto.</p>
<div class="oplaces" style="margin:12px 0">${Object.keys(E.PRESETS).map(k => { const p = E.PRESETS[k]; return `<button class="ocard pl${q.lugar === k ? ' on' : ''}" data-act="eqpre" data-v="${k}">${ART.place(k)}<b>${esc(p.n)}</b><span>${esc(p.d)}</span><i class="ck">${CHK}</i></button>`; }).join('')}</div>
<div class="card eqsum"><div class="ct"><span class="l">Ejercicios que puedes hacer</span>${q.lugar === 'custom' ? '<span class="chip">Personalizado</span>' : ''}</div><p class="eqn"><b class="num">${n}</b> de ${G.CATALOG.length}</p>${bar(n / G.CATALOG.length, 'linear-gradient(90deg,var(--rk),var(--rkl))')}</div>
${E.GROUPS.map(([gn, list]) => { const all = list.every(([id]) => items.includes(id)); return `<div class="card"><h2>${esc(gn)}<small><button class="lnk" data-act="eqall" data-g="${esc(gn)}">${all ? 'Quitar todo' : 'Marcar todo'}</button></small></h2><div class="eqt-grid">${list.map(([id]) => eqTile(id, items.includes(id), 'eqt')).join('')}</div></div>`; }).join('')}
<p class="note" style="text-align:center">Si marcas o quitas algo pasas a «personalizado».</p>`;
  }

  /* ---------- recuperación ---------- */
  const recColor = r => r.h == null ? '#24543a' : r.pct < 0.5 ? '#ff5d73' : r.pct < 0.85 ? '#f5c542' : '#2fbf6f';
  function recoveryCard(compact) {
    const R = M.recovery || {}; const list = Object.values(R);
    const colors = {}; for (const r of list) colors[r.id] = recColor(r);
    const tired = list.filter(r => r.h != null && r.pct < 0.85).sort((a, b) => a.pct - b.pct);
    const ready = list.filter(r => r.h == null || r.pct >= 0.85);
    return `<div class="card"><h2>Recuperación muscular<small>estimación</small></h2><div class="${compact ? 'bsm' : ''}">${bodyMap(colors)}</div>
<div class="lg"><span><i style="background:#7c5cff"></i>Cansado</span><span><i style="background:#f5c542"></i>Recuperando</span><span><i style="background:#2fbf6f"></i>Listo</span><span><i style="background:#24543a"></i>Sin entrenar 7 días</span></div>
${tired.length ? `<div class="mini" style="margin-top:8px">${tired.slice(0, 6).map(r => `<button class="mrow" data-act="m" data-m="${r.id}"><span>${esc(r.name)} <span class="note">${nf(r.sets, 1)} series</span></span><span class="num" style="color:${recColor(r)}">${nf(r.pct * 100, 0)} %<span class="note" style="font-family:var(--fb);font-weight:500"> · ${nf(Math.ceil(r.left), 0)} h</span></span></button>`).join('')}</div>` : '<p class="note">Todo recuperado: buen momento para un entreno fuerte.</p>'}
${ready.length && tired.length ? `<p class="note">Listos: ${ready.map(r => esc(r.name)).join(', ')}.</p>` : ''}
<p class="note">Horas desde el último entreno de cada músculo frente a lo que suele tardar en recuperarse según las series que hiciste (36–84 h). Orientativo: el sueño, la comida y la intensidad cambian mucho.</p></div>`;
  }

  /* ---------- vista ENTRENAR ---------- */
  function liveBanner(L) {
    const done = L.ej.reduce((a, x) => a + x.s.filter(s => s.ok).length, 0);
    return `<button class="card livec" data-act="lopen"><span class="pulse"></span><span class="grow"><b>Entreno en curso</b><span class="note">${esc(L.t)} · ${done} series hechas</span></span><span class="num lbt" data-since="${L.start}">${clock((Date.now() - L.start) / 1000)}</span><span class="chev">›</span></button>`;
  }
  function todayCard(small) {
    const rs = routinesList(); const td = M.today, dw = dowOf(td);
    const todayR = rs.filter(r => (r.dias || []).includes(dw));
    const done = M.daily.get(td);
    if (!rs.length) return small ? '' : `<section class="card thero"><div class="hl">Tu plan</div><h2 class="tt">Crea tu plan de entrenamiento</h2><p class="mute">Te preparo rutinas según tu objetivo, los días que puedes entrenar y tu material. También puedes crearlas a mano.</p>
<div class="btns"><button class="btn pri" data-act="plan">Generar mi plan</button><button class="btn" data-act="rnew">Crear rutina</button></div></section>`;
    if (!todayR.length) {
      const next = (() => { for (let i = 1; i <= 7; i++) { const d = (dw + i) % 7; const r = rs.find(x => (x.dias || []).includes(d)); if (r) return { r, i, d }; } return null; })();
      return `<section class="card thero rest"><div class="hl">Hoy · ${esc(DOWN[dw])}</div><h2 class="tt">${done ? 'Entreno hecho ✓' : 'Día de descanso'}</h2>
<p class="mute">${next ? `Próximo: <b style="color:var(--ink)">${esc(next.r.n)}</b> ${next.i === 1 ? 'mañana' : 'el ' + esc(DOWN[next.d].toLowerCase())}.` : 'Ninguna rutina tiene días asignados.'}${done ? '' : ' Descansar también es entrenar: así se recupera el músculo.'}</p>
${small ? '' : '<div class="btns"><button class="btn" data-act="lempty">Entrenar igualmente</button></div>'}</section>`;
    }
    const r = todayR[0];
    return `<section class="card thero"><div class="hl">Hoy toca · ${esc(DOWN[dw])}</div><h2 class="tt">${esc(r.n)}</h2>
<p class="mute">${r.ej.length} ejercicios · ~${estMin(r)} min${done ? ' · <b class="ok">ya has entrenado hoy</b>' : ''}</p>
<div class="chips">${r.ej.slice(0, 7).map(x => `<span class="chip">${esc(exName(x.n))}</span>`).join('')}${r.ej.length > 7 ? `<span class="chip mute">+${r.ej.length - 7}</span>` : ''}</div>
<div class="btns"><button class="btn pri big" data-act="rstart" data-id="${esc(r.id)}">${ICO.go}Empezar</button>${todayR.length > 1 ? todayR.slice(1).map(x => `<button class="btn" data-act="rstart" data-id="${esc(x.id)}">${esc(x.n)}</button>`).join('') : ''}</div></section>`;
  }
  function questsCard() {
    const Q = M.dailyQuests || []; const d = Q.filter(q => q.done).length;
    return `<div class="card"><h2>Misiones de hoy<small>${d}/${Q.length} · +40 XP cada una</small></h2><div class="quests">${Q.map(q => `<div class="qst ${q.done ? 'done' : ''}"><i>${q.done ? '✓' : ''}</i><span class="grow">${esc(q.t)}</span><span class="num">${q.goal > 1 ? nf(q.prog, 0) + '/' + q.goal : ''}</span></div>`).join('')}</div></div>`;
  }
  function vEntrenar() {
    const L = liveGet(); const rs = routinesList(); const td = M.today, mon = G.mondayOf(td);
    const week = DOW.map((d, i) => { const k = G.addDays(mon, i); const r = rs.find(x => (x.dias || []).includes(i)); const dn = M.daily.has(k);
      return `<div class="wd${k === td ? ' td' : ''}${dn ? ' dn' : ''}${r ? ' pl' : ''}"><b>${d}</b><i>${dn ? '✓' : G.parseDay(k).getDate()}</i><span>${r ? esc(r.n.split(' ')[0]) : '—'}</span></div>`; }).join('');
    const q = equipo();
    return `<h1 class="vt">Entrenar</h1>
${L ? liveBanner(L) : ''}${todayCard()}
<div class="btns" style="margin:0 -8px 4px 0">${!L ? '<button class="btn grow" data-act="lempty">Empezar entreno vacío</button>' : ''}<button class="btn${L ? ' wide' : ''}" data-act="go" data-go="entrenos">Historial</button></div>
<div class="card"><h2>Esta semana<small>${DOW.filter((_, i) => M.daily.has(G.addDays(mon, i))).length} de ${new Set(rs.flatMap(r => r.dias || [])).size || '—'} días</small></h2><div class="week">${week}</div></div>
<div class="card"><h2>Mis rutinas<small>${rs.length}</small></h2>${rs.length ? rs.map(rCard).join('') : '<p class="note">Aún no tienes rutinas.</p>'}
<div class="btns"><button class="btn" data-act="rnew">+ Nueva rutina</button><button class="btn" data-act="plan">${rs.some(r => r.plan) ? 'Regenerar plan' : 'Generar plan'}</button></div></div>
${!q ? `<button class="card mrow cta" data-act="go" data-go="material"><span><b>¿Dónde entrenas?</b><br><span class="note">Configura tu material para que las rutinas y los ejercicios se adapten.</span></span><span>›</span></button>` : ''}
<div class="card"><h2>Herramientas</h2><div class="tools">
<button class="tool" data-act="tools" data-v="discos"><b>Discos</b><span>Qué poner en la barra</span></button>
<button class="tool" data-act="tools" data-v="calent"><b>Calentamiento</b><span>Series de aproximación</span></button>
<button class="tool" data-act="tools" data-v="rm"><b>1RM</b><span>Calculadora y tabla</span></button>
<button class="tool" data-act="lib"><b>Ejercicios</b><span>${G.CATALOG.length} con foto y técnica</span></button>
<button class="tool wide" data-act="rcalc"><b>Calculadora de rango</b><span>Qué rango serías con un levantamiento</span></button></div></div>
${M.ws.length ? recoveryCard(true) : ''}`;
  }
  function rCard(r) {
    const last = (() => { for (let i = M.ws.length - 1; i >= 0; i--) { const w = M.ws[i]; if ((w.rid && w.rid === r.id) || (!w.rid && G.norm(w.t || '') === G.norm(r.n))) return w; } return null; })();
    const mus = {}; for (const x of r.ej) { const en = exEn(x.n); for (const m of en.prim) mus[m] = (mus[m] || 0) + (+x.series || 3); }
    const top = Object.entries(mus).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([m]) => MN(m));
    return `<div class="rcard"><div class="rch"><button class="grow rcn" data-act="redit" data-id="${esc(r.id)}"><b>${esc(r.n)}</b><span class="note">${esc(daysTxt(r.dias))} · ${r.ej.length} ejercicios · ~${estMin(r)} min</span>${top.length ? `<span class="note">${esc(top.join(', '))}</span>` : ''}${last ? `<span class="note">Última vez: ${esc(ago(last.day, M.today))}</span>` : ''}</button>
<button class="btn sm pri" data-act="rstart" data-id="${esc(r.id)}" aria-label="Empezar ${esc(r.n)}">${ICO.go}</button></div></div>`;
  }

  /* ---------- editor de rutinas ---------- */
  function sheetRoutine(id) {
    const src = id ? S.rt.get(id) : null;
    const d = src ? JSON.parse(JSON.stringify(src)) : { n: '', dias: [], ej: [] };
    for (const x of d.ej) { if (!x.reps) x.reps = [8, 12]; if (!x.series) x.series = 3; if (!x.desc) x.desc = 90; }
    const Sh = openSheet(src ? 'Editar rutina' : 'Nueva rutina', () => `<label class="f" for="rtn">Nombre</label><input class="in" id="rtn" data-rf="n" value="${esc(d.n)}" placeholder="Torso A, Pierna, Push…" maxlength="40">
<label class="f">Días de la semana</label><div class="dow">${DOW.map((x, i) => `<button class="dw ${d.dias.includes(i) ? 'on' : ''}" data-act="rdow" data-i="${i}" aria-pressed="${d.dias.includes(i)}" aria-label="${DOWN[i]}">${x}</button>`).join('')}</div>
<h4 style="margin-top:18px">Ejercicios <span class="mute" style="font-weight:400">${d.ej.length}</span></h4>
${d.ej.map((x, i) => { const en = exEn(x.n); return `<div class="rex"><div class="ct">${exThumb(x.n, exName(x.n))}<button class="rexn" data-act="guide" data-k="${esc(x.n)}"><b>${esc(exName(x.n))}</b><span class="note">${en.prim.map(MN).join(', ') || '—'}${hasEquip(en) ? '' : ' · <span class="warn">no está en tu material</span>'}</span></button>
<span class="rexb"><button class="ib sm" data-act="rmove" data-i="${i}" data-d="-1" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button class="ib sm" data-act="rmove" data-i="${i}" data-d="1" aria-label="Bajar" ${i < d.ej.length - 1 ? '' : 'disabled'}>↓</button><button class="ib sm" data-act="rdel" data-i="${i}" aria-label="Quitar">×</button></span></div>
<div class="grid4"><div><label class="f" for="rs${i}">Series</label><input class="in" id="rs${i}" type="number" inputmode="numeric" min="1" max="12" data-rf="ej.${i}.series" value="${esc(x.series)}"></div>
<div><label class="f" for="rl${i}">${en.kind === 't' ? 'Seg. de' : 'Reps de'}</label><input class="in" id="rl${i}" type="number" inputmode="numeric" min="1" max="300" data-rf="ej.${i}.reps.0" value="${esc(x.reps[0])}"></div>
<div><label class="f" for="rh${i}">a</label><input class="in" id="rh${i}" type="number" inputmode="numeric" min="1" max="300" data-rf="ej.${i}.reps.1" value="${esc(x.reps[1])}"></div>
<div><label class="f" for="rd${i}">Desc. (s)</label><input class="in" id="rd${i}" type="number" inputmode="numeric" min="0" max="900" step="15" data-rf="ej.${i}.desc" value="${esc(x.desc)}"></div></div></div>`; }).join('')}
<button class="btn wide" data-act="radd" style="margin-top:10px">+ Añadir ejercicio</button>
<button class="btn pri wide" data-act="rsave" style="margin-top:14px">Guardar rutina</button>
${src ? `<div class="btns"><button class="btn" data-act="rstart" data-id="${esc(id)}">Empezar ahora</button><button class="btn ghost bad" data-act="rremove" data-id="${esc(id)}" data-confirm="¿Borrar la rutina? Toca otra vez">Borrar rutina</button></div>` : ''}`, { live: false });
    Sh.draft = null; Sh.rdraft = d; Sh.rid = id || null;
    Sh.repaint = () => { const y = Sh.el.scrollTop; Sh.el.querySelector('.sb').innerHTML = Sh.render(); Sh.el.scrollTop = y; };
    Sh.el.addEventListener('input', ev => {
      const f = ev.target.dataset.rf; if (!f) return; const p = f.split('.'); const v = ev.target.value;
      if (p[0] === 'n') d.n = v;
      else if (p[0] === 'ej') { const x = d.ej[+p[1]]; if (!x) return; if (p[2] === 'reps') x.reps[+p[3]] = +v || 0; else x[p[2]] = +v || 0; }
    });
    return Sh;
  }
  const rSheet = () => { const s = top(); return s && s.rdraft ? s : null; };
  async function saveRoutine() {
    const s = rSheet(); if (!s) return; const d = s.rdraft;
    d.n = (d.n || '').trim(); if (!d.n) return toast('Ponle un nombre a la rutina.');
    if (!d.ej.length) return toast('Añade al menos un ejercicio.');
    const doc = { n: d.n, dias: d.dias.slice().sort(), ej: d.ej.map(x => { const lo = Math.max(1, Math.round(+x.reps[0] || 8)), hi = Math.max(lo, Math.round(+x.reps[1] || lo)); return { n: x.n, series: Math.max(1, Math.min(12, Math.round(+x.series || 3))), reps: [lo, hi], desc: Math.max(0, Math.round(+x.desc || 0)) }; }), plan: d.plan || 0 };
    const id = s.rid || 'r' + Date.now().toString(36);
    try { await put('routines/' + id, doc); closeSheet(); toast('Rutina guardada'); } catch (e) { toast(failMsg(e)); }
  }

  /* ---------- generador de planes ---------- */
  function sheetPlan() {
    const P = S.prof || {};
    const d = { goal: P.objetivo || 'hipertrofia', days: +P.dias || 4, split: 'auto', level: P.nivel || PL.levelFor(M.monthsTraining || 0) };
    const opt = (k, list) => `<div class="opts">${list.map(([v, l]) => `<button class="opt ${String(d[k]) === String(v) ? 'on' : ''}" data-act="pl" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const Sh = openSheet('Generar plan', () => {
      const plan = PL.make({ goal: d.goal, days: d.days, split: d.split, level: d.level, items: myItems() });
      const q = equipo(); const old = [...S.rt.values()].filter(r => r.plan).length;
      return `<p class="mute" style="margin-top:12px">Elige y mira el resultado al momento. Se adapta a tu material${q ? ` (<b style="color:var(--ink)">${esc(q.lugar === 'custom' ? 'personalizado' : E.PRESETS[q.lugar].n)}</b>)` : ''}.</p>
<label class="f">Objetivo</label>${opt('goal', Object.entries(PL.GOALS))}
<label class="f">Días por semana</label>${opt('days', [2, 3, 4, 5, 6].map(n => [n, n]))}
<label class="f">División</label>${opt('split', [['auto', 'Automática'], ...Object.entries(PL.SPLITS).map(([k, v]) => [k, v.n])])}
<label class="f">Nivel</label>${opt('level', Object.entries(PL.LEVELS))}
<div class="card" style="margin-top:16px"><h2>${esc(plan.splitName)}<small>${plan.days} días · ${esc(PL.GOALS[plan.goal])}</small></h2><p class="note" style="margin-top:0">${esc(PL.SPLITS[plan.split].d)}</p>
${plan.routines.map(r => `<div class="pvr2"><div class="ct"><b>${esc(r.n)}</b><span class="note">${esc(daysTxt(r.dias))}</span></div>${r.ej.map(x => `<div class="mrow" style="cursor:default;min-height:0;padding:6px 0"><span>${esc(exName(x.n))}</span><span class="num mute">${x.series} × ${x.reps[0]}–${x.reps[1]}</span></div>`).join('')}</div>`).join('')}
<p class="note">Fuerza: pocas reps y descansos largos. Músculo: 6–15 reps. Sube peso con doble progresión (te lo sugiero en cada sesión).</p></div>
${old ? `<p class="note">Se sustituyen las ${old} rutinas del plan anterior. Las que creaste a mano se quedan.</p>` : ''}
<button class="btn pri wide" data-act="plsave">Guardar este plan</button>`;
    }, { live: false });
    Sh.pdraft = d;
    Sh.repaint = () => { const y = Sh.el.scrollTop; Sh.el.querySelector('.sb').innerHTML = Sh.render(); Sh.el.scrollTop = y; };
    return Sh;
  }
  function savePlan(d, silent) {
    const plan = PL.make({ goal: d.goal, days: d.days, split: d.split, level: d.level, items: myItems() });
    Store.batch(() => {
      for (const r of S.rt.values()) if (r.plan) Store.del('routines', r.id);
      plan.routines.forEach((r, i) => Store.put('routines', 'r' + Date.now().toString(36) + i, r));
      Store.setProfile({ ...Store.profile(), objetivo: d.goal, dias: d.days, nivel: d.level });
    });
    if (!silent) toast(`Plan guardado: ${plan.routines.length} rutinas`);
    return plan;
  }

  /* ---------- buscador de ejercicios ---------- */
  function pickList(q, grp, mine) {
    const seen = new Set(); const out = [];
    const counts = new Map(); for (const st of M.exList) counts.set(st.key, st.count);
    const add = (key, en) => { if (seen.has(key)) return; seen.add(key); out.push({ key, en, name: en.known || en.custom ? en.es : key, count: counts.get(key) || 0 }); };
    for (const e of G.CATALOG) add(e.hevy, exEn(e.hevy));
    for (const st of M.exList) add(st.key, st.en);
    const qq = G.norm(q || '');
    const gm = grp && grp !== 'todos' && grp !== 'cardio' ? (G.GROUPS.find(x => x.id === grp) || { m: [] }).m : null;
    const qt = qq.split(/\s+/).filter(t => t && !['de', 'con', 'la', 'el', 'en', 'a', 'al'].includes(t));
    const hay = x => { const h = G.norm(x.name + ' ' + x.key); return qt.every(t => h.includes(t) || (t.length > 3 && h.includes(t.slice(0, -1)))); };
    return out.filter(x => (!qq || hay(x)) && (!gm || x.en.prim.some(m => gm.includes(m))) && (grp !== 'cardio' || x.en.kind === 'd' || x.en.cat === 'x') && (!mine || hasEquip(x.en)))
      .sort((a, b) => (b.count > 0) - (a.count > 0) || b.count - a.count || a.name.localeCompare(b.name, 'es'));
  }
  function pickExercise(onPick, title) {
    const st = { q: '', grp: 'todos', mine: !!myItems() };
    const listHtml = () => {
      const L = pickList(st.q, st.grp, st.mine); const shown = L.slice(0, 120);
      return `${shown.map(x => `<button class="row pk" data-act="pk" data-k="${esc(x.key)}">${exThumb(x.key, x.name, x.en.cat === 'x' ? '#4f8dff' : x.en.cat === 'i' ? '#b07cff' : '#ff6b54')}<span class="grow"><span class="t">${esc(x.name)}</span><span class="s">${esc(x.en.prim.map(MN).join(', ') || (x.en.kind === 'd' ? 'Cardio' : '—'))} · ${esc(E.needText(x.en))}</span></span>${x.count ? `<span class="chip">${x.count}×</span>` : ''}</button>`).join('')}
${L.length > shown.length ? `<p class="note">${L.length - shown.length} más: afina la búsqueda.</p>` : ''}
${!L.length ? `<p class="empty">Nada${st.mine ? ' con tu material' : ''}.</p>` : ''}
${st.q.trim() && !L.some(x => G.norm(x.name) === G.norm(st.q)) ? `<button class="row pk" data-act="pknew"><span class="pki" style="--c:#5d6683">+</span><span class="grow"><span class="t">Crear «${esc(st.q.trim())}»</span><span class="s">Ejercicio propio: luego le asignas músculos y una descripción</span></span></button>` : ''}`;
    };
    const Sh = openSheet(title || 'Ejercicios', () => `<div class="pkh"><input class="in" id="pkq" type="search" placeholder="Buscar: banca, remo, curl…" autocomplete="off" aria-label="Buscar ejercicio" value="${esc(st.q)}">
<div class="chips pkg">${[['todos', 'Todos'], ...G.GROUPS.map(g => [g.id, g.n]), ['cardio', 'Cardio']].map(([v, l]) => `<button class="chip ${st.grp === v ? 'on' : ''}" data-act="pkg" data-v="${v}">${l}</button>`).join('')}</div>
<label class="chk" style="margin-top:8px"><input type="checkbox" id="pkm" ${st.mine ? 'checked' : ''}> Solo con mi material</label></div><div id="pkl">${listHtml()}</div>`, { live: false });
    Sh.onPick = onPick || null; Sh.pk = st;
    Sh.relist = () => { const l = Sh.el.querySelector('#pkl'); if (l) l.innerHTML = listHtml(); };
    Sh.el.addEventListener('input', ev => { if (ev.target.id === 'pkq') { st.q = ev.target.value; Sh.relist(); } });
    Sh.el.addEventListener('change', ev => { if (ev.target.id === 'pkm') { st.mine = ev.target.checked; Sh.relist(); } });
    return Sh;
  }
  const pickerSheet = () => { for (let i = sheets.length - 1; i >= 0; i--) if (sheets[i].pk) return sheets[i]; return null; };
  function pickDone(key) {
    const p = pickerSheet(); const fn = p && p.onPick;
    while (sheets.length && sheets[sheets.length - 1] !== p) closeSheet();
    if (p) closeSheet();
    if (fn) fn(key);
  }

  /* ---------- guía de técnica ---------- */
  function sheetGuide(key, opts) {
    opts = opts || {};
    const Sh = openSheet('Técnica', () => {
      const en = exEn(key); const g = GD.guideFor(en); const cx = customMap()[key];
      const colors = {}; for (const m of en.sec) colors[m] = '#8a3b30'; for (const m of en.prim) colors[m] = '#8b6cff';
      const items = myItems();
      const alts = G.CATALOG.filter(e => e.hevy !== en.hevy && e.prim[0] && e.prim[0] === en.prim[0] && (e.cat === en.cat) && E.available(e, items))
        .sort((a, b) => (GD.guideFor(b) === g) - (GD.guideFor(a) === g)).slice(0, 6);
      const st = M.ex.get(key);
      const kindTxt = { w: 'Peso × reps', bw: 'Peso corporal (+ lastre)', as: 'Asistido', r: 'Solo repeticiones', t: 'Por tiempo', d: 'Cardio' }[en.kind] || '';
      return `<div class="ghero"><h1 class="vt">${esc(exName(key))}</h1>${en.known && en.hevy !== exName(key) ? `<div class="note">En inglés: ${esc(en.hevy)}</div>` : ''}
${exFig(key, true) || exPhoto(key)}<div class="chips" style="margin-top:8px"><span class="chip">${esc(kindTxt)}</span><span class="chip">${en.cat === 'i' ? 'Aislamiento' : en.cat === 'x' ? 'Cardio' : 'Compuesto'}</span>${en.std ? '<span class="chip">Con rango</span>' : ''}</div></div>
${opts.onAdd ? `<button class="btn pri wide big" data-act="gadd" data-k="${esc(key)}" style="margin-top:12px">${esc(opts.addLabel || 'Añadir')}</button>` : ''}
<div class="card"><h2>Técnica<small>${esc(g.t)}</small></h2><ol class="gsteps">${g.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
${g.claves.length ? `<h4>Claves</h4><ul class="gl ok">${g.claves.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
${g.errores.length ? `<h4>Errores típicos</h4><ul class="gl bad">${g.errores.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
${cx && cx.desc ? `<h4>Tus notas</h4><p>${esc(cx.desc)}</p>` : ''}
<p class="note">Guía general. Si notas dolor (no confundir con esfuerzo), para y consulta a un profesional.</p></div>
${figOf(key) && phOf(key) ? `<div class="card"><h2>Foto real<small>necesita conexión la primera vez</small></h2>${exPhoto(key)}</div>` : ''}
${en.prim.length ? `<div class="card"><h2>Músculos</h2><div class="bsm">${bodyMap(colors)}</div><p class="note" style="text-align:center"><b style="color:#8b6cff">●</b> Principal: ${esc(en.prim.map(MN).join(', '))}${en.sec.length ? ` · <b style="color:#b0493c">●</b> Secundario: ${esc(en.sec.map(MN).join(', '))}` : ''}</p></div>` : ''}
<div class="card"><h2>Material</h2>${E.reqFor(en).length ? `<div class="eqmini">${E.reqFor(en).map(g => `<span>${ART.item(g[0])}<em>${esc(g.map(x => E.NAME[x]).join(' o '))}</em></span>`).join('')}</div>` : `<p style="margin:0">${esc(E.needText(en))}</p>`}<p class="note">${hasEquip(en) ? '<span class="ok">Lo tienes</span>' : '<span class="warn">No lo tienes marcado en tu material.</span> <button class="lnk" data-act="go" data-go="material">Cambiar material</button>'}</p></div>
${alts.length ? `<div class="card"><h2>Alternativas${items ? ' con tu material' : ''}</h2>${alts.map(a => `<button class="mrow" data-act="galt" data-k="${esc(a.hevy)}"><span>${esc(a.es)}<br><span class="note">${esc(E.needText(a))}</span></span><span>›</span></button>`).join('')}</div>` : ''}
${st ? `<div class="card"><h2>Tu historial</h2><div class="kpis">${kpi(st.best ? kg(st.best.e1) : '—', 'Mejor 1RM est.')}${kpi(st.count, 'Sesiones', `<span class="mute">última ${esc(ago(st.lastDay, M.today))}</span>`)}</div>${st.reco ? `<p class="note">Próxima vez: ${esc(st.reco.txt)}</p>` : ''}<button class="btn wide" data-act="x" data-k="${esc(key)}" style="margin-top:10px">Ver estadísticas y rango</button></div>` : ''}`;
    }, { live: false });
    Sh.gopts = opts;
    return Sh;
  }

  /* ---------- entreno en directo ---------- */
  const liveGet = () => Store.meta('live') || null;
  let LIVE = null, liveT = null;
  const liveSheet = () => sheets.find(s => s.isLive) || null;
  function liveSave(now) { if (!LIVE) return; clearTimeout(liveT); if (now) Store.setMetaQuiet('live', LIVE); else liveT = setTimeout(() => { if (LIVE) Store.setMetaQuiet('live', LIVE); }, 250); }
  function lastWork(key) { const st = M.ex.get(key); if (!st || !st.sessions.length) return []; return st.sessions[st.sessions.length - 1].sets.filter(s => s.tp !== 'w'); }
  function liveEx(key, x) {
    const en = exEn(key); const prev = lastWork(key);
    const n = x && x.series ? +x.series : Math.max(prev.length, en.kind === 'd' ? 1 : 3);
    return { n: key, reps: x && x.reps ? x.reps.slice() : null, desc: x && x.desc != null ? +x.desc : en.cat === 'i' ? 75 : en.kind === 'd' ? 0 : 120, s: Array.from({ length: Math.max(1, n) }, () => ({ w: '', r: '', tp: 'n', ok: false })) };
  }
  function startLive(r, fromW) {
    const cur = liveGet(); if (cur) { toast('Ya tienes un entreno en curso.'); return openLive(); }
    let ej = [];
    if (r) ej = r.ej.filter(x => x && x.n).map(x => liveEx(x.n, x));
    else if (fromW) ej = fromW.ej.map(x => liveEx(x.n, { series: x.s.filter(s => s.tp !== 'w').length || 1 }));
    const L = { t: r ? r.n : fromW ? fromW.t || 'Entreno' : 'Entreno', rid: r ? r.id : null, start: Date.now(), ini: nowIni(), ej, nota: '', rest: null };
    try { Store.setMeta('live', L); } catch (e) { return toast(failMsg(e)); }
    while (sheets.length) closeSheet();
    openLive();
  }
  function openLive() {
    const cur = liveSheet(); if (cur) { while (sheets.length && top() !== cur) closeSheet(); return; }
    LIVE = liveGet(); if (!LIVE) return;
    const Sh = openSheet(LIVE.t || 'Entreno', liveRender, { live: false, actions: `<span class="ltime num" id="ltime">${clock((Date.now() - LIVE.start) / 1000)}</span><button class="btn sm pri" data-act="lfinish">Terminar</button>` });
    Sh.isLive = true; Sh.el.classList.add('lsheet');
    Sh.repaint = () => { if (!LIVE) return; const y = Sh.el.scrollTop; Sh.el.querySelector('.sb').innerHTML = liveRender(); Sh.el.scrollTop = y; };
    Sh.onClose = () => { if (LIVE) { liveSave(true); LIVE = null; render(); } };
    Sh.el.addEventListener('input', ev => {
      if (!LIVE) return; const f = ev.target.dataset.lf; if (!f) return; const v = ev.target.value; const p = f.split('.');
      if (p[0] === 's') { const s = LIVE.ej[+p[1]] && LIVE.ej[+p[1]].s[+p[2]]; if (s) s[p[3]] = v; }
      else LIVE[f] = v;
      if (f === 't') { const h = Sh.el.querySelector('.sh h3'); if (h) h.textContent = v || 'Entreno'; }
      liveSave();
    });
    tickTimers();
  }
  // Valores de referencia de cada serie: sugerencia (doble progresión) o lo que hiciste la última vez
  function refFor(x, j) {
    const en = exEn(x.n); const st = M.ex.get(x.n); const prev = lastWork(x.n); const p = prev[j] || prev[prev.length - 1] || null;
    const s = x.s[j];
    if (s && s.tp === 'w') return { a: '', b: '' };
    if (en.kind === 't') return { a: '', b: p && p.sec ? p.sec : '' };
    if (en.kind === 'd') return { a: p && p.dist ? p.dist : '', b: p && p.sec ? Math.round(p.sec / 60) : '' };
    if (en.kind === 'r') return { a: '', b: p ? p.r : (x.reps ? x.reps[0] : '') };
    if (st && st.reco && st.reco.w != null) return { a: st.reco.w, b: st.reco.r };
    return { a: p ? p.w : '', b: p ? p.r : (x.reps ? x.reps[0] : '') };
  }
  function setVals(en, s) {
    if (en.kind === 't') return { sec: +s.r || 0 };
    if (en.kind === 'd') return { dist: +s.w || 0, sec: Math.round((+s.r || 0) * 60) };
    return { w: en.kind === 'r' ? 0 : +String(s.w).replace(',', '.') || 0, r: Math.round(+s.r || 0) };
  }
  function isPR(x, s) {
    const en = exEn(x.n); const st = M.ex.get(x.n); if (!st || !st.best || !['w', 'bw', 'as'].includes(en.kind)) return false;
    const v = setVals(en, s); if (!(v.r > 0)) return false;
    const e1 = G.e1rm(G.setLoad(en.kind, v.w, M.bwNow), v.r); return e1 > st.best.e1 + 0.05;
  }
  function liveStats(L) {
    let done = 0, tot = 0, vol = 0, prs = 0;
    for (const x of L.ej) { const en = exEn(x.n); let pr = false; for (const s of x.s) { tot++; if (!s.ok) continue; done++; const v = setVals(en, s); if (s.tp !== 'w' && v.r > 0 && ['w', 'bw', 'as'].includes(en.kind)) vol += G.setLoad(en.kind, v.w, M.bwNow) * v.r; if (s.tp !== 'w' && isPR(x, s)) pr = true; } if (pr) prs++; }
    return { done, tot, vol, prs };
  }
  function liveRender() {
    const L = LIVE; if (!L) return '';
    const k = liveStats(L);
    return `<div class="lsum"><div><b class="num">${k.done}<small>/${k.tot}</small></b><span>series</span></div><div><b class="num">${ton(k.vol)}</b><span>volumen</span></div><div><b class="num ${k.prs ? 'up' : ''}">${k.prs}</b><span>récords</span></div></div>
<input class="in ltitle" id="ltitle" data-lf="t" value="${esc(L.t)}" aria-label="Nombre del entreno" maxlength="40">
${L.ej.map(liveExHtml).join('') || '<p class="empty" style="margin-top:24px">Añade tu primer ejercicio.</p>'}
<button class="btn wide" data-act="ladd" style="margin-top:14px">+ Añadir ejercicio</button>
<label class="f" for="lnota">Notas</label><textarea class="in" id="lnota" data-lf="nota" rows="2" placeholder="Cómo te has sentido, molestias…">${esc(L.nota || '')}</textarea>
<div class="btns"><button class="btn pri wide" data-act="lfinish">Terminar y guardar</button><button class="btn ghost bad wide" data-act="ldiscard" data-confirm="¿Descartar todo el entreno? Toca otra vez">Descartar entreno</button></div>
<p class="note" style="text-align:center">Se guarda solo mientras entrenas: puedes cerrar la app y volver.</p>`;
  }
  function liveExHtml(x, i) {
    const en = exEn(x.n); const st = M.ex.get(x.n); const prev = lastWork(x.n); const reco = st && st.reco;
    const lab = en.kind === 'w' ? ['kg', 'Reps'] : en.kind === 'bw' ? ['+kg', 'Reps'] : en.kind === 'as' ? ['−kg', 'Reps'] : en.kind === 't' ? ['', 'Seg'] : en.kind === 'd' ? ['km', 'Min'] : ['', 'Reps'];
    let n = 0;
    const rows = x.s.map((s, j) => {
      const ref = refFor(x, j); const p = prev[j] || null; const lbl = s.tp === 'w' ? 'C' : String(++n) + (s.tp === 'd' ? 'D' : s.tp === 'f' ? 'F' : '');
      const pr = s.ok && s.tp !== 'w' && isPR(x, s);
      return `<div class="ls${s.ok ? ' ok' : ''}${s.tp === 'w' ? ' wu' : ''}"><button class="lt" data-act="ltp" data-i="${i}" data-j="${j}" aria-label="Tipo de serie">${lbl}</button>
<span class="lp">${p ? esc(setTxt(en, p)) : '—'}</span>
${lab[0] ? `<input class="in" type="number" inputmode="decimal" step="any" min="0" data-lf="s.${i}.${j}.w" value="${esc(s.w)}" placeholder="${esc(ref.a === '' ? lab[0] : nf(+ref.a, 2))}" aria-label="${lab[0]} serie ${j + 1}">` : '<span class="lna">—</span>'}
<input class="in" type="number" inputmode="numeric" min="0" step="any" data-lf="s.${i}.${j}.r" value="${esc(s.r)}" placeholder="${esc(ref.b === '' ? lab[1] : ref.b)}" aria-label="${lab[1]} serie ${j + 1}">
<button class="lc" data-act="lok" data-i="${i}" data-j="${j}" aria-label="Serie hecha" aria-pressed="${!!s.ok}">${pr ? '★' : '✓'}</button></div>`;
    }).join('');
    return `<div class="card lx" id="lx${i}"><div class="lxh">${exThumb(x.n, exName(x.n))}<button class="lxn" data-act="guide" data-k="${esc(x.n)}"><b>${esc(exName(x.n))}</b><span class="note">${esc(en.prim.map(MN).join(', ') || '—')}${st && st.rank ? ` · <span style="color:${st.rank.color}">${esc(st.rank.label)}</span>` : ''} · Técnica ›</span></button><button class="ib sm" data-act="lmenu" data-i="${i}" aria-label="Opciones del ejercicio">⋯</button></div>
${x._menu ? `<div class="lmenu"><button class="btn sm" data-act="lmove" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑ Subir</button><button class="btn sm" data-act="lmove" data-i="${i}" data-d="1" ${i < LIVE.ej.length - 1 ? '' : 'disabled'}>↓ Bajar</button><button class="btn sm" data-act="lswap" data-i="${i}">Cambiar</button><button class="btn sm ghost bad" data-act="ldelx" data-i="${i}">Quitar</button></div>` : ''}
<div class="lxt">${x.reps ? `<span class="chip">Objetivo ${x.s.filter(s => s.tp !== 'w').length} × ${x.reps[0]}–${x.reps[1]}${en.kind === 't' ? ' s' : ''}</span>` : ''}<button class="chip" data-act="lrest" data-i="${i}" aria-label="Cambiar descanso">⏱ ${x.desc ? fmtRest(x.desc) : 'Sin descanso'}</button>${reco ? `<span class="chip sug">${esc(reco.txt)}</span>` : prev.length ? '' : '<span class="chip">Primera vez</span>'}</div>
<div class="lsh"><span>Serie</span><span>Anterior</span><span>${lab[0]}</span><span>${lab[1]}</span><span></span></div>${rows}
<div class="lxf"><button class="btn sm" data-act="lset" data-i="${i}">+ Serie</button>${en.kind === 'w' ? `<button class="btn sm ghost" data-act="lwarm" data-i="${i}">+ Calentamiento</button><button class="btn sm ghost" data-act="tools" data-v="discos" data-i="${i}">Discos</button>` : ''}</div></div>`;
  }
  const liveRepaint = () => { const s = liveSheet(); if (s) s.repaint(); };
  async function finishLive() {
    const L = LIVE || liveGet(); if (!L) return;
    const ej = L.ej.map(x => { const en = exEn(x.n); const s = x.s.filter(s => s.ok).map(s => { const o = { ...setVals(en, s), tp: s.tp || 'n' }; if (o.r == null) o.r = 0; if (o.w == null) o.w = 0; return o; }).filter(s => s.r > 0 || s.w > 0 || s.sec > 0 || s.dist > 0); return { n: x.n, s }; }).filter(e => e.s.length);
    if (!ej.length) return toast('Marca con ✓ al menos una serie hecha.');
    const dur = Math.max(1, Math.round((Date.now() - L.start) / 6e4));
    const doc = { t: (L.t || '').trim() || 'Entreno', ini: L.ini, dur, nota: (L.nota || '').trim(), src: 'app', ej };
    if (L.rid) doc.rid = L.rid;
    let id = G.idFor(L.ini); let k = 1; while (S.w.has(id)) id = G.idFor(L.ini) + '-' + (++k);
    try { Store.batch(() => { Store.put('workouts', id, doc); Store.setMetaQuiet('live', null); }); }
    catch (e) { return toast(failMsg(e)); }
    LIVE = null; restStop();
    while (sheets.length) closeSheet();
    toast('¡Entreno guardado!');
    setTimeout(() => sheetSession(id), 300);
  }
  function warmups(W, en) {
    if (!(W > 0)) return [];
    const usesBar = E.reqFor(en).some(g => g.indexOf('barra') >= 0 || g.indexOf('smith') >= 0);
    const bar = usesBar ? 20 : 0; const rd = v => Math.round(v / 2.5) * 2.5;
    const steps = W >= 100 ? [[0, 10], [0.4, 5], [0.6, 3], [0.75, 2], [0.85, 1]] : W >= 60 ? [[0, 10], [0.5, 5], [0.7, 3], [0.85, 1]] : W >= 30 ? [[0.5, 8], [0.75, 3]] : [[0.5, 10]];
    const out = [];
    for (const [p, r] of steps) { if (p === 0 && !bar) continue; const w = p === 0 ? bar : Math.max(bar, rd(W * p)); const prevW = out.length ? out[out.length - 1].w : -1; if (w <= prevW || w >= W) continue; out.push({ w, r }); }
    return out;
  }

  /* ---------- temporizadores (entreno y descanso) ---------- */
  let tmr = null, AC = null;
  function audioUnlock() { try { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); } catch (e) { } }
  function beep() {
    try { if (AC) { const t = AC.currentTime; [0, 0.22].forEach(d => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.18); o.connect(g); g.connect(AC.destination); o.start(t + d); o.stop(t + d + 0.2); }); } } catch (e) { }
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } catch (e) { }
  }
  function restStart(sec) { const L = LIVE || liveGet(); if (!L || !(sec > 0)) return; L.rest = { end: Date.now() + sec * 1000, total: sec, rang: false }; if (LIVE) liveSave(true); else Store.setMetaQuiet('live', L); tickTimers(); restPaint(); }
  function restStop() { const L = LIVE || liveGet(); if (L && L.rest) { L.rest = null; if (LIVE) liveSave(true); else Store.setMetaQuiet('live', L); } const el = document.getElementById('restb'); if (el) el.remove(); }
  function restAdd(d) { const L = LIVE || liveGet(); if (!L || !L.rest) return; L.rest.end = Math.max(Date.now() + 1000, L.rest.end + d * 1000); L.rest.total = Math.max(L.rest.total + d, 5); L.rest.rang = false; if (LIVE) liveSave(true); else Store.setMetaQuiet('live', L); restPaint(); }
  function restPaint() {
    const L = LIVE || liveGet(); let el = document.getElementById('restb');
    if (!L || !L.rest) { if (el) el.remove(); return; }
    const left = (L.rest.end - Date.now()) / 1000;
    if (left <= 0 && !L.rest.rang) { L.rest.rang = true; beep(); if (LIVE) liveSave(true); else Store.setMetaQuiet('live', L); }
    if (left < -4) { L.rest = null; if (LIVE) liveSave(true); else Store.setMetaQuiet('live', L); if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'restb'; el.className = 'restb'; el.setAttribute('role', 'timer'); el.innerHTML = `<div class="rbp"><i></i></div><div class="rbr"><span class="rbl">Descanso</span><b class="num rbt"></b><button class="btn sm" data-act="rmin" aria-label="Quitar 15 segundos">−15</button><button class="btn sm" data-act="rplus" aria-label="Añadir 15 segundos">+15</button><button class="btn sm pri" data-act="rskip">Saltar</button></div>`; $('#overlay').appendChild(el); }
    el.classList.toggle('end', left <= 0);
    el.querySelector('.rbt').textContent = left > 0 ? clock(left) : '¡Vamos!';
    el.querySelector('.rbl').textContent = left > 0 ? 'Descanso' : 'A por la siguiente serie';
    el.querySelector('.rbp i').style.width = Math.max(0, Math.min(100, (1 - left / L.rest.total) * 100)).toFixed(1) + '%';
  }
  function tickTimers() {
    if (tmr) return;
    const run = () => {
      const L = LIVE || liveGet();
      if (!L) { clearInterval(tmr); tmr = null; restPaint(); return; }
      const t = clock((Date.now() - L.start) / 1000);
      const el = document.getElementById('ltime'); if (el) el.textContent = t;
      document.querySelectorAll('.lbt').forEach(b => { b.textContent = t; });
      restPaint();
    };
    tmr = setInterval(run, 500); run();
  }

  /* ---------- herramientas: discos, calentamiento y 1RM ---------- */
  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];
  const PLATE_C = { 25: '#e5352b', 20: '#2f6fe0', 15: '#f2c230', 10: '#2fae5e', 5: '#ecebe6', 2.5: '#30343c', 1.25: '#b8bec7', 0.5: '#8d939c' };
  function platesFor(total, bar, avail) {
    let side = (total - bar) / 2; const out = [];
    if (side <= 0) return { out, got: bar, exact: Math.abs(total - bar) < 1e-6 };
    for (const p of avail.slice().sort((a, b) => b - a)) { while (side >= p - 1e-9) { out.push(p); side -= p; } }
    const got = bar + 2 * out.reduce((a, b) => a + b, 0);
    return { out, got, exact: Math.abs(got - total) < 1e-6 };
  }
  function plateViz(list, bar) {
    return `<div class="pviz"><span class="pbar"></span>${list.map(p => `<span class="plt" style="height:${Math.round(30 + Math.min(1, p / 25) * 70)}px;background:${PLATE_C[p] || '#888'};${p <= 5 ? 'width:10px;' : ''}"></span>`).join('')}<span class="pcol"></span></div>`;
  }
  function sheetTools(tab, ctx) {
    const P = S.prof || {};
    const st = V.tl || (V.tl = { tab: 'discos', w: '', r: '', bar: 20, wu: '' });
    if (tab) st.tab = tab;
    if (ctx && ctx.w) { st.w = ctx.w; st.wu = ctx.w; }
    const avail = Array.isArray(P.discos) && P.discos.length ? P.discos : PLATES.slice(0, 7);
    const out = () => {
      const W = parseFloat(String(st.w).replace(',', '.')), R = Math.round(+st.r);
      if (st.tab === 'discos') {
        if (!(W > 0)) return '<p class="note">Escribe el peso total que quieres en la barra.</p>';
        const r = platesFor(W, +st.bar, avail);
        if (W < +st.bar) return `<p class="note">Es menos que la barra (${kg(+st.bar)}).</p>`;
        return `<div class="card pcard2"><div class="ct"><b>Por cada lado</b><span class="num">${nf((r.got - st.bar) / 2, 2)} kg</span></div>${plateViz(r.out)}
<div class="chips" style="margin-top:10px">${r.out.length ? r.out.map(p => `<span class="chip" style="border-color:${PLATE_C[p]}">${nf(p, 2)}</span>`).join('') : '<span class="chip">Solo la barra</span>'}</div>
${r.exact ? '' : `<p class="note warn">Con tus discos lo más cercano es ${kg(r.got, 2)}.</p>`}</div>`;
      }
      if (st.tab === 'calent') {
        const Wu = parseFloat(String(st.wu || st.w).replace(',', '.'));
        if (!(Wu > 0)) return '<p class="note">Escribe tu peso de trabajo (el de las series efectivas).</p>';
        const list = warmups(Wu, { hevy: +st.bar > 0 ? 'Squat (Barbell)' : 'Bench Press (Dumbbell)' });
        return `<div class="card">${list.map((s, i) => { const r = platesFor(s.w, +st.bar, avail); return `<div class="mrow" style="cursor:default"><span><b>Serie ${i + 1}</b> · ${kg(s.w, 2)} × ${s.r}<br><span class="note">${+st.bar ? (r.out.length ? 'Por lado: ' + r.out.map(p => nf(p, 2)).join(' + ') : 'Solo la barra') : ''}</span></span><span class="num mute">${nf(s.w / Wu * 100, 0)} %</span></div>`; }).join('') || '<p class="note">Con tan poco peso basta con una serie ligera de 10.</p>'}
<div class="mrow" style="cursor:default"><span><b>Series de trabajo</b> · ${kg(Wu, 2)}</span><span class="num">100 %</span></div></div><p class="note">Descansa 1–2 min entre series de aproximación. No deben cansarte.</p>`;
      }
      if (!(W > 0) || !(R >= 1 && R <= 30)) return '<p class="note">Escribe el peso y las repeticiones de una serie (máx. 30).</p>';
      const all = G.e1rmAll(W, R); const m = all.Media;
      return `<div class="card"><div class="ct"><b>1RM estimado</b><span class="num" style="font-size:34px">${kg(m, 1)}</span></div>${R > 10 ? '<p class="note warn">Más de 10 reps: las fórmulas se separan, es menos fiable.</p>' : ''}
<table><tbody>${Object.entries(all).filter(([k]) => k !== 'Media').map(([k, v]) => `<tr><td>${k}</td><td class="n">${kg(v, 1)}</td></tr>`).join('')}</tbody></table></div>
<div class="card"><h2>Tabla de cargas</h2><table><thead><tr><th>Reps</th><th class="n">Peso</th><th class="n">% 1RM</th></tr></thead><tbody>${[1, 2, 3, 4, 5, 6, 8, 10, 12, 15].map(r => { const l = G.loadForReps(m, r); return `<tr><td>${r}</td><td class="n">${kg(Math.round(l / 2.5) * 2.5, 1)}</td><td class="n">${nf(l / m * 100, 0)} %</td></tr>`; }).join('')}</tbody></table><p class="note">Redondeado a 2,5 kg.</p></div>`;
    };
    const Sh = openSheet('Herramientas', () => `${seg('tl', [['discos', 'Discos'], ['calent', 'Calentamiento'], ['rm', '1RM']], st.tab)}
<div class="grid2">${st.tab === 'calent' ? `<div><label class="f" for="tlw">Peso de trabajo (kg)</label><input class="in" id="tlw" data-tl="wu" type="number" inputmode="decimal" step="any" min="0" value="${esc(st.wu || st.w)}"></div>` : `<div><label class="f" for="tlw">${st.tab === 'rm' ? 'Peso (kg)' : 'Peso total (kg)'}</label><input class="in" id="tlw" data-tl="w" type="number" inputmode="decimal" step="any" min="0" value="${esc(st.w)}"></div>`}
${st.tab === 'rm' ? `<div><label class="f" for="tlr">Repeticiones</label><input class="in" id="tlr" data-tl="r" type="number" inputmode="numeric" min="1" max="30" value="${esc(st.r)}"></div>` : `<div><label class="f" for="tlb">Barra</label><select class="in" id="tlb" data-tl="bar">${[[20, 'Olímpica 20 kg'], [15, '15 kg'], [10, 'Barra Z 10 kg'], [7, 'Barra Z 7 kg'], [0, 'Sin barra']].map(([v, l]) => `<option value="${v}" ${+st.bar === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`}</div>
${st.tab === 'discos' ? `<label class="f">Tus discos</label><div class="chips">${PLATES.map(p => `<button class="chip ${avail.includes(p) ? 'on' : ''}" data-act="tlp" data-v="${p}">${nf(p, 2)}</button>`).join('')}</div>` : ''}
<div id="tlo" style="margin-top:12px">${out()}</div>`, { live: false });
    Sh.tools = true; Sh.toolsOut = out;
    Sh.repaint = () => { Sh.el.querySelector('.sb').innerHTML = Sh.render(); };
    const upd = ev => { const k = ev.target.dataset.tl; if (!k) return; st[k] = ev.target.value; const o = Sh.el.querySelector('#tlo'); if (o) o.innerHTML = out(); };
    Sh.el.addEventListener('input', upd); Sh.el.addEventListener('change', upd);
    return Sh;
  }

  /* ---------- tarjeta para compartir ---------- */
  function shareCanvas(o) {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
    const F = (w, s) => `${w} ${s}px Archivo, Inter, system-ui, sans-serif`;
    const bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#15171c'); bg.addColorStop(1, '#07080a'); x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
    const glow = x.createRadialGradient(540, 330, 40, 540, 330, 620); glow.addColorStop(0, U.alpha(o.color, 0.42)); glow.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = glow; x.fillRect(0, 0, 1080, 900);
    x.textAlign = 'center'; x.fillStyle = '#eef1fb'; x.font = F(800, 46); x.fillText('HIERRO', 540, 100);
    x.fillStyle = '#98a0b9'; x.font = F(500, 32); x.fillText(o.date || '', 540, 150);
    // blasón
    try {
      const [L, B, D] = o.metal; x.save(); x.translate(540 - 170, 190); x.scale(3.4, 3.4);
      const p = new Path2D('M50 6 L85 15.5 C85 50 76 73 50 94 C24 73 15 50 15 15.5 Z');
      const gr = x.createLinearGradient(15, 6, 85, 94); gr.addColorStop(0, L); gr.addColorStop(0.5, B); gr.addColorStop(1, D);
      x.shadowColor = U.alpha(B, 0.7); x.shadowBlur = 30; x.fillStyle = gr; x.fill(p); x.shadowBlur = 0;
      x.lineWidth = 2.2; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke(p); x.restore();
    } catch (e) { }
    x.fillStyle = '#0a0d18'; x.font = F(900, 150); x.fillText(o.num != null ? String(o.num) : '—', 540, 440);
    x.fillStyle = o.color; x.font = F(800, 84); x.fillText(o.title, 540, 620);
    x.fillStyle = '#eef1fb'; x.font = F(600, 40); x.fillText(o.sub || '', 540, 680);
    const st = o.stats || []; const w = 1000 / Math.max(1, st.length);
    st.forEach((s, i) => { const cx = 40 + w * i + w / 2; x.fillStyle = '#eef1fb'; x.font = F(800, 64); x.fillText(s[0], cx, 810); x.fillStyle = '#98a0b9'; x.font = F(500, 30); x.fillText(s[1], cx, 855); });
    x.textAlign = 'left'; let y = 960;
    for (const l of (o.lines || []).slice(0, 5)) { x.fillStyle = l[2] || '#eef1fb'; x.font = F(600, 36); x.fillText(l[0], 90, y); x.textAlign = 'right'; x.fillStyle = '#98a0b9'; x.font = F(500, 34); x.fillText(l[1] || '', 990, y); x.textAlign = 'left'; y += 62; }
    x.textAlign = 'center'; x.fillStyle = '#5d6683'; x.font = F(500, 28); x.fillText('Rangos de fuerza de Campesino a Emperador', 540, 1300);
    return c;
  }
  async function shareImage(o) {
    try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('800 80px Archivo'), document.fonts.load('500 30px Archivo')]); } catch (e) { }
    const c = shareCanvas(o); const url = c.toDataURL('image/png');
    try {
      const blob = await new Promise(r => c.toBlob ? c.toBlob(r, 'image/png') : r(null));
      if (blob && window.File && navigator.canShare) { const f = new File([blob], 'hierro.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Hierro' }); return; } }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    openSheet('Compartir', () => `<img class="shimg" src="${url}" alt="Tarjeta para compartir"><p class="note" style="text-align:center">Mantén pulsada la imagen para guardarla o compartirla.</p><div class="btns cen"><a class="btn" href="${url}" download="hierro.png">Descargar imagen</a></div>`, { live: false });
  }
  function shareSession(id) {
    const w = M.wById.get(id); if (!w) return; const g = M.global;
    const by = new Map(); for (const p of w.prs) if (!by.has(p.key)) by.set(p.key, p.name);
    shareImage({ color: g ? g.color : '#7c5cff', metal: g ? U.metal(g.r) : ['#ddd6fe', '#7c5cff', '#2e1f7a'], num: g ? g.num : null, title: w.t || 'Entreno', sub: g ? g.label : 'Sin rango aún', date: dlong(w.day),
      stats: [[ton(w.vol), 'volumen'], [String(w.nSets), 'series'], [w.durMin ? w.durMin + ' min' : '—', 'duración'], [String(w.prCount || 0), 'récords']],
      lines: w.exs.slice(0, 5).map(X => { const b = X.sets.filter(s => s.tp !== 'w').sort((a, c) => (c.e1 || 0) - (a.e1 || 0))[0]; return [X.en.es.length > 30 ? X.en.es.slice(0, 29) + '…' : X.en.es, b ? setTxt(X.en, b) : '', by.has(X.key) ? '#c4b5fd' : null]; }) });
  }
  function shareRank() {
    const g = M.global; if (!g) return toast('Aún no tienes rango global.');
    shareImage({ color: g.color, metal: U.metal(g.r), num: g.num, title: g.name, sub: `Rango ${g.num} de 10 · ${nf(g.score, 0)} pts`, date: dlong(M.today),
      stats: [[M.snapNow.dots ? nf(M.snapNow.dots, 0) : '—', 'DOTS'], ['Nv. ' + M.level.lvl, 'nivel'], [String(M.ws.length), 'entrenos'], [String(M.streak.active), 'días de racha']],
      lines: M.exList.filter(s => s.rank).sort((a, b) => b.score - a.score).slice(0, 5).map(s => [s.name.length > 30 ? s.name.slice(0, 29) + '…' : s.name, s.rank.label, s.rank.color]) });
  }

  /* ---------- perfil ---------- */
  function vPerfil() {
    const P = S.prof || {}; const g = M.global; const q = equipo();
    const row = (go, t, d, act) => `<button class="mrow prow" ${act ? `data-act="${act}"` : `data-act="go" data-go="${go}"`}><span><b>${t}</b><br><span class="note">${d}</span></span><span>›</span></button>`;
    return `<h1 class="vt">Perfil</h1>
<section class="card phero">${medal(g, 108, { ring: !!g })}<div class="grow"><h2 class="tt">${esc(P.nombre || '')}</h2><p class="note" style="margin:2px 0">${esc(M.age)} años · ${kg(M.bwNow)} · ${esc(P.altura || '—')} cm · ${M.startDay ? esc(months(M.monthsTraining)) + ' entrenando' : 'empezando'}</p>
<p style="margin:6px 0 0">${g ? `<b style="color:${g.color}">${esc(g.label)}</b>` : '<span class="mute">Sin rango global aún</span>'} · Nivel ${M.level.lvl}</p></div></section>
${g ? '<div class="btns" style="margin:0 -8px 6px 0"><button class="btn wide" data-act="sharerank">Compartir mi rango</button></div>' : ''}
<div class="card list">
${row('cuerpo', 'Cuerpo', 'Peso, medidas, % de grasa y fotos')}
${row('logros', 'Logros y misiones', `${M.achievements.filter(a => a.done).length} insignias · nivel ${M.level.lvl}`)}
${row('material', 'Mi material', q ? (q.lugar === 'custom' ? 'Personalizado' : esc(E.PRESETS[q.lugar].n)) : 'Sin configurar: elige dónde entrenas')}
${row('entrenar', 'Mis rutinas y plan', `${S.rt.size} rutinas`)}
${row('dieta', 'Dieta', 'Tu plan de comidas y macros')}
${row('amigos', 'Amigos', 'Tu código, solicitudes y clasificación')}
${row('', 'Calculadora de rango', 'Qué rango serías con un levantamiento', 'rcalc')}
${row('', 'Herramientas', 'Discos, calentamiento y 1RM', 'tools')}
${row('', 'Biblioteca de ejercicios', `${G.CATALOG.length} ejercicios con foto y técnica`, 'lib')}
${row('datos', 'Datos y ajustes', 'Importar, copias de seguridad y perfil')}</div>
${STANDALONE ? '' : installCard(true)}
${freeCard()}
<p class="note" style="text-align:center;margin:18px 0 6px">Hierro · tus datos se guardan en este móvil; con tus amigos solo se comparte lo que activas en Amigos</p>`;
  }

  /* ---------- acciones ---------- */
  const lx = a => LIVE && LIVE.ej[+a.dataset.i];
  const TRAIN_ACT = {
    eqpre: a => { const k = a.dataset.v; saveEquip({ lugar: k, items: k === 'gym' ? E.ALL.slice() : E.PRESETS[k].items.slice() }); },
    eqt: a => { const q = equipo() || { lugar: 'gym', items: E.ALL.slice() }; let it = q.lugar === 'gym' ? E.ALL.slice() : (q.items || []).slice(); const id = a.dataset.id; it = it.includes(id) ? it.filter(x => x !== id) : [...it, id]; saveEquip({ lugar: 'custom', items: it }); },
    eqall: a => { const grp = E.GROUPS.find(g => g[0] === a.dataset.g); if (!grp) return; const q = equipo() || { lugar: 'gym', items: E.ALL.slice() }; let it = q.lugar === 'gym' ? E.ALL.slice() : (q.items || []).slice(); const ids = grp[1].map(x => x[0]); const all = ids.every(id => it.includes(id)); it = all ? it.filter(x => !ids.includes(x)) : [...new Set([...it, ...ids])]; saveEquip({ lugar: 'custom', items: it }); },
    plan: () => sheetPlan(),
    pl: a => { const s = top(); if (!s || !s.pdraft) return; s.pdraft[a.dataset.k] = a.dataset.k === 'days' ? +a.dataset.v : a.dataset.v; s.repaint(); },
    plsave: () => { const s = top(); if (!s || !s.pdraft) return; try { savePlan(s.pdraft); closeSheet(); location.hash = '#entrenar'; } catch (e) { toast(failMsg(e)); } },
    rnew: () => { closeChooser(); sheetRoutine(null); },
    redit: a => sheetRoutine(a.dataset.id),
    rdow: a => { const s = rSheet(); if (!s) return; const i = +a.dataset.i; const d = s.rdraft.dias; const k = d.indexOf(i); if (k >= 0) d.splice(k, 1); else d.push(i); s.repaint(); },
    rmove: a => { const s = rSheet(); if (!s) return; const i = +a.dataset.i, j = i + +a.dataset.d; const e = s.rdraft.ej; if (j < 0 || j >= e.length) return; const t = e[i]; e[i] = e[j]; e[j] = t; s.repaint(); },
    rdel: a => { const s = rSheet(); if (!s) return; s.rdraft.ej.splice(+a.dataset.i, 1); s.repaint(); },
    radd: () => { const s = rSheet(); if (!s) return; pickExercise(key => { const en = exEn(key); s.rdraft.ej.push({ n: key, series: 3, reps: en.kind === 't' ? [30, 60] : en.cat === 'i' ? [10, 15] : [6, 10], desc: en.cat === 'i' ? 75 : 120 }); s.repaint(); }, 'Añadir a la rutina'); },
    rsave: () => saveRoutine(),
    rremove: async a => { try { await del('routines/' + a.dataset.id); while (sheets.length) closeSheet(); toast('Rutina borrada'); } catch (e) { toast(failMsg(e)); } },
    rstart: a => { const r = S.rt.get(a.dataset.id); if (r) startLive(r); },
    lempty: () => startLive(null),
    lopen: () => { closeChooser(); openLive(); },
    lib: () => pickExercise(null, 'Ejercicios'),
    pkg: a => { const p = pickerSheet(); if (!p) return; p.pk.grp = a.dataset.v; p.el.querySelectorAll('.pkg .chip').forEach(c => c.classList.toggle('on', c.dataset.v === a.dataset.v)); p.relist(); },
    pk: a => { const p = pickerSheet(); const k = a.dataset.k; if (p && p.onPick) sheetGuide(k, { onAdd: true, addLabel: 'Añadir este ejercicio' }); else sheetGuide(k); },
    pknew: () => { const p = pickerSheet(); if (!p) return; const name = p.pk.q.trim(); if (!name) return; if (p.onPick) pickDone(name); else closeSheet(); setTimeout(() => sheetEditEx(name), 250); },
    gadd: a => pickDone(a.dataset.k),
    galt: a => { const s = top(); const o = s && s.gopts ? s.gopts : {}; closeSheet(); sheetGuide(a.dataset.k, o); },
    guide: a => sheetGuide(a.dataset.k),
    tools: a => { const x = a.dataset.i != null && LIVE ? LIVE.ej[+a.dataset.i] : null; let w = ''; if (x) { const s = x.s.find(s => s.tp !== 'w' && s.w) || null; const ref = refFor(x, 0); w = s ? s.w : ref.a; } sheetTools(a.dataset.v, w ? { w } : null); },
    tlp: a => { const P = S.prof || {}; const v = +a.dataset.v; let av = Array.isArray(P.discos) && P.discos.length ? P.discos.slice() : PLATES.slice(0, 7); av = av.includes(v) ? av.filter(x => x !== v) : [...av, v]; try { Store.setProfile({ ...P, discos: av }); } catch (e) { } const s = top(); if (s && s.tools) s.repaint(); },
    ltp: a => { const x = lx(a); if (!x) return; const s = x.s[+a.dataset.j]; const o = ['n', 'w', 'd', 'f']; s.tp = o[(o.indexOf(s.tp || 'n') + 1) % 4]; liveSave(); liveRepaint(); },
    lok: a => {
      const x = lx(a); if (!x) return; const j = +a.dataset.j; const s = x.s[j]; audioUnlock();
      if (!s.ok) {
        const ref = refFor(x, j); const en = exEn(x.n);
        if (s.w === '' && ref.a !== '') s.w = String(ref.a);
        if (s.r === '' && ref.b !== '') s.r = String(ref.b);
        if (!(+s.r > 0) && !(+s.w > 0)) return toast(en.kind === 't' ? 'Pon los segundos.' : 'Pon las repeticiones.');
        s.ok = true; try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { }
        if (s.tp !== 'w' && x.desc > 0) restStart(x.desc);
      } else s.ok = false;
      liveSave(true); liveRepaint();
    },
    lset: a => { const x = lx(a); if (!x) return; const l = x.s[x.s.length - 1]; x.s.push({ w: l && l.tp !== 'w' ? l.w : '', r: l && l.tp !== 'w' ? l.r : '', tp: l && l.tp === 'd' ? 'd' : 'n', ok: false }); liveSave(); liveRepaint(); },
    lwarm: a => { const x = lx(a); if (!x) return; const en = exEn(x.n); const first = x.s.find(s => s.tp !== 'w'); const ref = refFor(x, x.s.indexOf(first)); const W = parseFloat(String(first && first.w !== '' ? first.w : ref.a).replace(',', '.')); if (!(W > 0)) return toast('Pon primero el peso de la primera serie.'); const ws = warmups(W, en); if (!ws.length) return toast('Con ese peso no hace falta calentamiento.'); x.s = [...ws.map(s => ({ w: String(s.w), r: String(s.r), tp: 'w', ok: false })), ...x.s.filter(s => s.tp !== 'w')]; liveSave(); liveRepaint(); },
    lrest: a => { const x = lx(a); if (!x) return; const o = [0, 45, 60, 75, 90, 120, 150, 180, 240, 300]; const i = o.indexOf(+x.desc); x.desc = o[(i + 1) % o.length]; liveSave(); liveRepaint(); },
    lmenu: a => { const x = lx(a); if (!x) return; x._menu = !x._menu; liveRepaint(); },
    lmove: a => { if (!LIVE) return; const i = +a.dataset.i, j = i + +a.dataset.d; const e = LIVE.ej; if (j < 0 || j >= e.length) return; const t = e[i]; e[i] = e[j]; e[j] = t; t._menu = false; liveSave(); liveRepaint(); },
    ldelx: a => { if (!LIVE) return; LIVE.ej.splice(+a.dataset.i, 1); liveSave(); liveRepaint(); },
    lswap: a => { if (!LIVE) return; const i = +a.dataset.i; pickExercise(key => { if (!LIVE) return; const old = LIVE.ej[i]; const nx = liveEx(key, { series: old.s.filter(s => s.tp !== 'w').length, reps: old.reps, desc: old.desc }); LIVE.ej[i] = nx; liveSave(true); liveRepaint(); }, 'Cambiar ejercicio'); },
    ladd: () => { pickExercise(key => { if (!LIVE) return; LIVE.ej.push(liveEx(key)); liveSave(true); liveRepaint(); setTimeout(() => { const s = liveSheet(); const el = s && s.el.querySelector('#lx' + (LIVE.ej.length - 1)); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }, 60); }, 'Añadir ejercicio'); },
    lfinish: () => finishLive(),
    ldiscard: () => { LIVE = null; try { Store.setMeta('live', null); } catch (e) { } restStop(); while (sheets.length) closeSheet(); toast('Entreno descartado'); },
    rmin: () => restAdd(-15), rplus: () => restAdd(15), rskip: () => restStop(),
    wrepeat: a => { const w = S.w.get(a.dataset.id); if (w) startLive(null, w); },
    wroutine: async a => {
      const w = S.w.get(a.dataset.id); if (!w) return;
      const doc = { n: w.t || 'Rutina', dias: [], ej: w.ej.map(x => { const en = exEn(x.n); const ws = x.s.filter(s => s.tp !== 'w'); const reps = ws.map(s => +s.r || 0).filter(Boolean); const lo = reps.length ? Math.min(...reps) : 8, hi = reps.length ? Math.max(...reps) : 12; return { n: x.n, series: Math.max(1, ws.length), reps: en.kind === 't' ? [30, 60] : [lo, Math.max(lo, hi)], desc: en.cat === 'i' ? 75 : 120 }; }) };
      try { await put('routines/r' + Date.now().toString(36), doc); toast('Guardado como rutina en Entrenar'); } catch (e) { toast(failMsg(e)); }
    },
    sharew: a => shareSession(a.dataset.id),
    sharerank: () => shareRank()
  };
