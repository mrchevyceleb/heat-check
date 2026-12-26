# Fits the base head to three fictional portraits (faces/<id>_{front,a,b}.jpg)
# and projects them into a face map in the head's own MakeHuman UVs.
# Run from the repo root with _tmp/base.npz (build.py writes it) and MediaPipe's model at
# _tmp/mp/face_landmarker.task:
#   _tmp/fv/bin/python tools/vr/athlete/face.py f01 [f02 ...]    (venv: mediapipe numpy scipy opencv; Scripts/python.exe on Windows)
# Writes faces/<id>.npz (shape, for build.py), assets/vr/athlete/faces/<id>.webp and assets/vr/athlete/faces.json.
#
# The map holds skin colour as a ratio to the man's own mean skin, so tone stays the game's choice: RGB is
# sqrt(ratio / 2), alpha is how far the photograph is trusted.
import sys, os, json, numpy as np, cv2, mediapipe as mp
from scipy.optimize import least_squares
from scipy.interpolate import RBFInterpolator
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision

SRC, OUT, DBG = 'tools/vr/athlete/faces', 'assets/vr/athlete', '_tmp/face'
os.makedirs(OUT + '/faces', exist_ok=True); os.makedirs(DBG, exist_ok=True)
SIZE = 1024
PIVOT = np.array([0, 1.86, .05])
FLIP = np.diag([1., -1., -1.])

# ---------------- the base head
d = np.load('_tmp/base.npz')
V = V0 = d['v']
# A near-frontal portrait cannot say how far a nose bridge, a brow or a lid stands out, so each head is fitted on the
# base with the ancestry shape its portrait shows (european, east asian); the landmarks then do the rest.
SHAPE = dict(zip((str(n) for n in d['mn']), d['md']))
ANCESTRY = {'f04': (.4, 0), 'f05': (.45, .2), 'f06': (0, 1), 'f07': (.8, 0), 'f08': (1, 0), 'f09': (1, 0), 'f10': (1, 0), 'f12': (.1, .75), 'f13': (.6, 0)}
tri = lambda q: np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
FB, FT, FE = tri(d['fb']), tri(d['fbt']), tri(d['fe'])
UV = d['vt'][FT]
head = (V[FB, 1].min(1) > 1.62) & (np.abs(V[FB, 0]).max(1) < .2)
FH, UVH = FB[head], UV[head]
half = len(d['fe']) // 2
EYES = [np.unique(d['fe'][:half]), np.unique(d['fe'][half:])]

def normals(P, F):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    out = np.zeros_like(P)
    for k in range(3): np.add.at(out, F[:, k], n)
    return out / (np.linalg.norm(out, axis=1, keepdims=True) + 1e-12)

def raster(pts, z, H, W):
    """pts: (T,3,2) pixel corners; z: (T,3) depth (nearest wins) or None. Returns triangle id and barycentrics."""
    tid, bary, depth = np.full((H, W), -1), np.zeros((H, W, 3)), np.full((H, W), np.inf)
    for t, p in enumerate(pts):
        x0, y0 = np.maximum(np.floor(p.min(0)).astype(int), 0)
        x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 1, (W, H))
        if x1 <= x0 or y1 <= y0: continue
        xs, ys = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        (ax, ay), (bx, by), (cx, cy) = p
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-9: continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den
        w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den
        w2 = 1 - w0 - w1
        hit = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        if z is not None:
            zz = w0 * z[t, 0] + w1 * z[t, 1] + w2 * z[t, 2]
            hit &= zz < depth[y0:y1, x0:x1]
            depth[y0:y1, x0:x1][hit] = zz[hit]
        tid[y0:y1, x0:x1][hit] = t
        bary[y0:y1, x0:x1][hit] = np.stack([w0, w1, w2], -1)[hit]
    return tid, bary, depth

# ---------------- cameras: [rotation vector, translation]; a portrait lens, the same for every photograph
FOCAL = 2800.
def project(cam, X):
    M = FLIP @ cv2.Rodrigues(cam[:3])[0]
    Xc = (X - PIVOT) @ M.T + cam[3:6]
    return FOCAL * Xc[:, :2] / Xc[:, 2:3] + 512, Xc, M, FOCAL

