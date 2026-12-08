const path = require('path');
require(path.join(__dirname, '../gym/js/catalog.js'));
require(path.join(__dirname, '../gym/js/calc.js'));
const G = globalThis.GYM; const fs = require('fs');
const { workouts } = G.parseHevy(fs.readFileSync(__dirname + '/hevy_sample.csv', 'utf8'));
const store = {};
// dejar fuera los 2 últimos para probar la importación
for (const w of workouts.slice(0, -2)) { const { id, ...d } = w; store['workouts/' + id] = d; }
store['bodyweight/2026-10-05'] = { fecha: '2026-10-05', kg: 71.5 };
store['bodyweight/2026-11-10'] = { fecha: '2026-11-10', kg: 72.6 };
store['bodyweight/2026-12-01'] = { fecha: '2026-12-01', kg: 72.9 };
store['bodyweight/2026-12-07'] = { fecha: '2026-12-07', kg: 73, nota: 'Aproximado: pendiente de pesarte bien' };
store['measures/2026-10-06'] = { fecha: '2026-10-06', cuello: 37, cintura: 80, brazo: 32, muslo: 54 };
store['measures/2026-12-06'] = { fecha: '2026-12-06', cuello: 37.5, cintura: 80.5, brazo: 33.5, muslo: 55.2, pecho: 98 };
store['profile/main'] = { sexo: 'h', edad: 21, edadRef: '2026-12-07', altura: 182, hevyPro: null, seen: { global: 14, ex: [['Bench Press (Barbell)', 10]] } };
fs.writeFileSync(__dirname + '/seed.json', JSON.stringify(store));
console.log(Object.keys(store).length);
