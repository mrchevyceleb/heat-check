// Motion library + motion matching over retargeted capture data, with inertialised transitions.
import {clamp,wrap,qmul,qnorm,nlerp,qlog,qexp,qrot,lerp} from './math.js';
export const NJ=22, J={pelvis:0,spine1:1,spine2:2,spine3:3,neck:4,head:5,clavL:6,armL:7,foreL:8,handL:9,clavR:10,armR:11,foreR:12,handR:13,thighL:14,calfL:15,footL:16,toeL:17,thighR:18,calfR:19,footR:20,toeR:21};
const MIR=[0,1,2,3,4,5,10,11,12,13,6,7,8,9,18,19,20,21,14,15,16,17];
const NF=27, TR=[6,12,18]; // trajectory samples (.2 .4 .6 s at 30 fps)
const SG=[-1,1,-1,1,-1,1,-1,1,-1,1,-1,1, -1,1,1,-1,1,1, -1,1,1,-1,1,1, -1,1,1];
const MI=[0,1,2,3,4,5,6,7,8,9,10,11,15,16,17,12,13,14,21,22,23,18,19,20,24,25,26];
const WT=[1,1,1,1,1,1, 1.5,1.5,1.5,1.5,1.5,1.5, .8,.8,.8,.8,.8,.8, 1,1,1,1,1,1, 1,1,1];
export class MotionDB{
 constructor(man,buf,rig){
  this.fps=man.fps;this.clips={};this.list=[];let T=0;for(const c of man.clips)T+=c.T;this.T=T;
  const q=this.q=new Float32Array(T*NJ*4),pel=this.pel=new Float32Array(T*3),root=this.root=new Float32Array(T*3),con=this.con=new Uint8Array(T);this.clipOf=new Uint16Array(T);let s=0;
  man.clips.forEach((c,ci)=>{const n=c.T,r=new Float32Array(buf,c.o,n*3),p=new Int16Array(buf,c.o+n*12,n*3),Q=new Int16Array(buf,c.o+n*18,n*NJ*4),k=new Uint8Array(buf,c.o+n*18+n*NJ*8,n);
   root.set(r,s*3);for(let i=0;i<n*3;i++)pel[s*3+i]=p[i]/8000;for(let i=0;i<n*NJ*4;i++)q[s*NJ*4+i]=Q[i]/32767;con.set(k,s);this.clipOf.fill(ci,s,s+n);
   const o={n:c.n,tag:c.tag,s,T:n,e:s+n,dur:(n-1)/this.fps};this.clips[c.n]=o;this.list.push(o);s+=n});
  this.buildFeatures(rig)}
 buildFeatures(rig){const T=this.T,F=this.F=new Float32Array(T*NF),fl=new Float32Array(T*6),t=new Float32Array(4),a=new Float32Array(4),v=new Float32Array(3),O=n=>rig.off(n);
  const legs=[[J.thighL,J.calfL,O('thigh_l'),O('calf_l'),O('foot_l')],[J.thighR,J.calfR,O('thigh_r'),O('calf_r'),O('foot_r')]];
  for(let i=0;i<T;i++){const b=i*NJ*4;legs.forEach((L,k)=>{let x=this.pel[i*3],y=this.pel[i*3+1],z=this.pel[i*3+2];
    qrot(v,0,this.q,b,L[2][0],L[2][1],L[2][2]);x+=v[0];y+=v[1];z+=v[2];qmul(t,0,this.q,b,this.q,b+L[0]*4);qrot(v,0,t,0,L[3][0],L[3][1],L[3][2]);x+=v[0];y+=v[1];z+=v[2];
    qmul(a,0,t,0,this.q,b+L[1]*4);qrot(v,0,a,0,L[4][0],L[4][1],L[4][2]);fl[i*6+k*3]=x+v[0];fl[i*6+k*3+1]=y+v[1];fl[i*6+k*3+2]=z+v[2]})}
  this.foot=fl;const R=this.root;
  const W=(i,x,z)=>{const c=Math.cos(R[i*3+2]),s=Math.sin(R[i*3+2]);return[R[i*3]+c*x+s*z,R[i*3+1]-s*x+c*z]};
  for(const c of this.list)for(let i=c.s;i<c.e;i++){const f=i*NF,yaw=R[i*3+2],co=Math.cos(yaw),si=Math.sin(yaw),loc=(dx,dz)=>[co*dx-si*dz,si*dx+co*dz];
   TR.forEach((d,k)=>{let j=i+d,x,z,w;if(j<c.e){x=R[j*3];z=R[j*3+1];w=R[j*3+2]}else{const e=c.e-1,b=Math.max(c.s,e-4),n=(e-b)||1,ex=j-e;x=R[e*3]+(R[e*3]-R[b*3])/n*ex;z=R[e*3+1]+(R[e*3+1]-R[b*3+1])/n*ex;w=R[e*3+2]+(R[e*3+2]-R[b*3+2])/n*Math.min(ex,6)}
    const p=loc(x-R[i*3],z-R[i*3+1]);F[f+k*2]=p[0];F[f+k*2+1]=p[1];F[f+6+k*2]=Math.sin(w-yaw);F[f+7+k*2]=Math.cos(w-yaw)});
   const i0=i<c.e-1?i:i-1,i1=i0+1;for(let k=0;k<2;k++){for(let m=0;m<3;m++)F[f+12+k*3+m]=fl[i*6+k*3+m];const A=W(i0,fl[i0*6+k*3],fl[i0*6+k*3+2]),B=W(i1,fl[i1*6+k*3],fl[i1*6+k*3+2]),l=loc((B[0]-A[0])*this.fps,(B[1]-A[1])*this.fps);F[f+18+k*3]=l[0];F[f+19+k*3]=(fl[i1*6+k*3+1]-fl[i0*6+k*3+1])*this.fps;F[f+20+k*3]=l[1]}
   const A=W(i0,this.pel[i0*3],this.pel[i0*3+2]),B=W(i1,this.pel[i1*3],this.pel[i1*3+2]),l=loc((B[0]-A[0])*this.fps,(B[1]-A[1])*this.fps);F[f+24]=l[0];F[f+25]=(this.pel[i1*3+1]-this.pel[i0*3+1])*this.fps;F[f+26]=l[1]}
  const mu=new Float64Array(NF),sd=new Float64Array(NF);let n=0;for(const c of this.list)if(/drib|run|def|walk/.test(c.tag))for(let i=c.s;i<c.e;i++){n++;for(let k=0;k<NF;k++)mu[k]+=F[i*NF+k]}
  for(let k=0;k<NF;k++)mu[k]/=n;const m2=mu.slice();for(let k=0;k<NF;k++)mu[k]=(m2[k]+SG[k]*m2[MI[k]])/2;
  for(const c of this.list)if(/drib|run|def|walk/.test(c.tag))for(let i=c.s;i<c.e;i++)for(let k=0;k<NF;k++)sd[k]+=(F[i*NF+k]-mu[k])**2;
  const g=[[0,1],[2,3],[4,5],[6,7,8,9,10,11],[12,13,14,15,16,17],[18,19,20,21,22,23],[24,25,26]];for(const G of g){let s=0;for(const k of G)s+=Math.sqrt(sd[k]/n);s/=G.length;for(const k of G)sd[k]=s}
  this.mu=mu;this.k=new Float32Array(NF);for(let k=0;k<NF;k++)this.k[k]=WT[k]/sd[k];for(let i=0;i<T;i++)for(let k=0;k<NF;k++)F[i*NF+k]=(F[i*NF+k]-mu[k])*this.k[k];
  // 16-frame bounding boxes per clip for pruning
  this.boxes=[];for(const c of this.list){const e=c.e-4;c.box=this.boxes.length;for(let s=c.s;s<e;s+=16){const b={s,e:Math.min(s+16,e),lo:new Float32Array(NF).fill(1e9),hi:new Float32Array(NF).fill(-1e9)};for(let i=b.s;i<b.e;i++)for(let k=0;k<NF;k++){const v=F[i*NF+k];if(v<b.lo[k])b.lo[k]=v;if(v>b.hi[k])b.hi[k]=v}this.boxes.push(b)}c.boxE=this.boxes.length}
  this.sets={};}
 set(name,tags){const cl=this.list.filter(c=>tags[c.tag]!==undefined);this.sets[name]=cl.map(c=>({c,bias:tags[c.tag]}))}
 cost(Q,i,best){const F=this.F,o=i*NF;let s=0;for(let k=0;k<NF;k++){const d=F[o+k]-Q[k];s+=d*d;if(s>best)return s}return s}
 // Q raw query -> normalised (and mirrored copy)
 norm(Q,out,mir){for(let k=0;k<NF;k++){const v=mir?SG[k]*Q[MI[k]]:Q[k];out[k]=(v-this.mu[k])*this.k[k]}return out}
 raw(i,mir,out){for(let k=0;k<NF;k++){const m=mir?MI[k]:k,v=this.F[i*NF+m]/this.k[m]+this.mu[m];out[k]=mir?SG[k]*v:v}return out}
 search(set,Qn,best,bi,skip){for(const{c,bias}of this.sets[set]){for(let b=c.box;b<c.boxE;b++){const B=this.boxes[b],lo=B.lo,hi=B.hi;let s=bias;for(let k=0;k<NF;k++){const q=Qn[k],d=q<lo[k]?lo[k]-q:q>hi[k]?q-hi[k]:0;if(d){s+=d*d;if(s>=best)break}}if(s>=best)continue;
    for(let i=B.s;i<B.e;i++){if(i>=skip-10&&i<=skip+10)continue;const v=this.cost(Qn,i,best-bias)+bias;if(v<best){best=v;bi=i}}}}return[best,bi]}
 sample(f,mir,q,pel){const i=Math.floor(f),c=this.list[this.clipOf[Math.min(i,this.T-1)]],i0=clamp(i,c.s,c.e-1),i1=Math.min(i0+1,c.e-1),t=clamp(f-i0,0,1),Q=this.q;
  for(let j=0;j<NJ;j++){const o=(mir?MIR[j]:j)*4;nlerp(q,j*4,Q,i0*NJ*4+o,Q,i1*NJ*4+o,t);if(mir){q[j*4+1]*=-1;q[j*4+2]*=-1}}
  for(let k=0;k<3;k++)pel[k]=lerp(this.pel[i0*3+k],this.pel[i1*3+k],t);if(mir)pel[0]*=-1}
 vel(f,mir,w,pv){const c=this.list[this.clipOf[Math.min(Math.floor(f),this.T-1)]],i0=clamp(Math.floor(f),c.s,c.e-2),i1=i0+1,Q=this.q,t=VT,a=VA;for(let j=0;j<NJ;j++){const o=(mir?MIR[j]:j)*4;a[0]=-Q[i0*NJ*4+o];a[1]=-Q[i0*NJ*4+o+1];a[2]=-Q[i0*NJ*4+o+2];a[3]=Q[i0*NJ*4+o+3];qmul(t,0,Q,i1*NJ*4+o,a,0);qlog(w,j*3,t,0);w[j*3]*=this.fps;w[j*3+1]*=this.fps*(mir?-1:1);w[j*3+2]*=this.fps*(mir?-1:1)}
  for(let k=0;k<3;k++)pv[k]=(this.pel[i1*3+k]-this.pel[i0*3+k])*this.fps;if(mir)pv[0]*=-1}
 rootVel(f){const c=this.list[this.clipOf[Math.min(Math.floor(f),this.T-1)]],a=clamp(Math.floor(f)-1,c.s,c.e-1),b=Math.min(a+3,c.e-1),n=(b-a)||1,R=this.root;return Math.hypot(R[b*3]-R[a*3],R[b*3+1]-R[a*3+1])/n*this.fps}
 contact(f,mir){const b=this.con[Math.min(Math.floor(f),this.T-1)];return mir?((b&1)<<1|(b>>1)):b}
}
const VT=new Float32Array(4),VA=new Float32Array(4);
export class Animator{
 constructor(db){this.db=db;this.f=db.clips['139_02'].s+5+Math.random()*100;this.mir=false;this.rate=1;this.q=new Float32Array(NJ*4);this.pel=new Float32Array(3);
  this.ox=new Float32Array(NJ*3);this.ov=new Float32Array(NJ*3);this.px=new Float32Array(3);this.pv=new Float32Array(3);this.sq=new Float32Array(NJ*4);this.sp=new Float32Array(3);this.wa=new Float32Array(NJ*3);this.wb=new Float32Array(NJ*3);this.pa=new Float32Array(3);this.pb=new Float32Array(3);
  this.Q=new Float32Array(NF);this.Qa=new Float32Array(NF);this.Qb=new Float32Array(NF);this.cur=new Float32Array(NF);this.timer=Math.random()*.1;this.hl=.085;this.mode='mm';this.switches=0;db.sample(this.f,this.mir,this.q,this.pel)}
 jump(f,mir,hl=.085){ // switch source, keep pose + velocity continuous
  const db=this.db;db.vel(this.f,this.mir,this.wa,this.pa);const r=this.rate||1;for(let i=0;i<NJ*3;i++)this.wa[i]=this.wa[i]*r+this.ov[i];for(let k=0;k<3;k++)this.pa[k]=this.pa[k]*r+this.pv[k];
  db.sample(f,mir,this.sq,this.sp);db.vel(f,mir,this.wb,this.pb);const t=T4;
  for(let j=0;j<NJ;j++){const o=j*4;I4[0]=-this.sq[o];I4[1]=-this.sq[o+1];I4[2]=-this.sq[o+2];I4[3]=this.sq[o+3];qmul(t,0,this.q,o,I4,0);qlog(this.ox,j*3,t,0);for(let k=0;k<3;k++)this.ov[j*3+k]=clamp(this.wa[j*3+k]-this.wb[j*3+k],-14,14)}
  for(let k=0;k<3;k++){this.px[k]=this.pel[k]-this.sp[k];this.pv[k]=clamp(this.pa[k]-this.pb[k],-2.5,2.5)}this.f=f;this.mir=mir;this.hl=hl;this.switches++}
 play(name,{mir=false,at=0,rate=1,hl=.09,end}={}){const c=this.db.clips[name];this.mode='clip';this.clip=c;this.jump(c.s+at*this.db.fps,mir,hl);this.rate=rate;this.endT=end===undefined?c.dur:end}
 get time(){return this.mode=='clip'?(this.f-this.clip.s)/this.db.fps:0}
 seek(t){this.f=this.clip.s+clamp(t,0,this.clip.dur)*this.db.fps}
 release(){if(this.mode!='mm'){this.mode='mm';this.timer=0;this.force=true}}
 // traj: Float32Array(12) local positions/directions at .2 .4 .6 s ; set: tag set ; hand: 0 any, 1 right-handed clips only unmirrored, -1 mirrored only
 match(dt,traj,set,hand,speed){const db=this.db,c=db.list[db.clipOf[Math.min(Math.floor(this.f),db.T-1)]];this.timer-=dt;const end=this.f>=c.e-4;
  if(this.timer<=0||end||this.force){this.timer=.11+Math.random()*.03;db.raw(Math.min(Math.floor(this.f),c.e-1),this.mir,this.cur);const Q=this.Q;for(let k=0;k<12;k++)Q[k]=traj[k];for(let k=12;k<NF;k++)Q[k]=this.cur[k];
   let best=1e9,bi=-1,bm=false;const wrong=(hand==1&&this.mir)||(hand==-1&&!this.mir)||this.set!=set;db.norm(Q,this.Qa,false);db.norm(Q,this.Qb,true);
   if(!end&&!this.force&&!wrong){best=db.cost(this.mir?this.Qb:this.Qa,Math.floor(this.f),1e9)*.92;bi=-2}
   const sk=Math.floor(this.f);if(hand!=-1){const r=db.search(set,this.Qa,best,bi,this.mir?-99:sk);if(r[1]!=bi){best=r[0];bi=r[1];bm=false}}
   if(hand!=1){const r=db.search(set,this.Qb,best,bi,this.mir?sk:-99);if(r[1]!=bi){best=r[0];bi=r[1];bm=true}}
   this.set=set;this.force=false;if(bi>=0)this.jump(bi,bm,set=='idle'?.16:.1);this.lastCost=best}
  const v=db.rootVel(this.f);const want=v>.8&&speed>.8?clamp(speed/v,.82,1.22):1;this.rate+=(want-this.rate)*Math.min(1,dt*10)}
 advance(dt){const db=this.db;this.f+=dt*db.fps*this.rate;if(this.mode=='clip')this.f=Math.min(this.f,this.clip.s+this.endT*db.fps);db.sample(this.f,this.mir,this.q,this.pel);
  // decay offsets (critically damped)
  const y=.6931*2/this.hl,e=Math.exp(-y/2*2*dt/2*1);const yy=(4*.69314718)/(this.hl*2)/2+1e-5,ey=Math.exp(-yy*dt);const dec=(X,V,n)=>{for(let i=0;i<n;i++){const j=V[i]+X[i]*yy;X[i]=ey*(X[i]+j*dt);V[i]=ey*(V[i]-j*yy*dt)}};dec(this.ox,this.ov,NJ*3);dec(this.px,this.pv,3);
  for(let j=0;j<NJ;j++){const a=j*3;qexp(T4,0,this.ox[a],this.ox[a+1],this.ox[a+2]);const o=j*4;I4[0]=this.q[o];I4[1]=this.q[o+1];I4[2]=this.q[o+2];I4[3]=this.q[o+3];qmul(this.q,o,T4,0,I4,0)}
  for(let k=0;k<3;k++)this.pel[k]+=this.px[k];this.con=db.contact(this.f,this.mir)}
}
const T4=new Float32Array(4),I4=new Float32Array(4);
