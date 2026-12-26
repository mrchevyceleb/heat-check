// A scripted player for the real game (vr.html), driven through the Quest 3 emulator one 72 Hz frame at a time.
// tools/vr/scenes/hands-game.mjs builds this and injects it. Everything it does is hands, stick and A; it only sets
// the scene up (where you stand, who has the ball) through the match.
import * as THREE from 'three';
import {GRIP_TO_PALM,OFFSET} from '../input/tracker.js';
import {solveSwish} from '../phys/aim.js';
import {orient,path,smooth} from '../phys/motions.js';
import {unpack,off} from '../phys/throwlog.js';
import {lob} from '../../ball.js';
import {HX,BR,RIM_Y} from '../../court.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),UP=V(0,1,0),DT=1/72,G=9.81;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,TOUCH=BR+.004;
// two dice: one for the trembling of a hand (drawn every frame), one for how badly each throw is thrown (drawn once a
// throw), so that the same seed gives the same arm whatever the frames did
const dice=x=>()=>(x=(x*16807)%2147483647)/2147483647,normal=r=>Math.sqrt(-2*Math.log(r()+1e-12))*Math.cos(6.2831853*r());
const rnd=dice(7),gauss=()=>normal(rnd);let wild=dice(1009);const slip=()=>normal(wild);
export const seed=n=>{wild=dice(1009+n*7919);for(let i=0;i<8;i++)wild()};

/* People. eye: real eye height. gain: how much faster the ball they mean goes than their hand moves. arc (deg), up (release
   above the eyes), reach (release ahead of them), TA/TD (arm speeds up / slows, s), snap (wrist, rad/s), gap (palm to ball
   centre of the other hand; touching is .12), guide: when the other hand opens. err: speed %, direction deg, release ms. */
export const PEOPLE={
 average:{eye:1.68,hand:1,gain:1.18,arc:50,up:.45,reach:.33,TA:.22,TD:.18,snap:10,gap:.125,guide:'early',err:[2,1,18]},
 tallLefty:{eye:1.85,hand:0,gain:1.32,arc:46,up:.5,reach:.3,TA:.26,TD:.2,snap:9,gap:.16,guide:'together',err:[2.5,1.3,22]},
 smallQuick:{eye:1.52,hand:1,gain:1.05,arc:56,up:.42,reach:.28,TA:.17,TD:.15,snap:12,gap:.2,guide:'late',err:[3,1.5,28]},
 wideHands:{eye:1.75,hand:1,gain:1.45,arc:53,up:.36,reach:.4,TA:.24,TD:.18,snap:8,gap:.26,guide:'shut',err:[2.5,1.2,22]},
 beginner:{eye:1.62,hand:1,gain:1.25,arc:43,up:.3,reach:.42,TA:.3,TD:.22,snap:2,gap:.18,guide:'shut',err:[6,4,55]},
};

const mat=new THREE.Matrix4(),one=V(1,1,1);let offsets;
const hand=()=>({p:V(0,1,0),q:Q(),grip:0});
export const frame=()=>({head:{p:V(0,1.7,0),q:Q()},hands:[hand(),hand()],stick:[0,0],a:false});
// room-space palms -> what the emulator wants: the grip pose, then the pointing ray iwer is driven by
function write(F,still){const X=window.XRD,tremble=still?0:1;/* a replayed hand brings its own tremble */offsets||=['left','right'].map(n=>new THREE.Matrix4().fromArray(IWER.metaQuest3.controllerConfig.layout[n].gripOffsetMatrix).invert());
 X.position.set(F.head.p.x,F.head.p.y,F.head.p.z);X.quaternion.set(F.head.q.x,F.head.q.y,F.head.q.z,F.head.q.w);
 for(const[i,name]of['left','right'].entries()){const h=F.hands[i],c=X.controllers[name],q=Q().setFromAxisAngle(V(gauss(),gauss(),gauss()).normalize(),gauss()*.005*tremble).multiply(h.q).multiply(GRIP_TO_PALM[i].clone().invert());
  const p=h.p.clone().add(V(gauss(),gauss(),gauss()).multiplyScalar(.001*tremble)).sub(OFFSET[i].clone().applyQuaternion(q));
  mat.compose(p,q,one).multiply(offsets[i]);mat.decompose(p,q,V());c.position.set(p.x,p.y,p.z);c.quaternion.set(q.x,q.y,q.z,q.w);
  c.updateButtonValue('squeeze',h.grip);c.updateButtonValue('trigger',h.grip)}
 X.controllers.left.updateAxes('thumbstick',F.stick[0],F.stick[1]);X.controllers.right.updateButtonValue('a-button',F.a?1:0)}
