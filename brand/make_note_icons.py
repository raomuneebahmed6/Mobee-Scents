# Cuts the two ingredient sheets (5x5 each) into round-bubble photos. Run from repo root.
from PIL import Image, ImageChops
NAMES = [
 'lemon bergamot mandarin grapefruit pineapple green-apple red-apple blackcurrant raspberry pear mint rosemary basil thyme clary-sage coriander lavender violet iris geranium rose jasmine gardenia freesia lily-of-the-valley'.split(),
 'tuberose ylang-ylang orange-blossom saffron cardamom cinnamon nutmeg star-anise pepper vanilla tonka brown-sugar coffee tobacco leather oud sandalwood cedarwood vetiver patchouli oakmoss amber musk incense marine'.split()]

def cuts(ink, length, n=5):
    # boundaries at the emptiest line near each nominal fifth
    out = [0]
    for i in range(1, n):
        mid = length * i // n
        out.append(min(range(mid - 45, mid + 46), key=lambda k: (ink[k], abs(k - mid))))
    return out + [length]

for s, names in enumerate(NAMES, 1):
    im = Image.open(f'brand/ai/mobee-ing-{s}.jpg').convert('RGB')
    W, H = im.size
    diff = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 14 else 0)
    px = diff.load()
    ys = cuts([sum(px[x, y] > 0 for x in range(0, W, 2)) for y in range(H)], H)
    for r in range(5):
        band = diff.crop((0, ys[r], W, ys[r+1])).load()
        xs = cuts([sum(band[x, y] > 0 for y in range(0, ys[r+1]-ys[r], 2)) for x in range(W)], W)
        for c in range(5):
            box = (xs[c], ys[r], xs[c+1], ys[r+1])
            bb = diff.crop(box).getbbox()
            item = im.crop(box).crop(bb)
            side = int(max(item.size) * 1.04)
            sq = Image.new('RGB', (side, side), 'white')
            sq.paste(item, ((side-item.width)//2, (side-item.height)//2))
            sq.resize((180, 180), Image.LANCZOS).save(f'frontend/public/img/notes/{names[r*5+c]}.webp', 'WEBP', quality=86)

sheet = Image.new('RGB', (10*180, 5*180), (80, 90, 110))
for i, n in enumerate(NAMES[0] + NAMES[1]):
    sheet.paste(Image.open(f'frontend/public/img/notes/{n}.webp'), ((i % 10)*180 + 0, (i//10)*180))
import sys
if len(sys.argv) > 1: sheet.save(sys.argv[1])

# third sheet: one row of three
im = Image.open('brand/ai/mobee-ing-3.jpg').convert('RGB')
for i, n in enumerate(['peony', 'apricot', 'peach']):
    part = im.crop((im.width * i // 3, 0, im.width * (i + 1) // 3, im.height))
    part = part.crop(ImageChops.difference(part, Image.new('RGB', part.size, 'white')).convert('L').point(lambda v: 255 if v > 14 else 0).getbbox())
    side = int(max(part.size) * 1.04); sq = Image.new('RGB', (side, side), 'white')
    sq.paste(part, ((side - part.width) // 2, (side - part.height) // 2))
    sq.resize((180, 180), Image.LANCZOS).save(f'frontend/public/img/notes/{n}.webp', 'WEBP', quality=86)
