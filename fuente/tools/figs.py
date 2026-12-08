"""Genera src/figs.js: ilustraciones de un muñeco haciendo cada ejercicio (3 fotogramas por ejercicio)
a partir de Workout Guide (Bryl Lim, basado en Everkinetic), licencia CC BY-SA 4.0.
Se reducen a S px, se cuantizan a 4 niveles de transparencia y se guardan como PNG en base64."""
import base64, io, json, sys
from PIL import Image
import os
HERE = os.path.dirname(os.path.abspath(__file__))
# Descarga: npm pack @bryllim/workout-guide && tar xzf bryllim-workout-guide-*.tgz  -> package/assets/
SRC = sys.argv[1] if len(sys.argv) > 1 else 'package/assets/'
if not SRC.endswith('/'): SRC += '/'
S = 256
# clave del catálogo (Hevy) -> slug; con ~ = variante parecida
MAP = """
Bench Press (Barbell)=bench-press
Bench Press (Dumbbell)=dumbbell-bench-press
Bench Press (Smith Machine)=smith-machine-bench-press
Bench Press - Close Grip (Barbell)=close-grip-bench-press
Bench Press - Wide Grip (Barbell)=~bench-press
Incline Bench Press (Barbell)=incline-bench-press
Incline Bench Press (Dumbbell)=incline-dumbbell-press
Incline Bench Press (Smith Machine)=~incline-bench-press
Decline Bench Press (Barbell)=decline-bench-press
Decline Bench Press (Dumbbell)=decline-dumbbell-press
Chest Press (Machine)=machine-chest-press
Incline Chest Press (Machine)=~machine-chest-press
Iso-Lateral Chest Press (Machine)=~machine-chest-press
Chest Fly (Dumbbell)=dumbbell-fly
Incline Chest Fly (Dumbbell)=~dumbbell-fly
Chest Fly (Machine)=pec-deck
Butterfly (Pec Deck)=pec-deck
Cable Fly Crossovers=cable-fly
Low Cable Fly Crossovers=~incline-cable-fly
Push Up=push-up
Incline Push Ups=incline-push-up
Decline Push Up=decline-push-up
Diamond Push Up=diamond-push-up
Push Up (Weighted)=weighted-push-up
Chest Dip=chest-dip
Chest Dip (Weighted)=weighted-dip
Chest Dip (Assisted)=assisted-dip
Pull Up=pull-up
Pull Up (Weighted)=weighted-pull-up
Pull Up (Assisted)=assisted-pull-up
Pull Up (Band)=~pull-up
Wide Pull Up=~pull-up
Chin Up=chin-up
Chin Up (Weighted)=weighted-chin-up
Chin Up (Assisted)=assisted-chin-up
Inverted Row=inverted-row
Lat Pulldown (Cable)=lat-pulldown
Lat Pulldown (Machine)=~lat-pulldown
Lat Pulldown - Close Grip (Cable)=close-grip-lat-pulldown
Reverse Grip Lat Pulldown (Cable)=~close-grip-lat-pulldown
Single Arm Lat Pulldown=~lat-pulldown
Straight Arm Lat Pulldown (Cable)=straight-arm-pulldown
Seated Cable Row - V Grip (Cable)=seated-row
Seated Cable Row - Bar Grip=~seated-row
Seated Cable Row - Bar Wide Grip=~seated-row
Seated Row (Machine)=machine-row
Iso-Lateral Row (Machine)=~machine-row
Iso-Lateral High Row (Machine)=~machine-row
Bent Over Row (Barbell)=barbell-row
Bent Over Row (Dumbbell)=dumbbell-bent-over-row
Dumbbell Row=one-arm-dumbbell-row
Pendlay Row (Barbell)=pendlay-row
T Bar Row=t-bar-row
Chest Supported Incline Row (Dumbbell)=~chest-supported-row
Meadows Rows (Barbell)=meadows-row
Face Pull=face-pull
Rear Delt Reverse Fly (Dumbbell)=rear-delt-fly
Rear Delt Reverse Fly (Machine)=reverse-pec-deck
Rear Delt Reverse Fly (Cable)=cable-rear-delt-fly
Shrug (Barbell)=shrug
Shrug (Dumbbell)=dumbbell-shrug
Shrug (Smith Machine)=~shrug
Deadlift (Barbell)=deadlift
Sumo Deadlift=sumo-deadlift
Trap Bar Deadlift=trap-bar-deadlift
Romanian Deadlift (Barbell)=romanian-deadlift
Romanian Deadlift (Dumbbell)=dumbbell-romanian-deadlift
Stiff Leg Deadlift=~romanian-deadlift
Rack Pull=rack-pull
Good Morning (Barbell)=good-morning
Back Extension (Hyperextension)=back-extension
Back Extension (Weighted Hyperextension)=back-extension
Overhead Press (Barbell)=overhead-press
Seated Overhead Press (Barbell)=~overhead-press
Overhead Press (Dumbbell)=standing-dumbbell-press
Shoulder Press (Dumbbell)=seated-dumbbell-press
Seated Shoulder Press (Machine)=machine-shoulder-press
Shoulder Press (Machine Plates)=~machine-shoulder-press
Overhead Press (Smith Machine)=~overhead-press
Arnold Press (Dumbbell)=arnold-press
Push Press=push-press
Lateral Raise (Dumbbell)=lateral-raise
Lateral Raise (Cable)=cable-lateral-raise
Single Arm Lateral Raise (Cable)=cable-lateral-raise
Lateral Raise (Machine)=machine-lateral-raise
Front Raise (Dumbbell)=front-raise
Front Raise (Cable)=cable-front-raise
Front Raise (Plate)=plate-front-raise
Upright Row (Barbell)=upright-row
Upright Row (Cable)=~upright-row
Bicep Curl (Barbell)=~ez-bar-curl
Bicep Curl (Dumbbell)=bicep-curl
Bicep Curl (Cable)=cable-curl
Bicep Curl (Machine)=~preacher-curl
EZ Bar Biceps Curl=ez-bar-curl
Hammer Curl (Dumbbell)=hammer-curl
Hammer Curl (Cable)=rope-hammer-curl
Preacher Curl (Barbell)=~preacher-curl
Preacher Curl (Dumbbell)=~preacher-curl
Preacher Curl (Machine)=preacher-curl
Concentration Curl=concentration-curl
Seated Incline Curl (Dumbbell)=incline-dumbbell-curl
Spider Curl (Dumbbell)=spider-curl
Reverse Curl (Barbell)=reverse-curl
Reverse Curl (Dumbbell)=~reverse-curl
Wrist Curl (Barbell)=wrist-curl
Wrist Curl (Dumbbell)=~wrist-curl
Triceps Pushdown=tricep-pushdown
Triceps Rope Pushdown=rope-tricep-pushdown
Single Arm Triceps Pushdown (Cable)=~tricep-pushdown
Triceps Extension (Cable)=~tricep-pushdown
Overhead Triceps Extension (Cable)=overhead-tricep-extension
Triceps Extension (Dumbbell)=dumbbell-overhead-tricep-extension
Triceps Extension (Barbell)=~dumbbell-overhead-tricep-extension
Triceps Extension (Machine)=~tricep-pushdown
Skullcrusher (Barbell)=skull-crusher
Skullcrusher (Dumbbell)=dumbbell-skull-crusher
Triceps Kickback (Dumbbell)=tricep-kickback
Triceps Dip=dip
Triceps Dip (Weighted)=weighted-dip
Triceps Dip (Assisted)=assisted-dip
Bench Dip=bench-dip
Seated Dip Machine=~dip
Squat (Barbell)=squat
Full Squat=squat
Front Squat=front-squat
Squat (Smith Machine)=smith-machine-squat
Goblet Squat=goblet-squat
Squat (Dumbbell)=~goblet-squat
Squat (Bodyweight)=bodyweight-squat
Hack Squat (Machine)=hack-squat
Hack Squat=hack-squat
Pendulum Squat (Machine)=~hack-squat
Belt Squat (Machine)=belt-squat
Leg Press (Machine)=leg-press
Leg Press Horizontal (Machine)=~leg-press
Single Leg Press (Machine)=~leg-press
Leg Extension (Machine)=leg-extension
Single Leg Extensions=~leg-extension
Lying Leg Curl (Machine)=lying-leg-curl
Seated Leg Curl (Machine)=seated-leg-curl
Standing Leg Curls=~leg-curl
Nordic Hamstrings Curls=nordic-hamstring-curl
Bulgarian Split Squat=bulgarian-split-squat
Lunge (Dumbbell)=~walking-lunge
Walking Lunge (Dumbbell)=walking-lunge
Reverse Lunge (Dumbbell)=reverse-lunge
Lunge (Barbell)=~walking-lunge
Lunge=forward-lunge
Step Up=step-up
Hip Thrust (Barbell)=hip-thrust
Hip Thrust (Machine)=~hip-thrust
Hip Thrust (Smith Machine)=smith-machine-hip-thrust
Glute Bridge=glute-bridge
Glute Kickback (Machine)=machine-glute-kickback
Hip Abduction (Machine)=hip-abduction-machine
Hip Adduction (Machine)=hip-adduction-machine
Standing Calf Raise (Machine)=standing-calf-raise
Standing Calf Raise (Smith)=~standing-calf-raise
Standing Calf Raise (Dumbbell)=~calf-raise
Standing Calf Raise=calf-raise
Seated Calf Raise=seated-calf-raise
Calf Press (Machine)=leg-press-calf-raise
Crunch=crunch
Crunch (Machine)=~weighted-crunch
Cable Crunch=cable-crunch
Decline Crunch=~decline-sit-up
Sit Up=~decline-sit-up
Hanging Leg Raise=hanging-leg-raise
Hanging Knee Raise=hanging-knee-raise
Leg Raise Parallel Bars=~captains-chair-knee-raise
Knee Raise Parallel Bars=captains-chair-knee-raise
Lying Leg Raise=lying-leg-raise
Russian Twist (Weighted)=weighted-russian-twist
Russian Twist (Bodyweight)=russian-twist
Ab Wheel=ab-wheel
Plank=plank
Side Plank=side-plank
Dead Bug=dead-bug
Mountain Climber=mountain-climber
Farmers Walk=farmer-carry
Kettlebell Swing=kettlebell-swing
Landmine Press=landmine-press
Landmine Squat=landmine-squat
Single Leg Romanian Deadlift (Dumbbell)=single-leg-romanian-deadlift
Cable Pull Through=cable-pull-through
Glute Ham Raise=~nordic-hamstring-curl
Pistol Squat=pistol-squat
Sissy Squat=sissy-squat
Box Jump=~jump-squat
Pike Push Up=pike-push-up
Handstand Push Up=handstand-push-up
Band Pull Apart=band-pull-apart
Bicep Curl (Band)=~bicep-curl
Lateral Raise (Band)=~lateral-raise
Triceps Pushdown (Band)=~tricep-pushdown
Treadmill=running
Running=running
Walking=walking
Cycling=cycling
Spinning=cycling
Elliptical Trainer=elliptical
Rowing Machine=rowing
Stair Machine=stair-climber
Jump Rope=jump-rope
Air Bike=assault-bike
Battle Ropes=battle-ropes
Warm Up=~arm-circles
Stretching=~hamstring-stretch
"""
def strip(slug):
    out = Image.new('P', (S * 3, S), 0)
    for k in range(3):
        f = Image.open(f'{SRC}{slug}/frame-{k + 1}.png').convert('RGBA')
        a = f.split()[3].resize((S, S), Image.LANCZOS)
        q = a.point(lambda v: 0 if v < 40 else 1 if v < 110 else 2 if v < 190 else 3)
        out.paste(q, (k * S, 0))
    out.putpalette([255, 255, 255] * 4 + [0, 0, 0] * 252)
    b = io.BytesIO(); out.save(b, 'PNG', optimize=True, bits=2, transparency=bytes([0, 90, 175, 255]))
    return b.getvalue()
