"""Run with Python 3.10+ to refresh the embedded runtime and offline preview."""
from pathlib import Path
import re,base64
src=Path(__file__).resolve().parent
site=src.parent/'Dinolingo-main'
s=(site/'index.html').read_text()
e=(src/'engine6.js').read_text()
start=s.index('// Registered atlas.')
end=s.index('function QuizPrompt',start)
(site/'index.html').write_text(s[:start]+e+(src/'live6.js').read_text()+s[end:])

base=(src/'baseline5.js').read_text()
for f in re.findall(r'src:"(.*?)"',base):
 base=base.replace(f,'data:image/'+f.split('.')[-1]+';base64,'+base64.b64encode((site/f).read_bytes()).decode())
for f in re.findall(r'src:"(.*?)"',e):
 e=e.replace(f,'data:image/'+f.split('.')[-1]+';base64,'+base64.b64encode((site/f).read_bytes()).decode())
(src/'Dinolingo-Studio-V6.html').write_text((src/'viewer6.html').read_text().replace('BASELINE_CODE',base).replace('STAGE_CODE',e))
