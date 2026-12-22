# 24 spectators x 4 poses -> impostor atlas (colour + coverage/shirt mask)
import sys; sys.path.insert(0,'tools'); from bl_common import *
from human import *; import re
B0,VT,F,FT,G=load_base(); CL='_dl/mpfb/clo/'; groups={}
for f,g in zip(F,G): groups.setdefault(g,set()).update(f)
rig=json.load(open(D+'rigs/standard/rig.game_engine.json')); WJ=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']; bn=[b for b in rig if b!='Root']; bi={b:i for i,b in enumerate(bn)}
Wb=np.zeros((NV,len(bn)))
for b in bn:
    for i,w in WJ.get(b,[]): Wb[i,bi[b]]=w
Wb/=np.maximum(Wb.sum(1,keepdims=True),1e-6)
def macro2(sex,muscle,weight,race):
    d=target(f'macrodetails/{race}-{sex}-young').copy(); seg=lambda v,lo,mid,hi:({lo:1-v*2,mid:v*2} if v<.5 else {mid:1-(v-.5)*2,hi:(v-.5)*2})
    for m,a in seg(muscle,'minmuscle','averagemuscle','maxmuscle').items():
        for w,b in seg(weight,'minweight','averageweight','maxweight').items():
            if a*b>1e-3: d+=a*b*target(f'macrodetails/universal-{sex}-young-{m}-{w}')
    return d
def obj(p):
    V=[];T=[];Fv=[];Ft=[]
    for l in open(p,errors='ignore'):
        w=l.split()
        if not w: continue
        if w[0]=='v': V.append([float(x) for x in w[1:4]])
        elif w[0]=='vt': T.append([float(x) for x in w[1:3]])
        elif w[0]=='f': a=[x.split('/') for x in w[1:]]; Fv.append([int(x[0])-1 for x in a]); Ft.append([int(x[1])-1 for x in a])
    return np.array(V),np.array(T),Fv,Ft
_m={}
def clo(kind,name):
    if (kind,name) in _m: return _m[(kind,name)]
    d_=CL+f'{kind}/{name}/'; mh=[x for x in os.listdir(d_) if x.endswith('.mhclo')][0]; t=open(d_+mh,errors='ignore').read().splitlines(); sc={}; ref=[];on=False;dele=False; ob=None; mt=None; hide=set()
    for l in t:
        w=l.split()
        if not w: continue
        if w[0] in('x_scale','y_scale','z_scale'): sc[w[0][0]]=(int(w[1]),int(w[2]),float(w[3]))
        elif w[0]=='obj_file': ob=w[1]
        elif w[0]=='material' and len(w)>1: mt=w[1]
        elif w[0]=='verts': on=True
        elif w[0]=='delete_verts': on=False; dele=True
        elif on and re.match(r'^-?\d',w[0]): ref.append([float(x) for x in w])
        elif dele and re.match(r'^\d',w[0]):
            k=0
            while k<len(w):
                if k+2<len(w) and w[k+1]=='-': hide.update(range(int(w[k]),int(w[k+2])+1)); k+=3
                else:
                    if w[k].isdigit(): hide.add(int(w[k]))
                    k+=1
    img=None
    if mt and os.path.exists(d_+mt):
        for l in open(d_+mt,errors='ignore'):
            w=l.split()
            if w and w[0]=='diffuseTexture': img=d_+os.path.basename(w[1])
    V,T,Fv,Ft=obj(d_+ob); I=np.zeros((len(ref),3),int); K=np.zeros((len(ref),3)); O=np.zeros((len(ref),3))
    for i,r in enumerate(ref):
        if len(r)<9: I[i]=int(r[0]); K[i]=[1,0,0]
        else: I[i]=[int(x) for x in r[:3]]; K[i]=r[3:6]; O[i]=r[6:9]
    _m[(kind,name)]=(I,K,O,sc,T,Fv,Ft,img,hide); return _m[(kind,name)]
def fit(c,B):
    I,K,O,sc=c[:4]; s=np.array([abs(B[sc[a][0]][k]-B[sc[a][1]][k])/sc[a][2] if a in sc else 1 for k,a in enumerate('xyz')]); return (B[I]*K[:,:,None]).sum(1)+O*s, (Wb[I]*np.abs(K)[:,:,None]).sum(1)
ax={'x':0,'y':1,'z':2}
def Rm(*rs):
    M=np.eye(3)
    for a,d_ in rs:
        t=math.radians(d_); c,s=math.cos(t),math.sin(t); m=np.eye(3); i=ax[a]; j,k=(i+1)%3,(i+2)%3; m[j,j]=c;m[k,k]=c;m[j,k]=-s;m[k,j]=s; M=m@M
    return M
