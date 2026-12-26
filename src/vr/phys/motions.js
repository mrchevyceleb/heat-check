// Scripted human motions, shared by the node check and the hands lab. Each one says, at time t, where the head
// and both palms are (court space) and how hard each hand grips. The player faces the +x hoop from `stand`.
import * as THREE from 'three';
import {HX,BR} from '../../court.js';
import {lob} from '../../ball.js';
import {solveSwish} from './aim.js';

const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),m4=new THREE.Matrix4();
const SEAT=new THREE.Vector3(0,-(BR+.004),-.015),EYE=1.7,clamp=(x,a,b)=>x<a?a:x>b?b:x;export const smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const f=V(),n=V(),r=V(),t1=V(),t2=V(),a=V(),b=V();

export const newFrame=()=>({head:{p:V(),q:Q().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/2)},
 hands:[0,1].map(()=>({p:V(),q:Q(),grip:0}))});
// palm orientation from where the fingers point and which way the palm faces
export function orient(q,fx,fy,fz,nx,ny,nz){f.set(fx,fy,fz).normalize();n.set(nx,ny,nz);n.addScaledVector(f,-n.dot(f)).normalize();r.crossVectors(n,f);
 return q.setFromRotationMatrix(m4.makeBasis(r,n.negate(),f.negate()))}
// put a palm so that a ball it holds would sit at `ball`
const under=(hand,ball)=>hand.p.copy(SEAT).applyQuaternion(hand.q).negate().add(ball);
// distance along the path while speed rises to V over Ta then dies over Td
export const path=(t,V0,Ta,Td)=>t<=0?0:t<Ta?V0*(t/2-Ta/(2*Math.PI)*Math.sin(Math.PI*t/Ta)):V0*Ta/2+(t-Ta>=Td?V0*Td/2:V0*((t-Ta)/2+Td/(2*Math.PI)*Math.sin(Math.PI*(t-Ta)/Td)));

/* A jumper or free throw. o: {x,z stand, arc (deg), up (release height), reach (release ahead of the eyes), walk [dx,dz] while shooting}
   ctx.err: {speed (fraction), yaw, pitch (rad), release (s)}; ctx.gain: ball speed this player's hand speed is worth */
export function shot(name,o){const TA=.22,TD=.18,T0=.85,TR=T0+TA,walk=o.walk||[0,0];
 const M={name,kind:'shot',dur:TR+.55,stand:[o.x,o.z],release:TR,
  start(ctx){const rp=[o.x+walk[0]+o.reach,o.up,o.z+walk[1]+.12],th=o.arc*Math.PI/180,yaw=Math.atan2(-rp[2],HX-rp[0]);
   const guess=[Math.cos(yaw)*Math.cos(th)*7,Math.sin(th)*7,Math.sin(yaw)*Math.cos(th)*7],spin=[-Math.sin(yaw)*16,0,Math.cos(yaw)*16];
   const u=solveSwish(rp,guess,spin,1)||guess,e=ctx.err,sp=Math.hypot(...u),el=Math.atan2(u[1],Math.hypot(u[0],u[2]))+e.pitch,az=Math.atan2(u[2],u[0])+e.yaw;
   const S=sp*(1+e.speed),vel=V().set(Math.cos(az)*Math.cos(el)*S,Math.sin(el)*S,Math.sin(az)*Math.cos(el)*S);
   // the arm supplies what the walking body does not, at this player's own scale
   const bodyV=V().set(walk[0]/TR,0,walk[1]/TR);const arm=vel.sub(bodyV).divideScalar(ctx.gain);
   ctx.m={rp:V().set(...rp),dir:arm.clone().normalize(),V:arm.length(),bodyV}},
  pose(t,ctx,F){const m=ctx.m,go=clamp(t,0,TR+.3),ox=o.x+m.bodyV.x*go,oz=o.z+m.bodyV.z*go;F.head.p.set(ox,EYE,oz);
   const back=m.V*TA/2,set=a.copy(m.rp).addScaledVector(m.dir,-back).add(t1.set(ox-o.x-walk[0],0,oz-o.z-walk[1])),chest=b.set(ox+.3,1.25,oz+.08);
   const ball=t2.copy(chest).lerp(set,smooth((t-.3)/.45));if(t>T0)ball.copy(set).addScaledVector(m.dir,path(t-T0,m.V,TA,TD));
   // wrist: cocked back under the ball, snapping through 10 rad/s at release
   const phi=2.62-path(t-T0,10,TA,TD),R=F.hands[1],L=F.hands[0];
   orient(R.q,Math.cos(phi),Math.sin(phi),0,Math.sin(phi),-Math.cos(phi),0);under(R,ball);R.grip=t<TR+.012+ctx.err.release?1:0;
   // guide hand on the side, off 30 ms early and left behind
   const open=TR-.03+ctx.err.release;const g=a.copy(set).addScaledVector(m.dir,path(Math.min(t,open)-T0,m.V,TA,TD)+(t>open?m.V*.04*(1-Math.exp(-(t-open)/.04)):0));
   if(t<=T0)g.copy(ball);orient(L.q,.35,1,0,0,0,1);under(L,g);if(t>open)L.p.z-=Math.min(.12,(t-open)*.8);L.grip=t<open?1:0}};
 return M}