export function step(F,ms,still){write(F,still);window.CLOCK.step(ms)}
export function run(F,seconds,script,until){for(let t=0;t<seconds;t+=DT){script?.(t,F);step(F);if(until?.(t))return t}return null}

const P=()=>window.VR.play,me=()=>P().user.cur,hands=()=>P().user.hands;
const toRoom=v=>V(v.x,v.y,v.z).applyMatrix4(window.VR.rig.matrixWorld.clone().invert()),turn=v=>v.clone().applyQuaternion(window.VR.rig.quaternion.clone().invert());
const palmAt=(h,ball,gap=TOUCH)=>h.p.copy(ball).sub(V(0,-gap,-.015).applyQuaternion(h.q));
const aim=(h,f,n)=>orient(h.q,f.x,f.y,f.z,n.x,n.y,n.z);
// which way the player faces: at a court point, level, in room space
function facing(pt){const t=toRoom(pt),H=window.XRD.position;const F=V(t.x-H.x,0,t.z-H.z).normalize();return{F,R:V(-F.z,0,F.x)}}
const look=(F,dir,pitch=0)=>F.head.q.setFromEuler(new THREE.Euler(pitch,Math.atan2(-dir.x,-dir.z),0,'YXZ'));
const combo=(...a)=>a.reduce((s,[v,k])=>s.addScaledVector(v,k),V(0,0,0));

/* A shot at the hoop from where the player really is. o: {jump: press A so the release is near the top, walk: seconds of
   stick before the throw}. Returns the script for run(), planned like a person aims: by eye, as the arm starts. */
