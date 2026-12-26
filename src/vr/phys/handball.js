// The ball in your hands: catch, hold, dribble, fake, pass, shoot. Reads the tracker and drives the PhysBall.
// Per frame: tracker.update, then handball.step, then whatever updates the ball (match.tick / ball.update).
import * as THREE from 'three';
import {step,G,eFloor} from '../../ball.js';
import {HX,RIM_Y,BR,isThree} from '../../court.js';
import {assistShot,assistPass,settle,solveSwish,solveBank,landing,reach,usual,HELP,SHOT_CONE,PASS_CONE} from './aim.js';
import {Calibration,defaultCal} from './calibrate.js';
import {frame,threw} from './throwlog.js';

const clamp=(x,a,b)=>x<a?a:x>b?b:x,V=()=>new THREE.Vector3(),angle=(ax,az,bx,bz)=>Math.abs(Math.atan2(ax*bz-az*bx,ax*bx+az*bz));
const SEAT=new THREE.Vector3(0,-(BR+.004),-.015); // ball centre in a palm, in the palm's frame
const GRIP={controller:[.55,.52],hand:[.2,.1]};   // [closes above, opens below]; controller peak-drop opens early on finger lift
const tA=V(),tB=V(),tC=V(),tD=V(),STILL=V(),probe={};
// the throwing scale this player calibrated, kept like every other hcvr_ setting (no storage in node or private windows)
const CAL='hcvr_throw',LEAN='hcvr_lean',saved=(key=CAL)=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}},keep=(c,key=CAL)=>{try{localStorage.setItem(key,JSON.stringify(c))}catch{}};
// downward speed at height y that brings the bounce back up to a palm at height top
const pushFor=(top,y)=>{const vf=Math.sqrt(2*G*(clamp(top-BR*.6,.3,1.6)-BR))/eFloor(6)*1.04;return Math.sqrt(Math.max(0,vf*vf-2*G*Math.max(0,y-BR)))};

// the guesses about arms, live in the headset's debug menu under Shot help; the rows read whoever is playing now
let live=null,menu=null;
function knobs(hands){live=hands;const d=hands.owner?.vr?.app?.debug;if(!d?.add||menu==d)return;menu=d;
 const row=(label,of,key,min,max,step)=>d.add({group:'Shot help',label,kind:'slider',min,max,step,get:()=>of()[key],set:v=>{of()[key]=v}}),H=()=>HELP;
 row('Reach every arm gets',H,'base',0,.06,.002);row('Share of your usual miss',H,'arm',0,1.5,.05);row('Contest takes',H,'contest',0,1,.05);
 row('Lost per metre',H,'far',0,.2,.01);row('Rating weight',H,'rating',0,4,.25);row('Your usual miss',()=>live,'miss',HELP.lo,HELP.hi,.005)}

export class HandBall{
 constructor(tracker,ball,tuning={}){Object.assign(this,{tracker,ball,tuning,state:'free',hand:1,time:0});
  this.side=0;      // hoop being attacked, +1/-1 (0: whichever the throw heads for)
  this.targets=[];  // teammates {x,y,z (chest), vx,vz}: tells a lob from a shot, and passes bend to them. Leave empty if you bend passes yourself
  this.owner=null;  // set to your own player object if the match also tracks a holder
  this.cal=saved();this.calib=null; // plain JSON from calibrate()
  this.lean=saved(LEAN)||{}; // {src,x,n}: how short (+) or long this arm still throws on that scale, learnt from every shot
  this.miss=this.cal?.miss??HELP.start; // how far off this arm's throws usually are: sizes the shot help
  this.onRelease=this.onCatch=this.onFake=null;
  this.h=[0,1].map(()=>({in:false,keys:0,pk:[0,0],lo:[0,0],closed:false,opened:false,squeezed:false,block:0,blocked:false,again:false,left:-9,swiped:0,m:{v:V(),w:V(),at:V(),speed:0,peak:0,lag:0}}));
  this.off=V();this.at=V();this.pending=null;this.main=1;this.meet=this.top=0;this.flicked=this.caught=this.crossT=this.crossIntent=-9;this.peak=0;this.lowY=9;this.lowT=0;this.armed=0;this.lastPalm=0;this.floors=0;
  this.r={kind:'',p:V(),v:V(),w:V(),hand:1,quality:{arc:0,spin:{axis:V(),hz:0,back:0},side:0,depth:0,height:0,tempo:0,speed:0,assist:0},cal:null};
  ball.on('palm',e=>{if(e.hand!=null)this.palmHit(e)});ball.on('floor',()=>{if(this.state=='dribble'&&++this.floors>((this.tuning.dribble||0)>=.35?3:1))this.end()})}
 get holding(){return this.state=='held1'||this.state=='held2'}
 get count(){return this.h[0].in+this.h[1].in}
 // where the ball sits in hand i
 pocket(i,out){const t=this.tracker.hand[i];return out.copy(SEAT).applyQuaternion(t.q).add(t.p)}

