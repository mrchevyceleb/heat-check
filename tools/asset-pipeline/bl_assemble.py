import sys,json; sys.path.insert(0,'tools'); from bl_common import *
import shoe; from mathutils.bvhtree import BVHTree; from mathutils import Vector
sm=shoe.sm
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('_tmp/g/garments.blend'))
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
d=np.load('_tmp/base.npz'); V=d['v']; names=[str(x) for x in d['names']]; W=d['W']; head=dict(zip(names,d['head'])); tail=dict(zip(names,d['tail'])); par=dict(zip(names,[str(x) for x in d['parent']]))
MN=[str(x) for x in d['mn']]; MD=d['md']; EN=[str(x) for x in d['en']]; ED=d['ed']; fb=d['fb']; fbt=d['fbt']; VT=d['vt']
# ---- skeleton: bind = axis aligned, translation only
bones=[]; 
def addb(n,p,h): bones.append((n,p,np.array(h,float)))
order=['pelvis','spine_01','spine_02','spine_03','neck_01','head']
for n in order: addb(n,par[n] if par[n]!='Root' else '',head[n])
for s in 'lr':
    addb(f'clavicle_{s}','spine_03',head[f'clavicle_{s}']); addb(f'upperarm_{s}',f'clavicle_{s}',head[f'upperarm_{s}']); addb(f'lowerarm_{s}',f'upperarm_{s}',head[f'lowerarm_{s}']); addb(f'hand_{s}',f'lowerarm_{s}',head[f'hand_{s}'])
    for f in('thumb','index','middle','ring','pinky'):
        for k in(1,2,3): addb(f'{f}_0{k}_{s}',f'hand_{s}' if k==1 else f'{f}_0{k-1}_{s}',head[f'{f}_0{k}_{s}'])
for s in 'lr':
    addb(f'thigh_{s}','pelvis',head[f'thigh_{s}']); addb(f'calf_{s}',f'thigh_{s}',head[f'calf_{s}']); addb(f'foot_{s}',f'calf_{s}',head[f'foot_{s}']); addb(f'ball_{s}',f'foot_{s}',head[f'ball_{s}'])
for s in 'lr':
    addb(f'uparmtw_{s}',f'upperarm_{s}',(head[f'upperarm_{s}']+head[f'lowerarm_{s}'])/2); addb(f'loarmtw_{s}',f'lowerarm_{s}',(head[f'lowerarm_{s}']+head[f'hand_{s}'])/2)
YP=.93
for s,sg in(('l',1),('r',-1)):
    k=(head['thigh_l'][1]-YP)/(head['thigh_l'][1]-head['calf_l'][1]); c=head[f'thigh_{s}']+(head[f'calf_{s}']-head[f'thigh_{s}'])*k
    for n,o in(('f',(0,0,.105)),('b',(0,0,-.105)),('o',(sg*.105,0,0)),('i',(-sg*.075,0,0))): addb(f'sh{n}_{s}',f'thigh_{s}',c+np.array(o))
BI={b[0]:i for i,b in enumerate(bones)}; NB=len(bones); print('bones',NB)
# body weights in final bone set, with twist split
BW=np.zeros((len(V),NB))
for i,n in enumerate(names):
    if n=='Root': continue
    BW[:,BI[n]]+=W[:,i]
for s in 'lr':
    for a,b,t in((f'upperarm_{s}',f'lowerarm_{s}',f'uparmtw_{s}'),(f'lowerarm_{s}',f'hand_{s}',f'loarmtw_{s}')):
        A,B=head[a],head[b]; q=np.clip(((V-A)@(B-A))/((B-A)@(B-A)),0,1); k=sm(q,.12,.88) if t[0]=='l' else 1-sm(q,.15,.80)
        w=BW[:,BI[a]].copy(); BW[:,BI[t]]+=w*k; BW[:,BI[a]]=w*(1-k)
