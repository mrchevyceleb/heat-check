import numpy as np, math
# Mid-top basketball sneaker lofted around the real foot (left). Local frame: x outward, y up from the ground, z toe-forward, origin at the ankle's floor projection.
def sm(x,a,b):
    t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def curve(xs,ys): # monotone cubic, no overshoot
    xs=np.array(xs,float); ys=np.array(ys,float); d=np.diff(ys)/np.diff(xs); m=np.zeros(len(xs)); m[0],m[-1]=d[0],d[-1]
    for i in range(1,len(xs)-1): m[i]=0 if d[i-1]*d[i]<=0 else 3*(xs[i+1]-xs[i-1])/((2*xs[i+1]-xs[i]-xs[i-1])/d[i-1]+(xs[i+1]+xs[i]-2*xs[i-1])/d[i])
    def f(x):
        x=np.clip(x,xs[0],xs[-1]); i=np.clip(np.searchsorted(xs,x)-1,0,len(xs)-2); h=xs[i+1]-xs[i]; t=(x-xs[i])/h
        return (2*t**3-3*t**2+1)*ys[i]+(t**3-2*t**2+t)*h*m[i]+(-2*t**3+3*t**2)*ys[i+1]+(t**3-t**2)*h*m[i+1]
    return f
SOLE=.022; Z0,Z1=-.072,.268; N=52; H=20
wo=curve([0,.012,.04,.10,.20,.32,.42,.52,.60,.68,.78,.86,.92,.96,.985,1],[.004,.0175,.0285,.0375,.0410,.0440,.0510,.0605,.0655,.0665,.0640,.0555,.0425,.0300,.0180,.004])
wi=curve([0,.012,.04,.10,.20,.32,.42,.52,.60,.68,.78,.86,.92,.96,.985,1],[.004,.0175,.0285,.0370,.0385,.0385,.0410,.0470,.0525,.0565,.0580,.0545,.0455,.0340,.0205,.004])
xc=lambda s: -.0095*sm(s,.72,1.)
spring=lambda s: .021*sm(s,.72,1.03)**1.35+.006*sm(s,.08,-.01)
mid=lambda s: .034-.008*sm(s,.25,.65)
top=curve([0,.02,.06,.14,.24,.34,.42,.50,.60,.70,.80,.88,.94,.98,1],[.050,.070,.082,.090,.098,.110,.110,.108,.098,.0875,.0805,.0755,.0680,.0560,.0440])
s_of=lambda z:(z-Z0)/(Z1-Z0)
def outline(n=N):
    ss=.5-.5*np.cos(np.linspace(0,math.pi,1200)); out=[]
    for w,sg in((wo,1),(wi,-1)):
        P=np.stack([xc(ss)+sg*w(ss),Z0+(Z1-Z0)*ss],1); P[0]=[xc(0),Z0]; P[-1]=[xc(1),Z1]; P=P[::-1]; L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,L[-1],n//2+1); out.append(np.stack([np.interp(t,L,P[:,0]),np.interp(t,L,P[:,1])],1))
    return np.concatenate([out[0],out[1][::-1][1:]])   # toe -> heel along the outside, heel -> toe along the inside; first==last
SK=np.array([[.044,.222],[.047,.165],[.057,.120],[.072,.076],[.096,.036],[.130,.014],[.200,.012]]); HL=np.array([[.110,.016],[.062,-.030]])
def _pts():
    a=[]
    for S in(SK,HL):
        for i in range(len(S)-1): a+= [S[i]*(1-t)+S[i+1]*t for t in np.linspace(0,1,14)]
    return np.array(a)
