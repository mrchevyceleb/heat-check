// Scripted players through the real Tracker + HandBall + PhysBall at 72 Hz, with tracking noise and dropped frames.
//   node src/vr/phys/play-check.mjs            every motion, then make % against motion error and calibration
import * as THREE from 'three';
import {Tracker,GRIP_TO_PALM,OFFSET} from '../input/tracker.js';
import {PhysBall} from './ball.js';
import {HandBall} from './handball.js';
import {MOTIONS,SHOTS,orient,newFrame,smooth,catching,chestPass,dribble,pumpFake} from './motions.js';
import {toTuning,PRESETS} from '../meta/sliders.js';
import {HX,BR} from '../../court.js';
import {assistShot} from './aim.js';

let fails=0;const ok=(name,pass,info='')=>{if(!pass)fails++;console.log(`${pass?'PASS':'FAIL'} ${name} ${info}`)};
const TUNE={sim:toTuning(PRESETS.sim,{}),pro:toTuning(PRESETS.pro,{}),rookie:toTuning(PRESETS.rookie,{})};
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(6.2831853*rnd());
const NOISE={pos:.001,rot:.005,drop:.03};
const Y=new THREE.Vector3(0,1,0);

// one player in one headset
// a tracked hand's joints around a palm pose; grip curls the fingers
function joints(i,h,inv,noise){const f=new THREE.Vector3(0,0,-1).applyQuaternion(h.q),n=new THREE.Vector3(0,-1,0).applyQuaternion(h.q),r=new THREE.Vector3(1,0,0).applyQuaternion(h.q),sx=i?1:-1;
 const wrist=h.p.clone().addScaledVector(f,-.059).addScaledVector(n,-.014),out={};
 const put=(name,p)=>{p.applyMatrix4(inv);p.x+=gauss()*noise.pos;p.y+=gauss()*noise.pos;p.z+=gauss()*noise.pos;out[name]={transform:{position:p}}};
 put('wrist',wrist.clone());
 for(const[k,name]of['thumb','index','middle','ring','pinky'].entries()){const meta=wrist.clone().addScaledVector(f,.035).addScaledVector(r,sx*(k-2.5)*.016),
   bones=k?['phalanx-proximal','phalanx-intermediate','phalanx-distal','tip']:['phalanx-proximal','phalanx-distal','tip'],lens=k?[.06,.04,.025,.022]:[.04,.032,.028];
  put(k?name+'-finger-metacarpal':'thumb-metacarpal',meta.clone());let at=meta,ang=0;
  for(let j=0;j<bones.length;j++){if(j)ang+=h.grip*.6;const dir=f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(n,Math.sin(ang));
   at=j?at.clone().addScaledVector(dir,lens[j]):wrist.clone().addScaledVector(f,.095).addScaledVector(r,sx*(k-2.5)*.02);put(k?`${name}-finger-${bones[j]}`:`thumb-${bones[j]}`,at.clone())}}
 return out}

function world(motion,{tuning=TUNE.sim,err={},gain=1.15,cal=null,noise=NOISE,hands=false}={}){
 const rig=new THREE.Group();rig.position.set(motion.stand[0],0,motion.stand[1]);rig.rotation.y=-Math.PI/2;rig.updateMatrixWorld(true);
 const inv=rig.matrixWorld.clone().invert(),invQ=rig.quaternion.clone().invert();   // as the rig stood at the start: a motion that moves it carries the hands with it
 const pose=()=>({transform:{position:new THREE.Vector3(),orientation:new THREE.Quaternion()},gone:false});
 const head=pose(),grips=[pose(),pose()],buzz=[];
 const sources=[0,1].map(i=>({handedness:i?'right':'left',gripSpace:i+1,gamepad:{axes:[0,0,0,0],buttons:Array.from({length:6},()=>({value:0,pressed:false})),
  hapticActuators:[{pulse:(s,ms)=>{buzz.push({t:W.t,i,s,ms})}}]}}));
 const tracked=[null,null];if(hands)for(const i of[0,1])sources[i]={handedness:sources[i].handedness,hand:{get:name=>({i,name})}};
 const frame={session:{inputSources:sources},getViewerPose:()=>head,getPose:i=>grips[i-1].gone?null:grips[i-1],getJointPose:j=>tracked[j.i]?.[j.name]};
 const app={rig,renderer:{xr:{getReferenceSpace:()=>1}}};
 const tracker=new Tracker(),ball=new PhysBall(),hb=new HandBall(tracker,ball,tuning);if(cal)hb.cal=cal;hb.side=1;
 if(motion.mate)hb.targets=[motion.mate];
 const F=newFrame(),ctx={ball,hb,gain,rig,err:{speed:0,yaw:0,pitch:0,release:0,...err}};
 const W={t:0,tracker,ball,hb,buzz,ctx,releases:[],events:[],head,sources};
 hb.onRelease=r=>W.releases.push({t:W.t,kind:r.kind,p:r.p.clone(),v:r.v.clone(),arc:r.quality.arc,side:r.quality.side,depth:r.quality.depth,hz:r.quality.spin.hz,back:r.quality.spin.back,speed:r.quality.speed,assist:r.quality.assist,cal:r.cal});
 for(const k of['floor','rim','board','net','palm','catch','score'])ball.on(k,e=>W.events.push({t:W.t,k,v:e.v}));
 const tq=new THREE.Quaternion(),ax=new THREE.Vector3();
 W.feed=()=>{motion.pose(W.t,ctx,F);
  head.transform.position.copy(F.head.p).applyMatrix4(inv);head.transform.orientation.copy(F.head.q).premultiply(invQ);
  for(const i of[0,1]){const h=F.hands[i];if(hands){tracked[i]=rnd()<noise.drop/2?null:joints(i,h,inv,noise);continue}
   const g=grips[i].transform,q=tq.copy(h.q).premultiply(invQ);
   if(noise.rot)q.multiply(new THREE.Quaternion().setFromAxisAngle(ax.set(gauss(),gauss(),gauss()).normalize(),gauss()*noise.rot));
   g.orientation.copy(q).multiply(GRIP_TO_PALM[i].clone().invert());
   g.position.copy(h.p).applyMatrix4(inv).sub(ax.copy(OFFSET[i]).applyQuaternion(g.orientation));
   g.position.x+=gauss()*noise.pos;g.position.y+=gauss()*noise.pos;g.position.z+=gauss()*noise.pos;
   grips[i].gone=rnd()<noise.drop/2;
   const b=sources[i].gamepad.buttons;b[1].value=h.grip;b[0].value=h.trig??h.grip}};
 W.run=(until,done)=>{while(W.t<until){
   const dt=rnd()<noise.drop/2?2/72:1/72;W.t+=dt;   // a missed frame
   W.feed();tracker.update(dt,frame,app);hb.step(dt);ball.update(dt);if(done&&done())break}};
 motion.start(ctx);W.feed();tracker.update(1/72,frame,app);if(!motion.empty)hb.give(1);
 return W}

// play a shot through to the floor; {made, release}
function attempt(motion,o){const W=world(motion,o);W.run(motion.dur);
 W.run(motion.release+4,()=>W.ball.s.made||(W.ball.s.y<.3&&W.hb.state=='free'));
 return{made:W.events.some(e=>e.k=='score'),release:W.releases.find(r=>r.kind=='shot'),W}}

// ---------------------------------------------------------------- each motion, clean and noisy
const quiet={pos:0,rot:0,drop:0};
console.log('--- tracking: hand speed the tracker reads vs what the motion really did (no noise)');
for(const[name,m]of Object.entries(SHOTS)){const W=world(m,{noise:quiet,gain:1.15});W.run(m.dur);const r=W.releases[0];
 if(!r){ok(name+' releases',false,'no release');continue}
 const c=W.ctx.m,truth=c.dir.clone().multiplyScalar(c.V*1.15).add(c.bodyV).length(),got=r.speed;
 ok(`${name}: kind ${r.kind}, arc ${(r.arc*57.3).toFixed(1)}°`,r.kind=='shot'&&W.releases.length==1,`speed ${got.toFixed(2)} vs ${truth.toFixed(2)} m/s (${((got/truth-1)*100).toFixed(1)}%), backspin ${r.back.toFixed(1)} rev/s, side ${(r.side*100).toFixed(0)} cm, long ${(r.depth*100).toFixed(0)} cm, at ${(r.t-m.release).toFixed(3)} s from true release`)}