// two-hand chest pass to a mate `dist` metres ahead
export function chestPass(dist=6,o={x:4,z:0}){const TA=.2,TD=.16,T0=.5,TR=T0+TA,mate={x:o.x+dist,y:1.3,z:o.z,vx:0,vz:0};
 return{name:'chestpass',kind:'pass',dur:TR+.5,stand:[o.x,o.z],release:TR,mate,
  start(ctx){const from=[o.x+.55,1.35,o.z],u=lob(from,[mate.x,mate.y,mate.z],Math.max(.55,dist/8.5),1),e=ctx.err;const sp=Math.hypot(...u)*(1+e.speed),el=Math.atan2(u[1],Math.hypot(u[0],u[2]))+e.pitch,az=Math.atan2(u[2],u[0])+e.yaw;
   ctx.m={from:V().set(...from),dir:V().set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),V:sp/(1+(ctx.gain-1)*clamp(.5+el,.5,1))}},
  pose(t,ctx,F){const m=ctx.m;F.head.p.set(o.x,EYE,o.z);const set=a.copy(m.from).addScaledVector(m.dir,-m.V*TA/2),ball=b.copy(set);
   if(t<T0)ball.set(o.x+.3,1.25,o.z).lerp(set,smooth((t-.15)/.3));else ball.addScaledVector(m.dir,path(t-T0,m.V,TA,TD));
   for(const i of[0,1]){const h=F.hands[i];orient(h.q,.6,.8,0,0,0,i?-1:1);under(h,ball);h.grip=t<TR+.012+ctx.err.release+(i?0:.008)?1:0}}}}

// a ball thrown to you: hands up, close them as it arrives (grip:false leaves it to catch assist)
export function catching(o={x:4,z:0,from:6,T:.75,hands:2,grip:true}){const at=V().set(o.x+.38,1.3,o.z+(o.hands==1?.15:0)),T0=.35,TA=T0+o.T;
 return{name:'catch',kind:'catch',dur:TA+.45,stand:[o.x,o.z],empty:true,
  start(ctx){ctx.m={thrown:false}},
  pose(t,ctx,F){const m=ctx.m;F.head.p.set(o.x,EYE,o.z);
   if(!m.thrown&&t>=T0){m.thrown=true;const e=ctx.err,from=[at.x+o.from,1.6,at.z+.8],aim=[at.x+e.yaw*1.5,at.y+e.pitch*1.5,at.z+e.speed];const s=ctx.ball.s;s.x=from[0];s.y=from[1];s.z=from[2];ctx.ball.free(lob(from,aim,o.T,1),1)}
   const give=smooth((t-TA)/.25)*.12,ball=b.copy(at);ball.x-=give;
   for(const i of[0,1]){const h=F.hands[i];if(o.hands==1){orient(h.q,0,1,0,1,0,0);under(h,ball);if(!i)h.p.set(o.x+.1,.9,o.z-.3)}else{orient(h.q,.6,.8,0,0,0,i?-1:1);under(h,ball)}
    h.grip=o.grip&&t>TA-.05+ctx.err.release&&(o.hands==2||i==1)?1:0}}}}

/* Dribbling, with the eyes closing the loop: the hand follows the bouncing ball, reaches for how high it will
   come, and pushes as it gets there. cross: after that many bounces push it across to the other hand. */
