# 白背景に横並びの立ち絵シートを、ポーズごとの透過PNGに切り分ける: python -I scripts/cut-poses.py <シート画像> <出力フォルダ>
# 外側の白をたどって透明化し、囲まれた大きな白（髪と腕のすき間）も抜く。小さな白（ブラウスの光沢）は残す
import sys
from PIL import Image, ImageFilter
from collections import deque
src, outdir = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
W, H = im.size
px = im.load()
def white(c, t=238): return c[0] >= t and c[1] >= t and c[2] >= t
# 列ごとに「白以外」があるか → ポーズの区切り
cols = [any(not white(px[x, y], 230) for y in range(0, H, 2)) for x in range(W)]
segs, x = [], 0
while x < W:
    if cols[x]:
        s = x
        while x < W and cols[x]: x += 1
        if x - s > 40: segs.append((s, x))
    x += 1
# 近すぎる区間（差し出した手など）はつなげる
merged = []
for s, e in segs:
    if merged and s - merged[-1][1] < 3: merged[-1] = (merged[-1][0], e)
    else: merged.append((s, e))
print('segments', merged)
# 背景の白を外側からたどって透明に（服の白いブラウスは囲まれているので残る）
mask = Image.new('L', (W, H), 255)
mp = mask.load()
seen = bytearray(W * H)
q = deque()
for xx in range(W):
    for yy in (0, H - 1): q.append((xx, yy))
for yy in range(H):
    for xx in (0, W - 1): q.append((xx, yy))
while q:
    xx, yy = q.popleft()
    i = yy * W + xx
    if seen[i]: continue
    seen[i] = 1
    if not white(px[xx, yy]): continue
    mp[xx, yy] = 0
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
        nx, ny = xx + dx, yy + dy
        if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx]: q.append((nx, ny))
# 囲まれた真っ白な島（髪と腕のすき間など）も透明に。ただし小さな島（ブラウスの光沢）は残す
vis = bytearray(W * H)
for sy in range(H):
    for sx in range(W):
        i0 = sy * W + sx
        if vis[i0] or mp[sx, sy] == 0: continue
        c = px[sx, sy]
        if not (c[0] >= 244 and c[1] >= 244 and c[2] >= 244): continue
        comp, dq = [], deque([(sx, sy)]); vis[i0] = 1
        while dq:
            xx, yy = dq.popleft(); comp.append((xx, yy))
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                nx, ny = xx + dx, yy + dy
                if 0 <= nx < W and 0 <= ny < H and not vis[ny * W + nx]:
                    cc = px[nx, ny]
                    if cc[0] >= 244 and cc[1] >= 244 and cc[2] >= 244:
                        vis[ny * W + nx] = 1; dq.append((nx, ny))
        if len(comp) >= 400:
            for xx, yy in comp: mp[xx, yy] = 0
mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
rgba = im.convert('RGBA'); rgba.putalpha(mask)
for k, (s, e) in enumerate(merged, 1):
    crop = rgba.crop((max(0, s - 6), 0, min(W, e + 6), H))
    bbox = crop.getbbox()
    crop = crop.crop(bbox)
    crop.save(f'{outdir}/pose{k}.png')
    print(k, crop.size)