def start_cam(yaw): return np.array([0, yaw, 0, 0, 0, 1.1], float)

def fit_cam(cam, X, P, w):
    def res(c):
        return ((project(c, X)[0] - P) * np.sqrt(w)[:, None]).ravel()
    return least_squares(res, cam, loss='soft_l1', f_scale=4).x

# ---------------- MediaPipe
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=mpp.BaseOptions(model_asset_buffer=open('_tmp/mp/face_landmarker.task', 'rb').read()), num_faces=1))
EDGES = np.array([(c.start, c.end) for c in vision.FaceLandmarksConnections.FACE_LANDMARKS_TESSELATION])
EYE_L = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]     # image left
EYE_R = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]
LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
BROW_L = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46]
BROW_R = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]
NOSTRILS = [2, 97, 98, 64, 48, 115, 220, 45, 4, 275, 440, 344, 278, 294, 327, 326]
N = 468

def landmarks(rgb):
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    if not r.face_landmarks: raise SystemExit('no face found')
    return np.array([(p.x * rgb.shape[1], p.y * rgb.shape[0]) for p in r.face_landmarks[0]])

# ---------------- where the landmarks sit on the base head: detect them on our own render of it, through the same
# camera as the photograph, so that whatever the detector does at that angle cancels out
SKIN = cv2.cvtColor(cv2.imread('assets/tex/skin_tan.webp'), cv2.COLOR_BGR2RGB)
def seen_points(cam, disp=0):
    F = np.concatenate([FH, FE])
    Vd = V + disp
    q, Xc, _, _ = project(cam, Vd)
    tid, bary, _ = raster(q[F], Xc[:, 2][F], SIZE, SIZE)
    on = tid >= 0
    pos = np.zeros((SIZE, SIZE, 3)); pos[on] = (V[F[tid[on]]] * bary[on][:, :, None]).sum(1)      # on the unmoved head
    nrm = np.zeros((SIZE, SIZE, 3)); vn = normals(Vd, F); nrm[on] = (vn[F[tid[on]]] * bary[on][:, :, None]).sum(1)
    img = np.full((SIZE, SIZE, 3), 128.)
    skin = on & (tid < len(FH))
    uv = (UVH[tid[skin]] * bary[skin][:, :, None]).sum(1)
    h, w = SKIN.shape[:2]
    img[skin] = SKIN[((1 - uv[:, 1]) * (h - 1)).astype(int), (uv[:, 0] * (w - 1)).astype(int)]
    eye = on & (tid >= len(FH))
    for vs in EYES:
        c = V[vs].mean(0); p = pos[eye] - c; ang = np.arccos(np.clip(p[:, 2] / (np.linalg.norm(p, axis=1) + 1e-9), -1, 1))
        mine = np.linalg.norm(p, axis=1) < .025
        col = np.where(ang[:, None] < .22, (20, 14, 10), np.where(ang[:, None] < .5, (80, 48, 28), (215, 205, 198)))
        cur = img[eye]; cur[mine] = col[mine]; img[eye] = cur
    light = np.array([.2, .35, 1.]); light /= np.linalg.norm(light)
    img[on] *= (.45 + .6 * np.clip(nrm[on] @ light, 0, 1))[:, None]
    P = landmarks(np.clip(img, 0, 255).astype(np.uint8))
    ys, xs = np.nonzero(on)
    L = np.zeros((len(P), 3))
    for k, (x, y) in enumerate(P):      # silhouette points can fall just off the mesh: take the nearest covered pixel
        i = np.argmin((xs + .5 - x) ** 2 + (ys + .5 - y) ** 2)
        L[k] = pos[ys[i], xs[i]]
    return L

def landmarks_on(head):
    global V, L3, LN
    V = head
    L3 = seen_points(start_cam(0))
    VN = normals(V, np.concatenate([FB, FE]))
    LN = np.array([VN[np.argmin(((V - p) ** 2).sum(1))] for p in L3[:N]])

