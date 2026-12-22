// One player on the floor: locomotion, ball control, and every basketball action, layered over motion matching.
import {clamp,sat,lerp,smooth,wrap,damp,dampAng,approach,rand,pick,track,norm3,sub3,add3,dot3,len3,cross,PI,TAU} from './math.js';
import {Body,R_BALL} from './rig.js';import {Animator,J} from './motion.js';
import {HX,RIM_Y,RIM_R,L,W,BR,isThree,rimDist} from './court.js';import {G} from './ball.js';
const g01=u=>2*u-u*u;
// ball paths in skeleton units (x is mirrored by hand side, +x = ball-hand side)
const DUNKS={
 one:[[0,.16,1.12,.34],[.30,.36,1.62,.16],[.58,.38,2.12,-.16],[.82,.24,2.42,.12]],
 two:[[0,.02,1.10,.36],[.34,.02,1.82,.26],[.60,.02,2.16,-.10],[.84,.02,2.40,.16]],
 windmill:[[0,.18,1.15,.36],[.20,.44,.78,.10],[.42,.58,1.25,-.42],[.64,.44,2.10,-.36],[.85,.22,2.44,.10]],
 cradle:[[0,.02,1.15,.34],[.22,-.26,1.25,.30],[.44,.10,.95,.34],[.66,.42,1.85,.02],[.86,.24,2.42,.12]],
 reverse:[[0,.04,1.15,.34],[.34,.10,1.75,.30],[.62,.10,2.28,.14],[.86,.06,2.46,-.12]],
 lob:[[0,.10,2.05,.22],[.5,.12,2.28,.06],[.85,.10,2.44,.12]]};
export const DNAMES={one:'TOMAHAWK',two:'TWO-HAND HAMMER',windmill:'WINDMILL',cradle:'ROCK THE CRADLE',reverse:'REVERSE JAM',lob:'ALLEY-OOP'};
const P3=[0,0,0];
export function clipEvents(rig,db){ // release times + airborne windows straight from the capture
 const ev={},b=new Body(rig,1),a=new Animator(db);for(const n of['jumper','jumper2','jumper3','setshot','freethrow','layup','leap','leap2','vert','vert2','vert3','fake']){const c=db.clips[n];let best=0,bt=0,air=[],run=null;const hs=[];for(let i=0;i<c.T;i++){db.sample(c.s+i,false,a.q,a.pel);b.fk(a);const h=b.gp[rig.ix.hand_r*3+1],f=Math.min(b.gp[rig.ix.ball_l*3+1],b.gp[rig.ix.ball_r*3+1]);hs.push(h);if(h>best&&i>6){best=h;bt=i/30}if(f>.115){if(!run)run=[i/30,i/30];run[1]=i/30}else if(run){air.push(run);run=null}}if(run)air.push(run);air.sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]));ev[n]={rel:bt,top:best,air:air[0]||[bt-.15,bt+.2],dur:c.dur}}return ev}
