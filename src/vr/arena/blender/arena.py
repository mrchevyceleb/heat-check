# Authors the arena to real dimensions and bakes its light with Cycles on the CPU.
#   blender --background --python arena.py -- <out-dir> <work-dir> [arena hall gym roof street pier hoop props roof=<.hdr> street=<.hdr> pier=<.hdr>]
# Everything here is in game coordinates (x court length, y up, z court width); Blender sees (x, -z, y).
# The buildings are mirrored in x and z, so only the +x +z quadrant is exported, lit with all four present. The two day
# courts are not symmetrical: they are exported whole.
import bpy, sys, math, json, pathlib
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, WORK = (pathlib.Path(a).resolve() for a in argv[:2])
SKY = dict(a.split('=', 1) for a in argv[2:] if '=' in a)             # the open courts' ambient light is their photographed sky
WHAT = [a for a in argv[2:] if '=' not in a] or ['arena', 'hall', 'gym', 'hoop', 'props']
OUT.mkdir(parents=True, exist_ok=True); WORK.mkdir(parents=True, exist_ok=True)
# court rig: how far toward the middle each lamp aims (x, z), its beam, and how much hotter the end banks run;
# tuned with `... arena evenness` until corners and baselines read as bright as centre court
AIM = {'arena': (.93, .52, 1.55, .85), 'hall': (.85, .55, 1.7, 0)}

L, W, HX = 14.325, 7.62, 12.725
RIM_Y, RIM_R, TUBE, BBX, BB_W, BB_B, BB_T = 3.048, .2286, .0095, 13.106, .9144, 2.896, 3.963
PI, TAU = math.pi, math.pi * 2

# material ids: 0-7 are layers of the runtime texture array (tex.py order), the rest are special-cased in the shader
CONCRETE, CARPET, FABRIC, LEATHER, RUBBER, METAL, WOOD, BRICK, SEAT, PAD, SUITE, LAMP, GLOW = range(13)

V = lambda x, y, z: Vector((x, y, z))
col = lambda r, g, b: (r, g, b)
DARK, MID_, LIGHT = col(.018, .020, .026), col(.10, .105, .115), col(.34, .34, .34)


class Mesh:
    def __init__(self):
        self.f = []                                     # (points, material id, tint, texel density)

    def face(self, pts, mat, tint=MID_, d=1., out=None):
        pts = [Vector(p) for p in pts]
        if out is not None and (pts[1] - pts[0]).cross(pts[2] - pts[0]).dot(out) < 0:
            pts.reverse()
        self.f.append((pts, mat, tint, d))

    def box(self, c, size, mat, tint=MID_, d=1., yaw=0., c_=0., skip=()):
        """box of full `size` centred at c, turned `yaw` about y, edges chamfered by c_"""
        h = [s / 2 for s in size]
        cy, sy = math.cos(yaw), math.sin(yaw)
        turn = lambda p: V(c[0] + p[0] * cy + p[2] * sy, c[1] + p[1], c[2] - p[0] * sy + p[2] * cy)
        rot = lambda p: V(p[0] * cy + p[2] * sy, p[1], -p[0] * sy + p[2] * cy)
        cc = min(c_, min(h) * .9)

        def P(s, k):
            return [s[i] * (h[i] - (0 if i == k else cc)) for i in range(3)]

        def add(pts):
            mid = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
            self.face([turn(p) for p in pts], mat, tint, d, out=rot(mid))
        for k in range(3):
            a, b = [i for i in range(3) if i != k]
            for sk in (-1, 1):
                if (k, sk) in skip:
                    continue
                quad = []
                for sa, sb in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    s = [0, 0, 0]; s[k], s[a], s[b] = sk, sa, sb
                    quad.append(P(s, k))
                add(quad)
        if cc <= 0:
            return
        for k in range(3):
            for l in range(k + 1, 3):
                m = 3 - k - l
                for sk in (-1, 1):
                    for sl in (-1, 1):
                        s0, s1 = [0, 0, 0], [0, 0, 0]
                        s0[k], s0[l], s0[m], s1[k], s1[l], s1[m] = sk, sl, -1, sk, sl, 1
                        add([P(s0, k), P(s1, k), P(s1, l), P(s0, l)])
        for sx in (-1, 1):
            for sy_ in (-1, 1):
                for sz in (-1, 1):
                    s = [sx, sy_, sz]
                    add([P(s, 0), P(s, 1), P(s, 2)])

    def tube(self, a, b, r, mat, tint=MID_, n=6, d=1., r1=None, caps=False):
        a, b = Vector(a), Vector(b)
        axis = (b - a).normalized()
        u = axis.orthogonal().normalized(); v = axis.cross(u)
        r1 = r if r1 is None else r1
        ring = lambda p, rr: [p + (u * math.cos(i / n * TAU) + v * math.sin(i / n * TAU)) * rr for i in range(n)]
        A, B = ring(a, r), ring(b, r1)
        for i in range(n):
            j = (i + 1) % n
            self.face([A[i], A[j], B[j], B[i]], mat, tint, d, out=A[i] + A[j] - a * 2)
        if caps:
            self.face(A, mat, tint, d, out=-axis); self.face(B, mat, tint, d, out=axis)

    def path(self, pts, r, mat, tint=MID_, n=6, d=1.):
        for a, b in zip(pts, pts[1:]):
            self.tube(a, b, r, mat, tint, n, d)

    def torus(self, c, R, r, mat, tint=MID_, nu=64, nv=10, axis='y', d=1.):
        c = Vector(c)

        def pt(i, j):
            a, b = i / nu * TAU, j / nv * TAU
            ring = V(math.cos(a), 0, math.sin(a)) if axis == 'y' else V(math.cos(a), math.sin(a), 0)
            up = V(0, 1, 0) if axis == 'y' else V(0, 0, 1)
            return c + ring * (R + r * math.cos(b)) + up * (r * math.sin(b)), c + ring * R
        for i in range(nu):
            for j in range(nv):
                q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]
                self.face([p for p, _ in q], mat, tint, d, out=q[0][0] - q[0][1] + q[2][0] - q[2][1])


# ---------------------------------------------------------------- Mesh -> Blender object, with packed lightmap UVs
def pack(mesh, size):
    """shelf-pack one rectangle per face; returns per-face pixel UVs at the largest density that fits"""
    info = []
    for pts, mat, tint, dens in mesh.f:
        e = max((pts[(i + 1) % len(pts)] - pts[i] for i in range(len(pts))), key=lambda v: v.length)
        u = e.normalized()
        n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
        v = n.cross(u).normalized()
        pu, pv = [p.dot(u) for p in pts], [p.dot(v) for p in pts]
        info.append((pu, pv, min(pu), min(pv), max(pu) - min(pu), max(pv) - min(pv), dens))

    def attempt(D):
        rects = [(min(size - 6, max(3, math.ceil(i[4] * D * i[6]))), min(size - 6, max(3, math.ceil(i[5] * D * i[6]))), k)
                 for k, i in enumerate(info)]
        rects.sort(key=lambda r: (-r[1], -r[0]))
        x = y = shelf = 0
        at = [None] * len(info)
        for w, h, k in rects:
            if x + w + 4 > size:
                x, y, shelf = 0, y + shelf, 0
            shelf = max(shelf, h + 4)
            if y + shelf > size:
                return None
            at[k] = (x + 2, y + 2, w, h)
            x += w + 4
        return at

    lo, hi, best = .5, 400., None
    for _ in range(18):
        mid = (lo + hi) / 2
        a = attempt(mid)
        if a:
            lo, best, D = mid, a, mid
        else:
            hi = mid
    if not best:
        raise RuntimeError(f'lightmap {size} cannot hold {len(info)} faces')
    print(f'  lightmap {size}: {len(info)} faces at {D:.1f} texels/m')
    uvs = []
    for (pu, pv, u0, v0, w_, h_, _), (x, y, w, h) in zip(info, best):
        uvs.append([((x + .5 + (a - u0) / max(w_, 1e-6) * (w - 1)) / size, (y + .5 + (b - v0) / max(h_, 1e-6) * (h - 1)) / size)
                    for a, b in zip(pu, pv)])
    return uvs


def bl(p):
    return (p[0], -p[2], p[1])


