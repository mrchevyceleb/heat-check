# VR athlete pack: the same MakeHuman CC0 base motion's pipeline builds, with a finer face, first-person hands,
# a head-first UV atlas, more face morphs, visemes, strand lashes and two cheaper LODs.
# Run from the repo root:  blender -b -P tools/vr/athlete/build.py -- <mpfb data dir>
import bpy, numpy as np, json, math, os, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree

DATA = sys.argv[sys.argv.index('--') + 1].replace('\\', '/').rstrip('/') + '/'
sys.path.insert(0, os.path.abspath('tools/asset-pipeline'))
import human; human.D = DATA
from bl_common import mesh, yup, zup, reset
import shoe
reset(); os.makedirs('_tmp', exist_ok=True); os.makedirs('assets/vr/athlete', exist_ok=True)
NS = {'__name__': 'base'}
exec(compile(open('tools/asset-pipeline/build_base.py').read().replace("sys.path.insert(0,'tools')", ''), 'build_base', 'exec'), NS)
mix, ex, hm = NS['mix'], NS['ex'], NS['hm']
_, _, _, _, G = human.load_base()
d = np.load('_tmp/base.npz'); V = d['v']; VT = d['vt']; rn = [str(x) for x in d['names']]; RW = d['W']
man0 = json.load(open('assets/models/athlete.json')); blob0 = open('assets/models/athlete.bin', 'rb').read()
BONES = man0['bones']; BI = {b['n']: i for i, b in enumerate(BONES)}; NB = len(BONES); HD = {b['n']: np.array(b['h']) for b in BONES}
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x) - a) / (b - a), 0, 1))

# ---------------- morphs and expressions on the whole base mesh
MORPHS = {str(n): m for n, m in zip(d['mn'], d['md'])}
def signed(name, up, down): MORPHS['+' + name] = mix(**up); MORPHS['-' + name] = mix(**down)
signed('eyeSize', dict(eyes__eye_scale_incr=1.), dict(eyes__eye_scale_decr=1.))
signed('eyeGap', dict(eyes__eye_trans_out=.8), dict(eyes__eye_trans_in=.8))
signed('eyeTilt', dict(eyes__eye_corner2_up=.9, eyes__eye_corner1_down=.3), dict(eyes__eye_corner2_down=.9))
signed('noseLen', dict(nose__nose_scale_vert_incr=1.), dict(nose__nose_scale_vert_decr=1.))
signed('noseBridge', dict(nose__nose_hump_incr=.8, nose__nose_scale_depth_incr=.5), dict(nose__nose_curve_concave=.8, nose__nose_scale_depth_decr=.5))
signed('mouthW', dict(mouth__mouth_scale_horiz_incr=1.), dict(mouth__mouth_scale_horiz_decr=1.))
signed('chin', dict(chin__chin_height_incr=.6, chin__chin_prominent_incr=.7), dict(chin__chin_height_decr=.6, chin__chin_prominent_decr=.6))
signed('cheek', dict(cheek__cheek_bones_incr=1., cheek__cheek_trans_up=.4), dict(cheek__cheek_bones_decr=1.))
signed('forehead', dict(forehead__forehead_scale_vert_incr=.9), dict(forehead__forehead_scale_vert_decr=.9))
signed('jawW', dict(chin__chin_bones_incr=.8, chin__chin_width_incr=.5), dict(chin__chin_bones_decr=.8, chin__chin_width_decr=.5))
EXPS = {str(n): m for n, m in zip(d['en'], d['ed'])}
EXPS['oo'] = ex(mouth_pursing=.55, mouth_protusion=.5, mouth_open=.22)
EXPS['ee'] = ex(mouth_retraction=.55, mouth_part_later=.35, mouth_open=.18)
# faces fitted to photographs of men who do not exist (face.py) bring a head shape of their own: one more morph each
FIT = {}
for f in sorted(os.listdir('tools/vr/athlete/faces')):
    if f.endswith('.npz'):
        z = np.load('tools/vr/athlete/faces/' + f); race, fit = FIT[f[:-4]] = np.zeros_like(d['v']), np.zeros_like(d['v'])
        race[z['i']] = z['r']; fit[z['i']] = z['d']
# generated portraits crowd round an average man: each head's difference from that average is widened
mean = np.mean([fit for _, fit in FIT.values()], axis=0)
for k, (race, fit) in FIT.items(): MORPHS[k] = race + mean + 1.6 * (fit - mean)
# professional arms: the upper arm and the thick end of the forearm filled out round their own bones, leaving the
# shoulder (the jersey's armhole), elbow and wrist as they are. Player builds scale it.
at_ = dict(zip(rn, d['head'])); arms = np.zeros_like(V)
for s in 'lr':
    for a, b, ts, ks in ((f'upperarm_{s}', f'lowerarm_{s}', (0, .2, .42, .65, .88, 1), (0, 0, .13, .15, .05, .03)), (f'lowerarm_{s}', f'hand_{s}', (0, .22, .45, .72, .9, 1), (.03, .15, .11, .03, 0, 0))):
        A, axis = at_[a], at_[b] - at_[a]; t = (V - A) @ axis / (axis @ axis)
        arms += (V - A - t[:, None] * axis) * (np.interp(t, ts, ks) * RW[:, rn.index(a)])[:, None]
