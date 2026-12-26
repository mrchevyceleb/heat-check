# CMU mocap (BVH) -> game skeleton. Output: packed 30 fps clips (local quats, pelvis, root motion, contacts).
import sys,os,json,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bvh import Bvh
from scipy.ndimage import gaussian_filter1d
bones=json.load(open('assets/models/athlete.json'))['bones']; bn=[b['n'] for b in bones]; bp=[b['p'] for b in bones]; bh=np.array([b['h'] for b in bones]); BI={n:i for i,n in enumerate(bn)}
SOLE=.022; FPS=30; U=.05644
OUT=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r']
SRC=dict(pelvis='Hips',spine_01='LowerBack',spine_02='Spine',spine_03='Spine1',neck_01='Neck1',head='Head')
for s,S in(('l','Left'),('r','Right')): SRC.update({f'clavicle_{s}':S+'Shoulder',f'upperarm_{s}':S+'Arm',f'lowerarm_{s}':S+'ForeArm',f'hand_{s}':S+'Hand',f'thigh_{s}':S+'UpLeg',f'calf_{s}':S+'Leg',f'foot_{s}':S+'Foot',f'ball_{s}':S+'ToeBase'})
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def frame(d,s): d=nz(np.asarray(d,float)); s=np.asarray(s,float); s=nz(s-d*(s@d)); return np.stack([d,s,np.cross(d,s)],1)
H=lambda n:bh[BI[n]]
def align(R0,P0,ix):
    A={n:np.eye(3) for n in OUT}
    for s,S,sg in(('l','Left',1),('r','Right',-1)):
        u=H(f'lowerarm_{s}')-H(f'upperarm_{s}'); f=H(f'hand_{s}')-H(f'lowerarm_{s}'); hb=nz(np.cross(u,f)) 
        ax=np.array([0,-.87*sg,.5*sg]); a=P0[ix[S+'ForeArm']]-P0[ix[S+'Arm']]; b=P0[ix[S+'Hand']]-P0[ix[S+'ForeArm']]; sT=R0[ix[S+'Arm']]@ax
        A[f'upperarm_{s}']=frame(a,sT)@frame(u,hb).T; A[f'lowerarm_{s}']=frame(b,R0[ix[S+'ForeArm']]@ax)@frame(f,hb).T
        lat=H(f'index_01_{s}')-H(f'pinky_01_{s}'); A[f'hand_{s}']=frame(b,[0,0,1])@frame(H(f'middle_01_{s}')-H(f'hand_{s}'),lat).T
        for p,c,q,r in((f'thigh_{s}',f'calf_{s}','UpLeg','Leg'),(f'calf_{s}',f'foot_{s}','Leg','Foot')):
            A[p]=frame(P0[ix[S+r]]-P0[ix[S+q]],[1,0,0])@frame(H(c)-H(p),[1,0,0]).T
    return A
def fk(R,root): # R: dict global rotations (T,3,3); root pelvis pos
    P={'pelvis':root}
    for n in OUT[1:]:
        p=bn[bp[BI[n]]]; P[n]=P[p]+np.einsum('tij,j->ti',R[p],H(n)-H(p))
    return P
def rotvec(a,b): # minimal rotation a->b (T,3)
    a,b=nz(a),nz(b); v=np.cross(a,b); c=(a*b).sum(-1); k=1/(1+c+1e-9); T=len(a); K=np.zeros((T,3,3)); K[:,0,1]=-v[:,2];K[:,0,2]=v[:,1];K[:,1,0]=v[:,2];K[:,1,2]=-v[:,0];K[:,2,0]=-v[:,1];K[:,2,1]=v[:,0]
    return np.eye(3)+K+np.einsum('tij,tjk->tik',K,K)*k[:,None,None]
