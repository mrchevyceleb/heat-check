// Uniform, sneaker, tattoo and logo painting (all original designs, drawn at load).
import * as THREE from 'three';
import {rng,TAU} from './math.js';
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export function tex(c,srgb=true,rep=false){const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)/255};
export function mixc(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
// home = light ("association") set, away = primary colour set
export function kitColors(team,home){const[p,s,a]=team.c;const light=lum(s)>.8?s:'#f5f5f2';return home?{base:light,ink:p,trim:lum(a)>.85?p:a,alt:lum(s)>.8?a:s,dark:p}:{base:p,ink:lum(s)>.35?s:'#ffffff',trim:a,alt:s,dark:mixc(p,'#000000',.45)}}
export function drawMark(g,team,x,y,r,c1,c2){ // team emblem inside a circle of radius r
 g.save();g.translate(x,y);g.scale(r/100,r/100);g.lineJoin='round';g.lineCap='round';const F=c=>g.fillStyle=c,P=(...a)=>{g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
 switch(team.id){
 case'HBR':F(c1);g.beginPath();g.moveTo(-96,52);g.bezierCurveTo(-60,-60,10,-108,84,-56);g.bezierCurveTo(40,-66,18,-30,44,-4);g.bezierCurveTo(60,14,86,8,96,-8);g.bezierCurveTo(98,40,60,64,18,60);g.bezierCurveTo(-24,56,-50,30,-96,52);g.fill();F(c2);for(let i=0;i<3;i++){g.beginPath();g.moveTo(-90,62+i*16);g.bezierCurveTo(-40,38+i*16,10,82+i*14,88,50+i*16);g.bezierCurveTo(20,96+i*12,-40,54+i*16,-90,68+i*16);g.fill()}break;
 case'FRG':F(c1);P([-78,-34],[86,-34],[86,-8],[40,6],[26,38],[56,62],[56,82],[-56,82],[-56,62],[-26,38],[-34,8],[-78,-10]);F(c2);P([-8,-42],[-34,-86],[-6,-70],[4,-104],[18,-66],[44,-84],[24,-42]);break;
 case'VLT':F(c1);P([26,-100],[-58,16],[-6,16],[-30,100],[62,-22],[8,-22]);g.strokeStyle=c2;g.lineWidth=10;g.beginPath();g.arc(0,0,92,.35,2.0);g.stroke();g.beginPath();g.arc(0,0,92,3.5,5.15);g.stroke();break;
 case'MON':F(c1);P([-84,46],[-92,-46],[-46,-4],[0,-84],[46,-4],[92,-46],[84,46]);F(c2);g.fillRect(-84,56,168,20);for(const[a,b]of[[-92,-56],[0,-94],[92,-56]]){g.beginPath();g.arc(a,b,11,0,TAU);g.fill()}break;
 case'GLC':F(c1);P([0,-100],[50,-20],[96,70],[30,56],[0,88],[-30,56],[-96,70],[-50,-20]);F(c2);P([0,-70],[26,-12],[0,44],[-26,-12]);P([44,6],[70,54],[34,40]);P([-44,6],[-70,54],[-34,40]);break;
 case'TMB':F(c1);for(let i=0;i<3;i++)P([0,-100+i*44],[42+i*14,-34+i*42],[-42-i*14,-34+i*42]);F(c2);g.fillRect(-13,50,26,46);break;
 case'HRN':g.strokeStyle=c1;g.lineWidth=20;g.beginPath();g.moveTo(30,92);g.bezierCurveTo(-62,58,72,-2,-4,-34);g.bezierCurveTo(-34,-48,-30,-82,2,-84);g.stroke();F(c1);g.beginPath();g.ellipse(6,-80,20,15,.2,0,TAU);g.fill();F(c2);P([20,-90],[98,-66],[22,-68]);F(c1);P([-12,40],[-94,8],[-70,34],[-96,44],[-62,56],[-80,74],[2,82]);F(c2);g.beginPath();g.arc(8,-83,4.5,0,TAU);g.fill();P([-12,-92],[-60,-104],[-8,-84]);break;
 case'MID':F(c1);g.beginPath();g.arc(0,0,92,.9,5.4);g.arc(28,-10,70,5.2,1.1,true);g.fill();F(c2);[[-20,14,18,56],[2,-20,20,90],[26,2,16,68],[46,26,14,44]].forEach(b=>g.fillRect(...b));break}
 g.restore()}
const fit=(g,t,font,size,max)=>{g.font=`${size}px "${font}"`;const w=g.measureText(t).width;return w>max?max/w:1};
function label(g,t,x,y,font,size,max,fill,stroke,lw=0,sp=0){g.save();g.translate(x,y);g.scale(.735*fit(g,t,font,size,max/.735),1);g.font=`${size}px "${font}"`;g.textAlign='center';g.textBaseline='middle';if(sp)g.letterSpacing=sp+'px';if(stroke&&lw){g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=lw;g.strokeText(t,0,0)}g.fillStyle=fill;g.fillText(t,0,0);g.restore()}
function arcText(g,t,x,y,font,size,R,fill,stroke,lw){g.save();g.font=`${size}px "${font}"`;g.textAlign='center';g.textBaseline='middle';let w=0;const ws=[...t].map(c=>{const m=g.measureText(c).width+size*.03;w+=m;return m}),mx=400,k=Math.min(1,mx/w);let a=-w*k/2/R;g.translate(x,y+R);g.scale(.735,1);for(let i=0;i<t.length;i++){a+=ws[i]*k/2/R;g.save();g.rotate(a);g.translate(0,-R);g.scale(k,1);if(lw){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.strokeText(t[i],0,0)}g.fillStyle=fill;g.fillText(t[i],0,0);g.restore();a+=ws[i]*k/2/R}g.restore()}
function pattern(g,team,K,W,H){const id=team.style.pat;g.save();g.globalAlpha=1;const side=(x0,x1,c)=>{g.fillStyle=c;g.fillRect(x0,0,x1-x0,H)};
 // side panels sit at u=0/.5/1
 const S=[[0,W*.052],[W*.448,W*.552],[W*.948,W]];
 if(id=='wave'){for(const[a,b]of S)side(a,b,K.ink);g.strokeStyle=K.trim;g.lineWidth=7;for(const x of[W*.056,W*.444,W*.556,W*.944]){g.beginPath();for(let y=0;y<=H;y+=8)g.lineTo(x+Math.sin(y*.03)*6,y);g.stroke()}}
 if(id=='chevron'){for(const[a,b]of S)side(a,b,K.dark);g.strokeStyle=K.trim;g.lineWidth=10;g.lineJoin='miter';for(const c of[.25,.75])for(let i=0;i<3;i++){g.globalAlpha=.9-i*.28;g.beginPath();g.moveTo(W*(c-.2),H*(.80+i*.045));g.lineTo(W*c,H*(.90+i*.045));g.lineTo(W*(c+.2),H*(.80+i*.045));g.stroke()}}
 if(id=='bolt'){for(const[a,b]of S)side(a,b,K.alt);g.fillStyle=K.ink;for(const c of[0,.5,1]){g.beginPath();[[.012,.3],[-.03,.62],[-.002,.62],[-.02,.95],[.034,.55],[.006,.55],[.03,.3]].forEach((p,i)=>g[i?'lineTo':'moveTo'](W*(c+p[0]),H*p[1]));g.fill()}}
 if(id=='pin'){g.globalAlpha=.32;g.fillStyle=K.ink;for(let x=0;x<W;x+=W/44)g.fillRect(x,0,2,H);g.globalAlpha=1;for(const[a,b]of S)side(a,b,K.ink)}
 if(id=='shard'){for(const[a,b]of S)side(a,b,K.ink);g.fillStyle=K.trim=='#ffffff'?K.alt:K.trim;const R=rng(5);for(const c of[0,.5,1])for(let i=0;i<9;i++){const y=H*(.3+i*.08),s=R()*.03+.02;g.globalAlpha=.55;g.beginPath();g.moveTo(W*(c-s),y);g.lineTo(W*(c+s*.6),y+H*.03);g.lineTo(W*(c-s*.2),y+H*.11);g.fill()}}
 if(id=='plank'){for(const[a,b]of S)side(a,b,K.alt);g.fillStyle=K.ink;for(const x of[W*.054,W*.436,W*.554,W*.936])g.fillRect(x,0,10,H)}
 if(id=='reed'){for(const[a,b]of S)side(a,b,K.dark);const R=rng(4);g.lineCap='round';for(const c of[0,.5,1])for(let i=0;i<13;i++){const o=(R()-.5)*.12,h=.25+R()*.45;g.strokeStyle=i%3?K.ink:K.trim;g.lineWidth=3+R()*4;g.beginPath();g.moveTo(W*(c+o),H);g.quadraticCurveTo(W*(c+o),H*(1-h*.6),W*(c+o+(R()-.5)*.05),H*(1-h));g.stroke()}}
 if(id=='city'){for(const[a,b]of S)side(a,b,K.dark);const R=rng(9);for(const c of[.25,.75])for(let i=-9;i<=9;i++){const h=.05+R()*.12;g.fillStyle=i%2?K.ink:K.trim;g.globalAlpha=.8;g.fillRect(W*(c+i*.0205-.008),H*(1-h-.06),W*.015,H*.4)}}
 g.restore()}
// relief=true draws only the sewn-on lettering as a height map: raised twill with a running stitch round it
export function jerseyCanvas(team,home,p,size=1024,relief=false){const c=cv(size,size),g=c.getContext('2d'),K=kitColors(team,home);g.scale(size/1024,size/1024);const W=1024,H=1024,py=y=>(1-(y-1.05)/.70)*H;g.fillStyle=relief?'#000':K.base;g.fillRect(0,0,W,H);if(!relief)pattern(g,team,K,W,H);
 const nf=team.style.num,out=lum(K.base)>.5?(K.trim==K.base?K.dark:K.trim):K.dark,ol0=lum(K.ink)>.4&&lum(K.base)>.4?K.dark:out,ol=ol0==K.ink?(K.alt!=K.ink&&K.alt!=K.base?K.alt:K.base):ol0;
 const word=(home?team.name:team.city).toUpperCase(),num=String(p.num),last=(p.last||p.name||'').toUpperCase();
 const type=(fill,line,w)=>{arcText(g,word,W*.25,py(1.512),nf,84,640,fill,line,w*9);
  label(g,num,W*.25,py(1.375),nf,190,330,fill,line,w*13);label(g,num,W*.75,py(1.40),nf,322,400,fill,line,w*16);
  arcText(g,last,W*.75,py(1.578),'Saira Extra Condensed',80,900,fill,line===ol?null:line,line===ol?0:w*7)};
 if(relief){type('#8a8a8a','#6c6c6c',1);g.setLineDash([4,3]);type('rgba(0,0,0,0)','#fff',.22);return c}
 type(K.ink,ol,1);
 g.save();g.translate(W*.75,py(1.638));g.scale(.735,1);drawMark(g,team,0,0,22,K.ink,K.trim==K.base?K.ink:K.trim);g.restore();
 g.fillStyle=K.ink;g.font='700 17px "Saira Extra Condensed"';g.fillText('UBL',W*.305,py(1.572));return c}
// an official's shirt, on the jersey's own layout (u .25 front, .75 back; ~1460 px a metre): grey, black side panels, a
// button placket, and the whistle on its lanyard. No name, no number. `relief` = the embossing, of which there is none
export function officialCanvas(size=1024,relief=false){const c=cv(size,size),g=c.getContext('2d');g.scale(size/1024,size/1024);const W=1024,py=y=>(1-(y-1.05)/.70)*1024;
 g.fillStyle=relief?'#000':'#8e9196';g.fillRect(0,0,W,1024);if(relief)return c;
 g.fillStyle='#17181b';for(const x of[0,W*.5,W])g.fillRect(x-30,py(1.48),60,1024);
 const x=W*.249;g.strokeStyle='#6f7278';g.lineWidth=3;for(const o of[-17,17]){g.beginPath();g.moveTo(x+o,0);g.lineTo(x+o,1024);g.stroke()}
 g.fillStyle='#2b2d31';for(const y of[1.64,1.57,1.50,1.22,1.15]){g.beginPath();g.arc(x,py(y),7,0,TAU);g.fill()}
 g.strokeStyle='#101114';g.lineWidth=7;for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*86,0);g.quadraticCurveTo(x+s*60,py(1.56),x+s*5,py(1.43));g.stroke()}
 g.fillStyle='#101114';g.beginPath();g.roundRect(x-34,py(1.43),64,36,16);g.fill();g.fillRect(x+4,py(1.43),44,17);
 g.fillStyle='#c9ccd2';g.beginPath();g.roundRect(x-28,py(1.43)+5,52,12,6);g.fill();g.fillRect(x+12,py(1.43)+5,32,8);
 g.fillStyle='#17181b';g.fillRect(W*.29,py(1.575),62,26);g.fillStyle='#f2f2f2';g.font='700 21px "Saira Extra Condensed"';g.textAlign='center';g.fillText('UBL',W*.29+31,py(1.575)+20);return c}
