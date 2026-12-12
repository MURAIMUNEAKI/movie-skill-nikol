# 立ち絵（透過PNG）から「口を閉じた版」を作る: python -I scripts/close-mouth.py <ポーズのフォルダ> [--env <.envのパス>] [--dry]
#  1. 肌色から顔の位置を見つけ、顔のまわりの正方形を切り出して 1024px に拡大
#  2. Gemini 3.1 Flash Image に「口だけ閉じて、他は変えない」と頼む（x-goog-api-key ヘッダー・v1beta・camelCase）
#  3. 戻った絵を元の大きさに戻し、口のあたり（楕円）だけを、ぼかした境目で元の立ち絵に貼り戻す
#     → 顔・髪・服・輪郭は元のまま。AIが顔全体を少し描き替えても口元以外は使わない
#  出力: pose1-closed.png …（元と同じ大きさ・透過） / _check/ に確認用の顔の拡大
#  --dry: APIを呼ばずに、顔の切り出し位置だけ確認する
#  --reuse: _check/ に前回のAIの絵があれば使い回す（貼り戻し位置だけ調整し直すとき）
import base64, io, json, os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter

MODEL = os.environ.get('GEMINI_IMAGE_MODEL', 'gemini-3.1-flash-image')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent'
PROMPT = ('この画像はアニメ調イラストの女性の顔のアップです。口だけを「閉じた口の笑顔」に描き替えてください。'
          '口角は上げたまま、歯は見せず、唇を閉じた自然な微笑みにします。'
          '目・眉・鼻・輪郭・髪・肌の色・明るさ・線のタッチ・構図・大きさ・位置は一切変えないでください。背景も変えないでください。')


def load_key(env_path):
    paths = [env_path] if env_path else []
    paths += [os.path.join(os.path.dirname(__file__), '..', '.env')]
    for p in paths:
        if p and os.path.exists(p):
            for line in open(p, encoding='utf-8'):
                if line.strip().startswith('GEMINI_API_KEY='):
                    return line.split('=', 1)[1].strip().strip('"\'')
    return os.environ.get('GEMINI_API_KEY', '')


