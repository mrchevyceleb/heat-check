// Hands lab: a hoop, a ball and two hands drawn exactly as the colliders see them.
// Scripted motions drive the Quest 3 emulator's controllers; in a real headset, B gives you the ball and A calibrates.
import * as THREE from 'three';
import {Tracker,GRIP_TO_PALM,OFFSET} from '../input/tracker.js';
import {PhysBall} from '../phys/ball.js';
import {HandBall} from '../phys/handball.js';
import {MOTIONS,newFrame} from '../phys/motions.js';
import {toTuning,PRESETS} from '../meta/sliders.js';
import {HX,RIM_Y,RIM_R,TUBE,BR,BBX,BB_W,BB_B,BB_T,ARC,KEY,FT_X,L,W} from '../../court.js';

const DT=1/72,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.65,...o});
const make=(geo,mat,x=0,y=0,z=0,parent=scene)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
const painted=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};

const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.xr.enabled=true;document.body.append(renderer.domElement);
const side=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});side.setSize(innerWidth,innerHeight);side.shadowMap.enabled=true;
Object.assign(side.domElement.style,{position:'fixed',inset:0,display:'none',zIndex:1e4});document.body.append(side.domElement); // above the emulator's own canvas
const scene=new THREE.Scene();scene.background=new THREE.Color('#1a1d24');
scene.add(new THREE.HemisphereLight('#dfe8ff','#4a3524',1.4));
const sun=new THREE.DirectionalLight('#fff2dd',2.2);sun.position.set(HX-6,9,5);sun.target.position.set(HX-4,0,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});scene.add(sun,sun.target);

// floor with the lane and arc painted from court.js
const floor=painted(2048,1024,(g,w,h)=>{const X=x=>x/L*w,Z=z=>(z+W)/(2*W)*h;for(let i=0;i<64;i++){g.fillStyle=`hsl(32,${48+(i*37)%9}%,${47+(i*53)%8}%)`;g.fillRect(0,i*h/64,w,h/64+1)}
 g.fillStyle='rgba(150,38,30,.55)';g.fillRect(X(FT_X),Z(-KEY),X(L)-X(FT_X),Z(KEY)-Z(-KEY));g.strokeStyle='#f4efe4';g.lineWidth=7;g.strokeRect(X(FT_X),Z(-KEY),X(L)-X(FT_X),Z(KEY)-Z(-KEY));
 g.beginPath();g.ellipse(X(HX),Z(0),X(ARC),ARC/(2*W)*h,0,Math.PI*.62,Math.PI*1.38);g.stroke();g.beginPath();g.ellipse(X(FT_X),Z(0),X(1.8),1.8/(2*W)*h,0,0,7);g.stroke();g.strokeRect(3,3,w-6,h-6)});
make(new THREE.PlaneGeometry(L,2*W),std('#fff',{map:floor,roughness:.35}),L/2,0,0).rotation.x=-Math.PI/2;
// the hoop, where the physics has it
make(new THREE.TorusGeometry(RIM_R+TUBE,TUBE,10,64),std('#e2591d',{metalness:.4}),HX,RIM_Y,0).rotation.x=Math.PI/2;
make(new THREE.BoxGeometry(.032,BB_T-BB_B,BB_W*2),std('#cfe4ee',{transparent:true,opacity:.28,roughness:.08}),BBX+.016,(BB_B+BB_T)/2,0);
for(const[dy,dz,h,d]of[[.08,0,.02,.61],[.53,0,.02,.61],[.305,.295,.47,.02],[.305,-.295,.47,.02]])make(new THREE.BoxGeometry(.006,h,d),std('#fff'),BBX-.004,RIM_Y-.1+dy,dz);
make(new THREE.BoxGeometry(.15,.05,.19),std('#e2591d'),BBX-.075,RIM_Y-.03,0);
const pole=(a,b,r)=>{const d=b.clone().sub(a),m=make(new THREE.CylinderGeometry(r,r,d.length(),16),std('#2b2f36',{metalness:.5}));m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(Y,d.normalize())};
for(const z of[-1,1]){pole(new THREE.Vector3(13.42,3.42,z*.2),new THREE.Vector3(16.3,1.8,z*.2),.075);pole(new THREE.Vector3(14.3,3.05,z*.26),new THREE.Vector3(16.9,.5,z*.26),.05)}
{const pts=[],n=12,at=(i,k)=>{const a=i/n*Math.PI*2,r=RIM_R-(RIM_R-.135)*k;return new THREE.Vector3(HX+Math.cos(a)*r,RIM_Y-.42*k,Math.sin(a)*r)};
 for(let i=0;i<n;i++)for(let k=0;k<4;k++)pts.push(at(i,k/4),at(i+.5,(k+1)/4),at(i+1,k/4),at(i+.5,(k+1)/4));
 scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#eee'})))}

const skin=painted(1024,512,(g,w,h)=>{g.fillStyle='#c65a22';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=i&1?'rgba(0,0,0,.12)':'rgba(255,190,140,.12)';g.fillRect((i*719)%w,(i*373)%h,3,3)}
 g.strokeStyle='#17100c';g.lineWidth=9;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,.25,.5,.75,1]){g.moveTo(x*w,0);g.lineTo(x*w,h)}g.stroke();
 for(const c of[.125,.625]){g.beginPath();for(let i=0;i<=60;i++){const y=i/60*h,x=(c+.085*Math.sin(i/60*Math.PI))*w;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.beginPath();for(let i=0;i<=60;i++){const y=i/60*h,x=(c+.25-.085*Math.sin(i/60*Math.PI))*w;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}});
