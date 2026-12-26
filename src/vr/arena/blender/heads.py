# Crowd heads from photographs of people who do not exist: one shared grid, and a shape and a face for each.
#   python heads.py <selfie_multiclass.tflite> <bake-out-dir> <work-dir>
# Run from the repo root on a farm machine, with _tmp/base.npz and _tmp/mp/face_landmarker.task in place and a venv
# with mediapipe numpy scipy opencv. The camera solve and the face depth are athlete's (tools/vr/athlete/face.py);
# the outline of the hair in each photograph gives the head its volume.
# Writes heads.json + heads.bin (vertices per person, all three levels of detail) and work/heads.png
# (one 256 px tile per person, 8 x 4: colour, hair in alpha).
import os, sys, json, pathlib, subprocess
import numpy as np, cv2, mediapipe as mp
from scipy.ndimage import gaussian_filter, median_filter
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision

SEG, OUT, WORK = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
FIT = sys.argv[5:] if sys.argv[4:5] == ['--fit'] else []       # a worker's share of the people
CACHE = pathlib.Path('_tmp/heads')
F = {'__name__': 'face'}
exec(compile(open('tools/vr/athlete/face.py').read().split('\ndef make(fid):')[0], 'face.py', 'exec'), F)
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpp.BaseOptions(model_asset_buffer=open(SEG, 'rb').read()), output_category_mask=True))
HAIR, CLOTHES, OTHER = 1, 4, 5

# who: folder, european and east-asian shares of the base head the fit starts from
MINE, HIS = 'src/vr/arena/blender/faces', 'tools/vr/athlete/faces'
PEOPLE = [(f'f{i:02}', HIS, F['ANCESTRY'].get(f'f{i:02}', (0, 0))) for i in range(1, 15)] + [(k, MINE, v) for k, v in {
    'w01': (0, 1), 'w02': (0, 0), 'w03': (1, 0), 'w04': (.5, 0), 'w05': (.3, 0), 'w06': (1, 0), 'w07': (1, 0),
    'm15': (1, 0), 'm16': (0, 0), 'm17': (1, 0), 'm18': (.5, 0), 'm19': (0, 1),
    'w08': (1, 0), 'w09': (0, 0), 'w10': (1, 0), 'w11': (0, .8), 'w12': (.5, 0), 'w13': (.4, 0)}.items()]

# ---------------- the grid: s goes round the head (0 at the nose, seam behind), q from the crown down to the collar
DROP, QM, BACK = .19, .45, .085      # collar below the eyes; q at eye height; the head's axis behind the eyes
LODS = [(np.linspace(-1, 1, 29), [0, .07, .14, .21, .28, .34, .40, .45, .50, .55, .60, .64, .69, .735, .77, .80, .86, .93, 1.]),
        (np.linspace(-1, 1, 15), [0, .13, .27, .40, .50, .64, .755, .83, 1.]),
        (np.array([-1, -.62, -.25, 0, .25, .62, 1.]), [0, .2, .45, .75, 1.])]
azimuth = lambda s: np.pi * (.45 * s + .55 * s ** 3)        # five times as dense on the face as behind

def rays(s, q):
    """origin (from the point between the eyes) and direction of the grid point (s, q)"""
    a, up = azimuth(s), np.clip(1 - q / QM, 0, 1) * np.pi / 2
    o = np.stack([0 * a, -np.clip((q - QM) / (1 - QM), 0, 1) * DROP, 0 * a - BACK], -1)
    return o, np.stack([np.sin(a) * np.cos(up), np.sin(up), np.cos(a) * np.cos(up)], -1)

S, Q = np.linspace(-1, 1, 97), np.linspace(0, 1, 73)        # the fine grid every level of detail is read from
SS, QQ = np.meshgrid(S, Q)
O, D = rays(SS, QQ)
GRID = np.arange(SS.size).reshape(SS.shape)
quad = np.stack([GRID[:-1, :-1], GRID[1:, :-1], GRID[1:, 1:], GRID[:-1, 1:]], -1).reshape(-1, 4)
TRIS = np.concatenate([quad[:, [0, 1, 2]], quad[:, [0, 2, 3]]])

