import subprocess, time
from playwright.sync_api import sync_playwright
import os
D=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
srv = subprocess.Popen(['python3','-m','http.server','8771','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':600,'height':600})
    pg.goto('http://localhost:8771/index.html'); pg.wait_for_timeout(600)
    svg = pg.evaluate("UI.medal(GYM.rankAt(8), 330, {num:false})")
    for size, name in [(512,'icon-512.png'),(192,'icon-192.png')]:
      html = f"""<html><body style="margin:0;background:transparent"><div id="i" style="width:512px;height:512px;display:flex;align-items:center;justify-content:center;background:radial-gradient(60% 60% at 50% 40%,#3a2a10 0%,#14110c 55%,#08090b 100%)">{svg}</div></body></html>"""
      pg.set_content(html); pg.wait_for_timeout(300)
      pg.evaluate("document.querySelectorAll('.sweep,.spk').forEach(e=>e.remove())")
      if size == 512: pg.locator('#i').screenshot(path=D+name)
      else:
        pg.set_viewport_size({'width':600,'height':600}); pg.evaluate("document.body.style.zoom=192/512"); pg.wait_for_timeout(200)
        pg.locator('#i').screenshot(path=D+name)
    b.close()
finally: srv.terminate()
