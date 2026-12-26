// Power. A held controller is far lighter than a 0.62 kg ball, so hand speed alone throws short or long.
// A few natural free throws tell us this player's own scale. Plain JSON in, plain JSON out.
import {solveSwish,HELP} from './aim.js';

// before calibration: the hand trails the fingertips a little, so launch a bit faster than measured
export const defaultCal=src=>({v:1,src,gain:src=='hand'?1.2:1.15,yaw:0,n:0,spread:0});
const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
// mean without the wildest quarter: steadier than a median on a handful of shots, still deaf to one bad one
const trimmed=a=>{const s=[...a].sort((x,y)=>x-y),cut=Math.round(s.length/8),k=s.slice(cut,s.length-cut);return k.reduce((t,x)=>t+x,0)/k.length};
const clamp=(x,a,b)=>x<a?a:x>b?b:x;

export class Calibration{
 constructor(){this.need=8;this.ratio=[];this.yaw=[];this.n=0;this.spread=1}
 // one shot as the hands really threw it (no gain, no assist). False when it was not a usable free throw.
 add(p,v,w,side){const speed=Math.hypot(v[0],v[1],v[2]),arc=Math.atan2(v[1],Math.hypot(v[0],v[2]));if(speed<2.5||arc<.6||arc>1.35)return false;
  const u=solveSwish(p,v,w,side);if(!u)return false;const r=Math.hypot(u[0],u[1],u[2])/speed;let y=Math.atan2(u[2],u[0])-Math.atan2(v[2],v[0]);y=Math.atan2(Math.sin(y),Math.cos(y));
  if(r<.65||r>2||Math.abs(y)>.35)return false;this.ratio.push(r);this.yaw.push(y);this.n++;
  const m=median(this.ratio);this.spread=median(this.ratio.map(x=>Math.abs(x-m)));return true}
 get done(){return this.n>=this.need&&(this.spread<.035||this.n>=this.need+4)}
 // yaw is a small systematic pull to one side, in radians; only trusted when the shots agree on it
 result(src){const y=this.n?median(this.yaw):0,same=this.n?median(this.yaw.map(x=>Math.abs(x-y))):1;
  // how far off these throws usually were once the gain is allowed for: where the shot help starts for this arm
  const g=median(this.ratio),miss=this.n?median(this.ratio.map((r,i)=>Math.max(Math.abs(this.yaw[i]-y),Math.abs(r/g-1)/.6))):HELP.start;
  return{v:1,src,gain:+clamp(trimmed(this.ratio),.85,1.8).toFixed(3),yaw:+clamp(Math.abs(y)>same?y:0,-.1,.1).toFixed(3),n:this.n,spread:+this.spread.toFixed(3),miss:+clamp(miss,HELP.lo,HELP.hi).toFixed(3)}}
}
