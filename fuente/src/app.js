/* Hierro · app: datos, vistas y acciones */
{
  const G = window.GYM, U = window.UI;
  const { esc, nf, kg, pct, sign, ton, cls, dfmt, dshort, dlong, ago, months, medal, rankChip, chart, mountCharts, pruneCharts, bodyMap, heatmap, openSheet, closeSheet, refreshSheets, sheets, toast } = U;
  const S = { w: new Map(), bw: new Map(), me: new Map(), ph: new Map(), cx: new Map(), rt: new Map(), prof: null, ai: null };
  const V = { tab: 'inicio', cmp: '1m', vol: 'sem', evo: 'global', fz: { q: '', f: 'todos', sort: 'reciente' }, mus: 'rango', listN: 30, ph: null, sum: 'mes' };
  let M = null, canWrite = true;
  const TABS = ['inicio', 'entrenos', 'entrenar', 'fuerza', 'musculos', 'perfil', 'cuerpo', 'logros', 'datos', 'material', 'dieta', 'amigos'];
  // pestaña inferior que se ilumina en cada sección
  const TABOF = { inicio: 'inicio', entrenos: 'entrenar', entrenar: 'entrenar', fuerza: 'fuerza', musculos: 'fuerza', perfil: 'perfil', cuerpo: 'perfil', logros: 'perfil', datos: 'perfil', material: 'perfil', dieta: 'dieta', amigos: 'amigos' };
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const MN = id => G.MUSCLE_NAME[id] || id;
  const today = () => G.dayKey(new Date());
  const nowIni = () => { const d = new Date(); return G.dayKey(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const exDocId = key => 'x-' + (G.norm(key).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'e') + '-' + hash(key);

  /* ================= datos (locales, en este móvil) ================= */
  // put/del aceptan rutas "colección/id" para que el resto del código no dependa de dónde se guarda.
  // Para sincronizar con un servidor en el futuro basta con cambiar Store (store.js).
  async function put(path, data) {
    const [col, id] = path.split('/');
    if (col === 'profile') Store.setProfile(data);
    else if (col === 'meta') Store.setMeta(id, data);
    else Store.put(col, id, data);
  }
  async function del(path) { const [col, id] = path.split('/'); Store.del(col, id); }
  const failMsg = e => e && e.code === 'storage' ? (e.reason === 'quota' ? 'El almacenamiento del móvil está lleno: exporta una copia y borra fotos.' : 'Este navegador no deja guardar datos (¿modo privado?).') : 'No se pudo guardar. Inténtalo de nuevo.';

  function syncFromStore() {
    const m = col => new Map(Store.list(col).map(x => [x.id, x]));
    S.w = m('workouts'); S.bw = m('bodyweight'); S.me = m('measures'); S.ph = m('photos'); S.cx = m('exercises'); S.rt = m('routines');
    S.prof = Store.profile(); S.ai = Store.meta('ai') || null;
  }
  function boot() {
    const bm = $('#brandMark'); if (bm && window.BRAND) bm.innerHTML = BRAND.mark(30);
    Store.load(); syncFromStore();
    Store.onChange(() => { syncFromStore(); schedule(); });
    window.addEventListener('hashchange', route);
    route(); recompute();
    const L = Store.meta('live');
    if (L) { tickTimers(); if (Date.now() - L.start < 4 * 36e5 && S.prof && S.prof.nombre) setTimeout(openLive, 120); }
  }
  let sch;
  function schedule() { clearTimeout(sch); sch = setTimeout(recompute, 30); }
  function customMap() { const o = {}; for (const c of S.cx.values()) if (c && c.key) o[c.key] = c; return o; }
  function stateFor(extra) {
    const ws = [...S.w.values()]; if (extra) for (const w of extra) { const i = ws.findIndex(x => x.id === w.id); if (i >= 0) ws[i] = w; else ws.push(w); }
    return { workouts: ws, bw: [...S.bw.values()], measures: [...S.me.values()], photos: [...S.ph.values()], custom: customMap(), profile: S.prof || {} };
  }
  function recompute() {
    try { M = G.analyze(stateFor()); } catch (e) { console.error(e); }
    render(); refreshSheets(); checkRanks();
  }

  /* ================= rutas y render ================= */
  function route() {
    let h = location.hash.replace('#', '');
    const am = /^amigo=([A-Za-z0-9]{4,10})$/.exec(h);
    if (am) { socInvite(am[1]); h = 'amigos'; try { history.replaceState(null, '', '#amigos'); } catch (e) { } }
    V.tab = TABS.includes(h) ? h : 'inicio';
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === TABOF[V.tab]));
    const me = $('#btnMe'); if (me) me.classList.toggle('on', TABOF[V.tab] === 'perfil');
    window.scrollTo(0, 0);
    render();
  }
  function render() {
    const main = $('#view');
    // conservar lo que se está escribiendo
    const keep = {}; let focus = document.activeElement && main.contains(document.activeElement) ? document.activeElement.id : null;
    main.querySelectorAll('input[id],select[id],textarea[id]').forEach(i => { if (i.type !== 'file') keep[i.id] = i.value; });
    let html;
    const onb = !S.prof || !S.prof.nombre;
    document.body.classList.toggle('onb', onb || (!!M && dietOnbOn()));
    document.body.classList.toggle('live', !!Store.meta('live'));
    if (!M) html = `<h1 class="vt">Cargando…</h1>`;
    else if (onb) html = vOnboarding();
    else {
      try { html = (VIEWS[V.tab] || VIEWS.inicio)(); } catch (e) { console.error(e); html = `<div class="banner">Algo falló al dibujar esta sección: ${esc(e.message)}</div>`; }
      if (!Store.ok) html = `<div class="banner">${Store.error === 'quota' ? 'El almacenamiento está lleno: exporta una copia de seguridad y borra fotos antiguas.' : 'Este navegador no está guardando los datos (¿modo privado?). Ábrela en modo normal o desde la pantalla de inicio.'}</div>` + html;
    }
    main.innerHTML = html;
    for (const [id, v] of Object.entries(keep)) { const el = document.getElementById(id); if (el && el.type !== 'file' && !el.dataset.fresh) el.value = v; }
    if (focus) { const el = document.getElementById(focus); if (el) { el.focus(); if (el.setSelectionRange && el.type === 'search') { const n = el.value.length; el.setSelectionRange(n, n); } } }
    mountCharts(main); pruneCharts(); hydratePhotos(main); if (onb) obMount(main); else if (V.tab === 'dieta') dietMount(main);
    const me = $('#btnMe'); if (me) me.textContent = ((S.prof && S.prof.nombre) || '?').trim().charAt(0).toUpperCase();
    if (!onb && M) socSchedule();
    const g = M && M.global; const rs = document.documentElement.style;
    if (g) { const [l, b] = U.metal(g.r); rs.setProperty('--rk', b); rs.setProperty('--rkl', l); rs.setProperty('--rkg', U.alpha(b, .2)); }
    else { rs.setProperty('--rk', '#7c5cff'); rs.setProperty('--rkl', '#c4b5fd'); rs.setProperty('--rkg', 'rgba(124,92,255,.14)'); }
  }

  /* ================= piezas comunes ================= */
  const kindW = (en, s) => en.kind === 'w' ? nf(s.w, 2) : en.kind === 'bw' ? (s.w ? '+' + nf(s.w, 2) : 'PC') : en.kind === 'as' ? '−' + nf(s.w, 2) : en.kind === 't' ? (s.sec ? nf(s.sec, 0) + ' s' : '—') : en.kind === 'd' ? (s.dist ? nf(s.dist, 2) + ' km' : '—') : '—';
  const setTxt = (en, s) => en.kind === 't' ? `${nf(s.sec, 0)} s` : en.kind === 'd' ? `${s.dist ? nf(s.dist, 2) + ' km' : ''}${s.sec ? ' ' + nf(s.sec / 60, 0) + ' min' : ''}` : en.kind === 'r' ? `${s.r} reps` : `${kindW(en, s)}${en.kind === 'w' ? '' : ''} × ${s.r}`;
  const TP = { n: '', w: 'C', d: 'D', f: 'F' }, TPN = { n: 'Normal', w: 'Calent.', d: 'Drop', f: 'Fallo' };
  function wRow(w) {
    const d = G.parseDay(w.day);
    return `<button class="row" data-act="w" data-id="${esc(w.id)}"><div class="dbox"><b class="num">${d.getDate()}</b><span>${esc(d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''))}</span></div>
<div class="grow"><div class="t">${esc(w.t || 'Entreno')}</div><div class="s">${w.durMin ? w.durMin + ' min · ' : ''}${ton(w.vol)} · ${w.nSets} series · ${w.exs.length} ejercicios</div></div>
<div class="r">${w.prCount ? `<span class="chip pr">${w.prCount} récord${w.prCount > 1 ? 's' : ''}</span>` : ''}</div></button>`;
  }
  function xRow(st) {
    const tr = st.trend;
    return `<button class="row" data-act="x" data-k="${esc(st.key)}">${medal(st.rank, 50)}<div class="grow"><div class="t">${esc(st.name)}</div>
<div class="s">${st.best ? '1RM ' + kg(st.best.e1) : st.en.kind === 'r' ? 'Solo repeticiones' : st.en.kind === 't' || st.en.kind === 'd' ? 'Tiempo / cardio' : 'Sin 1RM'}${st.rank ? ` · <span style="color:${st.rank.color}">${esc(st.rank.label)}</span>` : ''}</div></div>
<div class="r">${tr != null ? `<span class="tp ${cls(tr)}">${pct(tr, 0)}</span>` : ''}<div class="s" style="margin-top:3px">${esc(ago(st.lastDay, M.today))}</div></div></button>`;
  }
  const kpi = (v, l, d, extra = '') => `<div class="kpi"${extra}><div class="l">${l}</div><div class="v num">${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`;
  const seg = (k, opts, cur) => `<div class="seg" role="tablist">${opts.map(([v, l]) => `<button role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="seg" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const bar = (p, color) => `<div class="bar"><b style="width:${Math.max(0, Math.min(100, p * 100)).toFixed(1)}%;${color ? 'background:' + color : ''}"></b></div>`;
  const rankAt = t => G.rankAt(t);
  // Un mensaje para cada rango
  const RANK_MSG = [
    'Todo gran guerrero empezó con una horca en la mano. Lo más difícil ya lo has hecho: empezar.',
    'Ya cargas el escudo. Cada sesión te acerca a la armadura de caballero.',
    '¡Armado caballero! La constancia empieza a dar sus frutos.',
    'Tienes tierras propias: tu fuerza ya destaca entre quienes empiezan.',
    'Un condado no se gana en un día. Lo tuyo son meses de trabajo bien hecho.',
    'Fuerza de marqués: en cualquier gimnasio ya llamas la atención.',
    'Duque del hierro. Pocos llegan hasta aquí sin años de disciplina.',
    'A un paso de la corona. Tu fuerza ya es de nivel avanzado.',
    'Larga vida al rey. Estás entre los más fuertes de cualquier gimnasio.',
    'Emperador: nivel de competición. Tu nombre ya forma parte de las crónicas.'
  ];
  // Cuenta hacia arriba los números marcados con data-count
  function countUp(root, ms) {
    (root || document).querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, t0 = Date.now(), dur = ms || 900;
      const tick = () => { const k = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = nf(to * e, 0); if (k < 1 && el.isConnected) requestAnimationFrame(tick); };
      el.textContent = '0'; requestAnimationFrame(tick);
    });
  }
  function vsNormal(score) {
    const e = M.expScore; if (!M.startDay || score == null) return '';
    const d = score - e; const er = G.rankOf(e);
    const verdict = d > 40 ? '<b class="ok">vas por delante</b>' : d < -40 ? '<b class="warn">vas algo por detrás</b>' : '<b>vas en línea</b>';
    return `Lo normal con ${months(M.monthsTraining)} entrenando ronda ${nf(e, 0)} pts (${esc(er.label)}): ${verdict}.`;
  }

  const rcCta = () => `<button class="card rccta" data-act="rcalc"><span class="rcci">${[1, 4, 7].map((t, i) => medal(G.rankAt(t), [30, 44, 30][i])).join('')}</span><span class="grow"><b>Calcula tu rango</b><span class="note">Tu peso, el ejercicio y lo que levantas: tu escudo al momento</span></span><span class="rcgo2">Calcular</span></button>`;
  const rkSwitch = cur => `<div class="seg rks">${[['fuerza', 'Ejercicios'], ['musculos', 'Músculos']].map(([v, l]) => `<button class="${v === cur ? 'on' : ''}" data-act="go" data-go="${v}" aria-selected="${v === cur}">${l}</button>`).join('')}</div>`;

  /* ================= INICIO ================= */
  function emptyStart() {
    return `<p class="eyebrow cap">Hola, ${esc(S.prof.nombre)} · ${esc(dlong(M.today))}</p><h1 class="vt">Empieza a medir tu progreso</h1>
${installCard()}
<section class="card hero"><div class="hmed">${medal(null, 150)}</div><div class="hl">Rango global</div><div class="rk" style="--rkl:#98a0b9;--rk:#5d6683">Sin rango</div>
<p class="mute" style="max-width:330px;margin:8px auto 4px">Entrena con la app, pega el texto de un entreno o calcula tu rango con un levantamiento: verás al momento tu rango, tus récords y tu progreso.</p>
<div class="btns cen"><button class="btn pri" data-act="lempty">Empezar a entrenar</button><button class="btn" data-act="rcalc">¿Qué rango tengo?</button><button class="btn" data-act="paste">Pegar entreno</button></div></section>
${liveGet() ? liveBanner(liveGet()) : ''}${todayCard()}

${bodyQuick()}`;
  }
  const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const STANDALONE = window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
  function installSteps() {
    return IS_IOS ? `<ol class="steps"><li>Ábrela en <b>Safari</b>.</li><li>Toca <b>Compartir</b> (el cuadrado con la flecha).</li><li>Elige <b>Añadir a pantalla de inicio</b>.</li></ol><p class="note">En iPhone, la app instalada y Safari guardan los datos por separado: instálala y usa siempre el icono.</p>`
      : `<ol class="steps"><li>Abre el menú <b>⋮</b> de Chrome.</li><li>Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li></ol>`;
  }
  function installCard(force) {
    if (STANDALONE || (!force && Store.meta('hideInstall'))) return '';
    return `<div class="card inst"><h2>Instálala como app<small>${force ? '' : '<button class="lnk" data-act="hideinst">Ocultar</button>'}</small></h2>
<p class="note" style="margin-top:0">Se abre a pantalla completa, funciona sin conexión y tus datos están más protegidos.</p>
${installEvt ? '<button class="btn pri wide" data-act="install">Instalar Hierro</button>' : installSteps()}</div>`;
  }
  function bodyQuick() {
    const last = M.bws[M.bws.length - 1];
    return `<div class="card"><h2>Peso corporal<small>${last ? esc(dshort(last.fecha)) : 'sin registrar'}</small></h2>
<p class="num" style="font-size:34px;margin:0">${last ? kg(last.kg) : '—'}</p>${last && last.nota ? `<p class="note">${esc(last.nota)}</p>` : ''}
<p class="note">Se usa para calcular tus rangos. Actualízalo en <a href="#cuerpo" style="color:var(--ink)">Cuerpo</a>.</p></div>`;
  }
  function vInicio() {
    if (!M.ws.length) return emptyStart();
    const g = M.global, sn = M.snapNow;
    let hero;
    if (g) {
      const e = M.expScore, d = g.score - e;
      hero = `<section class="card hero"><div class="hmed">${medal(g, 176, { ring: true })}</div>
<div class="hl">Rango global · ${esc(g.group)}</div><div class="rkn">Rango ${g.num} de 10</div><div class="rk">${esc(g.name)}</div>
<div class="hs"><b class="num">${nf(g.score, 0)}</b><span>/ 1000 pts</span></div><p class="rmsg">${esc(RANK_MSG[g.r])}</p>
${bar(g.pct)}<div class="hn">${g.nextLabel ? `<b class="num" style="font-size:17px">${nf(Math.ceil(g.toNext), 0)}</b> pts para <b>${esc(g.nextLabel)}</b>` : 'Rango máximo: nivel de competición'}</div>
<div class="hstats"><div><b class="num">${nf(G.percentile(g.score), 0)}</b><span>Percentil aprox.</span></div>
<div><b>${M.startDay ? 'R' + G.rankOf(e).num + ' · ' + esc(G.rankOf(e).name) : '—'}</b><span>Lo normal con ${M.startDay ? esc(months(M.monthsTraining)) : 'tu tiempo'}</span></div>
<div><b class="num ${d > 40 ? 'ok' : d < -40 ? 'warn' : ''}">${M.startDay ? sign(d, 0) : '—'}</b><span>${d > 40 ? 'Vas por delante' : d < -40 ? 'Algo por detrás' : 'En línea'}</span></div></div>
${g.provisional ? `<p class="note warn" style="margin-top:12px">Provisional: solo hay datos de ${g.groups} grupos musculares.</p>` : ''}${globalNeed()}</section>`;
    } else hero = `<section class="card hero"><div class="hmed">${medal(null, 150)}</div><div class="hl">Rango global</div><p class="mute" style="max-width:320px;margin:8px auto 0">Aún no hay ejercicios con estándar de fuerza (banca, sentadilla, peso muerto, remo, press militar, curl…). Cuando registres alguno aparecerá tu rango.</p></section>`;
    const last7 = M.bws.length ? M.bws[M.bws.length - 1] : null;
    const dotsPrev = M.compare[3].snap && M.compare[3].snap.dots;
    const dotsSpark = M.evo.filter(x => x.dots).map(x => x.dots);
    const days14 = Array.from({ length: 14 }, (_, i) => G.addDays(M.today, i - 13));
    const kp = `<div class="kpis">
${kpi(sn.dots ? nf(sn.dots, 1) : '—', 'DOTS' + (sn.dots && !sn.dotsFull ? ' (parcial)' : ''), (sn.dots && dotsPrev ? `<span class="${cls(sn.dots - dotsPrev)}">${sign(sn.dots - dotsPrev)} en 1 mes</span>` : sn.dots && !sn.dotsFull ? `sin ${sn.dotsMissing.map(x => ({ squat: 'sentadilla', bench: 'banca', deadlift: 'peso muerto' }[x])).join(', ')}` : '') + (dotsSpark.length > 2 ? chart({ type: 'spark', values: dotsSpark, color: '#f5c542' }, 34) : ''), ' data-act="go" data-go="fuerza" role="button" tabindex="0"')}
${kpi(`${M.streak.active}<small>días</small>`, 'Racha activa', `Mejor: ${M.streak.activeBest} · ${M.streak.daily} seguidos<div class="dots14">${days14.map(k => `<i class="${M.daily.has(k) ? 'on' : ''}${k === M.today ? ' td' : ''}"></i>`).join('')}</div>`)}
${kpi(`${M.level.lvl}<small>nivel</small>`, 'Experiencia', bar(M.level.into / M.level.need, 'linear-gradient(90deg,#f5c542,#fff0b3)') + `<div style="margin-top:6px">${nf(M.level.into, 0)} / ${nf(M.level.need, 0)} XP</div>`, ' data-act="go" data-go="logros" role="button" tabindex="0"')}
${kpi(last7 ? `${nf(last7.avg7, 1)}<small>kg</small>` : '—', 'Peso · media 7 días', (M.bwRate != null ? `${sign(M.bwRate, 2)} kg/sem` : 'Registra más pesajes') + (M.bws.length > 2 ? chart({ type: 'spark', values: M.bws.map(b => b.avg7), color: '#4f8dff' }, 34) : ''), ' data-act="go" data-go="cuerpo" role="button" tabindex="0"')}
</div>`;
    const L = liveGet();
    return `<p class="eyebrow cap">Hola, ${esc(S.prof.nombre)} · ${esc(dlong(M.today))}</p><h1 class="vt">${saludo()}</h1>${L ? liveBanner(L) : ''}${installCard()}${hero}${S.rt.size ? todayCard(true) : ''}${kp}${questsCard()}${weekCard()}${loadCard()}${volCard()}${evoCard()}${cmpCard()}${monthCard()}${aiCard()}`;
  }
  // Qué te acerca más al siguiente rango global: el grupo más flojo y el ejercicio que lo sube
  function globalNeed() {
    const g = M.global; if (!g || !g.nextLabel) return '';
    const groups = M.groups.filter(x => x.id !== 'core' && x.score != null).sort((a, b) => a.score - b.score);
    const tips = [];
    for (const gr of groups) {
      const ms = gr.m.map(id => M.muscles[id]).filter(m => m.score != null && m.need).sort((a, b) => a.score - b.score);
      if (ms.length) tips.push({ gr, m: ms[0] });
      if (tips.length >= 2) break;
    }
    if (!tips.length) return '';
    return `<div class="gneed"><div class="note">Lo que más te acerca a ${esc(g.nextLabel)}:</div>${tips.map(t => { const n = t.m.need;
      return `<button class="mrow" data-act="x" data-k="${esc(n.key)}"><span><b>${esc(t.gr.n === t.m.name ? t.m.name : t.gr.n + ' · ' + t.m.name)}</b> <span class="mute">R${t.m.rank.num} → R${t.m.rank.num + 1} ${esc(t.m.rank.nextName)}</span><br><span class="note">Tu ejercicio clave: ${esc(n.name)}</span></span><span>›</span></button>`; }).join('')}</div>`;
  }
  function saludo() {
    const w = M.ws[M.ws.length - 1]; const d = G.diffDays(w.day, M.today);
    return d === 0 ? 'Hoy ya has entrenado' : d === 1 ? 'Ayer entrenaste' : `Último entreno ${ago(w.day, M.today)}`;
  }
  function recList(rec, max = 8) {
    const by = new Map(); for (const r of rec) { if (!by.has(r.key)) by.set(r.key, r); }
    const arr = [...by.values()];
    return arr.length ? `<div class="chips">${arr.slice(0, max).map(r => `<button class="chip pr" data-act="x" data-k="${esc(r.key)}">${esc(r.name)}</button>`).join('')}${arr.length > max ? `<span class="chip mute">+${arr.length - max} más</span>` : ''}</div>` : '<p class="note">Ningún récord en este periodo.</p>';
  }
  function sumBlock(s, label) {
    return `<p><b>${s.n}</b> entreno${s.n === 1 ? '' : 's'} en ${s.days} día${s.days === 1 ? '' : 's'} · <b>${ton(s.vol)}</b> de volumen ${s.dvol != null ? `(<span class="${cls(s.dvol)}">${pct(s.dvol, 0)}</span> ${label})` : ''} · ${s.sets} series</p>
<h4>Récords</h4>${recList(s.rec)}
${s.better.length ? `<h4>Mejoraron su 1RM estimado</h4><div class="mini">${s.better.slice(0, 5).map(b => `<button class="mrow" data-act="x" data-k="${esc(b.key)}"><span>${esc(b.name)}</span><span class="num up">${pct(b.pct)}</span></button>`).join('')}</div>` : ''}
${s.worse.length ? `<h4>Bajaron más de un 5 %</h4><div class="mini">${s.worse.slice(0, 4).map(b => `<button class="mrow" data-act="x" data-k="${esc(b.key)}"><span>${esc(b.name)}</span><span class="num down">${pct(b.pct)}</span></button>`).join('')}</div>` : ''}
${s.stalled.length ? `<h4>Estancados</h4><div class="mini">${s.stalled.slice(0, 4).map(b => `<button class="mrow" data-act="x" data-k="${esc(b.key)}"><span>${esc(b.name)}</span><span class="mute">${b.stall.sessions} sesiones sin récord</span></button>`).join('')}</div>` : ''}`;
  }
  function weekCard() {
    const ch = M.weekChallenges;
    return `<div class="card"><h2>Últimos 7 días<small>vs. los 7 anteriores</small></h2>${sumBlock(M.weekSum, 'vs. semana anterior')}
<h4>Retos de la semana <span class="mute" style="font-weight:400">+150 XP cada uno</span></h4>
${ch.map(c => `<div class="chal ${c.done ? 'done' : ''}"><div class="ct"><span>${esc(c.t)}</span><span class="num">${c.unit === 'kg' ? ton(c.prog) + ' / ' + ton(c.goal) : nf(c.prog, 0) + ' / ' + nf(c.goal, 0)}</span></div>${bar(c.prog / c.goal, c.done ? 'var(--ok)' : 'linear-gradient(90deg,#f5c542,#fff0b3)')}</div>`).join('')}</div>`;
  }
  function loadCard() {
    const a = M.acwr;
    if (!a.enough) return `<div class="card"><h2>Carga de entrenamiento</h2><p class="note">Necesito al menos 3 semanas de historial para comparar tu carga reciente con la habitual.</p></div>`;
    const r = a.ratio, zl = { baja: ['Carga baja', 'var(--blue)', 'Esta semana has entrenado bastante menos que tu media. Bien si es una descarga; si no, toca retomar el ritmo.'], optima: ['Zona habitual', 'var(--ok)', 'Tu carga de esta semana está en línea con las últimas cuatro. Sigue así.'], alta: ['Carga alta', 'var(--warn)', 'Esta semana has subido bastante la carga. Vigila el descanso y el sueño.'], pico: ['Pico de carga', 'var(--bad)', 'Has hecho mucho más de lo habitual: más riesgo de fatiga acumulada. Considera bajar el volumen unos días.'] }[a.zone] || ['—', 'var(--mute)', ''];
    const pos = Math.min(r || 0, 2) / 2 * 100;
    return `<div class="card"><h2>Carga de entrenamiento<small>aguda : crónica</small></h2>
<div class="acw"><div class="num" style="font-size:40px;line-height:1;color:${zl[1]}">${nf(r, 2)}</div><div><b style="color:${zl[1]}">${zl[0]}</b><div class="note">${ton(a.acute)} en 7 días frente a una media de ${ton(a.chronic)} por semana en las últimas 4</div></div></div>
<div class="gauge"><i style="width:40%;background:linear-gradient(90deg,#1d3566,#4f8dff)"></i><i style="width:25%;background:linear-gradient(90deg,#2fbf6f,#47d98a)"></i><i style="width:10%;background:#f5c542"></i><i style="width:25%;background:linear-gradient(90deg,#ff8a6b,#ff5d73)"></i><b style="left:${pos}%"></b></div>
<div class="gl"><span>0</span><span style="left:40%">0,8</span><span style="left:65%">1,3</span><span style="left:75%">1,5</span><span style="left:100%">2</span></div>
<p>${zl[2]}</p>
${a.deload ? `<div class="banner" style="margin-top:8px"><b>Toca descarga pronto.</b> Llevas ${a.weeksInRow} semanas seguidas entrenando${a.stalled >= 2 ? ` y ${a.stalled} ejercicios estancados` : ''}. Una semana con la mitad de series y algo menos de peso suele ayudar a seguir progresando.</div>` : `<p class="note">${a.weeksInRow} semanas seguidas entrenando. Sin señales claras de necesitar descarga.</p>`}
<p class="note">Guía orientativa basada en volumen (kg × reps); no mide la fatiga real.</p></div>`;
  }
  function volCard() {
    const isW = V.vol === 'sem';
    const bars = isW ? M.weekly.map((w, i) => ({ label: (() => { const d = G.parseDay(w.start); return d.getDate() + '/' + (d.getMonth() + 1); })(), v: w.vol, hint: 'Semana del ' + dshort(w.start), color: '#7c5cff', dim: i !== M.weekly.length - 1 }))
      : M.monthly.map((m, i) => ({ label: G.parseDay(m.start).toLocaleDateString('es-ES', { month: 'short' }).replace('.', ''), v: m.vol, hint: G.parseDay(m.start).toLocaleDateString('es-ES', { month: 'long' }), color: '#7c5cff', dim: i !== M.monthly.length - 1 }));
    const arr = isW ? M.weekly : M.monthly; const cur = arr[arr.length - 1], prev = arr[arr.length - 2];
    return `<div class="card"><h2>Volumen</h2>${seg('vol', [['sem', 'Semanal'], ['mes', 'Mensual']], V.vol)}
<p class="note">${isW ? 'Esta semana (lun–dom)' : 'Este mes'}: <b class="num" style="font-size:17px;color:var(--ink)">${ton(cur.vol)}</b> · ${cur.n} entrenos · ${cur.sets} series${prev ? ` · ${isW ? 'semana' : 'mes'} anterior ${ton(prev.vol)}` : ''}</p>
${chart({ type: 'bar', bars, yFmt: v => v >= 1000 ? nf(v / 1000, 0) + 't' : nf(v, 0), label: 'Volumen' }, 190)}</div>`;
  }
  function evoCard() {
    let ser, yf, note = '';
    if (V.evo === 'dots') { ser = [{ color: '#f5c542', pts: M.evo.filter(s => s.dots).map(s => ({ x: s.day, y: s.dots })), area: true }]; yf = v => nf(v, 0); note = M.snapNow.dotsFull ? 'DOTS con la suma de tus 1RM estimados de sentadilla, banca y peso muerto.' : 'DOTS parcial: falta algún básico, así que el número aún no es comparable con un total completo.'; }
    else if (V.evo === 'peso') { ser = [{ name: 'Peso', color: '#5d6683', pts: M.bws.map(b => ({ x: b.fecha, y: b.kg })), line: false }, { name: 'Media 7 d', color: '#4f8dff', pts: M.bws.map(b => ({ x: b.fecha, y: b.avg7 })), area: true }]; yf = v => nf(v, 1); }
    else { ser = [{ color: M.global ? M.global.color : '#7c5cff', pts: M.evo.filter(s => s.global != null).map(s => ({ x: s.day, y: s.global })), area: true }]; yf = v => nf(v, 0); note = 'Puntuación global semana a semana (0–1000).'; }
    return `<div class="card"><h2>Evolución</h2>${seg('evo', [['global', 'Rango global'], ['dots', 'DOTS'], ['peso', 'Peso corporal']], V.evo)}
${chart({ type: 'line', series: ser, yFmt: yf, label: 'Evolución' }, 200)}<p class="note">${note}</p></div>`;
  }
  function cmpCard() {
    const idx = { '1s': 2, '1m': 3, '3m': 4, 'ini': 1 }[V.cmp]; const c = M.compare[idx], n = M.snapNow, o = c.snap;
    const row = (label, a, b, f, good = 1) => { const d = a != null && b != null ? b - a : null; return `<tr><td>${label}</td><td class="n">${a != null ? f(a) : '—'}</td><td class="n">${b != null ? f(b) : '—'}</td><td class="n ${good ? cls(d) : 'mute'}">${d != null ? sign(d, 1) : '—'}</td></tr>`; };
    const lifts = G.MAIN_LIFTS.filter(([id]) => n.lift[id]);
    const body = o ? `<div class="scroll"><table><thead><tr><th></th><th class="n">${esc(c.label === 'Primer día' ? dshort(c.day) : c.label.replace('Hace ', ''))}</th><th class="n">Hoy</th><th class="n">Cambio</th></tr></thead><tbody>
${row('Rango global', o.global, n.global, v => nf(v, 0))}
${row('DOTS', o.dots, n.dots, v => nf(v, 1))}
${lifts.map(([id, name]) => row(name + ' (1RM)', o.lift[id], n.lift[id], v => nf(v, 1))).join('')}
${row('Peso corporal', o.bw, n.bw, v => nf(v, 1), 0)}
${row('Volumen 7 días (t)', o.vol7 / 1000, n.vol7 / 1000, v => nf(v, 1))}
${row('Entrenos en 28 días', o.n28, n.n28, v => nf(v, 0))}
</tbody></table></div>` : `<p class="note">Aún no tienes historial de hace ${c.label.replace('Hace ', '').toLowerCase()}.</p>`;
    return `<div class="card"><h2>Hoy frente a…</h2>${seg('cmp', [['1s', '1 semana'], ['1m', '1 mes'], ['3m', '3 meses'], ['ini', 'Primer día']], V.cmp)}${body}</div>`;
  }
  function monthCard() {
    const cur = V.sum === 'mes'; const s = cur ? M.monthSum : M.prevMonthSum;
    const name = G.parseDay(s.a).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    return `<div class="card"><h2>Resumen mensual</h2>${seg('sum', [['mes', 'Este mes'], ['prev', 'Mes pasado']], V.sum)}<p class="mute cap" style="margin-top:0">${esc(name)}</p>${sumBlock(s, 'vs. mes anterior' + (cur ? ' completo' : ''))}</div>`;
  }
  function aiCard() {
    return `<div class="card"><h2>Análisis con IA</h2>
<p class="note" style="margin-top:0">Copia un resumen de tus números con las instrucciones y pégalo en Claude (o en tu IA favorita).</p>
<div class="btns"><button class="btn pri" data-act="ai" data-mode="semana">Analizar mi semana</button><button class="btn" data-act="ai" data-mode="consejos">Pedir consejos</button></div>
<textarea class="in mono" id="aiOut" readonly hidden rows="6" aria-label="Texto para la IA"></textarea></div>`;
  }
  function aiHtml(t) {
    return String(t).split(/\n+/).map(l => l.trim()).filter(Boolean).map(l => {
      const b = l.replace(/^#+\s*/, '');
      if (/^#+\s/.test(l)) return `<h4>${esc(b)}</h4>`;
      if (/^[-*•]\s/.test(l)) return `<li>${fmtInline(l.slice(2))}</li>`;
      if (/^\d+[.)]\s/.test(l)) return `<li>${fmtInline(l.replace(/^\d+[.)]\s/, ''))}</li>`;
      return `<p>${fmtInline(l)}</p>`;
    }).join('').replace(/(<li>.*?<\/li>)+/g, m => `<ul>${m}</ul>`);
  }
  const fmtInline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  /* ================= ENTRENOS ================= */
  function vEntrenos() {
    if (!M.ws.length) return emptyStart();
    const c = M.consistency, list = [...M.ws].reverse();
    let html = '', lastMonth = '';
    for (const w of list.slice(0, V.listN)) {
      const mk = w.day.slice(0, 7);
      if (mk !== lastMonth) { lastMonth = mk; html += `<h3 class="mh">${esc(G.parseDay(w.day).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }))}</h3>`; }
      html += wRow(w);
    }
    return `<h1 class="vt">Entrenos</h1>
<div class="card"><h2>Calendario<small>últimos 6 meses</small></h2>${heatmap(M.daily, M.today, 26)}
<div class="kpis" style="margin-top:12px">${kpi(nf(c.d30, 0) + '<small>%</small>', 'Últimos 30 días', `<span class="mute">${c.last30} de ${Math.min(30, c.totalDays)}</span>`)}${kpi(nf(c.all, 0) + '<small>%</small>', 'Constancia total', `<span class="mute">${c.days} de ${c.totalDays} días</span>`)}
${kpi(M.streak.daily + '<small>días</small>', 'Racha diaria', `<span class="mute">Mejor: ${M.streak.dailyBest}</span>`)}${kpi(M.streak.weeks + '<small>sem.</small>', 'Semanas con 3+ entrenos', '<span class="mute">seguidas</span>')}</div></div>
<div class="card list">${html}${list.length > V.listN ? `<button class="btn wide" data-act="more" style="margin-top:10px">Ver ${Math.min(30, list.length - V.listN)} más</button>` : ''}</div>`;
  }

  function sheetSession(id) {
    openSheet('Entreno', () => {
      const w = M && M.wById.get(id); if (!w) return '<p class="empty">Este entreno ya no existe.</p>';
      const C = G.sessionCompare(M, id);
      const cmpBlock = (c, title) => !c ? '' : `<div class="card"><h2>${title}<small>${esc(dfmt(c.w.day))}</small></h2>
<div class="scroll"><table><tbody>
<tr><td>Volumen</td><td class="n">${ton(c.w.vol)} → ${ton(w.vol)}</td><td class="n ${cls(c.dvol)}">${pct(c.dvol)}</td></tr>
<tr><td>Series</td><td class="n">${c.w.nSets} → ${w.nSets}</td><td class="n ${cls(c.dsets)}">${sign(c.dsets, 0)}</td></tr>
<tr><td>Repeticiones</td><td class="n">${c.w.nReps} → ${w.nReps}</td><td class="n ${cls(c.dreps)}">${sign(c.dreps, 0)}</td></tr>
${c.ddur != null ? `<tr><td>Duración</td><td class="n">${c.w.durMin} → ${w.durMin} min</td><td class="n mute">${sign(c.ddur, 0)} min</td></tr>` : ''}
${c.ddens != null ? `<tr><td>Densidad</td><td class="n">${nf(c.w.density, 0)} → ${nf(w.density, 0)} kg/min</td><td class="n ${cls(c.ddens)}">${pct(c.ddens)}</td></tr>` : ''}
</tbody></table></div>
${c.ex.length ? `<h4>1RM estimado por ejercicio</h4><div class="mini">${c.ex.map(e => `<button class="mrow" data-act="x" data-k="${esc(e.key)}"><span>${esc(e.name)}</span><span class="num ${cls(e.d)}">${nf(e.from, 1)} → ${nf(e.to, 1)} (${pct(e.d)})</span></button>`).join('')}</div>` : ''}</div>`;
      const prs = (() => {
        if (!w.prs.length) return '';
        const by = new Map(); for (const p of w.prs) { if (!by.has(p.key)) by.set(p.key, []); by.get(p.key).push(p); }
        const T = p => p.type === 'e1' ? `1RM est. ${kg(p.value)}` : p.type === 'peso' ? `peso ${kg(p.value)}` : p.type === 'reps' ? `${p.r} reps con ${kg(p.value)}` : `volumen ${ton(p.value)}`;
        return `<div class="card"><h2>Récords batidos<small>${by.size} ejercicio${by.size > 1 ? 's' : ''}</small></h2>${[...by.entries()].map(([k, arr]) => `<button class="mrow" data-act="x" data-k="${esc(k)}"><span><b>${esc(arr[0].name)}</b><br><span class="note">${arr.map(T).join(' · ')}</span></span><span class="chip pr">Récord</span></button>`).join('')}</div>`;
      })();
      const exs = w.exs.map(X => {
        const en = X.en; const lifts = ['w', 'bw', 'as'].includes(en.kind);
        let n = 0;
        const rows = X.sets.map(s => { const lbl = s.tp === 'w' ? 'C' : String(++n) + (TP[s.tp] ? ' ' + TP[s.tp] : ''); const rk = s.sc != null ? G.rankOf(s.sc) : null;
          return `<tr class="${s.tp === 'w' ? 'dim' : ''}"><td>${lbl}</td><td class="n">${kindW(en, s)}</td><td class="n">${en.kind === 't' || en.kind === 'd' ? '' : s.r}</td><td class="n">${s.rpe != null ? nf(s.rpe, 1) : ''}</td>${lifts ? `<td class="n">${s.e1 ? nf(s.e1, 1) + (s.r > 10 ? '*' : '') : ''}</td><td class="n">${rk ? `<span style="color:${rk.color}">${esc(rk.label)}</span> <span class="mute">${nf(s.sc, 0)}</span>` : ''}</td>` : ''}</tr>`; }).join('');
        return `<div class="card exb"><button class="exh" data-act="x" data-k="${esc(X.key)}"><span><b>${esc(en.es)}</b><br><span class="note">${en.prim.map(MN).join(', ') || '—'}${en.sec.length ? ' · ' + en.sec.map(MN).join(', ') : ''}</span></span>${X.prs && X.prs.length ? '<span class="chip pr">Récord</span>' : X.first ? '<span class="chip">Nuevo</span>' : ''}</button>
${X.nota ? `<p class="note">${esc(X.nota)}</p>` : ''}
<div class="scroll"><table class="sets"><thead><tr><th>Serie</th><th class="n">${en.kind === 'bw' ? 'Lastre' : en.kind === 'as' ? 'Asist.' : en.kind === 't' ? 'Tiempo' : en.kind === 'd' ? 'Distancia' : 'kg'}</th><th class="n">${en.kind === 't' || en.kind === 'd' ? '' : 'Reps'}</th><th class="n">RPE</th>${lifts ? '<th class="n">1RM est.</th><th class="n">Puntos</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>
${lifts && X.vol ? `<p class="note">Volumen ${ton(X.vol)} · ${X.work} series efectivas</p>` : ''}</div>`;
      }).join('');
      return `<p class="eyebrow cap" style="margin:14px 2px 0">${esc(dlong(w.day))}${w.ini.length > 10 ? ' · ' + esc(w.ini.slice(11, 16)) : ''} <span class="tag">${esc({ csv: 'Hevy CSV', captura: 'Captura', manual: 'Manual', ia: 'Captura', texto: 'Pegado', app: 'En directo' }[w.src] || w.src || '')}</span></p>
<h1 class="vt" style="margin-top:4px">${esc(w.t || 'Entreno')}</h1>
${w.nota ? `<p class="mute">${esc(w.nota)}</p>` : ''}
<div class="grid3 kp3">${kpi(ton(w.vol), 'Volumen')}${kpi(w.nSets, 'Series')}${kpi(w.nReps, 'Reps')}${kpi(w.durMin ? w.durMin + '<small>min</small>' : '—', 'Duración')}${kpi(w.density ? nf(w.density, 0) : '—', 'kg / minuto')}${kpi('+' + w.xp, 'XP')}</div>
<p class="note">Volumen = kg × reps sin calentamientos; en dominadas y fondos cuenta tu peso corporal. * = más de 10 reps, 1RM menos fiable.</p>
${prs}${cmpBlock(C.prev, 'Frente a la última vez')}${C.week && (!C.prev || C.week.w !== C.prev.w) ? cmpBlock(C.week, 'Frente a la semana pasada') : C.week ? '<p class="note">La última vez que hiciste esta rutina fue la semana pasada.</p>' : ''}${!C.prev ? '<p class="note">No hay una sesión anterior de esta rutina para comparar.</p>' : ''}
${exs}
<div class="btns"><button class="btn pri" data-act="sharew" data-id="${esc(id)}">Compartir</button><button class="btn" data-act="wrepeat" data-id="${esc(id)}">Repetir entreno</button><button class="btn" data-act="wroutine" data-id="${esc(id)}">Guardar como rutina</button><button class="btn" data-act="editw" data-id="${esc(id)}">Editar</button><button class="btn" data-act="copyw" data-id="${esc(id)}">Copiar como texto</button><button class="btn ghost bad" data-act="delw" data-id="${esc(id)}" data-confirm="¿Borrar este entreno? Toca otra vez">Borrar</button></div>`;
    });
  }

  /* ================= FUERZA ================= */
  function vFuerza() {
    if (!M.ws.length) return emptyStart();
    const sn = M.snapNow;
    const dots = `<div class="card"><h2>Puntuación DOTS<small>${sn.dotsFull ? 'básicos' : 'parcial'}</small></h2>
<div class="dotsr"><div class="num" style="font-size:44px;line-height:1">${sn.dots ? nf(sn.dots, 1) : '—'}</div><div class="grow">${[['squat', 'Sentadilla'], ['bench', 'Banca'], ['deadlift', 'Peso muerto']].map(([id, n]) => `<div class="mrow" style="cursor:default"><span>${n}</span><span class="num">${sn.lift[id] ? kg(sn.lift[id]) : '<span class="mute">sin datos</span>'}</span></div>`).join('')}</div></div>
<p class="note">Suma de tus 1RM estimados × coeficiente DOTS para ${nf(M.bwNow, 1)} kg. ${sn.dotsFull ? '' : 'Falta algún básico con barra, así que es parcial.'} Total estimado ${kg(sn.total, 0)}.</p></div>`;
    const q = G.norm(V.fz.q);
    let list = M.exList.filter(st => !q || G.norm(st.name).includes(q) || G.norm(st.key).includes(q));
    if (V.fz.f === 'rango') list = list.filter(s => s.rank);
    if (V.fz.f === 'estancados') list = list.filter(s => s.stall);
    if (V.fz.sort === 'rango') list = [...list].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    else if (V.fz.sort === 'nombre') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    else if (V.fz.sort === 'frecuencia') list = [...list].sort((a, b) => b.count - a.count);
    return `<h1 class="vt">Rangos</h1>${rkSwitch('fuerza')}${rcCta()}${dots}
<div class="card"><input class="in" id="fzq" type="search" placeholder="Buscar ejercicio" value="${esc(V.fz.q)}" data-fresh="1" autocomplete="off" aria-label="Buscar ejercicio">
${seg('fzf', [['todos', 'Todos'], ['rango', 'Con rango'], ['estancados', 'Estancados']], V.fz.f)}
<div class="sortr"><label class="note" for="fzs">Ordenar</label><select class="in" id="fzs" data-fresh="1" style="width:auto;min-height:38px">${[['reciente', 'Más reciente'], ['rango', 'Rango'], ['frecuencia', 'Más hechos'], ['nombre', 'Nombre']].map(([v, l]) => `<option value="${v}" ${V.fz.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
<div id="fzlist">${list.length ? list.map(xRow).join('') : '<p class="empty">Ningún ejercicio coincide.</p>'}</div></div>`;
  }

  function sheetExercise(key) {
    openSheet('Ejercicio', () => {
      const st = M && M.ex.get(key); if (!st) return '<p class="empty">Sin datos de este ejercicio.</p>';
      const en = st.en, rk = st.rank, b = st.best;
      const base = en.std ? en.std.split(':')[0] : null;
      const stdNote = !en.std ? 'Sin estándar público fiable para este ejercicio: no tiene rango, pero sí todas sus estadísticas.' : st.exact ? 'Estándar de Strength Level para tu peso corporal.' : `Estándar aproximado, derivado del de ${G.BASE_NAME[base] || base}. Las máquinas y poleas varían mucho entre gimnasios.`;
      const fmtW = w => en.kind === 'bw' ? (w > 0 ? '+' + nf(w, 2) + ' kg' : 'sin lastre') : en.kind === 'as' ? `asist. ${nf(w, 2)} kg` : kg(w, 2);
      const head = `<div class="xhero">${medal(rk, 150, { ring: !!rk })}<h1 class="vt">${esc(st.name)}</h1>
<div class="note">${en.prim.map(MN).join(', ') || '—'}${en.sec.length ? ' · ' + en.sec.map(MN).join(', ') : ''}</div>
${rk ? `<div class="xrk" style="color:${rk.color}">${esc(rk.label)} <span class="num mute" style="font-size:20px"><span data-count="${Math.round(st.score)}">${nf(st.score, 0)}</span> pts</span></div><p class="rmsg">${esc(RANK_MSG[rk.r])}</p>${bar(rk.pct, `linear-gradient(90deg,${rk.color},${U.metal(rk.r)[0]})`)}<div class="note" style="margin-top:6px">${rk.nextLabel ? `${nf(Math.ceil(rk.toNext), 0)} pts para ${esc(rk.nextLabel)}` : 'Rango máximo'}${st.level ? ' · Strength Level: ' + esc(st.level) : ''}</div>` : ''}</div>
<p class="note" style="text-align:center">${stdNote}</p>`;
      const need = rk && rk.nextLabel ? `<div class="card nextc"><div class="nxm">${medal(null, 64)}</div><div class="grow"><div class="l">Siguiente</div><b>${esc(rk.nextLabel)}</b><div class="note">Te faltan <b class="num" style="color:var(--ink)">${nf(Math.ceil(rk.toNext), 0)}</b> puntos. Lo que hay que levantar es secreto: sigue sumando y lo descubrirás.</div>${st.nextDate ? `<div class="note">A tu ritmo actual, hacia el <b>${esc(dfmt(st.nextDate, { day: 'numeric', month: 'long' }))}</b> (estimación).</div>` : ''}</div></div>` : '';
      const reco = st.reco ? `<div class="card"><h2>Próxima sesión<small>doble progresión</small></h2><p style="font-size:17px;margin:0">${esc(st.reco.txt)}</p><p class="note">La última vez: ${esc(dfmt(st.reco.base.day))}, ${st.reco.base.sets} series efectivas.</p></div>` : '';
      const pts = st.sessions.filter(s => s.e1 > 0);
      const ch = pts.length ? `<div class="card"><h2>1RM estimado<small>${pts.length} sesiones</small></h2>
${chart({ type: 'line', label: '1RM estimado', yFmt: v => nf(v, 0), series: [{ name: '1RM est.', color: rk ? rk.color : '#7c5cff', pts: pts.map(s => ({ x: s.day, y: s.e1 })), area: true }, { name: en.kind === 'w' ? 'Peso máx.' : 'Carga máx.', color: '#5d6683', dash: true, pts: st.sessions.filter(s => s.top > 0).map(s => ({ x: s.day, y: s.top })) }], refs: [] }, 220)}
<p class="note"><span style="color:${rk ? rk.color : '#7c5cff'}">━</span> 1RM estimado por sesión · <span class="mute">┅</span> ${en.kind === 'w' ? 'peso más alto movido' : 'carga total más alta'}. Toca la gráfica para ver valores.</p></div>` : '';
      const ks = `<div class="kpis">
${kpi(b ? kg(b.e1) : '—', 'Mejor 1RM estimado', b ? `<span class="mute">${esc(dshort(b.day))}${b.r > 10 ? ' · <span class="warn">menos fiable (+10 reps)</span>' : ''}</span>` : '')}
${kpi(b ? `${en.kind === 'w' ? nf(b.w, 2) : kindW(en, b)} × ${b.r}` : '—', 'Mejor serie', b ? `<span class="mute">${esc(dshort(b.day))}</span>` : '')}
${kpi(st.relative ? '×' + nf(st.relative, 2) : '—', 'Fuerza relativa', '<span class="mute">1RM / peso corporal</span>')}
${kpi(st.rate ? sign(st.rate.kgw, 2) + '<small>kg/sem</small>' : '—', 'Ritmo de progreso', st.rate ? `<span class="${cls(st.rate.pctw)}">${pct(st.rate.pctw, 1)} por semana</span>` : '<span class="mute">Faltan sesiones</span>')}
${kpi(st.count, 'Sesiones', `<span class="mute">desde ${esc(dshort(st.firstDay))}</span>`)}
${kpi(esc(ago(st.lastDay, M.today)), 'Última vez', `<span class="mute">${esc(dshort(st.lastDay))}</span>`)}</div>`;
      const stall = st.stall ? `<div class="card warnc"><h2>Estancado</h2><p>${st.stall.sessions} sesiones y ${st.stall.days} días sin mejorar tu 1RM estimado (${kg(st.stall.best)}, ${esc(dshort(st.stall.since))}).</p>
<ul><li>Cambia de rango de reps unas semanas (si haces 8–10, prueba 5–6 con más peso).</li><li>Añade una serie o haz este ejercicio una vez más por semana.</li><li>Si llevas muchas semanas sin descanso, haz una semana de descarga.</li><li>Revisa sueño, proteína y calorías: con déficit es difícil progresar.</li></ul></div>` : '';
      const proj = st.proj ? `<div class="card"><h2>Proyección<small>ritmo de las últimas semanas</small></h2><div class="grid3">${st.proj.map(p => kpi(nf(p.e1, 1), `En ${p.wk} semanas`, `<span class="${cls(p.e1 - b.e1)}">${sign(p.e1 - b.e1, 1)} kg</span>`)).join('')}</div>
<p class="note">Extrapolación lineal de ${st.rate.n} sesiones desde el ${esc(dshort(st.rate.from))}. En principiantes el progreso suele frenarse con el tiempo: tómala como optimista.</p></div>` : '';
      const forms = b ? (() => { const all = G.e1rmAll(b.load, b.r); return `<div class="card"><h2>1RM por fórmula<small>${en.kind === 'w' ? kg(b.w, 2) : kg(b.load, 1) + ' totales'} × ${b.r}</small></h2><table><tbody>${Object.entries(all).map(([k, v]) => `<tr${k === 'Media' ? ' style="font-weight:700"' : ''}><td>${k}</td><td class="n">${kg(v)}</td></tr>`).join('')}</tbody></table>${b.r > 10 ? '<p class="note warn">Serie de más de 10 reps: las fórmulas se separan y la estimación es menos fiable.</p>' : ''}</div>`; })() : '';
      const lt = st.loadTable ? `<div class="card"><h2>Tabla de cargas<small>según tu mejor 1RM</small></h2><table><thead><tr><th>Reps</th><th class="n">${en.kind === 'bw' ? 'Lastre' : en.kind === 'as' ? 'Asistencia' : 'Peso'}</th><th class="n">% 1RM</th></tr></thead><tbody>${st.loadTable.map(r => `<tr><td>${r.r}</td><td class="n">${en.kind === 'bw' && r.w <= 0 ? 'sin lastre' : en.kind === 'as' && r.w <= 0 ? 'sin asistencia' : kg(Math.max(0, r.w), 1)}</td><td class="n">${nf(r.load / b.e1 * 100, 0)} %</td></tr>`).join('')}</tbody></table></div>` : '';
      const rr = Object.keys(st.repRec).length ? `<div class="card"><h2>Récords por repeticiones</h2><table><thead><tr><th>Reps</th><th class="n">Mejor</th><th class="n">Fecha</th></tr></thead><tbody>${Array.from({ length: 12 }, (_, i) => i + 1).map(r => { const x = st.repRec[r]; return `<tr><td>${r}</td><td class="n">${x ? (en.kind === 'w' ? kg(x.w, 2) : kindW(en, x)) + (x.r > r ? ` <span class="mute">(${x.r})</span>` : '') : '—'}</td><td class="n mute">${x ? esc(dshort(x.day)) : ''}</td></tr>`; }).join('')}</tbody></table><p class="note">Mejor peso movido al menos esas reps; entre paréntesis, las reps reales si fueron más.</p></div>` : '';
      const vr = st.volSess ? `<div class="card"><h2>Récords de volumen</h2><div class="kpis">${kpi(ton(st.volSess.v), 'En una sesión', `<span class="mute">${esc(dshort(st.volSess.day))}</span>`)}${st.volSet ? kpi(ton(st.volSet.v), 'En una serie', `<span class="mute">${kindW(en, st.volSet)} × ${st.volSet.r}</span>`) : ''}</div></div>` : '';
      const norm = st.score != null && M.startDay ? `<div class="card"><h2>Frente a lo normal</h2><p>${vsNormal(st.score)}</p><p class="note">Según Strength Level, un principiante lleva ~1 mes, un novato ~6 meses y un intermedio ~2 años entrenando. Percentil aprox.: ${nf(G.percentile(st.score), 0)}.</p></div>` : '';
      const hist = `<div class="card"><h2>Historial</h2>${[...st.sessions].reverse().slice(0, 20).map(s => `<button class="mrow" data-act="w" data-id="${esc(s.wid)}"><span><b>${esc(dfmt(s.day))}</b><br><span class="note">${s.sets.filter(x => x.tp !== 'w').map(x => setTxt(en, x)).join(', ') || '—'}</span></span><span class="num">${s.e1 ? nf(s.e1, 1) : ''}</span></button>`).join('')}</div>`;
      return head + (exFig(key) || exPhoto(key)) + `<div class="btns cen" style="margin-top:0"><button class="btn sm" data-act="guide" data-k="${esc(key)}">Ver técnica</button></div>` + need + reco + ch + ks + stall + proj + norm + forms + lt + rr + vr + hist + `<div class="btns"><button class="btn" data-act="guide" data-k="${esc(key)}">Técnica y alternativas</button><button class="btn" data-act="editx" data-k="${esc(key)}">Editar nombre y músculos</button></div>`;
    }, { after: (sb, Sh) => { if (!Sh.counted) { Sh.counted = true; countUp(sb); } else sb.classList.add('still'); const st = M && M.ex.get(key); Sh.el.style.setProperty('--sg', st && st.rank ? U.alpha(U.metal(st.rank.r)[1], .22) : 'rgba(255,255,255,.04)'); } });
  }

  /* ================= MÚSCULOS ================= */
  function musColor(m) {
    if (V.mus === 'rango') return m.rank ? m.rank.color : '#262a33';
    if (V.mus === 'recup') { const r = M.recovery && M.recovery[m.id]; return r ? recColor(r) : '#262a33'; }
    const [lo, hi] = m.target; const v = m.sets7;
    return v <= 0 ? '#262a33' : v < lo / 2 ? '#4a3a12' : v < lo ? '#c9951c' : v <= hi ? '#2fbf6f' : '#7c5cff';
  }
  function vMusculos() {
    if (!M.ws.length) return emptyStart();
    const ms = Object.values(M.muscles); const colors = {}; for (const m of ms) colors[m.id] = musColor(m);
    const legend = V.mus === 'recup' ? `<div class="lg"><span><i style="background:#ff5d73"></i>Cansado</span><span><i style="background:#f5c542"></i>Recuperando</span><span><i style="background:#2fbf6f"></i>Listo</span><span><i style="background:#24543a"></i>Sin entrenar 7 días</span></div>` : V.mus === 'rango' ? `<div class="lg">${G.GROUP_NAMES.map((n, i) => `<span><i style="background:${G.GROUP_COLORS[i]}"></i>${esc(G.RANKS[i * 2])}–${esc(G.RANKS[i * 2 + 1])} (${i * 2 + 1}–${i * 2 + 2})</span>`).join('')}<span><i style="background:#262a33"></i>Sin datos</span></div>`
      : `<div class="lg"><span><i style="background:#262a33"></i>0</span><span><i style="background:#4a3a12"></i>Muy bajo</span><span><i style="background:#c9951c"></i>Bajo</span><span><i style="background:#2fbf6f"></i>En rango</span><span><i style="background:#7c5cff"></i>Por encima</span></div>`;
    const sw = M.strongest, wk = M.weakest;
    const bals = M.balances.map(b => {
      const tot = b.A + b.B; const pa = tot ? b.A / tot : 0.5;
      return `<div class="bal"><div class="ct"><b>${b.name}</b><span class="num ${b.empty ? 'mute' : b.ok ? 'ok' : 'warn'}">${b.ratio != null ? nf(b.ratio, 2) + ' : 1' : '—'}</span></div>
<div class="bb"><i style="width:${(pa * 100).toFixed(1)}%"></i><span style="left:${(b.lo / (1 + b.lo) * 100).toFixed(1)}%"></span><span style="left:${(b.hi / (1 + b.hi) * 100).toFixed(1)}%"></span></div>
<div class="ct note"><span>${b.an} ${nf(b.A, 1)}</span><span>${b.empty ? 'sin datos' : b.ok ? 'equilibrado' : b.ratio > b.hi ? 'domina ' + b.an.toLowerCase() : 'domina ' + b.bn.toLowerCase()}</span><span>${b.bn} ${nf(b.B, 1)}</span></div></div>`;
    }).join('');
    return `<h1 class="vt">Rangos</h1>${rkSwitch('musculos')}${rcCta()}
<div class="card">${seg('mus', [['rango', 'Rango'], ['vol', 'Volumen 7 d'], ['recup', 'Recuperación']], V.mus)}${bodyMap(colors)}${legend}<p class="note" style="text-align:center">Toca un músculo para ver su detalle.</p></div>
${sw ? `<div class="kpis"><button class="kpi tl" data-act="m" data-m="${sw.id}"><div class="l">Más fuerte</div><div class="v" style="font-size:24px;color:${sw.rank.color}">${esc(sw.name)}</div><div class="d mute">${esc(sw.rank.label)} · ${nf(sw.score, 0)}</div></button>${wk ? `<button class="kpi tl" data-act="m" data-m="${wk.id}"><div class="l">Más flojo</div><div class="v" style="font-size:24px;color:${wk.rank.color}">${esc(wk.name)}</div><div class="d mute">${esc(wk.rank.label)} · ${nf(wk.score, 0)}</div></button>` : ''}</div>` : ''}
<div class="card"><h2>Equilibrios<small>series efectivas, 28 días</small></h2>${bals}<p class="note">Las marcas indican la zona equilibrada (orientativa). Superior/inferior y delantera/trasera se comparan por músculo, no en total.</p></div>
<div class="card"><h2>Series por semana<small>últimos 7 días</small></h2><p class="note" style="margin-top:0">Principal cuenta 1, secundario 0,5. Rangos orientativos para ganar músculo.</p>
${ms.map(m => { const [lo, hi] = m.target; const mx = Math.max(hi * 1.3, m.sets7); return `<button class="mus" data-act="m" data-m="${m.id}"><div class="ct"><b>${esc(m.name)}</b>${m.rank ? `<span style="color:${m.rank.color};font-weight:600;font-size:13px">${esc(m.rank.label)}</span>` : '<span class="mute" style="font-size:13px">sin rango</span>'}</div>
<div class="sb2"><i style="width:${(m.sets7 / mx * 100).toFixed(1)}%;background:${m.sets7 <= 0 ? '#262a33' : m.sets7 < lo ? '#c9951c' : m.sets7 <= hi ? '#2fbf6f' : '#ff5d73'}"></i><span style="left:${(lo / mx * 100).toFixed(1)}%;width:${((hi - lo) / mx * 100).toFixed(1)}%"></span></div>
<div class="ct note"><span><b class="num" style="color:var(--ink);font-size:15px">${nf(m.sets7, 1)}</b> series (objetivo ${lo}–${hi})</span><span>${nf(m.freq, 1)}×/sem · ${m.since == null ? 'nunca' : esc(ago(m.last, M.today))}</span></div></button>`; }).join('')}</div>`;
  }
  function sheetMuscle(id) {
    openSheet(MN(id), () => {
      const m = M.muscles[id]; if (!m) return '';
      const [lo, hi] = m.target;
      return `<div class="xhero">${medal(m.rank, 140, { ring: !!m.rank })}<h1 class="vt">${esc(m.name)}</h1>${m.rank ? `<div class="xrk" style="color:${m.rank.color}">${esc(m.rank.label)} <span class="num mute" style="font-size:20px">${nf(m.score, 0)} pts</span></div><p class="rmsg">${esc(RANK_MSG[m.rank.r])}</p>${bar(m.rank.pct, `linear-gradient(90deg,${m.rank.color},${U.metal(m.rank.r)[0]})`)}<div class="note" style="margin-top:6px">${m.rank.nextLabel ? `${nf(Math.ceil(m.rank.toNext), 0)} pts para ${esc(m.rank.nextLabel)}` : ''}</div>` : '<p class="note">Sin rango: no hay ejercicios con estándar donde sea el músculo principal.</p>'}</div>
${m.need ? `<div class="card nextc"><div class="nxm">${medal(null, 64)}</div><div class="grow"><div class="l">Siguiente</div><b>${esc(m.rank.nextLabel)}</b><div class="note">El rango de ${esc(m.name.toLowerCase())} es la media de tus 2 mejores ejercicios. Tu ejercicio clave: <b style="color:var(--ink)">${esc(m.need.name)}</b>.</div></div></div>` : ''}
<div class="kpis">${kpi(nf(m.sets7, 1), 'Series últimos 7 días', `<span class="mute">objetivo ${lo}–${hi}</span>`)}${kpi(nf(m.avg4, 1), 'Media semanal (4 sem.)')}${kpi(nf(m.freq, 1) + '<small>×/sem</small>', 'Frecuencia')}${kpi(m.since == null ? '—' : m.since === 0 ? 'Hoy' : m.since + '<small>días</small>', 'Desde la última vez')}</div>
<div class="card"><h2>Series por semana</h2>${chart({ type: 'bar', label: 'Series por semana', bars: m.weeks.map((v, i) => ({ v, label: '', hint: 'Semana', color: v < lo ? '#f5c542' : v <= hi ? '#47d98a' : '#ff5d73', dim: i !== m.weeks.length - 1 })), refs: [{ y: lo }, { y: hi }], yFmt: v => nf(v, 0) }, 160)}<p class="note">Últimas 12 semanas (lun–dom). Líneas: rango orientativo.</p></div>
<div class="card"><h2>Ejercicios</h2>${m.scored.length ? '<p class="note" style="margin-top:0">El rango del músculo es la media de tus 2 mejores ejercicios donde es principal.</p>' : ''}${m.exs.length ? m.exs.map(xRow).join('') : '<p class="empty">Todavía no has entrenado este músculo.</p>'}</div>`;
    }, { after: (sb, Sh) => { const m = M && M.muscles[id]; Sh.el.style.setProperty('--sg', m && m.rank ? U.alpha(U.metal(m.rank.r)[1], .22) : 'rgba(255,255,255,.04)'); } });
  }

  /* ================= CUERPO ================= */
  const MF = [['cuello', 'Cuello'], ['hombros', 'Hombros'], ['pecho', 'Pecho'], ['brazo', 'Brazo'], ['antebrazo', 'Antebrazo'], ['cintura', 'Cintura'], ['cadera', 'Cadera'], ['muslo', 'Muslo'], ['gemelo', 'Gemelo']];
  function vCuerpo() {
    const bws = M.bws, last = bws[bws.length - 1], first = bws[0];
    const lastM = M.meas[M.meas.length - 1] || {};
    const wl = `<div class="card"><h2>Peso corporal</h2>
<div class="kpis">${kpi(last ? nf(last.avg7, 1) + '<small>kg</small>' : '—', 'Media 7 días', last ? `<span class="mute">último: ${kg(last.kg)} · ${esc(dshort(last.fecha))}</span>` : '')}${kpi(M.bwRate != null ? sign(M.bwRate, 2) + '<small>kg/sem</small>' : '—', 'Ritmo de cambio', M.bwRate != null ? '<span class="mute">últimas 4 semanas</span>' : '<span class="mute">Faltan pesajes</span>')}</div>
${first && last && first !== last ? `<p class="note">Desde el ${esc(dshort(first.fecha))}: <b>${sign(last.kg - first.kg, 1)} kg</b></p>` : ''}
${last && last.nota ? `<p class="note warn">${esc(last.nota)}</p>` : ''}
<form class="frm" data-form="bw"><div class="grid2"><div><label class="f" for="bwd">Fecha</label><input class="in" id="bwd" type="date" value="${M.today}" max="${M.today}" required></div><div><label class="f" for="bwk">Peso (kg)</label><input class="in" id="bwk" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="${last ? nf(last.kg, 1) : '73'}" required></div></div>
<button class="btn pri wide" style="margin-top:10px">Guardar peso</button></form>
${bws.length ? chart({ type: 'line', label: 'Peso corporal', yFmt: v => nf(v, 1), series: [{ name: 'Peso', color: '#7d828e', pts: bws.map(b => ({ x: b.fecha, y: b.kg })), line: false, r: 3.5 }, { name: 'Media 7 d', color: '#4f8dff', pts: bws.map(b => ({ x: b.fecha, y: b.avg7 })), area: true }] }, 190) : ''}
${bws.length ? `<details><summary>Historial (${bws.length})</summary>${[...bws].reverse().slice(0, 60).map(b => `<div class="mrow" style="cursor:default"><span>${esc(dfmt(b.fecha))}</span><span><b class="num">${kg(b.kg)}</b> <button class="btn sm ghost" data-act="delbw" data-d="${esc(b.fecha)}" data-confirm="¿Borrar?" aria-label="Borrar pesaje">×</button></span></div>`).join('')}</details>` : ''}</div>`;
    const meas = `<div class="card"><h2>Medidas<small>cm</small></h2>
<form class="frm" data-form="me"><label class="f" for="med">Fecha</label><input class="in" id="med" type="date" value="${M.today}" max="${M.today}">
<div class="grid3">${MF.map(([k, l]) => `<div><label class="f" for="m_${k}">${l}</label><input class="in" id="m_${k}" type="number" inputmode="decimal" step="0.1" min="0" max="250" placeholder="${lastM[k] ? nf(lastM[k], 1) : ''}"></div>`).join('')}</div>
<p class="note">Mide en frío, por la mañana. Brazo contraído, cintura a la altura del ombligo, cuello bajo la nuez. ${M.sex === 'm' ? 'Para el % de grasa necesito cuello, cintura y cadera.' : 'Para el % de grasa necesito cuello y cintura.'}</p>
<button class="btn pri wide">Guardar medidas</button></form>
${Object.keys(M.measDelta).length ? `<table style="margin-top:12px"><thead><tr><th></th><th class="n">Inicio</th><th class="n">Ahora</th><th class="n">Cambio</th></tr></thead><tbody>${MF.filter(([k]) => M.measDelta[k]).map(([k, l]) => { const d = M.measDelta[k]; return `<tr><td>${l}</td><td class="n">${nf(d.from, 1)}</td><td class="n">${nf(d.to, 1)}</td><td class="n ${k === 'cintura' ? cls(-d.d) : cls(d.d)}">${sign(d.d, 1)}</td></tr>`; }).join('')}</tbody></table>`
        : M.meas.length ? '<p class="note">Con dos registros verás los cambios.</p>' : ''}
${M.meas.length ? `<details><summary>Registros (${M.meas.length})</summary>${[...M.meas].reverse().map(m => `<div class="mrow" style="cursor:default"><span><b>${esc(dfmt(m.fecha))}</b><br><span class="note">${MF.filter(([k]) => +m[k] > 0).map(([k, l]) => l + ' ' + nf(+m[k], 1)).join(' · ')}</span></span><button class="btn sm ghost" data-act="delme" data-d="${esc(m.fecha)}" data-confirm="¿Borrar?" aria-label="Borrar medidas">×</button></div>`).join('')}</details>` : ''}</div>`;
    const c = M.comp[M.comp.length - 1];
    const comp = `<div class="card"><h2>Composición corporal<small>estimación</small></h2>${c ? `<div class="kpis">${kpi(nf(c.bf, 1) + '<small>%</small>', 'Grasa (Marina EE. UU.)', `<span class="mute">${esc(dshort(c.fecha))}</span>`)}${kpi(nf(c.lean, 1) + '<small>kg</small>', 'Masa magra')}${kpi(nf(c.ffmi, 1), 'FFMI', `<span class="mute">normalizado: ${nf(c.ffmiN, 1)}</span>`)}${kpi(nf(c.fat, 1) + '<small>kg</small>', 'Masa grasa')}</div>
${M.comp.length > 1 ? chart({ type: 'line', label: 'Masa magra', yFmt: v => nf(v, 1), series: [{ name: 'Masa magra', color: '#2fbf6f', pts: M.comp.map(x => ({ x: x.fecha, y: x.lean })), area: true }] }, 160) : ''}
<p class="note">La fórmula de la Marina tiene un error típico de ±3–4 puntos: úsala para ver la tendencia, no el número exacto. FFMI = masa magra / altura²; por encima de ~25 es raro sin ayudas.</p>`
        : '<p class="note">Registra cuello y cintura' + (M.sex === 'm' ? ' y cadera' : '') + ' en Medidas para estimar tu % de grasa, masa magra y FFMI.</p>'}</div>`;
    const g = M.growth;
    const grow = `<div class="card"><h2>Crecimiento muscular<small>estimación</small></h2>${g ? `<p>Masa magra estimada: <b class="${cls(g.dLean)}">${sign(g.dLean, 1)} kg</b> en ${nf(g.months, 1)} meses (${sign(g.perMonth, 2)} kg/mes).</p>
<table><tbody><tr><td>Esperable (modelo de Lyle McDonald, 1.er año)</td><td class="n">${nf(g.mcd[0], 1)}–${nf(g.mcd[1], 1)} kg</td></tr><tr><td>Esperable (Alan Aragon, principiante)</td><td class="n">${nf(g.aragon[0], 1)}–${nf(g.aragon[1], 1)} kg de peso</td></tr></tbody></table>
<p>${g.dLean >= g.mcd[0] * 0.8 ? 'Vas <b class="ok">en línea o por encima</b> de lo esperable para un principiante.' : g.dLean > 0 ? 'Vas <b class="warn">algo por debajo</b> de lo esperable; revisa calorías, proteína y sueño.' : 'No se aprecia ganancia de masa magra todavía.'}</p>` : '<p class="note">Con dos registros de medidas separados en el tiempo (con cuello y cintura) compararé tu ganancia de masa magra con lo esperable para un principiante.</p>'}
${M.measDelta.brazo ? `<p class="note">Brazo ${sign(M.measDelta.brazo.d, 1)} cm${M.measDelta.muslo ? ', muslo ' + sign(M.measDelta.muslo.d, 1) + ' cm' : ''}${M.measDelta.pecho ? ', pecho ' + sign(M.measDelta.pecho.d, 1) + ' cm' : ''} desde el ${esc(dshort(M.measDelta.brazo.since))}. Tu fuerza también suma: ${M.global ? 'rango global ' + esc(M.global.label) : 'sin rango aún'}.</p>` : ''}
<p class="note">Son referencias populares, no mediciones: la única forma precisa es un DEXA.</p></div>`;
    return `<h1 class="vt">Cuerpo</h1>${wl}${meas}${comp}${grow}${photosCard()}`;
  }
  function photosCard() {
    const ph = [...S.ph.values()].sort((a, b) => a.fecha < b.fecha ? 1 : -1);
    const sel = V.ph || [];
    const pic = (p, cls) => `<img data-ph="${esc(p.id)}" alt="Foto del ${esc(dshort(p.fecha))}"${cls ? ` class="${cls}"` : ''}>`;
    const cmp = sel.length === 2 ? (() => { const [a, b] = sel.map(id => S.ph.get(id)).filter(Boolean).sort((x, y) => x.fecha < y.fecha ? -1 : 1); return a && b ? `<div class="pcmp"><figure>${pic(a)}<figcaption>${esc(dshort(a.fecha))}</figcaption></figure><figure>${pic(b)}<figcaption>${esc(dshort(b.fecha))}</figcaption></figure></div>` : ''; })() : '';
    return `<div class="card"><h2>Fotos de progreso<small>opcional</small></h2>
${window.indexedDB ? `<div class="btns" style="margin-top:0"><button class="btn" data-act="photo">Añadir foto</button></div>${ph.length > 1 ? '<p class="note">Toca dos fotos para compararlas.</p>' : ''}` : '<p class="note">Este navegador no permite guardar fotos.</p>'}
${cmp}${ph.length ? `<div class="pgrid">${ph.map(p => `<button class="ph ${sel.includes(p.id) ? 'on' : ''}" data-act="phsel" data-id="${esc(p.id)}"><span class="phi">${pic(p)}</span><span class="phd">${esc(dshort(p.fecha))}</span></button>`).join('')}</div>` : '<p class="note">Sin fotos. Se guardan solo en este móvil.</p>'}
${sel.length ? `<div class="btns"><button class="btn sm ghost" data-act="phclear">Quitar selección</button>${sel.length === 1 ? `<button class="btn sm ghost bad" data-act="phdel" data-id="${esc(sel[0])}" data-confirm="¿Borrar la foto? Toca otra vez">Borrar foto</button>` : ''}</div>` : ''}</div>`;
  }
  function hydratePhotos(root) {
    root.querySelectorAll('img[data-ph]').forEach(img => { Photos.get(img.dataset.ph).then(u => { if (u) img.src = u; }).catch(() => { }); });
  }

  /* ================= LOGROS ================= */
  function vLogros() {
    const L = M.level, A = M.achievements, done = A.filter(a => a.done).length;
    return `<h1 class="vt">Logros</h1>
<div class="card"><div class="lvl"><div class="num lvn">${L.lvl}</div><div class="grow"><b>Nivel ${L.lvl}</b>${bar(L.into / L.need, 'linear-gradient(90deg,#f5c542,#fff0b3)')}<div class="note">${nf(L.into, 0)} / ${nf(L.need, 0)} XP para el nivel ${L.lvl + 1} · ${nf(L.xp, 0)} XP en total</div></div></div>
<p class="note">100 XP por entreno, 3 por serie, 30 por cada ejercicio con récord, 40 por misión diaria (${L.qDone} hasta ahora) y 150 por reto semanal (${L.chDone}).</p></div>
${questsCard()}
<div class="card"><h2>Retos de esta semana</h2>${M.weekChallenges.map(c => `<div class="chal ${c.done ? 'done' : ''}"><div class="ct"><span>${c.done ? '✓ ' : ''}${esc(c.t)}</span><span class="num">${c.unit === 'kg' ? ton(c.prog) + ' / ' + ton(c.goal) : nf(c.prog, 0) + ' / ' + nf(c.goal, 0)}</span></div>${bar(c.prog / c.goal, c.done ? 'var(--ok)' : 'linear-gradient(90deg,#f5c542,#fff0b3)')}</div>`).join('')}<p class="note">Cambian cada lunes.</p></div>
<div class="card"><h2>Insignias<small>${done} / ${A.length}</small></h2><div class="ach">${[...A].sort((a, b) => (b.done - a.done) || (b.prog / b.goal - a.prog / a.goal)).map(a => `<div class="ac ${a.done ? 'done' : ''}">${badge(a.done)}<div><b>${esc(a.n)}</b><div class="note">${esc(a.d)}</div>${a.done ? '' : bar(a.prog / a.goal, 'linear-gradient(90deg,#5d6683,#98a0b9)') + `<div class="note">${a.unit === 'kg' && a.goal >= 10000 ? ton(a.prog) + ' / ' + ton(a.goal) : nf(a.prog, 0) + ' / ' + nf(a.goal, 0) + (a.unit ? ' ' + a.unit : '')}</div>`}</div></div>`).join('')}</div></div>`;
  }

  const badge = done => `<svg width="40" height="40" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="bg${done ? 1 : 0}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${done ? '#fff4bf' : '#3a3f4a'}"/><stop offset=".5" stop-color="${done ? '#f2c94c' : '#242e48'}"/><stop offset="1" stop-color="${done ? '#8a5f08' : '#1a1d24'}"/></linearGradient></defs><polygon points="${U.hexPts(50, 53, 42)}" fill="#07080a" opacity=".6"/><polygon points="${U.hexPts(50, 50, 42)}" fill="url(#bg${done ? 1 : 0})"/>${done ? '<path d="M33 51 L45 63 L68 39" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="50" cy="50" r="7" fill="#4a505c"/>'}</svg>`;

  /* ================= DATOS ================= */
  function vDatos() {
    const P = S.prof || {};
    const unknown = M.exList.filter(st => !st.en.known && !st.en.custom);
    const kb = Math.round(Store.bytes() / 1024);
    return `<h1 class="vt">Datos y ajustes</h1>
<div class="card"><h2>Añadir entrenamientos</h2>
<div class="btns" style="margin-top:0"><button class="btn pri" data-act="paste">Pegar entreno</button><button class="btn" data-act="add">Entrada manual</button><button class="btn" data-act="csv">Importar historial (CSV)</button></div>
<p class="note"><b>Pegar:</b> copia el texto de tu entreno de donde lo tengas (notas, WhatsApp, otra app) y pégalo tal cual. Una línea por ejercicio, por ejemplo «Press banca 60x8 60x8».</p>
<p class="note"><b>Historial en CSV:</b> si vienes de Hevy, Perfil → Ajustes → Exportar e importar datos → Exportar datos → Exportar entrenamientos. Puedes importarlo cuantas veces quieras: lo que ya esté no se duplica.</p></div>
${STANDALONE ? '' : installCard(true)}
<div class="card"><h2>Copia de seguridad</h2>
<p class="note" style="margin-top:0">Tus datos solo están en este móvil (${kb} KB). Haz una copia de vez en cuando y guárdala en Archivos, Drive o iCloud.</p>
<div class="btns"><button class="btn pri" data-act="backup">Exportar copia</button><button class="btn" data-act="restore">Importar copia</button></div>
<div class="btns"><button class="btn sm" data-act="bk" data-f="csv">Entrenos en CSV (formato Hevy)</button><button class="btn sm" data-act="bk" data-f="body">Peso y medidas en CSV</button></div></div>
${unknown.length ? `<div class="card"><h2>Ejercicios sin reconocer<small>${unknown.length}</small></h2><p class="note" style="margin-top:0">Asígnales músculos o di a qué ejercicio equivalen para que cuenten en rangos y volumen por músculo.</p>${unknown.map(st => `<button class="mrow" data-act="editx" data-k="${esc(st.key)}"><span>${esc(st.key)}<br><span class="note">${st.en.prim.map(MN).join(', ') || 'sin músculos'} · ${st.count} sesiones</span></span><span class="chip">Editar</span></button>`).join('')}</div>` : ''}
<div class="card"><h2>Perfil</h2><form class="frm" data-form="prof"><div class="grid2">
<div style="grid-column:1/-1"><label class="f" for="pN">Nombre</label><input class="in" id="pN" maxlength="40" value="${esc(P.nombre || '')}" autocomplete="given-name"></div>
<div><label class="f" for="pS">Sexo</label><select class="in" id="pS"><option value="h" ${P.sexo !== 'm' ? 'selected' : ''}>Hombre</option><option value="m" ${P.sexo === 'm' ? 'selected' : ''}>Mujer</option></select></div>
<div><label class="f" for="pE">Edad</label><input class="in" id="pE" type="number" inputmode="numeric" min="12" max="90" value="${esc(M.age)}"></div>
<div><label class="f" for="pA">Altura (cm)</label><input class="in" id="pA" type="number" inputmode="decimal" min="120" max="230" step="0.5" value="${esc(P.altura || '')}"></div>
<div><label class="f" for="pI">Empecé a entrenar</label><input class="in" id="pI" type="date" value="${esc(P.inicio || M.firstDay || '')}"></div></div>
<button class="btn pri wide" style="margin-top:12px">Guardar perfil</button></form>
<p class="note">El peso corporal se actualiza en <a href="#cuerpo" class="lnk">Cuerpo</a> (guarda el historial). Ahora: ${kg(M.bwNow)}.</p></div>
<div class="card"><h2>Cómo se calcula</h2>${HOW}</div>
<details class="danger"><summary class="bad">Zona peligrosa</summary><p class="note">Exporta antes una copia: esto no se puede deshacer.</p>
<div class="btns"><button class="btn ghost bad" data-act="wipe" data-confirm="Se borrarán ${M.ws.length} entrenos. Toca otra vez">Borrar todos los entrenos</button><button class="btn ghost bad" data-act="wipeall" data-confirm="Se borra TODO. Toca otra vez">Borrar todos mis datos</button></div></details>
<p class="note" style="text-align:center;margin:18px 0 6px">Hierro · tus datos no salen de este dispositivo</p>`;
  }
  /* ================= PRIMERA VEZ ================= */
  const HOW = `<details><summary>1RM estimado</summary><p>Media de cinco fórmulas: Epley, Brzycki, Lombardi, Mayhew y Wathan. Las series de calentamiento y las de más de 30 reps no cuentan. Por encima de 10 reps las fórmulas se separan: lo marco como menos fiable.</p></details>
<details><summary>Puntos (0–1000) y rangos</summary><p>Comparo tu mejor 1RM estimado con los estándares de Strength Level para hombres (tabla de 75 kg, escalada a tu peso con exponentes ajustados a sus filas de 70–80 kg). En la escala de puntos, Principiante = 125, Novato = 300, Intermedio = 475, Avanzado = 675 y Élite = 850.</p><p>Rangos (puntos mínimos): 1 Campesino 0 · 2 Escudero 60 · 3 Caballero 125 · 4 Barón 210 · 5 Conde 300 · 6 Marqués 400 · 7 Duque 475 · 8 Príncipe 600 · 9 Rey 760 · 10 Emperador 900. Los primeros se suben rápido; Rey está entre Avanzado y Élite, y Emperador por encima de Élite: nivel de competición.</p><p>Estándar exacto: banca, sentadilla, peso muerto, press militar, curl con barra, remo con barra y cargada. El resto se aproxima a partir del básico más parecido (se indica en cada ejercicio). Dominadas y fondos usan la carga total (peso corporal + lastre, o − asistencia).</p><p>Edad: coeficientes de edad de powerlifting (Foster para menores de 23, McCulloch para mayores de 40; a los 21 años ×1,02). Altura: ningún estándar público la usa, así que no entra en el rango; sí en el % de grasa y el FFMI. Mujeres: estándar masculino × 0,58 (tren superior) o × 0,68 (inferior), aproximado.</p><p>Rango de un músculo: media de tus 2 mejores ejercicios donde es principal. Global: media de pecho, espalda, hombros, brazos y piernas.</p></details>
<details><summary>DOTS</summary><p>Fórmula DOTS oficial aplicada a la suma de tus 1RM estimados de sentadilla, banca y peso muerto con barra. No es un total de competición.</p></details>
<details><summary>Series efectivas y equilibrios</summary><p>Series que no son de calentamiento. El músculo principal cuenta 1 y el secundario 0,5. Los rangos semanales (10–20 en la mayoría) son orientativos.</p></details>
<details><summary>Carga aguda : crónica</summary><p>Volumen de los últimos 7 días dividido entre la media semanal de los últimos 28. 0,8–1,3 es la zona habitual; por encima de 1,5, pico de carga. Sugiero descarga si hay pico, o tras 6+ semanas seguidas con 2+ ejercicios estancados, o tras 8 semanas seguidas.</p></details>
<details><summary>Estancamiento y próxima sesión</summary><p>Estancado: 3 o más sesiones y 10 o más días sin nuevo récord de 1RM estimado. Próxima sesión: doble progresión (6–10 reps en compuestos, 8–12 en aislamiento): cuando llegas arriba en todas las series, sube peso.</p></details>
<details><summary>Cuerpo</summary><p>% de grasa con la fórmula de la Marina de EE. UU. (±3–4 puntos). Masa magra = peso × (1 − % grasa). FFMI normalizado a 1,80 m. Crecimiento esperable: Lyle McDonald (~0,75–0,9 kg de músculo al mes el primer año) y Alan Aragon (principiantes: 1–1,5 % del peso corporal al mes). Todo son estimaciones.</p></details>
<details><summary>Ilustraciones de los ejercicios</summary><p>Los muñecos son de Workout Guide (Bryl Lim, bryllim.com), basado en Everkinetic, con licencia CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). Los he reducido y simplificado para que quepan en la app y funcionen sin conexión; esa adaptación se comparte con la misma licencia.</p></details>
<details><summary>Fotos de los ejercicios</summary><p>Vienen de Free Exercise DB (github.com/yuhonas/free-exercise-db), un conjunto abierto publicado como dominio público. Se descargan la primera vez que las ves y luego quedan guardadas. Algunas son de una variante parecida y lo indico.</p></details>
<details><summary>Lo normal por tiempo entrenando</summary><p>Definiciones de Strength Level: principiante ~1 mes, novato ~6 meses, intermedio ~2 años, avanzado 5+ años. Interpolo entre ellas según el tiempo desde tu primer entreno.</p></details>
<p class="note">Fuente de estándares: <a href="https://strengthlevel.com/strength-standards/male/kg" style="color:var(--ink)">strengthlevel.com</a></p>`;

  const VIEWS = { inicio: vInicio, entrenos: vEntrenos, entrenar: vEntrenar, fuerza: vFuerza, musculos: vMusculos, perfil: vPerfil, cuerpo: vCuerpo, logros: vLogros, datos: vDatos, material: vMaterial, dieta: vDieta, amigos: vAmigos };

  /* ================= FORMULARIO DE ENTRENO ================= */
  function catalogNames() {
    const set = new Set(G.CATALOG.map(e => e.es)); if (M) for (const st of M.exList) set.add(st.name);
    return [...set].sort((a, b) => a.localeCompare(b, 'es'));
  }
  function canon(name) {
    const n = G.norm(name); if (!n) return '';
    const hit = G.CATALOG.find(e => G.norm(e.es) === n || G.norm(e.hevy) === n);
    if (hit) return hit.hevy;
    if (M) { const st = M.exList.find(s => G.norm(s.name) === n || G.norm(s.key) === n); if (st) return st.key; }
    return name.trim();
  }
  function openForm(src, notes) {
    const d = src ? JSON.parse(JSON.stringify(src)) : { t: '', ini: nowIni(), dur: '', nota: '', src: 'manual', ej: [{ n: '', s: [{ w: '', r: '', rpe: '', tp: 'n' }] }] };
    for (const e of d.ej) { const en = G.resolve(e.n, customMap()); e.disp = !e.n ? '' : (en.known || en.custom) ? en.es : e.n; for (const s of e.s) { for (const k of ['w', 'r', 'rpe', 'sec', 'dist']) if (s[k] == null) s[k] = ''; s.tp = s.tp || 'n'; } }
    const names = catalogNames();
    const Sh = openSheet(d.id ? 'Editar entreno' : 'Nuevo entreno', () => {
      return `${notes ? `<div class="banner">${notes}</div>` : ''}<form class="frm" data-form="w" autocomplete="off">
<div class="grid2"><div style="grid-column:1/-1"><label class="f" for="wt">Rutina / título</label><input class="in" id="wt" data-f="t" value="${esc(d.t)}" placeholder="Push, Pierna…"></div>
<div><label class="f" for="wi">Fecha y hora</label><input class="in" id="wi" type="datetime-local" data-f="ini" value="${esc(d.ini)}" required></div>
<div><label class="f" for="wd">Duración (min)</label><input class="in" id="wd" type="number" inputmode="numeric" min="0" max="600" data-f="dur" value="${esc(d.dur || '')}"></div></div>
<datalist id="exnames">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
${d.ej.map((e, i) => { const en = e.disp ? G.resolve(canon(e.disp), customMap()) : { kind: 'w' }; const time = en.kind === 't' || en.kind === 'd';
        return `<div class="fex"><div class="ct"><label class="f" for="e${i}">Ejercicio ${i + 1}</label><button type="button" class="btn sm ghost" data-act="fdelex" data-i="${i}" aria-label="Quitar ejercicio">Quitar</button></div>
<input class="in" id="e${i}" list="exnames" data-f="e.${i}" value="${esc(e.disp)}" placeholder="Busca o escribe el nombre">
<div class="fsets"><div class="fsh"><span>#</span><span>${en.kind === 'bw' ? 'Lastre' : en.kind === 'as' ? 'Asist.' : time ? 'km' : 'kg'}</span><span>${time ? 'seg' : 'Reps'}</span><span>RPE</span><span>Tipo</span><span></span></div>
${e.s.map((s, j) => `<div class="fs"><span class="num">${j + 1}</span>
<input class="in" type="number" inputmode="decimal" step="any" min="0" data-f="s.${i}.${j}.${time ? 'dist' : 'w'}" value="${esc(time ? s.dist : s.w)}" aria-label="Peso serie ${j + 1}">
<input class="in" type="number" inputmode="numeric" min="0" max="999" data-f="s.${i}.${j}.${time ? 'sec' : 'r'}" value="${esc(time ? s.sec : s.r)}" aria-label="Reps serie ${j + 1}">
<input class="in" type="number" inputmode="decimal" step="0.5" min="1" max="10" data-f="s.${i}.${j}.rpe" value="${esc(s.rpe)}" aria-label="RPE serie ${j + 1}">
<select class="in" data-f="s.${i}.${j}.tp" aria-label="Tipo de serie ${j + 1}">${Object.entries(TPN).map(([k, l]) => `<option value="${k}" ${s.tp === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
<button type="button" class="btn sm ghost" data-act="fdelset" data-i="${i}" data-j="${j}" aria-label="Quitar serie">×</button></div>`).join('')}
</div><button type="button" class="btn sm" data-act="faddset" data-i="${i}">+ Serie</button></div>`; }).join('')}
<button type="button" class="btn wide" data-act="faddex" style="margin-top:12px">+ Añadir ejercicio</button>
<label class="f" for="wn">Notas</label><textarea class="in" id="wn" data-f="nota">${esc(d.nota || '')}</textarea>
<button class="btn pri wide" style="margin-top:14px" id="wsave">Guardar entreno</button></form>`;
    }, { live: false });
    Sh.draft = d;
    const repaint = () => { const sb = Sh.el.querySelector('.sb'); const y = Sh.el.scrollTop; sb.innerHTML = Sh.render(); Sh.el.scrollTop = y; };
    Sh.repaint = repaint;
    Sh.el.addEventListener('input', ev => {
      const f = ev.target.dataset.f; if (!f) return;
      const v = ev.target.value; const p = f.split('.');
      if (p[0] === 'e') { d.ej[+p[1]].disp = v; }
      else if (p[0] === 's') d.ej[+p[1]].s[+p[2]][p[3]] = v;
      else d[f] = v;
    });
    Sh.el.addEventListener('change', ev => {
      if (!(ev.target.dataset.f && ev.target.dataset.f.startsWith('e.'))) return;
      setTimeout(() => { const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null; repaint(); if (f) { const el = Sh.el.querySelector(`[data-f="${f}"]`); if (el) el.focus(); } }, 0);
    });
    Sh.el.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (!d.ini) return toast('Pon la fecha.');
      const ej = d.ej.filter(e => (e.disp || '').trim()).map(e => {
        const n = canon(e.disp); const s = e.s.map(s => { const o = { w: +s.w || 0, r: Math.round(+s.r || 0), tp: s.tp || 'n' }; if (s.rpe !== '' && !isNaN(+s.rpe)) o.rpe = +s.rpe; if (+s.sec > 0) o.sec = +s.sec; if (+s.dist > 0) o.dist = +s.dist; return o; }).filter(s => s.r > 0 || s.w > 0 || s.sec > 0 || s.dist > 0);
        const o = { n, s }; if (e.nota) o.nota = e.nota; return o;
      }).filter(e => e.s.length);
      if (!ej.length) return toast('Añade al menos un ejercicio con una serie.');
      const ini = d.ini.slice(0, 16);
      let id = d.id; if (!id) { id = G.idFor(ini); let k = 1; while (S.w.has(id)) id = G.idFor(ini) + '-' + (++k); }
      const doc = { t: (d.t || '').trim() || 'Entreno', ini, dur: +d.dur > 0 ? Math.round(+d.dur) : null, fin: d.fin || null, nota: (d.nota || '').trim(), src: d.src || 'manual', ej };
      const btn = $('#wsave', Sh.el); btn.disabled = true; btn.textContent = 'Guardando…';
      try { await put('workouts/' + id, doc); closeSheet(); toast('Entreno guardado'); setTimeout(() => sheetSession(id), 300); }
      catch (e) { btn.disabled = false; btn.textContent = 'Guardar entreno'; toast(failMsg(e)); }
    });
    return Sh;
  }
  const formSheet = () => { const s = sheets[sheets.length - 1]; return s && s.draft ? s : null; };

  /* ================= EDITAR EJERCICIO ================= */
  function sheetEditEx(key) {
    const cur = [...S.cx.values()].find(c => c.key === key) || {};
    const base = G.resolve(key, {});
    const st = { es: cur.es || base.es, like: cur.like || (base.known ? base.hevy : ''), kind: cur.kind || base.kind, prim: (cur.prim || base.prim).slice(), sec: (cur.sec || base.sec).slice(), desc: cur.desc || '' };
    const opts = [...G.CATALOG].sort((a, b) => a.es.localeCompare(b.es, 'es'));
    const Sh = openSheet('Editar ejercicio', () => `<p class="note">Nombre original: <b>${esc(key)}</b></p>
<label class="f" for="xes">Nombre en español</label><input class="in" id="xes" value="${esc(st.es)}">
<label class="f" for="xlike">Equivale a (para usar su estándar de fuerza)</label><select class="in" id="xlike"><option value="">— Ninguno (sin rango) —</option>${opts.map(e => `<option value="${esc(e.hevy)}" ${st.like === e.hevy ? 'selected' : ''}>${esc(e.es)}</option>`).join('')}</select>
<label class="f" for="xkind">Tipo</label><select class="in" id="xkind">${[['w', 'Peso (kg × reps)'], ['bw', 'Peso corporal + lastre'], ['as', 'Asistido'], ['r', 'Solo repeticiones'], ['t', 'Tiempo'], ['d', 'Cardio / distancia']].map(([v, l]) => `<option value="${v}" ${st.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
<label class="f">Músculos principales</label><div class="chips">${G.MUSCLES.map(([id, n]) => `<label class="chk"><input type="checkbox" data-mp="${id}" ${st.prim.includes(id) ? 'checked' : ''}>${n}</label>`).join('')}</div>
<label class="f">Músculos secundarios</label><div class="chips">${G.MUSCLES.map(([id, n]) => `<label class="chk"><input type="checkbox" data-ms="${id}" ${st.sec.includes(id) ? 'checked' : ''}>${n}</label>`).join('')}</div>
<label class="f" for="xdesc">Descripción y notas de técnica</label><textarea class="in" id="xdesc" rows="3" placeholder="Cómo lo haces, ajustes de la máquina, agarre…">${esc(st.desc)}</textarea>
<div class="btns"><button class="btn pri" data-act="savex">Guardar</button>${cur.key ? '<button class="btn ghost" data-act="resetx">Volver al original</button>' : ''}</div>`, { live: false });
    Sh.el.addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'xlike' && t.value) { const e = G.CATALOG.find(x => x.hevy === t.value); if (e) { st.like = e.hevy; st.kind = e.kind; st.prim = e.prim.slice(); st.sec = e.sec.slice(); st.es = $('#xes', Sh.el).value; Sh.el.querySelector('.sb').innerHTML = Sh.render(); } }
      else if (t.id === 'xlike') st.like = '';
      if (t.id === 'xkind') st.kind = t.value;
      if (t.dataset.mp) { st.prim = st.prim.filter(x => x !== t.dataset.mp); if (t.checked) st.prim.push(t.dataset.mp); }
      if (t.dataset.ms) { st.sec = st.sec.filter(x => x !== t.dataset.ms); if (t.checked) st.sec.push(t.dataset.ms); }
    });
    Sh.el.addEventListener('input', ev => { if (ev.target.id === 'xdesc') st.desc = ev.target.value; });
    Sh.saveX = async () => {
      st.es = $('#xes', Sh.el).value.trim() || key;
      const doc = { key, es: st.es, like: st.like || null, kind: st.kind, prim: st.prim, sec: st.sec, desc: (st.desc || '').trim() };
      try { await put('exercises/' + exDocId(key), doc); closeSheet(); toast('Ejercicio actualizado'); } catch (e) { toast(failMsg(e)); }
    };
    Sh.resetX = async () => { try { await del('exercises/' + exDocId(key)); closeSheet(); toast('Restaurado'); } catch (e) { toast(failMsg(e)); } };
  }

  /* ================= IMPORTAR CSV ================= */
  async function importCsv(file) {
    let parsed;
    try { parsed = G.parseHevy(await readText(file)); } catch (e) { toast(e.message || 'No se pudo leer el archivo.', 4000); return; }
    const ov = (a, b) => { const A = new Set(a.ej.map(e => e.n)), B = new Set((b.ej || []).map(e => e.n)); let i = 0; for (const k of A) if (B.has(k)) i++; return i / Math.max(1, new Set([...A, ...B]).size); };
    const plan = [], dup = [], same = [];
    const existing = [...S.w.values()];
    for (const w of parsed.workouts) {
      if (S.w.has(w.id)) { same.push(w); continue; }
      const day = w.ini.slice(0, 10);
      const twin = existing.find(x => x.ini && x.ini.slice(0, 10) === day && x.src !== 'csv' && ((G.norm(x.t || '') && G.norm(x.t || '') === G.norm(w.t)) || ov(w, x) >= 0.5));
      if (twin) dup.push({ w, twin }); else plan.push({ w });
    }
    const unknownNames = [...new Set(parsed.workouts.flatMap(w => w.ej.map(e => e.n)))].filter(n => !G.resolve(n, customMap()).known && !customMap()[n]);
    let replace = true;
    const Sh = openSheet('Importar CSV de Hevy', () => `<div class="kpis">${kpi(parsed.workouts.length, 'Entrenos en el archivo')}${kpi(plan.length, 'Nuevos')}${kpi(same.length, 'Ya estaban')}${kpi(dup.length, 'Posibles duplicados')}</div>
${parsed.workouts.length ? `<p class="note">Del ${esc(dshort(parsed.workouts[0].ini.slice(0, 10)))} al ${esc(dshort(parsed.workouts[parsed.workouts.length - 1].ini.slice(0, 10)))}.${parsed.bad.length ? ` ${parsed.bad.length} filas con fecha ilegible se ignoran.` : ''}</p>` : ''}
${dup.length ? `<div class="card"><h2>Posibles duplicados</h2><p class="note" style="margin-top:0">Estos entrenos ya están (de capturas o a mano) el mismo día. El CSV suele ser más completo.</p>${dup.map(x => `<div class="mrow" style="cursor:default"><span>${esc(dfmt(x.w.ini.slice(0, 10)))} · ${esc(x.w.t)}</span><span class="note">ya: ${esc(x.twin.t || '')}</span></div>`).join('')}
<label class="chk" style="margin-top:8px"><input type="checkbox" id="impRep" ${replace ? 'checked' : ''}> Sustituirlos por la versión del CSV</label></div>` : ''}
${unknownNames.length ? `<div class="card"><h2>Ejercicios que no reconozco<small>${unknownNames.length}</small></h2><p class="note" style="margin-top:0">Se importan igual. Les asigno músculos por palabras clave; luego puedes ajustarlos en Datos.</p><div class="chips">${unknownNames.slice(0, 30).map(n => `<span class="chip">${esc(n)}</span>`).join('')}</div></div>` : ''}
<div id="impProg" class="card" hidden><h2>Importando…</h2>${bar(0)}<p class="note" id="impTxt"></p></div>
<div class="btns"><button class="btn pri wide" data-act="impgo" ${plan.length + dup.length ? '' : 'disabled'}>${plan.length + dup.length ? `Importar ${plan.length + (replace ? dup.length : 0)} entrenos` : 'Nada nuevo que importar'}</button></div>`, { live: false });
    Sh.el.addEventListener('change', ev => { if (ev.target.id === 'impRep') { replace = ev.target.checked; const b = Sh.el.querySelector('[data-act=impgo]'); if (b) b.textContent = `Importar ${plan.length + (replace ? dup.length : 0)} entrenos`; } });
    Sh.go = async () => {
      const items = [...plan, ...(replace ? dup.map(x => ({ w: x.w, replace: x.twin.id })) : [])];
      const btn = Sh.el.querySelector('[data-act=impgo]'); btn.disabled = true;
      const pr = $('#impProg', Sh.el); pr.hidden = false; const fill = pr.querySelector('.bar b'), txt = $('#impTxt', Sh.el);
      let ok = 0;
      try {
        Store.batch(() => { for (const it of items) { if (it.replace) Store.del('workouts', it.replace); const { id, ...doc } = it.w; Store.put('workouts', id, doc); ok++; } });
      } catch (e) { txt.textContent = 'Error: ' + failMsg(e); btn.disabled = false; return; }
      fill.style.width = '100%';
      txt.textContent = `Listo: ${ok} entrenos importados.`; btn.textContent = 'Hecho'; btn.disabled = false; btn.dataset.act = 'back';
      toast(`${ok} entrenos importados`);
    };
  }

  /* ================= PEGAR ENTRENAMIENTO ================= */
  const readText = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.onerror = () => rej(r.error); r.readAsText(file); });
  const readDataURL = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
  function overlap(a, b) { const A = new Set((a.ej || []).map(e => e.n)), B = new Set((b.ej || []).map(e => e.n)); let i = 0; for (const k of A) if (B.has(k)) i++; return i / Math.max(1, new Set([...A, ...B]).size); }
  function readPasted(text) {
    const t = String(text || '').trim();
    if (!t) return { kind: 'empty' };
    if (t.charAt(0) === '{' || t.charAt(0) === '[') {
      try {
        const j = JSON.parse(t);
        if (j && j.app === 'Hierro' && Array.isArray(j.workouts)) return { kind: 'backup', data: j };
        const arr = (Array.isArray(j) ? j : [j]).filter(w => w && w.ini && Array.isArray(w.ej));
        if (arr.length) return { kind: 'workouts', workouts: arr.map(w => ({ t: w.t || 'Entreno', ini: String(w.ini).slice(0, 16), dur: w.dur || null, nota: w.nota || '', src: 'texto', ej: w.ej })), errors: [] };
      } catch (e) { return { kind: 'error', msg: 'El texto parece JSON pero está incompleto o roto.' }; }
      return { kind: 'error', msg: 'No reconozco ese JSON.' };
    }
    const r = Paste.parse(t, M.today);
    return r.workouts.length ? { kind: 'workouts', workouts: r.workouts, errors: r.errors } : { kind: 'error', msg: 'No encuentro ningún ejercicio con series. Escribe una línea por ejercicio, por ejemplo «Press banca 60x8 60x8» o «Sentadilla 3x8 80kg».', errors: r.errors };
  }
  function planPaste(list) {
    const ids = new Set(); const existing = [...S.w.values()];
    return list.map(w0 => {
      const w = { ...w0 }; delete w._noDate;
      let id = G.idFor(w.ini); let k = 1; while (ids.has(id)) id = G.idFor(w.ini) + '-' + (++k); ids.add(id); w.id = id;
      const same = S.w.has(id) ? S.w.get(id) : null;
      const twin = same ? null : existing.find(x => x.ini && x.ini.slice(0, 10) === w.ini.slice(0, 10) && ((G.norm(x.t || '') && G.norm(x.t || '') === G.norm(w.t || '')) || overlap(w, x) >= 0.5));
      return { w, noDate: !!w0._noDate, replace: same ? same.id : twin ? twin.id : null, twin: same || twin };
    });
  }
  function pastePreview(text) {
    const r = readPasted(text);
    if (r.kind === 'empty') return { html: '', ok: false };
    if (r.kind === 'error') return { html: `<div class="banner">${esc(r.msg)}</div>${(r.errors || []).slice(0, 5).map(e => `<p class="note">Línea ${e.line}: ${esc(e.msg)}</p>`).join('')}`, ok: false };
    if (r.kind === 'backup') { const j = r.data; return { html: `<div class="card"><h2>Copia de seguridad</h2><p>${j.workouts.length} entrenos, ${(j.bodyweight || []).length} pesajes y ${(j.measures || []).length} medidas${j.exportado ? ' · exportada el ' + esc(dshort(String(j.exportado).slice(0, 10))) : ''}.</p></div>`, ok: true, backup: j, label: 'Restaurar copia' }; }
    const plan = planPaste(r.workouts);
    let M2 = null;
    try { const keep = new Set(plan.map(p => p.replace).filter(Boolean)); const st = stateFor(plan.map(p => p.w)); st.workouts = st.workouts.filter(w => !keep.has(w.id) || plan.some(p => p.w.id === w.id)); M2 = G.analyze(st); } catch (e) { console.error(e); }
    const ups = [];
    if (M2) {
      if (M2.global && (!M.global || M2.global.tier > M.global.tier)) ups.push(`Rango global: ${M.global ? esc(M.global.label) + ' → ' : ''}<b style="color:${M2.global.color}">${esc(M2.global.label)}</b>`);
      for (const [k, t] of Object.entries(M2.tiers.ex)) { const o = M.tiers.ex[k]; if (o != null && t > o) { const r2 = rankAt(t); ups.push(`${esc(M2.ex.get(k).name)}: ${esc(rankAt(o).label)} → <b style="color:${r2.color}">${esc(r2.label)}</b>`); } }
    }
    const html = plan.map(p => {
      const w2 = M2 && M2.wById.get(p.w.id);
      const by = new Map(); if (w2) for (const x of w2.prs) { if (!by.has(x.key)) by.set(x.key, []); by.get(x.key).push(x); }
      return `<div class="card pv"><div class="eyebrow cap" style="margin:0">${esc(dlong(p.w.ini.slice(0, 10)))} · ${esc(p.w.ini.slice(11, 16))}${p.w.dur ? ' · ' + p.w.dur + ' min' : ''}</div><h2 style="margin:4px 0 8px">${esc(p.w.t || 'Entreno')}</h2>
${p.noDate ? '<p class="note warn">No pone fecha: se guardará con la de hoy.</p>' : ''}${p.replace ? `<p class="note warn">Ya tienes un entreno parecido ese día («${esc(p.twin.t || 'Entreno')}»): se sustituirá por este.</p>` : ''}
${p.w.ej.map(e => { const en = G.resolve(e.n, customMap()); return `<div class="pvx"><b>${esc(en.known || en.custom ? en.es : e.n)}</b>${en.known || en.custom ? '' : ' <span class="tag">nuevo</span>'}<div class="note">${e.s.map(x => esc(setTxt(en, x)) + (x.rpe != null ? ' @' + nf(x.rpe, 1) : '') + (x.tp && x.tp !== 'n' ? ' ' + TP[x.tp] : '')).join(' · ')}</div></div>`; }).join('')}
${w2 ? `<div class="pvs"><span>${ton(w2.vol)}</span><span>${w2.nSets} series</span><span>+${w2.xp} XP</span></div>${by.size ? `<p class="pvr"><b>Récords:</b> ${[...by.values()].map(a => esc(a[0].name)).join(', ')}</p>` : ''}` : ''}</div>`;
    }).join('') + (ups.length ? `<div class="card upc"><h2>¡Subes de rango!</h2>${ups.map(u => `<p>${u}</p>`).join('')}</div>` : '') + ((r.errors || []).length ? `<div class="banner">Hay líneas que no entiendo y se ignorarán:<br>${r.errors.slice(0, 6).map(e => 'Línea ' + e.line + ': ' + esc(e.text)).join('<br>')}</div>` : '');
    return { html, ok: true, plan, label: plan.length > 1 ? `Guardar ${plan.length} entrenos` : 'Guardar entreno' };
  }
  function sheetPaste(prefill) {
    let cur = { ok: false };
    const Sh = openSheet('Pegar entreno', () => `<p class="note" style="margin-top:12px">Copia tu entreno de donde lo tengas (notas del móvil, WhatsApp, otra app…) y pégalo tal cual. Lo convierto y te enseño cómo queda antes de guardar.</p>
<textarea class="in" id="pasteTxt" rows="8" placeholder="Pierna · 7/12&#10;Sentadilla 3x8 80kg&#10;Prensa: 120x10, 140x8, 140x8&#10;Curl femoral 40x12 40x10&#10;Plancha 60s 45s"></textarea>
${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn wide" data-act="pclip" style="margin-top:8px">Pegar del portapapeles</button>' : ''}
<div id="pastePrev"></div><div class="btns"><button class="btn pri wide" data-act="psave" disabled>Guardar entreno</button></div>
<details class="card"><summary><b>Qué entiendo</b></summary><ul class="gl ok" style="margin-top:10px">
<li><b>60x8</b> o <b>60 kg x 8</b>: peso × repeticiones. Varias series: <b>60x8, 60x8, 65x6</b> o separadas por espacios.</li>
<li><b>3x8 80kg</b>, <b>3x8 con 80</b> o <b>3 series de 8</b>: series × repeticiones.</li>
<li><b>@8</b> = esfuerzo (RPE). <b>C</b> calentamiento, <b>D</b> drop, <b>F</b> fallo.</li>
<li><b>PC</b> = solo peso corporal, <b>+10</b> = con lastre, <b>-20</b> = asistida.</li>
<li><b>60s</b>, <b>1:30</b> = tiempo; <b>2.5km 15min</b> = cardio. También libras: <b>135 lbs x 10</b>.</li>
<li>Una línea con fecha (<b>7/12</b>, <b>hoy</b>, <b>ayer</b>, <b>5 dic</b>) y el nombre de la rutina. Sin fecha, se guarda hoy.</li>
<li>El nombre en una línea y las series debajo (<b>Serie 1: 60 kg x 8</b>), como cuando compartes desde otras apps.</li></ul></details>`, { live: false });
    const ta = $('#pasteTxt', Sh.el), prev = $('#pastePrev', Sh.el), btn = Sh.el.querySelector('[data-act=psave]');
    let tm;
    const update = () => { cur = pastePreview(ta.value); prev.innerHTML = cur.html; btn.disabled = !cur.ok; btn.textContent = cur.label || 'Guardar entreno'; };
    ta.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(update, 250); });
    if (prefill) { ta.value = prefill; update(); } else setTimeout(() => { try { ta.focus(); } catch (e) { } }, 300);
    Sh.fill = t => { ta.value = t; update(); };
    Sh.save = () => {
      if (!cur.ok) return;
      if (cur.backup) { closeSheet(); return sheetRestore(cur.backup); }
      try {
        Store.batch(() => { for (const p of cur.plan) { if (p.replace && p.replace !== p.w.id) Store.del('workouts', p.replace); const { id, ...doc } = p.w; Store.put('workouts', id, doc); } });
      } catch (e) { return toast(failMsg(e)); }
      const first = cur.plan[0].w.id; closeSheet(); toast(cur.plan.length > 1 ? `${cur.plan.length} entrenos guardados` : 'Entreno guardado');
      setTimeout(() => sheetSession(first), 350);
    };
    return Sh;
  }
  async function copyText(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) { }
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0'; ta.style.fontSize = '16px';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }

  /* ================= IA: análisis ================= */
  function aiContext() {
    const ws = M.weekSum, P = M.P;
    const lines = [];
    lines.push(`Perfil: ${M.sex === 'm' ? 'mujer' : 'hombre'}, ${M.age} años, ${P.altura || 182} cm, peso ${nf(M.bwNow, 1)} kg${M.bwRate != null ? ` (ritmo ${sign(M.bwRate, 2)} kg/sem)` : ''}, entrenando desde hace ${months(M.monthsTraining)}.`);
    if (M.global) lines.push(`Rango global: ${M.global.label} (${nf(M.global.score, 0)}/1000). Lo normal para su tiempo: ${nf(M.expScore, 0)}. DOTS: ${M.snapNow.dots ? nf(M.snapNow.dots, 1) + (M.snapNow.dotsFull ? '' : ' (parcial)') : 'sin datos'}.`);
    lines.push(`Últimos 7 días: ${ws.n} entrenos, ${nf(ws.vol, 0)} kg de volumen (${ws.dvol != null ? pct(ws.dvol, 0) : 'sin comparación'} vs 7 días anteriores), ${ws.sets} series.`);
    lines.push(`Carga aguda:crónica: ${M.acwr.ratio != null ? nf(M.acwr.ratio, 2) : 'sin datos'}; semanas seguidas entrenando: ${M.acwr.weeksInRow}.`);
    lines.push('Series efectivas por músculo (7 días / objetivo): ' + Object.values(M.muscles).map(m => `${m.name} ${nf(m.sets7, 1)}/${m.target[0]}-${m.target[1]}`).join('; ') + '.');
    lines.push('Equilibrios (28 días): ' + M.balances.map(b => `${b.name} ${b.ratio != null ? nf(b.ratio, 2) : '—'}`).join('; ') + '.');
    lines.push('Récords esta semana: ' + ([...new Set(ws.rec.map(r => r.name))].join(', ') || 'ninguno') + '.');
    lines.push('Ejercicios (1RM est., rango, ritmo, estado, última sesión):');
    for (const st of M.exList.slice(0, 16)) {
      const last = st.sessions[st.sessions.length - 1];
      lines.push(`- ${st.name}: ${st.best ? nf(st.best.e1, 1) + ' kg' : '—'}${st.rank ? ', ' + st.rank.label : ''}${st.rate ? ', ' + sign(st.rate.kgw, 2) + ' kg/sem' : ''}${st.stall ? ', ESTANCADO ' + st.stall.sessions + ' sesiones' : ''}; ${last.day}: ${last.sets.filter(s => s.tp !== 'w').map(s => setTxt(st.en, s)).join(', ')}`);
    }
    return lines.join('\n');
  }
  async function copyAI(mode) {
    const ask = mode === 'consejos'
      ? 'Dame consejos concretos para progresar más rápido las próximas 4 semanas según estos datos: qué priorizar, qué ajustar en volumen, ejercicios o descanso.'
      : 'Analiza mi última semana: qué ha ido bien, qué ha ido peor y 3–5 acciones concretas para la próxima semana.';
    const text = `Eres un entrenador de fuerza. Háblame en español, de tú, directo y breve. ${ask}
Formato: viñetas cortas, como mucho 12 líneas, sin introducción. Usa solo estos datos (salen de mi app Hierro); si algo es una estimación, dilo. No inventes números.

DATOS:
${aiContext()}`;
    const out = $('#aiOut'); if (out) { out.value = text; out.hidden = false; }
    if (await copyText(text)) toast('Copiado. Pégalo en Claude o en tu IA.', 3500);
    else { toast('Selecciona el texto y cópialo.'); if (out) { out.focus(); out.select(); } }
  }

  /* ================= subidas de rango ================= */
  let savingSeen = false;
  function checkRanks() {
    if (!M || !S.prof || !S.prof.nombre || savingSeen) return;
    const cur = M.tiers, seen = S.prof && S.prof.seen;
    const curEx = Object.entries(cur.ex);
    if (!curEx.length && cur.global == null) return;
    const seenEx = new Map(seen && Array.isArray(seen.ex) ? seen.ex : []);
    const ups = [];
    if (seen) {
      if (cur.global != null && seen.global != null && cur.global > seen.global) ups.push({ name: 'Rango global', from: seen.global, to: cur.global, g: 1 });
      for (const [k, t] of curEx) { const s = seenEx.get(k); if (s != null && t > s) ups.push({ name: M.ex.get(k).name, from: s, to: t, key: k }); }
    }
    const changed = !seen || cur.global !== seen.global || curEx.length !== seenEx.size || curEx.some(([k, t]) => seenEx.get(k) !== t);
    if (ups.length) showRankUp(ups);
    if (changed) {
      savingSeen = true;
      try { Store.setProfile({ ...S.prof, seen: { global: cur.global, ex: curEx } }); } catch (e) { } finally { savingSeen = false; }
    }
  }
  function showRankUp(ups) {
    ups.sort((a, b) => (b.g || 0) - (a.g || 0) || b.to - a.to);
    const top = ups[0]; const r = rankAt(top.to), fr = rankAt(top.from); const [L, B] = U.metal(r.r);
    const ov = $('#overlay');
    const el = document.createElement('div'); el.className = 'rankup g' + r.g; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Subida de rango');
    el.style.setProperty('--ug', U.alpha(B, .45)); el.style.setProperty('--ul', L); el.style.setProperty('--ub', B);
    const parts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2 + (i % 2) * .15, d = 120 + (i * 37) % 90; return `<i class="pt" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;background:${i % 3 ? B : L};animation-delay:${(0.55 + (i % 5) * .04).toFixed(2)}s"></i>`; }).join('');
    const rain = r.g >= 3 ? Array.from({ length: 26 }, (_, i) => `<i class="cf" style="left:${(i * 37) % 100}%;background:${i % 2 ? L : B};animation-delay:${(0.8 + (i % 7) * .18).toFixed(2)}s;animation-duration:${(2.6 + (i % 5) * .35).toFixed(2)}s"></i>`).join('') : '';
    el.innerHTML = `<div class="rays"></div>${rain}<div class="box"><div class="rkup1">¡Asciendes!</div><div class="m">${parts}${medal(r, 200, { shine: true })}<div class="flash"></div></div>
<div class="banner2"><span>Rango ${r.num} · ${esc(r.name)}</span></div>
<p class="rmsg up">${esc(RANK_MSG[r.r])}</p>
<p class="rkfrom">${esc(top.name)} · antes ${esc(fr.label)}</p>
${ups.slice(1, 6).map(u => `<p class="note">${esc(u.name)}: ${esc(rankAt(u.from).label)} → <span style="color:${rankAt(u.to).color}">${esc(rankAt(u.to).label)}</span></p>`).join('')}${ups.length > 6 ? `<p class="note">y ${ups.length - 6} más</p>` : ''}
<button class="btn pri" style="margin-top:18px;min-width:180px" data-act="closeov">Seguir</button></div>`;
    ov.appendChild(el);
  }

  /* ================= copias de seguridad ================= */
  async function saveFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    try {
      if (window.File && navigator.canShare) {
        const f = new File([blob], filename, { type: mime });
        if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: filename }); return true; }
      }
    } catch (e) { if (e && e.name === 'AbortError') return false; }
    try {
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = filename; a.rel = 'noopener'; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 5000); return true;
    } catch (e) { }
    if (await copyText(text)) { toast('Copiado al portapapeles'); return true; }
    toast('No se pudo exportar.'); return false;
  }
  function bodyCSV() {
    const days = new Map();
    for (const b of S.bw.values()) days.set(b.fecha, { ...(days.get(b.fecha) || {}), peso: b.kg });
    for (const m of S.me.values()) days.set(m.fecha, { ...(days.get(m.fecha) || {}), ...m });
    const cols = ['peso', ...MF.map(x => x[0])];
    return ['fecha,' + cols.join(','), ...[...days.entries()].sort().map(([d, o]) => d + ',' + cols.map(c => o[c] != null && o[c] !== '' ? o[c] : '').join(','))].join('\n');
  }
  async function backupText(withPhotos) {
    const o = Store.exportJSON();
    if (withPhotos) for (const p of o.photos) { try { p.img = await Photos.get(p.id); } catch (e) { } }
    return JSON.stringify(o);
  }
  function sheetBackup() {
    const nPh = S.ph.size;
    const Sh = openSheet('Exportar copia', () => `<div class="kpis">${kpi(S.w.size, 'Entrenos')}${kpi(S.bw.size + S.me.size, 'Pesajes y medidas')}</div>
<p class="note">Guarda el archivo en Archivos, iCloud o Drive. Para recuperarlo: Datos → Importar copia.</p>
${nPh ? `<label class="chk" style="margin-top:6px"><input type="checkbox" id="bkPh"> Incluir ${nPh} foto${nPh > 1 ? 's' : ''} (ocupa más)</label>` : ''}
<div class="btns"><button class="btn pri wide" data-act="bksave">Guardar archivo</button><button class="btn wide" data-act="bkcopy">Copiar al portapapeles</button></div>
<p class="note">Si «Guardar archivo» no hace nada en tu móvil, usa «Copiar» y pégalo en una nota: luego se recupera con «Pegar entreno».</p>`, { live: false });
    const ph = () => { const c = $('#bkPh', Sh.el); return !!(c && c.checked); };
    Sh.save = async () => { const t = await backupText(ph()); const ok = await saveFile(`hierro-copia-${M.today}.json`, t, 'application/json'); if (ok) Store.setMeta('lastBackup', M.today); };
    Sh.copy = async () => { const t = await backupText(ph()); if (await copyText(t)) { toast('Copia copiada al portapapeles'); Store.setMeta('lastBackup', M.today); } else toast('No se pudo copiar'); };
  }
  function sheetRestore(j) {
    const hasProf = !!(S.prof && S.prof.nombre);
    const Sh = openSheet('Importar copia', () => `<div class="kpis">${kpi(j.workouts.length, 'Entrenos')}${kpi((j.bodyweight || []).length + (j.measures || []).length, 'Pesajes y medidas')}</div>
<p class="note">${j.profile && j.profile.nombre ? 'Perfil: ' + esc(j.profile.nombre) + '. ' : ''}Se añadirán o sustituirán los datos de la copia; no se borra nada que no esté en ella.</p>
${hasProf && j.profile ? '<label class="chk"><input type="checkbox" id="rsProf"> Sustituir también mi perfil</label>' : ''}
<div class="btns"><button class="btn pri wide" data-act="rsgo">Importar</button></div>`, { live: false });
    Sh.go = async () => {
      const c = $('#rsProf', Sh.el);
      try {
        const n = Store.importJSON(j, { profile: !hasProf || (c && c.checked) });
        for (const p of j.photos || []) if (p && p.id && p.img) { try { await Photos.put(p.id, p.img); } catch (e) { } }
        closeSheet(); toast(`Copia importada: ${n.workouts} entrenos`);
      } catch (e) { toast(e && e.message ? e.message : failMsg(e)); }
    };
  }
  async function restoreFile(file) {
    let j; try { j = JSON.parse(await readText(file)); } catch (e) { return toast('Ese archivo no es una copia válida.'); }
    if (!j || j.app !== 'Hierro' || !Array.isArray(j.workouts)) return toast('No parece una copia de Hierro.');
    sheetRestore(j);
  }
  function downscale(dataUrl, max) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        try {
          const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82));
        } catch (e) { res(dataUrl); }
      };
      img.onerror = () => res(null); img.src = dataUrl;
    });
  }

