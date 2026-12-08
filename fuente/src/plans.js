/* Generador de planes: rutinas por objetivo, nivel, días y división, adaptadas al material de cada uno. */
(function (root) {
  var G = root.GYM, E = root.EQUIP;
  // Huecos de cada rutina: candidatos en orden de preferencia; se usa el primero que permita tu material
  var SLOTS = {
    sq: ['Squat (Barbell)', 'Hack Squat (Machine)', 'Leg Press (Machine)', 'Squat (Smith Machine)', 'Goblet Squat', 'Bulgarian Split Squat', 'Squat (Bodyweight)'],
    sq2: ['Leg Press (Machine)', 'Hack Squat (Machine)', 'Bulgarian Split Squat', 'Goblet Squat', 'Walking Lunge (Dumbbell)', 'Lunge'],
    hinge: ['Deadlift (Barbell)', 'Trap Bar Deadlift', 'Romanian Deadlift (Dumbbell)', 'Kettlebell Swing', 'Single Leg Romanian Deadlift (Dumbbell)', 'Glute Bridge'],
    rdl: ['Romanian Deadlift (Barbell)', 'Romanian Deadlift (Dumbbell)', 'Stiff Leg Deadlift', 'Single Leg Romanian Deadlift (Dumbbell)', 'Glute Bridge'],
    hpress: ['Bench Press (Barbell)', 'Bench Press (Dumbbell)', 'Chest Press (Machine)', 'Bench Press (Smith Machine)', 'Push Up'],
    ipress: ['Incline Bench Press (Dumbbell)', 'Incline Bench Press (Barbell)', 'Incline Chest Press (Machine)', 'Incline Bench Press (Smith Machine)', 'Decline Push Up'],
    vpress: ['Overhead Press (Barbell)', 'Shoulder Press (Dumbbell)', 'Seated Shoulder Press (Machine)', 'Overhead Press (Smith Machine)', 'Landmine Press', 'Pike Push Up'],
    vpull: ['Pull Up', 'Lat Pulldown (Cable)', 'Lat Pulldown (Machine)', 'Pull Up (Assisted)', 'Pull Up (Band)', 'Inverted Row'],
    vpullB: ['Lat Pulldown (Cable)', 'Lat Pulldown (Machine)', 'Pull Up (Assisted)', 'Pull Up (Band)', 'Pull Up', 'Inverted Row'],
    vpull2: ['Chin Up', 'Lat Pulldown - Close Grip (Cable)', 'Reverse Grip Lat Pulldown (Cable)', 'Chin Up (Assisted)', 'Single Arm Lat Pulldown', 'Inverted Row'],
    hrow: ['Bent Over Row (Barbell)', 'Seated Cable Row - V Grip (Cable)', 'Seated Row (Machine)', 'Dumbbell Row', 'T Bar Row', 'Inverted Row'],
    hrow2: ['Chest Supported Incline Row (Dumbbell)', 'Seated Cable Row - Bar Wide Grip', 'Iso-Lateral Row (Machine)', 'Dumbbell Row', 'Inverted Row'],
    fly: ['Cable Fly Crossovers', 'Butterfly (Pec Deck)', 'Chest Fly (Dumbbell)', 'Chest Fly (Machine)', 'Diamond Push Up'],
    dip: ['Chest Dip', 'Chest Dip (Assisted)', 'Triceps Dip', 'Decline Push Up'],
    lat: ['Lateral Raise (Dumbbell)', 'Lateral Raise (Cable)', 'Lateral Raise (Machine)', 'Lateral Raise (Band)'],
    rear: ['Face Pull', 'Rear Delt Reverse Fly (Machine)', 'Rear Delt Reverse Fly (Dumbbell)', 'Band Pull Apart', 'Rear Delt Reverse Fly (Cable)'],
    curl: ['Bicep Curl (Dumbbell)', 'EZ Bar Biceps Curl', 'Bicep Curl (Barbell)', 'Bicep Curl (Cable)', 'Bicep Curl (Band)', 'Chin Up'],
    curl2: ['Hammer Curl (Dumbbell)', 'Preacher Curl (Machine)', 'Hammer Curl (Cable)', 'Seated Incline Curl (Dumbbell)', 'Bicep Curl (Band)'],
    tri: ['Triceps Rope Pushdown', 'Triceps Pushdown', 'Skullcrusher (Dumbbell)', 'Triceps Pushdown (Band)', 'Diamond Push Up', 'Bench Dip'],
    tri2: ['Overhead Triceps Extension (Cable)', 'Triceps Extension (Dumbbell)', 'Skullcrusher (Barbell)', 'Triceps Dip', 'Bench Dip'],
    legcurl: ['Seated Leg Curl (Machine)', 'Lying Leg Curl (Machine)', 'Standing Leg Curls', 'Nordic Hamstrings Curls', 'Single Leg Romanian Deadlift (Dumbbell)'],
    legext: ['Leg Extension (Machine)', 'Sissy Squat', 'Goblet Squat', 'Lunge'],
    glute: ['Hip Thrust (Barbell)', 'Hip Thrust (Machine)', 'Hip Thrust (Smith Machine)', 'Glute Bridge'],
    lunge: ['Walking Lunge (Dumbbell)', 'Bulgarian Split Squat', 'Reverse Lunge (Dumbbell)', 'Step Up', 'Lunge'],
    calf: ['Standing Calf Raise (Machine)', 'Seated Calf Raise', 'Calf Press (Machine)', 'Standing Calf Raise (Dumbbell)', 'Standing Calf Raise'],
    abs: ['Hanging Leg Raise', 'Cable Crunch', 'Ab Wheel', 'Crunch (Machine)', 'Lying Leg Raise'],
    abs2: ['Cable Crunch', 'Ab Wheel', 'Plank', 'Dead Bug', 'Crunch'],
    shrug: ['Shrug (Dumbbell)', 'Shrug (Barbell)', 'Shrug (Smith Machine)', 'Farmers Walk']
  };
  // [hueco, rol] · c = compuesto, i = aislamiento
  var DAYS = {
    fbA: ['Cuerpo completo A', [['sq', 'c'], ['hpress', 'c'], ['hrow', 'c'], ['rdl', 'c'], ['lat', 'i'], ['abs', 'i']]],
    fbB: ['Cuerpo completo B', [['hinge', 'c'], ['vpress', 'c'], ['vpull', 'c'], ['lunge', 'c'], ['curl', 'i'], ['tri', 'i']]],
    fbC: ['Cuerpo completo C', [['sq2', 'c'], ['ipress', 'c'], ['hrow2', 'c'], ['legcurl', 'i'], ['fly', 'i'], ['calf', 'i']]],
    upA: ['Torso A', [['hpress', 'c'], ['hrow', 'c'], ['vpress', 'c'], ['vpull', 'c'], ['curl', 'i'], ['tri', 'i']]],
    loA: ['Pierna A', [['sq', 'c'], ['rdl', 'c'], ['legcurl', 'i'], ['legext', 'i'], ['calf', 'i'], ['abs', 'i']]],
    upB: ['Torso B', [['ipress', 'c'], ['vpull2', 'c'], ['hrow2', 'c'], ['lat', 'i'], ['rear', 'i'], ['curl2', 'i'], ['tri2', 'i']]],
    loB: ['Pierna B', [['hinge', 'c'], ['sq2', 'c'], ['lunge', 'c'], ['glute', 'c'], ['calf', 'i'], ['abs2', 'i']]],
    push: ['Empuje', [['hpress', 'c'], ['ipress', 'c'], ['vpress', 'c'], ['lat', 'i'], ['tri', 'i'], ['tri2', 'i']]],
    pull: ['Tirón', [['vpull', 'c'], ['hrow', 'c'], ['hrow2', 'c'], ['rear', 'i'], ['curl', 'i'], ['curl2', 'i']]],
    legs: ['Pierna', [['sq', 'c'], ['rdl', 'c'], ['sq2', 'c'], ['legcurl', 'i'], ['legext', 'i'], ['calf', 'i']]],
    chBk: ['Pecho y espalda', [['hpress', 'c'], ['vpull', 'c'], ['ipress', 'c'], ['hrow', 'c'], ['fly', 'i'], ['hrow2', 'c']]],
    shAr: ['Hombros y brazos', [['vpress', 'c'], ['lat', 'i'], ['rear', 'i'], ['curl', 'i'], ['tri', 'i'], ['curl2', 'i'], ['tri2', 'i']]],
    legsAb: ['Pierna y core', [['sq', 'c'], ['rdl', 'c'], ['sq2', 'c'], ['legcurl', 'i'], ['calf', 'i'], ['abs', 'i']]],
    bChest: ['Pecho', [['hpress', 'c'], ['ipress', 'c'], ['dip', 'c'], ['fly', 'i'], ['abs', 'i']]],
    bBack: ['Espalda', [['vpull', 'c'], ['hrow', 'c'], ['hrow2', 'c'], ['rdl', 'c'], ['shrug', 'i']]],
    bShoulder: ['Hombros', [['vpress', 'c'], ['lat', 'i'], ['rear', 'i'], ['shrug', 'i'], ['abs2', 'i']]],
    bLegs: ['Pierna', [['sq', 'c'], ['rdl', 'c'], ['sq2', 'c'], ['legcurl', 'i'], ['legext', 'i'], ['calf', 'i']]],
    bArms: ['Brazos', [['curl', 'i'], ['tri2', 'i'], ['curl2', 'i'], ['tri', 'i'], ['abs2', 'i']]]
  };
  var SPLITS = {
    fb: { n: 'Cuerpo completo', d: 'Todo el cuerpo en cada sesión. Ideal con 2–3 días.', days: ['fbA', 'fbB', 'fbC'] },
    ul: { n: 'Torso / pierna', d: 'Alterna torso y pierna. Ideal con 4 días.', days: ['upA', 'loA', 'upB', 'loB'] },
    ppl: { n: 'Empuje / tirón / pierna', d: 'Cada músculo una o dos veces por semana. Ideal con 3 o 6 días.', days: ['push', 'pull', 'legs'] },
    ulppl: { n: 'Torso-pierna + PPL', d: 'Mezcla para 5 días.', days: ['upA', 'loA', 'push', 'pull', 'legs'] },
    arnold: { n: 'Arnold', d: 'Pecho y espalda, hombros y brazos, pierna. 3 o 6 días.', days: ['chBk', 'shAr', 'legsAb'] },
    bro: { n: 'Por grupos (bro split)', d: 'Un grupo muscular al día. 5 días.', days: ['bChest', 'bBack', 'bShoulder', 'bLegs', 'bArms'] }
  };
  var WEEK = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  var GOALS = { fuerza: 'Fuerza', hipertrofia: 'Músculo', general: 'General' };
  var LEVELS = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' };
  function autoSplit(days) { return days <= 3 ? 'fb' : days === 4 ? 'ul' : days === 5 ? 'ulppl' : 'ppl'; }
  function levelFor(months) { return months < 6 ? 'principiante' : months < 24 ? 'intermedio' : 'avanzado'; }
  function scheme(goal, role, first, kind, level) {
    var s, lo, hi, rest;
    if (goal === 'fuerza') { if (role === 'c') { s = first ? 4 : 3; lo = first ? 4 : 5; hi = first ? 6 : 8; rest = first ? 180 : 150; } else { s = 3; lo = 8; hi = 12; rest = 90; } }
    else if (goal === 'hipertrofia') { if (role === 'c') { s = 3; lo = 6; hi = 10; rest = 120; } else { s = 3; lo = 10; hi = 15; rest = 75; } }
    else { if (role === 'c') { s = 3; lo = 8; hi = 12; rest = 90; } else { s = 2; lo = 10; hi = 15; rest = 60; } }
    if (level === 'principiante' && role === 'i') s = Math.max(2, s - 1);
    if (level === 'avanzado' && first) s += 1;
    if (kind === 'r') { lo = Math.max(lo, 8); hi = Math.max(hi, 15); }
    if (kind === 't') { lo = 30; hi = 60; }
    return { series: s, reps: [lo, hi], desc: rest };
  }
  function pick(slot, items, used) {
    var list = SLOTS[slot] || [];
    for (var i = 0; i < list.length; i++) { var e = G.resolve(list[i], {}); if (used.indexOf(list[i]) < 0 && E.available(e, items)) return e; }
    return null;
  }
  // opts: { goal, days, split ('auto'|id), level, items (material; null = todo) }
  function make(opts) {
    var days = Math.max(1, Math.min(7, +opts.days || 3));
    var split = opts.split && opts.split !== 'auto' && SPLITS[opts.split] ? opts.split : autoSplit(days);
    var level = opts.level || 'principiante', goal = opts.goal || 'hipertrofia';
    var defs = SPLITS[split].days.slice(0, Math.max(1, Math.min(SPLITS[split].days.length, days)));
    var maxEx = level === 'principiante' ? 5 : level === 'intermedio' ? 6 : 7;
    var routines = defs.map(function (id) {
      var d = DAYS[id], used = [], ej = [], nC = 0;
      for (var i = 0; i < d[1].length && ej.length < maxEx; i++) {
        var slot = d[1][i][0], role = d[1][i][1];
        var e = pick(level === 'principiante' && slot === 'vpull' ? 'vpullB' : slot, opts.items, used);
        if (!e) continue;
        used.push(e.hevy);
        var sc = scheme(goal, e.cat === 'i' ? 'i' : role, role === 'c' && nC === 0, e.kind, level);
        if (role === 'c') nC++;
        ej.push({ n: e.hevy, series: sc.series, reps: sc.reps, desc: sc.desc });
      }
      return { n: d[0], dias: [], ej: ej, plan: 1 };
    });
    var wk = WEEK[days] || WEEK[3];
    for (var i = 0; i < wk.length; i++) routines[i % routines.length].dias.push(wk[i]);
    return { split: split, splitName: SPLITS[split].n, goal: goal, level: level, days: days, routines: routines.filter(function (r) { return r.ej.length; }) };
  }
  root.PLANS = { SLOTS: SLOTS, SPLITS: SPLITS, GOALS: GOALS, LEVELS: LEVELS, WEEK: WEEK, make: make, autoSplit: autoSplit, levelFor: levelFor };
})(window);
