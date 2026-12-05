# Obrázek světa do hlavičky stránky světa (docs/obrazky-putovani.md → Obrázky světů, 2026-12-05):
# zesvětlí střední tóny o stupeň (LAB L ** 0.8) a přitom nechá nejtmavší tahy, aby kresba nebyla vyprana,
# zmenší na čtverec 800 px a jemně doostří linky.
# Spuštění: python3 scripts/lighten-world-image.py vstup.jpg public/svety-obrazky/<id>-<n>.jpg
# Potom masky: python3 scripts/ink-masks.py --tight public/svety-obrazky/<id>-<n>.jpg
import sys
import cv2
import numpy as np
from PIL import Image, ImageFilter

lab = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2LAB).astype(float)
L = lab[..., 0] / 255
t = np.clip((L - 0.06) / (0.32 - 0.06), 0, 1)
w = t * t * (3 - 2 * t)  # tmavé tahy (L pod 0,06) se nezvednou, od 0,32 plné zesvětlení
Ln = L + (L ** 0.8 - L) * w
out = lab.copy()
out[..., 0] = Ln * 255
# kde se zesvětlí, trochu ubrat sytost, aby obrázek nezmodral
f = np.clip(1 - 0.35 * (Ln - L) / np.maximum(1 - L, 1e-3), 0.6, 1)
for c in (1, 2):
    out[..., c] = 128 + (lab[..., c] - 128) * f
rgb = cv2.cvtColor(out.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
im = Image.fromarray(rgb).resize((800, 800), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=2))
im.save(sys.argv[2], quality=82, optimize=True, progressive=True)
