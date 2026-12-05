# Ořízne obrázek světa na samotnou kresbu (2026-12-05): Gemini kreslí do čtverce a kresba leží pokaždé jinde
# (Elder Scrolls začínala až ve čtvrtině výšky, Dark Souls skoro nahoře), takže vedle jádra stál obrázek
# u každého světa jinak vysoko. Kresba = místa o kus tmavší než papír (rozmazaný jas), okraj 3 % strany.
# Spuštění: python3 scripts/trim-world-image.py public/svety-obrazky/<id>-<n>.jpg [...]
# Potom znovu masky a negativ:
#   python3 scripts/ink-masks.py --tight <soubor>   ·   python3 scripts/dark-world-image.py <soubor>
import sys
import numpy as np
from PIL import Image, ImageFilter

for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB')
    a = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(3)), float) / 255
    paper = np.percentile(a, 98)
    dark = a < paper - 0.08
    rows = np.where(dark.mean(1) > 0.02)[0]
    cols = np.where(dark.mean(0) > 0.02)[0]
    w, h = im.size
    pad = round(0.03 * max(w, h))
    box = (max(0, cols.min() - pad), max(0, rows.min() - pad), min(w, cols.max() + 1 + pad), min(h, rows.max() + 1 + pad))
    im.crop(box).save(f, quality=90, optimize=True, progressive=True)
    print(f, box, f'{box[2] - box[0]}×{box[3] - box[1]}')
