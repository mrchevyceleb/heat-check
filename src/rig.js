// Skeleton pose pipeline: FK, arm/leg IK, foot locking, finger grips, twist bones, cloth pendulums -> bone matrices.
import {PI,clamp,sat,lerp,smooth,wrap,damp,qmul,qrot,nlerp,qaxis,qfromto,qbasis,norm3,cross,sub3,add3,dot3,len3} from './math.js';
import {J,NJ} from './motion.js';
import {measureHand,touchCurl} from './vr/body/fingers.js'; // one finger solver for every hand, CPU or your own
const CORE=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'];
const FING=['thumb','index','middle','ring','pinky'];
export class Rig{
 constructor(man){this.man=man;this.n=man.bones.length;this.ix={};man.bones.forEach((b,i)=>this.ix[b.n]=i);this.par=man.bones.map(b=>b.p);this.head=man.bones.map(b=>b.h);this.o=man.bones.map(b=>b.p<0?b.h:sub3(b.h,man.bones[b.p].h));this.core=CORE.map(n=>this.ix[n]);this.under=this.core.map((top,j)=>this.core.slice(j).filter(b=>{while(b>=0&&b!=top)b=this.par[b];return b==top}))/* what turn() carries with each joint */;
  const H=n=>this.head[this.ix[n]];this.side=['l','r'].map((s,k)=>{const sg=k?-1:1,U=H('upperarm_'+s),L=H('lowerarm_'+s),W=H('hand_'+s),u=sub3(L,U),f=sub3(W,L),hb=norm3(cross(u,f)),d=norm3(sub3(H('middle_01_'+s),W)),lat0=sub3(H('index_01_'+s),H('pinky_01_'+s)),lat=norm3(add3(lat0,d,-dot3(lat0,d)));
   let pn=norm3(cross(d,lat));const m1=H('middle_01_'+s),m2=H('middle_02_'+s),m3=H('middle_03_'+s);const c=sub3(m3,m2),e=norm3(sub3(m2,m1));if(dot3(add3(c,e,-dot3(c,e)),pn)<0)pn=pn.map(v=>-v);
   const fb=(a,b)=>{const q=new Float32Array(4),D=norm3(a),S=norm3(add3(b,D,-dot3(b,D)));qbasis(q,0,D,S,cross(D,S));return q};
   const fingers=FING.map(n=>{const b=[1,2,3].map(i=>this.ix[`${n}_0${i}_${s}`]),dd=norm3(sub3(this.head[b[1]],this.head[b[0]]));const ax=n=='thumb'?norm3(add3(cross(dd,pn),d,.35)):norm3(cross(dd,pn));return{b,ax,dir:dd}});
   return{s,sg,fan:dot3(cross(pn,d),lat)>0?-1:1,arm:this.ix['upperarm_'+s],fore:this.ix['lowerarm_'+s],hand:this.ix['hand_'+s],clav:this.ix['clavicle_'+s],thigh:this.ix['thigh_'+s],calf:this.ix['calf_'+s],foot:this.ix['foot_'+s],ball:this.ix['ball_'+s],utw:this.ix['uparmtw_'+s],ltw:this.ix['loarmtw_'+s],
    la:len3(u),lb:len3(f),u:norm3(u),f:norm3(f),hb,qU:fb(u,hb),qF:fb(f,hb),qH:fb(d,lat),d,lat,pn,palm:add3(add3([0,0,0],sub3(m1,W),.62),pn,.022),fingers,lt:len3(this.o[this.ix['calf_'+s]]),lc:len3(this.o[this.ix['foot_'+s]]),cloth:['f','b','o','i'].map(c=>this.ix[`sh${c}_${s}`])}})}
 off(n){return this.o[this.ix[n]]}
}
const q1=new Float32Array(4),q2=new Float32Array(4),q3=new Float32Array(4),v1=new Float32Array(3),rel=new Float32Array(4),cI=new Float32Array(4)/* the chest, backwards */,seen={x:0,y:0,z:0};
// math.js's vector ops, written into a vector that already exists: posing runs these hundreds of times a frame
const put=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z;return o},sub=(o,a,b)=>put(o,a[0]-b[0],a[1]-b[1],a[2]-b[2]),add=(o,a,b,k)=>put(o,a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k),crs=(o,a,b)=>put(o,a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
const h2=(x,z)=>Math.sqrt(x*x+z*z),h3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),len=v=>h3(v[0],v[1],v[2]),unit=(o,a)=>{const l=len(a)||1;return put(o,a[0]/l,a[1]/l,a[2]/l)};
export{put,sub,add,crs,unit};
// hold component i of unit vector t at v, the other two keeping their proportion
const hold=(t,i,v)=>{const j=(i+1)%3,k=(i+2)%3,l=h2(t[j],t[k]),s=Math.sqrt(1-v*v);t[i]=v;if(l<1e-4){t[1]=-s;return}t[j]*=s/l;t[k]*=s/l};
const SC=Array.from({length:49},()=>[0,0,0]),[aA,aD,aC,aU,aF,aH,aP,aE,aW,aN,aS,aL,aX,lH,lK,lA,lT,lD,lDh,lHA,lHk,lP,lK2,lA2,lU0,lU1,pA,pB,pH,pT,tF,tB,tX,bD,bS,bA,bE,bH,bT,bU,bF,bX,kV,kW,kX,hT,hE,aQ]=SC;
const cP=[0,0,0],cD=[0,0,0],cO=[0,0,0],cOut=[0,0,0],cR=[0,0,0],cL=[0,0,0],cd=[0,0,0],cT=[0,0,0],cN=[0,0,0],FEET=[0,.05,0],FRONT=[0,0,1],BACK=[0,0,-1];
const SPINE=[[J.spine1,.3],[J.spine2,.35],[J.spine3,.35]],LOOK=[[J.spine3,.12],[J.neck,.38],[J.head,.5]],STILL=L=>!L.on&&Math.abs(L.ox)+Math.abs(L.oz)+Math.abs(L.oy)<.01;
const GRIPS={rest:[[.25,.28,.34,.40,.46],0],run:[[.5,.75,.85,.92,.98],-.05],ball:[[.18,.30,.32,.34,.36],.16],drib:[[.12,.14,.16,.18,.22],.12],flat:[[.05,.02,.02,.04,.06],.06],splay:[[-.1,-.04,-.03,-.03,-.02],.2],fist:[[.9,1.35,1.4,1.45,1.45],-.06],follow:[[.35,.62,.70,.66,.55],.03],rim:[[.7,1.2,1.25,1.25,1.2],0],point:[[.8,.0,1.35,1.4,1.4],0],three:[[1.2,1.2,-.02,-.02,-.02],.16]};
const law=(a,b,d)=>Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),spin=(g,j,q)=>{qmul(q3,0,q,0,g,j*4);for(let i=0;i<4;i++)g[j*4+i]=q3[i]};
const twist=(g,a,b,ax)=>{q1[0]=-g[a*4];q1[1]=-g[a*4+1];q1[2]=-g[a*4+2];q1[3]=g[a*4+3];qmul(q2,0,q1,0,g,b*4);return wrap(2*Math.atan2(q2[0]*ax[0]+q2[1]*ax[1]+q2[2]*ax[2],q2[3]))};
export const R_BALL=.1195;
// blend towards a rotation the same way round as last frame (kept in m): the shortest way flips when the two are half a turn apart
function along(g,i,q,w,m,o){const ax=-g[i],ay=-g[i+1],az=-g[i+2],aw=g[i+3],bx=q[0],by=q[1],bz=q[2],bw=q[3],x=aw*bx+ax*bw+ay*bz-az*by,y=aw*by-ax*bz+ay*bw+az*bx,z=aw*bz+ax*by-ay*bx+az*bw,v=aw*bw-ax*bx-ay*by-az*bz;let s=x*m[o]+y*m[o+1]+z*m[o+2]+v*m[o+3]<0?-1:1;
 // free to take the short way again where it cannot be seen (weight at either end), and never wind past three quarters of a turn
 if(w>.97||w<.03||s*v<-.96)s=v<0?-1:1;
 m[o]=s*x;m[o+1]=s*y;m[o+2]=s*z;m[o+3]=s*v;let l=0;for(let j=0;j<4;j++){g[i+j]+=(s*q[j]-g[i+j])*w;l+=g[i+j]*g[i+j]}l=1/Math.sqrt(l);for(let j=0;j<4;j++)g[i+j]*=l}