{const m=MOTIONS.chestpass;for(const noise of[quiet,NOISE]){const W=world(m,{noise,tuning:TUNE.sim});
  let near=9;W.run(m.dur+.8,()=>{const s=W.ball.s;near=Math.min(near,Math.hypot(s.x-m.mate.x,s.y-m.mate.y,s.z-m.mate.z));return false});const r=W.releases[0];
  ok(`chest pass${noise.pos?' noisy':''}: ${r?.kind}`,r?.kind=='pass'&&near<(noise.pos?.45:.35),`closest to mate ${(near*100).toFixed(0)} cm, ${r?.speed.toFixed(1)} m/s`)}}

for(const[label,o,tuning]of[['two hands, grip',{hands:2},TUNE.sim],['one hand, grip',{hands:1},TUNE.sim],['no grip, rookie auto',{hands:2,grip:false},TUNE.rookie],['palms only, sim',{hands:2,grip:false},TUNE.sim]]){
 let got=0;const N=40;for(let i=0;i<N;i++){const m=catching({x:4,z:0,from:6,T:.75,grip:true,hands:2,...o});const W=world(m,{tuning,err:{speed:gauss()*.05,yaw:gauss()*.04,pitch:gauss()*.04,release:gauss()*.03}});W.run(m.dur);if(W.hb.holding)got++}
 ok(`catch ${label}: ${got}/${N}`,label.startsWith('palms')||got>=N*.85)}

for(const[tn,tuning]of Object.entries(TUNE))for(const noise of[quiet,NOISE]){const m=MOTIONS.dribble,W=world(m,{tuning,noise});let n=0,top=0,low=0;
 W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(m.dur,()=>n>=20);
 ok(`dribble ${tn}${noise.pos?' noisy':''}: ${n} bounces`,n>=20||tn=='sim',`palm slaps ${W.events.filter(e=>e.k=='palm').length}, haptic pulses ${W.buzz.length}`)}
for(const[tn,tuning]of Object.entries(TUNE)){let good=0,sum=0;const N=10;for(let i=0;i<N;i++){const m=MOTIONS.crossover,W=world(m,{tuning});let after=0;
  W.ball.on('floor',()=>{if(W.ctx.m.crossed&&W.hb.state=='dribble')after++});W.run(m.dur,()=>after>=5);sum+=after;if(after>=4&&W.hb.hand==0)good++}
 ok(`crossover ${tn}: ${good}/${N} carried on with the other hand`,tn=='sim'||good>=7,`mean ${(sum/N).toFixed(1)} bounces after`)}

// ---------------------------------------------------------------- assist, fakes, strips, body, tracking loss
console.log('--- assist and the rest');
{const m=SHOTS.freethrow,off={speed:.045,yaw:.03,pitch:0,release:0};const a=attempt(m,{err:off,noise:quiet,gain:1.15}),b=attempt(m,{err:off,noise:quiet,gain:1.15,tuning:TUNE.rookie});
 const thrown=a.W.ctx.m.dir.clone().multiplyScalar(a.W.ctx.m.V*1.15);
 ok('assist 0 leaves the throw alone',a.release.assist==0&&Math.abs(a.release.v.length()/a.release.speed-1)<1e-9&&Math.abs(a.release.speed/thrown.length()-1)<.01,`released ${a.release.speed.toFixed(2)} of ${thrown.length().toFixed(2)} m/s thrown`);
 ok('assist bends a near miss in',!a.made&&b.made,`rookie bent ${(b.release.assist*57.3).toFixed(1)} deg`)}
{const kinds={},near=tuning=>{let sum=0;seed=11;for(let i=0;i<24;i++){const m=chestPass(7),W=world(m,{tuning,err:{speed:gauss()*.06,yaw:gauss()*.12,pitch:gauss()*.06,release:gauss()*.02}});let best=9;
   W.run(m.dur+1,()=>{const s=W.ball.s;best=Math.min(best,Math.hypot(s.x-m.mate.x,s.y-m.mate.y,s.z-m.mate.z));return false});sum+=best;if(tuning!=TUNE.sim){const k=W.releases[0]?.kind||'none';kinds[k]=(kinds[k]||0)+1}}return sum/24};
 const a=near(TUNE.sim),b=near(TUNE.rookie);ok('pass assist finds the mate',b<a*.6,`sloppy 7 m passes miss the chest by ${(a*100).toFixed(0)} cm on sim, ${(b*100).toFixed(0)} cm on rookie, read as ${JSON.stringify(kinds)}`)}
{const rows=[];for(const[tn,tuning]of Object.entries(TUNE)){let sum=0;for(let i=0;i<10;i++){const m=dribble({x:4,z:0,bounces:12,cross:0,blind:true}),W=world(m,{tuning,err:{yaw:gauss()*.05,pitch:gauss()*.05}});let n=0;
   W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(m.dur,()=>n>=12);sum+=n}rows.push(sum/10)}
 ok('dribble assist brings it back to a hand that stays put',rows[2]>rows[0]+2,`mean bounces (of 12) sim ${rows[0].toFixed(1)}, pro ${rows[1].toFixed(1)}, rookie ${rows[2].toFixed(1)}`)}
{const m=pumpFake(),W=world(m);let fakes=0;W.hb.onFake=()=>fakes++;W.run(m.dur);ok('pump fake is seen and the ball stays in hand',fakes==1&&W.hb.holding&&!W.releases.length,`fakes ${fakes}, state ${W.hb.state}`)}
{const m=pumpFake(),W=world(m,{noise:quiet});W.run(.2);W.sources[1].gripSpace=0;W.run(.5);const gone=!W.tracker.hand[1].on||W.tracker.hand[1].lost>0;W.sources[1].gripSpace=2;W.run(1.4);
 ok('a controller lost for 0.3 s does not drop or throw the ball',gone&&W.hb.holding&&!W.releases.length,`state ${W.hb.state}`)}
{const W=world(pumpFake(),{noise:quiet});W.sources[0].gamepad.axes[3]=-1;W.run(.2);const pushed=W.tracker.hand[0].stick.y==-1;W.sources[0].gripSpace=W.sources[1].gripSpace=0;W.run(1);const stick=W.tracker.hand[0].stick.y,held=W.hb.holding;
 W.sources[1].gripSpace=2;W.sources[0].gripSpace=1;W.run(1.4);ok('controllers quiet for 0.8 s: the stick stops, the ball stays yours and comes back with you',pushed&&stick==0&&held&&W.hb.holding&&!W.releases.length,`stick ${stick}, held ${held}, state ${W.hb.state}`)}
// an open hand that darts out to meet the ball and stops dead must not throw it straight back
{const m=catching({x:4,z:0,from:6,T:.75,hands:1,grip:false}),pose=m.pose,W=world({...m,pose(t,c,F){pose(t,c,F);F.hands[1].p.x+=.6*(smooth((t-.95)/.2)-.5)}},{tuning:TUNE.pro,noise:quiet});let had=false;
 W.run(m.dur+.4,()=>{had||=W.hb.holding;return false});ok('a quick reach keeps the ball',had&&W.hb.holding,`caught ${had}, thrown ${W.releases.length}`)}
{const m=catching({x:4,z:0,from:6,T:.75,hands:2,grip:false}),W=world(m,{tuning:TUNE.sim,noise:quiet});let strips=0;const rival={};W.ball.on('palm',e=>{if(e.owner===rival)strips++});
 W.run(.2);const s=W.ball.s,hold=()=>{W.ball.holder=rival;s.x=4.45;s.y=1.3;s.z=0;s.vx=s.vy=s.vz=0};let k=0;
 const sweep={pose:m.pose};m.pose=(t,ctx,F)=>{sweep.pose(t,ctx,F);hold();F.hands[1].p.set(4.4,1.3,.6-Math.max(0,t-.25)*2.5)};W.run(.8,()=>{hold();return false});
 ok('a swipe through a held ball is a strip',strips==1&&!W.hb.holding,`strips ${strips}`)}
{const rig=new THREE.Group(),t=new Tracker(),pose={transform:{position:new THREE.Vector3(0,1.7,0),orientation:new THREE.Quaternion()}},app={rig,renderer:{xr:{getReferenceSpace:()=>1}}},frame={getViewerPose:()=>pose,session:{inputSources:[]}};
 let T=0,hops=0,deep=0;const go=(secs,y)=>{const n=Math.round(secs*72),from=pose.transform.position.y;for(let i=1;i<=n;i++){const k=i/n;pose.transform.position.y=from+(y-from)*k*k*(3-2*k);t.update(1/72,frame,app);if(t.head.hop)hops++;deep=Math.max(deep,t.head.crouch);T+=1/72}};
 go(1,1.7);go(.4,1.35);go(.4,1.35);const c=t.head.crouch;go(.35,1.7);const fromCrouch=hops;go(.8,1.7);go(.25,1.55);go(.22,1.86);go(.25,1.7);go(.8,1.7);
 ok('crouch reads depth, standing up is not a hop, a jump is one',c>.6&&fromCrouch==0&&hops==1&&Math.abs(t.head.stand-1.7)<.02,`crouch ${c.toFixed(2)} at 35 cm down, hops after standing ${fromCrouch}, after jumping ${hops}, stand ${t.head.stand.toFixed(2)} m`)}