 step(dt){this.time+=dt;const b=this.ball,T=this.tracker.hand;if(live!=this)knobs(this);
  // a controller holds with the grip, the trigger or both: pressing either is a squeeze, lifting a finger releases immediately via peak-drop
  for(const i of[0,1]){const t=T[i],g=this.h[i],lim=GRIP[t.src],was=g.keys;
   if(!t.on||t.lost>0){g.opened=g.squeezed=false;continue} // a dropped frame never opens a hand
   const key=(x,bit,j)=>{if(was&bit){g.pk[j]=Math.max(g.pk[j],x);if(x>Math.max(lim[1],g.pk[j]-.2))return bit;g.pk[j]=0;g.lo[j]=x>.42?x:0;return 0}
    if(g.lo[j]){g.lo[j]=Math.min(g.lo[j],x);if(x<.42)g.lo[j]=0;else if(x>Math.max(lim[0],g.lo[j]+.16)){g.lo[j]=0;g.pk[j]=x;return bit}return 0}
    if(x>lim[0]){g.pk[j]=x;return bit}return 0};
   g.keys=t.src=='hand'?(t.curl>lim[was&1?1:0]?1:0):key(t.grip,1,0)|key(t.trig,2,1);g.closed=g.keys>0;g.opened=(was&~g.keys)>0;g.squeezed=(g.keys&~was)>0}
  // the match gave the ball to someone else, or something else threw it
  if(this.holding&&(b.grip!==this||b.holder&&b.holder!==this.owner))this.reset();
  if(this.state=='dribble'&&!b.dribbling)this.state='free';
  if(this.state!='dribble')this.meet=0; // however the dribble ended, no ball is waiting under a hand any more
  if(this.holding)this.hold(dt);else this.reach(dt);
  this.colliders();if(this.state=='dribble'){if(this.tuning.dribble)this.pump(dt);else b.drive(dt)}frame(this)}
 // how far a shot or pass may be bent, radians: the tuning's cone for this range if it has one
 cone(kind,p,side){const t=this.tuning;if(kind!='shot')return t.passCone??(t.pass||0)*PASS_CONE;if(!t.cone)return(t.shot||0)*SHOT_CONE;
  const d=Math.hypot(side*HX-p[0],p[2]);return t.cone[d<2.4?'ins':isThree(p[0],p[2],side)?'thr':Math.abs(d-4.3)<.45&&Math.abs(p[2])<.7?'ft':'mid']}
 colliders(){for(const i of[0,1]){const t=this.tracker.hand[i],c=this.ball.hands[i];c.on=t.on&&!this.h[i].in&&!(this.state=='dribble'&&this.tuning.dribble);if(!c.on)continue;
   c.x=t.p.x;c.y=t.p.y;c.z=t.p.z;c.vx=t.v.x;c.vy=t.v.y;c.vz=t.v.z;c.wx=t.w.x;c.wy=t.w.y;c.wz=t.w.z;
   c.r[0]=t.r.x;c.r[1]=t.r.y;c.r[2]=t.r.z;c.u[0]=-t.n.x;c.u[1]=-t.n.y;c.u[2]=-t.n.z;c.b[0]=-t.f.x;c.b[1]=-t.f.y;c.b[2]=-t.f.z;for(let k=0;k<5;k++)c.fingers[k].set(t.fingers[k])}}

 // ---------------------------------------------------------------- holding
 // where the hands that have it put the ball
 seat(out){return this.count==2?this.pocket(0,out).add(this.pocket(1,tB)).multiplyScalar(.5):this.pocket(this.hand,out)}
 hold(dt){const b=this.ball,s=b.s,T=this.tracker.hand,H=this.h,before=this.count;
  tB.set(0,0,-1).applyQuaternion(this.tracker.head.q);
  for(const i of[0,1]){const g=H[i];if(!g.in||!g.opened)continue;
   // the swing it would leave with: any clear upward or forward push on release counts as a throw
   const sp=tD.copy(T[i].motion(SEAT,g.m,this.back).v).sub(this.tracker.rigv).length(),fwdSp=(tD.x*tB.x+tD.z*tB.z)/(Math.hypot(tB.x,tB.z)||1);
   const assist=!!(this.tuning.shot||this.tuning.pass),going=sp>(assist?1.15:2)&&(tD.y>(assist?.5:.8)||fwdSp>(assist?1.0:1.4));
   // holding both trigger and grip: letting go of either during an upward/forward swing releases the shot immediately
   if(g.closed&&!going&&sp<1.3)continue;
   // two hands: guide hand stepping off the side detaches cleanly so the shooting hand finishes its flick;
   // the pushing/main shooting hand letting go during a swing launches even if the off hand stays shut
   const throwing=going&&(T[i].n.dot(tD)>.5*sp||assist&&i==this.main)||i==this.hand&&(this.time-this.flicked<.15||T[i].lv.lengthSq()>4&&T[i].lv.lengthSq()>2.25*T[1-i].lv.lengthSq());
   if(this.count>1&&H[1-i].closed&&!this.pending&&!throwing){if(g.closed)continue;g.in=false;g.left=this.time;this.block(i,.2);this.ball.hands[i].ghost=.001;this.hand=this.main=1-i;this.state='held1'}
   else this.trigger(i)}
  if(!this.pending){
   /* The hand that squeezes has the ball. An open one beside it is only the guide hand: it neither carries nor keeps
      it. An open hand that has it (it was handed to you) gives it to the first one that squeezes. */
   if(this.count==1){const i=this.hand,o=1-i,t=T[o],g=H[o],mine=H[i].closed;if(g.blocked&&this.time>=g.block)g.blocked=false;
    if(t.on&&!g.blocked&&(g.closed||!mine)&&tA.set(s.x,s.y,s.z).sub(t.p).length()<BR+(g.squeezed?.1:.05)&&tA.normalize().dot(t.n)>(g.squeezed?.2:.55)){
     g.in=true;if(g.closed&&!mine){H[i].in=false;this.hand=this.main=o}else this.state='held2'}}
   else{const lone=H[0].closed!=H[1].closed;
    if(lone||this.pocket(0,tA).distanceTo(this.pocket(1,tB))>.3){if(lone)this.main=H[1].closed?1:0;this.hand=this.main;H[1-this.main].in=false;this.state='held1'}}}
  if(this.state=='held2'&&!this.pending)this.hand=T[0].lv.lengthSq()>T[1].lv.lengthSq()*1.3?0:T[1].lv.lengthSq()>T[0].lv.lengthSq()*1.3?1:this.hand;
  // carry it, sliding rather than snapping when a hand joins or leaves
  this.seat(tA);if(this.count!=before)this.off.set(s.x,s.y,s.z).sub(tA);
  this.off.multiplyScalar(Math.exp(-dt*22));tA.add(this.off);
  const t=T[this.hand];tB.copy(tA).sub(t.p);tC.crossVectors(t.w,tB).add(t.v); // how fast the ball itself is moving
  s.x=tA.x;s.y=tA.y;s.z=tA.z;s.vx=tC.x;s.vy=tC.y;s.vz=tC.z;
  tC.sub(this.tracker.rigv); // from here on it is what you do: the game carrying you (stick, virtual jump) is not yours
  const speed=tC.length();this.peak=Math.max(this.peak*Math.exp(-dt*5),speed);
  if(s.y<this.lowY||this.time-this.lowT>1.2){this.lowY=s.y;this.lowT=this.time}
  this.fakes(tC.y);
  if(this.pending){const P=this.pending; // launch immediately on drops/dribbles/finished swings; only wait 1-2 frames if still blasting upward
   if(P.best<0){if(speed>1.8&&tC.y>.4&&speed>this.peak*.98)P.best=speed;else this.launch();return}
   if(speed>P.best*1.06&&this.time-P.t<.024)P.best=speed;else this.launch();return}
  if(!t.on||t.lost>0)return;
  // the reach that met the ball is not a throw: nothing leaves on its own until those hands have come to rest
  if(this.time-this.caught<.3){if(speed>1.2){this.peak=0;return}this.caught=-9}
  const closed=H[0].in&&H[0].closed||H[1].in&&H[1].closed,head=this.tracker.head;
  // open hand with dribble assist: push down or start running with the stick and it flows straight into a dribble with no buttons
  const canDrib=(this.tuning.dribble||0)>=.35&&!this.owner?.vr?.ref?.dribbled&&(!this.owner?.vr?.M||this.owner.vr.M.phase=='live');
  if(!closed&&canDrib&&s.y<head.p.y-.22&&tC.y<.35){
   const rigSp=Math.hypot(this.tracker.rigv.x,this.tracker.rigv.z);
   if(tC.y<-.55||rigSp>1.2&&this.time-this.caught>.35&&s.y<head.p.y-.28){this.startDribble(this.hand,Math.min(tC.y,-1.8));return}}
  tB.set(0,0,-1).applyQuaternion(head.q);const ahead=(tC.x*tB.x+tC.z*tB.z)/(Math.hypot(tB.x,tB.z)||1),flex=-t.w.dot(t.r);
  const shotHelp=(this.tuning.shot||0)>0,flickMin=closed?7:shotHelp?4.5:7;
  if(flex>flickMin&&speed>(closed?1.8:shotHelp?1.35:1.8)&&(tC.y>(closed?.8:shotHelp?.5:.8)||ahead>(closed?1.4:shotHelp?1.1:1.4)&&(!closed||s.y>head.p.y-.35)))this.flicked=this.time;
  const flick=this.time-this.flicked<.15,upThrow=shotHelp&&(tC.y>.35||s.y>head.p.y-.35);
  // open hand: wrist snap or upward/forward push leaves cleanly. Still gripping: only after a clear high wrist snap finishes
  if(closed?flick&&speed<this.peak*.7:flick&&speed>(shotHelp?1.3:1.8)||this.peak>(tC.y<-1?1.5:upThrow?1.55:2.2)&&speed<this.peak*.75&&ahead>-.35)this.trigger(this.hand)}
 trigger(i){if(this.pending)return;this.hand=i;this.pending={t:this.time,best:-1}}
 // up past the eyes and back down without letting go
 fakes(vy){const y=this.ball.s.y,eye=this.tracker.head.p.y;if(y>eye-.22&&vy>1)this.armed=this.time;
  else if(this.armed&&y<eye-.4&&this.time-this.armed<1){this.armed=0;this.onFake?.()}}

