import sys; sys.path.insert(0,'tools')
from human import *
V,VT,F,FT,G=load_base()
groups={}
for f,g in zip(F,G): groups.setdefault(g,set()).update(f)
ATH=dict(muscle=.92,weight=.42,height=.80,prop=.80)
A=V+macro(**ATH,race=dict(african=1))
body=sorted(groups['body']); h=A[body,1].max()-A[body,1].min(); S=2.0/h; y0=A[body,1].min()
fin=lambda X:(X-[0,y0,0])*S
base=fin(A)
# longer forearms/upper arms (+3.5% wingspan) handled at runtime by the rig, not here
def rel(X): return (X-A)*S
def headmask():
    y=base[:,1]; return np.clip((y-1.70)/.04,0,1)[:,None]
hm=headmask()
M={}
M['big']=rel(V+macro(muscle=1.0,weight=.72,height=.80,prop=.70,race=dict(african=1)))
M['lean']=rel(V+macro(muscle=.55,weight=.22,height=.80,prop=.80,race=dict(african=1)))
c=rel(V+macro(**ATH,race=dict(caucasian=1))); a=rel(V+macro(**ATH,race=dict(asian=1)))
nb=[i for i in body if 1.69<base[i,1]<1.75]
M['cauc']=(c-c[nb].mean(0))*hm; M['asian']=(a-a[nb].mean(0))*hm
base0=base.copy()
def mix(**k):
    d=np.zeros((NV,3))
    for n,w in k.items():
        n=n.replace('__','/').replace('_','-'); g,t=n.split('/')
        if g in('eyes','cheek','ears'): d+=lr(n,w)
        else: d+=w*target(n)
    return d*S*hm
# every athlete starts from a more masculine head than the neutral base: heavier brow, squarer jaw, calmer lids
MASC=mix(head__head_rectangular=.30,chin__chin_jaw_drop_incr=.20,chin__chin_width_incr=.35,chin__chin_bones_incr=.35,chin__chin_prominent_incr=.30,eyebrows__eyebrows_trans_forward=.50,eyebrows__eyebrows_trans_down=.25,
  eyes__eye_height2_decr=.10,eyes__eye_height3_decr=.10,eyes__eye_scale_decr=.06,eyes__eye_eyefold_down=.06,nose__nose_volume_incr=.25,cheek__cheek_bones_incr=.25)
M['f_wide']=mix(head__head_square=.8,nose__nose_width1_incr=.5,nose__nose_width2_incr=.6,mouth__mouth_scale_horiz_incr=.6,chin__chin_width_incr=.7,cheek__cheek_volume_incr=.4)
M['f_long']=mix(head__head_oval=.6,head__head_scale_vert_incr=.6,nose__nose_scale_vert_incr=.6,chin__chin_height_incr=.7,cheek__cheek_inner_decr=.6,mouth__mouth_scale_horiz_decr=.2)
M['f_strong']=mix(head__head_rectangular=.8,chin__chin_jaw_drop_incr=.6,chin__chin_prominent_incr=.7,eyes__eye_eyefold_down=.2,cheek__cheek_bones_incr=.7,eyebrows__eyebrows_trans_forward=.4)
M['f_round']=mix(head__head_round=.8,cheek__cheek_volume_incr=.8,chin__chin_height_decr=.4,nose__nose_base_up=.4,head__head_fat_incr=.45,neck__neck_double_incr=.3)
M['f_tri']=mix(head__head_invertedtriangular=.8,cheek__cheek_bones_incr=.8,chin__chin_width_decr=.6,eyes__eye_corner2_up=.5)
M['f_age']=mix(head__head_age_incr=.80,eyes__eye_bag_incr=.7,cheek__cheek_inner_decr=.5,mouth__mouth_laugh_lines_in=.6,forehead__forehead_temple_decr=.5)
M['f_nose']=mix(nose__nose_hump_incr=.8,nose__nose_scale_depth_incr=.7,nose__nose_point_down=.5,nose__nose_width1_decr=.4)
M['f_lips']=mix(mouth__mouth_lowerlip_volume_incr=.8,mouth__mouth_upperlip_volume_incr=.8,mouth__mouth_scale_vert_incr=.5,mouth__mouth_trans_forward=.3)
M['f_brow']=mix(eyebrows__eyebrows_trans_forward=.9,eyebrows__eyebrows_trans_down=.55,eyebrows__eyebrows_angle_down=.45,forehead__forehead_trans_backward=.6,eyes__eye_eyefold_down=.2,eyes__eye_push1_in=.2)
M['f_jaw']=mix(chin__chin_bones_incr=.9,chin__chin_width_incr=.8,chin__chin_cleft_incr=.5,chin__chin_height_incr=.35,head__head_square=.35)
M['f_flare']=mix(nose__nose_flaring_incr=.8,nose__nose_width3_incr=.8,nose__nose_point_width_incr=.8,nose__nose_volume_incr=.5,nose__nose_nostrils_width_incr=.6,nose__nose_base_down=.2)
M['f_lean']=mix(head__head_fat_decr=.8,cheek__cheek_inner_decr=.8,cheek__cheek_bones_incr=.8,cheek__cheek_volume_decr=.5)
M['f_sleepy']=mix(eyes__eye_scale_decr=.5,eyes__eye_corner2_down=.6,eyes__eye_bag_incr=.5,eyes__eye_eyefold_down=.35,eyes__eye_height2_decr=.3)
M['f_ears']=mix(ears__ear_wing_incr=.9,ears__ear_scale_incr=.6,ears__ear_lobe_incr=.6)
def asym(**k):
    d=np.zeros((NV,3))
    for n,w in k.items(): d+=w*target('asym/asym-'+n.replace('_','-'))
    return d*S*hm
