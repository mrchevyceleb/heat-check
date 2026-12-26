// Numeric checks of the ball against known physics. node src/vr/phys/check.mjs
import {G,H,MASS,step,sim,launch,lob,bounceLob,planShot,fly} from '../../ball.js';
import {HX,RIM_Y,RIM_R,BR,FT_X,BBX,L,W} from '../../court.js';
let bad=0;const ok=(name,cond,info)=>{if(!cond)bad++;console.log(`${cond?'PASS':'FAIL'} ${name.padEnd(46)} ${info}`)};
const ball=o=>({x:0,y:1,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,in:0,made:0,net:0,under:0,...o});
const f=(v,n=2)=>v.toFixed(n);

// 1. drop from 1.8 m (measured to the bottom of the ball); FIBA wants the top back at 1.2 to 1.4 m
{const s=ball({y:1.8+BR});let hit=0,top=0;for(let i=0;i<480;i++){step(s,k=>{if(k=='floor')hit++});if(hit==1)top=Math.max(top,s.y+BR);if(hit>1)break}
 ok('drop 1.8 m rebounds to about 1.3 m (top of ball)',top>1.24&&top<1.36,`top ${f(top,3)} m`)}

// 2. Tran & Silverberg free throw: released 2.134 m up, 52 degrees, 3 rev/s, aimed just behind centre. Published speed 7.19 m/s
{const p=[FT_X,2.134,0],t=[HX+.07,RIM_Y,0],v=launch(p,t,52*Math.PI/180,3),sp=Math.hypot(v[0],v[1],v[2]),r=sim(p,v,3);
 ok('52 deg 3 rev/s free throw goes in',r.made,`solved ${f(sp,3)} m/s (published 7.19), swish ${!!r.swish}`);
 // the paper does not put its release point on the line; shooters let go about a quarter metre past it
 const p2=[FT_X+.25,2.134,0],v2=launch(p2,t,52*Math.PI/180,3),s2=Math.hypot(v2[0],v2[1],v2[2]);
 ok('released 0.25 m past the line: near published',Math.abs(s2-7.19)<.1,`${f(s2,3)} m/s (${f(s2-7.19,3)} from 7.19)`);
 // how much speed error still goes in
 let lo=sp,hi=sp;const k=x=>sim(p,[v[0]*x/sp,v[1]*x/sp,v[2]*x/sp],3).made;while(k(lo-.01))lo-=.01;while(k(hi+.01))hi+=.01;
 console.log(`     make window at 52 deg: ${f(lo,2)} to ${f(hi,2)} m/s`)}

// 3. spinning floor bounce against the rigid thin-shell formula (I = 2/3 m r^2)
for(const [name,vx,vy,wz,mu]of[['grips (little slip)',1.5,-4,8,.6],['backspin checks up',2,-4,18,.6],['slides (glancing)',9,-1,0,.6]]){
 const s=ball({y:BR+1e-4,vx,vy,wz});let got;const before={vx:0,vy:0,wz:0};
 // state just after this step's free flight
 const c={...s};fly(c);const v2=c.vy*c.vy-2*G*Math.max(0,BR-c.y),vn=Math.sqrt(v2),e=Math.max(.7,Math.min(.82,.84-.011*vn)),jn=(1+e)*vn,u=c.vx+c.wz*BR,j=Math.min(Math.abs(u)*.4,mu*jn)*Math.sign(u);
 step(s);const wantV=c.vx-j,wantW=c.wz-j/(2/3*BR),wantY=e*vn;
 ok(`floor bounce ${name}`,Math.abs(s.vx-wantV)<.01&&Math.abs(s.wz-wantW)<.05&&Math.abs(s.vy-wantY)<.01,`vx ${f(vx)}->${f(s.vx,3)} (formula ${f(wantV,3)}), spin ${f(wz)}->${f(s.wz,2)} (formula ${f(wantW,2)})`)}

// 4. energy never grows, anywhere: throws into floor, iron, glass, stanchion and net
{let worst=0,n=0,at=[];const E=s=>MASS*(G*s.y+.5*(s.vx*s.vx+s.vy*s.vy+s.vz*s.vz))+.5*(2/3)*MASS*BR*BR*(s.wx*s.wx+s.wy*s.wy+s.wz*s.wz);
 let seed=7;const R=()=>(seed=(seed*48271)%2147483647)/2147483647,r=(a,b)=>a+(b-a)*R();
 const count={floor:0,rim:0,board:0,net:0,score:0};
 for(let t=0;t<1500;t++){const near=t%2;const s=ball(near?{x:HX+r(-.5,.35),y:r(2.6,4.2),z:r(-.5,.5),vx:r(-3,4),vy:r(-5,1),vz:r(-3,3),wx:r(-30,30),wy:r(-30,30),wz:r(-30,30)}:{x:r(-L,L),y:r(.2,4),z:r(-W,W),vx:r(-9,9),vy:r(-6,7),vz:r(-9,9),wx:r(-40,40),wy:r(-40,40),wz:r(-40,40)});
  step(s);let e=E(s);for(let i=0;i<960;i++){step(s,k=>count[k]++);const e2=E(s);const d=e2-e;if(d>worst){worst=d;at=[s.x,s.y,s.z]}e=e2;n++}} // the first step only clears starts that overlap steel
 ok('energy never grows (1500 throws, 4 s each)',worst<.02,`largest one-step rise ${worst.toExponential(1)} J over ${n} steps at ${at.map(x=>x.toFixed(2))}; contacts ${JSON.stringify(count)}`)}

