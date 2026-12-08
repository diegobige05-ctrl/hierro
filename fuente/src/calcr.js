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
  const RC_TOP = ['Bench Press (Barbell)', 'Squat (Barbell)', 'Deadlift (Barbell)', 'Overhead Press (Barbell)', 'Pull Up', 'Bent Over Row (Barbell)', 'Hip Thrust (Barbell)', 'Bicep Curl (Barbell)', 'Leg Press (Machine)', 'Chest Dip', 'Lat Pulldown (Cable)', 'Bench Press (Dumbbell)'];
  const rcNum = v => parseFloat(String(v).replace(',', '.'));
  function rcState() {
    const P = S.prof || {};
    if (!V.rc) V.rc = { tab: 'uno', key: 'Bench Press (Barbell)', w: 60, r: 5, bw: Math.round(((M && M.bwNow) || 75) * 2) / 2, h: +P.altura || 175, sex: P.sexo === 'm' ? 'm' : 'h', age: (M && M.age) || 25, rows: {}, q: '', more: false, shown: null };
    return V.rc;
  }
  const RC_LIM = { bw: [30, 250, 0.5], h: [120, 230, 1], age: [12, 90, 1], w: [0, 500, 2.5], r: [1, 30, 1] };
  function rcStepper(k, label, unit, val) {
    return `<div class="stp"><span class="stl">${label}</span><div class="stw"><button class="stb" data-act="rcstep" data-k="${k}" data-d="-1" aria-label="Menos ${label}">−</button><input class="stv num" id="rc_${k}" data-rc="${k}" type="number" inputmode="decimal" step="any" value="${esc(String(val).replace(/\.0$/, ''))}" aria-label="${label}"><span class="stu">${unit}</span><button class="stb" data-act="rcstep" data-k="${k}" data-d="1" aria-label="Más ${label}">+</button></div></div>`;
  }
  function rcHistAdd(key, c, st) {
    const H = Object.assign({}, Store.meta('rcHist') || {}); const list = (H[key] || []).slice();
    const e = { d: M.today, s: Math.round(c.score), r: c.rank.r, w: rcNum(st.w) || 0, reps: +st.r || 0, bw: rcNum(st.bw) || 0 };
    if (list.length && list[list.length - 1].d === e.d) list[list.length - 1] = e; else list.push(e);
    H[key] = list.slice(-20); Store.setMetaQuiet('rcHist', H);
  }
  function rcPrev(key) { const l = (Store.meta('rcHist') || {})[key] || []; const t = M.today; for (let i = l.length - 1; i >= 0; i--) if (l[i].d !== t) return l[i]; return null; }
  function sheetRankCalc(tab) {
    const st = rcState(); if (tab) st.tab = tab;
    const bwv = () => rcNum(st.bw) || (M && M.bwNow) || 75, agev = () => +st.age || (M && M.age) || 25;
    const sig = () => JSON.stringify([st.tab, st.key, st.w, st.r, st.bw, st.sex, st.age, st.rows]);
    const ladder = r => `<div class="ladder">${G.RANKS.map((n, t) => `<span class="${t <= r ? 'on' : 'off'}${t === r ? ' me' : ''}" style="-webkit-animation-delay:${(0.35 + t * 0.06).toFixed(2)}s;animation-delay:${(0.35 + t * 0.06).toFixed(2)}s" aria-label="${t <= r ? esc(n) : 'Bloqueado'}">${medal(t <= r ? G.rankAt(t) : null, 30)}</span>`).join('')}</div>`;
    const compute = () => {
      const bw = bwv(), age = agev();
      if (st.tab === 'uno') {
        const x = rcEval(st.key, st.w, st.r, bw, st.sex, age); if (!x) return null;
        return { key: st.key, rank: x.rank, score: x.sc, x, sub: esc(x.en.es) };
      }
      const res = RC_GROUPS.map(([id, n, opts]) => { const row = st.rows[id] || { k: opts[0], w: '', r: '' }; return { id, n, x: rcEval(row.k, row.w, row.r, bw, st.sex, age) }; });
      const got = res.filter(r => r.x); if (!got.length) return null;
      const g = G.rankOf(got.reduce((a, r) => a + r.x.sc, 0) / 5);
      return { key: '__global', rank: g, score: g.score, res, got, sub: `Rango global · ${got.length} de 5 grupos` };
    };
    // comparación con la última vez y con lo que tienes registrado
    const cmpHtml = c => {
      const p = c.prev; let h = '';
      if (p) {
        const d = Math.round(c.score) - p.s, pr = G.rankAt(p.r);
        const cl = d > 0 ? 'up' : d < 0 ? 'down' : 'eq';
        h += `<div class="rccmp ${cl}"><i>${d > 0 ? '▲' : d < 0 ? '▼' : '='}</i><div><b>${d > 0 ? `Has mejorado ${nf(d, 0)} pts` : d < 0 ? `Has bajado ${nf(-d, 0)} pts` : 'Igual que la última vez'}</b><span>${p.r !== c.rank.r ? `${d > 0 ? 'Subes' : 'Bajas'} de <b style="color:${pr.color}">${esc(pr.name)}</b> a <b style="color:${c.rank.color}">${esc(c.rank.name)}</b> · ` : ''}desde el ${esc(dshort(p.d))}</span></div></div>`;
      } else h += `<div class="rccmp first"><i>★</i><div><b>Primera vez que lo calculas</b><span>La próxima vez te diré si has mejorado o empeorado.</span></div></div>`;
      const ex = c.key !== '__global' && M.ex && M.ex.get(c.key);
      if (ex && ex.rank) h += `<div class="rccmp log"><i>${medal(ex.rank, 26)}</i><div><b>En tus entrenos: ${esc(ex.rank.label)}</b><span>${nf(ex.rank.score != null ? ex.rank.score : 0, 0)} pts con lo que tienes registrado</span></div></div>`;
      if (c.key === '__global' && M.global) h += `<div class="rccmp log"><i>${medal(M.global, 26)}</i><div><b>Tu rango global real: ${esc(M.global.label)}</b><span>Con tus entrenos registrados</span></div></div>`;
      return h;
    };
    const extraHtml = c => {
      if (c.key === '__global') return `${c.got.length < 5 ? '<p class="note warn">Los grupos que faltan cuentan como 0: rellénalos todos para que sea justo.</p>' : ''}<div class="rcg">${c.res.map(r => `<div><span>${esc(r.n)}</span>${r.x ? `<b style="color:${r.x.rank.color}">R${r.x.rank.num} · ${esc(r.x.rank.name)}</b>` : '<b class="mute">—</b>'}</div>`).join('')}</div>`;
      const x = c.x, bw = bwv();
      return `<div class="kpis" style="margin-top:14px">${kpi(kg(x.e1, 1), '1RM estimado', x.en.kind === 'bw' ? '<span class="mute">carga total</span>' : (+st.r > 10 ? '<span class="warn">menos fiable (+10 reps)</span>' : '<span class="mute">estimación</span>'))}${kpi('×' + nf(x.e1 / bw, 2), 'Fuerza relativa', '<span class="mute">1RM / tu peso</span>')}${kpi(nf(G.percentile(x.sc), 0), 'Percentil aprox.')}<div class="kpi"><div class="l">Nivel</div><div class="v txt">${x.lvl ? esc(x.lvl) : '—'}</div><div class="d"><span class="mute">Strength Level</span></div></div></div>
${x.rank.nextLabel ? `<div class="nexth">Siguiente: <b>${esc(x.rank.nextLabel)}</b> · te faltan <b class="num">${nf(Math.ceil(x.rank.toNext), 0)}</b> pts. Lo que hay que levantar… lo descubrirás entrenando.</div>` : '<div class="nexth ok">Rango máximo: nivel de competición.</div>'}`;
    };
    const finalHtml = (c, land) => `<div class="card rcres done${land ? ' land' : ''}" style="--rc:${c.rank.color}"><div class="rvrays"></div><div class="rcm">${medal(c.rank, 156, { ring: true, shine: c.rank.g >= 2 })}</div>
<div class="rcl" style="color:${c.rank.color}">${esc(c.rank.label)}</div><div class="rcs"><b class="num" ${land ? `data-count="${Math.round(c.score)}"` : ''}>${nf(c.score, 0)}</b> / 1000 pts · ${c.sub}</div>
${cmpHtml(c)}<p class="rmsg">${esc(RANK_MSG[c.rank.r])}</p>${ladder(c.rank.r)}${extraHtml(c)}
<div class="btns cen"><button class="btn sm ghost" data-act="rcagain">Ver otra vez la animación</button></div></div>`;
    let last = null;
    const out = () => {
      if (last && st.shown === sig()) return finalHtml(last, false);
      return '';
    };
    const reveal = () => {
      const c = compute(); if (!c) { toast(st.tab === 'uno' ? 'Pon el peso y las repeticiones.' : 'Rellena al menos un grupo.'); return; }
      const again = last && st.shown === sig();
      if (!again) { c.prev = rcPrev(c.key); rcHistAdd(c.key, c, st); } else c.prev = last.prev;
      st.shown = sig(); last = c;
      const box = Sh.el.querySelector('#rco'); const R = c.rank.r; let t = 0;
      box.innerHTML = `<div class="card rcres rolling"><div class="rvrays"></div><div class="rcm" id="rvm"></div><div class="rcl" id="rvl"></div><div class="rcs"><b class="num" id="rvp">0</b> / 1000 pts</div><p class="mute">Forjando tu escudo…</p>${ladder(-1)}</div>`;
      try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { box.scrollIntoView(true); } catch (e2) { } }
      const step = () => {
        if (!box.isConnected) return;
        if (t > R) { box.innerHTML = finalHtml(c, true); countUp(box, 650); try { if (navigator.vibrate) navigator.vibrate([30, 50, 90]); } catch (e) { } const b = Sh.el.querySelector('.rcgo'); if (b) b.textContent = 'Calcular otra vez'; return; }
        const rk = G.rankAt(t);
        const m = box.querySelector('#rvm'); m.innerHTML = medal(rk, 150); if (m.firstElementChild) m.firstElementChild.classList.add('flipin');
        const l = box.querySelector('#rvl'); l.textContent = rk.label; l.style.color = rk.color;
        box.querySelector('#rvp').textContent = nf(t === R ? c.score : G.RANK_MIN[t], 0);
        const lad = box.querySelectorAll('.ladder span'); if (lad[t]) { lad[t].className = 'on'; lad[t].innerHTML = medal(rk, 30); }
        t++;
        setTimeout(step, 170 + 430 * Math.pow(t / (R + 1), 3));
      };
      setTimeout(step, 150);
    };
    const exCards = () => {
      const all = rcList(); const q = G.norm(st.q || '');
      const top = RC_TOP.filter(k => all.some(e => e.hevy === k));
      if (!top.includes(st.key)) top.unshift(st.key);
      const card = k => { const e = G.resolve(k, {}); return `<button class="rcxc${k === st.key ? ' on' : ''}" data-act="rcex" data-k="${esc(k)}">${exThumb(k, e.es)}<span>${esc(e.es)}</span></button>`; };
      return `<div class="rcx">${top.map(card).join('')}<button class="rcxc more${st.more ? ' on' : ''}" data-act="rcmore"><span class="pki">+</span><span>${st.more ? 'Menos' : 'Más ejercicios'}</span></button></div>
${st.more ? `<input class="in" id="rcq" type="search" placeholder="Buscar ejercicio…" value="${esc(st.q || '')}" autocomplete="off"><div class="rcxl">${all.filter(e => !q || G.norm(e.es + ' ' + e.hevy).includes(q)).slice(0, 60).map(e => `<button class="mrow${e.hevy === st.key ? ' on' : ''}" data-act="rcex" data-k="${esc(e.hevy)}"><span>${esc(e.es)}</span><span>${e.hevy === st.key ? '✓' : ''}</span></button>`).join('') || '<p class="note">Nada con ese nombre.</p>'}</div>` : ''}`;
    };
    const Sh = openSheet('Calcula tu rango', () => {
      const en = G.resolve(st.key, {}); const opt = (k, sel) => { const e = G.resolve(k, {}); return `<option value="${esc(k)}" ${k === sel ? 'selected' : ''}>${esc(e.es)}</option>`; };
      return `<div class="rchead"><h2>¿Qué rango tienes?</h2><p class="note">Tu cuerpo, el ejercicio y lo que levantas. Nada más.</p></div>
${seg('rc', [['uno', 'Un ejercicio'], ['global', 'Rango global']], st.tab)}
<div class="card rcbox"><h2>Tú</h2><div class="rcsex">${[['h', 'Hombre'], ['m', 'Mujer']].map(([v, l]) => `<button class="${st.sex === v ? 'on' : ''}" data-act="rcsex" data-v="${v}">${BODYFIG.svg(v, 0.2, 0.5, 22)}<span>${l}</span></button>`).join('')}</div>
<div class="stps">${rcStepper('bw', 'Peso', 'kg', st.bw)}${rcStepper('h', 'Altura', 'cm', st.h)}${rcStepper('age', 'Edad', 'años', st.age)}</div>
<p class="note">El rango sale de tu peso, sexo y edad, como en los estándares públicos de fuerza. La altura no lo cambia.</p></div>
${st.tab === 'uno' ? `<div class="card rcbox"><h2>Ejercicio<small>${esc(en.es)}</small></h2>${exCards()}</div>
<div class="card rcbox"><h2>Tu mejor serie</h2><div class="stps two">${rcStepper('w', en.kind === 'bw' ? 'Lastre' : 'Peso', 'kg', st.w)}${rcStepper('r', 'Repeticiones', 'reps', st.r)}</div>${en.kind === 'bw' ? '<p class="note">Peso corporal: pon 0 si lo haces sin lastre.</p>' : ''}</div>`
  : `<div class="card rcbox"><h2>Tu mejor serie de cada grupo</h2>${RC_GROUPS.map(([id, n, opts]) => { const row = st.rows[id] || { k: opts[0], w: '', r: '' }; const e = G.resolve(row.k, {}); return `<div class="rcrow"><label class="f">${esc(n)}</label><select class="in" data-rcg="${id}" data-f="k">${opts.map(k => opt(k, row.k)).join('')}</select>
<div class="grid2"><input class="in" data-rcg="${id}" data-f="w" type="number" inputmode="decimal" step="any" min="0" placeholder="${e.kind === 'bw' ? 'lastre kg' : 'kg'}" value="${esc(row.w)}" aria-label="Peso ${esc(n)}"><input class="in" data-rcg="${id}" data-f="r" type="number" inputmode="numeric" min="1" max="30" placeholder="reps" value="${esc(row.r)}" aria-label="Repeticiones ${esc(n)}"></div></div>`; }).join('')}</div>`}
<div id="rco">${out()}</div>
<div class="rcfoot"><button class="btn pri big wide rcgo" data-act="rcgo">${last && st.shown === sig() ? 'Calcular otra vez' : 'Calcular mi rango'}</button></div>`;
    }, { live: false });
    Sh.rcalc = true; Sh.reveal = reveal;
    Sh.repaint = () => { const y = Sh.el.scrollTop; Sh.el.querySelector('.sb').innerHTML = Sh.render(); Sh.el.scrollTop = y; };
    const lim = (k, v) => { const L = RC_LIM[k]; return L ? Math.max(L[0], Math.min(L[1], v)) : v; };
    Sh.step = (k, d) => { const L = RC_LIM[k]; let v = rcNum(st[k]); if (!(v >= 0)) v = k === 'w' ? 0 : L[0]; v = lim(k, Math.round((v + d * L[2]) / L[2]) * L[2]); st[k] = Math.round(v * 10) / 10; const i = Sh.el.querySelector('#rc_' + k); if (i) i.value = String(st[k]); rcDirty(); };
    const rcDirty = () => { if (st.shown !== sig()) { const o = Sh.el.querySelector('#rco'); if (o && o.innerHTML) o.innerHTML = ''; const b = Sh.el.querySelector('.rcgo'); if (b) b.textContent = 'Calcular mi rango'; } };
    const upd = ev => {
      const t = ev.target; let full = false;
      if (t.id === 'rcq') { st.q = t.value; const y = Sh.el.scrollTop; Sh.repaint(); const q = Sh.el.querySelector('#rcq'); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) { } } Sh.el.scrollTop = y; return; }
      if (t.dataset.rc) { st[t.dataset.rc] = t.value; }
      else if (t.dataset.rcg) { const id = t.dataset.rcg; const g = RC_GROUPS.find(x => x[0] === id); const row = st.rows[id] || (st.rows[id] = { k: g[2][0], w: '', r: '' }); row[t.dataset.f] = t.value; if (t.dataset.f === 'k') full = true; }
      else return;
      if (full && ev.type === 'change') return Sh.repaint();
      rcDirty();
    };
    Sh.el.addEventListener('input', upd); Sh.el.addEventListener('change', upd);
    return Sh;
  }
  const RC_ACT = {
    rcalc: () => { closeChooser(); sheetRankCalc(); },
    rcgo: () => { const s = top(); if (s && s.reveal) s.reveal(); },
    rcagain: () => { const s = top(); if (s && s.reveal) s.reveal(); },
    rcstep: a => { const s = top(); if (s && s.step) s.step(a.dataset.k, +a.dataset.d); },
    rcsex: a => { const s = top(); if (!s || !s.rcalc) return; V.rc.sex = a.dataset.v; s.repaint(); },
    rcex: a => { const s = top(); if (!s || !s.rcalc) return; const st = V.rc; st.key = a.dataset.k; const en = G.resolve(st.key, {}); if (en.kind === 'bw' && rcNum(st.w) > 60) st.w = 0; st.more = false; st.q = ''; s.repaint(); },
    rcmore: () => { const s = top(); if (!s || !s.rcalc) return; V.rc.more = !V.rc.more; s.repaint(); if (V.rc.more) setTimeout(() => { const q = s.el.querySelector('#rcq'); if (q) q.focus(); }, 50); }
  };