MORPHS['arms'] = arms
MN, EN = list(MORPHS), list(EXPS)
MD = np.stack([MORPHS[k] for k in MN]).astype(np.float32); ED = np.stack([EXPS[k] for k in EN]).astype(np.float32)

# ---------------- final weights (motion's twist split, same bone set)
BW = np.zeros((len(V), NB), np.float32)
for i, n in enumerate(rn):
    if n != 'Root': BW[:, BI[n]] += RW[:, i]
head_ = dict(zip(rn, d['head']))
for s in 'lr':
    for a, b, t in ((f'upperarm_{s}', f'lowerarm_{s}', f'uparmtw_{s}'), (f'lowerarm_{s}', f'hand_{s}', f'loarmtw_{s}')):
        A, B = head_[a], head_[b]; q = np.clip(((V - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1)
        k = sm(q, .12, .88) if t[0] == 'l' else 1 - sm(q, .15, .80)
        w = BW[:, BI[a]].copy(); BW[:, BI[t]] += w * k; BW[:, BI[a]] = w * (1 - k)
BW /= np.maximum(BW.sum(1, keepdims=True), 1e-6)

# ---------------- body faces left visible by the uniform and shoes (bl_assemble's rules)
fb, fbt = d['fb'], d['fbt']
def lift(path, start, end): s = open(path).read(); return s[s.index(start):s.index(end)]
g_ = {'np': np, 'sm': lambda x, a, b: sm(x, a, b), 'math': math}
exec(lift('tools/asset-pipeline/bl_garments.py', 'def jersey_f(p):', 'f=jersey_f(BV)'), g_)
jersey_f = g_['jersey_f']
def foot_frame():
    P = V[np.unique(fb)]; P = P[(P[:, 1] < .075) & (P[:, 0] > 0)]
    heel = P[P[:, 2] < P[:, 2].min() + .03].mean(0); toe = P[P[:, 2] > P[:, 2].max() - .045].mean(0)
    yaw = math.atan2(toe[0] - heel[0], toe[2] - heel[2]); ct = (heel + toe) / 2
    c, s = math.cos(yaw), math.sin(yaw); Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    off = np.array([ct[0], 0, ct[2]]) - Ry @ np.array([.002, 0, .090])
    return lambda P: (P - off) @ Ry + [0, shoe.SOLE, 0]
loc_ = foot_frame()
jfv = jersey_f(V); y = V[:, 1]; col = lambda *p: [i for i, n in enumerate(rn) if n.startswith(p)]
# the sides of the upper chest stay: a raised arm opens the armhole and looks straight at them
pit = (np.abs(V[:, 0]) > .10) & (y > 1.22)
hid = ((jfv < -.017) & (y > 1.10) & (y < 1.47) & ~pit) | ((y > .79) & (y < 1.16) & (np.abs(V[:, 0]) < .31) & (RW[:, col('hand_', 'lowerarm_')].sum(1) < .01))
fingers = RW[:, col('hand', 'thumb', 'index', 'middle', 'ring', 'pinky', 'lowerarm')].sum(1) > .01; hid &= ~fingers
Lm = np.where(V[:, :1] > 0, loc_(V), loc_(V * [-1, 1, 1])); hid |= (y < .20) & (Lm[:, 1] < shoe.rim_at(Lm[:, 0], Lm[:, 2]) - .020)
def face_normals(P, F):
    N = np.zeros_like(P)
    for f in F:
        p = P[list(f)]; k = np.cross(p[2] - p[0], p[3 % len(f)] - p[1]) if len(f) == 4 else np.cross(p[1] - p[0], p[2] - p[0])
        N[list(f)] += k
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
nr_ = face_normals(V, fb)
arm_ = RW[:, col('lowerarm', 'hand')].sum(1) > .02
ins = np.where(arm_, 0, (sm(-jfv, -.002, .012) * .011 + sm(-jfv, .012, .035) * .010) * (y > 1.08)) + np.where((y < 1.12) & (np.abs(V[:, 0]) < .31) & ~fingers, sm(y, .60, .70) * .010, 0)
P0 = (V - nr_ * ins[:, None]).astype(np.float32)
keep = [k for k, f in enumerate(fb) if not all(hid[f])]
F = [list(map(int, fb[k])) for k in keep]; T = [list(map(int, fbt[k])) for k in keep]

# regions: 0 body, 1 head and upper neck (hidden from yourself), 2 hands
hw = RW[:, col('hand_', 'thumb', 'index', 'middle', 'ring', 'pinky')].sum(1)
def region(f):
    if P0[f, 1].min() > 1.715 and np.abs(P0[f, 0]).max() < .15: return 1
    return 2 if hw[f].mean() > .5 else 0

# ---------------- crack-free Phong subdivision of picked quads
class Mesh:
    def __init__(s, P, T2, W, M, E, F, T, src):
        s.P, s.UV, s.W, s.M, s.E, s.F, s.T, s.src = P, T2, W, M, E, F, T, src
    def refine(s, pick, alpha=.75):
        P = s.P; N = face_normals(P, [f for f in s.F if len(f) == 4] + [f for f in s.F if len(f) == 3])
        edges = {}
        for k, f in enumerate(s.F):
            for a, b in zip(f, f[1:] + f[:1]): edges.setdefault((min(a, b), max(a, b)), []).append(k)
        split = {e for e, ks in edges.items() if any(pick[k] for k in ks)}
        new, uvs, em, tm, F, T, src, touched = [], [], {}, {}, [], [], [], []
        n0, t0 = len(P), len(s.UV)
        def vert(ids, curve):
            p = P[ids].mean(0)
            if curve: p = p + alpha * (np.stack([p - ((p - P[i]) @ N[i]) * N[i] for i in ids]).mean(0) - p)
            new.append((ids, p)); return n0 + len(new) - 1
        def tex(ids): uvs.append(s.UV[ids].mean(0)); return t0 + len(uvs) - 1
        def mid(a, b):
            e = (min(a, b), max(a, b))
            if e not in em: em[e] = vert([a, b], len(edges[e]) == 2 and all(pick[k] for k in edges[e]))
            return em[e]
        def tmid(a, b):
            e = (min(a, b), max(a, b))
            if e not in tm: tm[e] = tex([a, b])
            return tm[e]
        for k, (f, t) in enumerate(zip(s.F, s.T)):
            n = len(f); cut = [(min(f[j], f[(j + 1) % n]), max(f[j], f[(j + 1) % n])) in split for j in range(n)]
            if pick[k] and n == 4:
                c, tc = vert(list(f), True), tex(list(t))
                e = [mid(f[j], f[(j + 1) % 4]) for j in range(4)]; te = [tmid(t[j], t[(j + 1) % 4]) for j in range(4)]
                for j in range(4): F.append([f[j], e[j], c, e[(j + 3) % 4]]); T.append([t[j], te[j], tc, te[(j + 3) % 4]]); src.append(s.src[k]); touched.append(False)
            elif any(cut):
                ring, tring = [], []
                for j in range(n):
                    ring.append(f[j]); tring.append(t[j])
                    if cut[j]: ring.append(mid(f[j], f[(j + 1) % n])); tring.append(tmid(t[j], t[(j + 1) % n]))
                c, tc = vert(list(f), False), tex(list(t))
                for j in range(len(ring)): F.append([c, ring[j], ring[(j + 1) % len(ring)]]); T.append([tc, tring[j], tring[(j + 1) % len(ring)]]); src.append(s.src[k]); touched.append(True)
            else: F.append(f); T.append(t); src.append(s.src[k]); touched.append(False)
        ids = [i for i, _ in new]
        ext = lambda X, ax: np.concatenate([X, np.stack([X.take(i, ax).mean(ax) for i in ids], ax)], ax)
        out = Mesh(np.concatenate([P, np.array([p for _, p in new], np.float32)]), np.concatenate([s.UV, np.array(uvs)]), ext(s.W, 0), ext(s.M, 1), ext(s.E, 1), F, T, src)
        out.touched = touched
        return out

REG = [region(f) for f in F]
base = Mesh(P0, VT, BW, MD, ED, F, T, list(range(len(F))))
longest = [max(np.linalg.norm(P0[f[i]] - P0[f[(i + 1) % 4]]) for i in range(4)) for f in F]
# the head, and the bare shoulders and arms whose outline you see from a metre away
def limb(f): c = P0[f].mean(0); return abs(c[0]) > .17 and c[1] > 1.05
fine = base.refine([(REG[k] == 1 and longest[k] > .0095) or (REG[k] == 0 and longest[k] > .024 and limb(F[k])) for k in range(len(F))])
print('refined body quads', sum(1 for k in range(len(F)) if REG[k] == 0 and longest[k] > .024 and limb(F[k])))
FR = [REG[i] for i in fine.src]
hands = fine.refine([FR[k] == 2 and len(f) == 4 for k, f in enumerate(fine.F)], .8)
# faces touching the hand boundary are fan-split in `hands`, so your own view draws them from there
ringsrc = {hands.src[k] for k in range(len(hands.F)) if hands.touched[k] and REG[hands.src[k]] != 2}
isring = [fine.src[k] in ringsrc and FR[k] == 0 for k in range(len(fine.F))]

# ---------------- UV atlases: the skin's gives the head the most room; your own hands get one to themselves
def pack_uv(mesh_, faces, scales):
    uvl, poly = [], []
    for k in faces:
        sc, off = scales(k)
        poly.append([len(uvl) + i for i in range(len(mesh_.T[k]))]); uvl += [mesh_.UV[i] * sc + off for i in mesh_.T[k]]
    me = bpy.data.meshes.new('uv'); me.from_pydata(mesh_.P.tolist(), [], [mesh_.F[k] for k in faces])
    l = me.uv_layers.new(name='U'); l.data.foreach_set('uv', np.asarray(uvl, np.float32).ravel())
    o = bpy.data.objects.new('uv', me); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.context.scene.tool_settings.use_uv_select_sync = True
    bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    a = np.zeros(len(uvl) * 2, np.float32); o.data.uv_layers['U'].data.foreach_get('uv', a); a = a.reshape(-1, 2)
    bpy.data.objects.remove(o)
    out = [None] * len(mesh_.F)
    for k, p in zip(faces, poly): out[k] = a[p]
    return out
NEWUV = pack_uv(fine, range(len(fine.F)), lambda k: {0: (1., (0, 0)), 1: (2.3, (10, 0)), 2: (1.6, (30, 0))}[FR[k]])

# ---------------- pack
def split(P, F, U, order=None, U2=None, out2=None):
    """unique (vertex, uv) pairs; returns src vertex per out vertex, uvs, triangle indices per face in `order` groups"""
    key, src, uvs = {}, [], []
    groups = order or [range(len(F))]
    idx, ranges = [], []
    for g in groups:
        for k in g:
            q = []
            for c, (i, u) in enumerate(zip(F[k], U[k])):
                kk = (i, int(round(float(u[0]) * 8192)), int(round(float(u[1]) * 8192)))
                if kk not in key:
                    key[kk] = len(src); src.append(i); uvs.append(u)
                    if out2 is not None: out2.append(U2[k][c])
                q.append(key[kk])
            idx += [q[0], q[1], q[2]] + ([q[0], q[2], q[3]] if len(q) == 4 else [])
        ranges.append(len(idx))
    return np.array(src), np.array(uvs), np.array(idx), ranges

def curvature(P, N, idx):
    t = idx.reshape(-1, 3); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    # summed before dividing, so the slivers where a refined patch meets the coarse mesh cannot shout
    dp = P[e[:, 1]] - P[e[:, 0]]; bend = ((N[e[:, 1]] - N[e[:, 0]]) * dp).sum(1); span = (dp * dp).sum(1)
    s, w, n = np.zeros(len(P)), np.zeros(len(P)), np.zeros(len(P))
    for c in (0, 1): np.add.at(s, e[:, c], bend); np.add.at(w, e[:, c], span); np.add.at(n, e[:, c], 1)
    out = np.clip(s / (w + 1e-9), 0, 400)
    for _ in range(3):
        s = np.zeros(len(P))
        for a, b in ((0, 1), (1, 0)): np.add.at(s, e[:, a], out[e[:, b]])
        out = .5 * out + .5 * s / np.maximum(n, 1)
    return out

def old_mesh(name):
    e = man0['meshes'][name]
    def arr(a, dt): return np.frombuffer(blob0, dt, a[1], a[0])
    n = e['n']
    r = dict(P=arr(e['pos'], '<f4').reshape(n, 3).copy(), N=arr(e['nrm'], 'i1').reshape(n, 3) / 127, UV=arr(e['uv'], '<u2').reshape(n, 2) / 65535,
             ji=arr(e['ji'], 'u1').reshape(n, 4), jw=arr(e['jw'], 'u1').reshape(n, 4) / 255, idx=arr(e['idx'], '<u2').astype(int), M=np.zeros((len(MN), n, 3), np.float32))
    names = man0['morphs']
    for k, m in enumerate(e.get('morph', [])):
        if m: r['M'][MN.index(names[k]), arr(m['i'], '<u2')] = arr(m['d'], '<i2').reshape(-1, 3) / 200000
    W = np.zeros((n, NB), np.float32)
    for c in range(4): np.add.at(W, (np.arange(n), r['ji'][:, c]), r['jw'][:, c])
    r['W'] = W
    if 'ao' in e: r['ao'] = arr(e['ao'], 'u1') / 255
    if 'edge' in e: r['edge'] = arr(e['edge'], '<f4' if e['edge'][2] == 'f32' else 'u1')
    return r
garments = {k: old_mesh(k) for k in ('jersey', 'shorts', 'shoes')}

skin_order = [[k for k in range(len(fine.F)) if FR[k] == 0 and not isring[k]], [k for k in range(len(fine.F)) if isring[k]],
              [k for k in range(len(fine.F)) if FR[k] == 2], [k for k in range(len(fine.F)) if FR[k] == 1]]
ouv = []
src, uv, idx, ranges = split(fine.P, fine.F, NEWUV, skin_order, [fine.UV[t] for t in fine.T], ouv)
N_fine = face_normals(fine.P, fine.F)
def occluders():
    P = [fine.P]; F = [list(f) for f in fine.F]; n = len(fine.P)
    for g in garments.values():
        P.append(g['P']); F += [list(map(int, t + n)) for t in g['idx'].reshape(-1, 3)]; n += len(g['P'])
    return BVHTree.FromPolygons([tuple(c) for c in np.concatenate(P).tolist()], F)
TREE = occluders()
rng = np.random.default_rng(1); DIRS = rng.normal(size=(56, 3)); DIRS /= np.linalg.norm(DIRS, axis=1, keepdims=True)
def ao(P, N):
    out = np.ones(len(P))
    for i in range(len(P)):
        w = DIRS @ N[i]; ds = DIRS * np.sign(w)[:, None]; w = np.abs(w); o = Vector((P[i] + N[i] * .003).tolist()); occ = 0
        for k in range(len(ds)):
            h = TREE.ray_cast(o, Vector(ds[k].tolist()), .35)
            if h[0] is not None: occ += w[k] * (1 - h[3] / .35) ** .5
        out[i] = 1 - occ / w.sum()
    return out
sys.path.insert(0, os.path.abspath('tools/asset-pipeline'))
from hairline import field as hair_field

def part(mesh_, s, uvs, idx_, U=True):
    P = mesh_.P[s]; N = face_normals(mesh_.P, mesh_.F)[s]
    return dict(P=P, N=N, UV=uvs, W=mesh_.W[s], M=mesh_.M[:, s], E=mesh_.E[:, s], idx=idx_)
skin = part(fine, src, uv, idx)
skin['ao'] = ao(fine.P, N_fine)[src]; skin['cur'] = curvature(skin['P'], skin['N'], idx); skin['hair'] = hair_field(skin['P'])
skin['reg'] = np.zeros(len(src)); skin['ouv'] = np.array(ouv)
flat_regs = [FR[k] for g in skin_order for k in g]
cursor = 0
for k in [k for g in skin_order for k in g]:
    n = 6 if len(fine.F[k]) == 4 else 3
    skin['reg'][idx[cursor:cursor + n]] = FR[k]; cursor += n

# ---------------- first-person hands
hand_faces = [k for k in range(len(hands.F)) if REG[hands.src[k]] == 2 or hands.src[k] in ringsrc]
HUV = pack_uv(hands, hand_faces, lambda k: (1., (0, 0)))
houv = []
hs, huv, hidx, _ = split(hands.P, hands.F, HUV, [hand_faces], [hands.UV[t] for t in hands.T], houv)
hp = part(hands, hs, huv, hidx); hp['ouv'] = np.array(houv)
HN = face_normals(hands.P, hands.F)
hp['ao'] = ao(hands.P[hs], HN[hs]); hp['cur'] = curvature(hp['P'], hp['N'], hidx); hp['reg'] = np.full(len(hs), 2); hp['hair'] = np.full(len(hs), -60.)

# ---------------- cheaper LODs: Blender decimate, everything else re-read off the nearest source triangle
def barycentric(p, a, b, c):
    v0, v1, v2 = b - a, c - a, p - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; q = d00 * d11 - d01 * d01 + 1e-18
    v = (d11 * d20 - d01 * d21) / q; w = (d00 * d21 - d01 * d20) / q; r = np.clip([1 - v - w, v, w], 0, 1); return r / r.sum()
def decimate(src_, tris, name, body_first=0, rim=False):
    P = src_['P'].astype(np.float64); t = src_['idx'].reshape(-1, 3)
    # weld by position so the collapse does not tear UV seams apart
    key = {}; remap = np.array([key.setdefault(tuple(np.round(p, 5)), len(key)) for p in P]); W = np.zeros((len(key), 3))
    W[remap] = P; ft = remap[t]
    me = bpy.data.meshes.new(name); me.from_pydata(W.tolist(), [], ft.tolist())
    l = me.uv_layers.new(name='U'); l.data.foreach_set('uv', src_['UV'][t].astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / len(t)); m.use_collapse_triangulate = True
    if body_first:
        # a bare skull shows every facet from across the court and arms do not: arms and legs collapse first
        g = o.vertex_groups.new(name='body')
        for i, v in enumerate(W): g.add([i], float(1 - .9 * np.clip((v[1] - 1.70) / .03, 0, 1) * (abs(v[0]) < .15)), 'REPLACE')
        m.vertex_group = 'body'; m.vertex_group_factor = body_first
    if rim:
        # the openings keep their vertices (an edge between two weightless ones cannot collapse): a simplified armhole
        # or neckline cuts a zigzag through its own piping
        e, n = np.unique(np.sort(ft[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), 1), axis=0, return_counts=True)
        g = o.vertex_groups.new(name='rim'); g.add(list(range(len(W))), 1., 'REPLACE'); g.add(np.unique(e[n == 1]).tolist(), 0., 'REPLACE')
        m.vertex_group = 'rim'; m.vertex_group_factor = .01
        print(name, 'rim vertices', len(np.unique(e[n == 1])))
    dg =bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    nv = np.array([v.co for v in r.vertices]); faces = [list(p.vertices) for p in r.polygons]
    ru = np.zeros(len(r.loops) * 2, np.float32); r.uv_layers['U'].data.foreach_get('uv', ru); ru = ru.reshape(-1, 2)
    U = [ru[list(p.loop_indices)] for p in r.polygons]
    s, uvs, idx_, _ = split(nv, faces, U)
    bvh = BVHTree.FromPolygons([tuple(c) for c in W.tolist()], ft.tolist())
    back = np.zeros(len(key), int); back[remap] = np.arange(len(P))
    ids = np.zeros((len(nv), 3), int); bc = np.zeros((len(nv), 3))
    for i, p in enumerate(nv):
        _, _, f, _ = bvh.find_nearest(Vector(p.tolist())); a, b, c = back[ft[f]]; ids[i] = (a, b, c); bc[i] = barycentric(p, P[a], P[b], P[c])
    def pull(X): return (X[ids] * bc.reshape(len(nv), 3, *[1] * (X.ndim - 1))).sum(1)
    out = dict(P=nv[s].astype(np.float32), N=face_normals(nv, faces)[s], UV=uvs, idx=idx_, W=pull(src_['W'])[s],
               M=np.stack([pull(m_) for m_ in src_['M']])[:, s])
    for k in ('E',):
        if k in src_: out[k] = np.stack([pull(m_) for m_ in src_[k]])[:, s]
    for k in ('ao', 'cur', 'hair', 'edge'):
        if k in src_: out[k] = pull(src_[k].astype(np.float64))[s]
    if 'reg' in src_: out['reg'] = src_['reg'][ids[s, np.argmax(bc[s], 1)]]
    return out
# a shoe is many small shells (laces, eyelets, sole), which neither collapsing edges nor snapping to a grid survives.
# The farther shoes are one closed skin lofted round them: rings along the foot, each the outline of its slice, with a
# crisp line where the sole ends. UV row says which kit colour (shoe material order: upper, midsole, outsole). The
# colour is per vertex and blends across a face: one laces vertex on the instep washed the whole top of the foot.
def loft(src_, slices):
    P = src_['P'].astype(np.float64); Q, band, F = [], [], []
    for side in (P[:, 0] > 0, P[:, 0] < 0):
        p = P[side]; mid = p[:, [0, 2]].mean(0); L = np.linalg.svd(p[:, [0, 2]] - mid, full_matrices=False)[2][0]; L *= np.sign(L[1]); X = np.array([L[1], -L[0]])
        s, w, y = (p[:, [0, 2]] - mid) @ L, (p[:, [0, 2]] - mid) @ X, p[:, 1]; at = np.linspace(s.min(), s.max(), slices); base, first, n = len(Q), len(F), 13
        for j, e in enumerate(at):
            near = np.abs(s - e) < (at[1] - at[0]) * .7; lo, hi = y[near].min(), y[near].max(); sole = lo + min(.03, (hi - lo) * .45); waist = sole + (hi - sole) * .55
            def reach(at_y, f): m = near & (np.abs(y - at_y) < .016); return f(w[m]) if m.any() else w[near].mean()
            a, b = w[near].min(), w[near].max(); ta, tb = reach(hi - .012, np.min), reach(hi - .012, np.max)
            ring = [(a + (b - a) * .1, lo, 2), (b - (b - a) * .1, lo, 2), (b, lo + .01, 1), (b, sole, 1), (b, sole, 0), (reach(waist, np.max), waist, 0),
                    (tb, hi, 0), ((ta + tb) / 2, hi + .002, 0), (ta, hi, 0), (reach(waist, np.min), waist, 0), (a, sole, 0), (a, sole, 1), (a, lo + .01, 1)]
            for rw, ry, k in ring: xz = mid + L * e + X * rw; Q.append((xz[0], ry, xz[1])); band.append(k)
        for j in range(slices - 1):
            for k in range(n):
                i, o = base + j * n + k, base + j * n + (k + 1) % n; F += [(i, o, i + n), (o, o + n, i + n)]
        # toe and heel are closed in two pieces, sole and upper, each one colour: one fan would sweep the rows between
        for end, back in ((base, True), (base + (slices - 1) * n, False)):
            for ks, row in (((0, 1, 2, 3, 11, 12), 1), ((4, 5, 6, 7, 8, 9, 10), 0)):
                c = len(Q); Q += [Q[end + k] for k in ks]; band += [row] * len(ks)
                F += [(c, c + k + 1, c + k) if back else (c, c + k, c + k + 1) for k in range(1, len(ks) - 1)]
        T = np.array(Q)[np.array(F[first:])] - np.array(Q)[base:].mean(0)
        if np.einsum('ij,ij->', T[:, 0], np.cross(T[:, 1], T[:, 2])) < 0: F[first:] = [f[::-1] for f in F[first:]]
    Q = np.array(Q); F = np.array(F); area = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); keep = np.linalg.norm(area, axis=1) > 1e-9; F, area = F[keep], area[keep]
    key = {}; weld = np.array([key.setdefault(tuple(np.round(q, 5)), len(key)) for q in Q]); N = np.zeros((len(key), 3))
    for c in range(3): np.add.at(N, weld[F[:, c]], area)
    near = np.array([np.argmin(((P - q) ** 2).sum(1)) for q in Q])
    return dict(P=Q.astype(np.float32), N=N[weld] / (np.linalg.norm(N[weld], axis=1, keepdims=True) + 1e-12), UV=np.array([(0, (k + .5) / 8) for k in band], np.float32), idx=F.ravel(),
                W=src_['W'][near], M=src_['M'][:, near], ao=src_['ao'][near])
lods = {'skin1': decimate(skin, 5200, 'skin1', .01), 'skin2': decimate(skin, 1900, 'skin2', .02)}
for k, a, b in (('jersey', 1200, 420), ('shorts', 900, 320)):
    lods[k + '1'] = decimate(garments[k], a, k + '1', rim=True); lods[k + '2'] = decimate(garments[k], b, k + '2', rim=True)
lods['shoes1'] = loft(garments['shoes'], 14); lods['shoes2'] = loft(garments['shoes'], 9)
# a shoe is 10 k triangles: in a match, a third of that holds its shape at any distance you meet one
lods['shoesm'] = decimate(garments['shoes'], 3600, 'shoesm')
# the benches are twelve more bodies across the room: a fourth level at a third of the third
lods['skin3'] = decimate(skin, 850, 'skin3', .02)
lods['jersey3'] = decimate(garments['jersey'], 200, 'jersey3')
lods['shorts3'] = decimate(garments['shorts'], 200, 'shorts3', rim=True)      # seated, a hem with no ring of its own tears
lods['shoes3'] = loft(garments['shoes'], 6)

# ---------------- eyelashes: strands grown from MakeHuman's lash helper strips
def lashes():
    all_F = human.load_base()[2]
    body_tree = BVHTree.FromPolygons([tuple(c) for c in V.tolist()], [list(map(int, f)) for f in fb])
    Pt, idx_, W_, M_, E_, N_, UVs = [], [], [], [], [], [], []
    rnd = np.random.default_rng(7)
    for side in 'lr':
        for row, upper in (('1', True), ('2', False)):
            Fs = [f for f, g in zip(all_F, G) if g == f'helper-{side}-eyelashes-{row}']
            roots = []
            for f in Fs:
                es = [(f[j], f[(j + 1) % 4], f[(j + 3) % 4], f[(j + 2) % 4]) for j in range(4)]
                a, b, ta, tb = min(es, key=lambda e: body_tree.find_nearest(Vector(((V[e[0]] + V[e[1]]) / 2).tolist()))[3])
                roots.append((a, b, ta, tb))
            up = np.array([0, 1., 0])
            for a, b, ta, tb in roots:
                top = np.mean(V[[a, b], 1]) > ec_base[0 if side == 'l' else 1][1]
                # lower lashes are too fine to draw: the painted lid line stands in for them
                for _ in range(4 if top else 0):
                    u = rnd.random(); R0 = V[a] * (1 - u) + V[b] * u; R1 = V[ta] * (1 - u) + V[tb] * u
                    dirv = R1 - R0; dirv /= np.linalg.norm(dirv) + 1e-9
                    length = .0075 * rnd.uniform(.65, 1.15)
                    fwd = np.array([0, 0, 1.])
                    pts = [R0]
                    step = dirv * .5 + fwd * .85
                    for s_ in range(2):
                        step = step / np.linalg.norm(step); pts.append(pts[-1] + step * length / 2); step = step + up * .55
                    sidev = np.cross(pts[1] - pts[0], up); sidev /= np.linalg.norm(sidev) + 1e-9
                    base_i = len(Pt)
                    for k_, p in enumerate(pts):
                        wdt = .00026 * (1 - k_ / 2.3)
                        for sg in (-1, 1):
                            Pt.append(p + sidev * wdt * sg); W_.append(BW[a] * 0 + np.eye(NB)[BI['head']])
                            M_.append(MD[:, a] * (1 - u) + MD[:, b] * u); E_.append(ED[:, a] * (1 - u) + ED[:, b] * u)
                            N_.append(fwd); UVs.append((.5 + sg * .5, k_ / 2))
                    for k_ in range(2):
                        o = base_i + k_ * 2; idx_ += [o, o + 1, o + 3, o, o + 3, o + 2]
    return dict(P=np.array(Pt, np.float32), N=np.array(N_), UV=np.array(UVs), W=np.array(W_, np.float32), M=np.stack(M_, 1), E=np.stack(E_, 1), idx=np.array(idx_))

fe = d['fe']; half = len(fe) // 2
eye_sets = [np.unique(fe[:half]), np.unique(fe[half:])]
ec_base = [V[s].mean(0) for s in eye_sets]
eye_r = float(np.ptp(V[eye_sets[0]], axis=0).max() / 2)
lash = lashes()

fm, fmp = d['fm'], d['fmp']
ms, muv, midx, _ = split(V, [list(map(int, f)) for f in fm], [np.array([(p / 2, 0)] * len(f)) for f, p in zip(fm, fmp)])
mouth = dict(P=V[ms].astype(np.float32), N=face_normals(V, fm)[ms], UV=muv, idx=midx, W=np.tile(np.eye(NB)[BI['head']], (len(ms), 1)), M=MD[:, ms], E=ED[:, ms])
mouth['ao'] = np.clip((mouth['P'][:, 2] - .105) / .05, 0, 1) ** 1.4 * .75 + .05

# ---------------- masks (MakeHuman's own UV space): lips, nails, eyelids
def load_img(stem):
    p = next(DATA + 'textures/' + f for f in os.listdir(DATA + 'textures') if f.startswith(stem + '.'))
    im = bpy.data.images.load(p); w, h = im.size; a = np.zeros(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)
masks = [load_img(x) for x in ('mpfb_lips', 'mpfb_fingernails', 'mpfb_eyelids')]
m_ = np.ones_like(masks[0])
for c, im in enumerate(masks): m_[..., c] = im[..., 0]
img = bpy.data.images.new('masks', m_.shape[1], m_.shape[0], alpha=False); img.pixels.foreach_set(m_.ravel())
img.filepath_raw = os.path.abspath('assets/vr/athlete/masks.png'); img.file_format = 'PNG'; img.save()

# ---------------- write
blob = bytearray(); TY = {'<f4': 'f32', '<i2': 'i16', 'u1': 'u8', 'i1': 'i8', '<u2': 'u16'}
def put(a, t):
    a = np.asarray(a)
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.astype(t).tobytes()); return [o, int(a.size), TY[t]]
def sparse(m):
    i = np.where(np.abs(m).max(1) > 6e-5)[0]
    return dict(i=put(i, '<u2'), d=put(np.round(m[i] * 200000).clip(-32767, 32767), '<i2')) if len(i) else None