def pose(kind,r): # global rotations (delta from bind) per bone, mirrored L/R helper. +x is the figure's left
    P={}; j=lambda s:(r.random()-.5)*2*s
    def both(f):
        for s,sg in(('l',1),('r',-1)): f(s,sg)
    if kind<2:
        lean=6+j(6); P['torso']=Rm(('x',lean if kind==0 else 2))
        both(lambda s,sg:P.update({f'thigh_{s}':Rm(('x',-84+j(3)),('y',sg*(6+j(5)))),f'calf_{s}':Rm(('x',2+j(8))),f'foot_{s}':Rm()}))
        if kind==0: both(lambda s,sg:P.update({f'upperarm_{s}':Rm(('z',-sg*36),('x',-14+j(8))),f'lowerarm_{s}':Rm(('z',-sg*52),('x',-32+j(6)),('y',-sg*22))}))
        else: both(lambda s,sg:P.update({f'upperarm_{s}':Rm(('z',-sg*34),('x',-34+j(5))),f'lowerarm_{s}':Rm(('z',-sg*50),('x',-82+j(6)),('y',-sg*(44)))}))
    else:
        P['torso']=Rm(('x',-3+j(3)),('z',j(4)))
        both(lambda s,sg:P.update({f'thigh_{s}':Rm(('x',-4+j(4)),('z',-sg*3)),f'calf_{s}':Rm(('x',5)),f'foot_{s}':Rm()}))
        if kind==2: both(lambda s,sg:P.update({f'upperarm_{s}':Rm(('z',sg*(92+j(14))),('x',-14)),f'lowerarm_{s}':Rm(('z',sg*(112+j(22))),('x',-4+j(20)))}))
        else: both(lambda s,sg:P.update({f'upperarm_{s}':Rm(('z',-sg*(18)),('x',-50+j(8))),f'lowerarm_{s}':Rm(('z',-sg*30),('x',-108+j(8)),('y',-sg*40))}))
    return P
def skin(V,W,J,P):
    R={}; H={}; 
    def rot(b):
        for k in P:
            if k==b: return P[k]
        p=rig[b]['parent']; 
        if b.startswith(('spine_02','spine_03','neck','head','clavicle')): return P['torso']
        if b in('pelvis','spine_01'): return np.eye(3)
        if p in(None,'','Root'): return np.eye(3)
        return rot(p)
    for b in bn: R[b]=rot(b)
    def head(b):
        if b in H: return H[b]
        p=rig[b]['parent']; H[b]=J[b] if p in(None,'','Root') else head(p)+R[p]@(J[b]-J[p]); return H[b]
    out=np.zeros_like(V)
    for b in bn:
        w=W[:,bi[b]]
        if w.max()>0: out+=w[:,None]*((V-J[b])@R[b].T+head(b))
    return out
reset(); r=np.random.default_rng(7); mats={}
def mt(img,shirt,alpha=False,rough=.75):
    k=(img,shirt)
    if k in mats: return mats[k]
    m=mat('m',(.6,.6,.6),rough); n=m.node_tree; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(img),check_existing=True); b=n.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value=.2; n.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if alpha: n.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    m['shirt']=shirt; m['alpha']=alpha; mats[k]=m; return m
SK='_dl/mpfb/sk/'; mc=['male_casualsuit01','male_casualsuit02','male_casualsuit03','male_casualsuit04','male_casualsuit05','male_casualsuit06','male_elegantsuit01','male_worksuit01']; fc=['female_casualsuit01','female_casualsuit02','female_sportsuit01','female_elegantsuit01']
N=24; COLS,ROWS,CW,CH=16,6,1.12,2.24
import zipfile; z=zipfile.ZipFile('_dl/mpfb/sysassets.zip')
for x in z.namelist():
    if x.startswith('skins/young') and 'female' in x and x.endswith('.png') and 'suit' not in x: open(SK+os.path.basename(x),'wb').write(z.read(x))
