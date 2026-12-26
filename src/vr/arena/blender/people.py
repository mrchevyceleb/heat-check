# The spectators: MakeHuman's CC0 body wearing its CC0 garments and shoes, fitted to three body shapes per sex,
# decimated to three levels of detail and skinned on the GPU by the game. Every collar, cuff and hem gets a turned-in
# lip so cloth has a thickness; every vertex carries how shut in it is. Heads are heads.py's grid (run that first):
# positions here only say where each body carries its eyes. garments.py makes the clothes' atlas (run that first too).
#   blender --background --python people.py -- <dl-root> <out-dir> <work-dir>
# Writes people.bin (geometry per kit x LOD), people.json and work/skins.png.
import bpy, sys, json, gzip, pathlib, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

DL, OUT, WORK = (pathlib.Path(a).resolve() for a in sys.argv[sys.argv.index('--') + 1:])
DATA = next((DL / 'mpfb').glob('*/src/mpfb/data'))
ASSETS = DL / 'mhassets'
OUT.mkdir(parents=True, exist_ok=True); WORK.mkdir(parents=True, exist_ok=True)

BONES = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head',
         'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r',
         'thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r']
PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 0, 17, 18]
SKIN, TOP, BOTTOM, SHOE, HEAD = 0, 1, 2, 3, 7
SHAPES = [('caucasian', 'averagemuscle', 'averageweight'), ('african', 'maxmuscle', 'averageweight'), ('asian', 'averagemuscle', 'maxweight')]
SKINS = ['young_african_male', 'young_caucasian_male', 'young_asian_male', 'middleage_caucasian_male',
         'young_african_female', 'young_caucasian_female', 'young_asian_female']
# what a person can have on: (garment, atlas tile) above and below, and shoes. crowd.js indexes this list
JEANS, FJEANS = ('male_casualsuit04', 'jeans'), ('female_casualsuit01', 'fjeans')
KITS = [
    ('tee', 'male', ('male_casualsuit04', 'tee'), JEANS, 'shoes05'),
    ('long', 'male', ('male_casualsuit02', 'long'), JEANS, 'shoes05'),
    ('shirt', 'male', ('male_casualsuit03', 'shirt'), JEANS, 'shoes01'),
    ('jacket', 'male', ('male_casualsuit05', 'jacket'), JEANS, 'shoes02'),
    ('suit', 'male', ('male_elegantsuit01', 'suit'), ('male_elegantsuit01', 'suit'), 'shoes04'),
    ('ftee', 'female', ('female_casualsuit01', 'ftee'), FJEANS, 'shoes05'),
    ('flong', 'female', ('male_casualsuit02', 'long'), FJEANS, 'shoes02'),
    ('blouse', 'female', ('female_elegantsuit01', 'blouse'), FJEANS, 'shoes04'),
    ('fjacket', 'female', ('male_casualsuit05', 'jacket'), FJEANS, 'shoes01'),
]
# triangles of each part (both hands, both shoes); with its head that is about 4300, 1200 and 310 a person
LODS = [dict(top=1300, bottom=640, skin=730, shoes=360, lip=True),
        dict(top=470, bottom=240, skin=194, shoes=96, lip=False),
        dict(top=130, bottom=80, skin=38, shoes=24, lip=False)]
LIP, TUCK = .008, .004      # how deep the turned-in edge goes, and how far back under the cloth
GRIDS = json.loads((OUT / 'heads.json').read_text())['lods']
RECTS = json.loads((WORK / 'garments.json').read_text())


# ---------------------------------------------------------------- MakeHuman files
def read_obj(path_):
    V, VT, F, FT, G, cur = [], [], [], [], [], None
    for line in open(path_, encoding='utf-8', errors='replace'):
        w = line.split()
        if not w:
            continue
        if w[0] == 'v':
            V.append([float(x) for x in w[1:4]])
        elif w[0] == 'vt':
            VT.append([float(x) for x in w[1:3]])
        elif w[0] == 'g':
            cur = w[1] if len(w) > 1 else None
        elif w[0] == 'f':
            a = [x.split('/') for x in w[1:]]
            F.append([int(x[0]) - 1 for x in a]); FT.append([int(x[1]) - 1 for x in a]); G.append(cur)
    VT = np.array(VT)
    VT[:, 1] = 1 - VT[:, 1]                      # textures are stored top row first
    return np.array(V), VT, F, FT, G


