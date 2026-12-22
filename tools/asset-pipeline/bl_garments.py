import sys; sys.path.insert(0,'tools'); from bl_common import *
import bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector
reset(); d=np.load('_tmp/base.npz'); V=d['v']; names=list(d['names']); W=d['W']
os.makedirs('_tmp/g',exist_ok=True)
sm=lambda x,a,b: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def apply_mods(o):
    dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=m; return o
def getv(o): a=np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',a); return zup(a.reshape(-1,3))
def getn(o): a=np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('normal',a); return zup(a.reshape(-1,3))
def setv(o,v): o.data.vertices.foreach_set('co',yup(v).ravel()); o.data.update()
def faces(o): return [tuple(p.vertices) for p in o.data.polygons]
def only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
body=mesh('body',V,d['fb']); body.modifiers.new('s','SUBSURF').levels=1; body.modifiers['s'].render_levels=1; apply_mods(body); only(body); bpy.ops.object.shade_smooth()
BV,BN,BF=getv(body),getn(body),faces(body)
def adj(n,F):
    e=set()
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): e.add((min(a,b),max(a,b)))
    return np.array(sorted(e))
def smooth(v,E,it,k=.5,fix=None):
    deg=np.bincount(E.ravel(),minlength=len(v))[:,None]
    for _ in range(it):
        s=np.zeros_like(v); np.add.at(s,E[:,0],v[E[:,1]]); np.add.at(s,E[:,1],v[E[:,0]]); nv=v+(s/deg-v)*k
        if fix is not None: nv[fix]=v[fix]
        v=nv
    return v
def fair_edges(v,F,it=14,lift=0):
    from collections import Counter
    c=Counter((min(a,b),max(a,b)) for f in F for a,b in zip(f,tuple(f[1:])+tuple(f[:1]))); be=np.array([e for e,n in c.items() if n==1])
    nb={}
    for a,b in be: nb.setdefault(a,[]).append(b); nb.setdefault(b,[]).append(a)
    k=np.array([i for i in nb if len(nb[i])==2]); A=np.array([nb[i] for i in k]); v=v.copy()
    for t in range(it):
        for lam in (.5,-.52): m=(v[A[:,0]]+v[A[:,1]])/2-v[k]; v[k]+=lam*m
        if t%3==0: m=(v[A[:,0]]+v[A[:,1]])/2-v[k]; v[k]+=.35*m
    return v,k
def clip(v,F,f): # marching triangles: keep f<0
    T=[]; 
    for q in F: T.append((q[0],q[1],q[2])); 
    for q in F:
        if len(q)==4: T.append((q[0],q[2],q[3]))
    nv=list(map(tuple,v)); cache={}; out=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in cache:
            t=f[a]/(f[a]-f[b]); t=min(max(t,.02),.98); cache[k]=len(nv); nv.append(tuple(v[a]+(v[b]-v[a])*t))
        return cache[k]
    for t in T:
        s=[f[i]<0 for i in t]; n=sum(s)
        if n==3: out.append(t)
        elif n==0: continue
        else:
            while not (s[0] and not s[2] if n==2 else s[0]): t=t[1:]+t[:1]; s=s[1:]+s[:1]
            a,b,c=t
            if n==1: out.append((a,cut(a,b),cut(a,c)))
            else: 
                ca=cut(c,a); bc=cut(b,c); out.append((a,b,bc)); out.append((a,bc,ca))
    nv=np.array(nv); used=sorted({i for t in out for i in t}); mp={u:i for i,u in enumerate(used)}
    return nv[used],[tuple(mp[i] for i in t) for t in out]
def quadriflow(o,n):
    only(o); r=bpy.ops.object.quadriflow_remesh(target_faces=n,use_preserve_sharp=False,use_preserve_boundary=True,use_mesh_symmetry=False,smooth_normals=True,mode='FACES',seed=1); print('quadriflow',r,len(o.data.polygons)); return o
def drape(o,frames,pin,bend=.4,mass=.25,tension=12,shrink=0,selfc=True):
    if 'pin' not in o.vertex_groups: o.vertex_groups.new(name='pin')
    for i in np.where(pin>0)[0]: o.vertex_groups['pin'].add([int(i)],float(pin[i]),'REPLACE')
    m=o.modifiers.new('c','CLOTH'); s=m.settings; s.quality=10; s.mass=mass; s.tension_stiffness=tension; s.compression_stiffness=tension; s.shear_stiffness=tension*.4; s.bending_stiffness=bend; s.air_damping=3; s.vertex_group_mass='pin'; s.shrink_min=shrink
    c=m.collision_settings; c.distance_min=.003; c.collision_quality=3; c.use_self_collision=selfc; c.self_distance_min=.003
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames
    for f in range(1,frames+1): bpy.context.scene.frame_set(f)
    apply_mods(o); bpy.context.scene.frame_set(1); return o
