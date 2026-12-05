# Podoba obrázku světa pro tmavý motiv (2026-12-05, majitel: v noci nebyl vidět vršek obrázku a kolem svítil lem):
# negativ se zachovaným odstínem. Papír zčerná, tahy a lavírka se rozsvítí jako rytina na noci; na stránce se
# obrázek klade přes noc v režimu screen, takže černá zmizí a okraj se ztratí do tmy bez masky.
# Spuštění: python3 scripts/dark-world-image.py public/svety-obrazky/<id>-<n>.jpg [...]
#   → public/svety-obrazky/<id>-<n>-dark.jpg (potřebuje masku maska/<id>-<n>-light.png ze scripts/ink-masks.py)
import os, sys
import cv2
import numpy as np
from PIL import Image

for f in sys.argv[1:]:
    img = np.asarray(Image.open(f).convert('RGB'))
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(float)
    L = lab[..., 0]
    paper, ink = np.percentile(L, 97), np.percentile(L, 1)
    t = np.clip((paper - L) / (paper - ink), 0, 1)  # 0 papír, 1 nejtmavší tuš
    lab[..., 0] = (t ** 1.35) * 228  # lavírka tlumeněji, tahy jasně
    # u papíru bez barvy: teplý nádech papíru by kolem kresby dělal na noci nachový lem
    for c in (1, 2):
        lab[..., c] = 128 + (lab[..., c] - 128) * np.clip(t * 1.4, 0, 1) ** 1.5
    out = cv2.cvtColor(lab.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB).astype(float)
    # široká maska podle tuše: holý papír daleko od kresby i okraj čtverce jistě do černé
    m = os.path.join(os.path.dirname(f), 'maska', os.path.basename(f).replace('.jpg', '-light.png'))
    if os.path.exists(m):
        # okraj rozpitý dál do noci: maska rozmazaná a se strmějším náběhem, mlha se ztrácí postupně
        from PIL import ImageFilter
        mi = Image.open(m).getchannel('A').filter(ImageFilter.GaussianBlur(img.shape[1] / 45))
        a = (np.asarray(mi, float) / 255) ** 1.7
        out *= a[..., None]
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(f.replace('.jpg', '-dark.jpg'), quality=82, optimize=True, progressive=True)
    print(f.replace('.jpg', '-dark.jpg'))