V0, VT0, F0, FT0, G0 = read_obj(DATA / '3dobjs/base.obj')
NV = len(V0)
_targets = {}


def target(p):
    if p not in _targets:
        d = np.zeros((NV, 3))
        with gzip.open(DATA / 'targets' / f'{p}.target.gz', 'rt') as f:
            for line in f:
                w = line.split()
                if len(w) == 4 and w[0][0] != '#':
                    d[int(w[0])] = [float(x) for x in w[1:]]
        _targets[p] = d
    return _targets[p]


groups = {}
for f, g in zip(F0, G0):
    groups.setdefault(g, set()).update(f)
rig = json.load(open(DATA / 'rigs/standard/rig.game_engine.json'))
rig = rig.get('bones', rig)


def joint(V, end):
    if end['strategy'] == 'CUBE':
        return V[list(groups[end['cube_name']])].mean(axis=0)
    if end['strategy'] == 'VERTEX':
        return V[end['vertex_index']]
    return V[end['vertex_indices']].mean(axis=0)


raw = json.load(open(DATA / 'rigs/standard/weights.game_engine.json'))['weights']
W = np.zeros((NV, len(BONES)))
for name, pairs in raw.items():
    side = name[-2:]
    to = name if name in BONES else 'pelvis' if name == 'Root' else 'foot' + side if name.startswith('ball') else 'hand' + side
    b = BONES.index(to)
    for i, w in pairs:
        W[i, b] += w
total = np.maximum(W.sum(axis=1), 1e-9)


def turn(a, b):
    """the rotation that carries direction a onto direction b"""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v = np.cross(a, b)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + a @ b)


CURL = (.22, .55, .80)   # how far each finger joint points off the palm's axis, radians


def relax_hands(V):
    """MakeHuman's hands rest spread wide, which reads as claws: pose each finger about its own joints, a little
    apart and softly curled"""
    out = V.copy()
    for side in ('_l', '_r'):
        at = lambda bone, end='head': joint(V, rig[bone + side][end])
        wrist = at('hand')
        axis = at('middle_01') - wrist
        axis /= np.linalg.norm(axis)
        palm = np.cross(at('index_01') - wrist, at('pinky_01') - wrist)
        palm *= np.sign((at('thumb_03', 'tail') - wrist) @ palm) / np.linalg.norm(palm)      # out of the palm
        across = np.cross(axis, palm)
        for i, finger in enumerate(('thumb', 'index', 'middle', 'ring', 'pinky')):
            names = [f'{finger}_0{k}' for k in (1, 2, 3)]
            heads = [at(n) for n in names] + [at(names[2], 'tail')]
            carried = heads[0]
            for k, name in enumerate(names):
                old = heads[k + 1] - heads[k]
                if i:
                    bend = CURL[k] + .09 * (i - 1)
                    aim = axis * math.cos(bend) + palm * math.sin(bend)
                    aim -= across * ((heads[0] - at('middle_01')) @ across) * .30      # tips lean towards the middle finger
                else:   # the thumb only closes against the side of the hand
                    aim = old / np.linalg.norm(old) * .5 + axis * .5 + palm * (.08 + .18 * k)
                weight = np.zeros(NV)
                for v, x in raw[name + side]:
                    weight[v] = x
                R = turn(old, aim)
                out += (weight / total)[:, None] * ((V - heads[k]) @ R.T + carried - V)
                carried = carried + R @ old
    return out


_shapes = {}


def shape(sex, k):
    if (sex, k) not in _shapes:
        race, muscle, weight = SHAPES[k]
        _shapes[sex, k] = relax_hands(V0 + target(f'macrodetails/{race}-{sex}-young') + target(f'macrodetails/universal-{sex}-young-{muscle}-{weight}'))
    return _shapes[sex, k]


def ground(sex, k):
    return shape(sex, k)[list(groups['body'])][:, 1].min()


def metres(V, sex, k):
    """soles on the floor"""
    return (V - [0, ground(sex, k), 0]) * .1


def eyes(sex, k):
    V = shape(sex, k)
    return metres(np.mean([V[list(groups[j])].mean(axis=0) for j in ('joint-l-eye', 'joint-r-eye')], axis=0), sex, k)