BW/=np.maximum(BW.sum(1,keepdims=True),1e-6)
tris=np.array([[a,b,c] for a,b,c,_ in fb]+[[a,c,e] for a,_,c,e in fb]); tree=BVHTree.FromPolygons([tuple(c) for c in yup(V)],[tuple(map(int,t)) for t in tris])
def transfer(P):
    w=np.zeros((len(P),NB)); m=np.zeros((len(MN),len(P),3))
    for i,p in enumerate(yup(P)):
        loc,n,ix,_=tree.find_nearest(Vector(p)); a,b,c=tris[ix]; A,B,C=yup(V[[a,b,c]]); v0,v1,v2=B-A,C-A,np.array(loc)-A; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; q=d00*d11-d01*d01+1e-12; bb=(d11*d20-d01*d21)/q; cc=(d00*d21-d01*d20)/q; bc=np.clip([1-bb-cc,bb,cc],0,1); bc/=bc.sum()
        w[i]=bc@BW[[a,b,c]]; m[:,i]=np.einsum('k,mkd->md',bc,MD[:,[a,b,c]])
    return w,m
def adj(n,F):
    e=set()
    for f in F:
        for a,b in zip(f,list(f[1:])+[f[0]]): e.add((min(a,b),max(a,b)))
    return np.array(sorted(e))
def lap(x,E,it,k=.6):
    deg=np.bincount(E.ravel(),minlength=len(x)).reshape(-1,*[1]*(x.ndim-1))
    for _ in range(it): s=np.zeros_like(x); np.add.at(s,E[:,0],x[E[:,1]]); np.add.at(s,E[:,1],x[E[:,0]]); x=x+(s/deg-x)*k
    return x
def only(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def getv(o): a=np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',a); return zup(a.reshape(-1,3))
s_=bpy.context.scene; s_.render.engine='CYCLES'
def bake(lo_v,lo_f,uvc,hi_v,hi_f,out,size=1024,ext=.02,sub=1):
    lo=bpy.data.meshes.new('lo'); lo.from_pydata(yup(lo_v).tolist(),[],[list(map(int,f)) for f in lo_f]); l=lo.uv_layers.new(name='U'); l.data.foreach_set('uv',np.asarray(uvc,np.float32).ravel()); lo.polygons.foreach_set('use_smooth',[True]*len(lo.polygons)); lo=bpy.data.objects.new('lo',lo); s_.collection.objects.link(lo)
    hi=mesh('hi',hi_v,hi_f); hi.modifiers.new('s','SUBSURF').render_levels=sub; hi.modifiers['s'].levels=sub
    img=bpy.data.images.new('n',size,size,float_buffer=False,is_data=True); m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n; lo.data.materials.append(m)
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.refresh_devices(); s_.cycles.device='GPU'; s_.cycles.samples=16
    bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
    bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=ext,max_ray_distance=ext*2.2,margin=12,normal_space='TANGENT')
    img.filepath_raw=os.path.abspath(out); img.file_format='PNG'; img.save(); bpy.data.objects.remove(hi); return lo
# ---- jersey low
J=np.load('_tmp/g/jersey_hi.npz'); hv,hf=J['v'],[tuple(int(i) for i in f if i>=0) for f in J['f'].tolist()] if J['f'].dtype!=object else [tuple(f) for f in J['f']]
lo=mesh('jl',hv,hf); only(lo); bpy.ops.object.quadriflow_remesh(target_faces=2300,use_preserve_boundary=True,smooth_normals=True,mode='FACES',seed=3)
jv=getv(lo); jf=[tuple(p.vertices) for p in lo.data.polygons]; jt=BVHTree.FromPolygons([tuple(c) for c in yup(hv)],hf)
exec(open('tools/bl_garments.py').read().split("def fair_edges")[1].join(["def fair_edges",""]).split("def clip(")[0])
from collections import Counter
def bedges(F):
    c=Counter((min(a,b),max(a,b)) for f in F for a,b in zip(f,tuple(f[1:])+tuple(f[:1]))); return [e for e,n in c.items() if n==1]
hb=np.array(bedges(hf)); A0,B0=hv[hb[:,0]],hv[hb[:,1]]
def snap(p):
    d=B0-A0; t=np.clip(((p-A0)*d).sum(1)/((d*d).sum(1)+1e-12),0,1); q=A0+d*t[:,None]; return q[np.argmin(((q-p)**2).sum(1))]
bs=sorted({i for e in bedges(jf) for i in e}); Ej=adj(len(jv),jf)
jv,_=fair_edges(jv,jf,8)
for i in bs: jv[i]=snap(jv[i])
inner=np.ones(len(jv),bool); inner[bs]=False
for it in range(3):
    m=lap(jv,Ej,1,.6); jv[inner]=m[inner]
for i in np.where(inner)[0]:
    q=zup(np.array(jt.find_nearest(Vector(yup(jv[i])))[0])); jv[i]=jv[i]*.45+q*.55
