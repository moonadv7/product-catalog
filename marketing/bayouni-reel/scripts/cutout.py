#!/usr/bin/env python3
"""Clean cutouts from the store's own photos with a segmentation model (rembg), trimmed to the object."""
import sys
import numpy as np
from PIL import Image
from rembg import new_session, remove
model = sys.argv[1]
s = new_session(model)
for src, name in [('raw/1_mixer.jpg', 'mixer'), ('raw/4_toilet_b.png', 'toilet'), ('raw/4_toilet.webp', 'toilet2'), ('raw/2_shower.webp', 'shower')]:
    im = Image.open(src).convert('RGB')
    out = remove(im, session=s, post_process_mask=True)
    a = np.array(out)
    ys, xs = np.where(a[..., 3] > 8)
    out = out.crop((xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5))
    out.save(f'raw/cut/{name}_{model}.png'); print(name, model, out.size)