export function shotScript(who,o={}){const p=PEOPLE[who],s=p.hand?1:-1,T0=.85,TR=T0+p.TA,off=1-p.hand,
  e={speed:slip()*p.err[0]/100,yaw:slip()*p.err[1]*Math.PI/180,pitch:slip()*p.err[1]*Math.PI/180,release:slip()*p.err[2]/1000};
 let plan=null,set=null,old=null,left=null,now=0;
 const rise=()=>{const r=me().r.vrt;return .28+(.75-.28)*clamp((r-30)/69,0,1)},apex=()=>Math.sqrt(2*rise()/G);
 const think=()=>{const hoop=V(me().side*HX,RIM_Y,0),{F,R}=facing(hoop),H=window.XRD.position.clone();H.y=p.eye;
   const eyes=window.VR.tracker.head.p.clone(),rigv=window.VR.tracker.rigv.clone();
   // where the eyes will be at the release
   const ahead=Math.max(0,TR-now),u0=window.VR.play.user;
   if(o.jump)eyes.y+=u0.jumpY?Math.max(0,u0.jumpV*ahead-G*ahead*ahead/2):rise()*.93;
   eyes.x+=rigv.x*ahead;eyes.z+=rigv.z*ahead;
   const Fc=F.clone().applyQuaternion(window.VR.rig.quaternion),Rc=R.clone().applyQuaternion(window.VR.rig.quaternion),rp=combo([eyes,1],[Fc,p.reach],[Rc,.12*s],[UP,p.up]);
   const th=p.arc*Math.PI/180,to=V(hoop.x-rp.x,0,hoop.z-rp.z).normalize(),guess=[to.x*Math.cos(th)*7,Math.sin(th)*7,to.z*Math.cos(th)*7],
    u=solveSwish([rp.x,rp.y,rp.z],guess,[-to.z*16,0,to.x*16],me().side)||guess;
   const arm=turn(V(u[0],u[1],u[2])).divideScalar(p.gain) // by eye: nobody feels the stick's speed, so nobody allows for it
   ,el=Math.atan2(arm.y,Math.hypot(arm.x,arm.z))+e.pitch,az=Math.atan2(arm.z,arm.x)+e.yaw,Va=arm.length()*(1+e.speed);
   return{u,rp,F,R,H,V:Va,dir:V(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),rel:combo([F,p.reach],[R,.12*s],[UP,p.up])}};
 const script=(t,F)=>{now=t;
  const setFor=q=>combo([q.H,1],[q.rel,1],[q.dir,-q.V*p.TA/2]);
  if(!plan){plan=think();set=setFor(plan)}
  if(t>=T0-.08&&!plan.late){old=set;plan={...think(),late:true};set=setFor(plan)} // as the arm starts, judge it again: nobody aims from where they were
  const{F:fw,R,H,V:Va,dir}=plan;look(F,fw,.15);F.head.p.copy(H);
  F.stick=o.walk&&t>T0-o.walk&&t<TR+.05?[0,-1]:[0,0];
  F.a=!!o.jump&&t>TR-apex()+e.release*.5&&t<TR-apex()+.1;
  const chest=combo([H,1],[fw,.3],[R,.08*s],[UP,-.45]),ball=chest.clone().lerp(old?old.clone().lerp(set,smooth((t-T0+.08)/.08)):set,smooth((t-.25)/.45));
  if(t>T0)ball.copy(set).addScaledVector(dir,path(t-T0,Va,p.TA,p.TD));
  const phi=2.62-path(t-T0,p.snap,p.TA,p.TD),S=F.hands[p.hand],Gd=F.hands[off];
  aim(S,combo([fw,Math.cos(phi)],[UP,Math.sin(phi)]),combo([fw,Math.sin(phi)],[UP,-Math.cos(phi)]));palmAt(S,ball);S.grip=t<TR+e.release?1:0;
  const open={early:TR-.03,together:TR+gauss()*.012,late:TR+.12,shut:99}[p.guide]+e.release;
  aim(Gd,combo([fw,.35],[UP,1]),R.clone().multiplyScalar(s));
  if(t<open||!left){palmAt(Gd,ball,p.gap);if(t>=open)left=Gd.p.clone()}
  else Gd.p.copy(left).addScaledVector(R,-s*Math.min(.12,(t-open)*.8));
  Gd.grip=t<open?1:0};
 return{script,TR,dur:TR+.3,planned:()=>plan&&{u:plan.u,rp:plan.rp,e},now:()=>now}}

// holding it at the chest, waiting for the next one: the hands come down from wherever they are, as hands do
export function holdScript(who,toward,grip=1){const p=PEOPLE[who],s=p.hand?1:-1,off=1-p.hand,goal=[hand(),hand()];return(t,F)=>{const{F:fw,R}=facing(toward()),H=V(window.XRD.position.x,p.eye,window.XRD.position.z);look(F,fw,0);F.head.p.copy(H);
 const ball=combo([H,1],[fw,.3],[R,.08*s],[UP,-.45]),S=goal[p.hand],Gd=goal[off];
 aim(S,combo([fw,-.87],[UP,.5]),combo([fw,.5],[UP,.87]));palmAt(S,ball);aim(Gd,combo([fw,.35],[UP,1]),R.clone().multiplyScalar(s));palmAt(Gd,ball,p.gap);
 for(const i of[0,1]){const h=F.hands[i],d=goal[i].p.clone().sub(h.p),m=1.4*DT;if(d.length()>m)d.setLength(m);h.p.add(d);h.q.rotateTowards(goal[i].q,5*DT);h.grip=grip}F.stick=[0,0];F.a=false}}