th=np.linspace(0,math.pi,400); ex=np.stack([.175*np.sin(th),.128*np.cos(th)],1); arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ex,axis=0),axis=1))]; arc/=arc[-1]
def juv(P,F): # u: front half 0..0.5 (centre .25), back half .5..1 (centre .75); v by height
    out=[]
    for f in F:
        p=P[list(f)]; c=p.mean(0); fr=c[2]>.012
        for q in p:
            a=math.atan2(q[0],q[2]-.012); 
            if fr: a=max(-math.pi/2,min(math.pi/2,a)); u=.25+math.copysign(np.interp(abs(a),th,arc),a)*.5
            else:
                b=math.atan2(-q[0],-(q[2]-.012)); b=max(-math.pi/2,min(math.pi/2,b)); u=.75+math.copysign(.5-np.interp(math.pi-abs(b),th,arc)+.0,b)*.5 if False else .75+math.copysign(1-np.interp(math.pi-abs(b),th,arc),b)*.5
            out.append((u,(q[1]-1.05)/(1.75-1.05)))
    return np.array(out)
js=jv.copy(); m_=lap(js,Ej,26,.6); w_=np.ones(len(js)); w_[bs]=.0; js=js*(1-w_[:,None])+m_*w_[:,None]; js[:,1]=jv[:,1]; ju=juv(js,jf); bpy.data.objects.remove(lo); bake(jv,jf,ju,hv,hf,'_tmp/g/jersey_n.png')
jw,jm=transfer(jv); E=adj(len(jv),jf); jw=lap(jw,E,10); t_=sm(jv[:,1],1.13,1.225)[:,None]; pv_=np.zeros(NB); pv_[BI['pelvis']]=1; jw=jw*t_+pv_*(1-t_); # the tucked hem moves with the waistband
jm=np.stack([lap(m,E,10) for m in jm])
# ---- shorts low (every 2nd grid line)
S=np.load('_tmp/g/shorts_hi.npz'); sv,sf=S['v'].copy(),[tuple(map(int,f)) for f in S['f']]; keys=[eval(k) for k in S['key']]; ix={k:i for i,k in enumerate(keys)}
KO,KI,RU,RL=44,26,26,30
# straight waistband: rows above the elastic follow the ring just below it
for k_,i_ in ix.items():
    if k_[0]=='x' or k_[1]=='l' or k_[1]>=5: continue
    ref=sv[ix[(k_[0],5,k_[2])]]; f_=1-.012*(5-k_[1])/5; sv[i_]=[ref[0]*f_,sv[i_][1],ref[2]*f_]
def U_(s,i,j): return ix[('c',i,j)] if j in(0,KO) else ix[(s,i,j)]
def L_(s,i,j):
    j%=KO+KI
    if i==0: return U_(s,RU,j) if j<=KO else ix[('x',j-KO)]
    return ix[(s,'l',i,j)]
kf=[];kuv=[]
def ang(j): return j/KO*.5 if j<=KO else .5+.5*(j-KO)/KI
for s in(1,-1):
    o=0 if s>0 else .5
    def q(a,uvs): 
        kf.append(a if s>0 else a[::-1]); kuv.extend(uvs if s>0 else uvs[::-1])
    uv=lambda i,j,low: (o+.5*(.02+.96*ang(j)), 1-(i if not low else RU+i)/(RU+RL))
    for i in range(0,RU,2):
        for j in range(0,KO,2): q((U_(s,i,j),U_(s,i+2,j),U_(s,i+2,j+2),U_(s,i,j+2)),[uv(i,j,0),uv(i+2,j,0),uv(i+2,j+2,0),uv(i,j+2,0)])
    for i in range(0,RL,2):
        for j in range(0,KO+KI,2): q((L_(s,i,j),L_(s,i+2,j),L_(s,i+2,j+2),L_(s,i,j+2)),[uv(i,j,1),uv(i+2,j,1),uv(i+2,j+2,1),uv(i,j+2,1)])