 // ---------------------------------------------------------------- letting go
 // people let go at the top, after the arm has stopped: with help the swing that got it there still counts
 get back(){return .14+clamp(this.time-this.caught-.14,0,.26*Math.min(1,(this.tuning.shot||0)*2.5))}
 launch(){const T=this.tracker.hand,v=tA.set(0,0,0),w=tB.set(0,0,0),at=this.at.set(0,0,0);let sum=0,late=0;const back=this.back;
  // two hands: the one doing the work counts for most
  for(const i of[0,1]){const g=this.h[i];if(!(g.in||this.time-g.left<.025)||!T[i].on||T[i].count<3)continue;const m=T[i].motion(SEAT,g.m,back),k=tD.copy(m.v).sub(this.tracker.rigv).lengthSq()**2+1e-6;v.addScaledVector(m.v,k);w.addScaledVector(m.w,k);sum+=k;
   // it left at that fastest moment, however late the fingers were: launch from there and let it fly the lag
   at.addScaledVector(m.at,k);late+=Math.min(m.lag,.08)*k}
  if(sum){v.divideScalar(sum);w.divideScalar(sum);const s=this.ball.s;s.x=at.x/sum;s.y=at.y/sum;s.z=at.z/sum;late/=sum}else v.copy(this.tracker.rigv); // hands only just seen: no throw
  this.fire(v,w,this.hand,true,late)}
 // v,wHand: what the hands did. measured=false for button throws: exact velocity and the ball's own spin, flown as planned
 fire(v,wHand,hand,measured,late=0){const b=this.ball,s=b.s,t=this.tracker.hand[hand],r=this.r,q=r.quality,p=[s.x,s.y,s.z],cal=this.cal?.src==t.src?this.cal:defaultCal(t.src); // a controller's scale means nothing to bare hands
  // the game carrying you (stick, virtual jump) is no part of your throw: you cannot feel it, so you cannot throw against it
  const carried=measured?this.tracker.rigv:STILL;v.sub(carried);
  const handV=[v.x,v.y,v.z],handW=[wHand.x,wHand.y,wHand.z],miss=this.miss; // for the throw log
  this.guard=this.guarded();
  const head=this.tracker.head,fwd=tC.set(0,0,-1).applyQuaternion(head.q),side=this.side||Math.sign(Math.abs(v.x)>.5?v.x:fwd.x)||1;
  const mate=this.mate(p,v,fwd),kind=this.classify(p,v,fwd,side,mate,cal.gain);
  // a flat push is mostly arm, a lofted one all wrist and fingers: the scale blends with arc so no boundary jumps
  const loft=clamp(.5+Math.atan2(v.y,Math.hypot(v.x,v.z)),.5,1),power=kind=='shot'||kind=='pass'||kind=='lob'?1+(cal.gain-1)*(kind=='shot'?1:loft):1;
  let u=[v.x,v.y,v.z];r.cal=null;
  if(this.calib&&kind=='shot'&&measured){const ok=this.calib.add(p,u,this.spinFor(u,wHand,t,kind),side);r.cal={ok,n:this.calib.n,need:this.calib.need,done:this.calib.done};
   if(this.calib.done){keep(this.cal=r.cal.result=this.calib.result(t.src));this.miss=this.cal.miss;keep(this.lean={src:t.src,x:0,n:0},LEAN);this.calib=null}}
  // your own body's speed carries into the ball 1:1; only the arm needs scaling
  if(measured){const o=tD.copy(head.v).sub(carried);u=[o.x+(u[0]-o.x)*power,o.y+(u[1]-o.y)*power,o.z+(u[2]-o.z)*power];
   if(kind=='dribble'||kind=='drop'){u[0]+=carried.x;u[2]+=carried.z} // but a ball you only push down or let go of travels with you
   if(kind=='shot'&&cal.yaw){const c=Math.cos(cal.yaw),n=Math.sin(cal.yaw),x=u[0];u[0]=x*c-u[2]*n;u[2]=x*n+u[2]*c}}
  const w=measured?this.spinFor(u,wHand,t,kind):[wHand.x,wHand.y,wHand.z];
  r.raw=u; // your own throw, before any help
  const helped=measured&&!this.calib&&!r.cal,weight=clamp((this.tuning.shot||0)*1.4,0,.95);
  if(helped&&weight&&kind=='shot'){const L=this.lean.src==t.src?this.lean:this.lean={src:t.src,x:0,n:0},x=settle(p,u,w,side,weight,L.x);
   if(x)u=x.v;if(x&&Math.abs(x.off)<1.3&&Math.hypot(side*HX-p[0],p[2])>2.6){L.n=Math.min(L.n+1,6);L.x=clamp(L.x+(x.off-L.x)/(L.n+.5),-.5,1.1);keep(L,LEAN)}}
  // coaching numbers describe the throw once its power is settled, before the aim gets any help
  q.arc=Math.atan2(u[1],Math.hypot(u[0],u[2]));q.speed=Math.hypot(u[0],u[1],u[2]);q.height=p[1];q.tempo=this.time-this.lowT;
  q.spin.hz=Math.hypot(w[0],w[1],w[2])/(Math.PI*2);q.spin.axis.set(w[0],w[1],w[2]).normalize();q.spin.back=(w[2]*u[0]-w[0]*u[2])/(Math.hypot(u[0],u[2])||1)/(Math.PI*2);
  q.side=q.depth=0;
  if(kind=='shot'){const L=landing(p,u,w),dx=side*HX-p[0],dz=-p[2],d=Math.hypot(dx,dz)||1;
   if(L){q.side=((L[1]-p[2])*dx-(L[0]-p[0])*dz)/d;q.depth=((L[0]-p[0])*dx+(L[1]-p[2])*dz)/d-d}else q.depth=-d}
  q.assist=0;
  if(helped){const help=kind=='shot'?this.aimShot(p,u,w,side):(kind=='pass'||kind=='lob')&&mate?assistPass(p,u,w,mate,this.cone(kind,p,side),clamp((this.tuning.pass||0)*1.4,0,.95)):null;
   if(help){u=help.v;q.assist=help.bent}}
  this.letGo();b.free(u,0,w);b.acc=late;
  this.state=kind=='dribble'?'dribble':'free';b.dribbling=this.state=='dribble';this.floors=0;this.lastPalm=this.time;this.hand=hand;
  if(this.state=='dribble')if(this.tuning.dribble&&measured)this.push(hand,v.y);else this.comeBack(t);
  if(kind!='drop')t.feel('seams',q.spin.hz/4);
  r.kind=kind;r.p.set(p[0],p[1],p[2]);r.v.set(u[0],u[1],u[2]);r.w.set(w[0],w[1],w[2]);r.hand=hand;
  b.emit('release',q.speed,.62*q.speed,hand);this.onRelease?.(r);threw(this,r,handV,handW,miss,cal,measured);return r}
 guarded(){const M=this.owner?.vr?.M;return M&&M.phase!='ft'&&M.contest?.(this.owner).c||0}
 // help sized to the shooter, their arm, the distance and how well they are guarded; and learn the arm from the throw
 aimShot(p,u,w,side){
  const help=assistShot(p,u,w,side,reach(this.cone('shot',p,side),this.tuning.shot,this.miss,Math.hypot(side*HX-p[0],p[2]),this.guard));
  if(help){this.miss=usual(this.miss,help.miss);if(this.cal){this.cal.miss=+this.miss.toFixed(3);keep(this.cal)}}
  return help}
 /* What leaves, leaves both hands: neither takes it back until it has clearly gone (well away, and a moment later) or
    that hand squeezes anew. A guide hand squeezed 28 cm off would otherwise drag the shot to itself and catch it on the
    next frame, or a fist that never opened would pick off your own layup as you run in under it. */
 block(i,secs){const g=this.h[i];g.block=this.time+secs;g.blocked=true;g.again=false}
 letGo(){const s=this.ball.s;for(const i of[0,1]){const g=this.h[i],t=this.tracker.hand[i];this.block(i,.22);
   if(g.in||tA.set(s.x,s.y,s.z).distanceTo(t.p)<BR+.2)this.ball.hands[i].ghost=.001;g.in=false}this.pending=null;this.peak=0;this.armed=0}
 reset(){for(const i of[0,1]){this.h[i].in=false;this.block(i,.3)}this.pending=null;this.state='free';this.peak=0;if(this.ball.grip===this)this.ball.grip=null}
 end(){this.state='free';this.ball.dribbling=false}

