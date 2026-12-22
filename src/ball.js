// Ball flight + rim/board/net/floor collisions, and a shot planner that searches real trajectories.
import {HX,RIM_Y,RIM_R,TUBE,BR,BBX,BB_W,BB_B,BB_T} from './court.js';
import {gauss,rand,clamp,lerp} from './math.js';
export const G=9.81,H=1/240;
const box=(s,x0,x1,y0,y1,z0,z1,e,f,ev,k)=>{const cx=s.x<x0?x0:s.x>x1?x1:s.x,cy=s.y<y0?y0:s.y>y1?y1:s.y,cz=s.z<z0?z0:s.z>z1?z1:s.z,dx=s.x-cx,dy=s.y-cy,dz=s.z-cz,d2=dx*dx+dy*dy+dz*dz;if(d2>=BR*BR||d2<1e-12)return;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d;s.x=cx+nx*BR;s.y=cy+ny*BR;s.z=cz+nz*BR;const v=s.vx*nx+s.vy*ny+s.vz*nz;if(v<0){s.vx-=(1+e)*v*nx;s.vy-=(1+e)*v*ny;s.vz-=(1+e)*v*nz;f=1-(1-f)*Math.min(1,-v/.6);const tx=s.vx,ty=s.vy,tz=s.vz;const n=tx*nx+ty*ny+tz*nz;s.vx=n*nx+(tx-n*nx)*f;s.vy=n*ny+(ty-n*ny)*f;s.vz=n*nz+(tz-n*nz)*f;if(k=='board')s.vy-=(s.bs||0)*.10;ev&&ev(k,-v,s)}};
// contact friction scales with the hit, so a ball that settles on the iron rolls off instead of sticking
// one fixed step. s: x y z vx vy vz bs(backspin rev/s)
export function step(s,ev){const py=s.y;s.vy-=G*H;s.x+=s.vx*H;s.y+=s.vy*H;s.z+=s.vz*H;
 if(s.y>2.2&&Math.abs(s.x)>HX-1.2){const sg=s.x>0?1:-1,cx=sg*HX,dx=(s.x-cx)||1e-6,dz=s.z,rho=Math.hypot(dx,dz),Rr=RIM_R+TUBE;
  // iron
  const nx0=cx+dx/rho*Rr,nz0=dz/rho*Rr,ax=s.x-nx0,ay=s.y-RIM_Y,az=s.z-nz0,d=Math.hypot(ax,ay,az),R=BR+TUBE;
  if(d<R&&d>1e-6){const nx=ax/d,ny=ay/d,nz=az/d;s.x=nx0+nx*R;s.y=RIM_Y+ny*R;s.z=nz0+nz*R;const v=s.vx*nx+s.vy*ny+s.vz*nz;if(v<0){const e=.50;s.vx-=(1+e)*v*nx;s.vy-=(1+e)*v*ny;s.vz-=(1+e)*v*nz;const n=s.vx*nx+s.vy*ny+s.vz*nz,f=1-.045*Math.min(1,-v/.6);s.vx=n*nx+(s.vx-n*nx)*f;s.vy=n*ny+(s.vy-n*ny)*f;s.vz=n*nz+(s.vz-n*nz)*f;const bk=(s.bs||0)*.05;s.vx-=sg*bk;s.bs=(s.bs||0)*.6;ev&&ev('rim',-v,s)}}
  const X=(a,b)=>sg>0?[a,b]:[-b,-a];const[b0,b1]=X(BBX,BBX+.032);box(s,b0,b1,BB_B,BB_T,-BB_W,BB_W,.70,.96,ev,'board');const[c0,c1]=X(BBX-.15,BBX);box(s,c0,c1,RIM_Y-.055,RIM_Y-.005,-.095,.095,.45,.9,ev,'rim');
  // net
  if(rho<RIM_R+.02&&s.y<RIM_Y-.02&&s.y>RIM_Y-.46){const inn=s.in;if(inn){const k=(s.y<RIM_Y-.10)?1:.4;s.vx*=1-.05*k;s.vz*=1-.05*k;s.vx-=dx*3.2*k*H*20;s.vz-=dz*3.2*k*H*20;if(s.vy<-3.0)s.vy*=1-.028*k}}
  const pl=RIM_Y-.03;if(py>pl&&s.y<=pl&&rho<RIM_R-.02&&s.vy<0){s.in=1;s.made=1;ev&&ev('score',Math.abs(s.vy),s)}else if(py<pl&&s.y>=pl&&rho<RIM_R){s.in=0}
  if(s.y<RIM_Y-.5)s.in=0}
 if(s.y<BR&&s.vy<0){const v=-s.vy;s.y=BR;s.vy=v*(v>1?.765:v>.45?.55:0);s.vx*=.93;s.vz*=.93;if(v<.45){s.vx*=.985;s.vz*=.985}else ev&&ev('floor',v,s)}}
