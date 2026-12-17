"""Re-extract native parts to a staging directory. Review before replacing rig6."""
import os,base64,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else folder.parent/'rig-review'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    p=browser.new_page()
    p.goto((folder/'Dinolingo-Studio-V6.html').as_uri())
    p.wait_for_function('ready')
    p.add_script_tag(content='const dinoPoses=legacy.dinoPoses;\n'+(folder/'bake6.js').read_text())
    for name in p.evaluate('ids'):
        data=base64.b64decode(p.evaluate("id=>bake(id,oldImgs[id]).toDataURL().split(',')[1]",name))
        file=out/(name+'.png')
        file.write_bytes(data)
        print(file)
    browser.close()
