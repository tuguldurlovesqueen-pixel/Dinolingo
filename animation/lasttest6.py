from playwright.sync_api import sync_playwright
import pathlib,os
os.chdir(pathlib.Path(__file__).resolve().parent)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--js-flags=--jitless'])
 p=b.new_page(viewport={'width':1008,'height':800})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**/*',lambda r:r.abort())
 url=pathlib.Path('../index.html').resolve().as_uri()+'#/lesson/test-u1-l1'
 def route(r):
  path=pathlib.Path('..')/r.request.url[13:].split('?')[0]
  if path.name=='index.html':
   r.fulfill(content_type='text/html',body=path.read_text().replace('lesson?[...lesson.questionIds]:[]','lesson?lesson.questionIds.slice(0,1):[]'))
  else:r.fulfill(path=path)
 p.route('http://local/**',route)
 p.set_default_timeout(3000)
 p.goto('http://local/index.html#/lesson/test-u1-l1',wait_until='domcontentloaded')
 p.locator('#guest').click()
 p.locator('.ex .opt').nth(2).first.click()
 p.locator('.lessonfoot button').last.click()
 p.wait_for_selector('canvas[data-clip=celebration]')
 p.locator('.lessonfoot button').last.click()
 p.wait_for_selector('.party canvas[data-clip=celebration]')
 p.wait_for_timeout(760)
 p.screenshot(path='../../party6.png')
 print("completion OK")

 assert not errors,errors
