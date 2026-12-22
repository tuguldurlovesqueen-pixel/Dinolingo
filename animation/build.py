"""Refresh the embedded runtime and offline preview. Use --check for CI."""
import argparse
import base64
import hashlib
from pathlib import Path
import re

src = Path(__file__).resolve().parent
site = src.parent
index = site / 'index.html'
worker = (site / 'sw.js').read_text()
engine = (src / 'engine6.js').read_text()
live = (src / 'live6.js').read_text()
page = index.read_text()
start = page.index('// Registered atlas.')
end = page.index('function QuizPrompt', start)


def inline(match):
    url = match[1]
    name, _, query = url.partition('?')
    path = site / name
    data = path.read_bytes()
    if name.startswith('./assets/rig6/'):
        expected = 'v=' + hashlib.sha256(data).hexdigest()[:12]
        if query != expected or f'"{url[2:]}"' not in worker:
            raise ValueError(f'Check engine and service worker versions for {name}: {expected}')
    return f'src:"data:image/{path.suffix[1:]};base64,{base64.b64encode(data).decode()}"'


def preview(script):
    return re.sub(r'src:"(\./assets/[^"]+)"', inline, script)


studio = (src / 'viewer6.html').read_text().replace(
    'BASELINE_CODE', preview((src / 'baseline5.js').read_text())
).replace('STAGE_CODE', preview(engine))
outputs = {index: page[:start] + engine + live + page[end:],
           src / 'Dinolingo-Studio-V6.html': studio}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
for path, text in outputs.items():
    if path.exists() and path.read_bytes() == text.encode():
        continue
    if args.check:
        raise SystemExit(f'Stale runtime: {path.name}')
    path.write_bytes(text.encode())