export class Hooper{
 constructor(M,p,team,gfx){this.M=M;this.p=p;this.team=team;this.gfx=gfx;this.r=p.r;this.body=new Body(M.rig,p.look.h);this.an=new Animator(M.db);this.sc=p.look.h;this.x=0;this.z=0;this.y=0;this.vx=0;this.vz=0;this.yaw=0;this.ax=0;this.az=0;this.it={x:0,z:0,sprint:false,face:null,stance:0};this.act=null;this.hand=1;this.dr={ph:0,mv:null,live:false,dead:false,hz:2};this.arm=[{w:0,p:[.4,1,.2],q:null,on:false},{w:0,p:[-.4,1,.2],q:null,on:false}];this.traj=new Float32Array(12);this.sta=1;this.heat=0;this.onfire=false;this.tilt=[0,0];this.tilT=[0,0];this.look=null;this.stun=0;this.stumble=0;this.cool=0;this.hup=0;this.bal=[-.3,.9,.3];this.st=M.newStat?M.newStat():{};this.fouls=0;this.lean=0;this.sweat=.1;this.catchT=null;this.bump=0;this.hist=[];this.pelFix=0;this.idleT=0;this.role=0}
 get hasBall(){return this.M.ball.holder===this}
 get speed(){return Math.hypot(this.vx,this.vz)}
 get fwd(){return[Math.sin(this.yaw),Math.cos(this.yaw)]}
 get side(){return this.M.dir[this.team]} // basket attacked (+1/-1)
 get rim(){return Math.hypot(this.side*HX-this.x,this.z)}
 get busy(){return !!this.act||this.stun>0}
 get sg(){return this.hand?-1:1}
 eff(k){const f=.80+.20*Math.min(1,this.sta*1.25);return Math.min(99,(this.r[k]+(this.onfire?7:0))*(.94+.06*f))}
 maxSpeed(){const s=(this.r.spd-25)/74,st=.86+.14*Math.min(1,this.sta*1.6);let v;if(this.it.stance==2)v=this.it.sprint?4.75+this.r.pd/99*1.25:3.4+this.r.pd/99*1.2;else v=this.it.sprint?5.25+s*1.75:3.55+s*.55;if(this.hasBall)v*=.865+.09*this.r.hnd/99;if(this.bump>0)v*=.55;return v*st}
 place(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw;this.vx=this.vz=0;this.y=0;this.act=null;this.stun=0;this.stumble=0;this.an.release();for(const l of this.body.lock){l.on=0;l.w=0}for(const c of this.body.cl)c.p=null}
 // ---------------------------------------------------------------- movement
 desire(){const m=Math.min(1,Math.hypot(this.it.x,this.it.z)),v=this.maxSpeed()*m,k=m>.01?v/Math.hypot(this.it.x,this.it.z):0;return[this.it.x*k,this.it.z*k]}
 accel(vx,vz,wx,wz,dt){const a=(11.5+this.r.spd*.055)*(this.bump>0?.4:1),br=17+this.r.spd*.05;let dx=wx-vx,dz=wz-vz;const d=Math.hypot(dx,dz);if(d<1e-5)return[wx,wz];const slow=(dx*vx+dz*vz)<0;const m=Math.min(d,(slow?br:a)*dt*(.55+.45*Math.min(1,d/1.6)));return[vx+dx/d*m,vz+dz/d*m]}
 faceTarget(vx,vz){if(this.it.face!==null)return this.it.face;const s=Math.hypot(vx,vz);return s>.55?Math.atan2(vx,vz):this.yaw}
 locomote(dt){let w=this.stun>0||this.M.frozen?[0,0]:this.desire();if(this.stumble>0)w=[this.sx*2.4,this.sz*2.4];if(this.burst){this.burst.t-=dt;if(this.burst.t<=0)this.burst=null;else{const b=this.burst;w=[b.x,b.z];const k=Math.min(1,dt*b.k);this.vx+=(b.x-this.vx)*k;this.vz+=(b.z-this.vz)*k}}
  [this.vx,this.vz]=this.accel(this.vx,this.vz,w[0],w[1],dt);const ft=this.spinning!==undefined?null:this.faceTarget(w[0]||this.vx,w[1]||this.vz);if(ft!==null){const e=wrap(ft-this.yaw),s=this.speed,mx=(this.it.stance==2?11:lerp(13,7.5,sat(s/6)))*dt;const o=this.yaw;this.yaw=wrap(this.yaw+clamp(e*(1-Math.exp(-dt*(this.it.face!==null?13:11))),-mx,mx));this.wy=wrap(this.yaw-o)/Math.max(dt,1e-4)}
  // prediction for motion matching, in local skeleton space
  let px=0,pz=0,vx=this.vx,vz=this.vz,yw=this.yaw;const T=this.traj,c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=1/this.sc;for(let i=0;i<6;i++){[vx,vz]=this.accel(vx,vz,w[0],w[1],.1);px+=vx*.1;pz+=vz*.1;const f=this.spinning!==undefined?this.yaw:this.faceTarget(w[0]||vx,w[1]||vz);yw+=wrap(f-yw)*(1-Math.exp(-.1*10));if(i%2){const n=(i-1)/2|0;T[n*2]=(c*px-s*pz)*k;T[n*2+1]=(s*px+c*pz)*k;const a=yw-this.yaw;T[6+n*2]=Math.sin(a);T[7+n*2]=Math.cos(a)}}
  this.x+=this.vx*dt;this.z+=this.vz*dt;this.bump=Math.max(0,this.bump-dt);this.stun=Math.max(0,this.stun-dt);this.stumble=Math.max(0,this.stumble-dt)}
 // ---------------------------------------------------------------- actions
 clear(){this.act=null;this.pelFix=0;this.an.release();this.spinning=undefined;this.y=0}
 setAct(a){this.act=a;a.t=0;a.hg=this.arm.map(o=>({w:o.w,r:o.w>.2&&o.p?[0,1,2].map(i=>o.p[i]-this.bal[i]):null,q:o.q?o.q.slice():null}));this.burst=null;this.spinning=undefined;this.dr.mv=null}
 startDribble(h){const e=!this.dr.live&&this.hasBall&&this.bal;this.dr.fr=e?this.bal.slice():null;this.dr.ft=0;this.dr.live=true;this.dr.dead=false;this.dr.ph=.02;this.dr.mv=null;if(h!==undefined)this.hand=h;this.hold=null}
 canDribble(){return this.hasBall&&!this.dr.dead}
 move(kind,dir=0){ // dribble moves. dir: +1 toward character left, -1 right
  const d=this.dr;if(!this.hasBall||this.act||d.mv||!d.live||this.stun>0||this.cool>0)return false;const s=this.sg,ps=[Math.cos(this.yaw),-Math.sin(this.yaw)],f=this.fwd,hv=this.r.hnd/99;let T=.30,imp=null,mid;
  const go=(side,fw,t,k=16)=>this.burst={x:ps[0]*side+f[0]*fw,z:ps[1]*side+f[1]*fw,t,k};const sp=this.speed;
  if(kind=='cross'){T=.33-.07*hv;mid=[0,.34];go(-s*(2.6+hv*1.3),Math.max(.6,sp*.55),.24)}
  else if(kind=='btl'){T=.34-.06*hv;mid=[0,.06];go(-s*1.3,sp*.5,.22)}
  else if(kind=='behind'){T=.38-.07*hv;mid=[0,-.27];go(-s*(2.3+hv),sp*.85+.8,.26)}
  else if(kind=='hesi'){T=.40;mid=null;go(s*.9,sp*.30,.26,12)}
  else if(kind=='inout'){T=.36;mid=null;go(s*(2.3+hv),sp*.7+.8,.22)}
  else if(kind=='step'){T=.40;mid=[-.0,.30];go(-s*.8,-(4.0+hv*1.3),.26,22)}
  else if(kind=='spin'){T=.56;mid=null;this.spinning=this.yaw;this.spinDir=-s;const v=Math.max(2.6,sp*.85);this.burst={x:f[0]*v-ps[0]*s*1.7,z:f[1]*v-ps[1]*s*1.7,t:.5,k:8}}
  d.mv={kind,t:0,T,s,from:this.bal.slice(),mid,b:0};this.cool=T+.05;this.sta=Math.max(.05,this.sta-.010);this.M.onMove(this,kind);return true}
 shoot(o={}){ // o.kind jump/fade/hook/floater, o.dx/dz drift
  const E=this.M.ev,p=this.p,bk=o.ft?'freethrow':['jumper','jumper2','jumper','jumper3'][p.num%4],n=o.ft?'freethrow':(p.pos=='C'&&p.r.thr<60?'setshot':bk),e=E[n];const lead=o.ft?1.15:o.quick?.50:.60,rate=o.ft?1:lerp(1.02,1.22,sat((this.r.thr+this.r.iq-110)/80));const rel=e.rel-.035;
  this.setAct({type:'shot',kind:o.kind||'jump',clip:n,rel,start:Math.max(0,rel-lead),rate,tR:Math.min(lead,rel)/rate,done:false,held:true,want:null,dx:o.dx||0,dz:o.dz||0,from:this.bal.slice(),human:!!o.human,ft:!!o.ft,hold:o.hold||0});this.an.play(n,{mir:this.p.lefty,at:Math.max(0,rel-lead),rate,hl:.075});this.dr.live=false;this.shotHand=this.p.lefty?0:1;this.M.onGather(this,'shot')}
 // same start as a real jumper, but the shoes never leave the floor
 fake(){if(this.act)return;const J=this.M.ev.jumper,at=J.rel-.56;this.setAct({type:'fake',T:.50,tR:.55,from:this.bal.slice()});this.shotHand=this.p.lefty?0:1;this.an.play('jumper',{mir:this.p.lefty,at,rate:(J.air[0]-.035-at)/.23,hl:.07,end:J.air[0]-.035});if(this.dr.live)this.dr.dead=true;this.dr.live=false;this.M.onFake(this)}
 // glide path to a release point beside the rim
 layup(o={}){const s=this.side,hx=s*HX,dx=hx-this.x,dz=-this.z,d=Math.hypot(dx,dz),u=[dx/d,dz/d],E=this.M.ev.layup,rel=E.rel-.02;const v=Math.max(this.speed,3.4);const right=(-u[1]*this.z*0+(this.z*s))>0; // which side of the rim (attacker's right = +z when attacking +x)
  let hand=o.hand!==undefined?o.hand:(Math.abs(this.z)<.35?1-(this.hand?0:1):(right?1:0));const T=clamp((d-.75)/Math.max(v,4.3),.40,.92),off=.42*(hand?1:-1)*s;const px=hx-u[0]*(.62+.10*this.sc),pz=-u[1]*(.62)+(Math.abs(this.z)<.5?off*.8:u[1]*0+Math.sign(this.z)*.10);
  const rate=1.06,st=Math.max(.05,rel-T*rate);this.setAct({type:'layup',kind:o.kind||'layup',T,p0:[this.x,this.z],v0:[this.vx,this.vz],p1:[px,pz],v1:[u[0]*2.5+(px-hx)*0,u[1]*2.5],euro:o.euro||0,rel,rate,done:false,from:this.bal.slice(),hand,yaw:Math.atan2(u[0],u[1]),up:.10+.26*this.r.vrt/99,human:!!o.human,want:null,floater:o.kind=='floater',relU:1,err:o.err||0});
  this.an.play('layup',{mir:hand==0,at:st,rate:(rel-st)/T,hl:.08});this.dr.live=false;this.shotHand=hand;this.M.onGather(this,'layup')}
 dunk(o={}){const s=this.side,hx=s*HX,dx=hx-this.x,dz=-this.z,d=Math.hypot(dx,dz),u=[dx/d,dz/d];let k=o.kind;const v=Math.max(this.speed,3.2);if(!k){const R=this.r.dnk,c=['one','two'];if(R>78&&v>4)c.push('windmill','cradle','one');if(R>70)c.push('reverse');k=pick(c);if(d<1.7)k=R>75&&Math.random()<.4?'one':'two'}
  const stand=d<1.75&&this.speed<2.6,tf=stand?.40:.44+.04*this.r.vrt/99,dt0=stand?Math.max(0,d-.62):clamp(1.15+v*.20,1.3,2.55),TA=stand?.30:clamp((d-dt0)/Math.max(v,4.2),.16,.75);const hand=o.hand!==undefined?o.hand:(Math.abs(this.z)<.4?this.hand:(this.z*s>0?1:0));
  // where the feet must be so the ball reaches the ring
  const reach=2.33*this.sc,ys=clamp(RIM_Y+.13-reach,.18,1.10),back=.50*this.sc;const p1=[hx-u[0]*(RIM_R*.4+back),-u[1]*(RIM_R*.4+back)];const pT=[this.x+u[0]*Math.max(0,d-dt0),this.z+u[1]*Math.max(0,d-dt0)];
  this.setAct({type:'dunk',kind:k,TA,tf,p0:[this.x,this.z],v0:[this.vx,this.vz],pT,p1,vT:[u[0]*Math.max(v,3.6),u[1]*Math.max(v,3.6)],ys,u,yaw:Math.atan2(u[0],u[1]),hand,two:k=='two'||k=='reverse',from:this.bal.slice(),stage:0,hang:k=='lob'?.1:rand(.12,.42)*(ys>.35?1:.4),spin:k=='reverse'?PI:k=='360'?TAU:0,stand,lob:o.lob,human:!!o.human});
  const L_=this.M.ev.leap,c=stand?'vert':(hand?'leap':'leap');const E=stand?this.M.ev.vert:L_;this.an.play(c,{mir:!stand&&hand==0,at:Math.max(0,E.air[0]-TA),rate:Math.min(1.25,(E.air[0]-Math.max(0,E.air[0]-TA))/TA),hl:.08});this.dr.live=false;this.shotHand=hand;this.M.onGather(this,'dunk')}
 leap(kind,o={}){ // rebound / block / contest / tip jumps
  if(this.act&&this.act.type!='box')return false;const h=(o.h||(.40+.46*this.r.vrt/99))*(kind=='contest'?.55:1),v0=Math.sqrt(2*G*h),TA=kind=='reb'?.16:.12;this.setAct({type:'jump',kind,TA,v0,h,tf:2*v0/G,tgt:o.tgt||null,hand:o.hand??(Math.random()<.7?1:0),vx:this.vx*.75+(o.vx||0),vz:this.vz*.75+(o.vz||0),two:kind=='reb',face:o.face??null});const E=this.M.ev.vert;this.an.play('vert',{mir:Math.random()<.5,at:E.air[0]-TA*1.5,rate:1.5,hl:.06});this.sta=Math.max(.04,this.sta-.022);return true}
 pass(to,kind='chest'){if(!this.hasBall||(this.act&&!['hold','fake'].includes(this.act.type)&&!(this.act.type=='shot'&&!this.act.done)&&!(this.act.type=='layup'&&!this.act.done)))return false;const air=this.act&&(this.act.type=='shot'||this.act.type=='layup');const T=kind=='lob'||kind=='oop'?.30:.20;this.pas={to,kind,t:0,T:air?.12:T,from:this.bal.slice(),rel:false};if(!air&&this.act)this.clear();this.dr.mv=null;this.dr.live=false;return true}
 steal(){if(this.act||this.cool>0||this.stun>0||this.hasBall)return false;this.setAct({type:'steal',T:.42,hit:false,hand:Math.random()<.5?0:1});this.act.free=true;this.cool=.75;this.sta=Math.max(.04,this.sta-.018);const h=this.M.ball.holder;if(h){const dx=h.x-this.x,dz=h.z-this.z,d=Math.hypot(dx,dz)||1;this.burst={x:dx/d*2.6,z:dz/d*2.6,t:.14,k:14}}return true}
 stagger(x,z,t=.8){this.stumble=t;this.stun=Math.max(this.stun,t);const l=Math.hypot(x,z)||1;this.sx=x/l;this.sz=z/l;this.act=null;this.an.release()}
 // ---------------------------------------------------------------- per-frame
 update(dt){const M=this.M,b=this.body;let A=this.act;this.cool=Math.max(0,this.cool-dt);let mm=true;this.look=null;this.P=null;this.arm[0].on=this.arm[1].on=false;
  const run=this.speed>4.8||this.it.sprint&&this.speed>3;this.sta=clamp(this.sta+dt*(M.phase&&M.phase!='live'?.022:run?-.0125*(M.fk||1)*(1.35-this.r.sta/160):this.speed>2.5?-.0008*(M.fk||1):.0085),.03,1);this.sweat=damp(this.sweat,clamp(.12+(1-this.sta)*.55+(M.gameT||0)/2600,.1,1),6,dt);
  if(this.hasBall&&!A&&!this.pas&&!this.noDrib){const d=this.dr;this.holdT=(this.holdT||0)+dt;if(!d.live&&!d.dead&&Math.hypot(this.it.x,this.it.z)>.18&&this.holdT>.10)this.startDribble()}
  if(!A||A.free)this.locomote(dt);else{this.bump=Math.max(0,this.bump-dt);this.stun=Math.max(0,this.stun-dt);this.stumble=Math.max(0,this.stumble-dt)}
  if(A){A.t+=dt;mm=!!A.free;this['do_'+A.type](A,dt);A=this.act;if(!A)mm=true}
  // ---- base pose
  if(mm&&this.an.mode!='mm')this.an.release();if(this.an.mode=='mm'){const hs=this.hasBall||M.dribPose===this,low=this.it.stance==2,sp=this.speed;let set=hs?'ball':low?'def':'off';this.idleT=sp<.25&&!hs&&!low?this.idleT+dt:0;if(this.idleT>.5)set='idle';this.an.match(dt,this.traj,set,hs?(this.hand?1:-1):0,sp/this.sc)}
  this.an.advance(dt);b.x=this.x;b.z=this.z;b.y=this.y;b.yaw=this.yaw;b.fk(this.an);
  if(this.pelFix>0){const d=(1.035-this.an.pel[1])*this.pelFix;for(let j=0;j<b.rig.n;j++)b.gp[j*3+1]+=d}
  // lean into acceleration
  const f=this.fwd,ax=(this.vx-(this.pvx??this.vx))/Math.max(dt,.004),az=(this.vz-(this.pvz??this.vz))/Math.max(dt,.004);this.pvx=this.vx;this.pvz=this.vz;const af=ax*f[0]+az*f[1],as=ax*f[1]-az*f[0];this.tilt[0]=damp(this.tilt[0],clamp(af*.009,-.10,.12)+(this.tilX||0),.10,dt);this.tilt[1]=damp(this.tilt[1],clamp(as*.010,-.14,.14)+(this.tilZ||0),.10,dt);this.tilX=this.tilZ=0;if(this.stumble>0)this.tilt[0]=damp(this.tilt[0],-.32*Math.sin(Math.min(1,this.stumble*1.6)*PI),.07,dt);
  b.tilt(this.tilt[0],this.tilt[1]);if(this.P)this.P(dt);
  this.ballLogic(dt);this.defArms(dt);
  let lk=this.gaze||this.look;if(!lk&&M.ball){if(this.hasBall)lk=[this.side*HX,2.5,0];else lk=M.ball.p}b.headLook(dt,this.stumble>0?null:lk,this.act&&this.act.type=='emote'?.3:1);
  b.plant(dt,this.an.con,this.y<.02&&!(this.act&&this.act.nofoot));this.applyArms(dt);this.finishBall();b.finish(dt)}
 // move the root in world space without disturbing world-space arm targets
 shift(d){const b=this.body;this.x+=d[0];this.y+=d[1];this.z+=d[2];b.x=this.x;b.y=this.y;b.z=this.z;const l=b.dirLocal(d).map(v=>v/this.sc);for(const a of this.arm){if(a.p)a.p=sub3(a.p,l);if(a.on&&a.tp)a.tp=sub3(a.tp,l)}return l}
 pull(hs,w,A){const b=this.body;let m=[0,0,0],best=0;for(const h of hs){const S=b.rig.side[h],a=this.arm[h],p=b.pos(S.arm),t=sub3(a.tp,p),d=len3(t),mx=(S.la+S.lb)*.985+.055,o=d-mx;if(o>best){best=o;m=t.map(v=>v/d*o*w*this.sc)}}if(best>0){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),l=this.shift([c*m[0]+s*m[2],m[1],-s*m[0]+c*m[2]]);if(A&&A.ballc)A.ballc=sub3(A.ballc,l)}}
 // smooth arm targets
 reach(k,p,q,pole,w=1,hl=.028,wh=.05){const a=this.arm[k];a.on=true;a.tp=p;a.tq=q;a.pole=pole;a.tw=w;a.hl=hl;a.wh=wh}
 applyArms(dt){const b=this.body;for(let k=0;k<2;k++){const a=this.arm[k];if(a.on){if(a.w<.03){const S=b.rig.side[k];a.p=b.pos(S.hand);a.q=null}const f=1-Math.pow(2,-dt/Math.max(a.hl,1e-4));for(let i=0;i<3;i++)a.p[i]+=(a.tp[i]-a.p[i])*f;if(a.tq){if(!a.q)a.q=a.tq.slice();else{let d=0;for(let i=0;i<4;i++)d+=a.q[i]*a.tq[i];const s=d<0?-1:1;let l=0;for(let i=0;i<4;i++){a.q[i]+=(a.tq[i]*s-a.q[i])*f;l+=a.q[i]**2}l=Math.sqrt(l);for(let i=0;i<4;i++)a.q[i]/=l}}else a.q=null;a.w=damp(a.w,a.tw,a.wh,dt);a.lp=a.pole}else a.w=damp(a.w,0,.07,dt);if(a.w>.015)b.armIK(k,a.p,a.lp||[0,-1,-.3],Math.min(1,a.w*1.02),a.q)}}
 // palm on the ball surface; n points palm->ball centre
 palm(k,c,n,dir,pole,w=1,hl=.012,wh=.035){const b=this.body,S=b.rig.side[k],N=norm3(n),q=b.handQuat(k,dir,N),r=R_BALL/this.sc;const o=[0,0,0];const x=q[0],y=q[1],z=q[2],ww=q[3],[px,py,pz]=S.palm,tx=2*(y*pz-z*py),ty=2*(z*px-x*pz),tz=2*(x*py-y*px);o[0]=px+ww*tx+y*tz-z*ty;o[1]=py+ww*ty+z*tx-x*tz;o[2]=pz+ww*tz+x*ty-y*tx;this.reach(k,[c[0]-N[0]*r-o[0],c[1]-N[1]*r-o[1],c[2]-N[2]*r-o[2]],q,pole,w,hl,wh)}
 pole(k){const s=k?-1:1;return[s*.62,-.62,-.55]}
 grip2(c,w0=1,w1=1,hl=.016){ // two-hand hold
  const y=.10;this.palm(0,c,[-.92,-.10,.24],[-.18,.62,.76],[.75,-.60,-.25],w0,hl);this.palm(1,c,[.92,-.10,.24],[.18,.62,.76],[-.75,-.60,-.25],w1,hl);this.body.grip(0,'ball');this.body.grip(1,'ball')}
 // ---------------------------------------------------------------- the ball in hand
 ballLogic(dt){const M=this.M,b=this.body,B=M.ball;if(!this.hasBall){this.catching(dt);return}const A=this.act,d=this.dr;let c=null;
  if(this.pas){this.doPass(dt);return}
  if(A&&A.calc)return;if(A&&A.ballc)c=A.ballc;else if(A&&(A.type=='shot'||A.type=='layup'||A.type=='dunk'))return;else if(d.live){c=this.dribble(dt)}else{ // holding: triple threat
   const h=this.hold||(this.hold={t:0});h.t+=dt;const tight=M.pressure(this),s=this.sg;const t=h.t;const tg=M.reb===this?[0,1.42,.30]:[s*(.13+.05*Math.sin(t*1.3)),lerp(1.10,1.02,tight)+.03*Math.sin(t*2.1),.32+.02*Math.sin(t*1.7)];const f=1-Math.pow(2,-dt/.07);c=this.bal;for(let i=0;i<3;i++)c[i]+=(tg[i]-c[i])*f;this.grip2(c)}
  this.bal=[c[0],c[1],c[2]];if(this.hasBall){const w=b.toWorld(c);B.set(w)}}
 dribble(dt){const d=this.dr,M=this.M,b=this.body,sp=this.speed/this.sc,s=this.sg,tight=M.pressure(this),k=this.hand,R=BR/this.sc;let c;
  if(d.mv){d.fr=null;const m=d.mv;m.t+=dt;const u=m.t/m.T;const to=[-m.s*.33,.74,.22];
   if(m.mid){ // floor bounce between the hands
    const dn=.46;let x,z,y;if(u<dn){const q=u/dn;x=lerp(m.from[0],m.mid[0],q);z=lerp(m.from[2],m.mid[1],q);y=R+(Math.max(.62,m.from[1])-R)*(1-q*q);if(q<.35)this.palm(k,[x,y,z],[-m.s*.55,-.80,.1],[-m.s*.3,-.35,.9],this.pole(k))}else{if(!m.b){m.b=1;M.sfx('dribble',b.toWorld([m.mid[0],0,m.mid[1]]),.9);this.hand=1-this.hand}const q=(u-dn)/(1-dn);x=lerp(m.mid[0],to[0],q);z=lerp(m.mid[1],to[2],q);y=R+(to[1]-R)*g01(q)}
    c=[x,y,z];const o=m.b?this.hand:1-this.hand;const os=o?-1:1;if(u>.30)this.palm(o,u<.72?[lerp(to[0],m.mid[0],.18),.62,lerp(to[2],m.mid[1],.2)]:c,[-os*.35,-.90,.05],[os*.05,-.3,.95],this.pole(o),1,.022)}
   else if(m.kind=='spin'){const a=smooth(u,0,.95)*TAU*this.spinDir;this.yaw=wrap(this.spinning+a);const y=.92+.06*Math.sin(u*PI);c=[m.s*lerp(.26,.20,Math.sin(u*PI)),y,lerp(.24,.16,Math.sin(u*PI))];this.palm(k,c,[-m.s*.45,-.35,.55],[-m.s*.5,-.1,.8],this.pole(k));const o=1-k;this.palm(o,c,[m.s*.8,-.1,.2],[m.s*.3,.4,.8],this.pole(o),.75*smooth(u,.45,.8),.03)}
   else{const h=m.kind=='hesi'?.98:.86,sw=m.kind=='inout'?-m.s*.24*Math.sin(u*PI):0;c=[m.s*.33+sw,lerp(m.from[1],h,smooth(u,0,.5)),.26+.05*Math.sin(u*PI)];this.palm(k,c,[-m.s*.35,-.88,.1],[-m.s*.1,-.2,.95],this.pole(k));if(m.kind=='hesi')this.spineAdd=[-.10*Math.sin(u*PI),0]}
   if(u>=1){if(m.kind=='spin'){this.hand=1-this.hand;this.spinning=undefined;this.yaw=wrap(this.yaw)}d.mv=null;d.ph=.0}
   b.spine(0,.10,-m.s*.10*Math.sin(Math.min(1,u)*PI));b.grip(k,'drib');b.grip(1-k,'drib');if(this.spineAdd){b.spine(0,this.spineAdd[0],0);this.spineAdd=null}return c}
  const hz=1.78+.13*sp+.45*tight;d.hz=damp(d.hz,hz,.2,dt);const o=d.ph;let rip=1;if(d.fr){d.ft+=dt;const l=Math.hypot(d.fr[0]-s*.335,d.fr[1]-.9,d.fr[2]-.2);rip=smooth(d.ft/clamp(l/3.4,.07,.27),0,1);if(rip>=1)d.fr=null;d.ph=0}else d.ph+=dt*d.hz;if(o<.5&&d.ph>=.5)M.sfx('dribble',b.toWorld([s*.34,0,.3]),.62+.05*sp);if(d.ph>=1)d.ph-=1;
  const u=Math.abs(2*d.ph-1),top=lerp(lerp(.92,.84,sat(sp/6)),.70,tight*.8),shield=tight*.06,x=s*(.335+shield),z=.17+.052*sp-shield*1.2,u0=.52,y=R+(top-R)*g01(u);c=[x,y,z];if(rip<1){const f=d.fr;c=[lerp(f[0],x,rip)+s*.10*Math.sin(rip*PI),lerp(f[1],y,rip),lerp(f[2],z,rip)+.08*Math.sin(rip*PI)]}
  const yh=u>u0?c[1]:R+(top-R)*g01(u0)+.015*Math.sin((u0-u)/u0*PI),hc=[c[0],yh,c[2]-(u>u0?0:.02)];this.palm(k,hc,[-s*.12,-.98,.13],[-s*.04,-.34+.25*(1-u),.94],this.pole(k),1,.010,.04);b.grip(k,'drib');b.grip(1-k,'rest');if(rip<.7)this.palm(1-k,c,[s*.92,-.10,.24],[s*.18,.62,.76],[-s*.75,-.60,-.25],1-rip/.7,.016);
  {const S=b.rig.side[1-k],q=b.pos(S.hand),e=sat((q[1]-1.16)/.22);if(e>0&&rip>=1&&tight<=.25)this.reach(1-k,[q[0]*.8-s*.10,1.16+.10*e,clamp(q[2],.10,.34)],null,[-s*.9,-.35,-.25],e*.9,.05,.07)}if(tight>.25)this.reach(1-k,[-s*.34,1.12,.36],null,[-s*.9,-.25,-.1],.62*tight,.05,.10);const drop=tight*.07+(this.speed<1?.03:0);if(drop>0)b.spine(0,drop*1.2,0);return c}
 doPass(dt){const P=this.pas,M=this.M,b=this.body,B=M.ball;P.t+=dt;const u=P.t/P.T,to=P.to,w=b.toLocal([to.x+to.vx*.25,1.3*to.sc,to.z+to.vz*.25]);const d=norm3([w[0],P.kind=='lob'||P.kind=='oop'?1.3:P.kind=='bounce'?-.55:.05,w[2]]),d2=norm3([w[0],0,w[2]]);
  let c;const hi=P.kind=='lob'||P.kind=='oop',st=hi?[0,1.78,.18]:[d2[0]*.10,1.24,.24+Math.max(0,d2[2])*.04],en=hi?[d2[0]*.30,2.15,.20+Math.max(0,d2[2])*.25]:[d2[0]*.52,P.kind=='bounce'?1.02:1.30,.12+Math.max(-.05,d2[2])*.50];
  if(u<.5){const q=smooth(u,0,.5);c=[0,1,2].map(i=>lerp(P.from[i],st[i],q))}else{const q=sat((u-.5)/.5);c=[0,1,2].map(i=>lerp(st[i],en[i],q*q))}
  const ty=Math.atan2(to.x-this.x,to.z-this.z);if(!this.act)b.spine(clamp(wrap(ty-this.yaw),-.9,.9)*.7*smooth(u,0,.5),.06,0);this.look=[to.x,1.7,to.z];const f=d2;this.palm(0,c,norm3([-.8+f[0]*.4,-.05,.25+f[2]*.3]),[f[0]*.4-.1,.55,.6],[.8,-.3,-.2],1,.012);this.palm(1,c,norm3([.8+f[0]*.4,-.05,.25+f[2]*.3]),[f[0]*.4+.1,.55,.6],[-.8,-.3,-.2],1,.012);b.grip(0,'ball');b.grip(1,'ball');this.bal=c;B.set(b.toWorld(c));
  if(u>=1){this.pas=null;this.follow={t:.24,p:c.slice(),d:d2};this.dr.live=false;M.releasePass(this,P)}}
 catching(dt){const M=this.M,b=this.body,B=M.ball;if(this.follow){const F=this.follow;F.t-=dt;for(const k of[0,1])this.reach(k,[F.p[0]+(k?-.13:.13)+F.d[0]*.06,F.p[1]+.02,F.p[2]+.04],b.handQuat(k,[F.d[0]+(k?.2:-.2),-.05,Math.max(.2,F.d[2])],[k?.3:-.3,-.95,.1]),this.pole(k),sat(F.t*8),.03);b.grip(0,'splay');b.grip(1,'splay');if(F.t<=0)this.follow=null}
  const C=this.catchT;if(C&&!B.holder){const eta=C.t-M.time;const bp=b.toLocal(B.p),D=len3(sub3(bp,[0,1.3,.1]));this.look=B.p;if(eta<.38&&bp[2]>-.6){const w=smooth(eta,.38,.12),c=eta>.10?[clamp(bp[0]*.5,-.45,.45),clamp(bp[1],.75,2.35),clamp(bp[2]*.4,.22,.52)]:[clamp(bp[0],-.7,.7),clamp(bp[1],.5,2.5),clamp(bp[2],.05,.62)];this.palm(0,c,[-.75,.05,.45],[-.1,.7,.55],[.8,-.4,-.2],w,.03);this.palm(1,c,[.75,.05,.45],[.1,.7,.55],[-.8,-.4,-.2],w,.03);b.grip(0,'splay');b.grip(1,'splay')}}}
 defArms(dt){const M=this.M,b=this.body;if(this.act||this.hasBall)return;if(this.scr){for(const k of[0,1]){const s=k?-1:1;this.reach(k,[-s*.07,1.16+(k?.05:0),.25],b.handQuat(k,[-s*.9,.25,.1],[0,.1,-1]),[s*.8,-.45,.1],1,.05,.08);b.grip(k,'fist')}return}if(this.hup>0){this.hup-=dt;const w=sat(this.hup*6);const t=M.ball.holder&&M.ball.holder.team!=this.team?M.ball.holder:null;const k=t&&b.toLocal([t.x,0,t.z])[0]>0?0:1;const s=k?-1:1;this.reach(k,[s*.20,2.18,.34],b.handQuat(k,[0,.98,.1],[0,.1,1]),[s*.6,-.2,.3],w,.05,.07);this.reach(1-k,[-s*.52,1.36,.34],b.handQuat(1-k,[-s*.4,.5,.6],[0,.2,1]),[-s*.7,-.6,-.2],w*.85,.05,.08);b.grip(k,'splay');b.grip(1-k,'splay')}
  else if(this.it.stance==2){b.grip(0,'flat');b.grip(1,'flat')}else{const g=this.speed>3?'run':'rest';b.grip(0,g);b.grip(1,g)}}
 // ---------------------------------------------------------------- action drivers
 herm(A,p0,v0,p1,v1,u,T){const u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=-2*u3+3*u2,h3=u3-u2;return[0,1].map(i=>h0*p0[i]+h1*T*v0[i]+h2*p1[i]+h3*T*v1[i])}
 to(x,z,dt){const vx=(x-this.x)/Math.max(dt,1e-4),vz=(z-this.z)/Math.max(dt,1e-4);this.vx=vx;this.vz=vz;this.x=x;this.z=z}
 handsBall(k,mix){const b=this.body,pr=b.palmLocal(k,R_BALL/this.sc*1.02),pl=b.palmLocal(1-k,R_BALL/this.sc*1.02);return[0,1,2].map(i=>lerp((pr[i]+pl[i])/2,pr[i],mix))}
 do_shot(A,dt){const M=this.M,s=this.side,hx=s*HX,k=this.shotHand,b=this.body;const ty=Math.atan2(hx-this.x,-this.z);this.yaw=wrap(this.yaw+clamp(wrap(ty+(k?.10:-.10)-this.yaw),-15*dt,15*dt));this.look=[hx,RIM_Y,0];
  const dr=A.kind=='fade'?1:A.dx||A.dz?.8:0,air=A.t>A.tR-.30;const fr=air?1.4:6.5;this.vx=damp(this.vx,A.dx*2.0*dr,1/fr,dt);this.vz=damp(this.vz,A.dz*2.0*dr,1/fr,dt);if(A.ft){this.vx=this.vz=0}this.x+=this.vx*dt;this.z+=this.vz*dt;
  if(A.kind=='fade'){const f=this.fwd;this.tilX=-(A.dx*-f[0]+A.dz*-f[1])*.20*smooth(A.t,.1,.4)*(A.done?.6:1);this.tilZ=0}
  this.pelU=0;const u=A.t/A.tR;A.nofoot=false;
  // release: human by button, AI by plan
  if(!A.done){const e=A.t-A.tR;if(A.want===null){if(A.human?e>.15:e>=(A.err||0))A.want=A.t}if(A.want!==null&&e>=-.115&&A.t>=A.want-1e-6){A.done=true;this.relErr=A.human?A.want-A.tR:(A.err||0);A.pend=true;A.tq=0}}
  if(!A.done||A.pend){A.calc=()=>this.shotBall(A,k,Math.min(u,1.05))}
  if(A.done&&!A.pend){A.tq+=dt;const w=1-smooth(A.tq,.42,.62);if(w>0)this.P=()=>{const n=b.pos(b.rig.ix.neck_01),s=k?-1:1,o=-s;this.reach(k,[n[0]+s*.12,n[1]+.60,n[2]+.36],b.handQuat(k,[-s*.05,-.42,.90],[0,-.90,-.42]),[s*.35,-.5,.75],w,.022,.05);this.reach(1-k,[n[0]+o*.17,n[1]+lerp(.40,.22,smooth(A.tq,0,.4)),n[2]+.30],b.handQuat(1-k,[-o*.15,.92,.30],[-o*.9,0,.2]),[o*.7,-.5,.3],w*.95,.05,.05)}}
  if(A.done&&!A.pend){b.grip(k,'follow');b.grip(1-k,'flat')}else{b.grip(k,'ball');b.grip(1-k,'ball')}
  if(A.t*A.rate+A.start>M.ev[A.clip].air[1]+(A.ft?.9:.26)&&A.done){this.vx*=.5;this.vz*=.5;this.clear()}else if(A.t>A.tR+1.7)this.clear()}
 // ball path and hand orientation of a jump shot, relative to the neck so it follows the captured crouch and lift
 shotBall(A,k,u){const b=this.body,s=k?-1:1,n=b.pos(b.rig.ix.neck_01),F=this.form||(this.form=(()=>{const q=((this.p.look.seed||1)%997)/997,r=((this.p.look.seed||1)%613)/613;return{y:(q-.5)*.10,z:(r-.5)*.07,x:(q*r-.25)*.06}})());
  const c=track([[0,.10,-.70,.30],[.26,.07,-.66,.33],[.52,.09,-.26,.33+F.z],[.76,.10+F.x,.27+F.y,.215+F.z],[.88,.105+F.x,.46+F.y*.5,.235+F.z*.6],[1,.10,.695,.345]],u,[0,0,0]);const bl=smooth(A.t,0,A.tR*.34),t=[n[0]*.6+c[0]*s,n[1]+c[1],n[2]+c[2]];
  const N=track([[0,-.85,-.05,.30],[.30,-.70,.05,.55],[.52,-.35,.45,.82],[.76,-.05,.86,.50],[.90,0,.72,.68],[1,0,.42,.90]],u,[0,0,0]),D=track([[0,-.15,.45,.80],[.30,-.1,.75,.65],[.52,-.05,1,.05],[.76,0,.62,-.78],[.90,0,.90,-.42],[1,0,1,.05]],u,[0,0,0]);
  A.hn=[N[0]*s,N[1],N[2]];A.hd=[D[0]*s,D[1],D[2]];A.gw=1-smooth(u,.90,1);return[0,1,2].map(i=>lerp(A.from[i],t[i],bl))}
 do_fake(A,dt){const ty=Math.atan2(this.side*HX-this.x,-this.z);this.yaw=wrap(this.yaw+clamp(wrap(ty-this.yaw),-12*dt,12*dt));this.vx=damp(this.vx,0,.06,dt);this.vz=damp(this.vz,0,.06,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;this.look=[this.side*HX,RIM_Y,0];const dn=smooth(A.t,.28,.48),u=.80*smooth(A.t,.02,.22)*(1-dn)+.24*dn,k=this.shotHand;if(A.t>.27)this.an.rate=-.95;A.calc=()=>this.shotBall(A,k,u);this.body.grip(k,'ball');this.body.grip(1-k,'ball');if(A.t>A.T)this.clear()}
 do_layup(A,dt){const M=this.M,u=Math.min(1,A.t/A.T),k=A.hand,b=this.body,s=this.side;this.look=[s*HX,RIM_Y+.3,0];
  if(u<1){const p=this.herm(A,A.p0,A.v0,A.p1,A.v1,u,A.T);if(A.euro){const n=[-A.v1[1],A.v1[0]],l=Math.hypot(...n)||1,w=Math.sin(u*TAU)*.42*A.euro*(1-u*.4);p[0]+=n[0]/l*w;p[1]+=n[1]/l*w}this.to(p[0],p[1],dt)}else{this.vx=damp(this.vx,0,.35,dt);this.vz=damp(this.vz,0,.35,dt);this.x+=this.vx*dt;this.z+=this.vz*dt}
  this.yaw=wrap(this.yaw+clamp(wrap(A.yaw-this.yaw),-10*dt,10*dt));const E=M.ev.layup,ct=this.an.time,af=sat((ct-E.air[0])/(E.air[1]-E.air[0]));this.y=A.up*4*af*(1-af);A.nofoot=this.y>.01;
  if(!A.done&&u>=A.relU){A.done=true;A.pend=true;this.relErr=A.want===null?(A.human?.06:(A.err||0)):A.want-A.T}
  if(!A.done||A.pend){const bl=smooth(A.t,0,.15);A.calc=()=>{const h=this.handsBall(k,smooth(u,.45,.78));return[0,1,2].map(i=>lerp(A.from[i],h[i],bl))}}b.grip(k,A.done?'follow':'ball');b.grip(1-k,A.done?'rest':'ball');if(ct>E.air[1]+.16)this.clear()}
 do_dunk(A,dt){const M=this.M,b=this.body,s=this.side,hx=s*HX,k=A.hand,sg=k?-1:1;this.look=[hx,RIM_Y,0];const tk=DUNKS[A.kind]||DUNKS.one;
  if(A.stage==0&&A.t<A.TA){const u=A.t/A.TA,p=this.herm(A,A.p0,A.v0,A.pT,A.vT,u,A.TA);this.to(p[0],p[1],dt);this.yaw=wrap(this.yaw+clamp(wrap(A.yaw-this.yaw),-11*dt,11*dt));this.pelFix=0;if(!A.lob){const c=[tk[0][1]*sg,tk[0][2],tk[0][3]],q=smooth(u,0,.8);A.ballc=[0,1,2].map(i=>lerp(A.from[i],c[i],q));this.P=()=>this.gripAuto(A.ballc,k)}else A.ballc=null}
  else if(A.stage<=1){if(A.stage==0){A.stage=1;const E=M.ev[A.stand?'vert':'leap'];A.c0=this.an.time;this.an.rate=(E.air[1]-A.c0)*(A.stand?.55:.60)/A.tf;M.onTakeoff(this)}
   const f=sat((A.t-A.TA)/A.tf),t0=A.pT,m=f*(1.08-.08*f);this.to(lerp(t0[0],A.p1[0],m),lerp(t0[1],A.p1[1],m),dt);this.y=A.ys*(1-Math.pow(1-f,1.75));this.pelFix=damp(this.pelFix,1,.05,dt);A.nofoot=true;const sp=A.spin*smooth(f,.12,.92)*sg;this.yaw=wrap(A.yaw+sp);
   const own=this.hasBall;A.ballc=own?[0,2,0]:null;this.P=()=>{const near=smooth(f,.80,1);b.spine(0,-.22*Math.sin(f*PI)+.18*near,0);if(own){const r=b.toLocal([hx-A.u[0]*.03,RIM_Y+.135,-A.u[1]*.03]);A.ballc=track([...tk.map(p=>[p[0],p[1]*sg,p[2],p[3]]),[1,r[0],r[1],r[2]]],f,[0,0,0]);this.gripAuto(A.ballc,k,A.two,near);if(f>.45)this.pull(A.two?[0,1]:[k],smooth(f,.45,.9),A)}else if(A.lob){const bp=b.toLocal(M.ball.p);for(const h of[0,1]){const q=h?-1:1;this.reach(h,[clamp(bp[0],-.4,.4)+q*.13,clamp(bp[1],1.7,2.36),clamp(bp[2],.05,.5)],b.handQuat(h,[0,.9,.3],[-q*.4,.1,.8]),[q*.6,-.4,-.1],smooth(f,0,.25),.03);b.grip(h,'splay')}}};
   if(f>=1){A.stage=2;A.t2=0;A.fin=true}}
  else if(A.stage==2){A.t2+=dt;const hg=A.hang,sw=Math.sin(A.t2*7)*.10*Math.exp(-A.t2*2);if(A.fin){A.fin=false;A.ballc=null;M.onDunk(this,A)}this.pelFix=1;A.nofoot=true;this.vx=this.vz=0;this.tilX=-.10-sw*1.6;
   this.P=()=>{const hs=A.two?[0,1]:[k],n=[-A.u[1],A.u[0]];b.spine(0,-.10,0);
    // hang: put the shoulders one arm length under the grip, swinging about the hands
    const S0=b.rig.side[k],al=(S0.la+S0.lb)*.965*this.sc,g=[hx-A.u[0]*(RIM_R+.02),RIM_Y-.02,-A.u[1]*(RIM_R+.02)],lean=.26+sw*2.2,dn=norm3([-A.u[0]*lean,-1,-A.u[1]*lean]);let sh=[0,0,0];for(const h of hs){const q=b.wpos(b.rig.side[h].arm);sh=add3(sh,q,1/hs.length)}
    const e=1-Math.pow(2,-dt/.045),mv=[0,1,2].map(i=>(g[i]+dn[i]*(al+.06)-sh[i])*e);this.shift(mv);
    for(const h of hs){const sd=h?-1:1,lat=(A.two?.13:.03)*sd*(A.spin==PI?-1:1),r=b.toLocal([hx-A.u[0]*(RIM_R+.012)-n[0]*lat,RIM_Y+.02,-A.u[1]*(RIM_R+.012)-n[1]*lat]);this.reach(h,[r[0],r[1]-.045,r[2]-.085],b.handQuat(h,[0,.45,.90],[0,-.90,.42]),[sd*.6,-.7,-.2],1,.014,.02);b.grip(h,'rim')}this.pull(hs,1,null);
    if(!A.two){const o=1-k,q=o?-1:1;this.reach(o,[q*.52,1.40,.10],null,[q*.6,-.5,-.3],.6,.07,.1)}};
   if(!A.hp){A.hp=1;this.an.play('vert',{at:M.ev.vert.air[0]+.16,rate:0,hl:.17,mir:k==0})}if(A.t2>hg){A.stage=3;A.t3=0;A.vy=0;this.an.play('vert',{at:M.ev.vert.air[1]-.10,rate:0,hl:.14})}}
  else{A.t3+=dt;A.vy-=G*dt;this.y=Math.max(0,this.y+A.vy*dt);this.vx=damp(this.vx,-A.u[0]*.5,.1,dt);this.vz=damp(this.vz,-A.u[1]*.5,.1,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;A.nofoot=this.y>.02;if(this.y<=0){if(!A.land){A.land=1;this.an.rate=1;M.sfx('land',[this.x,0,this.z],.9)}this.pelFix=damp(this.pelFix,0,.05,dt);A.t4=(A.t4||0)+dt;if(A.t4>.34)this.clear()}}}
 gripAuto(c,k,two=false,near=0){const s=k?-1:1,b=this.body;const n=near>0?norm3([-s*.05,-.62,.30+.55*near]):norm3([-s*.35,-.25,.55]);if(two){this.palm(0,c,norm3([-.75,-.35-.4*near,.25]),[-.1,.55-.7*near,.7],[.8,-.3,-.2],1,.012);this.palm(1,c,norm3([.75,-.35-.4*near,.25]),[.1,.55-.7*near,.7],[-.8,-.3,-.2],1,.012);b.grip(0,'ball');b.grip(1,'ball')}else{const hi=c[1]>1.6;this.palm(k,c,hi?n:norm3([-s*.75,-.1,.35]),hi?[0,.75-.95*near,.55]:[-s*.15,.45,.8],[s*.7,-.3,-.35],1,.012);b.grip(k,'ball');if(c[1]<1.45){this.palm(1-k,c,norm3([s*.8,-.1,.3]),[s*.15,.45,.8],[-s*.8,-.4,-.2],smooth(c[1],1.45,1.2),.02);b.grip(1-k,'ball')}else{this.reach(1-k,[-s*.55,1.62,.18],null,[-s*.6,-.5,-.3],.55,.06,.1);b.grip(1-k,'flat')}}}
 do_jump(A,dt){const M=this.M,b=this.body;if(A.face!==null)this.yaw=wrap(this.yaw+clamp(wrap(A.face-this.yaw),-9*dt,9*dt));const t=A.t-A.TA;if(t<0){this.vx=damp(this.vx,A.vx,.08,dt);this.vz=damp(this.vz,A.vz,.08,dt)}else if(t<A.tf){if(!A.up){A.up=1;const E=M.ev.vert;this.an.rate=(E.air[1]-this.an.time)/A.tf;this.vx=A.vx;this.vz=A.vz}this.y=Math.max(0,A.v0*t-.5*G*t*t);this.pelFix=damp(this.pelFix,1,.04,dt);A.nofoot=true}else{if(!A.dn){A.dn=1;this.an.rate=1.35;this.y=0;M.sfx('land',[this.x,0,this.z],.45);this.vx*=.4;this.vz*=.4}this.pelFix=damp(this.pelFix,0,.05,dt);if(t>A.tf+.20){this.clear();return}}
  this.x+=this.vx*dt;this.z+=this.vz*dt;const up=smooth(t,-.05,.10)*(1-smooth(t,A.tf*.86,A.tf+.02));this.look=M.ball.p;if(up>0&&!this.hasBall)this.P=()=>{const bp=b.toLocal(M.ball.p),hi=[clamp(bp[0],-.5,.5),clamp(bp[1],1.95,2.62),clamp(bp[2],.05,.55)];if(A.two){for(const k of[0,1]){const s=k?-1:1;this.reach(k,[hi[0]+s*.12,Math.min(2.36,hi[1]-.06),hi[2]-.02],b.handQuat(k,[0,.9,.35],[-s*.35,.05,.9]),[s*.5,-.4,.2],up,.035,.05);b.grip(k,'splay')}}else{const k=A.hand,s=k?-1:1;this.reach(k,[clamp(hi[0]+s*.03,-.55,.55),Math.min(2.44,hi[1]),hi[2]],b.handQuat(k,[0,.95,.25],[0,0,1]),[s*.5,-.4,.2],up,.028,.045);b.grip(k,'splay');this.reach(1-k,[-s*.5,1.5,.15],null,[-s*.6,-.6,-.2],.5*up,.05,.08)}}}
 do_steal(A,dt){const M=this.M,b=this.body,u=A.t/A.T,h=M.ball.holder,w=smooth(u,0,.30)*(1-smooth(u,.62,1));this.P=()=>{const bp=b.toLocal(M.ball.p),k=bp[0]>0?0:1,s=k?-1:1;b.spine(0,.20*w,0);this.reach(k,[clamp(bp[0],-.75,.75),clamp(bp[1]-.02,.45,1.5),clamp(bp[2]-.08,.20,.82)],b.handQuat(k,[-s*.35,-.1,.9],[-s*.6,.5,.2]),[s*.6,-.5,-.4],w,.022,.03);b.grip(k,'splay')};if(!A.hit&&u>.30&&h){A.hit=true;M.trySteal(this,h)}if(u>=1&&this.act===A)this.act=null}
 do_emote(A,dt){this.vx=damp(this.vx,0,.1,dt);this.vz=damp(this.vz,0,.1,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;if(A.face!==undefined)this.yaw=dampAng(this.yaw,A.face,.12,dt);if(A.t>A.T||this.an.time>=this.an.endT-.02)this.clear()}
 emote(n,T=2.2,o={}){if(this.act||this.hasBall)return;this.setAct({type:'emote',T,...o});this.an.play(n,{at:o.at||0,rate:o.rate||1,hl:.14,mir:Math.random()<.5})}
 // called by Match after ball-in-hand pose is built, to finalise shot releases
 finishBall(){const A=this.act;if(!A||!this.hasBall||!A.calc||this.pas)return;const c=A.calc(),b=this.body,k=this.shotHand??1;this.bal=c;
  for(const h of[k,1-k]){const S=b.rig.side[h],sd=h?-1:1;let w=1;if(A.type=='shot'||A.type=='fake'){if(h==k)w=this.holdOn(A,h,c,A.hn,A.hd,[sd*.30,-.55,.62*smooth(A.t/A.tR,.3,.7)-.12],w);else{w*=A.gw;if(w>.01)w=this.holdOn(A,h,c,[-sd*.96,.02,.18],[-sd*.05,.93,.30],[sd*.75,-.55,.18],w)}}
   else{if(h!=k)w*=A.type=='layup'?1-smooth(A.t/A.T,.55,.75):1;if(w>.01)w=this.holdOn(A,h,c,norm3(sub3(c,b.palmLocal(h))),this.dirOf(h),this.pole(h),w)}
   if(w>.01){const a=this.arm[h];a.p=b.pos(S.hand);a.q=Array.from(b.gq.subarray(S.hand*4,S.hand*4+4));a.w=w;a.lp=[sd*.4,-.6,.3]}}
  this.M.ball.set(b.toWorld(c));if(A.pend){A.pend=false;A.calc=null;this.M.releaseShot(this,A)}}
 // palm on the ball, easing over from wherever that hand was when the action began
 holdOn(A,h,c,n,dir,pole,w){const b=this.body,S=b.rig.side[h],N=norm3(n),r=R_BALL/this.sc,o=A.hg&&A.hg[h],e=smooth(A.t,0,.13);let q=b.handQuat(h,dir,N);const[px,py,pz]=S.palm,[x,y,z,s]=q,tx=2*(y*pz-z*py),ty=2*(z*px-x*pz),tz=2*(x*py-y*px);
  let T=[c[0]-N[0]*r-(px+s*tx+y*tz-z*ty),c[1]-N[1]*r-(py+s*ty+z*tx-x*tz),c[2]-N[2]*r-(pz+s*tz+x*ty-y*tx)];
  if(e<1){if(o&&o.r){T=T.map((v,i)=>c[i]+lerp(o.r[i],v-c[i],e));w=lerp(o.w,w,e);if(o.q){let d=0;for(let i=0;i<4;i++)d+=o.q[i]*q[i];const g=d<0?-1:1;q=[0,1,2,3].map(i=>lerp(o.q[i]*g,q[i],e));const l=Math.hypot(...q);q=q.map(v=>v/l)}}else w*=e}
  b.armIK(h,T,pole,w,q);return w}
 dirOf(h){const b=this.body,S=b.rig.side[h],q=b.gq,i=S.hand*4,[x,y,z]=S.d,a=q[i],bb=q[i+1],c=q[i+2],w=q[i+3],tx=2*(bb*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-bb*x);return[x+w*tx+bb*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-bb*tx]}
}
