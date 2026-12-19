# Puts the ChatGPT product photos (brand/ai/photos/<id>.png) on the website. Run from repo root.
import glob, os
from PIL import Image
for f in sorted(glob.glob('brand/ai/photos/*.png')):
    pid = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f).convert('RGB')
    for folder, size in (('photo', (1000, 1250)), ('card', (800, 1000))):
        im.resize(size, Image.LANCZOS).save(f'frontend/public/img/{folder}/{pid}.webp', 'WEBP', quality=86)
    print(pid)
