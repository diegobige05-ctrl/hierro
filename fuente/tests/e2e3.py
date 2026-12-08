import subprocess, time, datetime, os, json, sys
from playwright.sync_api import sync_playwright
D = os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
OUT = '/tmp/hierro-shots3'; os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8781', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
errs = []
def full(pg, name, sel='.sheet'):
    h = pg.evaluate(f"(() => {{ const s = document.querySelectorAll('{sel}'); const e = s[s.length-1]; return e ? e.scrollHeight : document.documentElement.scrollHeight; }})()")
    pg.set_viewport_size({'width': 390, 'height': min(h + 10, 6000)}); pg.wait_for_timeout(250)
    pg.screenshot(path=f'{OUT}/{name}.png')
    pg.set_viewport_size({'width': 390, 'height': 844})
def esc(pg, n=4):
    for _ in range(n): pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='es-ES', timezone_id='Europe/Madrid')
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='http://localhost:8781')
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.clock.install(time=datetime.datetime(2026, 12, 7, 17, 0, tzinfo=datetime.timezone.utc))
        pg.goto('http://localhost:8781/index.html'); pg.wait_for_timeout(700)
        pg.click('[data-act=onext]'); pg.wait_for_timeout(400); pg.fill('#obName', 'Diego'); pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=oset][data-v=h]'); pg.wait_for_timeout(800)
        for _ in range(3): pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=oset][data-v="2"]'); pg.wait_for_timeout(800)
        pg.click('[data-act=oset][data-v=hipertrofia]'); pg.wait_for_timeout(800)
        pg.click('[data-act=oset][data-v=garaje]'); pg.wait_for_timeout(800)
        pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        pg.click('[data-act=oset][data-v="4"]'); pg.wait_for_timeout(400); pg.click('[data-act=onext]'); pg.wait_for_timeout(400)
        full(pg, '01_onboarding', 'main')
        pg.click('[data-act=onext]'); pg.wait_for_timeout(900)
        print('hash after onb', pg.evaluate('location.hash'), 'routines', pg.evaluate('Object.keys(Store.data.routines).length'), 'equipo', pg.evaluate('Store.data.profile.equipo.lugar'))
        full(pg, '02_entrenar_vacio', 'main')
        # CSV para tener historial
        pg.evaluate("location.hash='#datos'"); pg.wait_for_timeout(300); pg.click('main [data-act=csv]')
        pg.locator('#gCsv').set_input_files(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hevy_sample.csv')); pg.wait_for_timeout(600)
        pg.click('.sheet [data-act=impgo]'); pg.wait_for_timeout(600); esc(pg)
        pg.click('[data-tab=inicio]'); pg.wait_for_timeout(500); full(pg, '03_inicio', 'main')
        pg.click('[data-tab=entrenar]'); pg.wait_for_timeout(500); full(pg, '04_entrenar', 'main')
        # empezar rutina de hoy (lunes)
        pg.locator('[data-act=rstart]').first.click(); pg.wait_for_timeout(600)
        print('live sheet', pg.locator('.lsheet').count(), 'exs', pg.locator('.lsheet .lx').count())
        pg.screenshot(path=OUT + '/05_live_start.png')
        # marcar dos series con valores sugeridos
        pg.locator('.lsheet .lc').nth(0).click(); pg.wait_for_timeout(300)
        pg.locator('.lsheet .ls input[data-lf$=".w"]').nth(1).fill('62.5'); pg.locator('.lsheet .ls input[data-lf$=".r"]').nth(1).fill('8')
        pg.locator('.lsheet .lc').nth(1).click(); pg.wait_for_timeout(400)
        print('rest bar', pg.locator('#restb').count(), pg.locator('#restb .rbt').text_content())
        pg.screenshot(path=OUT + '/06_live_rest.png')
        # calentamiento
        pg.locator('.lsheet [data-act=lwarm]').first.click(); pg.wait_for_timeout(300)
        print('warmup sets', pg.locator('.lsheet .lx').first.locator('.ls.wu').count())
        # añadir ejercicio con guía
        pg.locator('.lsheet [data-act=ladd]').click(); pg.wait_for_timeout(400)
        pg.fill('#pkq', 'curl martillo'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + '/07_picker.png')
        pg.locator('.sheet .pk').first.click(); pg.wait_for_timeout(500)
        full(pg, '08_guia')
        pg.click('.sheet [data-act=gadd]'); pg.wait_for_timeout(500)
        print('sheets after add', pg.evaluate('document.querySelectorAll(".sheet").length'), 'exs', pg.locator('.lsheet .lx').count())
        # menú del ejercicio y cambiar descanso
        pg.locator('.lsheet [data-act=lrest]').first.click(); pg.wait_for_timeout(200)
        full(pg, '09_live_full')
        # minimizar y volver
        pg.click('.lsheet .sh [data-act=back]'); pg.wait_for_timeout(500)
        print('banner live', pg.locator('.livec').count(), 'body.live', pg.evaluate("document.body.classList.contains('live')"))
        pg.screenshot(path=OUT + '/10_minimizado.png')
        # recargar: debe reabrir el entreno
        pg.reload(); pg.wait_for_timeout(1200)
        print('after reload live sheet', pg.locator('.lsheet').count(), 'done sets', pg.locator('.lsheet .ls.ok').count())
        pg.locator('.lsheet [data-act=lfinish]').first.click(); pg.wait_for_timeout(1800)
        print('rankup', pg.locator('.rankup').count(), 'live meta', pg.evaluate("Store.data.meta.live"), 'src app', pg.evaluate("Object.values(Store.data.workouts).filter(w=>w.src==='app').length"))
        pg.screenshot(path=OUT + '/11_fin.png')
        if pg.locator('.rankup').count(): pg.click('[data-act=closeov]'); pg.wait_for_timeout(200)
        full(pg, '12_sesion')
        # compartir (fallback imagen)
        pg.locator('.sheet [data-act=sharew]').click(); pg.wait_for_timeout(1500)
        pg.screenshot(path=OUT + '/13_share.png'); esc(pg)
        # material
        pg.evaluate("location.hash='#material'"); pg.wait_for_timeout(400); full(pg, '14_material', 'main')
        pg.locator('[data-act=eqt][data-id=polea]').click(); pg.wait_for_timeout(300)
        print('material lugar', pg.evaluate('Store.data.profile.equipo.lugar'), 'polea', 'polea' in pg.evaluate('Store.data.profile.equipo.items'))
        # editor de rutina
        pg.click('[data-tab=entrenar]'); pg.wait_for_timeout(400)
        pg.locator('[data-act=redit]').first.click(); pg.wait_for_timeout(400); full(pg, '15_rutina_editor')
        pg.locator('.sheet [data-act=rdow][data-i="6"]').click(); pg.locator('.sheet [data-act=rmove][data-d="1"]').first.click(); pg.wait_for_timeout(200)
        pg.locator('.sheet [data-act=rsave]').click(); pg.wait_for_timeout(400)
        # generador de plan
        pg.locator('main [data-act=plan]').first.click(); pg.wait_for_timeout(400)
        pg.locator('.sheet [data-act=pl][data-k=split][data-v=ppl]').click(); pg.locator('.sheet [data-act=pl][data-k=days][data-v="6"]').click(); pg.wait_for_timeout(300)
        full(pg, '16_plan')
        pg.locator('.sheet [data-act=plsave]').click(); pg.wait_for_timeout(500)
        print('routines after plan', pg.evaluate('Object.values(Store.data.routines).map(r=>r.n+":"+r.dias.join(","))'))
        # herramientas
        pg.locator('main [data-act=tools][data-v=discos]').click(); pg.wait_for_timeout(300); pg.fill('#tlw', '102.5'); pg.wait_for_timeout(200); full(pg, '17_discos')
        pg.locator('.sheet [data-act=seg][data-v=calent]').click(); pg.wait_for_timeout(200); pg.fill('#tlw', '100'); pg.wait_for_timeout(200); full(pg, '18_calent')
        pg.locator('.sheet [data-act=seg][data-v=rm]').click(); pg.wait_for_timeout(200); pg.fill('#tlw', '80'); pg.fill('#tlr', '6'); pg.wait_for_timeout(200); full(pg, '19_1rm'); esc(pg)
        # rangos y recuperación
        pg.click('[data-tab=fuerza]'); pg.wait_for_timeout(400); pg.screenshot(path=OUT + '/20_rangos.png')
        pg.locator('[data-act=go][data-go=musculos]').click(); pg.wait_for_timeout(300); pg.locator('[data-act=seg][data-v=recup]').click(); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/21_recup.png')
        pg.click('[data-tab=perfil]'); pg.wait_for_timeout(400); full(pg, '22_perfil', 'main')
        pg.evaluate("location.hash='#logros'"); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/23_logros.png')
        # biblioteca
        pg.click('[data-tab=perfil]'); pg.wait_for_timeout(300); pg.locator('main [data-act=lib]').click(); pg.wait_for_timeout(400)
        pg.locator('.sheet [data-act=pkg][data-v=piernas]').click(); pg.wait_for_timeout(300); pg.screenshot(path=OUT + '/24_biblioteca.png')
        pg.fill('#pkq', 'Mi ejercicio raro'); pg.wait_for_timeout(250); pg.locator('.sheet [data-act=pknew]').click(); pg.wait_for_timeout(500)
        print('custom editor open', pg.locator('#xdesc').count()); esc(pg)
        # anchura
        for v in ['inicio', 'entrenar', 'fuerza', 'musculos', 'perfil', 'material', 'entrenos', 'cuerpo', 'logros', 'datos']:
            pg.set_viewport_size({'width': 360, 'height': 760}); pg.evaluate(f"location.hash='#{v}'"); pg.wait_for_timeout(350)
            w = pg.evaluate('document.documentElement.scrollWidth')
            if w > 360: print('OVERFLOW', v, w)
        pg.evaluate("location.hash='#entrenar'"); pg.wait_for_timeout(300); pg.locator('[data-act=rstart]').first.click(); pg.wait_for_timeout(500)
        print('live@360 overflow', pg.evaluate("(() => { const s = document.querySelector('.lsheet'); return s.scrollWidth > s.clientWidth; })()"))
        pg.screenshot(path=OUT + '/25_live360.png')
        b.close()
finally:
    srv.terminate()
print('\n'.join(errs) or 'no console errors')
