// The nearest launch that goes in (or reaches a teammate), and how far an assist may bend toward it.
// Runs only at the instant of a release. Vectors here are [x,y,z].
import {H,G,fly,launch,lob,bounceLob,sim} from '../../ball.js';
import {HX,RIM_Y,BR,BBX} from '../../court.js';

export const SHOT_CONE=.09,PASS_CONE=.25;  // radians (and the same fraction of speed) at assist 1, when the tuning brings no cones
const clamp=(x,a,b)=>x<a?a:x>b?b:x,len=v=>Math.hypot(v[0],v[1],v[2]);
const probe={x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0};
// where a launch comes back down through rim height, or null if it never gets up there
export function landing(p,v,w){const s=probe;s.x=p[0];s.y=p[1];s.z=p[2];s.vx=v[0];s.vy=v[1];s.vz=v[2];s.wx=w[0];s.wy=w[1];s.wz=w[2];let up=s.y>RIM_Y;
 for(let t=0;t<4;t+=H){const x=s.x,y=s.y,z=s.z;fly(s);if(s.y>RIM_Y)up=true;else if(up&&s.vy<0){const k=(y-RIM_Y)/(y-s.y||1);return[x+(s.x-x)*k,z+(s.z-z)*k]}else if(s.y<0)break}return null}

// speed and heading that swish it, keeping the shooter's own arc as far as that arc can work
export function solveSwish(p,v,w,side){const dx=side*HX-p[0],dz=-p[2],d=Math.hypot(dx,dz)||1e-3,close=d<1.6;
 const arc=clamp(Math.atan2(v[1],Math.hypot(v[0],v[2])),close?.82:.76,close?1.22:1.15);
 for(const bump of[0,.07,-.07,.15]){const th=arc+bump,c=Math.cos(th),sn=Math.sin(th),q=d*Math.tan(th)-(RIM_Y-p[1]);
  let sp=q>.02?Math.sqrt(G*d*d/(2*c*c*q)):4,yaw=Math.atan2(dz,dx),ps=0,pe=0,found=false;const u=[0,0,0];
  for(let i=0;i<12;i++){u[0]=Math.cos(yaw)*c*sp;u[1]=sn*sp;u[2]=Math.sin(yaw)*c*sp;const L=landing(p,u,w);if(!L){sp*=1.07;continue}
   const ux=dx/d,uz=dz/d,along=(L[0]-p[0])*ux+(L[1]-p[2])*uz-d-.02,lat=(L[1]-p[2])*ux-(L[0]-p[0])*uz;
   if(Math.abs(along)<.015&&Math.abs(lat)<.015){found=true;break}
   const slope=ps&&Math.abs(sp-ps)>1e-4?(along-pe)/(sp-ps):2.3*d/sp;ps=sp;pe=along;sp=clamp(sp-along/(slope||1),sp*.85,sp*1.15);yaw-=lat/d}
  if(found&&sim(p,u,0,3,w).made)return u}
 return null}

// off the glass: aim around the mirror image of the ring and keep the ones that drop
export function solveBank(p,v,w,side){const xb=side*(BBX-BR),mx=2*xb-side*HX,k=(xb-p[0])/(mx-p[0]||1),zb=p[2]*(1-k);
 const th0=clamp(Math.atan2(v[1],Math.hypot(v[0],v[2])),.68,1.22),bs=Math.hypot(w[0],w[2])/(Math.PI*2);let best=null,bd=1e9;
 for(const th of[th0,clamp(th0+.14,.72,1.18),clamp(th0-.14,.64,1.18)]){
  for(const dy of[.24,.32,.4,.5,.62])for(const dz of[0,-.06,.06]){const u=launch(p,[xb,RIM_Y+dy,zb+dz],th,bs);u.length=3;const dist=Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);
   if(dist<bd&&sim(p,u,0,3,w).made){best=u;bd=dist}}
  if(best)return best}
 return null}

// turn v toward t by at most `cone` radians, and its speed by .6 of that fraction: touch stays the player's job
export function bend(v,t,cone){const a=len(v)||1,b=len(t)||1,dot=clamp((v[0]*t[0]+v[1]*t[1]+v[2]*t[2])/(a*b),-1,1),ang=Math.acos(dot),f=ang>cone?cone/ang:1,sp=a+clamp(b-a,-.6*cone*a,.6*cone*a);
 let x=v[0]/a,y=v[1]/a,z=v[2]/a;
 if(ang>1e-4){const k=Math.sin((1-f)*ang)/Math.sin(ang),j=Math.sin(f*ang)/Math.sin(ang);x=x*k+t[0]/b*j;y=y*k+t[1]/b*j;z=z*k+t[2]/b*j}
 return{v:[x*sp,y*sp,z*sp],bent:Math.hypot(ang*f,(sp-a)/a)}}

/* How much a shot is helped. An arm's "miss" is how far a throw was from the nearest one that goes in: radians, a
   speed error counting 1/.6 as much. A throw within reach of the help goes in, one just outside is nudged less and
   less, one twice as far out is left exactly as thrown. One fixed reach cannot serve everybody (the reach that gives a
   steady arm six in ten gives a beginner one in ten), so part of it follows the arm's own usual miss. A steadier arm
   still makes more. These are guesses until people throw: every one has a live knob in the debug menu. */