landmarks_on(V0)
# every map puts its brows where the base head's are, so hairs grown on them land on the photographed ones
BROW = [float(L3[BROW_L + BROW_R, 1].mean()), float((L3[[70, 63, 105, 66, 107], 1].mean() - L3[[46, 53, 52, 65, 55], 1].mean()) / 2)]

# ---------------- solve the landmarks' displacement together with the three cameras
def solve(P):
    D = np.zeros((N, 3))
    X = [L3[:N]] * 3
    cams = [fit_cam(start_cam(yaw), L3[:N], P[v][:N], np.ones(N)) for v, yaw in enumerate((0, -.7, .7))]
    weight = [1., .55, .55]
    E = EDGES[(EDGES < N).all(1)]
    lap = np.zeros((N, N))
    for a, b in E:
        lap[a, a] += 1; lap[b, b] += 1; lap[a, b] -= 1; lap[b, a] -= 1
    lam, mu = 1.6, np.array([.03, .03, .09])
    for rnd in range(4):
        disp = warp(D) if rnd else 0
        X = [seen_points(cams[v], disp)[:N] for v in range(3)]
        for it in range(6):
            A = np.kron(lam * lap / 2, np.eye(3)) + np.diag(np.tile(mu, N))
            rhs = np.zeros(N * 3)
            for v in range(3):
                M = FLIP @ cv2.Rodrigues(cams[v][:3])[0]
                fc = np.clip((-(LN @ M.T)[:, 2] - .12) / .5, .03, 1)
                cams[v] = fit_cam(cams[v], X[v] + D, P[v][:N], fc)
                q, Xc, M, f = project(cams[v], X[v] + D)
                r = (P[v][:N] - q) * (Xc[:, 2] / f)[:, None]          # metres
                hub = np.minimum(1, .0035 / (np.linalg.norm(r, axis=1) + 1e-9))
                w = weight[v] * fc * hub
                for k in range(N):
                    J = np.array([[1, 0, -Xc[k, 0] / Xc[k, 2]], [0, 1, -Xc[k, 1] / Xc[k, 2]]]) @ M
                    A[k * 3:k * 3 + 3, k * 3:k * 3 + 3] += w[k] * J.T @ J
                    rhs[k * 3:k * 3 + 3] += w[k] * J.T @ (J @ D[k] + r[k])
            D = np.linalg.solve(A, rhs).reshape(N, 3)
        err = [np.median(np.linalg.norm(project(cams[v], X[v] + D)[0] - P[v][:N], axis=1)) for v in range(3)]
        print(f'  round {rnd}: reprojection px', ' '.join(f'{e:.1f}' for e in err), ' yaw', ' '.join(f'{np.degrees(c[1]):.0f}' for c in cams),
              ' distance', ' '.join(f'{c[5]:.2f}' for c in cams), ' largest move mm', round(float(np.linalg.norm(D, axis=1).max()) * 1000, 1))
    # lids travel with their eye, so the eyeball behind them still fits
    for ids in (EYE_L, EYE_R):
        m = D[ids].mean(0); D[ids] = m + .3 * (D[ids] - m)
    return D, cams, X

# ---------------- carry the landmarks' movement to the whole head
def warp(D):
    X = L3[:N]
    far = np.nonzero((V[:, 1] > 1.64) & (np.abs(V[:, 0]) < .14) & ((V[:, 2] < .035) | (V[:, 1] > 1.962) | (V[:, 1] < 1.735)))[0]
    far = far[np.random.default_rng(3).permutation(len(far))[:260]]
    far = far[[np.linalg.norm(X - V[i], axis=1).min() > .012 for i in far]]
    f = RBFInterpolator(np.concatenate([X, V[far]]), np.concatenate([D, np.zeros((len(far), 3))]), kernel='linear', smoothing=2e-4)
    out = np.zeros_like(V)
    near = np.nonzero((V[:, 1] > 1.69) & (np.abs(V[:, 0]) < .14))[0]
    fade = np.clip((V[near, 1] - 1.70) / .045, 0, 1) * np.clip((V[near, 2] - .0) / .05, 0, 1)
    out[near] = f(V[near]) * fade[:, None]
    for vs, ids in zip(sorted(EYES, key=lambda s: V[s, 0].mean()), (EYE_L, EYE_R)): out[vs] = D[ids].mean(0)
    return out