def read_clothes(folder, name):
    d = ASSETS / folder / name
    refs, delete, scale, mode = [], set(), {}, None
    for line in open(d / f'{name}.mhclo', encoding='utf-8', errors='replace'):
        w = line.split()
        if not w or w[0].startswith('#'):
            continue
        if w[0] in ('x_scale', 'y_scale', 'z_scale'):
            scale[w[0][0]] = (int(w[1]), int(w[2]), float(w[3]))
        elif w[0] == 'verts':
            mode = 'verts'
        elif w[0] == 'delete_verts':
            mode = 'del'
        elif mode == 'verts' and w[0].lstrip('-').isdigit():
            if len(w) == 1:
                refs.append(((int(w[0]),) * 3, (1., 0., 0.), (0., 0., 0.)))
            else:
                refs.append((tuple(int(x) for x in w[:3]), tuple(float(x) for x in w[3:6]), tuple(float(x) for x in w[6:9])))
        elif mode == 'del':
            i = 0
            while i < len(w):
                if i + 2 < len(w) and w[i + 1] == '-':
                    delete.update(range(int(w[i]), int(w[i + 2]) + 1)); i += 3
                elif w[i].isdigit():
                    delete.add(int(w[i])); i += 1
                else:
                    mode = None; break
    V, VT, F, FT, _ = read_obj(d / f'{name}.obj')
    I = np.array([r[0] for r in refs]); K = np.array([r[1] for r in refs]); O = np.array([r[2] for r in refs])
    assert len(refs) == len(V), (name, len(refs), len(V))

    def fit(body):
        s = [abs(body[a][ax] - body[b][ax]) / den for ax, (a, b, den) in enumerate(scale[c] for c in 'xyz')]
        return (body[I] * K[..., None]).sum(axis=1) + O * np.array(s)
    weights = np.clip((W[I] * K[..., None]).sum(axis=1), 0, None)
    return dict(V=V, fit=fit, VT=VT, F=F, FT=FT, weights=weights / np.maximum(weights.sum(axis=1, keepdims=True), 1e-9), delete=delete)


CLOTHES = {}


def clothes(folder, name):
    if name not in CLOTHES:
        CLOTHES[name] = read_clothes(folder, name)
    return CLOTHES[name]


def pieces(g):
    """which connected piece of a garment each of its vertices is on"""
    root = list(range(len(g['V'])))

    def find(i):
        while root[i] != i:
            root[i] = root[root[i]]; i = root[i]
        return i
    for f in g['F']:
        for a in f[1:]:
            root[find(a)] = find(f[0])
    return np.array([find(i) for i in range(len(root))])


def side_of(g, part):
    """the faces of a garment above or below the waist: its pieces are told apart by how far down they reach"""
    of = pieces(g)
    low = {r: g['V'][of == r, 1].min() for r in set(of)}
    return [i for i, f in enumerate(g['F']) if (low[of[f[0]]] < -2) == (part == 'bottom')]


def narrow_socks(g, fitted):
    """a shoe's socks are wider than the trouser leg over them and came through it: draw them in"""
    of = pieces(g)
    sock = np.isin(of, [r for r in set(of) if g['V'][of == r, 1].max() > -7])
    for P in fitted:
        for s in (sock & (P[:, 0] > 0), sock & (P[:, 0] <= 0)):
            if s.any():
                at_ = np.ix_(s, [0, 2])
                middle = P[at_].mean(axis=0)
                P[at_] = middle + (P[at_] - middle) * .78


def layer(g, fitted):
    """a shirt front lies just under the jacket and its lapels just over: hold the three apart, or thinning put one
    through another"""
    of = pieces(g)
    low = {r: g['V'][of == r, 1].min() for r in set(of)}
    jacket = max((r for r in low if low[r] > 0), key=lambda r: (of == r).sum())     # trousers reach below the waist
    lift = np.array([0 if r == jacket or low[r] < 0 else .0045 if low[r] > 4 else -.0045 for r in of])[:, None]
    tris = [[f[0], f[i], f[i + 1]] for f in g['F'] for i in range(1, len(f) - 1)]
    for P in fitted:
        P += normals(P, tris) * lift