def farthest(tri):
    """distance along each grid ray to the outermost surface it crosses (0: none)"""
    out = np.zeros(SS.shape)
    a, e1, e2 = tri[:, 0], tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    for j in range(len(Q)):
        # a row's rays share a height and an elevation: only triangles that reach that elevation can be hit
        o, d = O[j], D[j]
        rel = tri - (0, o[0, 1], -BACK)
        el = np.arctan2(rel[..., 1], np.hypot(rel[..., 0], rel[..., 2]))
        up = np.arcsin(np.clip(d[0, 1], -1, 1))
        k = (el.min(1) - .12 <= up) & (el.max(1) + .12 >= up)
        if not k.any(): continue
        d_, t_ = d[:, None], o[:, None] - a[k][None]
        p = np.cross(d_, e2[k][None]); det = (p * e1[k][None]).sum(-1)
        inv = 1 / np.where(np.abs(det) < 1e-12, np.inf, det)
        u = (t_ * p).sum(-1) * inv; c = np.cross(t_, e1[k][None]); v = (d_ * c).sum(-1) * inv; t = (e2[k][None] * c).sum(-1) * inv
        out[j] = np.where((u >= -1e-4) & (v >= -1e-4) & (u + v <= 1 + 1e-4), t, 0).max(1)
    return np.maximum(out, 0)

def classes(rgb):
    return seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb))).category_mask.numpy_view().reshape(rgb.shape[:2]).copy()

def normals_of(P):
    """outward normals of a fine-grid surface"""
    n = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))
    n *= np.sign((n * D).sum(-1, keepdims=True) + 1e-12)
    n = gaussian_filter(n, (1, 1, 0))
    n[0] = (0, 1, 0)
    return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)

def at(img, s, q):
    """bilinear read of a fine-grid array at (s, q)"""
    x = np.interp(s, S, np.arange(len(S))).astype(np.float32); y = (np.asarray(q) * (len(Q) - 1)).astype(np.float32)
    return cv2.remap(img.astype(np.float32), x, np.broadcast_to(y, x.shape).astype(np.float32), cv2.INTER_LINEAR)

lin, smooth, sample = F['lin'], F['smooth'], F['sample']
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)

def photos(pid, folder):
    return [cv2.resize(cv2.cvtColor(cv2.imread(f'{folder}/{pid}_{v}.jpg'), cv2.COLOR_BGR2RGB), (1024, 1024), interpolation=cv2.INTER_AREA)
            for v in ('front', 'a', 'b')]

# the fit takes a minute a head and nothing below changes it: keep it, and run four at a time
if FIT:
    for pid, folder, (european, asian) in (p for p in PEOPLE if p[0] in FIT):
        P = [F['landmarks'](p) for p in photos(pid, folder)]
        F['landmarks_on'](F['V0'] + european * F['SHAPE']['cauc'] + asian * F['SHAPE']['asian'])
        moved, cams, _ = F['solve'](P)
        np.savez(CACHE / f'{pid}.npz', V=F['V'] + F['warp'](moved), cams=np.array(cams), P=np.array(P))
        print('fitted', pid, flush=True)
    sys.exit()
CACHE.mkdir(parents=True, exist_ok=True)
todo = [p[0] for p in PEOPLE if not (CACHE / f'{p[0]}.npz').exists()]
workers = [subprocess.Popen([sys.executable, '-I', __file__, *sys.argv[1:4], '--fit', *todo[k::4]],   # below-normal priority starves them on Windows
                            env={**os.environ, 'OMP_NUM_THREADS': '2', 'OPENBLAS_NUM_THREADS': '2'}) for k in range(min(4, len(todo)))]
assert not any([w.wait() for w in workers]), 'a fit failed'

TILE = 256
atlas = np.zeros((TILE * 4, TILE * 8, 4), np.uint8)
people, verts, norms = [], [], []