console.log('--- button fallbacks and strip');
{const still=(x,mate)=>({name:'still',dur:9,stand:[x,0],mate,start(){},pose(t,c,F){pumpFake({x,z:0}).pose(0,c,F)}}),FT=SHOTS.freethrow.stand[0];
 const held=(x,mate,tuning)=>{const W=world(still(x,mate),{noise:quiet,tuning});W.run(.2);return W};
 const shoot=err=>{const W=held(FT);W.hb.button('shot',err);W.run(3,()=>W.ball.s.made);return{made:!!W.ball.s.made,r:W.releases[0],ev:W.events.map(e=>e.k).join(' ')}};
 const good=shoot(0),bad=shoot(1.5);ok('button shot: well timed goes in, badly timed misses',good.made&&!bad.made&&good.r.kind=='shot',`arc ${(good.r.arc*57.3).toFixed(0)}° | good ${good.made} long ${(good.r.depth*100).toFixed(0)} from ${good.r.p.toArray().map(x=>x.toFixed(2))} [${good.ev}] | bad ${bad.made} long ${(bad.r.depth*100).toFixed(0)}`);
 {const kinds=[];let far=0;for(const x of[HX-.6,HX-.45,HX-.3]){const W=held(x);W.hb.button('shot');W.run(1.2,()=>{far=Math.max(far,Math.hypot(W.ball.s.x-HX,W.ball.s.z));return false});kinds.push(W.releases[0]?.kind)}
  ok('button shot from under the ring goes up, not away',far<2&&!kinds.includes('pass'),`${kinds.join(' ')}, never more than ${far.toFixed(1)} m from the ring`)}
 {const mate={x:10,y:1.3,z:1,vx:0,vz:0},W=held(4,mate,TUNE.pro);W.hb.button('pass');let near=9;W.run(2,()=>{const s=W.ball.s;near=Math.min(near,Math.hypot(s.x-mate.x,s.y-mate.y,s.z-mate.z));return false});
  ok('button pass reaches the mate',W.releases[0]?.kind=='pass'&&near<.35,`${(near*100).toFixed(0)} cm from the chest`)}
 {const W=held(4,{x:10,y:1.3,z:1,vx:0,vz:0},TUNE.pro);W.tracker.head.q.setFromEuler(new THREE.Euler(-1.54,-Math.PI/2,0,'YXZ'));let err='';try{W.hb.button('pass')}catch(e){err=e.message}
  ok('button pass while looking straight down still throws',!err&&W.releases.length==1,err)}
 {const W=held(4);const palm=W.tracker.hand[W.hb.hand].p.y;W.hb.button('dribble');let hit=false,top=0;W.ball.on('floor',()=>hit=true);W.run(1.2,()=>{if(hit)top=Math.max(top,W.ball.s.y);return hit&&W.ball.s.vy<0});
  ok('button dribble comes back up to the palm',hit&&top+BR>palm-.08,`palm ${palm.toFixed(2)} m, top of ball ${(top+BR).toFixed(2)} m`)}
 {const W=held(4);W.hb.strip([2,1.5,0],[0,0,0]);const n=W.buzz.length;W.run(.5);ok('strip knocks it loose and you feel it',!W.hb.holding&&W.ball.s.x>4.5&&n>0,`ball at x ${W.ball.s.x.toFixed(2)}`)}}
console.log('--- hand tracking (joints at 72 Hz)');
for(const[name,m]of Object.entries(SHOTS)){const W=world(m,{hands:true,gain:1.2,noise:quiet});W.run(m.dur);const r=W.releases[0];
 ok(`hands ${name}: ${r?.kind}`,r?.kind=='shot'&&W.releases.length==1&&W.tracker.hand[1].src=='hand',r?`speed ${r.speed.toFixed(2)} m/s, long ${(r.depth*100).toFixed(0)} cm, side ${(r.side*100).toFixed(0)} cm`:'no release')}
{const W=world(MOTIONS.chestpass,{hands:true});W.run(MOTIONS.chestpass.dur);ok(`hands chest pass: ${W.releases[0]?.kind}`,W.releases[0]?.kind=='pass')}
{let n=0;const W=world(MOTIONS.dribble,{hands:true,tuning:TUNE.pro});W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(MOTIONS.dribble.dur,()=>n>=20);ok(`hands dribble pro: ${n} bounces`,n>=18)}

console.log('--- what leaves stays gone: the other hand squeezed beside the ball as it goes (15 to 45 cm, palm to ball centre)');
// the same motion for a left hander
function mirrored(m){const z0=m.stand[1],f=new THREE.Vector3(),n=new THREE.Vector3(),b=new THREE.Matrix4();return{...m,pose(t,c,F){m.pose(t,c,F);
  F.head.p.z=2*z0-F.head.p.z;const[L,R]=F.hands,keep={p:L.p.clone(),q:L.q.clone(),grip:L.grip};L.p.copy(R.p);L.q.copy(R.q);L.grip=R.grip;R.p.copy(keep.p);R.q.copy(keep.q);R.grip=keep.grip;
  for(const h of F.hands){h.p.z=2*z0-h.p.z;f.set(0,0,-1).applyQuaternion(h.q);n.set(0,-1,0).applyQuaternion(h.q);f.z=-f.z;n.z=-n.z;h.q.setFromRotationMatrix(b.makeBasis(n.clone().cross(f),n.clone().negate(),f.clone().negate()))}}}}
// the off hand stays beside the ball, fist shut, until the release, then stays where it was left, or follows through with it
function squeezedBeside(m,off,d,follow=false){const at=new THREE.Vector3(),left=new THREE.Vector3(),seat=new THREE.Vector3(0,-(BR+.004),-.015),b=new THREE.Matrix4(),side=off?1:-1;
 const fingers=new THREE.Vector3(.35,1,0).normalize(),normal=new THREE.Vector3(0,0,-side),right=normal.clone().cross(fingers);
 return{...m,pose(t,c,F){m.pose(t,c,F);const s=F.hands[1-off],o=F.hands[off];at.copy(seat).applyQuaternion(s.q).add(s.p);
  if(t<m.release-.03||follow)left.copy(at).addScaledVector(normal,-d);o.p.copy(left);o.q.setFromRotationMatrix(b.makeBasis(right,normal.clone().negate(),fingers.clone().negate()));o.grip=1}}}
const GAPS=[.15,.2,.24,.28,.33,.38,.45];
for(const hands of[false,true])for(const[who,base,off]of[['right',SHOTS.freethrow,0],['left',mirrored(SHOTS.freethrow),1]]){const bad=[],o={noise:quiet,hands,gain:hands?1.2:1.15,tuning:TUNE.pro},hand=1-off;
 const run=m=>{const W=world(m,o);if(!hand){W.hb.reset();W.hb.give(0)}let caught=0;W.ball.on('catch',()=>{if(W.releases.length)caught++});W.run(m.release+.45);return{W,caught,r:W.releases[0],p:[W.ball.s.x,W.ball.s.y,W.ball.s.z]}};
 const clean=run(base);for(const follow of[false,true])for(const d of GAPS){const a=run(squeezedBeside(base,off,d,follow)),miss=a.r?Math.hypot(a.p[0]-clean.p[0],a.p[1]-clean.p[1],a.p[2]-clean.p[2]):9;
  if(!(a.r?.kind=='shot'&&a.W.releases.length==1&&!a.caught&&!a.W.hb.holding&&miss<.25))bad.push(`${Math.round(d*100)}cm${follow?' following':''}: ${a.r?.kind||'never left'}, releases ${a.W.releases.length}, retaken ${a.caught}, ${a.W.hb.state}, ${(miss*100).toFixed(0)} cm off the clean flight`)}
 ok(`${hands?'bare hands':'controllers'}, ${who} hand shoots: leaves and stays gone at every gap`,clean.r?.kind=='shot'&&!bad.length,bad.join(' | '))}
