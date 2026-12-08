import subprocess, time, os
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
OUT = '/tmp/hierro-shots_fig'; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8785', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs = []
def full(pg, name, sel='.sheet'):
    h = pg.evaluate(f"(() => {{ const s = document.querySelectorAll('{sel}'); const e = s[s.length-1]; return e ? e.scrollHeight : document.documentElement.scrollHeight; }})()")
    pg.set_viewport_size({'width': 390, 'height': min(h + 10, 5000)}); pg.wait_for_timeout(700)
    pg.screenshot(path=f'{OUT}/{name}.png'); pg.set_viewport_size({'width': 390, 'height': 844})
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid')
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        t0 = time.time(); pg.goto('http://localhost:8785/index.html'); pg.wait_for_selector('.ob'); print('carga', round(time.time() - t0, 2), 's')
        pg.click('[data-act=onext]'); pg.wait_for_timeout(300); pg.fill('#obName', 'Diego'); pg.click('[data-act=onext]'); pg.wait_for_timeout(300)
        for _ in range(12):
            if pg.locator('.ob').count() == 0: break
            pg.click('[data-act=onext]'); pg.wait_for_timeout(300)
        pg.wait_for_timeout(500)
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300)
        pg.click('main [data-act=csv]'); pg.locator('#gCsv').set_input_files(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hevy_sample.csv')); pg.wait_for_timeout(600)
        pg.click('.sheet [data-act=impgo]'); pg.wait_for_timeout(600)
        for _ in range(4): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # Añadir ejercicio dentro de una rutina
        pg.click('[data-tab=entrenar]'); pg.wait_for_timeout(300); pg.locator('main [data-act=redit]').first.click(); pg.wait_for_timeout(300)
        pg.locator('.sheet [data-act=radd]').click(); pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/01_anadir_rutina.png')
        pg.fill('#pkq', 'sentadilla'); pg.wait_for_timeout(400); pg.screenshot(path=OUT + '/02_buscar.png')
        pg.locator('.sheet .pk').first.click(); pg.wait_for_timeout(600); pg.screenshot(path=OUT + '/03_guia_a.png')
        pg.wait_for_timeout(700); pg.screenshot(path=OUT + '/03_guia_b.png')
        print('fig anim', pg.locator('.fgx .fg.anim').count())
        pg.click('.sheet [data-act=gadd]'); pg.wait_for_timeout(400)
        print('rex con muñeco', pg.locator('.sheet .rex .fth').count())
        for _ in range(4): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # Ficha de ejercicio con transición
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(300); pg.locator('.row[data-act=x]').first.click(); pg.wait_for_timeout(250)
        pg.screenshot(path=OUT + '/04_ficha_trans.png'); pg.wait_for_timeout(900); full(pg, '05_ficha')
        print('pesos a revelar en ficha', pg.locator('.sheet .chip.big').count())
        for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        # Calculadora con revelado
        pg.locator('main [data-act=rcalc]').first.click(); pg.wait_for_timeout(300)
        pg.fill('#rc_w', '100'); pg.fill('#rc_r', '5'); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/06_calc_pre.png')
        pg.click('.sheet [data-act=rcgo]'); pg.wait_for_timeout(700); pg.screenshot(path=OUT + '/07_calc_rolling.png')
        pg.wait_for_timeout(1300); pg.screenshot(path=OUT + '/08_calc_rolling2.png')
        pg.wait_for_timeout(2500); full(pg, '09_calc_final')
        print('final', pg.locator('.rcres.done').count(), pg.locator('.rcl').first.text_content(), 'chips con pesos', pg.locator('.sheet .chip.big').count(), 'tabla', pg.locator('.rct').count())
        pg.fill('#rc_w', '60'); pg.wait_for_timeout(300); print('vuelve a botón', pg.locator('.sheet [data-act=rcgo]').count())
        for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        pg.click('[data-tab=inicio]'); pg.wait_for_timeout(400); pg.screenshot(path=OUT + '/10_inicio.png')
        b.close()
finally:
    srv.terminate()
print('\n'.join(errs) or 'no console errors')
