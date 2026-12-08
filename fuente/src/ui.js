/* Utilidades de interfaz: formato, medallas, gráficas SVG, mapa muscular, hojas y avisos */
(function (root) {
  const G = root.GYM;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (v, d = 1) => v == null || !isFinite(v) ? '—' : Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const kg = (v, d = 1) => v == null || !isFinite(v) ? '—' : nf(v, d) + '\u00a0kg';
  const pct = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d) + '\u00a0%';
  const sign = (v, d = 1) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '±') + nf(Math.abs(v), d);
  const ton = v => v == null ? '—' : v >= 10000 ? nf(v / 1000, 1) + '\u00a0t' : nf(v, 0) + '\u00a0kg';
  const cls = v => v == null || !isFinite(v) || Math.abs(v) < 1e-9 ? 'mute' : v > 0 ? 'up' : 'down';
  const dfmt = (k, o) => k ? G.parseDay(k).toLocaleDateString('es-ES', o || { weekday: 'short', day: 'numeric', month: 'short' }) : '—';
  const dshort = k => dfmt(k, { day: 'numeric', month: 'short' });
  const dlong = k => dfmt(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const ago = (k, today) => { if (!k) return '—'; const d = G.diffDays(k, today); return d === 0 ? 'hoy' : d === 1 ? 'ayer' : d < 0 ? 'en el futuro' : d < 14 ? `hace ${d} días` : d < 60 ? `hace ${Math.round(d / 7)} sem.` : `hace ${Math.round(d / 30.4)} meses`; };
  const months = m => m < 1 ? `${Math.max(1, Math.round(m * 4.35))} semanas` : `${nf(m, m < 3 ? 1 : 0)} ${m < 1.5 ? 'mes' : 'meses'}`;

  /* colores */
  function mix(hex, t, to) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const T = to === 'w' ? 255 : 0;
    r = Math.round(r + (T - r) * t); g = Math.round(g + (T - g) * t); b = Math.round(b + (T - b) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const alpha = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  // tonos por color de rango: [claro, base, oscuro] — gris, verde, azul, morado, dorado
  const METAL = [
    ['#f1f4f8', '#a9b2be', '#4c535e'], ['#d2fbe2', '#3fcf7f', '#125f37'], ['#dbe8ff', '#4f8dff', '#1b3c94'],
    ['#efe3ff', '#b07cff', '#47208f'], ['#fff6cc', '#f5c542', '#875c06']
  ];
  const GLOW = [0, 0.28, 0.42, 0.58, 0.8];
  const metal = r => METAL[Math.max(0, Math.min(9, r)) >> 1];
  const hexPts = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2); }).join(' ');

  /* blasón del rango: escudo heráldico con el emblema de cada título */
  const SHIELD = 'M50 6 L85 15.5 C85 50 76 73 50 94 C24 73 15 50 15 15.5 Z';
  const SHIELD_IN = 'M50 12.5 L79 20.5 C79 49 71.5 68.5 50 86.5 C28.5 68.5 21 49 21 20.5 Z';
  // emblemas en una caja de 40×40 (se colocan en el centro del escudo)
  function crown(k, L, B, D) {
    // k: 1 (Barón) … 7 (Emperador): cada corona más alta, más ancha y más rica
    const W = 21 + k * 2.6, H = 8 + k * 2.4, x0 = 20 - W / 2, x1 = 20 + W / 2, yb = 34, bh = 4.2 + k * 0.25, yt = yb - bh;
    const n = k <= 1 ? 0 : k <= 3 ? 5 : 7;
    let o = '';
    if (k >= 5) { // arcos
      const ya = yt - H * 1.05;
      o += `<path d="M${x0 + 2} ${yt - H * .45} Q20 ${ya - 4} ${x1 - 2} ${yt - H * .45}" fill="none" stroke="${L}" stroke-width="2.4"/><path d="M${20 - W * .18} ${yt - H * .5} Q20 ${ya + 1} ${20 + W * .18} ${yt - H * .5}" fill="none" stroke="${L}" stroke-width="1.6" opacity=".8"/>`;
      if (k >= 6) o += `<circle cx="20" cy="${ya - 2.4}" r="${2.3 + (k - 6) * .6}" fill="${L}"/><path d="M20 ${ya - 4.5} V${ya - 10 - (k - 6) * 2} M${17.2 - (k - 6)} ${ya - 7.6 - (k - 6)} H${22.8 + (k - 6)}" stroke="${L}" stroke-width="${2 + (k - 6) * .5}" stroke-linecap="round"/>`;
      else o += `<circle cx="20" cy="${ya - 2}" r="2.2" fill="${L}"/>`;
    }
    if (n) { // cuerpo con puntas
      let d = `M${x0} ${yt} L${x0} ${yt - H * .5}`;
      for (let i = 0; i < n; i++) {
        const xp = x0 + W * (i + .5) / n, xv = x0 + W * (i + 1) / n, c = 1 - Math.abs(i - (n - 1) / 2) / ((n + 1) / 2);
        d += ` L${xp.toFixed(1)} ${(yt - H * (.62 + .38 * c)).toFixed(1)} L${xv.toFixed(1)} ${(i === n - 1 ? yt - H * .5 : yt - H * .38).toFixed(1)}`;
      }
      o += `<path d="${d} L${x1} ${yt} Z" fill="${L}"/>`;
      for (let i = 0; i < n; i++) {
        const xp = x0 + W * (i + .5) / n, c = 1 - Math.abs(i - (n - 1) / 2) / ((n + 1) / 2), yp = yt - H * (.62 + .38 * c);
        if (k >= 3 && i % 2 === 0) o += `<path d="M${xp} ${yp - 4.5} q2.6 2 0 4.5 q-2.6 -2.5 0 -4.5z M${xp - 2.6} ${yp - 1.2} q1.6 -.8 2.6 1.2 M${xp + 2.6} ${yp - 1.2} q-1.6 -.8 -2.6 1.2" fill="${L}" stroke="${L}" stroke-width="1"/>`;
        else o += `<circle cx="${xp.toFixed(1)}" cy="${(yp - 1.4).toFixed(1)}" r="${1.5 + k * .12}" fill="${L}"/>`;
      }
    } else for (let i = 0; i < 3; i++) o += `<circle cx="${20 + (i - 1) * 6}" cy="${yt - 2.2}" r="1.9" fill="${L}"/>`;
    o += `<rect x="${x0}" y="${yt}" width="${W}" height="${bh}" rx="1.2" fill="${L}"/>`;
    if (k >= 2) { const g = k >= 4 ? 5 : 3; for (let i = 0; i < g; i++) { const x = x0 + W * (i + .5) / g; o += i % 2 ? `<circle cx="${x.toFixed(1)}" cy="${yt + bh / 2}" r="1.05" fill="${D}"/>` : `<rect x="${(x - 1.4).toFixed(1)}" y="${(yt + bh / 2 - 1.4).toFixed(1)}" width="2.8" height="2.8" transform="rotate(45 ${x.toFixed(1)} ${yt + bh / 2})" fill="${k >= 6 ? '#ff5d6c' : D}"/>`; } }
    return o;
  }
  function emblem(r, L, B, D) {
    if (r === 0) return `<path d="M20 39 V14 M9.5 2.5 V9.5 Q9.5 14 14 14 H26 Q30.5 14 30.5 9.5 V2.5 M20 0.5 V14" fill="none" stroke="${L}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (r === 1) return `<path d="M20 2 L34 6.5 C34 21 29.5 30 20 37.5 C10.5 30 6 21 6 6.5 Z" fill="${L}"/><path d="M11 17 L20 11 L29 17 M11 24 L20 18 L29 24" fill="none" stroke="${D}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (r === 2) return `<path d="M20 0 L23 5 V25 H17 V5 Z" fill="${L}"/><path d="M20 5 V24" stroke="${D}" stroke-width="1" opacity=".6"/><rect x="8.5" y="25" width="23" height="3.6" rx="1.6" fill="${L}"/><rect x="18.2" y="28.6" width="3.6" height="7" fill="${L}"/><circle cx="20" cy="37.6" r="2.6" fill="${L}"/>`;
    return crown(r - 2, L, B, D);
  }
  let mid = 0;
  function medal(rank, size = 64, opt = {}) {
    const id = ++mid;
    if (!rank) return `<svg class="medal" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path d="${SHIELD}" transform="translate(0 3)" fill="#07080a"/><path d="${SHIELD}" fill="#1a1d24" stroke="rgba(255,255,255,.08)" stroke-width="1.5"/><path d="${SHIELD_IN}" fill="#13151a"/><text x="50" y="56" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="22" fill="#4a4f5a">?</text></svg>`;
    const r = rank.r, g = r >> 1, [L, B, D] = METAL[g];
    const sc = opt.ring ? 0.8 : 1;
    const circ = 2 * Math.PI * 47;
    const ring = opt.ring ? `<circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="3"/><circle class="ringp" cx="50" cy="50" r="47" fill="none" stroke="url(#R${id})" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${(circ * Math.max(0.015, rank.pct)).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 50 50)"/>` : '';
    const glow = GLOW[g] ? `<circle cx="50" cy="50" r="49" fill="url(#G${id})"/>` : '';
    const laurel = r === 9 ? (() => { let l = ''; for (let i = 0; i < 7; i++) { const a = (112 + i * 12) * Math.PI / 180, x = 50 + 44 * Math.cos(a), y = 52 + 42 * Math.sin(a); l += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.2" ry="2.2" transform="rotate(${(112 + i * 12 + 72).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${L}"/>`; } return l + `<g transform="translate(100 0) scale(-1 1)">${l}</g>`; })() : '';
    const sparks = g >= 3 ? [[18, 14, 1], [83, 22, .8], [86, 60, .6], [12, 52, .7]].map(([x, y, k]) => `<path d="M${x} ${y - 5 * k} L${x + 1.3 * k} ${y - 1.3 * k} L${x + 5 * k} ${y} L${x + 1.3 * k} ${y + 1.3 * k} L${x} ${y + 5 * k} L${x - 1.3 * k} ${y + 1.3 * k} L${x - 5 * k} ${y} L${x - 1.3 * k} ${y - 1.3 * k} Z" fill="${L}" class="spk" opacity=".9"/>`).join('') : '';
    const sweep = g === 4 && size >= 40 ? `<clipPath id="C${id}"><path d="${SHIELD}"/></clipPath><g clip-path="url(#C${id})"><rect class="sweep" x="-60" y="-10" width="26" height="130" transform="rotate(18 50 50)" fill="rgba(255,255,255,.45)"/></g>` : '';
    const showNum = opt.num !== false && size >= 34;
    return `<svg class="medal g${g}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${esc(rank.label)}">
<defs>
<radialGradient id="G${id}"><stop offset=".45" stop-color="${B}" stop-opacity="${GLOW[g]}"/><stop offset="1" stop-color="${B}" stop-opacity="0"/></radialGradient>
<linearGradient id="A${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L}"/><stop offset=".45" stop-color="${B}"/><stop offset="1" stop-color="${D}"/></linearGradient>
<linearGradient id="E${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${D}"/><stop offset="1" stop-color="${L}"/></linearGradient>
<radialGradient id="F${id}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${mix(B, .1, 'w')}"/><stop offset=".55" stop-color="${mix(B, .25, 'b')}"/><stop offset="1" stop-color="${mix(B, .6, 'b')}"/></radialGradient>
<linearGradient id="R${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L}"/><stop offset="1" stop-color="${B}"/></linearGradient>
</defs>
${ring}<g transform="translate(50 50) scale(${sc}) translate(-50 -50)">${glow}${laurel}
<path d="${SHIELD}" transform="translate(0 3.5)" fill="${alpha(D, .85)}"/>
<path d="${SHIELD}" fill="url(#A${id})"/>
<path d="${SHIELD_IN}" transform="translate(50 50) scale(1.06) translate(-50 -50)" fill="url(#E${id})"/>
<path d="${SHIELD_IN}" fill="url(#F${id})"/>
<g transform="translate(30 ${showNum ? 22 : 27})">${emblem(r, L, B, D)}</g>
${showNum ? `<path d="M33 67 H67 L64 72.5 L67 78 H33 L36 72.5 Z" fill="${alpha(D, .9)}" stroke="${alpha(L, .5)}" stroke-width=".8"/><text x="50" y="76.3" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="10.5" fill="${L}">${rank.num}</text>` : ''}
<path d="M17 17 L50 7.5 L83 17" stroke="rgba(255,255,255,.55)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
${sweep}${sparks}</g></svg>`;
  }
  const rankChip = (rank, score) => rank ? `<span class="chip" style="color:${rank.color}">${esc(rank.label)}${score != null ? ` <span class="mute">${nf(score, 0)}</span>` : ''}</span>` : '<span class="chip mute">Sin rango</span>';

  /* gráficas */
  const CH = new Map(); let chid = 0;
  function chart(cfg, h = 200) { const id = 'c' + (++chid); CH.set(id, cfg); return `<div class="fig${cfg.type === 'spark' ? ' spark' : ''}" style="height:${h}px" data-c="${id}"><svg role="img" aria-label="${esc(cfg.label || 'Gráfica')}"></svg></div>`; }
  function mountCharts(rootEl) {
    rootEl.querySelectorAll('.fig[data-c]').forEach(el => {
      if (el._ro) return; const cfg = CH.get(el.dataset.c); if (!cfg) return;
      const draw = () => { try { drawChart(el, cfg); } catch (e) { console.error(e); } };
      el._ro = new ResizeObserver(draw); el._ro.observe(el);
      if (cfg.type === 'spark') return;
      const svg = el.querySelector('svg');
      const pick = ev => { const r = svg.getBoundingClientRect(); el._sel = (ev.clientX - r.left); draw(); };
      svg.addEventListener('pointerdown', pick); svg.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) pick(ev); });
      svg.addEventListener('pointerleave', () => { el._sel = null; draw(); });
    });
  }
  function pruneCharts() { const live = new Set([...document.querySelectorAll('.fig[data-c]')].map(e => e.dataset.c)); for (const k of CH.keys()) if (!live.has(k)) CH.delete(k); }
  function niceTicks(lo, hi, n = 4) {
    if (hi - lo < 1e-9) { hi = lo + 1; }
    const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), s = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => raw <= x) || 10 * p;
    const a = Math.floor(lo / s) * s, b = Math.ceil(hi / s) * s; const t = []; for (let v = a; v <= b + s / 2; v += s) t.push(+v.toFixed(6)); return t;
  }
  // curva suave (monótona en x) a partir de puntos
  function smooth(pts) {
    if (pts.length < 3) return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    const n = pts.length, dx = [], dy = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; dy[i] = pts[i + 1][1] - pts[i][1]; m[i] = dx[i] ? dy[i] / dx[i] : 0; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += `C${(pts[i][0] + h).toFixed(1)} ${(pts[i][1] + h * t[i]).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)} ${(pts[i + 1][1] - h * t[i + 1]).toFixed(1)} ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`; }
    return d;
  }
  const T = (x, y, s, a = 'start', col = '#7d828e', w = 500) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" font-size="11.5" font-weight="${w}" fill="${col}" font-family="Inter,system-ui,sans-serif">${esc(s)}</text>`;
  let gid = 0;
  function drawChart(el, cfg) {
    const svg = el.querySelector('svg'); const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const yf = cfg.yFmt || (v => nf(v, 0));
    if (cfg.type === 'bar') return drawBars(svg, W, H, cfg, yf, el._sel);
    if (cfg.type === 'spark') return drawSpark(svg, W, H, cfg);
    const ser = cfg.series.filter(s => s.pts && s.pts.length);
    if (!ser.length) { svg.innerHTML = T(W / 2, H / 2, 'Sin datos todavía', 'middle'); return; }
    const X = p => typeof p.x === 'string' ? G.parseDay(p.x).getTime() : p.x;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const s of ser) for (const p of s.pts) { const x = X(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    for (const r of (cfg.refs || [])) { y0 = Math.min(y0, r.y); y1 = Math.max(y1, r.y); }
    if (x1 - x0 < 864e5) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
    const padY = (y1 - y0) * 0.12 || Math.abs(y1) * 0.05 || 1; y0 -= padY; y1 += padY; if (cfg.yMin != null) y0 = Math.max(y0, cfg.yMin);
    const ticks = niceTicks(y0, y1, H < 170 ? 3 : 4); y0 = Math.min(y0, ticks[0]); y1 = Math.max(y1, ticks[ticks.length - 1]);
    const L = W < 380 ? 36 : 42, R = 10, Tp = 14, B = 24;
    const sx = x => L + (x - x0) / (x1 - x0) * (W - L - R), sy = y => Tp + (1 - (y - y0) / (y1 - y0)) * (H - Tp - B);
    const g = ++gid;
    let defs = '', o = '';
    for (const t of ticks) { if (t < y0 - 1e-9 || t > y1 + 1e-9) continue; o += `<line x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}" stroke="rgba(255,255,255,.06)" stroke-dasharray="2 4"/>` + T(L - 8, sy(t) + 4, yf(t), 'end'); }
    if (cfg.band) o += `<rect x="${L}" width="${W - L - R}" y="${sy(Math.min(cfg.band.hi, y1))}" height="${Math.max(0, sy(Math.max(cfg.band.lo, y0)) - sy(Math.min(cfg.band.hi, y1)))}" fill="${cfg.band.color || 'rgba(71,217,138,.08)'}"/>`;
    for (const r of (cfg.refs || [])) o += `<line x1="${L}" x2="${W - R}" y1="${sy(r.y)}" y2="${sy(r.y)}" stroke="${r.color || 'rgba(255,255,255,.35)'}" stroke-dasharray="4 5"/>` + (r.label ? T(W - R, sy(r.y) - 6, r.label, 'end', r.color || '#a3a7b2', 600) : '');
    const fd = ms => new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
    if (cfg.xType !== 'num') { o += T(L, H - 5, fd(x0)); if (W > 300) o += T((L + W - R) / 2, H - 5, fd((x0 + x1) / 2), 'middle'); o += T(W - R, H - 5, fd(x1), 'end'); }
    ser.forEach((s, si) => {
      const pts = s.pts.map(p => [sx(X(p)), sy(p.y)]).sort((a, b) => a[0] - b[0]);
      const d = s.curve === false ? pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') : smooth(pts);
      if (s.area && pts.length > 1) {
        defs += `<linearGradient id="g${g}_${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".38"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`;
        o += `<path d="${d}L${pts[pts.length - 1][0].toFixed(1)} ${sy(y0)}L${pts[0][0].toFixed(1)} ${sy(y0)}Z" fill="url(#g${g}_${si})"/>`;
      }
      if (s.line !== false) o += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.6}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="4 5" opacity=".8"' : ''}/>`;
      if (s.dots === true || (s.line === false && pts.length < 200)) o += pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${s.r || 2.6}" fill="${s.color}" opacity="${s.line === false ? .55 : 1}"/>`).join('');
      if (s.end !== false && s.line !== false && !s.dash && pts.length) { const p = pts[pts.length - 1]; o += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="8" fill="${s.color}" opacity=".18"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${s.color}" stroke="#0b0c0f" stroke-width="2"/>`; }
    });
    if (el._sel != null) {
      const xs = el._sel; let best = null;
      for (const p of ser[0].pts) { const dx = Math.abs(sx(X(p)) - xs); if (!best || dx < best.dx) best = { dx, p }; }
      if (best) {
        const px = sx(X(best.p)); const xv = X(best.p);
        o += `<line x1="${px}" x2="${px}" y1="${Tp}" y2="${H - B}" stroke="rgba(255,255,255,.3)"/>`;
        const lines = [cfg.xType === 'num' ? String(best.p.x) : new Date(xv).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' })];
        for (const s of ser) { let q = null; for (const p of s.pts) { const dx = Math.abs(X(p) - xv); if (!q || dx < q.dx) q = { dx, p }; } if (q && q.dx < 864e5 * 4) { lines.push((s.name ? s.name + ': ' : '') + yf(q.p.y)); o += `<circle cx="${sx(X(q.p)).toFixed(1)}" cy="${sy(q.p.y).toFixed(1)}" r="4.5" fill="${s.color}" stroke="#0b0c0f" stroke-width="2"/>`; } }
        const bw = Math.max(...lines.map(l => l.length)) * 6.8 + 18, bh = lines.length * 17 + 10;
        const bx = Math.min(Math.max(px - bw / 2, L), W - R - bw);
        o += `<rect x="${bx}" y="${Tp - 4}" width="${bw}" height="${bh}" rx="10" fill="#f3f2ee"/>` + lines.map((l, i) => T(bx + 9, Tp + 13 + i * 17, l, 'start', '#0b0c0f', i ? 700 : 500)).join('');
      }
    }
    svg.innerHTML = `<defs>${defs}</defs>` + o;
  }
  function drawSpark(svg, W, H, cfg) {
    const v = cfg.values.filter(x => x != null && isFinite(x)); if (v.length < 2) { svg.innerHTML = ''; return; }
    const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
    const pts = v.map((y, i) => [2 + i / (v.length - 1) * (W - 6), 3 + (1 - (y - lo) / span) * (H - 7)]);
    const g = ++gid; const d = smooth(pts); const c = cfg.color || '#ff4d3d';
    svg.innerHTML = `<defs><linearGradient id="s${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${pts[pts.length - 1][0]} ${H}L${pts[0][0]} ${H}Z" fill="url(#s${g})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="2.8" fill="${c}"/>`;
  }
  function drawBars(svg, W, H, cfg, yf, sel) {
    const bars = cfg.bars; if (!bars.length) { svg.innerHTML = T(W / 2, H / 2, 'Sin datos todavía', 'middle'); return; }
    const L = W < 380 ? 36 : 42, R = 6, Tp = 26, B = 24;
    let y1 = Math.max(...bars.map(b => b.v), ...(cfg.refs || []).map(r => r.y), 1);
    const ticks = niceTicks(0, y1, H < 170 ? 3 : 4); y1 = ticks[ticks.length - 1];
    const sy = y => Tp + (1 - y / y1) * (H - Tp - B);
    const n = bars.length, slot = (W - L - R) / n, bw = Math.max(3, Math.min(30, slot * 0.62));
    const g = ++gid;
    let o = '', defs = '';
    for (const t of ticks) o += `<line x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}" stroke="rgba(255,255,255,.06)" stroke-dasharray="2 4"/>` + T(L - 8, sy(t) + 4, yf(t), 'end');
    for (const r of (cfg.refs || [])) o += `<line x1="${L}" x2="${W - R}" y1="${sy(r.y)}" y2="${sy(r.y)}" stroke="${r.color || 'rgba(255,255,255,.35)'}" stroke-dasharray="4 5"/>`;
    const every = Math.ceil(n / Math.max(1, Math.floor((W - L) / 44)));
    let hit = null; if (sel != null) hit = Math.max(0, Math.min(n - 1, Math.floor((sel - L) / slot)));
    const show = hit != null ? hit : n - 1;
    bars.forEach((b, i) => {
      const x = L + slot * i + (slot - bw) / 2, y = sy(b.v), h = Math.max(0, sy(0) - y);
      const c = b.color || '#ff4d3d';
      defs += `<linearGradient id="b${g}_${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c, .25, 'w')}"/><stop offset="1" stop-color="${c}" stop-opacity="${b.dim ? .35 : .85}"/></linearGradient>`;
      const r = Math.min(bw / 2, 7, h / 2);
      o += h > 0 ? `<path d="M${x.toFixed(1)} ${(y + h).toFixed(1)}V${(y + r).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)}H${(x + bw - r).toFixed(1)}Q${(x + bw).toFixed(1)} ${y.toFixed(1)} ${(x + bw).toFixed(1)} ${(y + r).toFixed(1)}V${(y + h).toFixed(1)}Z" fill="url(#b${g}_${i})" opacity="${hit == null || hit === i ? 1 : .4}"/>` : '';
      if (i === show && h > 0) o += `<rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${(bw + 6).toFixed(1)}" height="${(h + 3).toFixed(1)}" rx="${r + 3}" fill="none" stroke="${c}" stroke-opacity=".35"/>`;
      if ((n - 1 - i) % every === 0) o += T(x + bw / 2, H - 5, b.label, 'middle', i === show ? '#f3f2ee' : '#7d828e', i === show ? 700 : 500);
    });
    const b = bars[show];
    if (b) { const x = L + slot * show + slot / 2; const txt = (b.hint ? b.hint + ' · ' : '') + yf(b.v); const tw = txt.length * 6.6 + 18; const bx = Math.min(Math.max(x - tw / 2, L), W - R - tw); o += `<rect x="${bx}" y="0" width="${tw}" height="21" rx="10.5" fill="#f3f2ee"/>` + T(bx + 9, 14.5, txt, 'start', '#0b0c0f', 700); }
    svg.innerHTML = `<defs>${defs}</defs>` + o;
  }

  /* mapa muscular: silueta suave + músculos (mitad izquierda reflejada) */
  function smoothClosed(p) {
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length; i++) {
      const p0 = p[(i - 1 + p.length) % p.length], p1 = p[i], p2 = p[(i + 1) % p.length], p3 = p[(i + 2) % p.length];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d + 'Z';
  }
  const HALF = [[60, 31], [55.5, 32], [54.5, 38], [46, 40.5], [37, 43], [31, 49], [28.5, 60], [26.5, 80], [24.5, 98], [21.5, 117], [20, 128], [18.5, 136], [22, 139], [25.5, 135], [28, 124], [31.5, 108], [34.5, 92], [37.5, 76], [39.5, 66], [40.5, 84], [41.5, 100], [39.5, 116], [39, 140], [41, 164], [43, 181], [41, 199], [43.5, 220], [45.5, 233], [42, 240], [53, 241.5], [54.5, 233], [55.5, 212], [56, 188], [57, 163], [58, 140], [60, 126]];
  const SIL = smoothClosed([...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [120 - x, y])]);
  const FRONT = [
    ['trapecio', '<path d="M54 35 Q47 38 42 41.5 Q50 42.5 55 42 Z"/>', 1],
    ['hombroLat', '<path d="M38 43 Q31 46 30 55 Q30 61 32 64 Q35 56 38 50 Z"/>', 1],
    ['hombroAnt', '<path d="M45 42 Q38 43 37 48 Q36 55 34 63 Q40 59 43 52 Q45 47 45 42 Z"/>', 1],
    ['pecho', '<path d="M46.5 43 Q55 41 59 44.5 L59 63 Q51 68.5 44.5 62 Q40.5 55 46.5 43 Z"/>', 1],
    ['biceps', '<path d="M33 64 Q38 63 38 70 Q37.5 80 34.5 86 Q30 85 29.5 77 Q29.5 68 33 64 Z"/>', 1],
    ['antebrazo', '<path d="M29 89 Q34 90 33.5 97 Q31.5 110 28 122 Q24 121 23.5 116 Q25 100 29 89 Z"/>', 1],
    ['abdomen', '<path d="M51 67 Q60 65 69 67 L69.5 105 Q60 112 50.5 105 Z"/>', 0],
    ['abdomen', '<path d="M44 66 Q48 68 48.5 80 Q48.5 96 46 104 Q42.5 100 42 88 Q41.5 75 44 66 Z"/>', 1],
    ['cuadriceps', '<path d="M42 122 Q50 119 57 128 Q58 150 55 176 Q50 180 45.5 176 Q40.5 158 41 136 Q41 127 42 122 Z"/>', 1],
    ['aductores', '<path d="M57.5 128 Q59.5 132 59.5 140 Q59 152 57.5 158 Q56 146 57.5 128 Z"/>', 1],
    ['gemelos', '<path d="M44 191 Q49 186 53.5 193 Q54.5 207 52.5 222 Q48 224 45.5 221 Q42.5 206 44 191 Z"/>', 1]
  ];
  const BACKM = [
    ['trapecio', '<path d="M60 32 Q55 37 44 41.5 Q52 47 56 58 Q58 68 60 76 Q62 68 64 58 Q68 47 76 41.5 Q65 37 60 32 Z"/>', 0],
    ['hombroPost', '<path d="M43 42 Q34 43 31 50 Q30 57 32 63 Q37 55 43 50 Z"/>', 1],
    ['dorsal', '<path d="M44 51 Q52 53 57 62 L58.5 80 Q57 92 52 99 Q46 95 43.5 84 Q40.5 70 44 51 Z"/>', 1],
    ['lumbar', '<path d="M53 96 Q60 92 67 96 L69 112 Q60 116 51 112 Z"/>', 0],
    ['triceps', '<path d="M33 63 Q38 63 38.5 71 Q38 80 35 87 Q30 86 29.5 77 Q29.5 68 33 63 Z"/>', 1],
    ['antebrazo', '<path d="M29 89 Q34 90 33.5 97 Q31.5 110 28 122 Q24 121 23.5 116 Q25 100 29 89 Z"/>', 1],
    ['gluteos', '<path d="M42 115 Q51 109 59.5 116 Q60 128 56 134 Q47 137 42 130 Q40 122 42 115 Z"/>', 1],
    ['isquios', '<path d="M42 136 Q50 137 57 138 Q58 156 55.5 177 Q50 181 45.5 177 Q41 158 42 136 Z"/>', 1],
    ['gemelos', '<path d="M43.5 188 Q49 183 54 189 Q55.5 203 52.5 214 Q48 217 45 213 Q42 201 43.5 188 Z"/>', 1]
  ];
  function figure(shapes, colors, label) {
    let o = `<svg viewBox="12 0 96 246" role="img" aria-label="${label}"><circle cx="60" cy="18" r="12.5" fill="#1b1e25"/><path d="${SIL}" fill="#1b1e25"/>`;
    for (const [m, s, mirror] of shapes) {
      const f = colors[m] || '#262a33';
      const g = `<g data-act="m" data-m="${m}" fill="${f}" stroke="#0b0c0f" stroke-width=".9" style="cursor:pointer">${s}</g>`;
      o += g + (mirror ? `<g transform="translate(120 0) scale(-1 1)">${g}</g>` : '');
    }
    return o + `<path d="${SIL}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="1"/></svg>`;
  }
  const bodyMap = colors => `<div class="bmap"><figure>${figure(FRONT, colors, 'Vista frontal')}<figcaption>Frente</figcaption></figure><figure>${figure(BACKM, colors, 'Vista trasera')}<figcaption>Espalda</figcaption></figure></div>`;

  /* calendario tipo mapa de calor */
  function heatmap(daily, today, weeks = 26) {
    const vols = [...daily.values()].map(d => d.vol).filter(v => v > 0).sort((a, b) => a - b);
    const q = p => vols.length ? vols[Math.min(vols.length - 1, Math.floor(p * vols.length))] : 0;
    const qs = [q(.25), q(.5), q(.75)];
    const lvl = v => v <= 0 ? 1 : v <= qs[0] ? 1 : v <= qs[1] ? 2 : v <= qs[2] ? 3 : 4;
    const colors = ['#1d2129', '#4a1d19', '#8a2a22', '#d23b2e', '#ff6b54'];
    const start = G.addDays(G.mondayOf(today), -7 * (weeks - 1));
    let cells = '', mon = '';
    for (let w = 0; w < weeks; w++) {
      const wk = G.addDays(start, w * 7); const d0 = G.parseDay(wk);
      const firstOfMonth = d0.getDate() <= 7;
      mon += `<span style="grid-column:${w + 1}">${firstOfMonth || w === 0 ? esc(d0.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')) : ''}</span>`;
      for (let i = 0; i < 7; i++) {
        const k = G.addDays(wk, i); const d = daily.get(k); const fut = k > today; const l = d ? lvl(d.vol) : 0;
        cells += `<i title="${esc(dshort(k))}${d ? ' · ' + esc(ton(d.vol)) : ''}" class="${k === today ? 'td' : ''}${l === 4 ? ' hot' : ''}" style="background:${fut ? 'transparent' : colors[l]}" ${d ? `data-act="day" data-d="${k}"` : ''}></i>`;
      }
    }
    return `<div class="hmw"><div class="hmm" style="grid-template-columns:repeat(${weeks},minmax(0,1fr))">${mon}</div><div class="hm" style="grid-template-columns:repeat(${weeks},minmax(0,1fr))">${cells}</div>
<div class="hml"><span>Menos</span>${colors.slice(1).map(c => `<i style="background:${c}"></i>`).join('')}<span>Más volumen</span></div></div>`;
  }

  /* hojas a pantalla completa */
  const sheets = [];
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  function openSheet(title, render, opt = {}) {
    const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="sh"><button class="ib" data-act="back" aria-label="Volver">${BACK}</button><h3></h3>${opt.actions || ''}</div><div class="sb"></div>`;
    el.querySelector('h3').textContent = title;
    document.getElementById('sheets').append(el);
    const S = { el, render, title, live: opt.live !== false, after: opt.after };
    sheets.push(S); paint(S); document.body.style.overflow = 'hidden';
    return S;
  }
  function paint(S) { const sb = S.el.querySelector('.sb'); sb.innerHTML = S.render(); mountCharts(sb); if (S.after) S.after(sb, S); }
  function closeSheet() { const S = sheets.pop(); if (S) { S.el.remove(); if (S.onClose) S.onClose(); } if (!sheets.length) document.body.style.overflow = ''; pruneCharts(); }
  function refreshSheets() { for (const S of sheets) if (S.live) { const y = S.el.scrollTop; try { paint(S); } catch (e) { console.error(e); } S.el.scrollTop = y; } }

  let tt;
  function toast(msg, ms = 2800) { const o = document.getElementById('overlay'); o.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; o.append(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), ms); }

  root.UI = { esc, nf, kg, pct, sign, ton, cls, dfmt, dshort, dlong, ago, months, mix, alpha, metal, hexPts, medal, rankChip, chart, mountCharts, pruneCharts, bodyMap, heatmap, openSheet, closeSheet, refreshSheets, sheets, toast };
})(window);