for index, (pid, folder, _) in enumerate(PEOPLE):
    photo = photos(pid, folder)
    fit = np.load(CACHE / f'{pid}.npz')
    V, cams, P = fit['V'], fit['cams'], fit['P']
    E = (V[F['EYES'][0]].mean(0) + V[F['EYES'][1]].mean(0)) / 2
    mesh = V[np.concatenate([F['FH'], F['FE']])] - E

    cm = [classes(p) for p in photo]
    brow = [P[v][F['BROW_L'] + F['BROW_R'], 1].min() for v in range(3)]
    above = [np.arange(1024)[:, None] < brow[v] for v in range(3)]
    hairish = [((c == HAIR) | (((c == CLOTHES) | (c == OTHER)) & above[v])).astype(np.float32) for v, c in enumerate(cm)]   # a beanie counts
    body = [((c != 0) & ~((c == CLOTHES) & ~above[v])).astype(np.float32) for v, c in enumerate(cm)]                         # a shirt does not

    def seen(mask, v, X):
        q, Xc, M, _ = F['project'](cams[v], X + E)
        k = np.clip(q.astype(int), 0, 1023)
        return mask[k[:, 1], k[:, 0]], M

    # bare head: the fitted mesh. Below the jaw it is a neck that tucks into the collar, not shoulders
    r = farthest(mesh)
    r = np.where(r > 0, r, median_filter(r, 5))
    jaw = int(np.searchsorted(Q, .83))
    r[jaw:] = np.minimum(r[jaw:], r[jaw] * np.linspace(1, .9, len(Q) - jaw)[:, None])
    r[0] = r[0].mean()
    bare = O + D * r[..., None]
    n0 = normals_of(bare)

    # where hair covers it (the front half is seen; behind copies the side)
    got, total = np.zeros(SS.size), np.zeros(SS.size)
    for v in range(3):
        value, M = seen(hairish[v], v, bare.reshape(-1, 3))
        w = np.clip(-(n0.reshape(-1, 3) @ M.T)[:, 2] - .15, 0, 1) ** 2 * (2 if v == 0 else 1)
        got += w * value; total += w
    h = (got / (total + 1e-9)).reshape(SS.shape)
    A = azimuth(SS)
    side = np.radians(100)
    edge = [int(np.argmin(np.abs(azimuth(S) - sg * side))) for sg in (-1, 1)]

    # how far the hair stands off, per row and side, from the front photograph's outline
    step = np.arange(0, .1, .003)
    thick = np.zeros((len(Q), 2))
    for i, sg in enumerate((-1, 1)):
        k = int(np.argmin(np.abs(azimuth(S) - sg * np.pi / 2)))
        line = O[:, k, None] + D[:, k, None] * (r[:, k, None] + step)[..., None]
        value = seen(hairish[0], 0, line.reshape(-1, 3))[0].reshape(len(Q), len(step))
        thick[:, i] = (value * step).max(1)
    top = O[0, 0] + np.array([0, 1., 0]) * (r[0, 0] + step)[:, None]
    thick[0] = (seen(hairish[0], 0, top)[0] * step).max()
    thick = gaussian_filter(median_filter(thick, (5, 1)), (1.5, 0))
    long_ = thick.max(1) > .006
    for j in range(len(Q)):
        behind = np.abs(A[j]) > side
        h[j, behind] = np.where(A[j, behind] < 0, h[j, edge[0]], h[j, edge[1]])
        if long_[j] and Q[j] < .9: h[j, behind] = 1
    h = gaussian_filter(h, (1., 1.5))
    cap = int(.17 * (len(Q) - 1))               # no camera sees the crown: it has hair if the ring below it has
    h[:cap] = np.maximum(h[:cap], np.median(h[cap]))
    mix = .5 + .5 * np.sin(A)
    t = (thick[:, 0, None] * (1 - mix) + thick[:, 1, None] * mix) * smooth(h, .25, .7)
    # a hull: nothing stands where a photograph shows the backdrop
    for v in range(3):
        outside = seen(body[v], v, (O + D * (r + t)[..., None]).reshape(-1, 3))[0].reshape(SS.shape) < .5
        t = np.where(outside, t * .6, t)
    t = gaussian_filter(t, (.8, 1.))
    t[0] = t[0].mean()
    surf = O + D * (r + t)[..., None]
    normal = normals_of(surf)

    # the face tile
    ts, tq = np.meshgrid((np.arange(TILE) + .5) / TILE * 2 - 1, (np.arange(TILE) + .5) / TILE)
    X = at(surf, ts, tq).reshape(-1, 3)
    Nn = at(normal, ts, tq).reshape(-1, 3); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9
    hm = at(h, ts, tq).reshape(-1)
    cols, ws, hairs = [], [], []
    for v in range(3):
        q, Xc, M, _ = F['project'](cams[v], X + E)
        qf, Xf, _, _ = F['project'](cams[v], surf.reshape(-1, 3) + E)
        zbuf = F['raster'](qf[TRIS], Xf[:, 2][TRIS], 1024, 1024)[2]
        px = np.clip(q.astype(int), 0, 1023)
        vis = smooth(zbuf[px[:, 1], px[:, 0]] + .012 - Xc[:, 2], 0, .008)
        fg = cv2.GaussianBlur(cv2.erode(body[v], np.ones((7, 7), np.uint8)), (0, 0), 2)
        w = vis * np.clip(-(Nn @ M.T)[:, 2] - .12, 0, 1) ** 3 * sample(fg, q) * (2.5 if v == 0 else 1)
        cols.append(lin(np.clip(sample(photo[v].astype(np.float32) / 255, q), 0, 1))); ws.append(w)
        hairs.append(sample(hairish[v], q))
    for v in (1, 2):                      # the side lamps sat differently: match them to the front where both see
        both = (ws[0] > .03) & (ws[v] > .03)
        if both.sum() > 50: cols[v] *= np.median(cols[0][both] / (cols[v][both] + .004), axis=0).clip(.7, 1.4)
    total = sum(ws)
    col = sum(c * w[:, None] for c, w in zip(cols, ws)) / (total[:, None] + 1e-12)
    hair = sum(c * w for c, w in zip(hairs, ws)) / (total + 1e-12)
    known = smooth(total, .004, .03)
    # no camera sees the back of a head, and copying the side there painted it with ear and cheek: whoever has hair
    # on the crown has it down to the nape behind
    if np.median(h[cap]) > .5:
        nape = (smooth(np.abs(azimuth(ts)), 1.9, 2.4) * (1 - smooth(tq, .68, .76))).reshape(-1)
        known = known * (1 - nape); hm = np.maximum(hm, nape)
    hair = hair * known + smooth(hm, .3, .7) * (1 - known)

    away = 1 - F['polys'](P[0], [F['LIPS'], F['BROW_L'], F['BROW_R'], F['EYE_L'], F['EYE_R'], F['NOSTRILS']], 4)
    skin_px = (cm[0] == 3) & (away > 0) & (F['polys'](P[0], [np.arange(468)]) > 0)
    tone = np.median(lin(photo[0][skin_px] / 255.), axis=0)
    strands = col[(hair > .8) & (known > .9)]
    hair_tone = np.median(strands, axis=0) if len(strands) > 200 else tone * .3
    # what no camera saw: hair with strands in it, or skin
    rng = np.random.default_rng(index)
    noise = cv2.resize(rng.random((48, 200)).astype(np.float32), (TILE, TILE), interpolation=cv2.INTER_LINEAR).reshape(-1)
    cover = smooth(hm, .3, .7)[:, None]
    fill = hair_tone * (1 + .7 * (noise[:, None] - .5)) * cover + tone * .85 * (1 - cover)
    col = col * known[:, None] + fill * (1 - known[:, None])

    y, x = index // 8 * TILE, index % 8 * TILE
    atlas[y:y + TILE, x:x + TILE, :3] = (srgb(col).reshape(TILE, TILE, 3) * 255 + .5).astype(np.uint8)[:, :, ::-1]
    atlas[y:y + TILE, x:x + TILE, 3] = (np.clip(hair, 0, 1).reshape(TILE, TILE) * 255).astype(np.uint8)

    female = pid.startswith('w')
    pos, nor = [], []
    for cols_, rows in LODS:
        ls, lq = np.meshgrid(cols_, rows)
        grow = 1.06 if len(cols_) < 9 else 1.        # a few flat faces cut inside the round head
        p = at(surf, ls, lq).reshape(-1, 3) * grow
        m = at(normal, ls, lq).reshape(-1, 3)
        pos.append(p * (.94 if female else 1)); nor.append(m / (np.linalg.norm(m, axis=1, keepdims=True) + 1e-9))
    verts.append(np.concatenate(pos)); norms.append(np.concatenate(nor))
    people.append(dict(id=pid, female=female, tone=[round(float(c), 4) for c in tone]))
    print(pid, 'tone', people[-1]['tone'], 'seen', round(float((known > .5).mean()), 2), 'hair out', round(float(thick.max()), 3), flush=True)

OUT.mkdir(parents=True, exist_ok=True); WORK.mkdir(parents=True, exist_ok=True)
cv2.imwrite(str(WORK / 'heads.png'), atlas)
pos = np.round(np.array(verts) * 10000).astype(np.int16)
(OUT / 'heads.bin').write_bytes(pos.tobytes() + np.round(np.array(norms) * 127).astype(np.int8).tobytes())
(OUT / 'heads.json').write_text(json.dumps(dict(
    verts=pos.shape[1], people=people,
    lods=[dict(s=[round(float(a), 4) for a in c], q=list(map(float, r))) for c, r in LODS]), separators=(',', ':')))
print('heads', len(people), 'verts', pos.shape[1])
