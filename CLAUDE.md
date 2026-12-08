# Hierro — notas para seguir el desarrollo

App de gimnasio para el móvil (PWA de un solo archivo), en español y en modo oscuro. Usuario: Diego. Se publica con GitHub Pages desde la rama `main`, carpeta raíz: https://diegobige05-ctrl.github.io/hierro/

## Estructura
- Raíz: lo que se publica (`index.html`, `sw.js`, `manifest.webmanifest`, iconos, `.nojekyll`). **No se edita a mano: lo genera el build.**
- `fuente/src/`: código fuente.
  - `app.js`: app principal. Contiene la marca `/*@@TRAIN@@*/`, donde el build inserta `train.js` + `onb.js` + `calcr.js` (comparten ámbito con app.js).
  - El build inserta en esa marca, por este orden: `train.js`, `onb.js`, `calcr.js` (calculadora de rango), `diet.js` (dieta) y `social.js` (amigos).
  - Orden del resto de archivos: catalog, equip, eqart, figs, photos, guides, plans, calc, brand (logo), bodyfig (muñecos de cuerpo para la dieta), foods (alimentos), ui, store, paste.
  - `shell.html` es la plantilla, con `{{FONTS}}`, `{{CSS}}` y `{{JS}}`.
- `fuente/fonts/`: Archivo e Inter (SIL OFL).
- `fuente/tools/figs.py`: regenera `src/figs.js` (los muñecos) a partir del paquete npm `@bryllim/workout-guide`.
- `fuente/tools/icons.py`: regenera los iconos con el logo de `brand.js`.
- `fuente/tools/foods.py`: regenera `src/foods.js` (139 alimentos, kcal y macros por 100 g) a partir del USDA SR28 (paquete npm `fda-nutrient-database`, `data/ABBREV.txt`).
- `fuente/supabase/esquema.sql`: tablas y reglas de seguridad de la parte de amigos (ya ejecutado en Supabase).
- `fuente/tests/`:
  - `test_paste.js` y `test_ranks.js` (con node);
  - `e2e*.py` (Playwright; usan la raíz del repo ya construida). `e2e_v6.py` prueba diseño, calculadora, dieta y amigos con Supabase simulado.

## Flujo de trabajo
1. Editar `fuente/src/…`
2. Ejecutar `python3 fuente/build.py`, que escribe `index.html`, `sw.js` y `manifest.webmanifest` en la raíz.
3. Si el cambio es grande, subir `VERSION` en `fuente/src/sw.js` (ahora `hierro-v6`) para que los móviles cojan la versión nueva.
4. Pasar los tests y luego hacer commit y push a `main`. Pages se actualiza solo en 1–2 minutos.

## Reglas que no se pueden romper
- **Nunca mostrar cuántos kg o reps faltan para el siguiente rango**: Diego dice que pierde la gracia. Solo se pueden mostrar los puntos que faltan y una fecha estimada.
- Debe funcionar en Safari de iOS 14 o superior:
  - No usar `gap` en flex (usar márgenes o grid-gap).
  - No usar `aspect-ratio`, `inset` ni `:has()`.
  - Añadir los prefijos `-webkit-`.
  - JS hasta ES2020.
  - Comprobar con `fuente/compat` (es-check, eslint-plugin-compat, doiuse).
- A los amigos solo se les comparte nombre, rangos, rutinas y entrenos. Nunca peso corporal, medidas, fotos ni dieta.
- Hierro es gratis por ahora; más adelante habrá versión de pago (aviso en Perfil y en la bienvenida). Aún no hay nada de pagos.
- Ser honesto con las estimaciones (1RM, % de grasa, proyecciones): marcarlas como estimaciones y no inventar números.
- Respuestas a Diego: en español, cortas, pensadas para leer en el móvil. Habla con audios transcritos (por ejemplo, «Heavy» = Hevy).

## Datos
- Todo se guarda en el dispositivo, en la clave `localStorage` `hierro:v1`.
- Dieta: metas `diet` (respuestas del cuestionario), `dlog` (comidas por día) y `dfoods` (alimentos propios). Las necesidades se calculan con Mifflin-St Jeor × actividad y se marcan como estimación.
- Calculadora: meta `rcHist` (historial por ejercicio para decir si mejoras o empeoras).
- Amigos: Supabase (proyecto `vbithvziyebxnsizlybq`, clave publicable en `social.js`; cuentas anónimas). Sesión en `localStorage` `hierro:sb`; invitación pendiente en `hierro:inv`. Enlace de invitación: `…/hierro/#amigo=CÓDIGO`.
- Copia de seguridad en JSON o CSV desde «Datos».
- El entrenamiento en directo se guarda en la meta `live`.

## Créditos
- Muñecos: Workout Guide (Bryl Lim), basado en Everkinetic, CC BY-SA 4.0.
- Fotos: Free Exercise DB, que se carga desde GitHub o jsDelivr.
- Alimentos: USDA National Nutrient Database for Standard Reference, Release 28 (dominio público).