export const hoop=()=>V(me().side*HX,1.3,0);
// bounce it beside you: push down off the hip, let go, and keep pushing with an open hand
export function dribbleScript(who){const p=PEOPLE[who];return(t,F)=>{const{F:fw,R}=facing(hoop()),H=V(window.XRD.position.x,p.eye,window.XRD.position.z),u=Math.max(0,t-.6)%.62,k=t<.6?0:u<.16?u/.16:Math.max(0,1-(u-.16)/.3);
 look(F,fw,-.5);F.head.p.copy(H);F.stick=[0,0];F.a=false;
 for(const i of[0,1]){const h=F.hands[i],side=i?1:-1,on=i===p.hand,goal=on?combo([H,1],[fw,.35],[R,.28*side],[UP,-.7-.26*k]):combo([H,1],[R,.25*side],[UP,-.85]);
  aim(h,fw,on?V(0,-1,0):R.clone().multiplyScalar(-side));const d=goal.sub(h.p),m=3.5*DT;if(d.length()>m)d.setLength(m);h.p.add(d);h.grip=on&&t<.68?1:0}}}

// a two-hand chest pass at a team mate's chest
export function passScript(who,mate){const p=PEOPLE[who],TA=.2,TD=.16,T0=.55,TR=T0+TA,e={speed:slip()*p.err[0]/100,yaw:slip()*p.err[1]*Math.PI/180,pitch:slip()*p.err[1]*Math.PI/180,release:slip()*p.err[2]/2000};let plan=null,from0=null;
 const script=(t,F)=>{if(!plan||t<T0-.1){const eyes=window.VR.tracker.head.p,T=Math.max(.45,Math.hypot(mate.x-eyes.x,mate.z-eyes.z)/8.5),k=TR-t+T*.8, // watch them until the push starts, and lead them
    cap=Math.min(1,2/(Math.hypot(mate.vx,mate.vz)*k||1)),chest=V(mate.x+mate.vx*k*cap,1.3*mate.sc,mate.z+mate.vz*k*cap), // nobody leads a sprinter by more than a couple of metres
    {F:fw,R}=facing(chest),H=V(window.XRD.position.x,p.eye,window.XRD.position.z),
    from=combo([eyes,1],[fw.clone().applyQuaternion(window.VR.rig.quaternion),.55],[UP,-.35]),d=Math.hypot(chest.x-from.x,chest.z-from.z),
    u=turn(V(...lob([from.x,from.y,from.z],[chest.x,chest.y,chest.z],Math.max(.45,d/8.5),1))),el=Math.atan2(u.y,Math.hypot(u.x,u.z))+e.pitch,az=Math.atan2(u.z,u.x)+e.yaw;
   plan={aimed:`me ${me().x.toFixed(1)},${me().z.toFixed(1)} eyes ${eyes.x.toFixed(1)},${eyes.z.toFixed(1)} aimed at ${chest.x.toFixed(1)},${chest.z.toFixed(1)} (mate then ${mate.x.toFixed(1)},${mate.z.toFixed(1)} doing ${Math.hypot(mate.vx,mate.vz).toFixed(1)})`,fw,R,H,V:u.length()*(1+e.speed)/(1+(p.gain-1)*clamp(.5+el,.5,1)),dir:V(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),from:combo([H,1],[fw,.55],[UP,-.35])}}
  const{fw,R,H,V:Va,dir,from}=plan;look(F,fw,0);F.head.p.copy(H);const set=from.clone().addScaledVector(dir,-Va*TA/2),ball=set.clone();
  if(t<T0)ball.copy(combo([H,1],[fw,.3],[UP,-.45])).lerp(set,smooth((t-.15)/.3));else ball.addScaledVector(dir,path(t-T0,Va,TA,TD));
  from0||=F.hands.map(h=>({p:h.p.clone(),q:h.q.clone()}));const k=smooth(t/.35);
  for(const i of[0,1]){const h=F.hands[i],s=i?-1:1;aim(h,combo([fw,.6],[UP,.8]),R.clone().multiplyScalar(s));palmAt(h,ball,Math.max(TOUCH,p.gap));
   h.p.lerpVectors(from0[i].p,h.p.clone(),k);h.q.slerpQuaternions(from0[i].q,h.q.clone(),k);h.grip=t<TR+e.release+(i?0:.008)?1:0}};
 return{script,TR,dur:TR+.3,aimed:()=>plan?.aimed}}