 classify(p,v,fwd,side,mate,gain=1){const speed=v.length(),flat=Math.hypot(v.x,v.z),el=Math.atan2(v.y,flat),eye=this.tracker.head.p.y,{dribble,pass,shot}=this.tuning;
  // with help any push down is a dribble, and so is just letting go of it at your waist, unless you have used yours up
  if(dribble&&(v.y<-.45&&el<-.3||speed<1.4&&flat<1.1&&v.y<.45&&p[1]<eye-.35&&!this.owner?.vr?.ref?.dribbled))return'dribble';
  if(speed<(shot||pass?1.15:1.5))return'drop';if(el<-.62)return'dribble';
  // under the rim a layup is a soft toss nearly straight up: whatever little sideways drift it has points nowhere
  const dx=side*HX-p[0],dz=-p[2],d=Math.hypot(dx,dz),under=d<1.6&&el>.8;
  // with shot assist, any deliberate upward push toward the hoop from chest height or above counts as a shot (unless staring at a teammate)
  const lookMate=!!(mate&&mate.look<.22),shotEl=shot&&!lookMate?.18:.5,shotSp=under?1.4:shot?1.35:2.5,shotCone=d<2.6?1.5:shot?.85:.55;
  if((el>shotEl||shot&&!lookMate&&v.y>.55&&el>.12)&&speed>shotSp&&d<11.5&&p[1]>eye-.6&&(under||angle(v.x,v.z,dx,dz)<shotCone)){
   // eyes on a teammate: off the ring's line it is a lob to them; in line with it, only a true shooting arc is a shot
   if(!lookMate||el>.75&&angle(fwd.x,fwd.z,dx,dz)<=mate.look+.12||this.atRing(p,v,side,gain,mate))return'shot'}
  return el>.6?'lob':speed>(pass?1.2:2.2)?'pass':'drop'}
 /* Eyes on a team mate, but the ball left from above the shoulder, straight at the ring from shooting range, and would
    come down at it: that is a flat jumper, and the ring wins. A mate standing under the rim keeps their lob. */
 atRing(p,v,side,gain,mate){const x=side*HX-p[0],z=-p[2];
  if(p[1]<this.tracker.head.p.y-.22||Math.hypot(x,z)>8.6||angle(v.x,v.z,x,z)>.22||Math.hypot(mate.x-side*HX,mate.z)<1.8)return false;
  const L=landing(p,[v.x*gain,v.y*gain,v.z*gain],[0,0,0]);return!!L&&Math.hypot(L[0]-side*HX,L[1])<1.2}
 // the teammate this throw and these eyes are meant for
 mate(p,v,fwd){let best=null,bs=1;for(const m of this.targets){const x=m.x-p[0],z=m.z-p[2],a=angle(v.x,v.z,x,z),l=angle(fwd.x,fwd.z,x,z);if(a<.7&&a+.4*l<bs){bs=a+.4*l;best=m;best.look=l}}return best}
 // backspin rolls off the fingers: more with a harder wrist snap; a hand turning off line puts side spin on
 spinFor(u,wh,t,kind){const d=Math.hypot(u[0],u[2])||1,ax=-u[2]/d,az=u[0]/d;
  if(kind=='drop'||kind=='dribble')return[wh.x*.2,wh.y*.2,wh.z*.2];
  const flex=Math.max(0,-wh.dot(t.r)),back=clamp((kind=='pass'?6:9)+.7*flex,0,26),along=wh.x*ax+wh.z*az;
  let sx=(wh.x-along*ax)*-.2,sy=wh.y*-.2,sz=(wh.z-along*az)*-.2;const m=Math.hypot(sx,sy,sz),k=m>8?8/m:1;
  return[ax*back+sx*k,sy*k,az*back+sz*k]}