us=sorted({i for f in kf for i in f}); mp={u:i for i,u in enumerate(us)}; kv=sv[us]; kf=[tuple(mp[i] for i in f) for f in kf]
bake(kv,kf,kuv,sv,sf,'_tmp/g/shorts_n.png'); kw,km=transfer(kv); E=adj(len(kv),kf)
for i,p in enumerate(kv): # waist follows pelvis, legs follow thighs
    s='l' if p[0]>0 else 'r'; t=float(sm(np.array(p[1]),1.08,.90)); mid=float(sm(np.array(abs(p[0])),.0,.05)); w=np.zeros(NB); w[BI['pelvis']]=1-t*(.5+.5*mid) ; w[BI[f'thigh_{s}']]=t*(.5+.5*mid)
    if p[1]>1.09: w=w*.6; w[BI['spine_01']]+=.4*w.sum()/.6*.0+.0; w/=w.sum()
    kw[i]=w
kw=lap(kw,E,8)
for i,p in enumerate(kv): # hem cloth bones
    s='l' if p[0]>0 else 'r'; t=float(sm(np.array(p[1]),.95,.66))*.92
    if t<=0: continue
    k=(head['thigh_l'][1]-p[1])/(head['thigh_l'][1]-head['calf_l'][1]); c=head[f'thigh_{s}']+(head[f'calf_{s}']-head[f'thigh_{s}'])*k; r=p-c; a=math.atan2(r[0]*(1 if s=='l' else -1),r[2]); 
    cw={'f':max(0,math.cos(a)),'b':max(0,-math.cos(a)),'o':max(0,math.sin(a)),'i':max(0,-math.sin(a))}; q=sum(v*v for v in cw.values()); kw[i]*=1-t
    for n,v in cw.items(): kw[i,BI[f'sh{n}_{s}']]+=t*v*v/q
# ---- shoes, lofted around the bare foot
fbv=np.unique(fb)
def foots(side):
    P=V[fbv]; P=P[(P[:,1]<.075)&(P[:,0]*side>0)]; heel=P[P[:,2]<P[:,2].min()+.03].mean(0); toe=P[P[:,2]>P[:,2].max()-.045].mean(0); return heel,toe,P
h,t,P=foots(1); yaw=math.atan2(t[0]-h[0],t[2]-h[2]); ct=(h+t)/2; SOLE=shoe.SOLE
c_,s__=math.cos(yaw),math.sin(yaw); Ry=np.array([[c_,0,s__],[0,1,0],[-s__,0,c_]]); off=np.array([ct[0],0,ct[2]])-Ry@np.array([.002,0,.090]); print('foot yaw',math.degrees(yaw),'off',off)
loc_=lambda P:(P*[1,1,1]-off)@Ry+[0,SOLE,0]
lf=[f for f in fb if (V[f][:,0]>0).all() and V[f][:,1].max()<.42 and V[f][:,0].max()<.4]; ftree=BVHTree.FromPolygons([tuple(p) for p in loc_(V)],[tuple(map(int,f)) for f in lf])
def fdist(p):
    l,n_,i,q=ftree.find_nearest(Vector(p)); return q if (Vector(p)-l).dot(n_)>0 else -q
xv,xuv,xp,xf,xi=shoe.build(fdist); json.dump(dict(h0=xi['h0'],ys=xi['ys'],off=off.tolist(),n=shoe.N),open('_tmp/shoe_info.json','w')); print('shoe',xi['h0'],xi['ys'])
xl=xv@Ry.T+off; xl[:,1]-=SOLE; xr=xl*[-1,1,1]
sv2=np.concatenate([xl,xr]); n=len(xl); sf2=xf+[tuple(i+n for i in f[::-1]) for f in xf]; cu_=[];k=0
for f in xf: cu_.append(xuv[k:k+len(f)]); k+=len(f)
suv=np.concatenate(cu_+[c[::-1] for c in cu_]); sp=np.concatenate([xp,xp])
sw=np.zeros((2*n,NB)); tw_,_=transfer(sv2)
for k,s in enumerate('lr'):
    P=sv2[k*n:(k+1)*n]; A,B=head[f'foot_{s}'],head[f'ball_{s}']; dr=(B-A)*[1,0,1]; L=np.linalg.norm(dr); q=((P-A)@(dr/L))/L; b=sm(q,.72,1.18); w=np.zeros((n,NB)); w[:,BI[f'ball_{s}']]=b; w[:,BI[f'foot_{s}']]=1-b
    t=sm(P[:,1]+SOLE,.085,.135)[:,None]; o='r' if s=='l' else 'l'; tw=tw_[k*n:(k+1)*n].copy(); tw[:,[i for i,b_ in enumerate(bones) if b_[0].endswith('_'+o)]]=0; tw/=tw.sum(1,keepdims=True)+1e-9; sw[k*n:(k+1)*n]=w*(1-t)+tw*t
