# Tmavá maska jako souvislá skvrna mlhy (krev-v-zakladech): maska z ink-masks.py --tight
# měla u tohoto obrázku nepravidelný tvar s výkusem nahoře (uřízla sochu) a světlý okraj.
# Tady se tvar kresby a původní masky uzavře velkým kruhem do jedné skvrny s měkkým okrajem,
# stejně jako mlha kolem ostatních vinět; světlá mlha uvnitř dostane jen část alfy.
# Spuštění: python3 scripts/ink-masks.py --tight <obrázek.jpg> && python3 scripts/ink-mask-strict.py <obrázek.jpg>
import sys, os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def sm(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
f = sys.argv[1]
mask = os.path.join(os.path.dirname(f), 'maska', os.path.basename(f).replace('.jpg', '.png'))
im = Image.open(f).convert('L'); w, h = im.size; a = np.asarray(im, np.float32) / 255
old = np.asarray(Image.open(mask).split()[-1], np.float32) / 255
lines = ndimage.binary_dilation(a < 0.42, iterations=4)
solid = ndimage.binary_fill_holes(ndimage.binary_closing(lines, iterations=w // 60))
base = (old > 0.5) | solid
q = 4; small = base[::q, ::q]
r = int(small.shape[1] * 0.16); yy, xx = np.ogrid[-r:r + 1, -r:r + 1]; disk = xx * xx + yy * yy <= r * r
small = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(small, r), structure=disk)[r:-r, r:-r])
blob = np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), np.float32) / 255
blob = ndimage.binary_erosion(blob > 0.5, iterations=w // 40).astype(np.float32)
blob = np.asarray(Image.fromarray((blob * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 22)), np.float32) / 255
alpha = sm(0.05, 0.95, blob)
u = np.linspace(0, 1, w)[None, :]; v = np.linspace(0, 1, h)[:, None]
alpha *= sm(0, 0.1, np.minimum(u, 1 - u)) * sm(0, 0.1, np.minimum(v, 1 - v))
# světlá mlha (u krev-v-zakladech hlavně nahoře) se v noci jen naznačí: alfa podle sytosti tuše,
# holý papír má 15 %, takže nesvítí jako bílý mrak; tvar kresby zůstává plný
def blur(x, r):
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
dens = 0.15 + 0.85 * sm(0.95, 0.55, blur(a, w / 30))
shape = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_dilation(a < 0.42, iterations=3), iterations=w // 60)), iterations=w // 80)
alpha = alpha * np.maximum(dens, blur(shape.astype(np.float32), w / 90))
o = Image.new('LA', (w, h), 0); o.putalpha(Image.fromarray((alpha * 255).astype(np.uint8), 'L'))
o.save(mask, optimize=True)