// the button, drop and strip let go the same way
{const still=(off,d)=>{const pose=pumpFake({x:SHOTS.freethrow.stand[0],z:0});return squeezedBeside({name:'still',dur:9,release:9,stand:pose.stand,start(){},pose(t,c,F){pose.pose(0,c,F)}},off,d)};
 for(const hands of[false,true])for(const off of[0,1]){const bad=[];for(const d of GAPS)for(const how of['shot','pass','dribble','drop','strip']){const W=world(still(off,d),{noise:quiet,hands,tuning:TUNE.pro});if(off){W.hb.reset();W.hb.give(0)}
   let caught=0;W.run(.45);W.ball.on('catch',()=>caught++);if(how=='drop')W.hb.drop();else if(how=='strip')W.hb.strip([2,1.5,0],[0,0,0]);else W.hb.button(how);W.run(.9);
   if(caught&&!(how=='dribble'&&d<.2))bad.push(`${how} ${Math.round(d*100)}cm`)}
  ok(`${hands?'bare hands':'controllers'}, ${off?'right':'left'} fist beside: button shot, pass, dribble, drop and strip are not taken back`,!bad.length,bad.join(' | '))}}
// and the hands still take it when they mean to
{const hand={name:'wait',dur:9,stand:[4,0],release:9,start(){},pose(t,c,F){pumpFake({x:4,z:0}).pose(0,c,F);for(const h of F.hands)h.grip=c.squeeze??1}};
 const held=()=>{const W=world(hand,{noise:quiet,tuning:TUNE.pro});W.run(.45);return W},back=W=>{const s=W.ball.s,p=W.tracker.hand[1].p;s.x=p.x;s.y=p.y+.62;s.z=p.z-.12;W.ball.free([0,0,0],0,[0,0,0])};
 {const W=held();W.hb.button('pass');let t=null;W.run(.75);back(W);W.ball.on('catch',()=>t??=W.t);W.run(1.5);ok('a ball that got away and comes back is caught by a fist still shut (putback)',t!=null,`state ${W.hb.state}`)}
 {const W=held();W.hb.button('pass');W.run(.8);const s=W.ball.s,q=W.hb.pocket(1,new THREE.Vector3());s.x=q.x;s.y=q.y;s.z=q.z;W.ball.free([0,0,0],0,[0,0,0]);W.run(.9);
  ok('a fist that never opened cannot pick it off a third of a second later, as when you run in under your own layup',!W.hb.holding,`state ${W.hb.state}`)}
 {const W=held();W.hb.drop();W.ctx.squeeze=0;W.run(.6);W.ctx.squeeze=1;const s=W.ball.s,p=W.tracker.hand[1].p;s.x=p.x;s.y=p.y+.02;s.z=p.z-.14;s.vx=s.vy=s.vz=0;W.run(.75);ok('open and squeeze again takes it at once',W.hb.holding,`state ${W.hb.state}`)}}