/* A team mate is passing to you. how: what a person does about it.
   up-open / up-fist / up-side: one hand raised, held there (up-side: palm turned in, as a controller sits). up-reach: raised, then both go to the ball and squeeze.
   chest-open: both hands out at the chest, never squeezed. chest-squeeze: squeezed as it arrives. reach: follow it with
   both hands and squeeze. down: arms at your sides. */
export function catchScript(who,how,passer){const p=PEOPLE[who];
 return(t,F)=>{const{F:fw,R}=facing(V(passer.x,1.3,passer.z)),H=V(window.XRD.position.x,p.eye,window.XRD.position.z),b=P().M.ball.s,ball=toRoom(V(b.x,b.y,b.z)),flying=!hands().holding&&P().M.flt?.type==='pass';
  look(F,fw,0);F.head.p.copy(H);F.stick=[0,0];F.a=false;const near=ball.distanceTo(H);
  for(const i of[0,1]){const h=F.hands[i],side=i?1:-1,up=how.startsWith('up')&&i===p.hand;
   let goal=up?combo([H,1],[fw,.28],[R,.3*side],[UP,.3]):how.startsWith('up')||how==='down'?combo([H,1],[R,.25*side],[UP,-.85]):combo([H,1],[fw,.34],[R,.14*side],[UP,-.38]),grip=0;
   if(up)aim(h,UP,how==='up-side'?R.clone().multiplyScalar(-side):fw);else aim(h,combo([fw,.6],[UP,.8]),R.clone().multiplyScalar(-side));
   if(how==='up-fist'&&up)grip=1;
   if(flying&&near<2.2&&(how==='reach'||how==='up-reach')){goal=combo([ball,1],[R,.13*side],[fw,-.02]);aim(h,combo([fw,.3],[UP,1]),R.clone().multiplyScalar(-side))}
   if(flying&&near<1.4&&(how==='chest-squeeze'||how==='reach'||how==='up-reach'))grip=1;
   if(hands().holding){grip=1;goal=combo([H,1],[fw,.32],[R,.12*side],[UP,-.4])}
   const d=goal.sub(h.p),m=2.4*DT;if(d.length()>m)d.setLength(m);h.p.add(d);h.grip=grip}}}

// ---------------------------------------------------------------- setting the scene
const far=()=>{const s=me().side;P().M.all.filter(q=>q!==me()).forEach((q,i)=>q.place(-s*(9+i%5),(i<5?-1:1)*(2+i%5),0))};
export function stand(dist,angle=0,clear=true){const M=P().M,s=me().side;if(clear)far();
 const x=s*(HX-dist*Math.cos(angle)),z=dist*Math.sin(angle);me().place(x,z,Math.atan2(s*HX-x,-z));return{x,z}}
export function giveMe(){const M=P().M,h=me();M.phase='live';M.flt=null;M.ball.dribbling=false;hands().reset();P().user.ref.reset();M.take(h,'loose');M.ball.holder=h;M.sc=24;M.clock=Math.max(M.clock,600)}

