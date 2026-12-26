// The one basketball: gravity, air drag, Magnus lift, and spin-coupled contacts with floor, iron, glass, bracket, stanchion and net.
// Whatever aims (planShot, lob) runs the same integrator as whatever flies, so a planned shot lands where it was planned.
import {HX,RIM_Y,RIM_R,TUBE,BR,BBX,BB_W,BB_B,BB_T} from './court.js';
import {gauss,rand,clamp} from './math.js';
export const G=9.81,H=1/240,MASS=.62;
const SHELL=2/3,                  // I = SHELL·m·r², a thin shell
 AIR=.5*1.2*Math.PI*BR*BR/MASS,   // aerodynamic acceleration per unit coefficient per (m/s)²
 CD=.45,ROLL=.3,REST=.25;         // drag, rolling resistance (m/s²), approach speed below which nothing bounces
// restitution falls a little as the hit gets harder
export const eFloor=v=>clamp(.84-.011*v,.70,.82);
const eRim=v=>clamp(.68-.022*v,.45,.66),eGlass=v=>clamp(.76-.008*v,.62,.74);

// One step of free flight. s: x y z, vx vy vz, wx wy wz (rad/s)
export function fly(s){const{vx,vy,vz,wx,wy,wz}=s,v=Math.sqrt(vx*vx+vy*vy+vz*vz),w=Math.sqrt(wx*wx+wy*wy+wz*wz);
 const d=CD*AIR*v,l=AIR*BR*v/(v+2*BR*w+1e-9); // lift coefficient S/(1+2S) with S = r·w/v, acting along w × v
 const ax=l*(wy*vz-wz*vy)-d*vx,ay=l*(wz*vx-wx*vz)-d*vy-G,az=l*(wx*vy-wy*vx)-d*vz;
 s.x+=(vx+.5*ax*H)*H;s.y+=(vy+.5*ay*H)*H;s.z+=(vz+.5*az*H)*H;s.vx+=ax*H;s.vy+=ay*H;s.vz+=az*H;const k=1-.03*H;s.wx*=k;s.wy*=k;s.wz*=k}

// Impulse against a surface moving at (sx,sy,sz); n points from the surface to the ball centre. Coulomb friction, grips or slides.
// Returns the approach speed, 0 when already separating.
export function bounce(s,nx,ny,nz,e,mu,sx=0,sy=0,sz=0){
 const rx=-BR*nx,ry=-BR*ny,rz=-BR*nz;
 let ux=s.vx+s.wy*rz-s.wz*ry-sx,uy=s.vy+s.wz*rx-s.wx*rz-sy,uz=s.vz+s.wx*ry-s.wy*rx-sz;
 const un=ux*nx+uy*ny+uz*nz;if(un>=0)return 0;
 const jn=-(1+(un>-REST?0:typeof e=='number'?e:e(-un)))*un;s.vx+=jn*nx;s.vy+=jn*ny;s.vz+=jn*nz;
 ux-=un*nx;uy-=un*ny;uz-=un*nz;const m=Math.hypot(ux,uy,uz);
 if(m>1e-7){const j=Math.min(m*SHELL/(1+SHELL),mu*jn),tx=-ux/m,ty=-uy/m,tz=-uz/m,k=-j/(SHELL*BR);
  s.vx+=j*tx;s.vy+=j*ty;s.vz+=j*tz;s.wx+=k*(ny*tz-nz*ty);s.wy+=k*(nz*tx-nx*tz);s.wz+=k*(nx*ty-ny*tx)}
 return -un}
// ball against a rounded point (radius r) of some shape; returns approach speed
export function touch(s,cx,cy,cz,r,e,mu,sx=0,sy=0,sz=0){const dx=s.x-cx,dy=s.y-cy,dz=s.z-cz,R=BR+r,d2=dx*dx+dy*dy+dz*dz;if(d2>=R*R||d2<1e-10)return 0;
 const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,up=cy+ny*R-s.y;s.x=cx+nx*R;s.y=cy+ny*R;s.z=cz+nz*R;
 // pushing the ball up out of a surface must not hand it free height
 if(up>0){const v2=s.vx*s.vx+s.vy*s.vy+s.vz*s.vz,left=v2-2*G*up;if(left>REST*REST){const k=Math.sqrt(left/v2);s.vx*=k;s.vy*=k;s.vz*=k}}
 return bounce(s,nx,ny,nz,e,mu,sx,sy,sz)}
