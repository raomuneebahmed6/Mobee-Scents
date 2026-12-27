# The working sprayer on the product photo. For every perfume: the cap cut out of its own photo, the wall
# behind the cap, and where both sit. Also splits the three real pumps. Run from repo root after find_caps.py.
import json, os, cv2, numpy as np
OUT = 'frontend/public/img/spray'
os.makedirs(OUT, exist_ok=True)
caps = json.load(open('brand/caps.json'))
l, t, r, b = caps['pacific-chill']; caps['pacific-chill'] = [1000 - r, t, r, b]  # its left edge is faint
# shiny caps where only the inner highlights were picked up: give them their real width
for i in ('pacific-chill romantic-coffee red-tobacco gucci-rush gucci-bloom black-opium hawas-ice oud-intense '
          'royal-oud oud-maracuja amber althair').split():
    l, t, r, b = caps[i]; caps[i] = [min(l, 384), t, max(r, 616), b]
spots = {}
def save(name, img): cv2.imwrite(f'{OUT}/{name}.webp', img, [cv2.IMWRITE_WEBP_QUALITY, 90])
for i, (l, t, r, b) in caps.items():
    im = cv2.imread(f'frontend/public/img/photo/{i}.webp')
    w, h = r - l, b - t
    # the wall behind the cap, carried in from both sides so the window light keeps its shape
    hl, hr, ht = min(l - 16, 362), max(r + 16, 638), max(0, t - 48)   # wide, so no sliver of the cap stays behind
    ph = im[ht:b, hl:hr].astype(np.float32)
    n = hr - hl
    left = im[ht:b, hl - n:hl][:, ::-1].astype(np.float32)
    right = im[ht:b, hr:hr + n][:, ::-1].astype(np.float32)
    a = np.linspace(0, 1, n)[None, :, None]; a = a * a * (3 - 2 * a)
    fill = cv2.GaussianBlur(left * (1 - a) + right * a, (1, 7), 0)
    fill += np.random.default_rng(1).normal(0, 1.6, fill.shape[:2])[..., None]
    alpha = np.full((b - ht, n), 255, np.float32)
    side, up = np.linspace(0, 1, 16), np.linspace(0, 1, 36)   # fade into the wall, no visible rectangle
    alpha[:, :16] *= side; alpha[:, -16:] *= side[::-1]; alpha[:36] *= up[:, None]
    save(i + '-wall', np.dstack([np.clip(fill, 0, 255), alpha]).astype(np.uint8))
    # the cap itself, with its corners rounded
    cap = im[t:b, l:r]
    m = np.zeros((h, w), np.uint8); rad = 11
    cv2.rectangle(m, (rad, 0), (w - rad - 1, h - 1), 255, -1); cv2.rectangle(m, (0, rad), (w - 1, h - rad - 1), 255, -1)
    for x in (rad, w - rad - 1):
        for y in (rad, h - rad - 1): cv2.circle(m, (x, y), rad, 255, -1, cv2.LINE_AA)
    save(i + '-cap', np.dstack([cap, cv2.GaussianBlur(m, (3, 3), 0)]))
    hsv = cv2.cvtColor(cap[h // 5:-h // 5, w // 5:-w // 5], cv2.COLOR_BGR2HSV)
    s, v = np.median(hsv[..., 1]), np.median(hsv[..., 2])
    spots[i] = {'cap': [l, t, w, h], 'wall': [hl, ht, n, b - ht], 'metal': 'black' if v < 70 else 'gold' if s > 80 else 'silver'}
for name in ('silver', 'gold', 'black'):
    p = cv2.imread(f'brand/ai/pump/{name}.png', cv2.IMREAD_UNCHANGED); H = p.shape[0]
    save(f'pump-{name}-head', p[:int(H * .44)])
    save(f'pump-{name}-base', p[int(H * .40):])
json.dump(spots, open('frontend/src/sprayer.json', 'w'), separators=(',', ':'))
from collections import Counter
print(len(spots), Counter(v['metal'] for v in spots.values()))
