// Keeps a real person's throws, so the shot help can be tuned against a real arm: the path of both hands and the head for
// the 0.6 s up to the release and 0.1 s after, what the hands did and what was launched, how it was read and where it
// went. Grabs that failed and throws the ball never left the hands for are kept too. It stays in this browser
// (hcvr_throws) until Save log puts it in the performance file (debug/perf.js); nothing is sent anywhere.
// A frame only writes numbers into a fixed ring. A record is built when something happens, stored between plays.
import * as THREE from 'three';
import {HX} from '../../court.js';
import {landing,HELP} from './aim.js';

const KEY='hcvr_throws',MOST=200,BYTES=850e3,FRAMES=128,BEFORE=.6,AFTER=.1;
// a frame: dt, head (place, turn), each hand (place, turn, squeeze, flags), the rig (place, heading), the virtual jump,
// and who had the ball (bit per hand holding, then the throwing hand).
// In the file each is a whole number of these units, written as its change since the frame before
const HAND=[1e4,1e4,1e4,1e4,1e4,1e4,1e4,100,1],UNIT=[1e4,1e4,1e4,1e4,1e4,1e4,1e4,1e4,...HAND,...HAND,1e4,1e4,1e4,1e4,1e3,1e3,1],K=UNIT.length;
const ring=new Float32Array(FRAMES*K),when=new Float64Array(FRAMES),q=new THREE.Quaternion(),at=new THREE.Vector3(),watch=[null,null],heard=new WeakSet();
let items=[],dirty=false,n=0,last=0,who=null,due=null,air=null,incoming=null,kept=null,swung=false,thrown=-9,saved=-99;
try{items=JSON.parse(localStorage.getItem(KEY))||[]}catch{}

export const throws=()=>items;
export function flush(){if(!dirty)return;dirty=false;let s=JSON.stringify(items);
 while(s.length>BYTES&&items.length>1){items.splice(0,Math.ceil(items.length/10));s=JSON.stringify(items)}
 try{localStorage.setItem(KEY,s)}catch{}}
function add(rec){items.push(rec);if(items.length>MOST)items.shift();dirty=true;return rec}
const round=(a,d=3)=>Array.from(a,x=>+x.toFixed(d));
const idle=seat=>!!seat?.remote;

function sample(hb){const T=hb.tracker,seat=hb.owner?.vr,f=n%FRAMES,o=f*K,p=T.lhead;
 ring[o]=Math.min(.05,T.t-last);ring[o+1]=p.x;ring[o+2]=p.y;ring[o+3]=p.z;
 q.copy(T.rigq).invert().multiply(T.head.q);ring[o+4]=q.x;ring[o+5]=q.y;ring[o+6]=q.z;ring[o+7]=q.w;
 for(let i=0;i<2;i++){const h=T.hand[i],a=o+8+i*9,l=h.lp,r=h.lq;ring[a]=l.x;ring[a+1]=l.y;ring[a+2]=l.z;ring[a+3]=r.x;ring[a+4]=r.y;ring[a+5]=r.z;ring[a+6]=r.w;
  ring[a+7]=h.src=='hand'?h.curl:Math.max(h.grip,h.trig);ring[a+8]=(h.on?1:0)|(hb.h[i].closed?2:0)|(h.now.a?4:0)}
 ring[o+26]=T.rigp.x;ring[o+27]=T.rigp.y;ring[o+28]=T.rigp.z;ring[o+29]=2*Math.atan2(T.rigq.y,T.rigq.w);ring[o+30]=seat?.jumpY||0;ring[o+31]=seat?.jumpV||0;ring[o+32]=hb.h[0].in|hb.h[1].in<<1|hb.hand<<2;
 when[f]=last=T.t;n++}

