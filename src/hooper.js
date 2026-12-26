// One player on the floor: locomotion, ball control, and every basketball action, layered over motion matching.
import {clamp,sat,lerp,smooth,wrap,damp,dampAng,approach,rand,pick,track,norm3,sub3,add3,dot3,len3,PI,TAU} from './math.js';
import {Body,R_BALL,put,sub,add,crs,unit} from './rig.js';import {Animator,J} from './motion.js';
import {HX,RIM_Y,RIM_R,L,W,BR,isThree,rimDist} from './court.js';import {G} from './ball.js';import {social} from './hooper-social.js';import {stand} from './hooper-stand.js';
// scratch for blending an arm: most players do it every frame
const [bA,bH,bF,b0,b1,bD0,bD1,bD,bT,bE,bW,bU,bV,bOut,bO,bO0,bC,bP]=Array.from({length:18},()=>[0,0,0]),POLE=[0,-1,-.3];
const g01=u=>2*u-u*u,WISH=[0,0],VEL=[0,0];// scratch for locomote, one player at a time
// dribbling wrist over one bounce (phase, finger pitch): push down, snap through, lay back to receive
const WRIST=[[0,-.30],[.2,-.62],[.36,-.95],[.78,-.06],[1,-.30]];
const wrist=ph=>{let i=1;while(ph>WRIST[i][0])i++;const[a,x]=WRIST[i-1],[b,y]=WRIST[i];return lerp(x,y,smooth(ph,a,b))};
// ball paths in skeleton units (x is mirrored by hand side, +x = ball-hand side)
const DUNKS={
 one:[[0,.16,1.12,.40],[.14,.28,1.38,.42],[.30,.36,1.68,.28],[.58,.38,2.12,-.16],[.82,.24,2.42,.12]],
 two:[[0,.02,1.10,.42],[.17,.02,1.45,.48],[.34,.02,1.84,.38],[.60,.02,2.16,-.10],[.84,.02,2.40,.16]],
 windmill:[[0,.18,1.15,.42],[.20,.44,.78,.10],[.42,.58,1.25,-.42],[.64,.44,2.10,-.36],[.85,.22,2.44,.10]],
 cradle:[[0,.02,1.15,.42],[.22,-.26,1.25,.40],[.44,.12,1.14,.48],[.66,.42,1.85,.02],[.86,.24,2.42,.12]],
 reverse:[[0,.04,1.15,.42],[.17,.07,1.45,.48],[.34,.10,1.78,.40],[.62,.10,2.28,.14],[.86,.06,2.46,-.12]],
 lob:[[0,.10,2.05,.22],[.5,.12,2.28,.06],[.85,.10,2.44,.12]]};
export const DNAMES={one:'TOMAHAWK',two:'TWO-HAND HAMMER',windmill:'WINDMILL',cradle:'ROCK THE CRADLE',reverse:'REVERSE JAM',lob:'ALLEY-OOP'};
const P3=[0,0,0],TURN=[0,0,0,1,0,0,0,1,0,0,0,1]; // shortest way round for upper arm, forearm and hand
export function clipEvents(rig,db){ // release times + airborne windows straight from the capture
 const ev={},b=new Body(rig,1),a=new Animator(db);for(const n of['jumper','setshot','freethrow','layup','leap','leap2','vert','vert2','vert3','fake']){const c=db.clips[n];let best=0,bt=0,air=[],run=null;const hs=[];for(let i=0;i<c.T;i++){db.sample(c.s+i,false,a.q,a.pel);b.fk(a);const h=b.gp[rig.ix.hand_r*3+1],f=Math.min(b.gp[rig.ix.ball_l*3+1],b.gp[rig.ix.ball_r*3+1]);hs.push(h);if(h>best&&i>6){best=h;bt=i/30}if(f>.115){if(!run)run=[i/30,i/30];run[1]=i/30}else if(run){air.push(run);run=null}}if(run)air.push(run);air.sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]));ev[n]={rel:bt,top:best,air:air[0]||[bt-.15,bt+.2],dur:c.dur}}return ev}
