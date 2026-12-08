/* Material de entrenamiento: lista completa, presets y qué necesita cada ejercicio. */
(function (root) {
  var G = root.GYM;
  var EQUIP = [
    ['Pesos libres', [
      ['barra', 'Barra olímpica y discos'], ['barra_z', 'Barra Z'], ['trap', 'Barra hexagonal'], ['mancuernas', 'Mancuernas'],
      ['kettlebell', 'Kettlebells'], ['banco', 'Banco plano'], ['banco_inc', 'Banco inclinable'], ['rack', 'Rack o jaula de sentadillas'],
      ['landmine', 'Landmine o barra en T'], ['predicador', 'Banco predicador'], ['lastre', 'Cinturón o chaleco de lastre']]],
    ['Peso corporal y accesorios', [
      ['dominadas', 'Barra de dominadas'], ['paralelas', 'Paralelas para fondos'], ['anillas', 'Anillas o TRX'], ['bandas', 'Bandas elásticas'],
      ['rueda', 'Rueda abdominal'], ['hiper', 'Banco de hiperextensiones / GHD'], ['cajon', 'Cajón o step'], ['comba', 'Comba']]],
    ['Poleas y máquinas', [
      ['polea', 'Poleas / crossover'], ['smith', 'Multipower (Smith)'], ['prensa', 'Prensa de piernas'], ['hack', 'Sentadilla hack'],
      ['pendulo', 'Sentadilla péndulo'], ['belt', 'Belt squat'], ['extension', 'Extensión de cuádriceps'], ['curl_femoral', 'Curl femoral'],
      ['maq_pecho', 'Press de pecho en máquina'], ['pec_deck', 'Contractor (pec deck)'], ['maq_remo', 'Remo en máquina'], ['maq_hombro', 'Máquinas de hombro'],
      ['maq_brazo', 'Máquinas de bíceps y tríceps'], ['maq_gemelo', 'Máquina de gemelos'], ['maq_gluteo', 'Máquina de hip thrust / glúteo'],
      ['abductor', 'Abductores y aductores'], ['asistida', 'Dominadas y fondos asistidos'], ['maq_abs', 'Abdominales en máquina']]],
    ['Cardio', [
      ['cinta', 'Cinta de correr'], ['bici', 'Bicicleta estática'], ['eliptica', 'Elíptica'], ['remoergo', 'Remoergómetro'],
      ['escaladora', 'Escaladora'], ['airbike', 'Air bike'], ['trineo', 'Trineo'], ['cuerdas', 'Cuerdas de batalla'], ['balon', 'Balón medicinal']]]
  ];
  var ALL = []; var NAME = {};
  EQUIP.forEach(function (g) { g[1].forEach(function (e) { ALL.push(e[0]); NAME[e[0]] = e[1]; }); });
  var PRESETS = {
    gym: { n: 'Gimnasio', d: 'Gimnasio comercial con todo', items: ALL.slice() },
    garaje: { n: 'Gym de garaje', d: 'Rack, barra, banco, mancuernas y dominadas', items: ['barra', 'barra_z', 'mancuernas', 'kettlebell', 'banco', 'banco_inc', 'rack', 'dominadas', 'bandas', 'rueda', 'comba', 'lastre', 'landmine'] },
    casa: { n: 'En casa', d: 'Mancuernas, banco y bandas', items: ['mancuernas', 'banco', 'banco_inc', 'bandas', 'rueda', 'comba'] },
    corporal: { n: 'Peso corporal', d: 'Sin material o casi', items: ['dominadas', 'bandas'] }
  };

  // Requisitos: lista de grupos; en cada grupo basta con tener UNO de los elementos
  var SPECIAL = {
    'Bench Press (Barbell)': [['barra'], ['banco'], ['rack']], 'Bench Press - Close Grip (Barbell)': [['barra'], ['banco'], ['rack']], 'Bench Press - Wide Grip (Barbell)': [['barra'], ['banco'], ['rack']],
    'Incline Bench Press (Barbell)': [['barra'], ['banco_inc'], ['rack']], 'Decline Bench Press (Barbell)': [['barra'], ['banco_inc'], ['rack']],
    'Squat (Barbell)': [['barra'], ['rack']], 'Full Squat': [['barra'], ['rack']], 'Front Squat': [['barra'], ['rack']], 'Overhead Press (Barbell)': [['barra'], ['rack']],
    'Seated Overhead Press (Barbell)': [['barra'], ['rack'], ['banco_inc', 'banco']], 'Good Morning (Barbell)': [['barra'], ['rack']], 'Rack Pull': [['barra'], ['rack']],
    'Lunge (Barbell)': [['barra'], ['rack']], 'Hip Thrust (Barbell)': [['barra'], ['banco']], 'Skullcrusher (Barbell)': [['barra_z', 'barra'], ['banco']],
    'Preacher Curl (Barbell)': [['barra_z', 'barra'], ['predicador']], 'Preacher Curl (Dumbbell)': [['mancuernas'], ['predicador', 'banco_inc']],
    'EZ Bar Biceps Curl': [['barra_z']], 'Trap Bar Deadlift': [['trap']], 'T Bar Row': [['landmine', 'maq_remo']], 'Meadows Rows (Barbell)': [['landmine']],
    'Bench Press (Dumbbell)': [['mancuernas'], ['banco']], 'Decline Bench Press (Dumbbell)': [['mancuernas'], ['banco_inc']], 'Incline Bench Press (Dumbbell)': [['mancuernas'], ['banco_inc']],
    'Chest Fly (Dumbbell)': [['mancuernas'], ['banco']], 'Incline Chest Fly (Dumbbell)': [['mancuernas'], ['banco_inc']], 'Pullover (Dumbbell)': [['mancuernas'], ['banco']],
    'Chest Supported Incline Row (Dumbbell)': [['mancuernas'], ['banco_inc']], 'Seated Incline Curl (Dumbbell)': [['mancuernas'], ['banco_inc']], 'Spider Curl (Dumbbell)': [['mancuernas'], ['banco_inc']],
    'Skullcrusher (Dumbbell)': [['mancuernas'], ['banco']], 'Goblet Squat': [['mancuernas', 'kettlebell']], 'Farmers Walk': [['mancuernas', 'kettlebell', 'trap']],
    'Russian Twist (Weighted)': [['mancuernas', 'kettlebell', 'barra']], 'Front Raise (Plate)': [['barra']], 'Kettlebell Swing': [['kettlebell', 'mancuernas']],
    'Bulgarian Split Squat': [['banco', 'cajon']], 'Step Up': [['cajon', 'banco']],
    'Pull Up': [['dominadas', 'anillas']], 'Wide Pull Up': [['dominadas']], 'Chin Up': [['dominadas', 'anillas']], 'Pull Up (Weighted)': [['dominadas'], ['lastre', 'mancuernas', 'kettlebell']],
    'Chin Up (Weighted)': [['dominadas'], ['lastre', 'mancuernas', 'kettlebell']], 'Pull Up (Assisted)': [['asistida']], 'Chin Up (Assisted)': [['asistida']], 'Pull Up (Band)': [['dominadas'], ['bandas']],
    'Hanging Leg Raise': [['dominadas', 'anillas']], 'Hanging Knee Raise': [['dominadas', 'anillas']], 'Leg Raise Parallel Bars': [['paralelas']], 'Knee Raise Parallel Bars': [['paralelas']],
    'Chest Dip': [['paralelas', 'anillas']], 'Triceps Dip': [['paralelas', 'anillas']], 'Chest Dip (Weighted)': [['paralelas'], ['lastre', 'mancuernas']], 'Triceps Dip (Weighted)': [['paralelas'], ['lastre', 'mancuernas']],
    'Chest Dip (Assisted)': [['asistida']], 'Triceps Dip (Assisted)': [['asistida']], 'Bench Dip': [['banco', 'cajon']], 'Inverted Row': [['rack', 'anillas', 'smith']],
    'Ab Wheel': [['rueda']], 'Back Extension (Hyperextension)': [['hiper']], 'Back Extension (Weighted Hyperextension)': [['hiper']], 'Jump Rope': [['comba']],
    'Leg Press (Machine)': [['prensa']], 'Leg Press Horizontal (Machine)': [['prensa']], 'Single Leg Press (Machine)': [['prensa']], 'Hack Squat (Machine)': [['hack']], 'Hack Squat': [['hack']],
    'Pendulum Squat (Machine)': [['pendulo']], 'Belt Squat (Machine)': [['belt']], 'Leg Extension (Machine)': [['extension']], 'Single Leg Extensions': [['extension']],
    'Lying Leg Curl (Machine)': [['curl_femoral']], 'Seated Leg Curl (Machine)': [['curl_femoral']], 'Standing Leg Curls': [['curl_femoral', 'bandas', 'polea']],
    'Chest Press (Machine)': [['maq_pecho']], 'Incline Chest Press (Machine)': [['maq_pecho']], 'Iso-Lateral Chest Press (Machine)': [['maq_pecho']],
    'Butterfly (Pec Deck)': [['pec_deck']], 'Chest Fly (Machine)': [['pec_deck']], 'Rear Delt Reverse Fly (Machine)': [['pec_deck']],
    'Seated Row (Machine)': [['maq_remo']], 'Iso-Lateral Row (Machine)': [['maq_remo']], 'Iso-Lateral High Row (Machine)': [['maq_remo']], 'Lat Pulldown (Machine)': [['maq_remo', 'polea']],
    'Seated Shoulder Press (Machine)': [['maq_hombro']], 'Shoulder Press (Machine Plates)': [['maq_hombro']], 'Lateral Raise (Machine)': [['maq_hombro']],
    'Bicep Curl (Machine)': [['maq_brazo']], 'Preacher Curl (Machine)': [['maq_brazo']], 'Triceps Extension (Machine)': [['maq_brazo']], 'Seated Dip Machine': [['maq_brazo']],
    'Standing Calf Raise (Machine)': [['maq_gemelo']], 'Seated Calf Raise': [['maq_gemelo']], 'Calf Press (Machine)': [['prensa', 'maq_gemelo']],
    'Hip Thrust (Machine)': [['maq_gluteo']], 'Glute Kickback (Machine)': [['maq_gluteo', 'polea']], 'Hip Abduction (Machine)': [['abductor']], 'Hip Adduction (Machine)': [['abductor']],
    'Crunch (Machine)': [['maq_abs']], 'Single Arm Lat Pulldown': [['polea']], 'Push Up (Weighted)': [['lastre', 'barra', 'mancuernas']],
    'Landmine Press': [['landmine'], ['barra']], 'Landmine Squat': [['landmine'], ['barra']], 'Glute Ham Raise': [['hiper']], 'Box Jump': [['cajon', 'banco']], 'Muscle Up': [['dominadas', 'anillas']],
    'Band Pull Apart': [['bandas']], 'Medicine Ball Slam': [['balon']], 'Sled Push': [['trineo']], 'Air Bike': [['airbike']], 'Battle Ropes': [['cuerdas']], 'Treadmill': [['cinta']], 'Cycling': [['bici']], 'Spinning': [['bici']], 'Elliptical Trainer': [['eliptica']], 'Rowing Machine': [['remoergo']], 'Stair Machine': [['escaladora']]
  };
  function reqFor(e) {
    if (!e) return [];
    var n = e.like || e.hevy || e.key || '';
    if (SPECIAL[n]) return SPECIAL[n];
    if (/smith/i.test(n)) return /bench|incline|hip thrust/i.test(n) ? [['smith'], ['banco', 'banco_inc']] : [['smith']];
    if (/\(dumbbell\)|^dumbbell|concentration curl/i.test(n)) return [['mancuernas']];
    if (/\(kettlebell\)|kettlebell/i.test(n)) return [['kettlebell', 'mancuernas']];
    if (/\(band\)|^band /i.test(n)) return [['bandas']];
    if (/\(cable\)|cable|pushdown|face pull|crossover/i.test(n)) return [['polea']];
    if (/\(machine\)/i.test(n)) return [['maq_pecho', 'maq_remo', 'maq_hombro', 'maq_brazo', 'prensa', 'extension', 'curl_femoral']];
    if (/\(barbell\)|deadlift|power clean|push press|pendlay|stiff leg|rack pull|ez bar/i.test(n)) return [['barra']];
    return [];
  }
  function available(e, items) {
    if (!items) return true;
    var req = reqFor(e);
    for (var i = 0; i < req.length; i++) { var ok = false; for (var j = 0; j < req[i].length; j++) if (items.indexOf(req[i][j]) >= 0) { ok = true; break; } if (!ok) return false; }
    return true;
  }
  function needText(e) {
    var req = reqFor(e); if (!req.length) return 'Sin material';
    return req.map(function (g) { return g.map(function (x) { return NAME[x] || x; }).join(' o '); }).join(' + ');
  }
  root.EQUIP = { GROUPS: EQUIP, ALL: ALL, NAME: NAME, PRESETS: PRESETS, reqFor: reqFor, available: available, needText: needText };
})(window);
