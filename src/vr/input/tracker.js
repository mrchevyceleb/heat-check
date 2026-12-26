// Head, controllers and tracked hands -> court space: palm pose, velocity, spin, buttons, haptics, crouch and hop.
// Samples are kept in tracked (rig-local) space, so walking and snap turns never look like hand speed.
import * as THREE from 'three';
import {FEEL} from './haptics.js';

const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const N=40;                              // samples kept per hand, ~0.55 s
const vA=V(),vB=V(),vC=V(),vD=V(),qA=Q(),qB=Q(),mA=new THREE.Matrix4();
const pts=Array.from({length:N},V),der=Array.from({length:N},V),spd=new Float32Array(N),tim=new Float64Array(N),idx=new Int16Array(N);
// wrist, then five a finger; the thumb has no intermediate, so its distal fills two places
const JOINTS=['wrist','thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-phalanx-distal','thumb-tip',
 ...['index','middle','ring','pinky'].flatMap(f=>['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'].map(j=>`${f}-finger-${j}`))];
const fitM=new Float64Array(28),row=new Float64Array(4);
const jp=JOINTS.map(V),hf=V(),ha=V(),hn=V(),hc=V(),hu=V(),hr=V(),hb=V();

// palm frame inside the grip frame (WebXR: -Z toward the thumb, +X out of the back of the right hand, +Y up the arm):
// palm -Z = fingers, palm -Y = out of the palm, palm X = right
// (index 0 is left, whose grip +X comes out of the palm instead)
// A handle lies slantwise across a fist, thumb end forward: a straight wrist points between straight off the handle and
// where the controller points (45 degrees apart on a Quest 3). Without the slant every wrist is drawn bent to the little finger
const SLANT=.45,sc=Math.cos(SLANT),ss=Math.sin(SLANT);
export const GRIP_TO_PALM=[-1,1].map(sx=>Q().setFromRotationMatrix(mA.makeBasis(V().set(0,-ss*sx,sc*sx),V().set(sx,0,0),V().set(0,sc,ss))));
export const OFFSET=[V().set(-.022,.015,0),V().set(.022,.015,0)];

