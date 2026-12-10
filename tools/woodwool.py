# Безшовна текстура деревної вовни (HERADESIGN): тонкі пласкі стружки шарами з тінями.
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
N = int(sys.argv[2]) if len(sys.argv) > 2 else 1024
SS = 2; W = N * SS
rnd = random.Random(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
PAL = [(214,180,122),(201,164,104),(226,196,140),(188,150,95),(232,206,156),(176,139,88),(207,176,128),(196,170,126)]
base = Image.new('RGB', (W, W), (120, 96, 60))
img = base.copy()
LAYERS = 7
def fiber():
    x, y = rnd.uniform(0, W), rnd.uniform(0, W)
    L = rnd.uniform(90, 260) * SS
    a = rnd.uniform(0, math.pi)  # без напрямку переважання
    curv = rnd.uniform(-1.6, 1.6) / L
    wob = rnd.uniform(0, 6.28)
    pts = []; steps = max(8, int(L / (6 * SS)))
    for i in range(steps + 1):
        t = i / steps * L
        ang = a + curv * t + 0.18 * math.sin(t / (40 * SS) + wob)
        if i: x += math.cos(ang) * L / steps; y += math.sin(ang) * L / steps
        pts.append((x, y))
    return pts
def wrapped(pts):
    for dx in (-W, 0, W):
        for dy in (-W, 0, W):
            yield [(px + dx, py + dy) for px, py in pts]
per_layer = int(300 * (N / 1024) ** 2)
for layer in range(LAYERS):
    depth = layer / (LAYERS - 1)  # 0 — найглибший
    fibers = [(fiber(), rnd.uniform(5.0, 8.5) * SS, rnd.choice(PAL), rnd.uniform(0.82, 1.08)) for _ in range(per_layer)]
    # тінь цього шару на попередні
    sh = Image.new('L', (W, W), 0); ds = ImageDraw.Draw(sh)
    for pts, w, c, k in fibers:
        for p in wrapped(pts): ds.line([(px + 2.5 * SS, py + 3.5 * SS) for px, py in p], fill=150, width=int(w + 2 * SS), joint='curve')
    sh = sh.filter(ImageFilter.GaussianBlur(3 * SS))
    dark = Image.new('RGB', (W, W), (58, 42, 22))
    img = Image.composite(dark, img, sh.point(lambda v: int(v * 0.62)))
    d = ImageDraw.Draw(img)
    lift = 0.80 + 0.20 * depth  # глибші шари темніші
    for pts, w, c, k in fibers:
        col = tuple(min(255, int(ch * k * lift)) for ch in c)
        hi = tuple(min(255, int(ch * 1.16 + 10)) for ch in col)
        lo = tuple(int(ch * 0.72) for ch in col)
        for p in wrapped(pts):
            d.line(p, fill=lo, width=int(w), joint='curve')
            d.line([(px - 0.4 * w * 0.3, py - 0.4 * w * 0.3) for px, py in p], fill=col, width=max(1, int(w * 0.7)), joint='curve')
            d.line([(px - w * 0.28, py - w * 0.28) for px, py in p], fill=hi, width=max(1, int(w * 0.25)), joint='curve')
img = img.resize((N, N), Image.LANCZOS)
# легке зерно цементного зв'язування
a = np.asarray(img).astype(np.float32)
g = np.random.default_rng(3).normal(0, 4.5, (N, N, 1))
a = np.clip(a + g, 0, 255).astype(np.uint8)
Image.fromarray(a).save(sys.argv[1], quality=86, optimize=True, progressive=True)
