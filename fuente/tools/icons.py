"""Genera icon-512.png e icon-192.png (raíz del repo) con el logo de Hierro (src/brand.js).
El símbolo va dentro de la zona segura para iconos adaptables (maskable)."""
import os
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__))
D = os.path.abspath(os.path.join(AQUI, '..', '..')) + '/'
js = open(os.path.join(AQUI, '..', 'src', 'brand.js'), encoding='utf-8').read()
html = """<html><body style="margin:0"><div id="i" style="width:512px;height:512px;position:relative;overflow:hidden;
background:radial-gradient(70% 60% at 30% 20%,#a78bfa 0%,rgba(167,139,250,0) 60%),linear-gradient(135deg,#8b5cf6 0%,#6366f1 55%,#3b82f6 100%)">
<div id="g" style="position:absolute;left:96px;top:96px;width:320px;height:320px;filter:drop-shadow(0 18px 26px rgba(20,16,60,.45))"></div></div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 512, 'height': 512})
    pg.set_content(html); pg.add_script_tag(content=js)
    pg.evaluate("document.getElementById('g').innerHTML = BRAND.glyph(320, '#ffffff')")
    pg.wait_for_timeout(200)
    pg.locator('#i').screenshot(path=D + 'icon-512.png')
    pg2 = b.new_page(viewport={'width': 192, 'height': 192}, device_scale_factor=192 / 512)
    pg2.set_content(html); pg2.add_script_tag(content=js)
    pg2.evaluate("document.getElementById('g').innerHTML = BRAND.glyph(320, '#ffffff')")
    pg2.wait_for_timeout(200)
    pg2.locator('#i').screenshot(path=D + 'icon-192.png')
    b.close()
print('iconos listos')
