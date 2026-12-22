import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from audio_slice import *
O='assets/audio/'
def take(n,idx,d,fo=.08,pre=0):
    x=load(f'_tmp/au/{n}_src.mp3'); h,_=hits(x); out=[]
    for i in idx: s=max(0,h[i]-int(pre*SR)); nx=h[i+1] if i+1<len(h) else None; out.append(cut(x,s,d,fo=fo,nx=nx))
    return out
b=take('bounce',[1,3,5,6],.42,.18)
for i,y in enumerate(b): save(add([(y,1),(thump(120,72,.16,.045),.34)]),f'{O}bounce{i+1}.mp3')
r=take('rim',[1,2,3,5],.85,.35)
ring=[(431,.5,1,0),(689,.4,.9,1),(1127,.42,.8,2),(1693,.3,.6,1),(2351,.22,.45,.4),(3178,.12,.3,.8)]
for i,y in enumerate(r): save(add([(y,1),(modes([(f*(1+.012*i),a,k,p) for f,a,k,p in ring],.8,.16),.16)]),f'{O}rim{i+1}.mp3')
w=take('board',[1,3,5],.6,.25)
for i,y in enumerate(w): save(add([(y,1),(thump(210,150,.12,.03),.30)]),f'{O}board{i+1}.mp3')
bl=take('block',[1,3],.3,.12)
for i,y in enumerate(bl): save(add([(y,1),(thump(170,95,.12,.03),.35)]),f'{O}block{i+1}.mp3')
bu=take('bump',[0,2],.45,.2)
for i,y in enumerate(bu): save(y,f'{O}bump{i+1}.mp3')
s=take('swish',[0,2,4],.62,.25,.02)
for i,y in enumerate(s): save(y,f'{O}swish{i+1}.mp3')
c=take('catch',[3,4,6],.22,.1)
for i,y in enumerate(c): save(y,f'{O}catch{i+1}.mp3')
q=take('squeak',[1,4,5,7],.32,.09)
for i,y in enumerate(q): save(y,f'{O}squeak{i+4}.mp3')
# dunk: slap + sub impact + rim clang + rattling tail from the generated take
d=load('_tmp/au/dunk_src.mp3'); tail=cut(d,int(.10*SR),1.5,fo=.9); tail*=np.exp(-T(len(tail)/SR)/.34)
rat=np.zeros(int(1.3*SR))
for k in range(9):
    t0=.10+.085*k+.012*(k%3); y=cut(r[k%4],0,.16,fo=.1)*np.exp(-k*.42)*.5; p=int(t0*SR); rat[p:p+len(y)]+=y
save(add([(r[1],.75),(bl[0],.7),(thump(95,42,.6,.16),1.0),(noise(.25,60,900,.05),.45),(tail,.42),(rat,.40)]),f'{O}dunk1.mp3',.97)
save(add([(r[3],.85),(bl[1],.6),(thump(110,48,.5,.13),.9),(noise(.2,60,1200,.04),.4),(tail[::1]*.8,.3),(rat,.5)]),f'{O}dunk2.mp3',.97)
u=load('_tmp/au/ui_src.mp3'); save(cut(u,0,.10,fo=.07),f'{O}ui_move.mp3',.8)
for f in ['bounce1.mp3']: pass
for old in ['rim','board','block','bump','swish','catch','dunk']:
    p=O+old+'.mp3'
    if os.path.exists(p): os.remove(p)
