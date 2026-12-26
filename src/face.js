// Living faces: blinks, gaze, breathing, effort and mood, all read from what the player is doing.
import {clamp,sat,damp,rand,smooth,lerp,TAU} from './math.js';
export const MOOD={yell:{open:.88,effort:.62},smile:{smile:.95,open:.10},smirk:{smile:.50},down:{sad:.85},what:{sad:.80,open:.34},ouch:{effort:.95,open:.18},proud:{effort:.30,smile:.32},focus:{effort:.30}};
export class Face{
 constructor(seed=1){this.v=new Float32Array(9);/* open effort smile sad lid gazeX gazeY oo ee */this.tk=0;this.bt=rand(.4,3);this.bl=9;this.ph=rand(0,TAU);this.m=null;this.sx=this.sy=0;this.st=0;this.loud=(seed*.6180339)%1>.38;this.base=.04+.09*((seed*.7548776)%1)}
 // a feeling: starts after `wait`, fades over `dur`. A weaker one never interrupts a stronger one
 feel(k,dur=1.6,wait=0,amp=1){const o=MOOD[k];const p=o==null?0:amp*(Math.max(...Object.values(o)));if(this.m&&this.m.t<this.m.dur*.6&&this.m.p>p+.05)return;this.m={o,dur,t:-wait,amp,p}}
 // mouth moves as speech does for `dur` seconds
 talk(dur=1.2){this.tk=Math.max(this.tk,dur)}
 update(dt,g,h,tgt){const v=this.v,sta=h?h.sta:1,sp=h?h.speed:0;const tired=sat((.95-sta)*1.45);this.ph=(this.ph+dt*TAU*(.25+.55*tired+.035*Math.min(6,sp)))%TAU;let open=(.02+.24*tired+.016*Math.min(6,sp))*(.35+.65*(.5+.5*Math.sin(this.ph))),eff=this.base,smile=0,sad=0;
  if(h&&h.it){const a=h.act;if(a)switch(a.type){case'shot':eff+=.20;open*=.25;break;case'layup':eff+=.42;open+=.12;break;case'dunk':eff+=.80;open+=.36;break;case'jump':eff+=a.kind=='contest'?.34:.60;open+=a.kind=='contest'?.30:.16;break;case'steal':eff+=.42;break}else if(h.it.sprint&&sp>4.5)eff+=.15;if(h.posting)eff+=.28;if(h.stun>0||h.stumble>0){open+=.35;sad+=.45}if(h.onfire)smile+=.16}
  const m=this.m;if(m){m.t+=dt;if(m.t>=m.dur)this.m=null;else if(m.t>0){const k=smooth(m.t,0,.14)*(1-smooth(m.t,m.dur*.62,m.dur))*m.amp,o=m.o;open=lerp(open,o.open||open*.5,k);eff=lerp(eff,o.effort||0,k);smile=lerp(smile,o.smile||0,k);sad=lerp(sad,o.sad||0,k)}}
  let oo=0,ee=0;if(this.tk>0){this.tk-=dt;this.ta=(this.ta??0)+dt*TAU*4.3;const k=sat(this.tk/.15),s=Math.sin(this.ta),syl=Math.sin(this.ta*.37+this.ph);open=Math.max(open,k*(.10+.30*Math.abs(s)));oo=k*sat(syl)*.7;ee=k*sat(-syl)*.7}v[7]=damp(v[7],oo,.04,dt);v[8]=damp(v[8],ee,.04,dt);
  eff*=1-.45*sat(open);smile*=1-.45*sat(open);sad*=1-.35*sat(open);
  const T=[open,eff,smile,sad];for(let i=0;i<4;i++)v[i]=damp(v[i],sat(T[i]),T[i]>v[i]?.05:.13,dt);
  // eyes
  this.bt-=dt;this.bl+=dt;if(this.bt<=0){this.bt=Math.random()<.18?.28:rand(1.6,5.2);this.bl=0}const u=this.bl/.17;const blink=u<.32?u/.32:u<1?1-(u-.32)/.68:0;
  this.st-=dt;if(this.st<=0){this.st=rand(.35,1.9);this.sx=rand(-.06,.06);this.sy=rand(-.035,.035)}let gx=0,gy=0;
  if(tgt&&g){const e=g.head.matrix.elements,dx=tgt[0]-e[12],dy=tgt[1]-e[13]-.05,dz=tgt[2]-e[14],l=Math.hypot(dx,dy,dz)||1,x=(e[0]*dx+e[1]*dy+e[2]*dz)/l,y=(e[4]*dx+e[5]*dy+e[6]*dz)/l,z=(e[8]*dx+e[9]*dy+e[10]*dz)/l;if(z>-.2){const q=Math.max(z,.35);gx=clamp(x/q*.62,-.30,.30);gy=clamp(y/q*.58,-.20,.16)}}
  v[5]=damp(v[5],gx+this.sx,.025,dt);v[6]=damp(v[6],gy+this.sy,.03,dt);v[4]=Math.min(1,Math.max(blink,clamp(-v[6]*.9-.02,0,.20)+(tired>.7?.10:0)));g&&g.face(v)}
}