M['f_asA']=asym(jaw_1_l=.6,eye_1_l=.7,brown_1_l=.7,nose_1_l=.6,mouth_1_l=.6,cheek_1_l=.6,ear_1_l=.6)
M['f_asB']=asym(jaw_2_r=.6,eye_4_r=.7,brown_2_r=.7,nose_3_r=.6,mouth_2_r=.6,cheek_2_r=.6,ear_2_r=.6)
print('masc',np.abs(MASC).max().round(4)); base=base+MASC
# rounder skull: ease in the upper corners, lift the crown line a touch
Q=base-np.array([0,1.888,.022]); r_=np.linalg.norm(Q,axis=1)+1e-9; sst=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); ax_=np.abs(Q[:,0])/r_; ay_=Q[:,1]/r_
sc_=1-.048*sst(ax_,.18,.60)*sst(ay_,.40,.85)+.008*(1-sst(ax_,0,.34))*sst(ay_,.55,.92); skull=(base[:,1]>1.90)&(r_<.2); base=np.where(skull[:,None],np.array([0,1.888,.022])+Q*sc_[:,None],base)
# ---- expressions: deltas the vertex shader blends live
XU='expression/units/african/'
def ex(**k):
    d=np.zeros((NV,3))
    for n,w in k.items():
        n=n.replace('_','-')
        if n.startswith(('eye-','eyebrows-','nose-lr')):
            p,q=(n.split('-',1) if not n.startswith('nose-lr') else ('nose',n[8:])); d+=w*(target(XU+f'{p}-left-{q}')+target(XU+f'{p}-right-{q}'))
        else: d+=w*target(XU+n)
    return d*S
E={}
E['open']=ex(mouth_open=1.)
E['effort']=ex(mouth_upward_retraction=.75,mouth_retraction=.50,mouth_part_later=.12,nose_lr_elevation=.8,eyebrows_down=1.1,eye_slit=.9,neck_platysma=.8)
E['smile']=ex(mouth_corner_puller=1.05,mouth_part_later=.26,eye_slit=.40)
E['sad']=ex(mouth_depression=.8,eyebrows_inner_up=.8,mouth_compression=.35)
E['lid']=ex(eye_closure=1.)
rig=json.load(open(D+'rigs/standard/rig.game_engine.json')); W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
J={}
for b,i in rig.items():
    f=lambda e:(base0[sorted(groups[e['cube_name']])].mean(0) if e.get('strategy')=='CUBE' else None)
    J[b]=dict(parent=i['parent'],head=f(i['head']),tail=f(i['tail']),hs=i['head'].get('strategy'),ts=i['tail'].get('strategy'))
names=[b for b in rig]
for b in names:
    if J[b]['head'] is None or J[b]['tail'] is None: print('non-cube',b,J[b]['hs'],J[b]['ts'],rig[b]['head'],rig[b]['tail'])
Wm=np.zeros((NV,len(names)),np.float32)
for k,b in enumerate(names):
    for i,w in W.get(b,[]): Wm[i,k]=w
fb=[f for f,g in zip(F,G) if g=='body']; fbt=[f for f,g in zip(FT,G) if g=='body']
PT={'helper-upper-teeth':0,'helper-lower-teeth':1,'helper-tongue':2}; mo=[(f,PT[g]) for f,g in zip(F,G) if g in PT]
eyes=[f for f,g in zip(F,G) if g in('helper-l-eye','helper-r-eye')]; eyest=[f for f,g in zip(FT,G) if g in('helper-l-eye','helper-r-eye')]
np.savez('_tmp/base.npz',v=base,vt=VT,fb=np.array(fb),fbt=np.array(fbt),fe=np.array(eyes),fet=np.array(eyest),W=Wm,names=np.array(names),
  parent=np.array([J[b]['parent'] or '' for b in names]),head=np.array([J[b]['head'] if J[b]['head'] is not None else [0,0,0] for b in names]),tail=np.array([J[b]['tail'] if J[b]['tail'] is not None else [0,.1,0] for b in names]),
  mn=np.array(list(M)),md=np.array([M[k] for k in M]),en=np.array(list(E)),ed=np.array([E[k] for k in E]),fm=np.array([f for f,_ in mo]),fmp=np.array([p for _,p in mo]))
print('height',np.ptp(base[body,1]).round(3),'verts',len(body),{k:float(np.abs(M[k]).max().round(3)) for k in M})
for b in ['pelvis','spine_01','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','middle_01_l','thigh_l','calf_l','foot_l','ball_l']: print(b,J[b]['parent'],J[b]['head'].round(3))