export class Hand{
 constructor(i){this.i=i;this.on=false;this.src='controller';this.p=V();this.palm=this.p;this.q=Q();this.v=V();this.w=V();this.n=V().set(0,-1,0);
  this.f=V().set(0,0,-1);this.r=V().set(1,0,0);this.curl=0;this.grip=0;this.trig=0;this.stick={x:0,y:0};this.lost=1;this.gamepad=null;
  this.fingers=Array.from({length:5},()=>new Float32Array(6));
  this.now={a:false,b:false,stick:false,trig:false,grip:false};this.was={...this.now};
  this.buf=new Float64Array(N*8);this.head=0;this.count=0;this.bad=0;this.lp=V();this.lq=Q();this.lv=V();this.lw=V();
  this.rigp=V();this.rigq=Q();this.rigv=V();this.queue=[];this.clock=0}
 hit(name){return this.now[name]&&!this.was[name]}
 held(name){return this.now[name]}
 pulse(strength,ms){const g=this.gamepad;if(!g)return;const s=clamp(strength,0,1);
  try{const a=g.hapticActuators&&g.hapticActuators[0];if(a&&a.pulse)a.pulse(s,ms)?.catch?.(()=>{});else g.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:s})?.catch?.(()=>{})}catch{}}
 // a named shape from haptics.js; the first beat goes out on this very frame
 feel(name,k=1){this.queue.length=0;for(const[d,s,ms]of FEEL[name](clamp(k,0,1)))if(d)this.queue.push({at:this.clock+d/1000,s,ms});else this.pulse(s,ms)}

 at(k){return((this.head-this.count+k+N*2)%N)*8} // k-th oldest sample
 push(t,p,q){const o=this.head*8,b=this.buf;b[o]=t;b[o+1]=p.x;b[o+2]=p.y;b[o+3]=p.z;b[o+4]=q.x;b[o+5]=q.y;b[o+6]=q.z;b[o+7]=q.w;this.head=(this.head+1)%N;if(this.count<N)this.count++}
 // least-squares velocity of pts[i0..i1] against tim
 static slope(i0,i1,out){out.set(0,0,0);const n=i1-i0+1;if(n<2)return out;let mt=0;for(let i=i0;i<=i1;i++)mt+=tim[i];mt/=n;let d=0;for(let i=i0;i<=i1;i++){const u=tim[i]-mt;d+=u*u;out.addScaledVector(pts[i],u)}return out.multiplyScalar(d>1e-9?1/d:0)}
 // angular velocity (tracked space) between two samples
 spinBetween(i0,i1,out){const b=this.buf,a=this.at(i0),c=this.at(i1),dt=b[c]-b[a];if(dt<=1e-4)return out.set(0,0,0);
  qA.set(b[c+4],b[c+5],b[c+6],b[c+7]).multiply(qB.set(-b[a+4],-b[a+5],-b[a+6],b[a+7]));if(qA.w<0)qA.set(-qA.x,-qA.y,-qA.z,-qA.w);
  const l=Math.hypot(qA.x,qA.y,qA.z),k=l<1e-6?2:2*Math.atan2(l,qA.w)/l;return out.set(qA.x,qA.y,qA.z).multiplyScalar(k/dt)}
 /* Least-squares cubic through pts[i0..i1] around time t0, then the fastest moment of that curve between a and b.
    A fit this wide shrugs off per-frame tracking noise that would swamp a slope between neighbours. */
 static peakFit(i0,i1,t0,a,b,outV,outP){const M=fitM;M.fill(0);
  for(let i=i0;i<=i1;i++){const u=(tim[i]-t0)*20,p=pts[i];row[0]=1;row[1]=u;row[2]=u*u;row[3]=u*u*u;for(let r=0;r<4;r++){for(let c=0;c<4;c++)M[r*7+c]+=row[r]*row[c];M[r*7+4]+=row[r]*p.x;M[r*7+5]+=row[r]*p.y;M[r*7+6]+=row[r]*p.z}}
  for(let c=0;c<4;c++){const d=M[c*7+c];if(Math.abs(d)<1e-12)return false;for(let r=0;r<4;r++){if(r==c)continue;const k=M[r*7+c]/d;for(let j=c;j<7;j++)M[r*7+j]-=k*M[c*7+j]}}
  for(let r=0;r<4;r++)for(let j=4;j<7;j++)M[r*7+j]/=M[r*7+r];
  let best=-1,u=0;for(let k=0;k<=16;k++){const x=(a+(b-a)*k/16)*20,vx=M[11]+2*M[18]*x+3*M[25]*x*x,vy=M[12]+2*M[19]*x+3*M[26]*x*x,vz=M[13]+2*M[20]*x+3*M[27]*x*x,s=vx*vx+vy*vy+vz*vz;if(s>best){best=s;u=x}}
  for(let j=0;j<3;j++){const c0=M[4+j],c1=M[11+j],c2=M[18+j],c3=M[25+j],ax=j?j>1?'z':'y':'x';outV[ax]=(c1+2*c2*u+3*c3*u*u)*20;outP[ax]=c0+c1*u+c2*u*u+c3*u*u*u}
  return u/20}
 /* How fast a point fixed to this palm was thrown. off is in the palm frame (a held ball's centre).
    Takes the fastest moment of the last 0.14 s (or `back`), because fingers open a little after the arm peaks; if the
    hand has clearly stopped since, takes what it is doing now. Looking further back, an arm still held up or out where the
    swing took it has not stopped but finished: the swing counts, from where the hand is. Writes out.v, out.w (court space), out.speed, out.peak,
    out.lag (s since that moment) and out.at (where the point was then, court space). */
 motion(off,out,back=.14){const b=this.buf,n=Math.min(this.count,back>.14?N:22),first=this.count-n;out.v.set(0,0,0);out.w.set(0,0,0);out.speed=out.peak=out.lag=0;if(n<3)return out;
  for(let i=0;i<n;i++){const o=this.at(first+i);tim[i]=b[o];qA.set(b[o+4],b[o+5],b[o+6],b[o+7]);pts[i].copy(off).applyQuaternion(qA).add(vA.set(b[o+1],b[o+2],b[o+3]))}
  const now=tim[n-1];let k=-1;
  for(let i=0;i<n;i++){Hand.slope(Math.max(0,i-2),Math.min(n-1,i+2),der[i]);spd[i]=der[i].length();if(tim[i]>=now-back&&(k<0||spd[i]>spd[k]))k=i}
  const last=Hand.slope(Math.max(0,n-4),n-1,vB),v=out.v;out.speed=last.length();out.peak=spd[k];
  let far=0,end=0;if(back>.14&&der[k].y>-.3*spd[k])for(let i=k+1;i<n;i++){end=vA.subVectors(pts[i],pts[k]).dot(der[k])/spd[k];far=Math.max(far,end)}
  const pulledBack=last.y<-.45||far>.06&&end<.25*far;
  const stopped=now-tim[k]>.085&&out.speed<.4*spd[k]&&(back<=.14||spd[k]<1.1||der[k].y<=-.3*spd[k]||pulledBack);let when=now;
  if(stopped){v.copy(last);out.at.copy(pts[n-1]);k=n-1}
  else{v.copy(der[k]);out.at.copy(pts[k]);when=tim[k];
   let i0=k,i1=k;while(i0>0&&tim[k]-tim[i0-1]<=.085)i0--;while(i1<n-1&&tim[i1+1]-tim[k]<=.07)i1++;
   if(i1-i0>=5){const u=Hand.peakFit(i0,i1,tim[k],-.028,Math.min(.028,tim[i1]-tim[k]),v,out.at);if(u!==false)when=tim[k]+u}}
  this.spinBetween(first+Math.max(0,k-2),first+Math.min(n-1,k+2),out.w);
  if(now-when>.1){when=now;out.at.copy(pts[n-1])} // long ago: it leaves the hand where the hand is
  out.lag=Math.max(0,now-when);out.at.applyQuaternion(this.rigq).add(this.rigp);
  v.applyQuaternion(this.rigq).add(this.rigv);out.w.applyQuaternion(this.rigq);return out}

 // a new pose in tracked space. Rejects one-frame glitches and never draws velocity across a gap.
 sample(t,dt,p,q){const gap=this.lost>.1;if(gap){this.count=0;this.bad=0}
  else if(this.count){const last=this.at(this.count-1),b=this.buf,since=t-b[last];
   vD.set(b[last+1],b[last+2],b[last+3]);const jump=vD.distanceTo(p),off=vD.addScaledVector(this.lv,since).distanceTo(p);
   if(off>.18&&jump/since>9||jump/since>18){if(++this.bad<3){this.lost+=dt;this.coast(dt);return}this.count=0}}
  this.bad=0;this.lost=0;this.on=true;this.lp.copy(p);this.lq.copy(q);this.push(t,p,q);
  let m=0;for(let i=this.count-1;i>=0&&m<6;i--,m++)if(t-this.buf[this.at(i)]>.046)break;
  if(m>=2){const b=this.buf,i0=this.count-m;for(let i=0;i<m;i++){const o=this.at(i0+i);tim[i]=b[o];pts[i].set(b[o+1],b[o+2],b[o+3])}Hand.slope(0,m-1,this.lv);this.spinBetween(Math.max(0,this.count-4),this.count-1,this.lw)}
  else{this.lv.set(0,0,0);this.lw.set(0,0,0)}}
 // tracking lost: carry on for a moment, then fade out
 coast(dt){const k=Math.max(0,1-this.lost/.15);this.lp.addScaledVector(this.lv,dt*k);this.lv.multiplyScalar(Math.exp(-dt*6));this.lw.multiplyScalar(Math.exp(-dt*12));if(this.lost>.4){this.on=false;for(const k in this.now)this.now[k]=false;this.curl=this.grip=this.trig=this.stick.x=this.stick.y=0}}   // a sleeping controller must not keep you walking
 button(name,value){this.now[name]=value>(this.now[name]?.4:.6)}

 // finger segments for a controller, curling toward the palm
 synth(){const sx=this.i?1:-1,a=this.curl*.45,c=Math.cos(a),s=Math.sin(a);
  this.fingers[0].set([-sx*.032,0,.015, -sx*.082,-.01-this.curl*.03,-.035]);
  for(let i=1;i<5;i++){const x=sx*(i-2.5)*.019,len=[0,.08,.09,.084,.066][i];this.fingers[i].set([x,0,-.04, x,-s*len,-.04-c*len])}}
}

