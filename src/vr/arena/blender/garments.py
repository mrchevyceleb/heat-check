# The spectators' clothes and shoes as one atlas, from MakeHuman's CC0 garments. Each garment's own UV box is cut
# out and packed; cloth that takes a person's colour is stored as its light and shade alone (0.5 = its middle tone,
# linear) with alpha 1, and what keeps its own colour (a white shirt under a suit, a jeans label) with alpha 0.
#   python -I garments.py <mhassets> <work-dir>      -> garments.png (2048 square, RGBA) and garments.json
import sys, json, pathlib
import numpy as np, cv2
from scipy.ndimage import distance_transform_edt, gaussian_filter

ASSETS, WORK = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
ATLAS = 2048
# key: (garment folder, which part, x, y, size in the atlas)
TILES = dict(
    suit=('male_elegantsuit01', 'all', 0, 0, 1024), jacket=('male_casualsuit05', 'top', 1024, 0, 1024),
    tee=('male_casualsuit04', 'top', 0, 1024, 512), long=('male_casualsuit02', 'top', 512, 1024, 512),
    shirt=('male_casualsuit03', 'top', 1024, 1024, 512), ftee=('female_casualsuit01', 'top', 1536, 1024, 512),
    blouse=('female_elegantsuit01', 'top', 0, 1536, 512), jeans=('male_casualsuit04', 'bottom', 512, 1536, 512),
    fjeans=('female_casualsuit01', 'bottom', 1024, 1536, 512),
    shoes05=('shoes05', 'all', 1536, 1536, 256), shoes02=('shoes02', 'all', 1792, 1536, 256),
    shoes01=('shoes01', 'all', 1536, 1792, 256), shoes04=('shoes04', 'all', 1792, 1792, 256))
LOGOS = {'tee', 'long', 'ftee'}                       # MakeHuman prints its mark and an orange piping on these


def pieces(folder):
    """each connected piece of a garment: (lowest y, its faces as uv polygons, v down)"""
    V, VT, F, FT = [], [], [], []
    for line in open(next((ASSETS / 'clothes' / folder).glob('*.obj')), encoding='utf-8', errors='replace'):
        w = line.split()
        if not w:
            continue
        if w[0] == 'v':
            V.append([float(x) for x in w[1:4]])
        elif w[0] == 'vt':
            VT.append([float(x) for x in w[1:3]])
        elif w[0] == 'f':
            a = [x.split('/') for x in w[1:]]
            F.append([int(x[0]) - 1 for x in a]); FT.append([int(x[1]) - 1 for x in a])
    V, VT = np.array(V), np.array(VT)
    VT[:, 1] = 1 - VT[:, 1]
    root = list(range(len(V)))

    def find(i):
        while root[i] != i:
            root[i] = root[root[i]]; i = root[i]
        return i
    for f in F:
        for a in f[1:]:
            root[find(a)] = find(f[0])
    out = {}
    for f, t in zip(F, FT):
        piece = out.setdefault(find(f[0]), dict(low=1e9, high=-1e9, uv=[]))
        piece['low'] = min(piece['low'], V[f, 1].min()); piece['high'] = max(piece['high'], V[f, 1].max())
        piece['uv'].append(VT[t])
    return sorted(out.values(), key=lambda p: -len(p['uv']))


def mask_of(polys, size):
    m = np.zeros((size, size), np.uint8)
    for p in polys:
        cv2.fillPoly(m, [np.round(p * size - .5).astype(np.int32)], 1)
        cv2.polylines(m, [np.round(p * size - .5).astype(np.int32)], True, 1, 2)
    return m > 0


