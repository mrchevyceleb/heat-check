// Turns pad state into basketball: contextual shots and finishes, stick handles, icon passing, assisted defence.
import {clamp,sat,lerp,wrap,smooth,dist2,PI} from './math.js';
import {HX,L,W,isThree} from './court.js';
export class User{
 constructor(M,team,inp){this.M=M;this.team=team;this.in=inp;this.cur=M.on[team][0];this.fw=[0,-1];this.icons=false;this.rs={on:false,t:0,a:0,sw:0,down:0,fired:false};this.shot=null;this.lastY=-9;this.tipP=false;this.swT=0;this.assist=true;this.autoPlay=false;this.idle=0}
 set(h){if(h&&h!==this.cur){this.cur=h;h.it.stance=0;h.it.face=null;h.hup=0;h.scr=false;h.ai.reset();this.M.emit('switch',h);this.icons=false}}
 world(x,y){const[fx,fz]=this.fw;return[-fz*x-fx*y,fx*x-fz*y]} // stick -> court along the camera's forward vector
 pickDir(dx,dz,filter=()=>true){const h=this.cur,M=this.M;let b=null,bs=-9;const m=Math.hypot(dx,dz);for(const o of M.on[this.team]){if(o===h||!filter(o))continue;const x=o.x-h.x,z=o.z-h.z,d=Math.hypot(x,z)||1;let v;if(m>.25)v=(x*dx+z*dz)/(d*m)*2.4-d*.045;else v=M.coach[this.team].passEV(h,o).v*1.2-d*.05;if(v>bs){bs=v;b=o}}return b}
 onPass(to){this.set(to)}
 onTake(h,how){if(h.team==this.team)this.set(h);else if(this.M.poss!=this.team||how=='reb'||how=='steal'||how=='loose')this.defPick()}
 defPick(){const M=this.M,b=M.ball.s;const H=M.ball.holder;let best=null,bs=99;for(const h of M.on[this.team]){let v=dist2(h.x,h.z,b.x,b.z);if(H&&M.coach[this.team].manOf(h)===H)v-=1.5;if(v<bs){bs=v;best=h}}if(best&&(dist2(this.cur.x,this.cur.z,b.x,b.z)>bs+2.5||!M.on[this.team].includes(this.cur)))this.set(best)}
 onPoss(){const M=this.M;if(M.poss==this.team&&M.flt&&M.flt.to)this.set(M.flt.to);else this.defPick()}
 onSetup(){const M=this.M;if(!M.on[this.team].includes(this.cur))this.cur=M.on[this.team][0];if(M.phase=='ft'){if(M.ft.h.team==this.team)this.set(M.ft.h);else this.set(M.on[this.team].slice().sort((a,b)=>b.r.reb-a.r.reb)[0])}else if(M.phase=='inb'){if(M.inb.team==this.team)this.set(M.inb.to);else{const c=M.coach[this.team];this.set(M.on[this.team].find(h=>c.manOf(h)===M.inb.to)||this.cur)}}}
 tipJump(f){if(this.tipP){return true}return f>.95}
 wantInb(I){const h=this.in;if(h.hit('a')||h.hit('b')||h.hit('x')){const[dx,dz]=this.world(this.in.s.lx,this.in.s.ly);if(Math.hypot(dx,dz)>.3){const o=this.M.on[this.team].filter(o=>o!==I.by).map(o=>{const x=o.x-I.by.x,z=o.z-I.by.z,d=Math.hypot(x,z)||1;return[(x*dx+z*dz)/d,o]}).sort((a,b)=>b[0]-a[0])[0][1];I.to=o}return true}return I.t>(I.live?1.1:3.0)}
 wantFT(){if(this.in.hit('x')||this.in.s.ry>.7){this.shot={by:this.in.s.ry>.7?'rs':'x'};return true}return false}
 // ------------------------------------------------------------------ per tick
 drive(dt){const M=this.M,I=this.in,s=I.s;let h=this.cur;if(!M.on[this.team].includes(h)){h=this.cur=M.on[this.team][0]}const A=h.act;this.off=M.poss==this.team;const mag=Math.hypot(s.lx,s.ly);const[wx,wz]=this.world(s.lx,s.ly);
  if(M.phase=='tip'){if(I.hit('x')||I.hit('y')||s.ry<-.7||s.ry>.7)this.tipP=true;return}this.tipP=false;
  if(M.phase=='ft'){if(this.shot&&A&&A.type=='shot'&&!A.done&&(this.shot.by=='x'?!I.held('x'):s.ry<.4)&&A.want===null){A.want=A.t;this.shot=null}if(M.ft.h!==h){h.it.x=h.it.z=0}return}
  if(M.phase=='dead'||M.phase=='over'||M.phase=='brk'||M.phase=='pre')return;
  if(M.phase=='inb'&&M.inb.by===h)return;
  const holder=M.ball.holder===h,inb=M.phase=='inb';
  // movement
  h.it.x=wx;h.it.z=wz;h.it.sprint=s.rt>.35;h.it.face=null;h.it.stance=0;h.posting=false;
  if(this.off)this.offence(h,A,holder,inb,mag,wx,wz,dt);else this.defence(h,A,mag,wx,wz,dt);
  I.flush()}
 offence(h,A,holder,inb,mag,wx,wz,dt){const M=this.M,I=this.in,s=I.s,co=M.coach[this.team];
  const f=M.flt;if(!holder){ // run on to the pass, otherwise move freely
   if(f&&f.type=='pass'&&f.to===h&&!A){const d=dist2(h.x,h.z,f.x,f.z);if(d>.12){const k=mag>.3?.55:0,n=[(f.x-h.x)/d,(f.z-h.z)/d],m=Math.min(1,d/.45);h.it.x=n[0]*m*(1-k)+wx*k;h.it.z=n[1]*m*(1-k)+wz*k;h.it.sprint=d>1.4}if(d<1.6)h.it.face=Math.atan2(M.ball.s.x-h.x,M.ball.s.z-h.z);if(I.held('x')||s.ry>.7)this.queue=.45;return}
   if(!A&&(I.hit('y')||I.hit('x'))&&f&&(f.type=='shot'||f.type=='loose')){h.leap('reb',{vx:h.vx*.3,vz:h.vz*.3});return}if(I.hit('a')&&M.ball.holder&&M.ball.holder.team==this.team&&M.phase=='live'&&!inb){ // call for it
    M.ball.holder.pass(h,'chest')}return}
  if(inb)return;const d=h.rim,sd=h.side,rx=(sd*HX-h.x)/(d||1),rz=-h.z/(d||1),toward=h.vx*rx+h.vz*rz,wantIn=wx*rx+wz*rz;
  if(this.queue){this.queue=0;if(I.held('x')||s.ry>.6){this.startShot(h,d,toward,wantIn,mag,wx,wz,I.held('x')?'x':'rs');return}}
  // shot release
  if(A&&A.type=='shot'&&this.shot){const held=this.shot.by=='x'?I.held('x'):s.ry>.45||Math.hypot(s.rx,s.ry)>.5;if(!held&&A.want===null&&!A.done){if(A.t<.15&&A.tR-A.t>.22){/* tapped: pump fake */this.shot=null;const live=h.dr.wasLive;h.clear();h.fake();if(live)h.dr.dead=true;return}A.want=A.t;this.shot=null}
   if(I.hit('a')){const o=this.pickDir(wx,wz);if(o){this.shot=null;h.pass(o,'chest')}}return}
  if(A&&(A.type=='layup'||A.type=='dunk')){if(I.hit('a')||I.hit('b')){const o=this.pickDir(wx,wz);if(o&&!A.done)h.pass(o,I.s.b>.4?'bounce':'chest')}return}
  // out of a pump fake: rise up again, or put it on the floor if the dribble is still alive
  if(A&&A.type=='fake'&&A.t>.30){if(I.hit('x')){h.clear();this.startShot(h,d,toward,wantIn,mag,wx,wz,'x');return}if(!h.dr.dead&&mag>.5){h.clear();h.startDribble();h.sta=Math.max(.05,h.sta-.004);return}}
  if(A)return;
  // icon passing
  if(I.hit('rb')){this.icons=!this.icons;this.iT=2.2}if(this.icons){this.iT-=dt;if(this.iT<=0)this.icons=false;const mates=this.mates();for(const[k,o]of Object.entries(mates))if(I.hit(k)){this.icons=false;h.pass(o,M.passLine(h,o)<.55&&dist2(h.x,h.z,o.x,o.z)>5?'lob':'chest');return}}
  // face up / protect
  const D=M.near(h);if(s.lt>.4){if(d<6.8&&D[1]<2.4){h.posting=true;h.it.face=Math.atan2(-rx,-rz)+ (h.hand?-.35:.35);h.it.sprint=false;h.it.x*=.62;h.it.z*=.62}else{h.it.face=Math.atan2(rx,rz);h.it.sprint=false;h.it.x*=.7;h.it.z*=.7}}
  else if(mag<.2)h.it.face=Math.atan2(rx,rz);
  // dribble used up: only a pivot is left, no travelling
  if(h.dr.dead){h.it.x=h.it.z=0;h.it.sprint=false;h.posting=false;h.it.face=mag>.35?Math.atan2(wx,wz):Math.atan2(rx,rz)}
  if(I.hit('x')){this.startShot(h,d,toward,wantIn,mag,wx,wz,'x');return}
  if(I.hit('a')||I.hit('b')){const b=s.b>.4;const o=this.pickDir(wx,wz);if(o)h.pass(o,b?'bounce':M.passLine(h,o)<.4&&dist2(h.x,h.z,o.x,o.z)>5.5?'lob':'chest');return}
  if(I.hit('y')){const o=this.pickDir(wx,wz);if(o){if((s.lb>.4||o.wantBall||o.rim<4.6&&o.speed>2.4)&&o.r.dnk>=60&&co.oop(h,o)){return}h.pass(o,'lob')}return}
  if(I.hit('lb')){const bigs=M.on[this.team].filter(o=>o!==h).sort((a,b)=>(b.p.pos=='C')+(b.p.pos=='PF')*.8-(a.p.pos=='C')-(a.p.pos=='PF')*.8);if(co.play)co.stop();co.start('pnr',h,bigs[0],{side:mag>.3?this.sideOf(h,wx,wz):undefined})}
  if(I.hit('left')){if(co.play)co.stop();co.start('iso',h,null);M.emit('call','ISOLATION')}if(I.hit('right')){const b=M.on[this.team].filter(o=>o!==h).sort((a,b)=>b.r.ins+b.r.str-a.r.ins-a.r.str)[0];if(co.play)co.stop();co.start('post',h,b);M.emit('call','POST UP — '+b.p.last.toUpperCase())}if(I.hit('down')){if(co.play)co.stop();const b=M.on[this.team].filter(o=>o!==h).sort((a,b)=>b.r.str-a.r.str)[0];co.start('pin',h,b);M.emit('call','OFF-BALL SCREEN')}
  this.stick(h,dt,d,toward,wantIn,mag,wx,wz)}
 sideOf(h,wx,wz){return wz>=0?1:-1}
 mates(){const M=this.M,L_=M.on[this.team].filter(o=>o!==this.cur);const o={};['a','b','x','y'].forEach((k,i)=>{if(L_[i])o[k]=L_[i]});return o}
 stick(h,dt,d,toward,wantIn,mag,wx,wz){const I=this.in,s=I.s,R=this.rs,m=Math.hypot(s.rx,s.ry);const a=Math.atan2(s.rx,-s.ry);
  if(m>.62&&!R.on){R.on=true;R.t=0;R.a0=a;R.a=a;R.sw=0;R.fired=false}if(R.on){R.t+=dt;if(m>.5){R.sw+=wrap(a-R.a);R.a=a}
   if(m<.32){ // flick finished
    if(!R.fired)this.flick(h,R);R.on=false;return}
   if(!R.fired&&Math.abs(R.sw)>1.9){R.fired=true;h.dr.live||h.startDribble();h.move('spin');return}
   if(!R.fired&&R.t>.12&&Math.abs(R.sw)<.6&&s.ry>.62){R.fired=true;this.startShot(h,d,toward,wantIn,mag,wx,wz,'rs');return}
   if(!R.fired&&R.t>.10&&Math.abs(R.sw)<.5&&s.ry<=.62){R.fired=true;this.flick(h,R)}}}
 flick(h,R){const[wx,wz]=this.world(Math.sin(R.a0),-Math.cos(R.a0));if(!h.dr.live){if(h.dr.dead)return;h.startDribble()}const y=h.yaw,lat=wx*Math.cos(y)-wz*Math.sin(y),fw=wx*Math.sin(y)+wz*Math.cos(y),off=lat*(h.hand?1:-1); // + = toward the empty hand
  const sp=this.in.s.rt>.35;let k;if(fw<-.62)k=h.speed<1.2||this.in.s.lt>.4?'step':'behind';else if(fw>.72)k='hesi';else if(off>0)k=fw<-.2?'btl':sp?'behind':'cross';else k='inout';if(k=='behind'&&off<0)k='step';h.move(k)}
 startShot(h,d,toward,wantIn,mag,wx,wz,by){const M=this.M,rt=this.in.s.rt>.35,rs=by=='rs';if(!h.hasBall)return;const r=h.r,D=M.near(h),front=M.coach[this.team].wall(h);h.dr.wasLive=h.dr.live;
  const near=d<1.9,run=d<3.2+Math.max(0,toward)*.22&&toward>1.1&&wantIn>-.15;
  if(M.clock<.45&&!near){this.jump(h,by,{});return}
  if(near||run){const dk=r.dnk>=55&&(rt&&(toward>2.0||near&&r.dnk>=68)||near&&r.dnk>=80&&front<.55)&&!(d<.62);
   if(dk&&!(front>.80&&r.dnk<86)){let kind;if(rs)kind=['windmill','cradle','reverse'][Math.floor(Math.random()*3)];if(rs&&r.dnk<76)kind='two';h.dunk({kind,human:true});if(h.act){this.shot=null;return}}
   const lat=Math.abs(wx*-(-h.z/(d||1))+wz*(h.side*HX-h.x)/(d||1));if(near&&h.posting&&mag>.3&&wantIn<.2){h.layup({kind:'hook',human:true})}else if(d>2.6&&front>.6&&!rt)h.layup({kind:'floater',human:true});else h.layup({human:true,euro:mag>.5&&lat>.55&&d>2?Math.sign(wx*Math.cos(h.yaw)-wz*Math.sin(h.yaw))||1:0});this.shot=null;return}
  if(h.posting&&d<4.2&&mag>.3&&wantIn>.4){h.layup({kind:'hook',human:true});this.shot=null;return}
  const fade=mag>.55&&wantIn<-.35&&d<8.5;this.jump(h,by,fade?{kind:'fade',dx:wx,dz:wz}:{dx:wx*.35*(h.speed>2?1:0),dz:wz*.35*(h.speed>2?1:0)})}
 jump(h,by,o){const late=by=='rs'?.0:0;h.shoot({...o,human:true});if(h.act&&h.act.type=='shot'){this.shot={by};h.act.three=isThree(h.x,h.z,h.side)}}
 defence(h,A,mag,wx,wz,dt){const M=this.M,I=this.in,s=I.s,co=M.coach[this.team],b=M.ball,H=b.holder;
  if(I.hit('a')){let best=null,bs=-9;for(const o of M.on[this.team]){if(o===h)continue;const d=dist2(o.x,o.z,b.s.x,b.s.z);let v=-d;if(mag>.4){const x=o.x-h.x,z=o.z-h.z,l=Math.hypot(x,z)||1;v=(x*wx+z*wz)/l*6-l*.3}if(v>bs){bs=v;best=o}}if(best){this.set(best);return}}
  if(A&&!A.free||h.stun>0)return;const tgt=H||(M.flt&&M.flt.type=='pass'?M.flt.to:null);
  if(s.lt>.4&&tgt){h.it.stance=2;const rx=tgt.side*HX,hr=tgt.rim||1,ux=(rx-tgt.x)/hr,uz=-tgt.z/hr;h.it.face=Math.atan2(tgt.x-h.x,tgt.z-h.z);const m=co.manOf(h),on=dist2(h.x,h.z,tgt.x,tgt.z)<3.2;if(this.assist&&on){const g=1.05,tx=tgt.x+tgt.vx*.10+ux*g,tz=tgt.z+tgt.vz*.10+uz*g,dx=tx-h.x,dz=tz-h.z,dl=Math.hypot(dx,dz);const al=mag>.15?sat(((wx*dx+wz*dz)/((dl||1)*mag)+.35)):.55;const k=.42*al*Math.min(1,dl/.5);h.it.x=clamp(wx*(1-k*.6)+dx/(dl||1)*k,-1,1);h.it.z=clamp(wz*(1-k*.6)+dz/(dl||1)*k,-1,1)}}
  else if(tgt&&dist2(h.x,h.z,tgt.x,tgt.z)<3.0&&!(s.rt>.35)&&mag<.75){h.it.stance=2;h.it.face=Math.atan2(tgt.x-h.x,tgt.z-h.z)}
  h.chg=I.held('b')&&h.speed<1.2;if(I.held('b')||Math.hypot(s.rx,s.ry)>.6)h.hup=.12;
  if(I.hit('x'))h.steal();
  if(I.hit('y')){const f=M.flt,sh=f&&f.type=='shot'||f&&f.type=='loose';let vx=wx*1.4,vz=wz*1.4;const t=tgt||null;if(sh){h.leap('reb',{vx:h.vx*.35+wx,vz:h.vz*.35+wz})}else{if(t&&this.assist){const x=t.x-h.x,z=t.z-h.z,l=Math.hypot(x,z)||1;if(l<2.8){vx=x/l*Math.max(0,l-.7)*1.5;vz=z/l*Math.max(0,l-.7)*1.5}}h.leap('block',{vx,vz,face:t?Math.atan2(t.x-h.x,t.z-h.z):null})}}}
}