def make(name, mesh, mats, uv1=None, slot_of=None):
    verts, faces, loops0, colors = [], [], [], []
    for pts, mat, tint, _ in mesh.f:
        n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
        ax = max(range(3), key=lambda i: abs(n[i]))
        faces.append(list(range(len(verts), len(verts) + len(pts))))
        for p in pts:
            verts.append(bl(p))
            loops0.append((p[2], p[1]) if ax == 0 else (p[0], p[2]) if ax == 1 else (p[0], p[1]))
            colors.append((*tint, mat / 16))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    a = me.uv_layers.new(name='UVMap'); a.data.foreach_set('uv', np.asarray(loops0, np.float32).ravel())
    if uv1:
        b = me.uv_layers.new(name='lm'); b.data.foreach_set('uv', np.asarray([u for f in uv1 for u in f], np.float32).ravel())
    c = me.color_attributes.new('col', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', np.asarray(colors, np.float32).ravel())
    me.color_attributes.active_color = c
    for m in mats:
        me.materials.append(m)
    if slot_of:
        me.polygons.foreach_set('material_index', np.asarray([slot_of(f[1]) for f in mesh.f], np.int32))
    if uv1:
        me.uv_layers.active_index = 1          # Cycles bakes into the active layer, not the one named lm
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def material(name, color=None, emit=None, strength=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    if emit:
        s = nt.nodes.new('ShaderNodeEmission'); s.inputs['Color'].default_value = (*emit, 1); s.inputs['Strength'].default_value = strength
    else:
        s = nt.nodes.new('ShaderNodeBsdfDiffuse')
        if color:
            s.inputs['Color'].default_value = (*color, 1)
        else:
            at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'
            nt.links.new(at.outputs['Color'], s.inputs['Color'])
    nt.links.new(s.outputs[0], out.inputs['Surface'])
    return m


# ---------------------------------------------------------------- the bowl
def path(d):
    """a quarter of the rounded rectangle d metres out from the front of the stands: (x, z, nx, nz), outward normal"""
    hx, hz = L + 2.9 + d, W + 2.6 + d
    r = min(3.2 + d * .92, hz * .96)
    pts = []

    def line(cuts, fixed, nx, nz, along_z):
        for a, b, n in cuts:
            for i in range(n):
                t = a + (b - a) * i / n
                pts.append((fixed, t, nx, nz) if along_z else (t, fixed, nx, nz))
    line([(0, 3.8, 1), (3.8, 6.6, 1), (6.6, hz - r, 1)], hx, 1, 0, True)
    for i in range(7):
        a = i / 7 * PI / 2
        pts.append((hx - r + math.cos(a) * r, hz - r + math.sin(a) * r, math.cos(a), math.sin(a)))
    line([(hx - r, 0, 4)], hz, 0, 1, False)
    pts.append((0, hz, 0, 1))
    return pts


def arclen(P):
    acc = [0.]
    for a, b in zip(P, P[1:]):
        acc.append(acc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    return acc


def at(P, acc, s):
    s = min(max(s, 0), acc[-1] - 1e-6)
    i = next(i for i in range(len(P) - 1) if acc[i + 1] > s)
    a, b = P[i], P[i + 1]
    t = (s - acc[i]) / (acc[i + 1] - acc[i])
    n = Vector((a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t)).normalized()
    return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n[0], n[1]


def strip(m, A, ya, B, yb, mat, tint, d=1., skip=None):
    for i in range(len(A) - 1):
        if skip and skip((A[i][0] + A[i + 1][0]) / 2, (A[i][1] + A[i + 1][1]) / 2):
            continue
        q = [V(A[i][0], ya, A[i][1]), V(A[i + 1][0], ya, A[i + 1][1]), V(B[i + 1][0], yb, B[i + 1][1]), V(B[i][0], yb, B[i][1])]
        if (q[1] - q[0]).length + (q[2] - q[3]).length > .02:
            m.face(q, mat, tint, d)


def tunnel_gap(x, z):
    return x > L + 2.5 and 3.8 < z < 6.6


AISLES = (0., .34, .62, .82, 1.)        # fractions of the quarter path, so stairs stay continuous row to row


def stands(m, seats, d, y, rows, depth, rise, grow, tier, near):
    """stepped rows with stairs in the aisles; returns the d and y reached"""
    for r in range(rows):
        A, B = path(d), path(d + depth)
        cut = tunnel_gap if tier == 0 and r < 7 else None
        dens = (1.3 if r < 6 else .9) if tier == 0 else .55
        strip(m, A, y - rise - .04, A, y, CONCRETE, col(.13, .13, .14), dens, cut)
        strip(m, A, y, B, y, CONCRETE, col(.085, .088, .095), dens, cut)
        P = path(d + depth * .55); acc = arclen(P); total = acc[-1]
        centres = [f * total for f in AISLES]
        # stairs: a half step and a lit nosing in each aisle
        for k, s in enumerate(centres):
            x, z, nx, nz = at(P, acc, min(max(s, .3), total - .3))
            if cut and cut(x, z):
                continue
            yaw = math.atan2(nx, nz)
            m.box((x - nx * depth * .28, y + rise * .25, z - nz * depth * .28), (1.05, rise * .5, depth * .5), CONCRETE, col(.10, .10, .11), dens, yaw,
                  skip={(1, -1), (2, 1)})
            m.box((x - nx * depth * .53, y + rise * .5 + .008, z - nz * depth * .53), (1.05, .016, .05), METAL, col(.55, .55, .5), dens * .5, yaw,
                  skip={(0, -1), (0, 1), (1, -1), (2, 1)})
        # seats between the aisles
        P = path(d + depth * .58); acc = arclen(P); total = acc[-1]
        s = .3
        while s < total:
            gap = min(abs(s - f * total) for f in AISLES)
            x, z, nx, nz = at(P, acc, s)
            s += .54
            if gap < .82 or (cut and cut(x, z)):
                continue
            yaw = math.atan2(-nx, -nz)
            seats.append([round(x, 3), round(y, 3), round(z, 3), round(yaw, 4), tier, r])
            if near and r < 6:
                hidden = {(0, -1), (0, 1), (1, -1), (2, -1)}
                m.box((x + nx * .10, y + .42, z + nz * .10), (.48, .06, .40), SEAT, col(.5, .5, .5), 1.0, yaw, skip=hidden)
                m.box((x + nx * .33, y + .66, z + nz * .33), (.48, .46, .06), SEAT, col(.5, .5, .5), 1.0, yaw, skip=hidden)
        if not (near and r < 6):
            # far rows: one strip of seat backs from aisle to aisle
            Q = path(d + depth * .9); qa = arclen(Q)
            for f0, f1 in zip(AISLES, AISLES[1:]):
                lo, hi = f0 * qa[-1] + .8, f1 * qa[-1] - .8
                n = max(1, math.ceil((hi - lo) / 3.2))
                for i in range(n):
                    a, b = at(Q, qa, lo + (hi - lo) * i / n), at(Q, qa, lo + (hi - lo) * (i + 1) / n)
                    if cut and cut(a[0], a[1]):
                        continue
                    m.face([V(a[0], y + .40, a[1]), V(b[0], y + .40, b[1]), V(b[0], y + .80, b[1]), V(a[0], y + .80, a[1])], SEAT, col(.34, .34, .34), dens * .7)
        d += depth
        y += rise + r * grow
    return d, y


def railing(m, d, y, cut=None, post=2.2, h=1.05, sides=3):
    P = path(d); acc = arclen(P); total = acc[-1]; n = max(1, int(total / post))
    pts = [at(P, acc, i / n * total) for i in range(n + 1)]
    for i, p in enumerate(pts):
        if cut and cut(p[0], p[1]):
            continue
        m.tube(V(p[0], y, p[1]), V(p[0], y + h, p[1]), .022, METAL, col(.30, .31, .33), sides, .5)
        if i < n and not (cut and cut(pts[i + 1][0], pts[i + 1][1])):
            for k in (h, h * .55):
                m.tube(V(p[0], y + k, p[1]), V(pts[i + 1][0], y + k, pts[i + 1][1]), .02, METAL, col(.42, .43, .46), sides, .5)


def front_wall(m, d):
    P = path(d); acc = arclen(P); total = acc[-1]; n = int(total / 1.5)
    for i in range(n):
        x, z, nx, nz = at(P, acc, (i + .5) / n * total)
        if tunnel_gap(x, z):
            continue
        yaw = math.atan2(nx, nz)
        m.box((x, .52, z), (total / n - .018, .96, .12), PAD, col(.20, .20, .20), 1.6, yaw, .025, skip={(1, -1)})
        m.box((x, 1.02, z), (total / n, .05, .16), METAL, col(.25, .26, .28), 1.0, yaw, skip={(1, -1)})
    railing(m, d + .1, 1.04, tunnel_gap, 1.9, .42, 4)


def tunnel(m, d0, length, lit):
    """player tunnel through the end stand: floor, padded walls, ceiling, a lit door at the far end"""
    x0, z0, z1, h = L + 2.9 + d0, 3.8, 6.6, 2.75
    x1 = x0 + length
    m.face([V(x0, .005, z0), V(x1, .005, z0), V(x1, .005, z1), V(x0, .005, z1)], RUBBER, col(.05, .05, .055), 1, out=V(0, 1, 0))
    m.face([V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)], CONCRETE, col(.07, .07, .08), 1, out=V(0, -1, 0))
    for z, s in ((z0, 1), (z1, -1)):
        m.face([V(x0, 0, z), V(x1, 0, z), V(x1, h, z), V(x0, h, z)], CONCRETE, col(.22, .22, .23), 1.5, out=V(0, 0, s))
        for i in range(int(length / 1.4)):
            m.box((x0 + .7 + i * 1.4, .9, z + s * .05), (1.3, 1.5, .08), PAD, col(.22, .22, .22), 1.2, c_=.02)
        m.box((x0, h / 2, z), (.22, h, .22), PAD, col(.3, .3, .3), 1.5, c_=.05)
    m.box((x0, h + .12, (z0 + z1) / 2), (.24, .28, z1 - z0 + .24), PAD, col(.3, .3, .3), 1.5, c_=.05)
    m.face([V(x1, 0, z0), V(x1, 0, z1), V(x1, h, z1), V(x1, h, z0)], CONCRETE, col(.15, .15, .16), 1, out=V(-1, 0, 0))
    lit.face([V(x1 - .02, .02, 4.4), V(x1 - .02, .02, 6.0), V(x1 - .02, 2.2, 6.0), V(x1 - .02, 2.2, 4.4)], GLOW, col(1, .86, .66), 1, out=V(-1, 0, 0))
    for i in range(int(length / 1.8)):
        lit.box((x0 + 1.0 + i * 1.8, h - .03, (z0 + z1) / 2), (.16, .04, 1.1), GLOW, col(.8, .87, 1), .5, skip={(1, 1)})


def truss(m, a, b, depth, bay, rc, rd):
    a, b = Vector(a), Vector(b)
    down = V(0, -depth, 0)
    m.tube(a, b, rc, METAL, col(.13, .135, .15), 3, .25)
    m.tube(a + down, b + down, rc, METAL, col(.13, .135, .15), 3, .25)
    n = max(1, round((b - a).length / bay))
    for i in range(n):
        p, q = a.lerp(b, i / n), a.lerp(b, (i + 1) / n)
        m.tube(p, p + down, rd, METAL, col(.11, .115, .13), 3, .2)
        m.tube(p + down, q, rd, METAL, col(.11, .115, .13), 3, .2)


def lamp(m, lamps, x, y, z, w=.9, dd=.55):
    m.box((x, y + .16, z), (w + .08, .30, dd + .08), METAL, col(.05, .05, .055), .4, skip={(1, -1)})
    m.face([V(x - w / 2, y, z - dd / 2), V(x + w / 2, y, z - dd / 2), V(x + w / 2, y, z + dd / 2), V(x - w / 2, y, z + dd / 2)], LAMP, col(1, .98, .95), .3, out=V(0, -1, 0))
    for s in (-.36, .36):
        m.tube(V(x + s, y + .3, z), V(x + s, y + .9, z), .015, METAL, DARK, 3, .2)
    lamps.append([x, y, z])


def build_arena(kind):
    """returns (quadrant mesh, seats, lamps, info)"""
    m, seats, lamps = Mesh(), [], []
    info = {}
    hall = kind == 'hall'
    front_wall(m, 1.35)
    d, y = stands(m, seats, 1.7, .55, 9 if hall else 19, .86, .30, .012, 0, True)
    A, B = path(1.35), path(1.7)
    strip(m, A, .04, B, .55, CONCRETE, col(.05, .05, .055), 1, tunnel_gap)
    tunnel(m, 1.33, 7.0, m)
    # concourse walk behind the lower bowl
    top, f0 = path(d), path(d + 2.4)
    strip(m, top, y - .34, top, y, CONCRETE, col(.12, .12, .13), .7)
    strip(m, top, y, f0, y, CARPET, col(.05, .052, .065), .7)
    railing(m, d + .12, y, None, 2.2, 1.0)
    d += 2.4
    roof = 12.5 if hall else 24.0
    if not hall:
        # suites: glass fronts with warm rooms behind, a fascia for the ribbon board above
        back, inner = path(d), path(d + 1.6)
        strip(m, back, y, back, y + .9, CONCRETE, col(.06, .062, .075), .6)
        strip(m, inner, y + .9, inner, y + 2.6, SUITE, col(1, .72, .42), .25)
        strip(m, back, y + .9, inner, y + .9, CARPET, col(.08, .05, .04), .5)
        P = path(d); acc = arclen(P); n = int(acc[-1] / 1.55)
        for i in range(n + 1):
            x, z, nx, nz = at(P, acc, i / n * acc[-1])
            yaw = math.atan2(nx, nz)
            m.box((x, y + 1.75, z), (.10, 1.7, .14), METAL, col(.10, .10, .11), .4, yaw, skip={(1, -1), (1, 1)})
            if i % 3 == 0:
                m.box((x + nx * .8, y + 1.75, z + nz * .8), (.16, 1.7, 1.7), WOOD, col(.10, .06, .04), .3, yaw)
        railing(m, d - .05, y + .9, None, 2.2, .25)
        y += 2.6
        lip = path(d - 1.45)
        strip(m, back, y, lip, y, CONCRETE, col(.05, .05, .06), .45)
        strip(m, lip, y, lip, y + 1.05, METAL, col(.03, .032, .04), .5)
        info['ribbon'] = [[round(p[0], 3), round(p[1], 3), p[2], p[3]] for p in lip]
        info['ribbonY'] = [round(y + .12, 3), round(y + .93, 3)]
        d -= 1.05
        y += 1.3
        strip(m, lip, y - .25, path(d), y - .1, CONCRETE, col(.07, .07, .08), .4)
        railing(m, d, y, None, 2.2, .9)
        d, y = stands(m, seats, d + .05, y, 16, .84, .48, 0, 1, False)
        top = path(d)
        strip(m, top, y - .48, top, y, CONCRETE, col(.1, .1, .11), .4)
        strip(m, top, y, path(d + 2.0), y, CONCRETE, col(.07, .072, .08), .4)
        d += 2.0
    else:
        info['ribbon'] = [[round(p[0], 3), round(p[1], 3), p[2], p[3]] for p in path(d - .05)]
        info['ribbonY'] = [round(y + 1.9, 3), round(y + 2.8, 3)]                  # clear of the back row's heads
        P = path(d); acc = arclen(P); n = int(acc[-1] / 4.2)
        for i in range(1, n):                                                     # pilasters: the small hall's walls are in view
            x, z, nx, nz = at(P, acc, i / n * acc[-1])
            m.box((x, (y + roof) / 2, z), (.5, roof - y, .5), CONCRETE, col(.13, .13, .14), .3, math.atan2(nx, nz), .05)
    wall = path(d)
    strip(m, wall, y, wall, roof, BRICK if hall else CONCRETE, col(.16, .11, .09) if hall else col(.035, .038, .05), .18)
    outer = path(d)
    hx, hz = outer[0][0], outer[-1][1]
    ceil = path(d)
    for i in range(len(ceil) - 1):
        a, b = ceil[i], ceil[i + 1]
        m.face([V(0, roof, 0), V(a[0], roof, a[1]), V(b[0], roof, b[1])], METAL, col(.014, .016, .022), .08, out=V(0, -1, 0))
    # roof steel
    ty = 11.6 if hall else 22.2
    x = 2.0
    while x < hx - 2:
        truss(m, V(x, ty, 0), V(x, ty, hz - .5), 1.6, 2.7, .075, .04)
        x += 4.0
    for z in (3.6, 13.0 if not hall else 9.5):
        truss(m, V(0, ty, z), V(hx - .5, ty, z), 1.6, 2.8, .09, .045)
    cz = 12.4 if not hall else 9.0
    m.box((7.5, ty - 1.9, cz), (15, .05, .9), METAL, col(.06, .062, .07), .25)
    for z in (cz - .45, cz + .45):
        m.tube(V(0, ty - .9, z), V(15, ty - .9, z), .025, METAL, col(.18, .19, .2), 3, .2)
        for i in range(11):
            m.tube(V(i * 1.5, ty - 1.9, z), V(i * 1.5, ty - .9, z), .018, METAL, col(.14, .15, .16), 3, .2)
    ly = 10.4 if hall else 19.6
    for i in range(7):
        for z in (7.5, 10.5):
            if not (hall and z > 8 and i > 5):
                lamp(m, lamps, 1.25 + i * 2.5, ly, z)
    for i in range(3):
        lamp(m, lamps, 16.6 if hall else 19.0, ly, 1.2 + i * 2.4, .55, .9)
    if not hall:
        for k in range(3):
            m.box((10.0, 17.2 - k * .62, 8.0), (1.5 - k * .1, .56, .9 - k * .06), RUBBER, col(.012, .012, .014), .3, yaw=PI / 4, c_=.08)
        m.tube(V(10, 17.5, 8), V(10, 22.2, 8), .02, METAL, DARK, 4, .2)
    info['bounds'] = [hx, hz, roof]
    return m, seats, lamps, info


def build_gym():
    m, seats, lamps = Mesh(), [], []
    hx, hz, roof = 19.5, 13.0, 9.0
    brick, pad = col(.42, .30, .24), col(.34, .34, .34)
    for x in np.arange(0, hx - .01, 3.25):
        m.face([V(x, 0, hz), V(x + 3.25, 0, hz), V(x + 3.25, 6.0, hz), V(x, 6.0, hz)], BRICK, brick, .7, out=V(0, 0, -1))
        m.face([V(x + .17, 6.0, hz), V(x + 3.08, 6.0, hz), V(x + 3.08, 8.0, hz), V(x + .17, 8.0, hz)], GLOW, col(.75, .86, 1), .5, out=V(0, 0, -1))
        m.face([V(x, 8.0, hz), V(x + 3.25, 8.0, hz), V(x + 3.25, roof, hz), V(x, roof, hz)], CONCRETE, col(.3, .3, .3), .3, out=V(0, 0, -1))
        for dx in (0, .25, 1.6, 3.0):
            m.box((x + dx + .04, 7.0, hz - .04), (.07, 2.0, .08), METAL, col(.1, .1, .11), .4)
        if x:                                                         # nothing may straddle a mirror plane
            m.box((x, 4.5, hz - .2), (.36, 9.0, .42), CONCRETE, col(.34, .33, .31), .5, c_=.03)
        else:
            m.box((.09, 4.5, hz - .2), (.18, 9.0, .42), CONCRETE, col(.34, .33, .31), .5, skip={(0, -1)})
    for z in np.arange(0, hz - .01, 3.25):
        m.face([V(hx, 0, z), V(hx, 0, z + 3.25), V(hx, roof, z + 3.25), V(hx, roof, z)], BRICK, brick, .7, out=V(-1, 0, 0))
    for i in range(int(hz / 1.25)):
        m.box((hx - .07, 1.0, .63 + i * 1.25), (.12, 1.9, 1.2), PAD, pad, 1.4, c_=.035)
    for x in np.arange(3.25, hx, 6.5):
        truss(m, V(x, roof - .15, 0), V(x, roof - .15, hz - .3), .8, 1.3, .06, .03)
    for x in (4.0, 11.0):
        for z in (3.5, 8.5):
            lamp(m, lamps, x, 7.6, z, 1.2, .35)
    for i in range(int(hx / 3.9)):
        m.face([V(i * 3.9, roof, 0), V(i * 3.9 + 3.9, roof, 0), V(i * 3.9 + 3.9, roof, hz), V(i * 3.9, roof, hz)], METAL, col(.12, .12, .13), .15, out=V(0, -1, 0))
    # pull-out wooden bleachers along the side line
    for r in range(3):
        z, y = W + 3.0 + r * .72, .42 + r * .34                    # behind the team chairs
        for x0 in (0, 3.6, 7.2):
            m.box((x0 + 1.75, y, z), (3.5, .05, .26), WOOD, col(.55, .40, .24), 1.2, c_=.006)
            if r:                                                   # where this row's feet go; the front row has the floor
                m.box((x0 + 1.75, r * .34 - .02, z - .38), (3.5, .04, .34), WOOD, col(.45, .33, .20), 1.0, c_=.006)
            for dx in (.1, 1.75, 3.4):
                m.box((x0 + dx, (y - .03) / 2, z + .1), (.06, y - .03, .5), METAL, col(.12, .12, .13), .6)
    return m, seats, lamps, {'ribbon': [], 'ribbonY': [0, 0], 'bounds': [hx, hz, roof]}


def build_roof():
    """a rooftop court at dusk. The city and the sky are photographed (sky.ktx2), so only what stands within
    reach is modelled: parapet, the posts and rails of the ball fence, floodlight poles, two small bleachers."""
    m, seats, lamps = Mesh(), [], []
    hx, hz = 19.2, 12.4
    stone, cap = col(.27, .26, .245), col(.40, .39, .37)
    zinc, alu = col(.30, .31, .33), col(.55, .57, .60)
    for x in np.arange(0, hx - .01, 2.4):
        w = min(2.4, hx - x)
        m.face([V(x, 0, hz), V(x + w, 0, hz), V(x + w, 1.0, hz), V(x, 1.0, hz)], CONCRETE, stone, .9, out=V(0, 0, -1))
    for z in np.arange(0, hz - .01, 2.4):
        w = min(2.4, hz - z)
        m.face([V(hx, 0, z), V(hx, 0, z + w), V(hx, 1.0, z + w), V(hx, 1.0, z)], CONCRETE, stone, .9, out=V(-1, 0, 0))
    m.box((hx / 2, 1.04, hz + .1), (hx, .08, .34), CONCRETE, cap, .8, c_=.015, skip={(0, -1)})
    m.box((hx + .1, 1.04, hz / 2), (.34, .08, hz), CONCRETE, cap, .8, c_=.015, skip={(2, -1)})
    # the ball fence: posts and rails here, the chain link is drawn by the game
    for y in (2.55, 4.0):
        m.tube(V(0, y, hz + .08), V(hx + .08, y, hz + .08), .024, METAL, zinc, 6, .3)
        m.tube(V(hx + .08, y, 0), V(hx + .08, y, hz + .08), .024, METAL, zinc, 6, .3)
    for x in np.arange(1.2, hx - .5, 2.4):                            # never on a mirror plane
        m.tube(V(x, 1.06, hz + .08), V(x, 4.04, hz + .08), .036, METAL, zinc, 6, .4, caps=True)
    for z in np.arange(1.2, hz - .5, 2.4):
        m.tube(V(hx + .08, 1.06, z), V(hx + .08, 4.04, z), .036, METAL, zinc, 6, .4, caps=True)
    m.tube(V(hx + .08, 1.06, hz + .08), V(hx + .08, 4.04, hz + .08), .045, METAL, zinc, 6, .4, caps=True)
    # floodlights: a pole at each corner and two more along each side line
    for x in (6.5, hx + .3):
        z = hz + .32
        m.tube(V(x, 0, z), V(x, 9.3, z), .10, METAL, col(.16, .17, .19), 10, .5, r1=.065)
        m.box((x, .16, z), (.34, .32, .34), METAL, col(.12, .12, .13), .6, c_=.03)
        m.box((x, 9.32, z), (1.5, .07, .07), METAL, col(.12, .12, .13), .4)
        for dx in (-.45, .45):
            m.tube(V(x + dx, 9.3, z), V(x + dx, 9.3, z - .34), .022, METAL, col(.12, .12, .13), 5, .3)
            lamp(m, lamps, x + dx, 8.4, z - .34, .52, .34)
    # aluminium bleachers behind the chairs: seat plank, foot plank, and the frame under them
    for r in range(3):
        z, y = W + 2.95 + r * .66, r * .34
        for x0 in (1.0, 5.3):
            m.box((x0 + 2.05, y + .42, z + .02), (4.1, .045, .25), METAL, alu, 1.3, c_=.008)
            if r:
                m.box((x0 + 2.05, y - .02, z - .34), (4.1, .035, .28), METAL, alu, 1.0, c_=.006)
            for dx in (.12, 1.45, 2.75, 3.98):
                m.tube(V(x0 + dx, 0, z + .1), V(x0 + dx, y + .40, z + .1), .024, METAL, zinc, 5, .4)
                if r:
                    m.tube(V(x0 + dx, 0, z - .42), V(x0 + dx, y - .04, z - .42), .022, METAL, zinc, 5, .4)
                    m.tube(V(x0 + dx, y - .04, z - .42), V(x0 + dx, y + .40, z + .1), .018, METAL, zinc, 4, .3)
        x = 1.35
        while x < 9.2:
            if not 4.85 < x < 5.55:                                   # the gap between the two stands
                seats.append([round(x, 3), round(y, 3), round(z, 3), round(PI, 4), 0, r])
            x += .56
    return m, seats, lamps, {'ribbon': [], 'ribbonY': [0, 0], 'bounds': [hx, hz, 9.4], 'fill': [.7, .7]}


# ---------------------------------------------------------------- the day courts
# Built whole, not as a mirrored quadrant: a garage on one side and a lifeguard tower on another is what makes a place.
def run_of_posts(m, hx, hz, h, rails, r, post, mat, tint):
    """posts every 2.4 m and level rails all the way round the court"""
    corners = [(-hx, -hz), (hx, -hz), (hx, hz), (-hx, hz)]
    for i, (ax, az) in enumerate(corners):
        bx, bz = corners[(i + 1) % 4]
        a, b = V(ax, 0, az), V(bx, 0, bz)
        for y, rr in rails:
            m.tube(a + V(0, y, 0), b + V(0, y, 0), rr, mat, tint, 5, .2)
        n = max(1, round((b - a).length / 2.4))
        for k in range(n):
            p = a.lerp(b, k / n)
            post(m, p, h, r if k else r * 1.25, mat, tint)


def bleacher(m, seats, x0, x1, mat, plank, frame):
    """three rows facing the court from +z, between x0 and x1"""
    mid, wide = (x0 + x1) / 2, x1 - x0
    for r in range(3):
        z, y = W + 2.95 + r * .66, r * .34
        m.box((mid, y + .42, z + .02), (wide, .045, .25), mat, plank, 1.3, c_=.008)
        if r:
            m.box((mid, y - .02, z - .34), (wide, .035, .28), mat, plank, 1.0, c_=.006)
        for dx in (.12, wide / 3, wide * 2 / 3, wide - .12):
            m.tube(V(x0 + dx, 0, z + .1), V(x0 + dx, y + .40, z + .1), .024, METAL, frame, 5, .4)
            if r:
                m.tube(V(x0 + dx, 0, z - .42), V(x0 + dx, y - .04, z - .42), .022, METAL, frame, 5, .4)
                m.tube(V(x0 + dx, y - .04, z - .42), V(x0 + dx, y + .40, z + .1), .018, METAL, frame, 4, .3)
        x = x0 + .35
        while x < x1 - .2:
            seats.append([round(x, 3), round(y, 3), round(z, 3), round(PI, 4), 0, r])
            x += .56


def slab(m, a, mat, tint, d=1.):
    """a flat polygon seen from both sides"""
    m.face(a, mat, tint, d)
    m.face(list(reversed(a)), mat, tint, d)


def bin_(m, x, z, tint):
    m.tube(V(x, 0, z), V(x, .95, z), .28, METAL, tint, 12, .6, r1=.33)
    m.tube(V(x, .95, z), V(x, 1.04, z), .35, METAL, tint, 12, .5, caps=True)
    m.box((x, 1.08, z), (.18, .05, .05), METAL, col(.05, .05, .06), .3)


def cottage(m, x0, x1, z0, z1, h, wall, mat, roof, windows, face):
    """a plain house with a pitched roof; `face` (+-1 in z, or in x when given as ('x', s)) carries the windows"""
    mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    m.box((mx, h / 2, mz), (x1 - x0, h, z1 - z0), mat, wall, .7)
    ridge = h + min(x1 - x0, z1 - z0) * .3
    along_x = (x1 - x0) >= (z1 - z0)
    e = .35
    if along_x:
        A, B = V(x0 - e, ridge, mz), V(x1 + e, ridge, mz)
        for z in (z0 - e, z1 + e):
            slab(m, [V(x0 - e, h - .05, z), V(x1 + e, h - .05, z), B, A], CONCRETE, roof, .7)
        for x in (x0, x1):
            slab(m, [V(x, h, z0), V(x, h, z1), V(x, ridge - .1, mz)], mat, wall, .5)
    else:
        A, B = V(mx, ridge, z0 - e), V(mx, ridge, z1 + e)
        for x in (x0 - e, x1 + e):
            slab(m, [V(x, h - .05, z0 - e), V(x, h - .05, z1 + e), B, A], CONCRETE, roof, .7)
        for z in (z0, z1):
            slab(m, [V(x0, h, z), V(x1, h, z), V(mx, ridge - .1, z)], mat, wall, .5)
    axis, s = face
    trim, glass = col(.55, .54, .50), col(.035, .045, .062)
    for u, y, w, hh in windows:                          # u along the face, from its middle
        if axis == 'z':
            z = z1 if s > 0 else z0
            m.box((mx + u, y, z + s * .02), (w + .12, hh + .12, .05), WOOD, trim, .6)
            m.box((mx + u, y, z + s * .04), (w, hh, .03), METAL, glass, .6)
            m.box((mx + u, y, z + s * .06), (.05, hh, .02), WOOD, trim, .3)
        else:
            x = x1 if s > 0 else x0
            m.box((x + s * .02, y, mz + u), (.05, hh + .12, w + .12), WOOD, trim, .6)
            m.box((x + s * .04, y, mz + u), (.03, hh, w), METAL, glass, .6)
            m.box((x + s * .06, y, mz + u), (.02, hh, .05), WOOD, trim, .3)


def build_street():
    """the blacktop: a chain-link cage on a neighbourhood street, late afternoon. Houses and hedges past what stands
    here are photographed (sky_street.ktx2)."""
    m, seats, hx, hz = Mesh(), [], 19.2, 12.4
    zinc, dark = col(.26, .27, .29), col(.09, .10, .11)
    post = lambda m, p, h, r, mat, tint: m.tube(p, p + V(0, h + .05, 0), r, mat, tint, 6, .4, caps=True)
    run_of_posts(m, hx, hz, 3.8, ((2.0, .022), (3.8, .026)), .038, post, METAL, zinc)
    for x0, x1 in ((-9.4, -5.3), (-5.0, -1.0), (1.0, 5.1), (5.4, 9.4)):
        bleacher(m, seats, x0, x1, METAL, col(.55, .57, .60), zinc)
    brick, brick2 = col(.36, .15, .09), col(.44, .29, .18)
    # the garage the Driveway Cup is named for, its roller door to the court
    cottage(m, -12.5, -4.0, -18.4, -14.4, 2.9, brick, BRICK, col(.10, .09, .09), [(3.2, 1.55, .9, .9)], ('z', 1))
    for i in range(5):
        m.box((-9.1, .25 + i * .46, -14.36), (4.6, .44, .05), WOOD, col(.60, .59, .55), .7, c_=.012)
    m.box((-9.1, 2.52, -14.34), (4.9, .12, .1), WOOD, col(.30, .28, .25), .5)
    m.box((-9.1, .012, -13.4), (5.0, .022, 2.0), CONCRETE, col(.30, .29, .27), .6, skip={(1, -1)})
    # garden wall with a coping, a gate gap in the middle
    for x0, x1 in ((-2.6, 3.4), (4.8, 12.6)):
        m.box(((x0 + x1) / 2, .5, -13.6), (x1 - x0, 1.0, .24), BRICK, brick2, .8)
        m.box(((x0 + x1) / 2, 1.04, -13.6), (x1 - x0 + .06, .08, .32), CONCRETE, col(.40, .39, .36), .6, c_=.015)
    for x in (-2.0, -1.2, -.4):
        bin_(m, x, -14.3, col(.05, .13, .08) if x < -1 else col(.05, .07, .14))
    # hydrant
    red = col(.45, .05, .03)
    m.tube(V(14.6, 0, -13.3), V(14.6, .55, -13.3), .13, METAL, red, 10, .6)
    m.tube(V(14.6, .55, -13.3), V(14.6, .70, -13.3), .15, METAL, red, 10, .6, r1=.05, caps=True)
    m.tube(V(14.36, .36, -13.3), V(14.84, .36, -13.3), .065, METAL, red, 8, .4, caps=True)
    # street lamps and a utility pole
    for x, z, s in ((-20.6, 13.6, 1), (20.6, -13.6, -1)):
        m.tube(V(x, 0, z), V(x, 6.2, z), .11, METAL, dark, 8, .4, r1=.07)
        m.tube(V(x, 6.2, z), V(x + s * .9, 6.55, z - s * .5), .045, METAL, dark, 6, .3)
        m.box((x + s * 1.05, 6.5, z - s * .58), (.5, .16, .26), METAL, dark, .4, yaw=.5, c_=.04)
    pole = col(.16, .11, .07)
    m.tube(V(9.0, 0, -16.5), V(9.0, 9.4, -16.5), .16, WOOD, pole, 8, .4, r1=.11, caps=True)
    for y in (8.9, 8.3):
        m.box((9.0, y, -16.5), (1.7, .09, .09), WOOD, pole, .3)
    # water for whoever is playing
    for s in (-1, 1):
        x = s * 14.9
        m.box((x, .18, W + 2.25), (.62, .36, .40), RUBBER, col(.03, .10, .26), .8, c_=.04)
        m.box((x, .385, W + 2.25), (.64, .05, .42), RUBBER, col(.55, .56, .56), .5, c_=.015)
        for i in range(5):
            bx = x - .2 * s + i * .1
            m.tube(V(bx, .41, W + 2.2 + (i % 2) * .1), V(bx, .60, W + 2.2 + (i % 2) * .1), .032, METAL, col(.30, .42, .50), 7, .2, caps=True)
    return m, seats, [], {'ribbon': [], 'ribbonY': [0, 0], 'bounds': [hx, hz, 9.4], 'fill': [.62, .62], 'whole': True, 'floor': [56, 40]}


def build_pier():
    """the boardwalk: a painted court on a timber deck by the sea. The beach and the water are photographed
    (sky_pier.ktx2), palms and all; only the rail, the benches and the lifeguard tower are built here."""
    m, seats, hx, hz = Mesh(), [], 19.2, 12.4
    timber, white, red = col(.33, .25, .17), col(.66, .65, .60), col(.55, .08, .05)
    post = lambda m, p, h, r, mat, tint: m.box((p.x, h / 2, p.z), (r * 2, h, r * 2), mat, tint, .5, c_=.012)
    run_of_posts(m, hx, hz, 1.12, ((.56, .035), (1.10, .055)), .065, post, WOOD, timber)
    for x0, x1 in ((-9.4, -5.3), (-5.0, -1.0), (1.0, 5.1), (5.4, 9.4)):
        bleacher(m, seats, x0, x1, WOOD, white, col(.50, .50, .48))
    # lifeguard tower
    tx, tz = -8.0, -15.6
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube(V(tx + sx * 1.35, 0, tz + sz * 1.35), V(tx + sx * 1.05, 2.15, tz + sz * 1.05), .09, WOOD, white, 7, .4)
        m.tube(V(tx + sx * 1.3, .5, tz - 1.3), V(tx + sx * 1.1, 1.8, tz + 1.1), .045, WOOD, white, 5, .3)
    m.box((tx, 2.22, tz), (2.9, .14, 2.9), WOOD, timber, .7, c_=.02)
    m.box((tx, 3.2, tz - .45), (2.1, 1.8, 1.7), WOOD, white, .8, c_=.02)
    m.box((tx, 2.66, tz + .42), (2.12, .26, .02), WOOD, red, .6)
    m.box((tx, 3.42, tz + .42), (1.5, .72, .02), METAL, col(.035, .05, .07), .6)
    for s in (-1, 1):
        slab(m, [V(tx - 1.45, 4.12, tz - .45 + s * 1.2), V(tx + 1.45, 4.12, tz - .45 + s * 1.2), V(tx + 1.45, 4.55, tz - .45), V(tx - 1.45, 4.55, tz - .45)], WOOD, red, .7)
    for x in np.arange(-1.38, 1.39, .69):
        m.box((tx + x, 2.72, tz + 1.38), (.07, .9, .07), WOOD, white, .3)
    m.box((tx, 3.16, tz + 1.38), (2.9, .08, .1), WOOD, red, .5)
    slab(m, [V(tx + 1.45, 2.25, tz - .1), V(tx + 1.45, 2.25, tz + .9), V(tx + 3.9, .02, tz + .9), V(tx + 3.9, .02, tz - .1)], WOOD, timber, .8)
    for x in (-3.0, 16.0):
        m.box((x, .45, -13.4), (1.9, .07, .42), WOOD, timber, .7, c_=.012)
        m.box((x, .80, -13.62), (1.9, .34, .06), WOOD, timber, .7, c_=.012)
        for dx in (-.8, .8):
            m.box((x + dx, .22, -13.45), (.09, .44, .36), METAL, col(.08, .09, .10), .4)
    for x, tint in ((17.6, col(.05, .24, .48)), (-13.0, col(.05, .13, .08))):
        bin_(m, x, -13.3, tint)
    return m, seats, [], {'ribbon': [], 'ribbonY': [0, 0], 'bounds': [hx, hz, 9.4], 'fill': [.62, .62], 'whole': True, 'floor': [56, 40]}


# ---------------------------------------------------------------- hoop (the +x end; the game mirrors it for the other)
def build_hoop():
    parts = {}

    def M(node, mat):
        return parts.setdefault(f'{node}_{mat}', Mesh())
    pad, steel, alu, white = M('stand', 'pad'), M('stand', 'steel'), M('board', 'alu'), M('board', 'white')
    # base unit and padded post
    pad.box((17.15, .30, 0), (1.55, .52, 1.15), PAD, c_=.09)
    for z in (-.585, .585):
        M('stand', 'rubber').box((17.15, .09, z), (1.4, .14, .06), RUBBER, c_=.02)
    post0, post1 = V(16.62, .45, 0), V(16.34, 2.05, 0)
    lean = post1 - post0
    for z in (-.22, .22):
        steel.tube(post0 + V(0, 0, z), post1 + V(0, 0, z), .07, METAL, n=10, caps=True)
    # one thick wrap round the post, corners rolled
    axis = lean.normalized()
    across = V(axis.y, -axis.x, 0)

    def section(p, hu, hz, r=.11):
        ring = ((-hu, -hz + r), (-hu + r * .3, -hz + r * .3), (-hu + r, -hz), (hu - r, -hz), (hu - r * .3, -hz + r * .3), (hu, -hz + r),
                (hu, hz - r), (hu - r * .3, hz - r * .3), (hu - r, hz), (-hu + r, hz), (-hu + r * .3, hz - r * .3), (-hu, hz - r))
        return [p + across * a + V(0, 0, b) for a, b in ring]
    foot, head = post0 - V(.02, 0, 0), post1 - V(.02, -.02, 0)
    A, B = section(foot, .27, .33), section(head, .23, .31)
    for i in range(len(A)):
        j = (i + 1) % len(A)
        pad.face([A[i], A[j], B[j], B[i]], PAD, out=(A[i] + A[j]) / 2 - foot)
    pad.face(B, PAD, out=axis)
    pad.box((16.26, 2.16, 0), (.40, .20, .62), PAD, c_=.07)
    # twin arms out to the board, tension rods underneath, a strut to the rear frame
    for z in (-.21, .21):
        a, b = V(16.30, 2.02, z), V(13.46, 3.44, z)
        dirv = (b - a)
        steel.tube(a, b, .062, METAL, n=8, caps=True)
        steel.tube(V(16.55, 1.30, z * 1.3), V(14.35, 3.02, z), .028, METAL, n=8, caps=True)
        steel.tube(V(14.35, 3.02, z), a + dirv * .72, .022, METAL, n=8)
        for t in (.02, .72, .98):
            p = a + dirv * t
            steel.box((p.x, p.y, p.z), (.14, .16, .045), METAL, c_=.01)
            M('stand', 'bolt').tube(p + V(0, 0, z * .12), p + V(0, 0, z * .12 + (.05 if z > 0 else -.05)), .022, METAL, n=6, caps=True)
        steel.tube(V(17.6, .55, z * 1.6), V(16.45, 1.75, z), .03, METAL, n=8, caps=True)
    steel.tube(V(16.28, 1.95, 0), V(14.9, 2.70, 0), .045, METAL, n=10, caps=True)
    M('stand', 'alu').tube(V(14.9, 2.70, 0), V(14.2, 3.07, 0), .028, METAL, n=10, caps=True)
    for a, b in ((V(13.46, 3.44, -.21), V(13.46, 3.44, .21)), (V(14.35, 3.02, -.21), V(14.35, 3.02, .21))):
        steel.tube(a, b, .03, METAL, n=8)
    # rear support plate the board hangs on
    for z in (-.34, .34):
        steel.box((13.30, 3.34, z), (.07, .78, .09), METAL, c_=.012)
        steel.tube(V(13.36, 3.44, z * .62), V(13.33, 3.69, z), .022, METAL, n=8)
    for y in (2.99, 3.69):
        steel.box((13.30, y, 0), (.07, .09, .77), METAL, c_=.012)
    # the open courts: a square post sunk in the ground, two goosenecks out to the same rear plate
    post, px = M('post', 'steel'), 15.55
    post.box((px, 1.58, 0), (.17, 3.16, .17), METAL, c_=.02)
    post.box((px, .012, 0), (.46, .024, .46), METAL, c_=.008)
    M('post', 'pad').box((px, 1.0, 0), (.36, 1.9, .36), PAD, c_=.08)
    for x in (-.17, .17):
        for z in (-.17, .17):
            M('post', 'bolt').tube(V(px + x, .02, z), V(px + x, .07, z), .022, METAL, n=6, caps=True)
    for z in (-.2, .2):
        elbow = V(px - .35, 3.62, z * .6)
        post.tube(V(px, 3.0, z * .3), elbow, .055, METAL, n=8)
        post.tube(elbow, V(13.36, 3.44, z), .055, METAL, n=8, caps=True)
        post.tube(V(px - .06, 2.3, z * .3), V(14.2, 3.45, z * .8), .028, METAL, n=8, caps=True)
    for z in (-.34, .34):
        post.box((13.30, 3.34, z), (.07, .78, .09), METAL, c_=.012)
    for y in (2.99, 3.69):
        post.box((13.30, y, 0), (.07, .09, .77), METAL, c_=.012)
    for z in (-.34, .34):
        for y in (2.99, 3.69):
            M('board', 'bolt').tube(V(13.26, y, z), V(13.245, y, z), .026, METAL, n=6, caps=True)
    # backboard: 13 mm glass in a deep aluminium frame
    mid = (BB_B + BB_T) / 2
    g = M('board', 'glass')
    x0, x1 = BBX, BBX + .013
    y0, y1, z1 = BB_B + .03, BB_T - .03, BB_W - .03
    for x, s in ((x0, -1), (x1, 1)):
        g.face([V(x, y0, -z1), V(x, y0, z1), V(x, y1, z1), V(x, y1, -z1)], METAL, out=V(s, 0, 0))
    edge = M('board', 'glassedge')
    for y in (y0 + .004, y1 - .004):
        edge.box(((x0 + x1) / 2, y, 0), (x1 - x0, .008, 2 * z1), METAL)
    for s in (-1, 1):
        edge.box(((x0 + x1) / 2, mid, s * (z1 - .004)), (x1 - x0, y1 - y0, .008), METAL)
    cx = BBX + .016
    alu.box((cx, BB_T - .022, 0), (.055, .044, 2 * BB_W), METAL, c_=.008)
    alu.box((cx, BB_B + .022, 0), (.055, .044, 2 * BB_W), METAL, c_=.008)
    for s in (-1, 1):
        alu.box((cx, mid, s * (BB_W - .022)), (.055, BB_T - BB_B - .088, .044), METAL, c_=.008)
        for y in (BB_B + .022, mid, BB_T - .022):
            for z in (s * (BB_W - .022), s * .42):
                if y != mid or abs(z) > .8:
                    M('board', 'bolt').tube(V(BBX - .011, y, z), V(BBX - .019, y, z), .011, METAL, n=6, caps=True)

    def outline(ya, yb, za, zb, t, x):
        for y in (ya + t / 2, yb - t / 2):
            white.box((x, y, (za + zb) / 2), (.0016, t, zb - za), METAL)
        for z in (za + t / 2, zb - t / 2):
            white.box((x, (ya + yb) / 2, z), (.0016, yb - ya - 2 * t, t), METAL)
    outline(BB_B + .046, BB_T - .046, -BB_W + .046, BB_W - .046, .05, BBX - .0012)
    outline(RIM_Y - .006, RIM_Y + .457, -.305, .305, .051, BBX - .0016)
    # bottom and lower-side padding
    bp = M('board', 'pad')
    bp.box((BBX + .016, BB_B - .028, 0), (.105, .085, 2 * BB_W + .09), PAD, c_=.034)
    for s in (-1, 1):
        bp.box((BBX + .016, BB_B + .17, s * (BB_W + .018)), (.105, .36, .06), PAD, c_=.026)
    led = M('board', 'led')
    led.box((BBX + .046, BB_T - .012, 0), (.012, .020, 2 * BB_W - .02), METAL)
    for s in (-1, 1):
        led.box((BBX + .046, mid, s * (BB_W - .014)), (.012, BB_T - BB_B - .03, .020), METAL)
    # shot clock housing
    cb = M('board', 'housing')
    cb.box((BBX + .11, BB_T + .31, 0), (.13, .48, .66), METAL, c_=.018)
    for z in (-.2, .2):
        cb.tube(V(BBX + .09, BB_T - .01, z), V(BBX + .09, BB_T + .08, z), .016, METAL, n=8)

    # ---- rim assembly, relative to its pivot on the board face
    px, py = BBX, RIM_Y
    R = lambda x, y, z: V(x - px, y - py, z)
    orange, black = M('rim', 'rim'), M('rim', 'rubber')
    orange.torus(R(HX, RIM_Y, 0), RIM_R + TUBE, TUBE, METAL, nu=72, nv=10)
    orange.torus(R(HX, RIM_Y - .024, 0), RIM_R + .004, .0032, METAL, nu=72, nv=5)
    for i in range(12):
        a = (i + .5) / 12 * TAU
        cx_, cz = HX + math.cos(a) * (RIM_R + .006), math.sin(a) * (RIM_R + .006)
        tang = V(-math.sin(a), 0, math.cos(a))
        pts = [R(cx_, RIM_Y - .006, cz) + tang * (.011 * math.cos(t / 6 * PI)) + V(0, -.020 * math.sin(t / 6 * PI), 0) for t in range(7)]
        orange.path(pts, .0028, METAL, n=5)
    orange.box(R(BBX - .008, RIM_Y - .045, 0), (.016, .125, .20), METAL, c_=.004)
    orange.box(R(BBX - .082, RIM_Y - .030, 0), (.135, .045, .19), METAL, c_=.012)
    for z in (-.078, .078):
        for y in (RIM_Y + .004, RIM_Y - .092):
            M('rim', 'bolt').tube(R(BBX - .016, y, z), R(BBX - .025, y, z), .0095, METAL, n=6, caps=True)
        orange.tube(R(BBX - .13, RIM_Y - .10, z * .9), R(HX + RIM_R * .93, RIM_Y - .014, z * 1.0), .0065, METAL, n=8)
        orange.tube(R(BBX - .012, RIM_Y - .10, z * .9), R(BBX - .13, RIM_Y - .10, z * .9), .0065, METAL, n=8)
        # breakaway springs
        coil = [R(BBX - .03 - .085 * t / 60, RIM_Y - .072 + .0125 * math.cos(t / 60 * 7 * TAU), z * .45 + .0125 * math.sin(t / 60 * 7 * TAU)) for t in range(61)]
        M('rim', 'bolt').path(coil, .0032, METAL, n=4)
    black.box(R(BBX - .075, RIM_Y - .073, 0), (.11, .012, .12), RUBBER, c_=.003)
    return parts


# ---------------------------------------------------------------- floor-level furniture
def build_props():
    out = {}
    chair = Mesh()
    frame = col(.22, .23, .25)
    chair.box((0, .47, .02), (.46, .075, .43), PAD, col(.30, .30, .30), c_=.028)
    chair.box((0, .80, -.22), (.46, .34, .065), PAD, col(.30, .30, .30), c_=.028)
    for x in (-.21, .21):
        chair.path([V(x, 0, .22), V(x, .44, -.14), V(x, .99, -.245)], .014, METAL, frame, 5)
        chair.path([V(x, 0, -.24), V(x, .44, .19)], .014, METAL, frame, 5)
        chair.tube(V(x, .42, -.17), V(x, .42, .21), .012, METAL, frame, 5)
    for z, y in ((.215, .02), (-.232, .02), (-.23, .63)):
        chair.tube(V(-.21, y, z), V(.21, y, z), .011, METAL, frame, 5)
    out['chair'] = chair

    low = Mesh()                                        # the same chair from 6 m off and further
    low.box((0, .47, .02), (.46, .075, .43), PAD, col(.30, .30, .30), skip={(1, -1)})
    low.box((0, .80, -.22), (.46, .34, .065), PAD, col(.30, .30, .30), skip={(0, -1), (0, 1), (1, -1)})
    for x in (-.21, .21):
        low.path([V(x, 0, .22), V(x, .44, -.14), V(x, .99, -.245)], .014, METAL, frame, 3)
        low.tube(V(x, 0, -.24), V(x, .45, .19), .014, METAL, frame, 3)
    out['chair_lo'] = low

    cam = Mesh()
    body, lens = col(.035, .037, .042), col(.012, .012, .014)
    for i in range(3):
        a = i / 3 * TAU + .4
        cam.tube(V(0, 1.15, 0), V(math.cos(a) * .45, 0, math.sin(a) * .45), .018, METAL, col(.12, .12, .13), 6)
    cam.tube(V(0, 1.05, 0), V(0, 1.28, 0), .045, METAL, body, 10, caps=True)
    cam.box((0, 1.45, -.03), (.24, .30, .46), METAL, body, c_=.035)
    cam.tube(V(0, 1.44, .2), V(0, 1.44, .43), .082, RUBBER, lens, 14, caps=True)
    cam.tube(V(0, 1.44, .43), V(0, 1.44, .50), .103, RUBBER, lens, 14, r1=.112, caps=True)
    cam.box((-.17, 1.55, -.2), (.09, .09, .2), METAL, body, c_=.02)
    cam.box((0, 1.66, -.02), (.05, .05, .3), RUBBER, lens, c_=.01)
    for z in (-.1, -.2):
        cam.tube(V(.14, 1.38, z), V(.36, 1.3, z - .2), .011, METAL, col(.18, .18, .2), 6)
    out['camera'] = cam

    hc = Mesh()
    hc.box((0, 0, 0), (.15, .11, .09), RUBBER, col(.02, .02, .022), c_=.02)
    hc.box((0, .068, -.005), (.06, .035, .06), RUBBER, col(.015, .015, .016), c_=.01)
    hc.tube(V(0, -.005, .045), V(0, -.005, .2), .047, RUBBER, col(.015, .015, .017), 12, caps=True)
    hc.tube(V(0, -.005, .2), V(0, -.005, .25), .058, RUBBER, col(.012, .012, .013), 12, caps=True)
    out['handcam'] = hc

    t = Mesh()
    tz = W + 2.05
    t.box((0, .755, tz), (9.5, .05, .62), WOOD, col(.11, .07, .045), c_=.01)
    t.box((0, .39, tz - .27), (9.5, .68, .05), METAL, col(.04, .042, .05), c_=.008)
    for x in (-4.72, -2.36, 0, 2.36, 4.72):
        t.box((x, .37, tz), (.06, .72, .58), METAL, col(.05, .05, .06), c_=.008)
    for i, x in enumerate((-3.6, -1.8, -.4, 1.5, 3.3)):
        t.box((x, .93, tz - .08), (.42, .27, .025), METAL, col(.02, .02, .022), c_=.006)
        t.face([V(x - .19, .81, tz - .064), V(x + .19, .81, tz - .064), V(x + .19, 1.05, tz - .064), V(x - .19, 1.05, tz - .064)], GLOW, col(.10, .22, .42), out=V(0, 0, 1))
        t.box((x, .80, tz - .08), (.09, .09, .07), METAL, col(.06, .06, .07))
        t.box((x + .1, .787, tz + .14), (.38, .016, .15), RUBBER, col(.03, .03, .033), c_=.004)
        t.tube(V(x - .35, .78, tz + .06), V(x - .35, .95, tz + .04), .006, METAL, col(.1, .1, .1), 5)
        t.box((x - .35, .965, tz + .045), (.03, .06, .03), RUBBER, col(.02, .02, .02), c_=.01)
        if i % 2 == 0:
            t.tube(V(x + .5, .78, tz + .1), V(x + .5, .97, tz + .1), .033, METAL, col(.45, .5, .55), 8, caps=True)
    out['table'] = t
    return out


def chairs():
    """[x, z, yaw, kind]: 0 bench, 1 courtside fan, 2 table crew"""
    out = []
    for s in (-1, 1):
        for i in range(9):
            out.append([s * (5.6 + i * 1.054), W + 2.2, PI, 0])
    for i in range(36):
        x = -10.85 + i * .62
        out.append([x, -(W + 1.75), 0, 1])
        out.append([x + .31, -(W + 2.65), 0, 1])
    for s in (-1, 1):
        for i in range(9):
            z = 1.75 + i * .62
            for sz in (-1, 1):
                out.append([s * (L + 2.35), sz * z, -s * PI / 2, 1])
    for i in range(12):
        out.append([-3.9 + i * .71, W + 2.68, PI, 2])
    return [[round(v, 3) for v in c] for c in out]


# ---------------------------------------------------------------- bake and export
def export(path_, obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(filepath=str(path_), export_format='GLB', use_selection=True, export_yup=True,
                              export_vertex_color='ACTIVE', export_image_format='NONE', export_apply=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.render.threads_mode = 'FIXED'; s.render.threads = 18          # other people's apps are open on this machine
    s.cycles.samples = 160
    s.cycles.max_bounces = 4
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
    return s


def area(name, p, target, energy, size, size_y=None, spread=PI, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = energy; l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y or size; l.spread = spread; l.color = color
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = bl(p)
    o.rotation_euler = (Vector(bl(target)) - Vector(bl(p))).to_track_quat('-Z', 'Y').to_euler()
    return o


def bake_to(ob, img):
    for m in ob.data.materials:
        n = m.node_tree.nodes.get('bake') or m.node_tree.nodes.new('ShaderNodeTexImage')
        n.name = 'bake'; n.image = img
        m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=3, use_clear=True)
    px = np.empty(img.size[0] * img.size[1] * 4, np.float32)
    img.pixels.foreach_get(px)
    return px.reshape(img.size[1], img.size[0], 4).copy()


def smooth(px):
    """light is low frequency: average each texel with covered neighbours to take the path-tracing grain off"""
    mask = (px[..., 3] > .5).astype(np.float32)
    v = px[..., 0:3].mean(axis=2) * mask
    for _ in range(2):
        s, w = v * 4, mask * 4
        for ax in (0, 1):
            for k in (-1, 1):
                s = s + np.roll(v, k, ax) * 2; w = w + np.roll(mask, k, ax) * 2
        v = np.where(mask > 0, s / np.maximum(w, 1e-6), 0)
    return v


def save_png(path_, rgb):
    h, w = rgb.shape[:2]
    img = bpy.data.images.new('png', w, h, alpha=True)
    img.colorspace_settings.name = 'Non-Color'
    px = np.ones((h, w, 4), np.float32); px[..., :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(px.ravel())
    img.filepath_raw = str(path_); img.file_format = 'PNG'; img.save()


def blank(name, w, h):
    img = bpy.data.images.new(name, w, h, alpha=True, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    return img


def sunlit_sky(scene, hdr):
    """the day courts' sky as ambient light. Its sun is clipped away and a lamp stands in, on the same azimuth as
    the game's key light over the players (render/stage.js), so the two sets of shadows agree. Returns the unit vector
    to the sun (game axes) and how far (0..1 of a turn) the photograph is rotated to put its sun there."""
    img = bpy.data.images.load(str(pathlib.Path(hdr).resolve()))
    w, h = img.size
    px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)     # row 0 is the bottom
    r, c = divmod(int(np.argmax(px[..., :3].sum(axis=2))), w)
    peak, elevation = float(px[r, c, :3].max()), (r + .5) / h * 180 - 90
    az = math.atan2(-.36, .42)
    el = math.radians(min(58, max(30, elevation)))
    to_sun = V(math.cos(el) * math.sin(az), math.sin(el), math.cos(el) * math.cos(az))
    # column s of the sky faces (-cos 2 pi s, -sin 2 pi s) in the game and in Blender alike
    turn = ((c + .5) / w - math.atan2(-to_sun.z, -to_sun.x) / TAU) % 1
    print(f'  sky sun: peak {peak:.0f} at column {(c + .5) / w:.3f}, {elevation:.1f} deg up; turned {turn:.3f}')
    px[..., :3] = np.minimum(px[..., :3], 4)
    img = bpy.data.images.new('sky-clipped', w, h, alpha=True, float_buffer=True)
    img.pixels.foreach_set(px.ravel())
    nt = scene.world.node_tree
    env, spin, at = (nt.nodes.new(n) for n in ('ShaderNodeTexEnvironment', 'ShaderNodeMapping', 'ShaderNodeTexCoord'))
    env.image = img
    spin.inputs['Rotation'].default_value = (0, 0, -turn * TAU)
    nt.links.new(at.outputs['Generated'], spin.inputs['Vector'])
    nt.links.new(spin.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    return to_sun, turn


def variant(kind):
    print('=== bowl', kind)
    scene = reset()
    day = kind in ('street', 'pier')
    builders = {'gym': build_gym, 'roof': build_roof, 'street': build_street, 'pier': build_pier}
    mesh, seats, lamps, info = builders[kind]() if kind in builders else build_arena(kind)
    bare = day or kind in ('gym', 'roof')                # team chairs only: no table, no courtside row
    whole, post = info.get('whole', False), 'post' if day else 'stand'
    size = 2048 if kind == 'arena' else 1024
    uv1 = pack(mesh, size)
    mats = [material('diff'), material('suite', emit=(1, .66, .36)), material('glow', emit=(1, .93, .84)), material('lampface', emit=(1, .97, .93))]
    slot = lambda mat: {SUITE: 1, GLOW: 2, LAMP: 3}.get(mat, 0)
    quad = make('bowl', mesh, mats, uv1, slot)
    copies = []
    for sx, sz in () if whole else ((-1, 1), (1, -1), (-1, -1)):
        c = quad.copy(); scene.collection.objects.link(c)
        c.scale = (sx, sz, 1); copies.append(c)          # game z is Blender -y
    # the floor, and the furniture that shades it
    fw, fd = info.get('floor', (36, 24))
    fm = Mesh()
    fm.face([V(-fw / 2, 0, -fd / 2), V(-fw / 2, 0, fd / 2), V(fw / 2, 0, fd / 2), V(fw / 2, 0, -fd / 2)], WOOD, col(.5, .33, .18), out=V(0, 1, 0))
    floor = make('floor', fm, [material('floor', color=(.50, .33, .18))], [[(p[0] / fw + .5, .5 - p[2] / fd) for p in fm.f[0][0]]])
    plain = material('prop', color=(.12, .12, .13))
    props = build_props()
    ch = make('occ_chair', props['chair'], [plain])
    ch.location = (0, 0, -50)
    for x, z, yaw, k in chairs():
        if bare and k != 0:
            continue
        o = ch.copy(); scene.collection.objects.link(o)
        o.location = bl((x, 0, z)); o.rotation_euler = (0, 0, yaw)
    if not bare:
        make('occ_table', props['table'], [plain])
    for name, hm in build_hoop().items():
        if name.startswith(post + '_') or name == 'board_pad':
            a = make('occ_' + name, hm, [plain])
            b = a.copy(); scene.collection.objects.link(b); b.scale = (-1, 1, 1)

    # court light: the rig over the floor. house light: everything that lights the people and the building.
    court, house = [], []
    gym = kind == 'gym'
    for x, y, z in lamps:
        for sx in (-1, 1):
            for sz in (-1, 1):
                p = (x * sx, y - .05, z * sz)
                # aimed nearly straight down, the end banks hotter: corners and baselines read as bright as centre court
                ax, az, beam, boost = (.9, .7, 2.5, 0) if gym else (.5, .25, 2.3, 0) if kind == 'roof' else AIM[kind]
                watts = 260 if gym else 900 * (1 + boost * max(0, abs(x) - 6) / 10)
                court.append(area('c', p, (x * sx * ax, 0, z * sz * az), watts, .8, .5, beam))
    hx, hz, roof = info['bounds']
    sky = None
    if day:
        to_sun, turn = sunlit_sky(scene, SKY[kind])
        lamp = bpy.data.lights.new('sun', 'SUN'); lamp.energy = 3; lamp.angle = math.radians(1.5)
        sun = bpy.data.objects.new('sun', lamp); scene.collection.objects.link(sun)
        sun.rotation_euler = Vector(bl(to_sun)).to_track_quat('Z', 'Y').to_euler()     # a sun lamp shines along its -Z
        court.append(sun)
        sky = scene.world.node_tree.nodes['Background']
        info.update(sun=[round(v, 4) for v in to_sun], turn=round(turn, 4))
    elif kind == 'roof':
        nt = scene.world.node_tree
        env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(str(pathlib.Path(SKY[kind]).resolve()))
        sky = nt.nodes['Background']
        nt.links.new(env.outputs['Color'], sky.inputs['Color'])
    elif gym:
        for sx in (-1, 1):
            for sz in (-1, 1):
                house.append(area('h', (sx * 10, 6, sz * 11), (sx * 8, 0, 0), 500, 4, 2, PI, (.85, .92, 1)))
    else:
        top = 11.0 if kind == 'hall' else 21.0
        for sx in (-1, 1):
            for sz in (-1, 1):
                house.append(area('h', (sx * 7, top - 1, sz * 7), (sx * 20, 2, sz * 18), 1500 if kind == 'hall' else 5200, 6, 6))
                house.append(area('h', (sx * hx * .55, roof - .6, sz * hz * .7), (sx * hx * .8, 6, sz * hz * .9), 500, 8, 8))
    emis = {m.name: m.node_tree.nodes['Emission'].inputs['Strength'] for m in mats[1:]}
    images = {'bowl': blank('lm', size, size), 'floor': blank('lmf', 1024, 704)}
    baked = {}
    if 'evenness' in WHAT:                     # quick floor-only check of the court rig
        scene.cycles.samples = 24
        for o in house:
            o.hide_render = True
        px = bake_to(floor, images['floor'])
        f = smooth(px); h, w = f.shape
        at_ = lambda x, z: float(f[min(h - 1, int((1 - (z + 12) / 24) * h)), int((x + 18) / 36 * w)])
        c = at_(.5, .5)
        for z in (0, 4, 7.2, 9.5):
            print('  z', z, ' '.join(f'{at_(x, z) / c:.2f}' for x in (.5, 4, 8, 11, 12.7, 14, 16)))
        return
    for pass_ in ('court', 'house'):
        for o in court:
            o.hide_render = pass_ != 'court'
        for o in house:
            o.hide_render = pass_ != 'house'
        emis['suite'].default_value = 2.2 if pass_ == 'house' else 0
        emis['glow'].default_value = 5.0 if pass_ == 'house' else 0
        emis['lampface'].default_value = 0
        if sky:
            sky.inputs['Strength'].default_value = 1 if pass_ == 'house' else 0
        for key, ob in (('bowl', quad), ('floor', floor)):
            baked[pass_, key] = smooth(bake_to(ob, images[key]))
    # normalise: court light 1 = the middle of the floor
    f = baked['court', 'floor']
    h, w = f.shape
    ref = float(f[int(h * .35):int(h * .65), int(w * .28):int(w * .72)].mean())
    lit = baked['house', 'bowl']
    href = float(np.percentile(lit[lit > 0], 98.5))
    print(f'  court ref {ref:.3f}  house ref {href:.3f}')
    for key, suffix in (('bowl', ''), ('floor', '_floor')):
        rgb = np.zeros((*baked['court', key].shape, 3), np.float32)
        rgb[..., 0] = np.sqrt(np.clip(baked['court', key] / ref / 1.5, 0, 1))
        rgb[..., 1] = np.sqrt(np.clip(baked['house', key] / href, 0, 1))
        save_png(WORK / f'lm_{kind}{suffix}.png', rgb)
    info.update(seats=seats, chairs=[c for c in chairs() if not bare or c[3] == 0], lamps=lamps, house=href / ref)
    (OUT / f'meta_{kind}.json').write_text(json.dumps(info, separators=(',', ':')))
    # export the quadrant with a single material
    for c in copies:
        bpy.data.objects.remove(c)
    quad.data.materials.clear()
    quad.data.materials.append(material('bowl'))
    export(WORK / f'bowl_{kind}.glb', [quad])
    print(f'  {sum(len(f[0]) - 2 for f in mesh.f)} triangles in the quadrant, {len(seats)} seats')


for k in ('arena', 'hall', 'gym', 'roof', 'street', 'pier'):
    if k in WHAT:
        variant(k)
if 'hoop' in WHAT:
    reset()
    obs = []
    for name, hm in build_hoop().items():
        mname = name.split('_', 1)[1]
        mt = bpy.data.materials.get(mname) or material(mname, color=(.5, .5, .5))
        obs.append(make(name, hm, [mt]))
    export(WORK / 'hoop.glb', obs)
    print('hoop triangles', sum(sum(len(f[0]) - 2 for f in m.f) for m in build_hoop().values()))
if 'props' in WHAT:
    reset()
    mt = material('prop')
    export(WORK / 'props.glb', [make(n, m, [mt]) for n, m in build_props().items()])
