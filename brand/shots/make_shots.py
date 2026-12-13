# Builds the remaining 50 ml shots from three studio photos (one per cap). Run from brand/.
import os, ast
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageStat
P = ast.literal_eval(open('testers/make_testers.py', encoding='utf-8').read().split('P = ')[1].split('# size')[0])
BASE = {'silver':'office-for-men', 'gold':'janan-gold', 'black':'tuscan-leather'}
CAP = {'afnan-9pm':'gold','dunhill-desire':'silver','oud-ispahan':'gold','reef-33':'gold','arabian-tonka':'gold',
 'santal-33':'silver','black-oud':'black','white-oud':'gold','pacific-chill':'silver','david-beckham':'silver',
 'black-ice':'silver','cartier-pasha':'silver','ombre-leather':'black','thomas-kosmala-4':'gold',
 'acqua-profondo':'silver','romantic-coffee':'gold','gucci-rush':'gold','gucci-flora':'gold','jadore':'gold','miss-dior':'silver'}
body = [(455,468),(668,468),(722,484),(768,516),(797,562),(808,622),(808,1165),(315,1165),(315,622),(326,562),(355,516),(401,484)]
mask = Image.new('L', (1122,1402), 0); ImageDraw.Draw(mask).polygon(body, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(1.5))
def recolour(im, hexcol):
    g = im.convert('L'); med = ImageStat.Stat(g.crop((360,1010,760,1100))).median[0]
    c = [int(hexcol[i:i+2],16) for i in (1,3,5)]
    lut = lambda v: [int(v*l/med) if l < med else int(v+(255-v)*(l-med)/(255-med)) for l in range(256)]
    tinted = Image.merge('RGB', [g.point(lut(v)) for v in c])
    return Image.composite(tinted, im, mask)
for pid, cap in CAP.items():
    im = Image.open(f'shots/shot-{BASE[cap]}.png').convert('RGB')
    im = recolour(im, P[pid][1])
    lab = Image.open(f'labels/{pid}-label.png').convert('RGB').crop((22,22,1514,1002)).resize((458,316), Image.LANCZOS)
    g = Image.new('L', (458,1)); g.putdata([int(255-38*abs(2*x/457-1)**4) for x in range(458)])
    im.paste(ImageChops.multiply(lab, g.resize((458,316)).convert('RGB')), (331,651))
    im.save(f'shots/shot-{pid}.png')
print(len(CAP), 'built;', len([f for f in os.listdir('shots') if f.endswith('.png')]), 'total')
from PIL import Image
ids = list(P); W = Image.new('RGB', (280*8, 350*4), 'white')
for n, i in enumerate(ids):
    W.paste(Image.open(f'shots/shot-{i}.png').convert('RGB').resize((280,350), Image.LANCZOS), (280*(n%8), 350*(n//8)))
W.save('shots/contact-sheet.png')