def axrot(ax,a): 
    ax=nz(ax); K=np.zeros((len(ax),3,3)); K[:,0,1]=-ax[:,2];K[:,0,2]=ax[:,1];K[:,1,0]=ax[:,2];K[:,1,2]=-ax[:,0];K[:,2,0]=-ax[:,1];K[:,2,1]=ax[:,0]
    return np.eye(3)+np.sin(a)[:,None,None]*K+(1-np.cos(a))[:,None,None]*np.einsum('tij,tjk->tik',K,K)
def quat(R):
    T=len(R); q=np.zeros((T,4)); t=np.trace(R,axis1=1,axis2=2)
    c=np.stack([R[:,0,0],R[:,1,1],R[:,2,2],t],1); k=c.argmax(1)
    for i in range(T):
        m=R[i]
        if k[i]==3: q[i]=[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],1+t[i]]
        else:
            a=k[i];b=(a+1)%3;d=(a+2)%3; v=np.zeros(4); v[a]=1+m[a,a]-m[b,b]-m[d,d]; v[b]=m[b,a]+m[a,b]; v[d]=m[d,a]+m[a,d]; v[3]=m[d,b]-m[b,d]; q[i]=v
    q=nz(q)
    for i in range(1,T):
        if q[i]@q[i-1]<0: q[i]*=-1
    return q
def retarget(name,t0=None,t1=None,still=False):
    b=Bvh(f'_dl/cmu/bvh/{name}.bvh'); Rs,Ps=b.fk(1); Ps=Ps*U; ix=b.ix; f0=1/b.ft; step=f0/FPS
    A=align(Rs[0],Ps[0],ix); i0=max(3,int((t0 or 0)*f0)); i1=min(len(Rs)-1,int((t1 or 1e9)*f0)); I=np.arange(i0,i1+1e-6,step).round().astype(int); I=I[I<=i1]
    lenS=sum(np.linalg.norm(Ps[0,ix[f'Left{c}']]-Ps[0,ix[f'Left{p}']]) for p,c in(('UpLeg','Leg'),('Leg','Foot')))
    lenT=np.linalg.norm(H('calf_l')-H('thigh_l'))+np.linalg.norm(H('foot_l')-H('calf_l')); k=lenT/lenS
    # floor calibration on lowest ankle/toe
    toe=np.minimum(Ps[3:,ix['LeftToeBase'],1],Ps[3:,ix['RightToeBase'],1]); fl=np.percentile(toe,3)-.026
    R={n:np.einsum('tij,jk->tik',Rs[I][:,ix[SRC[n]]]@Rs[0,ix[SRC[n]]].T,A[n]) for n in OUT}
    mid=(Ps[I][:,ix['LeftUpLeg']]+Ps[I][:,ix['RightUpLeg']])/2; mid[:,1]-=fl; mid=mid*k
    hc=(H('thigh_l')+H('thigh_r'))/2-H('pelvis'); lift=.106-.0617*k*.98
    root=mid-np.einsum('tij,j->ti',R['pelvis'],hc); root[:,1]+=lift*.85
    P=fk(R,root)
    for s,S in(('l','Left'),('r','Right')): # leg IK onto source ankles
        tgt=Ps[I][:,ix[S+'Foot']].copy(); tgt[:,1]-=fl; tgt=tgt*k; tgt[:,1]+=lift; tgt[:,1]=np.maximum(tgt[:,1],.098)
        h,kn,an=P[f'thigh_{s}'],P[f'calf_{s}'],P[f'foot_{s}']; a=np.linalg.norm(kn-h,axis=1); c=np.linalg.norm(an-kn,axis=1); d=np.clip(np.linalg.norm(tgt-h,axis=1),.25,(a+c)*.9985)
        cur=np.arccos(np.clip(((h-kn)*(an-kn)).sum(1)/(a*c),-1,1)); want=np.arccos(np.clip((a*a+c*c-d*d)/(2*a*c),-1,1)); ax=np.einsum('tij,j->ti',R[f'thigh_{s}'],np.array([1.,0,0]))
        Rc=axrot(ax,cur-want); R[f'calf_{s}']=Rc@R[f'calf_{s}']; an=kn+np.einsum('tij,tj->ti',Rc,an-kn); Q=rotvec(an-h,tgt-h); R[f'thigh_{s}']=Q@R[f'thigh_{s}']; R[f'calf_{s}']=Q@R[f'calf_{s}']
    P=fk(R,root)
    # contacts from ankle/toe speed+height
    con=np.zeros((len(I),2),np.uint8)
    for j,s in enumerate('lr'):
        t_=P[f'ball_{s}']; a_=P[f'foot_{s}']; v=np.linalg.norm(np.gradient(gaussian_filter1d(t_,.6,axis=0),axis=0),axis=1)*FPS; con[:,j]=(v<.85)&(t_[:,1]<.085)
        c=con[:,j]
        for i in range(1,len(c)-1):
            if c[i-1]==c[i+1]: c[i]=c[i-1]
    # root motion frame: smoothed ground position + heading. Standing about it is where the feet are over a second or two, so
    # the hips and shoulders really travel over them: the game holds a standing body in one place and drops root motion
    ac=(P['thigh_l']-P['thigh_r'])*1.0+(P['upperarm_l']-P['upperarm_r'])*.6; fw=np.stack([-ac[:,2],ac[:,0]],1); fw=np.stack([-ac[:,2]*1.0, ac[:,0]*1.0],1) # (x,z) forward = across x up
    at,sf,sg=((P['foot_l']+P['foot_r'])/2,45,45) if still else (root,4,2.5); fw=nz(gaussian_filter1d(nz(fw),sf,axis=0,mode='nearest')); yaw=np.unwrap(np.arctan2(fw[:,0],fw[:,1])); g=gaussian_filter1d(at[:,[0,2]],sg,axis=0,mode='nearest')
    c_,s_=np.cos(yaw),np.sin(yaw); Ry=np.zeros((len(I),3,3)); Ry[:,0,0]=c_;Ry[:,0,2]=s_;Ry[:,1,1]=1;Ry[:,2,0]=-s_;Ry[:,2,2]=c_
    pl=np.einsum('tji,tj->ti',Ry,root-np.stack([g[:,0],0*yaw,g[:,1]],1))
    loc=[]
    for n in OUT: p=bn[bp[BI[n]]] if n!='pelvis' else None; loc.append(quat(np.einsum('tji,tjk->tik',Ry if p is None else R[p],R[n])))
    return dict(q=np.stack(loc,1),pel=pl,root=np.concatenate([g,yaw[:,None]],1),con=con,P=P,k=k)