console.log('--- the first real player: grip held all along, the trigger lets go, the left hand open beside the ball');
{const FT=SHOTS.freethrow,TR=FT.release,pro={noise:quiet,tuning:TUNE.pro};
 // the grip never opens; the trigger goes `late` seconds after the true release; the guide hand is never squeezed
 const his=(m,late)=>({...m,pose(t,c,F){m.pose(t,c,F);F.hands[1].grip=1;F.hands[1].trig=t<m.release+late?1:0;F.hands[0].grip=F.hands[0].trig=0}});
 const clean=world(FT,pro);clean.run(FT.dur);const want=clean.releases[0],rows=[];let owned=true;
 for(const late of[0,.06,.12,.2,.28]){const m={...his(FT,late),dur:TR+.8},W=world(m,pro);W.run(TR-.1,()=>{if(W.t>.2)owned&&=W.hb.state=='held1'&&W.hb.hand==1;return false});W.run(m.dur);const r=W.releases[0];rows.push({late,r,n:W.releases.length,back:W.hb.holding})}
 ok('an open guide hand beside the ball never has it',owned);
 ok('letting the trigger go late, at the top, is the same shot',rows.every(({r,n,back})=>r?.kind=='shot'&&n==1&&!back&&Math.abs(r.depth)<.15),rows.map(x=>`${x.late*1000|0} ms: ${x.r?.kind} ${(x.r?.depth*100).toFixed(0)} cm`).join(', ')+`, on time ${(want.depth*100).toFixed(0)} cm`);
 // both hands squeeze, and only the shooting one lets go
 for(const m of[FT,SHOTS.three]){const rows=[];for(const late of[0,.06,.12,.2,.28]){const g=squeezedBeside({...his(m,late),dur:m.release+.8},0,.13,true),W=world(g,pro);W.run(g.dur);const r=W.releases[0];rows.push({late,r,n:W.releases.length,back:W.hb.holding})}
  ok(`a guide hand that never opens does not keep the shot, however late (${m.name})`,rows.every(({r,n,back})=>r?.kind=='shot'&&n==1&&!back),rows.map(x=>`${x.late*1000|0} ms: ${x.r?.kind||'still held'} ${(x.r?.depth*100).toFixed(0)} cm`).join(', '))}
 // up quick, straight back down, and let go on the way down
 {const rows=[];for(const[up,down]of[[1.6,.8],[2.4,1],[3,1.4]])for(const td of[.08,.12,.18]){const m={name:'fake',dur:1.6,release:1.6,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands,a=.14,q=Math.min(1,Math.max(0,(t-.8)/a)),d=Math.min(td+.1,Math.max(0,t-.8-a));
   orient(R.q,1,0,0,0,-.4,-1);R.p.set(4.35,1+up*a*(q-Math.sin(Math.PI*2*q)/(Math.PI*2))-down*d,.28);R.grip=R.trig=t<.8+a+td?1:0;orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.8,-.3);L.grip=0}},W=world(m,pro);W.run(1.6);const r=W.releases[0];rows.push({up,down,td,k:r?.kind,vy:r?.v.y})}
  ok('a fake pushed straight back down is a dribble, not a toss',rows.every(x=>x.k=='dribble'&&x.vy<0),rows.map(x=>`up ${x.up} down ${x.down} for ${x.td*1000|0} ms: ${x.k} ${x.vy?.toFixed(1)}`).join(' | '))}
 // soft and strong arms from the line and from deep, the same swing everywhere
 const deep=[];for(const gain of[.8,1.15,1.6])for(const m of[FT,SHOTS.three]){let lean;const d=[];for(let i=0;i<4;i++){const W=world(m,{...pro,gain});if(lean)W.hb.lean=lean;W.run(m.dur);lean=W.hb.lean;d.push(Math.round(W.releases[0]?.depth*100))}deep.push({name:`${m.name} x${gain}`,d})}
 ok('an arm a third too soft or too strong gets near the ring at once and is dialled in by the fourth shot',deep.every(x=>Math.abs(x.d[0])<95&&Math.abs(x.d[3])<20),deep.map(x=>x.name+': '+x.d.join(' ')).join(', ')+' cm');
 {const shot=lean=>{const W=world(FT,{...pro,hands:true});W.hb.lean=lean;W.run(FT.dur);return W.releases[0]?.speed},a=shot({}),b=shot({src:'controller',x:.4,n:6});ok('what the controllers taught it leaves bare hands alone',a>0&&Math.abs(a-b)<.05,`${a?.toFixed(2)} and ${b?.toFixed(2)} m/s`)}
 {const W=world(MOTIONS.dribble,pro);W.run(.2);const s=W.ball.s;W.hb.meet=0;s.y=W.tracker.hand[1].p.y+.5;W.hb.push(1,-.1);ok('the first push on a ball above the hand still sends it down',s.vy<0&&isFinite(s.vx+s.vz),`${s.vy.toFixed(2)} m/s`)}
 {const W=world(pumpFake(),pro);const p=pumpFake();W.run(.25);const src=W.sources[1].gamepad.buttons;let n=0;const pose=W.feed;W.feed=()=>{pose();src[0].value=W.t>.1&&W.t<.2?1:0};W.run(.29);ok('a tap of the trigger while the grip holds a still ball drops nothing',W.hb.holding&&!W.releases.length)}
 {const m=pumpFake(),W=world({...m,pose(t,c,F){m.pose(t,c,F);F.hands[1].trig=t<1.2?1:0;F.hands[0].grip=F.hands[0].trig=0}},pro);W.run(1.5);ok('a pump fake brought back down is not a throw, however the trigger is let go',W.hb.holding&&!W.releases.length,W.releases.map(r=>r.kind)+' '+W.hb.state)}
 // the guide hand squeezes too, then is pulled away: the ball stays with the hand that had it. Opened first, it goes over
 for(const give of[false,true]){const m=pumpFake(),W=world({...m,pose(t,c,F){m.pose(0,c,F);const[L,R]=F.hands;L.grip=t>.3?1:0;R.grip=give&&t>.6?0:1;if(t>.8)(give?R:L).p.z+=(give?1:-1)*Math.min(.5,(t-.8)*1.5)}},pro);W.run(1.4);
  ok(give?'opening the right hand hands it to the squeezing left':'a left hand pulled away does not take it along',W.hb.state=='held1'&&W.hb.hand==(give?0:1)&&!W.releases.length,W.hb.state+' '+W.hb.hand)}
 // one hand rips it out of an open one
 {const m=pumpFake(),W=world({...m,pose(t,c,F){m.pose(0,c,F);const[L,R]=F.hands;R.grip=0;L.grip=t>.3?1:0;if(t>.45)L.p.z-=Math.min(.5,(t-.45)*2)}},pro);W.run(.75);ok('squeezing takes it out of an open hand',W.hb.hand==0&&W.hb.state=='held1',W.hb.state+' '+W.hb.hand)}
 {const m=his(MOTIONS.chestpass,.12),W=world(m,pro);W.hb.targets=[MOTIONS.chestpass.mate];let near=9;W.run(m.dur+.8,()=>{const s=W.ball.s,q=MOTIONS.chestpass.mate;near=Math.min(near,Math.hypot(s.x-q.x,s.y-q.y,s.z-q.z));return false});
  ok('a pass pushed by the gripping hand and let go late reaches them',W.releases[0]?.kind=='pass'&&W.releases.length==1&&near<.4,`${W.releases[0]?.kind}, ${(near*100).toFixed(0)} cm from the chest`)}
 // dribbling with a controller upright in the fist, pushing forward as well as down, the grip shut all the time
 for(const[name,shut]of[['the grip shut all the time',1],['an open hand',0]]){const rows=[];for(const ahead of[0,.12,.25]){let n=0,far=0;const m={name:'pump',dur:9,release:9,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const u=Math.max(0,t-.5)%.62,k=u<.16?smooth(u/.16):1-smooth((u-.16)/.3),[L,R]=F.hands;
    orient(R.q,1,0,-.2,-.15,-.1,-1);R.p.set(4.35+ahead*k,.98-.26*k*(t>.5?1:0),.28);R.grip=shut;R.trig=t<.57?1:0;if(!shut)R.grip=R.trig;orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.8,-.3);L.grip=L.trig=0}},W=world(m,{noise:NOISE,tuning:TUNE.pro});
   W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(9,()=>{if(W.t>.6)far=Math.max(far,Math.hypot(W.ball.s.x-W.tracker.hand[1].p.x,W.ball.s.z-W.tracker.hand[1].p.z));return false});rows.push({ahead,n,far,s:W.hb.state})}
  ok(`dribble with ${name}, palm sideways, pushed ahead`,rows.every(x=>x.n>=12&&x.far<.45&&x.s=='dribble'),rows.map(x=>`${x.ahead} m ahead: ${x.n} bounces, at most ${(x.far*100).toFixed(0)} cm from the hand, ${x.s}`).join(' | '))}
 // pumping stops: it goes on by itself; a squeeze picks it up; let go at the waist starts it
 {let n=0;const m={name:'rest',dur:9,release:9,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands;orient(R.q,1,0,0,0,-.4,-1);R.p.set(4.35,.95,.28);R.grip=R.trig=t<.4||t>4?1:0;orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.8,-.3);L.grip=0}},W=world(m,{noise:NOISE,tuning:TUNE.pro});
  W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(3.9);const going=W.hb.state;W.run(5);ok('let go at the waist it dribbles, stays alive under a still hand, and a squeeze picks it up',going=='dribble'&&n>=5&&W.hb.holding,`${n} bounces, then ${W.hb.state}`)}
 // knocked away, or whistled dead, while it waits under the hand: a squeeze from across the floor must not fetch it
 {const rows=[];for(const how of['strip','reset']){let shut=0,done=0;const m={name:'lost',dur:9,release:9,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands;orient(R.q,1,0,0,0,-.4,-1);R.p.set(4.35,.95,.28);R.grip=R.trig=t<.4||shut?1:0;orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.8,-.3);L.grip=0}},W=world(m,{noise:NOISE,tuning:TUNE.pro});
   W.run(4,()=>{if(W.t>2&&W.hb.meet>0){done=1;return true}return false});if(how=='strip')W.hb.strip({x:3,y:1,z:0},[0,0,0]);else W.hb.reset();const s=W.ball.s;s.x=-6;s.y=1;s.z=3;s.vx=s.vz=0;W.ball.free([0,0,0],0,[0,0,0]);W.run(W.t+1);shut=1;W.run(W.t+1);rows.push({how,done,held:W.hb.holding})}
  ok('a dribble that was taken away stays away',rows.every(x=>x.done&&!x.held),rows.map(x=>`${x.how}: ${x.held?'flew back into the hand':'gone'}`).join(', '))}
 // gathered on the way up into a shot: squeeze, the palm turning behind or under the ball, the hand rising to the chest
 {const rows=[];for(const[name,n,f]of[['behind',[.87,-.5,0],[.5,.87,0]],['under',[0,1,0],[1,0,0]],['beside',[0,0,-1],[1,0,0]]])for(const at of[3,3.15,3.3,3.45]){const m={name:'gather',dur:5,release:9,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands,k=Math.min(1,Math.max(0,(t-at)/.3));
   if(k>.5)orient(R.q,...f,...n);else orient(R.q,1,0,0,0,-.4,-1);R.p.set(4.35-.05*k,.95+.3*k,.28-.15*k);R.grip=R.trig=t<.4||t>at?1:0;orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.8,-.3);L.grip=0}},W=world(m,{noise:NOISE,tuning:TUNE.pro});
   let got=null;W.run(5,()=>{if(W.t>at&&W.hb.holding)got??=W.t-at;return false});rows.push({name,at,got,s:W.hb.state})}
  ok('a squeeze gathers a dribble into the shot, whichever way the palm turns',rows.every(x=>x.got!=null&&x.got<.9&&x.s=='held1'),rows.map(x=>`${x.name} ${x.got==null?'never':(x.got*1000|0)+' ms'}`).join(', '))}}

console.log('--- a virtual jump (the rig rises and falls under you)');
{const jumping=(m,v0)=>{let last=0;return{...m,pose(t,c,F){m.pose(t,c,F);const u=Math.max(0,t-m.release+.25),y=Math.max(0,v0*u-4.905*u*u),d=y-last;last=y;c.rig.position.y+=d;c.rig.updateMatrixWorld(true)},start(c){last=0;m.start(c)}}};
 const shot=m=>{const W=world(m,{noise:quiet});W.run(m.dur);return W.releases[0]},flat=shot(SHOTS.freethrow);
 const rows=[1.6,2.5,3.6].map(v0=>({v0,r:shot(jumping(SHOTS.freethrow,v0))}));
 ok('a shot released on the way up, at the top or on the way down flies like a standing one',rows.every(({r})=>r?.kind=='shot'&&Math.abs(r.v.y-flat.v.y)<.15&&Math.abs(r.speed-flat.speed)<.15),
  rows.map(({v0,r})=>`jump ${v0} m/s: ${r?.kind}, ${(r?r.v.y-flat.v.y:0).toFixed(2)} m/s up vs standing`).join(', '));
 const idle={name:'idle',dur:1.6,release:.5,stand:[4,0],start(){},pose(t,c,F){pumpFake({x:4,z:0}).pose(0,c,F);for(const h of F.hands)h.grip=0}},W=world(jumping(idle,3.6),{noise:quiet});W.run(1.4);
 ok('a jump does not throw a ball held in an open hand',!W.releases.length&&W.hb.holding,`releases ${W.releases.map(r=>r.kind)}, state ${W.hb.state}`)}

