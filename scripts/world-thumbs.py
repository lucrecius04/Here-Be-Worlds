"""Náhledy obrázků světů pro katalog atlasu (/atlas/, 2026-12-10).

Z vybraného obrázku světa (public/svety-obrazky/<id>-1.jpg) a jeho masek podle tuše
(maska/<id>-1.png, maska/<id>-1-light.png) udělá menší kopie do public/svety-obrazky/nahled/:
<id>.jpg (nejdelší strana 520 px) a maska/<id>.png, maska/<id>-light.png v polovičním rozměru (maska má měkké okraje, víc nepotřebuje).
Spustit po přidání nebo výměně obrázku světa:  python3 scripts/world-thumbs.py
"""
import glob
import os
import re

from PIL import Image

SRC = 'public/svety-obrazky'
OUT = f'{SRC}/nahled'
LONG = 520

os.makedirs(f'{OUT}/maska', exist_ok=True)
for path in sorted(glob.glob(f'{SRC}/*-1.jpg')):
    wid = re.sub(r'-1\.jpg$', '', os.path.basename(path))
    im = Image.open(path).convert('RGB')
    scale = LONG / max(im.size)
    size = (round(im.width * scale), round(im.height * scale)) if scale < 1 else im.size
    im.resize(size, Image.LANCZOS).save(f'{OUT}/{wid}.jpg', quality=80, progressive=True, optimize=True)
    for suffix in ('', '-light'):
        mask = f'{SRC}/maska/{wid}-1{suffix}.png'
        if os.path.exists(mask):
            Image.open(mask).resize((size[0] // 2, size[1] // 2), Image.LANCZOS).save(f'{OUT}/maska/{wid}{suffix}.png', optimize=True)
    print(wid, size)