export function shortsCanvas(team,home){const W=1024,H=512,c=cv(W,H),g=c.getContext('2d'),K=kitColors(team,home);g.fillStyle=K.base;g.fillRect(0,0,W,H);const side=.13;for(const o of[0,.5]){const x=W*(o+side);if(team.style.pat=='pin'){g.globalAlpha=.3;g.fillStyle=K.ink;for(let i=0;i<22;i++)g.fillRect(W*o+i*W/44,0,2,H);g.globalAlpha=1}
  g.fillStyle=team.style.pat=='bolt'||team.style.pat=='plank'?K.alt:K.ink;g.beginPath();g.moveTo(x-22,0);g.lineTo(x+22,0);g.lineTo(x+46,H);g.lineTo(x-46,H);g.fill();g.fillStyle=K.trim;g.beginPath();g.moveTo(x-26,0);g.lineTo(x-20,0);g.lineTo(x-42,H);g.lineTo(x-52,H);g.fill();g.beginPath();g.moveTo(x+26,0);g.lineTo(x+20,0);g.lineTo(x+42,H);g.lineTo(x+52,H);g.fill();
  g.save();g.translate(W*(o+(o?.205:.045)),H*.80);g.scale(.8,1);drawMark(g,team,0,0,34,K.ink,K.trim==K.base?K.dark:K.trim);g.restore()}
 g.fillStyle=K.ink;g.fillRect(0,0,W,24);g.fillStyle=K.trim==K.base?K.alt:K.trim;g.fillRect(0,20,W,5);g.fillStyle=K.ink;g.fillRect(0,H-15,W,15);return c}