 // ---------------------------------------------------------------- the ball loose
 reach(dt){const b=this.ball,s=b.s,T=this.tracker.hand,H=this.h,help=this.tuning.catch||0,headY=this.tracker.head.p.y;
  if(this.state=='dribble'&&(this.time-this.lastPalm>2.2||T.every(t=>Math.hypot(t.p.x-s.x,t.p.z-s.z)>1.9)))this.end();
  if(b.holder&&b.holder!==this.owner){this.swipe();return}
  for(const i of[0,1]){const t=T[i],g=H[i];if(!t.on)continue;this.pocket(i,tA);const d=tA.distanceTo(tB.set(s.x,s.y,s.z)),near=this.passing(t,tA,dt);
   if(g.blocked){g.again||=g.squeezed;if(this.time<g.block||!g.again&&(d<.28||this.time<g.block+.4||this.state=='dribble'))continue;g.blocked=false} // a fist that stays shut may dribble
   // squeezing while assisted-dribbling gathers the ball straight into your hand so you can shoot on the spot
   if(this.state=='dribble'&&this.tuning.dribble&&g.squeezed&&d<.85){this.catch(i);return}
   // assisted hands auto-catch passes, rebounds and loose balls from any comfortable controller angle (not arms hanging at your sides)
   const bSp=Math.hypot(s.vx-t.v.x,s.vy-t.v.y,s.vz-t.v.z),relDot=(s.vx-t.v.x)*(tA.x-s.x)+(s.vy-t.v.y)*(tA.y-s.y)+(s.vz-t.v.z)*(tA.z-s.z);
   const reach=.14+.52*(this.tuning.catchRadius??.22*help),coming=relDot>.25*d||bSp<3.5&&d<reach*1.35;
   const angleOk=help>=.4||tC.copy(tB).sub(t.p).normalize().dot(t.n)>-.45;
   const auto=help>=.25&&this.state!='dribble'&&coming&&angleOk;
   if(help&&this.tuning.dribble&&this.state=='free'&&!g.closed&&this.slapped(t,s)){this.startDribble(i,t.v.y-t.rigv.y);b.emit('palm',1,.3,i);return}
   if(!g.closed&&!auto)continue;
   if(near<reach||this.state=='dribble'&&this.meet&&i==this.hand){this.catch(i);return}
   const mag=reach+.32+.12*help;
   if(d<mag&&help){const f=1-(d-reach)/(mag-reach),k=help*f*62*dt,c=help*f*8*dt;s.vx+=(tA.x-s.x)*k-(s.vx-t.v.x)*c;s.vy+=(tA.y-s.y)*k-(s.vy-t.v.y)*c;s.vz+=(tA.z-s.z)*k-(s.vz-t.v.z)*c}}
  // two-hand front-pocket auto-catch (or two-hand gather out of a dribble), plus manual two-palm clamp
  if(T[0].on&&T[1].on&&!H[0].blocked&&!H[1].blocked){
   const raised=T[0].p.y>headY-.85||T[1].p.y>headY-.85,hDist=T[0].p.distanceTo(T[1].p);
   if(help>=.35&&raised&&hDist<.75){
    tA.copy(T[0].p).add(T[1].p).multiplyScalar(.5);const midNear=this.passing(T[0],tA,dt),rMid=.16+.16*help;
    if(this.state!='dribble'&&midNear<rMid&&Math.hypot(s.vx,s.vy,s.vz)<14+4*help){this.catch(0,1);return}
    const chestGather=(H[0].closed||H[1].closed||s.y>headY-.48&&T[0].p.y>headY-.48&&T[1].p.y>headY-.48)&&hDist<.42&&midNear<.22&&this.time>this.crossT;
    if(this.state=='dribble'&&chestGather){this.catch(0,1);return}}
   const gap=BR+.045+.05*help;
   const k=clamp(-((s.x-(T[0].p.x+T[1].p.x)/2)*s.vx+(s.y-(T[0].p.y+T[1].p.y)/2)*s.vy+(s.z-(T[0].p.z+T[1].p.z)/2)*s.vz)/(s.vx*s.vx+s.vy*s.vy+s.vz*s.vz||1),0,dt);
   tA.set(s.x+s.vx*k,s.y+s.vy*k,s.z+s.vz*k).sub(T[0].p);const a=tA.length();tB.set(s.x+s.vx*k,s.y+s.vy*k,s.z+s.vz*k).sub(T[1].p);const c=tB.length();
   if(a<gap&&c<gap&&tA.normalize().dot(T[0].n)>.6&&tB.normalize().dot(T[1].n)>.6&&tA.dot(tB)<.35&&Math.hypot(s.vx,s.vy,s.vz)<9+4*help)this.catch(0,1)}}
 // closest the ball gets to a point on this hand between now and the next frame
 passing(t,at,dt){const s=this.ball.s,x=s.x-at.x,y=s.y-at.y,z=s.z-at.z,ux=s.vx-t.v.x,uy=s.vy-t.v.y,uz=s.vz-t.v.z,k=clamp(-(x*ux+y*uy+z*uz)/(ux*ux+uy*uy+uz*uz||1),0,dt);
  return Math.hypot(x+ux*k,y+uy*k,z+uz*k)}
 catch(i,j){const b=this.ball,s=b.s,T=this.tracker.hand,speed=Math.hypot(s.vx-T[i].v.x,s.vy-T[i].v.y,s.vz-T[i].v.z);
  this.h[i].in=true;this.hand=i;if(j!=null)this.h[j].in=true;this.state=j!=null?'held2':'held1';b.grip=this;b.dribbling=false;b.air=0;this.pending=null;this.peak=this.meet=0;this.caught=this.time;this.main=j!=null?1:i;
  if(j!=null)this.pocket(i,tA).add(this.pocket(j,tB)).multiplyScalar(.5);else this.pocket(i,tA);
  this.off.set(s.x,s.y,s.z).sub(tA);this.lowY=s.y;this.lowT=this.time;
  T[i].feel('catch',speed/9);if(j!=null)T[j].feel('catch',speed/9);
  b.emit('catch',speed,.62*speed,i);this.onCatch?.({hand:i,two:j!=null,v:speed})}
 // your hand through a ball somebody else is holding
 swipe(){const b=this.ball,s=b.s;for(const i of[0,1]){const t=this.tracker.hand[i],g=this.h[i],sp=t.v.length();
   if(!t.on||this.time<g.swiped||sp<1.3||tA.set(s.x,s.y,s.z).distanceTo(t.p)>BR+.08)continue;g.swiped=this.time+.5;t.feel('strip');
   b.emit('palm',sp,.62*sp*.3,null,b.holder);}}

