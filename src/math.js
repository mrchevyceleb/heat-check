// Small maths kit working on flat arrays with offsets (quats are x,y,z,w).
// Lengths use Math.sqrt: Math.hypot allocates on every call, and these run thousands of times a frame.
export const PI=Math.PI, TAU=PI*2, hypot=Math.hypot;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, sat=x=>x<0?0:x>1?1:x, lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
export const remap=(x,a,b,c,d)=>c+(d-c)*sat((x-a)/(b-a));
export const wrap=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI};
export const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const dist2=(ax,az,bx,bz)=>Math.sqrt((ax-bx)*(ax-bx)+(az-bz)*(az-bz));
export const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
export function rng(seed){let s=seed>>>0||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const approach=(x,t,d)=>x<t?Math.min(x+d,t):Math.max(x-d,t);
export const damp=(x,t,hl,dt)=>t+(x-t)*Math.pow(2,-dt/Math.max(hl,1e-5));
export const dampAng=(x,t,hl,dt)=>x+wrap(t-x)*(1-Math.pow(2,-dt/Math.max(hl,1e-5)));
export function qmul(o,oi,a,ai,b,bi){const ax=a[ai],ay=a[ai+1],az=a[ai+2],aw=a[ai+3],bx=b[bi],by=b[bi+1],bz=b[bi+2],bw=b[bi+3];
 o[oi]=aw*bx+ax*bw+ay*bz-az*by;o[oi+1]=aw*by-ax*bz+ay*bw+az*bx;o[oi+2]=aw*bz+ax*by-ay*bx+az*bw;o[oi+3]=aw*bw-ax*bx-ay*by-az*bz}
export function qinvmul(o,oi,a,ai,b,bi){const ax=-a[ai],ay=-a[ai+1],az=-a[ai+2],aw=a[ai+3],bx=b[bi],by=b[bi+1],bz=b[bi+2],bw=b[bi+3];
 o[oi]=aw*bx+ax*bw+ay*bz-az*by;o[oi+1]=aw*by-ax*bz+ay*bw+az*bx;o[oi+2]=aw*bz+ax*by-ay*bx+az*bw;o[oi+3]=aw*bw-ax*bx-ay*by-az*bz}
export function qnorm(q,i=0){const l=1/(Math.sqrt(q[i]*q[i]+q[i+1]*q[i+1]+q[i+2]*q[i+2]+q[i+3]*q[i+3])||1);q[i]*=l;q[i+1]*=l;q[i+2]*=l;q[i+3]*=l}
export function qrot(o,oi,q,qi,x,y,z){const a=q[qi],b=q[qi+1],c=q[qi+2],w=q[qi+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
 o[oi]=x+w*tx+b*tz-c*ty;o[oi+1]=y+w*ty+c*tx-a*tz;o[oi+2]=z+w*tz+a*ty-b*tx}
export function nlerp(o,oi,a,ai,b,bi,t){let d=a[ai]*b[bi]+a[ai+1]*b[bi+1]+a[ai+2]*b[bi+2]+a[ai+3]*b[bi+3],s=d<0?-t:t,r=1-t;
 o[oi]=a[ai]*r+b[bi]*s;o[oi+1]=a[ai+1]*r+b[bi+1]*s;o[oi+2]=a[ai+2]*r+b[bi+2]*s;o[oi+3]=a[ai+3]*r+b[bi+3]*s;qnorm(o,oi)}
export function qaxis(o,oi,x,y,z,a){const l=Math.sqrt(x*x+y*y+z*z)||1,s=Math.sin(a/2)/l;o[oi]=x*s;o[oi+1]=y*s;o[oi+2]=z*s;o[oi+3]=Math.cos(a/2)}
export function qlog(o,oi,q,qi){let x=q[qi],y=q[qi+1],z=q[qi+2],w=q[qi+3];if(w<0){x=-x;y=-y;z=-z;w=-w}const l=Math.sqrt(x*x+y*y+z*z),k=l<1e-6?2:2*Math.atan2(l,w)/l;o[oi]=x*k;o[oi+1]=y*k;o[oi+2]=z*k}
export function qexp(o,oi,x,y,z){const a=Math.sqrt(x*x+y*y+z*z),k=a<1e-6?.5:Math.sin(a/2)/a;o[oi]=x*k;o[oi+1]=y*k;o[oi+2]=z*k;o[oi+3]=Math.cos(a/2)}
export function qfromto(o,oi,ax,ay,az,bx,by,bz){const la=Math.sqrt(ax*ax+ay*ay+az*az)||1,lb=Math.sqrt(bx*bx+by*by+bz*bz)||1;ax/=la;ay/=la;az/=la;bx/=lb;by/=lb;bz/=lb;const d=ax*bx+ay*by+az*bz;
 if(d<-.9999){let x=0,y=-az,z=ay;if(Math.abs(ax)>.9){x=-ay;y=ax;z=0}qaxis(o,oi,x,y,z,PI);return}
 o[oi]=ay*bz-az*by;o[oi+1]=az*bx-ax*bz;o[oi+2]=ax*by-ay*bx;o[oi+3]=1+d;qnorm(o,oi)}
export function qbasis(o,oi,X,Y,Z){ // columns -> quat
 const a=X[0],b=Y[0],c=Z[0],d=X[1],e=Y[1],f=Z[1],g=X[2],h=Y[2],i=Z[2],t=a+e+i;let x,y,z,w,s;
 if(t>0){s=Math.sqrt(t+1)*2;w=s/4;x=(h-f)/s;y=(c-g)/s;z=(d-b)/s}else if(a>e&&a>i){s=Math.sqrt(1+a-e-i)*2;w=(h-f)/s;x=s/4;y=(b+d)/s;z=(c+g)/s}
 else if(e>i){s=Math.sqrt(1+e-a-i)*2;w=(c-g)/s;x=(b+d)/s;y=s/4;z=(f+h)/s}else{s=Math.sqrt(1+i-a-e)*2;w=(d-b)/s;x=(c+g)/s;y=(f+h)/s;z=s/4}
 o[oi]=x;o[oi+1]=y;o[oi+2]=z;o[oi+3]=w}
export const norm3=v=>{const l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len3=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
// Catmull-Rom over keyed track [[t,...values],...]
export function track(keys,t,out){const n=keys.length,m=keys[0].length-1;if(t<=keys[0][0]){for(let c=0;c<m;c++)out[c]=keys[0][c+1];return out}if(t>=keys[n-1][0]){for(let c=0;c<m;c++)out[c]=keys[n-1][c+1];return out}
 let i=0;while(t>keys[i+1][0])i++;const a=keys[Math.max(0,i-1)],b=keys[i],c_=keys[i+1],d=keys[Math.min(n-1,i+2)],h=c_[0]-b[0],u=(t-b[0])/h,u2=u*u,u3=u2*u;
 for(let c=1;c<=m;c++){const m0=(c_[c]-a[c])/((c_[0]-a[0])||1)*h,m1=(d[c]-b[c])/((d[0]-b[0])||1)*h;out[c-1]=(2*u3-3*u2+1)*b[c]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c_[c]+(u3-u2)*m1}return out}