fsk=[f for f in os.listdir(SK) if 'female' in f]
for ch in range(N):
    fem=ch%5 in(1,3); race=['african','caucasian','asian','caucasian','african'][r.integers(5)]; sex='female' if fem else 'male'; B=(B0+macro2(sex,.4+r.random()*.3,.42+r.random()*.38,race))*.1; b_=sorted(groups['body']); B[:,1]-=B[b_,1].min(); hgt=B[b_,1].max(); k=(1.62+r.random()*.12 if fem else 1.74+r.random()*.14)/hgt; B=B*k
    J={b:B[sorted(groups[rig[b]['head']['cube_name']])].mean(0) for b in bn}
    dark=race=='african'; sk=(['young_darkskinned_female_diffuse.png'] if dark else [f for f in fsk if 'light' in f]) if fem else (['young_darkskinned_male_diffuse.png','middleage_darkskinned_male_diffuse.png'] if dark else ['young_lightskinned_male_diffuse.png','young_lightskinned_male_diffuse2.png','young_lightskinned_male_diffuse3.png','middleage_lightskinned_male_diffuse.png']); sk=SK+sk[r.integers(len(sk))]
    suit=fc[[0,1,2,3,0,1][(ch//2)%6]] if fem else mc[ch%8]; hair=(['bob01','long01','ponytail01','braid01','bob02'][ch%5] if not dark or r.random()<.4 else 'afro01') if fem else (['short01','short02','short03','short04'][r.integers(4)] if not dark else [None,'afro01',None,'short04'][r.integers(4)])
    parts=[]; hd=clo('clothes',suit)[8]; bz=[(f,t) for f,t,g in zip(F,FT,G) if g=='body' and not all(i in hd for i in f)]; bf=[x[0] for x in bz]; bft=[x[1] for x in bz]; parts.append((B,Wb,VT,bf,bft,sk,'skin'))
    for kind,nm in(('clothes',suit),('clothes',['shoes01','shoes02','shoes04','shoes05'][r.integers(4)]),('hair',hair)):
        if nm is None: continue
        c=clo(kind,nm); v,w=fit(c,B); w=w/np.maximum(w.sum(1,keepdims=True),1e-6); parts.append((v,w,c[4],c[5],c[6],c[7],'hair' if kind=='hair' else ('suit' if nm==suit else 'shoe')))
    for ps in range(4):
        P=pose(ps,np.random.default_rng(ch*4+(0 if ps<2 else 2))); cell=ch*4+ps; cx=(cell%COLS+.5)*CW; cy=(ROWS-1-cell//COLS)*CH
        body=skin(B,Wb,J,P); dy=-body[b_,1].min(); dz=-body[sorted(groups['joint-pelvis']),2].mean()
        for v,w,T,fv,ft,img,typ in parts:
            q=skin(v,w,J,P)+[cx,cy+dy+.02,dz]
            o=mesh('p',q,fv,T,ft)
            if typ=='suit':
                o.data.materials.append(mt(img,1)); o.data.materials.append(mt(img,0)); yy=np.array([v[list(f),1].mean() for f in fv]); xx=np.array([abs(v[list(f),0]).mean() for f in fv]); o.data.polygons.foreach_set('material_index',((yy<J['pelvis'][1]+.0)&(xx<.30)).astype(np.int32))
            else: o.data.materials.append(mt(img,0,typ=='hair'))
W_,H_=COLS*CW,ROWS*CH; s=bpy.context.scene; setup(1792,1344,48,bg=(.55,.62,.75),strength=.55,transparent=True); s.view_settings.view_transform='Standard'
sun=bpy.data.lights.new('s','SUN'); sun.energy=3.1; sun.angle=.5; so=bpy.data.objects.new('s',sun); so.rotation_euler=(math.radians(48),0,math.radians(14)); s.collection.objects.link(so)
c=cam((W_/2,H_/2+30*math.sin(.14),30*math.cos(.14)),(W_/2,H_/2,0),ortho=W_); c.data.clip_end=200
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; render('_tmp/crowd_c.png')
for m in bpy.data.materials: # mask pass
    n=m.node_tree; out=n.nodes['Material Output']; e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,1,1,1) if m.get('shirt') else (0,0,0,1)
    if m.get('alpha'):
        t=[x for x in n.nodes if x.type=='TEX_IMAGE'][0]; tr=n.nodes.new('ShaderNodeBsdfTransparent'); mx=n.nodes.new('ShaderNodeMixShader'); n.links.new(t.outputs['Alpha'],mx.inputs[0]); n.links.new(tr.outputs[0],mx.inputs[1]); n.links.new(e.outputs[0],mx.inputs[2]); n.links.new(mx.outputs[0],out.inputs[0])
    else: n.links.new(e.outputs[0],out.inputs[0])
s.cycles.samples=8; s.cycles.use_denoising=False; s.world.node_tree.nodes['Background'].inputs[1].default_value=0; render('_tmp/crowd_m.png')