col=body.modifiers.new('col','COLLISION'); body.collision.thickness_outer=.004; body.collision.thickness_inner=.02; body.collision.cloth_friction=8
# ---------------- jersey ----------------
def jersey_f(p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]
    ya=np.array([1.30,1.425,1.45,1.48,1.52,1.58,1.64,1.70,1.76]); xa=np.array([.30,.30,.222,.196,.180,.170,.169,.172,.176])
    arm=(x-np.interp(y,ya,xa))*.8
    zc=.028; front=sm(z,-.02,.10); ny=1.690*(1-front)+1.612*front   # neckline bottom: back, front
    nw=.098; neck=1-np.sqrt((x/nw)**2+(np.maximum(1.80-y,0)/(1.80-ny))**2); neck=np.where(y>1.80,1,neck)*.1
    return np.maximum.reduce([arm,neck,1.070-y,y-1.85])
f=jersey_f(BV); jv,jf=clip(BV,BF,f)
o=mesh('jersey',jv,jf); E=adj(len(jv),jf); n=getn(o)
for _ in range(6): n=smooth(n,E,1,1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
y=jv[:,1]; off=.010+.012*sm(y,1.62,1.45)+.012*sm(y,1.40,1.18)
v=jv+n*off[:,None]; v=smooth(v,E,14,.5,fix=None); v=v+n*.004; setv(o,v)
quadriflow(o,9000); jv=getv(o); y=jv[:,1]
# extra girth below the chest so it falls in folds, tucked in at the waist
g=sm(y,1.50,1.30)*.085; jv[:,0]*=1+g; jv[:,2]=(jv[:,2]-.0)*(1+g); tuck=sm(y,1.185,1.125); jv[:,0]*=1-.150*tuck; jv[:,2]*=1-.150*tuck; setv(o,jv)
drape(o,46,(y<1.128).astype(float),bend=.30,mass=.22,tension=9); jv=getv(o); E=adj(len(jv),faces(o)); jv=smooth(jv,E,1,.35); jv,bk_=fair_edges(jv,faces(o),110); jv=smooth(jv,E,3,.35,fix=bk_); setv(o,jv)
np.savez('_tmp/g/jersey_hi.npz',v=jv,f=np.array(faces(o))); hi_j=o
# ---------------- shorts (parametric trouser topology) ----------------
tree=BVHTree.FromPolygons([tuple(c) for c in yup(BV)],BF)
def hit(o_,dir_): # outermost distance from inside
    o1=Vector(yup(np.array(o_,float))); d1=Vector(yup(np.array(dir_,float))).normalized(); r=0; p=o1.copy()
    for _ in range(4):
        h=tree.ray_cast(p,d1,.5)
        if h[0] is None: break
        r=(h[0]-o1).length; p=h[0]+d1*.002
        if r>.30: break
    return r
KO,KI=44,26; RU,RL=26,30   # columns outer/inner, rows upper/lower (per leg)
YW,YC,YH=1.150,.900,.618
hipL=np.array(d['head'][names.index('thigh_l')]); knee=np.array(d['head'][names.index('calf_l')])
def upper(y,t): # t 0..1 front centre -> outside -> back centre
    a=t*math.pi; dr=np.array([math.sin(a),0,math.cos(a)]); c=np.array([0,y,.0]); 
    r=0
    for yy in (y,y-.012,y+.012): r=max(r,hit([0.0,yy,0.0],dr) if y>1.0 else 0)
    if y<=1.0: # hull of the two thighs
        yy=max(y,.93); r=0
        for cx in (.0,.05,.10): 
            h=hit([cx,yy,0],dr); p=np.array([cx,0,0])+dr*h; r=max(r,p@dr)
    return c+dr*(r+.013+.020*float(sm(np.array(y),1.13,1.02)))
def lower(y,t): # t 0..1 around leg: outer half then inner half
    k=(1.111-y)/(1.111-knee[1]); c=hipL+(knee-hipL)*k; c=np.array([c[0]+.004,y,c[2]]); a=t*2*math.pi; dr=np.array([math.sin(a),0,math.cos(a)])
    r=hit(c,dr); r=r if 0<r<.16 else .10
    loose=.020+.026*float(sm(np.array(y),.92,.66)); return c+dr*(r+loose)
rows=[]
P={}
verts=[];idx={}
def add(k,p):
    if k not in idx: idx[k]=len(verts); verts.append(p)
    return idx[k]
hold={}
for side in (1,-1):
    grid=[]
    for i in range(RU+1):
        y=YW+(YC-YW)*i/RU
        for j in range(KO+1):
            t=j/KO; p=upper(y,t)
            if i>RU*.45: # ease into the leg ring
                w=float(sm(np.array(i/RU),.45,1.0)); q=lower(y,.5*t); 
                if t<.18 or t>.82: 
                    m=min(t,1-t)/.18; q=q*m+np.array([p[0],y,q[2]])*(1-m)
                p=p*(1-w)+q*w
            k=('c',i,j) if j in(0,KO) else (side,i,j)
            if j in (0,KO): p=np.array([0,p[1],p[2]])
            add(k,p*[side,1,1])
    fr=verts[idx[('c',RU,0)]]; bk=verts[idx[('c',RU,KO)]]
    for j in range(1,KI): # crotch seam from back centre under to front centre, shared by both legs
        s=j/KI; a=s*math.pi; p=np.array([0,YC-.022*math.sin(a),bk[2]+(fr[2]-bk[2])*(.5-.5*math.cos(a))]); add(('x',j),p)
    for i in range(1,RL+1):
        y=YC+(YH-YC)*i/RL; w=float(sm(np.array(i/RL),0,.45))
        for j in range(KO+KI):
            t=(j/KO*.5) if j<=KO else .5+.5*(j-KO)/KI
            q=lower(y,t); 
            top=np.array(verts[idx[('c',RU,j)] if j in(0,KO) else idx[(side,RU,j)] if j<KO else idx[('x',j-KO)]])*[side if j<KO and j>0 else 1,1,1]
            p=np.array([top[0],y,top[2]])*(1-w)+q*w; p[0]=max(p[0],.004+.0*w); add((side,'l',i,j),p*[side,1,1])
F=[]; tag=[]
def u(side,i,j): return idx[('c',i,j)] if j in(0,KO) else idx[(side,i,j)]
def l(side,i,j):
    j%=KO+KI
    if i==0: return u(side,RU,j) if j<=KO else idx[('x',j-KO)]
    return idx[(side,'l',i,j)]
for side in(1,-1):
    for i in range(RU):
        for j in range(KO): q=(u(side,i,j),u(side,i+1,j),u(side,i+1,j+1),u(side,i,j+1)); F.append(q if side>0 else q[::-1])
    for i in range(RL):
        for j in range(KO+KI): q=(l(side,i,j),l(side,i+1,j),l(side,i+1,j+1),l(side,i,j+1)); F.append(q if side>0 else q[::-1])
sv=np.array(verts); s=mesh('shorts',sv,F); E=adj(len(sv),F); print('shorts',len(sv),len(F))
fix=sv[:,1]>1.135; sv=smooth(sv,E,6,.5,fix=fix); setv(s,sv)
drape(s,34,(sv[:,1]>1.112).astype(float),bend=1.6,mass=.30,tension=22,selfc=False); sv=getv(s); sv=smooth(sv,E,1,.35)
# keep the shorts outside the tucked jersey
jt=BVHTree.FromPolygons([tuple(c) for c in yup(getv(hi_j))],faces(hi_j))
for i in np.where(sv[:,1]>1.05)[0]:
    c=Vector(yup(np.array([0,sv[i,1],0.0]))); p=Vector(yup(sv[i])); dr=p-c; L=dr.length; h=jt.ray_cast(c,dr.normalized(),.4)
    if h[0] is not None and L<(h[0]-c).length+.007: sv[i]=zup(np.array(c+dr.normalized()*((h[0]-c).length+.007)))
sv=smooth(sv,E,2,.4); setv(s,sv)
np.savez('_tmp/g/shorts_hi.npz',v=sv,f=np.array(F),key=np.array([repr(k) for k in idx]))
print('jersey y',jv[:,1].min(),jv[:,1].max(),'shorts y',sv[:,1].min(),sv[:,1].max())
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('_tmp/g/garments.blend'))
# preview
sk=mat('s',(.20,.10,.06),.45); body.data.materials.append(sk); hi_j.data.materials.append(mat('j',(.75,.77,.8),.75)); s.data.materials.append(mat('k',(.72,.74,.78),.75))
setup(1500,900,32)
objs=[body,hi_j,s]
for k,(dx,ry) in enumerate([(-1.15,20),(.2,95),(1.5,185)]):
    for o in objs:
        c=o.copy(); 
        for m in list(c.modifiers): c.modifiers.remove(m)
        bpy.context.scene.collection.objects.link(c); c.location=(dx,0,0); c.rotation_euler=(0,0,math.radians(ry))
for o in objs: o.hide_render=True
area((-3,4,5),(0,1.2,0),2,420); area((4,4,-3),(0,1,0),2,250,(.8,.9,1)); cam((.15,1.2,7.2),(.15,1.08,0),32); render('_tmp/p3.png')