// colourway and design number of a player's sneakers; the shoe itself is painted in the shader.
// `apart`: a peach or tan upper reads as a bare foot from across a floor, so the kit's other colour takes it
const bare=x=>{const[r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));return r>90&&g>b&&g>r*.5&&g<r*.86&&r-b>r*.18&&r-b<r*.76};
export function shoeKit(team,home,L,apart){const K=kitColors(team,home),c=team.c,q=(L.shoe*3+(L.seed>>3))%8,W='#f1f1ee',D='#131417',X=(x)=>lum(x)>.5?D:W;const far=(x,y)=>Math.abs(lum(x)-lum(y))>.16?y:X(x);
 const P=[[home?W:c[0],far(home?W:c[0],K.ink),'#f7f7f4','#a8743f'],[c[0],far(c[0],c[1]),'#f7f7f4',c[1]],[D,far(D,c[1]),'#202227',c[1]],[W,c[0],'#f7f7f4',c[0]],[c[1],far(c[1],c[0]),'#f7f7f4',D],['#c9ff3c',D,'#f7f7f4',D],['#ff5a4d','#ffd9c7','#fff6ee','#8fe3e0'],[D,'#f1f1ee','#f7f7f4','#a8743f']][q];let[A,B,M,O]=P;if(apart&&bare(A))[A,B]=bare(B)?[D,A]:[B,A];
 const T=q==2||q==7?'#2a2c31':mixc(A,lum(A)>.5?'#000000':'#ffffff',.14),Lc=q==2?B:q==5?D:lum(T)>.5?(q%2?B:W):W;return{A,B,M,O,T,L:Lc,k:(L.shoe+(L.seed%7))%5}}