console.log('--- two hands: which one is throwing');
{const palm=new THREE.Vector3(0,-(BR+.004),-.015),ball=new THREE.Vector3(),at=(h,b)=>h.p.copy(palm).applyQuaternion(h.q).negate().add(b);
 // a beginner's push: a stiff wrist behind the ball, and the off fist never opens
 const push=m=>({...m,pose(t,c,F){m.pose(t,c,F);const[L,R]=F.hands;ball.copy(palm).applyQuaternion(R.q).add(R.p);
  orient(R.q,Math.cos(1.9),Math.sin(1.9),0,Math.sin(1.9),-Math.cos(1.9),0);/* palm nearly upright: a push */at(R,ball);orient(L.q,.35,1,0,0,0,1);at(L,ball);L.grip=1}});
 for(const[name,m]of[['free throw',SHOTS.freethrow],['three',SHOTS.three]]){ // the longer one outruns a frame-old ball position
  const flat=world(m,{noise:quiet});flat.run(m.dur);const W=world(push(m),{noise:quiet});let back=0;W.ball.on('catch',()=>back++);W.run(m.dur);const r=W.releases[0],a=flat.releases[0];
  ok(`a two-hand push with the off fist still shut leaves as a shot (${name})`,r?.kind=='shot'&&W.releases.length==1&&!back&&Math.abs(r.speed-a.speed)<.5,r?`${r.kind} ${r.speed.toFixed(2)} m/s vs ${a.speed.toFixed(2)}`:`no release, state ${W.hb.state}`)}
 const lift={name:'lift',dur:1,release:.5,stand:[4,0],start(){},pose(t,c,F){pumpFake({x:4,z:0}).pose(0,c,F);const[L,R]=F.hands,y=.4*Math.max(0,t-.2);ball.copy(palm).applyQuaternion(R.q).add(R.p);
  orient(R.q,0,1,0,1,0,0);orient(L.q,.35,1,0,0,0,1);ball.y+=y;at(R,ball);at(L,ball);R.grip=t<.6?1:0;L.grip=1}},H2=world(lift,{noise:quiet});H2.run(1);
 ok('opening a hand while only lifting hands the ball over, it does not throw it',!H2.releases.length&&H2.hb.holding,`releases ${H2.releases.map(x=>x.kind)}, state ${H2.hb.state}`);
 // no wrist snap, both hands squeezing, and only the shooting one lets go: too late, at the top
 const late=[];for(const keep of[0,1])for(const m of[SHOTS.freethrow,SHOTS.three])for(const by of[0,.06,.12,.2,.28]){const g=push(m),W=world({...g,dur:m.release+.9,pose(t,c,F){g.pose(t,c,F);const[L,R]=F.hands;R.grip=keep;R.trig=t<m.release+by?1:0;L.trig=1}},{noise:quiet,tuning:TUNE.pro});W.run(m.release+.9);late.push({by,r:W.releases[0],n:W.releases.length,back:W.hb.holding})}
 ok('a stiff push let go late leaves too, though the off fist stays shut',late.every(({r,n,back})=>r?.kind=='shot'&&n==1&&!back&&Math.abs(r.depth)<.25),late.map(x=>`${x.by*1000|0} ms: ${x.r?.kind||'still held'} ${(x.r?.depth*100).toFixed(0)}`).join(', ')+' cm')}

console.log('--- running on the stick (the rig carries you across the floor)');
{const running=(m,vx,vz)=>{let last=0;return{...m,pose(t,c,F){m.pose(t,c,F);const d=t>(m.release??.3)-.3?t-last:0;last=t;c.rig.position.x+=vx*d;c.rig.position.z+=vz*d;c.rig.updateMatrixWorld(true)},start(c){last=0;m.start(c)}}};
 const first=m=>{const W=world(m,{noise:quiet});W.run(m.dur,()=>W.releases.length>0);return W.releases[0]};
 for(const[name,m]of[['free throw',SHOTS.freethrow],['chest pass',MOTIONS.chestpass],['dribble',MOTIONS.dribble]]){const flat=first(m),carry=name=='dribble'?1:0;
  const rows=[[3.9,0],[-3.9,0],[0,3.9],[2.8,-2.8]].map(([vx,vz])=>{const r=first(running(m,vx,vz));return{vx,vz,r,off:r?Math.hypot(r.v.x-flat.v.x-carry*vx,r.v.y-flat.v.y,r.v.z-flat.v.z-carry*vz):9}});
  ok(carry?'a dribble on the run travels with you':`a ${name} on the run flies like a standing one`,rows.every(x=>x.off<.25&&(x.r.kind==flat.kind||m==SHOTS.freethrow&&x.vz!=0)),rows.map(x=>`${x.vx}/${x.vz}: ${x.r?.kind} ${x.off.toFixed(2)}`).join(', '))}}

// ---------------------------------------------------------------- a flat jumper is not a lob
{const hb=world(SHOTS.freethrow,{noise:quiet}).hb,x=HX-5,eye=hb.tracker.head.p;eye.set(x,1.7,0);
 const at=(v0,deg)=>new THREE.Vector3(v0*Math.cos(deg/57.3),v0*Math.sin(deg/57.3),0),fwd={x:1,z:0},mate=(mx,mz)=>({x:mx,z:mz,look:Math.atan2(Math.abs(mz),mx-x)});
 const flat=at(7.9,40),kind=(v,m,y=2)=>hb.classify([x+.3,y,0],v,fwd,1,m,1);
 ok('a flat jumper with a team mate near your gaze is still a shot',kind(flat,mate(HX-2,.5))=='shot',kind(flat,mate(HX-2,.5)));
 ok('the same arc pushed from the chest is still theirs',kind(flat,mate(HX-2,.5),1.2)=='lob',kind(flat,mate(HX-2,.5),1.2));
 ok('a soft ball that would drop on them, short of the ring, is theirs',kind(at(5.2,40),mate(HX-2,.3))=='lob',kind(at(5.2,40),mate(HX-2,.3)));
 ok('a lob to a team mate under the rim stays theirs',kind(flat,mate(HX-.6,.5))=='lob',kind(flat,mate(HX-.6,.5)))}