# ---------------------------------------------------------------- parts, and their decimation
class Source:
    """one part before it is thinned: positions per shape, faces, per-corner uvs and bone weights, vertices compacted"""

    def __init__(self, sex, positions, weights, faces, uvs):
        used = sorted({i for f in faces for i in f})
        at_ = {v: k for k, v in enumerate(used)}
        self.P = [positions(k)[used] for k in range(3)]
        self.w = weights[used]
        self.faces = [[at_[i] for i in f] for f in faces]
        self.uvs = uvs
        tris = [(f[0], f[i], f[i + 1]) for f in self.faces for i in range(1, len(f) - 1)]
        self.tris = tris
        self.tree = BVHTree.FromPolygons([tuple(p) for p in self.P[0]], tris)


def thin(src, target_tris):
    """Blender's collapse decimation on shape 0 (it holds on to open edges); weights and the other two shapes are
    read back off the source surface. Returns (positions x 3, weights, triangles, per-corner uvs)"""
    me = bpy.data.meshes.new('d')
    me.from_pydata([tuple(v) for v in src.P[0]], [], src.faces)
    uv = me.uv_layers.new(name='uv')
    uv.data.foreach_set('uv', np.array([t for f in src.uvs for t in f], np.float32).ravel())
    ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob)
    mod = ob.modifiers.new('d', 'DECIMATE'); mod.ratio = min(1., target_tris / len(src.tris)); mod.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    ev.calc_loop_triangles()
    V = np.array([v.co for v in ev.vertices])
    tris = [list(t.vertices) for t in ev.loop_triangles]
    uvs = [[tuple(ev.uv_layers[0].data[l].uv) for l in t.loops] for t in ev.loop_triangles]
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    P, w = [V.copy(), V.copy(), V.copy()], np.zeros((len(V), len(BONES)))
    unit = (Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
    for i, p in enumerate(V):
        hit, _, face, _ = src.tree.find_nearest(Vector(p))
        a, b, c = src.tris[face]
        bary = np.array(barycentric_transform(hit, *(Vector(src.P[0][j]) for j in (a, b, c)), *unit))
        bary = np.clip(bary, 0, None); bary /= bary.sum()
        w[i] = bary @ src.w[[a, b, c]]
        for k in (1, 2):
            P[k][i] += bary @ (src.P[k][[a, b, c]] - src.P[0][[a, b, c]])
    return P, w, tris, uvs


def normals(P, tris):
    N = np.zeros_like(P)
    for t in tris:
        N[t] += np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)


def lip(P, w, tris, uvs):
    """turn every open edge in: a narrow band going down towards the body and back under the cloth"""
    edges = {}
    for n, t in enumerate(tris):
        for j in range(3):
            a, b = t[j], t[(j + 1) % 3]
            edges.setdefault((min(a, b), max(a, b)), []).append((n, j))
    open_ = [u[0] for u in edges.values() if len(u) == 1]
    if not open_:
        return P, w, [np.array(t) for t in tris], uvs, [normals(p, tris) for p in P]
    base = [normals(p, tris) for p in P]
    back = [np.zeros_like(p) for p in P]                  # per open vertex, the way back into the surface
    for n, j in open_:
        t = tris[n]
        a, b, c = t[j], t[(j + 1) % 3], t[(j + 2) % 3]
        for k in range(3):
            e = P[k][b] - P[k][a]; e /= np.linalg.norm(e) + 1e-12
            s = P[k][c] - P[k][a]; s -= e * (s @ e)
            s /= np.linalg.norm(s) + 1e-12
            back[k][a] += s; back[k][b] += s
    edge_verts = sorted({tris[n][(j + i) % 3] for n, j in open_ for i in (0, 1)})
    n0 = len(P[0])
    outer = {v: n0 + i for i, v in enumerate(edge_verts)}
    inner = {v: n0 + len(edge_verts) + i for i, v in enumerate(edge_verts)}
    newP, newN = [], []
    for k in range(3):
        s = back[k][edge_verts]; s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-12
        nn = base[k][edge_verts]
        v = P[k][edge_verts]
        newP.append(np.concatenate([P[k], v, v - nn * LIP + s * TUCK]))
        face = nn * .5 - s
        face /= np.linalg.norm(face, axis=1, keepdims=True) + 1e-12
        newN.append(np.concatenate([base[k], face, face]))
    w = np.concatenate([w, w[edge_verts], w[edge_verts]])
    tris = [np.array(t) for t in tris]
    uvs = list(uvs)
    for n, j in open_:
        t, u = list(tris[n]), uvs[n]
        a, b = t[j], t[(j + 1) % 3]
        ua, ub = u[j], u[(j + 1) % 3]
        tris.append(np.array([outer[b], outer[a], inner[a]])); uvs.append([ub, ua, ua])
        tris.append(np.array([outer[b], inner[a], inner[b]])); uvs.append([ub, ua, ub])
    return newP, w, tris, uvs, newN


