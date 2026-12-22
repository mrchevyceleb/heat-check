# Hairline as a signed angular distance (degrees, + = hair) around the skull centre. Shared by the mesh builder and the preview.
import numpy as np
C=np.array([0,1.888,.022])
# azimuth from the face (0) to the nape (180), elevation: temple recess, sideburn, clear of the ear, neckline
PTS=np.array([(0,30.4),(12,30.2),(22,29.6),(31,28.6),(37,26),(40,22),(41,16),(43.5,9.5),(47.5,3.5),(51,-4),(53.2,-11),(58.2,-11),(59.6,-3),(61.5,6),(66,9.5),(76,9.8),(84,7),(90,-5),(95,-19),(100,-29),(110,-35.5),(130,-41),(155,-47),(180,-50)],float)
def smooth_line(p,n=14):
    # Catmull-Rom so the edge has no corners
    q=np.vstack([p[0]*[-1,1]+[-1e-3,0],p,[360-p[-2][0],p[-2][1]]]); o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1],q[i],q[i+1],q[i+2]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    o.append(q[-2]); return np.array(o)
LINE=smooth_line(PTS)
def _dir(az,el):
    a,e=np.radians(az),np.radians(el); return np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],-1)
def field(P):
    P=np.asarray(P,float); D=P-C; r=np.linalg.norm(D,axis=1); az=np.degrees(np.abs(np.arctan2(D[:,0],D[:,2]))); el=np.degrees(np.arcsin(D[:,1]/r))
    U=_dir(LINE[:,0],LINE[:,1]); V=_dir(az,el); a=np.degrees(np.arccos(np.clip((V@U.T).max(1),-1,1)))
    poly=np.vstack([[-1,95],[-1,LINE[0][1]],LINE,[181,LINE[-1][1]],[181,95]]); ins=np.zeros(len(P),bool); j=len(poly)-1
    for i in range(len(poly)):
        (xi,yi),(xj,yj)=poly[i],poly[j]
        with np.errstate(divide='ignore',invalid='ignore'): h=((yi>el)!=(yj>el))&(az<(xj-xi)*(el-yi)/(yj-yi)+xi)
        ins^=h; j=i
    f=np.where(ins,a,-a); f=np.clip(f,-60,60)
    ear=(np.abs(P[:,0])>.0795)&(P[:,1]>1.826)&(P[:,1]<1.8965)&(P[:,2]>.027)&(P[:,2]<.075); f[ear]=np.minimum(f[ear],-20)
    f[P[:,1]<1.78]=-60; return f