// one throw of any kind, and everything that happened because of it
export function attempt(F,who,kind,o={}){const M=P().M,hb=hands(),log={releases:[],caughtAfter:0,score:false,rim:0,board:0,calls:[],flight:null};
 // contest: a defender that many metres off, between you and the ring, hand up, who goes up with your shot
 const foe=o.contest?M.on[1-me().team][0]:null,blocks=foe?.st.blk;let leapt=false;
 const guard=t=>{const h=me(),dx=h.side*HX-h.x,dz=-h.z,d=Math.hypot(dx,dz)||1,x=h.x+dx/d*o.contest,z=h.z+dz/d*o.contest,yaw=Math.atan2(h.x-x,h.z-z);
  if(t<a.TR-.36){foe.place(x,z,yaw);foe.hup=.3}else if(!leapt){leapt=true;foe.clear();foe.stun=0;foe.leap('contest',{face:yaw})}};
 const was=hb.onRelease,offs=[];hb.onRelease=r=>{const g=a.planned?.();log.raw||={p:r.p.toArray(),u:r.raw.slice(),w:r.w.toArray(),side:me().side,c:M.contest(me()).c,kind:r.kind,off:g?Math.hypot(r.p.x-g.rp.x,r.p.z-g.rp.z):0};log.releases.push({kind:r.kind,speed:+r.quality.speed.toFixed(2),arc:+(r.quality.arc*57.3).toFixed(0),depth:+(r.quality.depth*100).toFixed(0),side:+(r.quality.side*100).toFixed(0),assist:+(r.quality.assist*57.3).toFixed(1),jump:+P().user.jumpY.toFixed(2)});was?.(r);
   if(!log.why){const g=a.planned?.();if(g)log.err=[g.e.speed*100,(r.v.length()/Math.hypot(...g.u)-1)*100];const t=window.VR.tracker,h=V(me().side*HX,0,0),to=V(h.x-t.head.p.x,0,-t.head.p.z).normalize(),rel=q=>`${((q.x-t.head.p.x)*to.x+(q.z-t.head.p.z)*to.z).toFixed(2)}/${(q.y-t.head.p.y).toFixed(2)}`;log.why=g?`planned ${Math.hypot(...g.u).toFixed(2)} got ${r.v.length().toFixed(2)} m/s, vy ${g.u[1].toFixed(2)}/${r.v.y.toFixed(2)}, released ${Math.hypot(r.p.x-g.rp.x,r.p.z-g.rp.z).toFixed(2)} m level and ${(r.p.y-g.rp.y).toFixed(2)} m up from the plan, ${Math.hypot(r.p.x-h.x,r.p.z).toFixed(2)} m out, body ${Math.hypot(t.rigv.x,t.rigv.z).toFixed(1)} fwd ${t.rigv.y.toFixed(1)} up | plan ${Math.hypot(g.rp.x-h.x,g.rp.z).toFixed(2)} m out, let go at t=${a.now().toFixed(2)} (meant ${a.TR.toFixed(2)}), eyes ${Math.hypot(t.head.p.x-h.x,t.head.p.z).toFixed(2)} out, stick ${F.stick[1]} | from eyes toward hoop/up: ball ${rel(r.p)}, ball now ${rel(M.ball.s)}, palm ${rel(t.hand[r.hand].p)}, other ${rel(t.hand[1-r.hand].p)}, heading err ${(Math.atan2(h.x-t.head.p.x,-t.head.p.z)-P().user.heading()).toFixed(2)}`:''}
   log.flight??=M.flt?.type??'none';log.at??=hb.time};
 const hear=(k,fn)=>offs.push(M.ball.on(k,fn));
 hear('score',()=>log.score=true);hear('rim',()=>log.rim++);hear('board',()=>log.board++);hear('catch',()=>{if(log.releases.length&&hb.time-log.at<.45&&M.ball.grip===hb){log.caughtAfter++;log.back=`${(hb.time-log.at).toFixed(2)} s after release${log.score?', through the net':''}`}});  // later than that, somebody fed it back
 const msg=P().msg,a=kind==='pass'?passScript(who,o.mate):shotScript(who,o);
 const at=q=>`${q.x.toFixed(1)},${q.z.toFixed(1)}`,speed=q=>Math.hypot(q.vx,q.vz).toFixed(1);let gone=null;
 log.trace=[];run(F,a.dur,(t,F)=>{a.script(t,F);if(foe)guard(t);if(o.trace&&Math.abs(t-a.TR)<.12){const g=hb.h,T=window.VR.tracker;log.trace.push(`${(t-a.TR).toFixed(3)} ${hb.state}${hb.pending?'*':''} h${hb.hand} shut ${+g[0].closed}${+g[1].closed} in ${+g[0].in}${+g[1].in} ball ${Math.hypot(M.ball.s.vx-T.rigv.x,M.ball.s.vy-T.rigv.y,M.ball.s.vz-T.rigv.z).toFixed(1)} up ${(M.ball.s.vy-T.rigv.y).toFixed(1)} jumpY ${P().user.jumpY.toFixed(2)}`)}});
 // follow it: hold the follow-through a moment, then the hands come down, open
 const ours=()=>M.ball.holder&&M.ball.holder!==me()&&M.ball.holder.team===me().team;log.near=9;
 run(F,.25,null);const done=()=>{if(kind==='pass'){const b=M.ball.s;const m=o.mate,d=Math.hypot(b.x-m.x,b.y-1.3*m.sc,b.z-m.z);gone||={x:m.x,z:m.z,vx:m.vx,vz:m.vz};if(d<log.near){log.near=d;log.why=`mate at release ${at(gone)} doing ${speed(gone)} m/s, at closest ${at(m)} doing ${speed(m)} m/s (${m.act?.type??'running'}), ball there ${at(b)} height ${b.y.toFixed(1)} | ${a.aimed()}`}}return log.score||M.ball.s.y<.3||kind==='pass'&&ours()},rest=holdScript(who,kind==='pass'?()=>V(o.mate.x,1.3,o.mate.z):hoop,0);
 if(!done())run(F,3,rest,done);
 log.blocked=!!foe&&foe.st.blk>blocks;log.stillHeld=!log.releases.length&&hb.holding;log.got=kind==='pass'&&!!ours();if(P().msg!==msg)log.calls.push(P().msg);
 hb.onRelease=was;offs.forEach(f=>f())
 return log}

