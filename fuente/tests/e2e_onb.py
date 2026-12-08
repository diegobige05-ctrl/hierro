import subprocess, time, datetime, os
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
OUT = '/tmp/hierro-shots_onb'; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8782', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid', has_touch=True)
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.clock.install(time=datetime.datetime(2026, 12, 7, 17, 0, tzinfo=datetime.timezone.utc))
        pg.goto('http://localhost:8782/index.html'); pg.wait_for_timeout(1300)
        n = 0
        def shot(name, full=False):
            global n; n += 1; pg.wait_for_timeout(750)
            if full:
                h = pg.evaluate('document.documentElement.scrollHeight'); pg.set_viewport_size({'width': 390, 'height': min(h, 3000)}); pg.wait_for_timeout(200)
            pg.screenshot(path=f'{OUT}/{n:02d}_{name}.png')
            if full: pg.set_viewport_size({'width': 390, 'height': 844})
        shot('hola')
        pg.click('[data-act=onext]'); shot('nombre')
        pg.click('[data-act=onext]'); pg.wait_for_timeout(300); print('step sin nombre', pg.evaluate('V && 0') if False else pg.locator('.ob-nombre').count())
        pg.fill('#obName', 'Diego'); pg.keyboard.press('Enter'); shot('sexo')
        pg.click('[data-act=oset][data-v=h]'); pg.wait_for_timeout(700); shot('edad')
        pg.click('[data-act=owh][data-d="-1"]'); pg.click('[data-act=owh][data-d="-1"]'); pg.click('[data-act=owh][data-d="-1"]'); pg.click('[data-act=owh][data-d="-1"]'); pg.wait_for_timeout(300)
        print('edad', pg.locator('.whi.on').text_content())
        pg.click('[data-act=onext]'); shot('peso')
        pg.evaluate("document.querySelector('.wh').scrollTop = (73-35)/0.5*52"); pg.wait_for_timeout(400)
        print('peso', pg.locator('.whi.on').text_content())
        pg.click('[data-act=onext]'); shot('altura')
        pg.evaluate("document.querySelector('.wh').scrollTop = (182-130)*52"); pg.wait_for_timeout(400)
        pg.click('[data-act=onext]'); shot('tiempo')
        pg.click('[data-act=oset][data-v="2"]'); pg.wait_for_timeout(700); shot('objetivo')
        pg.click('[data-act=oset][data-v=hipertrofia]'); pg.wait_for_timeout(700); shot('lugar')
        pg.click('[data-act=oset][data-v=garaje]'); pg.wait_for_timeout(700); shot('material', True)
        pg.click('[data-act=otg][data-id=polea]'); pg.click('[data-act=otg][data-id=paralelas]'); pg.wait_for_timeout(200)
        print('count', pg.locator('#obcnt').text_content())
        pg.click('[data-act=onext]'); shot('dias')
        pg.click('[data-act=oset][data-v="4"]'); pg.wait_for_timeout(400); shot('dias4')
        pg.click('[data-act=onext]'); shot('listo', True)
        pg.click('[data-act=oprev]'); pg.wait_for_timeout(500); pg.click('[data-act=onext]'); pg.wait_for_timeout(500)
        pg.click('[data-act=onext]'); pg.wait_for_timeout(500); shot('confeti')
        print('hash', pg.evaluate('location.hash'), 'prof', pg.evaluate("JSON.stringify([Store.data.profile.edad, Store.data.profile.altura, Store.data.profile.equipo.lugar, Store.data.profile.equipo.items.length, Object.values(Store.data.bodyweight)[0].kg])"), 'rutinas', pg.evaluate('Object.keys(Store.data.routines).length'))
        pg.evaluate("location.hash='#material'"); pg.wait_for_timeout(600); shot('material_perfil', True)
        pg.set_viewport_size({'width': 360, 'height': 740}); pg.evaluate("localStorage.clear(); location.reload()"); pg.wait_for_timeout(1200)
        for i in range(12):
            w = pg.evaluate('document.documentElement.scrollWidth')
            if w > 360: print('OVERFLOW step', i, w)
            if pg.locator('#obName').count(): pg.fill('#obName', 'Ana')
            if pg.locator('.ob-listo').count(): break
            pg.click('[data-act=onext]'); pg.wait_for_timeout(450)
        b.close()
finally:
    srv.terminate()
print('\n'.join(errs) or 'no console errors')