 // ---------------------------------------------------------------- dribbling
 palmHit(e){if(this.holding||this.state=='dribble'&&this.tuning.dribble)return;const i=e.hand,t=this.tracker.hand[i],b=this.ball,s=b.s;
  t.feel('slap',e.v/6);this.lastPalm=this.time;this.floors=0;
  if(this.h[i].closed&&!this.h[i].blocked&&!b.holder){this.catch(i);return}
  if(t.n.y<-.35&&s.y<t.p.y&&s.vy<.3&&(t.v.y<-.3||this.state=='dribble')){this.state='dribble';b.dribbling=true;this.hand=i;this.comeBack(t)}
  else if(this.state=='dribble'&&s.vy>.6)this.end()}
 // start an assisted dribble right from the hand (no button needed); notify Seat when transitioning from a held ball so ownership stays intact
 startDribble(i,up){const b=this.ball,s=b.s,wasHeld=this.holding;if(wasHeld)this.letGo();b.free([s.vx,s.vy,s.vz],0,[0,0,0]);
  this.state='dribble';b.dribbling=true;this.floors=0;this.meet=0;this.hand=i;this.lastPalm=this.time;this.push(i,up);
  if(wasHeld){const r=this.r;r.kind='dribble';r.p.set(s.x,s.y,s.z);r.v.set(s.vx,s.vy,s.vz);r.w.set(0,0,0);r.hand=i;this.onRelease?.(r)}}
 // where hand i meets a dribble: under the palm, clamped to a natural bounce height so swinging arms while running never kills the bounce
 dribbleSpot(i,out){const t=this.tracker.hand[i],ey=this.tracker.head.p.y;
  out.copy(t.n).multiplyScalar(.55).setY(out.y-1).normalize().multiplyScalar(BR+.004).add(t.p);
  if((this.tuning.dribble||0)>=.35)out.y=clamp(out.y,ey-.98,ey-.28);
  return out}
 /* With help (any tuning.dribble but 0) the ball bounces smoothly into your stride, lets you swing your arms freely while
    running, and switches hands whenever you sweep across or bring your other hand in to take the bounce. */
 pump(dt){const b=this.ball,s=b.s,T=this.tracker.hand,i=this.hand,o=1-i,t=T[i],other=T[o],up=t.v.y-t.rigv.y,oUp=other.on?other.v.y-other.rigv.y:0;
  const help=this.tuning.dribble||0,rad=.35+2.6*(this.tuning.dribbleRadius??.18*help);
  const x=t.v.x-t.rigv.x,z=t.v.z-t.rigv.z,ax=other.p.x-t.p.x,az=other.p.z-t.p.z,ad=Math.hypot(ax,az)||1;
  const inward=other.on&&t.on?(x*ax+z*az)/ad:0,hSp=Math.hypot(x,z);
  const flick=other.on&&t.on&&up<.28&&this.time>this.crossT&&inward>Math.max(.38,.5*hSp);
  // remember a downward/level inward flick even if it starts while the ball is still rising, never an upward recovery pull-back
  if(flick)this.crossIntent=this.time;
  if(this.meet){this.meet+=dt;this.top=Math.max(this.top,t.p.y);
   // other hand sweeping into the ball or pumping down seamlessly takes over the dribble
   if(other.on&&this.time>this.crossT){const dO=Math.hypot(other.p.x-s.x,other.p.z-s.z);
    if(dO<.32&&Math.abs(other.p.y-s.y)<.26&&(oUp<-.25||up>.25)){this.crossT=this.time+.55;this.crossIntent=-9;this.hand=o;this.push(o,Math.min(oUp,-1.6));return}}
   // release immediately on a sideways crossover flick or downward push instead of staying glued in meet
   if(flick||this.time>this.crossT&&this.time-this.crossIntent<.25){this.push(i,Math.min(up,-1.8));return}
   if(!t.on||up<-.38||this.meet>(up>.2?.24:.12)){this.push(i,up);return}
   this.dribbleSpot(i,tA);this.off.multiplyScalar(Math.exp(-dt*22));s.x=tA.x+this.off.x;s.y=tA.y+this.off.y;s.z=tA.z+this.off.z;s.vx=t.v.x;s.vy=t.v.y;s.vz=t.v.z;b.driven=true;return}
  b.drive(dt);if(this.state!='dribble')return;
  if(!this.floors){
   // keep horizontal travel aligned with the target hand while falling so sprinting stays glued to your stride
   if(help>=.35&&t.on){this.dribbleSpot(i,tA);const k=1-Math.exp(-dt*8);s.vx+=(t.rigv.x+(tA.x-s.x)*2.4-s.vx)*k;s.vz+=(t.rigv.z+(tA.z-s.z)*2.4-s.vz)*k}
   return}
  // bounced off the floor: if it double-bounced while sprinting, re-energize it back up to waist height instead of dropping it
  if(this.floors>1&&help>=.35&&s.vy<1.8){this.dribbleSpot(i,tA);s.vy=Math.max(s.vy,Math.sqrt(2*G*Math.max(.35,tA.y-s.y))*.95);this.floors=1}
  // on its way up: let the OTHER hand claim the bounce if you bring it over or pump it down (never stealing mid-crossover)
  let tgt=i;
  if(other.on&&this.time>this.crossT){
   this.dribbleSpot(i,tA);this.dribbleSpot(o,tB);
   const dI=Math.hypot(tA.x-s.x,tA.z-s.z),dO=Math.hypot(tB.x-s.x,tB.z-s.z);
   if(dO<.34&&dO<dI-.08||oUp<-.45&&dO<.48&&dO<dI+.08&&s.y>.4){tgt=o;this.hand=o;this.crossT=this.time+.55;this.crossIntent=-9}}
  const th=T[tgt];this.dribbleSpot(tgt,tA);
  const h=tA.y-s.y,q=s.vy*s.vy-2*G*h,left=Math.max(.03,q>0?(s.vy-Math.sqrt(q))/G:Math.max(.04,s.vy/G)),k=1-Math.exp(-dt*18);
  s.vx+=(th.rigv.x+(tA.x-s.x)/left-s.vx)*k;s.vz+=(th.rigv.z+(tA.z-s.z)/left-s.vz)*k;
  if((s.vy<.55||h<.04)&&Math.hypot(tA.x-s.x,tA.z-s.z)<rad&&s.y>.3&&(h<.85||help>=.35)){
   this.off.set(s.x,s.y,s.z).sub(tA);this.meet=1e-6;this.top=tA.y;this.lastPalm=this.time;this.crossT=Math.min(this.crossT,this.time+.03);th.feel('slap',.4)}}
 // down off hand i, moving at up (m/s, negative is down): sweep toward the other hand or pump the other hand to switch sides
 push(i,up){const s=this.ball.s,T=this.tracker.hand,t=T[i],o=T[1-i],ey=this.tracker.head.p.y;
  const topY=clamp(Math.max(this.meet?this.top:s.y,t.p.y)+.03,ey-.95,ey-.25),need=Math.max(2.2,pushFor(topY,s.y));
  const x=t.v.x-t.rigv.x,z=t.v.z-t.rigv.z,ax=o.p.x-t.p.x,az=o.p.z-t.p.z,ad=Math.hypot(ax,az)||1;
  const inward=(x*ax+z*az)/ad,hSp=Math.hypot(x,z);
  const oUp=o.on?o.v.y-o.rigv.y:0,oReady=o.on&&o.p.y<ey-.22&&oUp<-.45&&Math.hypot(o.p.x-s.x,o.p.z-s.z)<.68;
  const cross=o.on&&this.time>this.crossT&&(up<.35&&inward>Math.max(.32,.45*hSp)||this.time-this.crossIntent<.35||oReady),to=cross?o:t;
  if(cross)this.crossT=this.time+.55;
  this.crossIntent=-9;
  s.vy=-clamp(-up*1.3,need,need*1.5);const air=Math.max(0,s.y-BR)/-s.vy+.35;
  s.vx=t.rigv.x+clamp((to.p.x-s.x)/air,-3.5,3.5);s.vz=t.rigv.z+clamp((to.p.z-s.z)/air,-3.5,3.5);s.wx=s.wy=s.wz=0;
  this.hand=cross?1-i:i;this.meet=this.floors=0;this.lastPalm=this.time;t.feel('slap',clamp(-up/3,.3,1))}
 // a hand coming down on a loose ball that is right under it
 slapped(t,s){return t.v.y-t.rigv.y<-.4&&s.y<1.35&&s.vy<2.2&&t.p.y>s.y-.04&&t.p.y-s.y<BR+.2&&Math.hypot(t.p.x-s.x,t.p.z-s.z)<.28&&Math.hypot(s.vx-t.v.x,s.vz-t.v.z)<4.5}
 /* No help: the push alone, topped up by a share of the help and nudged so the bounce returns to a hand. */
 comeBack(t){const help=this.tuning.dribble||0,s=this.ball.s;if(!help||t.v.y>-.35)return;
  const need=pushFor(t.p.y,s.y);
  if(-s.vy<need)s.vy-=(need+s.vy)*help;
  for(let pass=0;pass<2;pass++){Object.assign(probe,s);let hit=false,T=0;for(let i=0;i<300;i++){step(probe,k=>{if(k=='floor')hit=true});T+=1/240;if(hit&&probe.vy<=0)break}
   if(!hit)return;
   // whichever hand the bounce is heading for: this one, or the other side of a crossover
   const sp=Math.hypot(s.vx,s.vz);let best=null,bd=.3+2.5*(this.tuning.dribbleRadius??.18*help);
   for(const h of this.tracker.hand){if(!h.on)continue;const x=h.p.x+h.v.x*T*.3,z=h.p.z+h.v.z*T*.3,
     toward=sp>.6?((h.p.x-s.x)*s.vx+(h.p.z-s.z)*s.vz)/(sp*Math.hypot(h.p.x-s.x,h.p.z-s.z)||1):0,d=Math.hypot(x-probe.x,z-probe.z)-.35*toward;if(d<bd){bd=d;best={x,z}}}
   if(!best)return;s.vx+=clamp((best.x-probe.x)/T*help*1.1,-1.6,1.6);s.vz+=clamp((best.z-probe.z)/T*help*1.1,-1.6,1.6)}}

