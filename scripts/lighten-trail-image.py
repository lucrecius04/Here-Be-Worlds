# Zesvětlení obrázku k putování bez ztráty hloubky (2026-12-05, stejný postup jako u obrázků světů,
# scripts/lighten-world-image.py): zvedne střední tóny (LAB L ** gama), ale nejtmavší tahy nechá, takže kresba
# drží kontrast a není vyprana; kde se zesvětlí, trochu ubere sytost (aby nezmodrala) a jemně doostří linky.
# Gama se řídí průměrnou světlostí: nejtmavší kresby 0,75, běžné 0,8, světlé skoro nic (0,92), aby se papír nepřesvítil.
# Spouštět vždy na originál z Gemini, ne na už zesvětlený soubor (zesvětlení by se sčítalo).
# Spuštění: python3 scripts/lighten-trail-image.py vstup.jpg výstup.jpg [gama]
# Masky není třeba přepočítat (tahy zůstanou na místě); karta pro sdílení: npm run og -- <slug> putovani.
import sys
import cv2
import numpy as np
from PIL import Image, ImageFilter

lab = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2LAB).astype(float)
L = lab[..., 0] / 255
if len(sys.argv) > 3:
    g = float(sys.argv[3])
else:
    m = L.mean()
    g = float(np.interp(m, [0.5, 0.62, 0.78], [0.75, 0.8, 0.92]))
# tmavé tahy (L pod 0,06) se nezvednou, od 0,32 plné zesvětlení
t = np.clip((L - 0.06) / (0.32 - 0.06), 0, 1)
w = t * t * (3 - 2 * t)
Ln = L + (L ** g - L) * w
out = lab.copy()
out[..., 0] = Ln * 255
f = np.clip(1 - 0.35 * (Ln - L) / np.maximum(1 - L, 1e-3), 0.6, 1)
for c in (1, 2):
    out[..., c] = 128 + (lab[..., c] - 128) * f
rgb = cv2.cvtColor(out.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
im = Image.fromarray(rgb).filter(ImageFilter.UnsharpMask(radius=1.4, percent=40, threshold=2))
im.save(sys.argv[2], quality=86, optimize=True, progressive=True)
print(f'{sys.argv[2]}: gama {g:.2f}')
