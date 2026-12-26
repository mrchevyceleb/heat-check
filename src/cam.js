// Camera director: play cameras, free-throw and cutaway shots, slow-motion replays from a rolling pose buffer.
import {clamp,sat,lerp,damp,smooth,wrap,rand,pick,PI} from './math.js';import {HX,L,W,RIM_Y,FT_X} from './court.js';
export const CAMS=['COURTSIDE','BROADCAST','LOW ANGLE','SKY'];
const v3=(x,y,z)=>[x,y,z],D=(a,b,hl,dt)=>{for(let i=0;i<3;i++)a[i]=damp(a[i],b[i],hl,dt)};
export class Director{
 constructor(stage){this.st=stage;this.mode=0;this.p=v3(0,5,14);this.t=v3(0,1,0);this.fov=36;this.az=1;this.shake=0;this.f=v3(0,1,0);this.fw=[0,-1];this.cut=true;this.zoom=1;this.shot=null;this.T=0;this.ballS=v3(0,1,0);this.pk=0;this.ps=0}
 snap(){this.cut=true}
 kick(a){this.shake=Math.max(this.shake,a)}
 // scripted shot: {dur, fn(u,t)->{p,t,fov,dof}}
 play(s){this.shot=s;s.e=0}
 // keep your own man, the ball and the man inbounding it clear of the graphics: truck the whole rig back and across, just enough
 hold(p,t,fov,B,M,me,dt){const f0=t[0]-p[0],f1=t[2]-p[2],l=Math.hypot(f0,f1)||1,fx=f0/l,fz=f1/l,th=Math.atan2(p[1]-t[1],l),v=Math.tan(fov*PI/360),hw=v*this.st.cam.aspect,ct=Math.cos(th),sn=p[1]*Math.sin(th),dm=p[1]/Math.tan(th+Math.atan(.68*v));
  const rel=(x,z)=>{const a=x-p[0],b=z-p[2];return[a*fx+b*fz,b*fx-a*fz]},b=rel(B[0],B[2]),f=M.flt,by=M.phase=='inb'&&M.inb&&M.inb.by;let k=Math.max(0,dm-.9-b[0]),s=0;if(by)k=Math.max(k,dm-.7-rel(by.body.x,by.body.z)[0]);
  if(me&&(M.phase=='live'||M.phase=='inb')){const u=rel(me.body.x,me.body.z),A=.84*hw,E=.70*hw,du=u[0]*ct+sn,db=b[0]*ct+sn;k=clamp(Math.max(k,dm-u[0],(Math.abs(u[1]-b[1])-A*du-E*db)/((A+E)*ct)),0,6.5);const U=A*Math.max(1,du+k*ct),V=E*Math.max(1,db+k*ct);s=clamp(clamp(0,-U-u[1],U-u[1]),-V-b[1],V-b[1])}
  if(f&&f.type=='pass'&&f.to===me)k*=.6;k=clamp(k,0,6.5);if(this.cut){this.pk=k;this.ps=s}else{this.pk=damp(this.pk,k,k>this.pk?.17:.6,dt);this.ps=damp(this.ps,s,.32,dt)}
  const x=-fx*this.pk+fz*this.ps,z=-fz*this.pk-fx*this.ps;p[0]+=x;p[2]+=z;t[0]+=x;t[2]+=z;const e=Math.abs(p[0])-(L+3.7);if(e>0){/* up over the first rows behind the baseline */const m=Math.min(e,4.4);p[1]+=m*[.32,0,.5,.1][this.mode];p[0]=Math.sign(p[0])*(L+3.7+m)}}
 update(dt,M,me){this.T+=dt;const st=this.st,c=st.cam,fin=st.post.fin.uniforms;this.shake*=Math.pow(.02,dt);let p,t,fov,dof=null;
  if(this.shot){if(st.arena)for(const h of st.arena.hoops){h.hide=false;h.fade.value=1}const s=this.shot;s.e+=dt;const u=Math.min(1,s.e/s.dur),r=s.fn(u,s.e);p=r.p;t=r.t;fov=r.fov;dof=r.dof;if(s.e>=s.dur){const cb=s.end;this.shot=null;this.cut=true;cb&&cb()}this.p=p.slice();this.t=t.slice();this.fov=fov}
  else{const hp=st.arena&&st.arena.hoops,b=M.ball.s,H=M.ball.holder;const wd=M.dir[M.poss];if(this.cut||this.sd===undefined){this.sd=wd;this.sw=0}else if(wd!=this.sd){this.sw+=dt;const I=M.phase=='inb'&&M.inb&&M.inb.live?M.inb:null;if(this.sw>(I?I.st=='fetch'?2.4:.1:.28))this.sd=wd}else this.sw=0;// while a shot is in the air keep the shooter in frame as well as the rim
   const F=M.phase=='live'&&M.flt&&!M.flt.done?M.flt:null,fs=F&&(F.type=='shot'?F.by:F.type=='pass'&&F.to?F.to:null),fk=F&&F.type=='pass'?.5:.34,g=[clamp(fs?lerp(b.x,fs.x,fk):b.x,-L-1,L+1),clamp(b.y,.8,2.8),clamp(fs?lerp(b.z,fs.z,Math.max(fk,.42)):b.z,-W-1,W+1)];if(this.cut)this.ballS=g.slice();else D(this.ballS,g,H?.10:.16,dt);const B=this.ballS;
   if(M.phase=='ft'){const s=M.ft.s,h=M.ft.h;const air=M.ft.st=='air';p=[s*(FT_X-(air?4.3:4.5)),2.12,1.30];t=[s*(HX-.2),1.98,-.05];fov=36;if(this.cut||!this.ftOn){this.p=p.slice();this.t=t.slice();this.fov=fov;this.cut=false}this.ftOn=true;D(this.p,p,.25,dt);D(this.t,t,.18,dt)}
   else{if(this.ftOn){this.ftOn=false;this.cut=true}const s=this.sd,m=this.mode;if(m==1){ // sideline broadcast
     const x=clamp(B[0]*.80+s*1.2,-8.6,8.6);let X=x;fov=29.5;if(me&&(M.phase=='live'||M.phase=='inb')){const d=me.body.x-x,o=Math.abs(d)-6.9;if(o>0){X+=Math.sign(d)*Math.min(o,2.6);fov+=clamp((o-1.6)*2.2,0,6.5)}}this.ps=this.cut?X-x:damp(this.ps,X-x,.32,dt);X=x+this.ps;p=[X*.86,6.3,W+10.4];const nz=Math.max(B[2],me&&M.phase!='dead'?me.body.z:-9);t=[X,1.15,B[2]*.22-.6+Math.max(0,nz-4.2)*.9]}
    else{const side=this.az=this.cut?s:lerp(this.az,s,1-Math.pow(2,-dt/.20)),q=Math.sin(side*PI/2);const cfg=[{b:8.9,h:4.95,f:36,lx:4.3,ly:1.0},null,{b:6.4,h:2.65,f:44,lx:4.2,ly:1.5},{b:9.4,h:9.2,f:36,lx:3.6,ly:.5}][m];const fl=1-Math.abs(q);
     let bx=B[0]+q*.3;{const e=q*bx;if(e>6.6)bx=q*(6.6+(e-6.6)*.46)}let px=bx-q*cfg.b,pz=B[2]*.74+fl*9*(B[2]>=0?1:1);const near=smooth(q*B[0],HX-6,HX);px-=q*near*.4;p=[px,cfg.h+fl*1.4+near*.35,pz];t=[lerp(bx+q*cfg.lx,q*(HX-1.2),near*.35),cfg.ly+near*.45+Math.max(0,B[1]-2)*.25,B[2]*.65];fov=cfg.f+(B[1]>2.4?1.5:0);this.hold(p,t,cfg.f,B,M,me,dt)}
    if(this.cut){this.p=p.slice();this.t=t.slice();this.fov=fov;this.cut=false}else{D(this.p,p,.16,dt);D(this.t,t,.11,dt);this.fov=damp(this.fov,fov,.2,dt)}}if(hp)for(const h of hp)h.hide=this.p[0]*h.s>HX-1.2&&(t[0]-p[0])*h.s<0&&Math.abs(this.p[2])<6&&this.mode!=1
   p=this.p;t=this.t;fov=this.fov}
  const k=this.shake,n=(a,b)=>Math.sin(this.T*a+b)*Math.sin(this.T*a*.61+b*2);c.position.set(p[0]+n(47,1)*k*.10,p[1]+n(53,2)*k*.12,p[2]+n(43,3)*k*.10);c.fov=fov*this.zoom;c.lookAt(t[0]+n(39,4)*k*.05,t[1]+n(61,5)*k*.09,t[2]);c.updateMatrixWorld();const fx=t[0]-p[0],fz=t[2]-p[2],l=Math.hypot(fx,fz)||1;if(!this.shot)this.fw=[fx/l,fz/l];
  if(dof){fin.uDof.value.set(dof[0],dof[1],dof[2])}else fin.uDof.value.set(10,0,0);st.focus(clamp(this.shot?t[0]:this.ballS[0]+ (M.dir[M.poss]||1)*1.5,-9,9),0)}
}
// ------------------------------------------------------------------ replay buffer
export class Replay{
 constructor(n,bones,cap=60*7){this.N=n;this.K=bones*16;this.cap=cap;this.xyz=new Float32Array(cap*n*3);this.buf=new Float32Array(this.cap*n*this.K);this.ball=new Float32Array(this.cap*7);this.hoop=new Float32Array(this.cap*4);this.fc=new Float32Array(0);this.fn=0;/* values per face: taken from the first one recorded */this.tm=new Float64Array(this.cap);this.who=new Array(this.cap);this.i=0;this.len=0;this.acc=0}
 clear(){this.len=0}
 rec(dt,time,hs,ball,q,hoops){this.acc+=dt;if(this.acc<1/62)return;this.acc=0;const i=this.i;let o=i*this.N*this.K,j=i*this.N*3;let y=i*this.N;for(const h of hs){const v=h.face?.v;if(v){if(this.fn!==v.length){this.fn=v.length;this.fc=new Float32Array(this.cap*this.N*this.fn)}this.fc.set(v,y*this.fn)}y++;this.buf.set(h.body.mat,o);o+=this.K;this.xyz[j++]=h.body.x;this.xyz[j++]=h.body.y;this.xyz[j++]=h.body.z}const b=i*7;this.ball[b]=ball.x;this.ball[b+1]=ball.y;this.ball[b+2]=ball.z;for(let k=0;k<4;k++)this.ball[b+3+k]=q[k];this.hoop[i*4]=hoops[0].flex;this.hoop[i*4+1]=hoops[0].shake;this.hoop[i*4+2]=hoops[1].flex;this.hoop[i*4+3]=hoops[1].shake;this.tm[i]=time;this.who[i]=hs.slice();this.i=(i+1)%this.cap;this.len=Math.min(this.len+1,this.cap)}
 at(t){ // index pair + fraction for a sim time
  const n=this.len,s=(this.i-n+this.cap)%this.cap;let lo=0,hi=n-1;const T=k=>this.tm[(s+k)%this.cap];if(!n)return null;while(lo<hi){const m=(lo+hi+1)>>1;if(T(m)<=t)lo=m;else hi=m-1}const a=(s+lo)%this.cap,b=(s+Math.min(n-1,lo+1))%this.cap,d=this.tm[b]-this.tm[a];return{a,b,f:d>1e-6?sat((t-this.tm[a])/d):0}}
 get start(){return this.tm[(this.i-this.len+this.cap)%this.cap]}
 pose(r,k,out){const o=this.N*this.K,a=r.a*o+k*this.K,b=r.b*o+k*this.K,B=this.buf,f=r.f;for(let i=0;i<this.K;i++)out[i]=B[a+i]*(1-f)+B[b+i]*f}
 face(r,k){const o=(r.a*this.N+k)*this.fn;return this.fc.subarray(o,o+this.fn)}
 posAt(r,k){const o=this.N*3,a=r.a*o+k*3,b=r.b*o+k*3,X=this.xyz;return[0,1,2].map(i=>lerp(X[a+i],X[b+i],r.f))}
 clip(t0,t1){const ids=[];for(let k=0;k<this.len;k++){const i=(this.i-this.len+k+this.cap)%this.cap;if(this.tm[i]>=t0&&this.tm[i]<=t1)ids.push(i)}const R=new Replay(this.N,this.K/16,Math.max(2,ids.length)),f=this.N*this.K,m=this.N*this.fn;R.fn=this.fn;R.fc=new Float32Array(R.cap*m);ids.forEach((i,n)=>{R.buf.set(this.buf.subarray(i*f,i*f+f),n*f);R.xyz.set(this.xyz.subarray(i*this.N*3,(i+1)*this.N*3),n*this.N*3);R.ball.set(this.ball.subarray(i*7,i*7+7),n*7);R.hoop.set(this.hoop.subarray(i*4,i*4+4),n*4);R.fc.set(this.fc.subarray(i*m,i*m+m),n*m);R.tm[n]=this.tm[i];R.who[n]=this.who[i]});R.len=ids.length;R.i=0;return R}
 ballAt(r,p,q){const a=r.a*7,b=r.b*7,B=this.ball,f=r.f;p.set(lerp(B[a],B[b],f),lerp(B[a+1],B[b+1],f),lerp(B[a+2],B[b+2],f));q.set(B[a+3],B[a+4],B[a+5],B[a+6])}
}
