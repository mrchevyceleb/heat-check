// The ball the human touches: src/ball.js flight plus palms, fingers and bodies, and contact events.
import * as THREE from 'three';
import {Ball,H,G,MASS,touch,capsule} from '../../ball.js';
import {BR} from '../../court.js';

const shape=hand=>({hand,on:false,ghost:0,quiet:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,
 r:[1,0,0],u:[0,1,0],b:[0,0,1],                 // palm frame in court space: right, back of hand, toward the wrist
 fingers:Array.from({length:5},()=>new Float32Array(6))}); // five segments in that frame: knuckle xyz, tip xyz

export class PhysBall extends Ball{
 constructor(){super();this.listeners={};this.grip=null;this.dribbling=this.driven=false;this.hands=[shape(0),shape(1)];
  // other people: {ax,ay,az,bx,by,bz,r, vx,vy,vz, owner}; whoever owns the players fills this
  this.capsules=[];this.evt={p:new THREE.Vector3(),v:0,impulse:0,hand:null,owner:null};this.u=[0,0,0]}
 on(type,fn){(this.listeners[type]||(this.listeners[type]=[])).push(fn);return()=>{const l=this.listeners[type],i=l.indexOf(fn);if(i>=0)l.splice(i,1)}}
 // the event object is reused: copy anything you keep
 emit(type,v=0,impulse=0,hand=null,owner=null){const l=this.listeners[type];if(!l)return;const e=this.evt;e.p.set(this.s.x,this.s.y,this.s.z);e.v=v;e.impulse=impulse;e.hand=hand;e.owner=owner;for(const f of l)f(e)}
 get still(){return!!this.grip||!!this.holder&&!this.dribbling}
 free(v,bs,w){this.grip=null;this.dribbling=this.driven=false;super.free(v,bs,w)}
 /* In a dribble the hands step the ball themselves (the match may leave a held ball alone),
    and the match's own update later in the same frame then does nothing. */
 drive(dt){this.driven=false;this.update(dt,this.ev);this.driven=true}
 update(dt,ev){if(this.driven){this.driven=false;this.ev=ev;return}super.update(dt,ev)}
 // momentum change since the substep began, gravity taken out
 jolt(){const s=this.s,u=this.u;return MASS*Math.hypot(s.vx-u[0],s.vy-u[1]+G*H,s.vz-u[2])}
 hit(k,v,s){super.hit(k,v,s);this.emit(k,v,this.jolt())}
 sub(){const s=this.s,u=this.u;u[0]=s.vx;u[1]=s.vy;u[2]=s.vz;super.sub();
  for(const h of this.hands)if(h.on)this.palm(h);
  for(const c of this.capsules){u[0]=s.vx;u[1]=s.vy-G*H;u[2]=s.vz;const v=capsule(s,c.ax,c.ay,c.az,c.bx,c.by,c.bz,c.r,.45,.55,c.vx||0,c.vy||0,c.vz||0);
   if(v>.4)this.emit('body',v,this.jolt(),null,c.owner)}}
 palm(h){const s=this.s,back=this.acc,px=h.x-h.vx*back,py=h.y-h.vy*back,pz=h.z-h.vz*back; // the hand is where it was at this instant of the frame
  const dx=s.x-px,dy=s.y-py,dz=s.z-pz,d2=dx*dx+dy*dy+dz*dz;h.quiet+=H;
  if(h.ghost){h.ghost+=H;if(h.ghost>.07&&d2>(BR+.07)**2)h.ghost=0;else if(h.ghost>.3)h.ghost=0;return} // the ball is leaving this hand
  if(d2>.12)return;const{r,u,b}=h,q=this.u;q[0]=s.vx;q[1]=s.vy-G*H;q[2]=s.vz;
  // skin yields: a hand driving into the ball gives it life, a still or receiving hand takes it away
  const drive=-(h.vx*u[0]+h.vy*u[1]+h.vz*u[2]),e=drive>.5?.5:.2;
  // palm: a rounded disc just under the skin
  let n=dx*u[0]+dy*u[1]+dz*u[2],ox=dx-n*u[0],oy=dy-n*u[1],oz=dz-n*u[2];const o=Math.hypot(ox,oy,oz);if(o>.045){const k=.045/o;ox*=k;oy*=k;oz*=k}
  let cx=px+ox+u[0]*.012,cy=py+oy+u[1]*.012,cz=pz+oz+u[2]*.012;
  let v=touch(s,cx,cy,cz,.012,e,.9,h.vx+h.wy*(cz-pz)-h.wz*(cy-py),h.vy+h.wz*(cx-px)-h.wx*(cz-pz),h.vz+h.wx*(cy-py)-h.wy*(cx-px));
  for(let i=0;i<5;i++){const f=h.fingers[i];
   const ax=px+r[0]*f[0]+u[0]*f[1]+b[0]*f[2],ay=py+r[1]*f[0]+u[1]*f[1]+b[1]*f[2],az=pz+r[2]*f[0]+u[2]*f[1]+b[2]*f[2];
   const ex=px+r[0]*f[3]+u[0]*f[4]+b[0]*f[5],ey=py+r[1]*f[3]+u[1]*f[4]+b[1]*f[5],ez=pz+r[2]*f[3]+u[2]*f[4]+b[2]*f[5];
   cx=(ax+ex)/2-px;cy=(ay+ey)/2-py;cz=(az+ez)/2-pz;
   v=Math.max(v,capsule(s,ax,ay,az,ex,ey,ez,.009,e,.9,h.vx+h.wy*cz-h.wz*cy,h.vy+h.wz*cx-h.wx*cz,h.vz+h.wx*cy-h.wy*cx))}
  if(v>0){const fresh=h.quiet>.06;h.quiet=0;if(fresh&&v>.25)this.emit('palm',v,this.jolt(),h.hand)}}
}