# ---------------------------------------------------------------- one person
def body_parts(sex, worn):
    """the bare skin that shows, arms and neck: one mesh, or the thinning tore it at the elbow"""
    gone = set().union(*(g['delete'] for g in worn))
    body = [metres(shape(sex, k), sex, k) for k in range(3)]
    top = eyes(sex, 0)[1] - .135          # under the chin: the head's grid has the face, and a second chin poked through it
    bare = [(f, [tuple(VT0[t]) for t in ft]) for f, ft, g in zip(F0, FT0, G0)
            if g == 'body' and not any(i in gone for i in f) and body[0][f, 1].mean() <= top]
    return dict(skin=Source(sex, lambda s: body[s], W / total[:, None], [f for f, _ in bare], [u for _, u in bare]))


def garment_parts(sex, top, bottom, shoes):
    parts, worn = {}, []
    for part, (folder, tile), faces_of in (('top', top, 'top'), ('bottom', bottom, 'bottom'), ('shoes', (shoes, shoes), None)):
        g = clothes('clothes', folder)
        worn.append(g)
        at, scale = np.array(RECTS[tile]['at']), np.array(RECTS[tile]['scale'])
        pick = side_of(g, faces_of) if faces_of else range(len(g['F']))
        fitted = [metres(g['fit'](shape(sex, k)), sex, k) for k in range(3)]
        weights = g['weights']
        if folder == 'male_casualsuit05':
            layer(g, fitted)
        if part == 'shoes':
            narrow_socks(g, fitted)
        elif part == 'top':     # a hem stays with the hips: following the thighs it was dragged to a point in the lap
            weights = weights.copy()
            thighs = [BONES.index('thigh_l'), BONES.index('thigh_r')]
            weights[:, 0] += weights[:, thighs].sum(axis=1); weights[:, thighs] = 0
        parts[part] = Source(sex, lambda s: fitted[s], weights, [g['F'][i] for i in pick],
                             [[tuple(at + g['VT'][t] * scale) for t in g['FT'][i]] for i in pick])
    return parts, worn


REGION = dict(top=TOP, bottom=BOTTOM, shoes=SHOE, skin=SKIN)


def build(sex, parts, lod):
    budget = LODS[lod]
    hips, neckline = (metres(joint(shape(sex, 0), rig[b]['head']), sex, 0)[1] - d for b, d in (('pelvis', 0), ('neck_01', .04)))
    verts, lookup, tris = [], {}, []            # verts: (P x 3, N x 3, weights, uv, region)
    for name, src in parts.items():
        P, w, t, uv = thin(src, budget[name])
        # tops stand a little proud and the waist under them sits back, or thinned cloth cut through cloth at the hem
        if name == 'top':
            P = [p + normals(p, t) * .006 for p in P]
        elif name == 'skin':       # the neck sits just inside the head's foot, which covers it: two skins in one place flicker
            P = [p - normals(p, t) * (.004 * ((np.abs(p[:, 0]) < .09) & (p[:, 1] > neckline)))[:, None] for p in P]
        elif name == 'bottom':
            P = [p - normals(p, t) * (.005 * np.clip((p[:, 1] - hips) / .06 + 1, 0, 1))[:, None] for p in P]
        if budget['lip'] and name in ('top', 'bottom'):
            P, w, t, uv, N = lip(P, w, t, uv)
        else:
            N = [normals(p, t) for p in P]
        for tri, corners in zip(t, uv):
            out = []
            for i, u in zip(tri, corners):
                key = (name, int(i), round(u[0], 4), round(u[1], 4))
                if key not in lookup:
                    lookup[key] = len(verts)
                    verts.append(([P[k][i] for k in range(3)], [N[k][i] for k in range(3)], w[i], u, REGION[name]))
                out.append(lookup[key])
            tris.append(out)
    n = len(verts)
    weights = np.array([v[2] for v in verts])
    top2 = np.argsort(-weights, axis=1)[:, :2]
    w2 = np.take_along_axis(weights, top2, axis=1)
    w0 = np.where(w2.sum(axis=1) > 0, w2[:, 0] / np.maximum(w2.sum(axis=1), 1e-9), 1.)
    return dict(n=n, tris=np.array(tris, np.uint16), uv=np.clip(np.array([v[3] for v in verts]), 0, 1), bones=top2.astype(np.uint8), w0=w0,
                region=np.array([v[4] for v in verts], np.uint8),
                P=[np.array([v[0][k] for v in verts]) for k in range(3)], N=[np.array([v[1][k] for v in verts]) for k in range(3)])