// the frames since `from`
function pack(from){let start=n;while(start>0&&start>n-FRAMES&&when[(start-1)%FRAMES]>=from)start--;
 const prev=new Int32Array(K),bytes=[];
 for(let f=start;f<n;f++){const o=(f%FRAMES)*K;for(let k=0;k<K;k++){const x=Math.round(ring[o+k]*UNIT[k]),d=x-prev[k];prev[k]=x;let z=(d<<1)^(d>>31);for(;z>127;z>>>=7)bytes.push(z&127|128);bytes.push(z)}}
 return btoa(String.fromCharCode(...bytes))}
export function unpack(text){const s=atob(text),v=new Int32Array(K),out=[];
 for(let i=0;i<s.length;){for(let k=0;k<K;k++){let z=0,shift=0,b;do{b=s.charCodeAt(i++);z|=(b&127)<<shift;shift+=7}while(b&128);v[k]+=(z>>>1)^-(z&1)}
  const x=Array.from(v,(c,k)=>c/UNIT[k]);
  out.push({dt:x[0],head:{p:x.slice(1,4),q:x.slice(4,8)},hands:[8,17].map(a=>({p:x.slice(a,a+3),q:x.slice(a+3,a+7),squeeze:x[a+7],on:!!(v[a+8]&1),closed:!!(v[a+8]&2),a:!!(v[a+8]&4)})),
   rig:x.slice(26,29),yaw:x[29],jumpY:x[30],jumpV:x[31],held:v[32]})}
 return out}

// where a launch comes down through the rim's height, cm: long (+) or short, right (+) or left of the ring
export function off(p,v,w,side){const L=landing(p,v,w);if(!L)return null;const dx=side*HX-p[0],dz=-p[2],d=Math.hypot(dx,dz)||1,x=L[0]-p[0],z=L[1]-p[2];
 return[Math.round(((x*dx+z*dz)/d-d)*100),Math.round((z*dx-x*dz)/d*100)]}

// from HandBall.fire, once the match has had the ball. hv, hw: what the hands did; miss: the arm's usual miss before this
export function threw(hb,r,hv,hw,miss,cal,measured){const seat=hb.owner?.vr,T=hb.tracker;if(idle(seat))return;
 thrown=T.t;if(r.kind=='dribble'&&r.p.y<T.head.p.y)return; // an ordinary bounce is not a throw
 finish();const M=seat?.M,f=M?.flt,t=hb.tuning,app=seat?.app,side=hb.side||Math.sign(r.v.x)||1,p=r.p.toArray(),v=r.v.toArray(),w=r.w.toArray(),Q=r.quality;
 const rec=add({type:'throw',at:Date.now(),mode:app?.modeName??'title',read:r.kind,match:f&&f.by===hb.owner&&f.t===0?`${f.type} ${f.kind??''}`.trim():'nothing',measured,calibrating:!!r.cal,
  hand:r.hand,src:T.hand[r.hand].src,side,p:round(p),handV:round(hv),handW:round(hw,2),raw:round(r.raw),v:round(v),w:round(w,2),
  dist:+Math.hypot(side*HX-p[0],p[2]).toFixed(2),contest:+hb.guard.toFixed(3),arc:+(Q.arc*57.3).toFixed(1),speed:+Q.speed.toFixed(2),assist:+(Q.assist*57.3).toFixed(2),
  off:off(p,v,w,side),offRaw:off(p,r.raw,w,side),made:false,rim:0,board:0,blocked:false,stand:+T.head.stand.toFixed(3),miss:+miss.toFixed(4),
  cal:cal&&{gain:cal.gain,yaw:cal.yaw},cone:+hb.cone('shot',p,side).toFixed(5),tuning:{shot:t.shot,pass:t.pass,catch:t.catch,dribble:t.dribble,catchRadius:t.catchRadius,dribbleRadius:t.dribbleRadius,passCone:t.passCone,cone:t.cone},
  preset:app?.save?.data?.settings?.preset,sliders:t.sliders&&{...t.sliders},help:{...HELP}});
 due={rec,from:T.t-BEFORE,until:T.t+AFTER,n:n+1};air={rec,hb,until:T.t+4}}
