globalThis.window = globalThis;
require(__dirname+'/../src/catalog.js'); require(__dirname+'/../src/calc.js'); require(__dirname+'/../src/paste.js');
const txt = `#HIERRO
2026-12-07 18:30 · Push · 62 min
Press de banca (barra): 20x10 C, 67.5x8 @8, 67,5x7 F
Press inclinado (mancuernas): 3*24x10
Dominadas: PCx8, +5x6 @9
Dominadas (asistidas): -20x8
Extensión de tríceps con cuerda: 25 x 12; 25x11
Plancha: 60s, 1:30
Cinta de correr: 2.5km 15min
Bayesian curl (polea): 15x12
Nota: buena sesión
#HIERRO
06/12/2026 10:05 · Pierna
Sentadilla (barra): 80x5, 80x5, 80x4 @9.5
Linea rara sin dos puntos`;
const r = Paste.parse(txt, '2026-12-07');
console.log(JSON.stringify(r.workouts.map(w => ({ t: w.t, ini: w.ini, dur: w.dur, nota: w.nota, ej: w.ej.map(e => e.n + ' ' + JSON.stringify(e.s)) })), null, 1));
console.log('errors', JSON.stringify(r.errors));
console.log(Paste.toText(r.workouts[0]));
const r2 = Paste.parse(Paste.toText(r.workouts[0]), '2026-12-07');
console.log('roundtrip', JSON.stringify(r2.workouts[0].ej) === JSON.stringify(r.workouts[0].ej), r2.errors.length);
