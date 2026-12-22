# Builds the athlete base (numpy) from MakeHuman CC0 base mesh + targets. Units: metres, Y up, +Z forward.
import numpy as np, json, gzip, os
D='_dl/mpfb/x/data/'
def load_base():
    V=[];VT=[];F=[];FT=[];G=[];cur=None
    for l in open(D+'3dobjs/base.obj'):
        w=l.split()
        if not w: continue
        if w[0]=='v': V.append([float(x) for x in w[1:4]])
        elif w[0]=='vt': VT.append([float(x) for x in w[1:3]])
        elif w[0]=='g': cur=w[1]
        elif w[0]=='f':
            a=[x.split('/') for x in w[1:]]; F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 for x in a]); G.append(cur)
    return np.array(V),np.array(VT),F,FT,G
NV=19158
_c={}
def target(p):
    if p not in _c:
        d=np.zeros((NV,3))
        with gzip.open(D+'targets/'+p+'.target.gz','rt') as f:
            for l in f:
                w=l.split()
                if len(w)==4 and w[0][0]!='#': d[int(w[0])]=[float(x) for x in w[1:]]
        _c[p]=d
    return _c[p]
def macro(muscle=.5,weight=.5,height=.5,prop=.5,race=dict(african=1)):
    """gender=male, age=young. Returns summed deltas following MakeHuman macro rules."""
    def seg(v,lo,mid,hi): 
        return {lo:1-v*2,mid:v*2} if v<.5 else {mid:1-(v-.5)*2,hi:(v-.5)*2}
    M=seg(muscle,'minmuscle','averagemuscle','maxmuscle'); W=seg(weight,'minweight','averageweight','maxweight')
    d=np.zeros((NV,3)); s=sum(race.values())
    for r,k in race.items(): d+=k/s*target(f'macrodetails/{r}-male-young')
    for m,a in M.items():
        for w,b in W.items():
            k=a*b
            if k<=1e-4: continue
            d+=k*target(f'macrodetails/universal-male-young-{m}-{w}')
            if height>.5: d+=k*(height-.5)*2*target(f'macrodetails/height/male-young-{m}-{w}-maxheight')
            elif height<.5: d+=k*(.5-height)*2*target(f'macrodetails/height/male-young-{m}-{w}-minheight')
            if prop>.5: d+=k*(prop-.5)*2*target(f'macrodetails/proportions/male-young-{m}-{w}-idealproportions')
            elif prop<.5: d+=k*(.5-prop)*2*target(f'macrodetails/proportions/male-young-{m}-{w}-uncommonproportions')
    return d
def lr(name,k): # apply symmetric left/right target
    a,b=name.split('/'); return k*(target(f'{a}/l-{b}')+target(f'{a}/r-{b}'))
