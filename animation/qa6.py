from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,base64
os.chdir(Path(__file__).resolve().parent)
out=Path('../QA')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--js-flags=--jitless'])
 p=b.new_page(viewport={'width':1190,'height':860})
 errors=[]
 p.on('pageerror',lambda e:print(e.stack) or errors.append(str(e)))
 p.goto(Path('Dinolingo-Studio-V6.html').resolve().as_uri())
 p.wait_for_function('ready',timeout=5000)
 p.evaluate("trigger('celebration');seek(720)")
 p.locator('#compare').check()
 p.locator('.stage').screenshot(path=str(out/'compare.png'))
 p.locator('#theme').click();p.locator('#source').check()
 p.locator('#pivot').check();p.locator('[data-name=tugo]').click()
 p.locator('.stage').screenshot(path=str(out/'pivots.png'))
 p.locator('#next').click();assert 736<p.evaluate('time')<737
 p.locator('#prev').click();p.locator('#again').click()
 p.set_viewport_size({'width':320,'height':760});assert p.evaluate('document.documentElement.scrollWidth===320')
 p.locator('[data-name=all]').click();p.locator('#source').uncheck();p.locator('#pivot').uncheck()
 p.locator('#face').check()
 for z in ['2','4']:p.locator('#zoom').select_option(z)
 p.locator('#mask').check();assert p.evaluate('options().mask&&options().zoom===7.2')
 p.locator('#mask').uncheck();p.locator('#face').uncheck()
 p.locator('#zoom').select_option('1')
 for speed in ['1','.5','.25']:
  p.locator('footer select').select_option(speed)
  p.evaluate('trigger("happy")');p.wait_for_timeout(440)
  print('speed',speed,p.evaluate('time'))
 p.evaluate('seek(0)')
 assert not errors,errors
 if Path('vision6.js').exists():
  data=p.evaluate(Path('vision6.js').read_text())
  for name,png in data.pop('sheets').items():(out/(name+'.png')).write_bytes(base64.b64decode(png))
  (out/'metrics.json').write_text(json.dumps(data,indent=2))
  print(str(data)[:880])
 assert not errors,errors