// two forearm/upper-arm sleeves of abstract line-work tattoos, u=around, v=along
export function tattooCanvas(seed){const c=cv(256,512),g=c.getContext('2d'),R=rng(seed*97+3);g.fillStyle='#fff';g.fillRect(0,0,256,512);g.strokeStyle=g.fillStyle='#10161c';g.lineCap='round';const n=5+Math.floor(R()*6);
 for(let k=0;k<n;k++){const x=R()*256,y=30+R()*440,s=24+R()*46,t=Math.floor(R()*7);for(const ox of[-256,0,256]){g.save();g.translate(x+ox,y);g.rotate((R()*0+k)*1.3);g.lineWidth=2.5;
  if(t==0)for(let i=0;i<9;i++){g.beginPath();g.ellipse(0,0,s*.28,s*(.35+i*.05),i*.7,0,Math.PI);g.stroke()} // petals
  if(t==1){for(let i=0;i<7;i++){g.beginPath();g.moveTo(0,i*7-20);g.quadraticCurveTo(s*.6,i*9-40,s*1.05,i*13-26);g.stroke();g.beginPath();g.moveTo(0,i*7-20);g.quadraticCurveTo(-s*.6,i*9-40,-s*1.05,i*13-26);g.stroke()}} // wings
  if(t==2){for(let i=0;i<5;i++){g.lineWidth=5-i*.6;g.strokeRect(-s*.6+i*6,-s*.6+i*6,s*1.2-i*12,s*1.2-i*12)}}
  if(t==3){g.beginPath();for(let i=0;i<11;i++){const a=i*TAU*2/5.5,r=i%2?s*.35:s*.8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.stroke()}
  if(t==4){g.lineWidth=4;g.beginPath();for(let i=0;i<50;i++){const a=i*.33;g.lineTo(Math.cos(a)*i*s/50,Math.sin(a)*i*s/50)}g.stroke()}
  if(t==5){g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();for(let j=0;j<16;j++)g.lineTo(-s+j*s/8,i*11-20+Math.sin(j*1.7+i)*7);g.stroke()}} // script-like waves
  if(t==6){for(let i=0;i<14;i++){g.beginPath();g.arc((i%5-2)*10,(Math.floor(i/5)-1)*12,3.4,0,TAU);g.fill()}}g.restore()}}
 if(R()<.6){const y=60+R()*380;g.fillRect(0,y,256,9);g.fillRect(0,y+16,256,4);g.fillRect(0,y+26,256,14)}return c}