m = {}
for line in MAP.strip().split('\n'):
    k, v = line.split('=')
    m[k] = v
slugs = sorted(set(v.lstrip('~') for v in m.values()))
data = {}
tot = 0
for s in slugs:
    png = strip(s); tot += len(png)
    data[s] = base64.b64encode(png).decode()
js = '/* Ilustraciones: Workout Guide (Bryl Lim, bryllim.com), basado en Everkinetic. Licencia CC BY-SA 4.0\n   (creativecommons.org/licenses/by-sa/4.0). Adaptadas: reducidas y simplificadas a 4 niveles de transparencia.\n   3 fotogramas por ejercicio en una tira horizontal. */\n'
js += '(function (root) {\n  var MAP = ' + json.dumps(m, ensure_ascii=False) + ';\n  var IMG = ' + json.dumps(data) + ';\n'
js += """  function get(en) {
    if (!en) return null;
    var v = MAP[en.like || ''] || MAP[en.hevy || ''] || MAP[en.key || ''];
    if (!v) return null;
    var approx = v.charAt(0) === '~', slug = approx ? v.slice(1) : v;
    return IMG[slug] ? { slug: slug, approx: approx || !!(en.like && !MAP[en.hevy]), src: 'data:image/png;base64,' + IMG[slug] } : null;
  }
  root.FIGS = { get: get, MAP: MAP };
})(window);
"""
open(os.path.join(HERE, '..', 'src', 'figs.js'), 'w').write(js)
print(len(m), 'ejercicios,', len(slugs), 'tiras,', round(tot / 1024), 'KB png,', round(len(js) / 1024), 'KB js')
