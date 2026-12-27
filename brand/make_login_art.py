# The picture beside the admin sign-in: every perfume we sell, with the logo in the middle. Run from repo root.
import json
from PIL import Image
ids = [p['id'] for p in json.load(open('backend/data/products.json', encoding='utf-8'))]
COLS, W, H, GAP = 9, 200, 250, 4
rows = -(-(len(ids) + 3) // COLS)
spare = rows * COLS - len(ids)                       # empty cells: they hold the logo, centred
mid = (rows // 2) * COLS + (COLS - spare) // 2
logo_cells = range(mid, mid + spare)
canvas = Image.new('RGB', (COLS * W, rows * H), (20, 16, 8))
cells = (c for c in range(rows * COLS) if c not in logo_cells)
for pid, c in zip(ids, cells):
    ph = Image.open(f'frontend/public/img/photo/{pid}.webp').convert('RGB').resize((1000, 1250), Image.LANCZOS)
    tile = ph.crop((130, 95, 870, 1020)).resize((W - GAP, H - GAP), Image.LANCZOS)
    canvas.paste(tile, ((c % COLS) * W + GAP // 2, (c // COLS) * H + GAP // 2))
logo = Image.open('brand/logo-white.png').convert('RGBA'); logo = logo.crop(logo.getbbox())
lw = min(spare * W - 90, 460); logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
canvas.paste(logo, ((mid % COLS) * W + (spare * W - lw) // 2, (mid // COLS) * H + (H - logo.height) // 2), logo)
canvas.save('frontend/public/img/admin-login.webp', 'WEBP', quality=82)
print(len(ids), 'perfumes,', canvas.size, 'spare', spare)