export function launch(p,t,ang){const dx=t[0]-p[0],dz=t[2]-p[2],d=Math.hypot(dx,dz)||1e-4,h=t[1]-p[1],c=Math.cos(ang),q=d*Math.tan(ang)-h;const v=Math.sqrt(G*d*d/(2*c*c*Math.max(q,.02)));return[dx/d*v*c,v*Math.sin(ang),dz/d*v*c,d/(v*c)]}
export function lob(p,t,T){return[(t[0]-p[0])/T,(t[1]-p[1]+.5*G*T*T)/T,(t[2]-p[2])/T]}
// run a flight ahead of time
export function sim(p,v,bs=2.5,T=3.2){const s={x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],bs};let rim=0,board=0,reb=null,first=0,t=0,floor=0;const ev=(k,v)=>{if(k=='rim'){rim++;first=first||t}if(k=='board'){board++;first=first||t}if(k=='floor')floor++};const n=T*240;for(let i=0;i<n;i++){t=i*H;step(s,ev);if(s.made)return{made:true,rim,board,t,first:first||t,swish:!rim&&!board};if((rim||board||s.y<2.3)&&s.vy<0&&s.y<2.75&&!reb){reb={x:s.x,y:s.y,z:s.z,t,vx:s.vx,vz:s.vz}}if(floor)break}return{made:false,rim,board,t,first,reb:reb||{x:s.x,y:s.y,z:s.z,t,vx:0,vz:0}}}
/* planShot: p release point, s side(+1/-1), want make?, o:{ang, err(-1 early..+1 late), bank, soft}. Returns velocity + result */
export function planShot(p,side,make,o={}){const cx=side*HX,d=Math.hypot(cx-p[0],p[2]),ang0=o.ang||(d>6?.885:d>3?.93:1.02);const dir=[(cx-p[0])/(d||1),-p[2]/(d||1)];let best=null;
 for(let i=0;i<70;i++){let t,ang=ang0+gauss()*.012;
  if(o.bank&&make&&i<45){const bz=p[2]*rand(.18,.52)*.5+gauss()*.05;t=[side*(BBX-BR),RIM_Y+rand(.18,.46),bz];ang=Math.max(.75,Math.min(1.25,ang0+gauss()*.10));const ty=t[1];const h=ty-p[1];const dd=Math.hypot(t[0]-p[0],t[2]-p[2]);if(dd*Math.tan(ang)-h<.05)ang=Math.atan((h+.25)/dd)}
  else{let along=0,lat=0;if(make){const q=o.clean&&i<35?.018:.03+Math.min(.075,i*.0022);along=gauss()*q+.012;lat=gauss()*q*.8}else{const e=o.err||0,m=(o.air&&i<30?.62:.20)+i*.004;along=(e?Math.sign(e):(Math.random()<.55?-1:1))*(m*rand(.55,1.25));lat=gauss()*(.10+.05*Math.abs(e));if(o.wide)lat+=(Math.random()<.5?-1:1)*rand(.12,.28)}
   t=[cx+dir[0]*along-dir[1]*lat,RIM_Y,dir[1]*along+dir[0]*lat]}
  const v=launch(p,t,ang);if(!isFinite(v[0])||Math.hypot(v[0],v[1],v[2])>17)continue;const r=sim(p,v,o.bs??2.6);if(r.made==make){if(make&&o.clean&&!r.swish&&i<35)continue;if(!make&&!o.air&&!r.rim&&!r.board&&i<40)continue;return{v,r}}best=best||{v,r}}
 return best||{v:launch(p,[cx,RIM_Y,0],ang0),r:{made:make,t:1,reb:{x:cx,y:2.6,z:0,t:1.4}}}}
export class Ball{constructor(){this.s={x:0,y:1,z:0,vx:0,vy:0,vz:0,bs:0};this.holder=null;this.q=[0,0,0,1];this.w=[0,0,0];this.acc=0;this.air=0}
 get p(){return[this.s.x,this.s.y,this.s.z]}
 set(p){this.s.x=p[0];this.s.y=p[1];this.s.z=p[2]}
 free(v,bs=0,w){Object.assign(this.s,{vx:v[0],vy:v[1],vz:v[2],bs,in:0,made:0});this.holder=null;this.acc=0;this.air=0;if(w)this.w=w}
 update(dt,ev){if(!this.holder){this.acc+=dt;this.air+=dt;while(this.acc>=H-1e-9){this.acc-=H;step(this.s,(k,v,s)=>{if(k=='floor'){this.w=[s.vz/BR,0,-s.vx/BR]}else if(k!='score')this.w=this.w.map(x=>x*.5+gauss()*4);ev(k,v,s)});if(this.holder)break}}this.spin(dt)}
 spin(dt){const[x,y,z]=this.w,a=Math.hypot(x,y,z);if(a<.01)return;const s=Math.sin(a*dt/2)/a,c=Math.cos(a*dt/2),ax=x*s,ay=y*s,az=z*s,[bx,by,bz,bw]=this.q;const q=[c*bx+ax*bw+ay*bz-az*by,c*by-ax*bz+ay*bw+az*bx,c*bz+ax*by-ay*bx+az*bw,c*bw-ax*bx-ay*by-az*bz],l=Math.hypot(...q);this.q=q.map(v=>v/l)}
}
