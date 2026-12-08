import subprocess, time, datetime, os, json
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
OUT = '/tmp/hierro-shots2'; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8780', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs = []
PASTE = """#HIERRO
2026-12-07 18:30 · Push · 62 min
Press de banca (barra): 20x10 C, 70x8 @8, 70x7 @9, 67.5x8
Press inclinado (mancuernas): 26x10, 26x9
Extensión de tríceps con cuerda: 30x12, 30x11
Dominadas: PCx9, +5x6
Nota: pegado desde Claude"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid')
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='http://localhost:8780')
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.clock.install(time=datetime.datetime(2026, 12, 7, 14, 0, tzinfo=datetime.timezone.utc))
        pg.goto('http://localhost:8780/index.html'); pg.wait_for_timeout(700)
        pg.screenshot(path=OUT + '/01_onboarding.png', full_page=True)
        pg.fill('#oN', 'Diego'); pg.fill('#oE', '21'); pg.fill('#oP', '73'); pg.fill('#oA', '182'); pg.select_option('#oT', '2')
        pg.click('form[data-form=onb] button.pri'); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + '/02_empty.png', full_page=True)
        # CSV
        pg.click('[data-act=csv] >> nth=0')
        pg.locator('#gCsv').set_input_files(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hevy_sample.csv')); pg.wait_for_timeout(600)
        pg.locator('.sheet').last.screenshot(path=OUT + '/03_import.png')
        pg.click('.sheet [data-act=impgo]'); pg.wait_for_timeout(500)
        print('rankup after first import (should be 0):', pg.locator('.rankup').count())
        for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        pg.wait_for_timeout(400)
        pg.screenshot(path=OUT + '/04_inicio.png', full_page=True)
        for t in ['entrenos', 'fuerza', 'musculos', 'cuerpo']:
            pg.click(f'[data-tab={t}]'); pg.wait_for_timeout(450); pg.screenshot(path=f'{OUT}/05_{t}.png', full_page=True)
        pg.evaluate("location.hash='#logros'"); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/06_logros.png', full_page=True)
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/07_datos.png', full_page=True)
        # Pegar
        pg.click('#btnAdd'); pg.wait_for_timeout(250); pg.click('.sheet [data-act=paste]'); pg.wait_for_timeout(300)
        pg.evaluate("t => navigator.clipboard.writeText(t)", PASTE)
        pg.click('.sheet [data-act=pclip]'); pg.wait_for_timeout(700)
        sh = pg.locator('.sheet').last
        h = pg.evaluate("document.querySelectorAll('.sheet')[document.querySelectorAll('.sheet').length-1].scrollHeight")
        pg.set_viewport_size({'width': 390, 'height': min(h + 10, 4000)}); pg.wait_for_timeout(200)
        pg.screenshot(path=OUT + '/08_paste.png')
        pg.set_viewport_size({'width': 390, 'height': 844})
        pg.click('.sheet [data-act=psave]'); pg.wait_for_timeout(1700)
        print('rankup after paste:', pg.locator('.rankup').count())
        pg.screenshot(path=OUT + '/09_rankup.png')
        for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        # Exercise sheet
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(300)
        pg.locator('.row[data-act=x]').first.click(); pg.wait_for_timeout(500)
        h = pg.evaluate("document.querySelectorAll('.sheet')[document.querySelectorAll('.sheet').length-1].scrollHeight")
        pg.set_viewport_size({'width': 390, 'height': min(h + 10, 9000)}); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + '/10_ejercicio.png')
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.keyboard.press('Escape')
        # muscle sheet
        pg.click('[data-tab=musculos]'); pg.wait_for_timeout(300); pg.locator('button.mus').first.click(); pg.wait_for_timeout(400)
        pg.locator('.sheet').last.screenshot(path=OUT + '/11_musculo.png'); pg.keyboard.press('Escape')
        # backup copy & restore
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300)
        pg.click('[data-act=backup]'); pg.wait_for_timeout(300); pg.click('.sheet [data-act=bkcopy]'); pg.wait_for_timeout(400)
        bk = pg.evaluate("navigator.clipboard.readText()")
        j = json.loads(bk); print('backup workouts', len(j['workouts']), 'profile', j['profile']['nombre'])
        open('/tmp/hierro-backup.json', 'w').write(bk)
        pg.keyboard.press('Escape')
        # photo
        pg.click('[data-tab=cuerpo]'); pg.wait_for_timeout(300)
        pg.click('[data-act=photo]'); pg.locator('#gPhoto').set_input_files(D+'icon-512.png'); pg.wait_for_timeout(1200)
        print('photos', pg.evaluate("Object.keys(Store.data.photos).length"), 'img src set', pg.evaluate("[...document.querySelectorAll('img[data-ph]')].filter(i=>i.src.startsWith('data:')).length"))
        # weight
        pg.fill('#bwk', '73.6'); pg.click('form[data-form=bw] button'); pg.wait_for_timeout(300)
        # persistence
        pg.reload(); pg.wait_for_timeout(800)
        print('after reload workouts', pg.evaluate("Object.keys(Store.data.workouts).length"), 'bw', pg.evaluate("Object.keys(Store.data.bodyweight).length"), 'nombre', pg.evaluate("Store.data.profile.nombre"))
        # wipe all & restore from file on onboarding
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300)
        pg.click('details.danger summary'); pg.wait_for_timeout(200)
        pg.locator('[data-act=wipeall]').click(); pg.wait_for_timeout(200); pg.locator('[data-act=wipeall]').click(); pg.wait_for_timeout(1200)
        print('after wipe profile', pg.evaluate("Store.data.profile"))
        pg.click('[data-act=restore]'); pg.locator('#gJson').set_input_files('/tmp/hierro-backup.json'); pg.wait_for_timeout(500)
        pg.click('.sheet [data-act=rsgo]'); pg.wait_for_timeout(600)
        print('restored workouts', pg.evaluate("Object.keys(Store.data.workouts).length"), 'nombre', pg.evaluate("Store.data.profile && Store.data.profile.nombre"))
        pg.set_viewport_size({'width': 360, 'height': 760}); pg.click('[data-tab=inicio]'); pg.wait_for_timeout(500)
        print('scrollWidth@360', pg.evaluate('document.documentElement.scrollWidth'))
        pg.screenshot(path=OUT + '/12_inicio360.png')
        b.close()
finally:
    srv.terminate()
print('\n'.join(errs) or 'no console errors')