// VR tattoo flash: seven original black-and-grey designs side by side (256x512 each), white = ink.
// Nothing may wrap the arm in a straight band: from across the floor that reads as a broken joint.
export function inkAtlas(){const W=256,H=512,c=cv(W*7,H),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,H);
 g.strokeStyle=g.fillStyle='#fff';g.lineCap=g.lineJoin='round';
 const line=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 const ring=(x,y,r,w)=>{g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()},dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const fade=(a,b)=>{const f=g.createLinearGradient(0,a,0,b);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,Math.min(a,b),W,Math.abs(b-a))};
 const leaf=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.34,l,0);g.quadraticCurveTo(l*.5,l*.34,0,0);g.fill();g.globalCompositeOperation='destination-out';line(1.2,[l*.12,0],[l*.86,0]);g.globalCompositeOperation='source-over';g.restore()};
 const draw=[
  R=>{for(let row=0;row<7;row++)for(let i=0;i<4;i++){const x=i*64+(row%2)*32,y=82+row*56;line(3,[x,y-30],[x+30,y],[x,y+30],[x-30,y],[x,y-30]);if((row+i)%3===0){g.beginPath();g.moveTo(x,y-18);g.lineTo(x+18,y);g.lineTo(x,y+18);g.lineTo(x-18,y);g.fill()}else if((row+i)%3===1)for(let k=1;k<4;k++)ring(x,y,k*6,1.6);else for(let k=-2;k<=2;k++)dot(x+k*7,y,2.2)}},
  R=>{for(let n=0;n<6;n++){const pts=[];for(let x=0;x<=W;x+=8)pts.push([x,122+n*54+Math.sin(x/W*TAU*2+n*.8)*19]);line(5,...pts)}},
  R=>{const x=128,y=230;for(const[r,w]of[[108,5],[96,1.6],[62,2.4],[14,4]])ring(x,y,r,w);
     for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?66:132,p=(r,d)=>[x+Math.cos(a+d)*r,y+Math.sin(a+d)*r];g.beginPath();g.moveTo(...p(l,0));g.lineTo(...p(18,.55));g.lineTo(x,y);g.closePath();g.fill();line(2,p(l,0),p(18,-.55),[x,y])}},
  R=>{ring(150,120,42,3);for(let i=0;i<22;i++){const a=i/22*TAU;line(2,[150+Math.cos(a)*52,120+Math.sin(a)*52],[150+Math.cos(a)*(66+(i%2)*16),120+Math.sin(a)*(66+(i%2)*16)])}
     for(const[base,pk,w]of[[330,[[0,290],[52,196],[96,262],[154,160],[214,256],[256,290]],4],[372,[[0,340],[40,306],[100,348],[186,268],[256,340]],6]]){g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,base);for(const q of pk)g.lineTo(...q);g.lineTo(256,base);g.fill();g.globalCompositeOperation='source-over';line(w,...pk);for(let i=1;i<pk.length-1;i++)for(let k=1;k<6;k++)line(1.5,[pk[i][0]+k*5,pk[i][1]+k*9],[pk[i][0]+k*2,pk[i][1]+k*15])}
     for(let i=0;i<13;i++){const x=i*21+R()*8,h=46+R()*56,y=470;line(3,[x,y],[x,y-h]);for(let k=0;k<6;k++){const yy=y-h+k*h/7,w=4+k*2.6;line(3.2,[x-w,yy+9],[x,yy],[x+w,yy+9])}}},
  R=>{for(const s of[-1,1])for(let tier=0;tier<3;tier++)for(let i=0;i<11;i++){const x=128+s*(10+tier*6),y=110+i*26+tier*8,l=112-tier*30-i*3,a=(s>0?0:Math.PI)+s*(-.55+i*.09);g.save();g.translate(x,y);g.rotate(a);g.globalCompositeOperation='destination-out';g.beginPath();g.ellipse(l*.5,0,l*.5,10,0,0,TAU);g.fill();g.globalCompositeOperation='source-over';g.lineWidth=2.4;g.stroke();line(1.4,[4,0],[l*.9,0]);for(let k=1;k<6;k++)line(1,[l*k/7,0],[l*k/7+9,-6]);g.restore()}
     for(let k=0;k<3;k++)ring(128,88,12+k*11,3-k*.7)},
  R=>{for(let n=0;n<13;n++){g.save();g.translate(34+(n%3)*82+R()*22,60+n*31+R()*24);g.rotate(R()*1.3-.65);for(let k=0;k<4;k++)line(4.5,[k*11-17+R()*3,R()*5-24],[k*11-17+R()*3,24+R()*5]);line(4.5,[-26,15],[26,-13]);g.restore()}},
  R=>{for(let v=0;v<3;v++){const ph=v*2.1,amp=46+v*9,pts=[];for(let y=0;y<=512;y+=8)pts.push([128+Math.sin(y*.019+ph)*amp+(v-1)*34,y]);line(5-v,...pts);
     for(let i=3;i<pts.length-2;i+=4){const[x,y]=pts[i],s=(i>>2)%2?1:-1;leaf(x,y,(s>0?.5:Math.PI-.5)+R()*.4-.2,24+R()*22);if(R()<.3){const cx=x-s*26,cy=y+R()*14;for(let k=0;k<5;k++){const a=k*TAU/5;ring(cx+Math.cos(a)*8,cy+Math.sin(a)*8,7,1.8)}dot(cx,cy,3.4)}}}}];
 // the grey wash under the line work is what makes it a sleeve and not a drawing; both ends die out into skin
 draw.forEach((f,i)=>{const R=rng(31+i*7);g.save();g.beginPath();g.rect(i*W,0,W,H);g.clip();g.translate(i*W,0);
  for(let n=0;n<30;n++){const x=R()*W,y=70+R()*370,r=30+R()*46;for(const o of[-W,0,W]){const f=g.createRadialGradient(x+o,y,0,x+o,y,r);f.addColorStop(0,'rgba(255,255,255,.08)');f.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=f;g.fillRect(x+o-r,y-r,r*2,r*2)}}
  g.fillStyle='#fff';f(R);
  // the arm squeezes this sheet's height to under half a millimetre a pixel: strokes are fattened down the arm, or they are too fine to bake
  // (the dense ones would close up into a slab, so they keep theirs)
  g.globalCompositeOperation='lighten';if(i!==0&&i!==4&&i!==6)for(const o of[1.5,-1.5])g.drawImage(c,i*W,0,W,H,0,o,W,H);g.globalCompositeOperation='source-over';fade(0,96);fade(H,H-96);g.restore()});return c}