def qw(w):
    o = np.argsort(-w, axis=1)[:, :5]; wv = np.take_along_axis(w, o, 1); wv = np.maximum(wv[:, :4] - wv[:, 4:5], 0) + 1e-7; wv /= wv.sum(1, keepdims=True)
    q = np.round(wv * 255).astype(int); q[:, 0] = 255 - q[:, 1:].sum(1); return o[:, :4], q
man = dict(morphs=MN, exps=EN, eye=dict(c=[[round(float(x), 5) for x in c] for c in ec_base], r=round(eye_r, 5),
           d=[[[round(float(x), 5) for x in MD[m, s].mean(0)] for s in eye_sets] for m in range(len(MN))]), meshes={})
def write(name, r, **extra):
    n = len(r['P']); assert n < 65535, (name, n)
    ji, jw = qw(r['W'])
    e = dict(n=n, pos=put(r['P'], '<f4'), nrm=put(np.round(np.asarray(r['N']) * 127), 'i1'), uv=put(np.round(np.clip(r['UV'], 0, 1) * 65535), '<u2'),
             ji=put(ji, 'u1'), jw=put(jw, 'u1'), idx=put(r['idx'], '<u2'), morph=[sparse(m) for m in r['M']], **extra)
    if 'E' in r: e['ex'] = [sparse(m) for m in r['E']]
    if 'ao' in r: e['ao'] = put(np.round(np.clip(r['ao'], 0, 1) * 255), 'u1')
    if 'cur' in r: e['cur'] = put(np.round(np.clip(r['cur'], 0, 255)), 'u1')
    if 'hair' in r: e['hair'] = put(np.round(np.clip(r['hair'], -60, 60) * 2 + 127), 'u1')
    if 'ouv' in r: e['ouv'] = put(np.round(np.clip(r['ouv'], 0, 1) * 65535), '<u2')
    if 'reg' in r: e['reg'] = put(np.round(r['reg']), 'u1')
    if 'edge' in r: e['edge'] = put(np.asarray(r['edge'], np.float32), '<f4')
    man['meshes'][name] = e; print(name, n, 'verts', len(r['idx']) // 3, 'tris')
write('skin', skin, ranges=ranges)
write('hands', hp)
for k, v in lods.items(): write(k, v)
write('lash', lash); write('mouth', mouth)
open('assets/vr/athlete/athlete.bin', 'wb').write(blob); json.dump(man, open('assets/vr/athlete/athlete.json', 'w'), separators=(',', ':'))
print('bytes', len(blob))