# ---------------- clip list: name:(file,t0,t1,tag)
C={}
def add(tag,f,t0=None,t1=None,n=None): C[n or f]=(f,t0,t1,tag)
for i in list(range(1,9))+[13,14,16,17,18,19,30,31,32,33]: add('drib',f'102_{i:02d}')
add('drib','102_20',2.9,5.0); add('drib','102_21',2.3,4.2); add('drib','102_11'); add('drib','102_12'); add('drib','102_15')
for i in range(2,13): add('drib',f'06_{i:02d}')
add('drib','06_13',0,36); add('drib','06_14',0,1.5); add('drib','06_15',0,1.7)
add('run','102_10')
for i in list(range(35,47))+[48,49,50,51,52,53,54,55,56,57,8]: add('run',f'16_{i:02d}')
for i in range(1,12): add('run',f'09_{i:02d}')
for i in range(3,21): add('run',f'127_{i:02d}')
for i in(1,2,3,4,42): add('run',f'143_{i:02d}')
for i in(1,2,3,34): add('run',f'141_{i:02d}')
for i in range(17,23): add('run',f'35_{i:02d}')
for i in(10,12,13): add('run',f'139_{i:02d}',None,4.75 if i==10 else None)# its last second lifts both arms through the head
add('run','124_06',1.6,2.75,'124_06r'); add('run','49_04',0,1.05,'49_04r'); add('run','127_21',0,.45,'127_21r'); add('run','127_21',1.1,2.9,'127_21s')
for i in(11,13,15,16,17,19,21,23,25,27,29,31,33,34,58): add('walk',f'16_{i:02d}')
add('walk','143_29'); add('walk','143_39'); add('walk','143_40'); add('walk','141_31'); add('walk','141_33'); add('walk','141_29'); add('walk','09_12')
for i in(6,8,13,16,18): add('walk',f'69_{i:02d}')
add('idle','139_02'); add('idle','141_20'); add('idle','13_39',0,.25,'idle_a'); add('idle','139_01')
# standing about: waiting, shifting weight, hands to hips. Played by mood (motion.js STANDS), never searched by motion matching
add('stand','113_21'); add('stand','111_28'); add('stand','137_28',0,4.5,'137_28a'); add('stand','137_41',0,9.3,'137_41a')
add('stand','137_41',19,23.5,'137_41b'); add('stand','137_41',27,37.5,'137_41c'); add('stand','139_03',2,8.2,'139_03s')
for i in range(22,29): add('def',f'102_{i}',.35 if i in(22,23,24,25) else None)
add('shot','124_05',2.2,4.6,'jumper'); add('shot','124_03',2.7,5.4,'setshot'); add('shot','124_04',2.2,5.7,'freethrow'); add('shot','06_14',1.2,3.3,'jumper2'); add('shot','06_15',1.6,3.6,'jumper3')
add('act','124_06',1.9,4.6,'layup'); add('act','49_04',.75,2.07,'leap'); add('act','127_21',.1,1.6,'leap2'); add('act','13_39',.15,2.3,'vert'); add('act','13_41',.6,2.6,'vert2'); add('act','16_03',.8,2.8,'vert3'); add('act','143_06',.9,2.5,'hop')
add('act','102_29',.2,6.5,'pivot'); add('act','102_20',.9,2.9,'fake'); add('act','102_11',0,1.45,'spinL'); add('act','102_15',0,1.45,'spinR')
add('emote','79_69',.4,6.6,'happy'); add('emote','141_22',0,1.65,'highfive'); add('emote','79_94',None,None,'flex'); add('emote','143_20',.3,2.2,'catchthrow')
def pack(r):
    b=np.round(r['root']*1.0,5).astype('<f4').tobytes()+np.round(r['pel']*8000).astype('<i2').tobytes()+np.round(r['q']*32767).astype('<i2').tobytes()
    return b+(r['con'][:,0]|r['con'][:,1]<<1).astype('u1').tobytes()
if __name__=='__main__': # no names: rebuild everything. With names: retarget those, keep every other clip byte for byte
    old=json.load(open('assets/models/moves.json')); was=open('assets/models/moves.bin','rb').read(); names=sys.argv[1:] or list(C); size=19+len(OUT)*8
    clips={c['n']:(c['tag'],c['T'],was[c['o']:c['o']+c['T']*size]) for c in old['clips']} if sys.argv[1:] else {}
    for n in names:
        f,a,b,tag=C[n]; r=retarget(f,a,b,tag=='stand'); clips[n]=(tag,len(r['q']),pack(r))
    blob=bytearray(); man=dict(fps=FPS,bones=OUT,clips=[]); tot=0
    for n,(tag,T,data) in clips.items():
        while len(blob)%4: blob.append(0)
        man['clips'].append(dict(n=n,tag=tag,T=T,o=len(blob))); blob.extend(data); tot+=T
    open('assets/models/moves.bin','wb').write(blob); json.dump(man,open('assets/models/moves.json','w'),separators=(',',':')); print(len(clips),'clips',tot,'frames',round(tot/FPS),'s',len(blob),'bytes')