 // ---------------------------------------------------------------- things the seat and modes do
 give(hand=1){const b=this.ball,s=b.s;this.reset();this.pocket(hand,tA);s.x=tA.x;s.y=tA.y;s.z=tA.z;s.vx=s.vy=s.vz=0;this.off.set(0,0,0);this.catch(hand)}
 drop(){if(!this.holding)return;const t=this.tracker.hand[this.hand],s=this.ball.s;this.letGo();this.ball.free([s.vx,s.vy,s.vz],0,[t.w.x*.2,t.w.y*.2,t.w.z*.2]);this.state='free'}
 // knocked loose by somebody else
 strip(v,w){const i=this.hand,was=this.holding||this.state=='dribble';this.letGo();this.ball.free(v,0,w);this.state='free';if(was)this.tracker.hand[i].feel('strip')}
 calibrate(){this.calib=new Calibration();return this.calib}
 /* Button fallback for players who cannot make the motion. 'shot' | 'pass' | 'dribble'.
    err is how badly a shot was timed (0 perfect, about ±1 a bad miss); the seat decides it. */
 button(kind,err=0){const t=this.tracker.hand[this.hand],s=this.ball.s;
  if(kind=='dribble'){if(!this.holding)return;const h=this.hand;this.letGo();this.ball.free([t.rigv.x,-pushFor(t.p.y,s.y),t.rigv.z],0,[0,0,0]);this.state='dribble';this.ball.dribbling=true;this.floors=0;this.lastPalm=this.time;this.hand=h;return}
  if(!this.holding)return;const fwd=tC.set(0,0,-1).applyQuaternion(this.tracker.head.q),p=[s.x,s.y,s.z],side=this.side||Math.sign(fwd.x)||1;let u=null;
  const dx=kind=='shot'?side*HX-p[0]:fwd.x,dz=kind=='shot'?-p[2]:fwd.z,flat=Math.hypot(dx,dz)||1,back=kind=='shot'?16:6,w=[-dz/flat*back,0,dx/flat*back];
  if(kind=='shot'){const v=[dx/flat,Math.tan(Math.min(1.4,.88+Math.atan2(RIM_Y-p[1],flat)/2)),dz/flat]; // a soft arc for this range and height
   u=solveSwish(p,v,w,side)||solveBank(p,v,w,side)||[v[0]*.6,Math.sqrt(2*G*Math.max(.3,RIM_Y+.2-p[1])),v[2]*.6]; // nothing goes in from under the ring: up at the iron
   // the timing forgives what a throw's aim would be forgiven: rating, range, a hand in the face, the slider
   err=clamp(err*Math.abs(err)*Math.min(10,.05/reach(this.cone('shot',p,side),this.tuning.shot,HELP.start,flat,this.guarded())),-1,1)}
  else{const m=this.mate(p,tA.copy(fwd),fwd);if(m)u=assistPass(p,[fwd.x*10,0,fwd.z*10],w,m,9)?.v} // none if you are looking straight up or down
  if(!u)u=[fwd.x*7,2,fwd.z*7];const k=1-Math.abs(err)*.06,c=Math.cos(err*.02),n=Math.sin(err*.02); // short either way: long would bank in
  return this.fire(tA.set((u[0]*c-u[2]*n)*k,u[1]*k,(u[0]*n+u[2]*c)*k),tB.fromArray(w),this.hand,false)}
}