def read(folder, kind, size):
    path = next((ASSETS / 'clothes' / folder).glob(f'*{kind}*.png'), None)
    if path is None:
        return None
    img = cv2.imread(str(path), cv2.IMREAD_COLOR)
    return cv2.cvtColor(cv2.resize(img, (size, size), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255


lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)


def nearest_fill(img, known):
    """carry the islands' edge colours out, so no mip level pulls the background in"""
    _, (y, x) = distance_transform_edt(~known, return_indices=True)
    return img[y, x]


def cloth(key, folder, part):
    all_ = pieces(folder)
    mine = [p for p in all_ if part == 'all' or (p['low'] < -2) == (part == 'bottom')]
    size = 2048
    col = read(folder, 'diffuse', size)
    inside = mask_of([u for p in mine for u in p['uv']], size)
    r, g, b = col[..., 0], col[..., 1], col[..., 2]
    if key in LOGOS:                                  # everything on these that is not the blue of the cloth
        mark = inside & ~((b > r * 1.25) & (b > g * 1.02))
        mark = cv2.dilate(mark.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
        small = lambda a: cv2.resize(a, (1024, 1024), interpolation=cv2.INTER_AREA)
        fixed = cv2.inpaint((small(col) * 255).astype(np.uint8), (small(mark.astype(np.uint8) * 255) > 0).astype(np.uint8), 9, cv2.INPAINT_TELEA)
        col[mark] = cv2.resize(fixed, (size, size))[mark] / 255
    # folds: the scan's occlusion, and where its normal map leans away
    shade = np.ones((size, size), np.float32)
    ao = read(folder, 'ao', size)
    if ao is not None:
        shade *= .35 + .65 * ao[..., 0]
    normal = read(folder, 'normal', size)
    if normal is not None:
        n = normal * 2 - 1
        shade *= np.clip(1 - .9 * (1 - n[..., 2]) + .34 * n[..., 1], .5, 1.3)
    # and the creases a worn garment has, running across it and bunched here and there
    rng = np.random.default_rng(len(key) * 7 + size)

    def noise(sx, sy):
        a = gaussian_filter(rng.standard_normal((size // 2, size // 2)).astype(np.float32), (sy / 2, sx / 2), mode='wrap')
        return cv2.resize(a / a.std(), (size, size), interpolation=cv2.INTER_LINEAR)
    shade *= 1 + .085 * noise(64, 13) * np.clip(noise(90, 90) * .6 + .45, 0, 1.3)
    light = lin(col) @ np.array([.30, .60, .10], np.float32)
    tinted = inside.copy()
    if key == 'suit':                                 # the shirt front and cuffs stay white
        tinted &= light < .16
    elif key in ('jeans', 'fjeans'):                  # the leather label and the stitching's tan stay
        tinted &= ~((col[..., 0] > col[..., 2] * 1.3) & (col[..., 0] > .3))
    elif key == 'jacket':                             # the jacket and its lapels take the colour, the shirt inside does not
        tinted = mask_of([u for p in mine if p is mine[0] or p['low'] > 4 for u in p['uv']], size)
    middle = float(np.median(light[tinted]))
    grey = srgb(np.clip(.5 * (light / middle) ** (.8 if key.endswith('jeans') else .95) * shade, 0, 1))
    kept = lin(col)
    if key == 'jacket':                               # the scan's red stripes under every jacket: a pale shirt instead
        kept = (.16 + 1.6 * light).clip(0, .7)[..., None].repeat(3, 2)
    out = np.where(tinted[..., None], grey[..., None].repeat(3, 2), srgb(kept * shade[..., None]))
    box = np.concatenate([np.concatenate([u for p in mine for u in p['uv']]).min(0), np.concatenate([u for p in mine for u in p['uv']]).max(0)])
    box = np.clip(box + np.array([-.006, -.006, .006, .006]), 0, 1)
    return nearest_fill(out, inside), nearest_fill(tinted.astype(np.float32), inside), inside, box


# the scanned trainer carries a maker's stripes and badges: fill them in from the leather round them
MARKS = [  # outline in 512 px tile pixels from the top left, and which pixels inside it are the mark
    ([(111, 276), (175, 272), (196, 357), (136, 370), (116, 310)], 'dark'),
    ([(316, 283), (400, 283), (380, 359), (300, 359), (306, 315)], 'dark'),
    ([(192, 300), (210, 300), (206, 332), (192, 332)], 'dark'),
    ([(230, 259), (270, 259), (270, 281), (230, 281)], 'green'),
    ([(134, 77), (162, 77), (162, 110), (134, 110)], 'all'),
]


def shoe(key, folder):
    all_ = pieces(folder)
    col = read(folder, 'diffuse', 512)
    if key == 'shoes05':
        mask = np.zeros((512, 512), bool)
        for poly, kind in MARKS:
            inside = np.zeros((512, 512), np.uint8)
            cv2.fillPoly(inside, [np.array(poly, np.int32)], 1)
            mark = col.mean(2) < .5 if kind == 'dark' else col[..., 1] > col[..., 0] * 1.12 if kind == 'green' else True
            mask |= (inside > 0) & mark
        mask = cv2.dilate(mask.astype(np.uint8), np.ones((5, 5), np.uint8))
        col = cv2.inpaint((col * 255).astype(np.uint8), mask, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
    sock = mask_of([u for p in all_ if p['high'] > -7 for u in p['uv']], 512)
    col[sock] *= .16                                  # the scans' pale socks showed under every hem
    inside = mask_of([u for p in all_ for u in p['uv']], 512)
    return nearest_fill(col, inside), np.zeros((512, 512), np.float32), inside, np.array([0., 0., 1., 1.])


WORK.mkdir(parents=True, exist_ok=True)
atlas = np.zeros((ATLAS, ATLAS, 4), np.float32)
rects = {}
for key, (folder, part, x, y, size) in TILES.items():
    rgb, alpha, _, box = shoe(key, folder) if key.startswith('shoes') else cloth(key, folder, part)
    h, w = rgb.shape[:2]
    x0, y0, x1, y1 = (int(box[0] * w), int(box[1] * h), int(np.ceil(box[2] * w)), int(np.ceil(box[3] * h)))
    both = np.dstack([rgb, alpha])[y0:y1, x0:x1]
    pad = 4
    inner = cv2.resize(both, (size - 2 * pad, size - 2 * pad), interpolation=cv2.INTER_AREA)
    atlas[y:y + size, x:x + size] = cv2.copyMakeBorder(inner, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
    # a garment's (u, v) lands at at + (u, v) * scale, all in atlas units, v down
    bw, bh = (x1 - x0) / w, (y1 - y0) / h
    scale = [(size - 2 * pad) / bw / ATLAS, (size - 2 * pad) / bh / ATLAS]
    rects[key] = dict(at=[(x + pad) / ATLAS - x0 / w * scale[0], (y + pad) / ATLAS - y0 / h * scale[1]], scale=scale)
    print(key, f'box {bw:.2f} x {bh:.2f}', 'tinted', round(float(alpha.mean()), 2))
cv2.imwrite(str(WORK / 'garments.png'), cv2.cvtColor((np.clip(atlas, 0, 1) * 255 + .5).astype(np.uint8), cv2.COLOR_RGBA2BGRA))
(WORK / 'garments.json').write_text(json.dumps(rects))