export class Body{
 constructor(rig,scale=1){this.rig=rig;this.scale=scale;this.wide=1;const n=rig.n;this.gq=new Float32Array(n*4);this.gp=new Float32Array(n*3);this.mat=new Float32Array(n*16);this.x=0;this.y=0;this.z=0;this.yaw=0;
  this.lock=[0,1].map(()=>({on:0,x:0,z:0,yaw:0,ox:0,oz:0,oy:0,h:0,t:0,up:0,px:null,pz:0,T:0,v:0,f:0,step:false,q:new Float32Array(5)/* last ankle turn */}));this.slow=[0,1].map(()=>[0,1,2].map(()=>new Float32Array(5)));this.armRate=[0,0];/* last arm turns, and the fastest each arm may turn (rad/s, 0: as posed) */this.curl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]];this.spread=[0,0];this.tcurl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]];this.tspread=[0,0];this.sink=0;this.crouch=0;/* extra dip of the hips, set by the action (landings) */this.ball=null;this.hands=null;this.grab=rig.side.map(S=>S.palm);this.look=null;this.elbow=[[0,0,0],[0,0,0]]/* the way each elbow last bent */;this.ly=0;this.lp=0;this.lean=[0,0];this.cl=[];for(let i=0;i<8;i++)this.cl.push({p:null,v:[0,0,0]});this.twist=0;this.bend=0}
 // the drawn hand's own thickness: where its palm meets a ball and how far each finger can close on one
 measure(mesh){this.hands=[0,1].map(k=>measureHand(mesh,this.rig,k,R_BALL/this.scale));this.grab=this.hands.map(H=>H.palm.toArray())}
 toLocal(p,o=[0,0,0]){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),x=(p[0]-this.x)/this.scale,z=(p[2]-this.z)/this.scale;return put(o,c*x-s*z,(p[1]-this.y)/this.scale,s*x+c*z)}
 dirLocal(d,o=[0,0,0]){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return put(o,c*d[0]-s*d[2],d[1],s*d[0]+c*d[2])}
 toWorld(p,o=[0,0,0]){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=this.scale;return put(o,this.x+(c*p[0]+s*p[2])*k,this.y+p[1]*k,this.z+(-s*p[0]+c*p[2])*k)}
 pos(i,o=[0,0,0]){return put(o,this.gp[i*3],this.gp[i*3+1],this.gp[i*3+2])}
 wpos(i,o){o=this.pos(i,o);return this.toWorld(o,o)}
 palmLocal(k,extra=0,o=[0,0,0]){const S=this.rig.side[k],P=this.grab[k];qrot(v1,0,this.gq,S.hand*4,P[0]+S.pn[0]*extra,P[1]+S.pn[1]*extra,P[2]+S.pn[2]*extra);const p=S.hand*3;return put(o,this.gp[p]+v1[0],this.gp[p+1]+v1[1],this.gp[p+2]+v1[2])}
 palm(k,extra=0,o){o=this.palmLocal(k,extra,o);return this.toWorld(o,o)}
 // posing every nth frame (Hooper.stride): keep() holds what is on screen, key() makes the new pose the far end, tween() shows a blend
 keep(){const n=this.rig.n,k=this.kb||(this.ka=new Float32Array(n*7),new Float32Array(n*7));k.set(this.gq);k.set(this.gp,n*4);this.kb=k}
 key(){const a=this.ka;this.ka=this.kb;this.kb=a;this.keep()}
 tween(u){const n=this.rig.n,a=this.ka,b=this.kb,gp=this.gp;for(let i=0;i<n;i++)nlerp(this.gq,i*4,a,i*4,b,i*4,u);for(let i=0;i<n*3;i++)gp[i]=lerp(a[n*4+i],b[n*4+i],u);this.matrices()}
 // ---- base pose
 fk(anim){const r=this.rig,gq=this.gq,gp=this.gp,C=r.core,sL=r.side[0].arm,sR=r.side[1].arm,dw=this.wide-1;for(let j=0;j<NJ;j++){const b=C[j],p=r.par[b];if(p<0){for(let k=0;k<4;k++)gq[b*4+k]=anim.q[k];gp[b*3]=anim.pel[0];gp[b*3+1]=anim.pel[1];gp[b*3+2]=anim.pel[2]}
   else{qmul(gq,b*4,gq,p*4,anim.q,j*4);const o=r.o[b],sx=dw&&(b==sL||b==sR)?r.head[b][0]*dw:0;qrot(v1,0,gq,p*4,o[0]+sx,o[1],o[2]);gp[b*3]=gp[p*3]+v1[0];gp[b*3+1]=gp[p*3+1]+v1[1];gp[b*3+2]=gp[p*3+2]+v1[2]}}}
 // rotate a joint (global delta) and carry its descendants among the core set
 turn(j,q,pivot){const r=this.rig,C=r.core,gq=this.gq,gp=this.gp,b0=C[j],px=pivot?pivot[0]:gp[b0*3],py=pivot?pivot[1]:gp[b0*3+1],pz=pivot?pivot[2]:gp[b0*3+2];
  for(let k=0,U=r.under[j];k<U.length;k++){const b=U[k];for(let i=0;i<4;i++)q3[i]=gq[b*4+i];qmul(gq,b*4,q,0,q3,0);if(b!=b0||pivot){qrot(v1,0,q,0,gp[b*3]-px,gp[b*3+1]-py,gp[b*3+2]-pz);gp[b*3]=px+v1[0];gp[b*3+1]=py+v1[1];gp[b*3+2]=pz+v1[2]}}}
 spine(yaw,pitch,roll){if(!yaw&&!pitch&&!roll)return;for(let i=0;i<3;i++){const j=SPINE[i][0],w=SPINE[i][1];qaxis(q1,0,0,1,0,yaw*w);qaxis(q2,0,1,0,0,pitch*w);qmul(q3,0,q2,0,q1,0);qaxis(q1,0,0,0,1,roll*w);qmul(q2,0,q1,0,q3,0);this.turn(j,q2)/* all three at once: each turn carries the whole upper body */}}
 // one leg set outright, fore and aft: thigh and shin angles from straight down, forward positive, blended in by w
 leg(k,thigh,shin,w){const j=k?18:14/* thigh in CORE */,C=this.rig.core,gp=this.gp;for(let i=0;i<2;i++){const a=C[j+i]*3,b=C[j+i+1]*3,d=wrap((i?shin:thigh)-Math.atan2(gp[b+2]-gp[a+2],gp[a+1]-gp[b+1]));qaxis(q1,0,1,0,0,-d*w);this.turn(j+i,q1)}}
 tilt(fwd,side){const a=h2(fwd,side);if(a<1e-4)return;qaxis(q1,0,fwd,0,-side,a);this.turn(J.pelvis,q1,FEET)} // whole-body lean about the feet
 headLook(dt,tgt,w=1){const h=J.head,b=this.rig.ix.head;qrot(v1,0,this.gq,b*4,0,0,1);const cy=Math.atan2(v1[0],v1[2]),cp=Math.asin(clamp(v1[1],-1,1));let dy=0,dp=0;if(tgt){const t=this.toLocal(tgt,hT),e=this.pos(b,hE),dx=t[0]-e[0],dyv=t[1]-e[1]-.05,dz=t[2]-e[2],yaw=Math.atan2(dx,dz);if(Math.abs(yaw)<2.5){const c=this.rig.core[J.spine3]*4;qrot(v1,0,this.gq,c,0,0,1);const rel=wrap(cy-Math.atan2(v1[0],v1[2]))/* how far round the neck already is */;dy=(clamp(rel+clamp(wrap(yaw-cy),-1.15,1.15),-1.25,1.25)-rel)*w;dp=clamp(clamp(Math.atan2(dyv,h2(dx,dz)),-.50,.55)-cp,-.6,.75)*w}}
  this.ly=damp(this.ly,dy,.09,dt);this.lp=damp(this.lp,dp,.09,dt);for(let i=0;i<3;i++){const j=LOOK[i][0],k=LOOK[i][1];qaxis(q1,0,0,1,0,this.ly*k);this.turn(j,q1);const a=cy+this.ly;qaxis(q1,0,-Math.cos(a),0,Math.sin(a),this.lp*k);this.turn(j,q1)}}
 // an elbow hint lying along the reach says nothing about which side the elbow goes, and what is left of it is noise
 // that flips the arm. Across the body, lean it down and forward; out along the reach, to the side the elbow was last
 hint(pole,dh,last){const n=len(pole),c=dot3(pole,dh)/(n||1),w=smooth(Math.abs(c),.6,.95);if(w<=0)return pole;
  return c<0?put(aQ,pole[0],pole[1]-w*n,pole[2]+.6*w*n):add(aQ,pole,last,w*n)}
 // two-bone arm IK. target = wrist (local). pole = elbow direction (local). hq = optional global hand quat
 armIK(k,T,pole,w=1,hq=null,hw=1,m=null){if(w<=0)return;const S=this.rig.side[k],gq=this.gq,gp=this.gp,A=this.pos(S.arm,aA),D=sub(aD,T,A);let d=len(D);
  // let the clavicle help on long reaches
  const over=smooth(d,(S.la+S.lb)*.80,(S.la+S.lb)*1.12);if(over>0){const cl=this.pos(S.clav,aC),a=sub(aU,A,cl),t=sub(aF,T,cl);qfromto(q1,0,a[0],a[1],a[2],t[0],t[1],t[2]);q2[0]=q2[1]=q2[2]=0;q2[3]=1;nlerp(q1,0,q2,0,q1,0,.36*over*w);this.turn(k?J.clavR:J.clavL,q1);this.pos(S.arm,A);sub(D,T,A);d=len(D)}
  d=clamp(d,.12,(S.la+S.lb)*.997);const dh=unit(aH,D);pole=this.hint(pole,dh,this.elbow[k]);const p=add(aP,pole,dh,-dot3(pole,dh));if(len(p)<1e-3)put(p,0,-1,.01);unit(p,p);put(this.elbow[k],p[0],p[1],p[2]);
  const ca=clamp((S.la*S.la+d*d-S.lb*S.lb)/(2*S.la*d),-1,1),sa=Math.sqrt(1-ca*ca),E=add(aE,add(aE,A,dh,ca*S.la),p,sa*S.la),Wp=add(aW,A,dh,d),u=unit(aU,sub(aU,E,A)),f=unit(aF,sub(aF,Wp,E)),n=unit(aN,crs(aN,dh,p));put(n,-n[0],-n[1],-n[2]);
  // keep the wrist's relation to the forearm unless an explicit orientation is given
  if(!hq){q1[0]=-gq[S.fore*4];q1[1]=-gq[S.fore*4+1];q1[2]=-gq[S.fore*4+2];q1[3]=gq[S.fore*4+3];qmul(rel,0,q1,0,gq,S.hand*4)}
  this.bone(S.arm,u,n,S.qU,w,m,0);this.bone(S.fore,f,n,S.qF,w,m,4);if(hq)m?along(gq,S.hand*4,hq,w*hw,m,8):nlerp(gq,S.hand*4,gq,S.hand*4,hq,0,w*hw);else qmul(gq,S.hand*4,gq,S.fore*4,rel,0);
  const o1=this.rig.o[S.fore],o2=this.rig.o[S.hand];qrot(v1,0,gq,S.arm*4,o1[0],o1[1],o1[2]);for(let i=0;i<3;i++)gp[S.fore*3+i]=A[i]+v1[i];qrot(v1,0,gq,S.fore*4,o2[0],o2[1],o2[2]);for(let i=0;i<3;i++)gp[S.hand*3+i]=gp[S.fore*3+i]+v1[i]}
 // turn arm bone b to lie along dir with its hinge towards sec, by w
 bone(b,dir,sec,qb,w,m,o){const gq=this.gq,s=unit(aS,add(aS,sec,dir,-dot3(sec,dir)));qbasis(q1,0,dir,s,crs(aX,dir,s));q2[0]=-qb[0];q2[1]=-qb[1];q2[2]=-qb[2];q2[3]=qb[3];qmul(q3,0,q1,0,q2,0);m?along(gq,b*4,q3,w,m,o):nlerp(gq,b*4,gq,b*4,q3,0,w)}
 // hand orientation: fingers along dir, palm facing n
 handQuat(k,dir,n){const S=this.rig.side[k],D=unit(aH,dir),N=unit(aN,add(aN,n,D,-dot3(n,D))),L=crs(aL,N,D);if(dot3(crs(aX,S.pn,S.d),S.lat)<0)put(L,-L[0],-L[1],-L[2]);const o=new Float32Array(4);qbasis(q1,0,D,L,crs(aX,D,L));q2[0]=-S.qH[0];q2[1]=-S.qH[1];q2[2]=-S.qH[2];q2[3]=S.qH[3];qmul(o,0,q1,0,q2,0);return o}
 // where the wrist goes for palm k, turned by q, to rest on a ball centred at c. It goes by where the palm really faces,
 // so a tilted hand rides round the ball and never into it
 wristAt(k,q,c,r=R_BALL/this.scale){const n=this.rig.side[k].pn,P=this.grab[k];qrot(v1,0,q,0,P[0]+n[0]*r,P[1]+n[1]*r,P[2]+n[2]*r);return[c[0]-v1[0],c[1]-v1[1],c[2]-v1[2]]}
 // put palm k on a ball centred at c (local) from side n (unit, from palm towards ball), fingers along dir
 palmOn(k,c,n,dir,pole,w=1,r=R_BALL/this.scale){const q=this.handQuat(k,dir,n);this.armIK(k,this.wristAt(k,q,c,r),pole,w,q)}
 legIK(k,T,w=1,aim=null,aw=0){const S=this.rig.side[k],gq=this.gq,gp=this.gp,H=this.pos(S.thigh,lH),K=this.pos(S.calf,lK),A=this.pos(S.foot,lA);const t=put(lT,lerp(A[0],T[0],w),lerp(A[1],T[1],w),lerp(A[2],T[2],w)),a=S.lt,c=S.lc,D=sub(lD,t,H),d=clamp(len(D),.2,(a+c)*.9992),dh=unit(lDh,D),HA=unit(lHA,sub(lHA,A,H)),hk=sub(lHk,K,H),p=add(lP,hk,HA,-dot3(hk,HA));
  // the bend swings with the leg (re-projecting it can turn a knee inside out); a straight leg bends forward
  qfromto(q2,0,HA[0],HA[1],HA[2],dh[0],dh[1],dh[2]);qrot(v1,0,q2,0,p[0],p[1],p[2]);put(p,v1[0],v1[1],v1[2]);qrot(v1,0,gq,S.thigh*4,0,0,1);add(p,p,v1,.08);add(p,p,dh,-dot3(p,dh));unit(p,p);
  if(aim){put(p,lerp(p[0],aim[0],aw),lerp(p[1],aim[1],aw),lerp(p[2],aim[2],aw));add(p,p,dh,-dot3(p,dh));unit(p,p)} // the caller's own stance says where the knee points
  const ca=clamp((a*a+d*d-c*c)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca),K2=add(lK2,add(lK2,H,dh,ca*a),p,sa*a),A2=add(lA2,H,dh,d);
  const u0=sub(lU0,K,H),u1=sub(lU1,K2,H);qfromto(q1,0,u0[0],u0[1],u0[2],u1[0],u1[1],u1[2]);spin(gq,S.thigh,q1);const f0=sub(lU0,A,K),f1=sub(lU1,A2,K2);qfromto(q1,0,f0[0],f0[1],f0[2],f1[0],f1[1],f1[2]);spin(gq,S.calf,q1);
  const db=sub(lU0,this.pos(S.ball,lU1),A);for(let i=0;i<3;i++){gp[S.calf*3+i]=K2[i];gp[S.foot*3+i]=A2[i];gp[S.ball*3+i]=A2[i]+db[i]}}
 // World-space foot planting. While the capture has a foot down, its toe and heading stay where they landed.
 // When the body has to move on (contact over, leg out of reach, turned past it) the foot steps instead of sliding.
 // still: a player standing on the spot lays their soles flat and steps their feet back under them, as they turn too
 plant(dt,con,enable=1,still=false,idle=false,low=0,round=false){/* low: the caller's own short steps, clear of the floor already. round: a turn on the spot */const sc=this.scale,fade=Math.pow(2,-dt/.045),STEP=.13;
  // the hips give before a planted foot is out of reach: stepping off a dead-straight leg whips the knee
  let need=0;if(enable)for(let k=0;k<2;k++){const S=this.rig.side[k],L=this.lock[k];if(!L.on)continue;const a=this.wpos(S.foot,pA),t=this.wpos(S.ball,pB),h=this.wpos(S.thigh,pH),r=(S.lt+S.lc)*sc*.988,x=a[0]+L.x-t[0]-h[0],z=a[2]+L.z-t[2]-h[2],ay=a[1]+L.h,y=ay-(L.f||0)*Math.max(0,ay-this.y-.098*sc);need=Math.max(need,h[1]-y-Math.sqrt(Math.max(0,r*r-x*x-z*z)))}
  this.sink=damp(this.sink,clamp(need,0,.07),.06,dt);const sink=this.sink+this.crouch;if(sink>.001)for(let j=0;j<this.rig.n;j++)this.gp[j*3+1]-=sink/sc;
  if(this.far&&sink<.001&&this.lock.every(STILL)){for(const L of this.lock){L.t=L.h=L.up=0;L.px=null;L.q[4]=0}return} // nobody close enough to see a foot slide
  for(let k=0;k<2;k++){const S=this.rig.side[k],L=this.lock[k],o=this.lock[1-k];if(L.f>.01)this.level(S,L.f);/* before the toe is locked, or levelling drags it */const a=this.wpos(S.foot,pA),t=this.wpos(S.ball,pB),head=Math.atan2(t[0]-a[0],t[2]-a[2]),flat=h2(t[0]-a[0],t[2]-a[2])>.07*sc/* a foot pointing down has no heading */,want=enable&&!this.far&&((con>>k)&1)&&this.y<.02;
   if(L.on){L.ox=L.x-t[0];L.oz=L.z-t[2];if(flat)L.oy=clamp(wrap(L.yaw-head),-1.1,1.1);const err=h2(L.ox,L.oz),hip=this.wpos(S.thigh,pH),far=h3(a[0]+L.ox-hip[0],a[1]-hip[1],a[2]+L.oz-hip[2])>(S.lt+S.lc)*sc*1.004;/* a few mm short is invisible; a step off a straight leg whips the knee */
    if(!want){L.on=0;L.t=0;if(still&&enable&&err>.06*sc){L.t=L.T=.26;L.step=true}/* the capture let go while standing: that is a step too, not a drag */}else if(far||((err>(still?.13:.20)*sc||Math.abs(L.oy)>(still?.45:.8))&&(!o.t||err>(round?.8:.34)*sc)/* stepping round, a foot waits for the other to land */)){L.on=0;L.t=L.T=still?.26:L.v<1?.3:STEP;L.step=still}} // a standing or shuffling player repositions a foot, not hops
   else{let q=L.t&&L.T>STEP?Math.sqrt(fade):fade;if(L.step&&L.t){/* a standing step does its travelling while the shoe is off the floor */const u=1-L.t/L.T,p=1-smooth(u,.15,.85);q=p>.02?(1-smooth(u+dt/L.T,.15,.85))/p:0}L.ox*=q;L.oz*=q;L.oy*=q;L.t=Math.max(0,L.t-dt);if(want&&(flat||idle&&this.toLocal(t,pT)[0]*(k?-1:1)>.05/* a relaxed, raised heel is still a foot to set down, unless it is crossed behind */)&&!L.t&&(t[1]<.12*sc||a[1]<.17*sc||idle&&this.under(S,a)/* a slow blend into standing can still hold a foot the capture has down in mid-stride */)){L.on=1;L.x=t[0]+L.ox;L.z=t[2]+L.oz;L.yaw=head+L.oy}}
   // a foot in swing clears the floor: the faster it travels, the higher it rides
   const v=L.px===null?0:h2(t[0]-L.px,t[2]-L.pz)/Math.max(dt,1e-3);L.px=t[0];L.pz=t[2];L.v=v;L.up=damp(L.up,enable&&!want&&!L.on?Math.max(0,.035+clamp((v-1.5)*.02,0,.075)*(1-low)-t[1]):0,.02,dt);
   // a planted foot is also held down on the court
   L.h=Math.max(L.h-.35*dt/* a floor pin that bites in one frame kinks the knee */,damp(L.h,L.on?-clamp(t[1]-.03,0,.06):0,L.T>STEP?.07:.03/* after a soft step, settle */,dt));const lift=L.t?(L.step?.065:L.T>STEP?.03:.055)*sc*Math.sin(PI*L.t/L.T)**(!L.step&&L.T>STEP?2:1)*(1-.6*low):0,/* a standing reposition is set down softly */y0=Math.max(a[1]+sink+L.h+L.up,this.y+.098*sc)+lift/* after the floor, or a capture that dips under it eats the step */,y=y0-(L.f=damp(L.f||0,still&&(L.on||L.step&&L.t)?1:0,.08,dt))*Math.max(0,y0-this.y-.098*sc-lift);/* standing, the heel comes down too */
   if(h2(L.ox,L.oz)>.001||Math.abs(L.oy)>.01||Math.abs(y-a[1])>.001){const c=Math.cos(L.oy),s=Math.sin(L.oy),dx=a[0]-t[0],dz=a[2]-t[2];
    this.legIK(k,this.toLocal(put(pT,t[0]+L.ox+c*dx+s*dz,y,t[2]+L.oz-s*dx+c*dz),pT),1);if(Math.abs(L.oy)>.01){qaxis(q1,0,0,1,0,L.oy);this.swivel(S,q1)}}
   // toes never sink, and no ankle turns faster than a real one: planting and the floor may move a foot, never snap it
   this.toeUp(S);if(still&&L.on)this.toeUp(S,true);/* a capture's cocked foot is not a standing pose */const hold=this.steady(S.calf,S.foot,L.q,20*dt);if(hold){this.swivel(S,hold);this.toeUp(S)}
   const toes=L.f>.01&&this.upright(S.ball,L.f);if(toes)spin(this.gq,S.ball,toes);/* toes bent under a raised heel would stay bent on a flattened sole */}}
 // the floor under this foot is within the leg's reach, the hips giving as far as they do
 under(S,a){const h=this.wpos(S.thigh,pH);return h3(a[0]-h[0],h[1]-this.y-.098*this.scale,a[2]-h[2])<(S.lt+S.lc)*this.scale+.07}
 toeUp(S,down){const sc=this.scale,bp=S.ball*3,ty=this.gp[bp+1]*sc+this.y;if(down?ty>.045:ty<.030){const f=this.pos(S.foot,tF),b=this.pos(S.ball,tB),h=h2(b[0]-f[0],b[2]-f[2])||.1,cur=Math.atan2(b[1]-f[1],h),want=Math.asin(clamp(((.031-this.y)/sc-f[1])/Math.hypot(h,b[1]-f[1]),-1,1));if(down?want<cur:want>cur){const ax=unit(tX,put(tX,-(b[2]-f[2]),0,b[0]-f[0]));qaxis(q1,0,ax[0],ax[1],ax[2],want-cur);this.swivel(S,q1)}}}
 // lay the sole flat: turn the foot about the ankle until its rest pose's way up is up again (a capture frame held as a stance
 // can leave a shoe rolled on its side)
 level(S,w){const q=this.upright(S.foot,w);if(q)this.swivel(S,q)}
 // the turn that brings a joint's rest way up back to up, by w (null when it already is)
 upright(j,w){const g=this.gq,i=j*4,x=g[i],y=g[i+1],z=g[i+2],a=g[i+3],ux=2*(x*y-a*z),uy=1-2*(x*x+z*z),uz=2*(y*z+a*x),s=h2(ux,uz);if(s<.02)return null;qaxis(q1,0,-uz/s,0,ux/s,Math.atan2(s,uy)*w);return q1}
 // rotate a foot (and its toe) about the ankle
 swivel(S,q){const gq=this.gq,gp=this.gp,f=S.foot*3,b=S.ball*3;spin(gq,S.foot,q);spin(gq,S.ball,q);qrot(v1,0,q,0,gp[b]-gp[f],gp[b+1]-gp[f+1],gp[b+2]-gp[f+2]);for(let i=0;i<3;i++)gp[b+i]=gp[f+i]+v1[i]}
 // into a new stance: both feet step to where the pose now puts them. Given k, the pose has just moved that foot by
 // (dx,dz) in the world, and it steps after it
 restep(k,dx=0,dz=0){for(let i=0;i<2;i++){const L=this.lock[i];if(k===undefined?!L.on:i!==k)continue;L.on=0;L.t=L.T=.26;L.step=true;L.ox-=dx;L.oz-=dz}}
 resetFeet(){for(const A of this.slow)for(const l of A)l[4]=0;this.sink=0;for(const L of this.lock){L.on=L.t=L.ox=L.oz=L.oy=L.h=L.up=0;L.px=null;L.q[4]=0}}
 // how far a bone turned against its parent since the last frame, held to `max`; returns the turn that holds it, if any
 steady(parent,bone,last,max){const g=this.gq,p=parent*4,b=bone*4;q1[0]=-g[p];q1[1]=-g[p+1];q1[2]=-g[p+2];q1[3]=g[p+3];qmul(q2,0,q1,0,g,b);
  const a=last[4]?2*Math.acos(Math.min(1,Math.abs(q2[0]*last[0]+q2[1]*last[1]+q2[2]*last[2]+q2[3]*last[3]))):0;if(a>max)nlerp(q2,0,last,0,q2,0,max/a);last.set(q2);last[4]=1;if(a<=max)return null;
  qmul(q3,0,g,p,q2,0);q1[0]=-g[b];q1[1]=-g[b+1];q1[2]=-g[b+2];q1[3]=g[b+3];qmul(q2,0,q3,0,q1,0);return q2}
 grip(k,name){const g=GRIPS[name];this.tcurl[k]=g[0];this.tspread[k]=g[1]}
 spreadQuat(o,k,f){const S=this.rig.side[k];qaxis(o,0,S.pn[0],S.pn[1],S.pn[2],(f==0?-.9:(f-2.3)*.62)*this.spread[k]*S.fan)}
 // ease a hand out of the ball: a blend between two poses must not take the palm or the knuckles through the leather
 clearBall(k){const B=this.ball,S=this.rig.side[k],h=S.hand,gq=this.gq,gp=this.gp,r=R_BALL/this.scale;let deep=.002,nx=0,ny=0,nz=0;
  // the palm is a patch, not a point: test its skin nearest to the ball, up to 4 cm round the contact spot
  const P=this.grab[k],n=S.pn;q1[0]=-gq[h*4];q1[1]=-gq[h*4+1];q1[2]=-gq[h*4+2];q1[3]=gq[h*4+3];qrot(v1,0,q1,0,B[0]-gp[h*3],B[1]-gp[h*3+1],B[2]-gp[h*3+2]);
  const d=sub(bD,v1,P),side=add(bS,d,n,-dot3(d,n)),reach=Math.min(1,.04/(len(side)||1)),near=add(bS,P,side,reach);
  for(let f=-1;f<5;f++){const F=f<0?null:this.hands?.[k].fingers[f],o=F?F.root:near,pad=F?F.pad[0].length():0;if(f>=0&&!F)break;qrot(v1,0,gq,h*4,F?o.x:o[0],F?o.y:o[1],F?o.z:o[2]);const x=gp[h*3]+v1[0]-B[0],y=gp[h*3+1]+v1[1]-B[1],z=gp[h*3+2]+v1[2]-B[2],d=h3(x,y,z),p=r+pad-d;if(p>deep){deep=p;nx=x/d;ny=y/d;nz=z/d}}
  if(deep<=.002||deep>r)return;
  // bend the elbow to the new reach, then swing the whole arm on to it: the pose it was given keeps its twist (running the arm IK again would not)
  const A=this.pos(S.arm,bA),E=this.pos(S.fore,bE),H=this.pos(S.hand,bH),T=put(bT,H[0]+nx*deep,H[1]+ny*deep,H[2]+nz*deep),u=sub(bU,E,A),f=sub(bF,H,E),a=len(u),b=len(f),ax=crs(bX,u,f);
  if(len(ax)>a*b*.02){unit(ax,ax);qaxis(q1,0,ax[0],ax[1],ax[2],law(a,b,len(sub(bS,H,A)))-law(a,b,clamp(len(sub(bS,T,A)),Math.abs(a-b)+.01,a+b-.002)));spin(gq,S.fore,q1);qrot(v1,0,q1,0,f[0],f[1],f[2]);for(let i=0;i<3;i++)H[i]=E[i]+v1[i]}
  const h0=sub(bU,H,A),h1=sub(bF,T,A);qfromto(q1,0,h0[0],h0[1],h0[2],h1[0],h1[1],h1[2]);spin(gq,S.arm,q1);spin(gq,S.fore,q1);
  this.swing(S.fore,E,A,q1);this.swing(S.hand,H,A,q1)}
 // bone b, which was at p, after a turn q about A
 swing(b,p,A,q){qrot(v1,0,q,0,p[0]-A[0],p[1]-A[1],p[2]-A[2]);for(let i=0;i<3;i++)this.gp[b*3+i]=A[i]+v1[i]}
 // how strongly the fingers of hand k should lie on this.ball, leaving the ball in `seen` for the solver; -1: out of reach
 cup(k){const B=this.ball,h=this.rig.side[k].hand,gq=this.gq,P=this.grab[k],pn=this.rig.side[k].pn;
  q1[0]=-gq[h*4];q1[1]=-gq[h*4+1];q1[2]=-gq[h*4+2];q1[3]=gq[h*4+3];qrot(v1,0,q1,0,B[0]-this.gp[h*3],B[1]-this.gp[h*3+1],B[2]-this.gp[h*3+2]);
  seen.x=v1[0];seen.y=v1[1];seen.z=v1[2];const dx=v1[0]-P[0],dy=v1[1]-P[1],dz=v1[2]-P[2],gap=h3(dx,dy,dz)-R_BALL/this.scale;
  return gap<.16&&dx*pn[0]+dy*pn[1]+dz*pn[2]>.02?smooth(gap,.08,.025):-1}
 // the solver lets the ball of the thumb give; at one metre that is a joint in the leather, so swing the thumb (not the arm) clear
 thumbOut(k,q){const F=this.hands[k].fingers[0],s=F.seg[0],o=F.root;qrot(v1,0,q,0,s.x,s.y,s.z);const v=put(kV,v1[0],v1[1],v1[2]),w=put(kW,seen.x-o.x,seen.y-o.y,seen.z-o.z),need=R_BALL/this.scale+F.pad[1].length();if(len(sub(kX,v,w))>=need)return;
  const a=len(v),b=len(w),ax=unit(kX,crs(kX,w,v)),ang=law(a,b,need)-Math.acos(clamp(dot3(v,w)/(a*b),-1,1));qaxis(q1,0,ax[0],ax[1],ax[2],ang);qmul(q2,0,q1,0,q,0);for(let i=0;i<4;i++)q[i]=q2[i]}
 finish(dt,limit=false){const r=this.rig,gq=this.gq,gp=this.gp,C=r.core;
  // an animated arm turns no faster than a real one: a new pose may move a hand, never snap it. Tracked arms are left alone
  for(let k=0;k<2;k++)for(let i=0;i<3;i++){const j=(k?11:7)+i/* upper arm, forearm, hand in CORE */,hold=this.steady(C[j-1],C[j],this.slow[k][i],this.armRate[k]?this.armRate[k]*dt:9);if(hold)this.turn(j,hold)}
  if(limit)this.limit();
  if(this.ball&&!this.far)for(let k=0;k<2;k++)this.clearBall(k);
  for(let k=0;k<2;k++){const S=r.side[k];this.spread[k]=damp(this.spread[k],this.tspread[k],.04,dt);const pull=this.ball&&this.hands&&!this.far?this.cup(k):-1;
   for(let f=0;f<5;f++){const F=S.fingers[f];let c=damp(this.curl[k][f],this.tcurl[k][f],.035,dt);
    if(pull>=0){const most=touchCurl(this.hands[k],f,this.spread[k],seen,R_BALL/this.scale);if(most!==null)c=c<most?c+(most-c)*pull:most/* never through the leather */}this.curl[k][f]=c;for(let i=0;i<3;i++){const b=F.b[i],p=r.par[b];let a=f==0?c*(i?.8:.35):c*(i==0?.85:i==1?1.0:.7);qaxis(q1,0,F.ax[0],F.ax[1],F.ax[2],a);if(i==0){this.spreadQuat(q2,k,f);qmul(q3,0,q2,0,q1,0);if(!f&&pull>=0)this.thumbOut(k,q3);qmul(gq,b*4,gq,p*4,q3,0)}else qmul(gq,b*4,gq,p*4,q1,0);this.hang(b)}}
   // forearm / upper arm twist distribution
   let t=twist(gq,S.fore,S.hand,S.f);qaxis(q1,0,S.f[0],S.f[1],S.f[2],t*.92);qmul(gq,S.ltw*4,gq,S.fore*4,q1,0);this.hang(S.ltw);t=twist(gq,S.clav,S.arm,S.u);qaxis(q1,0,S.u[0],S.u[1],S.u[2],-t*.72);qmul(gq,S.utw*4,gq,S.arm*4,q1,0);this.hang(S.utw)}
  this.cloth(dt);this.matrices()}
 // the last word on a pose: whatever the layers above did, no shoulder, elbow, wrist or neck goes further than a
 // person's. Not asked for on a body whose arms are tracked
 limit(){const r=this.rig,C=r.core,gq=this.gq,c=C[J.spine3]*4;cI[0]=-gq[c];cI[1]=-gq[c+1];cI[2]=-gq[c+2];cI[3]=gq[c+3];
  for(let k=0;k<2;k++){const arm=k?J.armR:J.armL,fore=arm+1,hand=arm+2,side=k?-1:1,B=this.ball,w=C[hand]*3,g=this.gp;
   const held=B&&h3(g[w]-B[0],g[w+1]-B[1],g[w+2]-B[2])<.3; // a wrist cocked under a ball goes a little further
   // the shoulder, in the chest's own frame: 60 degrees back and 55 across the body
   const u=this.along(arm,fore,aU);qrot(v1,0,cI,0,u[0],u[1],u[2]);const t=put(aF,v1[0],v1[1],v1[2]);let out=false;
   if(-side*t[0]>.81){hold(t,0,-side*.81);out=true}if(t[2]<-.87){hold(t,2,-.87);out=true}
   if(out){qrot(v1,0,gq,c,t[0],t[1],t[2]);qfromto(q1,0,u[0],u[1],u[2],v1[0],v1[1],v1[2]);this.turn(arm,q1)}
   this.fold(fore,this.along(arm,fore,aU),this.along(fore,hand,aF),2.6);
   const d=r.side[k].d;qrot(v1,0,gq,C[hand]*4,d[0],d[1],d[2]);this.fold(hand,this.along(fore,hand,aF),unit(aH,v1),held?1.75:1.45)}
  // the head, against the chest: turned, nodded and tipped no further than a neck goes
  const h=C[J.head]*4;qmul(rel,0,cI,0,gq,h);qrot(v1,0,rel,0,0,0,1);const yaw=Math.atan2(v1[0],v1[2]),pitch=Math.asin(clamp(v1[1],-1,1));
  qrot(v1,0,rel,0,1,0,0);const roll=Math.asin(clamp(v1[1]/Math.max(Math.cos(pitch),.2),-1,1));
  if(Math.abs(yaw)<=1.3&&Math.abs(pitch)<=.96&&Math.abs(roll)<=.6)return;
  qaxis(q1,0,0,1,0,clamp(yaw,-1.3,1.3));qaxis(q2,0,1,0,0,-clamp(pitch,-.96,.96));qmul(rel,0,q1,0,q2,0);qaxis(q1,0,0,0,1,clamp(roll,-.6,.6));qmul(q2,0,rel,0,q1,0);
  cI[0]=-cI[0];cI[1]=-cI[1];cI[2]=-cI[2];qmul(rel,0,cI,0,q2,0);
  // the neck gives half of it back, the skull the rest
  for(let i=0;i<2;i++){q2[0]=-gq[h];q2[1]=-gq[h+1];q2[2]=-gq[h+2];q2[3]=gq[h+3];qmul(q1,0,rel,0,q2,0);if(!i){q2[0]=q2[1]=q2[2]=0;q2[3]=1;nlerp(q1,0,q2,0,q1,0,.5)}this.turn(i?J.head:J.neck,q1)}}
 // the way from core joint a to core joint b
 along(a,b,o){const g=this.gp,p=this.rig.core[a]*3,n=this.rig.core[b]*3;put(o,g[n]-g[p],g[n+1]-g[p+1],g[n+2]-g[p+2]);return unit(o,o)}
 // bend the bone at joint j back towards the one above it (unit a, b) until no more than `most` lies between them
 fold(j,a,b,most){const d=Math.acos(clamp(dot3(a,b),-1,1));if(d<=most)return;const n=unit(aN,crs(aN,a,b));qaxis(q1,0,n[0],n[1],n[2],most-d);this.turn(j,q1)}
 // a bone outside the posed core sits where its parent puts it
 hang(b){const p=this.rig.par[b],o=this.rig.o[b],gp=this.gp;qrot(v1,0,this.gq,p*4,o[0],o[1],o[2]);gp[b*3]=gp[p*3]+v1[0];gp[b*3+1]=gp[p*3+1]+v1[1];gp[b*3+2]=gp[p*3+2]+v1[2]}
 cloth(dt){const r=this.rig,L=.27,h=Math.min(dt,1/30),gq=this.gq,gp=this.gp;
  if(this.far){for(let k=0;k<2;k++){const C=r.side[k].cloth;for(let i=0;i<C.length;i++){const b=C[i],p=r.par[b];this.hang(b);gq.copyWithin(b*4,p*4,p*4+4);this.cl[k*4+i].p=null}}return} // hangs rigid; the sway restarts clean
  for(let k=0;k<2;k++){const S=r.side[k];for(let i=0;i<S.cloth.length;i++){const b=S.cloth[i],C=this.cl[k*4+i],p=r.par[b];this.hang(b);const P=this.pos(b,cP);
   qrot(v1,0,gq,p*4,0,-1,0);const D=put(cD,v1[0],v1[1],v1[2]),out=i==0?FRONT:i==1?BACK:put(cOut,i==2?S.sg:-S.sg,0,0);qrot(v1,0,gq,p*4,out[0],out[1],out[2]);const O=put(cO,v1[0],v1[1],v1[2]);
   const RT=this.toWorld(add(cR,P,D,L),cR);if(!C.p||h3(C.p[0]-RT[0],C.p[1]-RT[1],C.p[2]-RT[2])>.6){C.p=RT.slice();C.v=[0,0,0]}
   for(let m=0;m<3;m++){C.v[m]+=((RT[m]-C.p[m])*230-(C.v[m])*15-(m==1?9:0))*h;C.p[m]+=C.v[m]*h}
   const d=sub(cd,this.toLocal(C.p,cL),P),al=dot3(d,D);if(al<L*.9)add(d,d,D,L*.9-al);const on=dot3(d,O),mn=(i==3?-.02:-.004),mx=i==3?.045:.075;if(on<mn)add(d,d,O,mn-on);else if(on>mx)add(d,d,O,mx-on);const T2=crs(cT,O,D),ot=dot3(d,T2),tm=.010+.4*clamp(on,0,mx);if(Math.abs(ot)>tm)add(d,d,T2,(ot>0?tm:-tm)-ot);unit(d,d);const np=this.toWorld(add(cN,P,d,L),cN);for(let m=0;m<3;m++){C.v[m]+=(np[m]-C.p[m])/Math.max(h,.004)*.35;C.p[m]=np[m]}
   qfromto(q1,0,D[0],D[1],D[2],d[0],d[1],d[2]);qmul(gq,b*4,q1,0,gq,p*4)}}}
 matrices(){const r=this.rig,M=this.mat,c=Math.cos(this.yaw)*this.scale,s=Math.sin(this.yaw)*this.scale,k=this.scale;for(let b=0;b<r.n;b++){const i=b*4,x=this.gq[i],y=this.gq[i+1],z=this.gq[i+2],w=this.gq[i+3],m00=1-2*(y*y+z*z),m01=2*(x*y-z*w),m02=2*(x*z+y*w),m10=2*(x*y+z*w),m11=1-2*(x*x+z*z),m12=2*(y*z-x*w),m20=2*(x*z-y*w),m21=2*(y*z+x*w),m22=1-2*(x*x+y*y),h=r.head[b],tx=this.gp[b*3]-(m00*h[0]+m01*h[1]+m02*h[2]),ty=this.gp[b*3+1]-(m10*h[0]+m11*h[1]+m12*h[2]),tz=this.gp[b*3+2]-(m20*h[0]+m21*h[1]+m22*h[2]),o=b*16;
   M[o]=c*m00+s*m20;M[o+1]=k*m10;M[o+2]=-s*m00+c*m20;M[o+3]=0;M[o+4]=c*m01+s*m21;M[o+5]=k*m11;M[o+6]=-s*m01+c*m21;M[o+7]=0;M[o+8]=c*m02+s*m22;M[o+9]=k*m12;M[o+10]=-s*m02+c*m22;M[o+11]=0;M[o+12]=c*tx+s*tz+this.x;M[o+13]=k*ty+this.y;M[o+14]=-s*tx+c*tz+this.z;M[o+15]=1}}
}
