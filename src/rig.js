// Skeleton pose pipeline: FK, arm/leg IK, foot locking, finger grips, twist bones, cloth pendulums -> bone matrices.
import {clamp,sat,lerp,smooth,wrap,damp,qmul,qnorm,qrot,nlerp,qaxis,qfromto,qbasis,norm3,cross,sub3,add3,dot3,len3} from './math.js';
import {J,NJ} from './motion.js';
const CORE=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'];
const FING=['thumb','index','middle','ring','pinky'];
export class Rig{
 constructor(man){this.man=man;this.n=man.bones.length;this.ix={};man.bones.forEach((b,i)=>this.ix[b.n]=i);this.par=man.bones.map(b=>b.p);this.head=man.bones.map(b=>b.h);this.o=man.bones.map(b=>b.p<0?b.h:sub3(b.h,man.bones[b.p].h));this.core=CORE.map(n=>this.ix[n]);
  const H=n=>this.head[this.ix[n]];this.side=['l','r'].map((s,k)=>{const sg=k?-1:1,U=H('upperarm_'+s),L=H('lowerarm_'+s),W=H('hand_'+s),u=sub3(L,U),f=sub3(W,L),hb=norm3(cross(u,f)),d=norm3(sub3(H('middle_01_'+s),W)),lat0=sub3(H('index_01_'+s),H('pinky_01_'+s)),lat=norm3(add3(lat0,d,-dot3(lat0,d)));
   let pn=norm3(cross(d,lat));const m1=H('middle_01_'+s),m2=H('middle_02_'+s),m3=H('middle_03_'+s);const c=sub3(m3,m2),e=norm3(sub3(m2,m1));if(dot3(add3(c,e,-dot3(c,e)),pn)<0)pn=pn.map(v=>-v);
   const fb=(a,b)=>{const q=new Float32Array(4),D=norm3(a),S=norm3(add3(b,D,-dot3(b,D)));qbasis(q,0,D,S,cross(D,S));return q};
   const fingers=FING.map(n=>{const b=[1,2,3].map(i=>this.ix[`${n}_0${i}_${s}`]),dd=norm3(sub3(this.head[b[1]],this.head[b[0]]));const ax=n=='thumb'?norm3(add3(cross(dd,pn),d,.35)):norm3(cross(dd,pn));return{b,ax,dir:dd}});
   return{s,sg,arm:this.ix['upperarm_'+s],fore:this.ix['lowerarm_'+s],hand:this.ix['hand_'+s],clav:this.ix['clavicle_'+s],thigh:this.ix['thigh_'+s],calf:this.ix['calf_'+s],foot:this.ix['foot_'+s],ball:this.ix['ball_'+s],utw:this.ix['uparmtw_'+s],ltw:this.ix['loarmtw_'+s],
    la:len3(u),lb:len3(f),u:norm3(u),f:norm3(f),hb,qU:fb(u,hb),qF:fb(f,hb),qH:fb(d,lat),d,lat,pn,palm:add3(add3([0,0,0],sub3(m1,W),.62),pn,.022),fingers,lt:len3(this.o[this.ix['calf_'+s]]),lc:len3(this.o[this.ix['foot_'+s]]),cloth:['f','b','o','i'].map(c=>this.ix[`sh${c}_${s}`])}})}
 off(n){return this.o[this.ix[n]]}
}
const q1=new Float32Array(4),q2=new Float32Array(4),q3=new Float32Array(4),v1=new Float32Array(3);
export const R_BALL=.1195;
export class Body{
 constructor(rig,scale=1){this.rig=rig;this.scale=scale;const n=rig.n;this.gq=new Float32Array(n*4);this.gp=new Float32Array(n*3);this.mat=new Float32Array(n*16);this.x=0;this.y=0;this.z=0;this.yaw=0;
  this.lock=[{on:0,w:0,x:0,z:0,y:0},{on:0,w:0,x:0,z:0,y:0}];this.curl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]];this.spread=[0,0];this.tcurl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]];this.tspread=[0,0];this.look=null;this.ly=0;this.lp=0;this.lean=[0,0];this.cl=[];for(let i=0;i<8;i++)this.cl.push({p:null,v:[0,0,0]});this.twist=0;this.bend=0}
 toLocal(p){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),x=(p[0]-this.x)/this.scale,z=(p[2]-this.z)/this.scale;return[c*x-s*z,(p[1]-this.y)/this.scale,s*x+c*z]}
 dirLocal(d){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return[c*d[0]-s*d[2],d[1],s*d[0]+c*d[2]]}
 toWorld(p){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=this.scale;return[this.x+(c*p[0]+s*p[2])*k,this.y+p[1]*k,this.z+(-s*p[0]+c*p[2])*k]}
 pos(i){return[this.gp[i*3],this.gp[i*3+1],this.gp[i*3+2]]}
 wpos(i){return this.toWorld(this.pos(i))}
 palmLocal(k,extra=0){const S=this.rig.side[k];qrot(v1,0,this.gq,S.hand*4,S.palm[0]+S.pn[0]*extra,S.palm[1]+S.pn[1]*extra,S.palm[2]+S.pn[2]*extra);const p=S.hand*3;return[this.gp[p]+v1[0],this.gp[p+1]+v1[1],this.gp[p+2]+v1[2]]}
 palm(k,extra=0){return this.toWorld(this.palmLocal(k,extra))}
 // ---- base pose
 fk(anim){const r=this.rig,gq=this.gq,gp=this.gp,C=r.core;for(let j=0;j<NJ;j++){const b=C[j],p=r.par[b];if(p<0){for(let k=0;k<4;k++)gq[b*4+k]=anim.q[k];gp[b*3]=anim.pel[0];gp[b*3+1]=anim.pel[1];gp[b*3+2]=anim.pel[2]}
   else{qmul(gq,b*4,gq,p*4,anim.q,j*4);const o=r.o[b];qrot(v1,0,gq,p*4,o[0],o[1],o[2]);gp[b*3]=gp[p*3]+v1[0];gp[b*3+1]=gp[p*3+1]+v1[1];gp[b*3+2]=gp[p*3+2]+v1[2]}}}
 // rotate a joint (global delta) and carry its descendants among the core set
 turn(j,q,pivot){const r=this.rig,C=r.core,gq=this.gq,gp=this.gp,b0=C[j],px=pivot?pivot[0]:gp[b0*3],py=pivot?pivot[1]:gp[b0*3+1],pz=pivot?pivot[2]:gp[b0*3+2];
  for(let k=j;k<NJ;k++){const b=C[k];let a=b,in_=false;while(a>=0){if(a==b0){in_=true;break}a=r.par[a]}if(!in_)continue;for(let i=0;i<4;i++)q3[i]=gq[b*4+i];qmul(gq,b*4,q,0,q3,0);if(b!=b0||pivot){qrot(v1,0,q,0,gp[b*3]-px,gp[b*3+1]-py,gp[b*3+2]-pz);gp[b*3]=px+v1[0];gp[b*3+1]=py+v1[1];gp[b*3+2]=pz+v1[2]}}}
 spine(yaw,pitch,roll){for(const[j,w]of[[J.spine1,.3],[J.spine2,.35],[J.spine3,.35]]){if(yaw){qaxis(q1,0,0,1,0,yaw*w);this.turn(j,q1)}if(pitch){qaxis(q1,0,1,0,0,pitch*w);this.turn(j,q1)}if(roll){qaxis(q1,0,0,0,1,roll*w);this.turn(j,q1)}}}
 tilt(fwd,side){const a=Math.hypot(fwd,side);if(a<1e-4)return;qaxis(q1,0,fwd,0,-side,a);this.turn(J.pelvis,q1,[0,.05,0])} // whole-body lean about the feet
 headLook(dt,tgt,w=1){const h=J.head,b=this.rig.ix.head;qrot(v1,0,this.gq,b*4,0,0,1);const cy=Math.atan2(v1[0],v1[2]),cp=Math.asin(clamp(v1[1],-1,1));let dy=0,dp=0;if(tgt){const t=this.toLocal(tgt),e=this.pos(b),dx=t[0]-e[0],dyv=t[1]-e[1]-.05,dz=t[2]-e[2],yaw=Math.atan2(dx,dz);if(Math.abs(yaw)<2.5){dy=clamp(wrap(yaw-cy),-1.15,1.15)*w;dp=clamp(clamp(Math.atan2(dyv,Math.hypot(dx,dz)),-.50,.85)-cp,-.6,.75)*w}}
  this.ly=damp(this.ly,dy,.09,dt);this.lp=damp(this.lp,dp,.09,dt);for(const[j,k]of[[J.spine3,.12],[J.neck,.38],[J.head,.5]]){qaxis(q1,0,0,1,0,this.ly*k);this.turn(j,q1);const a=cy+this.ly;qaxis(q1,0,-Math.cos(a),0,Math.sin(a),this.lp*k);this.turn(j,q1)}}
 // two-bone arm IK. target = wrist (local). pole = elbow direction (local). hq = optional global hand quat
 armIK(k,T,pole,w=1,hq=null,hw=1){if(w<=0)return;const S=this.rig.side[k],gq=this.gq,gp=this.gp,A=this.pos(S.arm);let D=sub3(T,A),d=len3(D);
  // let the clavicle help on long reaches
  const over=smooth(d,(S.la+S.lb)*.80,(S.la+S.lb)*1.12);if(over>0){const cl=this.pos(S.clav),a=sub3(A,cl),t=sub3(T,cl);qfromto(q1,0,a[0],a[1],a[2],t[0],t[1],t[2]);q2[0]=q2[1]=q2[2]=0;q2[3]=1;nlerp(q1,0,q2,0,q1,0,.36*over*w);this.turn(k?J.clavR:J.clavL,q1);const A2=this.pos(S.arm);A[0]=A2[0];A[1]=A2[1];A[2]=A2[2];D=sub3(T,A);d=len3(D)}
  d=clamp(d,.12,(S.la+S.lb)*.997);const dh=norm3(D);let p=add3(pole,dh,-dot3(pole,dh));if(len3(p)<1e-3)p=[0,-1,.01];p=norm3(p);
  const ca=clamp((S.la*S.la+d*d-S.lb*S.lb)/(2*S.la*d),-1,1),sa=Math.sqrt(1-ca*ca),E=add3(add3(A,dh,ca*S.la),p,sa*S.la),Wp=add3(A,dh,d),u=norm3(sub3(E,A)),f=norm3(sub3(Wp,E)),n=norm3(cross(dh,p)).map(v=>-v);
  const set=(b,dir,sec,qb)=>{const s=norm3(add3(sec,dir,-dot3(sec,dir)));qbasis(q1,0,dir,s,cross(dir,s));q2[0]=-qb[0];q2[1]=-qb[1];q2[2]=-qb[2];q2[3]=qb[3];qmul(q3,0,q1,0,q2,0);nlerp(gq,b*4,gq,b*4,q3,0,w)};
  // keep the wrist's relation to the forearm unless an explicit orientation is given
  let rel=null;if(!hq){rel=new Float32Array(4);q1[0]=-gq[S.fore*4];q1[1]=-gq[S.fore*4+1];q1[2]=-gq[S.fore*4+2];q1[3]=gq[S.fore*4+3];qmul(rel,0,q1,0,gq,S.hand*4)}
  set(S.arm,u,n,S.qU);set(S.fore,f,n,S.qF);if(hq)nlerp(gq,S.hand*4,gq,S.hand*4,hq,0,w*hw);else qmul(gq,S.hand*4,gq,S.fore*4,rel,0);
  const o1=this.rig.o[S.fore],o2=this.rig.o[S.hand];qrot(v1,0,gq,S.arm*4,o1[0],o1[1],o1[2]);for(let i=0;i<3;i++)gp[S.fore*3+i]=A[i]+v1[i];qrot(v1,0,gq,S.fore*4,o2[0],o2[1],o2[2]);for(let i=0;i<3;i++)gp[S.hand*3+i]=gp[S.fore*3+i]+v1[i]}
 // hand orientation: fingers along dir, palm facing n
 handQuat(k,dir,n){const S=this.rig.side[k],D=norm3(dir),N=norm3(add3(n,D,-dot3(n,D)));let L=cross(N,D);if(dot3(cross(S.pn,S.d),S.lat)<0)L=L.map(v=>-v);const o=new Float32Array(4);qbasis(q1,0,D,L,cross(D,L));q2[0]=-S.qH[0];q2[1]=-S.qH[1];q2[2]=-S.qH[2];q2[3]=S.qH[3];qmul(o,0,q1,0,q2,0);return o}
 // put palm k on a ball centred at c (local) from side n (unit, from palm towards ball), fingers along dir
 palmOn(k,c,n,dir,pole,w=1,r=R_BALL/this.scale){const S=this.rig.side[k],q=this.handQuat(k,dir,n);qrot(v1,0,q,0,S.palm[0],S.palm[1],S.palm[2]);const N=norm3(n);this.armIK(k,[c[0]-N[0]*r-v1[0],c[1]-N[1]*r-v1[1],c[2]-N[2]*r-v1[2]],pole,w,q)}
 legIK(k,T,w=1){const S=this.rig.side[k],gq=this.gq,gp=this.gp,H=this.pos(S.thigh),K=this.pos(S.calf),A=this.pos(S.foot);const t=[lerp(A[0],T[0],w),lerp(A[1],T[1],w),lerp(A[2],T[2],w)],a=S.lt,c=S.lc,D=sub3(t,H),d=clamp(len3(D),.2,(a+c)*.9992),dh=norm3(D);let p=sub3(K,add3(H,A,0));const HA=norm3(sub3(A,H)),hk=sub3(K,H);p=add3(hk,HA,-dot3(hk,HA));qrot(v1,0,gq,S.thigh*4,0,0,1);p=add3(p,[v1[0],v1[1],v1[2]],.03);p=add3(p,dh,-dot3(p,dh));p=norm3(p);
  const ca=clamp((a*a+d*d-c*c)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca),K2=add3(add3(H,dh,ca*a),p,sa*a),A2=add3(H,dh,d);
  const u0=sub3(K,H),u1=sub3(K2,H);qfromto(q1,0,u0[0],u0[1],u0[2],u1[0],u1[1],u1[2]);for(let i=0;i<4;i++)q3[i]=gq[S.thigh*4+i];qmul(gq,S.thigh*4,q1,0,q3,0);const f0=sub3(A,K),f1=sub3(A2,K2);qfromto(q1,0,f0[0],f0[1],f0[2],f1[0],f1[1],f1[2]);for(let i=0;i<4;i++)q3[i]=gq[S.calf*4+i];qmul(gq,S.calf*4,q1,0,q3,0);
  const db=sub3(this.pos(S.ball),A);for(let i=0;i<3;i++){gp[S.calf*3+i]=K2[i];gp[S.foot*3+i]=A2[i];gp[S.ball*3+i]=A2[i]+db[i]}}
 // world-space foot planting: hold the ankle while the capture says the foot is down
 plant(dt,con,enable=1){for(let k=0;k<2;k++){const S=this.rig.side[k],L=this.lock[k],a=this.wpos(S.foot),dn=enable&&((con>>k)&1)&&this.y<.02;
   if(dn&&!L.on){L.on=1;L.x=a[0]+(L.w>.01?(L.x-a[0])*L.w:0);L.z=a[2]+(L.w>.01?(L.z-a[2])*L.w:0);L.w=1}
   if(L.on){const dx=a[0]-L.x,dz=a[2]-L.z,d=Math.hypot(dx,dz);if(!dn||d>.30*this.scale){L.on=0}else if(d>.10*this.scale){const e=(d-.10*this.scale)*Math.min(1,dt*7);L.x+=dx/d*e;L.z+=dz/d*e}}
   L.w=L.on?1:damp(L.w,0,.05,dt);const y=Math.max(a[1],this.y+.098*this.scale);
   if(L.w>.01||y>a[1]+.001){const t=this.toLocal([lerp(a[0],L.x,L.w),y,lerp(a[2],L.z,L.w)]);this.legIK(k,t,1)}
   // toes never sink
   const bp=S.ball*3,ty=this.gp[bp+1]*this.scale+this.y;if(ty<.030){const f=this.pos(S.foot),b=this.pos(S.ball),h=Math.hypot(b[0]-f[0],b[2]-f[2])||.1,cur=Math.atan2(b[1]-f[1],h),want=Math.atan2((.031-this.y)/this.scale-f[1],h);if(want>cur){const ax=norm3([-(b[2]-f[2]),0,b[0]-f[0]]);qaxis(q1,0,ax[0],ax[1],ax[2],(want-cur));const B=S.foot;for(let i=0;i<4;i++)q3[i]=this.gq[B*4+i];qmul(this.gq,B*4,q1,0,q3,0);for(let i=0;i<4;i++)q3[i]=this.gq[S.ball*4+i];qmul(this.gq,S.ball*4,q1,0,q3,0);qrot(v1,0,q1,0,b[0]-f[0],b[1]-f[1],b[2]-f[2]);for(let i=0;i<3;i++)this.gp[bp+i]=f[i]+v1[i]}}
   // flatten the toe segment on the ground
  }}
 grip(k,name){const g={rest:[[.25,.28,.34,.40,.46],0],run:[[.5,.75,.85,.92,.98],-.05],ball:[[.18,.30,.32,.34,.36],.16],drib:[[.12,.14,.16,.18,.22],.12],flat:[[.05,.02,.02,.04,.06],.06],splay:[[-.1,-.04,-.03,-.03,-.02],.2],fist:[[.9,1.35,1.4,1.45,1.45],-.06],follow:[[.35,.62,.70,.66,.55],.03],rim:[[.7,1.2,1.25,1.25,1.2],0],point:[[.8,.0,1.35,1.4,1.4],0],three:[[1.2,1.2,-.02,-.02,-.02],.16]}[name];this.tcurl[k]=g[0];this.tspread[k]=g[1]}
 finish(dt){const r=this.rig,gq=this.gq,gp=this.gp;const child=(b)=>{const p=r.par[b],o=r.o[b];qrot(v1,0,gq,p*4,o[0],o[1],o[2]);gp[b*3]=gp[p*3]+v1[0];gp[b*3+1]=gp[p*3+1]+v1[1];gp[b*3+2]=gp[p*3+2]+v1[2]};
  for(let k=0;k<2;k++){const S=r.side[k];this.spread[k]=damp(this.spread[k],this.tspread[k],.04,dt);
   for(let f=0;f<5;f++){const F=S.fingers[f],c=this.curl[k][f]=damp(this.curl[k][f],this.tcurl[k][f],.035,dt);for(let i=0;i<3;i++){const b=F.b[i],p=r.par[b];qaxis(q1,0,F.ax[0],F.ax[1],F.ax[2],f==0?c*(i?.8:.35):c*(i==0?.85:i==1?1.0:.7));if(i==0){qaxis(q2,0,S.pn[0],S.pn[1],S.pn[2],(f==0?-.9:(f-2.3)*.62)*this.spread[k]*(dot3(cross(S.pn,S.d),S.lat)>0?-1:1));qmul(q3,0,q2,0,q1,0);qmul(gq,b*4,gq,p*4,q3,0)}else qmul(gq,b*4,gq,p*4,q1,0);child(b)}}
   // forearm / upper arm twist distribution
   const tw=(a,b,ax)=>{q1[0]=-gq[a*4];q1[1]=-gq[a*4+1];q1[2]=-gq[a*4+2];q1[3]=gq[a*4+3];qmul(q2,0,q1,0,gq,b*4);let t=2*Math.atan2(q2[0]*ax[0]+q2[1]*ax[1]+q2[2]*ax[2],q2[3]);return wrap(t)};
   let t=tw(S.fore,S.hand,S.f);qaxis(q1,0,S.f[0],S.f[1],S.f[2],t*.92);qmul(gq,S.ltw*4,gq,S.fore*4,q1,0);child(S.ltw);t=tw(S.clav,S.arm,S.u);qaxis(q1,0,S.u[0],S.u[1],S.u[2],-t*.72);qmul(gq,S.utw*4,gq,S.arm*4,q1,0);child(S.utw)}
  this.cloth(dt);this.matrices()}
 cloth(dt){const r=this.rig,L=.27,h=Math.min(dt,1/30),c=Math.cos(this.yaw),s=Math.sin(this.yaw);for(let k=0;k<2;k++){const S=r.side[k];S.cloth.forEach((b,i)=>{const C=this.cl[k*4+i],p=r.par[b],o=r.o[b];qrot(v1,0,this.gq,p*4,o[0],o[1],o[2]);const P=[this.gp[p*3]+v1[0],this.gp[p*3+1]+v1[1],this.gp[p*3+2]+v1[2]];this.gp[b*3]=P[0];this.gp[b*3+1]=P[1];this.gp[b*3+2]=P[2];
   qrot(v1,0,this.gq,p*4,0,-1,0);const D=[v1[0],v1[1],v1[2]];const out=i==0?[0,0,1]:i==1?[0,0,-1]:[i==2?S.sg:-S.sg,0,0];qrot(v1,0,this.gq,p*4,out[0],out[1],out[2]);const O=[v1[0],v1[1],v1[2]];
   const W=this.toWorld(P),RT=this.toWorld(add3(P,D,L));if(!C.p||Math.hypot(C.p[0]-RT[0],C.p[1]-RT[1],C.p[2]-RT[2])>.6){C.p=RT.slice();C.v=[0,0,0]}
   for(let m=0;m<3;m++){C.v[m]+=((RT[m]-C.p[m])*230-(C.v[m])*15-(m==1?9:0))*h;C.p[m]+=C.v[m]*h}
   let d=sub3(this.toLocal(C.p),P);const al=dot3(d,D);if(al<L*.9)d=add3(d,D,L*.9-al);const on=dot3(d,O),mn=(i==3?-.02:-.004),mx=i==3?.045:.075;if(on<mn)d=add3(d,O,mn-on);else if(on>mx)d=add3(d,O,mx-on);const T2=cross(O,D),ot=dot3(d,T2),tm=.010+.4*clamp(on,0,mx);if(Math.abs(ot)>tm)d=add3(d,T2,(ot>0?tm:-tm)-ot);d=norm3(d);const np=this.toWorld(add3(P,d,L));for(let m=0;m<3;m++){C.v[m]+=(np[m]-C.p[m])/Math.max(h,.004)*.35;C.p[m]=np[m]}
   qfromto(q1,0,D[0],D[1],D[2],d[0],d[1],d[2]);qmul(this.gq,b*4,q1,0,this.gq,p*4)})}}
 matrices(){const r=this.rig,M=this.mat,c=Math.cos(this.yaw)*this.scale,s=Math.sin(this.yaw)*this.scale,k=this.scale;for(let b=0;b<r.n;b++){const i=b*4,x=this.gq[i],y=this.gq[i+1],z=this.gq[i+2],w=this.gq[i+3],m00=1-2*(y*y+z*z),m01=2*(x*y-z*w),m02=2*(x*z+y*w),m10=2*(x*y+z*w),m11=1-2*(x*x+z*z),m12=2*(y*z-x*w),m20=2*(x*z-y*w),m21=2*(y*z+x*w),m22=1-2*(x*x+y*y),h=r.head[b],tx=this.gp[b*3]-(m00*h[0]+m01*h[1]+m02*h[2]),ty=this.gp[b*3+1]-(m10*h[0]+m11*h[1]+m12*h[2]),tz=this.gp[b*3+2]-(m20*h[0]+m21*h[1]+m22*h[2]),o=b*16;
   M[o]=c*m00+s*m20;M[o+1]=k*m10;M[o+2]=-s*m00+c*m20;M[o+3]=0;M[o+4]=c*m01+s*m21;M[o+5]=k*m11;M[o+6]=-s*m01+c*m21;M[o+7]=0;M[o+8]=c*m02+s*m22;M[o+9]=k*m12;M[o+10]=-s*m02+c*m22;M[o+11]=0;M[o+12]=c*tx+s*tz+this.x;M[o+13]=k*ty+this.y;M[o+14]=-s*tx+c*tz+this.z;M[o+15]=1}}
}
