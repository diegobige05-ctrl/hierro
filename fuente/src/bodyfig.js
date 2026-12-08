/* Muñeco de cuerpo entero (de frente) para la dieta: cambia con el % de grasa y la musculatura.
   BODYFIG.svg(sexo 'h'|'m', grasa 0..1, musculo 0..1, tamaño) → SVG. Dibujo propio, sin imágenes externas. */
(function (root) {
  'use strict';
  var n = 0;
  var cl = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  function svg(sex, f, m, size) {
    f = cl(f, 0, 1); m = cl(m, 0, 1); var w = sex === 'm';
    var id = 'bf' + (++n), cx = 60;
    var S = (w ? 20.5 : 24.5) + m * 9 + f * 3.5;          // hombros
    var C = S - 2.5 + f * 2.5;                              // pecho
    var W = (w ? 13.5 : 16) + f * 17 - m * 0.5;             // cintura
    var H = (w ? 22 : 18.5) + f * 11 + m * 1.5;             // cadera
    var nk = 6 + m * 3 + f * 2;                             // cuello
    var A = 7 + m * 5.5 + f * 4, Fa = 5.6 + m * 3 + f * 2.4; // brazo y antebrazo
    var T = 12 + m * 4.5 + f * 10, K = 7.5 + m * 2 + f * 2.5, Cf = 8 + m * 3.5 + f * 4.5; // muslo, rodilla, gemelo
    var def = cl(m * (1.15 - f * 1.7), 0, 1);               // cuánto se marcan los músculos
    var lx = function (d) { return r1(cx - d); }, rx = function (d) { return r1(cx + d); };
    // tronco
    var torso = 'M' + lx(nk) + ' 38 C' + lx(nk + 4) + ' 43 ' + lx(S - 4) + ' 42 ' + lx(S) + ' 47'
      + ' C' + lx(S + 1.5) + ' 52 ' + lx(C + 0.5) + ' 58 ' + lx(C) + ' 66'
      + ' C' + lx(C - 1) + ' 76 ' + lx(W + 0.5) + ' 82 ' + lx(W) + ' 92'
      + ' C' + lx(W - 0.5) + ' 100 ' + lx(H) + ' 104 ' + lx(H) + ' 114'
      + ' L' + lx(H - 1) + ' 124 L' + rx(H - 1) + ' 124 L' + rx(H) + ' 114'
      + ' C' + rx(H) + ' 104 ' + rx(W - 0.5) + ' 100 ' + rx(W) + ' 92'
      + ' C' + rx(W + 0.5) + ' 82 ' + rx(C - 1) + ' 76 ' + rx(C) + ' 66'
      + ' C' + rx(C + 0.5) + ' 58 ' + rx(S + 1.5) + ' 52 ' + rx(S) + ' 47'
      + ' C' + rx(S - 4) + ' 42 ' + rx(nk + 4) + ' 43 ' + rx(nk) + ' 38 Z';
    // extremidades como trazos redondeados (cada tramo con su grosor)
    var seg = function (x1, y1, x2, y2, t) { return '<line x1="' + r1(x1) + '" y1="' + y1 + '" x2="' + r1(x2) + '" y2="' + y2 + '" stroke-width="' + r1(t) + '"/>'; };
    var ex = S + 3 + f * 5, hx = S + 4.5 + f * 7;
    var limbs = '';
    [-1, 1].forEach(function (s) {
      limbs += seg(cx + s * (S - 2.5), 50, cx + s * ex, 84, A) + seg(cx + s * ex, 84, cx + s * hx, 116, Fa);
      limbs += '<circle cx="' + r1(cx + s * hx) + '" cy="121" r="' + r1(Fa * 0.62) + '"/>';
      var hip = H * 0.52 + 1, knee = H * 0.42 + 1.5, ank = H * 0.36 + 1.5;
      limbs += seg(cx + s * hip, 118, cx + s * knee, 160, T) + seg(cx + s * knee, 162, cx + s * ank, 202, Cf);
      limbs += '<ellipse cx="' + r1(cx + s * (ank + 2)) + '" cy="206" rx="' + 6.5 + '" ry="3.2"/>';
    });
    // detalles
    var ln = function (d, o, w2) { return '<path d="' + d + '" stroke-opacity="' + r1(o * 10) / 10 + '" stroke-width="' + (w2 || 1.1) + '"/>'; };
    var det = '';
    if (def > 0.05) {
      det += ln('M' + lx(C - 3) + ' 63 Q' + lx(C * 0.45) + ' 71 ' + cx + ' 66 Q' + rx(C * 0.45) + ' 71 ' + rx(C - 3) + ' 63', def);       // pectorales
      det += ln('M' + cx + ' 70 L' + cx + ' 98', def * 0.9);                                                                              // línea alba
      for (var i = 0; i < 3; i++) { var y = 77 + i * 7; det += ln('M' + lx(W * 0.62) + ' ' + y + ' Q' + lx(2) + ' ' + (y + 1.6) + ' ' + cx + ' ' + y + ' Q' + rx(2) + ' ' + (y + 1.6) + ' ' + rx(W * 0.62) + ' ' + y, def * (1 - i * 0.12)); }
      det += ln('M' + lx(W * 0.75) + ' 96 Q' + lx(4) + ' 112 ' + cx + ' 116 Q' + rx(4) + ' 112 ' + rx(W * 0.75) + ' 96', def * 0.7);        // oblicuos
      det += ln('M' + lx(S - 1) + ' 52 Q' + lx(S - 6) + ' 58 ' + lx(S - 5.5) + ' 64', def * 0.8) + ln('M' + rx(S - 1) + ' 52 Q' + rx(S - 6) + ' 58 ' + rx(S - 5.5) + ' 64', def * 0.8); // deltoides
      det += ln('M' + lx(H * 0.5) + ' 134 Q' + lx(H * 0.42) + ' 146 ' + lx(H * 0.5 - 1) + ' 156', def * 0.7) + ln('M' + rx(H * 0.5) + ' 134 Q' + rx(H * 0.42) + ' 146 ' + rx(H * 0.5 - 1) + ' 156', def * 0.7); // cuádriceps
    }
    if (f > 0.42) det += '<ellipse cx="' + cx + '" cy="' + (97 + f * 3) + '" rx="' + r1(W * 0.85) + '" ry="' + r1(6 + f * 9) + '" fill="url(#' + id + 'b)" stroke="none"/>';
    det += '<circle cx="' + cx + '" cy="' + (99 + f * 3) + '" r="0.9" fill="#5d6694" stroke="none" opacity=".6"/>';
    if (w) det += '<path d="M' + lx(C * 0.62) + ' 69 Q' + lx(C * 0.32) + ' 75 ' + lx(3) + ' 70 M' + rx(3) + ' 70 Q' + rx(C * 0.32) + ' 75 ' + rx(C * 0.62) + ' 69" stroke-opacity=".5" stroke-width="1.1"/>';
    // ropa: pantalón corto (y top en mujer)
    var shorts = '<path d="M' + lx(H + 0.5) + ' 110 L' + rx(H + 0.5) + ' 110 L' + rx(H * 0.52 + T * 0.62) + ' 140 L' + rx(1.5) + ' 140 L' + cx + ' 128 L' + lx(1.5) + ' 140 L' + lx(H * 0.52 + T * 0.62) + ' 140 Z" fill="url(#' + id + 's)" stroke="none"/>';
    var top = w ? '<path d="M' + lx(C + 0.6) + ' 61 Q' + cx + ' 57 ' + rx(C + 0.6) + ' 61 L' + rx(C - 0.6) + ' 75 Q' + cx + ' 79 ' + lx(C - 0.6) + ' 75 Z" fill="url(#' + id + 's)" stroke="none"/>' : '';
    // cabeza y pelo
    var head = '<ellipse cx="' + cx + '" cy="22" rx="10.5" ry="12.5"/><rect x="' + lx(nk * 0.75) + '" y="31" width="' + r1(nk * 1.5) + '" height="9" rx="3"/>';
    var hair = w ? '<path d="M49 22 C48 9 72 7 71.5 21 C69 14 52 13 49 22 Z" fill="#3a3f63" stroke="none"/><path d="M70 14 C79 17 80 31 75 40 C74 31 72 23 69.5 19 Z" fill="#3a3f63" stroke="none"/>'
      : '<path d="M49.5 20 C49 9 71 7 70.5 20 C67 14.5 53 14 49.5 20 Z" fill="#3a3f63" stroke="none"/>';
    return '<svg class="bfig" viewBox="0 0 120 214" width="' + (size || 90) + '" height="' + Math.round((size || 90) * 214 / 120) + '" aria-hidden="true">'
      + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1ff"/><stop offset="1" stop-color="#aeb8e6"/></linearGradient>'
      + '<radialGradient id="' + id + 'b" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".7" stop-color="#7d88c0" stop-opacity="' + r1((f - 0.35) * 0.5 * 10) / 10 + '"/><stop offset="1" stop-color="#7d88c0" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>'
      + '<g fill="url(#' + id + ')" stroke="url(#' + id + ')" stroke-linecap="round">' + limbs + '<path d="' + torso + '" stroke="none"/>' + head + '</g>'
      + '<g fill="none" stroke="#5d6694" stroke-linecap="round">' + det + '</g>' + top + shorts + hair + '</svg>';
  }
  // estados para elegir: «ahora» por % de grasa y «meta» por físico
  var NOW = [
    { id: 'muy_delgado', n: 'Muy delgado', f: 0.02, m: 0.1, bf: [8, 11], bfm: [15, 19] },
    { id: 'delgado', n: 'Delgado', f: 0.12, m: 0.25, bf: [11, 14], bfm: [19, 22] },
    { id: 'normal', n: 'Normal', f: 0.3, m: 0.3, bf: [15, 19], bfm: [23, 27] },
    { id: 'barriga', n: 'Algo de barriga', f: 0.52, m: 0.25, bf: [20, 24], bfm: [28, 32] },
    { id: 'sobrepeso', n: 'Sobrepeso', f: 0.75, m: 0.2, bf: [25, 30], bfm: [33, 38] },
    { id: 'obesidad', n: 'Bastante sobrepeso', f: 0.98, m: 0.15, bf: [31, 38], bfm: [39, 45] }
  ];
  var GOAL = [
    { id: 'delgado', n: 'Más delgado', d: 'Perder grasa, sin buscar mucho músculo', f: 0.1, m: 0.2, kind: 'cut' },
    { id: 'definido', n: 'Definido', d: 'Poca grasa y abdominales marcados', f: 0.05, m: 0.55, kind: 'cut' },
    { id: 'atletico', n: 'Atlético', d: 'Musculado y en forma, sin pasarse', f: 0.18, m: 0.7, kind: 'recomp' },
    { id: 'musculoso', n: 'Musculoso', d: 'Ganar mucho músculo', f: 0.22, m: 0.95, kind: 'bulk' },
    { id: 'fuerte', n: 'Grande y fuerte', d: 'Máxima masa y fuerza, aunque sobre algo de grasa', f: 0.42, m: 1, kind: 'bulk' }
  ];
  root.BODYFIG = { svg: svg, NOW: NOW, GOAL: GOAL };
})(typeof window !== 'undefined' ? window : globalThis);
