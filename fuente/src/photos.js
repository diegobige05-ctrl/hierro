/* Fotos de cada ejercicio (posición inicial y final) del conjunto abierto Free Exercise DB
   (github.com/yuhonas/free-exercise-db, publicado como dominio público / Unlicense).
   Se cargan de internet la primera vez y luego quedan guardadas para usarlas sin conexión.
   Valor: id de la foto; con «~» delante = foto de una variante parecida, no del ejercicio exacto. */
(function (root) {
  var MAP = {
    'Bench Press (Barbell)': 'Barbell_Bench_Press_-_Medium_Grip', 'Bench Press (Dumbbell)': 'Dumbbell_Bench_Press', 'Bench Press (Smith Machine)': 'Smith_Machine_Bench_Press',
    'Bench Press - Close Grip (Barbell)': 'Close-Grip_Barbell_Bench_Press', 'Bench Press - Wide Grip (Barbell)': 'Wide-Grip_Barbell_Bench_Press',
    'Incline Bench Press (Barbell)': 'Barbell_Incline_Bench_Press_-_Medium_Grip', 'Incline Bench Press (Dumbbell)': 'Incline_Dumbbell_Press', 'Incline Bench Press (Smith Machine)': 'Smith_Machine_Incline_Bench_Press',
    'Decline Bench Press (Barbell)': 'Decline_Barbell_Bench_Press', 'Decline Bench Press (Dumbbell)': 'Decline_Dumbbell_Bench_Press',
    'Chest Press (Machine)': 'Machine_Bench_Press', 'Incline Chest Press (Machine)': 'Leverage_Incline_Chest_Press', 'Iso-Lateral Chest Press (Machine)': 'Leverage_Chest_Press',
    'Chest Fly (Dumbbell)': 'Dumbbell_Flyes', 'Incline Chest Fly (Dumbbell)': 'Incline_Dumbbell_Flyes', 'Chest Fly (Machine)': 'Butterfly', 'Butterfly (Pec Deck)': 'Butterfly',
    'Cable Fly Crossovers': 'Cable_Crossover', 'Low Cable Fly Crossovers': 'Low_Cable_Crossover',
    'Push Up': 'Pushups', 'Incline Push Ups': 'Incline_Push-Up', 'Decline Push Up': 'Decline_Push-Up', 'Diamond Push Up': 'Push-Ups_-_Close_Triceps_Position', 'Push Up (Weighted)': 'Pushups',
    'Chest Dip': 'Dips_-_Chest_Version', 'Chest Dip (Weighted)': 'Dips_-_Chest_Version', 'Chest Dip (Assisted)': '~Dips_-_Chest_Version', 'Pullover (Dumbbell)': 'Straight-Arm_Dumbbell_Pullover',
    'Pull Up': 'Pullups', 'Pull Up (Weighted)': 'Weighted_Pull_Ups', 'Pull Up (Assisted)': '~Band_Assisted_Pull-Up', 'Pull Up (Band)': 'Band_Assisted_Pull-Up', 'Wide Pull Up': '~Pullups',
    'Chin Up': 'Chin-Up', 'Chin Up (Weighted)': 'Chin-Up', 'Chin Up (Assisted)': '~Chin-Up', 'Inverted Row': 'Inverted_Row',
    'Lat Pulldown (Cable)': 'Wide-Grip_Lat_Pulldown', 'Lat Pulldown (Machine)': '~Wide-Grip_Lat_Pulldown', 'Lat Pulldown - Close Grip (Cable)': 'Close-Grip_Front_Lat_Pulldown',
    'Reverse Grip Lat Pulldown (Cable)': 'Underhand_Cable_Pulldowns', 'Single Arm Lat Pulldown': 'One_Arm_Lat_Pulldown', 'Straight Arm Lat Pulldown (Cable)': 'Straight-Arm_Pulldown',
    'Seated Cable Row - V Grip (Cable)': 'Seated_Cable_Rows', 'Seated Cable Row - Bar Grip': '~Seated_Cable_Rows', 'Seated Cable Row - Bar Wide Grip': '~Seated_Cable_Rows',
    'Seated Row (Machine)': '~Leverage_Iso_Row', 'Iso-Lateral Row (Machine)': 'Leverage_Iso_Row', 'Iso-Lateral High Row (Machine)': 'Leverage_High_Row',
    'Bent Over Row (Barbell)': 'Bent_Over_Barbell_Row', 'Bent Over Row (Dumbbell)': 'Bent_Over_Two-Dumbbell_Row', 'Dumbbell Row': 'One-Arm_Dumbbell_Row', 'Pendlay Row (Barbell)': '~Bent_Over_Barbell_Row',
    'T Bar Row': 'T-Bar_Row_with_Handle', 'Chest Supported Incline Row (Dumbbell)': 'Dumbbell_Incline_Row', 'Meadows Rows (Barbell)': '~One-Arm_Long_Bar_Row',
    'Face Pull': 'Face_Pull', 'Rear Delt Reverse Fly (Dumbbell)': 'Seated_Bent-Over_Rear_Delt_Raise', 'Rear Delt Reverse Fly (Machine)': 'Reverse_Machine_Flyes', 'Rear Delt Reverse Fly (Cable)': 'Cable_Rear_Delt_Fly',
    'Shrug (Barbell)': 'Barbell_Shrug', 'Shrug (Dumbbell)': 'Dumbbell_Shrug', 'Shrug (Smith Machine)': '~Smith_Machine_Behind_the_Back_Shrug',
    'Deadlift (Barbell)': 'Barbell_Deadlift', 'Sumo Deadlift': 'Sumo_Deadlift', 'Trap Bar Deadlift': 'Trap_Bar_Deadlift', 'Romanian Deadlift (Barbell)': 'Romanian_Deadlift',
    'Romanian Deadlift (Dumbbell)': '~Stiff-Legged_Dumbbell_Deadlift', 'Stiff Leg Deadlift': 'Stiff-Legged_Barbell_Deadlift', 'Rack Pull': 'Rack_Pulls', 'Good Morning (Barbell)': 'Good_Morning',
    'Back Extension (Hyperextension)': 'Hyperextensions_Back_Extensions', 'Back Extension (Weighted Hyperextension)': 'Hyperextensions_Back_Extensions', 'Power Clean': 'Power_Clean',
    'Overhead Press (Barbell)': 'Standing_Military_Press', 'Seated Overhead Press (Barbell)': 'Seated_Barbell_Military_Press', 'Overhead Press (Dumbbell)': 'Standing_Dumbbell_Press',
    'Shoulder Press (Dumbbell)': 'Dumbbell_Shoulder_Press', 'Seated Shoulder Press (Machine)': 'Machine_Shoulder_Military_Press', 'Shoulder Press (Machine Plates)': 'Leverage_Shoulder_Press',
    'Overhead Press (Smith Machine)': 'Smith_Machine_Overhead_Shoulder_Press', 'Arnold Press (Dumbbell)': 'Arnold_Dumbbell_Press', 'Push Press': 'Push_Press',
    'Lateral Raise (Dumbbell)': 'Side_Lateral_Raise', 'Lateral Raise (Cable)': '~Standing_Low-Pulley_Deltoid_Raise', 'Single Arm Lateral Raise (Cable)': 'Standing_Low-Pulley_Deltoid_Raise',
    'Lateral Raise (Machine)': '~Side_Lateral_Raise', 'Front Raise (Dumbbell)': 'Front_Dumbbell_Raise', 'Front Raise (Cable)': 'Front_Cable_Raise', 'Front Raise (Plate)': 'Front_Plate_Raise',
    'Upright Row (Barbell)': 'Upright_Barbell_Row', 'Upright Row (Cable)': 'Upright_Cable_Row',
    'Bicep Curl (Barbell)': 'Barbell_Curl', 'Bicep Curl (Dumbbell)': 'Dumbbell_Bicep_Curl', 'Bicep Curl (Cable)': 'Standing_Biceps_Cable_Curl', 'Bicep Curl (Machine)': 'Machine_Bicep_Curl',
    'EZ Bar Biceps Curl': 'EZ-Bar_Curl', 'Hammer Curl (Dumbbell)': 'Hammer_Curls', 'Hammer Curl (Cable)': 'Cable_Hammer_Curls_-_Rope_Attachment',
    'Preacher Curl (Barbell)': 'Preacher_Curl', 'Preacher Curl (Dumbbell)': 'One_Arm_Dumbbell_Preacher_Curl', 'Preacher Curl (Machine)': 'Machine_Preacher_Curls',
    'Concentration Curl': 'Concentration_Curls', 'Seated Incline Curl (Dumbbell)': 'Incline_Dumbbell_Curl', 'Spider Curl (Dumbbell)': 'Spider_Curl',
    'Reverse Curl (Barbell)': 'Reverse_Barbell_Curl', 'Reverse Curl (Dumbbell)': 'Standing_Dumbbell_Reverse_Curl', 'Wrist Curl (Barbell)': 'Seated_Palm-Up_Barbell_Wrist_Curl', 'Wrist Curl (Dumbbell)': 'Seated_Dumbbell_Palms-Up_Wrist_Curl',
    'Triceps Pushdown': 'Triceps_Pushdown', 'Triceps Rope Pushdown': 'Triceps_Pushdown_-_Rope_Attachment', 'Single Arm Triceps Pushdown (Cable)': 'Cable_One_Arm_Tricep_Extension',
    'Triceps Extension (Cable)': '~Triceps_Pushdown_-_V-Bar_Attachment', 'Overhead Triceps Extension (Cable)': 'Triceps_Overhead_Extension_with_Rope', 'Triceps Extension (Dumbbell)': 'Standing_Dumbbell_Triceps_Extension',
    'Triceps Extension (Barbell)': 'Standing_Overhead_Barbell_Triceps_Extension', 'Triceps Extension (Machine)': 'Machine_Triceps_Extension', 'Skullcrusher (Barbell)': 'EZ-Bar_Skullcrusher',
    'Skullcrusher (Dumbbell)': 'Lying_Dumbbell_Tricep_Extension', 'Triceps Kickback (Dumbbell)': 'Tricep_Dumbbell_Kickback', 'Triceps Dip': 'Dips_-_Triceps_Version', 'Triceps Dip (Weighted)': 'Dips_-_Triceps_Version',
    'Triceps Dip (Assisted)': '~Dips_-_Triceps_Version', 'Bench Dip': 'Bench_Dips', 'Seated Dip Machine': 'Dip_Machine',
    'Squat (Barbell)': 'Barbell_Squat', 'Full Squat': 'Barbell_Full_Squat', 'Front Squat': 'Front_Barbell_Squat', 'Squat (Smith Machine)': 'Smith_Machine_Squat', 'Goblet Squat': 'Goblet_Squat',
    'Squat (Dumbbell)': 'Dumbbell_Squat', 'Squat (Bodyweight)': 'Bodyweight_Squat', 'Hack Squat (Machine)': 'Hack_Squat', 'Hack Squat': 'Hack_Squat', 'Pendulum Squat (Machine)': '~Lying_Machine_Squat',
    'Leg Press (Machine)': 'Leg_Press', 'Leg Press Horizontal (Machine)': '~Leg_Press', 'Single Leg Press (Machine)': '~Leg_Press', 'Leg Extension (Machine)': 'Leg_Extensions', 'Single Leg Extensions': 'Single-Leg_Leg_Extension',
    'Lying Leg Curl (Machine)': 'Lying_Leg_Curls', 'Seated Leg Curl (Machine)': 'Seated_Leg_Curl', 'Standing Leg Curls': 'Standing_Leg_Curl', 'Nordic Hamstrings Curls': 'Natural_Glute_Ham_Raise',
    'Bulgarian Split Squat': '~Split_Squat_with_Dumbbells', 'Lunge (Dumbbell)': 'Dumbbell_Lunges', 'Walking Lunge (Dumbbell)': '~Dumbbell_Lunges', 'Reverse Lunge (Dumbbell)': 'Dumbbell_Rear_Lunge',
    'Lunge (Barbell)': 'Barbell_Lunge', 'Lunge': 'Bodyweight_Walking_Lunge', 'Step Up': 'Dumbbell_Step_Ups',
    'Hip Thrust (Barbell)': 'Barbell_Hip_Thrust', 'Hip Thrust (Machine)': '~Barbell_Hip_Thrust', 'Hip Thrust (Smith Machine)': 'Smith_Machine_Hip_Raise', 'Glute Bridge': 'Barbell_Glute_Bridge',
    'Glute Kickback (Machine)': '~One-Legged_Cable_Kickback', 'Hip Abduction (Machine)': 'Thigh_Abductor', 'Hip Adduction (Machine)': 'Thigh_Adductor',
    'Standing Calf Raise (Machine)': 'Standing_Calf_Raises', 'Standing Calf Raise (Smith)': 'Smith_Machine_Calf_Raise', 'Standing Calf Raise (Dumbbell)': 'Standing_Dumbbell_Calf_Raise',
    'Standing Calf Raise': '~Standing_Calf_Raises', 'Seated Calf Raise': 'Seated_Calf_Raise', 'Calf Press (Machine)': 'Calf_Press_On_The_Leg_Press_Machine',
    'Crunch': 'Crunches', 'Crunch (Machine)': 'Ab_Crunch_Machine', 'Cable Crunch': 'Cable_Crunch', 'Decline Crunch': 'Decline_Crunch', 'Sit Up': 'Sit-Up',
    'Hanging Leg Raise': 'Hanging_Leg_Raise', 'Hanging Knee Raise': '~Hanging_Leg_Raise', 'Leg Raise Parallel Bars': '~Knee_Hip_Raise_On_Parallel_Bars', 'Knee Raise Parallel Bars': 'Knee_Hip_Raise_On_Parallel_Bars',
    'Lying Leg Raise': 'Flat_Bench_Lying_Leg_Raise', 'Russian Twist (Weighted)': 'Russian_Twist', 'Russian Twist (Bodyweight)': 'Russian_Twist', 'Ab Wheel': 'Ab_Roller',
    'Plank': 'Plank', 'Side Plank': 'Side_Bridge', 'Dead Bug': 'Dead_Bug', 'Mountain Climber': 'Mountain_Climbers', 'Farmers Walk': 'Farmers_Walk',
    'Kettlebell Swing': '~One-Arm_Kettlebell_Swings', 'Single Leg Romanian Deadlift (Dumbbell)': '~Kettlebell_One-Legged_Deadlift', 'Cable Pull Through': 'Pull_Through', 'Glute Ham Raise': 'Glute_Ham_Raise',
    'Pistol Squat': '~Kettlebell_Pistol_Squat', 'Sissy Squat': '~Weighted_Sissy_Squat', 'Box Jump': 'Front_Box_Jump', 'Muscle Up': 'Muscle_Up', 'Pike Push Up': '~Handstand_Push-Ups', 'Handstand Push Up': 'Handstand_Push-Ups',
    'Band Pull Apart': 'Band_Pull_Apart', 'Bicep Curl (Band)': '~Barbell_Curl', 'Lateral Raise (Band)': 'Lateral_Raise_-_With_Bands', 'Triceps Pushdown (Band)': '~Triceps_Pushdown',
    'Medicine Ball Slam': 'Overhead_Slam', 'Sled Push': 'Sled_Push', 'Treadmill': 'Running_Treadmill', 'Running': 'Trail_Running_Walking', 'Walking': '~Walking_Treadmill', 'Cycling': 'Bicycling',
    'Spinning': 'Bicycling_Stationary', 'Elliptical Trainer': 'Elliptical_Trainer', 'Rowing Machine': 'Rowing_Stationary', 'Stair Machine': 'Stairmaster', 'Jump Rope': 'Rope_Jumping',
    'Battle Ropes': 'Battling_Ropes'
  };
  var SINGLE = {};
  var HOSTS = ['https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/', 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/'];
  function get(en) {
    if (!en) return null;
    var v = MAP[en.like || ''] || MAP[en.hevy || ''] || MAP[en.key || ''];
    if (!v) return null;
    var approx = v.charAt(0) === '~'; var id = approx ? v.slice(1) : v;
    var f1 = SINGLE[id] ? '/0.jpg' : '/1.jpg';
    return { id: id, approx: approx || !!(en.like && !MAP[en.hevy]), src: [HOSTS[0] + id + '/0.jpg', HOSTS[0] + id + f1], alt: [HOSTS[1] + id + '/0.jpg', HOSTS[1] + id + f1] };
  }
  root.PHOTOS = { MAP: MAP, get: get, HOSTS: HOSTS };
})(window);