export const HELP={
 base:.004,   // reach every arm gets, however steady
 arm:.55,     // plus this share of the arm's usual miss
 contest:.7,  // share of the reach a full contest takes away
 far:.07,     // and this share per metre beyond a free throw
 rating:2,    // how hard the shooter's rating counts
 start:.045,lo:.012,hi:.11};  // the usual miss: before we know the arm, and its limits
const RATED=.093;             // the tuning's cone over its assist slider, for a shooter rated 93 (sliders.js)
export function reach(cone,assist,miss,d,contest){if(!(cone>0))return 0;const slider=assist||1;
 const dist=d<3.4?clamp(3.4/Math.max(1,d),1.05,2.6):clamp(1-HELP.far*(d-4.2),.65,1.06);
 return slider/.6*Math.pow(cone/slider/RATED,HELP.rating)*(HELP.base+HELP.arm*miss)*(1-HELP.contest*contest)*dist}
// the usual miss after one more throw: a running median, deaf to the odd wild one
export const usual=(miss,e)=>clamp(miss*(e>miss?1.12:1/1.12),HELP.lo,HELP.hi);

// {v: what leaves, bent, miss: how far off the throw was}, or null = no help, leave it exactly as it was thrown
export function assistShot(p,v,w,side,within){if(!(within>0))return null;const raw=sim(p,v,0,3,w);if(raw.made)return{v,bent:0,miss:0};
 const found=[solveSwish(p,v,w,side),raw.board||Math.hypot(side*HX-p[0],p[2])<2.8?solveBank(p,v,w,side):null].filter(Boolean);
 if(!found.length)return{v,bent:0,miss:1};const off=u=>Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);found.sort((a,b)=>off(a)-off(b));
 const t=found[0],a=len(v)||1,b=len(t)||1,e=Math.max(Math.acos(clamp((v[0]*t[0]+v[1]*t[1]+v[2]*t[2])/(a*b),-1,1)),Math.abs(b-a)/a/.6),
  pull=e<=within?e:within*(2-e/within);
 return{...pull>0?bend(v,t,pull):{v,bent:0},miss:e}}

/* A controller weighs nothing like a ball, so how hard to throw from each spot is not something your arm can feel. The
   help brings the power most of the way (share) to what this spot asks and lifts a flat arc into one that can go in.
   The line stays yours. lean is how far short or long this arm usually throws (a log ratio), taken out first, so the
   lower settings, which share less, are still fair to a soft or a strong arm. {v, off: how far this one was} */
export function settle(p,v,w,side,share,lean=0){
 const d=Math.hypot(side*HX-p[0],p[2]),sw=solveSwish(p,v,w,side),bk=d<2.8?solveBank(p,v,w,side):null;
 const a=len(v)||1;
 const angTo=u=>{const b=len(u)||1;return Math.acos(clamp((v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/(a*b),-1,1))};
 const t=sw&&bk?(angTo(bk)<angTo(sw)?bk:sw):(sw||bk);if(!t)return null;
 const s=d<2.6?Math.min(.94,share*1.08):share;
 const off=Math.log(len(t)/a),fade=off>0?clamp(3.2-off/.8,0,1):clamp(2+off/.6,0,1),usual=lean*Math.min(1,s*1.8),k=fade*s,flat=Math.hypot(v[0],v[2]);
 const gap=off-usual,lift=gap>.25?(gap-.25)*Math.min(1,s*1.15):0;
 const tFlat=Math.hypot(t[0],t[2])||1e-6,mix=flat<.5?clamp((.5-flat)/.4,0,1)*k:0;
 const ux=(flat>1e-6?v[0]/flat:t[0]/tFlat)*(1-mix)+t[0]/tFlat*mix,uz=(flat>1e-6?v[2]/flat:t[2]/tFlat)*(1-mix)+t[2]/tFlat*mix,ul=Math.hypot(ux,uz)||1;
 const el=Math.atan2(v[1],flat||1e-6),th=el+(Math.atan2(t[1],tFlat)-el)*k,sp=a*Math.exp(fade*(usual+lift+(gap-lift)*s)),c=Math.cos(th)*sp/ul;
 return{v:[ux*c,Math.sin(th)*sp,uz*c],off}}

// mate: {x,y,z (chest), vx,vz}. zip: how much of a weak pass's missing speed is made up
export function assistPass(p,v,w,mate,cone,zip=0){if(!(cone>0))return null;let flat=Math.hypot(v[0],v[2]);if(flat<.8)return null;
 const good=clamp(Math.hypot(mate.x-p[0],mate.z-p[2])/.7,4.5,10);if(flat<good){const k=1+(good/flat-1)*zip;v=[v[0]*k,v[1]*(v[1]>0?1:k),v[2]*k];flat*=k}
 let T=0,t;for(let i=0;i<3;i++){t=[mate.x+(mate.vx||0)*T,mate.y,mate.z+(mate.vz||0)*T];T=Math.max(.2,Math.hypot(t[0]-p[0],t[2]-p[2])/flat)}
 const bounce=v[1]<-1.2,u=bounce?bounceLob(p,[t[0],.9,t[2]],Math.max(T,.35)):lob(p,t,T,Math.hypot(w[0],w[2])/(Math.PI*2));
 return bend(v,u,cone)}