function finish(){if(!due)return;due.rec.f=pack(due.from);due.rec.after=n-due.n;due=null;dirty=true}
function landed(){if(!air)return;if(air.hb.owner?.vr?.M?.flt?.blkBy)air.rec.blocked=true;air=null;dirty=true}
function listen(ball){heard.add(ball);const hit=fn=>()=>{if(air?.hb.ball===ball){fn(air.rec);dirty=true}};
 ball.on('score',hit(r=>r.made=true));ball.on('rim',hit(r=>r.rim++));ball.on('board',hit(r=>r.board++));ball.on('floor',landed);ball.on('catch',landed)}

const near=(hb,i)=>hb.pocket(i,at).distanceTo(hb.ball.s); // palm to ball
// a squeeze by the ball, or a pass to you, that did not end with the ball in your hands
function grabs(hb){const T=hb.tracker,b=hb.ball,s=b.s,M=hb.owner?.vr?.M;
 for(let i=0;i<2;i++){const g=watch[i];
  if(hb.holding){watch[i]=null;continue}
  if(g){g.near=Math.min(g.near,near(hb,i));if(T.t>g.until){const{until,...rec}=g;add({...rec,near:+rec.near.toFixed(2)});watch[i]=null}}
  else if(hb.h[i].squeezed&&T.t-thrown>.5&&!(b.holder&&b.holder!==hb.owner)&&near(hb,i)<.9)
   watch[i]={type:'grab',at:Date.now(),hand:i,near:near(hb,i),ball:+Math.hypot(s.vx,s.vy,s.vz).toFixed(1),blocked:hb.h[i].blocked,until:T.t+.35}}
 const f=M?.flt;
 if(!hb.holding&&f?.type=='pass'&&f.to===hb.owner){if(incoming?.flt!==f)incoming={flt:f,near:9,closed:false};
  incoming.near=Math.min(incoming.near,near(hb,0),near(hb,1));incoming.closed||=hb.h[0].closed||hb.h[1].closed}
 else if(incoming){if(!hb.holding&&M?.ball.holder!==hb.owner)add({type:'grab',at:Date.now(),pass:true,near:+incoming.near.toFixed(2),closed:incoming.closed});incoming=null}}

// a throwing motion the ball stayed in the hands through: a hand opened on the move, or a swing that stopped dead up high
function stuck(hb){const T=hb.tracker,s=hb.ball.s;
 if(!hb.holding||hb.pending){kept=null;swung&&=hb.holding;return}
 for(let i=0;i<2;i++)if(!kept&&hb.h[i].opened&&T.hand[i].lv.lengthSq()>2.25)kept={why:'opened',hand:i,until:T.t+.3};
 if(!kept&&!swung&&hb.peak>2.8&&s.y>T.head.p.y-.1&&Math.hypot(s.vx-T.rigv.x,s.vy-T.rigv.y,s.vz-T.rigv.z)<hb.peak*.35){swung=true;kept={why:'swung',hand:hb.hand,until:T.t+.1}}
 if(kept&&T.t>=kept.until){add({type:'kept',at:Date.now(),why:kept.why,hand:kept.hand,peak:+hb.peak.toFixed(1),closed:[hb.h[0].closed,hb.h[1].closed],stand:+T.head.stand.toFixed(3),f:pack(T.t-BEFORE-AFTER)});kept=null}}

// once per tracked frame, from HandBall.step
export function frame(hb){const T=hb.tracker,seat=hb.owner?.vr,M=seat?.M;
 if(idle(seat)||T.t===last)return;
 if(who!==hb){who=hb;n=0;due=incoming=kept=null;watch.fill(null)}
 if(!heard.has(hb.ball))listen(hb.ball);
 sample(hb);
 if(due&&T.t>=due.until)finish();
 if(air&&T.t>air.until)landed();
 grabs(hb);stuck(hb);
 // writing storage can drop a frame: only with play stopped, or (shooting around) with the ball out of your hands
 if(dirty&&!due&&!air&&!hb.holding&&(M&&!M.practice?M.phase!=='live':T.t-thrown>2&&T.t-saved>15)){saved=T.t;flush()}}
