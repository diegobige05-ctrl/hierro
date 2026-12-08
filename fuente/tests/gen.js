// Genera un CSV de Hevy sintético (principiante, ~9 semanas, rutina push/pull/pierna) para pruebas
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = d => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = {
  Push: [['Bench Press (Barbell)', 45, 2.5, 8, 'c'], ['Incline Bench Press (Dumbbell)', 16, 2, 10], ['Shoulder Press (Dumbbell)', 14, 2, 10], ['Lateral Raise (Dumbbell)', 6, 1, 12], ['Triceps Rope Pushdown', 20, 2.5, 12]],
  Pull: [['Lat Pulldown (Cable)', 45, 2.5, 10], ['Seated Cable Row - V Grip (Cable)', 45, 2.5, 10], ['Pull Up', 0, 0, 6], ['Face Pull', 20, 2.5, 15], ['Bicep Curl (Dumbbell)', 10, 1, 10], ['Hammer Curl (Dumbbell)', 10, 1, 10]],
  Pierna: [['Squat (Barbell)', 50, 2.5, 8], ['Romanian Deadlift (Barbell)', 50, 2.5, 10], ['Leg Press (Machine)', 100, 5, 12], ['Leg Extension (Machine)', 35, 2.5, 12], ['Seated Leg Curl (Machine)', 30, 2.5, 12], ['Standing Calf Raise (Machine)', 40, 5, 12], ['Plank', 0, 0, 0]]
};
const rows = ['"title","start_time","end_time","description","exercise_title","superset_id","exercise_notes","set_index","set_type","weight_kg","reps","distance_km","duration_seconds","rpe"'];
const start = new Date(2026, 9, 5, 18, 0); // 5 oct 2026
const order = ['Push', 'Pull', 'Pierna'];
let k = 0;
const end = new Date(2026, 11, 7);
for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
  if (rnd() < 0.2) continue; // descanso
  const title = order[k % 3]; const week = Math.floor((d - start) / 6048e5); k++;
  const s = new Date(d); s.setHours(17 + Math.floor(rnd() * 4), Math.floor(rnd() * 60));
  const e = new Date(s.getTime() + (50 + rnd() * 40) * 6e4);
  for (const [name, base, inc, reps] of R[title]) {
    const w = base + inc * Math.floor(week * (0.9 + rnd() * 0.3));
    const sets = name === 'Plank' ? 3 : 3 + (rnd() < 0.4 ? 1 : 0);
    if (name.includes('Barbell') && !name.includes('Romanian')) rows.push([title, fmt(s), fmt(e), '', name, '', '', 0, 'warmup', 20, 10, '', '', ''].map(v => JSON.stringify(String(v))).join(','));
    for (let i = 0; i < sets; i++) {
      const r = name === 'Plank' ? 0 : Math.max(1, reps + Math.round(rnd() * 3 - 1.5) - (i > 1 ? 1 : 0));
      const rpe = rnd() < 0.5 ? (7 + Math.round(rnd() * 4) / 2) : '';
      rows.push([title, fmt(s), fmt(e), '', name, '', '', i + 1, i === sets - 1 && rnd() < 0.2 ? 'failure' : 'normal', name === 'Pull Up' || name === 'Plank' ? '' : w, r || '', '', name === 'Plank' ? 60 : '', rpe].map(v => JSON.stringify(String(v))).join(','));
    }
  }
}
require('fs').writeFileSync(__dirname + '/hevy_sample.csv', rows.join('\n'));
console.log('rows', rows.length);
