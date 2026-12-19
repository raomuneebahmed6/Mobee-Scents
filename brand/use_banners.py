# Puts the collection banners (brand/ai/banners/<name>.png, 1536x1024) on the website. Run from repo root.
from PIL import Image
TOPS = {'luxury': 153, 'oud': 170, 'premium-set': 190, 'classic': 197}   # crop top, so the bottles sit inside the banner
def make(folder):
    for name, top in TOPS.items():
        im = Image.open(f'brand/ai/banners/{name}.png').convert('RGB').crop((0, top, 1536, top + 700))
        im.save(f'{folder}/{name}.webp', 'WEBP', quality=86)
        im.crop((560, 0, 1536, 700)).save(f'{folder}/{name}-m.webp', 'WEBP', quality=86)
if __name__ == '__main__':
    make('frontend/public/img/banners')