const ballMesh=make(new THREE.SphereGeometry(BR,48,32),std('#fff',{map:skin,roughness:.75}));
const trail=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(600*3),3)),new THREE.LineBasicMaterial({color:'#ffd23f'}));trail.frustumCulled=false;scene.add(trail);

const target=make(new THREE.TorusGeometry(.2,.015,8,40),std('#3fd0ff',{emissive:'#1b6f8a'}));target.rotation.y=Math.PI/2;target.visible=false; // the mate's chest

// hands: the palm disc and the five finger segments the ball collides with
const flesh=std('#b9825f',{roughness:.55}),seg=new THREE.CylinderGeometry(.009,.009,1,8),tipGeo=new THREE.SphereGeometry(.009,8,6);
const hands=[0,1].map(()=>{const g=new THREE.Group();scene.add(g);const palm=make(new THREE.CylinderGeometry(.057,.052,.022,24),flesh,0,.012,0,g);
 const arm=make(new THREE.CylinderGeometry(.026,.036,.24,12),flesh,0,.015,.17,g);arm.rotation.x=Math.PI/2;
 return{g,palm,fingers:Array.from({length:5},()=>({bone:make(seg,flesh,0,0,0,g),tip:make(tipGeo,flesh,0,0,0,g)}))}});

const rig=new THREE.Group(),camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.05,100);rig.add(camera);scene.add(rig);
const watcher=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,100);
const app={renderer,rig},tracker=new Tracker(),ball=new PhysBall(),hb=new HandBall(tracker,ball,toTuning(PRESETS.pro,{}));hb.side=1;
const hud=document.createElement('div');Object.assign(hud.style,{position:'fixed',left:'16px',top:'12px',font:'600 17px/1.5 ui-monospace,Menlo,monospace',color:'#fff',textShadow:'0 1px 3px #000',whiteSpace:'pre',zIndex:10001});document.body.append(hud);

const LAB=window.LAB={ready:true,todo:0,t:0,motion:null,releases:[],events:[],pulses:0,poseError:0,view:'side'};
for(const k of['floor','rim','board','net','palm','catch','score'])ball.on(k,e=>LAB.events.push({t:+LAB.t.toFixed(3),k,v:+e.v.toFixed(2),hand:e.hand}));
let last='';
hb.onRelease=r=>{const q=r.quality;LAB.releases.push({t:+LAB.t.toFixed(3),kind:r.kind,speed:+q.speed.toFixed(2),arc:+(q.arc*57.2958).toFixed(1),back:+q.spin.back.toFixed(2),side:+(q.side*100).toFixed(0),depth:+(q.depth*100).toFixed(0),assist:+(q.assist*57.2958).toFixed(1)});
 last=`${r.kind}  ${q.speed.toFixed(2)} m/s  arc ${(q.arc*57.2958).toFixed(0)}°  backspin ${q.spin.back.toFixed(1)} rev/s`+(r.kind=='shot'?`\nlands ${(q.depth*100).toFixed(0)} cm long, ${(q.side*100).toFixed(0)} cm right`:'')};

const F=newFrame(),ctx={ball,hb,gain:1.15,err:{speed:0,yaw:0,pitch:0,release:0}};
let offsets,trailN=0;
// write a motion frame into the emulator: palm pose -> grip pose -> the pointing-ray pose iwer is driven by
const inv=new THREE.Matrix4(),invQ=Q(),gq=Q(),gp=V(),mat=new THREE.Matrix4(),one=new THREE.Vector3(1,1,1);
function drive(){const X=window.XRD;LAB.motion.pose(LAB.t,ctx,F);rig.updateMatrixWorld(true);inv.copy(rig.matrixWorld).invert();invQ.copy(rig.quaternion).invert();
 gp.copy(F.head.p).applyMatrix4(inv);X.position.set(gp.x,gp.y,gp.z);gq.copy(F.head.q).premultiply(invQ);X.quaternion.set(gq.x,gq.y,gq.z,gq.w);
 for(const[i,name]of['left','right'].entries()){const h=F.hands[i],c=X.controllers[name];
  gq.copy(h.q).premultiply(invQ).multiply(GRIP_TO_PALM[i].clone().invert());gp.copy(h.p).applyMatrix4(inv).sub(OFFSET[i].clone().applyQuaternion(gq));
  mat.compose(gp,gq,one).multiply(offsets[i]);mat.decompose(gp,gq,V());c.position.set(gp.x,gp.y,gp.z);c.quaternion.set(gq.x,gq.y,gq.z,gq.w);
  c.updateButtonValue('squeeze',h.grip);c.updateButtonValue('trigger',h.grip)}}

