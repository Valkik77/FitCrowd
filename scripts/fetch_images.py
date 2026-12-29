"""Download the exercise demo photos used by FitCrowd from free-exercise-db into app/img/.

The photos are NOT included in this repository: free-exercise-db states their copyright is unclear
("Do not assume they are public domain", https://github.com/yuhonas/free-exercise-db/issues/13).
Run this only for personal, local use. The app works without them (thumbnails show a number instead).
"""
import json, os, re, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(ROOT, 'app', 'index.html'), encoding='utf-8').read()
core = json.loads(re.search(r'const CORE=(\[.*?\]);\n', html, re.S).group(1))
out = os.path.join(ROOT, 'app', 'img'); os.makedirs(out, exist_ok=True)
BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
n = 0
for e in core:
    for path in e.get('img', []):
        m = re.match(r'img/(.+)_(\d)\.jpg$', path)
        dst = os.path.join(ROOT, 'app', path)
        if not m or os.path.exists(dst): continue
        urllib.request.urlretrieve(f'{BASE}{m.group(1)}/{m.group(2)}.jpg', dst); n += 1
print(f'downloaded {n} images into app/img/')
