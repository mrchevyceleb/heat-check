import numpy as np, re
# Minimal BVH reader + forward kinematics (numpy). Units are kept as in file; Y up.
class Bvh:
    def __init__(s, path):
        t=open(path).read(); i=t.index('MOTION'); s.names=[]; s.parent=[]; s.off=[]; s.chan=[]; stack=[]; end=False
        s.endsite={}
        for l in t[:i].splitlines():
            w=l.split()
            if not w: continue
            if w[0] in('ROOT','JOINT'):
                s.names.append(w[1]); s.parent.append(stack[-1] if stack else -1); s.off.append([0,0,0]); s.chan.append([]); cur=len(s.names)-1
            elif w[0]=='End': end=True
            elif w[0]=='{': stack.append(-2 if end else len(s.names)-1)
            elif w[0]=='}':
                if stack.pop()==-2: end=False
            elif w[0]=='OFFSET':
                v=[float(x) for x in w[1:4]]
                if end: s.endsite[stack[-2]]=v
                else: s.off[stack[-1]]=v
            elif w[0]=='CHANNELS': s.chan[stack[-1]]=w[2:]
        m=t[i:].split('\n',3); s.nf=int(m[1].split()[1]); s.ft=float(m[2].split()[2])
        d=np.array(m[3].split(),dtype=np.float64); nc=sum(len(c) for c in s.chan); s.d=d[:len(d)//nc*nc].reshape(-1,nc); s.nf=len(s.d)
        s.off=np.array(s.off,float); s.ix={n:k for k,n in enumerate(s.names)}
    def fk(s, step=1):
        D=s.d[::step]; T=len(D); J=len(s.names); R=np.zeros((T,J,3,3)); P=np.zeros((T,J,3)); c=0
        for j in range(J):
            L=np.tile(np.eye(3),(T,1,1)); off=np.tile(s.off[j],(T,1))
            for ch in s.chan[j]:
                v=D[:,c]; c+=1
                if ch.endswith('position'): off[:,'XYZ'.index(ch[0])]=v+ (s.off[j]['XYZ'.index(ch[0])] if s.parent[j]>=0 else 0)
                else: L=L@rot(ch[0],np.radians(v))
            p=s.parent[j]
            if p<0: R[:,j]=L; P[:,j]=off
            else: R[:,j]=R[:,p]@L; P[:,j]=P[:,p]+np.einsum('tij,tj->ti',R[:,p],off)
        return R,P
def rot(ax,a):
    c,s=np.cos(a),np.sin(a); M=np.zeros((len(a),3,3)); i='XYZ'.index(ax); j=(i+1)%3; k=(i+2)%3
    M[:,i,i]=1; M[:,j,j]=c; M[:,k,k]=c; M[:,j,k]=-s; M[:,k,j]=s; return M