// ---------------------------------------------------------------- Quest 3 playtest scenarios: relaxed shots, open-hand shoot/dribble, back-and-forth crossover, auto-catch
console.log('--- Quest playtest scenarios: relaxed shots, open-hand flow, left<->right dribble, auto-catch');
{const pro={noise:quiet,tuning:TUNE.pro},rk={noise:quiet,tuning:TUNE.rookie};
 // 1) relaxed Quest arm speed (2.2-3.0 m/s) from FT and 3PT, uncalibrated: must read as 'shot', go UP, and reach the rim
 {const rows=[];for(const[name,x,v]of[['FT soft',HX-4.3,2.3],['FT medium',HX-4.3,3.0],['3PT soft',HX-7.4,2.5],['3PT medium',HX-7.4,3.2]]){
   const m={name,dur:1.5,release:.9,stand:[x,0],start(){},pose(t,c,F){F.head.p.set(x,1.7,0);const[L,R]=F.hands;
    const u=Math.min(1,Math.max(0,(t-.6)/.3));orient(R.q,.7,.7,0,0,-1,0);
    // push up and forward at ~48 deg, peaking at hand speed `v` m/s, release at top
    const dist=v*.3/1.57,ang=.85;R.p.set(x+.25+Math.cos(ang)*dist*(1-Math.cos(Math.PI/2*u)),1.32+Math.sin(ang)*dist*(1-Math.cos(Math.PI/2*u)),.16);
    R.grip=R.trig=t<.92?1:0;orient(L.q,1,0,0,0,-1,0);L.p.set(x+.1,1.1,-.3);L.grip=L.trig=0}};
   const W=world(m,pro);W.run(1.5);const r=W.releases[0];rows.push({name,k:r?.kind,arc:r?r.arc*57.3:0,d:r?.depth??-9})}
  ok('relaxed Quest shots (2.3-3.2 m/s) shoot up and reach the rim',rows.every(x=>x.k=='shot'&&x.arc>38&&Math.abs(x.d)<.85),rows.map(x=>`${x.name}: ${x.k} ${x.arc.toFixed(0)}° depth ${(x.d*100).toFixed(0)}cm`).join(' | '))}
 // 2) open-hand (no buttons) upward push shoots cleanly
 {const x=HX-4.3,m={name:'openShot',dur:1.6,release:.95,stand:[x,0],start(){},pose(t,c,F){F.head.p.set(x,1.7,0);const[L,R]=F.hands;
   const u=Math.min(1,Math.max(0,(t-.55)/.26)),s=u<.5?2*u*u:1-2*(1-u)*(1-u);orient(R.q,.7,.7,0,0,-1,0);
   R.p.set(x+.25+.28*s,1.3+.42*s,.14);R.grip=R.trig=0;orient(L.q,1,0,0,0,-1,0);L.p.set(x+.1,1.0,-.3);L.grip=L.trig=0}};
  const W=world(m,pro);W.run(1.6);const r=W.releases[0];
  ok('open-hand upward push shoots without holding any button',r?.kind=='shot'&&r.arc*57.3>38&&Math.abs(r.depth)<.85,r?`${r.kind} ${(r.arc*57.3).toFixed(0)}° depth ${(r.depth*100).toFixed(0)}cm`:'no release')}
 // 3) open-hand stick run automatically starts dribbling (preserving ball ownership via onRelease) and survives sprinting arm swings
 {let n=0,dribRel=0;const m={name:'runDrib',dur:4.5,release:9,stand:[0,0],start(){},pose(t,c,F){
   if(t>.4){const dt=1/72;c.rig.position.x+=3.2*dt;c.rig.updateMatrixWorld(true)}
   F.head.p.set(0,1.7,0);const[L,R]=F.hands,sw=Math.sin(t*7);
   orient(R.q,1,0,0,0,-1,0);R.p.set(.25+.18*sw,1.08+.26*sw,.25);R.grip=R.trig=0;
   orient(L.q,1,0,0,0,-1,0);L.p.set(.25-.18*sw,1.08-.26*sw,-.25);L.grip=L.trig=0}};
  const W=world(m,pro);const prevRel=W.hb.onRelease;W.hb.onRelease=r=>{if(r.kind=='dribble')dribRel++;prevRel?.(r)};
  W.ball.on('floor',()=>{if(W.hb.state=='dribble')n++});W.run(4.5);
  ok('open-hand stick run auto-dribbles, notifies ownership and survives arm swings',W.hb.state=='dribble'&&n>=5&&dribRel==1,`${n} bounces, rel ${dribRel}, state ${W.hb.state}`)}
 // 4) back-and-forth left <-> right hand switching (no buttons held)
 {let switches=0,last=1,bounces=0;const m={name:'backForth',dur:6,release:9,stand:[2,0],start(){},pose(t,c,F){F.head.p.set(2,1.7,0);const[L,R]=F.hands;
   let rz=.26,ry=1.0,lz=-.26,ly=1.0;
   if(t>=.4&&t<.65)ry=1.0-.25*Math.sin((t-.4)/.25*Math.PI);
   if(t>=1.15&&t<1.5){const u=(t-1.15)/.35;rz=.26-.34*Math.sin(u*Math.PI);ry=1.0-.24*Math.sin(u*Math.PI)}
   if(t>=2.55&&t<2.9){const u=(t-2.55)/.35;lz=-.26+.34*Math.sin(u*Math.PI);ly=1.0-.24*Math.sin(u*Math.PI)}
   if(t>=3.95&&t<4.3){const u=(t-3.95)/.35;rz=.26-.34*Math.sin(u*Math.PI);ry=1.0-.24*Math.sin(u*Math.PI)}
   orient(R.q,1,0,0,0,-1,0);R.p.set(2.3,ry,rz);R.grip=R.trig=0;
   orient(L.q,1,0,0,0,-1,0);L.p.set(2.3,ly,lz);L.grip=L.trig=0}};
  const W=world(m,pro);W.ball.on('floor',()=>{if(W.hb.state=='dribble')bounces++});
  W.run(5.5,()=>{if(W.hb.state=='dribble'&&W.hb.hand!==last){switches++;last=W.hb.hand}return false});
  ok('back-and-forth left<->right crossover works with no buttons',switches>=3&&bounces>=6&&W.hb.state=='dribble',`switches ${switches}, bounces ${bounces}, hand ${W.hb.hand}`)}
 // 5) auto-catch catches slow loose balls / rebounds / edge-on passes without holding buttons when Catch Assist is on, not on sim
 {const testAuto=(tuning,vx,vy,ori)=>{const m={name:'auto',dur:1.2,release:9,stand:[4,0],empty:true,start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands;
    orient(R.q,...ori);R.p.set(4.35,1.25,.14);R.grip=R.trig=0;orient(L.q,1,0,0,0,-1,0);L.p.set(4.35,1.25,-.14);L.grip=L.trig=0}};
   const W=world(m,{noise:quiet,tuning});W.ball.free([vx,vy,0],0,[0,0,0]);W.ball.s.x=4.35+Math.abs(vx)*.5;W.ball.s.y=1.25+(vy<0?.8:1.226-.5*vy);W.ball.s.z=.05;
   W.run(1.1,()=>W.hb.holding);return W.hb.holding};
  const proSlow=testAuto(TUNE.pro,-1.4,2.45,[1,0,0,0,0,1]),proDrop=testAuto(TUNE.pro,0,-1.8,[0,1,0,0,0,-1]),rkEdge=testAuto(TUNE.rookie,-5,2.45,[0,1,0,0,0,1]),simOff=testAuto(TUNE.sim,-1.4,2.45,[0,1,0,0,0,1]);
  ok('auto-catch catches slow balls, rebounds and edge-on passes (off on sim)',proSlow&&proDrop&&rkEdge&&!simOff,`proSlow ${proSlow}, proDrop ${proDrop}, rkEdge ${rkEdge}, simOff ${simOff}`)}
 // 6) instant analog release: lifting off a full grip releases on peak-drop (< 0.80) on the exact frame, with zero re-squeeze chatter
 {const m={name:'analogDrop',dur:1.2,release:.5,stand:[4,0],start(){},pose(t,c,F){F.head.p.set(4,1.7,0);const[L,R]=F.hands;
    orient(R.q,1,0,0,0,-1,0);R.p.set(4.35,1.02,.24);
    // realistic Quest 3 analog lever spring return over 90 ms (1.0 -> 0.0)
    const v=t<.5?1:Math.max(0,1-(t-.5)/.09);R.grip=R.trig=v;
    orient(L.q,1,0,0,0,-1,0);L.p.set(4.1,.9,-.28);L.grip=L.trig=0}};
  const W=world(m,pro);let firstRel=null,squeezesAfter=0;
  W.run(1.1,()=>{if(W.releases.length&&firstRel==null)firstRel=W.t-.5;if(firstRel!=null&&W.hb.h[1].squeezed)squeezesAfter++;return false});
  ok('analog lever release fires promptly on finger lift with no chatter',firstRel!=null&&firstRel<.035&&squeezesAfter==0&&W.hb.state=='dribble',`delay ${firstRel!=null?(firstRel*1000).toFixed(0)+' ms':'never'}, chatter ${squeezesAfter}, state ${W.hb.state}`)}
 // 7) quick short-flick back-and-forth crossovers do not stick in meet
 {let switches=0,last=1,bounces=0;const m={name:'quickCross',dur:4.2,release:9,stand:[2,0],start(){},pose(t,c,F){F.head.p.set(2,1.7,0);const[L,R]=F.hands;
    let rz=.24,ry=.98,lz=-.24,ly=.98;
    if(t>=.3&&t<.5)ry=.98-.22*Math.sin((t-.3)/.2*Math.PI);
    // rapid 15 cm sideways flicks every ~0.75 s (R->L->R->L->R)
    for(const[t0,hand]of[[.95,1],[1.7,0],[2.45,1],[3.2,0]])if(t>=t0&&t<t0+.22){const u=(t-t0)/.22,s=Math.sin(u*Math.PI);if(hand)rz=.24-.16*s;else lz=-.24+.16*s}
    orient(R.q,1,0,0,0,-1,0);R.p.set(2.32,ry,rz);R.grip=R.trig=0;
    orient(L.q,1,0,0,0,-1,0);L.p.set(2.32,ly,lz);L.grip=L.trig=0}};
  const W=world(m,pro);W.ball.on('floor',()=>{if(W.hb.state=='dribble')bounces++});
  W.run(4.1,()=>{if(W.hb.state=='dribble'&&W.hb.hand!==last){switches++;last=W.hb.hand}return false});
  ok('quick short-flick crossovers switch reliably without sticking',switches>=4&&bounces>=5&&W.hb.state=='dribble',`switches ${switches}, bounces ${bounces}, hand ${W.hb.hand}`)}
 // 8) close-range layups keep a natural arc (not 70°+ moonballs) and go in cleanly off the glass or rim
 {const spots=[['right block',HX-1.25,.85],['left block',HX-1.25,-.85],['front close',HX-1.55,.35]],rows=[];
  for(const[label,x,z]of spots)for(const[tn,o]of[['pro',pro],['rookie',rk]]){
   const dx=HX-x,dz=-z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;
   const m={name:`lay_${label}`,dur:1.5,release:.82,stand:[x-.4,z],start(){},pose(t,c,F){F.head.p.set(x-.2,1.7,z);const[L,R]=F.hands;
     const u=Math.min(1,Math.max(0,(t-.52)/.3)),s=1-Math.cos(Math.PI/2*u);orient(R.q,ux,.8,uz,0,1,0);
     // natural scoop layup ~50 deg at 3.2 m/s toward hoop/glass
     R.p.set(x-.15+ux*.28*s,2.05+.36*s,z+uz*.28*s);R.grip=R.trig=t<.84?1:0;
     orient(L.q,1,0,0,0,-1,0);L.p.set(x-.3,1.2,z-.25);L.grip=L.trig=0}};
   const a=attempt(m,o),deg=a.release?a.release.arc*57.3:0;
   rows.push({label,tn,made:a.made,deg,kind:a.release?.kind})}
  const madeN=rows.filter(r=>r.made).length,arcsOk=rows.every(r=>r.kind=='shot'&&r.deg>42&&r.deg<67);
  ok('close-range layups keep natural arc (<67°) and score cleanly',arcsOk&&madeN>=5,`${madeN}/${rows.length} made | `+rows.map(r=>`${r.label}(${r.tn}): ${r.made?'IN':'MISS'} ${r.deg.toFixed(0)}°`).join(', '))}}

