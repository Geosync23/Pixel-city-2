# The app icon: a little night skyline (owner msg 297). Drawn on a 54 x 54 pixel grid (1 px = 2 dp of the 108 dp adaptive icon; launchers show
# the middle 66 dp, masked to a circle / squircle, so the buildings and the moon sit inside x, y 11..43 and the sky and water run to the edges).
#   python3 tools/apk/icon.py   -> tools/apk/res/mipmap-*/ic_fg.png (adaptive foreground, full bleed) + ic_launcher.png (old launchers) + out/shots/icon_preview.png
import os, random
from PIL import Image, ImageDraw
N = 54; im = Image.new('RGB', (N, N)); px = im.load(); rnd = random.Random(7)
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
H = 40                                                     # the waterline
SKY = [(0, (16, 18, 48)), (.55, (38, 30, 84)), (.85, (86, 52, 112)), (1, (150, 84, 120))]
for y in range(H):
    t = y / (H - 1); k = max(i for i in range(len(SKY)) if SKY[i][0] <= t); a = SKY[k]; b = SKY[min(k + 1, len(SKY) - 1)]
    c = mix(a[1], b[1], 0 if b[0] == a[0] else (t - a[0]) / (b[0] - a[0]))
    for x in range(N): px[x, y] = c
for _ in range(34):                                        # stars
    x, y = rnd.randrange(N), rnd.randrange(26); px[x, y] = mix(px[x, y], (255, 250, 220), rnd.choice([.35, .6, .9]))
for (x, y) in [(15, 14), (20, 18), (30, 21)]: px[x, y] = (255, 250, 225)
MOON = (255, 244, 200)                                     # a crescent, upper right
for y in range(-4, 5):
    for x in range(-4, 5):
        if x * x + y * y <= 17 and (x - 2) ** 2 + (y + 1.5) ** 2 > 13: px[34 + x, 16 + y] = MOON
# buildings: (x0, width, top y, body colour, window columns, seed)
LIT = [(255, 214, 110), (255, 190, 90), (255, 236, 170), (160, 226, 235)]
def tower(x0, w, top, col, step=2, margin=1, roof=None):
    dark = mix(col, (8, 8, 24), .35)
    for y in range(top, H):
        for x in range(x0, x0 + w): px[x, y] = col if x < x0 + w - 1 else dark     # a darker right edge
    for x in range(x0, x0 + w): px[x, top] = mix(col, (190, 170, 220), .35)      # roof line catching the moon
    for y in range(top + 2, H - 1, 2):
        for x in range(x0 + margin, x0 + w - margin - 0, step):
            if rnd.random() < .68: px[x, y] = rnd.choice(LIT)
            else: px[x, y] = mix(col, (0, 0, 10), .35)
    if roof: roof(x0, w, top)
def antenna(x0, w, top):
    m = x0 + w // 2
    for y in range(top - 5, top): px[m, y] = (70, 70, 110)
    px[m, top - 6] = (255, 80, 70)
def tank(x0, w, top):
    for x in range(x0 + 1, x0 + 4): px[x, top - 2] = px[x, top - 1] = (58, 44, 62)
    px[x0 + 2, top - 3] = (58, 44, 62)
def step(x0, w, top):
    for x in range(x0 + 1, x0 + w - 1): px[x, top - 1] = px[x, top - 2] = (46, 46, 96)
for x in range(N):                                         # far hills / low town on the horizon, edge to edge
    h = 3 + (1 if (x // 3) % 2 else 0) + (2 if x % 11 < 4 else 0)
    for y in range(H - h, H): px[x, y] = (40, 30, 74)
    if x % 4 == 1 and h > 3: px[x, H - h + 1] = (230, 180, 100)
tower(12, 6, 30, (34, 34, 78), roof=tank)
tower(18, 6, 24, (26, 30, 70), roof=step)
tower(24, 7, 19, (44, 40, 98), roof=antenna)
tower(31, 5, 28, (30, 28, 72))
tower(36, 6, 23, (38, 36, 88))
for x in range(4, 9): px[x, 34] = (30, 28, 68)             # a little house on the left, with a pitched roof
for y in range(35, H):
    for x in range(3, 10): px[x, y] = (52, 38, 70)
px[5, 37] = px[7, 37] = (255, 214, 110); px[6, 33] = (30, 28, 68)
for y in range(H, N):                                      # water with the lights in it
    for x in range(N):
        src = px[x, max(0, H - 1 - (y - H) * 2)]; c = mix(src, (14, 20, 52), .62 + .02 * (y - H))
        if (x + y) % 3 == 0 and (y - H) % 2 == 1: c = mix(c, (10, 14, 40), .5)
        px[x, y] = c
for x in range(N): px[x, H] = mix(px[x, H], (120, 110, 170), .25)
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'res'); big = im.resize((432, 432), Image.NEAREST)
for d, s in [('mdpi', 108), ('hdpi', 162), ('xhdpi', 216), ('xxhdpi', 324), ('xxxhdpi', 432)]:
    os.makedirs(f'{R}/mipmap-{d}', exist_ok=True); big.resize((s, s), Image.NEAREST if s % 54 == 0 else Image.LANCZOS).save(f'{R}/mipmap-{d}/ic_fg.png')
    L = s * 48 // 108; big.crop((72, 72, 360, 360)).resize((L, L), Image.LANCZOS).save(f'{R}/mipmap-{d}/ic_launcher.png')
# preview: full picture, and as a launcher shows it (the middle 2/3 in a circle and in a rounded square)
out = os.path.join(os.path.dirname(R), '..', '..', 'out', 'shots'); os.makedirs(out, exist_ok=True); pv = Image.new('RGB', (432 * 3 + 40, 432), (240, 240, 240)); pv.paste(big, (0, 0))
mid = big.crop((72, 72, 360, 360)).resize((432, 432), Image.NEAREST)
for i, rad in enumerate([216, 96]):
    m = Image.new('L', (432, 432), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 431, 431), radius=rad, fill=255); pv.paste(mid, (452 + i * 452, 0), m)
pv.save(os.path.join(out, 'icon_preview.png'))