LAB.run=(name,o={})=>{const m=MOTIONS[name];LAB.motion=m;LAB.t=0;LAB.todo=0;LAB.releases=[];LAB.events=[];LAB.poseError=0;last='';trailN=0;LAB.fresh=2;
 offsets||=['left','right'].map(n=>new THREE.Matrix4().fromArray(IWER.metaQuest3.controllerConfig.layout[n].gripOffsetMatrix).invert());
 hb.tuning=toTuning(PRESETS[o.tuning||'pro'],{});hb.targets=m.mate?[m.mate]:[];target.visible=!!m.mate;if(m.mate)target.position.set(m.mate.x,m.mate.y,m.mate.z);hb.reset();ball.holder=null;const s=ball.s;s.x=m.stand[0]+.4;s.y=m.empty?-5:1.2;s.z=m.stand[1];s.vx=s.vy=s.vz=s.wx=s.wy=s.wz=0;s.made=s.in=0;
 rig.position.set(m.stand[0],0,m.stand[1]);rig.rotation.set(0,-Math.PI/2,0);m.start(ctx);
 // camera: from the player's right, framing what this motion does; dribbles from the front, where left and right show
 const x=m.stand[0],z=m.stand[1],C={shot:[(x+HX)/2,2.3,(HX-x)*.95+3.2],pass:[x+3.3,1.3,6.6],catch:[x+1.6,1.2,5.2],dribble:[x+.3,.75,0]}[m.kind];
 if(m.kind=='dribble')watcher.position.set(x+3.4,1.6,z-.5);else watcher.position.set(C[0]-.6,C[1]+.35,z+C[2]);watcher.lookAt(C[0],C[1],z);drive()};
LAB.advance=n=>new Promise(res=>{LAB.todo=n;LAB.done=res});
LAB.show=v=>{LAB.view=v;side.domElement.style.display=v=='side'?'block':'none'};
LAB.enter=async()=>{const x=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']});await renderer.xr.setSession(x)};

function paint(){const s=ball.s;ballMesh.position.set(s.x,s.y,s.z);ballMesh.quaternion.fromArray(ball.q);ballMesh.visible=s.y>-1;
 for(const[i,h]of hands.entries()){const t=tracker.hand[i];h.g.visible=t.on;h.g.position.copy(t.p);h.g.quaternion.copy(t.q);
  for(let k=0;k<5;k++){const f=t.fingers[k],a=V().set(f[0],f[1],f[2]),b=V().set(f[3],f[4],f[5]),d=b.clone().sub(a),{bone,tip}=h.fingers[k];bone.position.copy(a).addScaledVector(d,.5);bone.scale.y=d.length()||1e-3;bone.quaternion.setFromUnitVectors(Y,d.normalize());tip.position.copy(b)}}
 const r=LAB.releases.at(-1);hud.textContent=`${LAB.motion?.name||'free play'}   t ${LAB.t.toFixed(2)} s   ball ${hb.state}${ball.s.made?'   SCORE':''}\n${last}`}

let was=0;
renderer.setAnimationLoop((time,frame)=>{const m=LAB.motion,dt=m?DT:Math.min(.05,(time-was)/1000||DT);was=time;
 if(!m||LAB.todo>0){
  tracker.update(dt,frame,app);
  if(m){ // the first frames only settle the emulated pose
   if(LAB.fresh){if(!--LAB.fresh){for(const h of tracker.hand){h.count=0}if(!m.empty)hb.give(1)}}
   else{const h=tracker.hand[1];if(F.hands[1]&&h.on&&LAB.t>.1)LAB.poseError=Math.max(LAB.poseError,h.p.distanceTo(LAB.want));hb.step(dt);ball.update(dt);LAB.t+=dt}
   drive();LAB.want=(LAB.want||V()).copy(F.hands[1].p);if(!--LAB.todo)LAB.done?.()}
  else{if(tracker.hand[1].hit('b'))hb.give(1);if(tracker.hand[1].hit('a'))hb.calibrate();hb.step(dt);ball.update(dt)}
  if(!hb.holding&&!LAB.fresh&&ball.s.y>0&&m?.kind!='dribble'){if(trailN<600){trail.geometry.attributes.position.setXYZ(trailN++,ball.s.x,ball.s.y,ball.s.z);trail.geometry.attributes.position.needsUpdate=true}}else if(!m)trailN=0;
  trail.geometry.setDrawRange(0,trailN)}
 paint();renderer.render(scene,camera);if(LAB.view=='side')side.render(scene,watcher)});

rig.position.set(HX-4.3,0,0);rig.rotation.set(0,-Math.PI/2,0);camera.position.set(0,1.7,0);
const button=document.createElement('button');button.textContent='Enter VR';Object.assign(button.style,{position:'fixed',right:'16px',top:'12px',padding:'10px 18px',zIndex:3});button.onclick=LAB.enter;document.body.append(button);
window.READY=true;