export class Tracker{
 constructor(){this.t=0;this.hand=[new Hand(0),new Hand(1)];
  this.head={p:V(),q:Q(),v:V(),stand:0,crouch:0,hop:null};
  this.rigp=V();this.rigq=Q();this.rigv=V();this.rigp0=V();this.rigq0=Q();this.hasRig=false;
  this.seen=[false,false];this.hy=0;this.still=0;this.air=0;this.rise=[];this.hopped={v:0,t:0};this.lhead=V();this.lhv=V();this.pilot=null}
 // the rig is about to jump (teleport, sub): do not read that as hand speed
 cut(){this.hasRig=false}
 // take the current head height as standing height
 calibrate(){this.head.stand=Math.max(1,this.hy)}
 update(dt,frame,app){this.t+=dt;const t=this.t;dt=Math.max(dt,1e-4);
  for(const h of this.hand){h.clock=t;Object.assign(h.was,h.now);while(h.queue.length&&h.queue[0].at<=t){const e=h.queue.shift();h.pulse(e.s,e.ms)}}
  const ref=app.renderer.xr.getReferenceSpace();this.head.hop=null;
  if(!frame||!ref){for(const h of this.hand){h.lost+=dt;h.coast(dt)}return}
  app.rig.updateWorldMatrix(true,false);app.rig.matrixWorld.decompose(this.rigp,this.rigq,vA);
  this.rigv.subVectors(this.rigp,this.rigp0).divideScalar(dt);
  if(!this.hasRig||this.rigp.distanceTo(this.rigp0)>.4||this.rigq.angleTo(this.rigq0)>.25)this.rigv.set(0,0,0); // teleport or snap turn
  this.rigp0.copy(this.rigp);this.rigq0.copy(this.rigq);this.hasRig=true;
  if(this.pilot){this.runPilot(t,dt);return}
  const viewer=frame.getViewerPose(ref);if(viewer)this.headPose(t,dt,viewer.transform);
  const seen=this.seen;seen[0]=seen[1]=false;
  for(const src of frame.session.inputSources){const i=src.handedness=='left'?0:src.handedness=='right'?1:-1;if(i<0)continue;
   const h=this.hand[i];h.gamepad=src.gamepad||null;
   if(src.hand)seen[i]=this.joints(h,t,dt,src.hand,frame,ref);else if(src.gripSpace)seen[i]=this.controller(h,t,dt,src,frame,ref)}
  for(const h of this.hand){if(!seen[h.i]){h.lost+=dt;h.coast(dt)}this.place(h)}}
 headPose(t,dt,tr){const H=this.head,p=tr.position,y=p.y,q=tr.orientation;
  if(!H.stand){H.stand=Math.max(1,y);this.hy=y;this.lhead.copy(p)}
  vB.subVectors(p,this.lhead).divideScalar(dt);if(vB.length()>8)vB.set(0,0,0);this.lhv.lerp(vB,clamp(dt*30,0,1));this.lhead.copy(p);this.hy=y;const vy=this.lhv.y;
  // standing height only ever rises while the head is at rest, so a jump cannot raise it
  this.still=Math.abs(vy)<.12?this.still+dt:0;if(this.still>.6&&y>H.stand)H.stand=y;
  H.crouch=clamp((H.stand-y-.06)/.42,0,1);
  this.rise.push(vy);if(this.rise.length>12)this.rise.shift();
  if(this.air>0){this.air+=dt;if(this.air>.25&&y<H.stand+.01)this.air=0}
  // standing up from a crouch slows before full height; a jump goes through it at speed
  else if(vy>.6&&y>H.stand+.035){this.air=dt;this.hopped.v=Math.max(...this.rise);this.hopped.t=t;H.hop=this.hopped}
  H.p.copy(p).applyQuaternion(this.rigq).add(this.rigp);H.q.set(q.x,q.y,q.z,q.w).premultiply(this.rigq);H.v.copy(this.lhv).applyQuaternion(this.rigq).add(this.rigv)}
 controller(h,t,dt,src,frame,ref){const gp=src.gamepad;
  if(gp){const b=gp.buttons;h.trig=b[0]?.value||0;h.grip=b[1]?.value||0;h.button('trig',h.trig);h.button('grip',h.grip);
   h.now.stick=!!b[3]?.pressed;h.now.a=!!b[4]?.pressed;h.now.b=!!b[5]?.pressed;h.stick.x=gp.axes[2]||0;h.stick.y=gp.axes[3]||0}
  // an estimated (IMU) position still counts: that is all there is while the controller is behind your back
  const pose=frame.getPose(src.gripSpace,ref);if(!pose)return false;
  const g=pose.transform,o=g.orientation;qA.set(o.x,o.y,o.z,o.w);vA.copy(OFFSET[h.i]).applyQuaternion(qA).add(g.position);
  h.src='controller';h.curl=Math.max(h.grip*.85,h.trig*.6);h.synth();h.sample(t,dt,vA,qA.multiply(GRIP_TO_PALM[h.i]));return true}
 joints(h,t,dt,hand,frame,ref){
  for(let k=0;k<JOINTS.length;k++){const j=frame.getJointPose(hand.get(JOINTS[k]),ref);if(!j)return false;jp[k].copy(j.transform.position)}
  const wrist=jp[0],mid=jp[1+2*5+1],f=hf.subVectors(mid,wrist),len=f.length();f.normalize();
  const across=ha.subVectors(jp[1+1*5+1],jp[1+4*5+1]).normalize(),n=h.i?hn.crossVectors(across,f):hn.crossVectors(f,across);n.normalize();
  const c=hc.copy(wrist).addScaledVector(f,len*.62).addScaledVector(n,.014);
  const up=hu.copy(n).negate(),right=hr.crossVectors(up,hb.copy(f).negate()).normalize(),back=hb.crossVectors(right,up);
  qA.setFromRotationMatrix(mA.makeBasis(right,up,back));qB.copy(qA).invert();
  // finger segments from the real joints, and how far each is curled (chord over bone length)
  let curl=0;
  for(let k=0;k<5;k++){const o=1+k*5,meta=jp[o],prox=jp[o+1],inter=jp[o+2],dist=jp[o+3],tip=jp[o+4];
   if(k){const bone=meta.distanceTo(prox)+prox.distanceTo(inter)+inter.distanceTo(dist)+dist.distanceTo(tip);curl+=clamp((.97-meta.distanceTo(tip)/(bone||1))/.5,0,1)/4}
   vB.subVectors(prox,c).applyQuaternion(qB);vC.subVectors(tip,c).applyQuaternion(qB);const s=h.fingers[k];s[0]=vB.x;s[1]=vB.y;s[2]=vB.z;s[3]=vC.x;s[4]=vC.y;s[5]=vC.z}
  h.src='hand';h.curl=curl;h.grip=curl;h.trig=clamp((.07-jp[5].distanceTo(jp[10]))/.05,0,1);h.now.grip=curl>(h.now.grip?.1:.2);h.button('trig',h.trig);h.now.a=h.now.b=h.now.stick=false;h.stick.x=h.stick.y=0;
  h.sample(t,dt,c,qA);return true}
 // dev/playtest autopilot: feeds synthetic rig-local head & controller state through the real tracker pipeline
 runPilot(t,dt){const p=typeof this.pilot=='function'?this.pilot(t,dt,this):this.pilot;if(!p)return;
  if(p.head){const hp=p.head.p,hq=p.head.q;this.headPose(t,dt,{position:vA.set(hp[0],hp[1],hp[2]),orientation:qA.set(hq[0],hq[1],hq[2],hq[3])})}
  for(let i=0;i<2;i++){const h=this.hand[i],s=p.hands?.[i];
   if(!s||s.on===false){h.lost+=dt;h.coast(dt);this.place(h);continue}
   h.src='controller';h.trig=s.trig??0;h.grip=s.grip??0;h.button('trig',h.trig);h.button('grip',h.grip);
   h.now.stick=!!s.stick;h.now.a=!!s.a;h.now.b=!!s.b;h.stick.x=s.sx??0;h.stick.y=s.sy??0;
   h.curl=Math.max(h.grip*.85,h.trig*.6);h.synth();
   qA.set(s.q[0],s.q[1],s.q[2],s.q[3]);vA.set(s.p[0],s.p[1],s.p[2]);
   if(!s.palm){vA.add(vB.copy(OFFSET[i]).applyQuaternion(qA));qA.multiply(GRIP_TO_PALM[i])}
   h.sample(t,dt,vA,qA);this.place(h)}}
 // rig-local -> court
 place(h){h.rigp.copy(this.rigp);h.rigq.copy(this.rigq);h.rigv.copy(this.rigv);
  h.p.copy(h.lp).applyQuaternion(this.rigq).add(this.rigp);h.q.copy(h.lq).premultiply(this.rigq);
  h.v.copy(h.lv).applyQuaternion(this.rigq).add(this.rigv);h.w.copy(h.lw).applyQuaternion(this.rigq);
  h.r.set(1,0,0).applyQuaternion(h.q);h.n.set(0,-1,0).applyQuaternion(h.q);h.f.set(0,0,-1).applyQuaternion(h.q)}
}