# ---------------- the face map
def crop_rect():                      # measured on the base head: the game reads every face through one rect
    vn = normals(V0, FB)[FH]
    front = (V0[FH, 1].min(1) > 1.725) & (V0[FH, 1].max(1) < 1.975) & (vn[:, :, 2].mean(1) > -.3) & (V0[FH, 2].mean(1) > .03)
    at = UVH.mean(1)                  # the head is one island; a few mouth and neck triangles map elsewhere
    front &= (np.abs(at - np.median(at[front], axis=0)) < .2).all(1)
    lo, hi = UVH[front].reshape(-1, 2).min(0) - .004, UVH[front].reshape(-1, 2).max(0) + .004
    return [float(lo[0]), float(lo[1]), float(hi[0] - lo[0]), float(hi[1] - lo[1])]

lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def sample(img, q):
    x, y = (np.pad(q[:, k].astype(np.float32) - .5, (0, -len(q) % 4096)).reshape(-1, 4096) for k in (0, 1))     # remap's rows are short
    out = cv2.remap(img, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    return out.reshape((-1,) + out.shape[2:])[:len(q)]

def sh(n):
    x, y, z = n.T
    return np.stack([np.ones_like(x), x, y, z, x * y, y * z, x * z, x * x - y * y, 3 * z * z - 1], 1)

def polys(P, groups, grow=0):
    m = np.zeros((SIZE, SIZE), np.uint8)
    for g in groups: cv2.fillConvexPoly(m, cv2.convexHull(P[g].astype(np.int32)), 1)
    return cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=grow) if grow else m

def blur(img, weight, sigma):
    a = cv2.GaussianBlur(img * weight[..., None], (0, 0), sigma); b = cv2.GaussianBlur(weight, (0, 0), sigma)
    return a / (b[..., None] + 1e-8)

# shine is the light's colour, not the skin's: where plain skin is brighter than usual and paler than usual,
# take out the white that was added
def deshine(img, P, away):
    c = lin(img)
    skin = (polys(P, [np.arange(N)]) > 0) & (away > .5)
    m = np.median(c[skin], axis=0)
    lum = c @ np.float32([.2126, .7152, .0722])
    white = c[..., 0] - (c[..., 0] - c[..., 2]) / max(m[0] - m[2], 1e-3) * m[0]
    white = np.clip(np.minimum(white, lum - np.median(lum[skin]) * 1.05), 0, None)
    white = cv2.GaussianBlur(white.astype(np.float32), (0, 0), 2) * cv2.GaussianBlur(away, (0, 0), 4)
    out = np.clip(c - .85 * white[..., None], 0, 1)
    return np.where(out <= .0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - .055).astype(np.float32)