def occlusion(g, head_tris):
    """how open each vertex is to the light: short rays about its normal, against itself and a head"""
    P, N = g['P'][0], g['N'][0]
    pts = [tuple(p) for p in P] + [tuple(p) for p in head_tris.reshape(-1, 3)]
    faces = [list(map(int, t)) for t in g['tris']] + [[len(P) + 3 * i + j for j in range(3)] for i in range(len(head_tris))]
    tree = BVHTree.FromPolygons(pts, faces)
    k = np.arange(32) + .5
    r, phi = np.sqrt(k / 32), k * math.pi * (3 - math.sqrt(5))
    disc = np.stack([r * np.cos(phi), r * np.sin(phi), np.sqrt(1 - r * r)], 1)   # cosine weighted about +z
    out = np.ones(len(P))
    for i, (p, n) in enumerate(zip(P, N)):
        t = np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0)); t /= np.linalg.norm(t)
        frame = np.stack([t, np.cross(n, t), n])
        start = Vector(p + n * .004)
        hits = sum(tree.ray_cast(start, Vector(d @ frame), .14)[0] is not None for d in disc)
        out[i] = 1 - .85 * hits / len(disc)
    return out


def with_head(g, grid, eye):
    """append the head grid: every vertex stands between the eyes, and the game moves it by the person's own head"""
    cols, rows = len(grid['s']), len(grid['q'])
    start, n = g['n'], cols * rows
    q = np.repeat(grid['q'], cols)
    uv = np.stack([np.tile((np.array(grid['s']) + 1) / 2, rows), q], axis=1)
    neck = q >= .9
    bones = np.where(neck[:, None], [BONES.index('neck_01'), BONES.index('spine_03')], [BONES.index('head'), BONES.index('neck_01')])
    w0 = np.where(neck, 1 - (q - .9) / .1, np.clip(1 - (q - .74) / .16, 0, 1))
    tris = []
    for j in range(rows - 1):
        for i in range(cols - 1):
            a, b = start + j * cols + i, start + (j + 1) * cols + i
            tris.append((a, b, b + 1))
            if j:                                    # the top row is one point
                tris.append((a, b + 1, a + 1))
    g.update(n=start + n, head=start, tris=np.concatenate([g['tris'], np.array(tris, np.uint16)]),
             uv=np.concatenate([g['uv'], uv]), bones=np.concatenate([g['bones'], bones.astype(np.uint8)]),
             w0=np.concatenate([g['w0'], w0]), region=np.concatenate([g['region'], np.full(n, HEAD, np.uint8)]),
             ao=np.concatenate([g['ao'], np.ones(n)]),
             P=[np.concatenate([p, np.tile(e, (n, 1))]) for p, e in zip(g['P'], eye)],
             N=[np.concatenate([m, np.zeros((n, 3))]) for m in g['N']])
    return g


