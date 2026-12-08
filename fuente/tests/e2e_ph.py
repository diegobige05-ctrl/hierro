import subprocess, time, datetime, os
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
OUT = '/tmp/hierro-shots_ph'; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8784', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs = []
PASTE = """Pierna · ayer 18:30 · 60 min
Sentadilla 3x8 80kg
Prensa: 120x10, 140x8, 140x8
Curl femoral 40x12 40x10
Plancha 60s 45s"""
def full(pg, name, sel='.sheet'):
    h = pg.evaluate(f"(() => {{ const s = document.querySelectorAll('{sel}'); const e = s[s.length-1]; return e ? e.scrollHeight : document.documentElement.scrollHeight; }})()")
    pg.set_viewport_size({'width': 390, 'height': min(h + 10, 5000)}); pg.wait_for_timeout(1500)
    pg.screenshot(path=f'{OUT}/{name}.png'); pg.set_viewport_size({'width': 390, 'height': 844})
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], proxy={'server': 'http://127.0.0.1:34463', 'bypass': 'localhost,127.0.0.1'})
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid', ignore_https_errors=True)
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='http://localhost:8784')
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.goto('http://localhost:8784/index.html'); pg.wait_for_timeout(900)
        pg.click('[data-act=onext]'); pg.wait_for_timeout(300); pg.fill('#obName', 'Diego'); pg.click('[data-act=onext]'); pg.wait_for_timeout(300)
        for _ in range(12):
            if pg.locator('.ob').count() == 0: break
            pg.click('[data-act=onext]'); pg.wait_for_timeout(350)
        pg.wait_for_timeout(600)
        # historial
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300)
        pg.click('main [data-act=csv]'); pg.locator('#gCsv').set_input_files(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hevy_sample.csv')); pg.wait_for_timeout(600)
        pg.click('.sheet [data-act=impgo]'); pg.wait_for_timeout(600)
        for _ in range(4): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # biblioteca con fotos
        pg.click('#btnMe'); pg.wait_for_timeout(300); pg.locator('main [data-act=lib]').click(); pg.wait_for_timeout(2500)
        pg.screenshot(path=OUT + '/01_biblioteca.png')
        pg.fill('#pkq', 'press banca'); pg.wait_for_timeout(300); pg.locator('.sheet .pk').first.click(); pg.wait_for_timeout(3000)
        pg.screenshot(path=OUT + '/02_guia.png')
        print('fotos ok', pg.locator('.phx img.ok').count(), 'fallidas', pg.locator('img.gone').count())
        for _ in range(4): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # calculadora
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(400); pg.screenshot(path=OUT + '/03_rangos.png')
        pg.locator('main [data-act=rcalc]').first.click(); pg.wait_for_timeout(300)
        pg.fill('#rc_w', '80'); pg.fill('#rc_r', '5'); pg.wait_for_timeout(300); full(pg, '04_calc')
        pg.click('.sheet [data-act=rcex][data-k="Pull Up"]'); pg.wait_for_timeout(300); pg.fill('#rc_w', '10'); pg.fill('#rc_r', '6'); pg.wait_for_timeout(300); full(pg, '05_calc_dominadas')
        pg.locator('.sheet [data-act=seg][data-v=global]').click(); pg.wait_for_timeout(300)
        vals = {'pecho': ('80', '5'), 'espalda': ('70', '8'), 'hombros': ('45', '6'), 'brazos': ('35', '8'), 'piernas': ('100', '5')}
        for g, (w, r) in vals.items():
            pg.fill(f'[data-rcg={g}][data-f=w]', w); pg.fill(f'[data-rcg={g}][data-f=r]', r)
        pg.wait_for_timeout(300); full(pg, '06_calc_global')
        for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # pegar
        pg.click('#btnAdd'); pg.wait_for_timeout(250); pg.screenshot(path=OUT + '/07_anadir.png')
        pg.click('.sheet [data-act=paste]'); pg.wait_for_timeout(300); pg.fill('#pasteTxt', PASTE); pg.wait_for_timeout(700); full(pg, '08_pegar')
        pg.click('.sheet [data-act=psave]'); pg.wait_for_timeout(1500)
        print('pegado ok', pg.evaluate("Object.values(Store.data.workouts).filter(w=>w.src==='texto').map(w=>w.ini+' '+w.t+' '+w.ej.length)"))
        for _ in range(4): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        if pg.locator('.rankup').count(): pg.click('[data-act=closeov]')
        # entreno en directo con miniaturas
        pg.click('[data-tab=entrenar]'); pg.wait_for_timeout(300); pg.locator('main [data-act=rstart]').first.click(); pg.wait_for_timeout(2500)
        pg.screenshot(path=OUT + '/09_directo.png')
        b.close()
finally:
    srv.terminate()
print('\n'.join(errs) or 'no console errors')