def make(fid):
    print(fid)
    photo = [cv2.cvtColor(cv2.imread(f'{SRC}/{fid}_{n}.jpg'), cv2.COLOR_BGR2RGB) for n in ('front', 'a', 'b')]
    photo = [cv2.resize(p, (SIZE, SIZE), interpolation=cv2.INTER_AREA) for p in photo]
    P = [landmarks(p) for p in photo]
    P0 = P[0]                                                       # 478 points: the last ten are the irises
    european, asian = ANCESTRY.get(fid, (0, 0))
    race = european * SHAPE['cauc'] + asian * SHAPE['asian']
    landmarks_on(V0 + race)
    D, cams, L = solve(P)
    disp = warp(D)
    Vf = V + disp
    F = np.concatenate([FH, FE])
    vn = normals(Vf, np.concatenate([FB, FE]))

    rect = crop_rect()
    uvp = (UVH - rect[:2]) / rect[2:]
    uvp = np.stack([uvp[..., 0] * SIZE, (1 - uvp[..., 1]) * SIZE], -1)
    tid, bary, _ = raster(uvp, None, SIZE, SIZE)
    on = tid >= 0
    pick = lambda A: (A[FH[tid[on]]] * bary[on][:, :, None]).sum(1)
    X, X0, Nn = pick(Vf), pick(V), pick(vn)
    Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)

    rel, wts = [], []
    for v in range(3):
        q, Xc, M, f = project(cams[v], Vf)
        _, _, zbuf = raster(q[F], Xc[:, 2][F], SIZE, SIZE)
        # slide the photograph so its features land exactly on the mesh's
        M0 = FLIP @ cv2.Rodrigues(cams[v][:3])[0]
        at = project(cams[v], L[v] + D)[0]
        seen = -(LN @ M0.T)[:, 2] > .2
        slide = RBFInterpolator(at[seen], P[v][:N][seen] - at[seen], kernel='thin_plate_spline', smoothing=40.)
        qt, Xct, _, _ = project(cams[v], X)
        coarse = np.stack(np.meshgrid(np.arange(0, SIZE + 16, 16), np.arange(0, SIZE + 16, 16)), -1).reshape(-1, 2).astype(float)
        off = slide(coarse).reshape(SIZE // 16 + 1, SIZE // 16 + 1, 2)
        k = np.clip(qt / 16, 0, SIZE / 16 - 1e-3); i = k.astype(int); t = k - i
        o = (off[i[:, 1], i[:, 0]] * (1 - t[:, :1]) * (1 - t[:, 1:]) + off[i[:, 1], i[:, 0] + 1] * t[:, :1] * (1 - t[:, 1:])
             + off[i[:, 1] + 1, i[:, 0]] * (1 - t[:, :1]) * t[:, 1:] + off[i[:, 1] + 1, i[:, 0] + 1] * t[:, :1] * t[:, 1:])
        fit = np.clip(1 - (np.linalg.norm(o, axis=1) - 25) / 25, 0, 1)[:, None]
        src = qt + o * fit

        # the man against the grey wall, shrunk so no wall bleeds onto him
        img = photo[v].astype(np.float32) / 255
        wall = np.median(img[:40, :40].reshape(-1, 3), axis=0)
        fg = (np.abs(img - wall).sum(2) > .09).astype(np.uint8)
        fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        fg = cv2.GaussianBlur(cv2.erode(fg, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 2)

        px = np.clip(qt.astype(int), 0, SIZE - 1)
        vis = smooth(zbuf[px[:, 1], px[:, 0]] + .012 - Xct[:, 2], 0, .006)
        view = -(Nn @ M0.T)[:, 2]                  # how squarely the camera sees the texel
        w = vis * np.clip(view - .12, 0, 1) ** 3 * sample(fg, src) * (1.6 if v == 0 else 1.)
        away = 1 - np.clip(polys(P[v], [LIPS, BROW_L, BROW_R, EYE_L, EYE_R, NOSTRILS], 4).astype(np.float32), 0, 1)
        col = lin(np.clip(sample(deshine(img, P[v], away), src), 0, 1))

        # take the studio's light back out: fit it to plain skin, then divide
        lum = col @ (.2126, .7152, .0722)
        plain = (sample(away, src) > .5) & (w > .02) & (lum > .012) & (X0[:, 1] > 1.752) & (X0[:, 1] < 1.935) & (X0[:, 2] > .08)
        B = sh(Nn[plain]); y = np.log(lum[plain]); c = np.zeros(9); wr = np.ones(len(y))
        for _ in range(8):
            G = B * wr[:, None]
            c = np.linalg.solve(G.T @ B + np.eye(9) * len(y) * 2e-4, G.T @ y)
            wr = np.minimum(1, .18 / (np.abs(B @ c - y) + 1e-6))
        shade = np.exp(np.clip(sh(Nn) @ c - np.average(B @ c, weights=wr), -.7, .5))
        delit = col / (1 + .8 * (shade - 1))[:, None]
        cheek = plain & (X0[:, 1] > 1.80) & (X0[:, 1] < 1.94)
        mean = np.median(delit[cheek], axis=0)
        rel.append(delit / mean); wts.append(w)
        if v == 0: tone = mean
        print(f'  view {v}: skin mean {np.round(mean, 3)}, shading range {shade[plain].min():.2f}..{shade[plain].max():.2f}')
        dbg = photo[v].copy()
        for a, b in zip(at, P[v][:N]):
            cv2.circle(dbg, tuple(b.astype(int)), 2, (0, 255, 0), -1); cv2.circle(dbg, tuple(a.astype(int)), 2, (255, 0, 0), -1)
        cv2.imwrite(f'{DBG}/{fid}_lm{v}.jpg', dbg[:, :, ::-1])

    def plane(a):
        out = np.zeros((SIZE, SIZE) + a.shape[1:], np.float32); out[on] = a
        return out
    rel = [plane(r.astype(np.float32)) for r in rel]; wts = [plane(w.astype(np.float32)) for w in wts]
    total = sum(wts)
    # broad colour is blended softly between the views; detail comes from whichever view sees the spot best
    low = [blur(r, w + 1e-6, 9) for r, w in zip(rel, wts)]
    soft = [cv2.GaussianBlur(w, (0, 0), 12) for w in wts]
    lowm = sum(l * s[..., None] for l, s in zip(low, soft)) / (sum(soft) + 1e-8)[..., None]
    sharp = [cv2.GaussianBlur(w ** 6, (0, 0), 3) for w in wts]
    high = sum((r - l) * s[..., None] for r, l, s in zip(rel, low, sharp)) / (sum(sharp) + 1e-12)[..., None]
    # what is left of the broad shading would be lit twice by the game
    lum = (lowm @ np.array([.2126, .7152, .0722], np.float32)).astype(np.float32)
    broad = blur(lum[..., None], (total > .02).astype(np.float32), 55)[..., 0]
    out = lowm * np.clip(broad, .5, 1.8)[..., None] ** -.6 + high
    # the map multiplies the skin the game paints around it, so the front of the face has to average one, or the face
    # is worn lighter than its own neck and its nose and lips run off the top of the range
    front = (Nn[:, 2] > .6) & (X0[:, 1] > 1.80) & (X0[:, 1] < 1.94) & (X0[:, 2] > .08) & (total[on] > .02)
    level = float(np.median(out[on][front] @ np.float32([.2126, .7152, .0722])))
    out /= level; tone = tone * level
    print(f'  level {level:.2f}')

    # brow hair is deep and matte; in a flat-lit portrait it reads paler than it does on a face in a hall
    m = np.zeros((SIZE, SIZE), np.float32)
    for ids in (BROW_L, BROW_R):
        q = project(cams[0], L[0][ids] + D[ids])[0]
        box = np.zeros((SIZE, SIZE), np.uint8); cv2.fillConvexPoly(box, cv2.convexHull(q.astype(np.int32)), 1)
        at = np.clip(project(cams[0], X)[0].astype(int), 0, SIZE - 1)
        m = np.maximum(m, plane(box[at[:, 1], at[:, 0]].astype(np.float32) * (Nn[:, 2] > .2)))
    out *= 1 - .22 * cv2.GaussianBlur(m, (0, 0), 3)[..., None]

    # the irises, from the front portrait: a ring between pupil and lid, so no catchlight and no white
    iris = []
    for k in (468, 473):
        c = P0[k]; r = np.linalg.norm(P0[k + 1] - c)
        yy, xx = np.mgrid[0:SIZE, 0:SIZE]; d2 = np.hypot(xx - c[0], yy - c[1])
        iris.append(photo[0][(d2 > r * .45) & (d2 < r * .85) & (yy > c[1])])
    iris = np.median(lin(np.concatenate(iris) / 255.), axis=0)

    # eyes are their own meshes: what the photographs show there must not land on the lids
    az = np.degrees(np.arctan2(np.abs(X0[:, 0]), X0[:, 2] - .045))
    top = L3[10, 1]                  # the top of the forehead
    alpha = smooth(-az, -105, -78) * smooth(X0[:, 1], 1.75, 1.785) * smooth(-X0[:, 1], -(top + .012), -(top - .018))
    # a photograph never matches the painted skin exactly: towards its rim the broad colour eases back to plain skin,
    # leaving only the grain, so there is no edge to see
    keep = smooth(cv2.GaussianBlur(plane(alpha.astype(np.float32)), (0, 0), 28), .35, .95)[..., None]
    out = 1 + (out - high - 1) * keep + high
    # the portrait's own hair must not be painted on as skin: above the brows, what is far darker than the man's cheek
    # is left to the game's hair
    brows = max(L3[BROW_L, 1].max(), L3[BROW_R, 1].max())
    alpha *= 1 - smooth(X0[:, 1], brows + .014, brows + .03) * smooth(-(out[on] @ (.2126, .7152, .0722)), -.74, -.52)
    alpha = cv2.GaussianBlur(plane(alpha.astype(np.float32)), (0, 0), 6) * smooth(total, .004, .04)
    open_ = np.zeros(len(X0), np.float32)
    for ids in (EYE_L, EYE_R):
        c = L3[ids].mean(0); half_w = (L3[ids, 0].max() - L3[ids, 0].min()) / 2; half_h = (L3[ids, 1].max() - L3[ids, 1].min()) / 2
        q = (X0 - c) / (half_w * .96, half_h * .92, .02)
        open_ = np.maximum(open_, (smooth(-np.linalg.norm(q[:, :2], axis=1), -1.15, -.85) * (np.abs(q[:, 2]) < 1)).astype(np.float32))
    hole = (plane(open_) > .5).astype(np.uint8)
    enc = np.clip(np.sqrt(np.clip(out, 0, 2) / 2) * 255, 0, 255).astype(np.uint8)
    lidded = cv2.inpaint(enc, cv2.dilate(hole, np.ones((3, 3), np.uint8)), 6, cv2.INPAINT_TELEA)
    enc = np.where(hole[..., None] > 0, lidded, enc)
    # bleed past the island so filtering never picks up black
    empty = (~on).astype(np.uint8)
    enc = cv2.inpaint(enc, empty, 4, cv2.INPAINT_NS)
    rgba = np.dstack([enc[:, :, ::-1], (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    # the face is about 540 x 850 texels of the largest (2048) skin bake: nothing finer would ever be seen
    cv2.imwrite(f'{OUT}/faces/{fid}.webp', cv2.resize(rgba, (576, 896), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 90])

    ids = np.nonzero(np.abs(np.concatenate([disp, race], 1)).max(1) > 5e-5)[0]
    np.savez_compressed(f'{SRC}/{fid}.npz', i=ids.astype(np.int32), d=disp[ids].astype(np.float32), r=race[ids].astype(np.float32))

    # a check by eye: the fitted head wearing its map, seen by the same three cameras
    mapf = enc.astype(np.float32) / 255
    mapf = 2 * mapf * mapf
    for v in range(3):
        q, Xc, M, _ = project(cams[v], Vf)
        t2, b2, _ = raster(q[F], Xc[:, 2][F], SIZE, SIZE)
        img = np.full((SIZE, SIZE, 3), lin(np.float32(.5)))
        sk = (t2 >= 0) & (t2 < len(FH))
        uv = (uvp[t2[sk]] * b2[sk][:, :, None]).sum(1)
        inside = ((uv >= 0) & (uv < SIZE)).all(1)
        k = np.clip(uv.astype(int), 0, SIZE - 1)
        a = (alpha[k[:, 1], k[:, 0]] * inside)[:, None]
        img[sk] = tone * (mapf[k[:, 1], k[:, 0]] * a + (1 - a))
        eye = t2 >= len(FH); img[eye] = .02
        shown = np.clip(img, 0, 1) ** (1 / 2.2) * 255
        cv2.imwrite(f'{DBG}/{fid}_fit{v}.jpg', np.concatenate([shown[:, :, ::-1], shown[:, :, ::-1] * .5 + photo[v][:, :, ::-1] * .5, photo[v][:, :, ::-1]], 1).astype(np.uint8))
    return rect, {'tone': [round(float(x), 4) for x in tone], 'eye': [round(float(x), 4) for x in iris]}

meta = json.load(open(OUT + '/faces.json')) if os.path.exists(OUT + '/faces.json') else {'faces': {}}
for fid in sys.argv[1:]:
    rect, entry = make(fid)
    meta['rect'] = [round(x, 6) for x in rect]
    meta['brow'] = [round(x, 5) for x in BROW]
    meta['faces'][fid] = entry
json.dump(meta, open(OUT + '/faces.json', 'w'), separators=(',', ':'), sort_keys=True)
print('rect', meta['rect'])