SP=_pts()
ROWS=6; CT=7.35  # throat edge, in columns from the front
RIM=curve([0,18,25.5,30.5,44,68,95,125,152,170,180],[.178,.178,.174,.153,.146,.133,.128,.134,.149,.158,.159])
def build(dist):
    """dist(p): distance from point p (local, y from the ground) to the skin, positive outside"""
    O=outline(); e=np.linspace(0,1,N+1); s=s_of(O[:,1]); k=np.minimum(e,1-e)*2; sg=np.where(e<.5,1,-1); psi=math.pi*k**1.5
    d=np.roll(O[:-1],-1,0)-np.roll(O[:-1],1,0); nr=np.stack([d[:,1],-d[:,0]],1); nr/=np.linalg.norm(nr,axis=1,keepdims=True); nr=np.r_[nr,nr[:1]]
    if (nr*(O-[0,.09])).sum(1).mean()<0: nr=-nr
    base=spring(s)+mid(s)
    def F(p):
        x,y,z=p; q=s_of(z); w=(wo(q) if x>xc(q) else wi(q))-.0032; y0=float(mid(q)+spring(q))-.006; hh=float(top(q))-y0
        a=((abs(x-xc(q))/w)**2.5+(max(y-y0,0)/hh)**2.3)**.4; f1=(a-1)*min(w,hh)*.85; f1=max(f1,z-(Z1-.0035),(Z0+.0035)-z)
        off=.0062+.0072*float(sm(y,.095,.145)); f3=dist(p)-off; kk=.0045
        return -kk*math.log(math.exp(-min(f1/kk,60))+math.exp(-min(f3/kk,60)))
    def hit(o,dr):
        t=.19; st=.0015
        while t>.004 and F(o+dr*t)>0: t-=st
        a,b=t,t+st
        for _ in range(12):
            m=(a+b)/2
            if F(o+dr*m)>0: b=m
            else: a=m
        return (a+b)/2
    P=np.zeros((H+1,N+1,3)); D=np.zeros_like(P); hs=np.linspace(0,1,H+1)
    for j in range(N):
        B=np.array([O[j,0]-nr[j,0]*.0034,base[j]-.006,O[j,1]-nr[j,1]*.0034]); yT=float(RIM(math.degrees(psi[j]))); T=np.array([sg[j]*math.sin(psi[j])*.041,yT,.013+math.cos(psi[j])*(.064 if math.cos(psi[j])>0 else .064)])
        C=np.array([B[0]*.80+T[0]*.20,B[1]+(yT-B[1])*.64,B[2]*.62+T[2]*.38])
        for i,h in enumerate(hs):
            g=B*(1-h)**2+C*2*h*(1-h)+T*h*h
            if i==0: P[i,j]=B; D[i,j]=[nr[j,0],.2,nr[j,1]]; continue
            r=((SP-[g[1],g[2]])**2).sum(1); wt=np.exp(-(r-r.min())/.0006); o2=(SP*wt[:,None]).sum(0)/wt.sum(); top_=float(sm(h,.86,1)); o2=o2*(1-top_)+np.array([yT,.013])*top_
            o=np.array([0,o2[0],o2[1]]); dr=g-o; dr/=np.linalg.norm(dr); P[i,j]=o+dr*hit(o,dr); D[i,j]=dr
    P[:,N]=P[:,0]; D[:,N]=D[:,0]
    for _ in range(6): # relax the grid, keep the welt and the rim height
        Q=P[:,:N].copy(); lf=np.roll(Q,1,1); rt=np.roll(Q,-1,1); m=Q.copy(); m[1:-1]=(Q[:-2]+Q[2:]+lf[1:-1]+rt[1:-1])/4; r=(lf[-1]+rt[-1])/2; m[-1]=[[a[0],b[1],a[2]] for a,b in zip(r,Q[-1])]; P[:,:N]=Q+(m-Q)*.42; P[0,:N]=Q[0]; P[:,N]=P[:,0]
    def normals(P):
        a=np.empty_like(P); a[:,1:-1]=P[:,2:]-P[:,:-2]; a[:,0]=a[:,-1]=P[:,1]-P[:,-2]; b=np.gradient(P,axis=0); n=np.cross(a,b); n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12; return n*np.sign((n*D).sum(2).mean())
    nn=normals(P); S0=P.copy()
    # throat: the tongue sits below the eyestays, from the vamp up to its own padded top
    zt=.142; ht=np.array([np.interp(-zt,-P[:,j,2],hs) if P[-1,j,2]<zt else 1 for j in range(N+1)]); h0=ht[0]; col=np.minimum(np.arange(N+1),N-np.arange(N+1)); th=np.zeros((H+1,N+1))
    for i in range(H+1):
        for j in range(N+1): th[i,j]=(1-sm(col[j],6.9,7.8))*sm(hs[i],h0-.01,h0+.055)
    P=P-nn*(th*.0050)[...,None]
    P=P+nn*((sm(hs,.78,.90)*(1-sm(hs,.97,1.0)*.5))[:,None]*(1-th)*.0024)[...,None]   # padded collar
    eye=np.exp(-((col-8.6)/.8)**2)[None]*sm(hs,h0,h0+.06)[:,None]*(1-sm(hs,.93,1.))[:,None]; P=P+nn*(eye*.0012)[...,None]; P[:,N]=P[:,0]
    out=dict(v=[],part=[],F=[],uv=[]); cnt=[0]
    def grid(P,U,V,pid,ref,closed=False):
        n0=cnt[0]; a,b=P.shape[:2]; U=np.broadcast_to(U,(a,b)); V=(pid+.02+.96*np.broadcast_to(V,(a,b)))/8; w=b-1 if closed else b; f=[]; sgn=0
        for i in range(a-1):
            for j in range(b-1):
                q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; A=np.cross(P[q[2]]-P[q[0]],P[q[3]]-P[q[1]]); sgn+=float(A@(ref[i,j] if ref.ndim==3 else ref)); f.append(([n0+x*w+y%w for x,y in q],[(U[k],V[k]) for k in q]))
        for x,u in f:
            if sgn<0: x,u=x[::-1],u[::-1]
            out['F'].append(tuple(x)); out['uv']+=u
        out['v'].append(P[:,:w].reshape(-1,3)); out['part']+=[pid]*(a*w); cnt[0]+=a*w
    grid(P,e[None],hs[:,None],0,nn,True)
    # rim rolls over into the lining
    n1=nn[-1].copy(); n1[:,1]=0; n1/=np.linalg.norm(n1,axis=1,keepdims=True); thk=np.where(col<7.5,.0055,.0092)[:,None]; up=np.array([0,1.,0]); rl=[(0,0),(.12,.0026),(.42,.0042),(.76,.0034),(1.0,-.0010),(1.06,-.0120),(1.0,-.0300)]
    R=np.stack([P[-1]-n1*thk*a+up*b for a,b in rl]); grid(R,e[None],np.linspace(0,1,len(rl))[:,None],5,np.stack([np.broadcast_to(up,n1.shape)*(1. if i<4 else 0)-n1*(1. if i>=3 else 0) for i in range(len(rl))]),True)
    # midsole
    lip=.004+.010*sm(s,.13,.0)+.0055*sm(s,.93,1.)+.005*np.exp(-((s-.62)/.07)**2)*(sg>0)-.002*np.exp(-((s-.36)/.09)**2); g0=spring(s)+.0035*np.exp(-((s-.40)/.08)**2)*np.where(sg<0,1.,.45); tp=base+lip-.004
    tuck=.0035*sm(s,.90,1.)+.0010*sm(s,.12,0); fl=.0045*sm(s,.14,.0)+.0035*np.exp(-((s-.60)/.10)**2)*(sg>0)
    prof=[(-.0050,1.,-.0015),(-.0022,1.,.0008),(.0004,.955,0),(.0022,.80,0),(.0034,.62,0),(.0030,.50,0),(.0012,.43,0),(.0024,.35,0),(.0036,.24,0),(.0036,.15,0),(.0022,.05,0),(-.0040,0,0)]
    M=np.stack([np.stack([O[:,0]+nr[:,0]*(a+fl*(1-h)*sm(h,-.2,.3)-tuck*sm(h,.55,1.)),g0+(tp-g0)*h+c,O[:,1]+nr[:,1]*(a+fl*(1-h)*sm(h,-.2,.3)-tuck*sm(h,.55,1.))],1) for a,h,c in prof]); hv=np.array([p[1] for p in prof])
    n3=np.stack([nr[:,0],0*s,nr[:,1]],1); grid(M,e[None],hv[:,None],1,np.broadcast_to(n3,M.shape).copy(),True)
    # outsole
    half=N//2; X=np.linspace(0,1,5); bt=M[-1]; Q=np.zeros((half+1,5,3))
    for j in range(half+1):
        a,b=bt[j],bt[N-j]
        for i,t in enumerate(X): Q[j,i]=a*(1-t)+b*t+np.array([0,.0010*math.sin(t*math.pi),0])
    grid(Q,X[None],np.linspace(0,1,half+1)[:,None],2,np.array([0,-1.,0]))
    # laces
    def surf(c,h): # c: signed column around the front
        c=c%N; j=int(c); f=c-j; i=min(H-1,int(h*H)); g=h*H-i; A=S0
        q=(A[i,j]*(1-f)+A[i,(j+1)%N]*f)*(1-g)+(A[i+1,j]*(1-f)+A[i+1,(j+1)%N]*f)*g; n=(nn[i,j]*(1-f)+nn[i,(j+1)%N]*f)*(1-g)+(nn[i+1,j]*(1-f)+nn[i+1,(j+1)%N]*f)*g; return q,n/np.linalg.norm(n)
    def tube(C,Nr,w,t,pid,cap=.35,ring=5):
        C=np.array(C); Nr=np.array(Nr); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; Bn=np.cross(T,Nr); Bn/=np.linalg.norm(Bn,axis=1,keepdims=True)+1e-9; a=np.linspace(0,2*math.pi,ring+1)+math.pi/2; L=len(C); sc=np.ones(L); sc[0]=sc[-1]=cap
        G=np.stack([C+Bn*(np.cos(x)*w*sc)[:,None]+Nr*(np.sin(x)*t*sc)[:,None] for x in a],1); grid(G,np.linspace(0,1,L)[:,None],np.linspace(0,1,ring+1)[None],pid,G-C[:,None],True)
    c1=8.6; ys=np.linspace(h0+.050,.900,ROWS)
    for i in range(ROWS-1): # criss-cross
        for sd in(1,-1):
            C=[];R_=[]
            for t in np.linspace(0,1,7):
                c=sd*(-c1+2*c1*t); q,n=surf(c,ys[i]*(1-t)+ys[i+1]*t); lift=.0012+.0020*math.sin(t*math.pi)**.6*(1 if (i+(sd>0))%2 else .40)-.0034*(abs(2*t-1)**10); C.append(q+n*lift); R_.append(n)
            tube(C,R_,.0030,.0010,3)
    C=[];R_=[]
    for t in np.linspace(0,1,7): c=-c1+2*c1*t; a,b=surf(c,ys[0]); C.append(a+b*(.0012-.0034*abs(2*t-1)**10)); R_.append(b)
    tube(C,R_,.0030,.0010,3)
    k0,kn=surf(0,.912); k0=k0+kn*.0042; ex=np.array([1.,0,0]); dn=np.cross(ex,kn); dn/=np.linalg.norm(dn); dn=dn if dn[1]<0 else -dn
    for sd in(1,-1): # bow: soft loops that fall to either side, and two loose ends
        C=[];R_=[]
        for t in np.linspace(0,1,12):
            a=t*2*math.pi; r=math.sin(t*math.pi)**.8; x=sd*(.0025+.0290*r); y=.0150*r**1.6+.0080*math.sin(a); z=.0035*math.sin(t*math.pi)-.0135*r*r; C.append(k0+ex*x+dn*y+kn*z); R_.append(kn*.9+ex*sd*.35*r)
        tube(C,[r/np.linalg.norm(r) for r in R_],.0026,.0009,3,.8)
        C=[];R_=[]
        for t in np.linspace(0,1,6): C.append(k0+ex*sd*(.002+.013*t)+dn*(.036*t)+kn*(.0024*math.sin(t*math.pi)-.0020*t)); R_.append(kn)
        tube(C,R_,.0026,.0009,3,.8)
    tube([k0+np.array([x,0,0]) for x in np.linspace(-.0052,.0052,4)],[kn]*4,.0042,.0030,3,.5)
    # heel pull loop
    C=[];R_=[]
    for t in np.linspace(0,1,7):
        q=P[int(H*.74)+0,N//2]*(1-t)+(P[-1,N//2]+np.array([0,.001,.001]))*t; C.append(q+np.array([0,.010*math.sin(t*math.pi)*.2,-.0016-.0085*math.sin(t*math.pi)])); R_.append(np.array([0,.25,-1.])/1.03)
    tube(C,R_,.0058,.0011,4,.9)
    v=np.concatenate(out['v']); return v,np.array(out['uv']),np.array(out['part']),out['F'],dict(ys=[float(y) for y in ys],h0=float(h0),rim=[[float(math.degrees(psi[j])*sg[j]),float(P[-1,j,1])] for j in range(N)],P=P)
def rim_at(x,z): return RIM(np.degrees(np.arctan2(np.abs(x),np.asarray(z)-.013)))
