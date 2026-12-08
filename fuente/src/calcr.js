  /* ================= FOTOS DE EJERCICIOS ================= */
  const PH = window.PHOTOS;
  const phOf = key => PH.get(exEn(key));
  // Foto animada (posición inicial ↔ final)
  function exPhoto(key) {
    const p = phOf(key); if (!p) return '';
    return `<figure class="phx" data-phid="${esc(p.id)}"><img crossorigin="anonymous" data-src="${p.src[0]}" data-alt="${p.alt[0]}" alt="Posición inicial"><img class="b" crossorigin="anonymous" data-src="${p.src[1]}" data-alt="${p.alt[1]}" alt="Posición final">
<figcaption><span class="phl"><i></i>Inicio</span><span class="phl b"><i></i>Final</span>${p.approx ? '<em>Foto de una variante parecida</em>' : ''}</figcaption></figure>`;
  }
  /* Muñeco haciendo el ejercicio (Workout Guide · Everkinetic, CC BY-SA 4.0): tira de 3 fotogramas incrustada en la app */
  const FG = window.FIGS; const figURL = {};
  function figSrc(slug, data) {
    if (figURL[slug]) return figURL[slug];
    let u = data;
    try { const b64 = data.slice(data.indexOf(',') + 1), bin = atob(b64), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); u = URL.createObjectURL(new Blob([arr], { type: 'image/png' })); } catch (e) { }
    return (figURL[slug] = u);
  }
  const figOf = key => { const f = FG.get(exEn(key)); return f ? { ...f, url: figSrc(f.slug, f.src) } : null; };
  // Muñeco grande y animado (para la guía y al añadir ejercicios)
  function exFig(key, big) {
    const f = figOf(key); if (!f) return '';
    return `<figure class="fgx${big ? ' big' : ''}"><div class="fg anim" style="background-image:url(${f.url})" role="img" aria-label="Muñeco haciendo el ejercicio"></div>${f.approx ? '<figcaption><em>Variante parecida</em></figcaption>' : ''}${big ? '<small class="fgc">Ilustración: Workout Guide (Bryl Lim) · Everkinetic · CC BY-SA 4.0</small>' : ''}</figure>`;
  }
  // Miniatura: muñeco; si no hay, foto; si no, la inicial
  function exThumb(key, name, color) {
    const f = figOf(key);
    if (f) return `<span class="pki fth" style="--c:${color || '#ff6b54'};background-image:url(${f.url})" aria-hidden="true"></span>`;
    const p = phOf(key);
    return `<span class="pki pth" style="--c:${color || '#ff6b54'}">${esc((name || '?').charAt(0).toUpperCase())}${p ? `<img crossorigin="anonymous" data-src="${p.src[0]}" data-alt="${p.alt[0]}" alt="">` : ''}</span>`;
  }
  // Carga perezosa: solo se piden las fotos que se ven
  const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = e.target; lazyIO.unobserve(i); if (i.dataset.src && !i.getAttribute('src')) i.src = i.dataset.src; } }), { rootMargin: '300px 0px' }) : null;
  function lazyScan(root) { (root || document).querySelectorAll('img[data-src]:not([src])').forEach(i => { if (lazyIO) lazyIO.observe(i); else i.src = i.dataset.src; }); }
  if ('MutationObserver' in window) new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('img[data-src]')) lazyScan(n.parentNode); else if (n.querySelector && n.querySelector('img[data-src]')) lazyScan(n); } }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('load', ev => { const i = ev.target; if (i && i.tagName === 'IMG' && i.dataset && i.dataset.src) i.classList.add('ok'); }, true);
  document.addEventListener('error', ev => {
    const i = ev.target; if (!i || i.tagName !== 'IMG' || !i.dataset || !i.dataset.src) return;
    if (i.dataset.alt && !i.dataset.tried) { i.dataset.tried = '1'; i.src = i.dataset.alt; return; }
    i.classList.add('gone'); const f = i.closest('.phx'); if (f) f.classList.add('nophoto');
  }, true);

  /* ================= CALCULADORA DE RANGO ================= */
  const RC_MAIN = ['Bench Press (Barbell)', 'Squat (Barbell)', 'Deadlift (Barbell)', 'Overhead Press (Barbell)', 'Bent Over Row (Barbell)', 'Pull Up', 'Chest Dip', 'Bicep Curl (Barbell)', 'Hip Thrust (Barbell)', 'Leg Press (Machine)', 'Bench Press (Dumbbell)', 'Lat Pulldown (Cable)'];
  const RC_GROUPS = [
    ['pecho', 'Pecho', ['Bench Press (Barbell)', 'Bench Press (Dumbbell)', 'Chest Dip', 'Chest Press (Machine)']],
    ['espalda', 'Espalda', ['Bent Over Row (Barbell)', 'Pull Up', 'Lat Pulldown (Cable)', 'Seated Cable Row - V Grip (Cable)']],
    ['hombros', 'Hombros', ['Overhead Press (Barbell)', 'Shoulder Press (Dumbbell)', 'Seated Shoulder Press (Machine)']],
    ['brazos', 'Brazos', ['Bicep Curl (Barbell)', 'Bicep Curl (Dumbbell)', 'EZ Bar Biceps Curl', 'Triceps Dip']],
    ['piernas', 'Piernas', ['Squat (Barbell)', 'Deadlift (Barbell)', 'Leg Press (Machine)', 'Hip Thrust (Barbell)']]
  ];
  const rcList = () => G.CATALOG.filter(e => e.std && (e.kind === 'w' || e.kind === 'bw')).sort((a, b) => a.es.localeCompare(b.es, 'es'));
  function rcEval(key, w, r, bw, sex, age) {
    const en = G.resolve(key, {}); const L = G.levels(en, bw, sex); if (!L) return null;
    const ww = parseFloat(String(w).replace(',', '.')) || 0, rr = Math.round(+r) || 0;
    if (!(rr >= 1 && rr <= 30) || (en.kind === 'w' && !(ww > 0))) return null;
    const load = G.setLoad(en.kind, ww, bw); const e1 = G.e1rm(load, rr); if (!(e1 > 0)) return null;
    const ac = G.ageCoef(age); const sc = G.scoreFrom(e1 * ac, L);
    return { en, L, e1, ac, sc, rank: G.rankOf(sc), lvl: G.levelName(e1 * ac, L), load };
  }
  function sheetRankCalc(tab) {
    const P = S.prof || {};
    const st = V.rc || (V.rc = { tab: 'uno', key: 'Bench Press (Barbell)', w: '', r: '5', bw: '', sex: P.sexo === 'm' ? 'm' : 'h', age: '', rows: {} });
    if (tab) st.tab = tab;
    const bwv = () => parseFloat(String(st.bw || (M && M.bwNow) || 75).replace(',', '.')) || 75;
    const agev = () => +st.age || (M && M.age) || 25;
    const opt = (k, sel) => { const e = G.resolve(k, {}); return `<option value="${esc(k)}" ${k === sel ? 'selected' : ''}>${esc(e.es)}</option>`; };
    const sig = () => JSON.stringify([st.tab, st.key, st.w, st.r, st.bw, st.sex, st.age, st.rows]);
    const ladder = r => `<div class="ladder">${G.RANKS.map((n, t) => `<span class="${t <= r ? 'on' : 'off'}${t === r ? ' me' : ''}" style="-webkit-animation-delay:${(0.35 + t * 0.06).toFixed(2)}s;animation-delay:${(0.35 + t * 0.06).toFixed(2)}s" aria-label="${t <= r ? esc(n) : 'Bloqueado'}">${medal(t <= r ? G.rankAt(t) : null, 32)}</span>`).join('')}</div>`;
    // Resultado: null si faltan datos; si no, { rank, score, extra }
    const compute = () => {
      const bw = bwv(), age = agev();
      if (st.tab === 'uno') {
        const x = rcEval(st.key, st.w, st.r, bw, st.sex, age); if (!x) return null;
        const extra = `<div class="kpis" style="margin-top:14px">${kpi(kg(x.e1, 1), '1RM estimado', x.en.kind === 'bw' ? '<span class="mute">carga total</span>' : (+st.r > 10 ? '<span class="warn">menos fiable (+10 reps)</span>' : ''))}${kpi('×' + nf(x.e1 / bw, 2), 'Fuerza relativa', '<span class="mute">1RM / tu peso</span>')}${kpi(nf(G.percentile(x.sc), 0), 'Percentil aprox.')}${kpi(M && M.startDay ? esc(G.rankOf(M.expScore).name) : '—', 'Lo normal para ti', M && M.startDay ? `<span class="mute">${esc(months(M.monthsTraining))} entrenando</span>` : '')}</div>
${x.rank.nextLabel ? `<div class="nexth">Siguiente: <b>${esc(x.rank.nextLabel)}</b> · te faltan <b class="num">${nf(Math.ceil(x.rank.toNext), 0)}</b> pts. Lo que hay que levantar… lo descubrirás entrenando.</div>` : '<div class="nexth ok">Rango máximo: nivel de competición.</div>'}`;
        return { rank: x.rank, score: x.sc, sub: esc(x.en.es) + (x.lvl ? ' · ' + esc(x.lvl) : ''), extra };
      }
      const res = RC_GROUPS.map(([id, n, opts]) => { const row = st.rows[id] || { k: opts[0], w: '', r: '' }; return { id, n, x: rcEval(row.k, row.w, row.r, bw, st.sex, age) }; });
      const got = res.filter(r => r.x); if (!got.length) return null;
      const g = G.rankOf(got.reduce((a, r) => a + r.x.sc, 0) / 5);
      return { rank: g, score: g.score, sub: `Rango global · ${got.length} de 5 grupos`, extra: `${got.length < 5 ? '<p class="note warn">Los grupos que faltan cuentan como 0: rellénalos todos para que sea justo.</p>' : ''}<div class="rcg">${res.map(r => `<div><span>${esc(r.n)}</span>${r.x ? `<b style="color:${r.x.rank.color}">R${r.x.rank.num} · ${esc(r.x.rank.name)}</b>` : '<b class="mute">—</b>'}</div>`).join('')}</div><p class="note">Media de los cinco grupos, como el rango global de la app. Es una aproximación.</p>` };
    };
    const finalHtml = (c, land) => `<div class="card rcres done${land ? ' land' : ''}" style="--rc:${c.rank.color}"><div class="rvrays"></div><div class="rcm">${medal(c.rank, 160, { ring: true, shine: c.rank.g >= 2 })}</div>
<div class="rcl" style="color:${c.rank.color}">${esc(c.rank.label)}</div><div class="rcs"><b class="num" ${land ? `data-count="${Math.round(c.score)}"` : ''}>${nf(c.score, 0)}</b> / 1000 pts · ${c.sub}</div>
<p class="rmsg">${esc(RANK_MSG[c.rank.r])}</p>${ladder(c.rank.r)}${c.extra}
<div class="btns cen"><button class="btn sm ghost" data-act="rcagain">Repetir la animación</button></div></div>`;
    const out = () => {
      const c = compute(); const en = G.resolve(st.key, {});
      if (!c) return `<div class="card rcres empty"><div class="rcm">${medal(null, 120)}</div><p class="mute">${st.tab === 'uno' ? `Escribe ${en.kind === 'bw' ? 'el lastre (0 si no usas) y las repeticiones' : 'el peso y las repeticiones'} de tu mejor serie.` : 'Rellena tu mejor serie en cada grupo.'}</p></div>`;
      if (st.shown !== sig()) return `<div class="card rcres pre"><div class="rcm lockm">${medal(null, 132)}</div><p class="mute" style="margin:10px 0 14px">¿Qué escudo te corresponde?</p><button class="btn pri big wide" data-act="rcgo">Descubrir mi rango</button></div>`;
      return finalHtml(c, false);
    };
    const reveal = () => {
      const c = compute(); if (!c) return toast('Faltan datos.');
      st.shown = sig();
      const box = Sh.el.querySelector('#rco'); const R = c.rank.r; let t = 0;
      box.innerHTML = `<div class="card rcres rolling"><div class="rvrays"></div><div class="rcm" id="rvm"></div><div class="rcl" id="rvl"></div><div class="rcs"><b class="num" id="rvp">0</b> / 1000 pts</div><p class="mute">Forjando tu escudo…</p>${ladder(-1)}</div>`;
      try { box.scrollIntoView({ block: 'center' }); } catch (e) { }
      const step = () => {
        if (!box.isConnected) return;
        if (t > R) { box.innerHTML = finalHtml(c, true); countUp(box, 650); try { if (navigator.vibrate) navigator.vibrate([30, 50, 90]); } catch (e) { } return; }
        const rk = G.rankAt(t);
        const m = box.querySelector('#rvm'); m.innerHTML = medal(rk, 150); if (m.firstElementChild) m.firstElementChild.classList.add('flipin');
        const l = box.querySelector('#rvl'); l.textContent = rk.label; l.style.color = rk.color;
        box.querySelector('#rvp').textContent = nf(t === R ? c.score : G.RANK_MIN[t], 0);
        const lad = box.querySelectorAll('.ladder span'); if (lad[t]) { lad[t].className = 'on'; lad[t].innerHTML = medal(rk, 32); }
        t++;
        setTimeout(step, 170 + 430 * Math.pow(t / (R + 1), 3));
      };
      setTimeout(step, 150);
    };
    const Sh = openSheet('Calculadora de rango', () => {
      const all = rcList(); const enSel = G.resolve(st.key, {});
      return `${seg('rc', [['uno', 'Un ejercicio'], ['global', 'Rango global']], st.tab)}
<div class="card"><div class="grid3"><div><label class="f" for="rcbw">Tu peso (kg)</label><input class="in" id="rcbw" data-rc="bw" type="number" inputmode="decimal" step="0.1" placeholder="${esc(nf(M ? M.bwNow : 75, 1))}" value="${esc(st.bw)}"></div>
<div><label class="f" for="rcsx">Sexo</label><select class="in" id="rcsx" data-rc="sex"><option value="h" ${st.sex !== 'm' ? 'selected' : ''}>Hombre</option><option value="m" ${st.sex === 'm' ? 'selected' : ''}>Mujer</option></select></div>
<div><label class="f" for="rcag">Edad</label><input class="in" id="rcag" data-rc="age" type="number" inputmode="numeric" min="12" max="90" placeholder="${esc(M ? M.age : 25)}" value="${esc(st.age)}"></div></div>
<p class="note">Los estándares de fuerza dependen de tu peso, sexo y edad. La altura no: ningún estándar público la usa, así que no cambia el resultado.</p></div>
${st.tab === 'uno' ? `<div class="card"><label class="f" for="rcx">Ejercicio</label><select class="in" id="rcx" data-rc="key"><optgroup label="Básicos">${RC_MAIN.map(k => opt(k, st.key)).join('')}</optgroup><optgroup label="Todos">${all.filter(e => !RC_MAIN.includes(e.hevy)).map(e => opt(e.hevy, st.key)).join('')}</optgroup></select>
<div class="grid2" style="margin-top:4px"><div><label class="f" for="rcw">${enSel.kind === 'bw' ? 'Lastre (kg)' : 'Peso (kg)'}</label><input class="in big" id="rcw" data-rc="w" type="number" inputmode="decimal" step="any" min="0" placeholder="${enSel.kind === 'bw' ? '0' : '60'}" value="${esc(st.w)}"></div>
<div><label class="f" for="rcr">Repeticiones</label><input class="in big" id="rcr" data-rc="r" type="number" inputmode="numeric" min="1" max="30" placeholder="5" value="${esc(st.r)}"></div></div></div>`
  : `<div class="card">${RC_GROUPS.map(([id, n, opts]) => { const row = st.rows[id] || { k: opts[0], w: '', r: '' }; const e = G.resolve(row.k, {}); return `<div class="rcrow"><label class="f">${esc(n)}</label><select class="in" data-rcg="${id}" data-f="k">${opts.map(k => opt(k, row.k)).join('')}</select>
<div class="grid2"><input class="in" data-rcg="${id}" data-f="w" type="number" inputmode="decimal" step="any" min="0" placeholder="${e.kind === 'bw' ? 'lastre kg' : 'kg'}" value="${esc(row.w)}" aria-label="Peso ${esc(n)}"><input class="in" data-rcg="${id}" data-f="r" type="number" inputmode="numeric" min="1" max="30" placeholder="reps" value="${esc(row.r)}" aria-label="Repeticiones ${esc(n)}"></div></div>`; }).join('')}</div>`}
<div id="rco">${out()}</div>`;
    }, { live: false });
    Sh.rcalc = true; Sh.reveal = reveal;
    Sh.repaint = () => { const y = Sh.el.scrollTop; Sh.el.querySelector('.sb').innerHTML = Sh.render(); Sh.el.scrollTop = y; };
    const upd = ev => {
      const t = ev.target; let full = false;
      if (t.dataset.rc) { st[t.dataset.rc] = t.value; if (t.dataset.rc === 'key') full = true; }
      else if (t.dataset.rcg) { const id = t.dataset.rcg; const g = RC_GROUPS.find(x => x[0] === id); const row = st.rows[id] || (st.rows[id] = { k: g[2][0], w: '', r: '' }); row[t.dataset.f] = t.value; if (t.dataset.f === 'k') full = true; }
      else return;
      if (full && ev.type === 'change') return Sh.repaint();
      const o = Sh.el.querySelector('#rco'); if (o) o.innerHTML = out();
    };
    Sh.el.addEventListener('input', upd); Sh.el.addEventListener('change', upd);
    return Sh;
  }
  const RC_ACT = {
    rcalc: () => { closeChooser(); sheetRankCalc(); },
    rcgo: () => { const s = top(); if (s && s.reveal) s.reveal(); },
    rcagain: () => { const s = top(); if (s && s.reveal) s.reveal(); }
  };