export function capsule(s,ax,ay,az,bx,by,bz,r,e,mu,sx=0,sy=0,sz=0){const dx=bx-ax,dy=by-ay,dz=bz-az,t=clamp(((s.x-ax)*dx+(s.y-ay)*dy+(s.z-az)*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);return touch(s,ax+dx*t,ay+dy*t,az+dz*t,r,e,mu,sx,sy,sz)}
const box=(s,x0,x1,y0,y1,z0,z1,e,mu)=>touch(s,clamp(s.x,Math.min(x0,x1),Math.max(x0,x1)),clamp(s.y,y0,y1),clamp(s.z,z0,z1),0,e,mu);

// basket, its steelwork and net. Matches the geometry drawn by the arena.
function hoop(s,py,ev){const sg=s.x<0?-1:1,cx=sg*HX;let dx=s.x-cx,r=Math.hypot(dx,s.z)||1e-6,v;const R=RIM_R+TUBE;
 if(s.y>2.7&&r<.6){if((v=touch(s,cx+dx/r*R,RIM_Y,s.z/r*R,TUBE,eRim,.5))>0)ev&&ev('rim',v,s)}
 if(sg*s.x>BBX-.3){
  if((v=box(s,sg*BBX,sg*(BBX+.032),BB_B,BB_T,-BB_W,BB_W,eGlass,.55))>0)ev&&ev('board',v,s);
  if((v=box(s,sg*(BBX-.15),sg*BBX,RIM_Y-.055,RIM_Y-.005,-.095,.095,.45,.5))>0)ev&&ev('rim',v,s);
  if(sg*s.x>BBX){v=0;for(const z of[-1,1])v=Math.max(v,capsule(s,sg*13.42,3.42,z*.2,sg*16.3,1.8,z*.2,.075,.35,.6),capsule(s,sg*14.3,3.05,z*.26,sg*16.9,.5,z*.26,.05,.35,.6));
   v=Math.max(v,box(s,sg*13.28,sg*13.38,3.04,3.66,-.43,.43,.35,.6),box(s,sg*16.25,sg*17.75,0,.42,-.55,.55,.3,.7));if(v>.3)ev&&ev('board',v,s)}}
 dx=s.x-cx;r=Math.hypot(dx,s.z)||1e-6;const d=RIM_Y-s.y;
 // net: cords catch the ball moving into them and drag it on the way through
 let over=0;if(d>.01&&d<.42&&r<RIM_R+BR){const n=RIM_R-(RIM_R-.135)*d/.42;over=r<RIM_R?r+BR-n:n-(r-BR)}
 if(over>0){const k=Math.min(1,over/.07),ux=dx/r,uz=s.z/r;if(!s.net){s.net=sg;ev&&ev('net',Math.hypot(s.vx,s.vy,s.vz),s)}
  const vr=s.vx*ux+s.vz*uz;if(r<RIM_R?vr>0:vr<0){const c=vr*Math.min(1,30*k*H);s.vx-=c*ux;s.vz-=c*uz}
  const h=1-5*k*H,f=1-6*k*H;s.vx*=h;s.vz*=h;if(s.vy<0)s.vy*=f;s.wx*=f;s.wy*=f;s.wz*=f}else if(d>.42||d<0)s.net=0;
 // scoring: down through the ring, and not after coming up into it from underneath
 if(r<RIM_R){if(d>.2&&s.vy>0)s.under=1;if(py>=RIM_Y&&s.y<RIM_Y&&!s.under)s.in=1}
 if(r>.6||d>.6||d<-.5)s.under=0;if(d<0)s.in=0;
 if(s.in&&d>.07&&r<RIM_R){s.in=0;s.made=1;ev&&ev('score',Math.abs(s.vy),s)}}

// one fixed step with every static surface. ev(kind, approachSpeed, s): floor rim board net score
export function step(s,ev){const py=s.y;fly(s);
 if(Math.abs(s.x)>HX-.6)hoop(s,py,ev);
 if(s.y<BR&&s.vy<0){const vv=s.vy*s.vy-2*G*(BR-s.y);if(vv>REST*REST)s.vy=-Math.sqrt(vv); // energy-true impact speed; a resting ball keeps its weight for friction
  s.y=BR;const v=bounce(s,0,1,0,eFloor,.6);if(v>.45)ev&&ev('floor',v,s);
  if(s.vy<.02){const h=Math.hypot(s.vx,s.vz);if(h>1e-6){const k=Math.max(0,1-ROLL*H/h);s.vx*=k;s.vz*=k;s.wx*=k;s.wz*=k}s.wy*=1-2*H}}}

const state=(s,p,v,bs=0,w)=>{const d=Math.hypot(v[0],v[2])||1,k=bs*Math.PI*2/d;s.x=p[0];s.y=p[1];s.z=p[2];s.vx=v[0];s.vy=v[1];s.vz=v[2];
 // backspin axis is (travel direction × up)
 s.wx=bs?-v[2]*k:w?w[0]:0;s.wy=bs?0:w?w[1]:0;s.wz=bs?v[0]*k:w?w[2]:0;s.in=s.made=s.net=s.under=0;return s};
const probe={},tv=[0,0,0];
// velocity that carries the ball from p through t at elevation ang with bs rev/s of backspin: [vx,vy,vz,time]
export function launch(p,t,ang,bs=2.6){const dx=t[0]-p[0],dz=t[2]-p[2],d=Math.hypot(dx,dz)||1e-4,ux=dx/d,uz=dz/d,h=t[1]-p[1],c=Math.cos(ang),sn=Math.sin(ang);let T=0;
 const miss=v=>{tv[0]=ux*v*c;tv[1]=v*sn;tv[2]=uz*v*c;state(probe,p,tv,bs);let a=0,y=probe.y;for(T=0;T<4;T+=H){fly(probe);const b=(probe.x-p[0])*ux+(probe.z-p[2])*uz;if(b>=d){const f=(d-a)/(b-a||1);T+=H*f;return y+(probe.y-y)*f-t[1]}a=b;y=probe.y}return -10};
 let a=Math.sqrt(G*d*d/(2*c*c*Math.max(d*Math.tan(ang)-h,.02))),b=a*1.04,fa=miss(a),fb=miss(b);
 for(let i=0;i<10&&Math.abs(fb)>.002&&fb!==fa;i++){const n=clamp(b-fb*(b-a)/(fb-fa),b*.8,b*1.3);a=b;fa=fb;b=n;fb=miss(b)}
 return[ux*b*c,b*sn,uz*b*c,T]}
// velocity that puts the ball on t after T seconds of flight
export function lob(p,t,T,bs=1){const v=[(t[0]-p[0])/T,(t[1]-p[1]+.5*G*T*T)/T,(t[2]-p[2])/T];
 for(let k=0;k<6;k++){state(probe,p,v,bs);const n=Math.floor(T/H);for(let i=0;i<n;i++)fly(probe);const r=T-n*H;v[0]+=(t[0]-probe.x-probe.vx*r)/T;v[1]+=(t[1]-probe.y-probe.vy*r)/T;v[2]+=(t[2]-probe.z-probe.vz*r)/T}
 return v}
// bounce pass: hits the floor about 60% of the way through T and is over (tx,tz) at T
export function bounceLob(p,t,T){const t1=T*.6,v=[(t[0]-p[0])/T,(BR-p[1]+.5*G*t1*t1)/t1,(t[2]-p[2])/T];
 for(let k=0;k<6;k++){state(probe,p,v);for(let i=0;i<Math.round(T/H);i++)step(probe);v[0]+=(t[0]-probe.x)/T;v[2]+=(t[2]-probe.z)/T}return v}
// run a flight ahead of time (bs rev/s of backspin, or an explicit spin w when bs is 0)
export function sim(p,v,bs=2.5,T=3.2,w){const s=state({},p,v,bs,w);let rim=0,board=0,reb=null,first=0,t=0,floor=0;const ev=k=>{if(k=='rim'){rim++;first=first||t}if(k=='board'){board++;first=first||t}if(k=='floor')floor++};const n=T*240;
 for(let i=0;i<n;i++){t=i*H;step(s,ev);if(s.made)return{made:true,rim,board,t,first:first||t,swish:!rim&&!board};if((rim||board||s.y<2.3)&&s.vy<0&&s.y<2.75&&!reb){reb={x:s.x,y:s.y,z:s.z,t,vx:s.vx,vz:s.vz}}if(floor)break}
 return{made:false,rim,board,t,first,reb:reb||{x:s.x,y:s.y,z:s.z,t,vx:0,vz:0}}}
/* planShot: p release point, s side(+1/-1), want make?, o:{ang, err(-1 early..+1 late), bank, soft}. Returns velocity + result */
export function planShot(p,side,make,o={}){const cx=side*HX,d=Math.hypot(cx-p[0],p[2]),ang0=o.ang||(d>6?.885:d>3?.93:1.02),bs=o.bs??2.6;const dir=[(cx-p[0])/(d||1),-p[2]/(d||1)];let best=null;
 for(let i=0;i<70;i++){let t,ang=ang0+gauss()*.012;
  if(o.bank&&make&&i<45){const bz=p[2]*rand(.18,.52)*.5+gauss()*.05;t=[side*(BBX-BR),RIM_Y+rand(.22,.62),bz];ang=Math.max(.75,Math.min(1.25,ang0+gauss()*.10));const h=t[1]-p[1];const dd=Math.hypot(t[0]-p[0],t[2]-p[2]);if(dd*Math.tan(ang)-h<.05)ang=Math.atan((h+.25)/dd)}
  else{let along=0,lat=0;if(make){const q=o.clean&&i<35?.018:.03+Math.min(.075,i*.0022);along=gauss()*q+.012;lat=gauss()*q*.8}else{const e=o.err||0,m=(o.air&&i<30?.62:.20)+i*.004;along=(e?Math.sign(e):(Math.random()<.55?-1:1))*(m*rand(.55,1.25));lat=gauss()*(.10+.05*Math.abs(e));if(o.wide)lat+=(Math.random()<.5?-1:1)*rand(.12,.28)}
   t=[cx+dir[0]*along-dir[1]*lat,RIM_Y,dir[1]*along+dir[0]*lat]}
  const v=launch(p,t,ang,bs);if(!isFinite(v[0])||Math.hypot(v[0],v[1],v[2])>17)continue;const r=sim(p,v,bs);if(r.made==make){if(make&&o.clean&&!r.swish&&i<35)continue;if(!make&&!o.air&&!r.rim&&!r.board&&i<40)continue;return{v,r}}best=best||{v,r}}
 return best||{v:launch(p,[cx,RIM_Y,0],ang0,bs),r:{made:make,t:1,reb:{x:cx,y:2.6,z:0,t:1.4}}}}

export class Ball{
 constructor(){this.s={x:0,y:1,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,in:0,made:0,net:0,under:0};this.holder=null;this.q=[0,0,0,1];this.acc=0;this.air=0;this.ev=null;this.hit=this.hit.bind(this)}
 get p(){return[this.s.x,this.s.y,this.s.z]}
 get w(){return[this.s.wx,this.s.wy,this.s.wz]}
 set(p){this.s.x=p[0];this.s.y=p[1];this.s.z=p[2]}
 // bs (rev/s of backspin) decides the spin when given; otherwise w (rad/s)
 free(v,bs=0,w){state(this.s,this.p,v,bs,w);this.holder=null;this.acc=0;this.air=0}
 get still(){return!!this.holder}
 update(dt,ev){this.ev=ev;if(!this.still){this.acc+=dt;this.air+=dt;while(this.acc>=H-1e-9){this.acc-=H;this.sub();if(this.still)break}}else{const k=Math.exp(-12*dt);this.s.wx*=k;this.s.wy*=k;this.s.wz*=k}this.spin(dt)}
 sub(){step(this.s,this.hit)}
 hit(k,v,s){this.ev&&this.ev(k,v,s)}
 spin(dt){const{wx:x,wy:y,wz:z}=this.s,a=Math.hypot(x,y,z);if(a<.01)return;const s=Math.sin(a*dt/2)/a,c=Math.cos(a*dt/2),ax=x*s,ay=y*s,az=z*s,[bx,by,bz,bw]=this.q;const q=this.q;q[0]=c*bx+ax*bw+ay*bz-az*by;q[1]=c*by-ax*bz+ay*bw+az*bx;q[2]=c*bz+ax*by-ay*bx+az*bw;q[3]=c*bw-ax*bx-ay*by-az*bz;const l=Math.hypot(q[0],q[1],q[2],q[3]);q[0]/=l;q[1]/=l;q[2]/=l;q[3]/=l}
}
