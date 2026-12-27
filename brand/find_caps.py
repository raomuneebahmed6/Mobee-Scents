# Where the cap sits in each bottle photo (1000x1250): {id: [left, top, right, bottom]} -> brand/caps.json
import json, sys, cv2, numpy as np
ids = [p['id'] for p in json.load(open('backend/data/products.json', encoding='utf-8'))]
out, sheet = {}, np.zeros((5 * 330, 11 * 200, 3), np.uint8)
for k, i in enumerate(ids):
    im = cv2.imread(f'frontend/public/img/photo/{i}.webp')
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (3, 3), 0).astype(np.float32)
    dx, dy = np.abs(cv2.Sobel(g, cv2.CV_32F, 1, 0)), np.abs(cv2.Sobel(g, cv2.CV_32F, 0, 1))
    # the two straight sides of the cap: a mirrored pair of vertical edges
    col = np.minimum(dx[180:300], 120).mean(0); col = np.convolve(col, np.ones(3) / 3, 'same')
    best = max(((min(col[c - h], col[c + h]) + .25 * (col[c - h] + col[c + h]), c, h) for c in range(470, 531) for h in range(68, 135)))
    _, c, h = best
    # highlights inside a shiny cap are edges too: take the widest mirrored pair that is still a real edge
    mid = np.median(col[440:561])
    wide = [(w, x) for x in range(c - 6, c + 7) for w in range(h, 141) if min(col[x - w], col[x + w]) > max(14, .3 * best[0] / 1.5, mid * 1.2)]
    if wide:
        h, c = max(wide, key=lambda p: (p[0], min(col[p[1] - p[0]], col[p[1] + p[0]])))
    l, r = c - h, c + h
    row = np.minimum(dy[:, l + 12:r - 12], 120).mean(1)
    top = next(y for y in range(40, 300) if row[y] > 14 and np.minimum(dx[y + 25:y + 55, l - 2:l + 3].max(1), 120).mean() > 25)
    # the cap ends where its straight sides stop
    side = np.convolve((dx[:, l - 3:l + 4].max(1) + dx[:, r - 3:r + 4].max(1)) / 2, np.ones(7) / 7, 'same')
    ref = np.median(side[top + 10:top + 120])
    low = range(top + 170, min(top + 360, 560))
    bottom = max(low, key=lambda y: row[y] * (1.6 if side[min(y + 14, 1249)] < ref * .7 else 1))
    out[i] = [int(l), int(top), int(r), int(bottom)]
    v = im.copy(); cv2.rectangle(v, (l, top), (r, bottom), (0, 0, 255), 4)
    cv2.putText(v, i, (20, 40), 0, 1.4, (0, 0, 255), 3)
    x, y = (k % 11) * 200, (k // 11) * 330
    sheet[y:y + 250, x:x + 200] = cv2.resize(v[:, :], (200, 250), interpolation=cv2.INTER_AREA)
json.dump(out, open('brand/caps.json', 'w'), indent=0)
cv2.imwrite(sys.argv[1], sheet[:])
