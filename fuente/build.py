"""Construye Hierro: junta fuentes, CSS y JS en un solo index.html en la raíz del repositorio
(lo que sirve GitHub Pages). Uso: python3 fuente/build.py"""
import base64, os, shutil

AQUI = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(AQUI, 'src') + '/'
F = os.path.join(AQUI, 'fonts') + '/'
D = os.path.abspath(os.path.join(AQUI, '..')) + '/'


def b64(p):
    return base64.b64encode(open(p, 'rb').read()).decode()


def leer(p):
    return open(p, encoding='utf-8').read()


fonts = ("@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62%% 125%%;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
         "@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"
         % (b64(F + 'archivo-latin-wdth-normal.woff2'), b64(F + 'inter-latin-wght-normal.woff2')))
css = leer(S + 'styles.css')
app = leer(S + 'app.js')
assert '/*@@TRAIN@@*/' in app
# train, onb, calcr, diet y social van DENTRO de app.js para compartir su ámbito
app = app.replace('/*@@TRAIN@@*/', '\n'.join(leer(S + f) for f in ['train.js', 'onb.js', 'calcr.js', 'diet.js', 'social.js']))
orden = ['catalog.js', 'equip.js', 'eqart.js', 'figs.js', 'photos.js', 'guides.js', 'plans.js', 'calc.js', 'brand.js', 'bodyfig.js', 'foods.js', 'ui.js', 'store.js', 'paste.js']
js = '\n'.join([leer(S + f) for f in orden] + [app])
assert '</script' not in js.lower(), 'cadena </script en el JS'
html = leer(S + 'shell.html').replace('{{FONTS}}', fonts).replace('{{CSS}}', css).replace('{{JS}}', js)
open(D + 'index.html', 'w', encoding='utf-8').write(html)
for f in ['manifest.webmanifest', 'sw.js']:
    shutil.copy(S + f, D + f)
# JS concatenado para las comprobaciones de compatibilidad (no se sube)
os.makedirs(os.path.join(AQUI, 'build'), exist_ok=True)
open(os.path.join(AQUI, 'build', 'app.js'), 'w', encoding='utf-8').write(js)
print('index.html', round(len(html) / 1024), 'KB')
