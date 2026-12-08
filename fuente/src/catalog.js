/* Catálogo de ejercicios: nombre Hevy (inglés) → español, tipo, músculos y estándar de fuerza.
   Estándares: Strength Level, hombres, peso corporal 75 kg (1RM en kg) — strengthlevel.com/strength-standards/male/kg
   Niveles: Principiante, Novato, Intermedio, Avanzado, Élite. */
(function (root) {
  const MUSCLES = [
    ['pecho', 'Pecho'], ['dorsal', 'Dorsales'], ['trapecio', 'Trapecio'], ['lumbar', 'Lumbares'],
    ['hombroAnt', 'Hombro anterior'], ['hombroLat', 'Hombro lateral'], ['hombroPost', 'Hombro posterior'],
    ['biceps', 'Bíceps'], ['triceps', 'Tríceps'], ['antebrazo', 'Antebrazos'], ['abdomen', 'Abdomen'],
    ['cuadriceps', 'Cuádriceps'], ['isquios', 'Isquiotibiales'], ['gluteos', 'Glúteos'],
    ['aductores', 'Aductores'], ['gemelos', 'Gemelos']
  ];
  const MUSCLE_NAME = Object.fromEntries(MUSCLES);
  // Series efectivas semanales orientativas [mínimo, máximo] (rangos habituales de hipertrofia; menos para músculos que ya reciben mucho trabajo indirecto)
  const SET_TARGET = {
    pecho: [10, 20], dorsal: [10, 20], trapecio: [4, 12], lumbar: [2, 10], hombroAnt: [4, 12], hombroLat: [10, 20],
    hombroPost: [8, 16], biceps: [8, 18], triceps: [8, 18], antebrazo: [2, 10], abdomen: [6, 16],
    cuadriceps: [10, 20], isquios: [8, 16], gluteos: [8, 16], aductores: [2, 10], gemelos: [8, 16]
  };
  const GROUPS = [
    { id: 'pecho', n: 'Pecho', m: ['pecho'] },
    { id: 'espalda', n: 'Espalda', m: ['dorsal', 'trapecio', 'lumbar'] },
    { id: 'hombros', n: 'Hombros', m: ['hombroAnt', 'hombroLat', 'hombroPost'] },
    { id: 'brazos', n: 'Brazos', m: ['biceps', 'triceps', 'antebrazo'] },
    { id: 'piernas', n: 'Piernas', m: ['cuadriceps', 'isquios', 'gluteos', 'aductores', 'gemelos'] },
    { id: 'core', n: 'Core', m: ['abdomen'] }
  ];
  const PUSH = ['pecho', 'hombroAnt', 'hombroLat', 'triceps'];
  const PULL = ['dorsal', 'trapecio', 'hombroPost', 'biceps'];
  const UPPER = ['pecho', 'dorsal', 'trapecio', 'hombroAnt', 'hombroLat', 'hombroPost', 'biceps', 'triceps', 'antebrazo'];
  const LOWER = ['cuadriceps', 'isquios', 'gluteos', 'aductores', 'gemelos'];
  const FRONT = ['pecho', 'hombroAnt', 'biceps', 'abdomen', 'cuadriceps', 'aductores', 'antebrazo'];
  const BACK = ['dorsal', 'trapecio', 'lumbar', 'hombroPost', 'triceps', 'gluteos', 'isquios', 'gemelos'];

  // Strength Level, hombres, 75 kg de peso corporal: [Princ., Novato, Interm., Avanzado, Élite]
  const REF75 = {
    bench: [51, 70, 92, 117, 144],
    squat: [69, 94, 124, 159, 196],
    deadlift: [82, 111, 146, 186, 228],
    ohp: [30, 43, 58, 76, 96],
    curl: [20, 31, 44, 60, 77],
    row: [44, 61, 83, 107, 134],
    clean: [48, 64, 84, 106, 129]
  };
  // Exponente de escala con el peso corporal por nivel, ajustado a las filas de 70, 75 y 80 kg de Strength Level
  const BW_EXP = [1.3, 1.15, 1.0, 0.9, 0.78];
  // Ejercicios con peso corporal: carga total (peso corporal + lastre) en múltiplos del peso corporal. Aproximación.
  const BW_MULT = { pull: [1.0, 1.15, 1.35, 1.6, 1.9], dip: [1.0, 1.25, 1.5, 1.85, 2.25] };
  const LOWER_BASE = { squat: 1, deadlift: 1 };
  const BASE_NAME = { bench: 'press de banca', squat: 'sentadilla', deadlift: 'peso muerto', ohp: 'press militar', curl: 'curl con barra', row: 'remo con barra', clean: 'cargada de potencia', pull: 'dominadas', dip: 'fondos' };

  // hevy|español|tipo|principales|secundarios|estándar|categoría
  // tipo: w peso · bw peso corporal (+lastre) · as asistido · r solo reps · t tiempo · d cardio
  // categoría: c compuesto · i aislamiento · x cardio
  const RAW = `
Bench Press (Barbell)|Press de banca (barra)|w|pecho|hombroAnt,triceps|bench:1|c
Bench Press (Dumbbell)|Press de banca (mancuernas)|w|pecho|hombroAnt,triceps|bench:0.37|c
Bench Press (Smith Machine)|Press de banca (multipower)|w|pecho|hombroAnt,triceps|bench:0.95|c
Bench Press - Close Grip (Barbell)|Press de banca agarre cerrado (barra)|w|triceps,pecho|hombroAnt|bench:0.9|c
Bench Press - Wide Grip (Barbell)|Press de banca agarre abierto (barra)|w|pecho|hombroAnt,triceps|bench:0.97|c
Incline Bench Press (Barbell)|Press inclinado (barra)|w|pecho|hombroAnt,triceps|bench:0.82|c
Incline Bench Press (Dumbbell)|Press inclinado (mancuernas)|w|pecho|hombroAnt,triceps|bench:0.33|c
Incline Bench Press (Smith Machine)|Press inclinado (multipower)|w|pecho|hombroAnt,triceps|bench:0.8|c
Decline Bench Press (Barbell)|Press declinado (barra)|w|pecho|triceps,hombroAnt|bench:1.02|c
Decline Bench Press (Dumbbell)|Press declinado (mancuernas)|w|pecho|triceps,hombroAnt|bench:0.37|c
Chest Press (Machine)|Press de pecho (máquina)|w|pecho|hombroAnt,triceps|bench:0.9|c
Incline Chest Press (Machine)|Press inclinado (máquina)|w|pecho|hombroAnt,triceps|bench:0.8|c
Iso-Lateral Chest Press (Machine)|Press de pecho iso-lateral (máquina)|w|pecho|hombroAnt,triceps|bench:0.9|c
Chest Fly (Dumbbell)|Aperturas (mancuernas)|w|pecho|hombroAnt|bench:0.17|i
Incline Chest Fly (Dumbbell)|Aperturas inclinadas (mancuernas)|w|pecho|hombroAnt|bench:0.15|i
Chest Fly (Machine)|Aperturas (máquina)|w|pecho|hombroAnt|bench:0.65|i
Butterfly (Pec Deck)|Contractor de pecho (pec deck)|w|pecho|hombroAnt|bench:0.65|i
Cable Fly Crossovers|Cruces en polea|w|pecho|hombroAnt|bench:0.3|i
Low Cable Fly Crossovers|Cruces en polea baja|w|pecho|hombroAnt|bench:0.25|i
Push Up|Flexiones|r|pecho|triceps,hombroAnt,abdomen|-|c
Incline Push Ups|Flexiones inclinadas|r|pecho|triceps,hombroAnt|-|c
Decline Push Up|Flexiones declinadas|r|pecho|triceps,hombroAnt|-|c
Diamond Push Up|Flexiones diamante|r|triceps,pecho|hombroAnt|-|c
Push Up (Weighted)|Flexiones (lastre)|bw|pecho|triceps,hombroAnt|-|c
Chest Dip|Fondos para pecho|bw|pecho|triceps,hombroAnt|dip:1|c
Chest Dip (Weighted)|Fondos para pecho (lastre)|bw|pecho|triceps,hombroAnt|dip:1|c
Chest Dip (Assisted)|Fondos para pecho (asistidos)|as|pecho|triceps,hombroAnt|dip:1|c
Pullover (Dumbbell)|Pullover (mancuerna)|w|pecho,dorsal|triceps|bench:0.3|i
Pull Up|Dominadas|bw|dorsal|biceps,hombroPost,trapecio,antebrazo|pull:1|c
Pull Up (Weighted)|Dominadas (lastre)|bw|dorsal|biceps,hombroPost,trapecio,antebrazo|pull:1|c
Pull Up (Assisted)|Dominadas (asistidas)|as|dorsal|biceps,hombroPost,trapecio|pull:1|c
Pull Up (Band)|Dominadas (con banda)|r|dorsal|biceps,hombroPost|-|c
Wide Pull Up|Dominadas agarre ancho|bw|dorsal|biceps,hombroPost|pull:0.97|c
Chin Up|Dominadas supinas|bw|dorsal,biceps|hombroPost,antebrazo|pull:1.03|c
Chin Up (Weighted)|Dominadas supinas (lastre)|bw|dorsal,biceps|hombroPost,antebrazo|pull:1.03|c
Chin Up (Assisted)|Dominadas supinas (asistidas)|as|dorsal,biceps|hombroPost|pull:1.03|c
Inverted Row|Remo invertido|r|dorsal,trapecio|biceps,hombroPost|-|c
Lat Pulldown (Cable)|Jalón al pecho (polea)|w|dorsal|biceps,hombroPost,trapecio|row:0.85|c
Lat Pulldown (Machine)|Jalón al pecho (máquina)|w|dorsal|biceps,hombroPost|row:0.9|c
Lat Pulldown - Close Grip (Cable)|Jalón agarre cerrado (polea)|w|dorsal|biceps|row:0.85|c
Reverse Grip Lat Pulldown (Cable)|Jalón agarre supino (polea)|w|dorsal|biceps|row:0.85|c
Single Arm Lat Pulldown|Jalón a una mano|w|dorsal|biceps|row:0.45|c
Straight Arm Lat Pulldown (Cable)|Pullover en polea (brazos rectos)|w|dorsal|triceps,hombroPost|row:0.45|i
Seated Cable Row - V Grip (Cable)|Remo sentado agarre en V (polea)|w|dorsal,trapecio|biceps,hombroPost|row:0.9|c
Seated Cable Row - Bar Grip|Remo sentado con barra (polea)|w|dorsal,trapecio|biceps,hombroPost|row:0.9|c
Seated Cable Row - Bar Wide Grip|Remo sentado agarre ancho (polea)|w|trapecio,dorsal|hombroPost,biceps|row:0.9|c
Seated Row (Machine)|Remo sentado (máquina)|w|dorsal,trapecio|biceps,hombroPost|row:0.95|c
Iso-Lateral Row (Machine)|Remo iso-lateral (máquina)|w|dorsal,trapecio|biceps,hombroPost|row:0.9|c
Iso-Lateral High Row (Machine)|Remo alto iso-lateral (máquina)|w|dorsal|trapecio,biceps|row:0.9|c
Bent Over Row (Barbell)|Remo con barra|w|dorsal,trapecio|biceps,hombroPost,lumbar|row:1|c
Bent Over Row (Dumbbell)|Remo inclinado (mancuernas)|w|dorsal,trapecio|biceps,hombroPost|row:0.42|c
Dumbbell Row|Remo con mancuerna|w|dorsal|trapecio,biceps,hombroPost|row:0.45|c
Pendlay Row (Barbell)|Remo Pendlay (barra)|w|dorsal,trapecio|biceps,hombroPost,lumbar|row:0.95|c
T Bar Row|Remo en T|w|dorsal,trapecio|biceps,hombroPost|row:0.9|c
Chest Supported Incline Row (Dumbbell)|Remo en banco inclinado (mancuernas)|w|dorsal,trapecio|hombroPost,biceps|row:0.38|c
Meadows Rows (Barbell)|Remo Meadows (barra)|w|dorsal|trapecio,biceps|row:0.5|c
Face Pull|Face pull|w|hombroPost|trapecio|row:0.5|i
Rear Delt Reverse Fly (Dumbbell)|Pájaros (mancuernas)|w|hombroPost|trapecio|ohp:0.2|i
Rear Delt Reverse Fly (Machine)|Pájaros (máquina)|w|hombroPost|trapecio|ohp:0.7|i
Rear Delt Reverse Fly (Cable)|Pájaros (polea)|w|hombroPost|trapecio|ohp:0.2|i
Shrug (Barbell)|Encogimientos (barra)|w|trapecio|antebrazo|deadlift:0.85|i
Shrug (Dumbbell)|Encogimientos (mancuernas)|w|trapecio|antebrazo|deadlift:0.33|i
Shrug (Smith Machine)|Encogimientos (multipower)|w|trapecio|antebrazo|deadlift:0.8|i
Deadlift (Barbell)|Peso muerto (barra)|w|isquios,gluteos,lumbar|dorsal,trapecio,cuadriceps,antebrazo|deadlift:1|c
Sumo Deadlift|Peso muerto sumo|w|gluteos,cuadriceps,isquios|lumbar,aductores,trapecio,antebrazo|deadlift:1|c
Trap Bar Deadlift|Peso muerto con barra hexagonal|w|cuadriceps,gluteos,isquios|lumbar,trapecio,antebrazo|deadlift:1.05|c
Romanian Deadlift (Barbell)|Peso muerto rumano (barra)|w|isquios,gluteos|lumbar,antebrazo|deadlift:0.75|c
Romanian Deadlift (Dumbbell)|Peso muerto rumano (mancuernas)|w|isquios,gluteos|lumbar,antebrazo|deadlift:0.3|c
Stiff Leg Deadlift|Peso muerto piernas rígidas|w|isquios,gluteos|lumbar|deadlift:0.72|c
Rack Pull|Rack pull|w|lumbar,trapecio,gluteos|isquios,antebrazo|deadlift:1.15|c
Good Morning (Barbell)|Buenos días (barra)|w|isquios,lumbar|gluteos|squat:0.5|c
Back Extension (Hyperextension)|Hiperextensiones|r|lumbar|gluteos,isquios|-|i
Back Extension (Weighted Hyperextension)|Hiperextensiones (lastre)|w|lumbar|gluteos,isquios|-|i
Power Clean|Cargada de potencia|w|cuadriceps,gluteos,trapecio|isquios,hombroAnt,lumbar|clean:1|c
Overhead Press (Barbell)|Press militar (barra)|w|hombroAnt|hombroLat,triceps,trapecio|ohp:1|c
Seated Overhead Press (Barbell)|Press militar sentado (barra)|w|hombroAnt|hombroLat,triceps|ohp:0.97|c
Overhead Press (Dumbbell)|Press de hombros de pie (mancuernas)|w|hombroAnt|hombroLat,triceps|ohp:0.39|c
Shoulder Press (Dumbbell)|Press de hombros (mancuernas)|w|hombroAnt|hombroLat,triceps|ohp:0.4|c
Seated Shoulder Press (Machine)|Press de hombros (máquina)|w|hombroAnt|hombroLat,triceps|ohp:1.05|c
Shoulder Press (Machine Plates)|Press de hombros (máquina de discos)|w|hombroAnt|hombroLat,triceps|ohp:1.05|c
Overhead Press (Smith Machine)|Press militar (multipower)|w|hombroAnt|hombroLat,triceps|ohp:1|c
Arnold Press (Dumbbell)|Press Arnold (mancuernas)|w|hombroAnt|hombroLat,triceps|ohp:0.36|c
Push Press|Push press|w|hombroAnt|triceps,cuadriceps,hombroLat|ohp:1.3|c
Lateral Raise (Dumbbell)|Elevaciones laterales (mancuernas)|w|hombroLat|trapecio|ohp:0.24|i
Lateral Raise (Cable)|Elevaciones laterales (polea)|w|hombroLat|trapecio|ohp:0.13|i
Single Arm Lateral Raise (Cable)|Elevación lateral a una mano (polea)|w|hombroLat|trapecio|ohp:0.13|i
Lateral Raise (Machine)|Elevaciones laterales (máquina)|w|hombroLat|trapecio|ohp:0.55|i
Front Raise (Dumbbell)|Elevaciones frontales (mancuernas)|w|hombroAnt|hombroLat|ohp:0.22|i
Front Raise (Cable)|Elevaciones frontales (polea)|w|hombroAnt|hombroLat|ohp:0.2|i
Front Raise (Plate)|Elevaciones frontales (disco)|w|hombroAnt|hombroLat|ohp:0.3|i
Upright Row (Barbell)|Remo al mentón (barra)|w|hombroLat,trapecio|biceps|ohp:0.7|c
Upright Row (Cable)|Remo al mentón (polea)|w|hombroLat,trapecio|biceps|ohp:0.65|c
Bicep Curl (Barbell)|Curl de bíceps (barra)|w|biceps|antebrazo|curl:1|i
Bicep Curl (Dumbbell)|Curl de bíceps (mancuernas)|w|biceps|antebrazo|curl:0.45|i
Bicep Curl (Cable)|Curl de bíceps (polea)|w|biceps|antebrazo|curl:0.85|i
Bicep Curl (Machine)|Curl de bíceps (máquina)|w|biceps|antebrazo|curl:0.85|i
EZ Bar Biceps Curl|Curl de bíceps (barra Z)|w|biceps|antebrazo|curl:0.97|i
Hammer Curl (Dumbbell)|Curl martillo (mancuernas)|w|biceps,antebrazo||curl:0.5|i
Hammer Curl (Cable)|Curl martillo (polea)|w|biceps,antebrazo||curl:0.85|i
Preacher Curl (Barbell)|Curl predicador (barra)|w|biceps||curl:0.85|i
Preacher Curl (Dumbbell)|Curl predicador (mancuerna)|w|biceps||curl:0.38|i
Preacher Curl (Machine)|Curl predicador (máquina)|w|biceps||curl:0.85|i
Concentration Curl|Curl concentrado|w|biceps||curl:0.4|i
Seated Incline Curl (Dumbbell)|Curl inclinado (mancuernas)|w|biceps||curl:0.38|i
Spider Curl (Dumbbell)|Curl araña (mancuernas)|w|biceps||curl:0.38|i
Reverse Curl (Barbell)|Curl inverso (barra)|w|antebrazo,biceps||curl:0.7|i
Reverse Curl (Dumbbell)|Curl inverso (mancuernas)|w|antebrazo,biceps||curl:0.33|i
Wrist Curl (Barbell)|Curl de muñeca (barra)|w|antebrazo||curl:0.75|i
Wrist Curl (Dumbbell)|Curl de muñeca (mancuerna)|w|antebrazo||curl:0.35|i
Triceps Pushdown|Extensión de tríceps en polea|w|triceps||bench:0.42|i
Triceps Rope Pushdown|Extensión de tríceps con cuerda|w|triceps||bench:0.38|i
Single Arm Triceps Pushdown (Cable)|Extensión de tríceps a una mano (polea)|w|triceps||bench:0.18|i
Triceps Extension (Cable)|Extensión de tríceps (polea)|w|triceps||bench:0.38|i
Overhead Triceps Extension (Cable)|Extensión de tríceps sobre la cabeza (polea)|w|triceps||bench:0.38|i
Triceps Extension (Dumbbell)|Extensión de tríceps (mancuerna)|w|triceps||bench:0.28|i
Triceps Extension (Barbell)|Extensión de tríceps (barra)|w|triceps||bench:0.35|i
Triceps Extension (Machine)|Extensión de tríceps (máquina)|w|triceps||bench:0.5|i
Skullcrusher (Barbell)|Press francés (barra)|w|triceps||bench:0.38|i
Skullcrusher (Dumbbell)|Press francés (mancuernas)|w|triceps||bench:0.16|i
Triceps Kickback (Dumbbell)|Patada de tríceps (mancuerna)|w|triceps||bench:0.12|i
Triceps Dip|Fondos de tríceps|bw|triceps|pecho,hombroAnt|dip:1|c
Triceps Dip (Weighted)|Fondos de tríceps (lastre)|bw|triceps|pecho,hombroAnt|dip:1|c
Triceps Dip (Assisted)|Fondos de tríceps (asistidos)|as|triceps|pecho,hombroAnt|dip:1|c
Bench Dip|Fondos en banco|r|triceps|pecho,hombroAnt|-|c
Seated Dip Machine|Fondos (máquina)|w|triceps|pecho,hombroAnt|bench:0.9|c
Squat (Barbell)|Sentadilla (barra)|w|cuadriceps,gluteos|aductores,isquios,lumbar|squat:1|c
Full Squat|Sentadilla profunda (barra)|w|cuadriceps,gluteos|aductores,isquios,lumbar|squat:0.95|c
Front Squat|Sentadilla frontal|w|cuadriceps|gluteos,abdomen,lumbar|squat:0.82|c
Squat (Smith Machine)|Sentadilla (multipower)|w|cuadriceps,gluteos|aductores,isquios|squat:0.95|c
Goblet Squat|Sentadilla goblet|w|cuadriceps,gluteos|aductores,abdomen|squat:0.3|c
Squat (Dumbbell)|Sentadilla (mancuernas)|w|cuadriceps,gluteos|aductores|squat:0.25|c
Squat (Bodyweight)|Sentadilla (peso corporal)|r|cuadriceps,gluteos||-|c
Hack Squat (Machine)|Sentadilla hack (máquina)|w|cuadriceps|gluteos,aductores|squat:1.05|c
Hack Squat|Sentadilla hack|w|cuadriceps|gluteos|squat:1.05|c
Pendulum Squat (Machine)|Sentadilla péndulo (máquina)|w|cuadriceps|gluteos|squat:0.9|c
Belt Squat (Machine)|Sentadilla con cinturón (máquina)|w|cuadriceps,gluteos|aductores|squat:1|c
Leg Press (Machine)|Prensa de piernas (máquina)|w|cuadriceps,gluteos|aductores,isquios|squat:1.6|c
Leg Press Horizontal (Machine)|Prensa horizontal (máquina)|w|cuadriceps,gluteos|aductores|squat:1.3|c
Single Leg Press (Machine)|Prensa a una pierna (máquina)|w|cuadriceps,gluteos||squat:0.85|c
Leg Extension (Machine)|Extensión de cuádriceps (máquina)|w|cuadriceps||squat:0.6|i
Single Leg Extensions|Extensión de cuádriceps a una pierna|w|cuadriceps||squat:0.33|i
Lying Leg Curl (Machine)|Curl femoral tumbado (máquina)|w|isquios|gemelos|squat:0.4|i
Seated Leg Curl (Machine)|Curl femoral sentado (máquina)|w|isquios|gemelos|squat:0.5|i
Standing Leg Curls|Curl femoral de pie|w|isquios||squat:0.22|i
Nordic Hamstrings Curls|Curl nórdico|r|isquios||-|i
Bulgarian Split Squat|Sentadilla búlgara|w|cuadriceps,gluteos|aductores,isquios|squat:0.22|c
Lunge (Dumbbell)|Zancadas (mancuernas)|w|cuadriceps,gluteos|aductores,isquios|squat:0.22|c
Walking Lunge (Dumbbell)|Zancadas caminando (mancuernas)|w|cuadriceps,gluteos|aductores,isquios|squat:0.22|c
Reverse Lunge (Dumbbell)|Zancada atrás (mancuernas)|w|cuadriceps,gluteos|isquios|squat:0.22|c
Lunge (Barbell)|Zancadas (barra)|w|cuadriceps,gluteos|aductores,isquios|squat:0.5|c
Lunge|Zancadas|r|cuadriceps,gluteos|isquios|-|c
Step Up|Subida al banco|w|cuadriceps,gluteos|isquios|squat:0.22|c
Hip Thrust (Barbell)|Hip thrust (barra)|w|gluteos|isquios,cuadriceps|squat:1.15|c
Hip Thrust (Machine)|Hip thrust (máquina)|w|gluteos|isquios|squat:1|c
Hip Thrust (Smith Machine)|Hip thrust (multipower)|w|gluteos|isquios|squat:1.1|c
Glute Bridge|Puente de glúteo|w|gluteos|isquios|squat:0.9|c
Glute Kickback (Machine)|Patada de glúteo (máquina)|w|gluteos|isquios|squat:0.4|i
Hip Abduction (Machine)|Abducción de cadera (máquina)|w|gluteos||squat:0.6|i
Hip Adduction (Machine)|Aducción de cadera (máquina)|w|aductores||squat:0.6|i
Standing Calf Raise (Machine)|Elevación de gemelos de pie (máquina)|w|gemelos||squat:0.9|i
Standing Calf Raise (Smith)|Elevación de gemelos (multipower)|w|gemelos||squat:0.9|i
Standing Calf Raise (Dumbbell)|Elevación de gemelos (mancuernas)|w|gemelos||squat:0.25|i
Standing Calf Raise|Elevación de gemelos de pie|r|gemelos||-|i
Seated Calf Raise|Elevación de gemelos sentado|w|gemelos||squat:0.6|i
Calf Press (Machine)|Gemelos en prensa (máquina)|w|gemelos||squat:1.3|i
Crunch|Crunch abdominal|r|abdomen||-|i
Crunch (Machine)|Crunch abdominal (máquina)|w|abdomen||-|i
Cable Crunch|Crunch en polea|w|abdomen||-|i
Decline Crunch|Crunch declinado|r|abdomen||-|i
Sit Up|Abdominales (sit-up)|r|abdomen||-|i
Hanging Leg Raise|Elevación de piernas colgado|r|abdomen||-|i
Hanging Knee Raise|Elevación de rodillas colgado|r|abdomen||-|i
Leg Raise Parallel Bars|Elevación de piernas en paralelas|r|abdomen||-|i
Knee Raise Parallel Bars|Elevación de rodillas en paralelas|r|abdomen||-|i
Lying Leg Raise|Elevación de piernas tumbado|r|abdomen||-|i
Russian Twist (Weighted)|Giros rusos (lastre)|w|abdomen||-|i
Russian Twist (Bodyweight)|Giros rusos|r|abdomen||-|i
Ab Wheel|Rueda abdominal|r|abdomen|dorsal|-|i
Plank|Plancha|t|abdomen||-|i
Side Plank|Plancha lateral|t|abdomen||-|i
Dead Bug|Dead bug|r|abdomen||-|i
Mountain Climber|Escaladores|r|abdomen|hombroAnt|-|i
Kettlebell Swing|Swing con kettlebell|w|gluteos,isquios|lumbar,abdomen|-|c
Landmine Press|Press landmine|w|hombroAnt,pecho|triceps|-|c
Landmine Squat|Sentadilla landmine|w|cuadriceps,gluteos|abdomen|-|c
Single Leg Romanian Deadlift (Dumbbell)|Peso muerto rumano a una pierna (mancuernas)|w|isquios,gluteos|lumbar|-|c
Cable Pull Through|Pull through en polea|w|gluteos,isquios|lumbar|-|i
Glute Ham Raise|Glute ham raise|r|isquios|gluteos|-|i
Pistol Squat|Sentadilla pistol|r|cuadriceps,gluteos|abdomen|-|c
Sissy Squat|Sentadilla sissy|r|cuadriceps||-|i
Box Jump|Salto al cajón|r|cuadriceps,gluteos|gemelos|-|c
Muscle Up|Muscle up|r|dorsal,triceps|pecho,biceps|-|c
Pike Push Up|Flexiones pike|r|hombroAnt|triceps,pecho|-|c
Handstand Push Up|Flexiones en pino|r|hombroAnt|triceps,trapecio|-|c
Band Pull Apart|Aperturas con banda|r|hombroPost|trapecio|-|i
Bicep Curl (Band)|Curl de bíceps (banda)|r|biceps|antebrazo|-|i
Lateral Raise (Band)|Elevaciones laterales (banda)|r|hombroLat||-|i
Triceps Pushdown (Band)|Extensión de tríceps (banda)|r|triceps||-|i
Medicine Ball Slam|Lanzamiento de balón medicinal|r|abdomen,dorsal|hombroAnt|-|c
Sled Push|Empuje de trineo|w|cuadriceps,gluteos|gemelos|-|c
Farmers Walk|Paseo del granjero|w|antebrazo,trapecio|abdomen|-|c
Treadmill|Cinta de correr|d|||-|x
Running|Correr|d|||-|x
Walking|Caminar|d|||-|x
Cycling|Bicicleta|d|||-|x
Spinning|Spinning|d|||-|x
Elliptical Trainer|Elíptica|d|||-|x
Rowing Machine|Remoergómetro|d|||-|x
Stair Machine|Escaladora|d|||-|x
Jump Rope|Comba|d|||-|x
Air Bike|Air bike|d|||-|x
Battle Ropes|Cuerdas de batalla|t|||-|x
Warm Up|Calentamiento|t|||-|x
Stretching|Estiramientos|t|||-|x`;

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
  const list = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);

  // Clave difusa: ignora mayúsculas, tildes, artículos, plurales y sinónimos de material (para nombres de Hevy en español)
  const SYN = [[/\bcable\b/g, 'polea'], [/\bmancuernas?\b/g, 'mancuerna'], [/\bdumbbells?\b/g, 'mancuerna'], [/\bbarbell\b/g, 'barra'], [/\bmachine\b/g, 'maquina'],
    [/\bsmith( machine)?\b/g, 'multipower'], [/\bbarra ez\b|\bbarra z\b|\bez bar\b/g, 'barraz'], [/\bbanca plana\b/g, 'banca'], [/\bprensa de piernas?\b/g, 'prensa'],
    [/\bpress banca\b/g, 'press banca'], [/\bdominadas? prono\b/g, 'dominada'], [/\bjalon al pecho\b|\bjalon\b/g, 'jalon']];
  const STOP = new Set(['de', 'del', 'al', 'a', 'con', 'en', 'la', 'el', 'los', 'las', 'y', 'the', 'with', 'on', '-']);
  function fuzzy(s) {
    let n = norm(s).replace(/[()\[\],.]/g, ' ');
    for (const [re, to] of SYN) n = n.replace(re, to);
    return n.split(' ').filter(t => t && !STOP.has(t)).map(t => t.length > 4 && t.endsWith('es') && !t.endsWith('ces') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t).sort().join(' ');
  }
  const CATALOG = [];
  const BY = new Map();
  const FZ = new Map();
  for (const line of RAW.trim().split('\n')) {
    const [hevy, es, kind, prim, sec, std, cat] = line.split('|');
    const e = { key: hevy, hevy, es, kind, prim: list(prim), sec: list(sec), std: std && std !== '-' ? std : null, cat: cat || 'c', known: true };
    CATALOG.push(e);
    BY.set(norm(hevy), e); BY.set(norm(es), e);
    if (!FZ.has(fuzzy(es))) FZ.set(fuzzy(es), e);
    if (!FZ.has(fuzzy(hevy))) FZ.set(fuzzy(hevy), e);
  }

  const EQUIP = [
    [/\(barbell\)/i, '(barra)'], [/\(dumbbell\)/i, '(mancuernas)'], [/\(machine\)/i, '(máquina)'], [/\(cable\)/i, '(polea)'],
    [/\(smith machine\)/i, '(multipower)'], [/\(smith\)/i, '(multipower)'], [/\(bodyweight\)/i, '(peso corporal)'], [/\(weighted\)/i, '(lastre)'],
    [/\(assisted\)/i, '(asistido)'], [/\(band\)/i, '(banda)'], [/\(kettlebell\)/i, '(kettlebell)'], [/\(ez bar\)/i, '(barra Z)'],
    [/\(plate\)/i, '(disco)'], [/\(machine plates\)/i, '(máquina de discos)']
  ];
  const WORDS = [
    ['single arm', 'a una mano'], ['single leg', 'a una pierna'], ['close grip', 'agarre cerrado'], ['wide grip', 'agarre abierto'],
    ['reverse grip', 'agarre supino'], ['bench press', 'press de banca'], ['overhead press', 'press militar'], ['shoulder press', 'press de hombros'],
    ['leg press', 'prensa'], ['leg extension', 'extensión de cuádriceps'], ['leg curl', 'curl femoral'], ['calf raise', 'elevación de gemelos'],
    ['lateral raise', 'elevación lateral'], ['front raise', 'elevación frontal'], ['pulldown', 'jalón'], ['pushdown', 'extensión en polea'],
    ['deadlift', 'peso muerto'], ['squat', 'sentadilla'], ['lunge', 'zancada'], ['row', 'remo'], ['fly', 'aperturas'], ['curl', 'curl'],
    ['incline', 'inclinado'], ['decline', 'declinado'], ['seated', 'sentado'], ['standing', 'de pie'], ['lying', 'tumbado'],
    ['triceps', 'tríceps'], ['biceps', 'bíceps'], ['extension', 'extensión'], ['press', 'press'], ['raise', 'elevación'], ['chest', 'pecho'],
    ['shoulder', 'hombro'], ['hip', 'cadera'], ['glute', 'glúteo'], ['crunch', 'crunch'], ['hammer', 'martillo'], ['reverse', 'inverso']
  ];
  function translate(name) {
    let s = String(name || '');
    if (/[áéíóúñ]/i.test(s) || /\b(de|con|en|press de|sentadilla|remo|jal[oó]n|curl de)\b/i.test(s)) return s;
    for (const [re, to] of EQUIP) s = s.replace(re, to);
    let low = ' ' + s.toLowerCase() + ' ';
    for (const [en, es] of WORDS) low = low.replace(new RegExp('\\b' + en + '\\b', 'g'), es);
    low = low.trim();
    return low.charAt(0).toUpperCase() + low.slice(1);
  }

  // Detección por palabras clave (inglés y español) para ejercicios fuera del catálogo
  const RULES = [
    [/rowing machine|remoergometro|treadmill|cinta|running|correr|walking|caminar|cycling|bici|spinning|elliptic|eliptica|stair|escaladora|jump rope|comba|cardio/, [], [], 'd', 'x'],
    [/plank|plancha/, ['abdomen'], [], 't', 'i'],
    [/leg curl|curl femoral|femoral|hamstring|nordic|nordico/, ['isquios'], [], 'w', 'i'],
    [/leg extension|extension de cuadriceps|extension de pierna/, ['cuadriceps'], [], 'w', 'i'],
    [/calf|gemelo|pantorrilla/, ['gemelos'], [], 'w', 'i'],
    [/adduct|aduccion|aductor/, ['aductores'], [], 'w', 'i'],
    [/hip thrust|glute|gluteo|puente|abduct|abduccion|kickback de gluteo/, ['gluteos'], ['isquios'], 'w', 'c'],
    [/deadlift|peso muerto|rdl|rack pull/, ['isquios', 'gluteos', 'lumbar'], ['trapecio', 'antebrazo'], 'w', 'c'],
    [/squat|sentadilla|leg press|prensa|lunge|zancada|step up|subida al banco/, ['cuadriceps', 'gluteos'], ['aductores', 'isquios'], 'w', 'c'],
    [/hyperext|back extension|hiperext|lumbar|good morning|buenos dias/, ['lumbar'], ['gluteos', 'isquios'], 'w', 'i'],
    [/shrug|encogimiento/, ['trapecio'], ['antebrazo'], 'w', 'i'],
    [/face pull|rear delt|reverse fly|pajaro|deltoides posterior|posterior/, ['hombroPost'], ['trapecio'], 'w', 'i'],
    [/lateral raise|elevacion lateral|elevaciones laterales|lateral/, ['hombroLat'], ['trapecio'], 'w', 'i'],
    [/front raise|elevacion frontal|elevaciones frontales/, ['hombroAnt'], ['hombroLat'], 'w', 'i'],
    [/upright row|menton/, ['hombroLat', 'trapecio'], ['biceps'], 'w', 'c'],
    [/overhead press|shoulder press|military|militar|press de hombro|arnold|push press/, ['hombroAnt'], ['hombroLat', 'triceps'], 'w', 'c'],
    [/pulldown|jalon|pull ?up|chin ?up|dominada/, ['dorsal'], ['biceps', 'hombroPost'], 'w', 'c'],
    [/pullover/, ['dorsal', 'pecho'], ['triceps'], 'w', 'i'],
    [/\brow\b|remo/, ['dorsal', 'trapecio'], ['biceps', 'hombroPost'], 'w', 'c'],
    [/fly|apertura|cruce|crossover|pec deck|contractor|butterfly/, ['pecho'], ['hombroAnt'], 'w', 'i'],
    [/tricep|pushdown|skull|frances|kickback|patada/, ['triceps'], [], 'w', 'i'],
    [/\bdip|fondo/, ['triceps', 'pecho'], ['hombroAnt'], 'bw', 'c'],
    [/bench|banca|chest press|press de pecho|push ?up|flexion|press inclinado|press declinado/, ['pecho'], ['hombroAnt', 'triceps'], 'w', 'c'],
    [/wrist|muneca|reverse curl|curl inverso|antebrazo|forearm|farmer|granjero/, ['antebrazo'], [], 'w', 'i'],
    [/curl/, ['biceps'], ['antebrazo'], 'w', 'i'],
    [/crunch|abdominal|leg raise|elevacion de piernas|knee raise|elevacion de rodillas|sit ?up|ab wheel|rueda|twist|giro|core|oblicuo/, ['abdomen'], [], 'r', 'i']
  ];

  function resolve(name, custom) {
    const n = norm(name);
    const c0 = custom && custom[name];
    let base = c0 && c0.like ? BY.get(norm(c0.like)) : null;
    if (!base) base = BY.get(n) || FZ.get(fuzzy(name)) || null;
    if (!base) {
      // mismo ejercicio con otro material: "X (Band)" → entrada de "X"
      const m = n.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      const stem = m ? m[1] : n;
      base = CATALOG.find(e => norm(e.hevy).replace(/\s*\([^)]*\)\s*$/, '') === stem && !m) ||
        null;
      if (!base && m) {
        const sib = CATALOG.find(e => norm(e.hevy).replace(/\s*\([^)]*\)\s*$/, '') === stem);
        if (sib) base = { ...sib, key: name, hevy: name, es: translate(name), std: null, known: false };
      }
    }
    let e;
    if (base) e = { ...base, key: name };
    else {
      const r = RULES.find(([re]) => re.test(n));
      let kind = r ? r[3] : 'w';
      if (/weighted|lastre/.test(n)) kind = 'bw';
      else if (/assist|asistid/.test(n)) kind = 'as';
      e = { key: name, hevy: name, es: translate(name), kind, prim: r ? r[1].slice() : [], sec: r ? r[2].slice() : [], std: null, cat: r ? r[4] : 'c', known: false };
    }
    const c = custom && custom[name];
    if (c) {
      if (c.es) e.es = String(c.es);
      if (Array.isArray(c.prim)) e.prim = c.prim.filter(x => MUSCLE_NAME[x]);
      if (Array.isArray(c.sec)) e.sec = c.sec.filter(x => MUSCLE_NAME[x]);
      if (c.kind) e.kind = c.kind;
      if (c.std !== undefined) e.std = c.std || null;
      e.custom = true;
    }
    e.equip = /\(barbell\)|barra\)|^bench press|squat \(barbell|deadlift \(barbell/i.test(e.hevy + ' ' + e.es) ? 'bar'
      : /dumbbell|mancuerna/i.test(e.hevy + ' ' + e.es) ? 'db'
      : /machine|maquina|máquina|cable|polea|smith|multipower|pec deck/i.test(e.hevy + ' ' + e.es) ? 'mq' : 'bar';
    return e;
  }

  root.GYM = Object.assign(root.GYM || {}, {
    MUSCLES, MUSCLE_NAME, SET_TARGET, GROUPS, PUSH, PULL, UPPER, LOWER, FRONT, BACK,
    REF75, BW_EXP, BW_MULT, LOWER_BASE, BASE_NAME, CATALOG, resolve, translate, norm, fuzzy
  });
})(typeof window !== 'undefined' ? window : globalThis);