# ---- body: drop faces hidden by the uniform and shoes
src=open('tools/bl_garments.py').read(); exec(src[src.index('def jersey_f(p):'):src.index('f=jersey_f(BV)')])
jfv=jersey_f(V); y=V[:,1]; hid=((jfv<-.017)&(y>1.10)&(y<1.47))|((y>.79)&(y<1.16)&(np.abs(V[:,0])<.31)&(W[:,names.index('hand_l')]+W[:,names.index('hand_r')]+W[:,names.index('lowerarm_l')]+W[:,names.index('lowerarm_r')]<.01))
fingers=W[:,[i for i,n_ in enumerate(names) if any(q in n_ for q in('hand','thumb','index','middle','ring','pinky','lowerarm'))]].sum(1)>.01; hid&=~fingers; Lm=loc_(V*[1,1,1]); Lm=np.where(V[:,:1]>0,Lm,loc_(V*[-1,1,1])); hid|=(y<.20)&(Lm[:,1]<shoe.rim_at(Lm[:,0],Lm[:,2])-.020)
nr_=np.zeros_like(V)
for f in fb: k_=np.cross(V[f[2]]-V[f[0]],V[f[3]]-V[f[1]]); nr_[f]+=k_
nr_/=np.linalg.norm(nr_,axis=1,keepdims=True)+1e-12
arm_=W[:,[i for i,n_ in enumerate(names) if n_.startswith(('lowerarm','hand'))]].sum(1)>.02
ins=np.where(arm_,0,(sm(-jfv,-.002,.012)*.011+sm(-jfv,.012,.035)*.010)*(y>1.08))+np.where((y<1.12)&(np.abs(V[:,0])<.31)&~fingers,sm(y,.60,.70)*.010,0)
Vb=V-nr_*ins[:,None]
keep=[k for k,f in enumerate(fb) if not all(hid[f])]; print('body faces',len(fb),'->',len(keep))
bf=fb[keep]; bft=fbt[keep]
# ---- pack helper: split verts by uv, triangulate
def pack(v,F,uvc,w,morph,extra=None):
    # smooth normals from geometry
    nrm=np.zeros_like(v)
    for f in F:
        p=v[list(f)]; k=np.cross(p[1]-p[0],p[2]-p[0]) if len(f)==3 else np.cross(p[2]-p[0],p[3]-p[1])
        for i in f: nrm[i]+=k
    nrm/=np.linalg.norm(nrm,axis=1,keepdims=True)+1e-12
    key={}; src=[]; uvs=[]; idx=[]; c=0
    for f in F:
        q=[]
        for i in f:
            u=uvc[c]; c+=1; k=(int(i),round(float(u[0]),5),round(float(u[1]),5))
            if k not in key: key[k]=len(src); src.append(int(i)); uvs.append(u)
            q.append(key[k])
        idx+= [q[0],q[1],q[2]]+([q[0],q[2],q[3]] if len(q)==4 else [])
    src=np.array(src); ww=w[src]; o=np.argsort(-ww,axis=1)[:,:5]; wv=np.take_along_axis(ww,o,1); wv=np.maximum(wv[:,:4]-wv[:,4:5],0)+1e-7; o=o[:,:4]; wv/=wv.sum(1,keepdims=True)
    r=dict(pos=v[src],nrm=nrm[src],uv=np.array(uvs),ji=o,jw=wv,idx=np.array(idx),src=src)
    if morph is not None: r['morph']=morph[:,src]
    return r
