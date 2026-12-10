# Přísnější maska pro tmavý motiv u obrázku se světlou lavírkou za kresbou (krev-v-zakladech):
# maska drží tmavé tóny a vyplněný tvar kresby, světlá mlha kolem se ztrácí do noci.
# Spuštění: python3 scripts/ink-mask-strict.py <obrázek.jpg> <maska.png>
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def sm(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
f, out = sys.argv[1], sys.argv[2]
im=Image.open(f).convert('L'); w,h=im.size; a=np.asarray(im,np.float32)/255
def blur(x,r): return np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
# 1) hustota tuše: jen tmavší tóny, světlá lavírka mizí
dens = blur(sm(0.78, 0.35, a), w/45)
# 2) tvar kresby: tmavé tahy, roztažené a s vyplněnými dírami (světlé prsty uvnitř zůstanou)
lines = (a < 0.42)
lines = ndimage.binary_dilation(lines, iterations=max(2, w//120))
solid = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(lines, iterations=w//60)), iterations=w//80)
solid = ndimage.binary_erosion(solid, iterations=max(2, w//120)+3)
solid = blur(solid.astype(np.float32), w/180)
alpha = np.maximum(sm(0.35, 0.8, dens)**1.4, sm(0.2, 0.8, solid))
u=np.linspace(0,1,w)[None,:]; v=np.linspace(0,1,h)[:,None]
alpha *= sm(0,0.12,np.minimum(u,1-u))*sm(0,0.14,np.minimum(v,1-v))
alpha = blur(alpha, w/140)
o=Image.new('LA',(w,h),0); o.putalpha(Image.fromarray((alpha*255).astype(np.uint8),'L')); o.save(out, optimize=True)