/*@@TRAIN@@*/
  /* ================= eventos ================= */
  function ensureInputs() {
    if (document.getElementById('fHidden')) return;
    const d = document.createElement('div'); d.id = 'fHidden'; d.style.display = 'none';
    d.innerHTML = '<input type="file" id="gCsv" accept=".csv,text/csv,text/comma-separated-values,text/plain"><input type="file" id="gJson" accept=".json,application/json,text/plain"><input type="file" id="gPhoto" accept="image/*">';
    document.body.appendChild(d);
    $('#gCsv').addEventListener('change', e => e.target.files[0] && importCsv(e.target.files[0]));
    $('#gJson').addEventListener('change', e => e.target.files[0] && restoreFile(e.target.files[0]));
    $('#gPhoto').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      toast('Guardando foto…', 6000);
      try {
        const small = await downscale(await readDataURL(f), 1280); if (!small) throw new Error('img');
        const id = 'p' + Date.now().toString(36); await Photos.put(id, small); Store.put('photos', id, { fecha: M.today, nota: '' }); toast('Foto guardada');
      } catch (err) { toast('No se pudo guardar la foto.'); }
    });
  }
  const closeChooser = () => { if (sheets.length && sheets[sheets.length - 1].title === 'Añadir') closeSheet(); };
  const filePick = id => { ensureInputs(); const el = document.getElementById(id); el.value = ''; el.click(); };
  const top = () => sheets[sheets.length - 1];

  const armed = new WeakMap();
  const ACT = {
    back: () => closeSheet(),
    go: a => { location.hash = '#' + a.dataset.go; },
    w: a => sheetSession(a.dataset.id),
    x: a => sheetExercise(a.dataset.k),
    m: a => sheetMuscle(a.dataset.m),
    day: a => { const d = M.daily.get(a.dataset.d); if (d && d.wids.length) sheetSession(d.wids[d.wids.length - 1]); },
    more: () => { V.listN += 30; render(); },
    seg: a => { if (a.dataset.k === 'rc') { V.rc.tab = a.dataset.v; const s = top(); if (s && s.rcalc) s.repaint(); return; } if (a.dataset.k === 'tl') { V.tl.tab = a.dataset.v; const s = top(); if (s && s.tools) s.repaint(); return; } if (a.dataset.k === 'fzf') V.fz.f = a.dataset.v; else V[a.dataset.k] = a.dataset.v; render(); },
    add: () => { closeChooser(); openForm(); },
    paste: () => { closeChooser(); sheetPaste(); },
    pclip: async () => { try { const t = await navigator.clipboard.readText(); const s = top(); if (s && s.fill) s.fill(t); } catch (e) { toast('Mantén pulsado el cuadro y elige «Pegar».'); } },
    psave: () => { const s = top(); s && s.save && s.save(); },
    csv: () => { closeChooser(); filePick('gCsv'); },
    photo: () => filePick('gPhoto'),
    restore: () => filePick('gJson'),
    backup: () => sheetBackup(),
    bksave: () => { const s = top(); s && s.save && s.save(); },
    bkcopy: () => { const s = top(); s && s.copy && s.copy(); },
    install: async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { } installEvt = null; render(); },
    hideinst: () => { Store.setMeta('hideInstall', true); },
    editw: a => { const w = S.w.get(a.dataset.id); if (w) openForm({ ...w, id: a.dataset.id }); },
    delw: async a => { try { await del('workouts/' + a.dataset.id); closeSheet(); toast('Entreno borrado'); } catch (e) { toast(failMsg(e)); } },
    copyw: async a => { const w = S.w.get(a.dataset.id); if (w && await copyText(Paste.toText(w))) toast('Entreno copiado como texto'); },
    editx: a => sheetEditEx(a.dataset.k),
    savex: () => { const s = top(); s && s.saveX && s.saveX(); },
    resetx: () => { const s = top(); s && s.resetX && s.resetX(); },
    impgo: () => { const s = top(); s && s.go && s.go(); },
    rsgo: () => { const s = top(); s && s.go && s.go(); },
    faddex: () => { const s = formSheet(); if (!s) return; s.draft.ej.push({ n: '', disp: '', s: [{ w: '', r: '', rpe: '', tp: 'n' }] }); s.repaint(); const ins = s.el.querySelectorAll('input[list=exnames]'); if (ins.length) ins[ins.length - 1].focus(); },
    fdelex: a => { const s = formSheet(); if (!s) return; s.draft.ej.splice(+a.dataset.i, 1); if (!s.draft.ej.length) s.draft.ej.push({ n: '', disp: '', s: [{ w: '', r: '', rpe: '', tp: 'n' }] }); s.repaint(); },
    faddset: a => { const s = formSheet(); if (!s) return; const e = s.draft.ej[+a.dataset.i]; const l = e.s[e.s.length - 1]; e.s.push(l ? { ...l, tp: l.tp === 'w' ? 'n' : l.tp } : { w: '', r: '', rpe: '', tp: 'n' }); s.repaint(); },
    fdelset: a => { const s = formSheet(); if (!s) return; const e = s.draft.ej[+a.dataset.i]; e.s.splice(+a.dataset.j, 1); if (!e.s.length) e.s.push({ w: '', r: '', rpe: '', tp: 'n' }); s.repaint(); },
    ai: a => copyAI(a.dataset.mode),
    bk: a => {
      const f = a.dataset.f, d = M.today;
      if (f === 'csv') saveFile(`hierro-entrenos-${d}.csv`, G.toHevyCSV([...S.w.values()]), 'text/csv');
      else saveFile(`hierro-cuerpo-${d}.csv`, bodyCSV(), 'text/csv');
    },
    delbw: async a => { try { await del('bodyweight/' + a.dataset.d); toast('Pesaje borrado'); } catch (e) { toast(failMsg(e)); } },
    delme: async a => { try { await del('measures/' + a.dataset.d); toast('Medidas borradas'); } catch (e) { toast(failMsg(e)); } },
    phsel: a => { const id = a.dataset.id; let s = V.ph || []; s = s.includes(id) ? s.filter(x => x !== id) : [...s, id].slice(-2); V.ph = s; render(); },
    phclear: () => { V.ph = null; render(); },
    phdel: async a => { try { Store.del('photos', a.dataset.id); Photos.del(a.dataset.id).catch(() => { }); V.ph = null; toast('Foto borrada'); } catch (e) { toast(failMsg(e)); } },
    wipe: () => { try { Store.wipe('workouts'); toast('Entrenos borrados'); } catch (e) { toast(failMsg(e)); } },
    wipeall: () => { try { localStorage.removeItem('hierro:v1'); } catch (e) { } try { indexedDB.deleteDatabase('hierro-fotos'); } catch (e) { } location.hash = ''; location.reload(); },
    closeov: a => { const r = a.closest('.rankup'); if (r) r.remove(); },
    ...TRAIN_ACT,
    ...OB_ACT,
    ...RC_ACT,
    ...DIET_ACT,
    ...SOC_ACT
  };
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-tab]');
    if (t) { while (sheets.length) closeSheet(); if (location.hash === '#' + t.dataset.tab) window.scrollTo(0, 0); else location.hash = '#' + t.dataset.tab; return; }
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act; const fn = ACT[act]; if (!fn) return;
    if (a.tagName === 'BUTTON' && a.type === 'submit' && a.closest('form')) return;
    if (a.dataset.confirm) {
      if (!armed.get(a)) { const old = a.textContent; armed.set(a, old); a.textContent = a.dataset.confirm; a.classList.add('armed'); setTimeout(() => { if (armed.get(a)) { a.textContent = old; armed.delete(a); a.classList.remove('armed'); } }, 4000); ev.preventDefault(); return; }
      armed.delete(a);
    }
    ev.preventDefault(); fn(a, ev);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { const r = document.querySelector('.rankup'); if (r) return r.remove(); if (sheets.length) closeSheet(); }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.kpi[role=button]')) { ev.preventDefault(); ev.target.click(); }
  });
  document.addEventListener('input', ev => { if (ev.target.id === 'fzq') { V.fz.q = ev.target.value; render(); } });
  document.addEventListener('change', ev => { if (ev.target.id === 'fzs') { V.fz.sort = ev.target.value; render(); } });
  document.addEventListener('submit', ev => {
    const f = ev.target.closest('form[data-form]'); if (!f || f.dataset.form === 'w') return;
    ev.preventDefault();
    const kind = f.dataset.form;
    const num = id => parseFloat(String($(id).value).replace(',', '.'));
    try {
      if (kind === 'bw') {
        const fecha = $('#bwd').value, v = num('#bwk');
        if (!fecha || !(v > 25 && v < 300)) return toast('Pon un peso válido.');
        Store.put('bodyweight', fecha, { fecha, kg: Math.round(v * 10) / 10 }); $('#bwk').value = ''; toast('Peso guardado');
      } else if (kind === 'me') {
        const fecha = $('#med').value || M.today; const o = { fecha }; let any = false;
        for (const [k] of MF) { const v = num('#m_' + k); if (v > 0) { o[k] = Math.round(v * 10) / 10; any = true; } }
        if (!any) return toast('Rellena al menos una medida.');
        const prev = Store.get('measures', fecha) || {}; delete prev.id; delete prev._u;
        Store.put('measures', fecha, { ...prev, ...o }); MF.forEach(([k]) => { const el = $('#m_' + k); if (el) el.value = ''; }); toast('Medidas guardadas');
      } else if (kind === 'prof') {
        const P = { ...(S.prof || {}) }; const edad = Math.round(num('#pE'));
        const n = $('#pN').value.trim(); if (n) P.nombre = n;
        P.sexo = $('#pS').value === 'm' ? 'm' : 'h';
        if (edad >= 12 && edad <= 90 && edad !== M.age) { P.edad = edad; P.edadRef = M.today; }
        const alt = num('#pA'); if (alt >= 120 && alt <= 230) P.altura = alt;
        P.inicio = $('#pI').value || null;
        Store.setProfile(P); toast('Perfil guardado');
      }
    } catch (e) { toast(failMsg(e)); }
  });
  $('#btnAdd').addEventListener('click', () => {
    if (!M || !S.prof || !S.prof.nombre) return;
    openSheet('Añadir', () => `<div class="card">${liveGet() ? '<button class="mrow" data-act="lopen"><span><b>Volver al entreno en curso</b><br><span class="note">Sigue donde lo dejaste</span></span><span>›</span></button>' : '<button class="mrow" data-act="lempty"><span><b>Empezar entreno</b><br><span class="note">En directo, con temporizador de descanso</span></span><span>›</span></button>'}
<button class="mrow" data-act="rnew"><span><b>Crear rutina</b><br><span class="note">Ejercicios, series, reps y días</span></span><span>›</span></button>
<button class="mrow" data-act="paste"><span><b>Pegar entreno</b><br><span class="note">El texto de tus notas, WhatsApp u otra app</span></span><span>›</span></button>
<button class="mrow" data-act="add"><span><b>Entrada manual</b><br><span class="note">Escribe ejercicios y series</span></span><span>›</span></button>
<button class="mrow" data-act="rcalc"><span><b>Calculadora de rango</b><br><span class="note">Qué rango serías con un levantamiento</span></span><span>›</span></button></div>`, { live: false });
  });
  $('#btnMe').addEventListener('click', () => { if (!S.prof || !S.prof.nombre) return; while (sheets.length) closeSheet(); location.hash = '#perfil'; });
  // Funciona sin conexión cuando está publicada (https)
  if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { }); });
  ensureInputs();
  boot();
}
