// Gamepads (GameSir & friends over USB dongle, cable or Bluetooth) + keyboard. Edges survive until the sim consumes them.
const BT=['a','b','x','y','lb','rb','lt','rt','back','start','l3','r3','up','down','left','right'];
const STD={a:0,b:1,x:2,y:3,lb:4,rb:5,lt:6,rt:7,back:8,start:9,l3:10,r3:11,up:12,down:13,left:14,right:15,lx:'0',ly:'1',rx:'2',ry:'3'};
// raw HID layout used by GameSir and most phone-style pads when they are not in XInput mode
const HID={a:0,b:1,x:3,y:4,lb:6,rb:7,lt:8,rt:9,back:10,start:11,l3:13,r3:14,hat:9,lx:'0',ly:'1',rx:'2',ry:'5'};
const KEY={KeyW:'ly-',KeyS:'ly+',KeyA:'lx-',KeyD:'lx+',ArrowUp:'ry-',ArrowDown:'ry+',ArrowLeft:'rx-',ArrowRight:'rx+',ShiftLeft:'rt',ShiftRight:'rt',Space:'x',KeyJ:'a',KeyK:'b',KeyL:'y',KeyU:'x',KeyI:'rb',KeyQ:'lb',KeyE:'lt',Enter:'start',Escape:'start',Backspace:'back',Digit1:'up',Digit2:'down',Digit3:'left',Digit4:'right',KeyF:'x',KeyV:'r3',Tab:'back'};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('hc_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('hc_'+k,JSON.stringify(v))}catch(e){}}};
export {store,BT};
const zero=()=>{const s={lx:0,ly:0,rx:0,ry:0};for(const b of BT)s[b]=0;return s};
export class Input{
 constructor(){this.s=zero();this.down={};this.up={};this.keys=new Set();this.tap=new Set()/* presses shorter than a frame still count */;this.idx=-1;this.kind='key';this.name='';this.rumbleOn=store.get('rumble',true);this.dead=store.get('dead',.14);this.maps=store.get('maps',{});this.onpad=()=>{};this.fake=null;this.t=0;this.fired=0;
  addEventListener('keydown',e=>{if(e.target&&/INPUT|SELECT/.test(e.target.tagName))return;if(KEY[e.code]){e.preventDefault();if(!e.repeat){this.keys.add(e.code);this.tap.add(e.code);this.kind='key';if(e.code=='Escape')this.esc='back';if(e.code=='Enter')this.esc='ok'}}});addEventListener('keyup',e=>this.keys.delete(e.code));addEventListener('blur',()=>{this.keys.clear();this.tap.clear()});
  addEventListener('gamepadconnected',e=>{this.idx=e.gamepad.index;this.kind='pad';this.name=this.nice(e.gamepad.id);this.onpad(true,this.name,e.gamepad)});addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index==this.idx){this.idx=-1;this.kind='key';this.onpad(false,this.name)}})}
 nice(id){if(/3537|gamesir/i.test(id))return'GameSir controller';if(/xbox|xinput|045e/i.test(id))return'XInput controller';return id.replace(/\(.*$/,'').trim().slice(0,28)||'Controller'}
 pads(){if(this.fake)return[this.fake];let l=[];try{l=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[]}catch(e){}return l}
 mapFor(g){return this.maps[g.id]||(g.mapping=='standard'?STD:g.axes.length>=6||/3537|gamesir/i.test(g.id)?HID:STD)}
 val(g,m){if(m===undefined||m===null)return 0;if(typeof m=='number'){const b=g.buttons[m];return b?(typeof b=='object'?Math.max(b.value||0,b.pressed?1:0):b):0}if(m[0]=='b')return this.val(g,+m.slice(1));let i=parseInt(m),v=g.axes[i]||0;if(m.endsWith('-'))return Math.max(0,-v);if(m.endsWith('+'))return Math.max(0,v);if(m.endsWith('i'))return-v;return v}
 read(g){const M=this.mapFor(g),s=zero();for(const b of BT)s[b]=this.val(g,M[b]);for(const a of['lx','ly','rx','ry'])s[a]=this.val(g,M[a]);if(M.flipX)s.lx*=-1;if(M.hat!==undefined&&g.axes.length>M.hat){const v=g.axes[M.hat];if(v>=-1.01&&v<=1.01){const k=Math.round((v+1)/2*7);if(k==7||k==0||k==1)s.up=1;if(k>=1&&k<=3)s.right=1;if(k>=3&&k<=5)s.down=1;if(k>=5&&k<=7)s.left=1}}
  for(const[a,b]of[['lx','ly'],['rx','ry']]){const m=Math.hypot(s[a],s[b]),d=this.dead;if(m<d){s[a]=s[b]=0}else{const k=Math.min(1,(m-d)/(.96-d))/m;s[a]*=k;s[b]*=k}}return s}
 poll(dt=1/60){this.t+=dt;const L=this.pads();let g=L.find(p=>p.index==this.idx)||null;for(const p of L)if(p!==g){const s=this.read(p);if(BT.some(b=>s[b]>.5)||Math.hypot(s.lx,s.ly)>.6){g=p;this.idx=p.index;if(this.kind!='pad'){this.kind='pad'}this.name=this.nice(p.id);this.onpad(true,this.name,p);break}}
  const s=g?this.read(g):zero();if(g&&(BT.some(b=>s[b]>.4)||Math.hypot(s.lx,s.ly)>.4))this.kind='pad';
  const ks=new Set([...this.keys,...this.tap]);this.tap.clear();for(const c of ks){const m=KEY[c];if(m.endsWith('-'))s[m.slice(0,2)]=-1;else if(m.endsWith('+'))s[m.slice(0,2)]=1;else s[m]=1}if(ks.size){const m=Math.hypot(s.lx,s.ly);if(m>1){s.lx/=m;s.ly/=m}}
  for(const b of BT){const w=this.s[b]>.45,n=s[b]>.45;if(n&&!w)this.down[b]=true;if(!n&&w)this.up[b]=true}this.s=s;this.g=g}
 hit(b){if(this.down[b]){this.down[b]=false;return true}return false}
 rel(b){if(this.up[b]){this.up[b]=false;return true}return false}
 held(b){return this.s[b]>.45}
 flush(){this.down={};this.up={};this.esc=null}
 rumble(strong,weak,ms){if(!this.rumbleOn||this.kind!='pad'||!this.g)return;const a=this.g.vibrationActuator;try{if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,strong),weakMagnitude:Math.min(1,weak)}).catch(()=>{});else if(this.g.hapticActuators&&this.g.hapticActuators[0])this.g.hapticActuators[0].pulse(Math.max(strong,weak),ms)}catch(e){}}
 // capture one raw control for the remap wizard: returns a mapping token once something moves
 capture(base){const g=this.g||this.pads()[0];if(!g)return null;for(let i=0;i<g.buttons.length;i++){const v=this.val(g,i);if(v>.6&&(base.b[i]||0)<.4)return'b'+i}for(let i=0;i<g.axes.length;i++){const v=g.axes[i],b=base.a[i]||0;if(Math.abs(b)>1.05){if(Math.abs(v)<=1.01)return'h'+i;continue}if(Math.abs(v-b)>.6)return i+(v>b?'+':'-')}return null}
 baseline(){const g=this.g||this.pads()[0];return g?{b:g.buttons.map(b=>b.value||0),a:[...g.axes]}:{b:[],a:[]}}
 saveMap(id,m){this.maps[id]=m;store.set('maps',this.maps)}
}
