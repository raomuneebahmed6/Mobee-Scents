# The three collections: which perfume is in which, and what its bottles cost. Run from repo root.
import json
LUXURY = ['creed-aventus', 'tuscan-leather', 'ombre-leather', 'lv-imagination', 'clive-christian-1872', 'ganymede', 'thomas-kosmala-4', 'santal-33',
          'oud-ispahan', 'black-oud', 'white-oud', 'reef-33', 'oud-intense', 'royal-oud', 'oud-maracuja', 'oud-wood']
CLASSIC = ['janan-sports', 'janan-gold', 'office-for-men', 'silk-musk', 'royal-musk', 'black-ice', 'david-beckham', 'rasasi-romance', 'ghilaf-e-kaaba']
PRICES = {'luxury': (3500, 2000), 'premium': (3000, 1500), 'classic': (2500, 1200)}   # 50 ml, 30 ml
path = 'backend/data/products.json'
rows = json.load(open(path, encoding='utf-8'))
missing = set(LUXURY + CLASSIC) - {p['id'] for p in rows}
assert not missing, missing
for p in rows:
    p['tier'] = 'luxury' if p['id'] in LUXURY else 'classic' if p['id'] in CLASSIC else 'premium'
    p['price'], p['price30'] = PRICES[p['tier']]
json.dump(rows, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
from collections import Counter
print(Counter(p['tier'] for p in rows))