# round off the coarse skull and neck: split their large quads once, new points lifted onto the smooth surface (Phong tessellation)
def refine(P,F,FT_,pick):
    n0=len(P); Nn=np.zeros_like(P)
    for f in F: Nn[f]+=np.cross(P[f[2]]-P[f[0]],P[f[3]]-P[f[1]])
    Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-12
    ecount={}
    for k,f in enumerate(F):
        for a,b in zip(f,np.roll(f,-1)): ecount.setdefault((min(a,b),max(a,b)),[]).append(pick[k])
    src=[];wt=[];pos=[];uvn=[];em={};tm={};of=[];oft=[]
    def add(ids,round_):
        p=P[ids].mean(0)
        if round_: p=p+.80*((np.stack([p-((p-P[i])@Nn[i])*Nn[i] for i in ids]).mean(0))-p)
        src.append(ids); pos.append(p); return n0+len(pos)-1
    def addt(ids): uvn.append(VT[ids].mean(0)); return len(VT)+len(uvn)-1
    for k,(f,t) in enumerate(zip(F,FT_)):
        if not pick[k]: of.append(list(map(int,f))); oft.append(list(map(int,t))); continue
        e=[];te=[]
        for j in range(4):
            a,b=int(f[j]),int(f[(j+1)%4]); q=(min(a,b),max(a,b))
            if q not in em: em[q]=add([a,b],all(ecount[q]) and len(ecount[q])==2)
            e.append(em[q]); a,b=int(t[j]),int(t[(j+1)%4]); q=(min(a,b),max(a,b))
            if q not in tm: tm[q]=addt([a,b])
            te.append(tm[q])
        c=add([int(i) for i in f],True); tc=addt([int(i) for i in t])
        for j in range(4): of.append([int(f[j]),e[j],c,e[(j+3)%4]]); oft.append([int(t[j]),te[j],tc,te[(j+3)%4]])
    return np.array(pos),src,np.array(uvn),of,oft