const STANCE=.83;// seconds into the jumper capture: knees bent, feet set, right foot a little ahead
const LOAD={reb:[.22,.16],block:[.18,.18],contest:[.15,.14],tip:[.20,.17]};// seconds, and metres of extra knee bend, before each kind of jump
export class Hooper{
 constructor(M,p,team,gfx){this.M=M;this.p=p;this.team=team;this.gfx=gfx;this.r=p.r;this.body=new Body(M.rig,p.look.h);if(gfx?.v?.morph?.build)this.body.wide=gfx.v.morph.build.wide;const mesh=gfx?.skin??gfx?.meshes?.[0];if(mesh?.geometry?.attributes.skinIndex)this.body.measure(mesh);this.an=new Animator(M.db);this.sc=p.look.h;this.x=0;this.z=0;this.y=0;this.vx=0;this.vz=0;this.yaw=0;this.ax=0;this.az=0;this.it={x:0,z:0,sprint:false,face:null,stance:0};this.act=null;this.hand=1;this.dr={ph:0,mv:null,live:false,dead:false,hz:2};this.arm=[{w:0,p:[.4,1,.2],q:null,on:false,m:new Float32Array(TURN),c:null,ac:new Float32Array(3),held:false,hq:new Float32Array(4),hv:false,was:false,d:new Float32Array(3)/* the hand as last drawn */},{w:0,p:[-.4,1,.2],q:null,on:false,m:new Float32Array(TURN),c:null,ac:new Float32Array(3),held:false,hq:new Float32Array(4),hv:false,was:false,d:new Float32Array(3)}];this.traj=new Float32Array(12);this.sta=1;this.heat=0;this.onfire=false;this.tilt=[0,0];this.tilT=[0,0];this.look=null;this.stun=0;this.stumble=0;this.cool=0;this.hup=0;this.bal=[-.3,.9,.3];this.st=M.newStat?M.newStat():{};this.fouls=0;this.lean=0;this.sweat=.1;this.catchT=null;this.bump=0;this.air=this.ld=0;this.lt=9;this.hist=[];this.pelFix=0;this.idleT=0;this.role=0;this.standInit()}
 get hasBall(){return this.M.ball.holder===this}
 get speed(){return Math.sqrt(this.vx*this.vx+this.vz*this.vz)}
 get fwd(){return[Math.sin(this.yaw),Math.cos(this.yaw)]}
 get side(){return this.M.dir[this.team]} // basket attacked (+1/-1)
 get rim(){return Math.hypot(this.side*HX-this.x,this.z)}
 get busy(){return !!this.act||this.stun>0}
 get sg(){return this.hand?-1:1}
 eff(k){const f=.80+.20*Math.min(1,this.sta*1.25);return Math.min(99,(this.r[k]+(this.onfire?7:0))*(.94+.06*f))}
 maxSpeed(){const s=(this.r.spd-25)/74,st=.86+.14*Math.min(1,this.sta*1.6);let v;if(this.it.stance==2)v=this.it.sprint?4.75+this.r.pd/99*1.25:3.4+this.r.pd/99*1.2;else v=this.it.sprint?5.25+s*1.75:3.55+s*.55;if(this.hasBall)v*=.865+.09*this.r.hnd/99;if(this.bump>0)v*=.55;return v*st}
 place(x,z,yaw){this.n=this.ease=0;/* a new place is not blended into */this.x=x;this.z=z;this.yaw=yaw;this.vx=this.vz=0;this.y=0;this.air=this.ld=0;this.act=this.ges=this.jolt=this.low=this.follow=null;this.stun=0;this.stumble=0;this.an.release();this.body.resetFeet();this.standReset();for(const c of this.body.cl)c.p=null}
 // ---------------------------------------------------------------- movement
 desire(){const m=Math.min(1,Math.hypot(this.it.x,this.it.z)),v=this.maxSpeed()*m,k=m>.01?v/Math.hypot(this.it.x,this.it.z):0;WISH[0]=this.it.x*k;WISH[1]=this.it.z*k;return WISH}
 accel(V,wx,wz,dt){const vx=V[0],vz=V[1],a=(11.5+this.r.spd*.055)*(this.bump>0?.4:1),br=17+this.r.spd*.05;let dx=wx-vx,dz=wz-vz;const d=Math.hypot(dx,dz);if(d<1e-5){V[0]=wx;V[1]=wz;return}const slow=(dx*vx+dz*vz)<0;const m=Math.min(d,(slow?br:a)*dt*(.55+.45*Math.min(1,d/1.6)));V[0]=vx+dx/d*m;V[1]=vz+dz/d*m}
 faceTarget(vx,vz){if(this.it.face!==null)return this.it.face;const s=Math.hypot(vx,vz);return s>.55?Math.atan2(vx,vz):this.yaw}
 locomote(dt){let w=WISH;if(this.stun>0||this.M.frozen)w[0]=w[1]=0;else this.desire();if(this.stumble>0){w[0]=this.sx*2.4;w[1]=this.sz*2.4}if(this.burst){this.burst.t-=dt;if(this.burst.t<=0)this.burst=null;else{const b=this.burst;w[0]=b.x;w[1]=b.z;const k=Math.min(1,dt*b.k);this.vx+=(b.x-this.vx)*k;this.vz+=(b.z-this.vz)*k}}
  VEL[0]=this.vx;VEL[1]=this.vz;this.accel(VEL,w[0],w[1],dt);this.vx=VEL[0];this.vz=VEL[1];this.brake();const ft=this.spinning!==undefined?null:this.faceTarget(w[0]||this.vx,w[1]||this.vz);if(ft!==null){const e=wrap(ft-this.yaw),s=this.speed,mx=(this.it.stance==2?11:lerp(13,7.5,sat(s/6)))*dt;const o=this.yaw;this.yaw=wrap(this.yaw+clamp(e*(1-Math.exp(-dt*(this.it.face!==null?13:11))),-mx,mx));this.wy=wrap(this.yaw-o)/Math.max(dt,1e-4)}
  // prediction for motion matching, in local skeleton space
  let px=0,pz=0,vx=this.vx,vz=this.vz,yw=this.yaw;const T=this.traj,c=Math.cos(this.yaw),s=Math.sin(this.yaw),k=1/this.sc;for(let i=0;i<6;i++){VEL[0]=vx;VEL[1]=vz;this.accel(VEL,w[0],w[1],.1);vx=VEL[0];vz=VEL[1];px+=vx*.1;pz+=vz*.1;const f=this.spinning!==undefined?this.yaw:this.faceTarget(w[0]||vx,w[1]||vz);yw+=wrap(f-yw)*(1-Math.exp(-.1*10));if(i%2){const n=(i-1)/2|0;T[n*2]=(c*px-s*pz)*k;T[n*2+1]=(s*px+c*pz)*k;const a=yw-this.yaw;T[6+n*2]=Math.sin(a);T[7+n*2]=Math.cos(a)}}
  this.x+=this.vx*dt;this.z+=this.vz*dt;this.bump=Math.max(0,this.bump-dt);this.stun=Math.max(0,this.stun-dt);this.stumble=Math.max(0,this.stumble-dt)}
 // ---------------------------------------------------------------- actions
 get down(){return this.act?.type=='down'} // derived: a whistle, a reset or a shove can end the fall at any time
 clear(){this.act=null;this.pelFix=0;this.an.release();this.spinning=undefined;this.y=0}
 setAct(a){this.act=a;a.t=0;a.hg=this.arm.map(o=>({w:o.w,r:o.w>.2&&o.p?[0,1,2].map(i=>o.p[i]-this.bal[i]):null,q:o.q?o.q.slice():null,pole:o.lp?.slice()}));this.burst=null;this.spinning=undefined;this.dr.mv=null}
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
  // one jumper capture for everyone: the other takes barely leave the floor, so the ball went as the shoes did
  const E=this.M.ev,p=this.p,n=o.ft?'freethrow':p.pos=='C'&&p.r.thr<60?'setshot':'jumper',e=E[n];const lead=o.ft?1.15:o.quick?.50:.60,rate=o.ft?1:lerp(1.02,1.22,sat((this.r.thr+this.r.iq-110)/80));const rel=e.rel-.035,start=Math.max(0,rel-lead),off=(e.air[0]-start)/rate;
  // out of the triple threat the knees are already bent: gather from the stance, so the hips do not bob up first
  const at=this.set3&&n=='jumper'?STANCE:start;
  this.setAct({type:'shot',kind:o.kind||'jump',clip:n,rel,start,rate,tR:Math.min(lead,rel)/rate,off,down:(e.air[1]+.08-start)/rate,done:false,held:true,want:null,dx:o.dx||0,dz:o.dz||0,from:this.bal.slice(),human:!!o.human,ft:!!o.ft,hold:o.hold||0});this.an.play(n,{mir:p.lefty,at,rate:(e.air[0]-at)/off,hl:.075});this.dr.live=false;this.shotHand=this.p.lefty?0:1;this.M.onGather(this,'shot')}
 // same start as a real jumper, but the shoes never leave the floor
 fake(){if(this.act)return;const J=this.M.ev.jumper,at=J.rel-.56;this.setAct({type:'fake',T:.50,tR:.55,from:this.bal.slice()});this.shotHand=this.p.lefty?0:1;this.an.play('jumper',{mir:this.p.lefty,at,rate:(J.air[0]-.035-at)/.23,hl:.07,end:J.air[0]-.035});if(this.dr.live)this.dr.dead=true;this.dr.live=false;this.M.onFake(this)}
 // glide path to a release point beside the rim
 layup(o={}){const s=this.side,hx=s*HX,dx=hx-this.x,dz=-this.z,d=Math.hypot(dx,dz)||1,u=[dx/d,dz/d],E=this.M.ev.layup,rel=E.rel-.02;const v=Math.max(this.speed,3.4);const right=(-u[1]*this.z*0+(this.z*s))>0; // which side of the rim (attacker's right = +z when attacking +x)
  let hand=o.hand!==undefined?o.hand:(Math.abs(this.z)<.35?1-(this.hand?0:1):(right?1:0));const T=clamp((d-.75)/Math.max(v,4.3),.40,.92),off=.42*(hand?1:-1)*s;const px=hx-u[0]*(.62+.10*this.sc),pz=-u[1]*(.62)+(Math.abs(this.z)<.5?off*.8:u[1]*0+Math.sign(this.z)*.10);
  const rate=1.06,st=Math.max(.05,rel-T*rate);this.setAct({type:'layup',kind:o.kind||'layup',T,p0:[this.x,this.z],v0:[this.vx,this.vz],p1:[px,pz],v1:[u[0]*2.5+(px-hx)*0,u[1]*2.5],euro:o.euro||0,rel,rate,done:false,from:this.bal.slice(),hand,yaw:Math.atan2(u[0],u[1]),up:.10+.26*this.r.vrt/99,human:!!o.human,want:null,floater:o.kind=='floater',relU:1,err:o.err||0});
  this.an.play('layup',{mir:hand==0,at:st,rate:(rel-st)/T,hl:.08});this.dr.live=false;this.shotHand=hand;this.M.onGather(this,'layup')}
 dunk(o={}){const s=this.side,hx=s*HX,dx=hx-this.x,dz=-this.z,d=Math.hypot(dx,dz)||1,u=[dx/d,dz/d];let k=o.kind;const v=Math.max(this.speed,3.2);if(!k){const R=this.r.dnk,c=['one','two'];if(R>78&&v>4)c.push('windmill','cradle','one');if(R>70)c.push('reverse');k=pick(c);if(d<1.7)k=R>75&&Math.random()<.4?'one':'two'}
  const stand=d<1.75&&this.speed<2.6,tf=stand?.40:.44+.04*this.r.vrt/99,dt1=stand?Math.max(0,d-.62):clamp(1.15+v*.20,1.3,2.55),TA1=stand?.30:clamp((d-dt1)/Math.max(v,4.2),.16,.75);
  // a lob takes .68 s to arrive: from close in, gather longer and leap from nearer, or the ball turns up after the slam
  const TA=o.lob?Math.max(TA1,.34):TA1,dt0=TA>TA1&&!stand?clamp(d-Math.max(v,4.2)*TA,1,dt1):dt1;const hand=o.hand!==undefined?o.hand:(Math.abs(this.z)<.4?this.hand:(this.z*s>0?1:0));
  // where the feet must be so the ball reaches the ring
  const reach=2.33*this.sc,ys=clamp(RIM_Y+.13-reach,.18,1.10),back=.50*this.sc;const p1=[hx-u[0]*(RIM_R*.4+back),-u[1]*(RIM_R*.4+back)];const pT=[this.x+u[0]*Math.max(0,d-dt0),this.z+u[1]*Math.max(0,d-dt0)];
  this.setAct({type:'dunk',kind:k,TA,tf,p0:[this.x,this.z],v0:[this.vx,this.vz],pT,p1,vT:[u[0]*Math.max(v,3.6),u[1]*Math.max(v,3.6)],ys,u,yaw:Math.atan2(u[0],u[1]),hand,two:k=='two'||k=='reverse',from:this.bal.slice(),stage:0,hang:k=='lob'?.1:rand(.12,.42)*(ys>.35?1:.4),spin:k=='reverse'?PI:k=='360'?TAU:0,stand,lob:o.lob,human:!!o.human});
  const L_=this.M.ev.leap,c=stand?'vert':(hand?'leap':'leap');const E=stand?this.M.ev.vert:L_;this.an.play(c,{mir:!stand&&hand==0,at:Math.max(0,E.air[0]-TA),rate:Math.min(1.25,(E.air[0]-Math.max(0,E.air[0]-TA))/TA),hl:.08});this.dr.live=false;this.shotHand=hand;this.M.onGather(this,'dunk')}
 leap(kind,o={}){ // rebound / block / contest / tip jumps
  if(this.act&&this.act.type!='box')return false;const h=(o.h||(.40+.46*this.r.vrt/99))*(kind=='contest'?.55:1),v0=Math.sqrt(2*G*h),[TA,dip]=LOAD[kind];this.setAct({type:'jump',kind,TA,dip,v0,h,tf:2*v0/G,tgt:o.tgt||null,hand:o.hand??(Math.random()<.7?1:0),vx:this.vx*.75+(o.vx||0),vz:this.vz*.75+(o.vz||0),two:kind=='reb',face:o.face??null});/* the capture's own knee bend and arm swing, fitted into the load */const E=this.M.ev.vert2;this.an.play('vert2',{mir:Math.random()<.5,at:E.air[0]-.42,rate:.42/TA,hl:.05});this.sta=Math.max(.04,this.sta-.022);return true}
 pass(to,kind='chest'){if(!this.hasBall||(this.act&&!['hold','fake'].includes(this.act.type)&&!(this.act.type=='shot'&&!this.act.done)&&!(this.act.type=='layup'&&!this.act.done)))return false;const air=this.act&&(this.act.type=='shot'||this.act.type=='layup');const T=kind=='lob'||kind=='oop'?.30:.20;this.pas={to,kind,t:0,T:air?.12:T,from:this.bal.slice(),rel:false};if(!air&&this.act)this.clear();this.dr.mv=null;this.dr.live=false;return true}
 steal(){if(this.act||this.cool>0||this.stun>0||this.hasBall)return false;this.setAct({type:'steal',T:.42,hit:false,hand:Math.random()<.5?0:1});this.act.free=true;this.cool=.75;this.sta=Math.max(.04,this.sta-.018);const h=this.M.ball.holder;if(h){const dx=h.x-this.x,dz=h.z-this.z,d=Math.hypot(dx,dz)||1;this.burst={x:dx/d*2.6,z:dz/d*2.6,t:.14,k:14}}return true}
 stagger(x,z,t=.8){this.stumble=t;this.stun=Math.max(this.stun,t);const l=Math.hypot(x,z)||1;this.sx=x/l;this.sz=z/l;this.act=this.ges=null;this.an.release()}
 // ---------------------------------------------------------------- per-frame
 update(dt){const M=this.M,b=this.body,V=M.eyes;let A=this.act;
  b.far=!!V&&(V[0]-this.x)**2+(V[2]-this.z)**2>49; // over 7 m from the viewer: no jersey sway
  this.cool=Math.max(0,this.cool-dt);let mm=true;this.look=null;this.P=null;this.arm[0].on=this.arm[1].on=false;
  const run=this.speed>4.8||this.it.sprint&&this.speed>3;this.sta=clamp(this.sta+dt*(M.phase&&M.phase!='live'?.022:run?-.0125*(M.fk||1)*(1.35-this.r.sta/160):this.speed>2.5?-.0008*(M.fk||1):.0085),.03,1);this.sweat=damp(this.sweat,clamp(.12+(1-this.sta)*.55+(M.gameT||0)/2600,.1,1),6,dt);
  if(this.hasBall&&!A&&!this.pas&&!this.noDrib){const d=this.dr;this.holdT=(this.holdT||0)+dt;if(!d.live&&!d.dead&&Math.hypot(this.it.x,this.it.z)>.18&&this.holdT>.10)this.startDribble()}
  if(A&&A.steer)A.steer();if(!A||A.free)this.locomote(dt);else{this.bump=Math.max(0,this.bump-dt);this.stun=Math.max(0,this.stun-dt);this.stumble=Math.max(0,this.stumble-dt)}
  if(A){A.t+=dt;mm=!!A.free;this['do_'+A.type](A,dt);A=this.act;if(!A)mm=true}
  // coming down from a shot or jump the arms lower calmly instead of showing the capture's balance flail
  const E=A&&M.ev.layup,lower=A&&(A.type=='shot'?A.done&&!A.pend&&A.tq>.1:A.type=='layup'?A.done&&this.an.time>lerp(E.air[0],E.air[1],.5):A.type=='dunk'?A.stage==3:A.type=='jump'&&!this.hasBall&&A.t>A.TA+A.tf*.55);this.an.calm=damp(this.an.calm,lower?1:0,.08,dt);
  // a headset's far players are posed every nth frame and shown blending between; the root still moves every frame
  const n=this.stride();if(n>1&&this.n>1&&++this.beat<n){this.owed+=dt;b.x=this.x;b.y=this.y;b.z=this.z;b.yaw=this.yaw;b.tween((this.beat+1)/n);return}
  dt+=this.owed||0;this.owed=0;
  // a change of rate blends on from whatever is on screen, so neither direction freezes or jumps
  const was=this.n>1;if(n>1)this.ease=0;else if(was)this.ease=2;if(this.n&&(n>1?!was:this.ease))b.keep();
  // ---- base pose
  // triple threat: standing with a live ball, knees bent and feet set, in the jumper's own gather
  const set=this.hasBall&&!A&&!this.pas&&!this.dr.live&&this.speed<.35&&M.phase=='live'&&M.reb!==this&&this.stumble<=0;
  if(set&&(!this.set3||this.an.mode!='clip')){this.an.play('jumper',{mir:this.p.lefty,at:STANCE,rate:0,hl:.09});b.restep()}this.set3=set;
  if(mm&&!set&&this.an.mode!='mm')this.an.release();if(this.an.mode=='mm'){const hs=this.hasBall||M.dribPose===this,low=this.it.stance==2,sp=this.speed;let set=hs?'ball':low?'def':'off';this.idleT=!hs&&sp<(this.idleT>.35?.5:.25)?this.idleT+dt:0;
   const mood=this.idleT>.35&&(this.isRef?'ref':low?'guard':M.phase=='ft'||M.phase=='dead'||M.phase=='brk'||M.phase=='over'?'idle':'ready');if(mood&&!low)set='idle';
   this.an.match(dt,this.traj,set,hs?(this.hand?1:-1):0,sp/this.sc,M.lod?M.time:null,n>1,mood,mood?this.isRef?this.p.num:M.all.indexOf(this):0)}
  this.an.advance(dt);b.x=this.x;b.z=this.z;b.y=this.y;b.yaw=this.heading(dt);b.fk(this.an);
  if(this.pelFix>0){const d=(1.035-this.an.pel[1])*this.pelFix;for(let j=0;j<b.rig.n;j++)b.gp[j*3+1]+=d}
  // lean into acceleration
  const f=this.fwd,ax=(this.vx-(this.pvx??this.vx))/Math.max(dt,.004),az=(this.vz-(this.pvz??this.vz))/Math.max(dt,.004);this.pvx=this.vx;this.pvz=this.vz;const af=ax*f[0]+az*f[1],as=ax*f[1]-az*f[0];this.tilt[0]=damp(this.tilt[0],clamp(af*.009,-.10,.12)+(this.tilX||0),.10,dt);this.tilt[1]=damp(this.tilt[1],clamp(as*.010,-.14,.14)+(this.tilZ||0),.10,dt);this.tilX=this.tilZ=0;if(this.stumble>0)this.tilt[0]=damp(this.tilt[0],-.32*Math.sin(Math.min(1,this.stumble*1.6)*PI),.07,dt);
  b.tilt(this.tilt[0],this.tilt[1]);this.feel(dt);if(this.P)this.P(dt);
  this.ballLogic(dt);this.defArms(dt);this.alive(dt);this.gestures(dt);
  if(!this.look&&M.ball)this.look=this.eyesOn(dt);b.headLook(dt,this.stumble>0?null:this.gaze||this.look,this.act&&this.act.type=='emote'?.3:1);
  this.absorb(dt);const chop=this.chop(dt),still=this.speed<.35/* read once: each call of the getter can box a number */;b.plant(dt,chop<0?this.turnT>0?3:this.an.con:chop,this.y<.02&&!(this.act&&this.act.nofoot),still,still&&!this.act,chop<0?0:this.chopW,this.turnT>0);this.applyArms(dt);this.finishBall();const B=M.ball&&M.ball.p;b.ball=B&&(B[0]-this.x)**2+(B[2]-this.z)**2<2.5?b.toLocal(B):null;for(let k=0;k<2;k++)b.armRate[k]=this.hasBall||this.arm[k].c?0:20/* a hand on the ball stays on it */;b.finish(dt,true);
  if(n>1){if(!this.n)b.keep();b.key();this.beat=was?0:M.all.indexOf(this)%n;b.tween((this.beat+1)/n)}else if(this.ease){b.key();b.tween(1-.2*this.ease--)}this.n=n}
 // how many frames apart this player needs posing: match.lod (off unless a headset asks) lets an idle one past 6 m take
 // every 2nd, past 12 m every 3rd. Anything going on with them, or the ball near, keeps every frame.
 stride(){const M=this.M,V=M.eyes;if(!M.lod||!V)return 1;const d=(V[0]-this.x)**2+(V[2]-this.z)**2,s=M.ball.s,C=this.catchT;
  if(d<36||this.act||this.pas||this.ges||this.follow||this.hasBall||this.down||this.air||this.ld&&this.lt<.6||this.y>.02||this.stumble>0||M.dribPose===this||C&&Math.abs(C.t-M.time)<.5||(s.x-this.x)**2+(s.z-this.z)**2<9)return 1;return d<144?2:3}
 // move the root in world space without disturbing world-space arm targets
 // moves the body. A hang keeps where it ends up, so eased hands keep their world spot; the dunk's lift to the ball is redone
 // every frame, so they ride along (keeping their spot piled up into a third of a metre of lag)
 shift(d,stays=true){const b=this.body;this.x+=d[0];this.y+=d[1];this.z+=d[2];b.x=this.x;b.y=this.y;b.z=this.z;const l=b.dirLocal(d).map(v=>v/this.sc);for(const a of this.arm){if(stays&&a.held)for(let i=0;i<3;i++)a.ac[i]-=l[i];if(a.on&&a.c)a.c=sub3(a.c,l);if(stays&&a.p)a.p=sub3(a.p,l);if(a.on&&a.tp)a.tp=sub3(a.tp,l)}return l}
 pull(hs,w,A){const b=this.body;let m=[0,0,0],best=0;for(const h of hs){const S=b.rig.side[h],a=this.arm[h],p=b.pos(S.arm),t=sub3(a.tp,p),d=len3(t),mx=(S.la+S.lb)*.985+.055,o=d-mx;if(o>best){best=o;m=t.map(v=>v/d*o*w*this.sc)}}if(best>0){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),l=this.shift([c*m[0]+s*m[2],m[1],-s*m[0]+c*m[2]],!A);if(A&&A.ballc)A.ballc=sub3(A.ballc,l)}}
 // smooth arm targets
 reach(k,p,q,pole,w=1,hl=.028,wh=.05,c=null){const a=this.arm[k];a.on=true;a.c=c;a.tp=p;a.tq=q;a.pole=pole;a.tw=w;a.hl=hl;a.wh=wh}
 applyArms(dt){const b=this.body;for(let k=0;k<2;k++){const a=this.arm[k];if(a.on){if(a.w<.03){const S=b.rig.side[k];a.p=b.pos(S.hand);a.q=null;a.held=false;a.hv=false}else if(!a.was)/* asked again after a rest: from where the hand is, not from where it was last sent */for(let i=0;i<3;i++)a.p[i]=a.d[i];/* a hand on the ball is carried with it, so only its place on the ball is eased and it cannot trail */const c=a.c,o=a.ac;if(c){const x=c[0]-o[0],y=c[1]-o[1],z=c[2]-o[2];if(a.held&&x*x+y*y+z*z<.03){a.p[0]+=x;a.p[1]+=y;a.p[2]+=z}o[0]=c[0];o[1]=c[1];o[2]=c[2]}a.held=!!c;const f=1-Math.pow(2,-dt/Math.max(a.hl,1e-4));for(let i=0;i<3;i++)a.p[i]+=(a.tp[i]-a.p[i])*f;if(a.tq){if(!a.q)a.q=a.hv?Array.from(a.hq):a.tq.slice();else{let d=0;for(let i=0;i<4;i++)d+=a.q[i]*a.tq[i];const s=d<0?-1:1;let l=0;for(let i=0;i<4;i++){a.q[i]+=(a.tq[i]*s-a.q[i])*f;l+=a.q[i]**2}l=Math.sqrt(l);for(let i=0;i<4;i++)a.q[i]/=l}}else a.q=null;a.w=damp(a.w,a.tw,a.wh,dt);if(!a.lp||a.w<.05)a.lp=a.pole?.slice();else if(a.pole){const g=1-Math.pow(2,-dt/.06);for(let i=0;i<3;i++)a.lp[i]+=(a.pole[i]-a.lp[i])*g}}else{a.held=false;a.w=damp(a.w,0,.11,dt)}if(a.w>.015){this.blendArm(k,Math.min(1,a.w*1.02));const h=b.rig.side[k].hand*4;if(a.on&&a.hv&&!a.tq){/* no angle asked for any more: the wrist eases back, it does not jump */const g=b.gq,f=1-Math.pow(2,-dt/.04);let d=0,l=0;for(let i=0;i<4;i++)d+=a.hq[i]*g[h+i];const s=d<0?-1:1;for(let i=0;i<4;i++){g[h+i]=a.hq[i]+(g[h+i]*s-a.hq[i])*f;l+=g[h+i]**2}l=Math.sqrt(l);for(let i=0;i<4;i++)g[h+i]/=l}for(let i=0;i<4;i++)a.hq[i]=b.gq[h+i];a.hv=a.on}else{a.m.set(TURN);a.hv=false}b.pos(b.rig.side[k].hand,a.d);a.was=a.on}}
 // a jump's arm swing is an arc about the shoulder: back with the knees (back 0..1), through the front and up (fwd 0..1), ending on `hi`
 swingArm(k,hi,back,fwd){const b=this.body,sh=b.pos(b.rig.side[k].arm),th=2.9*fwd-.65*back*(1-fwd),e=smooth(fwd,.55,1);return[lerp(k?-.34:.34,hi[0],e),lerp(sh[1]-.57*Math.cos(th),hi[1],e),lerp(sh[2]+.57*Math.sin(th),hi[2],e)]}
 // part-way arms blend where the hand and elbow go: blending the two rotations flips the elbow when they are far apart
 blendArm(k,u){const b=this.body,a=this.arm[k],S=b.rig.side[k];let T=a.p,pole=a.lp||POLE;if(u<.999){const A=b.pos(S.arm,bA),h0=sub(b0,b.pos(S.hand,bH),A),h1=sub(b1,a.p,A),d0=unit(bD0,h0),d1=unit(bD1,h1),out=(1-dot3(d0,d1))*2*u*(1-u),l=lerp(len3(h0),len3(h1),u);/* round the shoulder, by the front: a straight line from overhead to the hip runs past it and spins the elbow */const d=unit(bD,put(bD,lerp(d0[0],d1[0],u)+(k?-.45:.45)*out,lerp(d0[1],d1[1],u),lerp(d0[2],d1[2],u)+.9*out));T=add(bT,A,d,l);pole=this.swivelPole(k,sub(bE,b.pos(S.fore,bF),A),h0,sub(bW,T,A),pole,u)}b.armIK(k,T,pole,u,a.q,1,a.m)}
 // the elbow swings from the capture's side to the action's as an angle measured from "out and down", so it never sweeps through the chest
 swivelPole(k,E,D0,D1,pole,u){const h0=unit(bU,D0),h=unit(bV,D1);pole=this.body.hint(pole,h,this.body.elbow[k]);const out=put(bOut,k?-1:1,-1,-.3),o=unit(bO,add(bO,out,h,-dot3(out,h))),o0=unit(bO0,add(bO0,out,h0,-dot3(out,h0))),a1=Math.atan2(dot3(crs(bC,o,pole),h),dot3(o,pole)),a0=Math.atan2(dot3(crs(bC,o0,E),h0),dot3(o0,E)),sure=sat(len3(add(bC,E,h0,-dot3(E,h0)))/.06),f=a1+(a0-a1)*sure*(1-u),s=crs(bC,h,o),c=Math.cos(f),n=Math.sin(f);return put(bP,o[0]*c+s[0]*n,o[1]*c+s[1]*n,o[2]*c+s[2]*n)}
 // palm on the ball surface; n points palm->ball centre
 palm(k,c,n,dir,pole,w=1,hl=.012,wh=.035,flat=1){const b=this.body,S=b.rig.side[k],N=norm3(n),r=R_BALL/this.sc,A=b.pos(S.arm),L=S.la+S.lb;let q,T;
  // a flat palm costs a few cm of reach: at full stretch the fingers go back to leading the way
  for(let i=0;i<2;i++){q=b.handQuat(k,add3(dir,N,-dot3(dir,N)*flat),N);T=b.wristAt(k,q,c,r);const over=smooth(len3(sub3(T,A))/L,.95,1.05);if(over<=0)break;flat*=1-over}
  this.reach(k,T,q,pole,w,hl,wh,this.hasBall?c:null)}
 pole(k){const s=k?-1:1;return[s*.62,-.62,-.55]}
 grip2(c,w0=1,w1=1,hl=.016,out=0){ // two-hand hold; out=1 sticks the elbows out
  const x=lerp(.75,1,out),y=lerp(-.60,-.18,out),z=lerp(-.25,.05,out);this.palm(0,c,[-.92,-.10,.24],[-.18,.62,.76],[x,y,z],w0,hl);this.palm(1,c,[.92,-.10,.24],[.18,.62,.76],[-x,y,z],w1,hl);this.body.grip(0,'ball');this.body.grip(1,'ball')}
 // ---------------------------------------------------------------- the ball in hand
 ballLogic(dt){const M=this.M,b=this.body,B=M.ball;if(!this.hasBall){this.catching(dt);return}this.catchT=null;/* caught: an alley-oop left it set, and the hands chased the ball down after the slam */const A=this.act,d=this.dr;let c=null;
  if(this.pas){this.doPass(dt);return}
  if(A&&A.calc)return;if(A&&A.ballc)c=A.ballc;else if(A&&(A.type=='shot'||A.type=='layup'||A.type=='dunk'))return;else if(d.live){c=this.dribble(dt)}else{ // holding
   const h=this.hold||(this.hold={t:0});h.t+=dt;const tight=M.pressure(this),s=this.sg,t=h.t,air=A&&A.type=='jump';let tg=this.tg,out=0,hl=.07;
   if(air){ // caught up there: secured at full stretch, then snatched to the chin with the elbows out
    const g=A.got||(A.got={t:A.t,p:this.bal.slice()});out=smooth(A.t-g.t,.06,.30);hl=.025;tg=[lerp(clamp(g.p[0],-.35,.35),0,out),lerp(clamp(g.p[1],1.9,2.34),1.43,out),lerp(clamp(g.p[2],.2,.45),.33,out)]}
   else if(M.reb===this){tg=[0,1.43,.33];out=1}/* and kept there for the outlet */
   else if(this.set3)hl=this.threat(dt,tight);/* triple threat: working it, not parked */
   else{const m=M.phase=='live'?1:4;tg=[s*(m>1?.12+.07*Math.sin(t*1.3):.18+.03*Math.sin(t*1.3)),lerp(1.12,1.05,tight)+.025*m*Math.sin(t*2.1),(m>1?.35:.31)+.015*Math.sin(t*1.7)]}/* on the shooting hip, and played with in a stoppage */
   if((air||M.reb===this)&&this.y<.03){const k=smooth(t,.45,.8);tg[0]=lerp(tg[0],s*.15,k);tg[1]=lerp(tg[1],1.12,k);tg[2]=lerp(tg[2],.35,k);out*=1-k}/* chinned through the landing, then brought down: elbows do not stay out */
   tg[1]-=b.crouch*.85;tg[2]+=b.crouch*.45;/* the ball comes down with a landing */
   const f=1-Math.pow(2,-dt/hl);c=this.bal;for(let i=0;i<3;i++)c[i]+=(tg[i]-c[i])*f;this.grip2(c,1,1,lerp(.07,.016,smooth(t,0,.3)),out)}
  this.bal=[c[0],c[1],c[2]];if(this.hasBall){const w=b.toWorld(c);B.set(w)}}
 // keep a scripted ball in front of the legs: it only ever moves forwards, so it cannot jump from one side of a shin to the other
 clearLegs(c){const b=this.body,R=BR/this.sc;for(const S of b.rig.side)for(const[i,j,r]of[[S.thigh,S.calf,.085],[S.calf,S.foot,.062]]){const a=b.pos(i),e=b.pos(j),t=sat((c[1]-a[1])/(e[1]-a[1]||-1)),q=(r+R)**2-(c[0]-lerp(a[0],e[0],t))**2-(c[1]-lerp(a[1],e[1],t))**2;if(q>0)c[2]=Math.max(c[2],lerp(a[2],e[2],t)+Math.sqrt(q))}}
 dribble(dt){const d=this.dr,M=this.M,b=this.body,sp=this.speed/this.sc,s=this.sg,tight=M.pressure(this),k=this.hand,R=BR/this.sc;let c;
  if(d.mv){d.fr=null;const m=d.mv;m.t+=dt;const u=m.t/m.T;const to=[-m.s*.33,.74,.22];
   if(m.mid){ // floor bounce between the hands
    const dn=.46,first=u<dn,q=first?u/dn:(u-dn)/(1-dn),arc=(a,w,e)=>(1-q)*(1-q)*a+2*(1-q)*q*w+q*q*e;let x,z,y;if(first){x=lerp(m.from[0],m.mid[0],q);z=lerp(m.from[2],m.mid[1],q);y=R+(Math.max(.62,m.from[1])-R)*(1-q*q)}else{if(!m.b){m.b=1;M.sfx('dribble',b.toWorld([m.mid[0],0,m.mid[1]]),.9);this.hand=1-this.hand}x=lerp(m.mid[0],to[0],q);z=lerp(m.mid[1],to[2],q);y=R+(to[1]-R)*g01(q)}
    if(m.kind=='behind'){x=first?arc(m.from[0],m.s*.52,m.mid[0]):arc(m.mid[0],-m.s*.52,to[0]);z=first?arc(m.from[2],-.25,m.mid[1]):arc(m.mid[1],-.22,to[2])} // round the hip, not through it
    c=[x,y,z];if(m.kind!='behind'&&m.kind!='btl')this.clearLegs(c);if(first&&q<.35)this.palm(k,c,[-m.s*.55,-.80,.1],[-m.s*.3,-.35,.9],this.pole(k));
    const o=m.b?this.hand:1-this.hand;const os=o?-1:1;if(u>.30)this.palm(o,u<.72?[lerp(to[0],m.mid[0],.18),.62,lerp(to[2],m.mid[1],.2)]:c,[-os*.35,-.90,.05],[os*.05,-.3,.95],this.pole(o),1,.022)}
   else if(m.kind=='spin'){const a=smooth(u,0,.95)*TAU*this.spinDir;this.yaw=wrap(this.spinning+a);const y=.92+.06*Math.sin(u*PI);c=[m.s*lerp(.26,.20,Math.sin(u*PI)),y,lerp(.24,.16,Math.sin(u*PI))];this.clearLegs(c);this.palm(k,c,[-m.s*.45,-.35,.55],[-m.s*.5,-.1,.8],this.pole(k));const o=1-k;this.palm(o,c,[m.s*.8,-.1,.2],[m.s*.3,.4,.8],this.pole(o),.75*smooth(u,.45,.8),.03)}
   else{const h=m.kind=='hesi'?.98:.86,sw=m.kind=='inout'?-m.s*.24*Math.sin(u*PI):0;c=[m.s*.33+sw,lerp(m.from[1],h,smooth(u,0,.5)),.26+.05*Math.sin(u*PI)];this.clearLegs(c);this.palm(k,c,[-m.s*.35,-.88,.1],[-m.s*.1,-.2,.95],this.pole(k));if(m.kind=='hesi')this.spineAdd=[-.10*Math.sin(u*PI),0]}
   if(u>=1){if(m.kind=='spin'){this.hand=1-this.hand;this.spinning=undefined;this.yaw=wrap(this.yaw)}d.mv=null;d.ph=.0}
   b.spine(0,.10,-m.s*.10*Math.sin(Math.min(1,u)*PI));b.grip(k,'drib');b.grip(1-k,'drib');if(this.spineAdd){b.spine(0,this.spineAdd[0],0);this.spineAdd=null}return c}
  const hz=1.78+.13*sp+.45*tight;d.hz=damp(d.hz,hz,.2,dt);const o=d.ph;let rip=1;if(d.fr){d.ft+=dt;const l=Math.hypot(d.fr[0]-s*.335,d.fr[1]-.9,d.fr[2]-.2);rip=smooth(d.ft/clamp(l/3.4,.07,.27),0,1);if(rip>=1)d.fr=null;d.ph=0}else d.ph+=dt*d.hz;if(o<.5&&d.ph>=.5)M.sfx('dribble',b.toWorld([s*.34,0,.3]),.62+.05*sp);if(d.ph>=1)d.ph-=1;
  const u=Math.abs(2*d.ph-1),top=lerp(lerp(.92,.84,sat(sp/6)),.76,tight*.8),shield=tight*.06,x=s*(.335+shield),z=.17+.045*sp-shield*1.2,y=R+(top-R)*g01(u);c=[x,y,z];if(rip<1){const f=d.fr;c=[lerp(f[0],x,rip)+s*.10*Math.sin(rip*PI),lerp(f[1],y,rip),lerp(f[2],z,rip)+.08*Math.sin(rip*PI)]}this.clearLegs(c);
  // the hand carries the ball over the top, pushes it down, follows through and comes back up to meet it
  const ph=rip<1?0:d.ph,free=ph>.2&&ph<.78,q=(ph-.2)/.58,yh=free?R+(top-R)*(lerp(.84,.806,smooth(q,0,1))-.19*Math.sin(q*PI)):c[1],hc=[c[0],yh,c[2]-(free?.02*Math.sin(q*PI):0)];this.palm(k,hc,[-s*.12,-.98,.13],[-s*.04,wrist(ph),.94],this.pole(k),1,.022,.04,1-smooth(ph,.14,.38)*(1-smooth(ph,.60,.84)));/* flat on the leather only while touching, so the wrist still snaps */b.grip(k,'drib');b.grip(1-k,'rest');if(rip<.7)this.palm(1-k,c,[s*.92,-.10,.24],[s*.18,.62,.76],[-s*.75,-.60,-.25],1-rip/.7,.016);
  const guard=rip<1?0:Math.max(.95*(1-smooth(sp,3,4.4)),tight>.25?.62*tight:0);
  if(guard>.01)this.armBar(1-k,guard,tight,d.ph);
  else if(rip>=1){const q=b.pos(b.rig.side[1-k].hand),e=sat((q[1]-1.16)/.22);if(e>0)this.reach(1-k,[q[0]*.8-s*.10,1.16+.10*e,clamp(q[2],.10,.34)],null,[-s*.9,-.35,-.25],e*.9,.05,.07)}
  const drop=tight*.07+(this.speed<1?.03:0);if(drop>0)b.spine(0,drop*1.2,0);return c}
 doPass(dt){const P=this.pas,M=this.M,b=this.body,B=M.ball;P.t+=dt;const u=P.t/P.T,to=P.to,w=b.toLocal([to.x+to.vx*.25,1.3*to.sc,to.z+to.vz*.25]);const d=norm3([w[0],P.kind=='lob'||P.kind=='oop'?1.3:P.kind=='bounce'?-.55:.05,w[2]]),d2=norm3([w[0],0,w[2]]);
  let c;const hi=P.kind=='lob'||P.kind=='oop',st=hi?[0,1.72,.37]:[d2[0]*.10,1.24,.24+Math.max(0,d2[2])*.04],en=hi?[d2[0]*.30,2.15,.20+Math.max(0,d2[2])*.25]:[d2[0]*.52,P.kind=='bounce'?1.02:1.30,.12+Math.max(-.05,d2[2])*.50];
  const hl=lerp(.07,.024,smooth(u,0,.6));if(u<.5){const q=smooth(u,0,.5);c=[0,1,2].map(i=>lerp(P.from[i],st[i],q))}else{const q=sat((u-.5)/.5);c=[0,1,2].map(i=>lerp(st[i],en[i],q*q))}
  const ty=Math.atan2(to.x-this.x,to.z-this.z);if(!this.act)b.spine(clamp(wrap(ty-this.yaw),-.9,.9)*.7*smooth(u,0,.5),.06,0);this.look=[to.x,1.7,to.z];const f=d2;this.palm(0,c,norm3([-.8+f[0]*.4,-.05,.25+f[2]*.3]),[f[0]*.4-.1,.55,.6],[.8,-.3,-.2],1,hl);this.palm(1,c,norm3([.8+f[0]*.4,-.05,.25+f[2]*.3]),[f[0]*.4+.1,.55,.6],[-.8,-.3,-.2],1,hl);b.grip(0,'ball');b.grip(1,'ball');this.bal=c;B.set(b.toWorld(c));
  if(u>=1){this.pas=null;this.follow={t:.55,p:c.slice(),d:d2};this.dr.live=false;M.releasePass(this,P)}}
 catching(dt){const M=this.M,b=this.body,B=M.ball;if(this.follow){const F=this.follow;F.t-=dt;const low=smooth(F.t,.34,.12);/* hands come down in front, not out through the side */for(const k of[0,1])this.reach(k,[F.p[0]+(k?-.13:.13)+F.d[0]*.06,lerp(F.p[1]+.02,Math.min(F.p[1],1.15),low),lerp(F.p[2]+.04,.3,low)],b.handQuat(k,[F.d[0]+(k?.2:-.2),-.05,Math.max(.2,F.d[2])],[k?.3:-.3,-.95,.1]),this.pole(k),sat(F.t*8),.03);b.grip(0,'splay');b.grip(1,'splay');if(F.t<=0)this.follow=null}
  const C=this.catchT;if(C&&!B.holder&&this.act?.type!='dunk'/* a lob finisher reaches up from the flight itself, not forward from the floor */){const eta=C.t-M.time;const bp=b.toLocal(B.p),D=len3(sub3(bp,[0,1.3,.1]));this.look=B.p;if(eta<.38&&bp[2]>-.6){const w=smooth(eta,.38,.12),c=eta>.10?[clamp(bp[0]*.5,-.45,.45),clamp(bp[1],.75,2.35),clamp(bp[2]*.4,.22,.52)]:[clamp(bp[0],-.7,.7),clamp(bp[1],.5,2.5),clamp(bp[2],.05,.62)];this.palm(0,c,[-.75,.05,.45],[-.1,.7,.55],[.8,-.4,-.2],w,.03);this.palm(1,c,[.75,.05,.45],[.1,.7,.55],[-.8,-.4,-.2],w,.03);b.grip(0,'splay');b.grip(1,'splay')}}}
 defArms(dt){const M=this.M,b=this.body;if(this.act||this.hasBall){this.low=null;this.closed=false;return}
  if(this.low){this.lower(dt);return}
  if(this.chopT>0){this.closeHands();return}
  if(this.closed){this.closed=false;this.low={t:0,def:true,from:this.arm.map(a=>a.p.slice())};this.lower(dt);return}
  if(this.scr){for(const k of[0,1]){const s=k?-1:1,a=this.aim[k];a[0]=-s*.07;a[1]=1.16+(k?.05:0);a[2]=.25;this.reach(k,this.hipped(a),b.handQuat(k,[-s*.9,.25,.1],[0,.1,-1]),[s*.8,-.45,.1],1,.05,.08);b.grip(k,'fist')}return}if(this.hup>0){this.hup-=dt;const w=sat(this.hup*6);const t=M.ball.holder&&M.ball.holder.team!=this.team?M.ball.holder:null;if(t){const x=b.toLocal([t.x,0,t.z])[0];if(!(this.hup<.3)&&(this.hupK===undefined||Math.abs(x)>.2))this.hupK=x>0?0:1}const k=this.hupK??1,s=k?-1:1;this.reach(k,[s*.20,2.18,.34],b.handQuat(k,[0,.98,.1],[0,.1,1]),[s*.6,-.2,.3],w,.05,.07);this.reach(1-k,[-s*.52,1.36,.34],b.handQuat(1-k,[-s*.4,.5,.6],[0,.2,1]),[-s*.7,-.6,-.2],w*.85,.05,.08);b.grip(k,'splay');b.grip(1-k,'splay')}
  else if(this.it.stance==2)this.guard(dt);else{const g=this.speed>3?'run':'rest';b.grip(0,g);b.grip(1,g);this.easy(dt)}}
 // ---------------------------------------------------------------- action drivers
 herm(A,p0,v0,p1,v1,u,T){const u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=-2*u3+3*u2,h3=u3-u2;return[0,1].map(i=>h0*p0[i]+h1*T*v0[i]+h2*p1[i]+h3*T*v1[i])}
 to(x,z,dt){const vx=(x-this.x)/Math.max(dt,1e-4),vz=(z-this.z)/Math.max(dt,1e-4);this.vx=vx;this.vz=vz;this.x=x;this.z=z}
 handsBall(k,mix){const b=this.body,pr=b.palmLocal(k,R_BALL/this.sc*1.02),pl=b.palmLocal(1-k,R_BALL/this.sc*1.02);return[0,1,2].map(i=>lerp((pr[i]+pl[i])/2,pr[i],mix))}
 do_shot(A,dt){const M=this.M,s=this.side,hx=s*HX,k=this.shotHand,b=this.body;const ty=Math.atan2(hx-this.x,-this.z);this.yaw=wrap(this.yaw+clamp(wrap(ty+(k?.10:-.10)-this.yaw),-15*dt,15*dt));this.look=[hx,RIM_Y,0];
  // a drifting shot goes with the jump: nothing travels while the feet are still down, and the landing stops it
  const dr=A.kind=='fade'?1:A.dx||A.dz?.8:0,air=A.t>A.tR-.30,up=A.t>A.off&&A.t<A.down,go=up?1.6*dr:0,fr=dr?(up?14:9):air?1.4:6.5;this.vx=damp(this.vx,A.dx*go,1/fr,dt);this.vz=damp(this.vz,A.dz*go,1/fr,dt);if(A.t>=A.off)this.an.rate=A.rate;if(A.ft){this.vx=this.vz=0}this.x+=this.vx*dt;this.z+=this.vz*dt;
  if(A.kind=='fade'){const f=this.fwd;this.tilX=-(A.dx*-f[0]+A.dz*-f[1])*.24*smooth(A.t,A.off-.15,A.off+.1)*(1-smooth(A.t,A.down,A.down+.2));this.tilZ=0}
  this.pelU=0;const u=A.t/A.tR;A.nofoot=false;
  // release: human by button, AI by plan
  if(!A.done){const e=A.t-A.tR;if(A.want===null){if(A.human?e>.15:e>=(A.err||0))A.want=A.t}if(A.want!==null&&e>=-.115&&A.t>=A.want-1e-6){A.done=true;this.relErr=A.human?A.want-A.tR:(A.err||0);A.pend=true;A.tq=0}}
  if(!A.done||A.pend){A.calc=()=>this.shotBall(A,k,Math.min(u,1.05))}
  if(A.done&&!A.pend){A.tq+=dt;this.P=()=>{const n=b.pos(b.rig.ix.neck_01),s=k?-1:1,o=-s;this.reach(k,[n[0]+s*.12,n[1]+.60,n[2]+.36],b.handQuat(k,[-s*.05,-.42,.90],[0,-.90,-.42]),[s*.35,-.5,.75],1,.022,.05);this.reach(1-k,[n[0]+o*.27,n[1]+lerp(.34,.20,smooth(A.tq,0,.4)),n[2]+.26],b.handQuat(1-k,[-o*.15,.92,.30],[-o*.9,0,.2]),[o*.35,-1,.2],.95,.05,.05)}}
  if(A.done&&!A.pend){b.grip(k,'follow');b.grip(1-k,'flat')}else{b.grip(k,'ball');b.grip(1-k,'ball')}
  if(A.t*A.rate+A.start>M.ev[A.clip].air[1]+(A.ft?.9:.26)&&A.done){this.vx*=.5;this.vz*=.5;this.clear();this.low={t:0,from:this.arm.map(a=>a.p.slice())}}else if(A.t>A.tR+1.7)this.clear()}
 // ball path and hand orientation of a jump shot, relative to the neck so it follows the captured crouch and lift
 shotBall(A,k,u){const b=this.body,s=k?-1:1,n=b.pos(b.rig.ix.neck_01),F=this.form||(this.form=(()=>{const q=((this.p.look.seed||1)%997)/997,r=((this.p.look.seed||1)%613)/613;return{y:(q-.5)*.10,z:(r-.5)*.07,x:(q*r-.25)*.06}})());
  const c=track([[0,.10,-.70,.30],[.26,.07,-.66,.33],[.52,.09,-.26,.33+F.z],[.76,.10+F.x,.27+F.y,.215+F.z],[.88,.105+F.x,.46+F.y*.5,.235+F.z*.6],[1,.10,.695,.345]],u,[0,0,0]);const bl=smooth(A.t,0,A.tR*.34),t=[n[0]*.6+c[0]*s,n[1]+c[1],n[2]+c[2]];
  const N=track([[0,-.85,-.05,.30],[.30,-.70,.05,.55],[.52,-.35,.45,.82],[.76,-.05,.86,.50],[.90,0,.72,.68],[1,0,.42,.90]],u,[0,0,0]),D=track([[0,-.15,.45,.80],[.30,-.1,.75,.65],[.52,-.05,1,.05],[.76,0,.62,-.78],[.90,0,.90,-.42],[1,0,1,.05]],u,[0,0,0]);
  A.hn=[N[0]*s,N[1],N[2]];A.hd=[D[0]*s,D[1],D[2]];A.gw=1-smooth(u,.90,1);return[0,1,2].map(i=>lerp(A.from[i],t[i],bl))}
 do_fake(A,dt){const ty=Math.atan2(this.side*HX-this.x,-this.z);this.yaw=wrap(this.yaw+clamp(wrap(ty-this.yaw),-12*dt,12*dt));this.vx=damp(this.vx,0,.06,dt);this.vz=damp(this.vz,0,.06,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;this.look=[this.side*HX,RIM_Y,0];const dn=smooth(A.t,.28,.48),u=.70*smooth(A.t,.02,.26)*(1-dn)+.24*dn,k=this.shotHand;if(A.t>.27)this.an.rate=-.95;A.calc=()=>this.shotBall(A,k,u);this.body.grip(k,'ball');this.body.grip(1-k,'ball');if(A.t>A.T){this.hold=null;this.clear()}}
 do_layup(A,dt){const M=this.M,u=Math.min(1,A.t/A.T),k=A.hand,b=this.body,s=this.side;this.look=A.done?M.ball.p:[s*HX,RIM_Y+.3,0];
  if(u<1){const p=this.herm(A,A.p0,A.v0,A.p1,A.v1,u,A.T);if(A.euro){const n=[-A.v1[1],A.v1[0]],l=Math.hypot(...n)||1,w=Math.sin(u*TAU)*.42*A.euro*(1-u*.4);p[0]+=n[0]/l*w;p[1]+=n[1]/l*w}this.to(p[0],p[1],dt)}else{this.vx=damp(this.vx,0,.35,dt);this.vz=damp(this.vz,0,.35,dt);this.x+=this.vx*dt;this.z+=this.vz*dt}
  this.yaw=wrap(this.yaw+clamp(wrap(A.yaw-this.yaw),-10*dt,10*dt));const E=M.ev.layup,ct=this.an.time,af=sat((ct-E.air[0])/(E.air[1]-E.air[0]));this.y=A.up*4*af*(1-af);A.nofoot=this.y>.01;
  if(!A.done&&u>=A.relU){A.done=true;A.pend=true;this.relErr=A.want===null?(A.human?.06:(A.err||0)):A.want-A.T}
  if(!A.done||A.pend){const bl=smooth(A.t,0,.15);A.calc=()=>{const h=this.handsBall(k,smooth(u,.45,.78));return[0,1,2].map(i=>lerp(A.from[i],h[i],bl))}}b.grip(k,A.done?'follow':'ball');b.grip(1-k,A.done?'rest':'ball');if(ct>E.air[1]+.16)this.clear()}
 // the legs of a dunk in flight: drive knee up and the other trailing bent, or both tucked off two feet. A running capture's
 // split held in the air reads as a hurdler.
 dunkLegs(A,f,w){if(w<.001)return;const b=this.body,late=smooth(f,.6,1);if(A.stand){for(const k of[0,1])b.leg(k,.45-.2*late,-.8-.1*late,w)}else{b.leg(A.hand,1.05-.4*late,-.55,w);b.leg(1-A.hand,-.15,-.85-.2*late,w)}}
 do_dunk(A,dt){const M=this.M,b=this.body,s=this.side,hx=s*HX,k=A.hand,sg=k?-1:1;this.look=[hx,RIM_Y,0];const tk=DUNKS[A.kind]||DUNKS.one;
  if(A.stage==0&&A.t<A.TA){const u=A.t/A.TA,p=this.herm(A,A.p0,A.v0,A.pT,A.vT,u,A.TA);this.to(p[0],p[1],dt);this.yaw=wrap(this.yaw+clamp(wrap(A.yaw-this.yaw),-11*dt,11*dt));this.pelFix=0;if(!A.lob){const c=[tk[0][1]*sg,tk[0][2],tk[0][3]],q=smooth(u,0,.8);A.ballc=[0,1,2].map(i=>lerp(A.from[i],c[i],q));this.P=()=>this.gripAuto(A.ballc,k)}else{A.ballc=null;this.P=()=>{const w=smooth(u,.25,.7);/* a lob finisher's arms swing back into the take-off */for(const h of[0,1])this.reach(h,this.swingArm(h,[0,0,0],w,0),null,[h?-.55:.55,-.4,-.5],w,.05,.04)}}}
  else if(A.stage<=1){if(A.stage==0){A.stage=1;const E=M.ev[A.stand?'vert':'leap'];A.c0=this.an.time;this.an.rate=(E.air[1]-A.c0)*(A.stand?.55:.60)/A.tf;M.onTakeoff(this)}
   const f=sat((A.t-A.TA)/A.tf),t0=A.pT,m=f*(1.08-.08*f);this.to(lerp(t0[0],A.p1[0],m),lerp(t0[1],A.p1[1],m),dt);this.y=A.ys*(1-Math.pow(1-f,1.75));this.pelFix=damp(this.pelFix,1,.05,dt);A.nofoot=true;const sp=A.spin*smooth(f,.12,.92)*sg;this.yaw=wrap(A.yaw+sp);
   const own=this.hasBall;A.ballc=own?[0,2,0]:null;this.P=()=>{this.dunkLegs(A,f,smooth(f,0,.14));const near=smooth(f,.80,1);b.spine(0,-.22*Math.sin(f*PI)+.18*near,0);if(own){const r=b.toLocal([hx-A.u[0]*.03,RIM_Y+.135,-A.u[1]*.03]);A.ballc=track([...tk.map(p=>[p[0],p[1]*sg,p[2],p[3]]),[1,r[0],r[1],r[2]]],f,[0,0,0]);if(A.lob){/* from where it was caught into the slam, not a jump */A.got??={t:A.t,p:this.bal.slice()};const q=smooth(A.t-A.got.t,0,.14);for(let i=0;i<3;i++)A.ballc[i]=lerp(A.got.p[i],A.ballc[i],q)}if(!A.two)this.inReach(A.ballc,k,smooth(f,.45,.7));this.gripAuto(A.ballc,k,A.two,near);if(f>.45)this.pull(A.two?[0,1]:[k],smooth(f,.45,.9),A)}else if(A.lob){const bp=b.toLocal(M.ball.p),fwd=smooth(f,0,.4);for(const h of[0,1]){const q=h?-1:1;this.reach(h,this.swingArm(h,[clamp(bp[0],-.4,.4)+q*.13,clamp(bp[1],1.7,2.36),clamp(bp[2],.05,.5)],1,fwd),fwd>.4?b.handQuat(h,[0,.9,.3],[-q*.4,.1,.8]):null,[q*.55,-.4,lerp(-.5,.2,fwd)],1,.035);b.grip(h,'splay')}}};
   if(f>=1){A.stage=2;A.t2=0;A.fin=true}}
  else if(A.stage==2){A.t2+=dt;const hg=A.hang,sw=Math.sin(A.t2*7)*.10*Math.exp(-A.t2*2);if(A.fin){A.fin=false;A.ballc=null;M.onDunk(this,A)}this.pelFix=1;A.nofoot=true;this.vx=this.vz=0;this.tilX=-.10-sw*1.6;
   const legs=1-smooth(A.after=(A.after||0)+dt,.05,.35);this.P=()=>{this.dunkLegs(A,1,legs);const hs=A.two?[0,1]:[k],n=[-A.u[1],A.u[0]];b.spine(0,-.10,0);
    // hang: put the shoulders one arm length under the grip, swinging about the hands
    const S0=b.rig.side[k],al=(S0.la+S0.lb)*.965*this.sc,g=[hx-A.u[0]*(RIM_R+.02),RIM_Y-.02,-A.u[1]*(RIM_R+.02)],lean=.26+sw*2.2,dn=norm3([-A.u[0]*lean,-1,-A.u[1]*lean]);let sh=[0,0,0];for(const h of hs){const q=b.wpos(b.rig.side[h].arm);sh=add3(sh,q,1/hs.length)}
    const e=1-Math.pow(2,-dt/.045),mv=[0,1,2].map(i=>(g[i]+dn[i]*(al+.06)-sh[i])*e);this.shift(mv);
    for(const h of hs){const sd=h?-1:1,lat=(A.two?.13:.03)*sd*(A.spin==PI?-1:1),r=b.toLocal([hx-A.u[0]*(RIM_R+.012)-n[0]*lat,RIM_Y+.02,-A.u[1]*(RIM_R+.012)-n[1]*lat]);this.reach(h,[r[0],r[1]-.045,r[2]-.085],b.handQuat(h,[0,.45,.90],[0,-.90,.42]),[sd*.6,-.7,-.2],1,.014,.02);b.grip(h,'rim')}this.pull(hs,1,null);
    if(!A.two){const o=1-k,q=o?-1:1;this.reach(o,[q*.52,1.40,.10],null,[q*.6,-.5,-.3],.6,.07,.1)}};
   if(!A.hp){A.hp=1;this.an.play('vert',{at:M.ev.vert.air[0]+.16,rate:0,hl:.17,mir:k==0})}if(A.t2>hg){A.stage=3;A.t3=0;A.vy=0;this.an.play('vert',{at:M.ev.vert.air[1]-.10,rate:0,hl:.14})}}
  else{A.t3+=dt;const legs=1-smooth(A.after=(A.after||0)+dt,.05,.35),under=smooth(A.after,.02,.22)*(1-smooth(A.t4||0,0,.18));this.P=()=>{this.dunkLegs(A,1,legs);if(under>0)for(const h of[0,1])b.leg(h,.16,-.2,under)};/* feet come back under the body before the floor */A.vy-=G*dt;this.y=Math.max(0,this.y+A.vy*dt);const back=A.land?0:.5;/* drifts off the rim, then stops where it landed */this.vx=damp(this.vx,-A.u[0]*back,.1,dt);this.vz=damp(this.vz,-A.u[1]*back,.1,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;A.nofoot=this.y>.02;if(this.y<=0){if(!A.land){A.land=1;this.an.play('vert',{at:M.ev.vert.air[1]+.10/* where the capture itself touches */,rate:1,hl:.08});this.an.px[1]=this.an.pv[1]=this.pelFix=0;/* the pin held the hips at standing height: blending from the airborne pelvis lifted the feet off the floor again */M.sfx('land',[this.x,0,this.z],.9)}A.t4=(A.t4||0)+dt;if(A.t4>.34){this.idleT=1;/* landed and standing: search standing frames, not a stride to stop in */this.clear()}}}}
 // the legs take a landing: hips give in proportion to the drop and come back up, the planted feet bending ankles and knees
 absorb(dt){const b=this.body,[L,R]=b.rig.side,down=this.down||this.act?.type=='help',up=down?0:Math.max(this.y,Math.min(b.wpos(L.ball)[1],b.wpos(R.ball)[1])-.06)/* a jump shot leaves the floor inside the capture, so ask the feet */;
  if(up>.12&&(this.act||this.air)/* not a running stride */){this.air=Math.max(this.air,up);this.lt=Math.max(this.lt,.12)}else if(this.air&&up<.03){this.ld=Math.min(.22,this.air*.36);this.lt=0;this.air=0}
  const t=this.lt+=dt,d=t<.12?Math.sin(t/.12*PI/2):t<.57?(1+Math.cos((t-.12)/.45*PI))/2:0;const A=this.act,load=A?.type=='jump'&&A.t<A.TA?A.dip*Math.sin(PI*A.t/A.TA)*smooth(A.t/A.TA,0,.45)/* eases into the dip, drives out of it */:0;this.sit=damp(this.sit||0,A?0:this.chopT>0?.12/* arrives low, under control */:this.it.stance==2?.075*sat((4.2-this.speed)/1.5):0,.14,dt);b.crouch=down?0:Math.max(load,this.sit,this.ld*d*(1-smooth(up,.02,.2)));if(b.crouch>.002)b.spine(0,b.crouch*.7,0)}
 // a windmill or cradle swings no wider than the arm is long; let go by `free` as the body goes up to the rim instead
 inReach(c,k,free){const b=this.body,S=b.rig.side[k],sh=b.pos(S.arm),d=sub3(c,sh),l=len3(d),mx=(S.la+S.lb)*.96+.06;if(l>mx){const q=lerp(mx/l,1,free);for(let i=0;i<3;i++)c[i]=sh[i]+d[i]*q}}
 gripAuto(c,k,two=false,near=0){const s=k?-1:1,b=this.body;if(two){this.palm(0,c,norm3([-.75,-.35-.4*near,.25]),[-.1,.55-.7*near,.7],[.8,-.3,-.2],1,.012);this.palm(1,c,norm3([.75,-.35-.4*near,.25]),[.1,.55-.7*near,.7],[-.8,-.3,-.2],1,.012);b.grip(0,'ball');b.grip(1,'ball')}else{
  // the palm sits between the shoulder and the ball: a fixed direction put the hand beyond a ball swinging behind the head, where no arm reaches
  const out=norm3(sub3(c,b.pos(b.rig.side[k].arm))),hi=Math.max(smooth(c[1],1.35,1.75),smooth(-c[2],-.30,-.05))/* overhead, or swung back */,mix=(lo,up,w,slam)=>norm3([0,1,2].map(i=>lerp(lerp(lo[i],out[i]+up[i]*w,hi),slam[i],near)));
  this.palm(k,c,mix([-s*.75,-.1,.35],[-s*.5,-.36,.79],.8,[-s*.05,-.62,.30+.55*near]),mix([-s*.15,.45,.8],[0,.75,.55],.4,[0,-.2,.55]),[s*.7,-.3,-.35],1,.012);b.grip(k,'ball');if(c[1]<1.45){this.palm(1-k,c,norm3([s*.8,-.1,.3]),[s*.15,.45,.8],[-s*.8,-.4,-.2],smooth(c[1],1.45,1.2)*smooth(c[2],.12,.34),.02);b.grip(1-k,'ball')}else{this.reach(1-k,[-s*.55,1.62,.18],null,[-s*.6,-.5,-.3],.55,.06,.1);b.grip(1-k,'flat')}}}
 do_jump(A,dt){const M=this.M,b=this.body;if(A.face!==null)this.yaw=wrap(this.yaw+clamp(wrap(A.face-this.yaw),-9*dt,9*dt));const t=A.t-A.TA;if(t<0){this.vx=damp(this.vx,A.vx,.08,dt);this.vz=damp(this.vz,A.vz,.08,dt)}else if(t<A.tf){if(!A.up){A.up=1;const E=M.ev.vert2;this.an.rate=(E.air[1]-this.an.time)/A.tf;this.vx=A.vx;this.vz=A.vz}this.y=Math.max(0,A.v0*t-.5*G*t*t);this.pelFix=damp(this.pelFix,1,.04,dt);A.nofoot=true}else{if(!A.dn){A.dn=1;this.an.rate=1.35;this.y=0;M.sfx('land',[this.x,0,this.z],.45);this.vx*=.4;this.vz*=.4}this.pelFix=damp(this.pelFix,0,.05,dt);if(t>A.tf+.28){const c=Math.cos(this.yaw)*this.sc,s=Math.sin(this.yaw)*this.sc;if(!A.two)for(const h of[0,1]){const d=h?.1:-.1;b.restep(h,c*d,-s*d)}this.clear();this.low=A.low||null;return}}
  this.x+=this.vx*dt;this.z+=this.vz*dt;this.look=M.ball.p;if(!this.hasBall)this.P=dt=>this.jumpPose(A,t,dt)}
 // a jump at the ball: arms back as the knees load, one swung up through the front to it and the other out for balance,
 // the knee opposite the reach driving, a swat over the top, feet opening to land and the hands coming down in front
 jumpPose(A,t,dt){const b=this.body,M=this.M,f=sat(t/A.tf),k=A.hand,down=t>A.tf*.86,air=smooth(t,-.02,.12)*(1-smooth(f,.62,.95));
  if(air>0){if(A.two)for(const h of[0,1])b.leg(h,.42,-.75,air);else{b.leg(k,-.14,-.8,air);b.leg(1-k,.62,-.42,air)}}
  const open=A.two?0:smooth(f,.55,.9);if(open>.01)for(const h of[0,1]){const a=b.pos(b.rig.side[h].foot);a[0]+=(h?-.1:.1)*open;b.legIK(h,a)}
  const swat=A.kind=='block'?smooth(f,.5,.82):0;b.spine(0,-.16*Math.sin(PI*sat(f/.6))+.26*swat*(1-smooth(f,.85,1)),0);
  if(down){this.lower(dt,A.low||={t:0,def:true,from:this.arm.map(a=>a.p.slice())});return}
  const c=A.kind=='contest',w=smooth(A.t,0,A.TA*.4),back=smooth(A.t,0,A.TA*.55),fwd=smooth(t,-A.TA*(c?1:.85),c?.13:.14);if(w<=0)return;
  const bp=b.toLocal(M.ball.p),hi=[clamp(bp[0],-.5,.5),clamp(bp[1],1.95,2.62)-.45*swat,clamp(bp[2],.05,.55)+.3*swat],up=(h,p,q)=>this.reach(h,this.swingArm(h,p,back,fwd),fwd>.4?q:null,[h?-.55:.55,-.4,lerp(-.5,.2,fwd)],w,.028,.035);
  if(A.two){for(const h of[0,1]){const s=h?-1:1;up(h,[hi[0]+s*.12,Math.min(2.36,hi[1]-.06),hi[2]-.02],b.handQuat(h,[0,.9,.35],[-s*.35,.05,.9]));b.grip(h,'splay')}return}
  const s=k?-1:1,o=1-k,out=[-s*.64,1.46,.08],a=this.swingArm(o,out,back,fwd*.6),u=smooth(t,-.05,.16);
  up(k,[clamp(hi[0]+s*.03,-.55,.55),Math.min(2.44,hi[1]),hi[2]],b.handQuat(k,[0,.95-.9*swat,.25+.7*swat],[0,-swat,1]));b.grip(k,'splay');
  this.reach(o,[lerp(a[0],out[0],u),lerp(a[1],out[1],u),lerp(a[2],out[2],u)],null,[-s*.55,-.7,-.4],.85*w,.05,.06);b.grip(o,'splay')}
 do_steal(A,dt){const M=this.M,b=this.body,u=A.t/A.T,h=M.ball.holder,w=smooth(u,0,.30)*(1-smooth(u,.62,1));this.P=()=>{const bp=b.toLocal(M.ball.p),k=bp[0]>0?0:1,s=k?-1:1;b.spine(0,.20*w,0);this.reach(k,[clamp(bp[0],-.75,.75),clamp(bp[1]-.02,.45,1.5),clamp(bp[2]-.08,.20,.82)],b.handQuat(k,[-s*.35,-.1,.9],[-s*.6,.5,.2]),[s*.6,-.5,-.4],w,.022,.03);b.grip(k,'splay')};if(!A.hit&&u>.30&&h){A.hit=true;M.trySteal(this,h)}if(u>=1&&this.act===A)this.act=null}
 do_emote(A,dt){this.vx=damp(this.vx,0,.1,dt);this.vz=damp(this.vz,0,.1,dt);this.x+=this.vx*dt;this.z+=this.vz*dt;if(A.face!==undefined)this.yaw=dampAng(this.yaw,A.face,.12,dt);if(A.t>A.T||this.an.time>=this.an.endT-.02)this.clear()}
 emote(n,T=2.2,o={}){if(this.act||this.hasBall)return;this.setAct({type:'emote',T,...o});this.an.play(n,{at:o.at||0,rate:o.rate||1,hl:.14,mir:Math.random()<.5})}
 // called by Match after ball-in-hand pose is built, to finalise shot releases
 finishBall(){const A=this.act;if(!A||!this.hasBall||!A.calc||this.pas)return;const c=A.calc(),b=this.body,k=this.shotHand??1;this.bal=c;
  for(const h of[k,1-k]){const S=b.rig.side[h],sd=h?-1:1;let w=1;if(A.type=='shot'||A.type=='fake'){if(h==k)w=this.holdOn(A,h,c,A.hn,A.hd,[sd*.30,-.55,.62*smooth(A.t/A.tR,.3,.7)-.12],w);else{w*=A.gw;if(w>.01)w=this.holdOn(A,h,c,[-sd*.96,.02,.18],[-sd*.05,.93,.30],[sd*.75,-.55,.18],w)}}
   else{if(h!=k)w*=A.type=='layup'?1-smooth(A.t/A.T,.55,.75):1;if(w>.01)w=this.holdOn(A,h,c,norm3(sub3(c,b.palmLocal(h))),this.dirOf(h),this.pole(h),w)}
   if(w>.01){const a=this.arm[h];a.p=b.pos(S.hand);b.pos(S.hand,a.d);a.q=Array.from(b.gq.subarray(S.hand*4,S.hand*4+4));a.w=w;a.lp=[sd*.4,-.6,.3]}}
  this.M.ball.set(b.toWorld(c));if(A.pend){A.pend=false;A.calc=null;this.M.releaseShot(this,A)}}
 // palm on the ball, easing over from wherever that hand was when the action began
 holdOn(A,h,c,n,dir,pole,w){const b=this.body,S=b.rig.side[h],N=norm3(n),r=R_BALL/this.sc,o=A.hg&&A.hg[h],e=smooth(A.t,0,.13);let q=b.handQuat(h,add3(dir,N,-dot3(dir,N)),N);
  let T=b.wristAt(h,q,c,r);
  if(e<1&&o?.pole)for(let i=0;i<3;i++)pole[i]=lerp(o.pole[i],pole[i],e);/* the elbow comes over with the hand */
  if(e<1){if(o&&o.r){T=T.map((v,i)=>c[i]+lerp(o.r[i],v-c[i],e));w=lerp(o.w,w,e);if(o.q){let d=0;for(let i=0;i<4;i++)d+=o.q[i]*q[i];const g=d<0?-1:1;q=[0,1,2,3].map(i=>lerp(o.q[i]*g,q[i],e));const l=Math.hypot(...q);q=q.map(v=>v/l)}}else w*=e}
  b.armIK(h,T,pole,w,q);return w}
 dirOf(h){const b=this.body,S=b.rig.side[h],q=b.gq,i=S.hand*4,[x,y,z]=S.d,a=q[i],bb=q[i+1],c=q[i+2],w=q[i+3],tx=2*(bb*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-bb*x);return[x+w*tx+bb*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-bb*tx]}
}
Object.assign(Hooper.prototype,social,stand);
