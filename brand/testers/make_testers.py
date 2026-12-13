# Builds tester images: blank vial photo + liquid tint + Mobee label. Run from brand/.
from PIL import Image, ImageDraw, ImageFont, ImageChops
F = 'C:/Windows/Fonts/GARA.TTF'
# id: (label name, liquid tint)
P = {'silk-musk':('Silk Musk','#f6d5da'),'one-million':('One Million','#e9a93a'),'dior-sauvage':('Dior Sauvage','#6cc3f0'),
'creed-aventus':('Creed Aventus','#eaddab'),'afnan-9pm':('Afnan 9PM','#b9692a'),'office-for-men':('Office for Men','#d5ecf6'),
'dunhill-desire':('Dunhill Desire','#d4505a'),'oud-ispahan':('Oud Ispahan','#a9484a'),'janan-sports':('Janan Sports','#4a62a8'),
'janan-gold':('Janan Gold','#e8a53c'),'tuscan-leather':('Tuscan Leather','#c57a35'),'reef-33':('Reef 33','#eea044'),
'arabian-tonka':('Arabian Tonka','#c98a4c'),'santal-33':('Santal 33','#e3c39a'),'black-oud':('Black Oud','#6b4a36'),
'white-oud':('White Oud','#f3e6c4'),'pacific-chill':('Pacific Chill','#c3eadb'),'david-beckham':('David Beckham','#e4ecb4'),
'black-ice':('Black Ice','#8fa0b5'),'cartier-pasha':('Cartier Pasha','#ece4c6'),'ombre-leather':('Ombre Leather','#a3602f'),
'thomas-kosmala-4':('Thomas Kosmala No. 4','#f6c27a'),'acqua-profondo':('Acqua Profondo','#4f86bd'),
'romantic-coffee':('Romantic Coffee','#8a5a39'),'red-tobacco':('Red Tobacco','#c23b33'),'gucci-rush':('Gucci Rush','#e9786a'),
'gucci-flora':('Gucci Flora','#f4c3cf'),'jadore':("J'adore",'#f2d488'),'miss-dior':('Miss Dior','#f5bcc4')}
# size: label box, liquid box
B = {10:((471,542,652,1008),(472,446,652,1300)), 5:((464,842,659,1156),(466,736,657,1250))}
logo = Image.open('logo-black.png').convert('RGBA'); logo = logo.crop(logo.getbbox())

def label(name, ml, w, h):                     # drawn sideways, then rotated
    L = Image.new('RGB', (h*3, w*3), (251,251,249)); d = ImageDraw.Draw(L); W, H = L.size
    d.rectangle((12,12,W-13,H-13), outline=(25,25,25), width=3)
    lh = int(H*.34); lg = logo.resize((int(logo.width*lh/logo.height), lh), Image.LANCZOS)
    L.paste(lg, ((W-lg.width)//2, int(H*.08)), lg)
    s = int(H*.27)
    while True:
        f = ImageFont.truetype(F, s)
        if d.textlength(name.upper(), font=f) <= W-60: break
        s -= 2
    d.text((W//2, int(H*.60)), name.upper(), font=f, fill=(15,15,15), anchor='mm', stroke_width=1, stroke_fill=(15,15,15))
    d.text((W//2, int(H*.83)), 'TESTER  |  %d ML' % ml, font=ImageFont.truetype(F, int(H*.13)), fill=(25,25,25), anchor='mm')
    L = L.rotate(90, expand=True).resize((w,h), Image.LANCZOS)
    g = Image.new('L', (w,1))
    g.putdata([int(255 - 45*abs(2*x/(w-1)-1)**3) for x in range(w)])   # curve shading
    return ImageChops.multiply(L, g.resize((w,h)).convert('RGB'))

for ml, (lb, qb) in B.items():
    base = Image.open('testers/base-%dml.png' % ml).convert('RGB')
    for pid, (name, col) in P.items():
        im = base.copy(); r = im.crop(qb)
        im.paste(ImageChops.multiply(r, Image.new('RGB', r.size, col)), qb)
        im.paste(label(name, ml, lb[2]-lb[0], lb[3]-lb[1]), lb[:2])
        im.save('testers/%s-%dml.png' % (pid, ml))
print(len(P)*2, 'images')