# ---------------------------------------------------------------- the skins: a 4 x 2 sheet of 512 px tiles
def skins():
    sheet = np.full((1024, 2048, 3), .5, np.float32)
    tones = []
    for i, name in enumerate(SKINS):
        d = ASSETS / 'skins' / name
        mat = next(d.glob('*.mhmat'))
        path_ = next(d / w[1] for w in (line.split() for line in open(mat, encoding='utf-8', errors='replace')) if w and w[0] == 'diffuseTexture')
        img = bpy.data.images.load(str(path_))
        img.scale(512, 512)
        px = np.empty(512 * 512 * 4, np.float32); img.pixels.foreach_get(px)
        bpy.data.images.remove(img)
        rgb = px.reshape(512, 512, 4)[..., :3]                              # bottom row first
        lin = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
        tones.append([round(float(c), 4) for c in np.median(lin.reshape(-1, 3), axis=0)])
        x, y = i % 4 * 512, 1024 - (i // 4 + 1) * 512
        sheet[y:y + 512, x:x + 512] = rgb
    out = bpy.data.images.new('skins', 2048, 1024, alpha=True)
    px = np.ones((1024, 2048, 4), np.float32); px[..., :3] = sheet
    out.pixels.foreach_set(px.ravel())
    out.filepath_raw = str(WORK / 'skins.png'); out.file_format = 'PNG'; out.save()
    return tones


bpy.ops.wm.read_factory_settings(use_empty=True)
blob = bytearray()


def push(a):
    while len(blob) % 4:
        blob.append(0)
    at_ = len(blob)
    blob.extend(np.ascontiguousarray(a).tobytes())
    return at_


def store(g):
    attr = np.zeros((g['n'], 8), np.uint8)
    attr[:, 0:2] = g['bones']; attr[:, 2] = np.round(g['w0'] * 255)
    attr[:, 3] = g['region'] + 8 * np.round(g['ao'] * 31).astype(np.uint8)
    attr[:, 4:8] = np.frombuffer(np.round(g['uv'] * 65535).astype(np.uint16).tobytes(), np.uint8).reshape(-1, 4)
    rest = np.concatenate([np.round(p * 10000).astype(np.int16) for p in g['P']])
    nor = np.concatenate([np.round(n * 127).astype(np.int8) for n in g['N']])
    return dict(verts=g['n'], head=g['head'], tris=len(g['tris']), index=push(g['tris']), attr=push(attr), pos=push(rest), nor=push(nor))


heads = json.loads((OUT / 'heads.json').read_text())
head_bytes = (OUT / 'heads.bin').read_bytes()
count = len(heads['people']) * heads['verts'] * 3
head_at = np.frombuffer(head_bytes, np.int16, count).reshape(len(heads['people']), heads['verts'], 3) / 10000


def a_head(sex):
    """the coarsest head of the first person of that sex, at the eyes: what shades a collar from above"""
    who = next(i for i, p in enumerate(heads['people']) if p['female'] == (sex == 'female'))
    cols, rows = len(GRIDS[1]['s']), len(GRIDS[1]['q'])
    skip = len(GRIDS[0]['s']) * len(GRIDS[0]['q'])
    pts = head_at[who, skip:skip + cols * rows] + eyes(sex, 0)
    quads = [(j * cols + i, (j + 1) * cols + i, (j + 1) * cols + i + 1, j * cols + i + 1) for j in range(rows - 1) for i in range(cols - 1)]
    return np.array([pts[[q[0], q[1], q[2]]] for q in quads] + [pts[[q[0], q[2], q[3]]] for q in quads])


meta = dict(bones=BONES, parent=PARENT, outfits=[], joints={})
for sex in ('male', 'female'):
    meta['joints'][sex] = [[[round(float(x), 4) for x in metres(joint(shape(sex, k), rig[b]['head']), sex, k)] for b in BONES] for k in range(3)]
for name, sex, top, bottom, shoes in KITS:
    parts, worn = garment_parts(sex, top, bottom, shoes)
    parts.update(body_parts(sex, worn))
    entry = dict(name=name, sex=sex, lods=[])
    for lod in range(3):
        g = build(sex, parts, lod)
        g['ao'] = occlusion(g, a_head(sex))
        g['ao'] = np.where((g['region'] == TOP) | (g['region'] == BOTTOM), np.maximum(g['ao'], .42), g['ao'])   # layers, not holes
        g = with_head(g, GRIDS[lod], [eyes(sex, k) for k in range(3)])
        assert g['n'] < 65536
        entry['lods'].append(store(g))
        print(f"{name} lod{lod}: {g['n']} verts, {len(g['tris'])} tris", flush=True)
    meta['outfits'].append(entry)
meta['skins'] = skins()
(OUT / 'people.bin').write_bytes(bytes(blob))
(OUT / 'people.json').write_text(json.dumps(meta, separators=(',', ':')))
print('people.bin', len(blob))
