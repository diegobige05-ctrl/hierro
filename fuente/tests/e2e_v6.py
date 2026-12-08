"""Prueba de la v6: diseño, calculadora de rango, dieta y amigos (con Supabase simulado).
Uso: python3 fuente/tests/e2e_v6.py  → capturas en /tmp/hierro-v6"""
import subprocess, time, datetime, os, json, re
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
OUT = '/tmp/hierro-v6'; os.makedirs(OUT, exist_ok=True)
CSV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hevy_sample.csv')
srv = subprocess.Popen(['python3', '-m', 'http.server', '8790', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs, calls = [], []
ME, F1, F2 = '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333'
def hist(base):
    d0 = datetime.date(2026, 9, 1); return [{'usuario': None, 'dia': str(d0 + datetime.timedelta(days=7 * i)), 'puntos': base + i * 9, 'rango': 4} for i in range(14)]
def fake(route):
    req = route.request; u = req.url; m = req.method; calls.append(m + ' ' + u.split('.co/')[1][:90])
    J = lambda o, s=200: route.fulfill(status=s, content_type='application/json', body=json.dumps(o))
    if '/auth/v1/signup' in u or '/auth/v1/token' in u: return J({'access_token': 'tok', 'refresh_token': 'ref', 'expires_in': 3600, 'user': {'id': ME}})
    if '/rest/v1/perfiles' in u and m == 'POST': return J([{'id': ME, 'nombre': 'Diego', 'codigo': '7LDNGY', 'resumen': {}}], 201)
    if '/rest/v1/perfiles' in u and 'id=eq.' + ME in u and m == 'GET': return J([{'id': ME, 'nombre': 'Diego', 'codigo': '7LDNGY', 'resumen': {}}])
    if '/rest/v1/perfiles' in u and m == 'GET':
        return J([{'id': F1, 'nombre': 'Pablo', 'codigo': '85ZV4E', 'actualizado': '2026-12-07T10:00:00Z', 'resumen': {'g': {'r': 5, 's': 352}, 'lvl': 7, 'n': 41, 'wk': 3, 'last': '2026-12-07', 'ex': [{'n': 'Press de banca (barra)', 'r': 5, 's': 340}, {'n': 'Sentadilla (barra)', 'r': 4, 's': 290}], 'rt': [{'n': 'Torso A', 'd': [0, 3], 'e': ['Press de banca (barra)', 'Remo con barra', 'Press militar']}]}},
                  {'id': F2, 'nombre': 'Lucía', 'codigo': 'WCEERK', 'actualizado': '2026-12-06T10:00:00Z', 'resumen': {'g': {'r': 3, 's': 228}, 'lvl': 4, 'n': 18, 'wk': 2, 'last': '2026-12-05', 'ex': [], 'rt': []}}])
    if 'rpc/mis_solicitudes' in u: return J([{'id': 'x', 'nombre': 'Marcos', 'codigo': 'QWERTY', 'recibida': True, 'creado': '2026-12-08T10:00:00Z'}])
    if 'rpc/pedir_amistad' in u: return J('enviada')
    if '/rest/v1/amistades' in u: return J([{'de': ME, 'para': F1}, {'de': F2, 'para': ME}])
    if '/rest/v1/historial_rango' in u and m == 'GET':
        h = []
        for uid, b in [(F1, 240), (F2, 150), (ME, 200)]:
            for x in hist(b): x['usuario'] = uid; h.append(x)
        return J(h)
    if '/rest/v1/entrenos' in u and m == 'GET' and 'select=id&' in u: return J([{'id': 'viejo'}])
    if '/rest/v1/entrenos' in u and m == 'GET':
        return J([{'usuario': F1, 'id': 'a', 'fecha': '2026-12-07T18:00:00Z', 'datos': {'t': 'Torso A', 'dur': 62, 'vol': 8400, 'sets': 18, 'pr': 2, 'ej': [{'n': 'Press de banca (barra)', 's': [[70, 8], [72.5, 6]]}, {'n': 'Remo con barra', 's': [[60, 10]]}]}},
                  {'usuario': F2, 'id': 'b', 'fecha': '2026-12-05T09:00:00Z', 'datos': {'t': 'Pierna', 'dur': 50, 'vol': 6100, 'sets': 15, 'pr': 0, 'ej': [{'n': 'Sentadilla (barra)', 's': [[50, 8]]}]}}])
    return route.fulfill(status=204, body='')
def shot(pg, name, sel=None):
    if sel:
        h = pg.evaluate(f"(() => {{ const s = document.querySelectorAll('{sel}'); const e = s[s.length-1]; return e ? e.scrollHeight : document.documentElement.scrollHeight; }})()")
        pg.set_viewport_size({'width': 390, 'height': min(max(h + 10, 844), 4200)}); pg.wait_for_timeout(250)
    pg.screenshot(path=f'{OUT}/{name}.png'); pg.set_viewport_size({'width': 390, 'height': 844})
def esc(pg, n=4):
    for _ in range(n): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid')
        ctx.route(re.compile(r'https://vbithvziyebxnsizlybq\.supabase\.co/.*'), fake)
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.clock.install(time=datetime.datetime(2026, 12, 8, 17, 0, tzinfo=datetime.timezone.utc))
        pg.goto('http://localhost:8790/index.html'); pg.wait_for_timeout(800)
        shot(pg, '00_bienvenida')
        pg.click('[data-act=onext]'); pg.wait_for_timeout(400); pg.fill('#obName', 'Diego'); pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=oset][data-v=h]'); pg.wait_for_timeout(800)
        for _ in range(3): pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=oset][data-v="2"]'); pg.wait_for_timeout(800)
        pg.click('[data-act=oset][data-v=hipertrofia]'); pg.wait_for_timeout(800)
        pg.click('[data-act=oset][data-v=gym]'); pg.wait_for_timeout(800)
        pg.click('[data-act=oset][data-v="5"]'); pg.wait_for_timeout(400); pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=onext]'); pg.wait_for_timeout(900)
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300); pg.click('main [data-act=csv]')
        pg.locator('#gCsv').set_input_files(CSV); pg.wait_for_timeout(600)
        pg.click('.sheet [data-act=impgo]'); pg.wait_for_timeout(700); esc(pg)
        pg.click('[data-tab=inicio]'); pg.wait_for_timeout(600); shot(pg, '01_inicio', 'main')
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(500); shot(pg, '02_rangos')
        pg.click('[data-tab=entrenar]'); pg.wait_for_timeout(500); shot(pg, '03_entrenar')
        # calculadora
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(300); pg.click('main [data-act=rcalc]'); pg.wait_for_timeout(500)
        shot(pg, '04_calc', '.sheet')
        pg.locator('.sheet [data-act=rcex]').nth(1).click(); pg.wait_for_timeout(300)
        for _ in range(4): pg.locator('.sheet [data-act=rcstep][data-k=w][data-d="1"]').click()
        pg.fill('#rc_r', '5'); pg.click('.sheet [data-act=rcgo]'); pg.wait_for_timeout(5200)
        shot(pg, '05_calc_res', '.sheet')
        pg.locator('.sheet [data-act=rcstep][data-k=w][data-d="1"]').click(); pg.locator('.sheet [data-act=rcstep][data-k=w][data-d="1"]').click()
        print('rcHist', pg.evaluate("JSON.stringify(Store.meta('rcHist'))")[:200])
        esc(pg)
        # dieta
        pg.click('[data-tab=dieta]'); pg.wait_for_timeout(500); shot(pg, '06_dieta_hola')
        pg.click('[data-act=dnext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=dset][data-k=sexo][data-v=h]'); pg.wait_for_timeout(900)
        for _ in range(3): pg.click('[data-act=dnext]'); pg.wait_for_timeout(350)
        shot(pg, '07_dieta_ahora'); pg.click('[data-act=dset][data-k=ahora][data-v=normal]'); pg.wait_for_timeout(900)
        shot(pg, '08_dieta_meta'); pg.click('[data-act=dset][data-k=meta][data-v=musculoso]'); pg.wait_for_timeout(900)
        shot(pg, '09_dieta_peso'); pg.click('[data-act=dnext]'); pg.wait_for_timeout(400)
        shot(pg, '10_dieta_ritmo'); pg.click('[data-act=dset][data-k=ritmo][data-v=normal]'); pg.wait_for_timeout(900)
        pg.click('[data-act=dset][data-k=act][data-v=ligero]'); pg.wait_for_timeout(900)
        pg.click('[data-act=dnext]'); pg.wait_for_timeout(400); pg.click('[data-act=dnext]'); pg.wait_for_timeout(400)
        shot(pg, '11_dieta_listo', 'main'); pg.click('[data-act=dnext]'); pg.wait_for_timeout(900)
        pg.locator('[data-act=dplanadd]').first.click(); pg.wait_for_timeout(500)
        shot(pg, '12_dieta', 'main')
        pg.locator('[data-act=dadd]').nth(1).click(); pg.wait_for_timeout(400); pg.fill('#dq', 'pollo'); pg.wait_for_timeout(300)
        shot(pg, '13_buscar')
        pg.locator('.sheet [data-act=dpick]').first.click(); pg.wait_for_timeout(400); shot(pg, '14_cantidad')
        pg.click('.sheet [data-act=dsave]'); pg.wait_for_timeout(500)
        print('dieta hoy', pg.evaluate("JSON.stringify(Object.values(Store.meta('dlog')||{})[0].map(e=>[e.n,e.g,e.k]))"))
        pg.click('[data-act=dweekplan]'); pg.wait_for_timeout(400); shot(pg, '15_plan_semana', '.sheet'); esc(pg)
        # amigos
        pg.click('[data-tab=amigos]'); pg.wait_for_timeout(500); shot(pg, '16_amigos_intro')
        pg.click('[data-act=sojoin]'); pg.wait_for_timeout(1800); shot(pg, '17_amigos', 'main')
        pg.click('[data-act=seg][data-k=sotab][data-v=feed]'); pg.wait_for_timeout(300); shot(pg, '18_actividad', 'main')
        pg.click('[data-act=seg][data-k=sotab][data-v=rank]'); pg.wait_for_timeout(300)
        pg.locator('[data-act=sofriend]').first.click(); pg.wait_for_timeout(500); shot(pg, '19_amigo', '.sheet'); esc(pg)
        pg.fill('#socode', 'abc123'); pg.click('[data-act=soadd]'); pg.wait_for_timeout(600)
        pg.evaluate("location.hash='#amigo=ZZZ999'"); pg.wait_for_timeout(800)
        pg.click('#btnMe'); pg.wait_for_timeout(500); shot(pg, '20_perfil', 'main')
        print('llamadas', len(calls)); print('\n'.join(sorted(set(c.split('?')[0] for c in calls))))
        print('push entrenos', [c for c in calls if 'POST rest/v1/entrenos' in c][:1], 'delete', [c for c in calls if c.startswith('DELETE')][:2])
        print('overflow', pg.evaluate('document.documentElement.scrollWidth'))
        b.close()
finally:
    srv.terminate()
print('ERRORES:', errs if errs else 'ninguno')