// ---------------------------------------------------------------- cost
{const m=SHOTS.freethrow,W=world(m,{tuning:TUNE.rookie,err:{speed:.04,yaw:.03,pitch:0,release:0},noise:quiet});let worst=0,sum=0,n=0;const step=W.hb.step.bind(W.hb);
 W.hb.step=dt=>{const a=performance.now();step(dt);const d=performance.now()-a;worst=Math.max(worst,d);sum+=d;n++};W.run(m.dur);
 let w2=0;for(const[p,v]of[[[HX-2,2.4,1.4],[1.6,4.2,-1.2]],[[HX-7,2.2,.5],[4.5,7,-.2]],[[HX-4,2.1,0],[3.5,5.5,.3]]]){const a=performance.now();assistShot(p,v,[0,0,15],1,.09);w2=Math.max(w2,performance.now()-a)}
 console.log(`     cost on this machine: hands step mean ${(sum/n).toFixed(3)} ms, release frame ${worst.toFixed(1)} ms, worst assist solve tried ${w2.toFixed(1)} ms`)}

// ---------------------------------------------------------------- calibration: a player whose arm is not the default
console.log('--- calibration (player needs gain 1.38, default assumes 1.15; their free throws vary 3% in speed, 1.1° in direction)');
const human=()=>({speed:gauss()*.03,yaw:gauss()*.02,pitch:gauss()*.02,release:gauss()*.015});
function calibrate(gain){let calib=null,cal=null,shots=0;
 for(let i=0;i<20&&!cal;i++){const m=SHOTS.freethrow,W=world(m,{gain,err:human()});if(calib)W.hb.calib=calib;else calib=W.hb.calibrate();W.run(m.dur);shots++;const r=W.releases[0];if(r?.cal?.done)cal=r.cal.result}
 return{cal,shots}}
// what a perfect calibration would say: the ratio a clean, errorless free throw shows
const ideal=(()=>{const m=SHOTS.freethrow,W=world(m,{gain:1.38,noise:quiet});W.run(m.dur);return{v:1,src:'controller',gain:1.38*(W.ctx.m.V*1.38)/(W.releases[0].speed/1.15*1.38),yaw:0,n:99,spread:0}})();
const cals=Array.from({length:12},()=>calibrate(1.38)),errs=cals.map(c=>c.cal?(c.cal.gain/ideal.gain-1)*100:99),rms=Math.hypot(...errs)/Math.sqrt(errs.length);
for(const i of[0,1])if(!world(MOTIONS.dribble,{noise:quiet}).tracker.hand[i].on)ok('both controllers tracked',false,'hand '+i);
ok('calibration finishes',cals.every(c=>c.cal),`in ${Math.min(...cals.map(c=>c.shots))}-${Math.max(...cals.map(c=>c.shots))} shots`);
ok('calibrated gain is close',rms<2.5,`rms error ${rms.toFixed(2)}% over ${cals.length} calibrations, worst ${Math.max(...errs.map(Math.abs)).toFixed(1)}% (ideal gain ${ideal.gain.toFixed(3)})`);
function pct(motion,N,o,sd){let made=0,swish=0;for(let i=0;i<N;i++){
  const err={speed:gauss()*sd[0]/100,yaw:gauss()*sd[1]*Math.PI/180,pitch:gauss()*sd[1]*Math.PI/180,release:gauss()*.018};
  const a=attempt(motion,{...o,err});if(a.made){made++;if(!a.W.events.some(e=>e.k=='rim'||e.k=='board'))swish++}}
 return{p:made/N*100,swish:swish/N*100}}
for(const[label,cal]of[['uncalibrated',null],...[0,1,2].map(i=>[`own calibration #${i+1} (${errs[i].toFixed(1)}% off)`,cals[i].cal]),['ideal calibration',ideal]]){
 const a=pct(SHOTS.freethrow,50,{gain:1.38,cal},[1,.5]),b=pct(SHOTS.freethrow,50,{gain:1.38,cal,tuning:TUNE.pro},[1,.5]);
 console.log(`     free throws, steady player, ${label.padEnd(32)} sim ${a.p.toFixed(0).padStart(3)}%   pro ${b.p.toFixed(0).padStart(3)}%`)}

// ---------------------------------------------------------------- difficulty curve
const N=+process.env.N||200,LEVELS=[[0,0],[1,.5],[2,1],[3.5,2],[5,3],[8,5],[12,7]];
console.log(`--- make % (${N} attempts each; motion error sd = speed %, direction °; release timing sd 18 ms, 1 mm + 0.3° tracking noise, 3% bad frames; ideal calibration)`);
console.log('shot       error       sim(0)   pro(default)  rookie');
for(const name of['freethrow','three','layup']){const curve={};
 for(const sd of LEVELS){const row=[];for(const tn of['sim','pro','rookie']){seed=1000+sd[0]*10;const r=pct(SHOTS[name],N,{tuning:TUNE[tn],cal:ideal,gain:1.38},sd);(curve[tn]||(curve[tn]=[])).push(r.p);row.push(`${r.p.toFixed(0).padStart(3)}%`)}
  console.log(`${name.padEnd(10)} ${String(sd[0]).padStart(4)}% ${String(sd[1]).padStart(3)}°   ${row.join('      ')}`)}
 ok(`${name}: assist only helps`,curve.pro.every((p,i)=>p>=curve.sim[i]-8)&&curve.rookie.every((p,i)=>p>=curve.pro[i]-8));
 ok(`${name}: error matters at every level`,curve.sim[0]>curve.sim[6]+25&&curve.rookie[0]>curve.rookie[6])}
console.log(fails?`${fails} FAILED`:'all passed');process.exit(fails?1:0);