/* A throw out of a saved log (phys/throwlog.js), frame for frame through the emulator: the same hands and head, standing
   where they stood, with the calibration, sliders and contest it had. The same arm, so the same shot unless the code has
   changed since: that is how the help is tuned against a real one. */
export function replay(F,rec){const M=P().M,h=me(),hb=hands(),rig=window.VR.rig,frames=unpack(rec.f),tuning=hb.tuning,cal=hb.cal,on=hb.onRelease,got={releases:[],made:false,after:null};let at=0;
 const pose=g=>{rig.position.fromArray(g.rig);rig.quaternion.setFromAxisAngle(UP,g.yaw);rig.updateMatrixWorld(true);F.head.p.fromArray(g.head.p);F.head.q.fromArray(g.head.q);F.stick=[0,0];F.a=g.hands[1].a;
  g.hands.forEach((s,i)=>{F.hands[i].p.fromArray(s.p);F.hands[i].q.fromArray(s.q);F.hands[i].grip=s.closed?1:0})};
 far();window.VR.tracker.head.stand=rec.stand;hb.tuning={...tuning,...rec.tuning};hb.cal=rec.cal&&{...rec.cal,src:'controller'};M.contest=()=>({c:rec.contest,who:null});
 Object.defineProperty(h,'side',{get:()=>rec.side,configurable:true});
 pose(frames[0]);step(F,1000/72,true);giveMe();hb.give(rec.hand);
 for(let i=0;i<30;i++){pose(frames[0]);step(F,1000/72,true)}
 const held=()=>hb.h[0].in|hb.h[1].in<<1|hb.hand<<2,first=frames[0].held; // the same hands on it, the same one throwing
 hb.hand=first>>2;hb.h[0].in=!!(first&1);hb.h[1].in=!!(first&2);hb.state=(first&3)==3?'held2':'held1';
 hb.miss=rec.miss;P().user.jumpY=frames[0].jumpY;P().user.jumpV=frames[0].jumpV;
 const heard=M.ball.on('score',()=>got.made=true);
 hb.onRelease=r=>{const p=r.p.toArray(),v=r.v.toArray();got.after??=frames.length-1-at;got.releases.push({read:r.kind,p,v,raw:r.raw.slice(),off:off(p,v,r.w.toArray(),rec.side)});on?.(r)};
 for(const g of frames.slice(1)){at++;pose(g);step(F,g.dt*1000,true);if(!got.releases.length&&held()!=g.held)got.strayed??=`frame ${at} of ${frames.length} (${held()} for ${g.held})`}
 run(F,3,()=>pose(frames.at(-1)),()=>got.made||M.ball.s.y<.3);
 hb.onRelease=on;hb.tuning=tuning;hb.cal=cal;delete M.contest;delete h.side;heard();
 return got}

window.BOT={PEOPLE,seed,frame,step,run,shotScript,holdScript,dribbleScript,passScript,catchScript,stand,giveMe,attempt,replay,hoop,far};
