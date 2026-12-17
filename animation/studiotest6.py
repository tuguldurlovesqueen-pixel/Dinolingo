from playwright.sync_api import sync_playwright
import pathlib,os
os.chdir(pathlib.Path(__file__).resolve().parent)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--js-flags=--jitless'])
 p=b.new_page(viewport={'width':1008,'height':800})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 url=pathlib.Path('../Dinolingo-main/index.html').resolve().as_uri()+'#/lesson/s1-u1-l1'
 p.route('http://local/**',lambda r:r.fulfill(path='../Dinolingo-main/'+r.request.url.split('/')[-1].split('?')[0]) if 'assets/' not in r.request.url else r.fulfill(path='../Dinolingo-main/assets/'+r.request.url.split('assets/')[-1])); p.goto('http://local/index.html#/lesson/s1-u1-l1',wait_until='domcontentloaded')
 p.locator('#guest').click(timeout=3000)
 p.wait_for_timeout(600)
 print(p.locator("body").inner_text()[:240])
 if p.locator(".lesson-intro").count():p.locator(".lesson-intro button").last.click()
 p.set_default_timeout(2200)
 for width,theme in [(390,"dark"),(1280,"light"),(320,"dark")]:
  p.set_viewport_size({"width":width,"height":800})
  p.evaluate("t=>document.documentElement.dataset.theme=t",theme)
  p.wait_for_timeout(180)
  print(width,p.locator('.quiz-actor').bounding_box(),p.evaluate("document.documentElement.scrollWidth"))
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 actor=p.locator('canvas.quiz-actor')
 print(actor.get_attribute('data-clip'))
 p.emulate_media(reduced_motion='reduce')
 p.wait_for_timeout(150);frozen=actor.evaluate('c=>c.toDataURL()');p.wait_for_timeout(420)
 assert actor.evaluate('c=>c.toDataURL()')==frozen
 p.emulate_media(reduced_motion='no-preference')
 p.wait_for_selector('canvas.quiz-actor')
 p.wait_for_selector('canvas[data-clip=idle]',timeout=4200)
 opts=p.locator('.ex .opt')
 before=actor.evaluate("c=>c.toDataURL()")
 for i in range(10):
  opts.nth(i%opts.count()).click()
  p.wait_for_timeout(85)
  assert actor.get_attribute('data-clip')in ("focus","idle")
 assert actor.evaluate("c=>c.toDataURL()")!=before
 print('10 taps idle, eyes changed')
 p.locator('.ex .opt').filter(has_text='Нотолгоонд тулгуурлан').first.click()
 p.wait_for_timeout(90);print(actor.get_attribute('data-clip'))
 p.locator('.lessonfoot button').last.click()
 p.wait_for_timeout(320)
 assert actor.get_attribute('data-clip')=='happy'
 p.locator('.lessonfoot button').last.click()
 p.wait_for_timeout(220)
 assert actor.get_attribute('data-clip')=='talking'
 p.wait_for_selector('canvas[data-clip=thinking]',timeout=13000)
 print('think OK')
 p.wait_for_selector('canvas[data-clip=idle]',timeout=5100)
 p.wait_for_selector('canvas[data-clip=thinking]',timeout=21000)
 print('wait OK')
 p.goto('http://local/index.html#/lesson/heart-practice')
 p.wait_for_timeout(450)
 print('refill',actor.get_attribute('data-clip'))

 assert not errors,errors