def face_box(im):
    """上部の肌色ピクセルの重心から、顔を囲む正方形を返す"""
    w, h = im.size
    px = im.load()
    xs, ys = [], []
    for y in range(0, min(h, int(h * 0.25))):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 200 and r > 200 and 150 < g < 230 and 120 < b < 215 and r > g > b and r - b > 25:
                xs.append(x); ys.append(y)
    if not xs:
        raise RuntimeError('顔（肌色）が見つかりません')
    xs.sort(); ys.sort()
    cx = xs[len(xs) // 2]
    top, bottom = ys[int(len(ys) * 0.02)], ys[int(len(ys) * 0.6)]
    size = int((bottom - top) * 1.6)
    cy = (top + bottom) // 2
    return (cx - size // 2, cy - size // 2, cx + size // 2, cy + size // 2)


def mouth_center(a, b, size):
    pa, pb = a.load(), b.load()
    sx = sy = n = 0
    for y in range(int(size * 0.5), int(size * 0.92)):
        for x in range(int(size * 0.15), int(size * 0.85)):
            d = sum(abs(pa[x, y][i] - pb[x, y][i]) for i in range(3))
            if d > 120:
                sx += x; sy += y; n += 1
    if n < 20:
        return size * 0.5, size * 0.70
    return sx / n, sy / n


def call_gemini(key, img):
    buf = io.BytesIO(); img.save(buf, 'PNG')
    payload = {
        'contents': [{'parts': [{'text': PROMPT}, {'inlineData': {'mimeType': 'image/png', 'data': base64.b64encode(buf.getvalue()).decode()}}]}],
        'generationConfig': {'responseModalities': ['TEXT', 'IMAGE'], 'imageConfig': {'aspectRatio': '1:1'}},
    }
    req = urllib.request.Request(URL, data=json.dumps(payload).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.loads(r.read())
    except urllib.error.HTTPError as e:
        msg = json.loads(e.read() or b'{}').get('error', {}).get('message', '')
        raise RuntimeError(f'Gemini API エラー HTTP {e.code}: {msg[:200]}')
    for c in data.get('candidates', []):
        for p in c.get('content', {}).get('parts', []):
            if 'inlineData' in p:
                return Image.open(io.BytesIO(base64.b64decode(p['inlineData']['data']))).convert('RGB')
    raise RuntimeError('画像が返りませんでした')


def main():
    args = sys.argv[1:]
    folder = args[0]
    env = args[args.index('--env') + 1] if '--env' in args else None
    dry = '--dry' in args
    key = '' if dry else load_key(env)
    if not dry and not key and '--reuse' not in args:
        sys.exit('GEMINI_API_KEY が見つかりません（スキルフォルダの .env か --env で指定）')
    chk = os.path.join(folder, '_check'); os.makedirs(chk, exist_ok=True)
    for name in sorted(os.listdir(folder)):
        if not (name.startswith('pose') and name.endswith('.png')) or '-closed' in name:
            continue
        src = Image.open(os.path.join(folder, name)).convert('RGBA')
        box = face_box(src)
        size = box[2] - box[0]
        # 透明部分は白にして切り出す（はみ出しも白で埋まる）
        P = 400  # 顔の箱が画像の外にはみ出しても白で埋まるよう余白を足す
        flat = Image.new('RGBA', (src.width + 2 * P, src.height + 2 * P), (255, 255, 255, 255)); flat.alpha_composite(src, (P, P))
        crop = flat.crop((box[0] + P, box[1] + P, box[2] + P, box[3] + P)).convert('RGB')
        big = crop.resize((1024, 1024), Image.LANCZOS)
        print(name, 'face box', box)
        if dry:
            big.save(os.path.join(chk, name.replace('.png', '-face.png'))); continue
        ai_path = os.path.join(chk, name.replace('.png', '-ai.png'))
        if '--reuse' in args and os.path.exists(ai_path):
            out = Image.open(ai_path).convert('RGB').resize((size, size), Image.LANCZOS)
        else:
            out = call_gemini(key, big).resize((size, size), Image.LANCZOS)
            out.save(ai_path)
        # 口のあたりの楕円だけを使う（顔の箱の 中央・下寄り）
        mask = Image.new('L', (size, size), 0)
        d = ImageDraw.Draw(mask)
        # 口の位置は顔の向きで変わるので、元とAIの絵で色が大きく違う所（＝描き替えた口）の重心を使う
        mx, my = mouth_center(crop, out, size)
        rw, rh = size * 0.15, size * 0.09
        d.ellipse((mx - rw, my - rh, mx + rw, my + rh), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(size * 0.03))
        patch = Image.composite(out, crop, mask).convert('RGBA')
        res = src.copy()
        # 元の透明度は保ったまま、口のまわりだけ色を差し替える
        region = res.crop(box)
        patch.putalpha(region.getchannel('A'))
        res.paste(patch, box[:2])
        res.save(os.path.join(folder, name.replace('.png', '-closed.png')))
        # 確認用：元・AI・合成を並べる
        cmp = Image.new('RGB', (size * 3, size), 'white')
        cmp.paste(crop, (0, 0)); cmp.paste(out, (size, 0))
        flat2 = Image.new('RGBA', (res.width + 2 * P, res.height + 2 * P), (255, 255, 255, 255)); flat2.alpha_composite(res, (P, P))
        cmp.paste(flat2.crop((box[0] + P, box[1] + P, box[2] + P, box[3] + P)).convert('RGB'), (size * 2, 0))
        cmp.resize((size * 3 * 2, size * 2)).save(os.path.join(chk, name.replace('.png', '-compare.png')))
        print('  →', name.replace('.png', '-closed.png'))


main()