// 5. rest and roll: nothing jitters for ever, rolling ball matches no-slip
{const s=ball({y:BR,vx:3});for(let i=0;i<480;i++)step(s);ok('sliding ball turns into a roll',Math.abs(s.wz*BR+s.vx)<.02&&s.y-BR<1e-6,`v ${f(s.vx,3)} m/s, spin*r ${f(-s.wz*BR,3)}`);
 for(let i=0;i<240*12;i++)step(s);ok('rolling ball stops',Math.hypot(s.vx,s.vz)<.01,`v ${f(s.vx,4)} at x ${f(s.x,2)}`)}

// 6. planners land with the same integrator
{let worst=0;for(let i=0;i<300;i++){const p=[Math.random()*10-5,.9+Math.random(),Math.random()*8-4],t=[Math.random()*20-10,1.3,Math.random()*10-5],T=.25+Math.hypot(t[0]-p[0],t[2]-p[2])/11,v=lob(p,t,T);
  const s=ball({x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2]});const d=Math.hypot(v[0],v[2]),k=2*Math.PI/d;s.wx=-v[2]*k;s.wz=v[0]*k;const n=Math.floor(T/H);let fl=0;for(let j=0;j<n;j++)fly(s);const rr=T-n*H;
  worst=Math.max(worst,Math.hypot(s.x+s.vx*rr-t[0],s.y+s.vy*rr-t[1],s.z+s.vz*rr-t[2]))}
 ok('lob() passes arrive where aimed (300)',worst<.01,`worst miss ${f(worst*100,2)} cm`);
 let w2=0;for(let i=0;i<100;i++){const p=[0,1.2,0],a=Math.random()*6.28,d=3+Math.random()*6,t=[Math.cos(a)*d,.9,Math.sin(a)*d],T=Math.max(.3,d/9.8),v=bounceLob(p,t,T),s=ball({x:0,y:1.2,z:0,vx:v[0],vy:v[1],vz:v[2]});for(let j=0;j<Math.round(T/H);j++)step(s);w2=Math.max(w2,Math.hypot(s.x-t[0],s.z-t[2]))}
 ok('bounceLob() bounce passes arrive (100)',w2<.05,`worst miss ${f(w2*100,1)} cm`)}
{const spots=[[FT_X,2.3,0],[HX-7.4,2.3,0],[HX-6.9,2.2,6],[HX-.4,2.2,6.9],[HX-4,2.6,2.5],[HX-1.6,2.5,1.4],[HX-1.2,2.7,-.8],[HX-12,2.3,1],[HX-.5,2.9,.3]];let tot=0;
 for(const bank of[false,true]){let mk=0,ms=0,sw=0,n=0,bk=0,time=performance.now();
  for(const p of spots){if(bank&&(Math.abs(p[2])<.7||p[0]<HX-5.5))continue;for(let i=0;i<60;i++){const layup=p[0]>HX-2,bs=layup?.6:2.6,o={bank,bs,clean:i%3==0};const a=planShot(p,1,true,o),b=planShot(p,1,false,{bs});n++;
    if(a.r.made&&sim(p,a.v,bs).made)mk++;if(!b.r.made&&!sim(p,b.v,bs).made)ms++;if(a.r.board)bk++;if(a.r.swish)sw++}}
  time=performance.now()-time;ok(`planShot ${bank?'bank':'direct'}: asked to make, makes`,mk/n>.98,`${mk}/${n} (swish ${sw}, off glass ${bk}), ${f(time/n/2,2)} ms per plan`);
  ok(`planShot ${bank?'bank':'direct'}: asked to miss, misses`,ms/n>.98,`${ms}/${n}`)}}

// 7. dropped through the ring (dunk) scores; thrown up from underneath does not
{const a=ball({x:HX,y:RIM_Y+.1,vx:-.25,vy:-6.2});let m=0;for(let i=0;i<120;i++)step(a,k=>{if(k=='score')m++});ok('dunk through the ring scores once',m==1,`score events ${m}`);
 const b=ball({x:HX,y:2.0,vy:6.5});let u=0;for(let i=0;i<480;i++)step(b,k=>{if(k=='score')u++});ok('up from under the net does not score',u==0,`score events ${u}, topped out under/at rim`)}

// 8. the glass grips: a backspinning ball comes down off it steeper than a dead one
{const run=wz=>{const s=ball({x:BBX-BR-.02,y:3.45,vx:5,vy:1,wz});let out;for(let i=0;i<24;i++)step(s,k=>{if(k=='board')out=1});return s};const a=run(0),b=run(18);
 ok('backspin grips the glass',b.vy<a.vy-.5,`vy after glass: no spin ${f(a.vy)}, 3 rev/s ${f(b.vy)} m/s`)}
// 9. rim: backspin softens the bounce off the front of the iron
{const run=wz=>{const s=ball({x:HX-RIM_R-.17,y:RIM_Y+.2,vx:3,vy:-2.5,wz});for(let i=0;i<40;i++)step(s);return s};const a=run(-15),b=run(15);
 ok('backspin softens the rim, topspin kicks',b.vx<a.vx,`vx after front iron: topspin ${f(a.vx)}, backspin ${f(b.vx)} m/s`)}
console.log(bad?`${bad} FAILED`:'all checks passed');process.exit(bad?1:0);