el_=np.array([max(np.linalg.norm(V[f[i]]-V[f[(i+1)%4]]) for i in range(4)) for f in bf]); cy_=np.array([V[f][:,1].min() for f in bf]); cz_=np.array([V[f].mean(0)[2] for f in bf])
pick=((cy_>1.925)|((cy_>1.72)&(el_>.0125)&~((cz_>.10)&(cy_<1.925))))
np_,ns_,nu_,bf,bft=refine(Vb,bf,bft,pick); VT2=np.concatenate([VT,nu_]); ext=lambda X:np.concatenate([X,np.stack([X[i].mean(0) for i in ns_])]); extm=lambda X:np.concatenate([X,np.stack([X[:,i].mean(1) for i in ns_],1)],1)
Vb=np.concatenate([Vb,np_]); BWb=ext(BW); MDb=extm(MD); EDb=extm(ED); print('refined',int(pick.sum()),'quads, +',len(np_),'verts')
bt=[VT2[i] for f in bft for i in f]; body=pack(Vb,[tuple(f) for f in bf],bt,BWb,MDb)
fe=d['fe']; fet=d['fet']; ew=np.zeros((len(V),NB)); ew[:,BI['head']]=1; eye=pack(V,[tuple(f) for f in fe],[VT[i] for f in fet for i in f],ew,MD)
ec=[V[np.unique(fe[k:k+len(fe)//2])].mean(0) for k in(0,len(fe)//2)]; er=[np.ptp(V[np.unique(fe[:len(fe)//2])],axis=0).max()/2]
body['ex']=EDb[:,body['src']]
fm=d['fm']; fmp=d['fmp']; mouth=pack(V,[tuple(f) for f in fm],[(p/2,0) for f,p in zip(fm,fmp) for _ in f],ew,MD); mouth['ex']=ED[:,mouth['src']]
jer=pack(jv,jf,ju,jw,jm); sho=pack(kv,kf,kuv,kw,km); shs=pack(sv2,sf2,suv,sw,None)
# ---- scalp patch for hair shells
import os,sys
sys.path.insert(0,os.path.join(os.getcwd(),'tools'))
from hairline import field as hair_field,C
hd=hair_field(V)
hair_d=hd
body['hair']=hair_field(Vb)[body['src']]
sf_=[tuple(f) for f in fb if hd[list(f)].max()>-14 and V[list(f),1].min()>1.76]; u_=sorted({i for f in sf_ for i in f}); mp={u:i for i,u in enumerate(u_)}
hm=mesh('scalp',V[u_],[tuple(mp[i] for i in f) for f in sf_]); hm.modifiers.new('s','SUBSURF').levels=1; dg=bpy.context.evaluated_depsgraph_get(); m2=bpy.data.meshes.new_from_object(hm.evaluated_get(dg)); a=np.zeros(len(m2.vertices)*3); m2.vertices.foreach_get('co',a); cv=zup(a.reshape(-1,3)); cf=[tuple(p.vertices) for p in m2.polygons]
hd2=hair_field(cv)
cw=np.zeros((len(cv),NB)); cw[:,BI['head']]=1; cu=[(math.atan2(cv[i][0],cv[i][2]-C[2])/6.2832+.5,(cv[i][1]-1.7)/.3) for f in cf for i in f]; _,cm=transfer(cv); hr=pack(cv,cf,[(0,0)]*sum(len(f) for f in cf),cw,cm); hr['hair']=hd2[hr['src']]
# ---- ambient occlusion per vertex, whole outfit
allv=np.concatenate([Vb,jv,kv,sv2]); n1=len(Vb); n2=n1+len(jv); n3=n2+len(kv); allf=[tuple(map(int,f)) for f in bf]+[tuple(int(i)+n1 for i in f) for f in jf]+[tuple(i+n2 for i in f) for f in kf]+[tuple(i+n3 for i in f) for f in sf2]
tr=BVHTree.FromPolygons([tuple(c) for c in yup(allv)],allf); rng=np.random.default_rng(1); dirs=rng.normal(size=(72,3)); dirs/=np.linalg.norm(dirs,axis=1,keepdims=True)
def ao(P,N,flipdark=False):
    out=np.zeros(len(P)); P2=yup(P); N2=yup(N)
    for i in range(len(P)):
        ds=dirs*np.sign(dirs@N2[i])[:,None]; w=np.abs(dirs@N2[i]); o=Vector(P2[i]+N2[i]*.004); occ=0
        for k in range(len(ds)):
            h=tr.ray_cast(o,Vector(ds[k]),.45)
            if h[0] is not None: occ+=w[k]*(1-(h[3]/.45))**.5
        out[i]=1-occ/w.sum()
    return out
for r_ in(body,jer,sho,shs): r_['ao']=ao(r_['pos'],r_['nrm'])
eye['ao']=np.ones(len(eye['pos'])); q_=mouth['pos']; mouth['ao']=np.clip((q_[:,2]-.105)/.05,0,1)**1.4*.75+.05
# ---- write
def qw(w): # 8-bit weights that sum to exactly 255
    q=np.round(w*255).astype(int); q[:,0]=255-q[:,1:].sum(1); return q
os.makedirs('assets/models',exist_ok=True); blob=bytearray(); man=dict(bones=[dict(n=b[0],p=BI.get(b[1],-1),h=[round(float(x),5) for x in b[2]]) for b in bones],morphs=MN,exps=EN,meshes={},eye=[[round(float(x),5) for x in e] for e in ec]+[round(float(er[0]),5)],sole=SOLE)
def put(a,t):
    a=np.asarray(a); 
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(a.astype(t).tobytes()); return [o,int(a.size),{'<f4':'f32','<i2':'i16','u1':'u8','i1':'i8','<u2':'u16'}[t]]
def sparse(m): # only the vertices that move
    i=np.where(np.abs(m).max(1)>4e-5)[0]
    return dict(i=put(i,'<u2'),d=put(np.round(m[i]*200000).clip(-32767,32767),'<i2')) if len(i) else None
for n_,r_ in dict(body=body,eye=eye,mouth=mouth,jersey=jer,shorts=sho,shoes=shs,hair=hr).items():
    e=dict(n=len(r_['pos']),pos=put(r_['pos'],'<f4'),nrm=put(np.round(r_['nrm']*127),'i1'),uv=put(np.round(np.clip(r_['uv'],0,1)*65535),'<u2'),ji=put(r_['ji'],'u1'),jw=put(qw(r_['jw']),'u1'),idx=put(r_['idx'],'<u2'))
    if 'ao' in r_: e['ao']=put(np.round(np.clip(r_['ao'],0,1)*255),'u1')
    if 'hair' in r_: e['hair']=put(np.round(np.clip(r_['hair'],-60,60)*2+127),'u1')
    if 'morph' in r_: e['morph']=[sparse(m_) for m_ in r_['morph']]
    if 'ex' in r_: e['ex']=[sparse(m_) for m_ in r_['ex']]
    man['meshes'][n_]=e; print(n_,e['n'],'verts',len(r_['idx'])//3,'tris')
open('assets/models/athlete.bin','wb').write(blob); json.dump(man,open('assets/models/athlete.json','w'),separators=(',',':')); print('bytes',len(blob))
np.savez('_tmp/asm.npz',**{f'{n_}_{k}':r_[k] for n_,r_ in dict(body=body,eye=eye,mouth=mouth,jersey=jer,shorts=sho,shoes=shs,hair=hr).items() for k in('pos','idx','uv')},shoepart=sp,bn=np.array([b[0] for b in bones]),bp=np.array([BI.get(b[1],-1) for b in bones]),bh=np.array([b[2] for b in bones]))