export function dribble(o={x:4,z:0,bounces:20,cross:0}){const h0=.98,dur=1+(o.bounces+2)*.62;
 return{name:o.cross?'crossover':'dribble',kind:'dribble',dur,stand:[o.x,o.z],bounces:o.bounces,
  start(ctx){ctx.m={act:1,push:-1,from:h0,rest:h0,t:0,n:0,x:[o.x+.35,o.x+.35],y:[.9,h0],z:[o.z-.3,o.z+.25],going:false,crossed:false};ctx.ball.on('floor',()=>{if(ctx.hb.state=='dribble')ctx.m.n++})},
  pose(t,ctx,F){const m=ctx.m,s=ctx.ball.s,dt=clamp(t-m.t,0,.05);m.t=t;F.head.p.set(o.x,EYE,o.z);
   for(const i of[0,1]){const h=F.hands[i],live=i==m.act;h.grip=0;
    // across: the palm tilts toward the other side and sweeps over the ball for this one push
    orient(h.q,1,0,0,0,-1,m.going&&live?(i?-.5:.5):0);
    if(t<.45){ // the first one comes out of the hand
     if(i==1){const k=smooth((t-.25)/.18),ball=b.set(o.x+.35+k*(ctx.err.yaw||0),1-.3*k,o.z+.25+k*(ctx.err.pitch||0));under(h,ball);h.grip=t<.36?1:0;m.y[i]=h.p.y}else h.p.set(m.x[i],m.y[i],m.z[i]);continue}
    const follow=(tx,tz,sp)=>{if(o.blind)return;m.x[i]+=clamp(tx-m.x[i],-sp*dt,sp*dt);m.z[i]+=clamp(tz-m.z[i],-sp*dt,sp*dt)},lift=(y,sp)=>{m.y[i]+=clamp(y-m.y[i],-sp*dt,sp*dt)};
    if(live){follow(s.x-.015,s.z+(m.going?(i?1:-1)*(m.push<0?.09:.09-1.6*(t-m.push)):0),m.going?2.5:1.5);
     if(s.vy>.2)m.rest=clamp(s.y+s.vy*s.vy/19.62+BR+.04,.55,h0);
     if(m.push<0){lift(m.rest,1.4);if(o.cross&&!m.crossed&&m.n>=o.cross&&s.vy>.2)m.going=true; // tilt and get outside it before it arrives
      if(s.vy>.2&&s.y+BR>m.y[i]-.1){m.push=t;m.from=m.y[i]}}
     else{const u=t-m.push;m.y[i]=m.from-.22*(u<.16?smooth(u/.16):1-smooth((u-.16)/.2));if(u>.36)m.push=-1;
      if(m.going&&u>.2){m.going=false;m.crossed=true;m.act=1-m.act;m.push=-1}}}
    else{follow(o.x+.35,o.z+(i?.25:-.25),1.2);lift(m.crossed?.6:.9,1.4)}
    h.p.set(m.x[i],m.y[i],m.z[i])}}}}

// ball up past the eyes and back to the chest without letting go
export function pumpFake(o={x:4,z:0}){return{name:'pumpfake',kind:'fake',dur:1.5,stand:[o.x,o.z],
  start(){},pose(t,ctx,F){F.head.p.set(o.x,EYE,o.z);const up=smooth((t-.3)/.3)-smooth((t-.75)/.3),ball=b.set(o.x+.3,1.25+.6*up,o.z+.08);
   const R=F.hands[1],L=F.hands[0];orient(R.q,-.4,1,0,1,.5,0);under(R,ball);orient(L.q,.35,1,0,0,0,1);under(L,ball);R.grip=L.grip=1}}}

export const SHOTS={
 freethrow:shot('freethrow',{x:HX-4.19-.1,z:0,arc:52,up:2.15,reach:.35}),
 three:shot('three',{x:HX-7.5,z:-.6,arc:49,up:2.2,reach:.35}),
 layup:shot('layup',{x:HX-3.4,z:1.5,arc:62,up:2.5,reach:.4,walk:[1.6,-.3]}),
};
export const MOTIONS={...SHOTS,chestpass:chestPass(),catch:catching(),dribble:dribble(),crossover:dribble({x:4,z:0,bounces:14,cross:5})};
