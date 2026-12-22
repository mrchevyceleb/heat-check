(()=>{var Uu=0,Uc=1,Bu=2;var Es=1,ku=2,cr=3,ss=0,li=1,He=2,As=0,hr=1,Bc=2,kc=3,Oc=4,ur=5;var Rs=100,Ou=101,Hu=102,Gu=103,Vu=104,Wu=200,Cs=201,qu=202,Xu=203,Hc=204,ia=205,$u=206,Yu=207,Ku=208,Zu=209,Ju=210,ju=211,Qu=212,tf=213,ef=214,ao=0,oo=1,lo=2,tr=3,co=4,ho=5,uo=6,fo=7,Bo=0,nf=1,sf=2,ji=0,Gc=1,Vc=2,Wc=3,qc=4,Xc=5,$c=6,Yc=7,Rc="attached",rf="detached",Kc=300,Hn=301,rs=302,na=303,sa=304,Jn=1e3,Yi=1001,po=1002,Ue=1003,ko=1004;var Zc=1005;var Qe=1006,af=1007;var mn=1008;var Ai=1009,Jc=1010,jc=1011,fr=1012,Oo=1013,Bi=1014,ci=1015,ki=1016,Ho=1017,Go=1018,Ps=1020,Qc=35902,th=35899,eh=1021,ih=1022,Ri=1023,wn=1026,Rn=1027,nh=1028,Vo=1029,as=1030,Wo=1031;var qo=1033,ra=33776,aa=33777,oa=33778,la=33779,Xo=35840,$o=35841,Yo=35842,Ko=35843,Zo=36196,Jo=37492,jo=37496,Qo=37488,tl=37489,ca=37490,el=37491,il=37808,nl=37809,sl=37810,rl=37811,al=37812,ol=37813,ll=37814,cl=37815,hl=37816,ul=37817,fl=37818,dl=37819,pl=37820,ml=37821,gl=36492,xl=36494,vl=36495,yl=36283,_l=36284,ha=36285,bl=36286;var Nr=2300,mo=2301,so=2302,Cc=2303,Pc=2400,Ic=2401,Lc=2402;var of=3200;var ua=0,lf=1,Oi="",si="srgb",bs="srgb-linear",Fr="linear",ve="srgb";var ro=7680;var cf=519,hf=512,uf=513,ff=514,sh=515,df=516,pf=517,rh=518,ah=519,mf=35044,os=35048;var oh="300 es",Ki=2e3,er=2001;function qd(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}var Xd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Xd.Float16Array=Float16Array);function $d(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}function zr(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}function gf(){let a=zr("canvas");return a.style.display="block",a}var su={},ir=null;function lh(...a){let t="THREE."+a.shift();ir?ir("log",t,...a):console.log(t,...a)}function xf(a){let t=a[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=a[1];e&&e.isStackTrace?a[0]+=" "+e.getLocation():a[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return a}function Ot(...a){a=xf(a);let t="THREE."+a.shift();if(ir)ir("warn",t,...a);else{let e=a[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...a)}}function Wt(...a){a=xf(a);let t="THREE."+a.shift();if(ir)ir("error",t,...a);else{let e=a[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...a)}}function Zi(...a){let t=a.join(" ");t in su||(su[t]=!0,Ot(...a))}function vf(a,t,e){return new Promise(function(i,n){function s(){switch(a.clientWaitSync(t,a.SYNC_FLUSH_COMMANDS_BIT,0)){case a.WAIT_FAILED:n();break;case a.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}var yf={[ao]:ao,[lo]:uo,[co]:co,[tr]:ho,[oo]:oo,[uo]:lo,[fo]:fo,[ho]:tr},Tn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let s=0,r=n.length;s<r;s++)n[s].call(this,t);t.target=null}}},pi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ic=Math.PI/180,go=180/Math.PI;function dr(){let a=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(pi[a&255]+pi[a>>8&255]+pi[a>>16&255]+pi[a>>24&255]+"-"+pi[t&255]+pi[t>>8&255]+"-"+pi[t>>16&15|64]+pi[t>>24&255]+"-"+pi[e&63|128]+pi[e>>8&255]+"-"+pi[e>>16&255]+pi[e>>24&255]+pi[i&255]+pi[i>>8&255]+pi[i>>16&255]+pi[i>>24&255]).toLowerCase()}function oe(a,t,e){return Math.max(t,Math.min(e,a))}function Yd(a,t){return(a%t+t)%t}function nc(a,t,e){return(1-e)*a+e*t}function Ml(a){return Math.pow(2,Math.floor(Math.log2(a)))}function ch(a){switch(a.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Kd(a,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return a;let e=ch(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(a/e,-1)}function Zd(a,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return a;let e=ch(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(a*e)}var Dt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*i-r*n+t.x,this.y=s*n+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ji=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,s,r,o){let c=i[n+0],l=i[n+1],h=i[n+2],u=i[n+3],f=s[r+0],d=s[r+1],p=s[r+2],x=s[r+3];if(u!==x||c!==f||l!==d||h!==p){let g=c*f+l*d+h*p+u*x;g<0&&(f=-f,d=-d,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),_=Math.sin(y);m=Math.sin(m*y)/_,o=Math.sin(o*y)/_,c=c*m+f*o,l=l*m+d*o,h=h*m+p*o,u=u*m+x*o}else{c=c*m+f*o,l=l*m+d*o,h=h*m+p*o,u=u*m+x*o;let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,s,r){let o=i[n],c=i[n+1],l=i[n+2],h=i[n+3],u=s[r],f=s[r+1],d=s[r+2],p=s[r+3];return t[e]=o*p+h*u+c*d-l*f,t[e+1]=c*p+h*f+l*u-o*d,t[e+2]=l*p+h*d+o*f-c*u,t[e+3]=h*p-o*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,s=t._z,r=t._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(n/2),u=o(s/2),f=c(i/2),d=c(n/2),p=c(s/2);switch(r){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:Ot("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],s=e[8],r=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(s-l)*d,this._z=(r-n)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-c)/d,this._x=.25*d,this._y=(n+r)/d,this._z=(s+l)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(s-l)/d,this._x=(n+r)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(r-n)/d,this._x=(s+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,s=t._z,r=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+r*o+n*l-s*c,this._y=n*h+r*c+s*o-i*l,this._z=s*h+r*l+i*c-n*o,this._w=r*h-i*o-n*c-s*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,s=t._z,r=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,s=-s,r=-r,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+i*e,this._y=this._y*c+n*e,this._z=this._z*c+s*e,this._w=this._w*c+r*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+n*e,this._z=this._z*c+s*e,this._w=this._w*c+r*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ru.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ru.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*n,this.y=s[1]*e+s[4]*i+s[7]*n,this.z=s[2]*e+s[5]*i+s[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=t.elements,r=1/(s[3]*e+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*n+s[12])*r,this.y=(s[1]*e+s[5]*i+s[9]*n+s[13])*r,this.z=(s[2]*e+s[6]*i+s[10]*n+s[14])*r,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,s=t.x,r=t.y,o=t.z,c=t.w,l=2*(r*n-o*i),h=2*(o*e-s*n),u=2*(s*i-r*e);return this.x=e+c*l+r*u-o*h,this.y=i+c*h+o*l-s*u,this.z=n+c*u+s*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*n,this.y=s[1]*e+s[5]*i+s[9]*n,this.z=s[2]*e+s[6]*i+s[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,s=t.z,r=e.x,o=e.y,c=e.z;return this.x=n*c-s*o,this.y=s*r-i*c,this.z=i*o-n*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return sc.copy(this).projectOnVector(t),this.sub(sc)}reflect(t){return this.sub(sc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},sc=new O,ru=new Ji,Kt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,s,r,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,o,c,l)}set(t,e,i,n,s,r,o,c,l){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=s,h[5]=c,h[6]=i,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,r=i[0],o=i[3],c=i[6],l=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],x=n[0],g=n[3],m=n[6],y=n[1],_=n[4],S=n[7],w=n[2],b=n[5],v=n[8];return s[0]=r*x+o*y+c*w,s[3]=r*g+o*_+c*b,s[6]=r*m+o*S+c*v,s[1]=l*x+h*y+u*w,s[4]=l*g+h*_+u*b,s[7]=l*m+h*S+u*v,s[2]=f*x+d*y+p*w,s[5]=f*g+d*_+p*b,s[8]=f*m+d*S+p*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*o*l-i*s*h+i*o*c+n*s*l-n*r*c}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*r-o*l,f=o*c-h*s,d=l*s-r*c,p=e*u+i*f+n*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(n*l-h*i)*x,t[2]=(o*i-n*r)*x,t[3]=f*x,t[4]=(h*e-n*c)*x,t[5]=(n*s-o*e)*x,t[6]=d*x,t[7]=(i*c-l*e)*x,t[8]=(r*e-i*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,s,r,o){let c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*r+l*o)+r+t,-n*l,n*c,-n*(-l*r+c*o)+o+e,0,0,1),this}scale(t,e){return Zi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(rc.makeScale(t,e)),this}rotate(t){return Zi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(rc.makeRotation(-t)),this}translate(t,e){return Zi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(rc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},rc=new Kt,au=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ou=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jd(){let a={enabled:!0,workingColorSpace:bs,spaces:{},convert:function(n,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===ve&&(n.r=On(n.r),n.g=On(n.g),n.b=On(n.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ve&&(n.r=Qs(n.r),n.g=Qs(n.g),n.b=Qs(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Oi?Fr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,r){return n.copy(this.spaces[r].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return a.define({[bs]:{primaries:t,whitePoint:i,transfer:Fr,toXYZ:au,fromXYZ:ou,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:si},outputColorSpaceConfig:{drawingBufferColorSpace:si}},[si]:{primaries:t,whitePoint:i,transfer:ve,toXYZ:au,fromXYZ:ou,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:si}}}),a}var ue=Jd();function On(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function Qs(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Os,xo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Os===void 0&&(Os=zr("canvas")),Os.width=t.width,Os.height=t.height;let n=Os.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Os}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=zr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),s=n.data;for(let r=0;r<s.length;r++)s[r]=On(s[r]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(On(e[i]/255)*255):e[i]=On(e[i]);return{data:e,width:t.width,height:t.height}}else return Ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},jd=0,nr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:jd++}),this.uuid=dr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let r=0,o=n.length;r<o;r++)n[r].isDataTexture?s.push(ac(n[r].image)):s.push(ac(n[r]))}else s=ac(n);i.url=s}return e||(t.images[this.uuid]=i),i}};function ac(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?xo.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(Ot("Texture: Unable to serialize Texture."),{})}var Qd=0,oc=new O,ai=class a extends Tn{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,i=Yi,n=Yi,s=Qe,r=mn,o=Ri,c=Ai,l=a.DEFAULT_ANISOTROPY,h=Oi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qd++}),this.uuid=dr(),this.name="",this.source=new nr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Dt(0,0),this.repeat=new Dt(1,1),this.center=new Dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(oc).x}get height(){return this.source.getSize(oc).y}get depth(){return this.source.getSize(oc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Ot(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ot(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Kc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Jn:t.x=t.x-Math.floor(t.x);break;case Yi:t.x=t.x<0?0:1;break;case po:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Jn:t.y=t.y-Math.floor(t.y);break;case Yi:t.y=t.y<0?0:1;break;case po:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ai.DEFAULT_IMAGE=null;ai.DEFAULT_MAPPING=Kc;ai.DEFAULT_ANISOTROPY=1;var Qt=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n+r[12]*s,this.y=r[1]*e+r[5]*i+r[9]*n+r[13]*s,this.z=r[2]*e+r[6]*i+r[10]*n+r[14]*s,this.w=r[3]*e+r[7]*i+r[11]*n+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=oe(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,n,s,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],p=c[9],x=c[2],g=c[6],m=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(l+1)/2,S=(d+1)/2,w=(m+1)/2,b=(h+f)/4,v=(u+x)/4,M=(p+g)/4;return _>S&&_>w?_<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(_),n=b/i,s=v/i):S>w?S<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(S),i=b/n,s=M/n):w<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(w),i=v/s,n=M/s),this.set(i,n,s,e),this}let y=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},vo=class extends Tn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Qt(0,0,t,e),this.scissorTest=!1,this.viewport=new Qt(0,0,t,e),this.textures=[];let n=i.count;for(let s=0;s<n;s++)this.textures[s]=new ai({width:t,height:e,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Qe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++){let o=this.textures[s],c=o.images?o.images[0]:o.image;c.width=t,c.height=e,c.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=t,n.image.height=e,n.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new nr(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mi=class extends vo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Ur=class extends ai{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var yo=class extends ai{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var le=class a{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,s,r,o,c,l,h,u,f,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,o,c,l,h,u,f,d,p,x,g)}set(t,e,i,n,s,r,o,c,l,h,u,f,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=n,m[1]=s,m[5]=r,m[9]=o,m[13]=c,m[2]=l,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/Hs.setFromMatrixColumn(t,0).length(),s=1/Hs.setFromMatrixColumn(t,1).length(),r=1/Hs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,s=t.z,r=Math.cos(i),o=Math.sin(i),c=Math.cos(n),l=Math.sin(n),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=r*h,d=r*u,p=o*h,x=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+p*l,e[5]=f-x*l,e[9]=-o*c,e[2]=x-f*l,e[6]=p+d*l,e[10]=r*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f+x*o,e[4]=p*o-d,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-o,e[2]=d*o-p,e[6]=x+f*o,e[10]=r*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f-x*o,e[4]=-r*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=r*h,e[9]=x-f*o,e[2]=-r*l,e[6]=o,e[10]=r*c}else if(t.order==="ZYX"){let f=r*h,d=r*u,p=o*h,x=o*u;e[0]=c*h,e[4]=p*l-d,e[8]=f*l+x,e[1]=c*u,e[5]=x*l+f,e[9]=d*l-p,e[2]=-l,e[6]=o*c,e[10]=r*c}else if(t.order==="YZX"){let f=r*c,d=r*l,p=o*c,x=o*l;e[0]=c*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=r*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=r*c,d=r*l,p=o*c,x=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+x,e[5]=r*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(tp,t,ep)}lookAt(t,e,i){let n=this.elements;return Ni.subVectors(t,e),Ni.lengthSq()===0&&(Ni.z=1),Ni.normalize(),$n.crossVectors(i,Ni),$n.lengthSq()===0&&(Math.abs(i.z)===1?Ni.x+=1e-4:Ni.z+=1e-4,Ni.normalize(),$n.crossVectors(i,Ni)),$n.normalize(),Pa.crossVectors(Ni,$n),n[0]=$n.x,n[4]=Pa.x,n[8]=Ni.x,n[1]=$n.y,n[5]=Pa.y,n[9]=Ni.y,n[2]=$n.z,n[6]=Pa.z,n[10]=Ni.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,r=i[0],o=i[4],c=i[8],l=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],x=i[6],g=i[10],m=i[14],y=i[3],_=i[7],S=i[11],w=i[15],b=n[0],v=n[4],M=n[8],E=n[12],A=n[1],P=n[5],L=n[9],C=n[13],I=n[2],N=n[6],U=n[10],F=n[14],k=n[3],G=n[7],X=n[11],tt=n[15];return s[0]=r*b+o*A+c*I+l*k,s[4]=r*v+o*P+c*N+l*G,s[8]=r*M+o*L+c*U+l*X,s[12]=r*E+o*C+c*F+l*tt,s[1]=h*b+u*A+f*I+d*k,s[5]=h*v+u*P+f*N+d*G,s[9]=h*M+u*L+f*U+d*X,s[13]=h*E+u*C+f*F+d*tt,s[2]=p*b+x*A+g*I+m*k,s[6]=p*v+x*P+g*N+m*G,s[10]=p*M+x*L+g*U+m*X,s[14]=p*E+x*C+g*F+m*tt,s[3]=y*b+_*A+S*I+w*k,s[7]=y*v+_*P+S*N+w*G,s[11]=y*M+_*L+S*U+w*X,s[15]=y*E+_*C+S*F+w*tt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[12],r=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=c*d-l*f,_=o*d-l*u,S=o*f-c*u,w=r*d-l*h,b=r*f-c*h,v=r*u-o*h;return e*(x*y-g*_+m*S)-i*(p*y-g*w+m*b)+n*(p*_-x*w+m*v)-s*(p*S-x*b+g*v)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[1],r=t[5],o=t[9],c=t[2],l=t[6],h=t[10];return e*(r*h-o*l)-i*(s*h-o*c)+n*(s*l-r*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*o-i*r,_=e*c-n*r,S=e*l-s*r,w=i*c-n*o,b=i*l-s*o,v=n*l-s*c,M=h*x-u*p,E=h*g-f*p,A=h*m-d*p,P=u*g-f*x,L=u*m-d*x,C=f*m-d*g,I=y*C-_*L+S*P+w*A-b*E+v*M;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/I;return t[0]=(o*C-c*L+l*P)*N,t[1]=(n*L-i*C-s*P)*N,t[2]=(x*v-g*b+m*w)*N,t[3]=(f*b-u*v-d*w)*N,t[4]=(c*A-r*C-l*E)*N,t[5]=(e*C-n*A+s*E)*N,t[6]=(g*S-p*v-m*_)*N,t[7]=(h*v-f*S+d*_)*N,t[8]=(r*L-o*A+l*M)*N,t[9]=(i*A-e*L-s*M)*N,t[10]=(p*b-x*S+m*y)*N,t[11]=(u*S-h*b-d*y)*N,t[12]=(o*E-r*P-c*M)*N,t[13]=(e*P-i*E+n*M)*N,t[14]=(x*_-p*w-g*y)*N,t[15]=(h*w-u*_+f*y)*N,this}scale(t){let e=this.elements,i=t.x,n=t.y,s=t.z;return e[0]*=i,e[4]*=n,e[8]*=s,e[1]*=i,e[5]*=n,e[9]*=s,e[2]*=i,e[6]*=n,e[10]*=s,e[3]*=i,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),s=1-i,r=t.x,o=t.y,c=t.z,l=s*r,h=s*o;return this.set(l*r+i,l*o-n*c,l*c+n*o,0,l*o+n*c,h*o+i,h*c-n*r,0,l*c-n*o,h*c+n*r,s*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,s,r){return this.set(1,i,s,0,t,1,r,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,s=e._x,r=e._y,o=e._z,c=e._w,l=s+s,h=r+r,u=o+o,f=s*l,d=s*h,p=s*u,x=r*h,g=r*u,m=o*u,y=c*l,_=c*h,S=c*u,w=i.x,b=i.y,v=i.z;return n[0]=(1-(x+m))*w,n[1]=(d+S)*w,n[2]=(p-_)*w,n[3]=0,n[4]=(d-S)*b,n[5]=(1-(f+m))*b,n[6]=(g+y)*b,n[7]=0,n[8]=(p+_)*v,n[9]=(g-y)*v,n[10]=(1-(f+x))*v,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),e.identity(),this;let r=Hs.set(n[0],n[1],n[2]).length(),o=Hs.set(n[4],n[5],n[6]).length(),c=Hs.set(n[8],n[9],n[10]).length();s<0&&(r=-r),ln.copy(this);let l=1/r,h=1/o,u=1/c;return ln.elements[0]*=l,ln.elements[1]*=l,ln.elements[2]*=l,ln.elements[4]*=h,ln.elements[5]*=h,ln.elements[6]*=h,ln.elements[8]*=u,ln.elements[9]*=u,ln.elements[10]*=u,e.setFromRotationMatrix(ln),i.x=r,i.y=o,i.z=c,this}makePerspective(t,e,i,n,s,r,o=Ki,c=!1){let l=this.elements,h=2*s/(e-t),u=2*s/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n),p,x;if(c)p=s/(r-s),x=r*s/(r-s);else if(o===Ki)p=-(r+s)/(r-s),x=-2*r*s/(r-s);else if(o===er)p=-r/(r-s),x=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,n,s,r,o=Ki,c=!1){let l=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n),p,x;if(c)p=1/(r-s),x=r/(r-s);else if(o===Ki)p=-2/(r-s),x=-(r+s)/(r-s);else if(o===er)p=-1/(r-s),x=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Hs=new O,ln=new le,tp=new O(0,0,0),ep=new O(1,1,1),$n=new O,Pa=new O,Ni=new O,lu=new le,cu=new Ji,En=class a{constructor(t=0,e=0,i=0,n=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,s=n[0],r=n[4],o=n[8],c=n[1],l=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(oe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(oe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-oe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return lu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(lu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return cu.setFromEuler(this),this.setFromQuaternion(cu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};En.DEFAULT_ORDER="XYZ";var Br=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ip=0,hu=new O,Gs=new Ji,Fn=new le,Ia=new O,Rr=new O,np=new O,sp=new Ji,uu=new O(1,0,0),fu=new O(0,1,0),du=new O(0,0,1),pu={type:"added"},rp={type:"removed"},Vs={type:"childadded",child:null},lc={type:"childremoved",child:null},cc=!0,hc=!0,xi=class a extends Tn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=dr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new O,e=new En,i=new Ji,n=new O(1,1,1);function s(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new le},normalMatrix:{value:new Kt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=cc,this.matrixWorldAutoUpdate=hc,this.matrixWorldNeedsUpdate=!1,this.layers=new Br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.multiply(Gs),this}rotateOnWorldAxis(t,e){return Gs.setFromAxisAngle(t,e),this.quaternion.premultiply(Gs),this}rotateX(t){return this.rotateOnAxis(uu,t)}rotateY(t){return this.rotateOnAxis(fu,t)}rotateZ(t){return this.rotateOnAxis(du,t)}translateOnAxis(t,e){return hu.copy(t).applyQuaternion(this.quaternion),this.position.add(hu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(uu,t)}translateY(t){return this.translateOnAxis(fu,t)}translateZ(t){return this.translateOnAxis(du,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ia.copy(t):Ia.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Rr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt(Rr,Ia,this.up):Fn.lookAt(Ia,Rr,this.up),this.quaternion.setFromRotationMatrix(Fn),n&&(Fn.extractRotation(n.matrixWorld),Gs.setFromRotationMatrix(Fn),this.quaternion.premultiply(Gs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Wt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(pu),Vs.child=t,this.dispatchEvent(Vs),Vs.child=null):Wt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(rp),lc.child=t,this.dispatchEvent(lc),lc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Fn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Fn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(pu),Vs.child=t,this.dispatchEvent(Vs),Vs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let s=0,r=n.length;s<r;s++)n[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rr,t,np),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rr,sp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*i-s[8]*n,s[13]+=i-s[1]*e-s[5]*i-s[9]*n,s[14]+=n-s[2]*e-s[6]*i-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(t.materials,this.material[c]));n.material=o}else n.material=s(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];n.animations.push(s(t.animations,c))}}if(e){let o=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),f=r(t.skeletons),d=r(t.animations),p=r(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=n,i;function r(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Zi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),cc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Zi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),cc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Zi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),hc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Zi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),hc=t}};xi.DEFAULT_UP=new O(0,1,0);var gi=class extends xi{constructor(){super(),this.isGroup=!0,this.type="Group"}},ap={type:"move"},sr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,s=null,r=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),m=this._getHandJoint(l,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ap)))}return o!==null&&(o.visible=n!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new gi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},_f={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},cn={h:0,s:0,l:0},gs={h:0,s:0,l:0};function uc(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+(t-a)*6*e:e<1/2?t:e<2/3?a+(t-a)*6*(2/3-e):a}var Ct=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=si){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ue.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=ue.workingColorSpace){return this.r=t,this.g=e,this.b=i,ue.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=ue.workingColorSpace){if(t=Yd(t,1),e=oe(e,0,1),i=oe(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,r=2*i-s;this.r=uc(r,s,t+1/3),this.g=uc(r,s,t),this.b=uc(r,s,t-1/3)}return ue.colorSpaceToWorking(this,n),this}setStyle(t,e=si){function i(s){s!==void 0&&parseFloat(s)<1&&Ot("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=n[1],o=n[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:Ot("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=n[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);Ot("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=si){let i=_f[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Ot("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=On(t.r),this.g=On(t.g),this.b=On(t.b),this}copyLinearToSRGB(t){return this.r=Qs(t.r),this.g=Qs(t.g),this.b=Qs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=si){return ue.workingToColorSpace(mi.copy(this),t),Math.round(oe(mi.r*255,0,255))*65536+Math.round(oe(mi.g*255,0,255))*256+Math.round(oe(mi.b*255,0,255))}getHexString(t=si){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ue.workingColorSpace){ue.workingToColorSpace(mi.copy(this),e);let i=mi.r,n=mi.g,s=mi.b,r=Math.max(i,n,s),o=Math.min(i,n,s),c,l,h=(o+r)/2;if(o===r)c=0,l=0;else{let u=r-o;switch(l=h<=.5?u/(r+o):u/(2-r-o),r){case i:c=(n-s)/u+(n<s?6:0);break;case n:c=(s-i)/u+2;break;case s:c=(i-n)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ue.workingColorSpace){return ue.workingToColorSpace(mi.copy(this),e),t.r=mi.r,t.g=mi.g,t.b=mi.b,t}getStyle(t=si){ue.workingToColorSpace(mi.copy(this),t);let e=mi.r,i=mi.g,n=mi.b;return t!==si?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(cn),this.setHSL(cn.h+t,cn.s+e,cn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(cn),t.getHSL(gs),cn.s===0&&(cn.h=gs.h),gs.s===0&&(gs.h=cn.h);let i=nc(cn.h,gs.h,e),n=nc(cn.s,gs.s,e),s=nc(cn.l,gs.l,e);return this.setHSL(i,n,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*n,this.g=s[1]*e+s[4]*i+s[7]*n,this.b=s[2]*e+s[5]*i+s[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mi=new Ct;Ct.NAMES=_f;var jn=class extends xi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new En,this.environmentIntensity=1,this.environmentRotation=new En,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},hn=new O,zn=new O,fc=new O,Un=new O,Ws=new O,qs=new O,mu=new O,dc=new O,pc=new O,mc=new O,gc=new Qt,xc=new Qt,vc=new Qt,kr=class a{constructor(t=new O,e=new O,i=new O){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),hn.subVectors(t,e),n.cross(hn);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(t,e,i,n,s){hn.subVectors(n,e),zn.subVectors(i,e),fc.subVectors(t,e);let r=hn.dot(hn),o=hn.dot(zn),c=hn.dot(fc),l=zn.dot(zn),h=zn.dot(fc),u=r*l-o*o;if(u===0)return s.set(0,0,0),null;let f=1/u,d=(l*c-o*h)*f,p=(r*h-o*c)*f;return s.set(1-d-p,p,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,i,n,s,r,o,c){return this.getBarycoord(t,e,i,n,Un)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Un.x),c.addScaledVector(r,Un.y),c.addScaledVector(o,Un.z),c)}static getInterpolatedAttribute(t,e,i,n,s,r){return gc.setScalar(0),xc.setScalar(0),vc.setScalar(0),gc.fromBufferAttribute(t,e),xc.fromBufferAttribute(t,i),vc.fromBufferAttribute(t,n),r.setScalar(0),r.addScaledVector(gc,s.x),r.addScaledVector(xc,s.y),r.addScaledVector(vc,s.z),r}static isFrontFacing(t,e,i,n){return hn.subVectors(i,e),zn.subVectors(t,e),hn.cross(zn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return hn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),hn.cross(zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,s){return a.getInterpolation(t,this.a,this.b,this.c,e,i,n,s)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,s=this.c,r,o;Ws.subVectors(n,i),qs.subVectors(s,i),dc.subVectors(t,i);let c=Ws.dot(dc),l=qs.dot(dc);if(c<=0&&l<=0)return e.copy(i);pc.subVectors(t,n);let h=Ws.dot(pc),u=qs.dot(pc);if(h>=0&&u<=h)return e.copy(n);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return r=c/(c-h),e.copy(i).addScaledVector(Ws,r);mc.subVectors(t,s);let d=Ws.dot(mc),p=qs.dot(mc);if(p>=0&&d<=p)return e.copy(s);let x=d*l-c*p;if(x<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(i).addScaledVector(qs,o);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return mu.subVectors(s,n),o=(u-h)/(u-h+(d-p)),e.copy(n).addScaledVector(mu,o);let m=1/(g+x+f);return r=x*m,o=f*m,e.copy(i).addScaledVector(Ws,r).addScaledVector(qs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},fn=class{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(un.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(un.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=un.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,o=s.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,un):un.fromBufferAttribute(s,r),un.applyMatrix4(t.matrixWorld),this.expandByPoint(un);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),La.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),La.copy(i.boundingBox)),La.applyMatrix4(t.matrixWorld),this.union(La)}let n=t.children;for(let s=0,r=n.length;s<r;s++)this.expandByObject(n[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,un),un.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Cr),Da.subVectors(this.max,Cr),Xs.subVectors(t.a,Cr),$s.subVectors(t.b,Cr),Ys.subVectors(t.c,Cr),!yc(op,Xs,$s,Ys,Da)))return!1;Yn.subVectors($s,Xs),Kn.subVectors(Ys,$s),xs.subVectors(Xs,Ys);let e=[0,-Yn.z,Yn.y,0,-Kn.z,Kn.y,0,-xs.z,xs.y,Yn.z,0,-Yn.x,Kn.z,0,-Kn.x,xs.z,0,-xs.x,-Yn.y,Yn.x,0,-Kn.y,Kn.x,0,-xs.y,xs.x,0];return yc(e,Xs,$s,Ys,Da)?(Na.crossVectors(Yn,Kn),e=[Na.x,Na.y,Na.z],yc(e,Xs,$s,Ys,Da)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,un).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(un).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Bn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Bn=[new O,new O,new O,new O,new O,new O,new O,new O],un=new O,La=new fn,Xs=new O,$s=new O,Ys=new O,Yn=new O,Kn=new O,xs=new O,Cr=new O,Da=new O,Na=new O,vs=new O,op=[1,0,0,0,1,0,0,0,1];function yc(a,t,e,i,n){for(let s=0,r=a.length-3;s<=r;s+=3){vs.fromArray(a,s);let o=n.x*Math.abs(vs.x)+n.y*Math.abs(vs.y)+n.z*Math.abs(vs.z),c=t.dot(vs),l=e.dot(vs),h=i.dot(vs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Xe=new O,Fa=new Dt,lp=0,Re=class extends Tn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=mf,this.updateRanges=[],this.gpuType=ci,this.version=0,this._normalizationScale=t!==void 0?ch(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Fa.fromBufferAttribute(this,e),Fa.applyMatrix3(t),this.setXY(e,Fa.x,Fa.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Xe.fromBufferAttribute(this,e),Xe.applyMatrix3(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Xe.fromBufferAttribute(this,e),Xe.applyMatrix4(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Xe.fromBufferAttribute(this,e),Xe.applyNormalMatrix(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Xe.fromBufferAttribute(this,e),Xe.transformDirection(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Kd(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Zd(t,this.array)}};var rr=class extends Re{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ar=class extends Re{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var _e=class extends Re{constructor(t,e,i){super(new Float32Array(t),e,i)}},cp=new fn,Pr=new O,_c=new O,dn=class{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):cp.setFromPoints(t).getCenter(i);let n=0;for(let s=0,r=t.length;s<r;s++)n=Math.max(n,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Pr.subVectors(t,this.center);let e=Pr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Pr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(_c.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Pr.copy(t.center).add(_c)),this.expandByPoint(Pr.copy(t.center).sub(_c))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},hp=0,$i=new le,bc=new xi,Ks=new O,Fi=new fn,Ir=new fn,Mn=new O,za=new O,Ua=new O,Te=class a extends Tn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=dr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(qd(t)?ar:rr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Kt().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return $i.makeRotationFromQuaternion(t),this.applyMatrix4($i),this}rotateX(t){return $i.makeRotationX(t),this.applyMatrix4($i),this}rotateY(t){return $i.makeRotationY(t),this.applyMatrix4($i),this}rotateZ(t){return $i.makeRotationZ(t),this.applyMatrix4($i),this}translate(t,e,i){return $i.makeTranslation(t,e,i),this.applyMatrix4($i),this}scale(t,e,i){return $i.makeScale(t,e,i),this.applyMatrix4($i),this}lookAt(t){return bc.lookAt(t),bc.updateMatrix(),this.applyMatrix4(bc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ks).negate(),this.translate(Ks.x,Ks.y,Ks.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new _e(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let s=t[n];e.setXYZ(n,s.x,s.y,s.z||0)}t.length>e.count&&Ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let s=e[i];Fi.setFromBufferAttribute(s),this.morphTargetsRelative?(za.addVectors(this.boundingBox.min,Fi.min),Ua.addVectors(this.boundingBox.max,Fi.max),this.boundingBox.expandByPoint(za),this.boundingBox.expandByPoint(Ua)):(this.boundingBox.expandByPoint(Fi.min),this.boundingBox.expandByPoint(Fi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Wt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){let i=this.boundingSphere.center;if(Fi.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];Ir.setFromBufferAttribute(o),this.morphTargetsRelative?(za.addVectors(Fi.min,Ir.min),Ua.addVectors(Fi.max,Ir.max),Fi.expandByPoint(za),Fi.expandByPoint(Ua)):(Fi.expandByPoint(Ir.min),Fi.expandByPoint(Ir.max))}Fi.getCenter(i);let n=0;for(let s=0,r=t.count;s<r;s++)Mn.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(Mn));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Mn.fromBufferAttribute(o,l),c&&(Ks.fromBufferAttribute(t,l),Mn.add(Ks)),n=Math.max(n,i.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Wt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Wt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,s=e.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new Re(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));let o=[],c=[],l=new Uint8Array(i.count);for(let E=0;E<i.count;E++)o[E]=new O,c[E]=new O;let h=new O,u=new O,f=new O,d=new Dt,p=new Dt,x=new Dt,g=new O,m=new O;function y(E,A,P){l[E]=l[A]=l[P]=1,h.fromBufferAttribute(i,E),u.fromBufferAttribute(i,A),f.fromBufferAttribute(i,P),d.fromBufferAttribute(s,E),p.fromBufferAttribute(s,A),x.fromBufferAttribute(s,P),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let L=1/(p.x*x.y-x.x*p.y);isFinite(L)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(L),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(L),o[E].add(g),o[A].add(g),o[P].add(g),c[E].add(m),c[A].add(m),c[P].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let E=0,A=_.length;E<A;++E){let P=_[E],L=P.start,C=P.count;for(let I=L,N=Math.min(t.count,L+C);I<N;I+=3)y(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let S=new O,w=new O,b=new O,v=new O;function M(E){b.fromBufferAttribute(n,E),v.copy(b);let A=o[E];S.copy(A),S.sub(b.multiplyScalar(b.dot(A))).normalize(),S.lengthSq()===0&&(Math.abs(v.x)<.9?S.set(1,0,0):S.set(0,1,0),S.crossVectors(v,S).normalize()),w.crossVectors(v,A);let L=w.dot(c[E])<0?-1:1;r.setXYZW(E,S.x,S.y,S.z,L)}for(let E=0,A=i.count;E<A;++E)l[E]&&M(E);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Re(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let n=new O,s=new O,r=new O,o=new O,c=new O,l=new O,h=new O,u=new O;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);n.fromBufferAttribute(e,p),s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,g),h.subVectors(r,s),u.subVectors(n,s),h.cross(u),o.fromBufferAttribute(i,p),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,g),o.add(h),c.add(h),l.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,s),u.subVectors(n,s),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Mn.fromBufferAttribute(t,e),Mn.normalize(),t.setXYZ(e,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,u=o.normalized,f=new l.constructor(c.length*h),d=0,p=0;for(let x=0,g=c.length;x<g;x++){o.isInterleavedBufferAttribute?d=c[x]*o.data.stride+o.offset:d=c[x]*h;for(let m=0;m<h;m++)f[p++]=l[d++]}return new Re(f,h,u)}if(this.index===null)return Ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,i=this.index.array,n=this.attributes;for(let o in n){let c=n[o],l=t(c,i);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,i);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let l=i[c];t.data.attributes[c]=l.toJSON(t.data)}let n={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(n[c]=h,s=!0)}s&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let l in n){let h=n[l];this.setAttribute(l,h.clone(e))}let s=t.morphAttributes;for(let l in s){let h=[],u=s[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,h=r.length;l<h;l++){let u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Mc=new O,up=new O,fp=new Kt,zi=class{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Mc.subVectors(i,e).cross(up.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Mc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return i===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||fp.getNormalMatrix(t),n=this.coplanarPoint(Mc).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},dp=0,An=class extends Tn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=dr(),this.name="",this.type="Material",this.blending=hr,this.side=ss,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hc,this.blendDst=ia,this.blendEquation=Rs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ro,this.stencilZFail=ro,this.stencilZPass=ro,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Ot(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ot(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(s){let r=[];for(let o in s){let c=s[o];delete c.metadata,r.push(c)}return r}if(e){let s=n(t.textures),r=n(t.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ct().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new zi().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Dt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Dt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var kn=new O,Sc=new O,Ba=new O,ka=new O,or=class{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,kn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=kn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(kn.copy(this.origin).addScaledVector(this.direction,e),kn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Sc.copy(t).add(e).multiplyScalar(.5),Ba.copy(e).sub(t).normalize(),ka.copy(this.origin).sub(Sc);let s=t.distanceTo(e)*.5,r=-this.direction.dot(Ba),o=ka.dot(this.direction),c=-ka.dot(Ba),l=ka.lengthSq(),h=Math.abs(1-r*r),u,f,d,p;if(h>0)if(u=r*c-o,f=r*o-c,p=s*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+r*f+2*o)+f*(r*u+f+2*c)+l}else f=s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*c)+l;else f=-s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*c)+l;else f<=-p?(u=Math.max(0,-(-r*s+o)),f=u>0?-s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+l):f<=p?(u=0,f=Math.min(Math.max(-s,-c),s),d=f*(f+2*c)+l):(u=Math.max(0,-(r*s+o)),f=u>0?s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+l);else f=r>0?-s:s,u=Math.max(0,-(r*f+o)),d=-u*u+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(Sc).addScaledVector(Ba,f),d}intersectSphere(t,e){if(t.radius<0)return null;kn.subVectors(t.center,this.origin);let i=kn.dot(this.direction),n=kn.dot(kn)-i*i,s=t.radius*t.radius;if(n>s)return null;let r=Math.sqrt(s-n),o=i-r,c=i+r;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,s,r,o,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(i=(t.min.x-f.x)*l,n=(t.max.x-f.x)*l):(i=(t.max.x-f.x)*l,n=(t.min.x-f.x)*l),h>=0?(s=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),i>r||s>n||((s>i||isNaN(i))&&(i=s),(r<n||isNaN(n))&&(n=r),u>=0?(o=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),i>c||o>n)||((o>i||i!==i)&&(i=o),(c<n||n!==n)&&(n=c),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,kn)!==null}intersectTriangle(t,e,i,n,s){let r=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,u=t.x-r.x,f=t.y-r.y,d=t.z-r.z,p=e.x-r.x,x=e.y-r.y,g=e.z-r.z,m=i.x-r.x,y=i.y-r.y,_=i.z-r.z,S=Math.abs(c),w=Math.abs(l),b=Math.abs(h),v,M,E,A,P,L,C,I,N,U,F,k;if(S>=w&&S>=b?(E=c,L=u,N=p,k=m,c>=0?(v=l,M=h,A=f,P=d,C=x,I=g,U=y,F=_):(v=h,M=l,A=d,P=f,C=g,I=x,U=_,F=y)):w>=b?(E=l,L=f,N=x,k=y,l>=0?(v=h,M=c,A=d,P=u,C=g,I=p,U=_,F=m):(v=c,M=h,A=u,P=d,C=p,I=g,U=m,F=_)):(E=h,L=d,N=g,k=_,h>=0?(v=c,M=l,A=u,P=f,C=p,I=x,U=m,F=y):(v=l,M=c,A=f,P=u,C=x,I=p,U=y,F=m)),E===0)return null;let G=v/E,X=M/E,tt=1/E,rt=A-G*L,St=P-X*L,K=C-G*N,mt=I-X*N,Mt=U-G*k,Ft=F-X*k,ot=Mt*mt-Ft*K,Ht=rt*Ft-St*Mt,ke=K*St-mt*rt;if(n){if(ot<0||Ht<0||ke<0)return null}else if((ot<0||Ht<0||ke<0)&&(ot>0||Ht>0||ke>0))return null;let kt=ot+Ht+ke;if(kt===0)return null;let ge=tt*(ot*L+Ht*N+ke*k);return(kt>0?ge<0:ge>0)?null:this.at(ge/kt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},vi=class extends An{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=Bo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},gu=new le,ys=new or,Oa=new dn,xu=new O,Ha=new O,Ga=new O,Va=new O,vu=new O,yu=new O,_u=new O,Wa=new Dt,qa=new Dt,Xa=new Dt,wc=new Qt,$a=new Qt,bu=new O,Ya=new O,Xt=class extends xi{constructor(t=new Te,e=new vi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let n=this.geometry,s=n.attributes[t],r=n.morphAttributes[t],o=n.morphTargetsRelative;i.fromBufferAttribute(s,e);let c=this.morphTargetInfluences;if(r&&c){$a.setScalar(0);for(let l=0,h=r.length;l<h;l++){let u=c[l];u!==0&&(wc.fromBufferAttribute(r[l],e),o?$a.addScaledVector(wc,u):$a.addScaledVector(wc.sub(i),u))}i.add($a)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Oa.copy(i.boundingSphere),Oa.applyMatrix4(s),ys.copy(t.ray).recast(t.near),!(Oa.containsPoint(ys.origin)===!1&&(ys.intersectSphere(Oa,xu)===null||ys.origin.distanceToSquared(xu)>(t.far-t.near)**2))&&(gu.copy(s).invert(),ys.copy(t.ray).applyMatrix4(gu),!(i.boundingBox!==null&&ys.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ys)))}_computeIntersections(t,e,i){let n,s=this.geometry,r=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=r[g.materialIndex],y=Math.max(g.start,d.start),_=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let S=y,w=_;S<w;S+=3){let b=o.getX(S),v=o.getX(S+1),M=o.getX(S+2);n=Ka(this,m,t,i,l,h,u,b,v,M),n&&(n.faceIndex=Math.floor(S/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=o.getX(g),_=o.getX(g+1),S=o.getX(g+2);n=Ka(this,r,t,i,l,h,u,y,_,S),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}else if(c!==void 0)if(Array.isArray(r))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=r[g.materialIndex],y=Math.max(g.start,d.start),_=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let S=y,w=_;S<w;S+=3){let b=S,v=S+1,M=S+2;n=Ka(this,m,t,i,l,h,u,b,v,M),n&&(n.faceIndex=Math.floor(S/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,_=g+1,S=g+2;n=Ka(this,r,t,i,l,h,u,y,_,S),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}}};function pp(a,t,e,i,n,s,r,o){let c;if(t.side===li?c=i.intersectTriangle(r,s,n,!0,o):c=i.intersectTriangle(n,s,r,t.side===ss,o),c===null)return null;Ya.copy(o),Ya.applyMatrix4(a.matrixWorld);let l=e.ray.origin.distanceTo(Ya);return l<e.near||l>e.far?null:{distance:l,point:Ya.clone(),object:a}}function Ka(a,t,e,i,n,s,r,o,c,l){a.getVertexAttribute("position",o,Ha),a.getVertexAttribute("position",c,Ga),a.getVertexAttribute("position",l,Va);let h=pp(a,t,e,i,Ha,Ga,Va,bu);if(h){let u=new O;kr.getBarycoord(bu,Ha,Ga,Va,u),n&&(a.getVertexAttribute("uv",o,Wa),a.getVertexAttribute("uv",c,qa),a.getVertexAttribute("uv",l,Xa),h.uv=new Dt().addScaledVector(Wa,u.x).addScaledVector(qa,u.y).addScaledVector(Xa,u.z)),s&&(a.getVertexAttribute("uv1",o,Wa),a.getVertexAttribute("uv1",c,qa),a.getVertexAttribute("uv1",l,Xa),h.uv1=new Dt().addScaledVector(Wa,u.x).addScaledVector(qa,u.y).addScaledVector(Xa,u.z)),r&&(a.getVertexAttribute("normal",o,vu),a.getVertexAttribute("normal",c,yu),a.getVertexAttribute("normal",l,_u),h.normal=new O().addScaledVector(vu,u.x).addScaledVector(yu,u.y).addScaledVector(_u,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new O,materialIndex:0};kr.getNormal(Ha,Ga,Va,f.normal),h.face=f,h.barycoord=u}return h}var Lr=new Qt,Mu=new Qt,Su=new Qt,wu=new Qt,Dr=new Qt,Za=new O,Tc=new dn,Tu=new le,Ec=new or,Or=class extends Xt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Rc,this.bindMatrix=new le,this.bindMatrixInverse=new le,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new fn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Za),this.boundingBox.expandByPoint(Za)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new dn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Za),this.boundingSphere.expandByPoint(Za)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Tc.copy(this.boundingSphere),Tc.applyMatrix4(n),t.ray.intersectsSphere(Tc)!==!1&&(Tu.copy(n).invert(),Ec.copy(t.ray).applyMatrix4(Tu),!(this.boundingBox!==null&&Ec.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Ec)))}getVertexAttribute(t,e,i){return super.getVertexAttribute(t,e,i),t==="position"?this.applyBoneTransform(e,i):(t==="normal"||t==="tangent")&&(Dr.set(i.x,i.y,i.z,0),this.applyBoneTransform(e,Dr),i.x=Dr.x,i.y=Dr.y,i.z=Dr.z),i}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Qt,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Rc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===rf?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ot("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;Mu.fromBufferAttribute(n.attributes.skinIndex,t),Su.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(Lr.copy(e),e.set(0,0,0,0)):(Lr.set(e.x,e.y,e.z,1),e.set(0,0,0)),Lr.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let r=Su.getComponent(s);if(r!==0){let o=Mu.getComponent(s);wu.copy(Lr).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),e.addScaledVector(wu,r)}}return e.isVector4&&(e.w=Lr.w),e.applyMatrix4(this.bindMatrixInverse)}},_o=class extends xi{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ms=class extends ai{constructor(t=null,e=1,i=1,n,s,r,o,c,l=Ue,h=Ue,u,f){super(null,r,o,c,l,h,n,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Eu=new le,mp=new le,Hr=class a{constructor(t=[],e=[]){this.uuid=dr(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ot("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new le)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new le;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let o=t[s]?t[s].matrixWorld:mp;Eu.multiplyMatrices(o,e[s]),Eu.toArray(i,s*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new Ms(e,t,t,Ri,ci);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let s=t.bones[i],r=e[s];r===void 0&&(Ot("Skeleton: No bone found with UUID:",s),r=new _o),this.bones.push(r),this.boneInverses.push(new le().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,s=e.length;n<s;n++){let r=e[n];t.bones.push(r.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},Qn=class extends Re{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var _s=new dn,gp=new Dt(.5,.5),Ja=new O,ts=class{constructor(t=new zi,e=new zi,i=new zi,n=new zi,s=new zi,r=new zi){this.planes=[t,e,i,n,s,r]}set(t,e,i,n,s,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(r),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ki,i=!1){let n=this.planes,s=t.elements,r=s[0],o=s[1],c=s[2],l=s[3],h=s[4],u=s[5],f=s[6],d=s[7],p=s[8],x=s[9],g=s[10],m=s[11],y=s[12],_=s[13],S=s[14],w=s[15];if(n[0].setComponents(l-r,d-h,m-p,w-y).normalize(),n[1].setComponents(l+r,d+h,m+p,w+y).normalize(),n[2].setComponents(l+o,d+u,m+x,w+_).normalize(),n[3].setComponents(l-o,d-u,m-x,w-_).normalize(),i)n[4].setComponents(c,f,g,S).normalize(),n[5].setComponents(l-c,d-f,m-g,w-S).normalize();else if(n[4].setComponents(l-c,d-f,m-g,w-S).normalize(),e===Ki)n[5].setComponents(l+c,d+f,m+g,w+S).normalize();else if(e===er)n[5].setComponents(c,f,g,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),_s.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),_s.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(_s)}intersectsSprite(t){_s.center.set(0,0,0);let e=gp.distanceTo(t.center);return _s.radius=.7071067811865476+e,_s.applyMatrix4(t.matrixWorld),this.intersectsSphere(_s)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Ja.x=n.normal.x>0?t.max.x:t.min.x,Ja.y=n.normal.y>0?t.max.y:t.min.y,Ja.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Ja)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Au=new le,bo=class a{constructor(){this.coordinateSystem=Ki,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let s=e[n];Au.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[n]===void 0&&(i[n]=new ts),i[n].setFromProjectionMatrix(Au,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new ts),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new a().copy(this)}};var Mo=class extends An{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ru=new le,Dc=new or,ja=new dn,Qa=new O,Gr=class extends xi{constructor(t=new Te,e=new Mo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,s=t.params.Points.threshold,r=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ja.copy(i.boundingSphere),ja.applyMatrix4(n),ja.radius+=s,t.ray.intersectsSphere(ja)===!1)return;Ru.copy(n).invert(),Dc.copy(t.ray).applyMatrix4(Ru);let o=s/n.getMaxScaleOnAxis(),c=o*o,l=i.index,u=i.attributes.position;if(l!==null){let f=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let p=f,x=d;p<x;p++){let g=l.getX(p);Qa.fromBufferAttribute(u,g),Cu(Qa,g,c,n,t,e,this)}}else{let f=Math.max(0,r.start),d=Math.min(u.count,r.start+r.count);for(let p=f,x=d;p<x;p++)Qa.fromBufferAttribute(u,p),Cu(Qa,p,c,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Cu(a,t,e,i,n,s,r){let o=Dc.distanceSqToPoint(a);if(o<e){let c=new O;Dc.closestPointToPoint(a,c),c.applyMatrix4(i);let l=n.ray.origin.distanceTo(c);if(l<n.near||l>n.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}var Vr=class extends ai{constructor(t=[],e=Hn,i,n,s,r,o,c,l,h){super(t,e,i,n,s,r,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Wr=class extends ai{constructor(t,e,i,n,s,r,o,c,l){super(t,e,i,n,s,r,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var pn=class extends ai{constructor(t,e,i=Bi,n,s,r,o=Ue,c=Ue,l,h=wn,u=1){if(h!==wn&&h!==Rn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,n,s,r,o,c,h,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new nr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},qr=class extends pn{constructor(t,e=Bi,i=Hn,n,s,r=Ue,o=Ue,c,l=wn){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,s,r,o,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Xr=class extends ai{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Be=class a extends Te{constructor(t=1,e=1,i=1,n=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:s,depthSegments:r};let o=this;n=Math.floor(n),s=Math.floor(s),r=Math.floor(r);let c=[],l=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,e,t,r,s,0),p("z","y","x",1,-1,i,e,-t,r,s,1),p("x","z","y",1,1,t,i,e,n,r,2),p("x","z","y",1,-1,t,i,-e,n,r,3),p("x","y","z",1,-1,t,e,i,n,s,4),p("x","y","z",-1,-1,t,e,-i,n,s,5),this.setIndex(c),this.setAttribute("position",new _e(l,3)),this.setAttribute("normal",new _e(h,3)),this.setAttribute("uv",new _e(u,2));function p(x,g,m,y,_,S,w,b,v,M,E){let A=S/v,P=w/M,L=S/2,C=w/2,I=b/2,N=v+1,U=M+1,F=0,k=0,G=new O;for(let X=0;X<U;X++){let tt=X*P-C;for(let rt=0;rt<N;rt++){let St=rt*A-L;G[x]=St*y,G[g]=tt*_,G[m]=I,l.push(G.x,G.y,G.z),G[x]=0,G[g]=0,G[m]=b>0?1:-1,h.push(G.x,G.y,G.z),u.push(rt/v),u.push(1-X/M),F+=1}}for(let X=0;X<M;X++)for(let tt=0;tt<v;tt++){let rt=f+tt+N*X,St=f+tt+N*(X+1),K=f+(tt+1)+N*(X+1),mt=f+(tt+1)+N*X;c.push(rt,St,mt),c.push(St,K,mt),k+=6}o.addGroup(d,k,E),d+=k,f+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Ss=class a extends Te{constructor(t=1,e=1,i=1,n=32,s=1,r=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:c};let l=this;n=Math.floor(n),s=Math.floor(s);let h=[],u=[],f=[],d=[],p=0,x=[],g=i/2,m=0;y(),r===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new _e(u,3)),this.setAttribute("normal",new _e(f,3)),this.setAttribute("uv",new _e(d,2));function y(){let S=new O,w=new O,b=0,v=(e-t)/i;for(let M=0;M<=s;M++){let E=[],A=M/s,P=A*(e-t)+t;for(let L=0;L<=n;L++){let C=L/n,I=C*c+o,N=Math.sin(I),U=Math.cos(I);w.x=P*N,w.y=-A*i+g,w.z=P*U,u.push(w.x,w.y,w.z),S.set(N,v,U).normalize(),f.push(S.x,S.y,S.z),d.push(C,1-A),E.push(p++)}x.push(E)}for(let M=0;M<n;M++)for(let E=0;E<s;E++){let A=x[E][M],P=x[E+1][M],L=x[E+1][M+1],C=x[E][M+1];(t>0||E!==0)&&(h.push(A,P,C),b+=3),(e>0||E!==s-1)&&(h.push(P,L,C),b+=3)}l.addGroup(m,b,0),m+=b}function _(S){let w=p,b=new Dt,v=new O,M=0,E=S===!0?t:e,A=S===!0?1:-1;for(let L=1;L<=n;L++)u.push(0,g*A,0),f.push(0,A,0),d.push(.5,.5),p++;let P=p;for(let L=0;L<=n;L++){let I=L/n*c+o,N=Math.cos(I),U=Math.sin(I);v.x=E*U,v.y=g*A,v.z=E*N,u.push(v.x,v.y,v.z),f.push(0,A,0),b.x=N*.5+.5,b.y=U*.5*A+.5,d.push(b.x,b.y),p++}for(let L=0;L<n;L++){let C=w+L,I=P+L;S===!0?h.push(I,I+1,C):h.push(I+1,I,C),M+=3}l.addGroup(m,M,S===!0?1:2),m+=M}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var oi=class a extends Te{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let s=t/2,r=e/2,o=Math.floor(i),c=Math.floor(n),l=o+1,h=c+1,u=t/o,f=e/c,d=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let y=m*f-r;for(let _=0;_<l;_++){let S=_*u-s;p.push(S,-y,0),x.push(0,0,1),g.push(_/o),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let y=0;y<o;y++){let _=y+l*m,S=y+l*(m+1),w=y+1+l*(m+1),b=y+1+l*m;d.push(_,S,b),d.push(S,w,b)}this.setIndex(d),this.setAttribute("position",new _e(p,3)),this.setAttribute("normal",new _e(x,3)),this.setAttribute("uv",new _e(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.widthSegments,t.heightSegments)}};var $r=class a extends Te{constructor(t=1,e=32,i=16,n=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:s,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let c=Math.min(r+o,Math.PI),l=0,h=[],u=new O,f=new O,d=[],p=[],x=[],g=[];for(let m=0;m<=i;m++){let y=[],_=m/i,S=r+_*o,w=t*Math.cos(S),b=Math.sqrt(t*t-w*w),v=0;m===0&&r===0?v=.5/e:m===i&&c===Math.PI&&(v=-.5/e);for(let M=0;M<=e;M++){let E=M/e,A=n+E*s;u.x=-b*Math.cos(A),u.y=w,u.z=b*Math.sin(A),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(E+v,1-_),y.push(l++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<e;y++){let _=h[m][y+1],S=h[m][y],w=h[m+1][y],b=h[m+1][y+1];(m!==0||r>0)&&d.push(_,S,b),(m!==i-1||c<Math.PI)&&d.push(S,w,b)}this.setIndex(d),this.setAttribute("position",new _e(p,3)),this.setAttribute("normal",new _e(x,3)),this.setAttribute("uv",new _e(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Yr=class a extends Te{constructor(t=1,e=.4,i=12,n=48,s=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:s,thetaStart:r,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let c=[],l=[],h=[],u=[],f=new O,d=new O,p=new O;for(let x=0;x<=i;x++){let g=r+x/i*o;for(let m=0;m<=n;m++){let y=m/n*s;d.x=(t+e*Math.cos(g))*Math.cos(y),d.y=(t+e*Math.cos(g))*Math.sin(y),d.z=e*Math.sin(g),l.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(m/n),u.push(x/i)}}for(let x=1;x<=i;x++)for(let g=1;g<=n;g++){let m=(n+1)*x+g-1,y=(n+1)*(x-1)+g-1,_=(n+1)*(x-1)+g,S=(n+1)*x+g;c.push(m,y,S),c.push(y,_,S)}this.setIndex(c),this.setAttribute("position",new _e(l,3)),this.setAttribute("normal",new _e(h,3)),this.setAttribute("uv",new _e(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Is(a){let t={};for(let e in a){t[e]={};for(let i in a[e]){let n=a[e][i];if(Pu(n))n.isRenderTargetTexture?(Ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Pu(n[0])){let s=[];for(let r=0,o=n.length;r<o;r++)s[r]=n[r].clone();t[e][i]=s}else t[e][i]=n.slice();else t[e][i]=n}}return t}function yi(a){let t={};for(let e=0;e<a.length;e++){let i=Is(a[e]);for(let n in i)t[n]=i[n]}return t}function Pu(a){return a&&(a.isColor||a.isMatrix3||a.isMatrix4||a.isVector2||a.isVector3||a.isVector4||a.isTexture||a.isQuaternion)}function xp(a){let t=[];for(let e=0;e<a.length;e++)t.push(a[e].clone());return t}function hh(a){let t=a.getRenderTarget();return t===null?a.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ue.workingColorSpace}var bf={clone:Is,merge:yi},vp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ti=class extends An{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vp,this.fragmentShader=yp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Is(t.uniforms),this.uniformsGroups=xp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?e.uniforms[n]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[n]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[n]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[n]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[n]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[n]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[n]={type:"m4",value:r.toArray()}:e.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Ct().setHex(n.value);break;case"v2":this.uniforms[i].value=new Dt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new O().fromArray(n.value);break;case"v4":this.uniforms[i].value=new Qt().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Kt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new le().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},So=class extends ti{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},De=class extends An{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ct(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ua,this.normalScale=new Dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Kr=class extends De{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Dt(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ct(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ct(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ct(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return Zi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){Zi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var Zr=class extends An{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ua,this.normalScale=new Dt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=Bo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},wo=class extends An{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=of,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},To=class extends An{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Zs(a,t){return!a||a.constructor===t?a:typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a)}function to(a){return a!==void 0&&a.inTangents!==void 0&&a.outTangents!==void 0}var es=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],s=e[i-1];i:{t:{let r;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<s)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=e[++i],t<n)break t}r=e.length;break e}if(!(t>=s)){let o=e[1];t<o&&(i=2,s=o);for(let c=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(n=s,s=e[--i-1],t>=s)break t}r=i,i=0;break e}break i}for(;i<r;){let o=i+r>>>1;t<e[o]?r=o:i=o+1}if(n=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=t*n;for(let r=0;r!==n;++r)e[r]=i[s+r];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Eo=class extends es{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Pc,endingEnd:Pc}}intervalChanged_(t,e,i){let n=this.parameterPositions,s=t-2,r=t+1,o=n[s],c=n[r];if(o===void 0)switch(this.getSettings_().endingStart){case Ic:s=t,o=2*e-i;break;case Lc:s=n.length-2,o=e+n[s]-n[s+1];break;default:s=t,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Ic:r=t,c=2*i-e;break;case Lc:r=1,c=i+n[1]-n[0];break;default:r=t-1,c=e}let l=(i-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-i),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-e)/(n-e),x=p*p,g=x*p,m=-f*g+2*f*x-f*p,y=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*p+1,_=(-1-d)*g+(1.5+d)*x+.5*p,S=d*g-d*x;for(let w=0;w!==o;++w)s[w]=m*r[h+w]+y*r[l+w]+_*r[c+w]+S*r[u+w];return s}},Ao=class extends es{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(i-e)/(n-e),u=1-h;for(let f=0;f!==o;++f)s[f]=r[l+f]*u+r[c+f]*h;return s}},Ro=class extends es{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Co=class extends es{interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(n-e),x=1-p;for(let g=0;g!==o;++g)s[g]=r[l+g]*x+r[c+g]*p;return s}let f=o*2,d=t-1;for(let p=0;p!==o;++p){let x=r[l+p],g=r[c+p],m=d*f+p*2,y=u[m],_=u[m+1],S=t*f+p*2,w=h[S],b=h[S+1],v=bp(i,e,y,w,n);s[p]=Mf(v,x,_,b,g)}return s}};function Mf(a,t,e,i,n){let s=1-a;return s*s*s*t+3*s*s*a*e+3*s*a*a*i+a*a*a*n}function _p(a,t,e,i,n){let s=1-a;return 3*s*s*(e-t)+6*s*a*(i-e)+3*a*a*(n-i)}function bp(a,t,e,i,n){let s=(a-t)/(n-t);for(let r=0;r<8;r++){let o=Mf(s,t,e,i,n)-a;if(Math.abs(o)<1e-10)break;let c=_p(s,t,e,i,n);if(Math.abs(c)<1e-10)break;s=Math.max(0,Math.min(1,s-o/c))}return s}var Ui=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Zs(e,this.TimeBufferType),this.values=Zs(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Zs(t.times,Array),values:Zs(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),to(t.settings)&&(i.settings={inTangents:Zs(t.settings.inTangents,Array),outTangents:Zs(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ro(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ao(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Eo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Co(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Nr:e=this.InterpolantFactoryMethodDiscrete;break;case mo:e=this.InterpolantFactoryMethodLinear;break;case so:e=this.InterpolantFactoryMethodSmooth;break;case Cc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ot("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Nr;case this.InterpolantFactoryMethodLinear:return mo;case this.InterpolantFactoryMethodSmooth:return so;case this.InterpolantFactoryMethodBezier:return Cc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;to(this.settings)&&(Iu(this.settings.inTangents,t),Iu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;to(this.settings)&&(Lu(this.settings.inTangents,t),Lu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,s=0,r=n-1;for(;s!==n&&i[s]<t;)++s;for(;r!==-1&&i[r]>e;)--r;if(++r,s!==0||r!==n){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=i.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Wt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,s=i.length;s===0&&(Wt("KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==s;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){Wt("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(r!==null&&r>c){Wt("KeyframeTrack: Out of order keys.",this,o,c,r),t=!1;break}r=c}if(n!==void 0&&$d(n))for(let o=0,c=n.length;o!==c;++o){let l=n[o];if(isNaN(l)){Wt("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===so,s=t.length-1,r=1;for(let o=1;o<s;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(n)c=!0;else{let u=o*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){c=!0;break}}}if(c){if(o!==r){t[r]=t[o];let u=o*i,f=r*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++r}}if(s>0){t[r]=t[s];for(let o=s*i,c=r*i,l=0;l!==i;++l)e[c+l]=e[o+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,to(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Iu(a,t){for(let e=0,i=a.length;e!==i;e+=2)a[e]+=t}function Lu(a,t){for(let e=0,i=a.length;e!==i;e+=2)a[e]*=t}Ui.prototype.ValueTypeName="";Ui.prototype.TimeBufferType=Float32Array;Ui.prototype.ValueBufferType=Float32Array;Ui.prototype.DefaultInterpolation=mo;var is=class extends Ui{constructor(t,e,i){super(t,e,i)}};is.prototype.ValueTypeName="bool";is.prototype.ValueBufferType=Array;is.prototype.DefaultInterpolation=Nr;is.prototype.InterpolantFactoryMethodLinear=void 0;is.prototype.InterpolantFactoryMethodSmooth=void 0;var Po=class extends Ui{constructor(t,e,i,n){super(t,e,i,n)}};Po.prototype.ValueTypeName="color";var Io=class extends Ui{constructor(t,e,i,n){super(t,e,i,n)}};Io.prototype.ValueTypeName="number";var Lo=class extends es{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(i-e)/(n-e),l=t*o;for(let h=l+o;l!==h;l+=4)Ji.slerpFlat(s,0,r,l-o,r,l,c);return s}},Jr=class extends Ui{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Lo(this.times,this.values,this.getValueSize(),t)}};Jr.prototype.ValueTypeName="quaternion";Jr.prototype.InterpolantFactoryMethodSmooth=void 0;var ns=class extends Ui{constructor(t,e,i){super(t,e,i)}};ns.prototype.ValueTypeName="string";ns.prototype.ValueBufferType=Array;ns.prototype.DefaultInterpolation=Nr;ns.prototype.InterpolantFactoryMethodLinear=void 0;ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Do=class extends Ui{constructor(t,e,i,n){super(t,e,i,n)}};Do.prototype.ValueTypeName="vector";var No=class{constructor(t,e,i){let n=this,s=!1,r=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,s===!1&&n.onStart!==void 0&&n.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,n.onProgress!==void 0&&n.onProgress(h,r,o),r===o&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Sf=new No,Fo=class{constructor(t){this.manager=t!==void 0?t:Sf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,s){i.load(t,n,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Fo.DEFAULT_MATERIAL_NAME="__DEFAULT";var jr=class extends xi{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ct(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Qr=class extends jr{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ct(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Ac=new le,Du=new O,Nu=new O,zo=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Dt(512,512),this.mapType=Ai,this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ts,this._frameExtents=new Dt(1,1),this._viewportCount=1,this._viewports=[new Qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Du.setFromMatrixPosition(t.matrixWorld),e.position.copy(Du),Nu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Nu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){Ac.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Ac,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,r=n?n.z/s.x:1,o=n?n.w/s.y:1,c=n?n.x/s.x:0,l=n?n.y/s.y:0;t.coordinateSystem===er||t.reversedDepth?e.set(.5*r,0,0,.5*r+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*r,0,0,.5*r+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(Ac)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},eo=new O,io=new Ji,Sn=new O,ta=class extends xi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Ki,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(eo,io,Sn),Sn.x===1&&Sn.y===1&&Sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(eo,io,Sn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let n=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(eo,io,Sn),Sn.x===1&&Sn.y===1&&Sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(eo,io,Sn.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},Zn=new O,Fu=new Dt,zu=new Dt,ri=class extends ta{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=go*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ic*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return go*2*Math.atan(Math.tan(ic*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Zn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z),Zn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Zn.x,Zn.y).multiplyScalar(-t/Zn.z)}getViewSize(t,e){return this.getViewBounds(t,Fu,zu),e.subVectors(zu,Fu)}setViewOffset(t,e,i,n,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ic*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,s=-.5*n,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*n/c,e-=r.offsetY*i/l,n*=r.width/c,i*=r.height/l}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var ws=class extends ta{constructor(t=-1,e=1,i=1,n=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-t,r=i+t,o=n+e,c=n-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Nc=class extends zo{constructor(){super(new ws(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ts=class extends jr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xi.DEFAULT_UP),this.updateMatrix(),this.target=new xi,this.shadow=new Nc}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ea=class extends Te{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Js=-90,js=1,lr=class extends xi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new ri(Js,js,t,e);n.layers=this.layers,this.add(n);let s=new ri(Js,js,t,e);s.layers=this.layers,this.add(s);let r=new ri(Js,js,t,e);r.layers=this.layers,this.add(r);let o=new ri(Js,js,t,e);o.layers=this.layers,this.add(o);let c=new ri(Js,js,t,e);c.layers=this.layers,this.add(c);let l=new ri(Js,js,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,s,r,o,c]=e;for(let l of e)this.remove(l);if(t===Ki)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===er)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,r,o,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(i,1,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,2,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Uo=class extends ri{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var uh="\\[\\]\\.:\\/",Mp=new RegExp("["+uh+"]","g"),fh="[^"+uh+"]",Sp="[^"+uh.replace("\\.","")+"]",wp=/((?:WC+[\/:])*)/.source.replace("WC",fh),Tp=/(WCOD+)?/.source.replace("WCOD",Sp),Ep=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fh),Ap=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fh),Rp=new RegExp("^"+wp+Tp+Ep+Ap+"$"),Cp=["material","materials","bones","map"],no=["__proto__","constructor","prototype"],Fc=class{constructor(t,e,i){let n=i||Ae.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,s=i.length;n!==s;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ae=class a{constructor(t,e,i){this.path=e,this.parsedPath=i||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,i):new a(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Mp,"")}static parseTrackName(t){let e=Rp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);Cp.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let c=i(o.children);if(c)return c}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,s=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(no.includes(i)||no.includes(e.objectIndex)||no.includes(n)||no.includes(s)){Wt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Wt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Wt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Wt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Wt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){Wt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[n];if(r===void 0){let l=e.nodeName;Wt("PropertyBinding: Trying to update property for track: "+l+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}if(r[s]===void 0){Wt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=n;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ae.Composite=Fc;Ae.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ae.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ae.prototype.GetterByBindingType=[Ae.prototype._getValue_direct,Ae.prototype._getValue_array,Ae.prototype._getValue_arrayElement,Ae.prototype._getValue_toArray];Ae.prototype.SetterByBindingTypeAndVersioning=[[Ae.prototype._setValue_direct,Ae.prototype._setValue_direct_setNeedsUpdate,Ae.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_array,Ae.prototype._setValue_array_setNeedsUpdate,Ae.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_arrayElement,Ae.prototype._setValue_arrayElement_setNeedsUpdate,Ae.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_fromArray,Ae.prototype._setValue_fromArray_setNeedsUpdate,Ae.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var lv=new Float32Array(1);var zc=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let s=this.elements;return s[0]=t,s[2]=e,s[1]=i,s[3]=n,this}};function dh(a,t,e,i){let n=Pp(i);switch(e){case eh:return a*t;case nh:return a*t/n.components*n.byteLength;case Vo:return a*t/n.components*n.byteLength;case as:return a*t*2/n.components*n.byteLength;case Wo:return a*t*2/n.components*n.byteLength;case ih:return a*t*3/n.components*n.byteLength;case Ri:return a*t*4/n.components*n.byteLength;case qo:return a*t*4/n.components*n.byteLength;case ra:case aa:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case oa:case la:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case $o:case Ko:return Math.max(a,16)*Math.max(t,8)/4;case Xo:case Yo:return Math.max(a,8)*Math.max(t,8)/2;case Zo:case Jo:case Qo:case tl:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case jo:case ca:case el:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case il:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case nl:return Math.floor((a+4)/5)*Math.floor((t+3)/4)*16;case sl:return Math.floor((a+4)/5)*Math.floor((t+4)/5)*16;case rl:return Math.floor((a+5)/6)*Math.floor((t+4)/5)*16;case al:return Math.floor((a+5)/6)*Math.floor((t+5)/6)*16;case ol:return Math.floor((a+7)/8)*Math.floor((t+4)/5)*16;case ll:return Math.floor((a+7)/8)*Math.floor((t+5)/6)*16;case cl:return Math.floor((a+7)/8)*Math.floor((t+7)/8)*16;case hl:return Math.floor((a+9)/10)*Math.floor((t+4)/5)*16;case ul:return Math.floor((a+9)/10)*Math.floor((t+5)/6)*16;case fl:return Math.floor((a+9)/10)*Math.floor((t+7)/8)*16;case dl:return Math.floor((a+9)/10)*Math.floor((t+9)/10)*16;case pl:return Math.floor((a+11)/12)*Math.floor((t+9)/10)*16;case ml:return Math.floor((a+11)/12)*Math.floor((t+11)/12)*16;case gl:case xl:case vl:return Math.ceil(a/4)*Math.ceil(t/4)*16;case yl:case _l:return Math.ceil(a/4)*Math.ceil(t/4)*8;case ha:case bl:return Math.ceil(a/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Pp(a){switch(a){case Ai:case Jc:return{byteLength:1,components:1};case fr:case jc:case ki:return{byteLength:2,components:1};case Ho:case Go:return{byteLength:2,components:4};case Bi:case Oo:case ci:return{byteLength:4,components:1};case Qc:case th:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${a}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function qf(){let a=null,t=!1,e=null,i=null;function n(s,r){i=a.requestAnimationFrame(n),e(s,r)}return{start:function(){t!==!0&&e!==null&&a!==null&&(i=a.requestAnimationFrame(n),t=!0)},stop:function(){a!==null&&a.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){a=s}}}function Bp(a){let t=new WeakMap;function e(c,l){let h=c.array,u=c.usage,f=h.byteLength,d=a.createBuffer();a.bindBuffer(l,d),a.bufferData(l,h,u),c.onUploadCallback();let p;if(h instanceof Float32Array)p=a.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=a.HALF_FLOAT;else if(h instanceof Uint16Array)p=a.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=a.SHORT;else if(h instanceof Uint32Array)p=a.UNSIGNED_INT;else if(h instanceof Int32Array)p=a.INT;else if(h instanceof Int8Array)p=a.BYTE;else if(h instanceof Uint8Array)p=a.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=a.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function i(c,l,h){let u=l.array,f=l.updateRanges;if(a.bindBuffer(h,c),f.length===0)a.bufferSubData(h,0,u);else{f.sort(n);let d=0;for(let p=1;p<f.length;p++){let x=f[d],g=f[p];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++d,f[d]=g)}f.length=d+1;for(let p=0,x=f.length;p<x;p++){let g=f[p];a.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(c,l){return c.start-l.start}function s(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function r(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(a.deleteBuffer(l.buffer),t.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let u=t.get(c);(!u||u.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,c,l),h.version=c.version}}return{get:s,remove:r,update:o}}var kp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Op=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Xp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$p=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Yp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Zp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Qp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,im=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,nm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,rm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,om=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,lm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,hm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,um=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,fm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,pm="gl_FragColor = linearToOutputTexel( gl_FragColor );",mm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,xm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,vm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ym=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_m=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,bm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Sm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,wm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Tm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Em=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Am=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Pm=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Im=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,zm=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Um=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Bm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,km=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Om=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Hm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,qm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$m=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ym=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Km=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Zm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Jm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,jm=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,t0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,e0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,i0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,n0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,s0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,r0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,o0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,l0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,c0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,h0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,u0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,f0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,d0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,p0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,m0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,g0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,x0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,v0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,y0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,b0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,M0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,S0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,w0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,T0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,E0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,A0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,R0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,C0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,P0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,I0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,L0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,D0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,N0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,U0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,B0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,k0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,O0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,H0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,W0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,q0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,X0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,$0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,K0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Z0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,J0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,j0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Q0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,eg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ig=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ng=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,rg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ag=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,og=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,cg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ug=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,dg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ne={alphahash_fragment:kp,alphahash_pars_fragment:Op,alphamap_fragment:Hp,alphamap_pars_fragment:Gp,alphatest_fragment:Vp,alphatest_pars_fragment:Wp,aomap_fragment:qp,aomap_pars_fragment:Xp,batching_pars_vertex:$p,batching_vertex:Yp,begin_vertex:Kp,beginnormal_vertex:Zp,bsdfs:Jp,iridescence_fragment:jp,bumpmap_pars_fragment:Qp,clipping_planes_fragment:tm,clipping_planes_pars_fragment:em,clipping_planes_pars_vertex:im,clipping_planes_vertex:nm,color_fragment:sm,color_pars_fragment:rm,color_pars_vertex:am,color_vertex:om,common:lm,defaultnormal_vertex:cm,displacementmap_pars_vertex:hm,displacementmap_vertex:um,emissivemap_fragment:fm,emissivemap_pars_fragment:dm,colorspace_fragment:pm,colorspace_pars_fragment:mm,envmap_fragment:gm,envmap_common_pars_fragment:xm,envmap_pars_fragment:vm,envmap_pars_vertex:ym,envmap_physical_pars_fragment:Pm,envmap_vertex:_m,fog_vertex:bm,fog_pars_vertex:Mm,fog_fragment:Sm,fog_pars_fragment:wm,gradientmap_pars_fragment:Tm,lightmap_pars_fragment:Em,lights_lambert_fragment:Am,lights_lambert_pars_fragment:Rm,lights_pars_begin:Cm,lights_toon_fragment:Im,lights_toon_pars_fragment:Lm,lights_phong_fragment:Dm,lights_phong_pars_fragment:Nm,lights_physical_fragment:Fm,lights_physical_pars_fragment:zm,lights_fragment_begin:Um,lights_fragment_maps:Bm,lights_fragment_end:km,lightprobes_pars_fragment:Om,logdepthbuf_fragment:Hm,logdepthbuf_pars_fragment:Gm,logdepthbuf_pars_vertex:Vm,logdepthbuf_vertex:Wm,map_fragment:qm,map_pars_fragment:Xm,map_particle_fragment:$m,map_particle_pars_fragment:Ym,metalnessmap_fragment:Km,metalnessmap_pars_fragment:Zm,morphinstance_vertex:Jm,morphcolor_vertex:jm,morphnormal_vertex:Qm,morphtarget_pars_vertex:t0,morphtarget_vertex:e0,normal_fragment_begin:i0,normal_fragment_maps:n0,normal_pars_fragment:s0,normal_pars_vertex:r0,normal_vertex:a0,normalmap_pars_fragment:o0,clearcoat_normal_fragment_begin:l0,clearcoat_normal_fragment_maps:c0,clearcoat_pars_fragment:h0,iridescence_pars_fragment:u0,opaque_fragment:f0,packing:d0,premultiplied_alpha_fragment:p0,project_vertex:m0,dithering_fragment:g0,dithering_pars_fragment:x0,roughnessmap_fragment:v0,roughnessmap_pars_fragment:y0,shadowmap_pars_fragment:_0,shadowmap_pars_vertex:b0,shadowmap_vertex:M0,shadowmask_pars_fragment:S0,skinbase_vertex:w0,skinning_pars_vertex:T0,skinning_vertex:E0,skinnormal_vertex:A0,specularmap_fragment:R0,specularmap_pars_fragment:C0,tonemapping_fragment:P0,tonemapping_pars_fragment:I0,transmission_fragment:L0,transmission_pars_fragment:D0,uv_pars_fragment:N0,uv_pars_vertex:F0,uv_vertex:z0,worldpos_vertex:U0,background_vert:B0,background_frag:k0,backgroundCube_vert:O0,backgroundCube_frag:H0,cube_vert:G0,cube_frag:V0,depth_vert:W0,depth_frag:q0,distance_vert:X0,distance_frag:$0,equirect_vert:Y0,equirect_frag:K0,linedashed_vert:Z0,linedashed_frag:J0,meshbasic_vert:j0,meshbasic_frag:Q0,meshlambert_vert:tg,meshlambert_frag:eg,meshmatcap_vert:ig,meshmatcap_frag:ng,meshnormal_vert:sg,meshnormal_frag:rg,meshphong_vert:ag,meshphong_frag:og,meshphysical_vert:lg,meshphysical_frag:cg,meshtoon_vert:hg,meshtoon_frag:ug,points_vert:fg,points_frag:dg,shadow_vert:pg,shadow_frag:mg,sprite_vert:gg,sprite_frag:xg},pa=class extends Mi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Vr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Be(5,5,5),s=new ti({name:"CubemapFromEquirect",uniforms:Is(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:li,blending:As});s.uniforms.tEquirect.value=e;let r=new Xt(n,s),o=e.minFilter;return e.minFilter===mn&&(e.minFilter=Qe),new lr(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,n);t.setRenderTarget(s)}},Tl=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new lr(1,10,null),this._boxMesh=new Xt(new Be(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===Hn||t.mapping===rs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Tf(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=wf(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let n=this._boxMesh,s=this._cubeCamera;n.material=i,s.renderTarget=t,s.activeMipmapLevel=e;let r=t.width>>e;t.viewport.set(0,0,r,r),s.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Tf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function El(a,t,e){return new pa(a,{minFilter:mn,generateMipmaps:t,type:ki,colorSpace:bs,depthBuffer:e})}function gr(a,t,e){return new ti({name:a,uniforms:t,vertexShader:ne.cube_vert,fragmentShader:e,side:li,blending:As,depthTest:!1,depthWrite:!1})}function wf(a){return gr(a+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Tf(a){return gr(a+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var vg=256,Ef=256,yg=512,gh=class{constructor(t){this._cubeMapGenerator=new Tl(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let n=e*9-1,s=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,r=Math.min(Math.max(Ml(6/s),16),vg),o=Math.min(2*r,Ef),c=2/o,l=2/r,h=Math.max(Math.sqrt(Math.max(s*s-l*l/3-c*c/6,0)),.25*l);i!==null&&i.width!==r&&(i.dispose(),i=null),i===null&&(i=El(r,!1,!1),i.texture.minFilter=Qe);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=_g());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/o),f.sourceSize.value=o,f.radius.value=r>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,n=t.mapping===Hn||t.mapping===rs?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(Ml(n),Ef),yg);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=El(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function _g(){return gr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var _t={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new Dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Pn={basic:{uniforms:yi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:yi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new Ct(0)},envMapIntensity:{value:1}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:yi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:yi([_t.common,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.roughnessmap,_t.metalnessmap,_t.fog,_t.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:yi([_t.common,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.gradientmap,_t.fog,_t.lights,{emissive:{value:new Ct(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:yi([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:yi([_t.points,_t.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:yi([_t.common,_t.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:yi([_t.common,_t.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:yi([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:yi([_t.sprite,_t.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distance:{uniforms:yi([_t.common,_t.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distance_vert,fragmentShader:ne.distance_frag},shadow:{uniforms:yi([_t.lights,_t.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};Pn.physical={uniforms:yi([Pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Kt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};var Sl={r:0,b:0,g:0},bg=new le,Xf=new Kt;Xf.set(-1,0,0,0,1,0,0,0,1);function Mg(a,t,e,i,n,s){let r=new Ct(0),o=n===!0?0:1,c,l,h=null,u=0,f=null,d=new WeakMap,p=null;function x(w){let b=w.isScene===!0?w.background:null;if(b&&b.isTexture){let v=b.mapping;(v===Hn||v===rs||v===na||v===sa)&&w.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=g(w):b=t.get(b)}return b}function g(w){let b=w.background,v=d.get(w);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},d.set(w,v));let M=w.backgroundBlurriness;if(v.texture!==b||v.version!==b.pmremVersion||v.blurriness!==M){let E=b.image;if(!(E&&(b.isCubeTexture===!0?E.length===6&&E.includes(void 0)===!1:E.height>0)))return null;p===null&&(p=new gh(a)),v.renderTarget=p.fromTexture(b,M,v.renderTarget),v.texture!==b&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),b.addEventListener("dispose",v.onTextureDispose),v.texture=b),v.version=b.pmremVersion,v.blurriness=M}return v.renderTarget.texture}function m(w){let b=!1,v=x(w);v===null?_(r,o):v&&v.isColor&&(_(v,1),b=!0);let M=a.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,s):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(a.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),a.clear(a.autoClearColor,a.autoClearDepth,a.autoClearStencil))}function y(w,b){let v=x(b);v&&v.isCubeTexture?(l===void 0&&(l=new Xt(new Be(1,1,1),new ti({name:"BackgroundCubeMaterial",uniforms:Is(Pn.backgroundCube.uniforms),vertexShader:Pn.backgroundCube.vertexShader,fragmentShader:Pn.backgroundCube.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(M,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(bg.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Xf),l.material.toneMapped=ue.getTransfer(v.colorSpace)!==ve,(h!==v||u!==v.version||f!==a.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=a.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Xt(new oi(2,2),new ti({name:"BackgroundMaterial",uniforms:Is(Pn.background.uniforms),vertexShader:Pn.background.vertexShader,fragmentShader:Pn.background.fragmentShader,side:ss,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=ue.getTransfer(v.colorSpace)!==ve,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==a.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=a.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function _(w,b){w.getRGB(Sl,hh(a)),e.buffers.color.setClear(Sl.r,Sl.g,Sl.b,b,s)}function S(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return r},setClearColor:function(w,b=1){r.set(w),o=b,_(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,_(r,o)},render:m,addToRenderList:y,dispose:S}}function Sg(a,t){let e=a.getParameter(a.MAX_VERTEX_ATTRIBS),i={},n=f(null),s=n,r=!1;function o(P,L,C,I,N){let U=!1,F=u(P,I,C,L);s!==F&&(s=F,l(s.object)),U=d(P,I,C,N),U&&p(P,I,C,N),N!==null&&t.update(N,a.ELEMENT_ARRAY_BUFFER),(U||r)&&(r=!1,S(P,L,C,I),N!==null&&a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function c(){return a.createVertexArray()}function l(P){return a.bindVertexArray(P)}function h(P){return a.deleteVertexArray(P)}function u(P,L,C,I){let N=I.wireframe===!0,U=i[L.id];U===void 0&&(U={},i[L.id]=U);let F=P.isInstancedMesh===!0?P.id:0,k=U[F];k===void 0&&(k={},U[F]=k);let G=k[C.id];G===void 0&&(G={},k[C.id]=G);let X=G[N];return X===void 0&&(X=f(c()),G[N]=X),X}function f(P){let L=[],C=[],I=[];for(let N=0;N<e;N++)L[N]=0,C[N]=0,I[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:C,attributeDivisors:I,object:P,attributes:{},index:null}}function d(P,L,C,I){let N=s.attributes,U=L.attributes,F=0,k=C.getAttributes();for(let G in k)if(k[G].location>=0){let tt=N[G],rt=U[G];if(rt===void 0&&(G==="instanceMatrix"&&P.instanceMatrix&&(rt=P.instanceMatrix),G==="instanceColor"&&P.instanceColor&&(rt=P.instanceColor)),tt===void 0||tt.attribute!==rt||rt&&tt.data!==rt.data)return!0;F++}return s.attributesNum!==F||s.index!==I}function p(P,L,C,I){let N={},U=L.attributes,F=0,k=C.getAttributes();for(let G in k)if(k[G].location>=0){let tt=U[G];tt===void 0&&(G==="instanceMatrix"&&P.instanceMatrix&&(tt=P.instanceMatrix),G==="instanceColor"&&P.instanceColor&&(tt=P.instanceColor));let rt={};rt.attribute=tt,tt&&tt.data&&(rt.data=tt.data),N[G]=rt,F++}s.attributes=N,s.attributesNum=F,s.index=I}function x(){let P=s.newAttributes;for(let L=0,C=P.length;L<C;L++)P[L]=0}function g(P){m(P,0)}function m(P,L){let C=s.newAttributes,I=s.enabledAttributes,N=s.attributeDivisors;C[P]=1,I[P]===0&&(a.enableVertexAttribArray(P),I[P]=1),N[P]!==L&&(a.vertexAttribDivisor(P,L),N[P]=L)}function y(){let P=s.newAttributes,L=s.enabledAttributes;for(let C=0,I=L.length;C<I;C++)L[C]!==P[C]&&(a.disableVertexAttribArray(C),L[C]=0)}function _(P,L,C,I,N,U,F){F===!0?a.vertexAttribIPointer(P,L,C,N,U):a.vertexAttribPointer(P,L,C,I,N,U)}function S(P,L,C,I){x();let N=I.attributes,U=C.getAttributes(),F=L.defaultAttributeValues;for(let k in U){let G=U[k];if(G.location>=0){let X=N[k];if(X===void 0&&(k==="instanceMatrix"&&P.instanceMatrix&&(X=P.instanceMatrix),k==="instanceColor"&&P.instanceColor&&(X=P.instanceColor)),X!==void 0){let tt=X.normalized,rt=X.itemSize,St=t.get(X);if(St===void 0)continue;let K=St.buffer,mt=St.type,Mt=St.bytesPerElement,Ft=mt===a.INT||mt===a.UNSIGNED_INT||X.gpuType===Oo;if(X.isInterleavedBufferAttribute){let ot=X.data,Ht=ot.isInterleavedBuffer===!0?ot.stride:ot.itemSize,ke=X.offset;if(ot.isInstancedInterleavedBuffer||ot.isInstancedBufferAttribute){for(let kt=0;kt<G.locationSize;kt++)m(G.location+kt,ot.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let kt=0;kt<G.locationSize;kt++)g(G.location+kt);a.bindBuffer(a.ARRAY_BUFFER,K);for(let kt=0;kt<G.locationSize;kt++)_(G.location+kt,rt/G.locationSize,mt,tt,Ht*Mt,(ke+rt/G.locationSize*kt)*Mt,Ft)}else{if(X.isInstancedBufferAttribute){for(let ot=0;ot<G.locationSize;ot++)m(G.location+ot,X.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let ot=0;ot<G.locationSize;ot++)g(G.location+ot);a.bindBuffer(a.ARRAY_BUFFER,K);for(let ot=0;ot<G.locationSize;ot++)_(G.location+ot,rt/G.locationSize,mt,tt,rt*Mt,rt/G.locationSize*ot*Mt,Ft)}}else if(F!==void 0){let tt=F[k];if(tt!==void 0)switch(tt.length){case 2:a.vertexAttrib2fv(G.location,tt);break;case 3:a.vertexAttrib3fv(G.location,tt);break;case 4:a.vertexAttrib4fv(G.location,tt);break;default:a.vertexAttrib1fv(G.location,tt)}}}}y()}function w(){E();for(let P in i){let L=i[P];for(let C in L){let I=L[C];for(let N in I){let U=I[N];for(let F in U)h(U[F].object),delete U[F];delete I[N]}}delete i[P]}}function b(P){if(i[P.id]===void 0)return;let L=i[P.id];for(let C in L){let I=L[C];for(let N in I){let U=I[N];for(let F in U)h(U[F].object),delete U[F];delete I[N]}}delete i[P.id]}function v(P){for(let L in i){let C=i[L];for(let I in C){let N=C[I];if(N[P.id]===void 0)continue;let U=N[P.id];for(let F in U)h(U[F].object),delete U[F];delete N[P.id]}}}function M(P){for(let L in i){let C=i[L],I=P.isInstancedMesh===!0?P.id:0,N=C[I];if(N!==void 0){for(let U in N){let F=N[U];for(let k in F)h(F[k].object),delete F[k];delete N[U]}delete C[I],Object.keys(C).length===0&&delete i[L]}}}function E(){A(),r=!0,s!==n&&(s=n,l(s.object))}function A(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:E,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfObject:M,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function wg(a,t,e){let i;function n(c){i=c}function s(c,l){a.drawArrays(i,c,l),e.update(l,i,1)}function r(c,l,h){h!==0&&(a.drawArraysInstanced(i,c,l,h),e.update(l,i,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];e.update(f,i,1)}this.setMode=n,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function Tg(a,t,e,i){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");n=a.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(v){return!(v!==Ri&&i.convert(v)!==a.getParameter(a.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){let M=v===ki&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Ai&&v!==ci&&!M&&i.convert(v)!==a.getParameter(a.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.HIGH_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.MEDIUM_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Ot("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ot("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ot("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=a.getParameter(a.MAX_TEXTURE_IMAGE_UNITS),p=a.getParameter(a.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=a.getParameter(a.MAX_TEXTURE_SIZE),g=a.getParameter(a.MAX_CUBE_MAP_TEXTURE_SIZE),m=a.getParameter(a.MAX_VERTEX_ATTRIBS),y=a.getParameter(a.MAX_VERTEX_UNIFORM_VECTORS),_=a.getParameter(a.MAX_VARYING_VECTORS),S=a.getParameter(a.MAX_FRAGMENT_UNIFORM_VECTORS),w=a.getParameter(a.MAX_SAMPLES),b=a.getParameter(a.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:S,maxSamples:w,samples:b}}function Eg(a){let t=this,e=null,i=0,n=!1,s=!1,r=new zi,o=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=a.get(u);if(!n||p===null||p.length===0||s&&!g)s?h(null):l();else{let y=s?0:i,_=y*4,S=m.clippingState||null;c.value=S,S=h(p,f,_,d);for(let w=0;w!==_;++w)S[w]=e[w];m.clippingState=S,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=c.value,p!==!0||g===null){let m=d+x*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let _=0,S=d;_!==x;++_,S+=4)r.copy(u[_]).applyMatrix4(y,o),r.normal.toArray(g,S),g[S+3]=r.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Af=256,Ag=3,Rg=20,$f=256,Yf=16,Cg=3,Pg=new O,Ig=new Ct,mr=class a{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Tl(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,s={}){let{size:r=256,position:o=Pg}=s,c=this._renderer;this._setSize(r);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(Ig));let g=new lr(i,n,h);return g.position.copy(o),g.update(c,t),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Af,Ml(t))}_fromTexture(t,e){t.mapping===Hn||t.mapping===rs?this._setSize(t.image.length===0?Af:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=El(t,!1,!1),i=Math.log2(t)-Ag;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=El(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Lg(),this._integrationMaterial=Dg());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/Yf);for(let r=0;r<=i;r++){let o=a.lodToRoughness(r,i);if(r>i-Cg)s.roughness.value=o,this._cubeMapGenerator.render(t,r,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/($f*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=c,this._cubeMapGenerator.render(t,r,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Ng());let i=this._blurMaterial,n=i.uniforms,s=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,i),n.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,i)}};function Lg(){return gr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${$f}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Dg(){return gr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Yf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ng(){return gr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Rg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Fg(a){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?r(f):s(f)}function s(f){if(f&&f.isTexture){let d=f.mapping;if(d===na||d===sa)if(t.has(f)){let p=t.get(f).texture;return o(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new pa(p.height);return x.fromEquirectangularTexture(a,f),t.set(f,x),f.addEventListener("dispose",l),o(x.texture,f.mapping)}else return null}}return f}function r(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===na||d===sa,x=d===Hn||d===rs;if(p||x){let g=e.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return i===null&&(i=new mr(a)),g=p?i.fromEquirectangular(f,g):i.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,e.set(f,g),g.texture;if(g!==void 0)return g.texture;{let y=f.image;return p&&y&&y.height>0||x&&y&&c(y)?(i===null&&(i=new mr(a)),g=p?i.fromEquirectangular(f):i.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,e.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,d){return d===na?f.mapping=Hn:d===sa&&(f.mapping=rs),f}function c(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function l(f){let d=f.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function zg(a){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=a.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Zi("WebGLRenderer: "+i+" extension not supported."),n}}}function Ug(a,t,e,i){let n={},s=new WeakMap,r=new FinalizationRegistry(p=>delete n[p]);function o(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete n[p.id],r.unregister(p);let x=s.get(p);x&&(t.remove(x),s.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),r.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let g in x)t.update(x[g],a.ARRAY_BUFFER)}function u(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.count:g.count-1,_=g.count>=65535?ar:rr,S=new _(Math.ceil(y/3)*6,1),w=S.array;if(x!==null){let v=x.array;m=x.version;for(let M=0,E=0;M<y;M+=3){let A=v[M+0],P=v[M+1],L=v[M+2];w[E++]=A,w[E++]=P,w[E++]=P,w[E++]=L,w[E++]=L,w[E++]=A}}else{m=g.version;for(let v=0,M=0;v<y;v+=3){let E=v+0,A=v+1,P=v+2;w[M++]=E,w[M++]=A,w[M++]=A,w[M++]=P,w[M++]=P,w[M++]=E}}S.version=m;let b=s.get(p);b&&t.remove(b),s.set(p,S)}function f(p){let x=s.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&u(p)}else u(p);return s.get(p)}function d(){for(let p in n){let x=n[p].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function Bg(a,t,e){let i;function n(u){i=u}let s,r;function o(u){s=u.type,r=u.bytesPerElement}function c(u,f){a.drawElements(i,f,s,u*r),e.update(f,i,1)}function l(u,f,d){d!==0&&(a.drawElementsInstanced(i,f,s,u*r,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,u,0,d);let x=0;for(let g=0;g<d;g++)x+=f[g];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function kg(a){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(e.calls++,r){case a.TRIANGLES:e.triangles+=o*(s/3);break;case a.LINES:e.lines+=o*(s/2);break;case a.LINE_STRIP:e.lines+=o*(s-1);break;case a.LINE_LOOP:e.lines+=o*s;break;case a.POINTS:e.points+=o*s;break;default:Wt("WebGLInfo: Unknown draw mode:",r);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Og(a,t,e){let i=new WeakMap,n=new Qt;function s(r,o,c){let l=r.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let E=function(){v.dispose(),i.delete(o),o.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],_=0;d===!0&&(_=1),p===!0&&(_=2),x===!0&&(_=3);let S=o.attributes.position.count*_,w=1;S>t.maxTextureSize&&(w=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);let b=new Float32Array(S*w*4*u),v=new Ur(b,S,w,u);v.type=ci,v.needsUpdate=!0;let M=_*4;for(let A=0;A<u;A++){let P=g[A],L=m[A],C=y[A],I=S*w*4*A;for(let N=0;N<P.count;N++){let U=N*M;d===!0&&(n.fromBufferAttribute(P,N),b[I+U+0]=n.x,b[I+U+1]=n.y,b[I+U+2]=n.z,b[I+U+3]=0),p===!0&&(n.fromBufferAttribute(L,N),b[I+U+4]=n.x,b[I+U+5]=n.y,b[I+U+6]=n.z,b[I+U+7]=0),x===!0&&(n.fromBufferAttribute(C,N),b[I+U+8]=n.x,b[I+U+9]=n.y,b[I+U+10]=n.z,b[I+U+11]=C.itemSize===4?n.w:1)}}f={count:u,texture:v,size:new Dt(S,w)},i.set(o,f),o.addEventListener("dispose",E)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(a,"morphTexture",r.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let p=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(a,"morphTargetBaseInfluence",p),c.getUniforms().setValue(a,"morphTargetInfluences",l)}c.getUniforms().setValue(a,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(a,"morphTargetsTextureSize",f.size)}return{update:s}}function Hg(a,t,e,i,n){let s=new WeakMap;function r(l){let h=n.render.frame,u=l.geometry,f=t.get(l,u);if(s.get(f)!==h&&(t.update(f),s.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),s.get(l)!==h&&(e.update(l.instanceMatrix,a.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,a.ARRAY_BUFFER),s.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return f}function o(){s=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:o}}var Gg={[Gc]:"LINEAR_TONE_MAPPING",[Vc]:"REINHARD_TONE_MAPPING",[Wc]:"CINEON_TONE_MAPPING",[qc]:"ACES_FILMIC_TONE_MAPPING",[$c]:"AGX_TONE_MAPPING",[Yc]:"NEUTRAL_TONE_MAPPING",[Xc]:"CUSTOM_TONE_MAPPING"};function Vg(a,t,e,i,n,s){let r=new Mi(t,e,{type:a,depthBuffer:n,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new Te;h.setAttribute("position",new _e([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new _e([0,2,0,0,2,0],2));let u=new So({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Xt(h,u),d=new ws(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,_=[],S=!1,w=performance.now();this.setSize=function(b,v){r.setSize(b,v),o!==null&&o.setSize(b,v),c!==null&&c.setSize(b,v);for(let M=0;M<_.length;M++){let E=_[M];E.setSize&&E.setSize(b,v)}},this.setEffects=function(b){_=b,S=_.length>0&&_[0].isRenderPass===!0;let v=r.width,M=r.height;_.length>0&&o===null&&(o=new Mi(v,M,{type:ki,depthBuffer:!1,stencilBuffer:!1}),c=new Mi(v,M,{type:ki,depthBuffer:!1,stencilBuffer:!1}));let E=n===!0&&_.some(A=>A.needsDepthTexture===!0);E!==(r.depthTexture!==null)&&(E===!0&&l===null&&(l=new pn(v,M),s===!0&&(l.format=Rn,l.type=Ps)),r.dispose(),r.depthTexture=E?l:null,r.resolveDepthBuffer=E,r.storeMultisampledDepthBuffer=E);for(let A=0;A<_.length;A++){let P=_[A];P.setSize&&P.setSize(v,M),E&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(b,v){if(g||b.toneMapping===ji&&_.length===0)return!1;if(y=v,v!==null){let M=v.width,E=v.height;(r.width!==M||r.height!==E)&&this.setSize(M,E)}return S===!1&&b.setRenderTarget(r),m=b.toneMapping,b.toneMapping=ji,!0},this.hasRenderPass=function(){return S},this.end=function(b){b.toneMapping=m,g=!0;let v=performance.now(),M=(v-w)/1e3;w=v;let E=r,A=o;for(let P=0;P<_.length;P++){let L=_[P];L.enabled!==!1&&(L.render(b,A,E,M),L.needsSwap!==!1&&(E=A,A=A===o?c:o))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,u.defines={},ue.getTransfer(p)===ve&&(u.defines.SRGB_TRANSFER="");let P=Gg[x];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=E.texture,b.setRenderTarget(y),b.render(f,d),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Kf=new ai,Zf=new pn(1,1),Jf=new qr(1),jf=new Ur,Qf=new yo,td=new Vr,Rf=[],Cf=[],Pf=new Float32Array(16),If=new Float32Array(9),Lf=new Float32Array(4);function xr(a,t,e){let i=a[0];if(i<=0||i>0)return a;let n=t*e,s=Rf[n];if(s===void 0&&(s=new Float32Array(n),Rf[n]=s),t!==0){i.toArray(s,0);for(let r=1,o=0;r!==t;++r)o+=e,a[r].toArray(s,o)}return s}function Ke(a,t){if(a.length!==t.length)return!1;for(let e=0,i=a.length;e<i;e++)if(a[e]!==t[e])return!1;return!0}function Ze(a,t){for(let e=0,i=t.length;e<i;e++)a[e]=t[e]}function Rl(a,t){let e=Cf[t];e===void 0&&(e=new Int32Array(t),Cf[t]=e);for(let i=0;i!==t;++i)e[i]=a.allocateTextureUnit();return e}function Wg(a,t){let e=this.cache;e[0]!==t&&(a.uniform1f(this.addr,t),e[0]=t)}function qg(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;a.uniform2fv(this.addr,t),Ze(e,t)}}function Xg(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(a.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ke(e,t))return;a.uniform3fv(this.addr,t),Ze(e,t)}}function $g(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;a.uniform4fv(this.addr,t),Ze(e,t)}}function Yg(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;a.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if(Ke(e,i))return;Lf.set(i),a.uniformMatrix2fv(this.addr,!1,Lf),Ze(e,i)}}function Kg(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;a.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if(Ke(e,i))return;If.set(i),a.uniformMatrix3fv(this.addr,!1,If),Ze(e,i)}}function Zg(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ke(e,t))return;a.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if(Ke(e,i))return;Pf.set(i),a.uniformMatrix4fv(this.addr,!1,Pf),Ze(e,i)}}function Jg(a,t){let e=this.cache;t=Number(t),e[0]!==t&&(a.uniform1i(this.addr,t),e[0]=t)}function jg(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;a.uniform2iv(this.addr,t),Ze(e,t)}}function Qg(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;a.uniform3iv(this.addr,t),Ze(e,t)}}function tx(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;a.uniform4iv(this.addr,t),Ze(e,t)}}function ex(a,t){let e=this.cache;e[0]!==t&&(a.uniform1ui(this.addr,t),e[0]=t)}function ix(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;a.uniform2uiv(this.addr,t),Ze(e,t)}}function nx(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;a.uniform3uiv(this.addr,t),Ze(e,t)}}function sx(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;a.uniform4uiv(this.addr,t),Ze(e,t)}}function Cl(a){return a.version===0&&(a.compareFunction=ah,a.needsUpdate=!0),a}function rx(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n);let s;this.type===a.SAMPLER_2D_SHADOW?s=Cl(Zf):s=Kf,e.setTexture2D(t||s,n)}function ax(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Qf,n)}function ox(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n);let s;this.type===a.SAMPLER_CUBE_SHADOW?s=Cl(Jf):s=td,e.setTextureCube(t||s,n)}function lx(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||jf,n)}function cx(a){switch(a){case 5126:return Wg;case 35664:return qg;case 35665:return Xg;case 35666:return $g;case 35674:return Yg;case 35675:return Kg;case 35676:return Zg;case 5124:case 35670:return Jg;case 35667:case 35671:return jg;case 35668:case 35672:return Qg;case 35669:case 35673:return tx;case 5125:return ex;case 36294:return ix;case 36295:return nx;case 36296:return sx;case 35678:case 36198:case 36298:case 36306:case 35682:return rx;case 35679:case 36299:case 36307:return ax;case 35680:case 36300:case 36308:case 36293:return ox;case 36289:case 36303:case 36311:case 36292:return lx}}function hx(a,t){a.uniform1fv(this.addr,t)}function ux(a,t){let e=xr(t,this.size,2);a.uniform2fv(this.addr,e)}function fx(a,t){let e=xr(t,this.size,3);a.uniform3fv(this.addr,e)}function dx(a,t){let e=xr(t,this.size,4);a.uniform4fv(this.addr,e)}function px(a,t){let e=xr(t,this.size,4);a.uniformMatrix2fv(this.addr,!1,e)}function mx(a,t){let e=xr(t,this.size,9);a.uniformMatrix3fv(this.addr,!1,e)}function gx(a,t){let e=xr(t,this.size,16);a.uniformMatrix4fv(this.addr,!1,e)}function xx(a,t){a.uniform1iv(this.addr,t)}function vx(a,t){a.uniform2iv(this.addr,t)}function yx(a,t){a.uniform3iv(this.addr,t)}function _x(a,t){a.uniform4iv(this.addr,t)}function bx(a,t){a.uniform1uiv(this.addr,t)}function Mx(a,t){a.uniform2uiv(this.addr,t)}function Sx(a,t){a.uniform3uiv(this.addr,t)}function wx(a,t){a.uniform4uiv(this.addr,t)}function Tx(a,t,e){let i=this.cache,n=t.length,s=Rl(e,n);Ke(i,s)||(a.uniform1iv(this.addr,s),Ze(i,s));let r;this.type===a.SAMPLER_2D_SHADOW?r=Cl(Zf):r=Kf;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||r,s[o])}function Ex(a,t,e){let i=this.cache,n=t.length,s=Rl(e,n);Ke(i,s)||(a.uniform1iv(this.addr,s),Ze(i,s));for(let r=0;r!==n;++r)e.setTexture3D(t[r]||Qf,s[r])}function Ax(a,t,e){let i=this.cache,n=t.length,s=Rl(e,n);Ke(i,s)||(a.uniform1iv(this.addr,s),Ze(i,s));let r;this.type===a.SAMPLER_CUBE_SHADOW?r=Cl(Jf):r=td;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||r,s[o])}function Rx(a,t,e){let i=this.cache,n=t.length,s=Rl(e,n);Ke(i,s)||(a.uniform1iv(this.addr,s),Ze(i,s));for(let r=0;r!==n;++r)e.setTexture2DArray(t[r]||jf,s[r])}function Cx(a){switch(a){case 5126:return hx;case 35664:return ux;case 35665:return fx;case 35666:return dx;case 35674:return px;case 35675:return mx;case 35676:return gx;case 5124:case 35670:return xx;case 35667:case 35671:return vx;case 35668:case 35672:return yx;case 35669:case 35673:return _x;case 5125:return bx;case 36294:return Mx;case 36295:return Sx;case 36296:return wx;case 35678:case 36198:case 36298:case 36306:case 35682:return Tx;case 35679:case 36299:case 36307:return Ex;case 35680:case 36300:case 36308:case 36293:return Ax;case 36289:case 36303:case 36311:case 36292:return Rx}}var xh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=cx(e.type)}},vh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Cx(e.type)}},yh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let s=0,r=n.length;s!==r;++s){let o=n[s];o.setValue(t,e[o.id],i)}}},ph=/(\w+)(\])?(\[|\.)?/g;function Df(a,t){a.seq.push(t),a.map[t.id]=t}function Px(a,t,e){let i=a.name,n=i.length;for(ph.lastIndex=0;;){let s=ph.exec(i),r=ph.lastIndex,o=s[1],c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&r+2===n){Df(e,l===void 0?new xh(o,a,t):new vh(o,a,t));break}else{let u=e.map[o];u===void 0&&(u=new yh(o),Df(e,u)),e=u}}}var pr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let o=t.getActiveUniform(e,r),c=t.getUniformLocation(e,o.name);Px(o,c,this)}let n=[],s=[];for(let r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(r):s.push(r);n.length>0&&(this.seq=n.concat(s))}setValue(t,e,i,n){let s=this.map[e];s!==void 0&&s.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let s=0,r=e.length;s!==r;++s){let o=e[s],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.id in e&&i.push(r)}return i}};function Nf(a,t,e){let i=a.createShader(t);return a.shaderSource(i,e),a.compileShader(i),i}var Ix=37297,Lx=0;function Dx(a,t){let e=a.split(`
`),i=[],n=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let r=n;r<s;r++){let o=r+1;i.push(`${o===t?">":" "} ${o}: ${e[r]}`)}return i.join(`
`)}var Ff=new Kt;function Nx(a){ue._getMatrix(Ff,ue.workingColorSpace,a);let t=`mat3( ${Ff.elements.map(e=>e.toFixed(4))} )`;switch(ue.getTransfer(a)){case Fr:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Ot("WebGLProgram: Unsupported color space: ",a),[t,"LinearTransferOETF"]}}function zf(a,t,e){let i=a.getShaderParameter(t,a.COMPILE_STATUS),s=(a.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Dx(a.getShaderSource(t),o)}else return s}function Fx(a,t){let e=Nx(t);return[`vec4 ${a}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var zx={[Gc]:"Linear",[Vc]:"Reinhard",[Wc]:"Cineon",[qc]:"ACESFilmic",[$c]:"AgX",[Yc]:"Neutral",[Xc]:"Custom"};function Ux(a,t){let e=zx[t];return e===void 0?(Ot("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+a+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+a+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var wl=new O;function Bx(){ue.getLuminanceCoefficients(wl);let a=wl.x.toFixed(4),t=wl.y.toFixed(4),e=wl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${a}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function kx(a){return[a.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",a.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(da).join(`
`)}function Ox(a){let t=[];for(let e in a){let i=a[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Hx(a,t){let e={},i=a.getProgramParameter(t,a.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let s=a.getActiveAttrib(t,n),r=s.name,o=1;s.type===a.FLOAT_MAT2&&(o=2),s.type===a.FLOAT_MAT3&&(o=3),s.type===a.FLOAT_MAT4&&(o=4),e[r]={type:s.type,location:a.getAttribLocation(t,r),locationSize:o}}return e}function da(a){return a!==""}function Uf(a,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return a.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Bf(a,t){return a.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Gx=/^[ \t]*#include +<([\w\d./]+)>/gm;function _h(a){return a.replace(Gx,Vx)}function Vx(a,t){let e=ne[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return _h(e)}var Wx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function kf(a){return a.replace(Wx,qx)}function qx(a,t,e,i){let n="";for(let s=parseInt(t);s<parseInt(e);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function Of(a){let t=`precision ${a.precision} float;
	precision ${a.precision} int;
	precision ${a.precision} sampler2D;
	precision ${a.precision} samplerCube;
	precision ${a.precision} sampler3D;
	precision ${a.precision} sampler2DArray;
	precision ${a.precision} sampler2DShadow;
	precision ${a.precision} samplerCubeShadow;
	precision ${a.precision} sampler2DArrayShadow;
	precision ${a.precision} isampler2D;
	precision ${a.precision} isampler3D;
	precision ${a.precision} isamplerCube;
	precision ${a.precision} isampler2DArray;
	precision ${a.precision} usampler2D;
	precision ${a.precision} usampler3D;
	precision ${a.precision} usamplerCube;
	precision ${a.precision} usampler2DArray;
	`;return a.precision==="highp"?t+=`
#define HIGH_PRECISION`:a.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:a.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Xx={[Es]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function $x(a){return Xx[a.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Yx={[rs]:"ENVMAP_MODE_REFRACTION"};function Kx(a){return a.envMap===!1?"ENVMAP_MODE_REFLECTION":Yx[a.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Zx={[Bo]:"ENVMAP_BLENDING_MULTIPLY",[nf]:"ENVMAP_BLENDING_MIX",[sf]:"ENVMAP_BLENDING_ADD"};function Jx(a){return a.envMap===!1?"ENVMAP_BLENDING_NONE":Zx[a.combine]||"ENVMAP_BLENDING_NONE"}function jx(a,t,e,i){let n=a.getContext(),s=e.defines,r=e.vertexShader,o=e.fragmentShader,c=$x(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Kx(e),u=Jx(e),f=kx(e),d=Ox(s),p=n.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(da).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(da).join(`
`),g.length>0&&(g+=`
`)):(x=[Of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(da).join(`
`),g=[Of(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ji?"#define TONE_MAPPING":"",e.toneMapping!==ji?ne.tonemapping_pars_fragment:"",e.toneMapping!==ji?Ux("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ne.colorspace_pars_fragment,Fx("linearToOutputTexel",e.outputColorSpace),Bx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(da).join(`
`)),r=_h(r),r=Uf(r,e),r=Bf(r,e),o=_h(o),o=Uf(o,e),o=Bf(o,e),r=kf(r),o=kf(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===oh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===oh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+r,_=m+g+o,S=Nf(n,n.VERTEX_SHADER,y),w=Nf(n,n.FRAGMENT_SHADER,_);n.attachShader(p,S),n.attachShader(p,w),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function b(A){if(a.debug.checkShaderErrors){let P=n.getProgramInfoLog(p)||"",L=n.getShaderInfoLog(S)||"",C=n.getShaderInfoLog(w)||"",I=P.trim(),N=L.trim(),U=C.trim(),F=!0,k=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(F=!1,typeof a.debug.onShaderError=="function")a.debug.onShaderError(n,p,S,w);else{let G=zf(n,S,"vertex"),X=zf(n,w,"fragment");Wt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+I+`
`+G+`
`+X)}else I!==""?Ot("WebGLProgram: Program Info Log:",I):(N===""||U==="")&&(k=!1);k&&(A.diagnostics={runnable:F,programLog:I,vertexShader:{log:N,prefix:x},fragmentShader:{log:U,prefix:g}})}n.deleteShader(S),n.deleteShader(w),v=new pr(n,p),M=Hx(n,p)}let v;this.getUniforms=function(){return v===void 0&&b(this),v};let M;this.getAttributes=function(){return M===void 0&&b(this),M};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=n.getProgramParameter(p,Ix)),E},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Lx++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=S,this.fragmentShader=w,this}var Qx=0,bh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Mh(t),e.set(t,i)),i}},Mh=class{constructor(t){this.id=Qx++,this.code=t,this.usedTimes=0}};function t1(a){return a===as||a===ca||a===ha}function e1(a,t,e,i,n,s){let r=new Br,o=new bh,c=new Set,l=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,M,E,A,P,L){let C=A.fog,I=P.geometry,N=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?A.environment:null,U=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,F=t.get(v.envMap||N,U),k=f[v.type],G=i.precision;v.precision!==null&&(G=i.getMaxPrecision(v.precision),G!==v.precision&&Ot("WebGLProgram.getParameters:",v.precision,"not supported, using",G,"instead."));let X=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,tt=X!==void 0?X.length:0,rt=0;I.morphAttributes.position!==void 0&&(rt=1),I.morphAttributes.normal!==void 0&&(rt=2),I.morphAttributes.color!==void 0&&(rt=3);let St,K,mt,Mt;if(k){let vt=Pn[k];St=vt.vertexShader,K=vt.fragmentShader}else{St=v.vertexShader,K=v.fragmentShader;let vt=o.getVertexShaderStage(v),re=o.getFragmentShaderStage(v);o.update(v,vt,re),mt=vt.id,Mt=re.id}let Ft=a.getRenderTarget(),ot=a.state.buffers.depth.getReversed(),Ht=P.isInstancedMesh===!0,ke=P.isBatchedMesh===!0,kt=!!v.map,ge=!!v.matcap,ie=!!F,Jt=ie&&F.isPMREMTexture===!0,ze=!!v.aoMap,Pe=!!v.lightMap,_i=!!v.bumpMap&&v.wireframe===!1,xe=!!v.normalMap,rn=!!v.displacementMap,ni=!!v.emissiveMap,Di=!!v.metalnessMap,Wi=!!v.roughnessMap,qi=v.anisotropy>0,H=v.clearcoat>0,Xi=v.diffuseRoughness>0,Ie=v.dispersion>0,Le=v.retroreflectivity>0,ht=v.iridescence>0,$e=v.sheen>0,Gt=v.transmission>0,jt=qi&&!!v.anisotropyMap,D=H&&!!v.clearcoatMap,T=H&&!!v.clearcoatNormalMap,V=H&&!!v.clearcoatRoughnessMap,et=Xi&&!!v.diffuseRoughnessMap,Q=ht&&!!v.iridescenceMap,lt=ht&&!!v.iridescenceThicknessMap,ut=$e&&!!v.sheenColorMap,J=$e&&!!v.sheenRoughnessMap,j=!!v.specularMap,ct=!!v.specularColorMap,wt=!!v.specularIntensityMap,z=Gt&&!!v.transmissionMap,Z=Gt&&!!v.thicknessMap,it=!!v.gradientMap,at=!!v.alphaMap,gt=v.alphaTest>0,xt=!!v.alphaHash,Vt=!!v.extensions,nt=ji;v.toneMapped&&(Ft===null||Ft.isXRRenderTarget===!0)&&(nt=a.toneMapping);let se=Jt?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,Nt={shaderID:k,shaderType:v.type,shaderName:v.name,vertexShader:St,fragmentShader:K,defines:v.defines,customVertexShaderID:mt,customFragmentShaderID:Mt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:G,batching:ke,batchingColor:ke&&P._colorsTexture!==null,instancing:Ht,instancingColor:Ht&&P.instanceColor!==null,instancingMorph:Ht&&P.morphTexture!==null,outputColorSpace:Ft===null?a.outputColorSpace:Ft.isXRRenderTarget===!0?Ft.texture.colorSpace:ue.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:kt,matcap:ge,envMap:ie,envMapMode:ie&&F.mapping,envMapPMREM:Jt,envMapMaxLod:Jt?se.length-1:null,envMapSize:Jt?se[0].width:null,aoMap:ze,lightMap:Pe,bumpMap:_i,normalMap:xe,displacementMap:rn,emissiveMap:ni,normalMapObjectSpace:xe&&v.normalMapType===lf,normalMapTangentSpace:xe&&v.normalMapType===ua,packedNormalMap:xe&&v.normalMapType===ua&&t1(v.normalMap.format),metalnessMap:Di,roughnessMap:Wi,anisotropy:qi,anisotropyMap:jt,clearcoat:H,clearcoatMap:D,clearcoatNormalMap:T,clearcoatRoughnessMap:V,diffuseRoughness:Xi,diffuseRoughnessMap:et,dispersion:Ie,retroreflection:Le,iridescence:ht,iridescenceMap:Q,iridescenceThicknessMap:lt,sheen:$e,sheenColorMap:ut,sheenRoughnessMap:J,specularMap:j,specularColorMap:ct,specularIntensityMap:wt,transmission:Gt,transmissionMap:z,thicknessMap:Z,gradientMap:it,opaque:v.transparent===!1&&v.blending===hr&&v.alphaToCoverage===!1,alphaMap:at,alphaTest:gt,alphaHash:xt,combine:v.combine,mapUv:kt&&d(v.map.channel),aoMapUv:ze&&d(v.aoMap.channel),lightMapUv:Pe&&d(v.lightMap.channel),bumpMapUv:_i&&d(v.bumpMap.channel),normalMapUv:xe&&d(v.normalMap.channel),displacementMapUv:rn&&d(v.displacementMap.channel),emissiveMapUv:ni&&d(v.emissiveMap.channel),metalnessMapUv:Di&&d(v.metalnessMap.channel),roughnessMapUv:Wi&&d(v.roughnessMap.channel),anisotropyMapUv:jt&&d(v.anisotropyMap.channel),clearcoatMapUv:D&&d(v.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&d(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&d(v.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&d(v.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&d(v.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&d(v.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(v.sheenRoughnessMap.channel),specularMapUv:j&&d(v.specularMap.channel),specularColorMapUv:ct&&d(v.specularColorMap.channel),specularIntensityMapUv:wt&&d(v.specularIntensityMap.channel),transmissionMapUv:z&&d(v.transmissionMap.channel),thicknessMapUv:Z&&d(v.thicknessMap.channel),alphaMapUv:at&&d(v.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(xe||qi),vertexNormals:!!I.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!I.attributes.uv&&(kt||at),fog:!!C,useFog:v.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||I.attributes.normal===void 0&&xe===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ot,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:rt,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(vt=>vt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:v.dithering,shadowMapEnabled:a.shadowMap.enabled&&E.length>0,shadowMapType:a.shadowMap.type,toneMapping:nt,decodeVideoTexture:kt&&v.map.isVideoTexture===!0&&ue.getTransfer(v.map.colorSpace)===ve,decodeVideoTextureEmissive:ni&&v.emissiveMap.isVideoTexture===!0&&ue.getTransfer(v.emissiveMap.colorSpace)===ve,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===He,flipSided:v.side===li,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Vt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&v.extensions.multiDraw===!0||ke)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function x(v){let M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(let E in v.defines)M.push(E),M.push(v.defines[E]);return v.isRawShaderMaterial===!1&&(g(M,v),m(M,v)),M.push(v.customProgramCacheKey),M.join()}function g(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapPMREM),v.push(M.envMapMaxLod),v.push(M.envMapSize),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.diffuseRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.numSunLights),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numSunLightShadows),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbeGrids),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function m(v,M){r.disableAll(),M.instancing&&r.enable(0),M.instancingColor&&r.enable(1),M.instancingMorph&&r.enable(2),M.matcap&&r.enable(3),M.envMap&&r.enable(4),M.normalMapObjectSpace&&r.enable(5),M.normalMapTangentSpace&&r.enable(6),M.clearcoat&&r.enable(7),M.iridescence&&r.enable(8),M.alphaTest&&r.enable(9),M.vertexColors&&r.enable(10),M.vertexAlphas&&r.enable(11),M.vertexUv1s&&r.enable(12),M.vertexUv2s&&r.enable(13),M.vertexUv3s&&r.enable(14),M.vertexTangents&&r.enable(15),M.anisotropy&&r.enable(16),M.alphaHash&&r.enable(17),M.batching&&r.enable(18),M.dispersion&&r.enable(19),M.retroreflection&&r.enable(24),M.diffuseRoughness&&r.enable(25),M.batchingColor&&r.enable(20),M.gradientMap&&r.enable(21),M.packedNormalMap&&r.enable(22),M.vertexNormals&&r.enable(23),v.push(r.mask),r.disableAll(),M.fog&&r.enable(0),M.useFog&&r.enable(1),M.flatShading&&r.enable(2),M.logarithmicDepthBuffer&&r.enable(3),M.reversedDepthBuffer&&r.enable(4),M.skinning&&r.enable(5),M.morphTargets&&r.enable(6),M.morphNormals&&r.enable(7),M.morphColors&&r.enable(8),M.premultipliedAlpha&&r.enable(9),M.shadowMapEnabled&&r.enable(10),M.doubleSided&&r.enable(11),M.flipSided&&r.enable(12),M.useDepthPacking&&r.enable(13),M.dithering&&r.enable(14),M.transmission&&r.enable(15),M.sheen&&r.enable(16),M.opaque&&r.enable(17),M.pointsUvs&&r.enable(18),M.decodeVideoTexture&&r.enable(19),M.decodeVideoTextureEmissive&&r.enable(20),M.alphaToCoverage&&r.enable(21),M.numLightProbeGrids>0&&r.enable(22),M.hasPositionAttribute&&r.enable(23),v.push(r.mask)}function y(v){let M=f[v.type],E;if(M){let A=Pn[M];E=bf.clone(A.uniforms)}else E=v.uniforms;return E}function _(v,M){let E=h.get(M);return E!==void 0?++E.usedTimes:(E=new jx(a,M,v,n),l.push(E),h.set(M,E)),E}function S(v){if(--v.usedTimes===0){let M=l.indexOf(v);l[M]=l[l.length-1],l.pop(),h.delete(v.cacheKey),v.destroy()}}function w(v){o.remove(v)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:_,releaseProgram:S,releaseShaderCache:w,programs:l,dispose:b}}function i1(){let a=new WeakMap;function t(r){return a.has(r)}function e(r){let o=a.get(r);return o===void 0&&(o={},a.set(r,o)),o}function i(r){a.delete(r)}function n(r,o,c){a.get(r)[o]=c}function s(){a=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:s}}function n1(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.material.id!==t.material.id?a.material.id-t.material.id:a.materialVariant!==t.materialVariant?a.materialVariant-t.materialVariant:a.z!==t.z?a.z-t.z:a.id-t.id}function Hf(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.z!==t.z?t.z-a.z:a.id-t.id}function Gf(){let a=[],t=0,e=[],i=[],n=[];function s(){t=0,e.length=0,i.length=0,n.length=0}function r(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,x,g,m){let y=a[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:r(f),groupOrder:x,renderOrder:f.renderOrder,z:g,group:m},a[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=r(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=g,y.group=m),t++,y}function c(f,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let _=o(f,d,p,x,g,m);p.transmission>0?i.push(_):p.transparent===!0?n.push(_):e.push(_)}function l(f,d,p,x,g,m){let y=o(f,d,p,x,g,m);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||n1),i.length>1&&i.sort(d||Hf),n.length>1&&n.sort(d||Hf)}function u(){for(let f=t,d=a.length;f<d;f++){let p=a[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:s,push:c,unshift:l,finish:u,sort:h}}function s1(){let a=new WeakMap;function t(i,n){let s=a.get(i),r;return s===void 0?(r=new Gf,a.set(i,[r])):n>=s.length?(r=new Gf,s.push(r)):r=s[n],r}function e(){a=new WeakMap}return{get:t,dispose:e}}function r1(){let a={};return{get:function(t){if(a[t.id]!==void 0)return a[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new O,color:new Ct};break;case"SpotLight":e={position:new O,direction:new O,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":e={color:new Ct,position:new O,halfWidth:new O,halfHeight:new O};break}return a[t.id]=e,e}}}function a1(){let a={};return{get:function(t){if(a[t.id]!==void 0)return a[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Dt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Dt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return a[t.id]=e,e}}}var o1=0;function l1(a,t){return(t.castShadow?2:0)-(a.castShadow?2:0)+(t.map?1:0)-(a.map?1:0)}function c1(a){let t=new r1,e=a1(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new O,s=new le,r=new le;function o(l){let h=0,u=0,f=0,d=0,p=0,x=0,g=0,m=0,y=0,_=0,S=0,w=0,b=0,v=0,M=0,E=0;l.sort(l1);for(let P=0,L=l.length;P<L;P++){let C=l[P],I=C.color,N=C.intensity,U=C.distance,F=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===as?F=C.shadow.map.texture:F=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=I.r*N,u+=I.g*N,f+=I.b*N;else if(C.isSunLight){let k=t.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let G=C.shadow,X=e.get(C);X.shadowIntensity=G.intensity,X.shadowBias=G.bias,X.shadowNormalBias=G.normalBias,X.shadowRadius=G.radius,X.shadowMapSize.copy(G.mapSize).multiply(G.getFrameExtents()),i.sunShadow[p]=X,i.sunShadowMap[p]=F;let tt=G.getViewportCount();for(let rt=0;rt<tt;rt++)i.sunShadowMatrix[x+rt]=G.getMatrix(rt),i.sunShadowCascade[x+rt]=G._cascadeData[rt];x+=tt,p++}i.sun[d]=k,d++}else if(C.isDirectionalLight){let k=t.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let G=C.shadow,X=e.get(C);X.shadowIntensity=G.intensity,X.shadowBias=G.bias,X.shadowNormalBias=G.normalBias,X.shadowRadius=G.radius,X.shadowMapSize=G.mapSize,i.directionalShadow[g]=X,i.directionalShadowMap[g]=F,i.directionalShadowMatrix[g]=C.shadow.matrix,w++}i.directional[g]=k,g++}else if(C.isSpotLight){let k=t.get(C);k.position.setFromMatrixPosition(C.matrixWorld),k.color.copy(I).multiplyScalar(N),k.distance=U,k.coneCos=Math.cos(C.angle),k.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),k.decay=C.decay,i.spot[y]=k;let G=C.shadow;if(C.map&&(i.spotLightMap[M]=C.map,M++,G.updateMatrices(C),C.castShadow&&E++),i.spotLightMatrix[y]=G.matrix,C.castShadow){let X=e.get(C);X.shadowIntensity=G.intensity,X.shadowBias=G.bias,X.shadowNormalBias=G.normalBias,X.shadowRadius=G.radius,X.shadowMapSize=G.mapSize,i.spotShadow[y]=X,i.spotShadowMap[y]=F,v++}y++}else if(C.isRectAreaLight){let k=t.get(C);k.color.copy(I).multiplyScalar(N),k.halfWidth.set(C.width*.5,0,0),k.halfHeight.set(0,C.height*.5,0),i.rectArea[_]=k,_++}else if(C.isPointLight){let k=t.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity),k.distance=C.distance,k.decay=C.decay,C.castShadow){let G=C.shadow,X=e.get(C);X.shadowIntensity=G.intensity,X.shadowBias=G.bias,X.shadowNormalBias=G.normalBias,X.shadowRadius=G.radius,X.shadowMapSize=G.mapSize,X.shadowCameraNear=G.camera.near,X.shadowCameraFar=G.camera.far,i.pointShadow[m]=X,i.pointShadowMap[m]=F,i.pointShadowMatrix[m]=C.shadow.matrix,b++}i.point[m]=k,m++}else if(C.isHemisphereLight){let k=t.get(C);k.skyColor.copy(C.color).multiplyScalar(N),k.groundColor.copy(C.groundColor).multiplyScalar(N),i.hemi[S]=k,S++}}_>0&&(a.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=_t.LTC_FLOAT_1,i.rectAreaLTC2=_t.LTC_FLOAT_2):(i.rectAreaLTC1=_t.LTC_HALF_1,i.rectAreaLTC2=_t.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let A=i.hash;(A.sunLength!==d||A.directionalLength!==g||A.pointLength!==m||A.spotLength!==y||A.rectAreaLength!==_||A.hemiLength!==S||A.numSunShadows!==p||A.numDirectionalShadows!==w||A.numPointShadows!==b||A.numSpotShadows!==v||A.numSpotMaps!==M)&&(i.sun.length=d,i.directional.length=g,i.spot.length=y,i.rectArea.length=_,i.point.length=m,i.hemi.length=S,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=v,i.spotShadowMap.length=v,i.spotLightMatrix.length=v+M-E,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=E,A.sunLength=d,A.directionalLength=g,A.pointLength=m,A.spotLength=y,A.rectAreaLength=_,A.hemiLength=S,A.numSunShadows=p,A.numDirectionalShadows=w,A.numPointShadows=b,A.numSpotShadows=v,A.numSpotMaps=M,i.version=o1++)}function c(l,h){let u=0,f=0,d=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let y=0,_=l.length;y<_;y++){let S=l[y];if(S.isSunLight){let w=i.sun[u];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(m),u++}else if(S.isDirectionalLight){let w=i.directional[f];w.direction.setFromMatrixPosition(S.matrixWorld),n.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(m),f++}else if(S.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(S.matrixWorld),n.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(m),p++}else if(S.isRectAreaLight){let w=i.rectArea[x];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),r.identity(),s.copy(S.matrixWorld),s.premultiply(m),r.extractRotation(s),w.halfWidth.set(S.width*.5,0,0),w.halfHeight.set(0,S.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),x++}else if(S.isPointLight){let w=i.point[d];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),d++}else if(S.isHemisphereLight){let w=i.hemi[g];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:i}}function Vf(a){let t=new c1(a),e=[],i=[],n=[];function s(u){h.camera=u,e.length=0,i.length=0,n.length=0}function r(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function c(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:c,setupLightsView:l,pushLight:r,pushShadow:o}}function h1(a){let t=new WeakMap;function e(n,s=0){let r=t.get(n),o;return r===void 0?(o=new Vf(a),t.set(n,[o])):s>=r.length?(o=new Vf(a),r.push(o)):o=r[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var u1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,f1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,d1=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],p1=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Wf=new le,fa=new O,mh=new O;function m1(a,t,e){let i=new ts,n=new Dt,s=new Dt,r=new Qt,o=new wo,c=new To,l={},h=e.maxTextureSize,u={[ss]:li,[li]:ss,[He]:He},f=new ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Dt},radius:{value:4}},vertexShader:u1,fragmentShader:f1}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Te;p.setAttribute("position",new Re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Xt(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Es;let m=this.type;this.render=function(b,v,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===ku&&(Ot("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Es);let E=a.getRenderTarget(),A=a.getActiveCubeFace(),P=a.getActiveMipmapLevel(),L=a.state;L.setBlending(As),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let C=m!==this.type;C&&v.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(N=>N.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,N=b.length;I<N;I++){let U=b[I],F=U.shadow;if(F===void 0){Ot("WebGLShadowMap:",U,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;n.copy(F.mapSize);let k=F.getFrameExtents();n.multiply(k),s.copy(F.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/k.x),n.x=s.x*k.x,F.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/k.y),n.y=s.y*k.y,F.mapSize.y=s.y));let G=a.state.buffers.depth.getReversed();if(F.camera._reversedDepth=G,F.map===null||C===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===cr){if(U.isPointLight){Ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Mi(n.x,n.y,{format:as,type:ki,minFilter:Qe,magFilter:Qe,generateMipmaps:!1}),F.map.texture.name=U.name+".shadowMap",F.map.depthTexture=new pn(n.x,n.y,ci),F.map.depthTexture.name=U.name+".shadowMapDepth",F.map.depthTexture.format=wn,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Ue,F.map.depthTexture.magFilter=Ue}else U.isPointLight?(F.map=new pa(n.x),F.map.depthTexture=new qr(n.x,Bi)):(F.map=new Mi(n.x,n.y),F.map.depthTexture=new pn(n.x,n.y,Bi)),F.map.depthTexture.name=U.name+".shadowMap",F.map.depthTexture.format=wn,this.type===Es?(F.map.depthTexture.compareFunction=G?rh:sh,F.map.depthTexture.minFilter=Qe,F.map.depthTexture.magFilter=Qe):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Ue,F.map.depthTexture.magFilter=Ue);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==n.x||F.map.height!==n.y)&&F.map.setSize(n.x,n.y);let X=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();U.isPointLight!==!0&&F.updateMatrices(U,M);let tt=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:M.layers;for(let rt=0;rt<X;rt++){let St=F.getCamera(rt);if(U.isPointLight){let K=F.camera,mt=F.matrix,Mt=U.distance||K.far;Mt!==K.far&&(K.far=Mt,K.updateProjectionMatrix()),fa.setFromMatrixPosition(U.matrixWorld),K.position.copy(fa),mh.copy(K.position),mh.add(d1[rt]),K.up.copy(p1[rt]),K.lookAt(mh),K.updateMatrixWorld(),mt.makeTranslation(-fa.x,-fa.y,-fa.z),Wf.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Wf,K.coordinateSystem,K.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)a.setRenderTarget(F.map,rt),a.clear();else{rt===0&&(a.setRenderTarget(F.map),a.clear());let K=F.getViewport(rt);r.set(s.x*K.x,s.y*K.y,s.x*K.z,s.y*K.w),L.viewport(r)}i=F.getFrustum(rt),S(v,M,St,U,tt,this.type)}F.isPointLightShadow!==!0&&this.type===cr&&y(F,M),F.needsUpdate=!1}m=this.type,g.needsUpdate=!1,a.setRenderTarget(E,A,P)};function y(b,v){let M=t.update(x);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new Mi(n.x,n.y,{format:as,type:ki}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),f.uniforms.shadow_pass.value=b.map.depthTexture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,a.setRenderTarget(b.mapPass),a.clear(),a.renderBufferDirect(v,null,M,f,x,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,a.setRenderTarget(b.map),a.clear(),a.renderBufferDirect(v,null,M,d,x,null)}function _(b,v,M,E){let A=null,P=M.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)A=P;else if(A=M.isPointLight===!0?c:o,a.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let L=A.uuid,C=v.uuid,I=l[L];I===void 0&&(I={},l[L]=I);let N=I[C];N===void 0&&(N=A.clone(),I[C]=N,v.addEventListener("dispose",w)),A=N}if(A.visible=v.visible,A.wireframe=v.wireframe,E===cr?A.side=v.shadowSide!==null?v.shadowSide:v.side:A.side=v.shadowSide!==null?v.shadowSide:u[v.side],A.alphaMap=v.alphaMap,A.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,A.map=v.map,A.clipShadows=v.clipShadows,A.clippingPlanes=v.clippingPlanes,A.clipIntersection=v.clipIntersection,A.displacementMap=v.displacementMap,A.displacementScale=v.displacementScale,A.displacementBias=v.displacementBias,A.wireframeLinewidth=v.wireframeLinewidth,A.linewidth=v.linewidth,M.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let L=a.properties.get(A);L.light=M}return A}function S(b,v,M,E,A,P){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&P===cr)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,b.matrixWorld);let I=t.update(b),N=b.material;if(Array.isArray(N)){let U=I.groups;for(let F=0,k=U.length;F<k;F++){let G=U[F],X=N[G.materialIndex];if(X&&X.visible){let tt=_(b,X,E,P);b.onBeforeShadow(a,b,v,M,I,tt,G),a.renderBufferDirect(M,null,I,tt,b,G),b.onAfterShadow(a,b,v,M,I,tt,G)}}}else if(N.visible){let U=_(b,N,E,P);b.onBeforeShadow(a,b,v,M,I,U,null),a.renderBufferDirect(M,null,I,U,b,null),b.onAfterShadow(a,b,v,M,I,U,null)}}let C=b.children;for(let I=0,N=C.length;I<N;I++)S(C[I],v,M,E,A,P)}function w(b){b.target.removeEventListener("dispose",w);for(let M in l){let E=l[M],A=b.target.uuid;A in E&&(E[A].dispose(),delete E[A])}}}function g1(a,t){function e(){let z=!1,Z=new Qt,it=null,at=new Qt(0,0,0,0);return{setMask:function(gt){it!==gt&&!z&&(a.colorMask(gt,gt,gt,gt),it=gt)},setLocked:function(gt){z=gt},setClear:function(gt,xt,Vt,nt,se){se===!0&&(gt*=nt,xt*=nt,Vt*=nt),Z.set(gt,xt,Vt,nt),at.equals(Z)===!1&&(a.clearColor(gt,xt,Vt,nt),at.copy(Z))},reset:function(){z=!1,it=null,at.set(-1,0,0,0)}}}function i(){let z=!1,Z=!1,it=null,at=null,gt=null;return{setReversed:function(xt){if(Z!==xt){let Vt=t.get("EXT_clip_control");xt?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT),Z=xt;let nt=gt;gt=null,this.setClear(nt)}},getReversed:function(){return Z},setTest:function(xt){xt?ot(a.DEPTH_TEST):Ht(a.DEPTH_TEST)},setMask:function(xt){it!==xt&&!z&&(a.depthMask(xt),it=xt)},setFunc:function(xt){if(Z&&(xt=yf[xt]),at!==xt){switch(xt){case ao:a.depthFunc(a.NEVER);break;case oo:a.depthFunc(a.ALWAYS);break;case lo:a.depthFunc(a.LESS);break;case tr:a.depthFunc(a.LEQUAL);break;case co:a.depthFunc(a.EQUAL);break;case ho:a.depthFunc(a.GEQUAL);break;case uo:a.depthFunc(a.GREATER);break;case fo:a.depthFunc(a.NOTEQUAL);break;default:a.depthFunc(a.LEQUAL)}at=xt}},setLocked:function(xt){z=xt},setClear:function(xt){gt!==xt&&(gt=xt,Z&&(xt=1-xt),a.clearDepth(xt))},reset:function(){z=!1,it=null,at=null,gt=null,Z=!1}}}function n(){let z=!1,Z=null,it=null,at=null,gt=null,xt=null,Vt=null,nt=null,se=null;return{setTest:function(Nt){z||(Nt?ot(a.STENCIL_TEST):Ht(a.STENCIL_TEST))},setMask:function(Nt){Z!==Nt&&!z&&(a.stencilMask(Nt),Z=Nt)},setFunc:function(Nt,vt,re){(it!==Nt||at!==vt||gt!==re)&&(a.stencilFunc(Nt,vt,re),it=Nt,at=vt,gt=re)},setOp:function(Nt,vt,re){(xt!==Nt||Vt!==vt||nt!==re)&&(a.stencilOp(Nt,vt,re),xt=Nt,Vt=vt,nt=re)},setLocked:function(Nt){z=Nt},setClear:function(Nt){se!==Nt&&(a.clearStencil(Nt),se=Nt)},reset:function(){z=!1,Z=null,it=null,at=null,gt=null,xt=null,Vt=null,nt=null,se=null}}}let s=new e,r=new i,o=new n,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,_=null,S=null,w=null,b=null,v=null,M=new Ct(0,0,0),E=0,A=!1,P=null,L=null,C=null,I=null,N=null,U=a.getParameter(a.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,k=0,G=a.getParameter(a.VERSION);G.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=k>=1):G.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=k>=2);let X=null,tt={},rt=a.getParameter(a.SCISSOR_BOX),St=a.getParameter(a.VIEWPORT),K=new Qt().fromArray(rt),mt=new Qt().fromArray(St);function Mt(z,Z,it,at){let gt=new Uint8Array(4),xt=a.createTexture();a.bindTexture(z,xt),a.texParameteri(z,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(z,a.TEXTURE_MAG_FILTER,a.NEAREST);for(let Vt=0;Vt<it;Vt++)z===a.TEXTURE_3D||z===a.TEXTURE_2D_ARRAY?a.texImage3D(Z,0,a.RGBA,1,1,at,0,a.RGBA,a.UNSIGNED_BYTE,gt):a.texImage2D(Z+Vt,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,gt);return xt}let Ft={};Ft[a.TEXTURE_2D]=Mt(a.TEXTURE_2D,a.TEXTURE_2D,1),Ft[a.TEXTURE_CUBE_MAP]=Mt(a.TEXTURE_CUBE_MAP,a.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ft[a.TEXTURE_2D_ARRAY]=Mt(a.TEXTURE_2D_ARRAY,a.TEXTURE_2D_ARRAY,1,1),Ft[a.TEXTURE_3D]=Mt(a.TEXTURE_3D,a.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ot(a.DEPTH_TEST),r.setFunc(tr),xe(!1),rn(Uc),ot(a.CULL_FACE),Pe(As);function ot(z){h[z]!==!0&&(a.enable(z),h[z]=!0)}function Ht(z){h[z]!==!1&&(a.disable(z),h[z]=!1)}function ke(z,Z){return z===a.FRAMEBUFFER?f[a.DRAW_FRAMEBUFFER]===Z&&f[a.READ_FRAMEBUFFER]===Z?!1:(a.bindFramebuffer(a.FRAMEBUFFER,Z),f[a.DRAW_FRAMEBUFFER]=Z,f[a.READ_FRAMEBUFFER]=Z,!0):f[z]===Z?!1:(a.bindFramebuffer(z,Z),f[z]=Z,!0)}function kt(z){return z===a.FRAMEBUFFER&&(z=a.DRAW_FRAMEBUFFER),f[z]||null}function ge(z,Z){let it=p,at=!1;if(z){it=d.get(Z),it===void 0&&(it=[],d.set(Z,it));let gt=z.textures;if(it.length!==gt.length||it[0]!==a.COLOR_ATTACHMENT0){for(let xt=0,Vt=gt.length;xt<Vt;xt++)it[xt]=a.COLOR_ATTACHMENT0+xt;it.length=gt.length,at=!0}}else it[0]!==a.BACK&&(it[0]=a.BACK,at=!0);at&&a.drawBuffers(it)}function ie(z){return x!==z?(a.useProgram(z),x=z,!0):!1}let Jt={[Rs]:a.FUNC_ADD,[Ou]:a.FUNC_SUBTRACT,[Hu]:a.FUNC_REVERSE_SUBTRACT};Jt[Gu]=a.MIN,Jt[Vu]=a.MAX;let ze={[Wu]:a.ZERO,[Cs]:a.ONE,[qu]:a.SRC_COLOR,[Hc]:a.SRC_ALPHA,[Ju]:a.SRC_ALPHA_SATURATE,[Ku]:a.DST_COLOR,[$u]:a.DST_ALPHA,[Xu]:a.ONE_MINUS_SRC_COLOR,[ia]:a.ONE_MINUS_SRC_ALPHA,[Zu]:a.ONE_MINUS_DST_COLOR,[Yu]:a.ONE_MINUS_DST_ALPHA,[ju]:a.CONSTANT_COLOR,[Qu]:a.ONE_MINUS_CONSTANT_COLOR,[tf]:a.CONSTANT_ALPHA,[ef]:a.ONE_MINUS_CONSTANT_ALPHA};function Pe(z,Z,it,at,gt,xt,Vt,nt,se,Nt){if(z===As){g===!0&&(Ht(a.BLEND),g=!1);return}if(g===!1&&(ot(a.BLEND),g=!0),z!==ur){if(z!==m||Nt!==A){if((y!==Rs||w!==Rs)&&(a.blendEquation(a.FUNC_ADD),y=Rs,w=Rs),Nt)switch(z){case hr:a.blendFuncSeparate(a.ONE,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case Bc:a.blendFunc(a.ONE,a.ONE);break;case kc:a.blendFuncSeparate(a.ZERO,a.ONE_MINUS_SRC_COLOR,a.ZERO,a.ONE);break;case Oc:a.blendFuncSeparate(a.DST_COLOR,a.ONE_MINUS_SRC_ALPHA,a.ZERO,a.ONE);break;default:Wt("WebGLState: Invalid blending: ",z);break}else switch(z){case hr:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case Bc:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE,a.ONE,a.ONE);break;case kc:Wt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Oc:Wt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Wt("WebGLState: Invalid blending: ",z);break}_=null,S=null,b=null,v=null,M.set(0,0,0),E=0,m=z,A=Nt}return}gt=gt||Z,xt=xt||it,Vt=Vt||at,(Z!==y||gt!==w)&&(a.blendEquationSeparate(Jt[Z],Jt[gt]),y=Z,w=gt),(it!==_||at!==S||xt!==b||Vt!==v)&&(a.blendFuncSeparate(ze[it],ze[at],ze[xt],ze[Vt]),_=it,S=at,b=xt,v=Vt),(nt.equals(M)===!1||se!==E)&&(a.blendColor(nt.r,nt.g,nt.b,se),M.copy(nt),E=se),m=z,A=!1}function _i(z,Z){z.side===He?Ht(a.CULL_FACE):ot(a.CULL_FACE);let it=z.side===li;Z&&(it=!it),xe(it),z.blending===hr&&z.transparent===!1?Pe(As):Pe(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),r.setFunc(z.depthFunc),r.setTest(z.depthTest),r.setMask(z.depthWrite),s.setMask(z.colorWrite);let at=z.stencilWrite;o.setTest(at),at&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Di(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?ot(a.SAMPLE_ALPHA_TO_COVERAGE):Ht(a.SAMPLE_ALPHA_TO_COVERAGE)}function xe(z){P!==z&&(z?a.frontFace(a.CW):a.frontFace(a.CCW),P=z)}function rn(z){z!==Uu?(ot(a.CULL_FACE),z!==L&&(z===Uc?a.cullFace(a.BACK):z===Bu?a.cullFace(a.FRONT):a.cullFace(a.FRONT_AND_BACK))):Ht(a.CULL_FACE),L=z}function ni(z){z!==C&&(F&&a.lineWidth(z),C=z)}function Di(z,Z,it){z?(ot(a.POLYGON_OFFSET_FILL),(I!==Z||N!==it)&&(I=Z,N=it,r.getReversed()&&(Z=-Z,it=-it),a.polygonOffset(Z,it))):Ht(a.POLYGON_OFFSET_FILL)}function Wi(z){z?ot(a.SCISSOR_TEST):Ht(a.SCISSOR_TEST)}function qi(z){z===void 0&&(z=a.TEXTURE0+U-1),X!==z&&(a.activeTexture(z),X=z)}function H(z,Z,it){it===void 0&&(X===null?it=a.TEXTURE0+U-1:it=X);let at=tt[it];at===void 0&&(at={type:void 0,texture:void 0},tt[it]=at),(at.type!==z||at.texture!==Z)&&(X!==it&&(a.activeTexture(it),X=it),a.bindTexture(z,Z||Ft[z]),at.type=z,at.texture=Z)}function Xi(){let z=tt[X];z!==void 0&&z.type!==void 0&&(a.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Ie(){try{a.compressedTexImage2D(...arguments)}catch(z){Wt("WebGLState:",z)}}function Le(){try{a.compressedTexImage3D(...arguments)}catch(z){Wt("WebGLState:",z)}}function ht(){try{a.texSubImage2D(...arguments)}catch(z){Wt("WebGLState:",z)}}function $e(){try{a.texSubImage3D(...arguments)}catch(z){Wt("WebGLState:",z)}}function Gt(){try{a.compressedTexSubImage2D(...arguments)}catch(z){Wt("WebGLState:",z)}}function jt(){try{a.compressedTexSubImage3D(...arguments)}catch(z){Wt("WebGLState:",z)}}function D(){try{a.texStorage2D(...arguments)}catch(z){Wt("WebGLState:",z)}}function T(){try{a.texStorage3D(...arguments)}catch(z){Wt("WebGLState:",z)}}function V(){try{a.texImage2D(...arguments)}catch(z){Wt("WebGLState:",z)}}function et(){try{a.texImage3D(...arguments)}catch(z){Wt("WebGLState:",z)}}function Q(z){return u[z]!==void 0?u[z]:a.getParameter(z)}function lt(z,Z){u[z]!==Z&&(a.pixelStorei(z,Z),u[z]=Z)}function ut(z){K.equals(z)===!1&&(a.scissor(z.x,z.y,z.z,z.w),K.copy(z))}function J(z){mt.equals(z)===!1&&(a.viewport(z.x,z.y,z.z,z.w),mt.copy(z))}function j(z,Z){let it=l.get(Z);it===void 0&&(it=new WeakMap,l.set(Z,it));let at=it.get(z);at===void 0&&(at=a.getUniformBlockIndex(Z,z.name),a.uniformBlockBinding(Z,at,at),it.set(z,at))}function ct(z,Z,it){let gt=l.get(Z).get(z);c[gt]!==it&&(a.bindBufferBase(a.UNIFORM_BUFFER,gt,it),c[gt]=it)}function wt(){a.disable(a.BLEND),a.disable(a.CULL_FACE),a.disable(a.DEPTH_TEST),a.disable(a.POLYGON_OFFSET_FILL),a.disable(a.SCISSOR_TEST),a.disable(a.STENCIL_TEST),a.disable(a.SAMPLE_ALPHA_TO_COVERAGE),a.blendEquation(a.FUNC_ADD),a.blendFunc(a.ONE,a.ZERO),a.blendFuncSeparate(a.ONE,a.ZERO,a.ONE,a.ZERO),a.blendColor(0,0,0,0),a.colorMask(!0,!0,!0,!0),a.clearColor(0,0,0,0),a.depthMask(!0),a.depthFunc(a.LESS),r.setReversed(!1),a.clearDepth(1),a.stencilMask(4294967295),a.stencilFunc(a.ALWAYS,0,4294967295),a.stencilOp(a.KEEP,a.KEEP,a.KEEP),a.clearStencil(0),a.cullFace(a.BACK),a.frontFace(a.CCW),a.polygonOffset(0,0),a.activeTexture(a.TEXTURE0),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),a.bindFramebuffer(a.READ_FRAMEBUFFER,null),a.useProgram(null),a.lineWidth(1),a.scissor(0,0,a.canvas.width,a.canvas.height),a.viewport(0,0,a.canvas.width,a.canvas.height),a.pixelStorei(a.PACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,a.BROWSER_DEFAULT_WEBGL),a.pixelStorei(a.PACK_ROW_LENGTH,0),a.pixelStorei(a.PACK_SKIP_PIXELS,0),a.pixelStorei(a.PACK_SKIP_ROWS,0),a.pixelStorei(a.UNPACK_ROW_LENGTH,0),a.pixelStorei(a.UNPACK_IMAGE_HEIGHT,0),a.pixelStorei(a.UNPACK_SKIP_PIXELS,0),a.pixelStorei(a.UNPACK_SKIP_ROWS,0),a.pixelStorei(a.UNPACK_SKIP_IMAGES,0),h={},u={},X=null,tt={},f={},c={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,_=null,S=null,w=null,b=null,v=null,M=new Ct(0,0,0),E=0,A=!1,P=null,L=null,C=null,I=null,N=null,K.set(0,0,a.canvas.width,a.canvas.height),mt.set(0,0,a.canvas.width,a.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ot,disable:Ht,bindFramebuffer:ke,getBoundFramebuffer:kt,drawBuffers:ge,useProgram:ie,setBlending:Pe,setMaterial:_i,setFlipSided:xe,setCullFace:rn,setLineWidth:ni,setPolygonOffset:Di,setScissorTest:Wi,activeTexture:qi,bindTexture:H,unbindTexture:Xi,compressedTexImage2D:Ie,compressedTexImage3D:Le,texImage2D:V,texImage3D:et,pixelStorei:lt,getParameter:Q,updateUBOMapping:j,uniformBlockBinding:ct,texStorage2D:D,texStorage3D:T,texSubImage2D:ht,texSubImage3D:$e,compressedTexSubImage2D:Gt,compressedTexSubImage3D:jt,scissor:ut,viewport:J,reset:wt}}function x1(a,t,e,i,n,s,r){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Dt,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(D=>p.delete(D)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,T){return g?new OffscreenCanvas(D,T):zr("canvas")}function y(D,T,V){let et=1,Q=jt(D);if((Q.width>V||Q.height>V)&&(et=V/Math.max(Q.width,Q.height)),et<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let lt=Math.floor(et*Q.width),ut=Math.floor(et*Q.height);f===void 0&&(f=m(lt,ut));let J=T?m(lt,ut):f;return J.width=lt,J.height=ut,J.getContext("2d").drawImage(D,0,0,lt,ut),Ot("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+lt+"x"+ut+")."),J}else return"data"in D&&Ot("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),D;return D}function _(D){return D.type===ci&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:D.generateMipmaps}function S(D){a.generateMipmap(D)}function w(D){return D.isWebGLCubeRenderTarget?a.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?a.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?a.TEXTURE_2D_ARRAY:a.TEXTURE_2D}function b(D,T,V,et,Q,lt=!1){if(D!==null){if(a[D]!==void 0)return a[D];Ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let ut;et&&(ut=t.get("EXT_texture_norm16"),ut||Ot("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=T;if(T===a.RED&&(V===a.FLOAT&&(J=a.R32F),V===a.HALF_FLOAT&&(J=a.R16F),V===a.UNSIGNED_BYTE&&(J=a.R8),V===a.UNSIGNED_SHORT&&ut&&(J=ut.R16_EXT),V===a.SHORT&&ut&&(J=ut.R16_SNORM_EXT)),T===a.RED_INTEGER&&(V===a.UNSIGNED_BYTE&&(J=a.R8UI),V===a.UNSIGNED_SHORT&&(J=a.R16UI),V===a.UNSIGNED_INT&&(J=a.R32UI),V===a.BYTE&&(J=a.R8I),V===a.SHORT&&(J=a.R16I),V===a.INT&&(J=a.R32I)),T===a.RG&&(V===a.FLOAT&&(J=a.RG32F),V===a.HALF_FLOAT&&(J=a.RG16F),V===a.UNSIGNED_BYTE&&(J=a.RG8),V===a.UNSIGNED_SHORT&&ut&&(J=ut.RG16_EXT),V===a.SHORT&&ut&&(J=ut.RG16_SNORM_EXT)),T===a.RG_INTEGER&&(V===a.UNSIGNED_BYTE&&(J=a.RG8UI),V===a.UNSIGNED_SHORT&&(J=a.RG16UI),V===a.UNSIGNED_INT&&(J=a.RG32UI),V===a.BYTE&&(J=a.RG8I),V===a.SHORT&&(J=a.RG16I),V===a.INT&&(J=a.RG32I)),T===a.RGB_INTEGER&&(V===a.UNSIGNED_BYTE&&(J=a.RGB8UI),V===a.UNSIGNED_SHORT&&(J=a.RGB16UI),V===a.UNSIGNED_INT&&(J=a.RGB32UI),V===a.BYTE&&(J=a.RGB8I),V===a.SHORT&&(J=a.RGB16I),V===a.INT&&(J=a.RGB32I)),T===a.RGBA_INTEGER&&(V===a.UNSIGNED_BYTE&&(J=a.RGBA8UI),V===a.UNSIGNED_SHORT&&(J=a.RGBA16UI),V===a.UNSIGNED_INT&&(J=a.RGBA32UI),V===a.BYTE&&(J=a.RGBA8I),V===a.SHORT&&(J=a.RGBA16I),V===a.INT&&(J=a.RGBA32I)),T===a.RGB&&(V===a.UNSIGNED_SHORT&&ut&&(J=ut.RGB16_EXT),V===a.SHORT&&ut&&(J=ut.RGB16_SNORM_EXT),V===a.UNSIGNED_INT_5_9_9_9_REV&&(J=a.RGB9_E5),V===a.UNSIGNED_INT_10F_11F_11F_REV&&(J=a.R11F_G11F_B10F)),T===a.RGBA){let j=lt?Fr:ue.getTransfer(Q);V===a.FLOAT&&(J=a.RGBA32F),V===a.HALF_FLOAT&&(J=a.RGBA16F),V===a.UNSIGNED_BYTE&&(J=j===ve?a.SRGB8_ALPHA8:a.RGBA8),V===a.UNSIGNED_SHORT&&ut&&(J=ut.RGBA16_EXT),V===a.SHORT&&ut&&(J=ut.RGBA16_SNORM_EXT),V===a.UNSIGNED_SHORT_4_4_4_4&&(J=a.RGBA4),V===a.UNSIGNED_SHORT_5_5_5_1&&(J=a.RGB5_A1)}return(J===a.R16F||J===a.R32F||J===a.RG16F||J===a.RG32F||J===a.RGBA16F||J===a.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function v(D,T){let V;return D?T===null||T===Bi||T===Ps?V=a.DEPTH24_STENCIL8:T===ci?V=a.DEPTH32F_STENCIL8:T===fr&&(V=a.DEPTH24_STENCIL8,Ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Bi||T===Ps?V=a.DEPTH_COMPONENT24:T===ci?V=a.DEPTH_COMPONENT32F:T===fr&&(V=a.DEPTH_COMPONENT16),V}function M(D,T){return _(D)===!0||D.isFramebufferTexture&&D.minFilter!==Ue&&D.minFilter!==Qe?Math.log2(Math.max(T.width,T.height))+1:D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?T.mipmaps.length:1}function E(D){let T=new WeakRef(D);i.get(D).__ref=T,p.add(T),x.register(D,T,T)}function A(D){let T=i.get(D).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function P(D){C(D.target)}function L(D){I(D.target)}function C(D){D.removeEventListener("dispose",P),A(D),U(D),D.isVideoTexture&&h.delete(D),D.isHTMLTexture&&u.delete(D)}function I(D){D.removeEventListener("dispose",L),A(D),k(D)}function N(){for(let D of p){let T=D.deref();T!==void 0&&(T.isRenderTarget===!0?I(T):C(T))}p.clear(),u.clear()}function U(D){let T=i.get(D);if(T.__webglInit===void 0)return;let V=D.source,et=d.get(V);if(et){let Q=et[T.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&F(D),Object.keys(et).length===0&&d.delete(V)}i.remove(D)}function F(D){let T=i.get(D);a.deleteTexture(T.__webglTexture);let V=D.source,et=d.get(V);delete et[T.__cacheKey],r.memory.textures--}function k(D){let T=i.get(D);T.__depthDisposeCallback&&T.__depthDisposeCallback();let V=D.depthTexture;if(V&&V.renderTarget===D&&C(V),D.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(T.__webglFramebuffer[Q]))for(let lt=0;lt<T.__webglFramebuffer[Q].length;lt++)a.deleteFramebuffer(T.__webglFramebuffer[Q][lt]);else a.deleteFramebuffer(T.__webglFramebuffer[Q]);T.__webglDepthbuffer&&a.deleteRenderbuffer(T.__webglDepthbuffer[Q])}else{if(Array.isArray(T.__webglFramebuffer))for(let Q=0;Q<T.__webglFramebuffer.length;Q++)a.deleteFramebuffer(T.__webglFramebuffer[Q]);else a.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&a.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&a.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Q=0;Q<T.__webglColorRenderbuffer.length;Q++)T.__webglColorRenderbuffer[Q]&&a.deleteRenderbuffer(T.__webglColorRenderbuffer[Q]);T.__webglDepthRenderbuffer&&a.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let et=D.textures;for(let Q=0,lt=et.length;Q<lt;Q++){let ut=i.get(et[Q]);ut.__webglTexture&&(a.deleteTexture(ut.__webglTexture),r.memory.textures--),i.remove(et[Q])}i.remove(D)}let G=0;function X(){G=0}function tt(){return G}function rt(D){G=D}function St(){let D=G;return D>=n.maxTextures&&Ot("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+n.maxTextures),G+=1,D}function K(D){let T=[];return T.push(D.wrapS),T.push(D.wrapT),T.push(D.wrapR||0),T.push(D.magFilter),T.push(D.minFilter),T.push(D.anisotropy),T.push(D.internalFormat),T.push(D.format),T.push(D.type),T.push(D.generateMipmaps),T.push(D.mipmapsAutoUpdate),T.push(D.premultiplyAlpha),T.push(D.flipY),T.push(D.unpackAlignment),T.push(D.colorSpace),T.join()}function mt(D,T){let V=i.get(D);if(D.isVideoTexture&&$e(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&V.__version!==D.version){let et=D.image;if(et===null)Ot("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Ot("WebGLRenderer: Texture marked for update but image is incomplete");else{Pe(V,D,T);return}}else D.isExternalTexture&&(V.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(a.TEXTURE_2D,V.__webglTexture,a.TEXTURE0+T)}function Mt(D,T){let V=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&V.__version!==D.version){Pe(V,D,T);return}else D.isExternalTexture&&(V.__webglTexture=D.sourceTexture?D.sourceTexture:null);e.bindTexture(a.TEXTURE_2D_ARRAY,V.__webglTexture,a.TEXTURE0+T)}function Ft(D,T){let V=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&V.__version!==D.version){Pe(V,D,T);return}e.bindTexture(a.TEXTURE_3D,V.__webglTexture,a.TEXTURE0+T)}function ot(D,T){let V=i.get(D);if(D.version>0&&V.__version!==D.version){_i(V,D,T);return}e.bindTexture(a.TEXTURE_CUBE_MAP,V.__webglTexture,a.TEXTURE0+T)}let Ht={[Jn]:a.REPEAT,[Yi]:a.CLAMP_TO_EDGE,[po]:a.MIRRORED_REPEAT},ke={[Ue]:a.NEAREST,[ko]:a.NEAREST_MIPMAP_NEAREST,[Zc]:a.NEAREST_MIPMAP_LINEAR,[Qe]:a.LINEAR,[af]:a.LINEAR_MIPMAP_NEAREST,[mn]:a.LINEAR_MIPMAP_LINEAR},kt={[hf]:a.NEVER,[ah]:a.ALWAYS,[uf]:a.LESS,[sh]:a.LEQUAL,[ff]:a.EQUAL,[rh]:a.GEQUAL,[df]:a.GREATER,[pf]:a.NOTEQUAL};function ge(D,T){let V=T.magFilter,et=T.minFilter;if(T.type===ci&&T.format!==wn&&T.format!==Rn&&t.has("OES_texture_float_linear")===!1&&((V!==Ue||et!==Ue&&et!==ko)&&Zi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),V=Ue,et=et!==Ue&&et!==Qe&&T.mipmaps.length>0?ko:Ue),a.texParameteri(D,a.TEXTURE_WRAP_S,Ht[T.wrapS]),a.texParameteri(D,a.TEXTURE_WRAP_T,Ht[T.wrapT]),(D===a.TEXTURE_3D||D===a.TEXTURE_2D_ARRAY)&&a.texParameteri(D,a.TEXTURE_WRAP_R,Ht[T.wrapR]),a.texParameteri(D,a.TEXTURE_MAG_FILTER,ke[V]),a.texParameteri(D,a.TEXTURE_MIN_FILTER,ke[et]),T.compareFunction&&(a.texParameteri(D,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(D,a.TEXTURE_COMPARE_FUNC,kt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Ue||T.minFilter!==Zc&&T.minFilter!==mn||T.type===ci&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");a.texParameterf(D,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function ie(D,T){let V=!1;D.__webglInit===void 0&&(D.__webglInit=!0,T.addEventListener("dispose",P),E(T));let et=T.source,Q=d.get(et);Q===void 0&&(Q={},d.set(et,Q));let lt=K(T);if(lt!==D.__cacheKey){Q[lt]===void 0&&(Q[lt]={texture:a.createTexture(),usedTimes:0},r.memory.textures++,V=!0),Q[lt].usedTimes++;let ut=Q[D.__cacheKey];ut!==void 0&&(Q[D.__cacheKey].usedTimes--,ut.usedTimes===0&&F(T)),D.__cacheKey=lt,D.__webglTexture=Q[lt].texture}return V}function Jt(D,T,V){return Math.floor(Math.floor(D/V)/T)}function ze(D,T,V,et){let lt=D.updateRanges;if(lt.length===0)e.texSubImage2D(a.TEXTURE_2D,0,0,0,T.width,T.height,V,et,T.data);else{lt.sort((wt,z)=>wt.start-z.start);let ut=0;for(let wt=1;wt<lt.length;wt++){let z=lt[ut],Z=lt[wt],it=z.start+z.count,at=Jt(Z.start,T.width,4),gt=Jt(z.start,T.width,4);Z.start<=it+1&&at===gt&&Jt(Z.start+Z.count-1,T.width,4)===at?z.count=Math.max(z.count,Z.start+Z.count-z.start):(++ut,lt[ut]=Z)}lt.length=ut+1;let J=e.getParameter(a.UNPACK_ROW_LENGTH),j=e.getParameter(a.UNPACK_SKIP_PIXELS),ct=e.getParameter(a.UNPACK_SKIP_ROWS);e.pixelStorei(a.UNPACK_ROW_LENGTH,T.width);for(let wt=0,z=lt.length;wt<z;wt++){let Z=lt[wt],it=Math.floor(Z.start/4),at=Math.ceil(Z.count/4),gt=it%T.width,xt=Math.floor(it/T.width),Vt=at,nt=1;e.pixelStorei(a.UNPACK_SKIP_PIXELS,gt),e.pixelStorei(a.UNPACK_SKIP_ROWS,xt),e.texSubImage2D(a.TEXTURE_2D,0,gt,xt,Vt,nt,V,et,T.data)}D.clearUpdateRanges(),e.pixelStorei(a.UNPACK_ROW_LENGTH,J),e.pixelStorei(a.UNPACK_SKIP_PIXELS,j),e.pixelStorei(a.UNPACK_SKIP_ROWS,ct)}}function Pe(D,T,V){let et=a.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(et=a.TEXTURE_2D_ARRAY),T.isData3DTexture&&(et=a.TEXTURE_3D);let Q=ie(D,T),lt=T.source;e.bindTexture(et,D.__webglTexture,a.TEXTURE0+V);let ut=i.get(lt);if(lt.version!==ut.__version||Q===!0){if(e.activeTexture(a.TEXTURE0+V),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let nt=ue.getPrimaries(ue.workingColorSpace),se=T.colorSpace===Oi?null:ue.getPrimaries(T.colorSpace),Nt=T.colorSpace===Oi||nt===se?a.NONE:a.BROWSER_DEFAULT_WEBGL;e.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,Nt)}e.pixelStorei(a.UNPACK_ALIGNMENT,T.unpackAlignment);let j=y(T.image,!1,n.maxTextureSize);j=Gt(T,j);let ct=s.convert(T.format,T.colorSpace),wt=s.convert(T.type),z=b(T.internalFormat,ct,wt,T.normalized,T.colorSpace,T.isVideoTexture);ge(et,T);let Z,it=T.mipmaps,at=T.isVideoTexture!==!0,gt=ut.__version===void 0||Q===!0,xt=lt.dataReady,Vt=M(T,j);if(T.isDepthTexture)z=v(T.format===Rn,T.type),gt&&(at?e.texStorage2D(a.TEXTURE_2D,1,z,j.width,j.height):e.texImage2D(a.TEXTURE_2D,0,z,j.width,j.height,0,ct,wt,null));else if(T.isDataTexture)if(it.length>0){at&&gt&&e.texStorage2D(a.TEXTURE_2D,Vt,z,it[0].width,it[0].height);for(let nt=0,se=it.length;nt<se;nt++)Z=it[nt],at?xt&&e.texSubImage2D(a.TEXTURE_2D,nt,0,0,Z.width,Z.height,ct,wt,Z.data):e.texImage2D(a.TEXTURE_2D,nt,z,Z.width,Z.height,0,ct,wt,Z.data);T.generateMipmaps=!1}else at?(gt&&e.texStorage2D(a.TEXTURE_2D,Vt,z,j.width,j.height),xt&&ze(T,j,ct,wt)):e.texImage2D(a.TEXTURE_2D,0,z,j.width,j.height,0,ct,wt,j.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){at&&gt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,Vt,z,it[0].width,it[0].height,j.depth);for(let nt=0,se=it.length;nt<se;nt++)if(Z=it[nt],T.format!==Ri)if(ct!==null)if(at){if(xt)if(T.layerUpdates.size>0){let Nt=dh(Z.width,Z.height,T.format,T.type);for(let vt of T.layerUpdates){let re=Z.data.subarray(vt*Nt/Z.data.BYTES_PER_ELEMENT,(vt+1)*Nt/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,nt,0,0,vt,Z.width,Z.height,1,ct,re)}}else e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,j.depth,ct,Z.data)}else e.compressedTexImage3D(a.TEXTURE_2D_ARRAY,nt,z,Z.width,Z.height,j.depth,0,Z.data,0,0);else Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?xt&&e.texSubImage3D(a.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,j.depth,ct,wt,Z.data):e.texImage3D(a.TEXTURE_2D_ARRAY,nt,z,Z.width,Z.height,j.depth,0,ct,wt,Z.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{at&&gt&&e.texStorage2D(a.TEXTURE_2D,Vt,z,it[0].width,it[0].height);for(let nt=0,se=it.length;nt<se;nt++)Z=it[nt],T.format!==Ri?ct!==null?at?xt&&e.compressedTexSubImage2D(a.TEXTURE_2D,nt,0,0,Z.width,Z.height,ct,Z.data):e.compressedTexImage2D(a.TEXTURE_2D,nt,z,Z.width,Z.height,0,Z.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?xt&&e.texSubImage2D(a.TEXTURE_2D,nt,0,0,Z.width,Z.height,ct,wt,Z.data):e.texImage2D(a.TEXTURE_2D,nt,z,Z.width,Z.height,0,ct,wt,Z.data)}else if(T.isDataArrayTexture)if(at){if(gt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,Vt,z,j.width,j.height,j.depth),xt)if(T.layerUpdates.size>0){let nt=dh(j.width,j.height,T.format,T.type);for(let se of T.layerUpdates){let Nt=j.data.subarray(se*nt/j.data.BYTES_PER_ELEMENT,(se+1)*nt/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,se,j.width,j.height,1,ct,wt,Nt)}T.clearLayerUpdates()}else e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ct,wt,j.data)}else e.texImage3D(a.TEXTURE_2D_ARRAY,0,z,j.width,j.height,j.depth,0,ct,wt,j.data);else if(T.isData3DTexture)at?(gt&&e.texStorage3D(a.TEXTURE_3D,Vt,z,j.width,j.height,j.depth),xt&&e.texSubImage3D(a.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ct,wt,j.data)):e.texImage3D(a.TEXTURE_3D,0,z,j.width,j.height,j.depth,0,ct,wt,j.data);else if(T.isFramebufferTexture){if(gt)if(at)e.texStorage2D(a.TEXTURE_2D,Vt,z,j.width,j.height);else{let nt=j.width,se=j.height;for(let Nt=0;Nt<Vt;Nt++)e.texImage2D(a.TEXTURE_2D,Nt,z,nt,se,0,ct,wt,null),nt>>=1,se>>=1}}else if(T.isHTMLTexture){if(typeof a.texElementSubImage2D=="function"){let nt=a.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==nt){nt.appendChild(j),u.add(T),nt.onpaint=re=>{let qe=re.changedElements;for(let an of u)qe.includes(an.image)&&(an.needsUpdate=!0)},nt.requestPaint();return}let se;try{se=nt.getElementImageDefaultSize(j)}catch(re){if(re.name!=="InvalidStateError")throw re;nt.requestPaint();return}let Nt=Math.ceil(se.width),vt=Math.ceil(se.height);if(Nt===0||vt===0)return;(gt||D.__width!==Nt||D.__height!==vt)&&(e.texImage2D(a.TEXTURE_2D,0,a.RGBA8,Nt,vt,0,a.RGBA,a.UNSIGNED_BYTE,null),D.__width=Nt,D.__height=vt),a.texElementSubImage2D(a.TEXTURE_2D,0,0,0,j,{width:Nt,height:vt}),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE)}}else if(it.length>0){if(at&&gt){let nt=jt(it[0]);e.texStorage2D(a.TEXTURE_2D,Vt,z,nt.width,nt.height)}for(let nt=0,se=it.length;nt<se;nt++)Z=it[nt],at?xt&&e.texSubImage2D(a.TEXTURE_2D,nt,0,0,ct,wt,Z):e.texImage2D(a.TEXTURE_2D,nt,z,ct,wt,Z);T.generateMipmaps=!1}else if(at){if(gt){let nt=jt(j);e.texStorage2D(a.TEXTURE_2D,Vt,z,nt.width,nt.height)}xt&&e.texSubImage2D(a.TEXTURE_2D,0,0,0,ct,wt,j)}else e.texImage2D(a.TEXTURE_2D,0,z,ct,wt,j);_(T)&&T.mipmapsAutoUpdate===!0&&S(et),ut.__version=lt.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function _i(D,T,V){if(T.image.length!==6)return;let et=ie(D,T),Q=T.source;e.bindTexture(a.TEXTURE_CUBE_MAP,D.__webglTexture,a.TEXTURE0+V);let lt=i.get(Q);if(Q.version!==lt.__version||et===!0){e.activeTexture(a.TEXTURE0+V);let ut=ue.getPrimaries(ue.workingColorSpace),J=T.colorSpace===Oi?null:ue.getPrimaries(T.colorSpace),j=T.colorSpace===Oi||ut===J?a.NONE:a.BROWSER_DEFAULT_WEBGL;e.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(a.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let ct=T.isCompressedTexture||T.image[0].isCompressedTexture,wt=T.image[0]&&T.image[0].isDataTexture,z=[];for(let vt=0;vt<6;vt++)!ct&&!wt?z[vt]=y(T.image[vt],!0,n.maxCubemapSize):z[vt]=wt?T.image[vt].image:T.image[vt],z[vt]=Gt(T,z[vt]);let Z=z[0],it=s.convert(T.format,T.colorSpace),at=s.convert(T.type),gt=b(T.internalFormat,it,at,T.normalized,T.colorSpace),xt=T.isVideoTexture!==!0,Vt=lt.__version===void 0||et===!0,nt=Q.dataReady,se=M(T,Z);ge(a.TEXTURE_CUBE_MAP,T);let Nt;if(T.isDepthTexture){if(gt=v(T.format===Rn,T.type),Vt)if(xt)e.texStorage2D(a.TEXTURE_CUBE_MAP,1,gt,Z.width,Z.height);else for(let vt=0;vt<6;vt++)e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,gt,Z.width,Z.height,0,it,at,null)}else if(ct){xt&&Vt&&e.texStorage2D(a.TEXTURE_CUBE_MAP,se,gt,Z.width,Z.height);for(let vt=0;vt<6;vt++){Nt=z[vt].mipmaps;for(let re=0;re<Nt.length;re++){let qe=Nt[re];T.format!==Ri?it!==null?xt?nt&&e.compressedTexSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re,0,0,qe.width,qe.height,it,qe.data):e.compressedTexImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re,gt,qe.width,qe.height,0,qe.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):xt?nt&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re,0,0,qe.width,qe.height,it,at,qe.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re,gt,qe.width,qe.height,0,it,at,qe.data)}}}else{if(Nt=T.mipmaps,xt&&Vt){Nt.length>0&&se++;let vt=jt(z[0]);e.texStorage2D(a.TEXTURE_CUBE_MAP,se,gt,vt.width,vt.height)}for(let vt=0;vt<6;vt++)if(wt){xt?nt&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,z[vt].width,z[vt].height,it,at,z[vt].data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,gt,z[vt].width,z[vt].height,0,it,at,z[vt].data);for(let re=0;re<Nt.length;re++){let an=Nt[re].image[vt].image;xt?nt&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re+1,0,0,an.width,an.height,it,at,an.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re+1,gt,an.width,an.height,0,it,at,an.data)}}else{xt?nt&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,it,at,z[vt]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,gt,it,at,z[vt]);for(let re=0;re<Nt.length;re++){let qe=Nt[re];xt?nt&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re+1,0,0,it,at,qe.image[vt]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+vt,re+1,gt,it,at,qe.image[vt])}}}_(T)&&T.mipmapsAutoUpdate===!0&&S(a.TEXTURE_CUBE_MAP),lt.__version=Q.version,T.onUpdate&&T.onUpdate(T)}D.__version=T.version}function xe(D,T,V,et,Q,lt){let ut=s.convert(V.format,V.colorSpace),J=s.convert(V.type),j=b(V.internalFormat,ut,J,V.normalized,V.colorSpace),ct=i.get(T),wt=i.get(V);if(wt.__renderTarget=T,!ct.__hasExternalTextures){let z=Math.max(1,T.width>>lt),Z=Math.max(1,T.height>>lt);Q===a.TEXTURE_3D||Q===a.TEXTURE_2D_ARRAY?e.texImage3D(Q,lt,j,z,Z,T.depth,0,ut,J,null):e.texImage2D(Q,lt,j,z,Z,0,ut,J,null)}e.bindFramebuffer(a.FRAMEBUFFER,D),ht(T)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,et,Q,wt.__webglTexture,0,Le(T)):(Q===a.TEXTURE_2D||Q>=a.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=a.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&a.framebufferTexture2D(a.FRAMEBUFFER,et,Q,wt.__webglTexture,lt),e.bindFramebuffer(a.FRAMEBUFFER,null)}function rn(D,T,V){if(a.bindRenderbuffer(a.RENDERBUFFER,D),T.depthBuffer){let et=T.depthTexture,Q=et&&et.isDepthTexture?et.type:null,lt=v(T.stencilBuffer,Q),ut=T.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;ht(T)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,Le(T),lt,T.width,T.height):V?a.renderbufferStorageMultisample(a.RENDERBUFFER,Le(T),lt,T.width,T.height):a.renderbufferStorage(a.RENDERBUFFER,lt,T.width,T.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,ut,a.RENDERBUFFER,D)}else{let et=T.textures;for(let Q=0;Q<et.length;Q++){let lt=et[Q],ut=s.convert(lt.format,lt.colorSpace),J=s.convert(lt.type),j=b(lt.internalFormat,ut,J,lt.normalized,lt.colorSpace);ht(T)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,Le(T),j,T.width,T.height):V?a.renderbufferStorageMultisample(a.RENDERBUFFER,Le(T),j,T.width,T.height):a.renderbufferStorage(a.RENDERBUFFER,j,T.width,T.height)}}a.bindRenderbuffer(a.RENDERBUFFER,null)}function ni(D,T,V){let et=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(a.FRAMEBUFFER,D),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=i.get(T.depthTexture);Q.__renderTarget=T;let lt=et?T.depthTexture.image[0]:T.depthTexture.image;(!Q.__webglTexture||lt.width!==T.width||lt.height!==T.height)&&(lt.width=T.width,lt.height=T.height,T.depthTexture.needsUpdate=!0),et?ot(T.depthTexture,0):mt(T.depthTexture,0);let ut=Q.__webglTexture,J=Le(T),j=et?a.TEXTURE_CUBE_MAP_POSITIVE_X+V:a.TEXTURE_2D,ct=T.depthTexture.format===Rn?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;if(T.depthTexture.format===wn)ht(T)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,ct,j,ut,0,J):a.framebufferTexture2D(a.FRAMEBUFFER,ct,j,ut,0);else if(T.depthTexture.format===Rn)ht(T)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,ct,j,ut,0,J):a.framebufferTexture2D(a.FRAMEBUFFER,ct,j,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Di(D){let T=i.get(D),V=D.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==D.depthTexture){let et=D.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),et){let Q=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,et.removeEventListener("dispose",Q)};et.addEventListener("dispose",Q),T.__depthDisposeCallback=Q}T.__boundDepthTexture=et}if(D.depthTexture&&!T.__autoAllocateDepthBuffer)if(V)for(let et=0;et<6;et++)ni(T.__webglFramebuffer[et],D,et);else D.texture.mipmaps.length>0?ni(T.__webglFramebuffer[0],D,0):ni(T.__webglFramebuffer,D,0);else if(V){T.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(a.FRAMEBUFFER,T.__webglFramebuffer[et]),T.__webglDepthbuffer[et]===void 0)T.__webglDepthbuffer[et]=a.createRenderbuffer(),rn(T.__webglDepthbuffer[et],D,!1);else{let Q=D.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,lt=T.__webglDepthbuffer[et];a.bindRenderbuffer(a.RENDERBUFFER,lt),a.framebufferRenderbuffer(a.FRAMEBUFFER,Q,a.RENDERBUFFER,lt)}}else if(D.texture.mipmaps.length>0?e.bindFramebuffer(a.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(a.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=a.createRenderbuffer(),rn(T.__webglDepthbuffer,D,!1);else{let Q=D.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,lt=T.__webglDepthbuffer;a.bindRenderbuffer(a.RENDERBUFFER,lt),a.framebufferRenderbuffer(a.FRAMEBUFFER,Q,a.RENDERBUFFER,lt)}e.bindFramebuffer(a.FRAMEBUFFER,null)}function Wi(D,T,V){let et=i.get(D);T!==void 0&&xe(et.__webglFramebuffer,D,D.texture,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,0),V!==void 0&&Di(D)}function qi(D){let T=D.texture,V=i.get(D),et=i.get(T);D.addEventListener("dispose",L),E(D);let Q=D.textures,lt=D.isWebGLCubeRenderTarget===!0,ut=Q.length>1;if(ut||(et.__webglTexture===void 0&&(et.__webglTexture=a.createTexture()),et.__version=T.version,r.memory.textures++),lt){V.__webglFramebuffer=[];for(let J=0;J<6;J++)if(T.mipmaps.length>0){V.__webglFramebuffer[J]=[];for(let j=0;j<T.mipmaps.length;j++)V.__webglFramebuffer[J][j]=a.createFramebuffer()}else V.__webglFramebuffer[J]=a.createFramebuffer()}else{if(T.mipmaps.length>0){V.__webglFramebuffer=[];for(let J=0;J<T.mipmaps.length;J++)V.__webglFramebuffer[J]=a.createFramebuffer()}else V.__webglFramebuffer=a.createFramebuffer();if(ut)for(let J=0,j=Q.length;J<j;J++){let ct=i.get(Q[J]);ct.__webglTexture===void 0&&(ct.__webglTexture=a.createTexture(),r.memory.textures++)}if(D.samples>0&&ht(D)===!1){V.__webglMultisampledFramebuffer=a.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(a.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let J=0;J<Q.length;J++){let j=Q[J];V.__webglColorRenderbuffer[J]=a.createRenderbuffer(),a.bindRenderbuffer(a.RENDERBUFFER,V.__webglColorRenderbuffer[J]);let ct=s.convert(j.format,j.colorSpace),wt=s.convert(j.type),z=b(j.internalFormat,ct,wt,j.normalized,j.colorSpace,D.isXRRenderTarget===!0),Z=Le(D);a.renderbufferStorageMultisample(a.RENDERBUFFER,Z,z,D.width,D.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+J,a.RENDERBUFFER,V.__webglColorRenderbuffer[J])}a.bindRenderbuffer(a.RENDERBUFFER,null),D.depthBuffer&&(V.__webglDepthRenderbuffer=a.createRenderbuffer(),rn(V.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(a.FRAMEBUFFER,null)}}if(lt){e.bindTexture(a.TEXTURE_CUBE_MAP,et.__webglTexture),ge(a.TEXTURE_CUBE_MAP,T);for(let J=0;J<6;J++)if(T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)xe(V.__webglFramebuffer[J][j],D,T,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else xe(V.__webglFramebuffer[J],D,T,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);_(T)?S(a.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&a.texParameteri(a.TEXTURE_CUBE_MAP,a.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let J=0,j=Q.length;J<j;J++){let ct=Q[J],wt=i.get(ct),z=a.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(z=D.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(z,wt.__webglTexture),ge(z,ct),xe(V.__webglFramebuffer,D,ct,a.COLOR_ATTACHMENT0+J,z,0),_(ct)&&S(z)}e.unbindTexture()}else{let J=a.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(J=D.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(J,et.__webglTexture),ge(J,T),T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)xe(V.__webglFramebuffer[j],D,T,a.COLOR_ATTACHMENT0,J,j);else xe(V.__webglFramebuffer,D,T,a.COLOR_ATTACHMENT0,J,0);_(T)?S(J):T.mipmaps.length>0&&a.texParameteri(J,a.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}D.depthBuffer&&Di(D)}function H(D){let T=D.textures;for(let V=0,et=T.length;V<et;V++){let Q=T[V];if(_(Q)&&Q.mipmapsAutoUpdate===!0){let lt=w(D),ut=i.get(Q).__webglTexture;e.bindTexture(lt,ut),S(lt),e.unbindTexture()}}}let Xi=[];function Ie(D){if(D.samples>0){if(ht(D)===!1){let T=D.textures,V=D.width,et=D.height,Q=a.COLOR_BUFFER_BIT,lt=D.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,ut=i.get(D),J=T.length>1;if(J)for(let ct=0;ct<T.length;ct++)e.bindFramebuffer(a.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+ct,a.RENDERBUFFER,null),e.bindFramebuffer(a.FRAMEBUFFER,ut.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+ct,a.TEXTURE_2D,null,0);e.bindFramebuffer(a.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),D.texture.mipmaps.length>0?e.bindFramebuffer(a.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(a.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ct=0;ct<T.length;ct++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(Q|=a.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(Q|=a.STENCIL_BUFFER_BIT)),J){a.framebufferRenderbuffer(a.READ_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.RENDERBUFFER,ut.__webglColorRenderbuffer[ct]);let wt=i.get(T[ct]).__webglTexture;a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,wt,0)}a.blitFramebuffer(0,0,V,et,0,0,V,et,Q,a.NEAREST),c===!0&&(Xi.length=0,Xi.push(a.COLOR_ATTACHMENT0+ct),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&Xi.push(lt),a.invalidateFramebuffer(a.READ_FRAMEBUFFER,Xi))}if(e.bindFramebuffer(a.READ_FRAMEBUFFER,null),e.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),J)for(let ct=0;ct<T.length;ct++){e.bindFramebuffer(a.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+ct,a.RENDERBUFFER,ut.__webglColorRenderbuffer[ct]);let wt=i.get(T[ct]).__webglTexture;e.bindFramebuffer(a.FRAMEBUFFER,ut.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+ct,a.TEXTURE_2D,wt,0)}e.bindFramebuffer(a.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&c){let T=D.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;a.invalidateFramebuffer(a.DRAW_FRAMEBUFFER,[T])}}}function Le(D){return Math.min(n.maxSamples,D.samples)}function ht(D){let T=i.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function $e(D){let T=r.render.frame;h.get(D)!==T&&(h.set(D,T),D.update())}function Gt(D,T){let V=D.colorSpace,et=D.format,Q=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||V!==bs&&V!==Oi&&(ue.getTransfer(V)===ve?(et!==Ri||Q!==Ai)&&Ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Wt("WebGLTextures: Unsupported texture color space:",V)),T}function jt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(l.width=D.naturalWidth||D.width,l.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(l.width=D.displayWidth,l.height=D.displayHeight):(l.width=D.width,l.height=D.height),l}this.allocateTextureUnit=St,this.resetTextureUnits=X,this.getTextureUnits=tt,this.setTextureUnits=rt,this.setTexture2D=mt,this.setTexture2DArray=Mt,this.setTexture3D=Ft,this.setTextureCube=ot,this.rebindTextures=Wi,this.setupRenderTarget=qi,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=Ie,this.setupDepthRenderbuffer=Di,this.setupFrameBufferTexture=xe,this.useMultisampledRTT=ht,this.dispose=N}function v1(a,t){function e(i,n=Oi){let s,r=ue.getTransfer(n);if(i===Ai)return a.UNSIGNED_BYTE;if(i===Ho)return a.UNSIGNED_SHORT_4_4_4_4;if(i===Go)return a.UNSIGNED_SHORT_5_5_5_1;if(i===Qc)return a.UNSIGNED_INT_5_9_9_9_REV;if(i===th)return a.UNSIGNED_INT_10F_11F_11F_REV;if(i===Jc)return a.BYTE;if(i===jc)return a.SHORT;if(i===fr)return a.UNSIGNED_SHORT;if(i===Oo)return a.INT;if(i===Bi)return a.UNSIGNED_INT;if(i===ci)return a.FLOAT;if(i===ki)return a.HALF_FLOAT;if(i===eh)return a.ALPHA;if(i===ih)return a.RGB;if(i===Ri)return a.RGBA;if(i===wn)return a.DEPTH_COMPONENT;if(i===Rn)return a.DEPTH_STENCIL;if(i===nh)return a.RED;if(i===Vo)return a.RED_INTEGER;if(i===as)return a.RG;if(i===Wo)return a.RG_INTEGER;if(i===qo)return a.RGBA_INTEGER;if(i===ra||i===aa||i===oa||i===la)if(r===ve)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ra)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===aa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===la)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ra)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===aa)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===la)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Xo||i===$o||i===Yo||i===Ko)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Xo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===$o)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Yo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ko)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Zo||i===Jo||i===jo||i===Qo||i===tl||i===ca||i===el)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Zo||i===Jo)return r===ve?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===jo)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===Qo)return s.COMPRESSED_R11_EAC;if(i===tl)return s.COMPRESSED_SIGNED_R11_EAC;if(i===ca)return s.COMPRESSED_RG11_EAC;if(i===el)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===il||i===nl||i===sl||i===rl||i===al||i===ol||i===ll||i===cl||i===hl||i===ul||i===fl||i===dl||i===pl||i===ml)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===il)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===nl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===rl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===al)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ol)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ll)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===cl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ul)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===fl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===dl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===pl)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ml)return r===ve?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===gl||i===xl||i===vl)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===gl)return r===ve?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===xl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===vl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yl||i===_l||i===ha||i===bl)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===yl)return s.COMPRESSED_RED_RGTC1_EXT;if(i===_l)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ha)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===bl)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ps?a.UNSIGNED_INT_24_8:a[i]!==void 0?a[i]:null}return{convert:e}}var y1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Sh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Xr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new ti({vertexShader:y1,fragmentShader:_1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Xt(new oi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},wh=class extends Tn{constructor(t,e){super();let i=this,n=null,s=1,r=null,o="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new Sh,m={},y=e.getContextAttributes(),_=null,S=null,w=[],b=[],v=new Dt,M=null,E=null,A=new ri;A.viewport=new Qt;let P=new ri;P.viewport=new Qt;let L=[A,P],C=new Uo,I=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let mt=w[K];return mt===void 0&&(mt=new sr,w[K]=mt),mt.getTargetRaySpace()},this.getControllerGrip=function(K){let mt=w[K];return mt===void 0&&(mt=new sr,w[K]=mt),mt.getGripSpace()},this.getHand=function(K){let mt=w[K];return mt===void 0&&(mt=new sr,w[K]=mt),mt.getHandSpace()};function U(K){let mt=b.indexOf(K.inputSource);if(mt===-1)return;let Mt=w[mt];Mt!==void 0&&(Mt.update(K.inputSource,K.frame,l||r),Mt.dispatchEvent({type:K.type,data:K.inputSource}))}function F(){n.removeEventListener("select",U),n.removeEventListener("selectstart",U),n.removeEventListener("selectend",U),n.removeEventListener("squeeze",U),n.removeEventListener("squeezestart",U),n.removeEventListener("squeezeend",U),n.removeEventListener("end",F),n.removeEventListener("inputsourceschange",k);for(let K=0;K<w.length;K++){let mt=b[K];mt!==null&&(b[K]=null,w[K].disconnect(mt))}I=null,N=null,g.reset();for(let K in m)delete m[K];if(t.setRenderTarget(_),d=null,f=null,u=null,n=null,S=null,St.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(v.width,v.height,!1),E!==null){let K=E.camera;K.fov=E.fov,K.zoom=E.zoom,K.updateProjectionMatrix(),E=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&Ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(K){if(n=K,n!==null){if(_=t.getRenderTarget(),n.addEventListener("select",U),n.addEventListener("selectstart",U),n.addEventListener("selectend",U),n.addEventListener("squeeze",U),n.addEventListener("squeezestart",U),n.addEventListener("squeezeend",U),n.addEventListener("end",F),n.addEventListener("inputsourceschange",k),y.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,Ft=null,ot=null;y.depth&&(ot=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=y.stencil?Rn:wn,Ft=y.stencil?Ps:Bi);let Ht={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:s};u=this.getBinding(),f=u.createProjectionLayer(Ht),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),S=new Mi(f.textureWidth,f.textureHeight,{format:Ri,type:Ai,depthTexture:new pn(f.textureWidth,f.textureHeight,Ft,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Mt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(n,e,Mt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),S=new Mi(d.framebufferWidth,d.framebufferHeight,{format:Ri,type:Ai,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await n.requestReferenceSpace(o),St.setContext(n),St.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function k(K){for(let mt=0;mt<K.removed.length;mt++){let Mt=K.removed[mt],Ft=b.indexOf(Mt);Ft>=0&&(b[Ft]=null,w[Ft].disconnect(Mt))}for(let mt=0;mt<K.added.length;mt++){let Mt=K.added[mt],Ft=b.indexOf(Mt);if(Ft===-1){for(let Ht=0;Ht<w.length;Ht++)if(Ht>=b.length){b.push(Mt),Ft=Ht;break}else if(b[Ht]===null){b[Ht]=Mt,Ft=Ht;break}if(Ft===-1)break}let ot=w[Ft];ot&&ot.connect(Mt)}}function G(K,mt){mt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(mt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(n===null)return;let mt=K.near,Mt=K.far;g.texture!==null&&(g.depthNear>0&&(mt=g.depthNear),g.depthFar>0&&(Mt=g.depthFar)),C.near=P.near=A.near=mt,C.far=P.far=A.far=Mt,(I!==C.near||N!==C.far)&&(n.updateRenderState({depthNear:C.near,depthFar:C.far}),I=C.near,N=C.far),C.layers.mask=K.layers.mask|6,A.layers.mask=C.layers.mask&-5,P.layers.mask=C.layers.mask&-3;let Ft=K.parent,ot=C.cameras;G(C,Ft);for(let Ht=0;Ht<ot.length;Ht++)G(ot[Ht],Ft);C.projectionMatrix.copy(A.projectionMatrix),C.projectionMatrixInverse.copy(A.projectionMatrixInverse),E===null&&K.isPerspectiveCamera&&(E={camera:K,fov:K.fov,zoom:K.zoom}),X(K,C,Ft)};function X(K,mt,Mt){Mt===null?K.matrix.copy(mt.matrixWorld):(K.matrix.copy(Mt.matrixWorld),K.matrix.invert(),K.matrix.multiply(mt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(mt.projectionMatrix),K.projectionMatrixInverse.copy(mt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=go*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(K){c=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(C)},this.getCameraTexture=function(K){return m[K]};let tt=null;function rt(K,mt){if(h=mt.getViewerPose(l||r),p=mt,h!==null){let Mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(S,d.framebuffer),t.setRenderTarget(S));let Ft=!1;Mt.length!==C.cameras.length&&(C.cameras.length=0,Ft=!0);for(let kt=0;kt<Mt.length;kt++){let ge=Mt[kt],ie=null;if(d!==null)ie=d.getViewport(ge);else{let ze=u.getViewSubImage(f,ge);ie=ze.viewport,kt===0&&(t.setRenderTargetTextures(S,ze.colorTexture,ze.depthStencilTexture),t.setRenderTarget(S))}let Jt=L[kt];Jt===void 0&&(Jt=new ri,Jt.layers.enable(kt),Jt.viewport=new Qt,L[kt]=Jt),Jt.matrix.fromArray(ge.transform.matrix),Jt.matrix.decompose(Jt.position,Jt.quaternion,Jt.scale),Jt.projectionMatrix.fromArray(ge.projectionMatrix),Jt.projectionMatrixInverse.copy(Jt.projectionMatrix).invert(),Jt.viewport.set(ie.x,ie.y,ie.width,ie.height),kt===0&&(C.matrix.copy(Jt.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),Ft===!0&&C.cameras.push(Jt)}let ot=n.enabledFeatures;if(ot&&ot.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let kt=u.getDepthInformation(Mt[0]);kt&&kt.isValid&&kt.texture&&g.init(kt,n.renderState)}if(ot&&ot.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let kt=0;kt<Mt.length;kt++){let ge=Mt[kt].camera;if(ge){let ie=m[ge];ie||(ie=new Xr,m[ge]=ie);let Jt=u.getCameraImage(ge);ie.sourceTexture=Jt}}}}for(let Mt=0;Mt<w.length;Mt++){let Ft=b[Mt],ot=w[Mt];Ft!==null&&ot!==void 0&&ot.update(Ft,mt,l||r)}tt&&tt(K,mt),mt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:mt}),p=null}let St=new qf;St.setAnimationLoop(rt),this.setAnimationLoop=function(K){tt=K},this.dispose=function(){}}},b1=new le,ed=new Kt;ed.set(-1,0,0,0,1,0,0,0,1);function M1(a,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,hh(a)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function n(g,m,y,_,S){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(g,m):m.isMeshLambertMaterial?(s(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(g,m),u(g,m)):m.isMeshPhongMaterial?(s(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,S)):m.isMeshMatcapMaterial?(s(g,m),p(g,m)):m.isMeshDepthMaterial?s(g,m):m.isMeshDistanceMaterial?(s(g,m),x(g,m)):m.isMeshNormalMaterial?s(g,m):m.isLineBasicMaterial?(r(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?c(g,m,y,_):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===li&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===li&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),_=y.envMap,S=y.envMapRotation;_&&(g.envMap.value=_,g.envMapRotation.value.setFromMatrix4(b1.makeRotationFromEuler(S)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(ed),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function r(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,y,_){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=_*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===li&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function S1(a,t,e,i){let n={},s={};function r(y,_){let S=_.program;i.uniformBlockBinding(y,S,n[y.id])}function o(y,_){let S=n[y.id];S===void 0&&(p(y),S=c(y),n[y.id]=S,y.addEventListener("dispose",g));let w=_.program;i.updateUBOMapping(y,w);let b=t.render.frame;s[y.id]!==b&&(l(y),s[y.id]=b)}function c(y){let _=a.createBuffer(),S=y.__size,w=y.usage;return a.bindBuffer(a.UNIFORM_BUFFER,_),a.bufferData(a.UNIFORM_BUFFER,S,w),a.bindBuffer(a.UNIFORM_BUFFER,null),_}function l(y){let _=n[y.id],S=y.uniforms,w=y.__cache;a.bindBuffer(a.UNIFORM_BUFFER,_);for(let b=0,v=S.length;b<v;b++){let M=S[b];if(Array.isArray(M))for(let E=0,A=M.length;E<A;E++)h(M[E],b,E,w);else h(M,b,0,w)}a.bindBuffer(a.UNIFORM_BUFFER,null)}function h(y,_,S,w){if(f(y,_,S,w)===!0){let b=y.__offset,v=y.value;if(Array.isArray(v)){let M=0;for(let E=0;E<v.length;E++){let A=v[E],P=x(A,!0);u(A,y.__data,M),M+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);a.bufferSubData(a.UNIFORM_BUFFER,b,y.__data)}}function u(y,_,S){typeof y=="number"||typeof y=="boolean"?_[S]=y:y.isMatrix3?(_[S]=y.elements[0],_[S+1]=y.elements[1],_[S+2]=y.elements[2],_[S+3]=0,_[S+4]=y.elements[3],_[S+5]=y.elements[4],_[S+6]=y.elements[5],_[S+7]=0,_[S+8]=y.elements[6],_[S+9]=y.elements[7],_[S+10]=y.elements[8],_[S+11]=0):ArrayBuffer.isView(y)?_.set(y.subarray(0,_.length-S),S):y.toArray(_,S)}function f(y,_,S,w){let b=y.value,v=_+"_"+S;if(Array.isArray(b)){w[v]===void 0&&(w[v]=[]);let M=w[v],E=!1;for(let A=0;A<b.length;A++)d(b[A],M,A)===!0&&(E=!0);return E}return d(b,w,v)}function d(y,_,S){if(_[S]===void 0)return typeof y=="number"||typeof y=="boolean"?_[S]=y:ArrayBuffer.isView(y)?_[S]=y.slice():_[S]=y.clone(),!0;{let w=_[S];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return _[S]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function p(y){let _=y.uniforms,S=0,w=16;for(let v=0,M=_.length;v<M;v++){let E=Array.isArray(_[v])?_[v]:[_[v]];for(let A=0,P=E.length;A<P;A++){let L=E[A],C=Array.isArray(L.value)?L.value:[L.value],I=Array.isArray(_[v])||Array.isArray(L.value),N=S;for(let F=0,k=C.length;F<k;F++){let G=C[F],X=x(G,I),tt=S%w,rt=tt%X.boundary,St=tt+rt;S+=rt,St!==0&&w-St<X.storage&&(S+=w-St),F===0&&(N=S),S+=X.storage}let U=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new U((S-N)/Float32Array.BYTES_PER_ELEMENT),L.__offset=N}}let b=S%w;return b>0&&(S+=w-b),y.__size=S,y.__cache={},this}function x(y,_){let S={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(S.boundary=4,S.storage=4):y.isVector2?(S.boundary=8,S.storage=8):y.isVector3||y.isColor?(S.boundary=16,S.storage=12):y.isVector4?(S.boundary=16,S.storage=16):y.isMatrix3?(S.boundary=16,S.storage=48):y.isMatrix4?(S.boundary=16,S.storage=64):y.isTexture?Ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(S.boundary=16,S.storage=y.byteLength):Ot("WebGLRenderer: Unsupported uniform value type.",y),_===!0&&(S.boundary=16,S.storage=Math.ceil(S.storage/16)*16),S}function g(y){let _=y.target;_.removeEventListener("dispose",g),a.deleteBuffer(n[_.id]),delete n[_.id],delete s[_.id]}function m(){for(let y in n)a.deleteBuffer(n[y]);n={},s={}}return{bind:r,update:o,dispose:m}}var w1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Cn=null;function T1(){return Cn===null&&(Cn=new Ms(w1,16,16,as,ki),Cn.name="DFG_LUT",Cn.minFilter=Qe,Cn.magFilter=Qe,Cn.wrapS=Yi,Cn.wrapT=Yi,Cn.generateMipmaps=!1,Cn.needsUpdate=!0),Cn}var Al=class{constructor(t={}){let{canvas:e=gf(),context:i=null,depth:n=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Ai}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=r;let x=d,g=new Set([qo,Wo,Vo]),m=new Set([Ai,Bi,fr,Ps,Ho,Go]),y=new Uint32Array(4),_=new Int32Array(4),S={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,b=null,v=[],M=[],E=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ji,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,L=null,C=null,I=null,N=null;this._outputColorSpace=si;let U=0,F=0,k=null,G=-1,X=null,tt=new Qt,rt=new Qt,St=null,K=new Ct(0),mt=0,Mt=e.width,Ft=e.height,ot=1,Ht=null,ke=null,kt=new Qt(0,0,Mt,Ft),ge=new Qt(0,0,Mt,Ft),ie=!1,Jt=new ts,ze=new bo,Pe=!1,_i=!1,xe=new le,rn=new O,ni=new Qt,Di={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Wi=!1;function qi(){return k===null?ot:1}let H=i;function Xi(R,B){return e.getContext(R,B)}let Ie,Le,ht,$e,Gt,jt,D,T,V,et,Q,lt,ut,J,j,ct,wt,z,Z,it,at,gt,xt;try{let R={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",se,!1),e.addEventListener("webglcontextrestored",Nt,!1),e.addEventListener("webglcontextcreationerror",vt,!1),H===null){let B="webgl2";if(H=Xi(B,R),H===null)throw Xi(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Vt()}catch(R){throw e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),Wt("WebGLRenderer: "+R.message),R}function Vt(){Ie=new zg(H),Ie.init(),at=new v1(H,Ie),Le=new Tg(H,Ie,t,at),ht=new g1(H,Ie),Le.reversedDepthBuffer&&f&&ht.buffers.depth.setReversed(!0),C=H.createFramebuffer(),I=H.createFramebuffer(),N=H.createFramebuffer(),$e=new kg(H),Gt=new i1,jt=new x1(H,Ie,ht,Gt,Le,at,$e),D=new Fg(A),T=new Bp(H),gt=new Sg(H,T),V=new Ug(H,T,$e,gt),et=new Hg(H,V,T,gt,$e),z=new Og(H,Le,jt),j=new Eg(Gt),Q=new e1(A,D,Ie,Le,gt,j),lt=new M1(A,Gt),ut=new s1,J=new h1(Ie),wt=new Mg(A,D,ht,et,p,c),ct=new m1(A,et,Le),xt=new S1(H,$e,Le,ht),Z=new wg(H,Ie,$e),it=new Bg(H,Ie,$e),$e.programs=Q.programs,A.capabilities=Le,A.extensions=Ie,A.properties=Gt,A.renderLists=ut,A.shadowMap=ct,A.state=ht,A.info=$e}x!==Ai&&(E=new Vg(x,e.width,e.height,o,n,s));let nt=new wh(A,H);this.xr=nt,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let R=Ie.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=Ie.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return ot},this.setPixelRatio=function(R){R===void 0||R===ot||(ot=R,this.setSize(Mt,Ft,!1))},this.getSize=function(R){return R.set(Mt,Ft)},this.setSize=function(R,B,$=!0){if(nt.isPresenting){Ot("WebGLRenderer: Can't change size while VR device is presenting.");return}Mt=R,Ft=B,e.width=Math.floor(R*ot),e.height=Math.floor(B*ot),$===!0&&(e.style.width=R+"px",e.style.height=B+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,R,B)},this.getDrawingBufferSize=function(R){return R.set(Mt*ot,Ft*ot).floor()},this.setDrawingBufferSize=function(R,B,$){Mt=R,Ft=B,ot=$,e.width=Math.floor(R*$),e.height=Math.floor(B*$),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,R,B)},this.setEffects=function(R){if(x===Ai){Wt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let B=0;B<R.length;B++)if(R[B].isOutputPass===!0){Ot("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(tt)},this.getViewport=function(R){return R.copy(kt)},this.setViewport=function(R,B,$,W){R.isVector4?kt.set(R.x,R.y,R.z,R.w):kt.set(R,B,$,W),ht.viewport(tt.copy(kt).multiplyScalar(qi()).round())},this.getScissor=function(R){return R.copy(ge)},this.setScissor=function(R,B,$,W){R.isVector4?ge.set(R.x,R.y,R.z,R.w):ge.set(R,B,$,W),ht.scissor(rt.copy(ge).multiplyScalar(qi()).round())},this.getScissorTest=function(){return ie},this.setScissorTest=function(R){ht.setScissorTest(ie=R)},this.setOpaqueSort=function(R){Ht=R},this.setTransparentSort=function(R){ke=R},this.getClearColor=function(R){return R.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor(...arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha(...arguments)},this.clear=function(R=!0,B=!0,$=!0){let W=0;if(R){let q=!1;if(k!==null){let ft=k.texture.format;q=g.has(ft)}if(q){let ft=k.texture.type,Tt=m.has(ft),dt=wt.getClearColor(),bt=wt.getClearAlpha(),Ut=dt.r,qt=dt.g,he=dt.b;Tt?(y[0]=Ut,y[1]=qt,y[2]=he,y[3]=bt,H.clearBufferuiv(H.COLOR,0,y)):(_[0]=Ut,_[1]=qt,_[2]=he,_[3]=bt,H.clearBufferiv(H.COLOR,0,_))}else W|=H.COLOR_BUFFER_BIT}B&&(W|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(W|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&H.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),L=R},this.dispose=function(){e.removeEventListener("webglcontextlost",se,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),E!==null&&E.dispose(),wt.dispose(),ut.dispose(),J.dispose(),jt.dispose(),Gt.dispose(),D.dispose(),et.dispose(),V.dispose(),gt.dispose(),xt.dispose(),Q.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Yh),nt.removeEventListener("sessionend",Kh),ds.stop()};function se(R){R.preventDefault(),lh("WebGLRenderer: Context Lost."),P=!0}function Nt(){lh("WebGLRenderer: Context Restored."),P=!1;let R=$e.autoReset,B=ct.enabled,$=ct.autoUpdate,W=ct.needsUpdate,q=ct.type;Vt(),$e.autoReset=R,ct.enabled=B,ct.autoUpdate=$,ct.needsUpdate=W,ct.type=q}function vt(R){Wt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function re(R){let B=R.target;B.removeEventListener("dispose",re),qe(B)}function qe(R){an(R),Gt.remove(R)}function an(R){let B=Gt.get(R).programs;B!==void 0&&(B.forEach(function($){Q.releaseProgram($)}),(R.isShaderMaterial||R.isNodeMaterial)&&Q.releaseShaderCache(R))}this.renderBufferDirect=function(R,B,$,W,q,ft){B===null&&(B=Di);let Tt=q.isMesh&&q.matrixWorld.determinantAffine()<0,dt=Gd(R,B,$,W,q);ht.setMaterial(W,Tt);let bt=$.index,Ut=1;if(W.wireframe===!0){if(bt=V.getWireframeAttribute($),bt===void 0)return;Ut=2}let qt=$.drawRange,he=$.attributes.position,Lt=qt.start*Ut,ae=(qt.start+qt.count)*Ut;ft!==null&&(Lt=Math.max(Lt,ft.start*Ut),ae=Math.min(ae,(ft.start+ft.count)*Ut)),bt!==null?(Lt=Math.max(Lt,0),ae=Math.min(ae,bt.count)):he!=null&&(Lt=Math.max(Lt,0),ae=Math.min(ae,he.count));let Oe=ae-Lt;if(Oe<0||Oe===1/0)return;gt.setup(q,W,dt,$,bt);let we,Se=Z;if(bt!==null&&(we=T.get(bt),Se=it,Se.setIndex(we)),q.isMesh)W.wireframe===!0?(ht.setLineWidth(W.wireframeLinewidth*qi()),Se.setMode(H.LINES)):Se.setMode(H.TRIANGLES);else if(q.isLine){let fi=W.linewidth;fi===void 0&&(fi=1),ht.setLineWidth(fi*qi()),q.isLineSegments?Se.setMode(H.LINES):q.isLineLoop?Se.setMode(H.LINE_LOOP):Se.setMode(H.LINE_STRIP)}else q.isPoints?Se.setMode(H.POINTS):q.isSprite&&Se.setMode(H.TRIANGLES);if(q.isBatchedMesh)if(Ie.get("WEBGL_multi_draw"))Se.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let fi=q._multiDrawStarts,Et=q._multiDrawCounts,bi=q._multiDrawCount,me=bt?T.get(bt).bytesPerElement:1,ps=Gt.get(W).currentProgram.getUniforms();for(let di=0;di<bi;di++)ps.setValue(H,"_gl_DrawID",di),Se.render(fi[di]/me,Et[di])}else if(q.isInstancedMesh)Se.renderInstances(Lt,Oe,q.count);else if($.isInstancedBufferGeometry){let fi=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Et=Math.min($.instanceCount,fi);Se.renderInstances(Lt,Oe,Et)}else Se.render(Lt,Oe)};function $h(R,B,$,W){L!==null&&R.isNodeMaterial&&L.setObject(W,R),Pe===!0&&j.setState(R,$,!1),R.transparent===!0&&R.side===He&&R.forceSinglePass===!1?(R.side=li,R.needsUpdate=!0,Ar(R,B,W),R.side=ss,R.needsUpdate=!0,Ar(R,B,W),R.side=He):Ar(R,B,W)}this.compile=function(R,B,$=null){$===null&&($=R),L!==null&&L.renderStart(R,B,$),b=J.get($),b.init(B),M.push(b),$.traverseVisible(function(q){q.isLight&&q.layers.test(B.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),R!==$&&R.traverseVisible(function(q){q.isLight&&q.layers.test(B.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),b.setupLights(),L!==null&&L.updateLights(b.state.lightsArray),_i=this.localClippingEnabled,Pe=j.init(this.clippingPlanes,_i),Pe===!0&&j.setGlobalState(this.clippingPlanes,B),L!==null&&ct.render(b.state.shadowsArray,$,B);let W=new Set;return R.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let ft=q.material;if(ft)if(Array.isArray(ft))for(let Tt=0;Tt<ft.length;Tt++){let dt=ft[Tt];$h(dt,$,B,q),W.add(dt)}else $h(ft,$,B,q),W.add(ft)}),b=M.pop(),L!==null&&L.renderEnd(),W},this.compileAsync=function(R,B,$=null){let W=this.compile(R,B,$);return new Promise(q=>{function ft(){if(W.forEach(function(Tt){let bt=Gt.get(Tt).currentProgram;(bt===void 0||bt.isReady())&&W.delete(Tt)}),W.size===0){q(R);return}setTimeout(ft,10)}Ie.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let tc=null;function Od(R){tc&&tc(R)}function Yh(){ds.stop()}function Kh(){ds.start()}let ds=new qf;ds.setAnimationLoop(Od),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(R){tc=R,nt.setAnimationLoop(R),R===null?ds.stop():ds.start()},nt.addEventListener("sessionstart",Yh),nt.addEventListener("sessionend",Kh),this.render=function(R,B){if(B!==void 0&&B.isCamera!==!0){Wt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(R,B);let $=nt.enabled===!0&&nt.isPresenting===!0,W=E!==null&&(k===null||$)&&E.begin(A,k);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(B),B=nt.getCamera()),R.isScene===!0&&R.onBeforeRender(A,R,B,k),b=J.get(R,M.length),b.init(B),b.state.textureUnits=jt.getTextureUnits(),M.push(b),xe.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?ze.setFromArrayCamera(B):Jt.setFromProjectionMatrix(xe,Ki,B.reversedDepth),_i=this.localClippingEnabled,Pe=j.init(this.clippingPlanes,_i),w=ut.get(R,v.length),w.init(),v.push(w),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let Tt=A.xr.getDepthSensingMesh();Tt!==null&&ec(Tt,B,-1/0,A.sortObjects)}ec(R,B,0,A.sortObjects),w.finish(),L!==null&&L.updateLights(b.state.lightsArray),A.sortObjects===!0&&w.sort(Ht,ke),Wi=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,Wi&&wt.addToRenderList(w,R),this.info.autoReset===!0&&this.info.reset(),Pe===!0&&j.beginShadows();let q=b.state.shadowsArray;if(ct.render(q,R,B),Pe===!0&&j.endShadows(),(W&&E.hasRenderPass())===!1){let Tt=w.opaque,dt=w.transmissive;if(b.setupLights(),B.isArrayCamera){let bt=B.cameras;if(dt.length>0)for(let Ut=0,qt=bt.length;Ut<qt;Ut++){let he=bt[Ut];Jh(Tt,dt,R,he)}Wi&&wt.render(R);for(let Ut=0,qt=bt.length;Ut<qt;Ut++){let he=bt[Ut];Zh(w,R,he,he.viewport)}}else dt.length>0&&Jh(Tt,dt,R,B),Wi&&wt.render(R),Zh(w,R,B)}k!==null&&F===0&&(jt.updateMultisampleRenderTarget(k),jt.updateRenderTargetMipmap(k)),W&&E.end(A),R.isScene===!0&&R.onAfterRender(A,R,B),gt.resetDefaultState(),G=-1,X=null,M.pop(),M.length>0?(b=M[M.length-1],jt.setTextureUnits(b.state.textureUnits),Pe===!0&&j.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,L!==null&&L.renderEnd()};function ec(R,B,$,W){if(R.visible===!1)return;if(R.layers.test(B.layers)){if(R.isGroup)$=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(B);else if(R.isLight)b.pushLight(R),R.castShadow&&b.pushShadow(R);else if(R.isSprite){let Tt=B.isArrayCamera?ze:Jt;if(!R.frustumCulled||R.intersectsFrustum(Tt)){W&&ni.setFromMatrixPosition(R.matrixWorld).applyMatrix4(xe);let dt=et.update(R),bt=R.material;bt.visible&&w.push(R,dt,bt,$,ni.z,null,B)}}else if(R.isMesh||R.isLine||R.isPoints){let Tt=B.isArrayCamera?ze:Jt;if(!R.frustumCulled||R.intersectsFrustum(Tt)){let dt=et.update(R),bt=R.material;if(W&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ni.copy(R.boundingSphere.center)):(dt.boundingSphere===null&&dt.computeBoundingSphere(),ni.copy(dt.boundingSphere.center)),ni.applyMatrix4(R.matrixWorld).applyMatrix4(xe)),Array.isArray(bt)){let Ut=dt.groups;for(let qt=0,he=Ut.length;qt<he;qt++){let Lt=Ut[qt],ae=bt[Lt.materialIndex];ae&&ae.visible&&w.push(R,dt,ae,$,ni.z,Lt,B)}}else bt.visible&&w.push(R,dt,bt,$,ni.z,null,B)}}}let ft=R.children;for(let Tt=0,dt=ft.length;Tt<dt;Tt++)ec(ft[Tt],B,$,W)}function Zh(R,B,$,W){let{opaque:q,transmissive:ft,transparent:Tt}=R;b.setupLightsView($),Pe===!0&&j.setGlobalState(A.clippingPlanes,$),W&&ht.viewport(tt.copy(W)),q.length>0&&Ra(q,B,$),ft.length>0&&Ra(ft,B,$),Tt.length>0&&Ra(Tt,B,$),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function Jh(R,B,$,W){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[W.id]===void 0){let Lt=Ie.has("EXT_color_buffer_half_float")||Ie.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[W.id]=new Mi(1,1,{generateMipmaps:!0,type:Lt?ki:Ai,minFilter:mn,samples:Math.max(4,Le.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ue.workingColorSpace})}let ft=b.state.transmissionRenderTarget[W.id],Tt=W.viewport||tt;ft.setSize(Tt.z*A.transmissionResolutionScale,Tt.w*A.transmissionResolutionScale);let dt=A.getRenderTarget(),bt=A.getActiveCubeFace(),Ut=A.getActiveMipmapLevel();A.setRenderTarget(ft),A.getClearColor(K),mt=A.getClearAlpha(),mt<1&&A.setClearColor(16777215,.5),A.clear(),Wi&&wt.render($);let qt=A.toneMapping;A.toneMapping=ji;let he=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),b.setupLightsView(W),Pe===!0&&j.setGlobalState(A.clippingPlanes,W),Ra(R,$,W),jt.updateMultisampleRenderTarget(ft),jt.updateRenderTargetMipmap(ft),Ie.has("WEBGL_multisampled_render_to_texture")===!1){let Lt=!1;for(let ae=0,Oe=B.length;ae<Oe;ae++){let we=B[ae],{object:Se,geometry:fi,material:Et,group:bi}=we;if(Et.side===He&&Se.layers.test(W.layers)){let me=Et.side;Et.side=li,Et.needsUpdate=!0,jh(Se,$,W,fi,Et,bi),Et.side=me,Et.needsUpdate=!0,Lt=!0}}Lt===!0&&(jt.updateMultisampleRenderTarget(ft),jt.updateRenderTargetMipmap(ft))}A.setRenderTarget(dt,bt,Ut),A.setClearColor(K,mt),he!==void 0&&(W.viewport=he),A.toneMapping=qt}function Ra(R,B,$){let W=B.isScene===!0?B.overrideMaterial:null;for(let q=0,ft=R.length;q<ft;q++){let Tt=R[q],{object:dt,geometry:bt,group:Ut}=Tt,qt=Tt.material;qt.allowOverride===!0&&W!==null&&(qt=W),dt.layers.test($.layers)&&jh(dt,B,$,bt,qt,Ut)}}function jh(R,B,$,W,q,ft){L!==null&&q.isNodeMaterial&&L.setObject(R,q),R.onBeforeRender(A,B,$,W,q,ft),R.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),q.onBeforeRender(A,B,$,W,R,ft),q.transparent===!0&&q.side===He&&q.forceSinglePass===!1?(q.side=li,q.needsUpdate=!0,A.renderBufferDirect($,B,W,q,R,ft),q.side=ss,q.needsUpdate=!0,A.renderBufferDirect($,B,W,q,R,ft),q.side=He):A.renderBufferDirect($,B,W,q,R,ft),R.onAfterRender(A,B,$,W,q,ft)}function Qh(R){let B=0;for(let $ of R)$.texture!==null&&B++;return B}function Ar(R,B,$){B.isScene!==!0&&(B=Di);let W=Gt.get(R),q=b.state.lights,ft=b.state.shadowsArray,Tt=q.state.version,dt=Q.getParameters(R,q.state,ft,B,$,b.state.lightProbeGridArray),bt=Q.getProgramCacheKey(dt),Ut=W.programs;W.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?B.environment:null,W.fog=B.fog;let qt=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;W.envMap=D.get(R.envMap||W.environment,qt),W.envMapRotation=W.environment!==null&&R.envMap===null?B.environmentRotation:R.envMapRotation,Ut===void 0&&(R.addEventListener("dispose",re),Ut=new Map,W.programs=Ut,W.programVariants=new Map);let he=Ut.get(bt);if(he!==void 0){if(W.currentProgram===he&&W.lightsStateVersion===Tt)return eu(R,dt),he}else dt.uniforms=Q.getUniforms(R),L!==null&&R.isNodeMaterial&&L.build(R,$,dt),R.onBeforeCompile(dt,A),he=Q.acquireProgram(dt,bt),Ut.set(bt,he),W.uniforms=dt.uniforms;let Lt=W.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Lt.clippingPlanes=j.uniform),eu(R,dt),W.needsLights=Wd(R),W.lightsStateVersion=Tt,W.needsLights&&(Lt.ambientLightColor.value=q.state.ambient,Lt.sunLights.value=q.state.sun,Lt.sunLightShadows.value=q.state.sunShadow,Lt.directionalLights.value=q.state.directional,Lt.directionalLightShadows.value=q.state.directionalShadow,Lt.spotLights.value=q.state.spot,Lt.spotLightShadows.value=q.state.spotShadow,Lt.rectAreaLights.value=q.state.rectArea,Lt.ltc_1.value=q.state.rectAreaLTC1,Lt.ltc_2.value=q.state.rectAreaLTC2,Lt.pointLights.value=q.state.point,Lt.pointLightShadows.value=q.state.pointShadow,Lt.hemisphereLights.value=q.state.hemi,Lt.sunShadowMatrix.value=q.state.sunShadowMatrix,Lt.sunShadowCascade.value=q.state.sunShadowCascade,Lt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Lt.spotLightMatrix.value=q.state.spotLightMatrix,Lt.spotLightMap.value=q.state.spotLightMap,Lt.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=Qh(b.state.lightProbeGridArray),W.currentProgram=he,W.uniformsList=null,he}function Hd(R,B,$,W,q){let ft=Gt.get(R),Tt=ft.currentProgram.id+","+W+","+q,dt=ft.programVariants.get(Tt);return dt===void 0?(dt=Ar(R,B,$),ft.programVariants.set(Tt,dt)):(ft.currentProgram=dt,ft.uniformsList=null,ft.outputColorSpace=W,ft.toneMapping=q),dt}function tu(R){if(R.uniformsList===null){let B=R.currentProgram.getUniforms();R.uniformsList=pr.seqWithValue(B.seq,R.uniforms)}return R.uniformsList}function eu(R,B){let $=Gt.get(R);$.outputColorSpace=B.outputColorSpace,$.batching=B.batching,$.batchingColor=B.batchingColor,$.instancing=B.instancing,$.instancingColor=B.instancingColor,$.instancingMorph=B.instancingMorph,$.skinning=B.skinning,$.morphTargets=B.morphTargets,$.morphNormals=B.morphNormals,$.morphColors=B.morphColors,$.morphTargetsCount=B.morphTargetsCount,$.numClippingPlanes=B.numClippingPlanes,$.numIntersection=B.numClipIntersection,$.vertexAlphas=B.vertexAlphas,$.vertexTangents=B.vertexTangents,$.toneMapping=B.toneMapping}function Gd(R,B,$,W,q){B.isScene!==!0&&(B=Di),jt.resetTextureUnits();let ft=B.fog,Tt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?B.environment:null,dt=k===null?A.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:ue.workingColorSpace,bt=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Ut=D.get(W.envMap||Tt,bt),qt=W.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,he=!!$.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Lt=!!$.morphAttributes.position,ae=!!$.morphAttributes.normal,Oe=!!$.morphAttributes.color,we=ji;W.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(we=A.toneMapping);let Se=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,fi=Se!==void 0?Se.length:0,Et=Gt.get(W),bi=b.state.lights;if(Pe===!0&&(_i===!0||R!==X)){let Ee=R===X&&W.id===G;j.setState(W,R,Ee)}let me=!1,ps=!1;W.version===Et.__version?Et.needsLights&&Et.lightsStateVersion!==bi.state.version||q.isBatchedMesh&&Et.batching===!1||!q.isBatchedMesh&&Et.batching===!0||q.isBatchedMesh&&Et.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Et.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Et.instancing===!1||!q.isInstancedMesh&&Et.instancing===!0||q.isSkinnedMesh&&Et.skinning===!1||!q.isSkinnedMesh&&Et.skinning===!0||q.isInstancedMesh&&Et.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Et.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Et.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Et.instancingMorph===!1&&q.morphTexture!==null||Et.envMap!==Ut||W.fog===!0&&Et.fog!==ft||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==j.numPlanes||Et.numIntersection!==j.numIntersection)||Et.vertexAlphas!==qt||Et.vertexTangents!==he||Et.morphTargets!==Lt||Et.morphNormals!==ae||Et.morphColors!==Oe||Et.morphTargetsCount!==fi||Et.numLightProbeGrids!==Qh(b.state.lightProbeGridArray)?me=!0:(Et.outputColorSpace!==dt||Et.toneMapping!==we)&&(ps=!0):(me=!0,Et.__version=W.version);let di=Et.currentProgram;(me===!0||ps===!0)&&(di=ps===!0?Hd(W,B,q,dt,we):Ar(W,B,q),L&&W.isNodeMaterial&&L.onUpdateProgram(W,di,Et));let Ca=!1,Xn=!1,ms=!1,de=di.getUniforms(),je=Et.uniforms;if(ht.useProgram(di.program)&&(Ca=!0,Xn=!0,ms=!0),W.id!==G&&(G=W.id,Xn=!0),Ca||X!==R){ht.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),de.setValue(H,"projectionMatrix",R.projectionMatrix),de.setValue(H,"viewMatrix",R.matrixWorldInverse);let Ye=de.map.cameraPosition;Ye!==void 0&&Ye.setValue(H,rn.setFromMatrixPosition(R.matrixWorld)),Le.logarithmicDepthBuffer&&de.setValue(H,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&de.setValue(H,"isOrthographic",R.isOrthographicCamera===!0),X!==R&&(X=R,Xn=!0,ms=!0)}if(Et.needsLights&&(bi.state.sunShadowMap.length>0&&de.setValue(H,"sunShadowMap",bi.state.sunShadowMap,jt),bi.state.directionalShadowMap.length>0&&de.setValue(H,"directionalShadowMap",bi.state.directionalShadowMap,jt),bi.state.spotShadowMap.length>0&&de.setValue(H,"spotShadowMap",bi.state.spotShadowMap,jt),bi.state.pointShadowMap.length>0&&de.setValue(H,"pointShadowMap",bi.state.pointShadowMap,jt)),q.isSkinnedMesh){de.setOptional(H,q,"bindMatrix"),de.setOptional(H,q,"bindMatrixInverse");let Ee=q.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),de.setValue(H,"boneTexture",Ee.boneTexture,jt))}q.isBatchedMesh&&(de.setOptional(H,q,"batchingTexture"),de.setValue(H,"batchingTexture",q._matricesTexture,jt),de.setOptional(H,q,"batchingIdTexture"),de.setValue(H,"batchingIdTexture",q._indirectTexture,jt),de.setOptional(H,q,"batchingColorTexture"),q._colorsTexture!==null&&de.setValue(H,"batchingColorTexture",q._colorsTexture,jt));let on=$.morphAttributes;if((on.position!==void 0||on.normal!==void 0||on.color!==void 0)&&z.update(q,$,di),(Xn||Et.receiveShadow!==q.receiveShadow)&&(Et.receiveShadow=q.receiveShadow,de.setValue(H,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&B.environment!==null&&(je.envMapIntensity.value=B.environmentIntensity),je.dfgLUT!==void 0&&(je.dfgLUT.value=T1()),Xn){if(de.setValue(H,"toneMappingExposure",A.toneMappingExposure),Et.needsLights&&Vd(je,ms),ft&&W.fog===!0&&lt.refreshFogUniforms(je,ft),lt.refreshMaterialUniforms(je,W,ot,Ft,b.state.transmissionRenderTarget[R.id]),Et.needsLights&&Et.numLightProbeGrids>0){let Ee=S,Ye=0;for(let bn of b.state.lightProbeGridArray)bn.texture!==null&&(Ee.textures[Ye]=bn.texture,Ee.min[Ye]=bn.boundingBox.min,Ee.max[Ye]=bn.boundingBox.max,Ee.resolution[Ye]=bn.resolution,Ee.intensity[Ye]=bn.intensity,Ye++);for(let bn in Ee)Ee[bn].length=Ye;je.probesSH.value=Ee.textures,je.probesMin.value=Ee.min,je.probesMax.value=Ee.max,je.probesResolution.value=Ee.resolution,je.probesIntensity.value=Ee.intensity}pr.upload(H,tu(Et),je,jt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(pr.upload(H,tu(Et),je,jt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&de.setValue(H,"center",q.center),de.setValue(H,"modelViewMatrix",q.modelViewMatrix),de.setValue(H,"normalMatrix",q.normalMatrix),de.setValue(H,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let Ee=W.uniformsGroups;for(let Ye=0,bn=Ee.length;Ye<bn;Ye++){let nu=Ee[Ye];xt.update(nu,di),xt.bind(nu,di)}}return di}function Vd(R,B){R.ambientLightColor.needsUpdate=B,R.sunLights.needsUpdate=B,R.sunLightShadows.needsUpdate=B,R.directionalLights.needsUpdate=B,R.directionalLightShadows.needsUpdate=B,R.pointLights.needsUpdate=B,R.pointLightShadows.needsUpdate=B,R.spotLights.needsUpdate=B,R.spotLightShadows.needsUpdate=B,R.rectAreaLights.needsUpdate=B,R.hemisphereLights.needsUpdate=B}function Wd(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return k},this.setRenderTargetTextures=function(R,B,$){let W=Gt.get(R);W.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),Gt.get(R.texture).__webglTexture=B,Gt.get(R.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:$,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,B){let $=Gt.get(R);$.__webglFramebuffer=B,$.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(R,B=0,$=0){k=R,U=B,F=$;let W=null,q=!1,ft=!1;if(R){let dt=Gt.get(R);if(dt.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(H.FRAMEBUFFER,dt.__webglFramebuffer),tt.copy(R.viewport),rt.copy(R.scissor),St=R.scissorTest,ht.viewport(tt),ht.scissor(rt),ht.setScissorTest(St),G=-1;return}else if(dt.__webglFramebuffer===void 0)jt.setupRenderTarget(R);else if(dt.__hasExternalTextures)jt.rebindTextures(R,Gt.get(R.texture).__webglTexture,Gt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let qt=R.depthTexture;if(dt.__boundDepthTexture!==qt){if(qt!==null&&Gt.has(qt)&&(R.width!==qt.image.width||R.height!==qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");jt.setupDepthRenderbuffer(R)}}let bt=R.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(ft=!0);let Ut=Gt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Ut[B])?W=Ut[B][$]:W=Ut[B],q=!0):R.samples>0&&jt.useMultisampledRTT(R)===!1?W=Gt.get(R).__webglMultisampledFramebuffer:Array.isArray(Ut)?W=Ut[$]:W=Ut,tt.copy(R.viewport),rt.copy(R.scissor),St=R.scissorTest}else tt.copy(kt).multiplyScalar(ot).round(),rt.copy(ge).multiplyScalar(ot).round(),St=ie;if($!==0&&(W=C),ht.bindFramebuffer(H.FRAMEBUFFER,W)&&ht.drawBuffers(R,W),ht.viewport(tt),ht.scissor(rt),ht.setScissorTest(St),q){let dt=Gt.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+B,dt.__webglTexture,$)}else if(ft){let dt=B;for(let bt=0;bt<R.textures.length;bt++){let Ut=Gt.get(R.textures[bt]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+bt,Ut.__webglTexture,$,dt)}}else if(R!==null&&$!==0){let dt=Gt.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,dt.__webglTexture,$)}G=-1};function iu(R){let B=Gt.get(R);return(B.__readFormat!==R.format||B.__readType!==R.type)&&(B.__readFormat=R.format,B.__readType=R.type,B.__formatReadable=Le.textureFormatReadable(R.format),B.__typeReadable=Le.textureTypeReadable(R.type)),B}this.readRenderTargetPixels=function(R,B,$,W,q,ft,Tt,dt=0){if(!(R&&R.isWebGLRenderTarget)){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=Gt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Tt!==void 0&&(bt=bt[Tt]),Array.isArray(bt)&&(bt=bt[0]),bt){let Ut=ht.getBoundFramebuffer(H.READ_FRAMEBUFFER);ht.bindFramebuffer(H.READ_FRAMEBUFFER,bt);try{let qt=R.textures[dt],he=qt.format,Lt=qt.type;R.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+dt);let ae=iu(qt);if(ae.__formatReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ae.__typeReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=R.width-W&&$>=0&&$<=R.height-q&&H.readPixels(B,$,W,q,at.convert(he),at.convert(Lt),ft)}finally{ht.bindFramebuffer(H.READ_FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(R,B,$,W,q,ft,Tt,dt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=Gt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Tt!==void 0&&(bt=bt[Tt]),Array.isArray(bt)&&(bt=bt[0]),bt)if(B>=0&&B<=R.width-W&&$>=0&&$<=R.height-q){let Ut=ht.getBoundFramebuffer(H.READ_FRAMEBUFFER);ht.bindFramebuffer(H.READ_FRAMEBUFFER,bt);let qt=R.textures[dt],he=qt.format,Lt=qt.type;R.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+dt);let ae=iu(qt);if(ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Oe=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Oe),H.bufferData(H.PIXEL_PACK_BUFFER,ft.byteLength,H.STREAM_READ),H.readPixels(B,$,W,q,at.convert(he),at.convert(Lt),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(H.READ_FRAMEBUFFER,Ut);let we=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await vf(H,we,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Oe),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,ft),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(Oe),H.deleteSync(we),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,B=null,$=0){let W=Math.pow(2,-$),q=Math.floor(R.image.width*W),ft=Math.floor(R.image.height*W),Tt=B!==null?B.x:0,dt=B!==null?B.y:0;jt.setTexture2D(R,0),ht.activeTexture(H.TEXTURE0),H.copyTexSubImage2D(H.TEXTURE_2D,$,0,0,Tt,dt,q,ft),ht.unbindTexture()},this.copyTextureToTexture=function(R,B,$=null,W=null,q=0,ft=0){let Tt,dt,bt,Ut,qt,he,Lt,ae,Oe,we=R.isCompressedTexture?R.mipmaps[ft]:R.image;if($!==null)Tt=$.max.x-$.min.x,dt=$.max.y-$.min.y,bt=$.isBox3?$.max.z-$.min.z:1,Ut=$.min.x,qt=$.min.y,he=$.isBox3?$.min.z:0;else{let de=Math.pow(2,-q);Tt=Math.floor(R.width*de),dt=Math.floor(R.height*de),R.isDataArrayTexture?bt=we.depth:R.isData3DTexture?bt=Math.floor(we.depth*de):bt=1,Ut=0,qt=0,he=0}W!==null?(Lt=W.x,ae=W.y,Oe=W.z):(Lt=0,ae=0,Oe=0);let Se=at.convert(B.format),fi=at.convert(B.type),Et;B.isData3DTexture?(jt.setTexture3D(B,0),Et=H.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(jt.setTexture2DArray(B,0),Et=H.TEXTURE_2D_ARRAY):(jt.setTexture2D(B,0),Et=H.TEXTURE_2D),ht.activeTexture(H.TEXTURE0),ht.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,B.flipY),ht.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),ht.pixelStorei(H.UNPACK_ALIGNMENT,B.unpackAlignment);let bi=ht.getParameter(H.UNPACK_ROW_LENGTH),me=ht.getParameter(H.UNPACK_IMAGE_HEIGHT),ps=ht.getParameter(H.UNPACK_SKIP_PIXELS),di=ht.getParameter(H.UNPACK_SKIP_ROWS),Ca=ht.getParameter(H.UNPACK_SKIP_IMAGES);ht.pixelStorei(H.UNPACK_ROW_LENGTH,we.width),ht.pixelStorei(H.UNPACK_IMAGE_HEIGHT,we.height),ht.pixelStorei(H.UNPACK_SKIP_PIXELS,Ut),ht.pixelStorei(H.UNPACK_SKIP_ROWS,qt),ht.pixelStorei(H.UNPACK_SKIP_IMAGES,he);let Xn=R.isDataArrayTexture||R.isData3DTexture,ms=B.isDataArrayTexture||B.isData3DTexture;if(R.isDepthTexture){let de=Gt.get(R),je=Gt.get(B),on=Gt.get(de.__renderTarget),Ee=Gt.get(je.__renderTarget);ht.bindFramebuffer(H.READ_FRAMEBUFFER,on.__webglFramebuffer),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Ye=0;Ye<bt;Ye++)Xn&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Gt.get(R).__webglTexture,q,he+Ye),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Gt.get(B).__webglTexture,ft,Oe+Ye)),H.blitFramebuffer(Ut,qt,Ut+Tt,qt+dt,Lt,ae,Lt+Tt,ae+dt,H.DEPTH_BUFFER_BIT,H.NEAREST);ht.bindFramebuffer(H.READ_FRAMEBUFFER,null),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(q!==0||R.isRenderTargetTexture||Gt.has(R)){let de=Gt.get(R),je=Gt.get(B);ht.bindFramebuffer(H.READ_FRAMEBUFFER,I),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,N);for(let on=0;on<bt;on++)Xn?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,de.__webglTexture,q,he+on):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,de.__webglTexture,q),ms?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,je.__webglTexture,ft,Oe+on):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,je.__webglTexture,ft),q!==0?H.blitFramebuffer(Ut,qt,Ut+Tt,qt+dt,Lt,ae,Lt+Tt,ae+dt,H.COLOR_BUFFER_BIT,H.NEAREST):ms?H.copyTexSubImage3D(Et,ft,Lt,ae,Oe+on,Ut,qt,Tt,dt):H.copyTexSubImage2D(Et,ft,Lt,ae,Ut,qt,Tt,dt);ht.bindFramebuffer(H.READ_FRAMEBUFFER,null),ht.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else ms?R.isDataTexture||R.isData3DTexture?H.texSubImage3D(Et,ft,Lt,ae,Oe,Tt,dt,bt,Se,fi,we.data):B.isCompressedArrayTexture?H.compressedTexSubImage3D(Et,ft,Lt,ae,Oe,we.width,we.height,bt,Se,we.data):H.texSubImage3D(Et,ft,Lt,ae,Oe,Tt,dt,bt,Se,fi,we):R.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,ft,Lt,ae,Tt,dt,Se,fi,we.data):R.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,ft,Lt,ae,we.width,we.height,Se,we.data):H.texSubImage2D(H.TEXTURE_2D,ft,Lt,ae,Tt,dt,Se,fi,we);ht.pixelStorei(H.UNPACK_ROW_LENGTH,bi),ht.pixelStorei(H.UNPACK_IMAGE_HEIGHT,me),ht.pixelStorei(H.UNPACK_SKIP_PIXELS,ps),ht.pixelStorei(H.UNPACK_SKIP_ROWS,di),ht.pixelStorei(H.UNPACK_SKIP_IMAGES,Ca),ft===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&H.generateMipmap(Et),ht.unbindTexture()},this.initRenderTarget=function(R){Gt.get(R).__webglFramebuffer===void 0&&jt.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?jt.setTextureCube(R,0):R.isData3DTexture?jt.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?jt.setTexture2DArray(R,0):jt.setTexture2D(R,0),ht.unbindTexture()},this.resetState=function(){U=0,F=0,k=null,ht.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ki}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ue._getDrawingBufferColorSpace(t),e.unpackColorSpace=ue._getUnpackColorSpace()}};var Pt=Math.PI,fe=Pt*2;var Y=(a,t,e)=>a<t?t:a>e?e:a,$t=a=>a<0?0:a>1?1:a,st=(a,t,e)=>a+(t-a)*e,zt=(a,t,e)=>{let i=$t((a-t)/(e-t));return i*i*(3-2*i)};var Ce=a=>(a=(a+Pt)%fe,a<0&&(a+=fe),a-Pt),Rt=(a=1,t)=>t===void 0?Math.random()*a:a+Math.random()*(t-a),Hi=a=>a[Math.floor(Math.random()*a.length)],pt=(a,t,e,i)=>Math.hypot(a-e,t-i),te=()=>{let a=0,t=0;for(;!a;)a=Math.random();for(;!t;)t=Math.random();return Math.sqrt(-2*Math.log(a))*Math.cos(fe*t)};function Ci(a){let t=a>>>0||1;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Bt=(a,t,e,i)=>t+(a-t)*Math.pow(2,-i/Math.max(e,1e-5)),id=(a,t,e,i)=>a+Ce(t-a)*(1-Math.pow(2,-i/Math.max(e,1e-5)));function Ne(a,t,e,i,n,s){let r=e[i],o=e[i+1],c=e[i+2],l=e[i+3],h=n[s],u=n[s+1],f=n[s+2],d=n[s+3];a[t]=l*h+r*d+o*f-c*u,a[t+1]=l*u-r*f+o*d+c*h,a[t+2]=l*f+r*u-o*h+c*d,a[t+3]=l*d-r*h-o*u-c*f}function nd(a,t=0){let e=1/(Math.hypot(a[t],a[t+1],a[t+2],a[t+3])||1);a[t]*=e,a[t+1]*=e,a[t+2]*=e,a[t+3]*=e}function ei(a,t,e,i,n,s,r){let o=e[i],c=e[i+1],l=e[i+2],h=e[i+3],u=2*(c*r-l*s),f=2*(l*n-o*r),d=2*(o*s-c*n);a[t]=n+h*u+c*d-l*f,a[t+1]=s+h*f+l*u-o*d,a[t+2]=r+h*d+o*f-c*u}function vr(a,t,e,i,n,s,r){let o=e[i]*n[s]+e[i+1]*n[s+1]+e[i+2]*n[s+2]+e[i+3]*n[s+3],c=o<0?-r:r,l=1-r;a[t]=e[i]*l+n[s]*c,a[t+1]=e[i+1]*l+n[s+1]*c,a[t+2]=e[i+2]*l+n[s+2]*c,a[t+3]=e[i+3]*l+n[s+3]*c,nd(a,t)}function Gi(a,t,e,i,n,s){let r=Math.hypot(e,i,n)||1,o=Math.sin(s/2)/r;a[t]=e*o,a[t+1]=i*o,a[t+2]=n*o,a[t+3]=Math.cos(s/2)}function Th(a,t,e,i){let n=e[i],s=e[i+1],r=e[i+2],o=e[i+3];o<0&&(n=-n,s=-s,r=-r,o=-o);let c=Math.hypot(n,s,r),l=c<1e-6?2:2*Math.atan2(c,o)/c;a[t]=n*l,a[t+1]=s*l,a[t+2]=r*l}function sd(a,t,e,i,n){let s=Math.hypot(e,i,n),r=s<1e-6?.5:Math.sin(s/2)/s;a[t]=e*r,a[t+1]=i*r,a[t+2]=n*r,a[t+3]=Math.cos(s/2)}function ma(a,t,e,i,n,s,r,o){let c=Math.hypot(e,i,n)||1,l=Math.hypot(s,r,o)||1;e/=c,i/=c,n/=c,s/=l,r/=l,o/=l;let h=e*s+i*r+n*o;if(h<-.9999){let u=0,f=-n,d=i;Math.abs(e)>.9&&(u=-i,f=e,d=0),Gi(a,t,u,f,d,Pt);return}a[t]=i*o-n*r,a[t+1]=n*s-e*o,a[t+2]=e*r-i*s,a[t+3]=1+h,nd(a,t)}function Pl(a,t,e,i,n){let s=e[0],r=i[0],o=n[0],c=e[1],l=i[1],h=n[1],u=e[2],f=i[2],d=n[2],p=s+l+d,x,g,m,y,_;p>0?(_=Math.sqrt(p+1)*2,y=_/4,x=(f-h)/_,g=(o-u)/_,m=(c-r)/_):s>l&&s>d?(_=Math.sqrt(1+s-l-d)*2,y=(f-h)/_,x=_/4,g=(r+c)/_,m=(o+u)/_):l>d?(_=Math.sqrt(1+l-s-d)*2,y=(o-u)/_,x=(r+c)/_,g=_/4,m=(h+f)/_):(_=Math.sqrt(1+d-s-l)*2,y=(c-r)/_,x=(o+u)/_,g=(h+f)/_,m=_/4),a[t]=x,a[t+1]=g,a[t+2]=m,a[t+3]=y}var ee=a=>{let t=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/t,a[1]/t,a[2]/t]},Vi=(a,t)=>[a[1]*t[2]-a[2]*t[1],a[2]*t[0]-a[0]*t[2],a[0]*t[1]-a[1]*t[0]],pe=(a,t)=>[a[0]-t[0],a[1]-t[1],a[2]-t[2]],be=(a,t,e=1)=>[a[0]+t[0]*e,a[1]+t[1]*e,a[2]+t[2]*e],Si=(a,t)=>a[0]*t[0]+a[1]*t[1]+a[2]*t[2],Qi=a=>Math.hypot(a[0],a[1],a[2]);function ga(a,t,e){let i=a.length,n=a[0].length-1;if(t<=a[0][0]){for(let p=0;p<n;p++)e[p]=a[0][p+1];return e}if(t>=a[i-1][0]){for(let p=0;p<n;p++)e[p]=a[i-1][p+1];return e}let s=0;for(;t>a[s+1][0];)s++;let r=a[Math.max(0,s-1)],o=a[s],c=a[s+1],l=a[Math.min(i-1,s+2)],h=c[0]-o[0],u=(t-o[0])/h,f=u*u,d=f*u;for(let p=1;p<=n;p++){let x=(c[p]-r[p])/(c[0]-r[0]||1)*h,g=(l[p]-o[p])/(l[0]-o[0]||1)*h;e[p-1]=(2*d-3*f+1)*o[p]+(d-2*f+u)*x+(-2*d+3*f)*c[p]+(d-f)*g}return e}var Me=22,wi={pelvis:0,spine1:1,spine2:2,spine3:3,neck:4,head:5,clavL:6,armL:7,foreL:8,handL:9,clavR:10,armR:11,foreR:12,handR:13,thighL:14,calfL:15,footL:16,toeL:17,thighR:18,calfR:19,footR:20,toeR:21},rd=[0,1,2,3,4,5,10,11,12,13,6,7,8,9,18,19,20,21,14,15,16,17],ye=27,E1=[6,12,18],Eh=[-1,1,-1,1,-1,1,-1,1,-1,1,-1,1,-1,1,1,-1,1,1,-1,1,1,-1,1,1,-1,1,1],Ah=[0,1,2,3,4,5,6,7,8,9,10,11,15,16,17,12,13,14,21,22,23,18,19,20,24,25,26],A1=[1,1,1,1,1,1,1.5,1.5,1.5,1.5,1.5,1.5,.8,.8,.8,.8,.8,.8,1,1,1,1,1,1,1,1,1],Il=class{constructor(t,e,i){this.fps=t.fps,this.clips={},this.list=[];let n=0;for(let h of t.clips)n+=h.T;this.T=n;let s=this.q=new Float32Array(n*Me*4),r=this.pel=new Float32Array(n*3),o=this.root=new Float32Array(n*3),c=this.con=new Uint8Array(n);this.clipOf=new Uint16Array(n);let l=0;t.clips.forEach((h,u)=>{let f=h.T,d=new Float32Array(e,h.o,f*3),p=new Int16Array(e,h.o+f*12,f*3),x=new Int16Array(e,h.o+f*18,f*Me*4),g=new Uint8Array(e,h.o+f*18+f*Me*8,f);o.set(d,l*3);for(let y=0;y<f*3;y++)r[l*3+y]=p[y]/8e3;for(let y=0;y<f*Me*4;y++)s[l*Me*4+y]=x[y]/32767;c.set(g,l),this.clipOf.fill(u,l,l+f);let m={n:h.n,tag:h.tag,s:l,T:f,e:l+f,dur:(f-1)/this.fps};this.clips[h.n]=m,this.list.push(m),l+=f}),this.buildFeatures(i)}buildFeatures(t){let e=this.T,i=this.F=new Float32Array(e*ye),n=new Float32Array(e*6),s=new Float32Array(4),r=new Float32Array(4),o=new Float32Array(3),c=m=>t.off(m),l=[[wi.thighL,wi.calfL,c("thigh_l"),c("calf_l"),c("foot_l")],[wi.thighR,wi.calfR,c("thigh_r"),c("calf_r"),c("foot_r")]];for(let m=0;m<e;m++){let y=m*Me*4;l.forEach((_,S)=>{let w=this.pel[m*3],b=this.pel[m*3+1],v=this.pel[m*3+2];ei(o,0,this.q,y,_[2][0],_[2][1],_[2][2]),w+=o[0],b+=o[1],v+=o[2],Ne(s,0,this.q,y,this.q,y+_[0]*4),ei(o,0,s,0,_[3][0],_[3][1],_[3][2]),w+=o[0],b+=o[1],v+=o[2],Ne(r,0,s,0,this.q,y+_[1]*4),ei(o,0,r,0,_[4][0],_[4][1],_[4][2]),n[m*6+S*3]=w+o[0],n[m*6+S*3+1]=b+o[1],n[m*6+S*3+2]=v+o[2]})}this.foot=n;let h=this.root,u=(m,y,_)=>{let S=Math.cos(h[m*3+2]),w=Math.sin(h[m*3+2]);return[h[m*3]+S*y+w*_,h[m*3+1]-w*y+S*_]};for(let m of this.list)for(let y=m.s;y<m.e;y++){let _=y*ye,S=h[y*3+2],w=Math.cos(S),b=Math.sin(S),v=(C,I)=>[w*C-b*I,b*C+w*I];E1.forEach((C,I)=>{let N=y+C,U,F,k;if(N<m.e)U=h[N*3],F=h[N*3+1],k=h[N*3+2];else{let X=m.e-1,tt=Math.max(m.s,X-4),rt=X-tt||1,St=N-X;U=h[X*3]+(h[X*3]-h[tt*3])/rt*St,F=h[X*3+1]+(h[X*3+1]-h[tt*3+1])/rt*St,k=h[X*3+2]+(h[X*3+2]-h[tt*3+2])/rt*Math.min(St,6)}let G=v(U-h[y*3],F-h[y*3+1]);i[_+I*2]=G[0],i[_+I*2+1]=G[1],i[_+6+I*2]=Math.sin(k-S),i[_+7+I*2]=Math.cos(k-S)});let M=y<m.e-1?y:y-1,E=M+1;for(let C=0;C<2;C++){for(let F=0;F<3;F++)i[_+12+C*3+F]=n[y*6+C*3+F];let I=u(M,n[M*6+C*3],n[M*6+C*3+2]),N=u(E,n[E*6+C*3],n[E*6+C*3+2]),U=v((N[0]-I[0])*this.fps,(N[1]-I[1])*this.fps);i[_+18+C*3]=U[0],i[_+19+C*3]=(n[E*6+C*3+1]-n[M*6+C*3+1])*this.fps,i[_+20+C*3]=U[1]}let A=u(M,this.pel[M*3],this.pel[M*3+2]),P=u(E,this.pel[E*3],this.pel[E*3+2]),L=v((P[0]-A[0])*this.fps,(P[1]-A[1])*this.fps);i[_+24]=L[0],i[_+25]=(this.pel[E*3+1]-this.pel[M*3+1])*this.fps,i[_+26]=L[1]}let f=new Float64Array(ye),d=new Float64Array(ye),p=0;for(let m of this.list)if(/drib|run|def|walk/.test(m.tag))for(let y=m.s;y<m.e;y++){p++;for(let _=0;_<ye;_++)f[_]+=i[y*ye+_]}for(let m=0;m<ye;m++)f[m]/=p;let x=f.slice();for(let m=0;m<ye;m++)f[m]=(x[m]+Eh[m]*x[Ah[m]])/2;for(let m of this.list)if(/drib|run|def|walk/.test(m.tag))for(let y=m.s;y<m.e;y++)for(let _=0;_<ye;_++)d[_]+=(i[y*ye+_]-f[_])**2;let g=[[0,1],[2,3],[4,5],[6,7,8,9,10,11],[12,13,14,15,16,17],[18,19,20,21,22,23],[24,25,26]];for(let m of g){let y=0;for(let _ of m)y+=Math.sqrt(d[_]/p);y/=m.length;for(let _ of m)d[_]=y}this.mu=f,this.k=new Float32Array(ye);for(let m=0;m<ye;m++)this.k[m]=A1[m]/d[m];for(let m=0;m<e;m++)for(let y=0;y<ye;y++)i[m*ye+y]=(i[m*ye+y]-f[y])*this.k[y];this.boxes=[];for(let m of this.list){let y=m.e-4;m.box=this.boxes.length;for(let _=m.s;_<y;_+=16){let S={s:_,e:Math.min(_+16,y),lo:new Float32Array(ye).fill(1e9),hi:new Float32Array(ye).fill(-1e9)};for(let w=S.s;w<S.e;w++)for(let b=0;b<ye;b++){let v=i[w*ye+b];v<S.lo[b]&&(S.lo[b]=v),v>S.hi[b]&&(S.hi[b]=v)}this.boxes.push(S)}m.boxE=this.boxes.length}this.sets={}}set(t,e){let i=this.list.filter(n=>e[n.tag]!==void 0);this.sets[t]=i.map(n=>({c:n,bias:e[n.tag]}))}cost(t,e,i){let n=this.F,s=e*ye,r=0;for(let o=0;o<ye;o++){let c=n[s+o]-t[o];if(r+=c*c,r>i)return r}return r}norm(t,e,i){for(let n=0;n<ye;n++){let s=i?Eh[n]*t[Ah[n]]:t[n];e[n]=(s-this.mu[n])*this.k[n]}return e}raw(t,e,i){for(let n=0;n<ye;n++){let s=e?Ah[n]:n,r=this.F[t*ye+s]/this.k[s]+this.mu[s];i[n]=e?Eh[n]*r:r}return i}search(t,e,i,n,s){for(let{c:r,bias:o}of this.sets[t])for(let c=r.box;c<r.boxE;c++){let l=this.boxes[c],h=l.lo,u=l.hi,f=o;for(let d=0;d<ye;d++){let p=e[d],x=p<h[d]?h[d]-p:p>u[d]?p-u[d]:0;if(x&&(f+=x*x,f>=i))break}if(!(f>=i))for(let d=l.s;d<l.e;d++){if(d>=s-10&&d<=s+10)continue;let p=this.cost(e,d,i-o)+o;p<i&&(i=p,n=d)}}return[i,n]}sample(t,e,i,n){let s=Math.floor(t),r=this.list[this.clipOf[Math.min(s,this.T-1)]],o=Y(s,r.s,r.e-1),c=Math.min(o+1,r.e-1),l=Y(t-o,0,1),h=this.q;for(let u=0;u<Me;u++){let f=(e?rd[u]:u)*4;vr(i,u*4,h,o*Me*4+f,h,c*Me*4+f,l),e&&(i[u*4+1]*=-1,i[u*4+2]*=-1)}for(let u=0;u<3;u++)n[u]=st(this.pel[o*3+u],this.pel[c*3+u],l);e&&(n[0]*=-1)}vel(t,e,i,n){let s=this.list[this.clipOf[Math.min(Math.floor(t),this.T-1)]],r=Y(Math.floor(t),s.s,s.e-2),o=r+1,c=this.q,l=R1,h=C1;for(let u=0;u<Me;u++){let f=(e?rd[u]:u)*4;h[0]=-c[r*Me*4+f],h[1]=-c[r*Me*4+f+1],h[2]=-c[r*Me*4+f+2],h[3]=c[r*Me*4+f+3],Ne(l,0,c,o*Me*4+f,h,0),Th(i,u*3,l,0),i[u*3]*=this.fps,i[u*3+1]*=this.fps*(e?-1:1),i[u*3+2]*=this.fps*(e?-1:1)}for(let u=0;u<3;u++)n[u]=(this.pel[o*3+u]-this.pel[r*3+u])*this.fps;e&&(n[0]*=-1)}rootVel(t){let e=this.list[this.clipOf[Math.min(Math.floor(t),this.T-1)]],i=Y(Math.floor(t)-1,e.s,e.e-1),n=Math.min(i+3,e.e-1),s=n-i||1,r=this.root;return Math.hypot(r[n*3]-r[i*3],r[n*3+1]-r[i*3+1])/s*this.fps}contact(t,e){let i=this.con[Math.min(Math.floor(t),this.T-1)];return e?(i&1)<<1|i>>1:i}},R1=new Float32Array(4),C1=new Float32Array(4),Ls=class{constructor(t){this.db=t,this.f=t.clips["139_02"].s+5+Math.random()*100,this.mir=!1,this.rate=1,this.q=new Float32Array(Me*4),this.pel=new Float32Array(3),this.ox=new Float32Array(Me*3),this.ov=new Float32Array(Me*3),this.px=new Float32Array(3),this.pv=new Float32Array(3),this.sq=new Float32Array(Me*4),this.sp=new Float32Array(3),this.wa=new Float32Array(Me*3),this.wb=new Float32Array(Me*3),this.pa=new Float32Array(3),this.pb=new Float32Array(3),this.Q=new Float32Array(ye),this.Qa=new Float32Array(ye),this.Qb=new Float32Array(ye),this.cur=new Float32Array(ye),this.timer=Math.random()*.1,this.hl=.085,this.mode="mm",this.switches=0,t.sample(this.f,this.mir,this.q,this.pel)}jump(t,e,i=.085){let n=this.db;n.vel(this.f,this.mir,this.wa,this.pa);let s=this.rate||1;for(let o=0;o<Me*3;o++)this.wa[o]=this.wa[o]*s+this.ov[o];for(let o=0;o<3;o++)this.pa[o]=this.pa[o]*s+this.pv[o];n.sample(t,e,this.sq,this.sp),n.vel(t,e,this.wb,this.pb);let r=Rh;for(let o=0;o<Me;o++){let c=o*4;In[0]=-this.sq[c],In[1]=-this.sq[c+1],In[2]=-this.sq[c+2],In[3]=this.sq[c+3],Ne(r,0,this.q,c,In,0),Th(this.ox,o*3,r,0);for(let l=0;l<3;l++)this.ov[o*3+l]=Y(this.wa[o*3+l]-this.wb[o*3+l],-14,14)}for(let o=0;o<3;o++)this.px[o]=this.pel[o]-this.sp[o],this.pv[o]=Y(this.pa[o]-this.pb[o],-2.5,2.5);this.f=t,this.mir=e,this.hl=i,this.switches++}play(t,{mir:e=!1,at:i=0,rate:n=1,hl:s=.09,end:r}={}){let o=this.db.clips[t];this.mode="clip",this.clip=o,this.jump(o.s+i*this.db.fps,e,s),this.rate=n,this.endT=r===void 0?o.dur:r}get time(){return this.mode=="clip"?(this.f-this.clip.s)/this.db.fps:0}seek(t){this.f=this.clip.s+Y(t,0,this.clip.dur)*this.db.fps}release(){this.mode!="mm"&&(this.mode="mm",this.timer=0,this.force=!0)}match(t,e,i,n,s){let r=this.db,o=r.list[r.clipOf[Math.min(Math.floor(this.f),r.T-1)]];this.timer-=t;let c=this.f>=o.e-4;if(this.timer<=0||c||this.force){this.timer=.11+Math.random()*.03,r.raw(Math.min(Math.floor(this.f),o.e-1),this.mir,this.cur);let u=this.Q;for(let m=0;m<12;m++)u[m]=e[m];for(let m=12;m<ye;m++)u[m]=this.cur[m];let f=1e9,d=-1,p=!1,x=n==1&&this.mir||n==-1&&!this.mir||this.set!=i;r.norm(u,this.Qa,!1),r.norm(u,this.Qb,!0),!c&&!this.force&&!x&&(f=r.cost(this.mir?this.Qb:this.Qa,Math.floor(this.f),1e9)*.92,d=-2);let g=Math.floor(this.f);if(n!=-1){let m=r.search(i,this.Qa,f,d,this.mir?-99:g);m[1]!=d&&(f=m[0],d=m[1],p=!1)}if(n!=1){let m=r.search(i,this.Qb,f,d,this.mir?g:-99);m[1]!=d&&(f=m[0],d=m[1],p=!0)}this.set=i,this.force=!1,d>=0&&this.jump(d,p,i=="idle"?.16:.1),this.lastCost=f}let l=r.rootVel(this.f),h=l>.8&&s>.8?Y(s/l,.82,1.22):1;this.rate+=(h-this.rate)*Math.min(1,t*10)}advance(t){let e=this.db;this.f+=t*e.fps*this.rate,this.mode=="clip"&&(this.f=Math.min(this.f,this.clip.s+this.endT*e.fps)),e.sample(this.f,this.mir,this.q,this.pel);let i=.6931*2/this.hl,n=Math.exp(-i/2*2*t/2*1),s=4*.69314718/(this.hl*2)/2+1e-5,r=Math.exp(-s*t),o=(c,l,h)=>{for(let u=0;u<h;u++){let f=l[u]+c[u]*s;c[u]=r*(c[u]+f*t),l[u]=r*(l[u]-f*s*t)}};o(this.ox,this.ov,Me*3),o(this.px,this.pv,3);for(let c=0;c<Me;c++){let l=c*3;sd(Rh,0,this.ox[l],this.ox[l+1],this.ox[l+2]);let h=c*4;In[0]=this.q[h],In[1]=this.q[h+1],In[2]=this.q[h+2],In[3]=this.q[h+3],Ne(this.q,h,Rh,0,In,0)}for(let c=0;c<3;c++)this.pel[c]+=this.px[c];this.con=e.contact(this.f,this.mir)}},Rh=new Float32Array(4),In=new Float32Array(4);var P1=["pelvis","spine_01","spine_02","spine_03","neck_01","head","clavicle_l","upperarm_l","lowerarm_l","hand_l","clavicle_r","upperarm_r","lowerarm_r","hand_r","thigh_l","calf_l","foot_l","ball_l","thigh_r","calf_r","foot_r","ball_r"],I1=["thumb","index","middle","ring","pinky"],Ll=class{constructor(t){this.man=t,this.n=t.bones.length,this.ix={},t.bones.forEach((i,n)=>this.ix[i.n]=n),this.par=t.bones.map(i=>i.p),this.head=t.bones.map(i=>i.h),this.o=t.bones.map(i=>i.p<0?i.h:pe(i.h,t.bones[i.p].h)),this.core=P1.map(i=>this.ix[i]);let e=i=>this.head[this.ix[i]];this.side=["l","r"].map((i,n)=>{let s=n?-1:1,r=e("upperarm_"+i),o=e("lowerarm_"+i),c=e("hand_"+i),l=pe(o,r),h=pe(c,o),u=ee(Vi(l,h)),f=ee(pe(e("middle_01_"+i),c)),d=pe(e("index_01_"+i),e("pinky_01_"+i)),p=ee(be(d,f,-Si(d,f))),x=ee(Vi(f,p)),g=e("middle_01_"+i),m=e("middle_02_"+i),y=e("middle_03_"+i),_=pe(y,m),S=ee(pe(m,g));Si(be(_,S,-Si(_,S)),x)<0&&(x=x.map(v=>-v));let w=(v,M)=>{let E=new Float32Array(4),A=ee(v),P=ee(be(M,A,-Si(M,A)));return Pl(E,0,A,P,Vi(A,P)),E},b=I1.map(v=>{let M=[1,2,3].map(P=>this.ix[`${v}_0${P}_${i}`]),E=ee(pe(this.head[M[1]],this.head[M[0]])),A=v=="thumb"?ee(be(Vi(E,x),f,.35)):ee(Vi(E,x));return{b:M,ax:A,dir:E}});return{s:i,sg:s,arm:this.ix["upperarm_"+i],fore:this.ix["lowerarm_"+i],hand:this.ix["hand_"+i],clav:this.ix["clavicle_"+i],thigh:this.ix["thigh_"+i],calf:this.ix["calf_"+i],foot:this.ix["foot_"+i],ball:this.ix["ball_"+i],utw:this.ix["uparmtw_"+i],ltw:this.ix["loarmtw_"+i],la:Qi(l),lb:Qi(h),u:ee(l),f:ee(h),hb:u,qU:w(l,u),qF:w(h,u),qH:w(f,p),d:f,lat:p,pn:x,palm:be(be([0,0,0],pe(g,c),.62),x,.022),fingers:b,lt:Qi(this.o[this.ix["calf_"+i]]),lc:Qi(this.o[this.ix["foot_"+i]]),cloth:["f","b","o","i"].map(v=>this.ix[`sh${v}_${i}`])}})}off(t){return this.o[this.ix[t]]}},Yt=new Float32Array(4),Ge=new Float32Array(4),Pi=new Float32Array(4),Zt=new Float32Array(3),yr=.1195,Ds=class{constructor(t,e=1){this.rig=t,this.scale=e;let i=t.n;this.gq=new Float32Array(i*4),this.gp=new Float32Array(i*3),this.mat=new Float32Array(i*16),this.x=0,this.y=0,this.z=0,this.yaw=0,this.lock=[{on:0,w:0,x:0,z:0,y:0},{on:0,w:0,x:0,z:0,y:0}],this.curl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]],this.spread=[0,0],this.tcurl=[[.2,.2,.25,.3,.35],[.2,.2,.25,.3,.35]],this.tspread=[0,0],this.look=null,this.ly=0,this.lp=0,this.lean=[0,0],this.cl=[];for(let n=0;n<8;n++)this.cl.push({p:null,v:[0,0,0]});this.twist=0,this.bend=0}toLocal(t){let e=Math.cos(this.yaw),i=Math.sin(this.yaw),n=(t[0]-this.x)/this.scale,s=(t[2]-this.z)/this.scale;return[e*n-i*s,(t[1]-this.y)/this.scale,i*n+e*s]}dirLocal(t){let e=Math.cos(this.yaw),i=Math.sin(this.yaw);return[e*t[0]-i*t[2],t[1],i*t[0]+e*t[2]]}toWorld(t){let e=Math.cos(this.yaw),i=Math.sin(this.yaw),n=this.scale;return[this.x+(e*t[0]+i*t[2])*n,this.y+t[1]*n,this.z+(-i*t[0]+e*t[2])*n]}pos(t){return[this.gp[t*3],this.gp[t*3+1],this.gp[t*3+2]]}wpos(t){return this.toWorld(this.pos(t))}palmLocal(t,e=0){let i=this.rig.side[t];ei(Zt,0,this.gq,i.hand*4,i.palm[0]+i.pn[0]*e,i.palm[1]+i.pn[1]*e,i.palm[2]+i.pn[2]*e);let n=i.hand*3;return[this.gp[n]+Zt[0],this.gp[n+1]+Zt[1],this.gp[n+2]+Zt[2]]}palm(t,e=0){return this.toWorld(this.palmLocal(t,e))}fk(t){let e=this.rig,i=this.gq,n=this.gp,s=e.core;for(let r=0;r<Me;r++){let o=s[r],c=e.par[o];if(c<0){for(let l=0;l<4;l++)i[o*4+l]=t.q[l];n[o*3]=t.pel[0],n[o*3+1]=t.pel[1],n[o*3+2]=t.pel[2]}else{Ne(i,o*4,i,c*4,t.q,r*4);let l=e.o[o];ei(Zt,0,i,c*4,l[0],l[1],l[2]),n[o*3]=n[c*3]+Zt[0],n[o*3+1]=n[c*3+1]+Zt[1],n[o*3+2]=n[c*3+2]+Zt[2]}}}turn(t,e,i){let n=this.rig,s=n.core,r=this.gq,o=this.gp,c=s[t],l=i?i[0]:o[c*3],h=i?i[1]:o[c*3+1],u=i?i[2]:o[c*3+2];for(let f=t;f<Me;f++){let d=s[f],p=d,x=!1;for(;p>=0;){if(p==c){x=!0;break}p=n.par[p]}if(x){for(let g=0;g<4;g++)Pi[g]=r[d*4+g];Ne(r,d*4,e,0,Pi,0),(d!=c||i)&&(ei(Zt,0,e,0,o[d*3]-l,o[d*3+1]-h,o[d*3+2]-u),o[d*3]=l+Zt[0],o[d*3+1]=h+Zt[1],o[d*3+2]=u+Zt[2])}}}spine(t,e,i){for(let[n,s]of[[wi.spine1,.3],[wi.spine2,.35],[wi.spine3,.35]])t&&(Gi(Yt,0,0,1,0,t*s),this.turn(n,Yt)),e&&(Gi(Yt,0,1,0,0,e*s),this.turn(n,Yt)),i&&(Gi(Yt,0,0,0,1,i*s),this.turn(n,Yt))}tilt(t,e){let i=Math.hypot(t,e);i<1e-4||(Gi(Yt,0,t,0,-e,i),this.turn(wi.pelvis,Yt,[0,.05,0]))}headLook(t,e,i=1){let n=wi.head,s=this.rig.ix.head;ei(Zt,0,this.gq,s*4,0,0,1);let r=Math.atan2(Zt[0],Zt[2]),o=Math.asin(Y(Zt[1],-1,1)),c=0,l=0;if(e){let h=this.toLocal(e),u=this.pos(s),f=h[0]-u[0],d=h[1]-u[1]-.05,p=h[2]-u[2],x=Math.atan2(f,p);Math.abs(x)<2.5&&(c=Y(Ce(x-r),-1.15,1.15)*i,l=Y(Y(Math.atan2(d,Math.hypot(f,p)),-.5,.85)-o,-.6,.75)*i)}this.ly=Bt(this.ly,c,.09,t),this.lp=Bt(this.lp,l,.09,t);for(let[h,u]of[[wi.spine3,.12],[wi.neck,.38],[wi.head,.5]]){Gi(Yt,0,0,1,0,this.ly*u),this.turn(h,Yt);let f=r+this.ly;Gi(Yt,0,-Math.cos(f),0,Math.sin(f),this.lp*u),this.turn(h,Yt)}}armIK(t,e,i,n=1,s=null,r=1){if(n<=0)return;let o=this.rig.side[t],c=this.gq,l=this.gp,h=this.pos(o.arm),u=pe(e,h),f=Qi(u),d=zt(f,(o.la+o.lb)*.8,(o.la+o.lb)*1.12);if(d>0){let P=this.pos(o.clav),L=pe(h,P),C=pe(e,P);ma(Yt,0,L[0],L[1],L[2],C[0],C[1],C[2]),Ge[0]=Ge[1]=Ge[2]=0,Ge[3]=1,vr(Yt,0,Ge,0,Yt,0,.36*d*n),this.turn(t?wi.clavR:wi.clavL,Yt);let I=this.pos(o.arm);h[0]=I[0],h[1]=I[1],h[2]=I[2],u=pe(e,h),f=Qi(u)}f=Y(f,.12,(o.la+o.lb)*.997);let p=ee(u),x=be(i,p,-Si(i,p));Qi(x)<.001&&(x=[0,-1,.01]),x=ee(x);let g=Y((o.la*o.la+f*f-o.lb*o.lb)/(2*o.la*f),-1,1),m=Math.sqrt(1-g*g),y=be(be(h,p,g*o.la),x,m*o.la),_=be(h,p,f),S=ee(pe(y,h)),w=ee(pe(_,y)),b=ee(Vi(p,x)).map(P=>-P),v=(P,L,C,I)=>{let N=ee(be(C,L,-Si(C,L)));Pl(Yt,0,L,N,Vi(L,N)),Ge[0]=-I[0],Ge[1]=-I[1],Ge[2]=-I[2],Ge[3]=I[3],Ne(Pi,0,Yt,0,Ge,0),vr(c,P*4,c,P*4,Pi,0,n)},M=null;s||(M=new Float32Array(4),Yt[0]=-c[o.fore*4],Yt[1]=-c[o.fore*4+1],Yt[2]=-c[o.fore*4+2],Yt[3]=c[o.fore*4+3],Ne(M,0,Yt,0,c,o.hand*4)),v(o.arm,S,b,o.qU),v(o.fore,w,b,o.qF),s?vr(c,o.hand*4,c,o.hand*4,s,0,n*r):Ne(c,o.hand*4,c,o.fore*4,M,0);let E=this.rig.o[o.fore],A=this.rig.o[o.hand];ei(Zt,0,c,o.arm*4,E[0],E[1],E[2]);for(let P=0;P<3;P++)l[o.fore*3+P]=h[P]+Zt[P];ei(Zt,0,c,o.fore*4,A[0],A[1],A[2]);for(let P=0;P<3;P++)l[o.hand*3+P]=l[o.fore*3+P]+Zt[P]}handQuat(t,e,i){let n=this.rig.side[t],s=ee(e),r=ee(be(i,s,-Si(i,s))),o=Vi(r,s);Si(Vi(n.pn,n.d),n.lat)<0&&(o=o.map(l=>-l));let c=new Float32Array(4);return Pl(Yt,0,s,o,Vi(s,o)),Ge[0]=-n.qH[0],Ge[1]=-n.qH[1],Ge[2]=-n.qH[2],Ge[3]=n.qH[3],Ne(c,0,Yt,0,Ge,0),c}palmOn(t,e,i,n,s,r=1,o=yr/this.scale){let c=this.rig.side[t],l=this.handQuat(t,n,i);ei(Zt,0,l,0,c.palm[0],c.palm[1],c.palm[2]);let h=ee(i);this.armIK(t,[e[0]-h[0]*o-Zt[0],e[1]-h[1]*o-Zt[1],e[2]-h[2]*o-Zt[2]],s,r,l)}legIK(t,e,i=1){let n=this.rig.side[t],s=this.gq,r=this.gp,o=this.pos(n.thigh),c=this.pos(n.calf),l=this.pos(n.foot),h=[st(l[0],e[0],i),st(l[1],e[1],i),st(l[2],e[2],i)],u=n.lt,f=n.lc,d=pe(h,o),p=Y(Qi(d),.2,(u+f)*.9992),x=ee(d),g=pe(c,be(o,l,0)),m=ee(pe(l,o)),y=pe(c,o);g=be(y,m,-Si(y,m)),ei(Zt,0,s,n.thigh*4,0,0,1),g=be(g,[Zt[0],Zt[1],Zt[2]],.03),g=be(g,x,-Si(g,x)),g=ee(g);let _=Y((u*u+p*p-f*f)/(2*u*p),-1,1),S=Math.sqrt(1-_*_),w=be(be(o,x,_*u),g,S*u),b=be(o,x,p),v=pe(c,o),M=pe(w,o);ma(Yt,0,v[0],v[1],v[2],M[0],M[1],M[2]);for(let L=0;L<4;L++)Pi[L]=s[n.thigh*4+L];Ne(s,n.thigh*4,Yt,0,Pi,0);let E=pe(l,c),A=pe(b,w);ma(Yt,0,E[0],E[1],E[2],A[0],A[1],A[2]);for(let L=0;L<4;L++)Pi[L]=s[n.calf*4+L];Ne(s,n.calf*4,Yt,0,Pi,0);let P=pe(this.pos(n.ball),l);for(let L=0;L<3;L++)r[n.calf*3+L]=w[L],r[n.foot*3+L]=b[L],r[n.ball*3+L]=b[L]+P[L]}plant(t,e,i=1){for(let n=0;n<2;n++){let s=this.rig.side[n],r=this.lock[n],o=this.wpos(s.foot),c=i&&e>>n&1&&this.y<.02;if(c&&!r.on&&(r.on=1,r.x=o[0]+(r.w>.01?(r.x-o[0])*r.w:0),r.z=o[2]+(r.w>.01?(r.z-o[2])*r.w:0),r.w=1),r.on){let f=o[0]-r.x,d=o[2]-r.z,p=Math.hypot(f,d);if(!c||p>.3*this.scale)r.on=0;else if(p>.1*this.scale){let x=(p-.1*this.scale)*Math.min(1,t*7);r.x+=f/p*x,r.z+=d/p*x}}r.w=r.on?1:Bt(r.w,0,.05,t);let l=Math.max(o[1],this.y+.098*this.scale);if(r.w>.01||l>o[1]+.001){let f=this.toLocal([st(o[0],r.x,r.w),l,st(o[2],r.z,r.w)]);this.legIK(n,f,1)}let h=s.ball*3;if(this.gp[h+1]*this.scale+this.y<.03){let f=this.pos(s.foot),d=this.pos(s.ball),p=Math.hypot(d[0]-f[0],d[2]-f[2])||.1,x=Math.atan2(d[1]-f[1],p),g=Math.atan2((.031-this.y)/this.scale-f[1],p);if(g>x){let m=ee([-(d[2]-f[2]),0,d[0]-f[0]]);Gi(Yt,0,m[0],m[1],m[2],g-x);let y=s.foot;for(let _=0;_<4;_++)Pi[_]=this.gq[y*4+_];Ne(this.gq,y*4,Yt,0,Pi,0);for(let _=0;_<4;_++)Pi[_]=this.gq[s.ball*4+_];Ne(this.gq,s.ball*4,Yt,0,Pi,0),ei(Zt,0,Yt,0,d[0]-f[0],d[1]-f[1],d[2]-f[2]);for(let _=0;_<3;_++)this.gp[h+_]=f[_]+Zt[_]}}}}grip(t,e){let i={rest:[[.25,.28,.34,.4,.46],0],run:[[.5,.75,.85,.92,.98],-.05],ball:[[.18,.3,.32,.34,.36],.16],drib:[[.12,.14,.16,.18,.22],.12],flat:[[.05,.02,.02,.04,.06],.06],splay:[[-.1,-.04,-.03,-.03,-.02],.2],fist:[[.9,1.35,1.4,1.45,1.45],-.06],follow:[[.35,.62,.7,.66,.55],.03],rim:[[.7,1.2,1.25,1.25,1.2],0],point:[[.8,0,1.35,1.4,1.4],0],three:[[1.2,1.2,-.02,-.02,-.02],.16]}[e];this.tcurl[t]=i[0],this.tspread[t]=i[1]}finish(t){let e=this.rig,i=this.gq,n=this.gp,s=r=>{let o=e.par[r],c=e.o[r];ei(Zt,0,i,o*4,c[0],c[1],c[2]),n[r*3]=n[o*3]+Zt[0],n[r*3+1]=n[o*3+1]+Zt[1],n[r*3+2]=n[o*3+2]+Zt[2]};for(let r=0;r<2;r++){let o=e.side[r];this.spread[r]=Bt(this.spread[r],this.tspread[r],.04,t);for(let h=0;h<5;h++){let u=o.fingers[h],f=this.curl[r][h]=Bt(this.curl[r][h],this.tcurl[r][h],.035,t);for(let d=0;d<3;d++){let p=u.b[d],x=e.par[p];Gi(Yt,0,u.ax[0],u.ax[1],u.ax[2],h==0?f*(d?.8:.35):f*(d==0?.85:d==1?1:.7)),d==0?(Gi(Ge,0,o.pn[0],o.pn[1],o.pn[2],(h==0?-.9:(h-2.3)*.62)*this.spread[r]*(Si(Vi(o.pn,o.d),o.lat)>0?-1:1)),Ne(Pi,0,Ge,0,Yt,0),Ne(i,p*4,i,x*4,Pi,0)):Ne(i,p*4,i,x*4,Yt,0),s(p)}}let c=(h,u,f)=>{Yt[0]=-i[h*4],Yt[1]=-i[h*4+1],Yt[2]=-i[h*4+2],Yt[3]=i[h*4+3],Ne(Ge,0,Yt,0,i,u*4);let d=2*Math.atan2(Ge[0]*f[0]+Ge[1]*f[1]+Ge[2]*f[2],Ge[3]);return Ce(d)},l=c(o.fore,o.hand,o.f);Gi(Yt,0,o.f[0],o.f[1],o.f[2],l*.92),Ne(i,o.ltw*4,i,o.fore*4,Yt,0),s(o.ltw),l=c(o.clav,o.arm,o.u),Gi(Yt,0,o.u[0],o.u[1],o.u[2],-l*.72),Ne(i,o.utw*4,i,o.arm*4,Yt,0),s(o.utw)}this.cloth(t),this.matrices()}cloth(t){let e=this.rig,i=.27,n=Math.min(t,1/30),s=Math.cos(this.yaw),r=Math.sin(this.yaw);for(let o=0;o<2;o++){let c=e.side[o];c.cloth.forEach((l,h)=>{let u=this.cl[o*4+h],f=e.par[l],d=e.o[l];ei(Zt,0,this.gq,f*4,d[0],d[1],d[2]);let p=[this.gp[f*3]+Zt[0],this.gp[f*3+1]+Zt[1],this.gp[f*3+2]+Zt[2]];this.gp[l*3]=p[0],this.gp[l*3+1]=p[1],this.gp[l*3+2]=p[2],ei(Zt,0,this.gq,f*4,0,-1,0);let x=[Zt[0],Zt[1],Zt[2]],g=h==0?[0,0,1]:h==1?[0,0,-1]:[h==2?c.sg:-c.sg,0,0];ei(Zt,0,this.gq,f*4,g[0],g[1],g[2]);let m=[Zt[0],Zt[1],Zt[2]],y=this.toWorld(p),_=this.toWorld(be(p,x,i));(!u.p||Math.hypot(u.p[0]-_[0],u.p[1]-_[1],u.p[2]-_[2])>.6)&&(u.p=_.slice(),u.v=[0,0,0]);for(let C=0;C<3;C++)u.v[C]+=((_[C]-u.p[C])*230-u.v[C]*15-(C==1?9:0))*n,u.p[C]+=u.v[C]*n;let S=pe(this.toLocal(u.p),p),w=Si(S,x);w<i*.9&&(S=be(S,x,i*.9-w));let b=Si(S,m),v=h==3?-.02:-.004,M=h==3?.045:.075;b<v?S=be(S,m,v-b):b>M&&(S=be(S,m,M-b));let E=Vi(m,x),A=Si(S,E),P=.01+.4*Y(b,0,M);Math.abs(A)>P&&(S=be(S,E,(A>0?P:-P)-A)),S=ee(S);let L=this.toWorld(be(p,S,i));for(let C=0;C<3;C++)u.v[C]+=(L[C]-u.p[C])/Math.max(n,.004)*.35,u.p[C]=L[C];ma(Yt,0,x[0],x[1],x[2],S[0],S[1],S[2]),Ne(this.gq,l*4,Yt,0,this.gq,f*4)})}}matrices(){let t=this.rig,e=this.mat,i=Math.cos(this.yaw)*this.scale,n=Math.sin(this.yaw)*this.scale,s=this.scale;for(let r=0;r<t.n;r++){let o=r*4,c=this.gq[o],l=this.gq[o+1],h=this.gq[o+2],u=this.gq[o+3],f=1-2*(l*l+h*h),d=2*(c*l-h*u),p=2*(c*h+l*u),x=2*(c*l+h*u),g=1-2*(c*c+h*h),m=2*(l*h-c*u),y=2*(c*h-l*u),_=2*(l*h+c*u),S=1-2*(c*c+l*l),w=t.head[r],b=this.gp[r*3]-(f*w[0]+d*w[1]+p*w[2]),v=this.gp[r*3+1]-(x*w[0]+g*w[1]+m*w[2]),M=this.gp[r*3+2]-(y*w[0]+_*w[1]+S*w[2]),E=r*16;e[E]=i*f+n*y,e[E+1]=s*x,e[E+2]=-n*f+i*y,e[E+3]=0,e[E+4]=i*d+n*_,e[E+5]=s*g,e[E+6]=-n*d+i*_,e[E+7]=0,e[E+8]=i*p+n*S,e[E+9]=s*m,e[E+10]=-n*p+i*S,e[E+11]=0,e[E+12]=i*b+n*M+this.x,e[E+13]=s*v+this.y,e[E+14]=-n*b+i*M+this.z,e[E+15]=1}}};var L1=["ins","dnk","mid","thr","ft","hnd","pas","spd","str","vrt","stl","blk","pd","id","reb","iq","sta"],D1={gen:[2,-18,1,0,4,9,12,6,-22,-6,4,-38,2,-30,-26,8,4],cre:[5,-6,5,3,3,9,2,6,-16,2,-2,-34,-4,-30,-26,2,2],sht:[-6,-22,6,12,9,0,-4,1,-18,-8,-4,-36,-4,-30,-24,3,1],sls:[9,12,-4,-9,-6,4,-3,9,-6,13,0,-20,0,-20,-14,-2,3],two:[1,2,1,2,0,-4,-5,4,-2,5,7,-10,10,-6,-8,4,5],pnt:[6,2,-2,-6,-4,-14,-10,-5,7,0,-10,-2,-8,2,6,2,0],str:[0,-6,5,6,4,-16,-10,-8,2,-6,-12,2,-8,2,2,3,0],rim:[2,8,-22,-50,-22,-32,-20,-8,10,6,-10,14,-10,13,10,0,-2],bst:[9,10,-14,-44,-20,-28,-16,-9,14,3,-12,2,-12,6,12,-2,-2]},ls=(a,t,e,i,n,s,r)=>({id:a,city:t,name:e,arena:i,c:n,style:s,roster:r}),N1=[ls("HBR","Harbor City","Breakers","Breakwater Center",["#0b5563","#f4f1e6","#ff7a59","#0b5563"],{num:"Anton",pat:"wave"},[["Dorian Vance",3,"PG",191,89,"cre","d3","curlfade","goatee",{sl:1}],["Malik Thorne",11,"SG",196,83,"sht","d2","waves","stubble",{hb:1}],["Isaiah Brandt",24,"SF",203,85,"two","d4","twists","full",{lg:1}],["Cassius Oyelaran",8,"PF",206,81,"pnt","d1","buzz","goatee",{}],["Emeka Strand",44,"C",213,84,"rim","d1","bald","full",{kn:1}],["Theo Marsh",12,"PG",188,76,"gen","l1","short","stubble",{}],["Julian Acheampong",20,"SG",198,75,"sls","d2","dreads","none",{sl:2}],["Rafe Delacroix",15,"SF",201,74,"sht","m1","curlfade","goatee",{}],["Bram Kowalczyk",31,"PF",208,75,"str","l2","short","full",{}],["Tobias Quill",50,"C",211,73,"bst","d3","cornrows","stubble",{}]]),ls("FRG","Ironvale","Forge","The Foundry",["#17181c","#f2541b","#c3c9cf","#1b1c21"],{num:"Squada One",pat:"chevron"},[["Kellan Rooks",1,"PG",188,84,"gen","d4","cornrows","goatee",{hb:1}],["Deshawn Ferrow",5,"SG",193,86,"sls","d2","hightop","none",{sl:1,lg:1}],["Marcus Ilunga",21,"SF",203,82,"two","d1","buzz","full",{}],["Viktor Harrow",33,"PF",208,83,"str","l2","short","stubble",{}],["Goran Stahl",55,"C",216,85,"bst","l1","bald","full",{kn:2}],["Perry Lockett",10,"PG",185,75,"cre","d3","dreads","goatee",{}],["Amos Tull",14,"SG",196,75,"sht","d3","waves","stubble",{}],["Nico Varga",22,"SF",201,74,"two","m2","bun","full",{}],["Jerome Caskey",42,"PF",206,74,"pnt","d2","curlfade","none",{sl:3}],["Ellis Boateng",52,"C",211,75,"rim","d1","buzz","goatee",{}]]),ls("VLT","Midland","Voltage","Grid Arena",["#1d2433","#c6ff2e","#ffffff","#222b3d"],{num:"Russo One",pat:"bolt"},[["Zeke Amaro",0,"PG",190,88,"sls","d3","twists","goatee",{sl:2,hb:1}],["Tyrell Quint",13,"SG",195,82,"sht","d2","curlfade","none",{}],["Andre Solace",7,"SF",204,87,"cre","d2","waves","full",{sl:1}],["Moses Kettering",32,"PF",207,80,"pnt","d1","bald","full",{}],["Idris Vandermeer",54,"C",214,81,"rim","d3","afro","goatee",{lg:2}],["Cole Farraday",4,"PG",187,74,"sht","l1","short","stubble",{}],["Rashad Umber",9,"SG",198,75,"two","d2","cornrows","goatee",{}],["Lior Benami",18,"SF",202,73,"sht","m2","curlfade","full",{}],["Quincy Dray",25,"PF",205,75,"sls","d4","hightop","none",{}],["Hollis Embry",40,"C",210,73,"str","m1","buzz","full",{}]]),ls("MON","Kingsport","Monarchs","Regal Hall",["#4a1747","#e7ab8d","#fff6ec","#43143f"],{num:"Alfa Slab One",pat:"pin"},[["Lucien Prewitt",4,"PG",193,85,"gen","m1","waves","goatee",{}],["Xavier Nwosu",23,"SG",197,87,"cre","d1","buzz","goatee",{sl:1}],["Terrence Gallow",9,"SF",201,80,"sht","d3","afro","stubble",{hb:1}],["August Reyes-Bell",34,"PF",206,84,"pnt","m2","curlfade","full",{}],["Bastien Okonjo",15,"C",212,82,"bst","d2","cornrows","full",{kn:3}],["Devin Sallow",2,"PG",186,75,"cre","d4","twists","none",{}],["Marlon Tace",16,"SG",194,74,"two","d2","bald","goatee",{}],["Piotr Wolan",28,"SF",203,75,"sht","l2","short","none",{}],["Omar Finch",36,"PF",205,74,"two","d1","dreads","full",{}],["Grady Holm",51,"C",213,74,"rim","l1","bun","full",{}]]),ls("GLC","Northgate","Glaciers","The Icehouse",["#0b2447","#7fd6f2","#ffffff","#0d2c57"],{num:"Anton",pat:"shard"},[["Soren Kell",10,"PG",194,84,"sht","l2","short","stubble",{hb:1}],["Jamal Whitlock",2,"SG",196,83,"two","d2","waves","goatee",{lg:1}],["Tomas Lindqvist",17,"SF",205,86,"cre","l1","bun","full",{}],["Darius Achebe",25,"PF",206,82,"sls","d1","hightop","none",{sl:2}],["Mikhail Orlenko",41,"C",218,86,"str","l2","buzz","full",{}],["Wes Tarrant",5,"PG",185,74,"gen","d4","buzz","none",{}],["Keon Abbey",12,"SG",193,76,"sls","d3","twists","goatee",{sl:1}],["Felix Raud",19,"SF",200,74,"sht","l1","short","goatee",{}],["Dominic Pell",30,"PF",207,75,"pnt","d2","bald","full",{}],["Ibrahim Sato",45,"C",210,74,"rim","d2","curlfade","none",{}]]),ls("TMB","Redwood","Timber","The Lodge",["#14452f","#f0e6cf","#c8763b","#123c29"],{num:"Graduate",pat:"plank"},[["Miles Carrow",12,"PG",190,83,"cre","d3","cornrows","stubble",{}],["Ty Beckford",6,"SG",194,81,"sht","d4","curlfade","goatee",{sl:1}],["Elijah Stroud",30,"SF",202,84,"sls","d2","dreads","goatee",{hb:1}],["Jonah Birch",35,"PF",208,83,"str","l1","short","full",{}],["Abel Mensah-Ford",53,"C",211,87,"bst","d1","buzz","full",{kn:1}],["Kip Rollins",7,"PG",184,75,"gen","d2","waves","none",{}],["Desmond Orr",13,"SG",197,75,"two","d1","bald","goatee",{lg:2}],["Hank Sievers",21,"SF",203,73,"sht","l2","bun","full",{}],["Luka Petran",27,"PF",207,74,"pnt","l1","buzz","stubble",{}],["Andre Whitcombe",43,"C",212,74,"rim","d3","afro","none",{}]]),ls("HRN","Vistamar","Herons","Saltgrass Arena",["#e2503f","#fff0dc","#22384f","#c9432f"],{num:"Racing Sans One",pat:"reed"},[["Rico Santavita",1,"PG",189,85,"gen","m1","curlfade","stubble",{hb:1}],["Kareem Osei",14,"SG",198,88,"sht","d1","waves","full",{sl:1}],["Brandt Calloway",22,"SF",201,80,"two","m2","short","goatee",{}],["Silas Nakamura",31,"PF",206,82,"sls","m1","bun","goatee",{lg:1}],["Tunde Baptiste",46,"C",213,83,"rim","d1","twists","none",{}],["Eli Paz",3,"PG",187,75,"cre","m2","curlfade","none",{}],["Darnell Swope",11,"SG",195,74,"sls","d2","hightop","goatee",{sl:2}],["Mateo Cruzado",20,"SF",200,75,"two","m1","buzz","full",{}],["Vince Ambrose",33,"PF",205,74,"str","d4","bald","goatee",{}],["Oskar Finn",50,"C",214,73,"bst","l2","short","full",{}]]),ls("MID","Metro","Midnight","Skyline Dome",["#0e1020","#9d6bff","#43f5c0","#171a38"],{num:"Russo One",pat:"city"},[["Nyles Carter-Reed",7,"PG",192,87,"cre","d2","dreads","goatee",{hb:1,sl:2}],["Asa Monteith",8,"SG",196,82,"two","d3","waves","none",{lg:1}],["Cairo Bellamy",0,"SF",205,90,"sls","d1","twists","goatee",{sl:1}],["Reggie Thibault",42,"PF",206,80,"pnt","d2","buzz","full",{}],["Kwame Lattimore",56,"C",212,81,"rim","d1","cornrows","goatee",{}],["Trey Novak",5,"PG",188,75,"sht","l1","short","stubble",{}],["Joss Underhill",10,"SG",194,74,"gen","m2","curlfade","none",{}],["Samir Haddon",23,"SF",201,75,"sht","m1","afro","goatee",{hb:1}],["Leon Pryce",32,"PF",207,75,"str","d4","bald","full",{}],["Grant Olawale",51,"C",210,74,"bst","d2","hightop","stubble",{kn:2}]])],ad={d1:"#553220",d2:"#684029",d3:"#805034",d4:"#986543",m1:"#b07a55",m2:"#c69069",l1:"#cd9b7b",l2:"#dbad90"};var Fe=N1.map((a,t)=>({...a,full:a.city+" "+a.name,players:a.roster.map((e,i)=>{let[n,s,r,o,c,l,h,u,f,d]=e,p=Ci(t*131+i*17+7),x=D1[l],g={};L1.forEach((A,P)=>g[A]=Y(Math.round(c+x[P]+(p()-.5)*7),25,99));let m=r=="C"?.7+p()*.3:r=="PF"?.35+p()*.4:p()*.25,y=r=="PG"||r=="SG"?.25+p()*.6:r=="SF"?p()*.6:0,_=h[0]=="d"?"african":h=="m1"||h=="m2"?"mix":"cauc",S={};for(let A of["wide","long","strong","round","tri","age","nose","lips"])S["f_"+A]=p()<.45?p()*.9:0;_=="cauc"&&(S.cauc=.85+p()*.15),_=="mix"&&(S.cauc=.2+p()*.5,p()<.3&&(S.asian=.6)),(n=="Silas Nakamura"||n=="Ibrahim Sato")&&(S.asian=_=="mix"?.9:.35);let w=Ci(t*977+i*53+11),b=["wide","long","strong","round","tri","age","nose","lips","brow","jaw","flare","lean","sleepy","ears"];for(let A of b)S["f_"+A]=(S["f_"+A]||0)*.55;for(let A=0;A<4;A++){let P="f_"+b[Math.floor(w()*b.length)];S[P]=Math.min(1.15,S[P]+.45+w()*.6)}S.f_asA=(w()-.5)*2.4,S.f_asB=(w()-.5)*2.4;let v=-.5+w()*3.5+(S.f_age>.6?2:0),M=[1.9002+w()*.0022,.0038+w()*.0018],E=n.split(" ");return{id:a.id+s,name:n,first:E[0],last:E.slice(1).join(" "),num:s,pos:r,cm:o,ovr:c,arch:l,r:g,team:t,look:{h:o/200,big:m,lean:y,face:S,hl:v,br:M,tone:h,tex:h[0]=="d"?"dark":h[0]=="m"?"tan":"light",hair:u,beard:f,hairC:h[0]=="l"?p()<.5?"#3a2616":"#6b4a2a":"#0d0a09",sl:d.sl||0,lg:d.lg||0,kn:d.kn||0,hb:d.hb||0,tat:p()<.55?1+Math.floor(p()*7):0,tatR:p()<.5?1+Math.floor(p()*7):0,sock:.2+p()*.12,shoe:Math.floor(p()*5),seed:Math.floor(p()*1e6)}}})})),_r=a=>Math.round(a.players.slice(0,5).reduce((t,e)=>t+e.ovr,0)/5*.78+a.players.slice(5).reduce((t,e)=>t+e.ovr,0)/5*.22),od=a=>Math.round(a.players.slice(0,8).reduce((t,e)=>t+Math.max(e.r.ins,e.r.thr,e.r.mid)*.7+e.r.hnd*.15+e.r.pas*.15,0)/8),ld=a=>Math.round(a.players.slice(0,8).reduce((t,e)=>t+Math.max(e.r.pd,e.r.id)*.75+Math.max(e.r.stl,e.r.blk)*.25,0)/8);var gn=(a,t)=>{let e=document.createElement("canvas");return e.width=a,e.height=t,e};function xn(a,t=!0,e=!1){let i=new Wr(a);return i.colorSpace=t?si:Oi,i.anisotropy=8,e&&(i.wrapS=i.wrapT=Jn),i}var tn=a=>{let t=parseInt(a.slice(1),16);return((t>>16)*.3+(t>>8&255)*.59+(t&255)*.11)/255};function Vn(a,t,e){let i=r=>[1,3,5].map(o=>parseInt(r.slice(o,o+2),16)),n=i(a),s=i(t);return"#"+n.map((r,o)=>Math.round(r+(s[o]-r)*e).toString(16).padStart(2,"0")).join("")}function xa(a,t){let[e,i,n]=a.c,s=tn(i)>.8?i:"#f5f5f2";return t?{base:s,ink:e,trim:tn(n)>.85?e:n,alt:tn(i)>.8?n:i,dark:e}:{base:e,ink:tn(i)>.35?i:"#ffffff",trim:n,alt:i,dark:Vn(e,"#000000",.45)}}function Wn(a,t,e,i,n,s,r){a.save(),a.translate(e,i),a.scale(n/100,n/100),a.lineJoin="round",a.lineCap="round";let o=l=>a.fillStyle=l,c=(...l)=>{a.beginPath(),l.forEach((h,u)=>u?a.lineTo(h[0],h[1]):a.moveTo(h[0],h[1])),a.closePath(),a.fill()};switch(t.id){case"HBR":o(s),a.beginPath(),a.moveTo(-96,52),a.bezierCurveTo(-60,-60,10,-108,84,-56),a.bezierCurveTo(40,-66,18,-30,44,-4),a.bezierCurveTo(60,14,86,8,96,-8),a.bezierCurveTo(98,40,60,64,18,60),a.bezierCurveTo(-24,56,-50,30,-96,52),a.fill(),o(r);for(let l=0;l<3;l++)a.beginPath(),a.moveTo(-90,62+l*16),a.bezierCurveTo(-40,38+l*16,10,82+l*14,88,50+l*16),a.bezierCurveTo(20,96+l*12,-40,54+l*16,-90,68+l*16),a.fill();break;case"FRG":o(s),c([-78,-34],[86,-34],[86,-8],[40,6],[26,38],[56,62],[56,82],[-56,82],[-56,62],[-26,38],[-34,8],[-78,-10]),o(r),c([-8,-42],[-34,-86],[-6,-70],[4,-104],[18,-66],[44,-84],[24,-42]);break;case"VLT":o(s),c([26,-100],[-58,16],[-6,16],[-30,100],[62,-22],[8,-22]),a.strokeStyle=r,a.lineWidth=10,a.beginPath(),a.arc(0,0,92,.35,2),a.stroke(),a.beginPath(),a.arc(0,0,92,3.5,5.15),a.stroke();break;case"MON":o(s),c([-84,46],[-92,-46],[-46,-4],[0,-84],[46,-4],[92,-46],[84,46]),o(r),a.fillRect(-84,56,168,20);for(let[l,h]of[[-92,-56],[0,-94],[92,-56]])a.beginPath(),a.arc(l,h,11,0,fe),a.fill();break;case"GLC":o(s),c([0,-100],[50,-20],[96,70],[30,56],[0,88],[-30,56],[-96,70],[-50,-20]),o(r),c([0,-70],[26,-12],[0,44],[-26,-12]),c([44,6],[70,54],[34,40]),c([-44,6],[-70,54],[-34,40]);break;case"TMB":o(s);for(let l=0;l<3;l++)c([0,-100+l*44],[42+l*14,-34+l*42],[-42-l*14,-34+l*42]);o(r),a.fillRect(-13,50,26,46);break;case"HRN":a.strokeStyle=s,a.lineWidth=20,a.beginPath(),a.moveTo(30,92),a.bezierCurveTo(-62,58,72,-2,-4,-34),a.bezierCurveTo(-34,-48,-30,-82,2,-84),a.stroke(),o(s),a.beginPath(),a.ellipse(6,-80,20,15,.2,0,fe),a.fill(),o(r),c([20,-90],[98,-66],[22,-68]),o(s),c([-12,40],[-94,8],[-70,34],[-96,44],[-62,56],[-80,74],[2,82]),o(r),a.beginPath(),a.arc(8,-83,4.5,0,fe),a.fill(),c([-12,-92],[-60,-104],[-8,-84]);break;case"MID":o(s),a.beginPath(),a.arc(0,0,92,.9,5.4),a.arc(28,-10,70,5.2,1.1,!0),a.fill(),o(r),[[-20,14,18,56],[2,-20,20,90],[26,2,16,68],[46,26,14,44]].forEach(l=>a.fillRect(...l));break}a.restore()}var F1=(a,t,e,i,n)=>{a.font=`${i}px "${e}"`;let s=a.measureText(t).width;return s>n?n/s:1};function cd(a,t,e,i,n,s,r,o,c,l=0,h=0){a.save(),a.translate(e,i),a.scale(.735*F1(a,t,n,s,r/.735),1),a.font=`${s}px "${n}"`,a.textAlign="center",a.textBaseline="middle",h&&(a.letterSpacing=h+"px"),c&&l&&(a.lineJoin="round",a.strokeStyle=c,a.lineWidth=l,a.strokeText(t,0,0)),a.fillStyle=o,a.fillText(t,0,0),a.restore()}function hd(a,t,e,i,n,s,r,o,c,l){a.save(),a.font=`${s}px "${n}"`,a.textAlign="center",a.textBaseline="middle";let h=0,u=[...t].map(x=>{let g=a.measureText(x).width+s*.03;return h+=g,g}),f=400,d=Math.min(1,f/h),p=-h*d/2/r;a.translate(e,i+r),a.scale(.735,1);for(let x=0;x<t.length;x++)p+=u[x]*d/2/r,a.save(),a.rotate(p),a.translate(0,-r),a.scale(d,1),l&&(a.strokeStyle=c,a.lineWidth=l,a.lineJoin="round",a.strokeText(t[x],0,0)),a.fillStyle=o,a.fillText(t[x],0,0),a.restore(),p+=u[x]*d/2/r;a.restore()}function z1(a,t,e,i,n){let s=t.style.pat;a.save(),a.globalAlpha=1;let r=(c,l,h)=>{a.fillStyle=h,a.fillRect(c,0,l-c,n)},o=[[0,i*.052],[i*.448,i*.552],[i*.948,i]];if(s=="wave"){for(let[c,l]of o)r(c,l,e.ink);a.strokeStyle=e.trim,a.lineWidth=7;for(let c of[i*.056,i*.444,i*.556,i*.944]){a.beginPath();for(let l=0;l<=n;l+=8)a.lineTo(c+Math.sin(l*.03)*6,l);a.stroke()}}if(s=="chevron"){for(let[c,l]of o)r(c,l,e.dark);a.strokeStyle=e.trim,a.lineWidth=10,a.lineJoin="miter";for(let c of[.25,.75])for(let l=0;l<3;l++)a.globalAlpha=.9-l*.28,a.beginPath(),a.moveTo(i*(c-.2),n*(.8+l*.045)),a.lineTo(i*c,n*(.9+l*.045)),a.lineTo(i*(c+.2),n*(.8+l*.045)),a.stroke()}if(s=="bolt"){for(let[c,l]of o)r(c,l,e.alt);a.fillStyle=e.ink;for(let c of[0,.5,1])a.beginPath(),[[.012,.3],[-.03,.62],[-.002,.62],[-.02,.95],[.034,.55],[.006,.55],[.03,.3]].forEach((l,h)=>a[h?"lineTo":"moveTo"](i*(c+l[0]),n*l[1])),a.fill()}if(s=="pin"){a.globalAlpha=.32,a.fillStyle=e.ink;for(let c=0;c<i;c+=i/44)a.fillRect(c,0,2,n);a.globalAlpha=1;for(let[c,l]of o)r(c,l,e.ink)}if(s=="shard"){for(let[l,h]of o)r(l,h,e.ink);a.fillStyle=e.trim=="#ffffff"?e.alt:e.trim;let c=Ci(5);for(let l of[0,.5,1])for(let h=0;h<9;h++){let u=n*(.3+h*.08),f=c()*.03+.02;a.globalAlpha=.55,a.beginPath(),a.moveTo(i*(l-f),u),a.lineTo(i*(l+f*.6),u+n*.03),a.lineTo(i*(l-f*.2),u+n*.11),a.fill()}}if(s=="plank"){for(let[c,l]of o)r(c,l,e.alt);a.fillStyle=e.ink;for(let c of[i*.054,i*.436,i*.554,i*.936])a.fillRect(c,0,10,n)}if(s=="reed"){for(let[l,h]of o)r(l,h,e.dark);let c=Ci(4);a.lineCap="round";for(let l of[0,.5,1])for(let h=0;h<13;h++){let u=(c()-.5)*.12,f=.25+c()*.45;a.strokeStyle=h%3?e.ink:e.trim,a.lineWidth=3+c()*4,a.beginPath(),a.moveTo(i*(l+u),n),a.quadraticCurveTo(i*(l+u),n*(1-f*.6),i*(l+u+(c()-.5)*.05),n*(1-f)),a.stroke()}}if(s=="city"){for(let[l,h]of o)r(l,h,e.dark);let c=Ci(9);for(let l of[.25,.75])for(let h=-9;h<=9;h++){let u=.05+c()*.12;a.fillStyle=h%2?e.ink:e.trim,a.globalAlpha=.8,a.fillRect(i*(l+h*.0205-.008),n*(1-u-.06),i*.015,n*.4)}}a.restore()}function ud(a,t,e,i=1024){let n=gn(i,i),s=n.getContext("2d"),r=xa(a,t);s.scale(i/1024,i/1024);let o=1024,c=1024,l=x=>(1-(x-1.05)/.7)*c;s.fillStyle=r.base,s.fillRect(0,0,o,c),z1(s,a,r,o,c);let h=a.style.num,u=tn(r.base)>.5?r.trim==r.base?r.dark:r.trim:r.dark,f=tn(r.ink)>.4&&tn(r.base)>.4?r.dark:u,d=f==r.ink?r.alt!=r.ink&&r.alt!=r.base?r.alt:r.base:f,p=(t?a.name:a.city).toUpperCase();return hd(s,p,o*.25,l(1.512),h,84,640,r.ink,d,9),cd(s,String(e.num),o*.25,l(1.375),h,190,330,r.ink,d,13),cd(s,String(e.num),o*.75,l(1.4),h,322,400,r.ink,d,16),hd(s,e.last.toUpperCase(),o*.75,l(1.578),"Saira Extra Condensed",80,900,r.ink,null,0),s.save(),s.translate(o*.75,l(1.638)),s.scale(.735,1),Wn(s,a,0,0,22,r.ink,r.trim==r.base?r.ink:r.trim),s.restore(),s.fillStyle=r.ink,s.font='700 17px "Saira Extra Condensed"',s.fillText("UBL",o*.305,l(1.572)),n}function fd(a,t){let n=gn(1024,512),s=n.getContext("2d"),r=xa(a,t);s.fillStyle=r.base,s.fillRect(0,0,1024,512);let o=.13;for(let c of[0,.5]){let l=1024*(c+o);if(a.style.pat=="pin"){s.globalAlpha=.3,s.fillStyle=r.ink;for(let h=0;h<22;h++)s.fillRect(1024*c+h*1024/44,0,2,512);s.globalAlpha=1}s.fillStyle=a.style.pat=="bolt"||a.style.pat=="plank"?r.alt:r.ink,s.beginPath(),s.moveTo(l-22,0),s.lineTo(l+22,0),s.lineTo(l+46,512),s.lineTo(l-46,512),s.fill(),s.fillStyle=r.trim,s.beginPath(),s.moveTo(l-26,0),s.lineTo(l-20,0),s.lineTo(l-42,512),s.lineTo(l-52,512),s.fill(),s.beginPath(),s.moveTo(l+26,0),s.lineTo(l+20,0),s.lineTo(l+42,512),s.lineTo(l+52,512),s.fill(),s.save(),s.translate(1024*(c+(c?.205:.045)),512*.8),s.scale(.8,1),Wn(s,a,0,0,34,r.ink,r.trim==r.base?r.dark:r.trim),s.restore()}return s.fillStyle=r.ink,s.fillRect(0,0,1024,24),s.fillStyle=r.trim==r.base?r.alt:r.trim,s.fillRect(0,20,1024,5),s.fillStyle=r.ink,s.fillRect(0,497,1024,15),n}function dd(a,t,e){let i=xa(a,t),n=a.c,s=(e.shoe*3+(e.seed>>3))%8,r="#f1f1ee",o="#131417",c=m=>tn(m)>.5?o:r,l=(m,y)=>Math.abs(tn(m)-tn(y))>.16?y:c(m),h=[[t?r:n[0],l(t?r:n[0],i.ink),"#f7f7f4","#a8743f"],[n[0],l(n[0],n[1]),"#f7f7f4",n[1]],[o,l(o,n[1]),"#202227",n[1]],[r,n[0],"#f7f7f4",n[0]],[n[1],l(n[1],n[0]),"#f7f7f4",o],["#c9ff3c",o,"#f7f7f4",o],["#ff5a4d","#ffd9c7","#fff6ee","#8fe3e0"],[o,"#f1f1ee","#f7f7f4","#a8743f"]][s],[u,f,d,p]=h,x=s==2||s==7?"#2a2c31":Vn(u,tn(u)>.5?"#000000":"#ffffff",.14),g=s==2?f:s==5?o:tn(x)>.5&&s%2?f:r;return{A:u,B:f,M:d,O:p,T:x,L:g,k:(e.shoe+e.seed%7)%5}}function Ch(a){let t=gn(256,512),e=t.getContext("2d"),i=Ci(a*97+3);e.fillStyle="#fff",e.fillRect(0,0,256,512),e.strokeStyle=e.fillStyle="#10161c",e.lineCap="round";let n=5+Math.floor(i()*6);for(let s=0;s<n;s++){let r=i()*256,o=30+i()*440,c=24+i()*46,l=Math.floor(i()*7);for(let h of[-256,0,256]){if(e.save(),e.translate(r+h,o),e.rotate((i()*0+s)*1.3),e.lineWidth=2.5,l==0)for(let u=0;u<9;u++)e.beginPath(),e.ellipse(0,0,c*.28,c*(.35+u*.05),u*.7,0,Math.PI),e.stroke();if(l==1)for(let u=0;u<7;u++)e.beginPath(),e.moveTo(0,u*7-20),e.quadraticCurveTo(c*.6,u*9-40,c*1.05,u*13-26),e.stroke(),e.beginPath(),e.moveTo(0,u*7-20),e.quadraticCurveTo(-c*.6,u*9-40,-c*1.05,u*13-26),e.stroke();if(l==2)for(let u=0;u<5;u++)e.lineWidth=5-u*.6,e.strokeRect(-c*.6+u*6,-c*.6+u*6,c*1.2-u*12,c*1.2-u*12);if(l==3){e.beginPath();for(let u=0;u<11;u++){let f=u*fe*2/5.5,d=u%2?c*.35:c*.8;e.lineTo(Math.cos(f)*d,Math.sin(f)*d)}e.closePath(),e.stroke()}if(l==4){e.lineWidth=4,e.beginPath();for(let u=0;u<50;u++){let f=u*.33;e.lineTo(Math.cos(f)*u*c/50,Math.sin(f)*u*c/50)}e.stroke()}if(l==5){e.lineWidth=3;for(let u=0;u<4;u++){e.beginPath();for(let f=0;f<16;f++)e.lineTo(-c+f*c/8,u*11-20+Math.sin(f*1.7+u)*7);e.stroke()}}if(l==6)for(let u=0;u<14;u++)e.beginPath(),e.arc((u%5-2)*10,(Math.floor(u/5)-1)*12,3.4,0,fe),e.fill();e.restore()}}if(i()<.6){let s=60+i()*380;e.fillRect(0,s,256,9),e.fillRect(0,s+16,256,4),e.fillRect(0,s+26,256,14)}return t}var pd=`varying vec2 vS;uniform vec4 uA,uB,uM,uO,uT,uL;uniform float uK;float gR,gH,gHs;
float ed(float d){float w=fwidth(d)*.75+1e-6;return smoothstep(-w,w,d);}
float fine(float f){return clamp(1.3-f*1.6,0.,1.);} // fades detail that is smaller than a pixel
vec3 bump(vec3 n,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
float knit(vec2 p){vec2 q=p*vec2(560.,430.);q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q)-.5;return 1.-smoothstep(.10,.46,length(f*vec2(1.,.8)+vec2(0.,abs(f.x)*.5)));}
vec3 shoe(){float pv=vS.y*8.;int part=int(floor(pv));float h=clamp((fract(pv)-.02)/.96,0.,1.),e=vS.x,cl=min(e,1.-e)*52.;vec3 q=vec3(abs(vB.x)-.22545,vB.y+.022,vB.z+.0078);vec3 c;gR=.7;gH=0.;gHs=1.;
 float px=max(length(dFdx(q)),length(dFdy(q)));vec3 an=abs(normalize(vBN));vec2 sp=an.y>max(an.x,an.z)?q.xz:an.x>an.z?q.zy:q.xy;
 if(part==0){float kn=knit(sp)*fine(px*430.);c=uA.rgb*(.86+.20*kn);gH=kn*.00022;gR=.82;
  float side=q.x>-.004?1.:0.;
  if(uK<.5){vec2 g=q.zy*190.;g.x+=.5*step(1.,mod(g.y,2.));float r=.58*smoothstep(.150,.0,q.z)*smoothstep(.150,.05,q.y);float d=r-length(fract(g)-.5);c=mix(c,uB.rgb,ed(d)*step(.03,r));} // halftone fade
  else if(uK<1.5){float t=abs(fract(q.y/.030)-.5)*2.;float d=.070+.020*t-q.z;c=mix(c,uB.rgb*(.88+.16*kn),ed(d));float l=.0022-abs(d+.0075);c=mix(c,uB.rgb,ed(l));} // cut line
  else if(uK<2.5){float n=vn(q*vec3(210.))*.6+vn(q*vec3(470.)+7.)*.4;c=mix(c,uB.rgb,ed(n-.69)*step(q.z,.20));} // paint flecks
  else if(uK<3.5){float n=vn(q*vec3(16.,22.,14.)+3.)*7.;float d=.10-abs(fract(n)-.5);c=mix(c,uB.rgb,ed(d)*.85);} // contour lines
  else c=mix(c,uB.rgb*(.86+.2*kn),smoothstep(.07,.235,q.z+(h21(floor(sp*560.))-.5)*.05)); // dip fade
  float w=.0118+.022*smoothstep(.14,.262,q.z)-.004*exp(-pow((q.z-.12)/.05,2.)),yb=.0235+.030*smoothstep(.205,.29,q.z);float gd=yb+w-q.y+.006*smoothstep(.0,-.06,q.z);float g=ed(gd); // rubberised rand
  vec3 rc=mix(uA.rgb,uB.rgb,uK<1.5||uK>3.5?.0:.88)*.90;c=mix(c,rc,g);gR=mix(gR,.46,g);gH=mix(gH,.0006,g);
  float hc=min((-.004-.62*(q.y-.040))-q.z,(.124+.12*(q.z+.06))-q.y),hg=ed(hc)*(1.-g);vec3 hcC=mix(uB.rgb,uA.rgb,uK>.5&&uK<1.5?.75:0.);c=mix(c,hcC*.96,hg);gR=mix(gR,.34,hg);gH=mix(gH,.0008+.00028*sin(q.y*1500.)*fine(px*500.)*step(.004,hc),hg); // moulded heel
  float th=ed(7.55-cl)*ed(h-.655);float ey=ed(10.3-cl)*ed(h-(.615+.012*cl*.1))*(1.-th);vec3 ec=mix(uA.rgb,uB.rgb,.0)*.72+.02;c=mix(c,ec,ey*ed(.955-h));gR=mix(gR,.55,ey);gH=mix(gH,.0007,ey);
  float st=max(.12-abs(cl-9.75),-1.)*ey;c=mix(c,uL.rgb*.8,step(0.,.12-abs(cl-9.75))*ey*step(.35,fract(h*95.))*fine(px*300.)*.7);
  if(ey>.5){for(int i=0;i<6;i++){float y=.695+.041*float(i);float r=length(vec2((cl-8.75)/.58,(h-y)/.0125));c=mix(c,vec3(.015),ed(1.-r));c=mix(c,uL.rgb*.55,ed(1.55-r)*ed(r-1.));}}
  if(th>.0){float m=.5+.5*sin(q.x*2600.)*sin((q.y+q.z)*2100.);vec3 tc=uT.rgb*(.84+.22*m*fine(px*900.));float lb=ed(4.1-cl)*ed(h-.945)*ed(.992-h);tc=mix(tc,uB.rgb,lb);float v=abs(q.x+.0002);float fl=ed(.0040-v*1.1-abs(h-.970)*.20)*lb;tc=mix(tc,uA.rgb,fl);c=mix(c,tc,th);gR=mix(gR,.86,th);gH=mix(gH,.00015*m,th);}
  float co=ed(h-.865)*(1.-th)*(1.-ed(10.-cl)*0.);c=mix(c,mix(uT.rgb,uA.rgb*.8,.25)*(.88+.14*kn),co*(1.-hg));gR=mix(gR,.88,co);float cs=.0045-abs(h-.857);c=mix(c,c*.45,ed(cs)*(1.-th)*step(10.3,cl)*.8);
 }else if(part==1){float fo=vn(q*vec3(900.))*fine(px*600.);c=uM.rgb*(.95+.07*fo);gR=.62;gH=.00010*fo;float inn=q.x<-.004?1.:0.;
  float gl=.030-abs(h-.440);c=mix(c,uB.rgb,ed(gl)*smoothstep(-.03,.02,q.z)*smoothstep(.215,.17,q.z));
  float wz=.032-abs(q.z+.026),wd=min(wz,(.17-abs(h-.66))*.09);float wn=ed(wd);float rb=.5+.5*sin(q.z*1250.);c=mix(c,uB.rgb*(.72+.40*rb),wn);gR=mix(gR,.22,wn);gH=mix(gH,-.0011+.0007*rb,wn);float wo=ed(.0014-abs(wd));c=mix(c,uM.rgb*.55,wo*.6); // heel cushion window
  float fz=.036-abs(q.z-.158),fd=min(fz,(.115-abs(h-.68))*.09)*(1.-inn)-inn;float fn=ed(fd);c=mix(c,mix(uM.rgb,uB.rgb,.72)*(.8+.25*rb),fn);gR=mix(gR,.3,fn);gH=mix(gH,-.0008+.0005*rb,fn);
  float tp=.205+.62*smoothstep(.222,.262,q.z)+.16*smoothstep(-.050,-.074,q.z);float ot=ed(tp-h);c=mix(c,uO.rgb*.92,ot);gR=mix(gR,.58,ot);gH=mix(gH,.0008+.0004*step(.5,fract(q.z*170.))*fine(px*170.),ot);
  c*=mix(.80,1.,smoothstep(.0,.30,h));
 }else if(part==2){vec2 r=q.xz;float bd=min(min(vS.x,1.-vS.x)*9.,1.);float z=abs(fract(r.x*42.)-.5)*2.,l=abs(fract(r.y*105.+z*1.35)-.5)*2.;float gv=smoothstep(.30,.52,l);float f=fine(px*170.);c=uO.rgb*mix(.80,mix(.42,1.,gv),f);gH=.0011*gv*f;gR=.62;
  float sh=min(.030-abs(r.y-.046),.021-abs(r.x+.002)),sn=ed(sh);float cb=mod(floor(r.x*260.)+floor(r.y*260.),2.);c=mix(c,mix(vec3(.030),vec3(.075),cb*fine(px*400.)),sn);gR=mix(gR,.22,sn);gH=mix(gH,0.,sn);c=mix(c,uB.rgb,ed(.0022-abs(sh+.0022)));
 }else if(part==3){float w=sin(e*260.+h*18.);c=uL.rgb*(.86+.14*w*fine(px*700.));gH=.00012*w;gR=.85;}
 else if(part==4){float w=step(.5,fract(e*16.));c=mix(uB.rgb,uA.rgb,.12*w);gR=.75;gH=.0002*w;}
 else{float kn=knit(sp*1.3)*fine(px*430.);c=mix(uT.rgb,uB.rgb,.10)*(.55+.12*kn);gR=.9;}
 return max(c,vec3(.006));}`,md="diffuseColor.rgb=shoe();",gd="roughnessFactor=gR;",xd="normal=bump(normal,-vViewPosition,gH);";var Mr=a=>new Ct(a),Dl=class{constructor(t,e,i){this.man=t,this.buf=e,this.T=i;let n=([h,u,f])=>new{f32:Float32Array,i16:Int16Array,u16:Uint16Array,u8:Uint8Array,i8:Int8Array}[f](e,h,u);this.m={};for(let[h,u]of Object.entries(t.meshes)){let f=this.m[h]={n:u.n};for(let p of["pos","nrm","uv","ji","jw","idx","ao","hair"])u[p]&&(f[p]=n(u[p]));let d=p=>p?{i:n(p.i),d:n(p.d)}:null;f.morph=(u.morph||[]).map(d),u.ex&&(f.ex=u.ex.map(d).map(p=>{let x=new Int16Array(u.n*4);if(p)for(let g=0;g<p.i.length;g++)for(let m=0;m<3;m++)x[p.i[g]*4+m]=Math.round(p.d[g*3+m]*3.2767);return new Re(x,4,!0)}))}let s=this.m.jersey,r=new Map,o=new Int32Array(s.n);for(let h=0;h<s.n;h++){let u=[0,1,2].map(f=>Math.round(s.pos[h*3+f]*2e4)).join();r.has(u)||r.set(u,h),o[h]=r.get(u)}let c=new Map;for(let h=0;h<s.idx.length;h+=3)for(let u=0;u<3;u++){let f=o[s.idx[h+u]],d=o[s.idx[h+(u+1)%3]],p=f<d?f*1e5+d:d*1e5+f;c.set(p,(c.get(p)||0)+1)}let l=[];for(let[h,u]of c)if(u==1){let f=Math.floor(h/1e5),d=h%1e5;s.pos[f*3+1]>1.2&&l.push([f,d])}s.edge=new Float32Array(s.n);for(let h=0;h<s.n;h++){let u=1,f=s.pos[h*3],d=s.pos[h*3+1],p=s.pos[h*3+2];for(let[x,g]of l){let m=s.pos[x*3],y=s.pos[x*3+1],_=s.pos[x*3+2],S=s.pos[g*3]-m,w=s.pos[g*3+1]-y,b=s.pos[g*3+2]-_,v=Y(((f-m)*S+(d-y)*w+(p-_)*b)/(S*S+w*w+b*b+1e-9),0,1);u=Math.min(u,Math.hypot(f-m-S*v,d-y-w*v,p-_-b*v))}s.edge[h]=u}}morphed(t,e){let i=this.m[t],n=i.pos.slice(),s=this.man.morphs,r={big:e.big||0,lean:e.lean||0,...e.face||{}};return s.forEach((o,c)=>{let l=r[o],h=i.morph[c];if(!l||!h)return;let u=l/2e5;for(let f=0;f<h.i.length;f++){let d=h.i[f]*3;n[d]+=h.d[f*3]*u,n[d+1]+=h.d[f*3+1]*u,n[d+2]+=h.d[f*3+2]*u}}),n}},Ih=class extends Hr{constructor(t){super([]),this.boneMatrices=t;let e=t.length/4,i=Math.ceil(Math.sqrt(e)/4)*4,n=new Float32Array(i*i*4);this.data=n,n.set(t),this.boneTexture=new Ms(n,i,i,Ri,ci),this.boneTexture.needsUpdate=!0}update(){this.data.set(this.boneMatrices),this.boneTexture.needsUpdate=!0}init(){}computeBoneTexture(){return this}},hi=(a,t,e)=>new Re(a,t,e);function vd(a,t){let e=new Te;e.setAttribute("position",hi(t,3));let i=new Int8Array(a.n*4);for(let n=0;n<a.n;n++)i[n*4]=a.nrm[n*3],i[n*4+1]=a.nrm[n*3+1],i[n*4+2]=a.nrm[n*3+2];return e.setAttribute("normal",new Re(i,4,!0)),e.attributes.normal.itemSize=4,e.setAttribute("uv",hi(a.uv,2,!0)),e.setAttribute("skinIndex",hi(a.ji,4)),e.setAttribute("skinWeight",hi(a.jw,4,!0)),e.setIndex(hi(a.idx,1)),a.ao&&e.setAttribute("aAo",hi(a.ao,1,!0)),e.setAttribute("bpos",hi(a.pos,3)),e}function yd(a,t){let e=new Float32Array(t.n*3);for(let i=0;i<t.n*3;i++)e[i]=t.nrm[i]/127;return a.setAttribute("normal",hi(e,3)),a}var U1=ne,B1=U1.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;",`vec3 irradiance = dotNL * directLight.color;
 { float nl=dot(geometryNormal,directLight.direction); vec3 wr=max(vec3(0.),(vec3(nl)+vec3(.34,.16,.10))/vec3(1.34,1.16,1.10)); wr=wr*wr*(3.-2.*wr); reflectedLight.directDiffuse+=max(vec3(0.),wr-vec3(dotNL))*directLight.color*uSss*BRDF_Lambert(material.diffuseColor); }`),_d="varying vec3 vB;varying float vAo;varying float vH;varying vec3 vBN;";function br(a,t,e,i,n){return a.onBeforeCompile=s=>{Object.assign(s.uniforms,t),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 bpos;attribute float aAo;${e.p||""}
${_d}`).replace("#include <begin_vertex>",`#include <begin_vertex>
vB=bpos;vAo=aAo;vBN=normal;${e.m||""}`);let r=s.fragmentShader;n&&(r=r.replace("#include <lights_physical_pars_fragment>",`uniform float uSss,uFill,uFk;
`+B1)),r=r.replace("#include <common>",`#include <common>
${_d}
${ya}
${i.p||""}`).replace("#include <map_fragment>",i.map||"#include <map_fragment>").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
${i.rough||""}`).replace("#include <normal_fragment_maps>",`${i.nrm||"#include <normal_fragment_maps>"}`).replace("#include <aomap_fragment>",`{float ao=mix(1.,vAo,.92);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(1.,ao,.55);reflectedLight.directSpecular*=mix(1.,ao,.7);${i.ao||""}${n?"float fv=saturate(dot(normal,normalize(vViewPosition)));reflectedLight.indirectDiffuse+=uFill*uFk*mix(.35,1.,fv)*ao*diffuseColor.rgb*vec3(.335,.322,.305);":""}}`),s.fragmentShader=r},a.customProgramCacheKey=()=>a.userData.key,a}var ya=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`,Ph={p:"attribute vec4 aE0,aE1,aE2,aE3,aE4;uniform vec4 uEx;uniform float uLid;",m:"transformed+=(aE0.xyz*uEx.x+aE1.xyz*uEx.y+aE2.xyz*uEx.z+aE3.xyz*uEx.w+aE4.xyz*uLid)*.05;"},bd=(a,t)=>(t.ex.forEach((e,i)=>a.setAttribute("aE"+i,e)),a),k1={dark:[.0987,.0385,.0182],light:[.778,.438,.277],tan:[.645,.415,.284]},en=(a,t=1)=>{let e=Mr(a);return new Qt(e.r,e.g,e.b,t)},O1=`uniform vec3 uTone,uMean,uHairC;uniform vec4 uSock,uSlvL,uSlvR,uLegL,uLegR,uWb,uTat;uniform float uSockH,uBuzz,uBeard,uSweat,uLine,uFold;uniform vec2 uBrow;uniform vec4 uEx;uniform sampler2D uTatL,uTatR;uniform vec3 uS,uE,uW;float gCloth;
float brow(vec3 p){float x=abs(p.x),t=(x-.0100)/.0440;float yc=uBrow.x+.0050*sin(clamp(t,0.,1.)*2.05)-.0052*t*t*t;float w=uBrow.y*mix(1.,.34,smoothstep(.42,1.02,t));float d=abs(p.y-yc)/w;return smoothstep(1.2,.40,d)*smoothstep(-.05,.13,t)*smoothstep(1.06,.86,t)*step(.10,p.z);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float folds(vec3 p){vec2 q=vec2(abs(p.x),p.y);float z=step(.10,p.z);float n=smoothstep(.0062,.0002,min(seg(q,vec2(.0190,1.8450),vec2(.0300,1.8330)),seg(q,vec2(.0300,1.8330),vec2(.0365,1.8140))));float f=smoothstep(.0020,.0001,abs(q.x-.0062-.0012*sin(q.y*300.)))*smoothstep(1.893,1.899,q.y)*smoothstep(1.918,1.908,q.y);float w=smoothstep(.0016,.0001,abs(abs(q.y-1.9335+.05*q.x*q.x*30.)-.0052))*smoothstep(.042,.020,q.x);return z*(n*clamp(uFold+uEx.y*.75+uEx.z*.70,0.,1.)*.30+f*clamp(uFold*.3+uEx.y,0.,1.)*.34+w*clamp(uFold*.35+uEx.w*.9,0.,1.)*.22);}
float beardD(vec3 p){vec2 q=vec2(abs(p.x),p.z-.02);float az=degrees(atan(q.x,q.y));float top=mix(1.7925,1.815,smoothstep(8.,24.,az));top=mix(top,1.843,smoothstep(26.,46.,az));top=mix(top,1.892,smoothstep(47.,54.,az));float bot=1.742+.012*smoothstep(20.,60.,az);float d=min(top-p.y,p.y-bot);d=min(d,(mix(83.,61.5,smoothstep(1.808,1.842,p.y))-az)*.0016);return d;}
float stacheD(vec3 p){float x=abs(p.x);float y=1.8235-.0135*smoothstep(.004,.031,x);return min(.0050-abs(p.y-y)-.0012*smoothstep(.006,.0,x),.0335-x);}`,H1=`vec3 tx=texture2D(map,vMapUv).rgb;vec3 rel=tx/uMean;float scalp=smoothstep(-9.,1.,vH)*step(1.77,vB.y);scalp=max(scalp,.9*smoothstep(-40.,-22.,vH)*smoothstep(.080,.045,vB.z)*step(1.70,vB.y)*(1.-smoothstep(.0755,.0795,abs(vB.x))));float lum=dot(rel,vec3(.4,.4,.2));rel=mix(vec3(1.),rel,.85);rel=mix(rel,vec3(1.02),scalp);vec3 sk=uTone*clamp(rel,.12,2.6);
float side=vB.x>0.?1.:-1.;vec3 P=vec3(abs(vB.x),vB.y,vB.z);gCloth=0.;
bool arm=P.x>.232&&P.y>.95;vec3 u=normalize(uE-uS),f=normalize(uW-uE);float su=dot(P-uS,u),sf=dot(P-uE,f),lf=length(uW-uE),lu=length(uE-uS);float along=(su<lu&&sf<.02)?su:lu+max(sf,0.);
if(arm){vec3 o=su<lu?P-uS-u*su:P-uE-f*sf;float ang=atan(o.y*.7+o.x*.7,o.z)/6.2832+.5;vec2 tu=vec2(ang,along/.52);float ink=1.-(vB.x>0.?texture2D(uTatL,tu).r:texture2D(uTatR,tu).r);ink*=(vB.x>0.?uTat.x:uTat.y)*smoothstep(.05,.09,along)*smoothstep(lu+lf-.01,lu+lf-.05,along);sk=mix(sk,mix(vec3(.012,.02,.026),sk*.22,.35),ink*.80);
 vec4 S=vB.x>0.?uSlvL:uSlvR;float m=S.a*smoothstep(.088,.090,along)*smoothstep(lu+lf-.018,lu+lf-.020,along);float wb=(vB.x>0.?uWb.a:0.)*smoothstep(lu+lf-.088,lu+lf-.086,along)*smoothstep(lu+lf-.030,lu+lf-.032,along)*(1.-S.a);sk=mix(sk,S.rgb,m);sk=mix(sk,uWb.rgb,wb);gCloth=max(m,wb);}
if(vB.y<1.0&&P.x<.42){float so=smoothstep(uSockH+.001,uSockH-.001,vB.y);vec3 sc=uSock.rgb*(.93+.07*sin(vB.y*900.));sc=mix(sc,uWb.rgb,smoothstep(uSockH-.018,uSockH-.019,vB.y)*smoothstep(uSockH-.030,uSockH-.029,vB.y));vec4 L=vB.x>0.?uLegL:uLegR;float lg=L.a>1.5?smoothstep(.485,.488,vB.y)*smoothstep(.695,.692,vB.y):L.a>.5?smoothstep(.13,.132,vB.y):0.;sk=mix(sk,L.rgb,lg);gCloth=max(gCloth,lg);sk=mix(sk,sc,so);gCloth=max(gCloth,so);}
if(vB.y>1.70){float n1=vn(vB*vec3(1500.,700.,1500.)),n2=vn(vB*420.);float hl=smoothstep(uLine-3.,uLine+2.5+n2*1.5,vH)*uBuzz;float grain=.70+.45*n1;sk=mix(sk,uHairC*(.55+.9*n1),clamp(hl*grain,0.,1.));
 sk*=1.-folds(vB);float br=brow(vB)*(.50+.80*vn(vec3(vB.x*900.+abs(vB.x)*vB.y*0.,vB.y*2100.-abs(vB.x)*1500.,3.)));sk=mix(sk,uHairC*.9,clamp(br,0.,.90));
 if(uBeard>0.){float full=step(1.5,uBeard);float bd=beardD(vB);float gl=smoothstep(34.,24.,degrees(atan(abs(vB.x),vB.z-.02)));float b1=smoothstep(-.001,.007,bd)*mix(gl,1.,full);float st=smoothstep(-.0012,.0040,stacheD(vB))*.72;float b=max(b1,st);float den=uBeard<.75?.38:.88;b*=den*(.55+.62*vn(vB*vec3(1300.,900.,1300.)));sk=mix(sk,uHairC*.9,clamp(b,0.,.95));}}
diffuseColor.rgb=sk;`,G1="float pn=vn(vB*vec3(260.));float sw=uSweat*smoothstep(.35,.8,vn(vB*vec3(38.,22.,38.))*.6+pn*.5);roughnessFactor=mix(.52,.30,clamp(uSweat*.55+sw*.5,0.,1.));if(vB.y>1.76&&abs(vB.x)<.05&&vB.z>.12)roughnessFactor-=.05;roughnessFactor=mix(roughnessFactor,.86,gCloth);if(vH>0.&&vB.y>1.8)roughnessFactor=mix(roughnessFactor,.72,uBuzz);";var va=null,V1={value:.6},Ns=class{constructor(t,e,i,n,s={}){let r=e.look,o=Ci(r.seed),c=xa(i,n);this.p=e,this.assets=t,this.mat=new Float32Array(t.man.bones.length*16),this.skel=new Ih(this.mat),this.group=new gi,this.group.matrixAutoUpdate=!1,this.meshes=[],this.scale=r.h,this.tex=[];let l=(k,G,X={})=>{let tt=new Or(k,G);return tt.bind(this.skel,new le),tt.frustumCulled=!1,tt.boundingSphere=new dn(new O,3),tt.boundingBox=new fn(new O(-3,-3,-3),new O(3,3,3)),tt.castShadow=X.cast!==!1,tt.receiveShadow=!0,tt.matrixAutoUpdate=!1,this.group.add(tt),this.meshes.push(tt),tt};if(!va){let k=document.createElement("canvas");k.width=k.height=4;let G=k.getContext("2d");G.fillStyle="#fff",G.fillRect(0,0,4,4),va=xn(k,!1)}let h=t.T,u=k=>{let G=t.morphed(k,r);return yd(vd(t.m[k],G),t.m[k])},f=k=>t.man.bones.find(G=>G.n==k).h,d=(k,G)=>en(G,k?1:0),p="#101114",x=[p,"#f2f2f2",i.c[0],c.trim][Math.floor(o()*4)],g=k=>{let G=r.lg&k?1:0,X=r.kn&k?2:0;return en(X||o()<.5?p:c.base,G||X)},m=Mr(ad[r.tone]);if(m){let k=.92+o()*.16;m.multiplyScalar(k)}let y={bald:.1,buzz:.95,waves:1,short:.9,curlfade:.85,afro:1,hightop:.9,twists:.95,dreads:1,cornrows:.55,bun:.85}[r.hair]??.9;this.u={uTone:{value:new O(m.r,m.g,m.b)},uMean:{value:new O(...k1[r.tex])},uHairC:{value:new O(...Mr(r.hairC).toArray())},uSock:{value:en(n||o()<.5?"#f4f4f4":i.c[0])},uSlvL:{value:d(r.sl&1,x)},uSlvR:{value:d(r.sl&2,x)},uLegL:{value:g(1)},uLegR:{value:g(2)},uWb:{value:en(c.trim,o()<.3?1:0)},uTat:{value:new Qt(r.tat?1:0,r.tatR?1:0,0,0)},uSockH:{value:r.sock},uBuzz:{value:y},uBeard:{value:{none:0,stubble:.6,goatee:1,full:2}[r.beard]},uSweat:{value:.12},uLine:{value:(r.hl||0)+(r.hair=="bald"?4:0)},uTatL:{value:r.tat?this.t(Ch(r.tat),!1):va},uTatR:{value:r.tatR?this.t(Ch(r.tatR+9),!1):va},uS:{value:new O(...f("upperarm_l"))},uE:{value:new O(...f("lowerarm_l"))},uW:{value:new O(...f("hand_l"))},uSss:{value:.75},uFill:V1,uFk:{value:Y(1.35-2.1*(m.r*.3+m.g*.6+m.b*.1),.35,1.35)},uEx:{value:new Qt},uLid:{value:0},uCap:{value:r.hair=="bald"||r.hair=="buzz"?0:.0045},uFold:{value:.12+.9*(r.face.f_age||0)},uBrow:{value:new Dt(r.br?.[0]??1.901,r.br?.[1]??.0047)}};for(let k of[this.u.uTatL,this.u.uTatR])k.value.wrapS=Jn;let _=new De({map:h["skin_"+r.tex],normalMap:h.skin_n,normalScale:new Dt(.55,.55),roughness:.5});_.userData.key="skin7",br(_,this.u,{p:"attribute float aHair;uniform float uCap,uLine;"+Ph.p,m:Ph.m+"vH=(aHair*255.-127.)*.5;transformed-=normal*uCap*smoothstep(uLine+1.,uLine+7.,vH);if(position.y<.34&&abs(position.x)<.42)transformed+=normal*(.0012+.0023*smoothstep(.125,.175,position.y));if(position.y>.645&&position.y<.86&&abs(position.x)<.30)transformed-=normal*.016*smoothstep(.645,.70,position.y);"},{p:O1,map:H1,rough:G1,nrm:`#include <normal_fragment_maps>
normal=normalize(mix(normal,nonPerturbedNormal,gCloth*.72));`,ao:"if(vB.y>1.8){float hs=smoothstep(uLine-2.,uLine+2.,vH)*uBuzz;reflectedLight.directSpecular*=1.-.82*hs;reflectedLight.indirectSpecular*=1.-.8*hs;}"},!0);let S=u("body");S.setAttribute("aHair",hi(t.m.body.hair,1,!0)),this.body=l(bd(S,t.m.body),_);let w=new De({roughness:.1,color:16777215});w.userData.key="eye3";let b=t.man.eye,v=Mr(r.tone[0]=="l"?o()<.5?"#5c7a8c":"#5a4028":"#2c170c");this.eu={uIris:{value:new O(v.r,v.g,v.b)},uGaze:{value:new Dt(0,0)},uC:{value:new Qt(...b[0],b[2])},uLid:this.u.uLid},br(w,this.eu,{},{p:"uniform vec3 uIris;uniform vec2 uGaze;uniform vec4 uC;uniform float uLid;",map:"vec3 q=vec3(vB.x>0.?vB.x-uC.x:vB.x+uC.x,vB.y-uC.y,vB.z-uC.z)/uC.w;vec2 g=q.xy-uGaze;float r=length(g);float iris=smoothstep(.485,.435,r);vec3 w=vec3(.50,.455,.42)*(1.-.45*smoothstep(.35,1.,abs(q.x)));w=mix(w,w*vec3(1.,.72,.66),smoothstep(.55,.95,abs(q.x)));vec3 ir=uIris*(.55+1.1*smoothstep(.15,.42,r))*(1.-.75*smoothstep(.37,.46,r));ir=mix(vec3(.003),ir,smoothstep(.17,.21,r));w=mix(w,ir,iris);w*=mix(.16,1.,smoothstep(.34,-.08,q.y))*mix(.55,1.,smoothstep(-.42,-.20,q.y));diffuseColor.rgb=w;totalEmissiveRadiance+=vec3(.95,.97,1.)*(smoothstep(.085,.045,length((q.xy-vec2(-.13,.14))*vec2(1.,1.35)))*.55+smoothstep(.05,.02,length(q.xy-vec2(.17,.10)))*.22)*(1.-uLid);"},!1);let M=u("eye");l(M,w,{cast:!1});let E=new De({roughness:.28,color:16777215,side:He});E.userData.key="mou2",br(E,{uEx:this.u.uEx,uLid:this.u.uLid,uTl:{value:.42}},Ph,{p:"uniform vec4 uEx;uniform float uTl;",map:"float pt=vMapUv.x;vec3 mc;float an=atan(vB.x,vB.z-.118);if(pt>.75)mc=vec3(.30,.085,.075);else{float up=pt<.25?1.:0.;float ed=up>.5?smoothstep(1.8262,1.8284,vB.y):smoothstep(1.8050,1.8030,vB.y);float ti=abs(fract(an*4.6)-.5);float gap=smoothstep(.5,.44,ti);mc=mix(vec3(.62,.57,.48)*mix(.42,1.,gap),vec3(.26,.075,.07),ed)*mix(1.,.30,smoothstep(.30,.95,abs(an)));}diffuseColor.rgb=mc;",ao:"{float op=clamp(uEx.x*2.2+uEx.y*.9+uEx.z*.8,0.,1.);reflectedLight.directDiffuse*=op*.35;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*op*.6+diffuseColor.rgb*op*vAo*uTl;reflectedLight.directSpecular*=op*.12;reflectedLight.indirectSpecular*=op*.12;}"},!1),E.defines={USE_UV:""},E.map=va,l(bd(u("mouth"),t.m.mouth),E,{cast:!1});let A=new De({map:this.t(ud(i,n,e,s.jsize||1024)),normalMap:h.jersey_n,normalScale:new Dt(1.25,1.25),roughness:.78,side:He});A.userData.key="jer3";let P={uTrim:{value:en(c.trim==c.base?c.ink:c.trim)},uInk:{value:en(c.ink)},uWet:this.u.uSweat};br(A,P,{p:"attribute float aEdge;",m:"vH=aEdge;transformed-=normal*(.010*(1.-smoothstep(1.132,1.172,position.y))+.0055*smoothstep(1.55,1.62,position.y));"},{p:"uniform vec4 uTrim,uInk;uniform float uWet;",map:`if(vB.y<1.124)discard;
#include <map_fragment>
float e=vH*100.;float fw=fwidth(e)+.02;diffuseColor.rgb=mix(uInk.rgb,diffuseColor.rgb,smoothstep(1.9-fw,1.9+fw,e));diffuseColor.rgb=mix(uTrim.rgb,diffuseColor.rgb,smoothstep(1.0-fw,1.0+fw,e));float wt=uWet*smoothstep(.45,.75,vn(vB*vec3(9.,6.,9.))+.25*smoothstep(1.3,1.6,vB.y));diffuseColor.rgb*=1.-.22*wt;if(!gl_FrontFacing)diffuseColor.rgb*=mix(.5,.20,smoothstep(1.45,1.58,vB.y));`,rough:"{vec2 mu=vMapUv*vec2(420.,300.);float hx=h21(floor(mu));roughnessFactor=mix(.80,.70,hx)-.18*wt;}",nrm:`#include <normal_fragment_maps>
{vec2 mu=vMapUv*vec2(330.,240.);vec2 c=fract(mu+vec2(0.,step(.5,fract(floor(mu.x)*.5))*.5))-.5;float fd=clamp(1.-length(fwidth(mu))*.9,0.,1.);normal=normalize(normal+(dFdx(vViewPosition)*0.)+fd*.22*normalize(vec3(c,0.)+1e-4)*smoothstep(.45,.2,length(c)));}`});let L=u("jersey");L.setAttribute("aEdge",hi(t.m.jersey.edge,1)),this.jersey=l(L,A);let C=s.shorts||(s.shorts=this.t(fd(i,n))),I=new De({map:C,normalMap:h.shorts_n,normalScale:new Dt(1.3,1.3),roughness:.8,side:He});I.userData.key="sho3",br(I,{},{m:"vAo=mix(mix(.35,.62,smoothstep(.70,.82,bpos.y)),1.,aAo);vAo=mix(vAo,.84,smoothstep(.085,.045,abs(bpos.x))*smoothstep(.775,.82,bpos.y)*(1.-smoothstep(.93,.98,bpos.y)));"},{nrm:`#include <normal_fragment_maps>
{float gs=smoothstep(.090,.055,abs(vB.x))*smoothstep(.76,.81,vB.y)*(1.-smoothstep(.94,.99,vB.y));normal=normalize(mix(normal,normalize(vNormal),gs));}`,map:`#include <map_fragment>
if(!gl_FrontFacing)diffuseColor.rgb*=mix(.4,.95,smoothstep(.71,.79,vB.y));`}),l(u("shorts"),I);let N=dd(i,n,r),U={uA:{value:en(N.A)},uB:{value:en(N.B)},uM:{value:en(N.M)},uO:{value:en(N.O)},uT:{value:en(N.T)},uL:{value:en(N.L)},uK:{value:N.k}};this.su=U;let F=new De({roughness:.6});F.userData.key="sho4",br(F,U,{p:"varying vec2 vS;",m:"vS=uv;"},{p:pd,map:md,rough:gd,nrm:xd}),l(t.shoeG||(t.shoeG=yd(vd(t.m.shoes,t.m.shoes.pos),t.m.shoes)),F),this.head=new gi,this.head.matrixAutoUpdate=!1,this.group.add(this.head),this.sway={value:new O},this.makeHair(r,o,c,i)}t(t,e){let i=xn(t,e);return this.tex.push(i),i}makeHair(t,e,i,n){let s=this.assets,r=s.m.hair,o=s.morphed("hair",t),c=s.man.bones.find(x=>x.n=="head").h,l=[0,1.888,.022],h=t.hair,u=Mr(t.hairC),f=t.hl||0,d=(x,g,m,y)=>{let _=x-l[0],S=g-l[1],w=m-l[2],b=Math.hypot(_,S,w),v=Math.asin(S/b)*57.3,M=Math.abs(Math.atan2(_,w))*57.3,E=zt(y,-1,12);switch(h){case"waves":return[.004*E,0];case"short":return[(.01+.012*zt(v,25,65))*E,0];case"curlfade":return[(.003+.034*zt(v,34,58))*zt(y,-2,10),0];case"bun":return[.007*E,0];case"cornrows":return[(.0042+.0036*Math.pow(Math.abs(Math.cos(Math.atan2(_,Math.max(.02,S+.02))*9)),.6))*E,0];case"twists":case"dreads":return[.005*E,0];case"afro":{let A=.158+.012*zt(v,0,60);return[Math.max(.012,A-b)*zt(y,-3,13),1]}case"hightop":{let A=Math.max(0,2.062-g)/Math.max(.25,S/b);return[st(.003,Math.min(A,.085),zt(v,36,52))*zt(y,-2,8),0]}}return[0,0]},p={waves:[4,.1],short:[8,.2],curlfade:[10,.35],bun:[5,.2],cornrows:[1,1],twists:[2,.3],dreads:[2,.3],afro:[8,.8],hightop:[6,.75]}[h];if(p){let[x,g]=p,m=r.n,y=new Float32Array(m*x*3),_=new Float32Array(m*x*3),S=new Float32Array(m*x*2),w=[],b=new Float32Array(m*3),v=new Float32Array(m);for(let I=0;I<m;I++){let N=o[I*3],U=o[I*3+1],F=o[I*3+2],k=(r.hair[I]-127)/2-f,[G,X]=d(N,U,F,k);v[I]=G;let tt=r.nrm[I*3]/127,rt=r.nrm[I*3+1]/127,St=r.nrm[I*3+2]/127;if(h=="afro"||h=="hightop"){let K=N-l[0],mt=U-l[1],Mt=F-l[2],Ft=Math.hypot(K,mt,Mt),ot=h=="afro"?.75:.55;tt=tt*(1-ot)+K/Ft*ot,rt=rt*(1-ot)+mt/Ft*ot,St=St*(1-ot)+Mt/Ft*ot,h=="hightop"&&(tt*=.35,St*=.35,rt=Math.max(rt,.4));let Ht=Math.hypot(tt,rt,St);tt/=Ht,rt/=Ht,St/=Ht}b[I*3]=tt,b[I*3+1]=rt,b[I*3+2]=St}let M=[];for(let I=0;I<r.idx.length;I+=3){let N=r.idx[I],U=r.idx[I+1],F=r.idx[I+2];Math.max(r.hair[N],r.hair[U],r.hair[F])>124&&M.push(N,U,F)}for(let I=0;I<x;I++){let N=x==1?1:I/(x-1),U=h=="afro"&&I<2?.12+I*.4:g+(1-g)*N;for(let F=0;F<m;F++){let k=(I*m+F)*3,G=v[F]*U;y[k]=o[F*3]+b[F*3]*G-c[0],y[k+1]=o[F*3+1]+b[F*3+1]*G-c[1],y[k+2]=o[F*3+2]+b[F*3+2]*G-c[2],_[k]=b[F*3],_[k+1]=b[F*3+1],_[k+2]=b[F*3+2],S[(I*m+F)*2]=x==1?0:N,S[(I*m+F)*2+1]=(r.hair[F]-127)/2-f}for(let F of M)w.push(F+I*m)}let E=new Te;E.setAttribute("position",hi(y,3)),E.setAttribute("normal",hi(_,3)),E.setAttribute("aL",hi(S,2)),E.setIndex(w),(h=="afro"||h=="hightop"||h=="cornrows")&&E.computeVertexNormals();let A=new De({color:u,roughness:.86,envMapIntensity:.38}),P={afro:210,hightop:230,curlfade:170,short:420,waves:520,bun:520,twists:260,dreads:260,cornrows:90}[h],L=h=="short"||h=="bun"?1:0;A.userData.key="hair4",A.onBeforeCompile=I=>{Object.assign(I.uniforms,{uF:{value:P},uSt:{value:L},uCr:{value:h=="cornrows"?1:0},uSk:this.u.uTone}),I.vertexShader=I.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aL;varying vec2 vL;varying vec3 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vL=aL;vP=position;`),I.fragmentShader=I.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vL;varying vec3 vP;uniform float uF,uSt,uCr;uniform vec3 uSk;${ya}`).replace("#include <map_fragment>","vec3 q=vP*uF;if(uSt>.5)q*=vec3(1.,.55,.22);float n=vn(q)*.62+vn(q*2.1+7.)*.38;float edge=smoothstep(-2.,5.,vL.y);if(vL.x>0.&&n<vL.x*.80+.12)discard;if(edge<h31(floor(vP*900.)))discard;diffuseColor.rgb*=mix(.45,1.35,vL.x)*(.6+.8*n);if(uCr>.5){float a=atan(vP.x,max(.02,vP.y-.02))*9.;float r=abs(cos(a));float br=.75+.45*smoothstep(.25,.5,abs(fract(vP.z*62.+vP.y*30.+r*.6)-.5));diffuseColor.rgb*=mix(.6,2.6,r*r)*br;float part=smoothstep(.20,.09,r)*smoothstep(1.,6.,vL.y);diffuseColor.rgb=mix(diffuseColor.rgb,uSk*.62,part);}").replace("#include <aomap_fragment>","reflectedLight.directSpecular*=.34;reflectedLight.indirectSpecular*=.3;")},A.customProgramCacheKey=()=>"hair6";let C=new Xt(E,A);C.castShadow=!0,C.frustumCulled=!1,C.matrixAutoUpdate=!1,this.head.add(C)}if(h=="dreads"||h=="twists"||h=="bun"){let x=[],g=[],m=[],y=[],_=(M,E,A,P,L,C)=>{let I=M.slice(),N=E.slice(),U=!1,F=7,k=x.length/3,G=m.length;for(let X=0;X<=L;X++){let tt=X/L,rt=P*(X==L?.05:X==L-1?.8:1)*(1+.14*Math.sin(X*2.6+M[0]*90)),St=Math.abs(N[1])>.9?[1,0,0]:[0,1,0],K=[N[1]*St[2]-N[2]*St[1],N[2]*St[0]-N[0]*St[2],N[0]*St[1]-N[1]*St[0]],mt=Math.hypot(...K);K=K.map(ie=>ie/mt);let Mt=[N[1]*K[2]-N[2]*K[1],N[2]*K[0]-N[0]*K[2],N[0]*K[1]-N[1]*K[0]];for(let ie=0;ie<F;ie++){let Jt=ie/F*fe,ze=Math.cos(Jt),Pe=Math.sin(Jt),_i=[0,1,2].map(xe=>K[xe]*ze+Mt[xe]*Pe);x.push(...[0,1,2].map(xe=>I[xe]+_i[xe]*rt)),g.push(..._i),y.push(tt*tt*A)}if(X<L)for(let ie=0;ie<F;ie++){let Jt=k+X*F+ie,ze=k+X*F+(ie+1)%F;m.push(Jt,Jt+F,ze,ze,Jt+F,ze+F)}N[1]-=C/L;let Ft=Math.hypot(...N);N=N.map(ie=>ie/Ft),I=I.map((ie,Jt)=>ie+N[Jt]*A/L);let ot=[I[0]+c[0]-l[0],(I[1]+c[1]-l[1])*.95,I[2]+c[2]-l[2]-.02],Ht=Math.hypot(ot[0]*1.12,ot[1],ot[2]*.92);if(Ht<.112&&I[1]+c[1]>1.76){let ie=.112/Ht;I[0]=ot[0]*ie+l[0]-c[0],I[2]=ot[2]*ie+l[2]+.02-c[2]}let ke=I[0]+c[0],kt=I[1]+c[1];I[2]+c[2]>.075&&kt<1.945&&Math.abs(ke)<.078&&(U=!0)}U&&(x.length=g.length=k*3,y.length=k,m.length=G)};if(h=="bun"){let M=[0,1.962-c[1],-.04-c[2]];for(let E=0;E<26;E++){let A=E*2.4,P=1-2*(E+.5)/26,L=Math.sqrt(1-P*P);_([M[0]+Math.cos(A)*L*.018,M[1]+P*.018,M[2]+Math.sin(A)*L*.018],[Math.cos(A+1)*L,P*.4,Math.sin(A+1)*L],.028,.013,4,.4)}}else{let M=[],E=h=="dreads"?.018:.0185;for(let A=0;A<r.n*3&&M.length<190;A++){let P=Math.floor(e()*r.n);if((r.hair[P]-127)/2-f<4)continue;let C=[o[P*3],o[P*3+1],o[P*3+2]];M.some(I=>Math.hypot(I[0]-C[0],I[1]-C[1],I[2]-C[2])<E)||M.push([...C,P])}for(let A of M){let P=A[3],L=[r.nrm[P*3]/127,r.nrm[P*3+1]/127,r.nrm[P*3+2]/127],C=[A[0]-c[0],A[1]-c[1],A[2]-c[2]];if(h=="twists"){let I=()=>(e()-.5)*.7;_(C,[L[0]+I(),L[1]*.8+.25+I()*.6,L[2]+I()],.034+e()*.016,.0056,6,.9+1.5*(1-Math.max(0,L[1]))+e()*.5)}else{let I=A[2]<.06,N=A[2]>.085,U=()=>(e()-.5)*.16;N?_(C,[(A[0]>=0?1:-1)*(.8+U()),.22,-.8+U()],.15+e()*.04,.0062,11,3.4):_(C,[L[0]*.55+U(),L[1]*.12-.3,L[2]*(I?.55:.1)-.32+U()],I?.2+e()*.07:.15+e()*.05,.0062,11,5.2)}}}let S=new Te;S.setAttribute("position",hi(new Float32Array(x),3)),S.setAttribute("normal",hi(new Float32Array(g),3)),S.setAttribute("aSw",hi(new Float32Array(y),1)),S.setIndex(m);let w=new De({color:u.clone().multiplyScalar(.75),roughness:.88,envMapIntensity:.3}),b=this.sway;w.userData.key="loc2",w.onBeforeCompile=M=>{M.uniforms.uSway=b,M.vertexShader=M.vertexShader.replace("#include <common>",`#include <common>
attribute float aSw;uniform vec3 uSway;varying vec3 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed+=uSway*aSw;vP=position;`),M.fragmentShader=M.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vP;`+ya).replace("#include <map_fragment>","diffuseColor.rgb*=.55+1.1*vn(vP*vec3(420.,260.,420.));").replace("#include <aomap_fragment>","reflectedLight.directSpecular*=.30;reflectedLight.indirectSpecular*=.25;")},w.customProgramCacheKey=()=>"loc3";let v=new Xt(S,w);v.castShadow=!0,v.frustumCulled=!1,v.matrixAutoUpdate=!1,this.head.add(v)}if(t.hb){let g=[-.019,-.0165,-.006,.006,.0165,.019],m=[2e-4,.0026,.0038,.0038,.0026,-.001],y=C=>1.944-.007*Math.cos(C),_=[-.018,0,.018],S=_.map(()=>new Float32Array(48)),w=(C,I,N,U)=>{let F=(Math.atan2(C,N)+fe)%fe,k=Math.floor(F/fe*48)%48,G=I-y(F);for(let X=0;X<3;X++)Math.abs(G-_[X])<.0115&&(S[X][k]=Math.max(S[X][k],Math.hypot(C,N)+U))},b=this.body.geometry.attributes.position.array;for(let C=0;C<s.m.body.n;C++){let I=b[C*3],N=b[C*3+1];N<1.89||N>2||Math.abs(I)>.079&&N<1.925||w(I,N,b[C*3+2]-l[2],0)}let v={afro:.013,dreads:.011,twists:.011,curlfade:.005,short:.007,hightop:.004}[h]||.0035;for(let C=0;C<r.n;C++)(r.hair[C]-127)/2-f>3&&w(o[C*3],o[C*3+1],o[C*3+2]-l[2],v);for(let C of S){for(let I=0;I<48&&C.some(N=>N<.05);I++){let N=C.slice();for(let U=0;U<48;U++)if(N[U]<.05){let F=N[(U+48-1)%48],k=N[(U+1)%48];C[U]=F>.05&&k>.05?(F+k)/2:Math.max(F,k)}}for(let I=0;I<4;I++){let N=C.slice();for(let U=0;U<48;U++)C[U]=Math.max(N[U]*.985,N[U]*.5+(N[(U+48-1)%48]+N[(U+1)%48])*.25)}}let M=[],E=[];for(let C=0;C<=48;C++){let I=C/48*fe+Pt,N=(C+48/2)%48;for(let U=0;U<6;U++){let F=(g[U]+.018)/.018,k=Y(Math.floor(F),0,1),G=Y(F-k,0,1),X=(S[k][(N+48-1)%48]+S[k][N])/2,tt=(S[k+1][(N+48-1)%48]+S[k+1][N])/2,rt=X+(tt-X)*G+m[U]+8e-4;if(M.push(Math.sin(I)*rt,y(I)+g[U]-c[1],Math.cos(I)*rt+l[2]-c[2]),C<48&&U<5){let St=C*6+U;E.push(St,St+6,St+1,St+1,St+6,St+7)}}}let A=new Te;A.setAttribute("position",hi(new Float32Array(M),3)),A.setIndex(E),A.computeVertexNormals();let P=A.attributes.normal;for(let C=0;C<6;C++){let I=288+C,N=P.getX(C)+P.getX(I),U=P.getY(C)+P.getY(I),F=P.getZ(C)+P.getZ(I),k=Math.hypot(N,U,F)||1;P.setXYZ(C,N/k,U/k,F/k),P.setXYZ(I,N/k,U/k,F/k)}let L=new Xt(A,new De({color:Mr(e()<.5?n.c[0]:e()<.5?"#f4f4f4":"#141518"),roughness:.9,side:He}));L.castShadow=!0,L.frustumCulled=!1,L.matrixAutoUpdate=!1,this.head.add(L)}this.headBone=s.man.bones.findIndex(x=>x.n=="head"),this.hb=c}face(t){let e=this.u;e.uEx.value.set(t[0],t[1],t[2],t[3]),e.uLid.value=t[4],this.eu.uGaze.value.set(t[5],t[6])}setFace(t){this.u.uEx.value.set(t.open||0,t.effort||0,t.smile||0,t.sad||0),this.u.uLid.value=t.lid||0}update(t){this.mat.set(t.mat);let e=this.head.matrix.elements,i=this.headBone*16,n=this.mat,s=this.hb;for(let r=0;r<12;r++)e[r]=n[i+r];for(let r=0;r<3;r++)e[12+r]=n[i+r]*s[0]+n[i+4+r]*s[1]+n[i+8+r]*s[2]+n[i+12+r];e[15]=1,this.head.matrixWorld.copy(this.head.matrix);for(let r of this.head.children)r.matrixWorld.copy(this.head.matrix)}dispose(){for(let t of this.meshes)t.geometry.dispose(),t.material.dispose();this.head.traverse(t=>{t.geometry&&(t.geometry.dispose(),t.material.dispose())});for(let t of this.tex)t.dispose();this.skel.boneTexture.dispose()}};var Lh=()=>window.__PACK||(window.__PACK={}),W1=location.protocol=="file:",q1=a=>new Promise((t,e)=>{let i=document.createElement("script");i.src=a,i.onload=t,i.onerror=()=>e(new Error("missing "+a)),document.head.appendChild(i)});async function Sr(a){if(W1){let e=a.replace(/^assets\//,"").replace(/[^\w]/g,"_");Lh()[e]||await q1("assets/pack/"+e+".js");let i=atob(Lh()[e]);delete Lh()[e];let n=new Uint8Array(i.length);for(let s=0;s<i.length;s++)n[s]=i.charCodeAt(s);return n.buffer}let t=await fetch(a);if(!t.ok)throw new Error(a+" "+t.status);return t.arrayBuffer()}var Md=async a=>JSON.parse(new TextDecoder().decode(await Sr(a)));async function _a(a,t=!0){let e=new Blob([await Sr(a)],{type:a.endsWith("webp")?"image/webp":a.endsWith("png")?"image/png":"image/jpeg"}),i=await createImageBitmap(e,{imageOrientation:"flipY",premultiplyAlpha:"none"}),n=new ai(i);return n.flipY=!1,n.colorSpace=t?si:Oi,n.anisotropy=8,n.needsUpdate=!0,n}async function Sd(a=()=>{}){let t={},e=0,i=u=>(a(++e/11),u),[n,s,r,o,...c]=await Promise.all([Md("assets/models/athlete.json").then(i),Sr("assets/models/athlete.bin").then(i),Md("assets/models/moves.json").then(i),Sr("assets/models/moves.bin").then(i),...["skin_dark","skin_light","skin_tan"].map(u=>_a(`assets/tex/${u}.webp`).then(i)),...["skin_n","jersey_n","shorts_n"].map(u=>_a(`assets/tex/${u}.webp`,!1).then(i))]);["skin_dark","skin_light","skin_tan","skin_n","jersey_n","shorts_n"].forEach((u,f)=>t[u]=c[f]);let l=new Ll(n),h=new Il(r,o,l);return h.set("ball",{drib:0,run:3.2,walk:4}),h.set("off",{run:0,walk:0,idle:.5}),h.set("idle",{idle:0,walk:2.5,run:3}),h.set("def",{def:0,run:3.5,walk:4.5}),{rig:l,db:h,athlete:new Dl(n,s,t),T:t}}function Ti(a,t=!1){let e=a[0].index!==null,i=new Set(Object.keys(a[0].attributes)),n=new Set(Object.keys(a[0].morphAttributes)),s={},r={},o=a[0].morphTargetsRelative,c=new Te;c.morphTargetsRelative=o;let l=0;for(let h=0;h<a.length;++h){let u=a[h],f=0,d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(u.attributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==a[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.morphAttributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(e){let h=0,u=[];for(let f=0;f<a.length;++f){let d=a[f].index;for(let p=0;p<d.count;++p)u.push(d.getX(p)+h);h+=a[f].attributes.position.count}c.setIndex(u)}for(let h in s){let u=wd(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in r){let u=r[h][0].length;if(u!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let x=0;x<r[h].length;++x)d.push(r[h][x][f]);let p=wd(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(p)}}}return c}function wd(a){let t,e,i,n=-1,s=0;for(let l=0;l<a.length;++l){let h=a[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?ci:h.gpuType;if(n===-1&&(n=u),n!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*e}let r=new t(s),o=new Re(r,e,i),c=0;for(let l=0;l<a.length;++l){let h=a[l];if(h.isInterleavedBufferAttribute){let u=c/e;for(let f=0,d=h.count;f<d;f++)for(let p=0;p<e;p++){let x=h.getComponent(f,p);o.setComponent(f+u,p,x)}}else r.set(h.array,c);c+=h.count*e}return n!==void 0&&(o.gpuType=n),o}var X1=new Float64Array(1),jb=new Int32Array(X1.buffer);var ui=8.533999999999999,vn=2.4384,Fs=7.24,zs=6.706,Dh=1.219,wr=12.725-Math.sqrt(Fs*Fs-zs*zs),cs=(a,t,e)=>{let i=e*12.725-a;return e*a>wr?Math.abs(t)>zs:Math.hypot(i,t)>Fs};var Ei=a=>new Ct(a),hs=[["KESTREL AIR","#0d2a4a","#8fd3ff"],["NIMBUS MOBILE","#3a0d4f","#ff9de6"],["ORCHARD BANK","#0c3b2a","#b9f3c5"],["RALLY FOODS","#5a1608","#ffd08a"],["PIVOT ATHLETICS","#101114","#f5f5f5"],["HEARTH COFFEE","#3a2214","#ffcf9e"],["TIDEWELL","#06343f","#7ff0e6"],["LUMEN HOME","#40350a","#fff0a0"]],Nl=class{constructor(t,e,i){this.scene=t,this.home=e,this.away=i,this.g=new gi,t.add(this.g),this.t=0,this.exc=.25,this.u={uT:{value:0},uExc:{value:.2},uHouse:{value:1},uRefl:{value:null},uReflM:{value:new le},uFeet:{value:Array.from({length:28},()=>new O(0,99,0))},uReflOn:{value:1},uCourt:{value:1}},this.floor(),this.hoops=[this.hoop(1),this.hoop(-1)],this.bowl(),this.boards(),this.jumbo(),this.roof(),this.crowdQ=[]}floor(){let t=this.home,e=gn(4096,2432),i=e.getContext("2d"),n=128;i.translate(2048,1216),i.scale(n,n);let[s,r,o,c]=t.c;i.fillStyle=c,i.beginPath(),i.rect(-16,-9.5,32,19),i.rect(14.325+.05,-7.62-.05,-2*14.325-.1,2*7.62+.1),i.fill("evenodd"),i.fillStyle=c,i.fillRect(ui,-vn,14.325-ui,vn*2),i.fillRect(-14.325,-vn,14.325-ui,vn*2),i.save(),i.globalAlpha=.1,i.fillStyle=Vn(s,"#000000",.2),i.beginPath(),i.arc(12.725,0,Fs,0,fe),i.rect(wr,-zs,14.325-wr,zs*2),i.fill(),i.beginPath(),i.arc(-12.725,0,Fs,0,fe),i.fill(),i.restore(),i.save(),Wn(i,t,0,0,2.75,s,o=="#ffffff"?r:o),i.restore();let l=(m,y,_,S,w,b,v,M)=>{i.save(),i.translate(y,_),i.rotate(b),i.scale(.01,.01),i.font=`${S*100}px "${v}"`,i.textAlign="center",i.textBaseline="middle";let E=i.measureText(m).width;M&&E>M*100&&i.scale(M*100/E,1),i.fillStyle=w,i.fillText(m,0,0),i.restore()},h=r;for(let m of[1,-1])l(t.name.toUpperCase(),m*(14.325+.86),0,1.12,h,m*Pt/2,t.style.num,9.4);l(t.arena.toUpperCase(),-7.1,7.62+.92,.66,h,0,"Saira Extra Condensed"),l("UNITED BALL LEAGUE",7.1,7.62+.92,.66,h,0,"Saira Extra Condensed"),l(t.arena.toUpperCase(),7.1,-7.62-.92,.66,h,0,"Saira Extra Condensed"),l("UNITED BALL LEAGUE",-7.1,-7.62-.92,.66,h,0,"Saira Extra Condensed");let u=this.paint=xn(e);u.anisotropy=16,u.wrapS=u.wrapT=Yi;let f={FRG:["#b98a5a",.9],TMB:["#c99a62",1.25],GLC:["#cfab80",.8],MID:["#a67b50",.9]}[t.id]||["#c79a68",1],d=Ei(f[0]),p=Ei(["FRG","MID","VLT"].includes(t.id)?"#f2f2f2":"#ffffff"),x=new De({map:u,roughness:.32});Object.assign(this.u,{uWood:{value:new O(d.r,d.g,d.b)},uVar:{value:f[1]},uLineC:{value:new O(p.r,p.g,p.b)}}),x.onBeforeCompile=m=>{Object.assign(m.uniforms,this.u),m.vertexShader=m.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vW=(modelMatrix*vec4(position,1.)).xyz;`),m.fragmentShader=m.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vW;uniform vec3 uWood,uLineC;uniform float uVar,uReflOn,uCourt;uniform sampler2D uRefl;uniform mat4 uReflM;uniform vec3 uFeet[28];${ya}
float wx,sb;float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a*.6,w+a*.6,abs(d));}
float lines(vec2 p){float x=abs(p.x),z=abs(p.y),h=.0254,m=0.;vec2 q=vec2(x-${12.725},p.y);float r=length(q),r0=length(p);
 float inb=step(x,${14.325}+.05)*step(z,${7.62}+.05);m=max(m,ln(x-${14.325}-.0254,h)*step(z,${7.62}+.05));m=max(m,ln(z-${7.62}-.0254,h)*step(x,${14.325}+.05));m=max(m,ln(p.x,h)*inb);
 m=max(m,ln(r0-1.829,h));m=max(m,ln(r0-.61,h));
 m=max(m,ln(z-${vn},h)*step(${ui},x)*inb);m=max(m,ln(x-${ui},h)*step(z,${vn}));m=max(m,ln(length(vec2(x-${ui},p.y))-1.829,h)*max(step(x,${ui}),step(.5,fract(atan(p.y,x-${ui})*7.))));
 m=max(m,ln(r-${Fs-.0254},h)*step(x,${wr}));m=max(m,ln(z-${zs-.0254},h)*step(${wr},x)*inb);
 m=max(m,ln(r-${Dh},h)*step(x,${12.725}));m=max(m,ln(z-${Dh},h)*step(${12.725},x)*step(x,${13.106}));
 for(int i=0;i<4;i++){float bx=${14.325}-2.13-float(i)*.915-(i>0?.31:0.);m=max(m,ln(x-bx,i==0?.15:.0254)*step(${vn},z)*step(z,${vn}+.16)*(1.-smoothstep(0.,1.,0.)));}
 m=max(m,ln(x-${14.325}+8.53,h)*step(${7.62}-.91,z)*inb);return m;}`).replace("#include <map_fragment>",`vec2 p=vW.xz;float pw=.0572;float row=floor(p.y/pw);float ro=h21(vec2(row,3.));float len=1.15+ro*.6;float cx=p.x/len+ro*17.;float id=h21(vec2(floor(cx),row));float lod=clamp(1.6-fwidth(p.y)/pw*1.6,0.,1.);
 float grain=vn(vec3(p.x*3.2+id*40.,p.y*95.,id*9.))*.55+vn(vec3(p.x*14.,p.y*260.,id*30.))*.45;vec3 wd=uWood*(1.+(id-.5)*.30*uVar*mix(.35,1.,lod)+(grain-.5)*.20*lod);wd=mix(wd,wd*vec3(1.05,.93,.82),smoothstep(.72,1.,id)*.6);
 float gy=abs(fract(p.y/pw)-.5),gx=abs(fract(cx)-.5)*len;sb=max(smoothstep(.5-.022,.5,gy),smoothstep(.5*len-.004,.5*len,gx)*clamp(1.5-fwidth(p.x)/.006,0.,1.))*clamp(1.7-fwidth(p.y)/.011,0.,1.);wd*=1.-.42*sb;wd*=.93+.14*vn(vec3(p*.55,2.));
 vec4 pt=texture2D(map,vec2(p.x/32.+.5,.5-p.y/19.));vec3 pc=pt.rgb/max(pt.a,.004);vec3 col=mix(wd,pc*(1.-.10*sb)*(.96+.08*grain*lod),pt.a);float li=lines(p);col=mix(col,uLineC*.92,li*.97);
 float outc=smoothstep(16.,16.3,max(abs(p.x),abs(p.y)+6.5));col=mix(col,vec3(.018,.018,.022),outc);diffuseColor.rgb=col;
 float occ=0.;for(int i=0;i<28;i++){vec3 f=uFeet[i];if(f.y>3.)continue;vec2 d=p-f.xz;float h=max(f.y,0.);float r=.105+h*.55;occ+=exp(-dot(d,d)/(r*r))*.78/(1.+h*7.);float r2=.42+h*.5;occ+=exp(-dot(d,d)/(r2*r2))*.17/(1.+h*1.6);}
 float fao=exp(-occ);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
float wear=vn(vec3(p*vec2(1.3,2.1),7.));roughnessFactor=mix(.24,.40,wear)+pt.a*.05+sb*.2;roughnessFactor=mix(roughnessFactor,.95,outc);`).replace("#include <aomap_fragment>",`reflectedLight.indirectDiffuse*=fao;reflectedLight.indirectSpecular*=fao;reflectedLight.directDiffuse*=mix(1.,fao,.55)*uCourt;reflectedLight.directSpecular*=uCourt*.16;
 if(uReflOn>.5){vec4 rp=uReflM*vec4(vW,1.);vec2 ru=rp.xy/rp.w*.5+.5;ru+=vec2((vn(vec3(p*7.,1.))-.5)*.004,(vn(vec3(p*9.,4.))-.5)*.010+(id-.5)*.004*lod);vec3 V=normalize(cameraPosition-vW);float fr=.085+.66*pow(1.-max(V.y,0.),3.6);
 vec2 rs=.5/vec2(textureSize(uRefl,0));vec3 rc=vec3(0.);float l0=1.3+wear*1.2,l1=2.8+wear*1.4;for(int i=0;i<4;i++){float an=float(i)*1.5708+.39;vec2 o=vec2(cos(an),sin(an))*rs;rc+=min(textureLod(uRefl,ru+o*exp2(l0),l0).rgb,vec3(4.))*.105+min(textureLod(uRefl,ru+o*exp2(l1),l1).rgb,vec3(3.))*.09+min(textureLod(uRefl,ru+o*24.,4.4).rgb,vec3(2.))*.055;}rc=min(rc,vec3(2.5));reflectedLight.indirectSpecular=rc*fr*(1.-outc)*(1.-.5*sb)*mix(.75,1.,fao);}`)},x.customProgramCacheKey=()=>"floor6";let g=this.floorMesh=new Xt(new oi(90,80).rotateX(-Pt/2),x);g.receiveShadow=!0,this.g.add(g)}hoop(t){let e=new gi;this.g.add(e);let i=this.home,n=(N,U,F,k,G,X,tt=0)=>{let rt=new Be(N,U,F);return tt&&rt.rotateZ(tt),rt.translate(k,G,X),rt},s=N=>new De(N),r=N=>t*N,o=s({color:Ei(i.c[0]),roughness:.62}),c=s({color:"#2a2d33",roughness:.4,metalness:.7}),l=s({color:"#e9ebee",roughness:.5}),h=(N,U,F=!0)=>{let k=new Xt(N,U);return k.castShadow=F,k.receiveShadow=!0,e.add(k),k};h(Ti([n(1.5,.42,1.1,r(17),.21,0),n(.62,1.95,.62,r(16.45),1.1,0,t*.14)]),o);let u=(N,U,F,k,G,X)=>{let tt=new O(N,U,X),rt=new O(F,k,X),St=new Ss(G,G,tt.distanceTo(rt),10);return St.applyQuaternion(new Ji().setFromUnitVectors(new O(0,1,0),rt.clone().sub(tt).normalize())),St.translate((N+F)/2,(U+k)/2,X),St};h(Ti([u(r(16.3),1.8,r(13.42),3.42,.075,.2),u(r(16.3),1.8,r(13.42),3.42,.075,-.2),u(r(16.9),.5,r(14.3),3.05,.05,.26),u(r(16.9),.5,r(14.3),3.05,.05,-.26),n(.1,.62,.86,r(13.33),3.35,0),n(.24,.1,.1,r(13.22),3.06,0)]),c);let f=this.bbg=new gi;e.add(f);let d=new Xt(new Be(.03,3.963-2.896,.9144*2),new Kr({color:"#dfe8ee",roughness:.04,metalness:0,transparent:!0,opacity:.17,envMapIntensity:1.6}));d.position.set(r(13.106+.016),(3.963+2.896)/2,0),d.renderOrder=4,f.add(d);let p=[],x=(3.963+2.896)/2,g=r(13.106-.001),m=(N,U,F,k,G)=>{p.push(n(.004,G,k-F,g,N+G/2,(F+k)/2),n(.004,G,k-F,g,U-G/2,(F+k)/2),n(.004,U-N,G,g,(N+U)/2,F+G/2),n(.004,U-N,G,g,(N+U)/2,k-G/2))};m(2.896,3.963,-.9144,.9144,.05),m(3.048+0,3.048+.457,-.305,.305,.05);let y=new Xt(Ti(p),new De({color:"#ffffff",roughness:.6}));f.add(y);let _=new Xt(Ti([n(.055,.06,.9144*2+.03,r(13.106+.012),2.896-.02,0),n(.055,.36,.035,r(13.106+.012),2.896+.15,.9144+.012),n(.055,.36,.035,r(13.106+.012),2.896+.15,-.9144-.012)]),o);_.castShadow=!0,f.add(_);let S=new vi({color:"#200"}),w=[n(.012,.022,.9144*2,r(13.106+.034),3.963-.01,0),n(.012,3.963-2.896,.022,r(13.106+.034),x,.9144-.01),n(.012,3.963-2.896,.022,r(13.106+.034),x,-.9144+.01)];f.add(new Xt(Ti(w),S));let b=new gi;b.position.set(r(13.106),3.048,0),f.add(b);let v=new De({color:"#e2401a",roughness:.38,metalness:.35}),M=new Yr(.2286+.0095,.0095,10,44).rotateX(Pt/2).translate(r(12.725-13.106),0,0),E=new Xt(Ti([M.toNonIndexed(),n(.17,.05,.19,r(-.065),-.03,0).toNonIndexed(),u(r(-.12),-.1,r(-.36),-.012,.007,.15).toNonIndexed(),u(r(-.12),-.1,r(-.36),-.012,.007,-.15).toNonIndexed()]),v);E.castShadow=!0,b.add(E);let A=gn(256,192),P=xn(A),L=new Xt(new Be(.12,.46,.62),[0,0,0,0,0,0].map((N,U)=>U==(t>0?1:0)?new vi({map:P}):s({color:"#0b0c0e",roughness:.6})));L.position.set(r(13.106+.1),3.963+.3,0),f.add(L);let C={s:t,G:e,B:f,R:b,led:S,cc:A,ct:P,flex:0,flexV:0,shake:0,shakeV:0,net:new Nh(this.g,t),last:"",hide:!1,fade:{value:1}},I=new Set;e.traverse(N=>{for(let U of[].concat(N.material||[]))I.add(U)}),I.add(C.net.m);for(let N of I){let U=N.onBeforeCompile,F="float fd=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(fd>uFade)discard;";N.isShaderMaterial?(N.uniforms.uFade=C.fade,N.fragmentShader="uniform float uFade;"+N.fragmentShader.replace("void main(){","void main(){"+F)):(N.onBeforeCompile=(k,G)=>{U&&U.call(N,k,G),k.uniforms.uFade=C.fade,k.fragmentShader=`uniform float uFade;
`+k.fragmentShader.replace("void main() {","void main() {"+F)},N.customProgramCacheKey=()=>"hoopfade")}return C}clock(t,e){for(let i of this.hoops){let n=t+"|"+e;if(i.last==n)continue;i.last=n;let s=i.cc.getContext("2d");s.fillStyle="#060607",s.fillRect(0,0,256,192),s.textAlign="center",s.fillStyle="#ffb01e",s.font='700 62px "Saira Extra Condensed"',s.fillText(e,128,58),s.fillStyle="#ff2a1c",s.font='800 142px "Saira Extra Condensed"',s.fillText(t,128,180),i.ct.needsUpdate=!0}}bowl(){let t=this.seats=[],e=[],i=[],n=[],s=[],r=Ei("#17191f"),o=Ei("#101217"),c=Ei(Vn(this.home.c[0],"#0c0d10",.62)),l=w=>{let b=14.325+2.9+w,v=7.62+2.6+w,M=Math.min(3.2+w*.92,v*.96),E=[],A=(L,C,I,N,U,F)=>E.push([L,C,U,F],[I,N,U,F]),P=(L,C,I)=>{for(let N=1;N<10;N++){let U=I+N/10*Pt/2;E.push([L+Math.cos(U)*M,C+Math.sin(U)*M,Math.cos(U),Math.sin(U)])}};return A(b,-(v-M),b,v-M,1,0),P(b-M,v-M,0),A(b-M,v,-(b-M),v,0,1),P(-(b-M),v-M,Pt/2),A(-b,v-M,-b,-(v-M),-1,0),P(-(b-M),-(v-M),Pt),A(-(b-M),-v,b-M,-v,0,-1),P(b-M,-(v-M),Pt*1.5),E.push(E[0]),E},h=(w,b,v,M,E,A)=>{let P=w.length,L=e.length/3;for(let C=0;C<P;C++){for(let[I,N]of[[w[C],b],[v[C],M]])e.push(I[0],N,I[1]),A?i.push(0,1,0):i.push(-I[2],0,-I[3]),n.push(E.r,E.g,E.b);if(C<P-1){let I=L+C*2;s.push(I,I+2,I+1,I+1,I+2,I+3,I,I+1,I+2,I+1,I+3,I+2)}}},u=Ci(77),f=(w,b,v,M)=>{let E=l(w),A=0;for(let P=0;P<E.length-1;P++){let L=E[P],C=E[P+1],I=Math.hypot(C[0]-L[0],C[1]-L[1]);if(I<.01)continue;let N=.54-A%.54;for(;N<I;N+=.54){let U=N/I,F=st(L[0],C[0],U),k=st(L[1],C[1],U),G=st(L[2],C[2],U),X=st(L[3],C[3],U),tt=Math.atan2(k*1.55,F);Math.abs((tt/fe*(v?30:26)%1+1)%1-.5)>.462||u()>(v==0?.965:v==1?.95:.88)||t.push({x:F+(u()-.5)*.07,y:b,z:k+(u()-.5)*.07,a:Math.atan2(-G,-X),tier:v,row:M,r:u()})}A+=I}};for(let w of t.splice(0));{let w=l(0)}let d=1.7,p=.55,x=l(1.35);h(x,0,x,.95,Ei("#0c0e12"),!1);for(let w=0;w<19;w++){let b=l(d),v=l(d+.86),M=p+.02*w;h(b,p-.36,b,p,o,!1),h(b,p,v,p,w%2?r:c,!0),f(d+.48,p,1,w),d+=.86,p+=.3+w*.012}let g=l(d+.4);h(l(d),p,l(d+2.6),p,o,!0),d+=2.6;let m=l(d);h(m,p,m,p+2.9,Ei("#0a0c11"),!1),this.suite={y:p+1,d},p+=2.9;let y=l(d-1.5);h(y,p,m,p,o,!0),h(y,p,y,p+1.05,Ei("#050608"),!1),this.ribbon=[y,p],d-=1.1,p+=.75;for(let w=0;w<17;w++){let b=l(d),v=l(d+.84);h(b,p-.5,b,p,o,!1),h(b,p,v,p,w%2?r:c,!0),f(d+.46,p,2,w),d+=.84,p+=.48}h(l(d),p,l(d),p+9,Ei("#060709"),!1),this.path=l;let _=new Te;_.setAttribute("position",new _e(e,3)),_.setAttribute("normal",new _e(i,3)),_.setAttribute("color",new _e(n,3)),_.setIndex(s);let S=new Zr({vertexColors:!0});S.onBeforeCompile=w=>{w.uniforms.uHouse=this.u.uHouse,w.vertexShader=w.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vW=position;`),w.fragmentShader=w.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vW;uniform float uHouse;`).replace("#include <opaque_fragment>",`float near=exp(-max(0.,length(vW.xz*vec2(.62,1.))-9.)*.10)*exp(-vW.y*.10);outgoingLight=diffuseColor.rgb*(.25+5.0*near)*uHouse;outgoingLight+=vec3(.35,.5,1.)*.004*uHouse;
#include <opaque_fragment>`)},this.bowlMesh=new Xt(_,S),this.g.add(this.bowlMesh)}ledTex(t,e,i){let n=gn(t,e),s=n.getContext("2d"),r=i.length,o=t/r;i.forEach((l,h)=>{s.save(),s.beginPath(),s.rect(h*o,0,o,e),s.clip();let u=s.createLinearGradient(h*o,0,(h+1)*o,e);u.addColorStop(0,l[1]),u.addColorStop(1,Vn(l[1],"#000000",.35)),s.fillStyle=u,s.fillRect(h*o,0,o,e),l[3]&&Wn(s,l[3],h*o+e*.7,e/2,e*.42,l[2],l[4]||"#fff"),s.fillStyle=l[2],s.textAlign="center",s.textBaseline="middle",s.font=`700 ${e*.62}px "Saira Extra Condensed"`,s.fillText(l[0],(h+.5)*o+(l[3]?e*.4:0),e*.54),s.restore()});let c=xn(n,!0,!0);return c.anisotropy=8,c}boards(){let t=this.home,e=[t.full.toUpperCase(),t.c[0],t.c[1],t,t.c[2]],i=(w,b,v,M=1.5)=>{let E=new vi({map:w});return E.onBeforeCompile=A=>{A.uniforms.uT=this.u.uT,A.uniforms.uK=this.ledK||(this.ledK={value:1}),A.fragmentShader=A.fragmentShader.replace("#include <common>",`#include <common>
uniform float uT,uK;`).replace("#include <map_fragment>",`vec2 lu=vec2(vMapUv.x*${b.toFixed(2)}+floor(uT/7.)*.25+smoothstep(6.2,7.,mod(uT,7.))*.25*${v.toFixed(1)},vMapUv.y);vec4 tx=texture2D(map,lu);vec2 px=fract(vMapUv*vec2(${(b*1500).toFixed(1)},44.));float dn=clamp(1.-fwidth(vMapUv.y)*44.,0.,1.);diffuseColor.rgb*=tx.rgb*mix(1.,.55+.9*smoothstep(.5,.2,length(px-.5)),dn)*${M.toFixed(2)}*uK;`)},E.customProgramCacheKey=()=>"led"+b+"_"+v+"_"+M,E},n=this.ledTex(4096,96,[e,hs[0],hs[3],e,hs[4],hs[6]].map((w,b)=>w)),s=this.ledTex(4096,96,[hs[1],e,hs[2],hs[5],e,hs[7]]),r=(w,b,v,M,E,A,P=0)=>{let L=new oi(w,b);return L.rotateX(P),L.rotateY(A),L.translate(v,M,E),L},o=new Xt(r(9.5,.72,0,.44,7.62+2.05,Pt),i(n,.5,1));this.g.add(o);let c=new Xt(new Be(9.6,.05,.75),new De({color:"#101216",roughness:.5}));c.position.set(0,.82,7.62+2.4),c.castShadow=!0,this.g.add(c);let l=new Xt(Ti([r(7.2,.62,-7.6,.36,-7.62-2.35,0),r(7.2,.62,7.6,.36,-7.62-2.35,0),r(7.2,.62,0,.36,-7.62-2.35,0)]),i(s,.5,1));this.g.add(l);let h=[];for(let w of[1,-1])for(let b of[-5.1,5.1])h.push(r(4.6,.62,w*(14.325+3.1),.36,b,-w*Pt/2));this.g.add(new Xt(Ti(h),i(n,.32,1)));let[u,f]=this.ribbon,d=[],p=[],x=[],g=0;u.forEach((w,b)=>{if(b&&(g+=Math.hypot(w[0]-u[b-1][0],w[1]-u[b-1][1])),d.push(w[0]-w[2]*.03,f+.1,w[1]-w[3]*.03,w[0]-w[2]*.03,f+.95,w[1]-w[3]*.03),p.push(g/28,0,g/28,1),b<u.length-1){let v=b*2;x.push(v,v+1,v+2,v+2,v+1,v+3)}});let m=new Te;m.setAttribute("position",new _e(d,3)),m.setAttribute("uv",new _e(p,2)),m.setIndex(x);let y=i(s,1,1,1.25);y.side=He,this.g.add(new Xt(m,y));let _=[];for(let w of[1,-1])for(let b=0;b<11;b++){let v=w*(5.6+b*.62);_.push(new Be(.48,.05,.46).translate(v,.45,7.62+2.2),new Be(.48,.46,.05).translate(v,.72,7.62+2.44))}let S=new Xt(Ti(_),new De({color:Ei(Vn(t.c[0],"#111111",.35)),roughness:.7}));S.castShadow=!0,this.g.add(S)}jumbo(){let t=this.jg=new gi;t.position.y=11.2,this.g.add(t),this.jc=gn(1024,576),this.jt=xn(this.jc),this.jt.anisotropy=8,this.feed={value:null};let e=this.jm=new vi({map:this.jt});e.onBeforeCompile=h=>{h.uniforms.uFeed=this.feed,h.uniforms.uK=this.ledK,h.fragmentShader=h.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uFeed;uniform float uK;`).replace("#include <map_fragment>","vec4 tx=texture2D(map,vMapUv);vec3 fd=texture2D(uFeed,vec2(vMapUv.x,(vMapUv.y-.235)/.765)).rgb;diffuseColor.rgb=mix(min(fd,vec3(1.6))*1.1,tx.rgb*1.25,tx.a)*uK;")},e.customProgramCacheKey=()=>"jumbo2";let i=(h,u,f,d)=>{let p=new Xt(new oi(h,u),e);p.geometry.rotateX(.14),p.geometry.translate(0,0,f),p.rotation.y=d,t.add(p)};i(6.6,3.7,2.35,0),i(6.6,3.7,2.35,Pt),i(4.5,3.7,3.4,Pt/2),i(4.5,3.7,3.4,-Pt/2);let n=new De({color:"#0a0b0e",roughness:.5,metalness:.4}),s=new Xt(Ti([new Be(6.9,.35,4.9).translate(0,2.05,0),new Be(6.5,.3,4.4).translate(0,-2,0),new Be(6,3.6,3.9)]),n);t.add(s);let r=this.ledTex(2048,96,[[this.home.name.toUpperCase(),this.home.c[0],this.home.c[1],this.home,this.home.c[2]],[this.away.name.toUpperCase(),this.away.c[0],this.away.c[1],this.away,this.away.c[2]]]),o=new Ss(3.3,3.3,.85,40,1,!0),c=new Xt(o,new vi({map:r,side:He}));r.repeat.set(2,1),c.position.y=2.75,this.jring=c,t.add(c);let l=[];for(let[h,u]of[[2,1.4],[-2,1.4],[2,-1.4],[-2,-1.4]])l.push(new Ss(.03,.03,14,5).translate(h,9.6,u));t.add(new Xt(Ti(l),n))}drawJumbo(t){let e=this.jc.getContext("2d"),i=1024,n=576;e.clearRect(0,0,i,n);let s=n*.765,r=(o,c,l,h,u)=>{let f=e.createLinearGradient(c,0,c+l,0);f.addColorStop(0,o.c[0]),f.addColorStop(1,Vn(o.c[0],"#000000",.4)),e.fillStyle=f,e.fillRect(c,s,l,n-s),Wn(e,o,c+(u?l-62:62),s+68,46,o.c[1],o.c[2]),e.fillStyle="#fff",e.font='800 118px "Saira Extra Condensed"',e.textAlign="center",e.fillText(h,c+(u?l-190:190),s+108)};r(this.away,0,400,t.as,0),r(this.home,624,400,t.hs,1),e.fillStyle="#08090c",e.fillRect(400,s,224,n-s),e.fillStyle="#ffc23d",e.font='800 84px "Saira Extra Condensed"',e.textAlign="center",e.fillText(t.clock,512,s+76),e.fillStyle="#fff",e.font='700 40px "Saira Extra Condensed"',e.fillText(t.q,512,s+118),t.msg&&(e.fillStyle="rgba(0,0,0,.25)",e.fillRect(0,0,i,s),e.fillStyle="#fff",e.strokeStyle="#000",e.lineWidth=14,e.lineJoin="round",e.font='800 170px "Saira Extra Condensed"',e.strokeText(t.msg,512,s*.62),e.fillText(t.msg,512,s*.62)),this.jt.needsUpdate=!0}roof(){let t=[];for(let l=-5;l<=5;l++)t.push(new Be(78,.18,.18).translate(0,20.5,l*6),new Be(78,.18,.18).translate(0,22.2,l*6));for(let l=-6;l<=6;l++)t.push(new Be(.18,.18,64).translate(l*6,20.5,0),new Be(.14,1.7,.14).translate(l*6,21.4,0));this.g.add(new Xt(Ti(t),new vi({color:"#07080b"})));let e=[],i=Ci(3);this.lamps=[];for(let l of[-10.5,-7.5,7.5,10.5])for(let h=-7;h<=7;h++){let u=h*2.5;this.lamps.push([u,19.6,l]);let f=new oi(1.15,.6).rotateX(Pt/2);f.rotateX(Math.atan2(l,24)),f.translate(u,19.6,l),e.push(f)}for(let l of[-19,-16.5,16.5,19])for(let h=-3;h<=3;h++){let u=new oi(.6,1.15).rotateX(Pt/2);u.rotateZ(-Math.atan2(l,24)),u.translate(l,19.6,h*2.4),e.push(u),this.lamps.push([l,19.6,h*2.4])}this.lampM=new vi({color:new Ct(9,9.2,9.6),side:He}),this.g.add(new Xt(Ti(e),this.lampM));let n=[],s=gn(1024,512),r=s.getContext("2d"),o=this.home;for(let l=0;l<8;l++){let h=l*128;r.fillStyle=l%2?o.c[0]:Vn(o.c[0],"#000000",.35),r.fillRect(h+4,0,120,500),r.strokeStyle=o.c[1],r.lineWidth=5,r.strokeRect(h+10,6,108,488),Wn(r,o,h+64,110,42,o.c[1],o.c[2]),r.fillStyle=o.c[1],r.textAlign="center",r.font='800 44px "Saira Extra Condensed"',r.fillText(l%3==0?"UBL":"EAST",h+64,230),r.font='700 30px "Saira Extra Condensed"',r.fillText(l%3==0?"CHAMPIONS":"DIVISION",h+64,275),r.font='800 60px "Saira Extra Condensed"',r.fillText(String(1987+l*5),h+64,350)}let c=xn(s);for(let l=0;l<16;l++){let h=new oi(1.7,3.4),u=h.attributes.uv;for(let d=0;d<4;d++)u.setX(d,(l%8+u.getX(d))/8);let f=l<8?1:-1;h.rotateY(f>0?-Pt/2:Pt/2),h.translate(f*22,17.2,(l%8-3.5)*2.6),n.push(h)}this.bm=new vi({map:c,side:He,color:"#4a4a4a"}),this.g.add(new Xt(Ti(n),this.bm))}crowd(t,e,i,n=[]){let s=[...this.seats,...n],r=s.length,o=Ci(11),c=new ea,l=new oi(1,1).translate(0,.5,0);c.index=l.index,c.setAttribute("position",l.attributes.position),c.setAttribute("uv",l.attributes.uv);let h=new Float32Array(r*4),u=new Float32Array(r*4),f=new Float32Array(r*4),d=[Ei(this.home.c[0]),Ei(this.home.c[1]),Ei(this.home.c[2])],p=["#8b8f98","#2b2f3a","#c9c4b8","#44505e","#7a3b34","#31493f","#b58f5a","#e4e2dc","#5a4a6e","#1f232b"].map(Ei);s.forEach((m,y)=>{h.set([m.x,m.y,m.z,m.a],y*4),u.set([m.k!==void 0?m.k:Math.floor(o()*i.n),o(),o(),m.fix||0],y*4);let _=o()<(m.tier==1?.52:.44)&&!m.fix,S=_?d[o()<.55?0:o()<.6?1:2]:p[Math.floor(o()*p.length)],w=.75+o()*.5;f.set([S.r*w,S.g*w,S.b*w,m.fix?0:_?.95:o()<.6?.8:0],y*4)}),c.setAttribute("iP",new Qn(h,4)),c.setAttribute("iR",new Qn(u,4)),c.setAttribute("iC",new Qn(f,4)),c.instanceCount=r,this.flash={value:0};let x=this.crowdM=new ti({uniforms:{map:{value:t},tM:{value:e},uT:this.u.uT,uExc:this.u.uExc,uHouse:this.u.uHouse,uGrid:{value:new O(i.cols,i.rows,i.n)},uSize:{value:new Dt(i.w,i.h)},uFlash:this.flash},side:He,vertexShader:`attribute vec4 iP,iR,iC;uniform float uT,uExc;uniform vec3 uGrid;uniform vec2 uSize;varying vec2 vU,vQ;varying vec4 vC;varying float vL;varying vec3 vR;void main(){vQ=uv;float ph=iR.y*6.283,sp=.7+iR.z*.7;float ex=clamp(uExc*1.35-.10-iR.z*.45+.12*sin(uT*.31+ph*2.),0.,1.);if(iR.w>.5)ex=0.;float fr;float t=uT*(1.6+2.6*ex)*sp+ph;float clap=step(.0,sin(t*2.2));
 if(ex<.18)fr=0.;else if(ex<.46)fr=clap;else fr=2.+clap;float cell=iR.x*4.+fr;vec2 c=vec2(mod(cell,uGrid.x),floor(cell/uGrid.x));vU=(vec2(c.x,uGrid.y-1.-c.y)+uv*vec2(.98,.985)+vec2(.01,.0075))/uGrid.xy;
 vec3 toC=cameraPosition-iP.xyz;float a=atan(toC.x,toC.z);float d=mod(a-iP.w+3.14159,6.28318)-3.14159;a=iP.w+clamp(d,-1.,1.);float hop=ex>.46?abs(sin(t*2.2))*.13*ex:sin(t*.7)*.010;float sway=sin(t*.5+ph)*.02;vec3 p=vec3((position.x+sway*position.y)*uSize.x,position.y*uSize.y+hop,0.);float cs=cos(a),sn=sin(a);vec3 w=iP.xyz+vec3(cs*p.x,p.y,-sn*p.x);
 vC=iC;vR=iR.yzw;float dc=max(0.,length(iP.xz*vec2(.62,1.))-9.);vL=exp(-dc*.11)*.46+.050;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:"uniform sampler2D map,tM;uniform float uHouse,uFlash,uT;varying vec2 vU,vQ;varying vec4 vC;varying float vL;varying vec3 vR;void main(){vec3 mk=texture2D(tM,vU).rgb;float fl=step(.9988,fract(vR.x*91.7+floor(uT*9.+vR.y*50.)*.618))*uFlash;vec2 fq=(vQ-vec2(.5,.74))*vec2(1.,2.);fl*=exp(-dot(fq,fq)*90.)+.25*exp(-dot(fq,fq)*14.);if(mk.r<.45&&fl<.12)discard;vec3 c=texture2D(map,vU).rgb;c*=c;float lum=dot(c,vec3(.3,.5,.2));c=mix(c,vC.rgb*(lum*2.7+.08),mk.g*vC.a);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86);gl_FragColor=vec4(c*vL*uHouse*1.05*step(.45,mk.r)+vec3(5.,5.4,6.2)*fl,1.);}"}),g=this.crowdMesh=new Xt(c,x);g.frustumCulled=!1,this.g.add(g)}update(t,e){this.t+=t,this.u.uT.value=this.t,this.exc+=(e-this.exc)*Math.min(1,t*(e>this.exc?5:.9)),this.u.uExc.value=this.exc,this.jring&&(this.jring.rotation.y=this.t*.12);for(let i of this.hoops)i.fade.value=Y(i.fade.value+(i.hide?-1:1)*t*4,0,1),i.G.visible=i.net.mesh.visible=i.fade.value>.01,i.flexV+=(-i.flex*420-i.flexV*9)*t,i.flex+=i.flexV*t,i.shakeV+=(-i.shake*900-i.shakeV*7)*t,i.shake+=i.shakeV*t,i.R.rotation.z=i.s*i.flex,i.B.position.y=i.shake*.5,i.B.rotation.z=i.s*i.shake*.1,i.net.update(t,i.flex)}dispose(){this.scene.remove(this.g),this.g.traverse(t=>{if(t.geometry&&t.geometry.dispose(),t.material)for(let e of[].concat(t.material))e.map?.dispose?.(),e.dispose()})}},Nh=class{constructor(t,e){this.s=e;let i=this.N=12,n=this.R=8;this.p=[];let s=e*12.725;for(let d=0;d<n;d++)for(let p=0;p<i;p++){let x=d/(n-1),g=.2286*(1-.44*Math.pow(x,.75)),m=(p+d%2*.5)/i*fe,y=s+Math.cos(m)*g,_=3.048-.012-.43*x,S=Math.sin(m)*g;this.p.push({x:y,y:_,z:S,ox:y,oy:_,oz:S,rx:y,ry:_,rz:S,fix:d==0})}this.c=[];let r=(d,p)=>d*i+(p%i+i)%i;for(let d=0;d<n-1;d++)for(let p=0;p<i;p++){let x=d%2;for(let[g,m]of[[r(d,p),r(d+1,p-1+x)],[r(d,p),r(d+1,p+x)]]){let y=this.p[g],_=this.p[m];this.c.push([g,m,Math.hypot(y.x-_.x,y.y-_.y,y.z-_.z)*1.02])}}this.ring=[];for(let d=1;d<n;d++)for(let p=0;p<i;p++){let x=this.p[r(d,p)],g=this.p[r(d,p+1)];this.ring.push([r(d,p),r(d,p+1),Math.hypot(x.x-g.x,x.y-g.y,x.z-g.z)])}let o=this.c.length,c=new Te;this.A=new Float32Array(o*12),this.B=new Float32Array(o*12);let l=new Float32Array(o*8),h=[];for(let d=0;d<o;d++){for(let p=0;p<4;p++)l[(d*4+p)*2]=p%2?1:-1,l[(d*4+p)*2+1]=p>1?1:0;h.push(d*4,d*4+1,d*4+2,d*4+2,d*4+1,d*4+3)}c.setAttribute("position",new Re(this.A,3).setUsage(os)),c.setAttribute("bP",new Re(this.B,3).setUsage(os)),c.setAttribute("sd",new Re(l,2)),c.setIndex(h);let u=new ti({side:He,uniforms:{uK:{value:1}},vertexShader:"attribute vec3 bP;attribute vec2 sd;varying float s;void main(){vec3 w=mix(position,bP,sd.y);vec3 d=normalize(bP-position+1e-5),v=normalize(cameraPosition-w);vec3 n=normalize(cross(d,v));float px=length(cameraPosition-w)*.00075;w+=n*sd.x*max(.0034,px);s=sd.x;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",fragmentShader:"varying float s;uniform float uK;void main(){gl_FragColor=vec4(vec3(1.02,1.0,.97)*(1.-.45*s*s)*uK,1.);}"});this.m=u;let f=new Xt(c,u);f.frustumCulled=!1,t.add(f),this.mesh=f,this.geo=c,this.awake=1}push(t,e,i,n,s,r,o){let c=!1;for(let l of this.p){if(l.fix)continue;let h=l.x-t,u=l.y-e,f=l.z-i,d=Math.hypot(h,u,f),p=o+.008;if(d<p){let x=(p-d)/(d||1e-4);l.x+=h*x,l.y+=u*x*.4,l.z+=f*x,l.ox=l.x-n*.004,l.oy=l.y-s*.0028,l.oz=l.z-r*.004,c=!0}}return c&&(this.awake=3),c}kick(t,e,i){this.awake=3;for(let n of this.p)if(!n.fix){let s=(3.048-n.ry)/.43;n.ox-=t*s*.01,n.oy-=e*s*.01,n.oz-=i*s*.01}}update(t,e=0){if(this.awake<=0){this.write();return}this.awake-=t;let i=Math.min(4,Math.max(1,Math.round(t*240))),n=1/240;for(let s=0;s<i;s++){for(let r of this.p){if(r.fix){r.y=r.ry-Math.max(0,13.106-Math.abs(r.rx))*e*1;continue}let o=(r.x-r.ox)*.988,c=(r.y-r.oy)*.988,l=(r.z-r.oz)*.988;r.ox=r.x,r.oy=r.y,r.oz=r.z,r.x+=o+(r.rx-r.x)*.0016,r.y+=c-9.8*n*n,r.z+=l+(r.rz-r.z)*.0016}for(let r=0;r<3;r++){for(let[o,c,l]of this.c)this.sat(o,c,l,1);for(let[o,c,l]of this.ring)this.sat(o,c,l,.12)}}this.write()}sat(t,e,i,n){let s=this.p[t],r=this.p[e],o=r.x-s.x,c=r.y-s.y,l=r.z-s.z,h=Math.hypot(o,c,l)||1e-5;if(n==1&&h<i)return;let u=(h-i)/h*n*(s.fix||r.fix?1:.5);s.fix||(s.x+=o*u,s.y+=c*u,s.z+=l*u),r.fix||(r.x-=o*u,r.y-=c*u,r.z-=l*u)}write(){for(let t=0;t<this.c.length;t++){let e=this.p[this.c[t][0]],i=this.p[this.c[t][1]];for(let n=0;n<4;n++){let s=(t*4+n)*3;this.A[s]=e.x,this.A[s+1]=e.y,this.A[s+2]=e.z,this.B[s]=i.x,this.B[s+1]=i.y,this.B[s+2]=i.z}}this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.bP.needsUpdate=!0}};var $1="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",us=(a,t,e={})=>new ti({uniforms:a,vertexShader:$1,fragmentShader:`varying vec2 vUv;
`+t,depthTest:!1,depthWrite:!1,...e}),fs=(a,t,e={})=>new Mi(Math.max(1,a|0),Math.max(1,t|0),{type:ki,depthBuffer:!1,minFilter:Qe,magFilter:Qe,...e}),Fl=class{constructor(t,e){this.r=t,this.q=e,this.cam=new ws(-1,1,1,-1,0,1),this.sc=new jn,this.quad=new Xt(new oi(2,2)),this.quad.frustumCulled=!1,this.sc.add(this.quad),this.vc=new ri,this.ao=us({tD:{value:null},uP:{value:new Qt},uR:{value:new Dt},uNF:{value:new Dt}},`uniform sampler2D tD;uniform vec4 uP;uniform vec2 uR,uNF;
float lz(vec2 u){float z=texture2D(tD,u).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 vp(vec2 u,float z){return vec3((u*2.-1.)*uP.xy*z,-z);}
void main(){float z=lz(vUv);if(z>45.){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 p=vp(vUv,z);vec2 e=1./uR;vec3 r1=vp(vUv+vec2(e.x,0.),lz(vUv+vec2(e.x,0.)))-p,r2=p-vp(vUv-vec2(e.x,0.),lz(vUv-vec2(e.x,0.))),u1=vp(vUv+vec2(0.,e.y),lz(vUv+vec2(0.,e.y)))-p,u2=p-vp(vUv-vec2(0.,e.y),lz(vUv-vec2(0.,e.y)));vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2,abs(u1.z)<abs(u2.z)?u1:u2));
 vec2 px=floor(gl_FragCoord.xy);float a0=fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))))*6.2832,occ=0.;float rad=clamp(.42/z/uP.y*.5,.004,.16);
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.;float a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*rad*sqrt(t)*vec2(uR.y/uR.x,1.);vec2 u=vUv+o;vec3 q=vp(u,lz(u))-p;float d=length(q);occ+=max(0.,dot(q/d,n)-.10)*smoothstep(.75,.12,d);}
 gl_FragColor=vec4(pow(clamp(1.-occ/12.*2.3,0.,1.),1.25),z,0.,1.);}`),this.blur=us({t:{value:null},d:{value:new Dt}},"uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,vUv);float s=c.r,w=1.;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec4 q=texture2D(t,vUv+d*float(i*k)*1.4);float g=exp(-float(i*i)*.12)*exp(-abs(q.g-c.g)*7./(1.+c.g*.05));s+=q.r*g;w+=g;}gl_FragColor=vec4(s/w,c.g,0.,1.);}"),this.pre=us({t:{value:null},uE:{value:1}},"uniform sampler2D t;uniform float uE;void main(){vec3 c=min(texture2D(t,vUv).rgb*uE,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.82,1.9,l),1.);}"),this.down=us({t:{value:null},e:{value:new Dt}},"uniform sampler2D t;uniform vec2 e;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+e).rgb+texture2D(t,vUv-e).rgb+texture2D(t,vUv+vec2(e.x,-e.y)).rgb+texture2D(t,vUv+vec2(-e.x,e.y)).rgb;gl_FragColor=vec4(c/8.,1.);}"),this.up=us({t:{value:null},e:{value:new Dt},k:{value:1}},"uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,vUv+e*vec2(x,y)).rgb*w;}gl_FragColor=vec4(c/16.*k,1.);}",{blending:ur,blendSrc:Cs,blendDst:Cs,transparent:!0}),this.fin=us({t:{value:null},tA:{value:null},tB:{value:null},tS:{value:null},tD:{value:null},uAo:{value:.9},uE:{value:1},uT:{value:0},uDof:{value:new O(10,0,0)},uNF:{value:new Dt},uFade:{value:0},uTint:{value:new O(1,1,1)},uSat:{value:1.1},uPulse:{value:0},uSh:{value:.35},uR:{value:new Dt},uWipe:{value:0},uRad:{value:0}},`uniform sampler2D t,tA,tB,tS,tD;uniform float uAo,uE,uT,uFade,uSat,uPulse,uSh,uRad;uniform vec3 uDof,uTint;uniform vec2 uNF,uR;
vec3 gt(vec3 x){float P=1.,a=1.02,m=.22,l=.40,c=1.28;float l0=(P-m)*l/a,S0=m+l0,S1=m+a*l0,C2=a*P/(P-S1);vec3 w0=1.-smoothstep(0.,m,x),w2=step(m+l0,x),w1=1.-w0-w2;vec3 T=m*pow(x/m,vec3(c)),L=m+a*(x-m),S=P-(P-S1)*exp(-C2*(x-S0)/P);return T*w0+L*w1+S*w2;}
void main(){vec2 u=vUv;vec3 c=texture2D(t,u).rgb;
 if(uSh>0.){vec2 e=1./uR;vec3 n=(texture2D(t,u+vec2(e.x,0.)).rgb+texture2D(t,u-vec2(e.x,0.)).rgb+texture2D(t,u+vec2(0.,e.y)).rgb+texture2D(t,u-vec2(0.,e.y)).rgb)*.25;vec3 q=c/(1.+c),qn=n/(1.+n);q=clamp(q+(q-qn)*uSh,0.,.985);c=q/(1.-q);}
 if(uRad>0.){vec2 dv=(u-.5)*uRad*.05;vec3 s=c;for(int i=1;i<8;i++)s+=texture2D(t,u-dv*float(i)).rgb;c=s/8.;}
 float a=mix(1.,texture2D(tA,u).r,uAo);float lum=dot(c,vec3(.3,.6,.1));c*=mix(a,1.,smoothstep(1.2,3.,lum));
 if(uDof.y>0.){float zb=texture2D(tD,u).r;float z=uNF.x*uNF.y/(uNF.y-zb*(uNF.y-uNF.x));float k=clamp((abs(z-uDof.x)-uDof.z)/uDof.x*uDof.y,0.,1.);if(k>.01){vec2 e=1./uR;vec4 s=vec4(0.);for(int i=0;i<4;i++){vec4 q=texture2D(tS,u+(vec2(float(i&1),float(i>>1))*2.-1.)*e);s+=vec4(q.rgb,1.)*(smoothstep(.5*k,.9*k,q.a)+.0005);}c=mix(c,s.rgb/s.w,smoothstep(.02,.16,k));}else{vec2 e=1./uR;vec4 s=vec4(0.);float n=0.;for(int i=0;i<4;i++){vec4 q=texture2D(tS,u+(vec2(float(i&1),float(i>>1))*2.-1.)*e);if(q.a<.012){float a=max(-q.a,0.);s+=vec4(q.rgb*a,a);n+=1.;}}if(s.a>.002)c=mix(c,s.rgb/s.a,min(1.,s.a/n));}}
 c+=texture2D(tB,u).rgb*.115;c*=uE*uTint;c=gt(max(c,0.));float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,uSat);c=mix(c,c*vec3(.93,1.,1.08),(1.-smoothstep(0.,.45,g))*.35);c=mix(c,c*vec3(1.03,1.,.965),smoothstep(.45,1.,g)*.6);
 vec2 v=(u-.5)*vec2(uR.x/uR.y*.62,1.);c*=1.-dot(v,v)*.52;c=mix(c,c*vec3(1.12,.86,.80),uPulse*smoothstep(.25,.75,length(v)));
 c=pow(clamp(c,0.,1.),vec3(1./2.2));float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*311.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.014;c*=1.-uFade;gl_FragColor=vec4(c,1.);}`)}setupDof(){this.dofP=us({t:{value:null},tD:{value:null},uDof:this.fin.uniforms.uDof,uNF:{value:new Dt},uR:{value:new Dt}},`uniform sampler2D t,tD;uniform vec3 uDof;uniform vec2 uNF,uR;float lz(vec2 u){float z=texture2D(tD,u).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}float cc(float z){return clamp((abs(z-uDof.x)-uDof.z)/uDof.x*uDof.y,0.,1.);}
void main(){float z=lz(vUv),k=cc(z),nl=uDof.x-uDof.z;float a0=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832;vec3 ns=vec3(0.);float nw=0.;if(z>nl){for(int i=0;i<18;i++){float rn=sqrt((float(i)+.5)/18.),an=a0+float(i)*2.39996;vec2 q=vUv+vec2(cos(an)*uR.y/uR.x,sin(an))*rn*.0140;float z2=lz(q);if(z2<nl&&z2<z-.15){float v=smoothstep(rn-.12,rn+.05,cc(z2));ns+=min(texture2D(t,q).rgb,vec3(7.))*v;nw+=v;}}if(nw>0.)ns/=nw;nw/=18.;}if(k<.01){gl_FragColor=nw>0.?vec4(ns,-nw):vec4(min(texture2D(t,vUv).rgb,vec3(6.)),0.);return;}vec3 s=vec3(0.);float w=0.;for(int i=0;i<40;i++){float rn=sqrt((float(i)+.5)/40.),an=a0+float(i)*2.39996;vec2 q=vUv+vec2(cos(an)*uR.y/uR.x,sin(an))*rn*k*.0140;float z2=lz(q),k2=cc(z2);float g=z2<z-.3?(z>nl&&z2<nl?0.:smoothstep(rn*k-.12,rn*k+.05,k2)*step(.02,k2)):1.;vec3 h=min(texture2D(t,q).rgb,vec3(7.));g*=1.+.4*dot(h,vec3(.33));s+=h*g;w+=g;}s/=max(w,.01);if(nw>0.)s=mix(s,ns,nw);gl_FragColor=vec4(s,k);}`),this.dofS=us({t:{value:null},e:{value:new Dt}},"uniform sampler2D t;uniform vec2 e;void main(){vec4 c=texture2D(t,vUv);if(c.a<.015){float w=max(-c.a,0.),n=1.;vec3 s=c.rgb*w;for(int i=0;i<10;i++){float a=float(i)*2.39996;vec4 q=texture2D(t,vUv+vec2(cos(a),sin(a))*e*(1.+float(i)*.28));if(q.a<.015){float v=max(-q.a,0.);s+=q.rgb*v;w+=v;n+=1.;}}gl_FragColor=w>.004?vec4(s/w,-w/n):vec4(c.rgb,0.);return;}vec3 s=c.rgb*1.5;float w=1.5,m=clamp(c.a*2.6,.35,1.35);for(int i=0;i<14;i++){float f=float(i),a=i<5?f*1.2566:f*.6981+.35,r=(i<5?1.3:2.9)*m;vec4 q=texture2D(t,vUv+vec2(cos(a),sin(a))*e*r);float g=smoothstep(.55*c.a,.92*c.a,q.a);s+=q.rgb*g;w+=g;}gl_FragColor=vec4(s/w,c.a);}")}size(t,e,i){this.W=t,this.H=e;let n=Math.round(t*i),s=Math.round(e*i);if(this.w==n&&this.h==s)return;this.w=n,this.h=s;for(let o of this.all||[])o.depthTexture?.dispose(),o.dispose();let r=new pn(n,s,Bi);this.main=fs(n,s,{depthBuffer:!0,samples:this.q.msaa,depthTexture:r}),this.d1=fs(n/2,s/2),this.d2=fs(n/2,s/2),this.a1=fs(n/2,s/2),this.a2=fs(n/2,s/2),this.refl=fs(n*this.q.refl,s*this.q.refl,{depthBuffer:!0,generateMipmaps:!0,minFilter:mn}),this.b=[];for(let o=1;o<=6;o++)this.b.push(fs(n>>o,s>>o));this.feed=fs(480,270),this.all=[this.main,this.d1,this.d2,this.a1,this.a2,this.refl,...this.b,this.feed]}pass(t,e){this.quad.material=t,this.r.setRenderTarget(e),this.r.render(this.sc,this.cam)}reflect(t,e,i){let n=this.vc,s=this.r;e.updateMatrixWorld();let r=new O().setFromMatrixPosition(e.matrixWorld);n.position.set(r.x,-r.y,r.z);let o=new O(0,0,-1).applyQuaternion(e.quaternion),c=new O(0,1,0).applyQuaternion(e.quaternion);n.up.set(c.x,-c.y,c.z),n.lookAt(r.x+o.x,-(r.y+o.y),r.z+o.z),n.projectionMatrix.copy(e.projectionMatrix),n.projectionMatrix.elements[0]*=1,n.near=e.near,n.far=e.far,n.updateMatrixWorld(),n.matrixWorldInverse.copy(n.matrixWorld).invert();let l=new zi(new O(0,1,0),0).applyMatrix4(n.matrixWorldInverse),h=new Qt(l.normal.x,l.normal.y,l.normal.z,l.constant),u=n.projectionMatrix,f=u.elements,d=new Qt((Math.sign(h.x)+f[8])/f[0],(Math.sign(h.y)+f[9])/f[5],-1,(1+f[10])/f[14]);h.multiplyScalar(2/h.dot(d)),f[2]=h.x,f[6]=h.y,f[10]=h.z+1-2e-4,f[14]=h.w,n.projectionMatrixInverse.copy(u).invert(),i.floorMesh.visible=!1;let p=s.shadowMap.autoUpdate;s.shadowMap.autoUpdate=!1,s.setRenderTarget(this.refl),s.clear(),s.render(t,n),s.shadowMap.autoUpdate=p,i.floorMesh.visible=!0,i.u.uRefl.value=this.refl.texture,i.u.uReflM.value.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)}render(t,e,i,n={}){let s=this.r,r=this.q;s.shadowMap.needsUpdate=!0,r.refl>0&&i?(s.setRenderTarget(this.main),this.reflect(t,e,i)):i&&(i.u.uReflOn.value=0),s.setRenderTarget(this.main),s.clear(),s.render(t,e);let o=this.fin.uniforms,c=[e.near,e.far];if(r.ao){let h=this.ao.uniforms,u=Math.tan(e.fov*Math.PI/360);h.tD.value=this.main.depthTexture,h.uP.value.set(u*e.aspect,u,0,0),h.uR.value.set(this.a1.width,this.a1.height),h.uNF.value.set(...c),this.pass(this.ao,this.a1);let f=this.blur.uniforms;f.t.value=this.a1.texture,f.d.value.set(1/this.a1.width,0),this.pass(this.blur,this.a2),f.t.value=this.a2.texture,f.d.value.set(0,1/this.a1.height),this.pass(this.blur,this.a1)}o.uAo.value=r.ao?.88:0,o.tA.value=this.a1.texture,this.pre.uniforms.t.value=this.main.texture,this.pre.uniforms.uE.value=o.uE.value,this.pass(this.pre,this.b[0]);for(let h=1;h<6;h++)this.down.uniforms.t.value=this.b[h-1].texture,this.down.uniforms.e.value.set(1/this.b[h-1].width,1/this.b[h-1].height),this.pass(this.down,this.b[h]);let l=s.autoClear;s.autoClear=!1;for(let h=5;h>0;h--)this.up.uniforms.t.value=this.b[h].texture,this.up.uniforms.e.value.set(1/this.b[h].width,1/this.b[h].height),this.up.uniforms.k.value=.92,this.pass(this.up,this.b[h-1]);if(s.autoClear=l,o.uDof.value.y>0){this.dofP||this.setupDof();let h=this.dofP.uniforms;h.t.value=this.main.texture,h.tD.value=this.main.depthTexture,h.uNF.value.set(...c),h.uR.value.set(this.w,this.h),this.pass(this.dofP,this.d1);let u=this.dofS.uniforms;u.t.value=this.d1.texture,u.e.value.set(1/this.d1.width,1/this.d1.height),this.pass(this.dofS,this.d2),o.tS.value=this.d2.texture}o.t.value=this.main.texture,o.tB.value=this.b[0].texture,o.tD.value=this.main.depthTexture,o.uNF.value.set(...c),o.uR.value.set(this.w,this.h),o.uT.value=performance.now()/1e3%100,this.pass(this.fin,null),n.feed&&(this.down.uniforms.t.value=this.main.texture,this.down.uniforms.e.value.set(1/480,1/270),this.pass(this.down,this.feed),s.setRenderTarget(null))}};var Td={low:{msaa:0,refl:0,ao:0,shadow:1024,sh2:0,scale:.8,jersey:512,crowd:.6},medium:{msaa:2,refl:.35,ao:1,shadow:2048,sh2:0,scale:1,jersey:1024,crowd:1},high:{msaa:4,refl:.5,ao:1,shadow:2048,sh2:1,scale:1,jersey:1024,crowd:1},ultra:{msaa:4,refl:.75,ao:1,shadow:4096,sh2:1,scale:1.35,jersey:1024,crowd:1}},Fh=class{constructor(t){this.g=t,this.x=t.getExtension("EXT_disjoint_timer_query_webgl2"),this.ms=0,this.n=0,this.k=0,this.wait=this.on=!1}begin(){if(!this.x)return;let t=this.g;if(this.wait){if(!t.getQueryParameter(this.q,t.QUERY_RESULT_AVAILABLE))return;this.wait=!1;let e=t.getQueryParameter(this.q,t.QUERY_RESULT)/1e6;!t.getParameter(this.x.GPU_DISJOINT_EXT)&&e>0&&e<400&&(this.ms=this.n?this.ms+(e-this.ms)*.12:e,this.n++)}this.k++&3||(this.q=this.q||t.createQuery(),t.beginQuery(this.x.TIME_ELAPSED_EXT,this.q),this.on=!0)}end(){this.on&&(this.on=!1,this.wait=!0,this.g.endQuery(this.x.TIME_ELAPSED_EXT))}},zl=class{constructor(t,e="high"){let i=this.r=new Al({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});this.qn=e,this.q={...Td[e]},i.setPixelRatio(1),i.shadowMap.enabled=!0,i.shadowMap.type=Es,i.shadowMap.autoUpdate=!0,i.toneMapping=ji,i.outputColorSpace=bs,i.setClearColor(131588,1),this.scene=new jn,this.cam=new ri(30,16/9,.12,120),this.post=new Fl(i,this.q),this.gpu=new Fh(i.getContext()),this.dyn=1,this.center=new O;let n=this.scene;this.key=new Ts(16774890,2.35),this.fill=new Ts(15134719,1.55),this.back=new Ts(14674687,.95),this.hemi=new Qr(12899050,10119744,.62);for(let s of[this.key,this.fill,this.back])n.add(s,s.target);n.add(this.hemi),this.dir=[new O(-.36,1,.42),new O(.44,1,-.34),new O(.1,.55,-1)],this.setShadow(this.key,this.q.shadow,!0),this.setShadow(this.fill,Math.min(2048,this.q.shadow),!!this.q.sh2),this.env(),this.ball=this.makeBall(),n.add(this.ball)}setShadow(t,e,i){t.castShadow=i;let n=t.shadow.camera;n.left=-13,n.right=13,n.top=10,n.bottom=-10,n.near=2,n.far=40,t.shadow.mapSize.set(e,e),t.shadow.bias=-35e-5,t.shadow.normalBias=.012,t.shadow.radius=2.4,t.shadow.map?.dispose(),t.shadow.map=null,n.updateProjectionMatrix()}setQuality(t){this.qn=t,Object.assign(this.q,Td[t]),this.setShadow(this.key,this.q.shadow,!0),this.setShadow(this.fill,Math.min(2048,this.q.shadow),!!this.q.sh2),this.post.w=0,this.resize(this.W,this.H)}env(){let t=new jn,e=(s,r,o,c,l,h,u)=>{let f=new Xt(new Be(s,r,o),new vi({color:u}));f.position.set(c,l,h),t.add(f)},i=new Xt(new Be(60,24,50),new vi({color:new Ct(.035,.04,.052),side:li}));i.position.y=10,t.add(i),e(30,.1,17,0,-1.4,0,new Ct(.34,.235,.145));for(let s of[-10,-7,7,10])for(let r=-6;r<=6;r++)e(1.3,.1,.7,r*2.8,19,s,new Ct(26,26.5,28));for(let s of[-18,18])for(let r=-3;r<=3;r++)e(.8,.1,1.3,s,19,r*2.6,new Ct(20,20.5,22));e(6,3.4,4,0,11,0,new Ct(.5,.6,.8));for(let s of[-24,24])e(50,1,.2,0,9,s,new Ct(.5,.55,.7));let n=new mr(this.r);this.scene.environment=n.fromScene(t,.012,.1,100).texture,this.scene.environmentIntensity=.62}makeBall(){let t=new $r(.1195,48,32),e=new De({color:"#c2571c",roughness:.62});e.onBeforeCompile=n=>{n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vO;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vO=normalize(position);`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vO;float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`).replace("#include <map_fragment>",`vec3 o=normalize(vO);float s=min(abs(o.y),abs(o.x));float cu=abs(abs(o.z)*1.0-.62-.30*o.y*o.y+.18*o.x*o.x*0.);vec2 q2=vec2(o.x,o.y);float c1=abs(length(vec2(abs(o.x)-1.02,o.y))-.62);s=min(s,c1);float w=.016+fwidth(s);float seam=smoothstep(w+.006,w-.006,s);
   float th=atan(o.z,o.x),ph=asin(o.y);vec2 pu=vec2(th*cos(ph),ph)*62.;pu.x+=mod(floor(pu.y),2.)*.5;float pb=length(fract(pu)-.5);float fd=clamp(1.3-fwidth(pu.y)*1.2,0.,1.);diffuseColor.rgb*=1.-.22*fd*smoothstep(.22,.46,pb);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.011,.010),seam);`)},e.customProgramCacheKey=()=>"ball3";let i=new Xt(t,e);return i.castShadow=!0,i.receiveShadow=!0,i}resize(t,e){this.W=t,this.H=e,this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.cam.updateProjectionMatrix(),this.post.size(t,e,this.q.scale*this.dyn)}buildArena(t,e,i){this.arena?.dispose();let n=this.arena=new Nl(this.scene,t,e);return i&&n.crowd(i.c,i.m,{cols:16,rows:6,n:24,w:1.12,h:2.24}),n}focus(t,e){let i=26/this.q.shadow*4;t=Math.round(t/i)*i,e=Math.round(e/i)*i,[this.key,this.fill,this.back].forEach((n,s)=>{n.target.position.set(t,0,e),n.position.copy(this.dir[s]).multiplyScalar(18).add(n.target.position),n.target.updateMatrixWorld()})}render(t={}){let e=this.cam;e.updateProjectionMatrix(),this.r.shadowMap.autoUpdate=!1,this.gpu.begin(),this.post.render(this.scene,e,this.arena,t),this.gpu.end()}};var Ma=["a","b","x","y","lb","rb","lt","rt","back","start","l3","r3","up","down","left","right"],Ed={a:0,b:1,x:2,y:3,lb:4,rb:5,lt:6,rt:7,back:8,start:9,l3:10,r3:11,up:12,down:13,left:14,right:15,lx:"0",ly:"1",rx:"2",ry:"3"},Y1={a:0,b:1,x:3,y:4,lb:6,rb:7,lt:8,rt:9,back:10,start:11,l3:13,r3:14,hat:9,lx:"0",ly:"1",rx:"2",ry:"5"},Ad={KeyW:"ly-",KeyS:"ly+",KeyA:"lx-",KeyD:"lx+",ArrowUp:"ry-",ArrowDown:"ry+",ArrowLeft:"rx-",ArrowRight:"rx+",ShiftLeft:"rt",ShiftRight:"rt",Space:"x",KeyJ:"a",KeyK:"b",KeyL:"y",KeyU:"x",KeyI:"rb",KeyQ:"lb",KeyE:"lt",Enter:"start",Escape:"start",Backspace:"back",Digit1:"up",Digit2:"down",Digit3:"left",Digit4:"right",KeyF:"x",KeyV:"r3",Tab:"back"},Ve={get(a,t){try{return JSON.parse(localStorage.getItem("hc_"+a))??t}catch{return t}},set(a,t){try{localStorage.setItem("hc_"+a,JSON.stringify(t))}catch{}}};var zh=()=>{let a={lx:0,ly:0,rx:0,ry:0};for(let t of Ma)a[t]=0;return a},Ul=class{constructor(){this.s=zh(),this.down={},this.up={},this.keys=new Set,this.tap=new Set,this.idx=-1,this.kind="key",this.name="",this.rumbleOn=Ve.get("rumble",!0),this.dead=Ve.get("dead",.14),this.maps=Ve.get("maps",{}),this.onpad=()=>{},this.fake=null,this.t=0,this.fired=0,addEventListener("keydown",t=>{t.target&&/INPUT|SELECT/.test(t.target.tagName)||Ad[t.code]&&(t.preventDefault(),t.repeat||(this.keys.add(t.code),this.tap.add(t.code),this.kind="key",t.code=="Escape"&&(this.esc="back"),t.code=="Enter"&&(this.esc="ok")))}),addEventListener("keyup",t=>this.keys.delete(t.code)),addEventListener("blur",()=>{this.keys.clear(),this.tap.clear()}),addEventListener("gamepadconnected",t=>{this.idx=t.gamepad.index,this.kind="pad",this.name=this.nice(t.gamepad.id),this.onpad(!0,this.name,t.gamepad)}),addEventListener("gamepaddisconnected",t=>{t.gamepad.index==this.idx&&(this.idx=-1,this.kind="key",this.onpad(!1,this.name))})}nice(t){return/3537|gamesir/i.test(t)?"GameSir controller":/xbox|xinput|045e/i.test(t)?"XInput controller":t.replace(/\(.*$/,"").trim().slice(0,28)||"Controller"}pads(){if(this.fake)return[this.fake];let t=[];try{t=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[]}catch{}return t}mapFor(t){return this.maps[t.id]||(t.mapping=="standard"?Ed:t.axes.length>=6||/3537|gamesir/i.test(t.id)?Y1:Ed)}val(t,e){if(e==null)return 0;if(typeof e=="number"){let s=t.buttons[e];return s?typeof s=="object"?Math.max(s.value||0,s.pressed?1:0):s:0}if(e[0]=="b")return this.val(t,+e.slice(1));let i=parseInt(e),n=t.axes[i]||0;return e.endsWith("-")?Math.max(0,-n):e.endsWith("+")?Math.max(0,n):e.endsWith("i")?-n:n}read(t){let e=this.mapFor(t),i=zh();for(let n of Ma)i[n]=this.val(t,e[n]);for(let n of["lx","ly","rx","ry"])i[n]=this.val(t,e[n]);if(e.flipX&&(i.lx*=-1),e.hat!==void 0&&t.axes.length>e.hat){let n=t.axes[e.hat];if(n>=-1.01&&n<=1.01){let s=Math.round((n+1)/2*7);(s==7||s==0||s==1)&&(i.up=1),s>=1&&s<=3&&(i.right=1),s>=3&&s<=5&&(i.down=1),s>=5&&s<=7&&(i.left=1)}}for(let[n,s]of[["lx","ly"],["rx","ry"]]){let r=Math.hypot(i[n],i[s]),o=this.dead;if(r<o)i[n]=i[s]=0;else{let c=Math.min(1,(r-o)/(.96-o))/r;i[n]*=c,i[s]*=c}}return i}poll(t=1/60){this.t+=t;let e=this.pads(),i=e.find(r=>r.index==this.idx)||null;for(let r of e)if(r!==i){let o=this.read(r);if(Ma.some(c=>o[c]>.5)||Math.hypot(o.lx,o.ly)>.6){i=r,this.idx=r.index,this.kind!="pad"&&(this.kind="pad"),this.name=this.nice(r.id),this.onpad(!0,this.name,r);break}}let n=i?this.read(i):zh();i&&(Ma.some(r=>n[r]>.4)||Math.hypot(n.lx,n.ly)>.4)&&(this.kind="pad");let s=new Set([...this.keys,...this.tap]);this.tap.clear();for(let r of s){let o=Ad[r];o.endsWith("-")?n[o.slice(0,2)]=-1:o.endsWith("+")?n[o.slice(0,2)]=1:n[o]=1}if(s.size){let r=Math.hypot(n.lx,n.ly);r>1&&(n.lx/=r,n.ly/=r)}for(let r of Ma){let o=this.s[r]>.45,c=n[r]>.45;c&&!o&&(this.down[r]=!0),!c&&o&&(this.up[r]=!0)}this.s=n,this.g=i}hit(t){return this.down[t]?(this.down[t]=!1,!0):!1}rel(t){return this.up[t]?(this.up[t]=!1,!0):!1}held(t){return this.s[t]>.45}flush(){this.down={},this.up={},this.esc=null}rumble(t,e,i){if(!this.rumbleOn||this.kind!="pad"||!this.g)return;let n=this.g.vibrationActuator;try{n&&n.playEffect?n.playEffect("dual-rumble",{duration:i,strongMagnitude:Math.min(1,t),weakMagnitude:Math.min(1,e)}).catch(()=>{}):this.g.hapticActuators&&this.g.hapticActuators[0]&&this.g.hapticActuators[0].pulse(Math.max(t,e),i)}catch{}}capture(t){let e=this.g||this.pads()[0];if(!e)return null;for(let i=0;i<e.buttons.length;i++)if(this.val(e,i)>.6&&(t.b[i]||0)<.4)return"b"+i;for(let i=0;i<e.axes.length;i++){let n=e.axes[i],s=t.a[i]||0;if(Math.abs(s)>1.05){if(Math.abs(n)<=1.01)return"h"+i;continue}if(Math.abs(n-s)>.6)return i+(n>s?"+":"-")}return null}baseline(){let t=this.g||this.pads()[0];return t?{b:t.buttons.map(e=>e.value||0),a:[...t.axes]}:{b:[],a:[]}}saveMap(t,e){this.maps[t]=e,Ve.set("maps",this.maps)}};var Bh={dribble:["bounce1","bounce2","bounce3","bounce4"],bounce:["bounce1","bounce2","bounce3","bounce4"],rim:["rim1","rim2","rim3","rim4"],board:["board1","board2","board3"],swish:["swish1","swish2","swish3"],dunk:["dunk1","dunk2"],squeak:["squeak1","squeak2","squeak4","squeak5","squeak6","squeak7"],catch:["catch1","catch2","catch3"],pass:["catch2"],strip:["block2"],tap:["catch1"],block:["block1","block2"],bump:["bump1","bump2"],land:["land"],jump:["squeak6"],whistle:["whistle"],horn:["horn"],shotclock:["shotclock"]},K1={dribble:.92,bounce:.95,rim:1.12,board:1.15,swish:1.22,dunk:1.4,squeak:.33,catch:.62,pass:.44,strip:.95,tap:.6,block:1.5,bump:.6,land:.36,jump:.2,whistle:.58,horn:.68,shotclock:.6},Z1=["crowd_bed","crowd_hype","cheer_big","cheer_big2","cheer_med","cheer_med2","cheer_med3","ooh","ooh2","aww","boo","chant_d","heat","perfect","ui_move","ui_ok","wipe","music_menu","music_intro","music_hype","music_organ","music_clutch","squeak3",...new Set(Object.values(Bh).flat())],Uh={music_hype:[6.866,27.437],music_clutch:[0,38.4],music_menu:[20,72.174]},Bl=class{constructor(){this.b={},this.vol=Ve.get("vol",{master:.9,music:.55,crowd:.8,sfx:1}),this.ready=!1,this.exc=.2,this.last={},this.cam=[0,3,10],this.right=[1,0,0]}unlock(){if(this.ctx){this.ctx.state=="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t({latencyHint:"interactive"}),i=(l,h)=>{let u=e.createGain();return u.gain.value=l,u.connect(h),u},n=e.createDynamicsCompressor();n.threshold.value=-8,n.knee.value=8,n.ratio.value=9,n.attack.value=.003,n.release.value=.18,n.connect(i(.8,e.destination)),this.master=i(this.vol.master,n),this.sfx=i(this.vol.sfx,this.master),this.crowd=i(this.vol.crowd,this.master),this.music=i(this.vol.music,this.master),this.duckM=i(1,this.music);let s=e.sampleRate*2.1|0,r=e.createBuffer(2,s,e.sampleRate);for(let l=0;l<2;l++){let h=r.getChannelData(l),u=0;for(let f=0;f<s;f++){let d=f/e.sampleRate,p=(Math.random()*2-1)*Math.exp(-d*3.1)*(d<.018?.25:1);u+=(p-u)*(.55-.38*Math.min(1,d)),h[f]=u}}let o=e.createConvolver();o.buffer=r;let c=e.createGain();c.gain.value=.55,o.connect(c),c.connect(this.sfx),this.rev=o,this.loadAll()}async loadAll(){let t=this.ctx,e=async n=>{try{this.b[n]=await t.decodeAudioData(await Sr(`assets/audio/${n}.mp3`))}catch(s){console.warn("audio",n,s.message)}},i=["ui_move","ui_ok","music_menu"];await Promise.all(i.map(e)),this.want&&this.playMusic(...this.want),await Promise.all(Z1.filter(n=>!i.includes(n)).map(e)),this.ready=!0,this.bedOn&&this.startBeds()}setVol(t,e){this.vol[t]=e,Ve.set("vol",this.vol),this.ctx&&this[t]&&this[t].gain.setTargetAtTime(e,this.ctx.currentTime,.05)}play(t,{v:e=1,rate:i=1,pan:n=0,rev:s=0,to:r,at:o=0,off:c=0,dur:l}={}){let h=this.ctx,u=this.b[t];if(!h||!u)return null;let f=h.createBufferSource();f.buffer=u,f.playbackRate.value=i;let d=h.createGain();d.gain.value=e,f.connect(d);let p=d;if(n){let x=h.createStereoPanner();x.pan.value=Y(n,-1,1),d.connect(x),p=x}if(p.connect(r||this.sfx),s){let x=h.createGain();x.gain.value=s,p.connect(x),x.connect(this.rev)}return f.start(h.currentTime+o,c,l),{s:f,g:d}}ui(t){this.play(t=="ok"?"ui_ok":"ui_move",{v:t=="ok"?.55:.5})}at(t){let e=t[0]-this.cam[0],i=t[1]-this.cam[1],n=t[2]-this.cam[2],s=Math.hypot(e,i,n)||1,r=(e*this.right[0]+n*this.right[2])/s;return{g:Y(1.25/(1+s*.055),.25,1.1),pan:Y(r*.8,-.8,.8),d:s}}fx(t,e,i=1,n){if(!this.ctx||!Bh[t])return;let s=this.ctx.currentTime,r={squeak:.1,bump:.16,land:.06,rim:.05,bounce:.04}[t]||.02;if(s-(this.last[t]||-9)<r)return;this.last[t]=s;let o=this.at(e),c=K1[t]*i*o.g*Rt(.9,1.08),l=t=="horn"||t=="shotclock"||t=="whistle";this.play(Hi(Bh[t]),{v:c,rate:l?1:Rt(.94,1.07),pan:l?0:o.pan,rev:l?.35:t=="rim"||t=="dunk"?.42:t=="squeak"?.2:.26}),t=="swish"&&n&&n.clean}startBeds(){if(this.bedOn=!0,!this.ready||this.beds)return;let t=this.ctx,e=(n,s)=>{let r=this.b[n];if(!r)return null;let o=t.createGain();o.gain.value=s,o.connect(this.crowd);let c=r.duration-.12,l=1.4,h=u=>{if(!this.beds)return;let f=t.createBufferSource(),d=t.createGain();f.buffer=r,f.connect(d),d.connect(o),d.gain.setValueAtTime(0,u),d.gain.linearRampToValueAtTime(1,u+l),d.gain.setValueAtTime(1,u+c-l),d.gain.linearRampToValueAtTime(0,u+c),f.start(u),f.stop(u+c);let p=setTimeout(()=>h(u+c-l),Math.max(50,(u+c-l-t.currentTime-1)*1e3));this.beds.h.push(p),this.beds.src.push(f),this.beds.src.length>12&&this.beds.src.shift()};return{g:o,voice:h}};this.beds={h:[],src:[]},this.bed=e("crowd_bed",.9),this.hype=e("crowd_hype",0);let i=t.currentTime+.05;this.bed&&this.bed.voice(i),this.hype&&this.hype.voice(i+.3)}stopBeds(){if(this.bedOn=!1,!!this.beds){for(let t of this.beds.h)clearTimeout(t);for(let t of this.beds.src)try{t.stop()}catch{}this.beds=null,this.bed=this.hype=null}}update(t,e,i){if(e&&(this.cam=e,this.right=i),!this.ctx||!this.bed||!this.hype)return;let n=this.ctx.currentTime;this.bed.g.gain.setTargetAtTime(1+.35*t,n,.4),this.hype.g.gain.setTargetAtTime(Math.pow($t((t-.22)/.75),1.5)*.78,n,t>this.exc?.1:.9),this.exc=t}crowdHit(t,e=1){let i={big:["cheer_big","cheer_big2"],med:["cheer_med","cheer_med2","cheer_med3"],ooh:["ooh","ooh2"],aww:["aww"],boo:["boo"]}[t],n=Hi(i);i.length>1&&n===this.lastC&&(n=i[(i.indexOf(n)+1)%i.length]),this.lastC=n;let s={big:1.12,med:.66,ooh:.84,aww:.7,boo:.62}[t]*e;return this.play(n,{v:s,rate:Rt(.96,1.04),to:this.crowd})}chant(t){if(t&&!this.ch){let e=this.play("chant_d",{v:0,to:this.crowd});e&&(e.g.gain.setTargetAtTime(.62,this.ctx.currentTime,.6),this.ch=e,e.s.onended=()=>{this.ch=null})}else if(!t&&this.ch){this.ch.g.gain.setTargetAtTime(0,this.ctx.currentTime,.25);let e=this.ch;this.ch=null,setTimeout(()=>{try{e.s.stop()}catch{}},900)}}playMusic(t,{loop:e=!0,v:i=1,fade:n=.6,off:s=0}={}){if(this.want=t?[t,{loop:e,v:i,fade:n,off:s}]:null,!this.ctx||this.mu&&this.mu.f==t||(this.stopMusic(n,!0),!t||!this.b[t]))return;let r=this.ctx,o=r.createBufferSource(),c=r.createGain();o.buffer=this.b[t],o.loop=e,e&&Uh[t]&&(o.loopStart=Uh[t][0],o.loopEnd=Uh[t][1]),c.gain.setValueAtTime(0,r.currentTime),c.gain.linearRampToValueAtTime(i,r.currentTime+n),o.connect(c),c.connect(this.duckM),o.start(0,s),this.mu={f:t,s:o,g:c}}stopMusic(t=.8,e){if(e||(this.want=null),!this.mu)return;let i=this.mu,n=this.ctx.currentTime;this.mu=null,i.g.gain.cancelScheduledValues(n),i.g.gain.setTargetAtTime(0,n,t/3);try{i.s.stop(n+t+.3)}catch{}}};var _n=a=>{let t=document.createElement("div");return t.innerHTML=a.trim(),t.firstChild};var Sa=a=>{let t=parseInt(a.c[1].slice(1),16);return((t>>16)*.3+(t>>8&255)*.59+(t&255)*.11)/255>.42?a.c[1]:"#ffffff"};function Tr(a,t=128,e,i){let n=document.createElement("canvas");return n.width=n.height=t,Wn(n.getContext("2d"),a,t/2,t/2,t*.44,e||Sa(a),i||a.c[2]),n}var kh=a=>a>=60?`${Math.floor(a/60)}:${String(Math.floor(a%60)).padStart(2,"0")}`:a.toFixed(1),Us=a=>a<=4?["1ST","2ND","3RD","4TH"][a-1]:a==5?"OT":a-4+"OT",Rd={a:["A","#1f9d55"],b:["B","#d23b2b"],x:["X","#2268c9"],y:["Y","#d99a06"]},kl=class{constructor(t,e){this.root=document.getElementById("hud"),this.root.innerHTML="",this.root.hidden=!1,this.teams=t,this.opt=e,this.ov=document.getElementById("ov"),this.g=this.ov.getContext("2d"),this.v=new O;let i=t,n=(o,c)=>`<div class="tm ${c}" style="--c:${o.c[0]};--i:${Sa(o)}"><span class="mk"></span><span class="ab">${o.id}</span><span class="sc">0</span><span class="tos"></span><span class="pos">BONUS</span></div>`;this.bug=_n(`<div class="bug">${n(i[1],"l")}<div class="ck"><span class="q">1ST</span><span class="t">0:00</span><span class="s">24</span></div>${n(i[0],"r")}</div>`),this.root.append(this.bug);let s=this.bug.querySelectorAll(".tm");this.tm=[s[1],s[0]],this.tm.forEach((o,c)=>o.querySelector(".mk").replaceWith(Tr(i[c]))),this.q=this.bug.querySelector(".q"),this.t=this.bug.querySelector(".t"),this.s=this.bug.querySelector(".s");let r=o=>_n(`<div class="pc ${o}"><div class="n"></div><div class="ht"><i></i></div><div class="d"><div class="nm"></div><div class="st"></div><div class="en"><i></i></div></div></div>`);this.pc=[r("me"),r("opp")],this.root.append(...this.pc),this.strip=_n('<div class="strip"></div>'),this.rel=_n('<div class="rel"><b></b><span></span></div>'),this.call=_n('<div class="call"><b></b><br><span></span></div>'),this.rp=_n('<div class="rp" hidden><i></i>REPLAY</div>'),this.skip=_n('<div class="skip" hidden></div>'),this.l3=_n('<div class="l3"><div class="m"></div><div class="x"></div></div>'),this.five=_n('<div class="five"></div>'),this.fps=_n('<div class="fps" hidden></div>'),this.tipE=_n('<div class="tip"></div>'),this.root.append(this.tipE,this.strip,this.rel,this.call,this.rp,this.skip,this.l3,this.five,this.fps),this.cache={},this.meter=null,this.show(!0)}show(t){if(this.on=t,this.bug.classList.toggle("off",!t),!t)for(let e of[this.strip,this.call,this.tipE])e.classList.remove("on");for(let e of this.pc)e.hidden=!t||this.opt.min}set(t,e,i){this.cache[t]!==i&&(this.cache[t]=i,e.textContent=i)}toast(t,e=2600){this.strip.innerHTML=t,this.strip.classList.add("on"),clearTimeout(this.st),this.st=setTimeout(()=>this.strip.classList.remove("on"),e)}tip(t,e=4600){this.tipE.innerHTML=t,this.tipE.classList.add("on"),clearTimeout(this.tt),this.tt=setTimeout(()=>this.tipE.classList.remove("on"),e)}big(t,e=""){let i=this.call;i.children[0].textContent=t,i.children[2].textContent=e,i.children[2].style.display=e?"":"none",i.classList.remove("on"),i.offsetWidth,i.classList.add("on")}release(t){let e={PERFECT:"#12a150","SLIGHTLY EARLY":"#b77906","SLIGHTLY LATE":"#b77906"}[t.grade]||"#c0321b";this.rel.style.setProperty("--g",e),this.rel.children[0].textContent=t.grade||"",this.rel.children[1].textContent=t.ft?"":t.c<.08?"Wide open":t.c<.3?`Open \xB7 ${Math.round(t.c*100)}% contested`:`${Math.round(t.c*100)}% contested`,this.rel.children[1].hidden=!!t.ft,this.rel.classList.add("on"),clearTimeout(this.rt),this.rt=setTimeout(()=>this.rel.classList.remove("on"),1500)}lower(t,e,i){this.l3.style.setProperty("--c",t.c[0]);let n=this.l3.children[0];n.innerHTML="",n.append(Tr(t,256)),this.l3.children[1].innerHTML=`<em>${e}</em><b>${t.full.toUpperCase()}</b><span>${i}</span>`,this.l3.classList.add("on")}lineup(t,e){this.five.innerHTML=`<table>${e.map(i=>`<tr><td>${i.num}</td><td>${i.name}</td><td>${i.pos}</td></tr>`).join("")}</table>`,this.five.classList.add("on")}lowerOff(){this.l3.classList.remove("on"),this.five.classList.remove("on")}score(t,e){let i=this.tm[t].querySelector(".sc");i.textContent!=e&&(i.textContent=e,this.tm[t].classList.remove("pop"),i.offsetWidth,this.tm[t].classList.add("pop"))}card(t,e,i){let n=this.pc[t];if(!e){n.hidden=!0;return}n.hidden=!this.on||this.opt.min;let s="c"+t;this.cache[s]!==e&&(this.cache[s]=e,n.style.setProperty("--c",i.c[0]),n.style.setProperty("--i",Sa(i)),n.children[0].textContent=e.p.num,n.querySelector(".nm").innerHTML=`${e.p.last}<small>${e.p.pos} \xB7 ${e.p.ovr}</small>`);let r=e.st,o=`${r.pts}|${r.reb}|${r.ast}|${r.fgm}|${r.fga}`;(this.cache[s+"s"]!==o||this.cache[s+"h"]!==e)&&(this.cache[s+"s"]=o,this.cache[s+"h"]=e,n.querySelector(".st").innerHTML=`<b>${r.pts}</b> pts  <b>${r.reb}</b> reb  <b>${r.ast}</b> ast  <b>${r.fgm}/${r.fga}</b> fg`);let c=n.querySelector(".en i");c.style.width=(e.sta*100).toFixed(0)+"%",c.style.background=e.sta<.3?"#ff4a1c":e.sta<.55?"#ffb11b":"#12b76a",n.querySelector(".ht i").style.height=(e.onfire?100:e.heat*.92).toFixed(0)+"%",n.classList.toggle("fire",!!e.onfire)}update(t,e,i){this.score(0,t.score[0]),this.score(1,t.score[1]),this.set("q",this.q,Us(t.q)),this.set("t",this.t,kh(t.clock));let n=t.phase=="ft"||t.sc>t.clock&&t.clock<24?"":Math.ceil(t.sc);this.set("s",this.s,n===""?"\u2013":n),this.s.classList.toggle("lo",t.sc<=5&&n!=="");for(let s of[0,1]){this.tm[s].classList.toggle("has",t.poss==s&&t.phase!="tip"),this.tm[s].classList.toggle("bon",t.fouls[1-s]>=5);let r="to"+s;this.cache[r]!==t.to[s]&&(this.cache[r]=t.to[s],this.tm[s].querySelector(".tos").innerHTML=[0,1,2,3].map(o=>`<i class="${o<t.to[s]?"":"u"}"></i>`).join(""))}this.card(0,e,e&&t.teams[e.team]),this.card(1,i,i&&t.teams[i.team])}size(t,e){this.ov.width=t,this.ov.height=e,this.W=t,this.H=e,this.k=e/1080}proj(t,e,i,n){let s=this.v.set(e,i,n).project(t);return[(s.x*.5+.5)*this.W,(.5-s.y*.5)*this.H,s.z<1]}clear(){this.g.clearRect(0,0,this.W,this.H)}pill(t,e,i,n={}){let s=this.g,r=this.k,o=(n.fs||21)*r;s.font=`700 ${o}px "Barlow Condensed"`;let c=s.measureText(i).width+14*r,l=o*1.25;return s.fillStyle=n.bg||"#f6f0e4",s.fillRect(t-c/2,e-l/2,c,l),s.fillStyle=n.c||"#16130f",s.textAlign="center",s.textBaseline="middle",s.fillText(i,t,e+o*.04),c}world(t,e,i,n,s){let r=this.g,o=this.k;if(this.clear(),!!this.on){if(i){let c=i.cur,l=["live","inb","tip","ft"].includes(t.phase);if(l&&c){let h=c.body,[u,f,d]=this.proj(e,h.x,h.y+c.sc*2+.16,h.z);if(d&&!(t.phase=="ft"&&c===t.ft.h)&&!(c.act&&c.act.type=="shot")){let p=Y(u,60*o,this.W-60*o),x=Y(f,40*o,this.H-60*o);p!=u||x!=f?(r.save(),r.translate(p,x),r.rotate(Math.atan2(f-x,u-p)),r.fillStyle="#ff4a1c",r.beginPath(),r.moveTo(26*o,0),r.lineTo(-8*o,-17*o),r.lineTo(-8*o,17*o),r.fill(),r.restore()):(r.fillStyle=c.onfire?"#ff4a1c":"#f6f0e4",r.beginPath(),r.moveTo(u-10*o,f-13*o),r.lineTo(u+10*o,f-13*o),r.lineTo(u,f),r.fill())}}if(l&&i.icons&&c.hasBall)for(let[h,u]of Object.entries(i.mates())){let[f,d,p]=this.proj(e,u.x,u.y+u.sc*2+.32,u.z);if(!p)continue;let x=Y(f,30*o,this.W-30*o),g=Y(d,30*o,this.H-90*o),m=t.passLine(c,u);r.fillStyle=Rd[h][1],r.beginPath(),r.arc(x,g,19*o,0,fe),r.fill(),r.lineWidth=5*o,r.strokeStyle="rgba(22,19,15,.45)",r.beginPath(),r.arc(x,g,24*o,0,fe),r.stroke(),r.strokeStyle=m>.7?"#38d37f":m>.4?"#ffb11b":"#ff4a1c",r.beginPath(),r.arc(x,g,24*o,-Pt/2,-Pt/2+fe*Math.max(.08,m)),r.stroke(),r.fillStyle="#fff",r.font=`700 ${25*o}px "Barlow Condensed"`,r.textAlign="center",r.textBaseline="middle",r.fillText(Rd[h][0],x,g+1*o)}else if(t.phase=="live"&&c.hasBall&&!c.act&&s){let[h,u]=i.world(s.s.lx,s.s.ly),f=i.pickDir(h,u);if(f){let[d,p,x]=this.proj(e,f.x,.02,f.z);x&&(r.strokeStyle="rgba(246,240,228,.9)",r.lineWidth=3*o,r.beginPath(),r.ellipse(d,p,26*o,9*o,0,0,fe),r.stroke())}}this.drawMeter(t,e,i,n)}for(let c of t.all)if(c.onfire&&(!i||c!==i.cur)){let[l,h,u]=this.proj(e,c.x,c.y+c.sc*2+.2,c.z);u&&this.pill(l,h,c.p.last.toUpperCase(),{bg:"#ff4a1c",c:"#fff",fs:17})}}}drawMeter(t,e,i,n){let s=i.cur,r=s.act,o=this.g,c=this.k;if(this.opt.meter===!1)return;if(r&&r.type=="shot"&&r.human){(!this.meter||this.meter.A!==r)&&(this.meter={A:r,hold:0});let L=this.meter,C=r.ft?"ft":r.three?"three":"mid";r.done?L.fin||(L.fin=!0,L.e=s.relErr,L.ok=L.w>.004&&Math.abs(s.relErr)<=L.w):(L.e=r.t-r.tR,L.w=t.greenWin(s,C,r.ft?0:t.contest(s).c))}let l=this.meter;if(!l)return;if((l.fin||!(r&&r===l.A))&&(l.hold+=n,l.hold>.75)){this.meter=null;return}let h=l.A.tR,u=s.body,[f,d,p]=this.proj(e,u.x,u.y+s.sc*1.12,u.z);if(!p)return;let[,x]=this.proj(e,u.x,u.y+s.sc*2,u.z),g=Y((d-x)*1.65,95*c,230*c),m=f+g*.52+16*c,y=d+g*.3,_=l.hold>.45?1-(l.hold-.45)/.3:1,S=Math.max(9*c,g*.082),w=.46,b=w+.16,v=L=>y-g*$t((L+w)/b);o.save(),o.globalAlpha=_,o.fillStyle="rgba(22,19,15,.78)",this.rr(m-S/2-4*c,y-g-4*c,S+8*c,g+8*c,4*c);let M=v(-l.w),E=v(l.w),A=l.e,P=v(Math.max(-w,A));o.fillStyle=l.fin?l.ok?"#19c06a":Math.abs(A)<l.w*2.1?"#ffb11b":"#ff4a1c":"#f6f0e4",o.fillRect(m-S/2,P,S,y-P),l.w>.004&&(o.fillStyle=l.fin&&l.ok?"#c9ffdf":"#19c06a",o.fillRect(m-S/2-4*c,E,S+8*c,Math.max(3*c,M-E))),l.fin&&(o.fillStyle="#16130f",o.fillRect(m-S/2-6*c,P-1.5*c,S+12*c,3*c)),o.restore()}rr(t,e,i,n,s){let r=this.g;r.beginPath(),r.roundRect(t,e,i,n,s),r.fill()}destroy(){this.root.innerHTML="",this.root.hidden=!0,this.clear()}};var wa=["Quarter-final","Semi-final","UBL Final"],Ol=()=>({a:null,b:null,sa:0,sb:0,w:null});function Oh(a){let t=Fe.map((i,n)=>n).sort((i,n)=>_r(Fe[n])-_r(Fe[i])||i-n),e=(i,n)=>({...Ol(),a:t[i],b:t[n]});return{v:1,you:a,seeds:t,r:0,g:[[e(0,7),e(3,4),e(1,6),e(2,5)],[Ol(),Ol()],[Ol()]],out:!1,champ:null,tries:0,wins:0}}var Bs=(a,t)=>a.seeds.indexOf(t)+1,Hl=a=>a.g[a.r].find(t=>t.a===a.you||t.b===a.you),Gl=a=>{let t=Hl(a);return t.a===a.you?t.b:t.a},Hh=a=>Bs(a,a.you)<Bs(a,Gl(a)),Vl=a=>a.r>0||a.tries>0;function J1(a,t,e){let i=c=>_r(Fe[c]),n=e*4*3.1,s=Math.sqrt(e/12),r=(i(t.a)-i(t.b))*1.6*s+(Bs(a,t.a)<Bs(a,t.b)?2.5:-2.5)*s+te()*11*s;r=Math.round(r)||(Math.random()<.5?1:-1);let o=Math.max(Math.abs(r)+4,Math.round(n*2+te()*n*.12));t.sa=Math.round((o+r)/2),t.sb=t.sa-r,t.w=r>0?t.a:t.b}function Cd(a,t,e,i,n){let s=Hl(a),r=s.a===a.you;if(!t)return a.out=!0,a.tries++,a.last=[e,i],a;s.sa=r?e:i,s.sb=r?i:e,s.w=a.you,a.wins++,a.out=!1;for(let c of a.g[a.r])c.w===null&&J1(a,c,n);if(a.r==2)return a.champ=a.you,a;let o=a.g[a.r+1];return a.g[a.r].forEach((c,l)=>{o[l>>1][l%2?"b":"a"]=c.w}),a.r++,a}var ii=a=>{let t=document.createElement("div");return t.innerHTML=a.trim(),t.firstChild},Li=(a,t)=>`<span><i class="k ${a.length==1?a.toLowerCase():""}" style="font-style:normal">${a}</i>${t}</span>`,Wl=[2,3,4,5,6,8,10,12],Pd=["rookie","pro","allstar","legend"],j1={rookie:"Rookie",pro:"Pro",allstar:"All-Star",legend:"Legend"},ql=class{constructor(t){this.app=t,this.r=document.getElementById("ui"),this.stack=[],this.rep=0}get open(){return this.stack.length>0}get top(){return this.stack[this.stack.length-1]}push(t){for(let e of this.stack)e.el.hidden=!0;this.r.append(t.el),this.stack.push(t),document.body.classList.remove("play"),this.app.input.flush(),t.paint&&t.paint()}pop(){let t=this.stack.pop();t&&(t.el.remove(),t.off&&t.off()),this.top?(this.top.el.hidden=!1,this.top.paint&&this.top.paint()):document.body.classList.toggle("play",!!this.app.play),this.app.input.flush()}close(){for(;this.stack.length;)this.stack.pop().el.remove();document.body.classList.toggle("play",!!this.app.play),this.app.input.flush()}tick(t){let e=this.app.input,i=e.s,n=this.top;if(!n)return;if(n.raw){n.raw(t);return}if(e.esc){let u=e.esc;e.esc=null,e.hit("start"),this.act(u);return}let s=null,r=i.up>.5||i.ly<-.55||i.ry<-.55,o=i.down>.5||i.ly>.55||i.ry>.55,c=i.left>.5||i.lx<-.55||i.rx<-.55,l=i.right>.5||i.lx>.55||i.rx>.55;s=r?"up":o?"down":c?"left":l?"right":null,s?this.ld!=s?(this.ld=s,this.rep=.34,this.act(s)):(this.rep-=t)<=0&&(this.rep=.085,this.act(s)):this.ld=null;for(let[u,f]of[["a","ok"],["b","back"],["x","x"],["y","y"],["lb","lb"],["rb","rb"],["start","start"],["back","back"]])if(e.hit(u)){this.act(f);break}for(let u of["up","down","left","right","lt","rt","l3","r3"])e.hit(u);let h=document.querySelectorAll(".pad");for(let u of h){let f=e.kind=="pad"&&e.g;u.classList.toggle("ok",!!f);let d=f?`${e.name} ready`:u.closest(".home")?"Keyboard. Press any button on your controller to connect it":"Keyboard";u.dataset.t!=d&&(u.dataset.t=d,u.lastChild.textContent=d)}}act(t){let e=this.top;if(!e)return;let i=this.app.audio;i.unlock(),e.on(t)!==!1&&i.ui(t=="ok"||t=="start"?"ok":"move")}list(t,e,i){return t.innerHTML="",e.forEach((n,s)=>{let r=ii(`<button class="mi ${s==i?"on":""}">${n}</button>`);t.append(r)}),[...t.children]}bindList(t,e,i){e.forEach((n,s)=>{n.onmouseenter=()=>{t.i!=s&&(t.i=s,t.paint(!0))},n.onclick=()=>{t.i=s,this.app.audio.unlock(),this.app.audio.ui("ok"),i(s)}})}note(t){let e=this.nt;e||(e=this.nt=ii('<div class="note"></div>'),document.body.append(e)),e.textContent=t,e.classList.add("on"),clearTimeout(this.ntt),this.ntt=setTimeout(()=>e.classList.remove("on"),2800)}pad(){return'<div class="pad"><i></i><em style="font-style:normal"></em></div>'}home(){let t=this.app,e={i:0,el:ii(`<div class="scr home"><div class="logo"><b>HEAT</b>CHECK</div><p class="tag">Five-on-five basketball in the United Ball League. Eight franchises, eighty players, one hot hand.</p><div class="mn"></div><div class="hint">${Li("A","Select")}<span class="fs"></span></div>${this.pad()}</div>`)},i=e.el.querySelector(".fs");i.onclick=()=>t.full();let n=[["Play now",()=>this.teams()],["Playoffs",()=>this.playoffs()],["Shootaround",()=>t.start({practice:!0})],["Watch a game",()=>this.teams(!0)],["Controls",()=>this.controls()],["Settings",()=>this.settings()],["Credits",()=>this.credits()]],s=e.el.querySelector(".mn"),r=o=>n[o][1]();e.paint=o=>{if(i.innerHTML=Li("Y",t.isFull?"Leave full screen":"Full screen"),o&&e.n){e.n.forEach((c,l)=>c.classList.toggle("on",l==e.i));return}e.n=this.list(s,n.map(c=>c[0]),e.i),this.bindList(e,e.n,r)},e.on=o=>{if(o=="up")e.i=(e.i+n.length-1)%n.length;else if(o=="down")e.i=(e.i+1)%n.length;else if(o=="ok"||o=="start"){r(e.i);return}else if(o=="y"){t.full();return}else return!1;e.paint(!0)},this.push(e)}teams(t){let e=this.app,i=e.cfg,n={f:0,el:ii(`<div class="scr"><div class="vs"><div class="side l"></div><div class="side r"></div></div><div class="opt"></div><div class="hint">${Li("A",t?"Watch":"Tip off")}${Li("B","Back")}<span><i class="k" style="font-style:normal">LB</i><i class="k" style="font-style:normal">RB</i>Side</span>${Li("Y","Swap home court")}</div>${this.pad()}</div>`)},s=n.el.querySelectorAll(".side"),r=n.el.querySelector(".opt"),o=(u,f)=>{let d=Fe[i[f]],p=d.players.slice(0,5).sort((g,m)=>m.ovr-g.ovr).slice(0,3),x=i.court=="you"==(f=="you");u.style.setProperty("--c",d.c[0]),u.style.setProperty("--i",Sa(d)),u.classList.toggle("act",n.f==(f=="you"?0:1)),u.innerHTML=`<div class="who">${t?f=="you"?"Team one":"Team two":f=="you"?"You":"Computer"} \xB7 ${x?"home":"away"}</div><div class="city">${d.city}</div><div class="tn">${d.name}</div><div class="rt"><div><b>${_r(d)}</b>overall</div><div><b>${od(d)}</b>offense</div><div><b>${ld(d)}</b>defense</div></div><div class="stars">${p.map(g=>`<div><b>${g.ovr}</b>${g.name}, ${g.pos}</div>`).join("")}</div>`,u.insertBefore(Tr(d,300),u.children[1]),u.onclick=()=>{n.f=f=="you"?0:1,l(1)}},c=[["Difficulty",()=>j1[i.diff],u=>i.diff=Pd[(Pd.indexOf(i.diff)+u+4)%4]],["Quarters",()=>i.qmin+" min",u=>i.qmin=Wl[(Wl.indexOf(i.qmin)+u+Wl.length)%Wl.length]],["Home court",()=>Fe[i.court=="you"?i.you:i.cpu].arena,()=>i.court=i.court=="you"?"cpu":"you"]],l=u=>{let f=n.f==0?"you":"cpu",d=n.f==0?"cpu":"you";do i[f]=(i[f]+u+8)%8;while(i[f]==i[d]);n.paint(),e.menuTeams()};n.row=0,n.paint=()=>{o(s[0],"you"),o(s[1],"cpu"),r.innerHTML="",c.forEach((u,f)=>{let d=ii(`<div class="${n.row==1&&n.oi==f?"on":""}">${u[0]}<b>${u[1]()}</b></div>`);d.onclick=()=>{u[2](1),n.paint(),e.menuTeams()},r.append(d)})},n.oi=0;let h=()=>{e.save(),e.start({watch:t})};n.on=u=>{if(u=="ok"||u=="start"){h();return}if(u=="back"){this.pop();return}if(u=="y"){c[2][2](),n.paint(),e.menuTeams();return}if(u=="lb"||u=="rb"){n.f=u=="lb"?0:1,n.row=0,n.paint();return}if(u=="down")n.row=1;else if(u=="up")n.row=0;else if(u=="left"||u=="right"){let f=u=="left"?-1:1;if(n.row==0){l(f);return}if(n.adj,n.hold)c[n.oi][2](f);else{let d=n.oi+f;d>=0&&d<3&&(n.oi=d)}}else if(u=="x")if(n.row==1)c[n.oi][2](1),e.menuTeams();else return!1;else return!1;n.paint()},n.el.querySelector(".hint").insertAdjacentHTML("beforeend",Li("X","Change option")),this.push(n),e.menuTeams()}playoffs(){let t=this.app,e=t.po;(!e||e.v!==1)&&(e=t.po=Oh(t.cfg.you));let i={el:ii(`<div class="scr po"><div class="sheet"><h2>Playoffs</h2><p class="sub"></p><div class="br"></div></div><div class="hint"></div>${this.pad()}</div>`)},n=(l,h=64)=>Tr(Fe[l],h,Fe[l].c[0],Fe[l].c[1]),s=(l,h,u)=>{let f=ii(`<div class="${l===e.you?"me":""} ${u.w!==null&&u.w!==l?"lo":""}"><i></i><b>${l===null?"":Fe[l].name}</b><small>${l===null||u.w!==null?"":Bs(e,l)}</small><em>${u.w!==null?h:""}</em></div>`);return l!==null&&f.querySelector("i").append(n(l)),f},r=(l,h)=>{let u=ii(`<div class="mt ${h?"cur":""}"></div>`);return u.append(s(l.a,l.sa,l),s(l.b,l.sb,l)),u};i.paint=()=>{let l=i.el.querySelector(".br"),h=Fe[e.you],u=e.champ===null?Fe[Gl(e)]:null,f=!Vl(e);l.innerHTML="";for(let p=0;p<3;p++){let x=ii(`<div class="col"><h4>${wa[p]}</h4><div class="ms"></div></div>`),g=x.querySelector(".ms");for(let m=0;m<e.g[p].length;m+=2){let y=ii(`<div class="pr${p==2?" one":""}"></div>`);for(let _ of e.g[p].slice(m,m+2))y.append(r(_,e.champ===null&&p==e.r&&_===Hl(e)));g.append(y)}l.append(x)}let d=ii(`<div class="col ch"><h4>Champions</h4><div class="cup ${e.champ!==null?"won":""}"><svg viewBox="0 0 80 130"><path d="M30 122h20l6 6H24z"/><path d="M34 62h12l5 58H29z"/><path d="M22 60c6 8 30 8 36 0l-5 9H27z"/><circle cx="40" cy="32" r="27"/><path class="sm" d="M13 32h54M40 5v54M20 14c10 9 10 27 0 36M60 14c-10 9-10 27 0 36"/></svg><b></b></div></div>`);d.querySelector("b").textContent=e.champ!==null?Fe[e.champ].full:"",l.append(d),i.el.querySelector(".sub").innerHTML=e.champ!==null?`<b>${h.full}</b> are the UBL champions${e.tries?`, after ${e.tries} ${e.tries==1?"setback":"setbacks"}`:" without losing a game"}.`:e.out?`Knocked out ${e.last[0]}\u2013${e.last[1]} by the ${u.name}. Take another shot at it.`:f?`Playing as <b>${h.full}</b>, seed ${Bs(e,e.you)} of 8. Win three games to take the title.`:`<b>${h.full}</b> ${Hh(e)?"host":"visit"} the ${u.full} next.`,i.el.querySelector(".hint").innerHTML=Li("A",e.champ!==null?"New run":e.out?"Try again":"Play the "+wa[e.r].replace("Q","q").replace("S","s").replace("UBL F","f"))+Li("B","Back")+(f&&e.champ===null?'<span><i class="k" style="font-style:normal">\u25C4</i><i class="k" style="font-style:normal">\u25BA</i>Change team</span>':e.champ===null?Li("Y","Start over"):""),t.savePo()};let o=()=>{e.champ===null&&(t.cfg.you=e.you,t.cfg.cpu=Gl(e),t.cfg.court=Hh(e)?"you":"cpu"),t.menuTeams()},c=l=>{e=t.po=Oh(l),o(),i.paint()};i.on=l=>{if(l=="back"){this.pop();return}if(l=="ok"||l=="start"){if(e.champ!==null){c(e.you);return}e.out=!1,o(),t.save(),t.savePo(),t.start({po:!0});return}if((l=="left"||l=="right")&&!Vl(e)&&e.champ===null){c((e.you+(l=="left"?7:1))%8);return}if(l=="y"&&Vl(e)&&e.champ===null){c(e.you);return}return!1},i.el.querySelector(".br").onclick=()=>i.on("ok"),this.push(i),o()}settings(){let t=this.app,e=t.set,i=t.audio,n=(f,d,p)=>({n:d,d:p,v:()=>Math.round(i.vol[f]*100)+"%",c:x=>i.setVol(f,Math.max(0,Math.min(1,+(i.vol[f]+x*.1).toFixed(2))))}),s=["low","medium","high","ultra"],r=(f,d,p)=>x=>f[d]=p[(p.indexOf(f[d])+x+p.length)%p.length],o=(f,d,p)=>({n:d,d:p,v:()=>e[f]?"On":"Off",c:()=>e[f]=!e[f]}),c=[{n:"Full screen",d:"Fills the monitor like a console. Y on the title screen and F11 do the same.",v:()=>t.isFull?"On":"Off",c:()=>t.full()},{n:"Graphics",d:"High suits most gaming PCs. Drop to Medium or Low if the picture stutters.",v:()=>e.q[0].toUpperCase()+e.q.slice(1),c:f=>{r(e,"q",s)(f),t.stage.setQuality(e.q),t.resize()}},{n:"Camera",d:"Courtside sits behind the offense. Broadcast is the classic sideline view. D-pad up switches in game.",v:()=>["Courtside","Broadcast","Low angle","Sky"][e.cam],c:f=>{e.cam=(e.cam+f+4)%4,t.play&&(t.play.dir.mode=e.cam)}},o("meter","Shot meter","Hide it once you know every release by feel."),o("assist","Defensive assist","Left trigger helps you stay in front of the ball."),{n:"Coaching tips",d:"Short reminders of what each button does. Switch off and on to see them again.",v:()=>e.tips?"On":"Off",c:()=>{e.tips=!e.tips,e.tips&&Ve.set("tips",[])}},o("replay","Instant replays","Slow-motion replays and close-ups after big plays. A skips them."),o("foulsOn","Fouls","Shooting fouls, reach-ins, charges and free throws."),o("fatigue","Fatigue and substitutions","Tired legs shoot short. The bench comes in at whistles."),{n:"Vibration",d:"Rumble for dunks, blocks, bumps and perfect releases.",v:()=>t.input.rumbleOn?"On":"Off",c:()=>{t.input.rumbleOn=!t.input.rumbleOn,Ve.set("rumble",t.input.rumbleOn),t.input.rumble(.8,.6,250)}},{n:"Stick dead zone",d:"Raise it if a player drifts when you let go of the stick.",v:()=>Math.round(t.input.dead*100)+"%",c:f=>{t.input.dead=Math.max(.04,Math.min(.4,+(t.input.dead+f*.02).toFixed(2))),Ve.set("dead",t.input.dead)}},n("master","Master volume",""),n("music","Music volume",""),n("crowd","Crowd volume",""),n("sfx","Court volume",""),o("fps","Frame rate counter",""),{n:"Remap controller",d:"Use this if any button does the wrong thing on your pad.",v:()=>"Start",btn:1,c:()=>this.remap()}],l={i:0,el:ii(`<div class="scr"><div class="sheet"><h2>Settings</h2><div class="rows"></div><div class="desc"></div></div><div class="hint">${Li("B","Done")}<span>Left and right change a value</span></div>${this.pad()}</div>`)},h=l.el.querySelector(".rows"),u=l.el.querySelector(".desc");l.paint=()=>{let f=h.scrollTop;h.innerHTML="",c.forEach((p,x)=>{let g=ii(`<div class="row ${x==l.i?"on":""} ${p.btn?"btn":""}"><span>${p.n}</span><span class="v">${p.v()}</span></div>`);g.onmouseenter=()=>{l.i!=x&&(l.i=x,l.paint())},g.onclick=()=>{p.c(1),t.save(),l.paint()},h.append(g)}),h.scrollTop=f,u.textContent=c[l.i].d||"";let d=h.children[l.i];d&&l.kb&&(l.kb=0,d.scrollIntoView({block:"nearest"}))},l.on=f=>{if(f=="back"||f=="start"){t.save(),this.pop();return}if(l.kb=1,f=="up")l.i=(l.i+c.length-1)%c.length;else if(f=="down")l.i=(l.i+1)%c.length;else if(f=="left")c[l.i].btn||c[l.i].c(-1);else if(f=="right"||f=="ok")c[l.i].c(1);else return!1;t.save(),this.top===l&&l.paint()},this.push(l)}controls(){let t=(n,s)=>`<p><span class="k ${n.length==1?n.toLowerCase():""}">${n}</span>${s}</p>`,e=(n,s)=>`<span><b>${n}</b>${s}</span>`,i={el:ii(`<div class="scr"><div class="sheet"><h2>Controls</h2><div class="ctl"><div><h3>With the ball</h3>${t("LS","Move")}${t("RT","Sprint")}${t("X","Hold to shoot, let go in the green")}${t("X","Tap for a pump fake")}${t("RT + X","On the drive: layup or dunk")}${t("RS \u2193","Shoot with the stick instead")}${t("RS \u2190 \u2192","Crossover, behind the back")}${t("RS \u2191","Hesitation. Flick back: step-back")}${t("RS \u27F3","Quarter-turn to spin")}</div><div><h3>Pass and play</h3>${t("A","Pass where you point")}${t("B","Bounce pass")}${t("Y","Lob, or alley-oop to a cutter")}${t("RB","Icon pass, then his button")}${t("LB","Call a screen")}${t("LT","Post up, or shield the ball")}${t("D-pad \u2190","Isolation")}${t("D-pad \u2192","Post up play")}${t("D-pad \u2193","Off-ball screen")}</div><div><h3>On defense</h3>${t("LT","Lock in and stay in front")}${t("A","Switch player")}${t("X","Steal")}${t("Y","Jump: block or rebound")}${t("B","Hands up, or draw a charge")}<h3>Any time</h3>${t("START","Pause")}${t("BACK","Timeout")}${t("D-pad \u2191","Change camera")}</div></div><div class="kbd"><h3>Keyboard</h3>${e("W A S D","Move")}${e("Shift","Sprint")}${e("Space","X")}${e("J K L","A, B, Y")}${e("Arrows","Right stick")}${e("E","LT")}${e("Q I","LB, RB")}${e("Enter","Start")}</div></div><div class="hint">${Li("B","Back")}</div>${this.pad()}</div>`)};i.on=n=>{let s=i.el.querySelector(".ctl");if(n=="down")s.scrollTop+=80;else if(n=="up")s.scrollTop-=80;else if(n=="back"||n=="ok"||n=="start")this.pop();else return!1},i.el.onclick=()=>this.pop(),this.push(i)}credits(){let t={el:ii(`<div class="scr"><div class="sheet"><h2>Credits</h2><div class="credits"><p>HEAT CHECK is an original game. The United Ball League, its teams, players, arenas, sponsors and music are fictional and were made for it. It is not affiliated with any real league, player or publisher.</p><p>Player movement is built from motion capture. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p><p>Body meshes and skin are based on MakeHuman community assets released under CC0. Uniforms, sneakers, crowd and arena were built in Blender and in code.</p><p>Sound and music generated with ElevenLabs. Rendering by three.js (MIT license). Typefaces from the Google Fonts library under the SIL Open Font License.</p></div></div><div class="hint">${Li("B","Back")}</div></div>`)};t.on=e=>{if(e=="back"||e=="ok"||e=="start")this.pop();else return!1},t.el.onclick=()=>this.pop(),this.push(t)}pause(t){t.paused=!0;let e=this.app,i={i:0,el:ii(`<div class="scr home"><div class="logo" style="font-size:calc(var(--u)*8)">Paused</div><p class="tag">${t.T[1].name} ${t.M.score[1]}, ${t.T[0].name} ${t.M.score[0]} \xB7 ${t.M.practice?"shootaround":Us(t.M.q)}</p><div class="mn"></div>${this.pad()}</div>`)},n=()=>{this.close(),t.paused=!1},s=[["Resume",n],...t.M.practice?[]:[["Box score",()=>this.box(t,{title:"Box score",back:!0,ok:()=>this.pop(),okt:"Back"})]],["Controls",()=>this.controls()],["Settings",()=>this.settings()],...t.M.practice?[]:[["Restart game",()=>{this.close(),e.rematch()}]],["Quit to menu",()=>{this.close(),e.toMenu()}]];i.paint=r=>{if(r&&i.n){i.n.forEach((o,c)=>o.classList.toggle("on",c==i.i));return}i.n=this.list(i.el.querySelector(".mn"),s.map(o=>o[0]),i.i),this.bindList(i,i.n,o=>s[o][1]())},i.on=r=>{if(r=="up")i.i=(i.i+s.length-1)%s.length;else if(r=="down")i.i=(i.i+1)%s.length;else if(r=="ok"){s[i.i][1]();return}else if(r=="start"||r=="back"){n();return}else return!1;i.paint(!0)},this.push(i)}box(t,e){let i=t.M,n=d=>{let p=i.squad[d],x=p.filter(y=>y.st.sec>1).sort((y,_)=>_.st.sec-y.st.sec),g=Gh(c),m=y=>p.reduce((_,S)=>_+S.st[y],0);return`<table><caption>${t.T[d].full}</caption><tr><th></th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>FG</th><th>3PT</th><th>FT</th><th>TO</th><th>+/-</th></tr>${x.map(y=>{let _=y.st;return`<tr class="${y===c&&g>0?"hi":""}"><td>${y.p.last} <small>${y.p.pos}</small></td><td>${Math.round(_.sec/60)}</td><td>${_.pts}</td><td>${_.reb}</td><td>${_.ast}</td><td>${_.stl}</td><td>${_.blk}</td><td>${_.fgm}/${_.fga}</td><td>${_.tpm}/${_.tpa}</td><td>${_.ftm}/${_.fta}</td><td>${_.to}</td><td>${_.pm>0?"+":""}${_.pm}</td></tr>`}).join("")}<tr class="tot"><td>Team</td><td></td><td>${i.score[d]}</td><td>${m("reb")}</td><td>${m("ast")}</td><td>${m("stl")}</td><td>${m("blk")}</td><td>${m("fgm")}/${m("fga")}</td><td>${m("tpm")}/${m("tpa")}</td><td>${m("ftm")}/${m("fta")}</td><td>${m("to")}</td><td></td></tr></table>`},s=Math.max(4,i.byq[0].length),r=[...Array(s)].map((d,p)=>p),o=i.score[0]>i.score[1]?0:1,c=(e.final?i.squad[o].slice():i.squad.flat()).sort((d,p)=>Gh(p)-Gh(d))[0],l=(d,p)=>`${d} ${p}${d==1?"":"s"}`,h={el:ii(`<div class="scr bx"><div class="sheet"><h2>${e.title}</h2><div class="line"><span class="mk0"></span><span class="fs">${i.score[1]}</span><span class="fs">\u2013</span><span class="fs">${i.score[0]}</span><span class="mk1"></span><table><tr><th></th>${r.map(d=>`<th>${Us(d+1)}</th>`).join("")}</tr>${[1,0].map(d=>`<tr><th>${t.T[d].id}</th>${r.map(p=>`<td>${i.byq[d][p]??(p==i.q-1?i.score[d]-i.byq[d].slice(0,p).reduce((x,g)=>x+g,0):"")}</td>`).join("")}</tr>`).join("")}</table><div style="font-size:calc(var(--u)*1.9)">${e.final?"Player of the game":"Leading the way"}<br><b style="font:800 calc(var(--u)*2.8)/1.2 var(--num)">${c.p.name}</b><br>${l(c.st.pts,"point")}, ${l(c.st.reb,"rebound")}, ${l(c.st.ast,"assist")}</div></div><div class="box">${n(1)}${n(0)}</div></div><div class="hint">${Li("A",e.okt)}${e.again?Li("Y","Run it back"):""}</div></div>`)};for(let[d,p]of[[".mk0",1],[".mk1",0]]){let x=Tr(t.T[p],140,t.T[p].c[0],t.T[p].c[1]);x.style.width="calc(var(--u)*7)",h.el.querySelector(d).append(x)}let u=!1,f=()=>{u||(u=!0,e.ok())};h.on=d=>{let p=h.el.querySelector(".box");if(d=="ok"||d=="start"||e.back&&d=="back")f();else if(d=="y"&&e.again)u||(u=!0,e.again());else if(d=="down")p.scrollTop+=60;else if(d=="up")p.scrollTop-=60;else return!1},h.el.onclick=f,this.push(h)}remap(){let t=this.app.input,e=[["a","Press A, the bottom button"],["b","Press B, the right button"],["x","Press X, the left button"],["y","Press Y, the top button"],["lb","Press the left bumper"],["rb","Press the right bumper"],["lt","Pull the left trigger"],["rt","Pull the right trigger"],["back","Press Back / Select"],["start","Press Start / Menu"],["up","Press D-pad up"],["down","Press D-pad down"],["left","Press D-pad left"],["right","Press D-pad right"],["lx","Push the left stick right"],["ly","Push the left stick down"],["rx","Push the right stick right"],["ry","Push the right stick down"]],i={n:0,w:.6,map:{},el:ii('<div class="scr wiz"><div><b></b><span></span></div></div>')},n=null,s=()=>{let o=t.g||t.pads()[0];i.el.querySelector("b").textContent=o?e[i.n][1]:"No controller found",i.el.querySelector("span").textContent=o?`${i.n+1} of ${e.length}. Press Esc on the keyboard to cancel.`:"Plug in the dongle, switch the pad on, then press any button. Esc closes this."},r=o=>{o.code=="Escape"&&(o.stopPropagation(),this.pop())};addEventListener("keydown",r,!0),i.off=()=>removeEventListener("keydown",r,!0),s(),i.on=()=>!1,i.raw=o=>{let c=t.g||t.pads()[0];if(!c){n=null,s();return}if((i.w-=o)>0){n=t.baseline();return}if(!n){n=t.baseline(),s();return}let l=t.capture(i.rest||n);if(l){let h=e[i.n][0],u=/^[lr][xy]$/.test(h),f=/^(up|down|left|right)$/.test(h);if(u&&!/[+-]$/.test(l)||l[0]=="h"&&!f){i.w=.3;return}if(u)i.map[h]=l.slice(0,-1)+(l.endsWith("-")?"i":"");else if(l[0]=="h")for(i.map.hat=+l.slice(1);/^(up|down|left|right)$/.test(e[i.n+1][0]);)i.n++;else i.map[h]=l;if(i.n++,i.w=.5,i.rest=i.rest||n,i.n>=e.length){t.saveMap(c.id,i.map),this.pop();return}s()}},this.push(i)}},Gh=a=>{let t=a.st;return t.pts+t.reb*.7+t.ast*.8+t.stl*1.2+t.blk*1.1-t.to*.8-(t.fga-t.fgm)*.35};var Dn=9.81,qn=1/240,Id=(a,t,e,i,n,s,r,o,c,l,h)=>{let u=a.x<t?t:a.x>e?e:a.x,f=a.y<i?i:a.y>n?n:a.y,d=a.z<s?s:a.z>r?r:a.z,p=a.x-u,x=a.y-f,g=a.z-d,m=p*p+x*x+g*g;if(m>=.1195*.1195||m<1e-12)return;let y=Math.sqrt(m),_=p/y,S=x/y,w=g/y;a.x=u+_*.1195,a.y=f+S*.1195,a.z=d+w*.1195;let b=a.vx*_+a.vy*S+a.vz*w;if(b<0){a.vx-=(1+o)*b*_,a.vy-=(1+o)*b*S,a.vz-=(1+o)*b*w,c=1-(1-c)*Math.min(1,-b/.6);let v=a.vx,M=a.vy,E=a.vz,A=v*_+M*S+E*w;a.vx=A*_+(v-A*_)*c,a.vy=A*S+(M-A*S)*c,a.vz=A*w+(E-A*w)*c,h=="board"&&(a.vy-=(a.bs||0)*.1),l&&l(h,-b,a)}};function Dd(a,t){let e=a.y;if(a.vy-=Dn*qn,a.x+=a.vx*qn,a.y+=a.vy*qn,a.z+=a.vz*qn,a.y>2.2&&Math.abs(a.x)>12.725-1.2){let i=a.x>0?1:-1,n=i*12.725,s=a.x-n||1e-6,r=a.z,o=Math.hypot(s,r),c=.2286+.0095,l=n+s/o*c,h=r/o*c,u=a.x-l,f=a.y-3.048,d=a.z-h,p=Math.hypot(u,f,d),x=.1195+.0095;if(p<x&&p>1e-6){let b=u/p,v=f/p,M=d/p;a.x=l+b*x,a.y=3.048+v*x,a.z=h+M*x;let E=a.vx*b+a.vy*v+a.vz*M;if(E<0){a.vx-=(1+.5)*E*b,a.vy-=(1+.5)*E*v,a.vz-=(1+.5)*E*M;let P=a.vx*b+a.vy*v+a.vz*M,L=1-.045*Math.min(1,-E/.6);a.vx=P*b+(a.vx-P*b)*L,a.vy=P*v+(a.vy-P*v)*L,a.vz=P*M+(a.vz-P*M)*L;let C=(a.bs||0)*.05;a.vx-=i*C,a.bs=(a.bs||0)*.6,t&&t("rim",-E,a)}}let g=(b,v)=>i>0?[b,v]:[-v,-b],[m,y]=g(13.106,13.106+.032);Id(a,m,y,2.896,3.963,-.9144,.9144,.7,.96,t,"board");let[_,S]=g(13.106-.15,13.106);if(Id(a,_,S,3.048-.055,3.048-.005,-.095,.095,.45,.9,t,"rim"),o<.2286+.02&&a.y<3.048-.02&&a.y>3.048-.46&&a.in){let v=a.y<3.048-.1?1:.4;a.vx*=1-.05*v,a.vz*=1-.05*v,a.vx-=s*3.2*v*qn*20,a.vz-=r*3.2*v*qn*20,a.vy<-3&&(a.vy*=1-.028*v)}let w=3.048-.03;e>w&&a.y<=w&&o<.2286-.02&&a.vy<0?(a.in=1,a.made=1,t&&t("score",Math.abs(a.vy),a)):e<w&&a.y>=w&&o<.2286&&(a.in=0),a.y<3.048-.5&&(a.in=0)}if(a.y<.1195&&a.vy<0){let i=-a.vy;a.y=.1195,a.vy=i*(i>1?.765:i>.45?.55:0),a.vx*=.93,a.vz*=.93,i<.45?(a.vx*=.985,a.vz*=.985):t&&t("floor",i,a)}}function Ld(a,t,e){let i=t[0]-a[0],n=t[2]-a[2],s=Math.hypot(i,n)||1e-4,r=t[1]-a[1],o=Math.cos(e),c=s*Math.tan(e)-r,l=Math.sqrt(Dn*s*s/(2*o*o*Math.max(c,.02)));return[i/s*l*o,l*Math.sin(e),n/s*l*o,s/(l*o)]}function Ta(a,t,e){return[(t[0]-a[0])/e,(t[1]-a[1]+.5*Dn*e*e)/e,(t[2]-a[2])/e]}function Q1(a,t,e=2.5,i=3.2){let n={x:a[0],y:a[1],z:a[2],vx:t[0],vy:t[1],vz:t[2],bs:e},s=0,r=0,o=null,c=0,l=0,h=0,u=(d,p)=>{d=="rim"&&(s++,c=c||l),d=="board"&&(r++,c=c||l),d=="floor"&&h++},f=i*240;for(let d=0;d<f;d++){if(l=d*qn,Dd(n,u),n.made)return{made:!0,rim:s,board:r,t:l,first:c||l,swish:!s&&!r};if((s||r||n.y<2.3)&&n.vy<0&&n.y<2.75&&!o&&(o={x:n.x,y:n.y,z:n.z,t:l,vx:n.vx,vz:n.vz}),h)break}return{made:!1,rim:s,board:r,t:l,first:c,reb:o||{x:n.x,y:n.y,z:n.z,t:l,vx:0,vz:0}}}function Nd(a,t,e,i={}){let n=t*12.725,s=Math.hypot(n-a[0],a[2]),r=i.ang||(s>6?.885:s>3?.93:1.02),o=[(n-a[0])/(s||1),-a[2]/(s||1)],c=null;for(let l=0;l<70;l++){let h,u=r+te()*.012;if(i.bank&&e&&l<45){let p=a[2]*Rt(.18,.52)*.5+te()*.05;h=[t*(13.106-.1195),3.048+Rt(.18,.46),p],u=Math.max(.75,Math.min(1.25,r+te()*.1));let g=h[1]-a[1],m=Math.hypot(h[0]-a[0],h[2]-a[2]);m*Math.tan(u)-g<.05&&(u=Math.atan((g+.25)/m))}else{let p=0,x=0;if(e){let g=i.clean&&l<35?.018:.03+Math.min(.075,l*.0022);p=te()*g+.012,x=te()*g*.8}else{let g=i.err||0,m=(i.air&&l<30?.62:.2)+l*.004;p=(g?Math.sign(g):Math.random()<.55?-1:1)*(m*Rt(.55,1.25)),x=te()*(.1+.05*Math.abs(g)),i.wide&&(x+=(Math.random()<.5?-1:1)*Rt(.12,.28))}h=[n+o[0]*p-o[1]*x,3.048,o[1]*p+o[0]*x]}let f=Ld(a,h,u);if(!isFinite(f[0])||Math.hypot(f[0],f[1],f[2])>17)continue;let d=Q1(a,f,i.bs??2.6);if(d.made==e){if(e&&i.clean&&!d.swish&&l<35||!e&&!i.air&&!d.rim&&!d.board&&l<40)continue;return{v:f,r:d}}c=c||{v:f,r:d}}return c||{v:Ld(a,[n,3.048,0],r),r:{made:e,t:1,reb:{x:n,y:2.6,z:0,t:1.4}}}}var Xl=class{constructor(){this.s={x:0,y:1,z:0,vx:0,vy:0,vz:0,bs:0},this.holder=null,this.q=[0,0,0,1],this.w=[0,0,0],this.acc=0,this.air=0}get p(){return[this.s.x,this.s.y,this.s.z]}set(t){this.s.x=t[0],this.s.y=t[1],this.s.z=t[2]}free(t,e=0,i){Object.assign(this.s,{vx:t[0],vy:t[1],vz:t[2],bs:e,in:0,made:0}),this.holder=null,this.acc=0,this.air=0,i&&(this.w=i)}update(t,e){if(!this.holder)for(this.acc+=t,this.air+=t;this.acc>=qn-1e-9&&(this.acc-=qn,Dd(this.s,(i,n,s)=>{i=="floor"?this.w=[s.vz/.1195,0,-s.vx/.1195]:i!="score"&&(this.w=this.w.map(r=>r*.5+te()*4)),e(i,n,s)}),!this.holder););this.spin(t)}spin(t){let[e,i,n]=this.w,s=Math.hypot(e,i,n);if(s<.01)return;let r=Math.sin(s*t/2)/s,o=Math.cos(s*t/2),c=e*r,l=i*r,h=n*r,[u,f,d,p]=this.q,x=[o*u+c*p+l*d-h*f,o*f-c*d+l*p+h*u,o*d+c*f-l*u+h*p,o*p-c*u-l*f-h*d],g=Math.hypot(...x);this.q=x.map(m=>m/g)}};var Vh=a=>2*a-a*a,Fd={one:[[0,.16,1.12,.34],[.3,.36,1.62,.16],[.58,.38,2.12,-.16],[.82,.24,2.42,.12]],two:[[0,.02,1.1,.36],[.34,.02,1.82,.26],[.6,.02,2.16,-.1],[.84,.02,2.4,.16]],windmill:[[0,.18,1.15,.36],[.2,.44,.78,.1],[.42,.58,1.25,-.42],[.64,.44,2.1,-.36],[.85,.22,2.44,.1]],cradle:[[0,.02,1.15,.34],[.22,-.26,1.25,.3],[.44,.1,.95,.34],[.66,.42,1.85,.02],[.86,.24,2.42,.12]],reverse:[[0,.04,1.15,.34],[.34,.1,1.75,.3],[.62,.1,2.28,.14],[.86,.06,2.46,-.12]],lob:[[0,.1,2.05,.22],[.5,.12,2.28,.06],[.85,.1,2.44,.12]]},zd={one:"TOMAHAWK",two:"TWO-HAND HAMMER",windmill:"WINDMILL",cradle:"ROCK THE CRADLE",reverse:"REVERSE JAM",lob:"ALLEY-OOP"};function $l(a,t){let e={},i=new Ds(a,1),n=new Ls(t);for(let s of["jumper","jumper2","jumper3","setshot","freethrow","layup","leap","leap2","vert","vert2","vert3","fake"]){let r=t.clips[s],o=0,c=0,l=[],h=null,u=[];for(let f=0;f<r.T;f++){t.sample(r.s+f,!1,n.q,n.pel),i.fk(n);let d=i.gp[a.ix.hand_r*3+1],p=Math.min(i.gp[a.ix.ball_l*3+1],i.gp[a.ix.ball_r*3+1]);u.push(d),d>o&&f>6&&(o=d,c=f/30),p>.115?(h||(h=[f/30,f/30]),h[1]=f/30):h&&(l.push(h),h=null)}h&&l.push(h),l.sort((f,d)=>d[1]-d[0]-(f[1]-f[0])),e[s]={rel:c,top:o,air:l[0]||[c-.15,c+.2],dur:r.dur}}return e}var Er=class{constructor(t,e,i,n){this.M=t,this.p=e,this.team=i,this.gfx=n,this.r=e.r,this.body=new Ds(t.rig,e.look.h),this.an=new Ls(t.db),this.sc=e.look.h,this.x=0,this.z=0,this.y=0,this.vx=0,this.vz=0,this.yaw=0,this.ax=0,this.az=0,this.it={x:0,z:0,sprint:!1,face:null,stance:0},this.act=null,this.hand=1,this.dr={ph:0,mv:null,live:!1,dead:!1,hz:2},this.arm=[{w:0,p:[.4,1,.2],q:null,on:!1},{w:0,p:[-.4,1,.2],q:null,on:!1}],this.traj=new Float32Array(12),this.sta=1,this.heat=0,this.onfire=!1,this.tilt=[0,0],this.tilT=[0,0],this.look=null,this.stun=0,this.stumble=0,this.cool=0,this.hup=0,this.bal=[-.3,.9,.3],this.st=t.newStat?t.newStat():{},this.fouls=0,this.lean=0,this.sweat=.1,this.catchT=null,this.bump=0,this.hist=[],this.pelFix=0,this.idleT=0,this.role=0}get hasBall(){return this.M.ball.holder===this}get speed(){return Math.hypot(this.vx,this.vz)}get fwd(){return[Math.sin(this.yaw),Math.cos(this.yaw)]}get side(){return this.M.dir[this.team]}get rim(){return Math.hypot(this.side*12.725-this.x,this.z)}get busy(){return!!this.act||this.stun>0}get sg(){return this.hand?-1:1}eff(t){let e=.8+.2*Math.min(1,this.sta*1.25);return Math.min(99,(this.r[t]+(this.onfire?7:0))*(.94+.06*e))}maxSpeed(){let t=(this.r.spd-25)/74,e=.86+.14*Math.min(1,this.sta*1.6),i;return this.it.stance==2?i=this.it.sprint?4.75+this.r.pd/99*1.25:3.4+this.r.pd/99*1.2:i=this.it.sprint?5.25+t*1.75:3.55+t*.55,this.hasBall&&(i*=.865+.09*this.r.hnd/99),this.bump>0&&(i*=.55),i*e}place(t,e,i){this.x=t,this.z=e,this.yaw=i,this.vx=this.vz=0,this.y=0,this.act=null,this.stun=0,this.stumble=0,this.an.release();for(let n of this.body.lock)n.on=0,n.w=0;for(let n of this.body.cl)n.p=null}desire(){let t=Math.min(1,Math.hypot(this.it.x,this.it.z)),e=this.maxSpeed()*t,i=t>.01?e/Math.hypot(this.it.x,this.it.z):0;return[this.it.x*i,this.it.z*i]}accel(t,e,i,n,s){let r=(11.5+this.r.spd*.055)*(this.bump>0?.4:1),o=17+this.r.spd*.05,c=i-t,l=n-e,h=Math.hypot(c,l);if(h<1e-5)return[i,n];let u=c*t+l*e<0,f=Math.min(h,(u?o:r)*s*(.55+.45*Math.min(1,h/1.6)));return[t+c/h*f,e+l/h*f]}faceTarget(t,e){return this.it.face!==null?this.it.face:Math.hypot(t,e)>.55?Math.atan2(t,e):this.yaw}locomote(t){let e=this.stun>0||this.M.frozen?[0,0]:this.desire();if(this.stumble>0&&(e=[this.sx*2.4,this.sz*2.4]),this.burst)if(this.burst.t-=t,this.burst.t<=0)this.burst=null;else{let d=this.burst;e=[d.x,d.z];let p=Math.min(1,t*d.k);this.vx+=(d.x-this.vx)*p,this.vz+=(d.z-this.vz)*p}[this.vx,this.vz]=this.accel(this.vx,this.vz,e[0],e[1],t);let i=this.spinning!==void 0?null:this.faceTarget(e[0]||this.vx,e[1]||this.vz);if(i!==null){let d=Ce(i-this.yaw),p=this.speed,x=(this.it.stance==2?11:st(13,7.5,$t(p/6)))*t,g=this.yaw;this.yaw=Ce(this.yaw+Y(d*(1-Math.exp(-t*(this.it.face!==null?13:11))),-x,x)),this.wy=Ce(this.yaw-g)/Math.max(t,1e-4)}let n=0,s=0,r=this.vx,o=this.vz,c=this.yaw,l=this.traj,h=Math.cos(this.yaw),u=Math.sin(this.yaw),f=1/this.sc;for(let d=0;d<6;d++){[r,o]=this.accel(r,o,e[0],e[1],.1),n+=r*.1,s+=o*.1;let p=this.spinning!==void 0?this.yaw:this.faceTarget(e[0]||r,e[1]||o);if(c+=Ce(p-c)*(1-Math.exp(-.1*10)),d%2){let x=(d-1)/2|0;l[x*2]=(h*n-u*s)*f,l[x*2+1]=(u*n+h*s)*f;let g=c-this.yaw;l[6+x*2]=Math.sin(g),l[7+x*2]=Math.cos(g)}}this.x+=this.vx*t,this.z+=this.vz*t,this.bump=Math.max(0,this.bump-t),this.stun=Math.max(0,this.stun-t),this.stumble=Math.max(0,this.stumble-t)}clear(){this.act=null,this.pelFix=0,this.an.release(),this.spinning=void 0,this.y=0}setAct(t){this.act=t,t.t=0,t.hg=this.arm.map(e=>({w:e.w,r:e.w>.2&&e.p?[0,1,2].map(i=>e.p[i]-this.bal[i]):null,q:e.q?e.q.slice():null})),this.burst=null,this.spinning=void 0,this.dr.mv=null}startDribble(t){let e=!this.dr.live&&this.hasBall&&this.bal;this.dr.fr=e?this.bal.slice():null,this.dr.ft=0,this.dr.live=!0,this.dr.dead=!1,this.dr.ph=.02,this.dr.mv=null,t!==void 0&&(this.hand=t),this.hold=null}canDribble(){return this.hasBall&&!this.dr.dead}move(t,e=0){let i=this.dr;if(!this.hasBall||this.act||i.mv||!i.live||this.stun>0||this.cool>0)return!1;let n=this.sg,s=[Math.cos(this.yaw),-Math.sin(this.yaw)],r=this.fwd,o=this.r.hnd/99,c=.3,l=null,h,u=(d,p,x,g=16)=>this.burst={x:s[0]*d+r[0]*p,z:s[1]*d+r[1]*p,t:x,k:g},f=this.speed;if(t=="cross")c=.33-.07*o,h=[0,.34],u(-n*(2.6+o*1.3),Math.max(.6,f*.55),.24);else if(t=="btl")c=.34-.06*o,h=[0,.06],u(-n*1.3,f*.5,.22);else if(t=="behind")c=.38-.07*o,h=[0,-.27],u(-n*(2.3+o),f*.85+.8,.26);else if(t=="hesi")c=.4,h=null,u(n*.9,f*.3,.26,12);else if(t=="inout")c=.36,h=null,u(n*(2.3+o),f*.7+.8,.22);else if(t=="step")c=.4,h=[-0,.3],u(-n*.8,-(4+o*1.3),.26,22);else if(t=="spin"){c=.56,h=null,this.spinning=this.yaw,this.spinDir=-n;let d=Math.max(2.6,f*.85);this.burst={x:r[0]*d-s[0]*n*1.7,z:r[1]*d-s[1]*n*1.7,t:.5,k:8}}return i.mv={kind:t,t:0,T:c,s:n,from:this.bal.slice(),mid:h,b:0},this.cool=c+.05,this.sta=Math.max(.05,this.sta-.01),this.M.onMove(this,t),!0}shoot(t={}){let e=this.M.ev,i=this.p,n=t.ft?"freethrow":["jumper","jumper2","jumper","jumper3"][i.num%4],s=t.ft?"freethrow":i.pos=="C"&&i.r.thr<60?"setshot":n,r=e[s],o=t.ft?1.15:t.quick?.5:.6,c=t.ft?1:st(1.02,1.22,$t((this.r.thr+this.r.iq-110)/80)),l=r.rel-.035;this.setAct({type:"shot",kind:t.kind||"jump",clip:s,rel:l,start:Math.max(0,l-o),rate:c,tR:Math.min(o,l)/c,done:!1,held:!0,want:null,dx:t.dx||0,dz:t.dz||0,from:this.bal.slice(),human:!!t.human,ft:!!t.ft,hold:t.hold||0}),this.an.play(s,{mir:this.p.lefty,at:Math.max(0,l-o),rate:c,hl:.075}),this.dr.live=!1,this.shotHand=this.p.lefty?0:1,this.M.onGather(this,"shot")}fake(){if(this.act)return;let t=this.M.ev.jumper,e=t.rel-.56;this.setAct({type:"fake",T:.5,tR:.55,from:this.bal.slice()}),this.shotHand=this.p.lefty?0:1,this.an.play("jumper",{mir:this.p.lefty,at:e,rate:(t.air[0]-.035-e)/.23,hl:.07,end:t.air[0]-.035}),this.dr.live&&(this.dr.dead=!0),this.dr.live=!1,this.M.onFake(this)}layup(t={}){let e=this.side,i=e*12.725,n=i-this.x,s=-this.z,r=Math.hypot(n,s),o=[n/r,s/r],c=this.M.ev.layup,l=c.rel-.02,h=Math.max(this.speed,3.4),u=-o[1]*this.z*0+this.z*e>0,f=t.hand!==void 0?t.hand:Math.abs(this.z)<.35?1-(this.hand?0:1):u?1:0,d=Y((r-.75)/Math.max(h,4.3),.4,.92),p=.42*(f?1:-1)*e,x=i-o[0]*(.62+.1*this.sc),g=-o[1]*.62+(Math.abs(this.z)<.5?p*.8:o[1]*0+Math.sign(this.z)*.1),m=1.06,y=Math.max(.05,l-d*m);this.setAct({type:"layup",kind:t.kind||"layup",T:d,p0:[this.x,this.z],v0:[this.vx,this.vz],p1:[x,g],v1:[o[0]*2.5+(x-i)*0,o[1]*2.5],euro:t.euro||0,rel:l,rate:m,done:!1,from:this.bal.slice(),hand:f,yaw:Math.atan2(o[0],o[1]),up:.1+.26*this.r.vrt/99,human:!!t.human,want:null,floater:t.kind=="floater",relU:1,err:t.err||0}),this.an.play("layup",{mir:f==0,at:y,rate:(l-y)/d,hl:.08}),this.dr.live=!1,this.shotHand=f,this.M.onGather(this,"layup")}dunk(t={}){let e=this.side,i=e*12.725,n=i-this.x,s=-this.z,r=Math.hypot(n,s),o=[n/r,s/r],c=t.kind,l=Math.max(this.speed,3.2);if(!c){let v=this.r.dnk,M=["one","two"];v>78&&l>4&&M.push("windmill","cradle","one"),v>70&&M.push("reverse"),c=Hi(M),r<1.7&&(c=v>75&&Math.random()<.4?"one":"two")}let h=r<1.75&&this.speed<2.6,u=h?.4:.44+.04*this.r.vrt/99,f=h?Math.max(0,r-.62):Y(1.15+l*.2,1.3,2.55),d=h?.3:Y((r-f)/Math.max(l,4.2),.16,.75),p=t.hand!==void 0?t.hand:Math.abs(this.z)<.4?this.hand:this.z*e>0?1:0,x=2.33*this.sc,g=Y(3.048+.13-x,.18,1.1),m=.5*this.sc,y=[i-o[0]*(.2286*.4+m),-o[1]*(.2286*.4+m)],_=[this.x+o[0]*Math.max(0,r-f),this.z+o[1]*Math.max(0,r-f)];this.setAct({type:"dunk",kind:c,TA:d,tf:u,p0:[this.x,this.z],v0:[this.vx,this.vz],pT:_,p1:y,vT:[o[0]*Math.max(l,3.6),o[1]*Math.max(l,3.6)],ys:g,u:o,yaw:Math.atan2(o[0],o[1]),hand:p,two:c=="two"||c=="reverse",from:this.bal.slice(),stage:0,hang:c=="lob"?.1:Rt(.12,.42)*(g>.35?1:.4),spin:c=="reverse"?Pt:c=="360"?fe:0,stand:h,lob:t.lob,human:!!t.human});let S=this.M.ev.leap,w=h?"vert":"leap",b=h?this.M.ev.vert:S;this.an.play(w,{mir:!h&&p==0,at:Math.max(0,b.air[0]-d),rate:Math.min(1.25,(b.air[0]-Math.max(0,b.air[0]-d))/d),hl:.08}),this.dr.live=!1,this.shotHand=p,this.M.onGather(this,"dunk")}leap(t,e={}){if(this.act&&this.act.type!="box")return!1;let i=(e.h||.4+.46*this.r.vrt/99)*(t=="contest"?.55:1),n=Math.sqrt(2*Dn*i),s=t=="reb"?.16:.12;this.setAct({type:"jump",kind:t,TA:s,v0:n,h:i,tf:2*n/Dn,tgt:e.tgt||null,hand:e.hand??(Math.random()<.7?1:0),vx:this.vx*.75+(e.vx||0),vz:this.vz*.75+(e.vz||0),two:t=="reb",face:e.face??null});let r=this.M.ev.vert;return this.an.play("vert",{mir:Math.random()<.5,at:r.air[0]-s*1.5,rate:1.5,hl:.06}),this.sta=Math.max(.04,this.sta-.022),!0}pass(t,e="chest"){if(!this.hasBall||this.act&&!["hold","fake"].includes(this.act.type)&&!(this.act.type=="shot"&&!this.act.done)&&!(this.act.type=="layup"&&!this.act.done))return!1;let i=this.act&&(this.act.type=="shot"||this.act.type=="layup"),n=e=="lob"||e=="oop"?.3:.2;return this.pas={to:t,kind:e,t:0,T:i?.12:n,from:this.bal.slice(),rel:!1},!i&&this.act&&this.clear(),this.dr.mv=null,this.dr.live=!1,!0}steal(){if(this.act||this.cool>0||this.stun>0||this.hasBall)return!1;this.setAct({type:"steal",T:.42,hit:!1,hand:Math.random()<.5?0:1}),this.act.free=!0,this.cool=.75,this.sta=Math.max(.04,this.sta-.018);let t=this.M.ball.holder;if(t){let e=t.x-this.x,i=t.z-this.z,n=Math.hypot(e,i)||1;this.burst={x:e/n*2.6,z:i/n*2.6,t:.14,k:14}}return!0}stagger(t,e,i=.8){this.stumble=i,this.stun=Math.max(this.stun,i);let n=Math.hypot(t,e)||1;this.sx=t/n,this.sz=e/n,this.act=null,this.an.release()}update(t){let e=this.M,i=this.body,n=this.act;this.cool=Math.max(0,this.cool-t);let s=!0;this.look=null,this.P=null,this.arm[0].on=this.arm[1].on=!1;let r=this.speed>4.8||this.it.sprint&&this.speed>3;if(this.sta=Y(this.sta+t*(e.phase&&e.phase!="live"?.022:r?-.0125*(e.fk||1)*(1.35-this.r.sta/160):this.speed>2.5?-8e-4*(e.fk||1):.0085),.03,1),this.sweat=Bt(this.sweat,Y(.12+(1-this.sta)*.55+(e.gameT||0)/2600,.1,1),6,t),this.hasBall&&!n&&!this.pas&&!this.noDrib){let d=this.dr;this.holdT=(this.holdT||0)+t,!d.live&&!d.dead&&Math.hypot(this.it.x,this.it.z)>.18&&this.holdT>.1&&this.startDribble()}if(!n||n.free?this.locomote(t):(this.bump=Math.max(0,this.bump-t),this.stun=Math.max(0,this.stun-t),this.stumble=Math.max(0,this.stumble-t)),n&&(n.t+=t,s=!!n.free,this["do_"+n.type](n,t),n=this.act,n||(s=!0)),s&&this.an.mode!="mm"&&this.an.release(),this.an.mode=="mm"){let d=this.hasBall||e.dribPose===this,p=this.it.stance==2,x=this.speed,g=d?"ball":p?"def":"off";this.idleT=x<.25&&!d&&!p?this.idleT+t:0,this.idleT>.5&&(g="idle"),this.an.match(t,this.traj,g,d?this.hand?1:-1:0,x/this.sc)}if(this.an.advance(t),i.x=this.x,i.z=this.z,i.y=this.y,i.yaw=this.yaw,i.fk(this.an),this.pelFix>0){let d=(1.035-this.an.pel[1])*this.pelFix;for(let p=0;p<i.rig.n;p++)i.gp[p*3+1]+=d}let o=this.fwd,c=(this.vx-(this.pvx??this.vx))/Math.max(t,.004),l=(this.vz-(this.pvz??this.vz))/Math.max(t,.004);this.pvx=this.vx,this.pvz=this.vz;let h=c*o[0]+l*o[1],u=c*o[1]-l*o[0];this.tilt[0]=Bt(this.tilt[0],Y(h*.009,-.1,.12)+(this.tilX||0),.1,t),this.tilt[1]=Bt(this.tilt[1],Y(u*.01,-.14,.14)+(this.tilZ||0),.1,t),this.tilX=this.tilZ=0,this.stumble>0&&(this.tilt[0]=Bt(this.tilt[0],-.32*Math.sin(Math.min(1,this.stumble*1.6)*Pt),.07,t)),i.tilt(this.tilt[0],this.tilt[1]),this.P&&this.P(t),this.ballLogic(t),this.defArms(t);let f=this.gaze||this.look;!f&&e.ball&&(this.hasBall?f=[this.side*12.725,2.5,0]:f=e.ball.p),i.headLook(t,this.stumble>0?null:f,this.act&&this.act.type=="emote"?.3:1),i.plant(t,this.an.con,this.y<.02&&!(this.act&&this.act.nofoot)),this.applyArms(t),this.finishBall(),i.finish(t)}shift(t){let e=this.body;this.x+=t[0],this.y+=t[1],this.z+=t[2],e.x=this.x,e.y=this.y,e.z=this.z;let i=e.dirLocal(t).map(n=>n/this.sc);for(let n of this.arm)n.p&&(n.p=pe(n.p,i)),n.on&&n.tp&&(n.tp=pe(n.tp,i));return i}pull(t,e,i){let n=this.body,s=[0,0,0],r=0;for(let o of t){let c=n.rig.side[o],l=this.arm[o],h=n.pos(c.arm),u=pe(l.tp,h),f=Qi(u),d=(c.la+c.lb)*.985+.055,p=f-d;p>r&&(r=p,s=u.map(x=>x/f*p*e*this.sc))}if(r>0){let o=Math.cos(this.yaw),c=Math.sin(this.yaw),l=this.shift([o*s[0]+c*s[2],s[1],-c*s[0]+o*s[2]]);i&&i.ballc&&(i.ballc=pe(i.ballc,l))}}reach(t,e,i,n,s=1,r=.028,o=.05){let c=this.arm[t];c.on=!0,c.tp=e,c.tq=i,c.pole=n,c.tw=s,c.hl=r,c.wh=o}applyArms(t){let e=this.body;for(let i=0;i<2;i++){let n=this.arm[i];if(n.on){if(n.w<.03){let r=e.rig.side[i];n.p=e.pos(r.hand),n.q=null}let s=1-Math.pow(2,-t/Math.max(n.hl,1e-4));for(let r=0;r<3;r++)n.p[r]+=(n.tp[r]-n.p[r])*s;if(n.tq)if(!n.q)n.q=n.tq.slice();else{let r=0;for(let l=0;l<4;l++)r+=n.q[l]*n.tq[l];let o=r<0?-1:1,c=0;for(let l=0;l<4;l++)n.q[l]+=(n.tq[l]*o-n.q[l])*s,c+=n.q[l]**2;c=Math.sqrt(c);for(let l=0;l<4;l++)n.q[l]/=c}else n.q=null;n.w=Bt(n.w,n.tw,n.wh,t),n.lp=n.pole}else n.w=Bt(n.w,0,.07,t);n.w>.015&&e.armIK(i,n.p,n.lp||[0,-1,-.3],Math.min(1,n.w*1.02),n.q)}}palm(t,e,i,n,s,r=1,o=.012,c=.035){let l=this.body,h=l.rig.side[t],u=ee(i),f=l.handQuat(t,n,u),d=yr/this.sc,p=[0,0,0],x=f[0],g=f[1],m=f[2],y=f[3],[_,S,w]=h.palm,b=2*(g*w-m*S),v=2*(m*_-x*w),M=2*(x*S-g*_);p[0]=_+y*b+g*M-m*v,p[1]=S+y*v+m*b-x*M,p[2]=w+y*M+x*v-g*b,this.reach(t,[e[0]-u[0]*d-p[0],e[1]-u[1]*d-p[1],e[2]-u[2]*d-p[2]],f,s,r,o,c)}pole(t){return[(t?-1:1)*.62,-.62,-.55]}grip2(t,e=1,i=1,n=.016){this.palm(0,t,[-.92,-.1,.24],[-.18,.62,.76],[.75,-.6,-.25],e,n),this.palm(1,t,[.92,-.1,.24],[.18,.62,.76],[-.75,-.6,-.25],i,n),this.body.grip(0,"ball"),this.body.grip(1,"ball")}ballLogic(t){let e=this.M,i=this.body,n=e.ball;if(!this.hasBall){this.catching(t);return}let s=this.act,r=this.dr,o=null;if(this.pas){this.doPass(t);return}if(!(s&&s.calc)){if(s&&s.ballc)o=s.ballc;else{if(s&&(s.type=="shot"||s.type=="layup"||s.type=="dunk"))return;if(r.live)o=this.dribble(t);else{let c=this.hold||(this.hold={t:0});c.t+=t;let l=e.pressure(this),h=this.sg,u=c.t,f=e.reb===this?[0,1.42,.3]:[h*(.13+.05*Math.sin(u*1.3)),st(1.1,1.02,l)+.03*Math.sin(u*2.1),.32+.02*Math.sin(u*1.7)],d=1-Math.pow(2,-t/.07);o=this.bal;for(let p=0;p<3;p++)o[p]+=(f[p]-o[p])*d;this.grip2(o)}}if(this.bal=[o[0],o[1],o[2]],this.hasBall){let c=i.toWorld(o);n.set(c)}}}dribble(t){let e=this.dr,i=this.M,n=this.body,s=this.speed/this.sc,r=this.sg,o=i.pressure(this),c=this.hand,l=.1195/this.sc,h;if(e.mv){e.fr=null;let M=e.mv;M.t+=t;let E=M.t/M.T,A=[-M.s*.33,.74,.22];if(M.mid){let L,C,I;if(E<.46){let F=E/.46;L=st(M.from[0],M.mid[0],F),C=st(M.from[2],M.mid[1],F),I=l+(Math.max(.62,M.from[1])-l)*(1-F*F),F<.35&&this.palm(c,[L,I,C],[-M.s*.55,-.8,.1],[-M.s*.3,-.35,.9],this.pole(c))}else{M.b||(M.b=1,i.sfx("dribble",n.toWorld([M.mid[0],0,M.mid[1]]),.9),this.hand=1-this.hand);let F=(E-.46)/(1-.46);L=st(M.mid[0],A[0],F),C=st(M.mid[1],A[2],F),I=l+(A[1]-l)*Vh(F)}h=[L,I,C];let N=M.b?this.hand:1-this.hand,U=N?-1:1;E>.3&&this.palm(N,E<.72?[st(A[0],M.mid[0],.18),.62,st(A[2],M.mid[1],.2)]:h,[-U*.35,-.9,.05],[U*.05,-.3,.95],this.pole(N),1,.022)}else if(M.kind=="spin"){let P=zt(E,0,.95)*fe*this.spinDir;this.yaw=Ce(this.spinning+P);let L=.92+.06*Math.sin(E*Pt);h=[M.s*st(.26,.2,Math.sin(E*Pt)),L,st(.24,.16,Math.sin(E*Pt))],this.palm(c,h,[-M.s*.45,-.35,.55],[-M.s*.5,-.1,.8],this.pole(c));let C=1-c;this.palm(C,h,[M.s*.8,-.1,.2],[M.s*.3,.4,.8],this.pole(C),.75*zt(E,.45,.8),.03)}else{let P=M.kind=="hesi"?.98:.86,L=M.kind=="inout"?-M.s*.24*Math.sin(E*Pt):0;h=[M.s*.33+L,st(M.from[1],P,zt(E,0,.5)),.26+.05*Math.sin(E*Pt)],this.palm(c,h,[-M.s*.35,-.88,.1],[-M.s*.1,-.2,.95],this.pole(c)),M.kind=="hesi"&&(this.spineAdd=[-.1*Math.sin(E*Pt),0])}return E>=1&&(M.kind=="spin"&&(this.hand=1-this.hand,this.spinning=void 0,this.yaw=Ce(this.yaw)),e.mv=null,e.ph=0),n.spine(0,.1,-M.s*.1*Math.sin(Math.min(1,E)*Pt)),n.grip(c,"drib"),n.grip(1-c,"drib"),this.spineAdd&&(n.spine(0,this.spineAdd[0],0),this.spineAdd=null),h}let u=1.78+.13*s+.45*o;e.hz=Bt(e.hz,u,.2,t);let f=e.ph,d=1;if(e.fr){e.ft+=t;let M=Math.hypot(e.fr[0]-r*.335,e.fr[1]-.9,e.fr[2]-.2);d=zt(e.ft/Y(M/3.4,.07,.27),0,1),d>=1&&(e.fr=null),e.ph=0}else e.ph+=t*e.hz;f<.5&&e.ph>=.5&&i.sfx("dribble",n.toWorld([r*.34,0,.3]),.62+.05*s),e.ph>=1&&(e.ph-=1);let p=Math.abs(2*e.ph-1),x=st(st(.92,.84,$t(s/6)),.7,o*.8),g=o*.06,m=r*(.335+g),y=.17+.052*s-g*1.2,_=.52,S=l+(x-l)*Vh(p);if(h=[m,S,y],d<1){let M=e.fr;h=[st(M[0],m,d)+r*.1*Math.sin(d*Pt),st(M[1],S,d),st(M[2],y,d)+.08*Math.sin(d*Pt)]}let w=p>_?h[1]:l+(x-l)*Vh(_)+.015*Math.sin((_-p)/_*Pt),b=[h[0],w,h[2]-(p>_?0:.02)];this.palm(c,b,[-r*.12,-.98,.13],[-r*.04,-.34+.25*(1-p),.94],this.pole(c),1,.01,.04),n.grip(c,"drib"),n.grip(1-c,"rest"),d<.7&&this.palm(1-c,h,[r*.92,-.1,.24],[r*.18,.62,.76],[-r*.75,-.6,-.25],1-d/.7,.016);{let M=n.rig.side[1-c],E=n.pos(M.hand),A=$t((E[1]-1.16)/.22);A>0&&d>=1&&o<=.25&&this.reach(1-c,[E[0]*.8-r*.1,1.16+.1*A,Y(E[2],.1,.34)],null,[-r*.9,-.35,-.25],A*.9,.05,.07)}o>.25&&this.reach(1-c,[-r*.34,1.12,.36],null,[-r*.9,-.25,-.1],.62*o,.05,.1);let v=o*.07+(this.speed<1?.03:0);return v>0&&n.spine(0,v*1.2,0),h}doPass(t){let e=this.pas,i=this.M,n=this.body,s=i.ball;e.t+=t;let r=e.t/e.T,o=e.to,c=n.toLocal([o.x+o.vx*.25,1.3*o.sc,o.z+o.vz*.25]),l=ee([c[0],e.kind=="lob"||e.kind=="oop"?1.3:e.kind=="bounce"?-.55:.05,c[2]]),h=ee([c[0],0,c[2]]),u,f=e.kind=="lob"||e.kind=="oop",d=f?[0,1.78,.18]:[h[0]*.1,1.24,.24+Math.max(0,h[2])*.04],p=f?[h[0]*.3,2.15,.2+Math.max(0,h[2])*.25]:[h[0]*.52,e.kind=="bounce"?1.02:1.3,.12+Math.max(-.05,h[2])*.5];if(r<.5){let m=zt(r,0,.5);u=[0,1,2].map(y=>st(e.from[y],d[y],m))}else{let m=$t((r-.5)/.5);u=[0,1,2].map(y=>st(d[y],p[y],m*m))}let x=Math.atan2(o.x-this.x,o.z-this.z);this.act||n.spine(Y(Ce(x-this.yaw),-.9,.9)*.7*zt(r,0,.5),.06,0),this.look=[o.x,1.7,o.z];let g=h;this.palm(0,u,ee([-.8+g[0]*.4,-.05,.25+g[2]*.3]),[g[0]*.4-.1,.55,.6],[.8,-.3,-.2],1,.012),this.palm(1,u,ee([.8+g[0]*.4,-.05,.25+g[2]*.3]),[g[0]*.4+.1,.55,.6],[-.8,-.3,-.2],1,.012),n.grip(0,"ball"),n.grip(1,"ball"),this.bal=u,s.set(n.toWorld(u)),r>=1&&(this.pas=null,this.follow={t:.24,p:u.slice(),d:h},this.dr.live=!1,i.releasePass(this,e))}catching(t){let e=this.M,i=this.body,n=e.ball;if(this.follow){let r=this.follow;r.t-=t;for(let o of[0,1])this.reach(o,[r.p[0]+(o?-.13:.13)+r.d[0]*.06,r.p[1]+.02,r.p[2]+.04],i.handQuat(o,[r.d[0]+(o?.2:-.2),-.05,Math.max(.2,r.d[2])],[o?.3:-.3,-.95,.1]),this.pole(o),$t(r.t*8),.03);i.grip(0,"splay"),i.grip(1,"splay"),r.t<=0&&(this.follow=null)}let s=this.catchT;if(s&&!n.holder){let r=s.t-e.time,o=i.toLocal(n.p),c=Qi(pe(o,[0,1.3,.1]));if(this.look=n.p,r<.38&&o[2]>-.6){let l=zt(r,.38,.12),h=r>.1?[Y(o[0]*.5,-.45,.45),Y(o[1],.75,2.35),Y(o[2]*.4,.22,.52)]:[Y(o[0],-.7,.7),Y(o[1],.5,2.5),Y(o[2],.05,.62)];this.palm(0,h,[-.75,.05,.45],[-.1,.7,.55],[.8,-.4,-.2],l,.03),this.palm(1,h,[.75,.05,.45],[.1,.7,.55],[-.8,-.4,-.2],l,.03),i.grip(0,"splay"),i.grip(1,"splay")}}}defArms(t){let e=this.M,i=this.body;if(!(this.act||this.hasBall)){if(this.scr){for(let n of[0,1]){let s=n?-1:1;this.reach(n,[-s*.07,1.16+(n?.05:0),.25],i.handQuat(n,[-s*.9,.25,.1],[0,.1,-1]),[s*.8,-.45,.1],1,.05,.08),i.grip(n,"fist")}return}if(this.hup>0){this.hup-=t;let n=$t(this.hup*6),s=e.ball.holder&&e.ball.holder.team!=this.team?e.ball.holder:null,r=s&&i.toLocal([s.x,0,s.z])[0]>0?0:1,o=r?-1:1;this.reach(r,[o*.2,2.18,.34],i.handQuat(r,[0,.98,.1],[0,.1,1]),[o*.6,-.2,.3],n,.05,.07),this.reach(1-r,[-o*.52,1.36,.34],i.handQuat(1-r,[-o*.4,.5,.6],[0,.2,1]),[-o*.7,-.6,-.2],n*.85,.05,.08),i.grip(r,"splay"),i.grip(1-r,"splay")}else if(this.it.stance==2)i.grip(0,"flat"),i.grip(1,"flat");else{let n=this.speed>3?"run":"rest";i.grip(0,n),i.grip(1,n)}}}herm(t,e,i,n,s,r,o){let c=r*r,l=c*r,h=2*l-3*c+1,u=l-2*c+r,f=-2*l+3*c,d=l-c;return[0,1].map(p=>h*e[p]+u*o*i[p]+f*n[p]+d*o*s[p])}to(t,e,i){let n=(t-this.x)/Math.max(i,1e-4),s=(e-this.z)/Math.max(i,1e-4);this.vx=n,this.vz=s,this.x=t,this.z=e}handsBall(t,e){let i=this.body,n=i.palmLocal(t,yr/this.sc*1.02),s=i.palmLocal(1-t,yr/this.sc*1.02);return[0,1,2].map(r=>st((n[r]+s[r])/2,n[r],e))}do_shot(t,e){let i=this.M,n=this.side,s=n*12.725,r=this.shotHand,o=this.body,c=Math.atan2(s-this.x,-this.z);this.yaw=Ce(this.yaw+Y(Ce(c+(r?.1:-.1)-this.yaw),-15*e,15*e)),this.look=[s,3.048,0];let l=t.kind=="fade"?1:t.dx||t.dz?.8:0,u=t.t>t.tR-.3?1.4:6.5;if(this.vx=Bt(this.vx,t.dx*2*l,1/u,e),this.vz=Bt(this.vz,t.dz*2*l,1/u,e),t.ft&&(this.vx=this.vz=0),this.x+=this.vx*e,this.z+=this.vz*e,t.kind=="fade"){let d=this.fwd;this.tilX=-(t.dx*-d[0]+t.dz*-d[1])*.2*zt(t.t,.1,.4)*(t.done?.6:1),this.tilZ=0}this.pelU=0;let f=t.t/t.tR;if(t.nofoot=!1,!t.done){let d=t.t-t.tR;t.want===null&&(t.human?d>.15:d>=(t.err||0))&&(t.want=t.t),t.want!==null&&d>=-.115&&t.t>=t.want-1e-6&&(t.done=!0,this.relErr=t.human?t.want-t.tR:t.err||0,t.pend=!0,t.tq=0)}if((!t.done||t.pend)&&(t.calc=()=>this.shotBall(t,r,Math.min(f,1.05))),t.done&&!t.pend){t.tq+=e;let d=1-zt(t.tq,.42,.62);d>0&&(this.P=()=>{let p=o.pos(o.rig.ix.neck_01),x=r?-1:1,g=-x;this.reach(r,[p[0]+x*.12,p[1]+.6,p[2]+.36],o.handQuat(r,[-x*.05,-.42,.9],[0,-.9,-.42]),[x*.35,-.5,.75],d,.022,.05),this.reach(1-r,[p[0]+g*.17,p[1]+st(.4,.22,zt(t.tq,0,.4)),p[2]+.3],o.handQuat(1-r,[-g*.15,.92,.3],[-g*.9,0,.2]),[g*.7,-.5,.3],d*.95,.05,.05)})}t.done&&!t.pend?(o.grip(r,"follow"),o.grip(1-r,"flat")):(o.grip(r,"ball"),o.grip(1-r,"ball")),t.t*t.rate+t.start>i.ev[t.clip].air[1]+(t.ft?.9:.26)&&t.done?(this.vx*=.5,this.vz*=.5,this.clear()):t.t>t.tR+1.7&&this.clear()}shotBall(t,e,i){let n=this.body,s=e?-1:1,r=n.pos(n.rig.ix.neck_01),o=this.form||(this.form=(()=>{let d=(this.p.look.seed||1)%997/997,p=(this.p.look.seed||1)%613/613;return{y:(d-.5)*.1,z:(p-.5)*.07,x:(d*p-.25)*.06}})()),c=ga([[0,.1,-.7,.3],[.26,.07,-.66,.33],[.52,.09,-.26,.33+o.z],[.76,.1+o.x,.27+o.y,.215+o.z],[.88,.105+o.x,.46+o.y*.5,.235+o.z*.6],[1,.1,.695,.345]],i,[0,0,0]),l=zt(t.t,0,t.tR*.34),h=[r[0]*.6+c[0]*s,r[1]+c[1],r[2]+c[2]],u=ga([[0,-.85,-.05,.3],[.3,-.7,.05,.55],[.52,-.35,.45,.82],[.76,-.05,.86,.5],[.9,0,.72,.68],[1,0,.42,.9]],i,[0,0,0]),f=ga([[0,-.15,.45,.8],[.3,-.1,.75,.65],[.52,-.05,1,.05],[.76,0,.62,-.78],[.9,0,.9,-.42],[1,0,1,.05]],i,[0,0,0]);return t.hn=[u[0]*s,u[1],u[2]],t.hd=[f[0]*s,f[1],f[2]],t.gw=1-zt(i,.9,1),[0,1,2].map(d=>st(t.from[d],h[d],l))}do_fake(t,e){let i=Math.atan2(this.side*12.725-this.x,-this.z);this.yaw=Ce(this.yaw+Y(Ce(i-this.yaw),-12*e,12*e)),this.vx=Bt(this.vx,0,.06,e),this.vz=Bt(this.vz,0,.06,e),this.x+=this.vx*e,this.z+=this.vz*e,this.look=[this.side*12.725,3.048,0];let n=zt(t.t,.28,.48),s=.8*zt(t.t,.02,.22)*(1-n)+.24*n,r=this.shotHand;t.t>.27&&(this.an.rate=-.95),t.calc=()=>this.shotBall(t,r,s),this.body.grip(r,"ball"),this.body.grip(1-r,"ball"),t.t>t.T&&this.clear()}do_layup(t,e){let i=this.M,n=Math.min(1,t.t/t.T),s=t.hand,r=this.body,o=this.side;if(this.look=[o*12.725,3.048+.3,0],n<1){let u=this.herm(t,t.p0,t.v0,t.p1,t.v1,n,t.T);if(t.euro){let f=[-t.v1[1],t.v1[0]],d=Math.hypot(...f)||1,p=Math.sin(n*fe)*.42*t.euro*(1-n*.4);u[0]+=f[0]/d*p,u[1]+=f[1]/d*p}this.to(u[0],u[1],e)}else this.vx=Bt(this.vx,0,.35,e),this.vz=Bt(this.vz,0,.35,e),this.x+=this.vx*e,this.z+=this.vz*e;this.yaw=Ce(this.yaw+Y(Ce(t.yaw-this.yaw),-10*e,10*e));let c=i.ev.layup,l=this.an.time,h=$t((l-c.air[0])/(c.air[1]-c.air[0]));if(this.y=t.up*4*h*(1-h),t.nofoot=this.y>.01,!t.done&&n>=t.relU&&(t.done=!0,t.pend=!0,this.relErr=t.want===null?t.human?.06:t.err||0:t.want-t.T),!t.done||t.pend){let u=zt(t.t,0,.15);t.calc=()=>{let f=this.handsBall(s,zt(n,.45,.78));return[0,1,2].map(d=>st(t.from[d],f[d],u))}}r.grip(s,t.done?"follow":"ball"),r.grip(1-s,t.done?"rest":"ball"),l>c.air[1]+.16&&this.clear()}do_dunk(t,e){let i=this.M,n=this.body,s=this.side,r=s*12.725,o=t.hand,c=o?-1:1;this.look=[r,3.048,0];let l=Fd[t.kind]||Fd.one;if(t.stage==0&&t.t<t.TA){let h=t.t/t.TA,u=this.herm(t,t.p0,t.v0,t.pT,t.vT,h,t.TA);if(this.to(u[0],u[1],e),this.yaw=Ce(this.yaw+Y(Ce(t.yaw-this.yaw),-11*e,11*e)),this.pelFix=0,t.lob)t.ballc=null;else{let f=[l[0][1]*c,l[0][2],l[0][3]],d=zt(h,0,.8);t.ballc=[0,1,2].map(p=>st(t.from[p],f[p],d)),this.P=()=>this.gripAuto(t.ballc,o)}}else if(t.stage<=1){if(t.stage==0){t.stage=1;let x=i.ev[t.stand?"vert":"leap"];t.c0=this.an.time,this.an.rate=(x.air[1]-t.c0)*(t.stand?.55:.6)/t.tf,i.onTakeoff(this)}let h=$t((t.t-t.TA)/t.tf),u=t.pT,f=h*(1.08-.08*h);this.to(st(u[0],t.p1[0],f),st(u[1],t.p1[1],f),e),this.y=t.ys*(1-Math.pow(1-h,1.75)),this.pelFix=Bt(this.pelFix,1,.05,e),t.nofoot=!0;let d=t.spin*zt(h,.12,.92)*c;this.yaw=Ce(t.yaw+d);let p=this.hasBall;t.ballc=p?[0,2,0]:null,this.P=()=>{let x=zt(h,.8,1);if(n.spine(0,-.22*Math.sin(h*Pt)+.18*x,0),p){let g=n.toLocal([r-t.u[0]*.03,3.048+.135,-t.u[1]*.03]);t.ballc=ga([...l.map(m=>[m[0],m[1]*c,m[2],m[3]]),[1,g[0],g[1],g[2]]],h,[0,0,0]),this.gripAuto(t.ballc,o,t.two,x),h>.45&&this.pull(t.two?[0,1]:[o],zt(h,.45,.9),t)}else if(t.lob){let g=n.toLocal(i.ball.p);for(let m of[0,1]){let y=m?-1:1;this.reach(m,[Y(g[0],-.4,.4)+y*.13,Y(g[1],1.7,2.36),Y(g[2],.05,.5)],n.handQuat(m,[0,.9,.3],[-y*.4,.1,.8]),[y*.6,-.4,-.1],zt(h,0,.25),.03),n.grip(m,"splay")}}},h>=1&&(t.stage=2,t.t2=0,t.fin=!0)}else if(t.stage==2){t.t2+=e;let h=t.hang,u=Math.sin(t.t2*7)*.1*Math.exp(-t.t2*2);t.fin&&(t.fin=!1,t.ballc=null,i.onDunk(this,t)),this.pelFix=1,t.nofoot=!0,this.vx=this.vz=0,this.tilX=-.1-u*1.6,this.P=()=>{let f=t.two?[0,1]:[o],d=[-t.u[1],t.u[0]];n.spine(0,-.1,0);let p=n.rig.side[o],x=(p.la+p.lb)*.965*this.sc,g=[r-t.u[0]*(.2286+.02),3.048-.02,-t.u[1]*(.2286+.02)],m=.26+u*2.2,y=ee([-t.u[0]*m,-1,-t.u[1]*m]),_=[0,0,0];for(let b of f){let v=n.wpos(n.rig.side[b].arm);_=be(_,v,1/f.length)}let S=1-Math.pow(2,-e/.045),w=[0,1,2].map(b=>(g[b]+y[b]*(x+.06)-_[b])*S);this.shift(w);for(let b of f){let v=b?-1:1,M=(t.two?.13:.03)*v*(t.spin==Pt?-1:1),E=n.toLocal([r-t.u[0]*(.2286+.012)-d[0]*M,3.048+.02,-t.u[1]*(.2286+.012)-d[1]*M]);this.reach(b,[E[0],E[1]-.045,E[2]-.085],n.handQuat(b,[0,.45,.9],[0,-.9,.42]),[v*.6,-.7,-.2],1,.014,.02),n.grip(b,"rim")}if(this.pull(f,1,null),!t.two){let b=1-o,v=b?-1:1;this.reach(b,[v*.52,1.4,.1],null,[v*.6,-.5,-.3],.6,.07,.1)}},t.hp||(t.hp=1,this.an.play("vert",{at:i.ev.vert.air[0]+.16,rate:0,hl:.17,mir:o==0})),t.t2>h&&(t.stage=3,t.t3=0,t.vy=0,this.an.play("vert",{at:i.ev.vert.air[1]-.1,rate:0,hl:.14}))}else t.t3+=e,t.vy-=Dn*e,this.y=Math.max(0,this.y+t.vy*e),this.vx=Bt(this.vx,-t.u[0]*.5,.1,e),this.vz=Bt(this.vz,-t.u[1]*.5,.1,e),this.x+=this.vx*e,this.z+=this.vz*e,t.nofoot=this.y>.02,this.y<=0&&(t.land||(t.land=1,this.an.rate=1,i.sfx("land",[this.x,0,this.z],.9)),this.pelFix=Bt(this.pelFix,0,.05,e),t.t4=(t.t4||0)+e,t.t4>.34&&this.clear())}gripAuto(t,e,i=!1,n=0){let s=e?-1:1,r=this.body,o=n>0?ee([-s*.05,-.62,.3+.55*n]):ee([-s*.35,-.25,.55]);if(i)this.palm(0,t,ee([-.75,-.35-.4*n,.25]),[-.1,.55-.7*n,.7],[.8,-.3,-.2],1,.012),this.palm(1,t,ee([.75,-.35-.4*n,.25]),[.1,.55-.7*n,.7],[-.8,-.3,-.2],1,.012),r.grip(0,"ball"),r.grip(1,"ball");else{let c=t[1]>1.6;this.palm(e,t,c?o:ee([-s*.75,-.1,.35]),c?[0,.75-.95*n,.55]:[-s*.15,.45,.8],[s*.7,-.3,-.35],1,.012),r.grip(e,"ball"),t[1]<1.45?(this.palm(1-e,t,ee([s*.8,-.1,.3]),[s*.15,.45,.8],[-s*.8,-.4,-.2],zt(t[1],1.45,1.2),.02),r.grip(1-e,"ball")):(this.reach(1-e,[-s*.55,1.62,.18],null,[-s*.6,-.5,-.3],.55,.06,.1),r.grip(1-e,"flat"))}}do_jump(t,e){let i=this.M,n=this.body;t.face!==null&&(this.yaw=Ce(this.yaw+Y(Ce(t.face-this.yaw),-9*e,9*e)));let s=t.t-t.TA;if(s<0)this.vx=Bt(this.vx,t.vx,.08,e),this.vz=Bt(this.vz,t.vz,.08,e);else if(s<t.tf){if(!t.up){t.up=1;let o=i.ev.vert;this.an.rate=(o.air[1]-this.an.time)/t.tf,this.vx=t.vx,this.vz=t.vz}this.y=Math.max(0,t.v0*s-.5*Dn*s*s),this.pelFix=Bt(this.pelFix,1,.04,e),t.nofoot=!0}else if(t.dn||(t.dn=1,this.an.rate=1.35,this.y=0,i.sfx("land",[this.x,0,this.z],.45),this.vx*=.4,this.vz*=.4),this.pelFix=Bt(this.pelFix,0,.05,e),s>t.tf+.2){this.clear();return}this.x+=this.vx*e,this.z+=this.vz*e;let r=zt(s,-.05,.1)*(1-zt(s,t.tf*.86,t.tf+.02));this.look=i.ball.p,r>0&&!this.hasBall&&(this.P=()=>{let o=n.toLocal(i.ball.p),c=[Y(o[0],-.5,.5),Y(o[1],1.95,2.62),Y(o[2],.05,.55)];if(t.two)for(let l of[0,1]){let h=l?-1:1;this.reach(l,[c[0]+h*.12,Math.min(2.36,c[1]-.06),c[2]-.02],n.handQuat(l,[0,.9,.35],[-h*.35,.05,.9]),[h*.5,-.4,.2],r,.035,.05),n.grip(l,"splay")}else{let l=t.hand,h=l?-1:1;this.reach(l,[Y(c[0]+h*.03,-.55,.55),Math.min(2.44,c[1]),c[2]],n.handQuat(l,[0,.95,.25],[0,0,1]),[h*.5,-.4,.2],r,.028,.045),n.grip(l,"splay"),this.reach(1-l,[-h*.5,1.5,.15],null,[-h*.6,-.6,-.2],.5*r,.05,.08)}})}do_steal(t,e){let i=this.M,n=this.body,s=t.t/t.T,r=i.ball.holder,o=zt(s,0,.3)*(1-zt(s,.62,1));this.P=()=>{let c=n.toLocal(i.ball.p),l=c[0]>0?0:1,h=l?-1:1;n.spine(0,.2*o,0),this.reach(l,[Y(c[0],-.75,.75),Y(c[1]-.02,.45,1.5),Y(c[2]-.08,.2,.82)],n.handQuat(l,[-h*.35,-.1,.9],[-h*.6,.5,.2]),[h*.6,-.5,-.4],o,.022,.03),n.grip(l,"splay")},!t.hit&&s>.3&&r&&(t.hit=!0,i.trySteal(this,r)),s>=1&&this.act===t&&(this.act=null)}do_emote(t,e){this.vx=Bt(this.vx,0,.1,e),this.vz=Bt(this.vz,0,.1,e),this.x+=this.vx*e,this.z+=this.vz*e,t.face!==void 0&&(this.yaw=id(this.yaw,t.face,.12,e)),(t.t>t.T||this.an.time>=this.an.endT-.02)&&this.clear()}emote(t,e=2.2,i={}){this.act||this.hasBall||(this.setAct({type:"emote",T:e,...i}),this.an.play(t,{at:i.at||0,rate:i.rate||1,hl:.14,mir:Math.random()<.5}))}finishBall(){let t=this.act;if(!t||!this.hasBall||!t.calc||this.pas)return;let e=t.calc(),i=this.body,n=this.shotHand??1;this.bal=e;for(let s of[n,1-n]){let r=i.rig.side[s],o=s?-1:1,c=1;if(t.type=="shot"||t.type=="fake"?s==n?c=this.holdOn(t,s,e,t.hn,t.hd,[o*.3,-.55,.62*zt(t.t/t.tR,.3,.7)-.12],c):(c*=t.gw,c>.01&&(c=this.holdOn(t,s,e,[-o*.96,.02,.18],[-o*.05,.93,.3],[o*.75,-.55,.18],c))):(s!=n&&(c*=t.type=="layup"?1-zt(t.t/t.T,.55,.75):1),c>.01&&(c=this.holdOn(t,s,e,ee(pe(e,i.palmLocal(s))),this.dirOf(s),this.pole(s),c))),c>.01){let l=this.arm[s];l.p=i.pos(r.hand),l.q=Array.from(i.gq.subarray(r.hand*4,r.hand*4+4)),l.w=c,l.lp=[o*.4,-.6,.3]}}this.M.ball.set(i.toWorld(e)),t.pend&&(t.pend=!1,t.calc=null,this.M.releaseShot(this,t))}holdOn(t,e,i,n,s,r,o){let c=this.body,l=c.rig.side[e],h=ee(n),u=yr/this.sc,f=t.hg&&t.hg[e],d=zt(t.t,0,.13),p=c.handQuat(e,s,h),[x,g,m]=l.palm,[y,_,S,w]=p,b=2*(_*m-S*g),v=2*(S*x-y*m),M=2*(y*g-_*x),E=[i[0]-h[0]*u-(x+w*b+_*M-S*v),i[1]-h[1]*u-(g+w*v+S*b-y*M),i[2]-h[2]*u-(m+w*M+y*v-_*b)];if(d<1)if(f&&f.r){if(E=E.map((A,P)=>i[P]+st(f.r[P],A-i[P],d)),o=st(f.w,o,d),f.q){let A=0;for(let C=0;C<4;C++)A+=f.q[C]*p[C];let P=A<0?-1:1;p=[0,1,2,3].map(C=>st(f.q[C]*P,p[C],d));let L=Math.hypot(...p);p=p.map(C=>C/L)}}else o*=d;return c.armIK(e,E,r,o,p),o}dirOf(t){let e=this.body,i=e.rig.side[t],n=e.gq,s=i.hand*4,[r,o,c]=i.d,l=n[s],h=n[s+1],u=n[s+2],f=n[s+3],d=2*(h*c-u*o),p=2*(u*r-l*c),x=2*(l*o-h*r);return[r+f*d+h*x-u*p,o+f*p+u*d-l*x,c+f*x+l*p-h*d]}};var Ud={top:[8.6,0],slotL:[8,-3.5],slotR:[8,3.5],wingL:[5.7,-5.6],wingR:[5.7,5.6],corL:[.55,-7],corR:[.55,7],dunkL:[.9,-3.5],dunkR:[.9,3.5],elbL:[4.4,-2.7],elbR:[4.4,2.7]},Wh=class{constructor(t){this.h=t,this.reset()}reset(){this.t=Rt(.05,.25),this.mode=null,this.mt=0,this.fool=null,this.bite=0,this.gam=0,this.spot=null,this.sT=0,this.cut=null,this.jt=null,this.push=void 0,this.noise=te()*.05,this.dir=0,this.stall=0,this.rb=null,this.shotRef=null}},Ea=class{constructor(t,e){this.M=t,this.t=e,this.play=null,this.pt=0,this.man=[0,1,2,3,4],this.helper=null,this.next=0;for(let i of t.squad[e])i.ai=new Wh(i);this.lastPlays=[],this.pref=null}get P(){return this.M.on[this.t]}get O(){return this.M.on[1-this.t]}get s(){return this.M.dir[this.t]}human(t){return!!this.M.user(t)}at(t,e,i=this.s){return[i*(12.725-t),e]}reset(t,e){this.off=t,this.how=e,this.play=null,this.pt=0,this.helper=null,this.hedge=null,this.next=Rt(.8,2.2),this.fcT=!1;for(let i of this.P)i.ai.reset(),i.scr=!1,i.hup=0,i.chg=!1,i.it.stance=0,i.it.face=null;t||this.assign(e=="inb"||e=="basket"||e=="tip")}assign(t){if(t){this.man=[0,1,2,3,4];return}let e=this.P,i=this.O,n=-this.s,s=1e9,r=[0,1,2,3,4],o=(c,l,h,u)=>{if(!(u>=s)){if(c==5){s=u,r=h.slice();return}for(let f=0;f<5;f++)if(!l[f]){l[f]=1,h[c]=f;let d=i[f];o(c+1,l,h,u+pt(e[c].x,e[c].z,d.x,d.z)**1.3+Math.abs(c-f)*2.2),l[f]=0}}};o(0,[],[],0),this.man=r}manOf(t){let e=this.P.indexOf(t);return this.O[this.man[e]]}defOf(t){let e=this.O.indexOf(t),i=this.man.indexOf(e);return this.P[i]}go(t,e,i,n={}){e=Y(e,-14.325-.8,14.325+.8),i=Y(i,-7.62-.6,7.62+.6);let s=e-t.x,r=i-t.z,o=Math.hypot(s,r),c=t.it;if(c.face=n.face===void 0?null:n.face,c.stance=n.stance||0,o<(n.r||.22))return c.x=c.z=0,c.sprint=!1,!0;let l=Math.min(1,o/(.3+t.speed*.2))*(n.m||1);if(s/=o,r/=o,!n.noavoid)for(let h of this.M.all){if(h===t||h===n.ign)continue;let u=h.x+h.vx*.12-t.x,f=h.z+h.vz*.12-t.z,d=Math.hypot(u,f);if(d>1.35||d<.05)continue;let p=(u*s+f*r)/d;if(p<.45||d>o)continue;let x=u*-r+f*s>0?-1:1,g=(1.35-d)/1.35*1.25*p,m=s+-r*x*g,y=r+s*x*g,_=Math.hypot(m,y)||1;s=m/_,r=y/_}return c.x=s*l,c.z=r*l,c.sprint=!!n.sprint&&o>(n.sd||1.1),!1}think(t){let e=this.M,i=e.phase;if(this.pt+=t,i=="pre"||i=="tip"||i=="ft"||i=="brk"||i=="dead"||i=="over")return;this.off=e.poss==this.t;for(let r of this.P){let o=r.ai;o.t-=t,o.mt+=t,o.gam>0&&(o.gam-=t),this.off&&r.it.stance==2&&!this.human(r)&&(r.it.stance=0)}let n=e.flt,s=e.ball;if(i=="live"&&!s.holder&&n&&(n.type=="loose"||n.type=="shot")){this.board(t,n);return}this.off?this.offence(t):this.defence(t)}offence(t){let e=this.M,i=this.s,n=e.ball,s=e.flt,r=e.phase=="inb"?e.inb:null,o=n.holder&&n.holder.team==this.t?n.holder:s&&s.type=="pass"?s.to:null;if(this.H=o,r){let h=r.by,u=r.to;for(let f of this.P)if(!(f===h||this.human(f)&&!(f===u&&!r.live)))if(f===u)if(r.live){let d=r.x-Math.sign(r.x)*4.6,p=Y(r.z*2.3+Math.sin(e.time*1.3)*.6,-5,5);this.go(f,d,p,{r:.4,sprint:pt(f.x,f.z,d,p)>4,face:pt(f.x,f.z,d,p)<2.5?Math.atan2(h.x-f.x,h.z-f.z):null})}else{let d=r.t,p=Math.atan2(h.x-f.x,h.z-f.z),x=d<.5?-1:d<1.4?1.15:0;this.go(f,f.x+(h.x-f.x)*.18*x,f.z+(h.z-f.z)*.18*x,{r:.3,face:p,sprint:x>1})}else r.live?this.toSpot(f,t,h,!1):this.idle(f,h);return}if(!o)return;let c=e.trans>0&&i*o.x<12.725-6.5,l=i*o.x>1;l&&!c&&!this.fcT&&(this.fcT=!0,this.next=Math.max(this.next,this.pt+Rt(.5,2.7))),!c&&l&&!this.play&&this.pt>this.next&&e.sc>5&&!o.act&&this.call(o),this.play&&this.runPlay(t,o);for(let h of this.P)if(!(h===o||this.human(h))){if(h.ai.cut){this.runCut(h,t,o);continue}this.play&&this.play.busy&&this.play.busy.has(h)||(c?this.lane(h,o):this.toSpot(h,t,o,!0))}o&&!this.human(o)?n.holder===o?this.ballAI(o,t,c):s&&s.type=="pass"&&!o.act&&this.meet(o,s):o&&s&&s.type=="pass"&&this.human(o)}idle(t,e){t.it.x=t.it.z=0,t.it.sprint=!1,t.it.face=Math.atan2(e.x-t.x,e.z-t.z)}meet(t,e){let i=this.M,n=pt(t.x,t.z,e.x,e.z);this.go(t,e.x,e.z,{r:.12,noavoid:!0,sprint:n>1.2,face:n<1.4?Math.atan2(i.ball.s.x-t.x,i.ball.s.z-t.z):null})}lane(t,e){let i=this.s,n=this.P.indexOf(t),s=t.p.pos=="C"||t.p.pos=="PF",r;s&&!this.P.some(h=>h!==t&&h!==e&&(h.p.pos=="C"||h.p.pos=="PF")&&i*h.x>i*t.x)?r=[.9,t.z>0?1.9:-1.9]:s?r=[8.2,t.z>0?2.8:-2.8]:r=[t.r.thr>74?.8:2.2,(t.z>=0?1:-1)*(t.r.thr>74?6.95:4.2)];let o=this.P.filter(h=>h!==t&&h!==e&&!(h.p.pos=="C"||h.p.pos=="PF"));!s&&o.length&&o[0]!==t&&Math.sign(o[0].z)==Math.sign(t.z)&&this.P.indexOf(o[0])<n&&(r[1]*=-1);let[c,l]=this.at(...r);this.go(t,c,l,{r:.4,sprint:!0})&&this.idle(t,e)}shape(t){let e=12.725-this.s*t.x,i=t.z;e>9.8&&(e=8.8,i*=.4);let n=i>=0?1:-1,s=Math.abs(i),r=c=>c+(n>0?"R":"L"),o=c=>c+(n>0?"L":"R");return e<5.4&&s<5.2?null:s>5&&e<2.8?[r("wing"),"top",o("wing"),o("dunk"),o("cor")]:s>3.4?[r("cor"),o("slot"),o("cor"),o("dunk"),o("wing")]:[o("cor"),r("cor"),o("wing"),o("dunk"),r("wing")]}space(t){let e=this.M;this.spT=e.time+.4,this.spH=t,this.spB=this.play&&this.play.busy?this.play.busy.size:0;let i=this.P.filter(u=>u!==t&&!this.human(u)&&!u.ai.cut&&!(this.play&&this.play.busy&&this.play.busy.has(u))),n=this.shape(t);if(!n){if(i.every(u=>u.ai.spot))return;n=["corL","corR","wingL","dunkR","wingR"]}let s=u=>u.p.pos=="C"||u.p.pos=="PF"&&u.r.thr<70,r=i.some(u=>s(u)&&u.r.thr<72);for(n=n.slice(),r?i.length<4&&!i.some(s)&&(n=n.filter(u=>u[0]!="d")):n=n.filter(u=>u[0]!="d"),n=n.slice(0,Math.max(i.length,1));n.length<i.length;)n.push("elbL");let o=(u,f)=>{let[d,p]=this.at(...Ud[f]),x=pt(u.x,u.z,d,p)*.2-(u.ai.spot==f?1:0),g=s(u),m=u.r.thr;return f[0]=="d"||f[0]=="e"?x+=g?-.6:2.4:x+=g?m>74?.3:2:f[0]=="c"?-(m-76)*.025:0,x},c=1e9,l=null,h=(u,f,d,p)=>{if(!(p>=c)){if(u==i.length){c=p,l=d.slice();return}for(let x=0;x<n.length;x++)f>>x&1||(d[u]=n[x],h(u+1,f|1<<x,d,p+o(i[u],n[x])+8))}};h(0,0,[],0),l&&i.forEach((u,f)=>{u.ai.spot=l[f]})}toSpot(t,e,i,n){let s=t.ai,r=this.M,o=this.s;s.sT-=e,(r.time>=(this.spT||0)||this.spH!==i||!s.spot||(this.play&&this.play.busy?this.play.busy.size:0)!=this.spB)&&this.space(i),s.spot||(s.spot="top");let[c,l]=this.at(...Ud[s.spot]),h=pt(t.x,t.z,c,l),u=Math.sin(r.time*.7+t.p.num)*.35,f=Math.cos(r.time*.6+t.p.num)*.45,d=this.go(t,c+u*(h<1?1:0),l*(Math.abs(l)>6,1)+(Math.abs(l)>6.5?0:f*(h<1?1:0)),{r:.35,sprint:h>6.5,m:h>3?1:.72,face:h<1.8?Math.atan2(i.x-t.x,i.z-t.z):null});if(n&&d&&r.phase=="live"&&!s.cut&&r.trans<=0&&i.act==null){let p=this.M.coach[1-this.t].defOf(t);if(p){let x=t.rim,g=pt(p.x,p.z,t.x,t.z),m=pt(p.x,p.z,this.s*12.725,0)<x-.2,y=this.P.some(S=>S.ai.cut),_=(.02+(g>2.8?.05:0)+(m?0:.2)+(p.ai.fool?.1:0))*e*(t.r.iq/80);!y&&x>4&&Math.random()<_*2&&(s.cut={t:0,st:0})}}}runCut(t,e,i){let n=t.ai.cut,s=this.s;n.t+=e;let r=s*(12.725-.9),o=Y(t.z*.15,-1,1);if(n.st==0){let c=pt(t.x,t.z,r,o);this.go(t,r,o,{r:.7,sprint:!0}),t.wantBall=!0,(c<1||n.t>1.9)&&(n.st=1,n.t=0,t.wantBall=!1)}else t.ai.cut=null,t.ai.spot=null,t.ai.sT=0;this.M.ball.holder!==i&&n.t>.4&&(t.ai.cut=null)}call(t){let e=this.M,i=this.P.filter(f=>f!==t),n=i.filter(f=>f.p.pos=="C"||f.p.pos=="PF").sort((f,d)=>d.r.str+d.r.dnk-f.r.str-f.r.dnk),s=n[0]||i[i.length-1];if(this.human(t)){this.next=this.pt+1.5;return}let o={pnr:3.2+(t.r.hnd-75)*.05,iso:(t.r.hnd+Math.max(t.r.ins,t.r.mid)-152)*.05+.4,post:Math.max(0,(s.r.ins-74)*.1)+(s.p.arch=="bst"?.7:0),pin:1.3,motion:1.5};e.sc<10&&(o.post*=.4,o.pin*=.4,o.iso+=.9);let c=i.slice().sort((f,d)=>d.r.hnd+d.r.ins*.6-f.r.hnd-f.r.ins*.6)[0],l=0;for(let f in o)l+=o[f]=Math.max(.05,o[f]);let h=Math.random()*l,u="pnr";for(let f in o)if(h-=o[f],h<=0){u=f;break}this.start(u,t,s)}start(t,e,i,n={}){let s=this.M;this.play={k:t,t:0,st:0,H:e,busy:new Set,...n};let r=this.play;if(t=="pnr"){r.scr=i,r.busy.add(i),i.ai.cut=null;let o=s.coach[1-this.t].defOf(e);r.D=o,r.side=n.side||(Math.abs(e.z)>2.2?-Math.sign(e.z):Math.random()<.5?1:-1)}else if(t=="post")r.big=i,r.busy.add(i),r.zs=e.z>=0?1:-1,Math.abs(e.z)<1.2&&(r.zs=i.z>=0?1:-1);else if(t=="pin"){let o=this.P.filter(c=>c!==e&&c!==i).sort((c,l)=>l.r.thr-c.r.thr);r.sh=o[0],r.scr=i,r.busy.add(i),r.busy.add(r.sh),r.zs=r.sh.z>=0?1:-1,Math.abs(e.z)>2.4&&(r.zs=-Math.sign(e.z))}else r.end=t=="iso"?5.5:2.6;this.M.emit("play",{t:this.t,k:t})}stop(){let t=this.play;if(t){t.scr&&(t.scr.scr=!1),t.big&&(t.big.posting=!1);for(let e of t.busy)e.ai.spot=null,e.ai.sT=0}this.play=null,this.next=this.pt+Rt(.5,1.4)}runPlay(t,e){let i=this.M,n=this.play,s=this.s,r=s*12.725;if(n.t+=t,n.k=="pnr"){let o=n.scr;if(e!==n.H||e===o){this.stop();return}let c=n.D&&pt(n.D.x,n.D.z,e.x,e.z)<4.5?n.D:i.near(e)[0];if(n.st==0){let l=r-e.x,h=-e.z,u=Math.hypot(l,h)||1,f=l/u,d=h/u,p=-d,x=f,g=n.side*(x>0?1:-1),m=(c?c.x:e.x+f*1.4)+p*g*.62-f*.1,y=(c?c.z:e.z+d*1.4)+x*g*.62-d*.1;n.n=[p*g,x*g];let _=pt(o.x,o.z,m,y);if(this.human(o)){this.stop();return}this.go(o,m,y,{r:.28,sprint:_>2,ign:c,face:_<1.6?Math.atan2(e.x-o.x,e.z-o.z):null}),_<.42||n.t>3.6&&_<1?(n.st=1,n.t=0,o.scr=!0,o.it.x=o.it.z=0,i.emit("screen",{S:o,H:e})):n.t>4.5&&this.stop()}else if(n.st==1){o.it.x=o.it.z=0,o.it.sprint=!1,o.it.face=Math.atan2(e.x-o.x,e.z-o.z),n.go=!0;let l=pt(e.x,e.z,r,0)<pt(o.x,o.z,r,0)-.1||(e.x-o.x)*n.n[0]+(e.z-o.z)*n.n[1]>.75,h=this.human(e)?3.2:1.8;(l||n.t>h||e.act)&&(n.st=2,n.t=0,o.scr=!1,n.pop=o.r.thr>76&&Math.random()<.65,o.ai.spot=null)}else{if(n.pop){let[l,h]=this.at(7.9,-n.side*2.6*(s>0,1));this.go(o,l,h,{r:.4,sprint:!0,face:null})}else{let l=r-s*1,h=Y(o.z*.25,-1.1,1.1);this.go(o,l,h,{r:.6,sprint:!0,ign:c})}o.wantBall=n.t<1.6,(n.t>2.2||e!==n.H)&&(o.wantBall=!1,this.stop())}}else if(n.k=="post"){let o=n.big;if(e===o){o.posting=!0,n.busy.delete(o),n.t>9&&this.stop();return}let[c,l]=this.at(2.3,n.zs*2.9),h=pt(o.x,o.z,c,l);if(this.human(o)){this.stop();return}this.go(o,c,l,{r:.35,sprint:h>3,face:h<1.5?Math.atan2(e.x-o.x,e.z-o.z):null}),h<.8&&(o.wantBall=!0,n.set=(n.set||0)+t),n.entry=o,(n.t>5||n.set>2.4)&&(o.wantBall=!1,this.stop())}else if(n.k=="pin"){let o=n.scr,c=n.sh;if(e===c||e===o||this.human(c)||this.human(o)){this.stop();return}let[l,h]=this.at(4.6,n.zs*4.7),[u,f]=this.at(1.4,n.zs*5.4),[d,p]=this.at(7.6,n.zs*3.9);n.st==0?(this.go(o,l,h,{r:.3,sprint:!0}),this.go(c,u,f,{r:.5,sprint:!0}),(pt(o.x,o.z,l,h)<.5&&pt(c.x,c.z,u,f)<.9||n.t>3)&&(n.st=1,n.t=0,o.scr=!0)):n.st==1&&(o.it.x=o.it.z=0,o.it.face=Math.atan2(c.x-o.x,c.z-o.z),this.go(c,d,p,{r:.3,sprint:!0,ign:o,face:pt(c.x,c.z,d,p)<1.6?Math.atan2(e.x-c.x,e.z-c.z):null}),c.wantBall=n.t>.4,n.t>1.9&&(c.wantBall=!1,o.scr=!1,this.stop()))}else(n.t>n.end||e!==n.H)&&this.stop()}kindAt(t,e=t.x,i=t.z){let n=pt(e,i,t.side*12.725,0);return n<2?"layup":cs(e,i,t.side)?"three":n<4&&t.r.ins>t.r.mid?"floater":"mid"}ev(t,e){let i=this.M,n=this.kindAt(t),s=t.rim;e===void 0&&(e=n=="layup"?i.contest(t,.1).c:this.look(t));let r=i.prob(t,n,s,e);return n=="layup"&&t.r.dnk>70&&(r=Math.min(.95,r+.1)),(n=="three"||n=="mid")&&(r*=1-Math.min(.22,t.speed*.05)),r*(n=="three"?3:2)}look(t){let i=1,n=t.side,s=n*12.725-t.x,r=-t.z,o=Math.hypot(s,r)||1;for(let c of this.O){if(c.stun>0)continue;let l=c.x-t.x,h=c.z-t.z,u=Math.hypot(l,h)||.1;if(u>5)continue;let f=Y(-(c.vx*l+c.vz*h)/u,-1.5,5),d=Math.max(0,Math.min(u-1,.5*Math.max(f,1.4)*.46+.75)),p=Math.max(.6,u-d),x=(l*s+h*r)/(u*o);i*=1-Math.min(.97,zt(p,1.95,.5)*(.34+.66*$t((x+.55)/1.3))*(.62+.38*c.r.pd/99))}return 1-i}passEV(t,e){let i=this.M,[n,s]=i.near(e),r=this.kindAt(e),o=e.rim,c=pt(t.x,t.z,e.x,e.z)/12,l=1-$t((s-.9)/(r=="layup"?2:1.9));n&&r=="layup"&&pt(n.x,n.z,e.side*12.725,0)>o+.3&&(l*=.45);let h=i.prob(e,r,o,l*.85);e.wantBall&&o<4&&(h+=.06);let u=$t(i.passLine(t,e)+te()*.13*(1.25-t.r.iq/99)),f=h*(r=="three"?3:2);return{v:f*Math.pow(u,1.25)-(1-u)*.55,line:u,raw:f,o:e,nd:s}}fire(t,e={}){let i=this.M,n=t.rim;if(!e.kind&&n<4.1){let o=this.kindAt(t);if(n<2.5||o=="layup"){let[c,l]=i.near(t);this.finish(t,c,l);return}if(o=="floater"){t.layup({kind:t.p.pos=="C"||t.p.pos=="PF"?"hook":"floater"});return}}let s=i.contest(t).c,r=st(.075,.028,Math.pow(t.r.thr/99,1.4))*(1+s);t.shoot({...e,quick:s>.45||i.sc<2||i.clock<1.2}),t.act&&(t.act.err=te()*r)}ballAI(t,e,i){let n=this.M,s=t.ai,r=this.s,o=r*12.725,c=t.rim,l=n.near(t),h=l[0],u=l[1];if(t.pas)return;if(t.act){let m=t.act;if(m.type=="layup"&&!m.done&&m.t/m.T>.35&&m.t/m.T<.8&&!s.dump&&(s.dump=!0,n.contest(t).c>.72)){let _=this.P.filter(S=>S!==t).map(S=>this.passEV(t,S)).sort((S,w)=>w.v-S.v)[0];_&&_.v>1.15&&_.line>.7&&Math.random()<t.r.iq/125&&t.pass(_.o,"chest")}return}s.dump=!1;let f=Math.min(n.sc,n.clock+.3),d=1-$t((f-2.5)/13.5),p=st(1.1,.45,Math.pow(d,1.5))+s.noise+(n.sc>16&&n.trans<=0?.09:0),x=t.it;if(x.stance=0,x.face=null,n.reb===t&&c<2.6&&s.mt<9&&s.t<=0){s.t=.2;let m=n.contest(t).c;if(m<.8||f<2){t.r.dnk>72&&m<.55?t.dunk({}):t.layup({});return}}if(!t.dr.live&&!t.dr.dead){if(x.x=x.z=0,x.face=Math.atan2(o-t.x,-t.z),r*t.x<1){this.advance(t,i);return}if(s.hold=(s.hold||0)+e,s.t>0)return;s.t=Rt(.1,.2);let m=this.ev(t),y=p-(t.catchShot&&u>2?.1:0);if(m>y&&c<8.9){s.hold=0,this.fire(t);return}let _=this.bestPass(t);if(_&&_.v>Math.max(p-.04,m+.1)&&_.line>.6){s.hold=0,this.give(t,_);return}if(u<1.6&&t.r.thr>74&&c<8.4&&Math.random()<.1&&!t.dr.dead&&m>.8){t.fake(),s.mode="drive",s.mt=0,s.t=.5;return}if(s.hold>(s.hd||(s.hd=Rt(.3,1.05)))){s.hd=0,s.hold=0;let S=this.laneOpen(t);if(u>1.1&&Math.random()<(S>.5?.72:.22)||d>.6)s.mode="drive";else if(_&&_.line>.72&&Math.random()<.62){this.give(t,_);return}else s.mode="survey",s.sv=Rt(.9,2.8);s.mt=0,t.startDribble()}return}if(t.dr.dead){if(x.x=x.z=0,x.face=Math.atan2(o-t.x,-t.z),s.t>0)return;s.t=Rt(.12,.25);let m=this.ev(t),y=this.bestPass(t);if(m>p-.1||f<1.2||s.mt>2.5&&m>.6){this.fire(t);return}y&&y.line>.5&&this.give(t,y);return}if(t.posting){this.postUp(t,e,h,u,p);return}if(i||r*t.x<1.5){this.advance(t,i);return}let g=this.play&&this.play.H===t?this.play:null;if(f<1.5&&s.t<=0){s.t=.1,c<3.6&&t.speed>2?this.finish(t,h,u):this.fire(t);return}if(s.t<=0){s.t=Rt(.13,.26)*(1.3-t.r.iq/250);let m=this.ev(t),y=this.bestPass(t),_=t.speed<2.6;if(m>p+(_?0:.1)&&c<8.8&&c>2.2){this.fire(t,t.speed>2.5&&u<1.6?{kind:"fade",...this.away(t,h)}:{});return}if(y&&y.v>Math.max(p-(y.o.wantBall?.12:0),m+.1)&&y.line>.58&&(s.mt>.5||y.v>1.3)){this.give(t,y);return}if(g&&g.k=="post"&&g.entry&&g.entry.wantBall){let S=this.passEV(t,g.entry);if(S.line>.62){this.give(t,S),g.entry.posting=!0;return}}if(y&&(!s.mode||s.mode=="survey")&&!(g&&g.k!="motion")&&s.mt>.8&&y.line>.8&&y.v>m-.05&&Math.random()<.16+t.r.pas/700){this.give(t,y);return}if(s.mode||(s.mode="survey",s.mt=0,s.sv=Rt(1.2,3.8)),s.mode=="survey"){let S=g&&g.k,w=s.mt>(s.sv||2)||d>.6;if(S=="pnr")g.st>=1&&(s.mode="pnr",s.mt=0);else if(S=="iso"&&s.mt>.8||w&&!(S=="post"&&g.t<3.2)&&(d>.5||this.laneOpen(t)>.5||Math.random()<.14))s.mode="drive",s.mt=0,s.stall=0;else if(w&&y&&y.line>.8&&Math.random()<.35){this.give(t,y);return}}}if(s.mode=="pull"&&s.mt>.55&&(s.mode="survey",s.mt=0),s.mode=="drive")this.drive(t,e,h,u,p);else if(s.mode=="pnr"&&g&&g.k=="pnr"){let m=g.scr,y=m.x+g.n[0]*1+(o-m.x)*.05,_=m.z+g.n[1]*1;g.st==2||pt(t.x,t.z,y,_)<.8?(s.mode="drive",s.mt=0,s.stall=0,s.dir=0):(((y-t.x)*Math.cos(t.yaw)-(_-t.z)*Math.sin(t.yaw)>0?0:1)!=t.hand&&!t.dr.mv&&s.mt<.4&&t.move("cross"),this.go(t,y,_,{r:.2,sprint:s.mt>.25,ign:m})),s.mt>2.2&&(s.mode=null)}else this.survey(t,e,h,u,g)}away(t,e){if(!e)return{dx:0,dz:0};let i=t.x-e.x,n=t.z-e.z,s=Math.hypot(i,n)||1;return{dx:i/s,dz:n/s}}bestPass(t){let e=null;for(let i of this.P){if(i===t||i.stun>0||i.act&&i.act.type!="jump"||this.s*i.x<.4)continue;let n=this.passEV(t,i);this.human(i)&&(n.v+=0),(!e||n.v>e.v)&&(e=n)}return e}give(t,e){let i=this.M,n=e.o,s=pt(t.x,t.z,n.x,n.z),r="chest",o=this.s,c=i.near(t)[1];n.wantBall&&n.r.dnk>76&&n.rim<4.2&&n.speed>2.6&&o*(o*12.725-n.x)>0&&s>3.5&&Math.random()<.35&&i.near(n)[1]>.9&&this.oop(t,n)||(i.passLine(t,n)<.75?i.passLine(t,n,"lob")>.8&&s>4?r="lob":n.rim<4&&(r="bounce"):(n.rim<4.5&&Math.random()<.45||c<1.1&&Math.random()<.35)&&(r="bounce"),t.pass(n,r),t.ai.mode=null)}oop(t,e){return e.act||e.r.dnk<60||e.rim>4.8||e.rim<1.2||(e.dunk({kind:"lob",lob:!0}),!e.act)?!1:(t.pass(e,"oop"),!0)}advance(t,e){let i=this.M,n=this.s,s=n*12.725,r=t.ai,o=t.rim,c=this.M.on[1-this.t];if(!t.dr.live&&!t.dr.dead&&t.startDribble(),r.push===void 0&&(r.push=Math.random()<.12+t.r.spd/400),e&&!r.push&&c.filter(f=>pt(f.x,f.z,s,0)<o-.6).length>=2&&(i.trans=e=0),e){let f=c.filter(g=>pt(g.x,g.z,s,0)<o-.6).length,d=this.P.filter(g=>g!==t&&pt(g.x,g.z,s,0)<o-2.5);if(r.t<=0){r.t=.22;let g=d.map(m=>this.passEV(t,m)).sort((m,y)=>y.v-m.v)[0];if(g&&g.line>.72&&(g.nd>2.2||g.o.rim<o-6)&&g.v>.85&&Math.random()<.5+t.r.pas/300){this.give(t,g);return}if(o<8.2&&o>6.9&&i.near(t)[1]>2.6&&t.r.thr>80&&Math.random()<.25){this.fire(t);return}}if(f<=1&&o<9||f==0){r.mode="drive",r.mt=0,this.drive(t,1/60,...i.near(t),.9);return}let[p,x]=this.at(o>11?9:7.6,t.z*.6);this.go(t,p,x,{r:.6,sprint:!0}),n*t.x>12.725-8.2&&(i.trans=0);return}let[l,h]=this.at(8.9,Y(t.z*.5,-2.4,2.4)),u=i.bc>4.5||n*t.x<0&&i.pressure(t)>.3;this.go(t,l,h,{r:.4,sprint:u,m:.92}),i.pressure(t)>.5&&r.t<=0&&t.dr.live&&(r.t=.9,t.move(Hi(["cross","behind","btl"])))}survey(t,e,i,n,s){let r=this.M,o=t.ai,c=this.s,l=s&&s.k=="pnr"?Y(-s.side*(c>0,1)*1.6,-3,3):Math.sin(r.time*.35+t.p.num)*2.6,[h,u]=this.at(Y(8.8,7.8,9.5),l),f=pt(t.x,t.z,h,u);this.go(t,h,u,{r:.5,m:.62,face:Math.atan2(c*12.725-t.x,-t.z)}),f<.6&&(t.it.face=Math.atan2(c*12.725-t.x,-t.z)),!t.dr.mv&&t.cool<=0&&Math.random()<e*.75&&t.move(Hi(["cross","btl","btl","hesi","behind"]))}laneOpen(t){let e=t.side*12.725-t.x,i=-t.z,n=Math.hypot(e,i)||1,s=e/n,r=i/n,o=1;for(let c of this.O){let l=c.x-t.x,h=c.z-t.z,u=l*s+h*r;if(u<.1||u>n+.5)continue;let f=Math.abs(l*r-h*s),d=.75+Math.min(1.4,u*.28)*.7;o=Math.min(o,$t((f-.25)/d))}return o}drive(t,e,i,n,s){let r=this.M,o=t.ai,c=this.s,l=c*12.725,h=t.rim,u=(l-t.x)/(h||1),f=-t.z/(h||1),d=h<6.5?this.wall(t):0;if(o.t<=0&&h<7&&o.mt>.25){o.t=.11;let w=2*r.prob(t,h<2.6?"layup":"floater",h,Math.max(d,.15)),b=this.bestPass(t);if(b&&b.line>.6&&b.v>Math.max(.95,w-.03+(h<3?.08:0))&&Math.random()<.52+t.r.pas/250){this.give(t,b);return}}if((h<3.75&&t.speed>1.6||h<2.2)&&(h<2.9+t.speed*.14||d>.7)){this.finish(t,i,n);return}let p=u,x=f,g=null,m=9;for(let w of this.O){let b=w.x-t.x,v=w.z-t.z,M=Math.hypot(b,v);M>2.6||(b*u+v*f)/(M||1)<.25||M<m&&(m=M,g=w)}if(g){let w=g.x+g.vx*.15-t.x,b=g.z+g.vz*.15-t.z,v=w*-f+b*u,M=v>0?-1:1;Math.abs(v)<.3&&o.dir&&(M=o.dir),(!o.dir||Math.abs(v)>.45)&&(o.dir=M),M=o.dir;let E=zt(m,2.5,1)*1.15;p=u+-f*M*E,x=f+u*M*E;let A=Math.hypot(p,x);if(p/=A,x/=A,!t.dr.mv&&t.cool<=0&&m<1.75&&o.t<.1){let P=-f*M*-Math.cos(Math.atan2(u,f))+u*M*Math.sin(Math.atan2(u,f))>0,L=t.hand==1==P,C=Math.random();L?C<.18+t.r.hnd/500&&t.move(Hi(["hesi","inout","hesi"])):t.move(C<.55?"cross":C<.78?"behind":t.r.hnd>78?"spin":"btl"),o.t=.22}}let y=t.vx*u+t.vz*f;if(o.stall=y<1?o.stall+e:Math.max(0,o.stall-e*2),o.stall>.55&&o.mt>.7){o.stall=0;let w=h<8.6&&h>2.6,b=this.ev(t);if(w&&b>s-.16&&Math.random()<.75){if(Math.random()<t.r.hnd/160&&n<1.4&&t.cool<=0){t.move("step"),o.mode="pull",o.mt=0,o.t=.26;return}this.fire(t,n<1.3?{kind:"fade",...this.away(t,i)}:{});return}let v=this.bestPass(t);if(v&&v.line>.65&&Math.random()<.8){this.give(t,v);return}o.mode="survey",o.mt=0;return}if(o.mode=="pull")return;let _=t.x+p*3,S=t.z+x*3;t.it.x=p,t.it.z=x,t.it.sprint=!0,t.it.face=null,Math.abs(S)>7.62-.6&&(t.it.z*=.3),c*_>14.325-.7&&h>1.5&&(t.it.x*=.3),o.mt>4.5&&(o.mode="survey",o.mt=0)}wall(t){let e=t.side*12.725-t.x,i=-t.z,n=Math.hypot(e,i)||1,s=0;for(let r of this.O){let o=r.x-t.x,c=r.z-t.z,l=(o*e+c*i)/n;if(l<.15||l>n+.4)continue;let h=Math.abs(o*i-c*e)/n;s=Math.max(s,zt(h,1.1,.3)*(.6+.4*r.r.id/99))}return s}finish(t,e,i){let n=this.M,s=t.rim,r=this.wall(t),o=t.r,c=Math.random();if(t.dr.mv&&t.dr.mv.kind=="spin")return;let l=s>1;if(!(o.dnk>=58&&(t.speed>2.3||s<1.6&&o.dnk>70)&&s>.75&&s<3.9&&(r<.32?c<Math.pow(o.dnk/99,2)*.92:c<(o.dnk-72)/90)&&(t.dunk({}),t.act))){if(r>.5&&s>2.1&&c<.45){t.layup({kind:"floater"});return}t.layup({euro:r>.3&&c<.55?Math.random()<.5?1:-1:0}),t.act&&(t.act.err=0)}}postUp(t,e,i,n,s){let r=this.M,o=t.ai,c=this.s,l=t.rim,h=Math.atan2(-(c*12.725-t.x),t.z)+0;o.pt=(o.pt||0)+e,t.it.face=h;let u=i?(t.r.str+t.r.ins-i.r.str-i.r.id)/100:.3,f=l||1;if(t.it.x=(c*12.725-t.x)/f*.55,t.it.z=-t.z/f*.55,t.it.sprint=!1,l<2.4&&(t.it.x*=.2,t.it.z*=.2),o.t<=0){o.t=.3;let d=this.bestPass(t);if(d&&d.v>1.18&&d.line>.75&&Math.random()<t.r.pas/110){t.posting=!1,o.pt=0,this.give(t,d);return}if(o.pt>1.1&&(l<3.4||o.pt>2.6||r.sc<4)){t.posting=!1,o.pt=0;let p=Math.random();l<3&&p<.4+u*.3?t.r.dnk>74&&r.contest(t).c<.6?t.dunk({}):t.layup({}):p<.75?t.layup({kind:"hook"}):this.fire(t,{kind:"fade",...this.away(t,i)})}}}defence(t){let e=this.M,i=e.ball,n=-this.s,s=e.dir[1-this.t]*12.725,r=e.flt,o=i.holder&&i.holder.team!=this.t?i.holder:r&&r.type=="pass"?r.to:null,c=i.s;if(e.phase=="inb"){let x=e.inb;for(let g of this.P){if(this.human(g))continue;let m=this.manOf(g);if(m===x.by&&x.live||x.live&&x.st=="fetch"){this.back(g,m,s,o,t);continue}x.live?this.back(g,m,s,o,t):this.offBall(g,m,x.by,s,t,null)}return}if(!o){for(let x of this.P)this.human(x)||this.back(x,this.manOf(x),s,null,t);return}let l=pt(o.x,o.z,s,0),h=this.defOf(o),u=e.users.some(x=>x.team!=this.t)?e.diff.hlp:0,f=!1;if(i.holder===o&&l<6.8+u&&h){let x=pt(h.x,h.z,s,0),g=pt(h.x,h.z,o.x,o.z);f=(x>l-.15-u||g>1.9-u*.4||h.stun>0)&&(o.vx*(s-o.x)+o.vz*-o.z>1||l<3.2||o.act&&(o.act.type=="layup"||o.act.type=="dunk"))}if(this.helper&&(this.helper.t-=t)<=0&&(this.helper=null),f&&!this.helper){let x=s+(o.x-s)*Math.min(1,1.45/l),g=o.z*Math.min(1,1.45/l),m=99,y=null;for(let _ of this.P){if(_===h||this.human(_)||_.stun>0||_.act)continue;let S=this.manOf(_),w=pt(_.x,_.z,x,g)-(_.p.pos=="C"?.8:0)+(S.rim>6&&S.r.thr>80?.5:0);w<m&&(m=w,y=_)}y&&m<5.5&&(this.helper={h:y,t:Rt(.7,1.1)})}let d=e.coach[1-this.t].play,p=null;d&&d.k=="pnr"&&d.st>=1&&d.H===o&&(d.st==1||d.t<1.1)&&(p=this.defOf(d.scr));for(let x of this.P){if(this.human(x)||x.act&&!x.act.free)continue;let g=this.manOf(x);this.trans(x,g,o,s)||(g===o?this.onBall(x,o,s,t,d):this.helper&&this.helper.h===x?this.help(x,o,s,t):x===p?this.dropCov(x,o,g,s,t):this.offBall(x,g,o,s,t,r))}this.contests(o,t)}trans(t,e,i,n){let s=this.M,r=pt(t.x,t.z,n,0),o=pt(i.x,i.z,n,0);return o<9.5||s.trans<=0&&o<11?!1:(this.back(t,e,n,i),!0)}back(t,e,i,n){let s=this.P.indexOf(t),r=Math.sign(i),o=pt(t.x,t.z,i,0),c=e?e.rim:8,l=n&&e===n?Math.max(6.2,Math.min(9,n.rim-2.4)):Y(c*.62,1.8,6.5),h=i-r*l*.92,u=e?Y(e.z*.62,-4.5,4.5):0,f=e&&Math.sign(e.x)==r,d=f?e.x+(i-e.x)*.28:h,p=f?e.z*.72:u,x=pt(t.x,t.z,d,p),g=n||this.M.ball.holder||null;this.go(t,d,p,{r:.4,sprint:x>3,face:x<3?Math.atan2((g?g.x:0)-t.x,(g?g.z:0)-t.z):null,stance:x<1.5?1:0})}seen(t,e){let i=this.M.diff.react,n=Y(Math.round(st(.32,.11,t.eff("pd")/99)*i*60),2,34),s=Math.min(n*4,Math.max(0,e.hist.length-4)),r=n/60;if(e.hist.length<4)return[e.x,e.z,e.vx,e.vz];let o=e.hist[s],c=e.hist[s+1],l=e.hist[s+2],h=e.hist[s+3];return[o+l*r*.85,c+h*r*.85,l,h]}onBall(t,e,i,n,s){let r=this.M,o=t.ai,c=e.rim,l=pt(t.x,t.z,e.x,e.z);if(t.stun>0)return;if(o.fool){o.fool.t-=n,t.it.x=o.fool.x,t.it.z=o.fool.z,t.it.stance=2,t.it.sprint=!1,t.it.face=Math.atan2(e.x-t.x,e.z-t.z),o.fool.t<=0&&(o.fool=null);return}let[h,u,f,d]=this.seen(t,e),p=Math.hypot(i-h,u)||1,x=(i-h)/p,g=-u/p,m=(cs(e.x,e.z,e.side)?e.r.thr:e.r.mid)/99,y=e.dr.dead?.85:e.dr.live?st(1.75,1.02,$t((m-.45)*2)):st(1.45,1.1,$t((m-.55)*2.4));c>9.2&&(y+=Y((c-9.2)*.7,0,2.2)),c<4&&(y=.72),e.posting&&(y=.62);let _=pt(t.x,t.z,i,0),S=_>c+.05&&l<4,w=.12,b=h+f*w+x*y,v=u+d*w+g*y;if(S){let A=Math.min(1,1.3/c);b=e.x+e.vx*.32+(i-e.x)*A,v=e.z+e.vz*.32-e.z*A}let M=pt(t.x,t.z,b,v),E=s&&s.k=="pnr"?null:e;if(this.go(t,b,v,{r:.1,sprint:S||M>1.15,sd:.2,face:S&&M>1.4?null:Math.atan2(e.x-t.x,e.z-t.z),stance:S&&M>1.4?0:2,ign:e}),t.hup=!e.dr.live&&l<1.7&&!e.posting?.15:0,l<1.3&&!e.act&&o.gam<=0&&t.cool<=0&&r.phase=="live"){let A=e.dr.live&&!e.dr.mv?1:.6,P=(.09+.005*(t.r.stl-60))*r.diff.steal*A*(e.speed<3?1:.6)*(t.st.pf>=4?.4:1);Math.random()<Math.max(.02,P)*n*1.7&&t.steal()}}offBall(t,e,i,n,s,r){let o=this.M,c=t.ai;if(t.stun>0)return;let l=o.ball.s.x,h=o.ball.s.z,u=pt(e.x,e.z,l,h),f=e.rim||.1,d=(n-e.x)/f,p=-e.z/f;if(t.hup=0,r&&r.type=="pass"&&r.to===e&&r.t>(r.rd&&r.rd[t.p.num]||((r.rd=r.rd||{})[t.p.num]=(.1+Rt(.02,.16)+(1-t.r.iq/99)*.22)*o.diff.react))){let M=Math.hypot(n-r.x,r.z)||1,E=r.x+(n-r.x)/M*1.25,A=r.z-r.z/M*1.25,P=pt(t.x,t.z,E,A);this.go(t,E,A,{r:.15,sprint:P>1.3,sd:.6,stance:P<1.6?2:0,face:P<2.5?Math.atan2(r.x-t.x,r.z-t.z):null}),P<1.2&&(t.hup=.2);return}let x=u<5.5?1:0,g=$t((e.r.thr-62)/28),m=x?st(1.5,1,g):st(3.4,2,g)+Math.max(0,u-9)*.1;m=Math.min(m,f*.75);let y=e.x+d*m,_=e.z+p*m,S=x?.62:1.15,w=Math.min(S,u*.25)/(u||1);if(y+=(l-e.x)*w,_+=(h-e.z)*w,f<4.2){let M=Math.hypot(n-l,h)||1;y=st(e.x,n+(l-n)/M*1.35,e.wantBall?.35:.62),_=st(e.z,h/M*1.35,e.wantBall?.35:.62)}e.ai.cut&&(y=e.x+e.vx*.2+d*.7+(l-e.x)*.06,_=e.z+e.vz*.2+p*.7+(h-e.z)*.06);let b=pt(t.x,t.z,y,_),v=Math.atan2(st(e.x,l,.62)-t.x,st(e.z,h,.62)-t.z);this.go(t,y,_,{r:.28,sprint:b>2.4||!!e.ai.cut,m:b>1.2?1:.75,stance:b<2?2:0,face:b<3?v:null})}help(t,e,i,n){let s=e.rim||.1,r=Math.min(1,Math.max(.75,Math.min(1.7,s-.75))/s),o=i+(e.x-i)*r,c=e.z*r,l=pt(t.x,t.z,o,c);this.go(t,o,c,{r:.12,sprint:l>.8,sd:.4,stance:l<1.2?2:0,face:Math.atan2(e.x-t.x,e.z-t.z),ign:e}),t.hup=l<1?.2:0}dropCov(t,e,i,n,s){let r=e.rim||.1,o=Y(3.1/r,.25,.62),c=n+(e.x-n)*(1-o)*.9,l=e.z*(1-o)*.9,h=st(c,i.x+(n-i.x)*.3,.22),u=st(l,i.z*.7,.22);this.go(t,h,u,{r:.2,sprint:pt(t.x,t.z,h,u)>1.5,stance:2,face:Math.atan2(e.x-t.x,e.z-t.z)})}contests(t,e){let i=t.act;for(let n of this.P){if(this.human(n))continue;let s=n.ai;if(s.bite>0&&(s.bite-=e,s.bite<=0&&!n.act)){n.leap("contest",{face:Math.atan2(t.x-n.x,t.z-n.z)});continue}if(!i||n.act||n.stun>0){i||(s.ref=null);continue}let r=pt(n.x,n.z,t.x,t.z);if(i.type=="shot"){if(r>2.35||i.done)continue;if(s.ref!==i&&(s.ref=i,s.jt=Rt(.1,.26)*this.M.diff.react+(1-n.r.pd/99)*.12),n.hup=.2,i.t>s.jt&&i.tR-i.t<.34){let o=[t.x-n.x,t.z-n.z],c=r||1,l=Math.min(1.5,Math.max(0,r-1)*1.25);n.leap(n.r.blk>70&&r<1.5||Math.random()<.3?"block":"contest",{face:Math.atan2(o[0],o[1]),vx:o[0]/c*l,vz:o[1]/c*l})}}else if(i.type=="layup"||i.type=="dunk"){let o=n.rim,c=pt(n.x,n.z,t.side*12.725,0);if(r>2.3||c>t.rim+1.2)continue;let l=i.type=="layup"?i.T:i.TA+i.tf*.8;if(s.ref!==i&&(s.ref=i,s.jt=te()*(1.15-n.r.iq/110)*.12,s.no=Math.random()>.45+n.r.id/170+(n===this.defOf(t)?.05:.1)+(i.human?this.M.diff.rim:0)),s.no){n.hup=.2;continue}if(l-i.t<.3+s.jt){let h=(t.x+t.side*12.725)/2,u=t.z/2,f=[h-n.x,u-n.z],d=Math.hypot(...f)||1;n.leap("block",{face:Math.atan2(t.x-n.x,t.z-n.z),vx:f[0]/d*Math.min(2.6,d*1.6),vz:f[1]/d*Math.min(2.6,d*1.6)})}}}}board(t,e){let i=this.M,n=i.ball.s,s=e.type=="shot";if(s&&!e.done&&!e.floor){let l=e.pl?e.pl.r.reb||{x:e.by.side*(12.725-1),z:0,t:e.pl.r.t+.4}:{x:n.x,z:n.z,t:e.t+.3},h=this.t!=e.by.team,u=e.by.side,f=u*12.725,d=this.P.slice().sort((p,x)=>pt(p.x,p.z,l.x,l.z)-x.r.reb*0-pt(x.x,x.z,l.x,l.z));for(let p of this.P){if(this.human(p)||p.act||p.stun>0)continue;let x=p.ai;if(!x.rb){let b=(1.3-p.r.iq/99)*.75;x.rb={x:l.x+te()*b,z:l.z+te()*b,c:h?1:p.p.pos=="C"||p.p.pos=="PF"?Math.random()<.2+p.r.reb/270?1:0:p.rim<5&&Math.random()<.16?1:0}}let g=d.indexOf(p),m=e.hit?$t((e.t-(e.ht||0))*5):0,y=st(x.rb.x,l.x,m),_=st(x.rb.z,l.z,m),S=pt(p.x,p.z,y,_);if(!x.rb.c){let[b,v]=this.at(9.6,p.z*.4);this.go(p,b,v,{r:.5,m:.8});continue}if(h&&g>1){let b=this.manOf(p),v=pt(b.x,b.z,y,_)||1,M=b.x+(y-b.x)/v*.72,E=b.z+(_-b.z)/v*.72;if(b.rim<7){this.go(p,M,E,{r:.15,stance:2,face:Math.atan2(y-p.x,_-p.z),sprint:pt(p.x,p.z,M,E)>1.6,ign:b});continue}}this.go(p,y,_,{r:.2,sprint:S>1.6,face:S<1.6?Math.atan2(n.x-p.x,n.z-p.z):null});let w=l.t-e.t;if(!e.make&&S<1.05&&w>.1&&w<.36&&e.hit){let b=S||1;Math.random()<t*(9+p.r.reb*.12)&&p.leap("reb",{vx:(y-p.x)*1.4,vz:(_-p.z)*1.4,h:.34+.4*p.r.vrt/99})}}return}if(s&&e.done){for(let l of this.P)!this.human(l)&&!l.act&&this.idle(l,l);return}let r=n.x+n.vx*.28,o=n.z+n.vz*.28;this.P.filter(l=>!l.act).sort((l,h)=>pt(l.x,l.z,r,o)-pt(h.x,h.z,r,o)).forEach((l,h)=>{if(!(this.human(l)||l.stun>0))if(h<2)this.go(l,r,o,{r:.08,sprint:!0,noavoid:!0}),n.y>2.2&&n.vy<1&&pt(l.x,l.z,n.x,n.z)<.9&&!l.act&&Math.random()<t*6&&l.leap("reb");else{let u=i.dir[this.t],[f,d]=this.at(this.off?6+h:16,l.z*.7);this.go(l,f,d,{r:.6,m:.8})}})}};var tv={rookie:{pc:.75,fin:1.12,stf:.5,rim:-.15,hlp:-.3,react:1.55,acc:.88,win:1.6,sec:1.25,steal:.5,bite:1.5,name:"ROOKIE"},pro:{pc:.62,fin:1.03,stf:.8,rim:-.02,hlp:0,react:1.18,acc:.97,win:1.18,sec:1,steal:.8,bite:1.15,name:"PRO"},allstar:{pc:.55,fin:.98,stf:1,rim:.06,hlp:.3,react:.95,acc:1.03,win:.92,sec:.74,steal:1,bite:.84,name:"ALL-STAR"},legend:{pc:.42,fin:.92,stf:1.25,rim:.18,hlp:.85,react:.62,acc:1.14,win:.72,sec:.5,steal:1.25,bite:.48,name:"LEGEND"}},ev=()=>({pts:0,reb:0,oreb:0,ast:0,stl:0,blk:0,to:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,pf:0,pm:0,sec:0,dnk:0,grn:0}),Yl=class{constructor({rig:t,db:e,teams:i,qlen:n=240,diff:s="pro",on:r=()=>{},ev:o=null,rules:c={},practice:l=null}){this.practice=l,Object.assign(this,{rig:t,db:e,teams:i,qlen:n,diff:tv[s],emit:r}),this.ev=o||$l(t,e),this.rules={fouls:1,fatigue:1,subs:1,...c},this.fk=Y(720/n,1,5)*.55,this.ball=new Xl,this.dir=[1,-1],this.time=0,this.gameT=0,this.frozen=!1,this.score=[0,0],this.q=1,this.clock=n,this.sc=24,this.poss=0,this.phase="pre",this.pt=0,this.fouls=[0,0],this.to=[4,4],this.byq=[[],[]],this.users=[],this.flt=null,this.reb=null,this.trans=0,this.lastPass=null,this.mom=0,this.exc=.25,this.touch=0,this.arrow=0,this.log=[],this.run=[0,0],this.best=null,this.squad=i.map((h,u)=>h.players.map(f=>{let d=new Er(this,f,u);return d.st=ev(),d.fat=0,d})),this.on=this.squad.map(h=>h.slice(0,5)),this.coach=[new Ea(this,0),new Ea(this,1)],l&&(this.rules={fouls:0,fatigue:0,subs:0},this.fk=0,this.pracTeam=l.team,this.on[l.team]=[this.on[l.team][0]],this.on[1-l.team]=[])}get all(){return[...this.on[0],...this.on[1]]}opp(t){return this.on[1-t]}user(t){return this.users.find(e=>e.cur===t)}sfx(t,e,i=1,n){this.emit("sfx",{n:t,p:e,v:i,x:n})}pressure(t){let e=9;for(let i of this.opp(t.team)){let n=pt(i.x,i.z,t.x,t.z);n<e&&(e=n)}return zt(e,2.3,.95)}near(t,e=1-t.team){let i=null,n=99;for(let s of this.on[e]){if(s===t)continue;let r=pt(s.x,s.z,t.x,t.z);r<n&&(n=r,i=s)}return[i,n]}contest(t,e=0){let i=t.side,n=i*12.725-t.x,s=-t.z,r=Math.hypot(n,s)||1,o=1,c=null,l=0;for(let h of this.opp(t.team)){if(h.stun>0)continue;let u=h.x-t.x,f=h.z-t.z,d=Math.hypot(u,f);if(d>2.6+e)continue;let p=(u*n+f*s)/((d||1)*r),x=Math.max(.6,d-e),g=h.act&&h.act.type=="jump"?1:h.hup>0?.85:.52,m=t.rim<2.6,y=zt(x,m?1.85:1.95,m?.62:.5)*(.34+.66*$t((p+.55)/1.3))*g*(.62+.38*(m?h.r.id:h.r.pd)/99)*(.86+.14*$t((h.sc-t.sc)*8+.5));o*=1-Math.min(.97,y),y>l&&(l=y,c=h)}return{c:1-o,who:c}}prob(t,e,i,n){let s=o=>t.eff(o),r;if(e=="ft")return .42+.55*Math.pow(s("ft")/99,1.25);if(e=="dunk")r=.985-.3*n*n;else if(e=="layup")r=.53+.36*s("ins")/99-n*(.5-.14*s("ins")/99);else if(e=="floater"||e=="hook")r=.29+.27*(s("ins")*.5+s("mid")*.5)/99-n*.22;else if(e=="three"){let o=Math.max(0,i-7.6);r=.19+.33*Math.pow(s("thr")/99,1.7)-o*.055-n*.21}else r=.265+.33*Math.pow(s("mid")/99,1.45)-Math.max(0,i-5.5)*.012+(i<3?.05:0)-n*.2;return Y(r,.015,.985)}greenWin(t,e,i){let n=e=="ft",s=n?t.r.ft:e=="three"?t.r.thr:t.r.mid,r=e=="three"?7.7+1.9*$t((s-62)/34):99;return(.014+.02*Math.pow(s/99,1.6))*this.diff.win*(1-.72*i)*(n?1.35:1-$t((t.rim-r)/1.5))*(t.onfire?1.5:1)*(.78+.22*Math.min(1,t.sta*1.6))}releaseShot(t,e){let i=this.ball.p,n=t.side,s=!!e.ft,r=t.rim,o=!s&&cs(e.sx??t.x,e.sz??t.z,n),c=s?"ft":e.type=="layup"?e.floater?"floater":e.kind=="hook"?"hook":"layup":o?"three":"mid",l=s?{c:0}:this.contest(t),h=l.c,u=e.human,f=this.prob(t,c,r,h),d=t.speed,p=null,x=t.relErr||0,g=!1;if((c=="mid"||c=="three")&&(f*=1-Math.min(.22,d*.05),e.kind=="fade"&&(f*=.9)),u){let b=this.greenWin(t,c,h);if(e.win=b,e.type=="layup")f*=this.diff.fin;else{let v=Math.abs(x);if(b>.004&&v<=b){g=!0;{let M=this.diff.pc;f=h<M?1:st(1,.68,$t((h-M)/.4))}p="PERFECT"}else v<Math.max(b*2.2,.04)?(f=Math.min(.8,f*1.1+.03),p=x<0?"SLIGHTLY EARLY":"SLIGHTLY LATE"):v<.115?(f*=.72,p=x<0?"EARLY":"LATE"):(f*=.3,p=x<0?"VERY EARLY":"VERY LATE")}}else f*=this.users.length&&this.users.some(b=>b.team!=t.team)?this.diff.acc:1,f>.55&&Math.random()<.2&&(g=!0);f=Y(f,0,1);let m=Math.random()<f,y=c=="layup"&&Math.abs(t.z)>.45&&Math.random()<.8||c=="mid"&&r<4.5&&Math.abs(t.z)>1.6&&Math.abs(t.z)<3.4&&Math.random()<.22,_=s?.93:c=="layup"?1.05:c=="floater"?1.02:r>7.5?.86:r>5?.89:.95,S=Nd(i,n,m,{ang:_+(t.p.look.seed%100/100-.5)*.06,err:m?0:x||0,bank:y,clean:g||c!="layup"&&Math.random()<.45,air:!m&&(h>.8&&Math.random()<.35||Math.abs(x)>.14&&Math.random()<.4),wide:!m&&h>.5&&Math.random()<.5,bs:c=="layup"?.6:2.6});this.ball.free(S.v,c=="layup"?.6:2.6,ee([S.v[2],0,-S.v[0]]).map(v=>v*-16));let w=s?1:o?3:2;t.catchShot=!1,this.flt={type:"shot",by:t,make:S.r.made,pl:S,t:0,val:w,kind:c,c:h,d:r,perfect:g,grade:p,err:x,who:l.who,ft:s,buz:this.clock<=0,blk:new Set,hum:u},this.touch=t.team,s?t.st.fta++:(t.st.fga++,o&&t.st.tpa++,t.sta=Math.max(.03,t.sta-.016)),this.reb=null,s||this.shootFoul(t,e,h,l.who),this.emit("shot",this.flt);for(let b of this.on[0].concat(this.on[1]))b.rb=null}shootFoul(t,e,i,n){if(!this.rules.fouls||!n||this.pendF)return;let s=e.type=="layup"||e.type=="dunk";if(pt(t.x,t.z,n.x,n.z)>(s?.95:.72))return;let o=s?.155*i:.035*i;n.act&&n.act.type=="jump"&&(o*=1.35),this.user(n)&&(o*=.8),o*=1.25-n.r.iq/200,Math.random()<o&&(this.pendF={by:n,on:t,shot:!0,t:s?.12:.2})}onTakeoff(t){this.sfx("jump",[t.x,0,t.z],.7),t.act&&t.act.type=="dunk"&&this.emit("takeoff",t)}onGather(t,e){let i=t.act;i.sx=t.x,i.sz=t.z,this.emit("gather",{h:t,k:e}),this.sfx("squeak",[t.x,0,t.z],.5)}onFake(t){for(let e of this.opp(t.team))if(pt(e.x,e.z,t.x,t.z)<2.1&&!this.user(e)&&!e.busy){let n=Y(.62-e.r.iq/190-e.r.pd/420,.05,.6)*this.diff.bite*(cs(t.x,t.z,t.side)?.35+t.r.thr/110:.95);Math.random()<n&&(e.ai.bite=.1+Math.random()*.1)}this.emit("fake",t)}onDunk(t,e){let i=t.side,n=this.contest(t).c;if(!e.lob&&Math.random()<Y((n-.42)*(.68-t.r.dnk*.0033)*(e.human?this.diff.stf:1),0,.4)){let o=[i*(12.725-.24),3.048+.17,Rt(-.12,.12)];this.ball.set(o),this.ball.free([-i*Rt(1,3),Rt(2.4,3.8),te()*1.1],0,[0,0,i*14]),e.hang=.06,t.st.fga++,this.touch=t.team,t.sta=Math.max(.03,t.sta-.02);let c=this.flt={type:"shot",by:t,make:!1,t:.5,val:2,kind:"dunk",c:n,d:.4,hit:!0,blk:new Set,pl:null,hum:e.human};this.sc=Math.max(this.sc,14),this.sfx("rim",o,1.25),this.emit("stuffed",{h:t,s:i}),this.shootFoul(t,e,n,this.near(t)[0]),c.missed=!0,this.missed(c);return}this.ball.set([i*12.725,3.048+.1,0]);let s=!!e.lob,r=Y(.5+t.r.dnk/200+(e.kind=="two"?.1:0)+(this.contest(t).c>.35?.25:0),.5,1.3);this.ball.free([-i*.25,-6.2,Rt(-.3,.3)],0,[0,0,i*8]),this.flt={type:"shot",by:t,make:!0,t:.5,val:2,kind:"dunk",dk:e.kind,c:this.contest(t).c,d:.4,blk:new Set,pl:null,lob:s,hum:e.human,poster:e.poster},t.st.fga++,this.touch=t.team,t.sta=Math.max(.03,t.sta-.02),this.emit("dunk",{h:t,kind:e.kind,name:zd[e.kind],pow:r,poster:e.poster,s:i}),this.shootFoul(t,e,this.contest(t).c,this.near(t)[0])}score_(t){let e=this.dir[0]==t?0:1,i=this.flt&&this.flt.type=="shot"?this.flt:null;if(i&&i.done)return;let n=i&&i.by.team==e?i.by:null,s=n?i.val:2;this.score[e]+=s,i&&(i.done=!0);for(let c of this.on[e])c.st.pm+=s;for(let c of this.on[1-e])c.st.pm-=s;this.run[e]+=s,this.run[1-e]=0;let r=null;if(n)if(n.st.pts+=s,i.ft)n.st.ftm++;else{n.st.fgm++,s==3&&n.st.tpm++,i.kind=="dunk"&&n.st.dnk++,i.perfect&&i.hum&&n.st.grn++;let c=this.lastPass;c&&c.to===n&&this.time-c.t<4.2&&c.by!==n&&(r=c.by,r.st.ast++),this.heatUp(n,i.kind=="dunk"?24:s==3?26:i.perfect?20:15),r&&this.heatUp(r,5)}(!i||!i.ft)&&(this.mom=Y(this.mom+(e==0?1:-1)*(s==3||i&&i.kind=="dunk"?.16:.09),-1,1));let o=this.score[e]-this.score[1-e];this.emit("score",{t:e,h:n,val:s,f:i,ast:r,s:t,lead:o,tie:o==0,took:o>0&&o<=s,run:this.run[e]}),!(i&&i.ft)&&(this.lastPass=null,!this.practice&&(this.phase=="live"&&!this.pendF?this.afterMade(e,t):this.phase=="live"&&this.pendF&&(this.pendF.and1=!0)))}heatUp(t,e){e>0?(t.heat=Math.min(100,t.heat+e*(t.st.fgm>=2?1.1:.8)),t.heat>=100&&!t.onfire&&(t.onfire=!0,t.fireT=75,t.cold=0,this.emit("heat",t))):(t.heat=Math.max(0,t.heat+e),t.onfire&&(t.cold=(t.cold||0)+1)>=2&&(t.onfire=!1,t.heat=20,this.emit("cool",t)))}passLine(t,e,i="chest"){let n=t.x,s=t.z,r=i=="lob"?8:12,o=pt(n,s,e.x,e.z)/r,c=e.x+e.vx*o,l=e.z+e.vz*o,h=c-n,u=l-s,f=Math.hypot(h,u)||1,d=1;for(let p of this.opp(t.team)){let x=((p.x-n)*h+(p.z-s)*u)/(f*f);if(x<.06||x>1.04)continue;let g=n+h*x,m=s+u*x,y=pt(p.x+p.vx*x*o*.6,p.z+p.vz*x*o*.6,g,m),_=.55+x*f/r*2.1;i=="lob"&&x>.15&&x<.85&&(_*=.25),d=Math.min(d,$t((y-_*.55)/(_*.75+.35)))}return d}releasePass(t,e){let i=e.to,n=this.ball,s=n.p,r=e.kind,o=r=="lob"?8.3:r=="bounce"?9.8:12.2+t.r.pas*.028,c=i.x,l=i.z,h=.3;if(r=="oop"){let u=i.act;c=(u&&u.type=="dunk",0);let f=i.side;h=u&&u.type=="dunk"?Math.max(.38,u.TA+u.tf*.72-u.t):.7,n.free(Ta(s,[f*(12.725-.55),3.048+.1,i.z*.16],h),1),this.flt={type:"pass",by:t,to:i,kind:r,t:0,T:h,x:f*(12.725-.55),z:i.z*.16,y:3.048+.1,chk:new Set}}else{for(let d=0;d<3;d++){let p=pt(s[0],s[2],c,l);h=Math.max(.2,p/o)+(r=="lob"?.22:0);let x=.92;c=i.x+i.vx*h*x,l=i.z+i.vz*h*x}let u=(1.12-t.r.pas/100)*(.14+.36*this.pressure(t))*(h+.25);c+=te()*u,l+=te()*u,c=Y(c,-14.325+.25,14.325-.25),l=Y(l,-7.62+.25,7.62-.25),this.phase=="inb"&&this.inb;let f=r=="bounce"?.9:1.32*i.sc;if(r=="bounce"){let d=h*.6;n.free([(c-s[0])/h,(.1195-s[1]+.5*Dn*d*d)/d,(l-s[2])/h],0,[0,0,0])}else n.free(Ta(s,[c,f,l],h),1,[Rt(-4,4),Rt(-6,6),Rt(-4,4)]);this.flt={type:"pass",by:t,to:i,kind:r,t:0,T:h,x:c,z:l,y:f,chk:new Set}}i.catchT={t:this.time+h,x:c,z:l},this.lastPass={by:t,to:i,t:this.time},this.touch=t.team,this.sfx("pass",s,.6),this.emit("pass",this.flt);for(let u of this.users)u.team==t.team&&u.cur===t&&u.onPass(i)}onMove(t,e){this.sfx("squeak",[t.x,0,t.z],.8),t.combo=this.time-(t.moveT||-9)<1.3?(t.combo||0)+1:1,t.moveT=this.time;let i=t.side;for(let n of this.opp(t.team)){let s=n.x-t.x,r=n.z-t.z,o=Math.hypot(s,r);if(o>2.5||n.stun>0||n.y>.05)continue;let c=t.fwd;if((s*c[0]+r*c[1])/(o||1)<-.1&&e!="step")continue;let h=(t.eff("hnd")-n.eff("pd"))/100,u=this.user(n),f=.3+h*1+.06*Math.min(3,t.combo)+(n.speed>1.8?.1:0);if(e=="hesi"&&(f+=.03),e=="spin"&&(f-=.05),f*=u?.55:this.diff.bite*.9,Math.random()<f){let d=t.burst?-t.burst.x:0,p=t.burst?-t.burst.z:0,x=Math.hypot(d,p)||1,g=Y(.045+h*.35+.035*(t.combo-1)+(n.speed>2.6?.05:0),.01,.22)*(o<1.7?1:.35);e!="hesi"&&Math.random()<g?(n.stagger(d/x,p/x,Rt(.9,1.3)),this.emit("ankle",{h:t,o:n}),this.heatUp(t,16)):u||(n.ai.fool={t:Rt(.26,.5),x:d/x*2.2,z:p/x*2.2})}}}trySteal(t,e){if(e.team==t.team||this.phase!="live")return;let i=e.x-t.x,n=e.z-t.z,s=Math.hypot(i,n),r=pt(this.ball.s.x,this.ball.s.z,t.x,t.z);if(r>1.25||e.y>.1)return;let o=e.act,c=t.stT&&this.time-t.stT<2.8?Math.min(4,(t.stN||0)+1):0;t.stN=c,t.stT=this.time;let l=(.115+(t.eff("stl")-e.eff("hnd"))/260)/(1+c*.75),h=e.fwd,u=(i*h[0]+n*h[1])/(s||1);if(u>.5&&(l*=.55),e.dr.mv&&(l*=e.dr.mv.kind=="cross"?1.6:.8),e.dr.live||(l*=.75),l+=(1.25-r)*.1,o&&(o.type=="shot"||o.type=="layup")&&(l*=.7),e.speed>5&&(l*=.8),this.user(t)?l*=1.1*this.diff.sec:l*=this.diff.steal,Math.random()<l){this.turn(e,"strip"),t.st.stl++,this.heatUp(t,14),e.dr.live=!1,e.clear(),e.stun=.25;let f=[-i/(s||1)*2.4+te()*.8,1.4,-n/(s||1)*2.4+te()*.8];this.ball.free(f,0),this.flt={type:"loose",t:0,by:t,stl:t},this.touch=t.team,this.sfx("strip",this.ball.p,1),this.emit("steal",{o:t,h:e});return}if(this.rules.fouls&&Math.random()<(u>.5?.055:.03)+(s<.7?.02:0)-(t.r.iq-70)/900+.045*c){this.foul(t,e,!1);return}this.user(t)||(t.ai.gam=.45),t.cool=Math.max(t.cool,.6+.22*c)}turn(t,e){t.st.to++,this.heatUp(t,-14),this.emit("turnover",{h:t,why:e})}foul(t,e,i,n={}){if(this.phase!="live"&&!n.force)return;t.st.pf++,this.fouls[t.team]++,this.sfx("whistle",[t.x,2,t.z],1);let s=this.fouls[t.team]>=5&&t.team!=this.poss,r=0;i?r=n.and1?1:n.val||2:s&&(r=2),this.emit("foul",{by:t,on:e,shot:i,and1:!!n.and1,n:r,out:t.st.pf>=6}),t.st.pf>=6&&(t.out=!0),this.dead(n.and1?1.6:1.4,()=>{if(r)this.setFT(e,r);else{let o=e.side,c=e.z>0?1:-1;this.setInb(e.team,Y(e.x,-14.325+1.5,14.325-1.5),c*(7.62+.42),{sc:Math.max(this.sc,14)})}})}charge(t,e){t.st.pf,e.st.pf++,this.fouls[e.team]++,this.sfx("whistle",[e.x,2,e.z],1),this.turn(e,"charge"),this.emit("foul",{by:e,on:t,shot:!1,charge:!0,n:0,out:e.st.pf>=6}),e.st.pf>=6&&(e.out=!0),this.dead(1.5,()=>this.setInb(t.team,Y(t.x,-14.325+1.5,14.325-1.5),(t.z>0?1:-1)*(7.62+.42)))}dead(t,e){this.phase="dead",this.pt=0,this.deadT=t,this.next=e;for(let i of this.all)i.it.x=i.it.z=0,i.it.sprint=!1,i.hup=0,i.scr=!1}changePoss(t,e){let i=this.poss;this.poss=t,this.sc=24,this.bc=0,this.fc=!1,this.trans=e=="basket"||e=="inb"?0:5,this.lastPass=null,this.coach[0].reset(t==0,e),this.coach[1].reset(t==1,e),this.emit("poss",{t,how:e,old:i})}take(t,e){let i=this.ball,n=this.flt;if(i.holder=t,t.bal=t.body.toLocal(i.p),t.hold=null,t.holdT=0,t.dr.live=!1,t.dr.dead=!1,t.dr.mv=null,t.catchT=null,t.pas=null,t.follow=null,this.flt=null,this.touch=t.team,this.sfx("catch",i.p,.6),e=="reb"&&n){let s=t.team==this.poss;t.st.reb++,s&&(t.st.oreb++,this.sc=Math.max(this.sc,14),this.sc=14),this.heatUp(t,6),this.emit("rebound",{h:t,off:s}),this.reb=t,this.rebT=.7}n&&n.type=="pass"&&e=="steal"&&(this.turn(n.by,"pass"),t.st.stl++,this.heatUp(t,14),this.emit("steal",{o:t,h:n.by,int:!0})),t.team!=this.poss?this.changePoss(t.team,e=="reb"?"reb":e=="steal"?"steal":"loose"):e=="reb"&&this.coach[t.team].reset(!0,"oreb");for(let s of this.users)s.onTake(t,e);e=="pass"&&(t.catchShot=!0)}afterMade(t,e){this.phase="inb",this.pt=0;let i=1-t;this.changePoss(i,"basket");let n=e*(14.325+.5),s=this.on[i],r=null,o=99;for(let l of s){let h=pt(l.x,l.z,e*12.725,0)+(l.p.pos=="PG"?4:l.p.pos=="SG"?2:0)+(l.busy?1:0);h<o&&(o=h,r=l)}let c=this.handlerOf(i,r);this.inb={team:i,by:r,to:c,x:n,z:(this.ball.s.z||Rt(-1,1))>=0?Rt(.9,1.7):-Rt(.9,1.7),t:0,st:"fetch",live:!0,s:e},this.stopC=this.q>=4&&this.clock<60}handlerOf(t,e){let i=this.on[t].filter(r=>r!==e&&!r.out),n=i[0],s=-1;for(let r of i){let o=r.r.hnd+r.r.pas*.4-(r.p.pos=="C"?30:0);o>s&&(s=o,n=r)}return n}setInb(t,e,i,n={}){this.emit("cut",{why:"inbound"}),this.subs(),this.poss!=t?this.changePoss(t,"inb"):(this.coach[0].reset(t==0,"inb"),this.coach[1].reset(t==1,"inb")),n.sc!==void 0&&(this.sc=n.sc),this.phase="inb",this.pt=0;let s=this.dir[t],r=this.on[t],o=this.on[1-t],c=Math.abs(e)>=14.325,l=r.find(y=>y.p.pos=="SF"&&!y.out)||r[2],h=this.handlerOf(t,l);this.inb={team:t,by:l,to:h,x:e,z:i,t:0,st:"ready",live:!1,s},l.place(e,i,Math.atan2(-e*.4+s*3,-i));let u=s*e<0,f=u?[[s*e+1.2>0?.5:-s*e*0+Math.min(-1,s*e+2),i>0?7.62-3:-(7.62-3)]]:null,d=[],p=y=>s*y,x=u?[[Y(s*e+1.5,-14.325+3,-2),Math.sign(i||1)*3.6],[4.5,-5.8],[7.5,5.6],[9.5,-1.8]]:[[Y(s*e-1.8,1.5,8),Math.sign(i||1)*(c?2.4:3.9)],[12.725-1,-Math.sign(i||1)*6.6],[12.725-6.8,-Math.sign(i||1)*4.6],[12.725-2.4,Math.sign(i||1)*2.7]],g=r.filter(y=>y!==l&&y!==h);[h,...g.sort((y,_)=>y.p.r.reb-_.p.r.reb)].forEach((y,_)=>{let[S,w]=x[_];y.place(p(S),w,Math.atan2(e-p(S),i-w))}),o.forEach((y,_)=>{let S=r[_];if(S===l){y.place(e-(Math.abs(e)>=14.325?Math.sign(e)*1.6:0),Math.abs(i)>=7.62?Math.sign(i)*(7.62-1.1):i,Math.atan2(e,i));return}let w=s*12.725-S.x,b=-S.z,v=Math.hypot(w,b)||1;y.place(S.x+w/v*1.35,S.z+b/v*1.35,Math.atan2(-w,-b))});for(let y of this.all)y.ai.reset(),y.noDrib=!1,y.sta=Math.min(1,y.sta+.1);this.ball.holder=l,l.bal=[0,1.2,.35],l.hold=null,l.dr.live=!1,l.dr.dead=!1,l.noDrib=!0,this.flt=null;for(let y of this.users)y.onSetup()}setFT(t,e){this.emit("cut",{why:"ft"}),this.subs(t),this.phase="ft",this.pt=0;let i=t.team;this.poss!=i&&(this.poss=i,this.coach[0].reset(i==0,"inb"),this.coach[1].reset(i==1,"inb"));let n=t.side;this.ft={h:t,n:e,i:0,t:0,st:"set",s:n},t.place(n*(ui-.12),0,n>0?Pt/2:-Pt/2);let s=vn+.55,r=[14.325-2.55,14.325-3.6,14.325-4.6],o=this.on[1-i].slice().sort((h,u)=>u.r.reb-h.r.reb),c=this.on[i].filter(h=>h!==t).sort((h,u)=>u.r.reb-h.r.reb),l=(h,u,f)=>h.place(n*u,f,f>0?Pt:0);l(o[0],r[0],s),l(o[1],r[0],-s),l(o[2],r[2],s),l(c[0],r[1],s),l(c[1],r[1],-s),c.slice(2).forEach((h,u)=>h.place(n*(ui-3.2),u?2.2:-2.2,n>0?Pt/2:-Pt/2)),o.slice(3).forEach((h,u)=>h.place(n*(ui-2.6),u?3.6:-3.6,n>0?Pt/2:-Pt/2));for(let h of this.all)h.ai.reset(),h.it.x=h.it.z=0,h.it.face=null;this.giveFT();for(let h of this.users)h.onSetup()}giveFT(){let t=this.ft,e=t.h;this.ball.holder=e,e.bal=[-.2,1.1,.32],e.hold=null,e.dr.live=!1,e.dr.dead=!1,e.noDrib=!0,this.flt=null,t.st="set",t.t=0,t.fired=!1,e.sta=Math.min(1,e.sta+.06)}swap(t){let e=this.pracTeam,i=this.on[e][0];t.clear(),t.place(i.x,i.z,i.yaw),t.ai.reset(),i.clear(),this.on[e]=[t],this.dir[e]=t.x>=0?1:-1,this.dir[1-e]=-this.dir[e],this.ball.holder=null,this.feedBack(t,.45);for(let n of this.users)n.cur=t}feedBack(t,e){let i=this.ball.p;e=e||Y(pt(i[0],i[2],t.x,t.z)/8.5,.45,1.3);let n=Y(t.x+t.vx*e*.8,-14.325+.3,14.325-.3),s=Y(t.z+t.vz*e*.8,-7.62+.3,7.62-.3);this.ball.free(Ta([i[0],Math.max(.5,i[1]),i[2]],[n,1.3*t.sc,s],e),1),this.flt={type:"pass",by:t,to:t,kind:"chest",t:0,T:e,x:n,z:s,y:1.3,chk:new Set},t.catchT={t:this.time+e,x:n,z:s},this.sfx("pass",i,.6)}startPractice(){let t=this.on[this.pracTeam][0];this.dir[this.pracTeam]=1,this.dir[1-this.pracTeam]=-1,this.poss=this.pracTeam,t.place(12.725-6.2,1.2,Pt/2),this.ball.holder=t,t.bal=[-.2,1.1,.32],this.flt=null,this.phase="live",this.fc=!0,this.sc=24}pracTick(t){let e=this.ball,i=this.flt,n=this.on[this.pracTeam][0],s=e.s,r=n.x>=0?1:-1;if(e.holder===n&&!n.act&&n.x*this.dir[n.team]<-1&&(this.dir[n.team]=r,this.dir[1-n.team]=-r),this.sc=24,this.clock=this.qlen,n.sta=Math.min(1,n.sta+t*.25),n.dr.dead&&!n.act&&e.holder===n&&(n.dr.dead=!1),e.holder||!i||n.act&&n.act.type!="jump")return;let o=i.type=="shot"?i.done&&s.y<1.9||i.floor||i.missed&&s.y<1.6:i.type=="loose"&&i.t>1.1,c=Math.abs(s.x)>14.325+1.2||Math.abs(s.z)>7.62+1.2;(o||c)&&i.type!="pass"&&(pt(s.x,s.z,n.x,n.z)>1.5||i.t>2.2)&&this.feedBack(n)}start(){if(this.practice)return this.startPractice();this.phase="tip",this.pt=0;let t=[0,1].map(e=>this.on[e].slice().sort((i,n)=>n.sc+n.r.vrt/300-(i.sc+i.r.vrt/300))[0]);this.tip={c:t,st:0,win:null},t.forEach((e,i)=>e.place(this.dir[i]*-.62,0,this.dir[i]>0?Pt/2:-Pt/2));for(let e of[0,1]){let i=0,n=[[-2.4,-2.2],[-2.6,2],[1,3.2],[.9,-3.3]];for(let s of this.on[e])if(s!==t[e]){let[r,o]=n[i++];s.place(this.dir[e]*r+(e?.5:0),o+(e?.75:-0),0),s.yaw=Math.atan2(-s.x,-s.z)}}this.ball.holder=null,this.ball.set([0,1.3,.5]),this.flt={type:"tip",t:0},this.emit("tip",{})}subs(t){if(this.rules.subs)for(let e of[0,1]){let i=this.on[e],n=this.squad[e];for(let s=0;s<5;s++){let r=i[s];if(r===t)continue;let o=r.p.pos,c=n.indexOf(r)<5,l=this.q>=4&&this.clock<this.qlen*.4,h=r.out||r.sta<(l?.16:.42)&&c||r.st.pf>=5&&this.q<4&&c,u=null;if(h)u=n.filter(f=>!i.includes(f)&&!f.out&&f.sta>.6).sort((f,d)=>(f.p.pos==o?0:1)-(d.p.pos==o?0:1)||d.p.ovr-f.p.ovr)[0];else if(!c){let f=n[s<5?["PG","SG","SF","PF","C"].indexOf(o):0];f&&!i.includes(f)&&!f.out&&(f.sta>.9||l&&f.sta>.4)&&(u=f)}u&&(i[s]=u,u.x=r.x,u.z=r.z,u.yaw=r.yaw,u.ai.reset(),this.emit("sub",{in:u,out:r}))}}}timeout(t){if(this.to[t]<=0||this.phase=="tip"||this.phase=="over"||this.phase=="ft"||this.poss!=t&&this.phase=="live")return!1;this.to[t]--;let e=this.ball.holder,i=e?Y(e.x,-14.325+1.5,14.325-1.5):0,n=(e&&e.z<0?-1:1)*(7.62+.42),s=this.poss,r=this.phase=="inb"?this.inb:null;return this.sfx("whistle",[0,2,0],.8),this.emit("timeout",{t}),this.dead(3.2,()=>{for(let o of this.squad.flat())o.sta=Math.min(1,o.sta+.4);r&&r.live?this.setInb(r.team,r.x,r.z):this.setInb(s,i,n,{sc:this.sc})}),!0}tick(t){this.time+=t,this.pt+=t;let e=this.ball,i=this.all;if(this.flt&&(this.flt.t+=t),this.trans>0&&(this.trans-=t),this.rebT>0&&(this.rebT-=t)<=0&&(this.reb=null),this.pendF&&(this.pendF.t-=t)<=0&&this.phase=="live"){let o=this.pendF,c=this.flt;if(!(c&&c.type=="shot"&&c.make&&!c.done)){this.pendF=null;let l=o.and1;l||c&&c.type=="shot"&&c.by===o.on&&(o.on.st.fga--,c.val==3&&o.on.st.tpa--),this.foul(o.by,o.on,!0,{and1:l,val:c&&c.val||2})}}this.practice?this.pracTick(t):this.clocks(t);let n=this["ph_"+this.phase];if(n&&n.call(this,t),!this.practice)for(let o of this.coach)o.think(t);for(let o of this.users)o.drive(t);this.collide(t);let s=e.holder;s&&s.update(t);for(let o of i)o!==s&&o.update(t);let r=this.phase=="live";for(let o of i)r&&(o.st.sec+=t,o.onfire&&(o.fireT-=t)<=0&&(o.onfire=!1,o.heat=30,this.emit("cool",o)));for(this.hacc=(this.hacc||0)+t;this.hacc>=1/60;){this.hacc-=1/60;for(let o of i)o.hist.unshift(o.x,o.z,o.vx,o.vz),o.hist.length>160&&(o.hist.length=160)}for(let o of[0,1])for(let c of this.squad[o])this.on[o].includes(c)||(c.sta=Math.min(1,c.sta+t*.016));e.update(t,(o,c,l)=>this.ballEv(o,c,l)),e.holder||this.loose(t),this.bounds(),this.exc=Bt(this.exc,.22,2.2,t)}clocks(t){if(this.phase=="live"||this.phase=="inb"&&this.inb.live&&!this.stopC&&this.inb.st!="ready2"){let e=this.clock;this.clock=Math.max(0,this.clock-t),this.gameT+=t,e>0&&this.clock<=0&&(this.sfx("horn",[0,8,0],1),this.emit("horn",{}))}if(this.phase=="live"){let e=this.flt;if(!(e&&e.type=="shot")){let i=this.sc;if(this.clock>0&&(this.sc=Math.max(0,this.sc-t)),i>0&&this.sc<=0){this.sfx("shotclock",[0,6,0],1);let s=this.ball.holder;s&&this.turn(s,"shot clock"),this.emit("violation",{k:"SHOT CLOCK VIOLATION",t:this.poss});let r=1-this.poss,o=this.ball.s.z>0?1:-1;this.dead(1.4,()=>this.setInb(r,Y(this.ball.s.x,-14.325+1.5,14.325-1.5),o*(7.62+.42)));return}let n=this.ball.holder;if(n&&n.team==this.poss){let s=this.dir[this.poss];if(s*n.x>.35&&(this.fc=!0),this.fc){if(s*n.x<-.12&&n.y<.05){this.turn(n,"backcourt"),this.sfx("whistle",[0,2,0],1),this.emit("violation",{k:"BACKCOURT VIOLATION",t:this.poss});let r=1-this.poss,o=n.z>0?1:-1;this.dead(1.4,()=>this.setInb(r,0,o*(7.62+.42)))}}else if(this.bc+=t,this.bc>8){this.turn(n,"8 seconds"),this.sfx("whistle",[0,2,0],1),this.emit("violation",{k:"8-SECOND VIOLATION",t:this.poss});let r=1-this.poss,o=n.x,c=n.z>0?1:-1;this.dead(1.4,()=>this.setInb(r,o,c*(7.62+.42)))}}}if(this.clock<=0&&this.phase=="live"){let i=this.flt;!(i&&i.type=="shot"&&!i.done&&i.t<3.2&&!i.floor)&&!this.pendF&&this.endQ()}}this.phase=="inb"&&this.clock<=0&&this.endQ()}endQ(){if(this.phase=="over"||this.phase=="brk")return;for(let e of[0,1])this.byq[e][this.q-1]=this.score[e]-this.byq[e].slice(0,this.q-1).reduce((i,n)=>i+n,0);let t=this.score[0]==this.score[1];if(this.q>=4&&!t){this.phase="over",this.pt=0,this.emit("over",{});let e=this.score[0]>this.score[1]?0:1;for(let i of this.on[e])i.clear(),i.ballHold=null,i.hasBall||i.emote(Hi(["happy","flex","highfive"]),4);return}this.phase="brk",this.pt=0,this.emit("quarter",{q:this.q,tie:t})}nextQ(){this.q++,this.fouls=[0,0],this.clock=this.q>4?Math.max(60,this.qlen*.4):this.qlen,this.q==3&&(this.dir=[-this.dir[0],-this.dir[1]],this.emit("sides",{}));for(let e of this.squad.flat())e.sta=Math.min(1,e.sta+(this.q==3?.8:.35));this.pendF=null;let t=this.q==2||this.q==3?1-(this.tipW||0):this.tipW||0;this.setInb(this.q>4?Math.random()<.5?0:1:t,0,7.62+.42)}ph_dead(){if(!this.pre&&this.pt>=this.deadT-.34&&this.clock>0&&(this.pre=!0,this.emit("precut",{})),this.pt>=this.deadT){this.pre=!1;let t=this.next;this.next=null,this.clock<=0?this.endQ():t&&t()}}ph_tip(t){let e=this.tip,i=this.ball,n=1.15;if(e.st==0)i.s.x=0,i.s.z=0,i.s.y=1.35,i.s.vx=i.s.vy=i.s.vz=0,i.acc=0,this.pt>n&&(e.st=1,i.free([0,7,0],0,[2,0,1]),this.sfx("whistle",[0,2,0],.6),e.jt=[.62+te()*.05,.62+te()*.05]);else if(e.st==1){let s=this.flt.t=this.pt-n;if(e.c.forEach((r,o)=>{let c=this.user(r);(c?c.tipJump(s):s>e.jt[o])&&!e["j"+o]&&(e["j"+o]=s,r.leap("tip",{hand:1,vx:0,vz:0}))}),i.s.vy<0&&i.s.y<3.35){let r=e.c.map((l,h)=>l.sc*1.2+l.r.vrt/260+(e["j"+h]?.35-Math.abs(e["j"+h]-.64)*1.6:-.5)+Math.random()*.22),o=r[0]>r[1]?0:1;this.tipW=o;let c=this.handlerOf(o,e.c[o]);e.st=2,this.poss=o,i.free(Ta(i.p,[c.x,1.3,c.z],.75),0),c.catchT={t:this.time+.75},this.flt={type:"pass",by:e.c[o],to:c,kind:"tip",t:0,T:.75,x:c.x,z:c.z,chk:new Set(iv(this))},this.phase="live",this.sc=24,this.bc=0,this.fc=!1,this.coach[0].reset(o==0,"tip"),this.coach[1].reset(o==1,"tip"),this.emit("tipwon",{h:e.c[o]});for(let l of this.users)l.onPoss()}}}ph_inb(t){let e=this.inb,i=e.by,n=this.ball;if(e.t+=t,e.st=="fetch")if(n.holder){let s=pt(i.x,i.z,e.x,e.z);if(this.coach[i.team].go(i,e.x,e.z,{r:.15,sprint:!0,face:s<1.2?Math.atan2(-e.x,-e.z*.3):null}),s<.4||e.t-e.t2>2.2){e.st="ready",e.t=0;for(let r of this.users)r.onSetup()}}else{let s=n.s;i.it.sprint=e.t>.5;let r=.15,o=s.x+s.vx*r,c=s.z+s.vz*r;this.coach[i.team].go(i,o,c,{r:.1,sprint:!0}),(!i.busy&&pt(s.x,s.z,i.x,i.z)<.75&&s.y<1.7&&e.t>.55||e.t>3.2)&&(n.holder=i,i.bal=i.body.toLocal(n.p),i.hold=null,i.dr.live=!1,i.dr.dead=!1,i.noDrib=!0,e.t2=e.t,this.flt=null)}else if(e.st=="ready"){i.it.x=i.it.z=0,i.it.face=Math.atan2(e.to.x-i.x,e.to.z-i.z);let s=this.users.find(c=>c.team==e.team),r=e.live?.35:1,o=!1;if(s&&s.wantInb(e))o=!0;else if(e.t>r&&!e.sent){let c=this.on[e.team].filter(l=>l!==i).map(l=>[this.passLine(i,l)*(l===e.to?1.35:.9)-(pt(l.x,l.z,i.x,i.z)>9?.4:0),l]).sort((l,h)=>h[0]-l[0])[0];(c[0]>.55||e.t>3.2)&&(e.to=c[1],o=!0)}s&&!o&&(o=!1),o&&!e.sent&&!i.pas&&(e.sent=!0,i.pass(e.to,"chest")),e.sent&&!n.holder&&(this.phase="live",this.sc=Math.min(24,e.live?24:this.sc),this.bc=0,this.fc=this.dir[e.team]*e.x>0&&!e.live,i.noDrib=!1,this.inb0=e,this.emit("live",{}))}}ph_live(){let t=this.inb0;if(t){let e=t.by;Math.abs(e.x)<14.325-.2&&Math.abs(e.z)<7.62-.2&&(this.inb0=null)}}ph_ft(t){let e=this.ft,i=e.h,n=this.ball;if(e.t+=t,i.it.x=i.it.z=0,i.it.face=e.s>0?Pt/2:-Pt/2,e.st=="set")if(n.holder===i){!i.act&&!i.dr.live&&e.t>.5&&e.t<1.9&&(i.dr.live=!0,i.hand=1,i.dr.ph=.05),e.t>1.9&&i.dr.live&&i.dr.ph<.15&&(i.dr.live=!1,i.hold=null);let s=this.user(i);!s&&e.t>2.7&&!i.act&&!e.fired&&(e.fired=!0,i.dr.live=!1,i.shoot({ft:!0})),s&&!i.act&&e.t>2&&s.wantFT()&&(e.fired=!0,i.dr.live=!1,i.shoot({ft:!0,human:!0}))}else e.st="air",e.t=0,e.i++;else if(e.st=="air"){let s=this.flt,r=e.i>=e.n,o=s&&s.type=="shot"&&(s.done||s.floor||s.hit&&n.s.y<2.55&&n.s.vy<0);if(r&&!(s&&s.make)&&s&&s.hit){this.phase="live",this.sc=14,this.fc=!0,i.noDrib=!1;return}if(o||e.t>3.2){if(r){if(i.noDrib=!1,s&&s.done){let c=i.team;this.afterMade(c,i.side)}else this.phase="live",this.sc=14,this.fc=!0;return}e.st="wait",e.t=0}}else e.t>1.1&&this.giveFT()}ph_over(){}ballEv(t,e,i){let n=this.flt;if(t=="score"){this.sfx("swish",[i.x,3.048,i.z],1,{clean:!n||!n.hit});let s=i.x>0?1:-1;if(n&&n.type=="shot"&&n.ft){this.score_(s);return}this.phase=="live"&&this.score_(s);return}(t=="rim"||t=="board")&&(this.sfx(t,[i.x,i.y,i.z],Y(e/6,.15,1.2)),this.emit(t,{x:i.x,y:i.y,z:i.z,v:e}),n&&(!n.hit&&t=="rim"&&n.type=="shot"&&!n.ft&&this.phase=="live"&&(this.sc=Math.max(this.sc,14)),n.hit=!0,n.ht=n.t)),t=="floor"&&(this.sfx("bounce",[i.x,0,i.z],Y(e/6,.1,1)),n&&(n.floor=!0,n.type=="shot"&&!n.done&&n.t>.2&&(n.missed||(n.missed=!0,this.missed(n)))))}missed(t){t.mm||(t.mm=!0,t.ft||this.heatUp(t.by,-(t.c>.6?10:16)),this.emit("miss",t))}loose(t){let e=this.ball,i=e.s,n=this.flt;if(this.phase!="live")return;if(!n){this.flt={type:"loose",t:0};return}if(n.type=="pass"){let o=n.to,c=[o.x+o.fwd[0]*.22,1.25*o.sc+o.y,o.z+o.fwd[1]*.22],l=Math.hypot(i.x-c[0],i.y-c[1],i.z-c[2]);if(n.kind=="oop"){let h=o.act;if(h&&h.type=="dunk"&&h.lob){if(n.t>=n.T-.03)if(Math.random()<.9-this.contest(o).c*.35){e.holder=o,o.bal=o.body.toLocal(e.p),this.flt=null,this.touch=o.team;for(let u of this.users)u.onTake(o,"oop");return}else{h.lob=!1,o.clear(),this.flt={type:"loose",t:0};return}}else n.t>n.T+.1&&(this.flt={type:"loose",t:0})}else{if(l<.52&&o.stun<=0&&o.y<.3||n.t>n.T-.02&&l<.85){this.take(o,"pass");return}if(n.t>n.T+.32){this.flt={type:"loose",t:0},o.catchT=null;return}}if(n.t>.04)for(let h of this.opp(n.by.team)){if(n.chk.has(h)||h.stun>0)continue;let u=h.x-i.x,f=h.z-i.z,d=Math.hypot(u,f),p=.62+(h.act&&h.act.type=="steal"?.35:0);if(d<p&&i.y<2.35*h.sc+h.y&&i.y>.25){n.chk.add(h);let x=this.user(h),g=h.act&&(h.act.type=="steal"||h.act.type=="jump"),m=(.3+.42*h.eff("stl")/99)*(1-d/p*.5)*(n.kind=="lob"?.7:1)*(x?1.15:this.diff.steal*.95)*(g?1.5:1)*(1.15-.35*n.by.r.pas/99),y=Math.hypot(i.vx,i.vz);if(n.t<.12&&(m*=.55),Math.random()<m){if(Math.random()<.62){this.take(h,"steal");return}i.vx*=-.15,i.vz*=-.15,i.vx+=te()*1.6,i.vz+=te()*1.6,i.vy=Math.abs(i.vy)*.4+1,this.turn(n.by,"deflect"),this.flt={type:"loose",t:0,by:h,stl:h},this.touch=h.team,n.to.catchT=null,this.sfx("strip",e.p,.8),this.emit("deflect",{o:h});return}}}return}if(n.type=="shot"){if(!n.ft&&n.kind!="dunk"&&n.t<.42&&!n.hit)for(let o of this.opp(n.by.team)){if(n.blk.has(o)||!o.act||o.act.type!="jump"||o.y<.06)continue;let c=9;for(let l of[0,1]){let h=o.body.palm(l);c=Math.min(c,Math.hypot(h[0]-i.x,h[1]-i.y,h[2]-i.z))}if(c<.4){n.blk.add(o);let l=this.user(o),h=Y(.02+.5*Math.pow(o.eff("blk")/99,1.5)-(c-.14)*.7,.01,.8)*(l?1.6:.38);if(Math.random()<h){this.block(o,n);return}}}if(n.done||!n.hit&&!(i.vy<0&&i.y<2.6)||n.make&&!n.floor)return;!n.missed&&(n.hit||i.y<2.6)&&(n.missed=!0,this.missed(n))}if(n.type=="tip")return;let s=null,r=-9;for(let o of this.all){if(o.stun>.1||o.cool>.35&&n.type!="shot"||o.act&&!["jump","steal"].includes(o.act.type))continue;let c=pt(o.x,o.z,i.x,i.z),l=o.y>.05,h=2.34*o.sc+o.y+.1,u=l?.8:.66;if(c>u||i.y>h||n.blkBy===o&&n.t<.35)continue;let f=(u-c)*1.1+o.eff("reb")*.0055+(h-i.y)*.12+Math.random()*.3+(this.user(o)?.1:0)+(l?.12:0)+(n.stl===o?.6:0)+(o.team!=this.poss&&n.type=="shot"?.16:0);f>r&&(r=f,s=o)}if(s){let o=n.type=="shot"||n.reb,c=Math.hypot(i.vx,i.vy,i.vz);n.tr=(n.tr||0)+t;let l=o?.1+.0022*s.eff("reb"):.24;Math.random()<1-Math.pow(1-Math.min(.9,l+(i.y<1.3?.25:0)),t*60)?this.take(s,o?"reb":n.stl&&s.team==n.stl.team?"strip":"loose"):o&&i.y>2.4&&Math.random()<.1*t*60&&(i.vx+=te()*1.2,i.vz+=te()*1.2,i.vy=1.6+Math.random(),this.touch=s.team,this.sfx("tap",e.p,.5))}}block(t,e){let i=this.ball.s,n=e.by;t.st.blk++,this.heatUp(t,20),n.st.fga+=0;let s=i.x-t.x,r=i.z-t.z,o=Math.hypot(s,r)||1,c=Math.random()<.4,l=[-t.side*-1*0+s/o*1.2+-n.side*Rt(1.5,c?6.5:3),c?1.2:2.6,r/o*1.5+te()*1.8];this.ball.free(l,0,[te()*8,te()*8,te()*8]),this.flt={type:"loose",t:0,by:t,reb:!0,blkBy:t},this.touch=t.team,this.heatUp(n,-10),this.sfx("block",this.ball.p,1),this.emit("block",{o:t,h:n,hard:c,f:e}),this.pendF=null;for(let h of this.all)h.rb=null}swat(){let t=this.ball.holder,e=t&&t.act;if(!e||this.phase!="live"||!(e.type=="layup"&&e.t/e.T>.45||e.type=="dunk"&&e.stage==1&&e.t>e.TA+e.tf*.35))return;let i=this.ball.p;e.chk=e.chk||new Set;for(let n of this.opp(t.team)){if(e.chk.has(n)||!n.act||n.act.type!="jump"||n.y<.05)continue;let s=9;for(let r of[0,1]){let o=n.body.palm(r);s=Math.min(s,Math.hypot(o[0]-i[0],o[1]-i[1],o[2]-i[2]))}if(s<.46){e.chk.add(n);let r=e.type=="dunk",o=Y(.02+.44*Math.pow(n.eff("blk")/99,1.5)-(s-.12)*.6-(r?.1+t.r.dnk/900:0),.01,.7)*(this.user(n)?1.6:.36);if(Math.random()<o){t.st.fga++;let c={by:t,c:.9,kind:r?"dunk":"layup"};t.clear(),t.y=0,t.stun=.35,this.block(n,c)}else r&&(e.poster=n)}}}collide(t){let e=this.all,i=e.length;this.swat();for(let n=0;n<i;n++)for(let s=n+1;s<i;s++){let r=e[n],o=e[s];if(Math.abs(r.y-o.y)>.9)continue;let c=(r.scr&&r.team!=o.team||o.scr&&r.team!=o.team?.74:.64)+(r.p.look.big+o.p.look.big)*.03,l=o.x-r.x,h=o.z-r.z,u=Math.hypot(l,h);if(u>=c||u<1e-4)continue;let f=c-u,d=l/u,p=h/u,x=b=>{let v=b.act&&b.act.type;return(v=="layup"||v=="dunk"?9:v=="shot"?4:b.scr?7:1)*(b.r.str+40)},g=x(r),m=x(o),y=Math.min(1,t*16),_=m/(g+m),S=g/(g+m);r.x-=d*f*_*y,r.z-=p*f*_*y,o.x+=d*f*S*y,o.z+=p*f*S*y;let w=(o.vx-r.vx)*d+(o.vz-r.vz)*p;if(w<0&&r.team!=o.team){let b=-w*.55;r.act||(r.vx-=d*b*_,r.vz-=p*b*_),o.act||(o.vx+=d*b*S,o.vz+=p*b*S);for(let[v,M,E]of[[r,o,1],[o,r,-1]]){if(v.hasBall&&-w>1.4){let A=(M.r.str-v.r.str)/100;if(v.bump=Math.max(v.bump,.1+A*.1),v.sta=Math.max(.03,v.sta-t*.05),(!v.bt||this.time-v.bt>.6)&&(v.bt=this.time,this.sfx("bump",[v.x,1,v.z],Y(-w/5,.2,1)),this.phase=="live"&&this.rules.fouls&&-w>3.6&&M.it.stance==2&&M.speed<.9&&!v.act)){let P=(M.chg?.42:.05)*$t((-w-3.2)/3);if(Math.random()<P){M.stagger(d*E,p*E,.9),this.charge(M,v);return}}}M.scr&&!v.scr&&!v.hasBall&&(v.bump=Math.max(v.bump,.22))}}}for(let n of e)if(!(this.phase=="inb"&&this.inb&&this.inb.by===n||this.inb0&&this.inb0.by===n||this.phase=="ft")){let r=14.325+(n.hasBall?-.12:.9),o=7.62+(n.hasBall?-.12:.7);n.hasBall&&!n.act?(n.x=Y(n.x,-r,r),n.z=Y(n.z,-o,o)):(n.x=Y(n.x,-14.325-1.1,14.325+1.1),n.z=Y(n.z,-7.62-.9,7.62+.9))}}bounds(){let t=this.ball,e=t.s;if(this.phase!="live"||this.practice||t.holder)return;let i=this.flt;if(!(i&&i.done)&&(Math.abs(e.x)>14.325+.1195||Math.abs(e.z)>7.62+.1195)){if(this.inb0&&i&&i.type=="pass"||e.y>.35&&Math.abs(e.x)<14.325+1.6&&Math.abs(e.z)<7.62+1.6)return;let n=1-this.touch;i&&i.type=="pass"&&this.turn(i.by,"out of bounds"),this.sfx("whistle",[e.x,2,e.z],.9),this.emit("oob",{t:n});let s=Math.abs(e.x)>14.325,r=s?Math.sign(e.x)*(14.325+.42):Y(e.x,-14.325+1,14.325-1),o=s?Y(Math.abs(e.z)<2.6?Math.sign(e.z||1)*2.9:e.z,-7.62+1,7.62-1):Math.sign(e.z)*(7.62+.42),c=n==this.poss;this.dead(1.1,()=>this.setInb(n,r,o,c?{sc:Math.max(this.sc,this.sc<14&&i&&i.type=="shot"?14:this.sc)}:{}))}}},iv=a=>a.all;var Kl=class{constructor(t,e,i){this.M=t,this.team=e,this.in=i,this.cur=t.on[e][0],this.fw=[0,-1],this.icons=!1,this.rs={on:!1,t:0,a:0,sw:0,down:0,fired:!1},this.shot=null,this.lastY=-9,this.tipP=!1,this.swT=0,this.assist=!0,this.autoPlay=!1,this.idle=0}set(t){t&&t!==this.cur&&(this.cur=t,t.it.stance=0,t.it.face=null,t.hup=0,t.scr=!1,t.ai.reset(),this.M.emit("switch",t),this.icons=!1)}world(t,e){let[i,n]=this.fw;return[-n*t-i*e,i*t-n*e]}pickDir(t,e,i=()=>!0){let n=this.cur,s=this.M,r=null,o=-9,c=Math.hypot(t,e);for(let l of s.on[this.team]){if(l===n||!i(l))continue;let h=l.x-n.x,u=l.z-n.z,f=Math.hypot(h,u)||1,d;c>.25?d=(h*t+u*e)/(f*c)*2.4-f*.045:d=s.coach[this.team].passEV(n,l).v*1.2-f*.05,d>o&&(o=d,r=l)}return r}onPass(t){this.set(t)}onTake(t,e){t.team==this.team?this.set(t):(this.M.poss!=this.team||e=="reb"||e=="steal"||e=="loose")&&this.defPick()}defPick(){let t=this.M,e=t.ball.s,i=t.ball.holder,n=null,s=99;for(let r of t.on[this.team]){let o=pt(r.x,r.z,e.x,e.z);i&&t.coach[this.team].manOf(r)===i&&(o-=1.5),o<s&&(s=o,n=r)}n&&(pt(this.cur.x,this.cur.z,e.x,e.z)>s+2.5||!t.on[this.team].includes(this.cur))&&this.set(n)}onPoss(){let t=this.M;t.poss==this.team&&t.flt&&t.flt.to?this.set(t.flt.to):this.defPick()}onSetup(){let t=this.M;if(t.on[this.team].includes(this.cur)||(this.cur=t.on[this.team][0]),t.phase=="ft")t.ft.h.team==this.team?this.set(t.ft.h):this.set(t.on[this.team].slice().sort((e,i)=>i.r.reb-e.r.reb)[0]);else if(t.phase=="inb")if(t.inb.team==this.team)this.set(t.inb.to);else{let e=t.coach[this.team];this.set(t.on[this.team].find(i=>e.manOf(i)===t.inb.to)||this.cur)}}tipJump(t){return this.tipP?!0:t>.95}wantInb(t){let e=this.in;if(e.hit("a")||e.hit("b")||e.hit("x")){let[i,n]=this.world(this.in.s.lx,this.in.s.ly);if(Math.hypot(i,n)>.3){let s=this.M.on[this.team].filter(r=>r!==t.by).map(r=>{let o=r.x-t.by.x,c=r.z-t.by.z,l=Math.hypot(o,c)||1;return[(o*i+c*n)/l,r]}).sort((r,o)=>o[0]-r[0])[0][1];t.to=s}return!0}return t.t>(t.live?1.1:3)}wantFT(){return this.in.hit("x")||this.in.s.ry>.7?(this.shot={by:this.in.s.ry>.7?"rs":"x"},!0):!1}drive(t){let e=this.M,i=this.in,n=i.s,s=this.cur;e.on[this.team].includes(s)||(s=this.cur=e.on[this.team][0]);let r=s.act;this.off=e.poss==this.team;let o=Math.hypot(n.lx,n.ly),[c,l]=this.world(n.lx,n.ly);if(e.phase=="tip"){(i.hit("x")||i.hit("y")||n.ry<-.7||n.ry>.7)&&(this.tipP=!0);return}if(this.tipP=!1,e.phase=="ft"){this.shot&&r&&r.type=="shot"&&!r.done&&(this.shot.by=="x"?!i.held("x"):n.ry<.4)&&r.want===null&&(r.want=r.t,this.shot=null),e.ft.h!==s&&(s.it.x=s.it.z=0);return}if(e.phase=="dead"||e.phase=="over"||e.phase=="brk"||e.phase=="pre"||e.phase=="inb"&&e.inb.by===s)return;let h=e.ball.holder===s,u=e.phase=="inb";s.it.x=c,s.it.z=l,s.it.sprint=n.rt>.35,s.it.face=null,s.it.stance=0,s.posting=!1,this.off?this.offence(s,r,h,u,o,c,l,t):this.defence(s,r,o,c,l,t),i.flush()}offence(t,e,i,n,s,r,o,c){let l=this.M,h=this.in,u=h.s,f=l.coach[this.team],d=l.flt;if(!i){if(d&&d.type=="pass"&&d.to===t&&!e){let w=pt(t.x,t.z,d.x,d.z);if(w>.12){let b=s>.3?.55:0,v=[(d.x-t.x)/w,(d.z-t.z)/w],M=Math.min(1,w/.45);t.it.x=v[0]*M*(1-b)+r*b,t.it.z=v[1]*M*(1-b)+o*b,t.it.sprint=w>1.4}w<1.6&&(t.it.face=Math.atan2(l.ball.s.x-t.x,l.ball.s.z-t.z)),(h.held("x")||u.ry>.7)&&(this.queue=.45);return}if(!e&&(h.hit("y")||h.hit("x"))&&d&&(d.type=="shot"||d.type=="loose")){t.leap("reb",{vx:t.vx*.3,vz:t.vz*.3});return}h.hit("a")&&l.ball.holder&&l.ball.holder.team==this.team&&l.phase=="live"&&!n&&l.ball.holder.pass(t,"chest");return}if(n)return;let p=t.rim,x=t.side,g=(x*12.725-t.x)/(p||1),m=-t.z/(p||1),y=t.vx*g+t.vz*m,_=r*g+o*m;if(this.queue&&(this.queue=0,h.held("x")||u.ry>.6)){this.startShot(t,p,y,_,s,r,o,h.held("x")?"x":"rs");return}if(e&&e.type=="shot"&&this.shot){if(!(this.shot.by=="x"?h.held("x"):u.ry>.45||Math.hypot(u.rx,u.ry)>.5)&&e.want===null&&!e.done){if(e.t<.15&&e.tR-e.t>.22){this.shot=null;let b=t.dr.wasLive;t.clear(),t.fake(),b&&(t.dr.dead=!0);return}e.want=e.t,this.shot=null}if(h.hit("a")){let b=this.pickDir(r,o);b&&(this.shot=null,t.pass(b,"chest"))}return}if(e&&(e.type=="layup"||e.type=="dunk")){if(h.hit("a")||h.hit("b")){let w=this.pickDir(r,o);w&&!e.done&&t.pass(w,h.s.b>.4?"bounce":"chest")}return}if(e&&e.type=="fake"&&e.t>.3){if(h.hit("x")){t.clear(),this.startShot(t,p,y,_,s,r,o,"x");return}if(!t.dr.dead&&s>.5){t.clear(),t.startDribble(),t.sta=Math.max(.05,t.sta-.004);return}}if(e)return;if(h.hit("rb")&&(this.icons=!this.icons,this.iT=2.2),this.icons){this.iT-=c,this.iT<=0&&(this.icons=!1);let w=this.mates();for(let[b,v]of Object.entries(w))if(h.hit(b)){this.icons=!1,t.pass(v,l.passLine(t,v)<.55&&pt(t.x,t.z,v.x,v.z)>5?"lob":"chest");return}}let S=l.near(t);if(u.lt>.4?p<6.8&&S[1]<2.4?(t.posting=!0,t.it.face=Math.atan2(-g,-m)+(t.hand?-.35:.35),t.it.sprint=!1,t.it.x*=.62,t.it.z*=.62):(t.it.face=Math.atan2(g,m),t.it.sprint=!1,t.it.x*=.7,t.it.z*=.7):s<.2&&(t.it.face=Math.atan2(g,m)),t.dr.dead&&(t.it.x=t.it.z=0,t.it.sprint=!1,t.posting=!1,t.it.face=s>.35?Math.atan2(r,o):Math.atan2(g,m)),h.hit("x")){this.startShot(t,p,y,_,s,r,o,"x");return}if(h.hit("a")||h.hit("b")){let w=u.b>.4,b=this.pickDir(r,o);b&&t.pass(b,w?"bounce":l.passLine(t,b)<.4&&pt(t.x,t.z,b.x,b.z)>5.5?"lob":"chest");return}if(h.hit("y")){let w=this.pickDir(r,o);if(w){if((u.lb>.4||w.wantBall||w.rim<4.6&&w.speed>2.4)&&w.r.dnk>=60&&f.oop(t,w))return;t.pass(w,"lob")}return}if(h.hit("lb")){let w=l.on[this.team].filter(b=>b!==t).sort((b,v)=>(v.p.pos=="C")+(v.p.pos=="PF")*.8-(b.p.pos=="C")-(b.p.pos=="PF")*.8);f.play&&f.stop(),f.start("pnr",t,w[0],{side:s>.3?this.sideOf(t,r,o):void 0})}if(h.hit("left")&&(f.play&&f.stop(),f.start("iso",t,null),l.emit("call","ISOLATION")),h.hit("right")){let w=l.on[this.team].filter(b=>b!==t).sort((b,v)=>v.r.ins+v.r.str-b.r.ins-b.r.str)[0];f.play&&f.stop(),f.start("post",t,w),l.emit("call","POST UP \u2014 "+w.p.last.toUpperCase())}if(h.hit("down")){f.play&&f.stop();let w=l.on[this.team].filter(b=>b!==t).sort((b,v)=>v.r.str-b.r.str)[0];f.start("pin",t,w),l.emit("call","OFF-BALL SCREEN")}this.stick(t,c,p,y,_,s,r,o)}sideOf(t,e,i){return i>=0?1:-1}mates(){let t=this.M,e=t.on[this.team].filter(n=>n!==this.cur),i={};return["a","b","x","y"].forEach((n,s)=>{e[s]&&(i[n]=e[s])}),i}stick(t,e,i,n,s,r,o,c){let l=this.in,h=l.s,u=this.rs,f=Math.hypot(h.rx,h.ry),d=Math.atan2(h.rx,-h.ry);if(f>.62&&!u.on&&(u.on=!0,u.t=0,u.a0=d,u.a=d,u.sw=0,u.fired=!1),u.on){if(u.t+=e,f>.5&&(u.sw+=Ce(d-u.a),u.a=d),f<.32){u.fired||this.flick(t,u),u.on=!1;return}if(!u.fired&&Math.abs(u.sw)>1.9){u.fired=!0,t.dr.live||t.startDribble(),t.move("spin");return}if(!u.fired&&u.t>.12&&Math.abs(u.sw)<.6&&h.ry>.62){u.fired=!0,this.startShot(t,i,n,s,r,o,c,"rs");return}!u.fired&&u.t>.1&&Math.abs(u.sw)<.5&&h.ry<=.62&&(u.fired=!0,this.flick(t,u))}}flick(t,e){let[i,n]=this.world(Math.sin(e.a0),-Math.cos(e.a0));if(!t.dr.live){if(t.dr.dead)return;t.startDribble()}let s=t.yaw,r=i*Math.cos(s)-n*Math.sin(s),o=i*Math.sin(s)+n*Math.cos(s),c=r*(t.hand?1:-1),l=this.in.s.rt>.35,h;o<-.62?h=t.speed<1.2||this.in.s.lt>.4?"step":"behind":o>.72?h="hesi":c>0?h=o<-.2?"btl":l?"behind":"cross":h="inout",h=="behind"&&c<0&&(h="step"),t.move(h)}startShot(t,e,i,n,s,r,o,c){let l=this.M,h=this.in.s.rt>.35,u=c=="rs";if(!t.hasBall)return;let f=t.r,d=l.near(t),p=l.coach[this.team].wall(t);t.dr.wasLive=t.dr.live;let x=e<1.9,g=e<3.2+Math.max(0,i)*.22&&i>1.1&&n>-.15;if(l.clock<.45&&!x){this.jump(t,c,{});return}if(x||g){if(f.dnk>=55&&(h&&(i>2||x&&f.dnk>=68)||x&&f.dnk>=80&&p<.55)&&!(e<.62)&&!(p>.8&&f.dnk<86)){let S;if(u&&(S=["windmill","cradle","reverse"][Math.floor(Math.random()*3)]),u&&f.dnk<76&&(S="two"),t.dunk({kind:S,human:!0}),t.act){this.shot=null;return}}let _=Math.abs(r*-(-t.z/(e||1))+o*(t.side*12.725-t.x)/(e||1));x&&t.posting&&s>.3&&n<.2?t.layup({kind:"hook",human:!0}):e>2.6&&p>.6&&!h?t.layup({kind:"floater",human:!0}):t.layup({human:!0,euro:s>.5&&_>.55&&e>2?Math.sign(r*Math.cos(t.yaw)-o*Math.sin(t.yaw))||1:0}),this.shot=null;return}if(t.posting&&e<4.2&&s>.3&&n>.4){t.layup({kind:"hook",human:!0}),this.shot=null;return}let m=s>.55&&n<-.35&&e<8.5;this.jump(t,c,m?{kind:"fade",dx:r,dz:o}:{dx:r*.35*(t.speed>2?1:0),dz:o*.35*(t.speed>2?1:0)})}jump(t,e,i){let n=(e=="rs",0);t.shoot({...i,human:!0}),t.act&&t.act.type=="shot"&&(this.shot={by:e},t.act.three=cs(t.x,t.z,t.side))}defence(t,e,i,n,s,r){let o=this.M,c=this.in,l=c.s,h=o.coach[this.team],u=o.ball,f=u.holder;if(c.hit("a")){let p=null,x=-9;for(let g of o.on[this.team]){if(g===t)continue;let y=-pt(g.x,g.z,u.s.x,u.s.z);if(i>.4){let _=g.x-t.x,S=g.z-t.z,w=Math.hypot(_,S)||1;y=(_*n+S*s)/w*6-w*.3}y>x&&(x=y,p=g)}if(p){this.set(p);return}}if(e&&!e.free||t.stun>0)return;let d=f||(o.flt&&o.flt.type=="pass"?o.flt.to:null);if(l.lt>.4&&d){t.it.stance=2;let p=d.side*12.725,x=d.rim||1,g=(p-d.x)/x,m=-d.z/x;t.it.face=Math.atan2(d.x-t.x,d.z-t.z);let y=h.manOf(t),_=pt(t.x,t.z,d.x,d.z)<3.2;if(this.assist&&_){let w=d.x+d.vx*.1+g*1.05,b=d.z+d.vz*.1+m*1.05,v=w-t.x,M=b-t.z,E=Math.hypot(v,M),P=.42*(i>.15?$t((n*v+s*M)/((E||1)*i)+.35):.55)*Math.min(1,E/.5);t.it.x=Y(n*(1-P*.6)+v/(E||1)*P,-1,1),t.it.z=Y(s*(1-P*.6)+M/(E||1)*P,-1,1)}}else d&&pt(t.x,t.z,d.x,d.z)<3&&!(l.rt>.35)&&i<.75&&(t.it.stance=2,t.it.face=Math.atan2(d.x-t.x,d.z-t.z));if(t.chg=c.held("b")&&t.speed<1.2,(c.held("b")||Math.hypot(l.rx,l.ry)>.6)&&(t.hup=.12),c.hit("x")&&t.steal(),c.hit("y")){let p=o.flt,x=p&&p.type=="shot"||p&&p.type=="loose",g=n*1.4,m=s*1.4,y=d||null;if(x)t.leap("reb",{vx:t.vx*.35+n,vz:t.vz*.35+s});else{if(y&&this.assist){let _=y.x-t.x,S=y.z-t.z,w=Math.hypot(_,S)||1;w<2.8&&(g=_/w*Math.max(0,w-.7)*1.5,m=S/w*Math.max(0,w-.7)*1.5)}t.leap("block",{vx:g,vz:m,face:y?Math.atan2(y.x-t.x,y.z-t.z):null})}}}};var Zl=(a,t,e)=>[a,t,e],Aa=(a,t,e,i)=>{for(let n=0;n<3;n++)a[n]=Bt(a[n],t[n],e,i)},Jl=class{constructor(t){this.st=t,this.mode=0,this.p=Zl(0,5,14),this.t=Zl(0,1,0),this.fov=36,this.az=1,this.shake=0,this.f=Zl(0,1,0),this.fw=[0,-1],this.cut=!0,this.zoom=1,this.shot=null,this.T=0,this.ballS=Zl(0,1,0),this.pk=0,this.ps=0}snap(){this.cut=!0}kick(t){this.shake=Math.max(this.shake,t)}play(t){this.shot=t,t.e=0}hold(t,e,i,n,s,r,o){let c=e[0]-t[0],l=e[2]-t[2],h=Math.hypot(c,l)||1,u=c/h,f=l/h,d=Math.atan2(t[1]-e[1],h),p=Math.tan(i*Pt/360),x=p*this.st.cam.aspect,g=Math.cos(d),m=t[1]*Math.sin(d),y=t[1]/Math.tan(d+Math.atan(.68*p)),_=(L,C)=>{let I=L-t[0],N=C-t[2];return[I*u+N*f,N*u-I*f]},S=_(n[0],n[2]),w=s.flt,b=s.phase=="inb"&&s.inb&&s.inb.by,v=Math.max(0,y-.9-S[0]),M=0;if(b&&(v=Math.max(v,y-.7-_(b.body.x,b.body.z)[0])),r&&(s.phase=="live"||s.phase=="inb")){let L=_(r.body.x,r.body.z),C=.84*x,I=.7*x,N=L[0]*g+m,U=S[0]*g+m;v=Y(Math.max(v,y-L[0],(Math.abs(L[1]-S[1])-C*N-I*U)/((C+I)*g)),0,6.5);let F=C*Math.max(1,N+v*g),k=I*Math.max(1,U+v*g);M=Y(Y(0,-F-L[1],F-L[1]),-k-S[1],k-S[1])}w&&w.type=="pass"&&w.to===r&&(v*=.6),v=Y(v,0,6.5),this.cut?(this.pk=v,this.ps=M):(this.pk=Bt(this.pk,v,v>this.pk?.17:.6,o),this.ps=Bt(this.ps,M,.32,o));let E=-u*this.pk+f*this.ps,A=-f*this.pk-u*this.ps;t[0]+=E,t[2]+=A,e[0]+=E,e[2]+=A;let P=Math.abs(t[0])-(14.325+3.7);if(P>0){let L=Math.min(P,4.4);t[1]+=L*[.32,0,.5,.1][this.mode],t[0]=Math.sign(t[0])*(14.325+3.7+L)}}update(t,e,i){this.T+=t;let n=this.st,s=n.cam,r=n.post.fin.uniforms;this.shake*=Math.pow(.02,t);let o,c,l,h=null;if(this.shot){if(n.arena)for(let _ of n.arena.hoops)_.hide=!1,_.fade.value=1;let g=this.shot;g.e+=t;let m=Math.min(1,g.e/g.dur),y=g.fn(m,g.e);if(o=y.p,c=y.t,l=y.fov,h=y.dof,g.e>=g.dur){let _=g.end;this.shot=null,this.cut=!0,_&&_()}this.p=o.slice(),this.t=c.slice(),this.fov=l}else{let g=n.arena&&n.arena.hoops,m=e.ball.s,y=e.ball.holder,_=e.dir[e.poss];if(this.cut||this.sd===void 0)this.sd=_,this.sw=0;else if(_!=this.sd){this.sw+=t;let E=e.phase=="inb"&&e.inb&&e.inb.live?e.inb:null;this.sw>(E?E.st=="fetch"?2.4:.1:.28)&&(this.sd=_)}else this.sw=0;let S=e.phase=="live"&&e.flt&&!e.flt.done?e.flt:null,w=S&&(S.type=="shot"?S.by:S.type=="pass"&&S.to?S.to:null),b=S&&S.type=="pass"?.5:.34,v=[Y(w?st(m.x,w.x,b):m.x,-14.325-1,14.325+1),Y(m.y,.8,2.8),Y(w?st(m.z,w.z,Math.max(b,.42)):m.z,-7.62-1,7.62+1)];this.cut?this.ballS=v.slice():Aa(this.ballS,v,y?.1:.16,t);let M=this.ballS;if(e.phase=="ft"){let E=e.ft.s,A=e.ft.h,P=e.ft.st=="air";o=[E*(ui-(P?4.3:4.5)),2.12,1.3],c=[E*(12.725-.2),1.98,-.05],l=36,(this.cut||!this.ftOn)&&(this.p=o.slice(),this.t=c.slice(),this.fov=l,this.cut=!1),this.ftOn=!0,Aa(this.p,o,.25,t),Aa(this.t,c,.18,t)}else{this.ftOn&&(this.ftOn=!1,this.cut=!0);let E=this.sd,A=this.mode;if(A==1){let P=Y(M[0]*.8+E*1.2,-8.6,8.6),L=P;if(l=29.5,i&&(e.phase=="live"||e.phase=="inb")){let I=i.body.x-P,N=Math.abs(I)-6.9;N>0&&(L+=Math.sign(I)*Math.min(N,2.6),l+=Y((N-1.6)*2.2,0,6.5))}this.ps=this.cut?L-P:Bt(this.ps,L-P,.32,t),L=P+this.ps,o=[L*.86,6.3,7.62+10.4];let C=Math.max(M[2],i&&e.phase!="dead"?i.body.z:-9);c=[L,1.15,M[2]*.22-.6+Math.max(0,C-4.2)*.9]}else{let P=this.az=this.cut?E:st(this.az,E,1-Math.pow(2,-t/.2)),L=Math.sin(P*Pt/2),C=[{b:8.9,h:4.95,f:36,lx:4.3,ly:1},null,{b:6.4,h:2.65,f:44,lx:4.2,ly:1.5},{b:9.4,h:9.2,f:36,lx:3.6,ly:.5}][A],I=1-Math.abs(L),N=M[0]+L*.3;{let G=L*N;G>6.6&&(N=L*(6.6+(G-6.6)*.46))}let U=N-L*C.b,F=M[2]*.74+I*9*(M[2]>=0,1),k=zt(L*M[0],12.725-6,12.725);U-=L*k*.4,o=[U,C.h+I*1.4+k*.35,F],c=[st(N+L*C.lx,L*(12.725-1.2),k*.35),C.ly+k*.45+Math.max(0,M[1]-2)*.25,M[2]*.65],l=C.f+(M[1]>2.4?1.5:0),this.hold(o,c,C.f,M,e,i,t)}this.cut?(this.p=o.slice(),this.t=c.slice(),this.fov=l,this.cut=!1):(Aa(this.p,o,.16,t),Aa(this.t,c,.11,t),this.fov=Bt(this.fov,l,.2,t))}if(g)for(let E of g)E.hide=this.p[0]*E.s>12.725-1.2&&(c[0]-o[0])*E.s<0&&Math.abs(this.p[2])<6&&this.mode!=1;o=this.p,c=this.t,l=this.fov}let u=this.shake,f=(g,m)=>Math.sin(this.T*g+m)*Math.sin(this.T*g*.61+m*2);s.position.set(o[0]+f(47,1)*u*.1,o[1]+f(53,2)*u*.12,o[2]+f(43,3)*u*.1),s.fov=l*this.zoom,s.lookAt(c[0]+f(39,4)*u*.05,c[1]+f(61,5)*u*.09,c[2]),s.updateMatrixWorld();let d=c[0]-o[0],p=c[2]-o[2],x=Math.hypot(d,p)||1;this.shot||(this.fw=[d/x,p/x]),h?r.uDof.value.set(h[0],h[1],h[2]):r.uDof.value.set(10,0,0),n.focus(Y(this.shot?c[0]:this.ballS[0]+(e.dir[e.poss]||1)*1.5,-9,9),0)}},jl=class a{constructor(t,e,i=420){this.N=t,this.K=e*16,this.cap=i,this.xyz=new Float32Array(i*t*3),this.buf=new Float32Array(this.cap*t*this.K),this.ball=new Float32Array(this.cap*7),this.hoop=new Float32Array(this.cap*4),this.fc=new Float32Array(this.cap*t*7),this.tm=new Float64Array(this.cap),this.who=new Array(this.cap),this.i=0,this.len=0,this.acc=0}clear(){this.len=0}rec(t,e,i,n,s,r){if(this.acc+=t,this.acc<1/62)return;this.acc=0;let o=this.i,c=o*this.N*this.K,l=o*this.N*3,h=o*this.N*7;for(let f of i)f.face&&this.fc.set(f.face.v,h),h+=7,this.buf.set(f.body.mat,c),c+=this.K,this.xyz[l++]=f.body.x,this.xyz[l++]=f.body.y,this.xyz[l++]=f.body.z;let u=o*7;this.ball[u]=n.x,this.ball[u+1]=n.y,this.ball[u+2]=n.z;for(let f=0;f<4;f++)this.ball[u+3+f]=s[f];this.hoop[o*4]=r[0].flex,this.hoop[o*4+1]=r[0].shake,this.hoop[o*4+2]=r[1].flex,this.hoop[o*4+3]=r[1].shake,this.tm[o]=e,this.who[o]=i.slice(),this.i=(o+1)%this.cap,this.len=Math.min(this.len+1,this.cap)}at(t){let e=this.len,i=(this.i-e+this.cap)%this.cap,n=0,s=e-1,r=h=>this.tm[(i+h)%this.cap];if(!e)return null;for(;n<s;){let h=n+s+1>>1;r(h)<=t?n=h:s=h-1}let o=(i+n)%this.cap,c=(i+Math.min(e-1,n+1))%this.cap,l=this.tm[c]-this.tm[o];return{a:o,b:c,f:l>1e-6?$t((t-this.tm[o])/l):0}}get start(){return this.tm[(this.i-this.len+this.cap)%this.cap]}pose(t,e,i){let n=this.N*this.K,s=t.a*n+e*this.K,r=t.b*n+e*this.K,o=this.buf,c=t.f;for(let l=0;l<this.K;l++)i[l]=o[s+l]*(1-c)+o[r+l]*c}face(t,e){let i=(t.a*this.N+e)*7;return this.fc.subarray(i,i+7)}posAt(t,e){let i=this.N*3,n=t.a*i+e*3,s=t.b*i+e*3,r=this.xyz;return[0,1,2].map(o=>st(r[n+o],r[s+o],t.f))}clip(t,e){let i=[];for(let r=0;r<this.len;r++){let o=(this.i-this.len+r+this.cap)%this.cap;this.tm[o]>=t&&this.tm[o]<=e&&i.push(o)}let n=new a(this.N,this.K/16,Math.max(2,i.length)),s=this.N*this.K;return i.forEach((r,o)=>{n.buf.set(this.buf.subarray(r*s,r*s+s),o*s),n.xyz.set(this.xyz.subarray(r*this.N*3,(r+1)*this.N*3),o*this.N*3),n.ball.set(this.ball.subarray(r*7,r*7+7),o*7),n.hoop.set(this.hoop.subarray(r*4,r*4+4),o*4),n.fc.set(this.fc.subarray(r*this.N*7,(r+1)*this.N*7),o*this.N*7),n.tm[o]=this.tm[r],n.who[o]=this.who[r]}),n.len=i.length,n.i=0,n}ballAt(t,e,i){let n=t.a*7,s=t.b*7,r=this.ball,o=t.f;e.set(st(r[n],r[s],o),st(r[n+1],r[s+1],o),st(r[n+2],r[s+2],o)),i.set(r[n+3],r[n+4],r[n+5],r[n+6])}};var nv={yell:{open:.88,effort:.62},smile:{smile:.95,open:.1},smirk:{smile:.5},down:{sad:.85},what:{sad:.8,open:.34},ouch:{effort:.95,open:.18},proud:{effort:.3,smile:.32},focus:{effort:.3}},ks=class{constructor(t=1){this.v=new Float32Array(7),this.bt=Rt(.4,3),this.bl=9,this.ph=Rt(0,fe),this.m=null,this.sx=this.sy=0,this.st=0,this.loud=t*.6180339%1>.38,this.base=.04+.09*(t*.7548776%1)}feel(t,e=1.6,i=0,n=1){let s=nv[t],r=s==null?0:n*Math.max(...Object.values(s));this.m&&this.m.t<this.m.dur*.6&&this.m.p>r+.05||(this.m={o:s,dur:e,t:-i,amp:n,p:r})}update(t,e,i,n){let s=this.v,r=i?i.sta:1,o=i?i.speed:0,c=$t((.95-r)*1.45);this.ph=(this.ph+t*fe*(.25+.55*c+.035*Math.min(6,o)))%fe;let l=(.02+.24*c+.016*Math.min(6,o))*(.35+.65*(.5+.5*Math.sin(this.ph))),h=this.base,u=0,f=0;if(i&&i.it){let _=i.act;if(_)switch(_.type){case"shot":h+=.2,l*=.25;break;case"layup":h+=.42,l+=.12;break;case"dunk":h+=.8,l+=.36;break;case"jump":h+=_.kind=="contest"?.34:.6,l+=_.kind=="contest"?.3:.16;break;case"steal":h+=.42;break}else i.it.sprint&&o>4.5&&(h+=.15);i.posting&&(h+=.28),(i.stun>0||i.stumble>0)&&(l+=.35,f+=.45),i.onfire&&(u+=.16)}let d=this.m;if(d){if(d.t+=t,d.t>=d.dur)this.m=null;else if(d.t>0){let _=zt(d.t,0,.14)*(1-zt(d.t,d.dur*.62,d.dur))*d.amp,S=d.o;l=st(l,S.open||l*.5,_),h=st(h,S.effort||0,_),u=st(u,S.smile||0,_),f=st(f,S.sad||0,_)}}h*=1-.45*$t(l),u*=1-.45*$t(l),f*=1-.35*$t(l);let p=[l,h,u,f];for(let _=0;_<4;_++)s[_]=Bt(s[_],$t(p[_]),p[_]>s[_]?.05:.13,t);this.bt-=t,this.bl+=t,this.bt<=0&&(this.bt=Math.random()<.18?.28:Rt(1.6,5.2),this.bl=0);let x=this.bl/.17,g=x<.32?x/.32:x<1?1-(x-.32)/.68:0;this.st-=t,this.st<=0&&(this.st=Rt(.35,1.9),this.sx=Rt(-.06,.06),this.sy=Rt(-.035,.035));let m=0,y=0;if(n&&e){let _=e.head.matrix.elements,S=n[0]-_[12],w=n[1]-_[13]-.05,b=n[2]-_[14],v=Math.hypot(S,w,b)||1,M=(_[0]*S+_[1]*w+_[2]*b)/v,E=(_[4]*S+_[5]*w+_[6]*b)/v,A=(_[8]*S+_[9]*w+_[10]*b)/v;if(A>-.2){let P=Math.max(A,.35);m=Y(M/P*.62,-.3,.3),y=Y(E/P*.58,-.2,.16)}}s[5]=Bt(s[5],m+this.sx,.025,t),s[6]=Bt(s[6],y+this.sy,.03,t),s[4]=Math.min(1,Math.max(g,Y(-s[6]*.9-.02,0,.2)+(c>.7?.1:0))),e&&e.face(s)}};var Bd=[["shoot","ball","Hold {X} to shoot. Let go in the green"],["guard","def","Hold {LT} to stay in front of your man"],["drib","ball","Flick {RS} to dribble past him. {RT} sprints"],["steal","def","{X} steals, {Y} jumps to block, {A} switches player"],["dunk","near","{RT} and {X} on the way to the rim: dunk or layup"],["pass","ball","{A} passes where you point. {LB} calls a screen"],["fake","ball","Tap {X} for a pump fake, then blow by him"],["icon","ball","{RB} then a button passes to that exact teammate"]],sv={X:"SPACE",A:"J",B:"K",Y:"L",LT:"E",RT:"SHIFT",LB:"Q",RB:"I",RS:"ARROWS"},kd=(a,t)=>{let e=new Ct(a);return new Qt(e.r,e.g,e.b,t)},rv={id:"REF",city:"",name:"",full:"",c:["#4a4f57","#15171a","#15171a","#15171a"],style:{num:"Saira Extra Condensed",pat:"none"}},qh=class{constructor(t,e=900){this.n=e,this.i=0,this.p=new Float32Array(e*3),this.v=new Float32Array(e*3),this.c=new Float32Array(e*4),this.s=new Float32Array(e),this.l=new Float32Array(e),this.L=new Float32Array(e).fill(1),this.g=new Float32Array(e);let i=this.G=new Te;i.setAttribute("position",new Re(this.p,3).setUsage(os)),i.setAttribute("c",new Re(this.c,4).setUsage(os)),i.setAttribute("s",new Re(this.s,1).setUsage(os)),this.m=new ti({transparent:!0,depthWrite:!1,blending:ur,blendSrc:Cs,blendDst:ia,uniforms:{H:{value:900}},vertexShader:"attribute vec4 c;attribute float s;uniform float H;varying vec4 vC;void main(){vC=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=c.a>0.?s*H*projectionMatrix[1][1]/-m.z*.5:0.;}",fragmentShader:"varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;float a=vC.a>1.5?step(max(abs(q.x),abs(q.y)*1.8),.45):smoothstep(.5,.0,length(q));float k=vC.a>1.5?vC.a-1.:vC.a;gl_FragColor=vec4(vC.rgb*a*k,vC.a>1.5?a*k:a*k*.25);}"}),this.M=new Gr(i,this.m),this.M.frustumCulled=!1,this.M.renderOrder=6,t.add(this.M),this.scene=t}add(t,e,i,n,s,r,o,c,l,h=0,u=0){let f=this.i;this.i=(f+1)%this.n,this.p.set([t,e,i],f*3),this.v.set([n,s,r],f*3),this.c.set([o.r,o.g,o.b,u?1.99:1],f*4),this.s[f]=c,this.l[f]=this.L[f]=l,this.g[f]=h,this.sol=this.sol||new Uint8Array(this.n),this.sol[f]=u}update(t,e){this.m.uniforms.H.value=e;for(let i=0;i<this.n;i++){if(this.l[i]<=0){this.c[i*4+3]=0;continue}this.l[i]-=t;let n=i*3;this.v[n+1]-=this.g[i]*t,this.sol&&this.sol[i]&&(this.v[n]+=Math.sin(this.l[i]*5+i)*t*2,this.v[n+1]=Math.max(this.v[n+1],-1.5));for(let r=0;r<3;r++)this.p[n+r]+=this.v[n+r]*t;this.p[n+1]<.02&&(this.p[n+1]=.02,this.v[n]*=.9,this.v[n+2]*=.9);let s=$t(this.l[i]/this.L[i]);this.c[i*4+3]=this.sol&&this.sol[i]?1+Math.min(.99,s*3):s}for(let i of["position","c","s"])this.G.attributes[i].needsUpdate=!0}dispose(){this.scene.remove(this.M),this.G.dispose(),this.m.dispose()}},Ql=class{constructor(t,e){this.app=t,this.cfg=e,this.T=[Fe[e.home],Fe[e.away]],this.paused=!1,this.rp=null,this.hl=[],this.best=null,this.intro=null,this.done=!1,this.fr=0,this.queueRp=null,this.cov=null,this.lastRp=-99,this.slow=1,this.jm=null}async build(t){let e=this.app,i=this.S=e.stage,n=this.cfg,s=this.T,r=e.core,o=()=>new Promise(p=>setTimeout(p,0));t(.02,"Laying the hardwood"),await o();let c=this.ar=i.buildArena(s[0],s[1],e.atlas);await o(),this.M=new Yl({rig:r.rig,db:r.db,ev:e.ev||(e.ev=$l(r.rig,r.db)),teams:s,qlen:n.qlen,diff:n.diff,on:(p,x)=>this.ev(p,x),practice:n.practice?{team:n.user}:null,rules:{fouls:n.fouls!==!1,fatigue:n.fatigue!==!1,subs:n.fatigue!==!1}}),n.fatigue===!1&&(this.M.fk=0);let l=0,h=i.q.jersey;for(let p of[0,1]){let x={jsize:h};for(let g of this.M.squad[p]){t(.08+.82*l/20,l%4<2?"Lacing up":"Pressing the jerseys"),await o();let m=g.gfx=new Ns(r.athlete,g.p,s[p],p==0,x);i.scene.add(m.group),g.face=new ks(g.p.look.seed),l++}}this.refs=[];let u=gn(8,8),f=u.getContext("2d");f.fillStyle="#121316",f.fillRect(0,0,8,8);let d=xn(u);for(let[p,x]of[{tone:"l1",tex:"light",hair:"short",hairC:"#4a4038"},{tone:"d2",tex:"dark",hair:"bald",hairC:"#0d0a09"}].entries()){let g={num:[24,61][p],pos:"PG",last:"",name:"Official",ovr:50,r:{ins:50,dnk:25,mid:50,thr:50,ft:50,hnd:50,pas:50,spd:52,str:50,vrt:40,stl:50,blk:50,pd:50,id:50,reb:50,iq:80,sta:99},look:{h:.925,big:.22,lean:.15,face:{f_age:.7},beard:p?"stubble":"none",sl:3,lg:3,kn:0,hb:0,tat:0,tatR:0,sock:.2,shoe:2,seed:771+p*31,...x}},m=new Er(this.M,g,0);m.isRef=!0,Object.defineProperty(m,"hasBall",{get:()=>!1}),m.gfx=new Ns(r.athlete,g,rv,!1,{shorts:d,jsize:512});for(let y of["uLegL","uLegR"])m.gfx.u[y].value.copy(kd("#101114",1));for(let y of["uSlvL","uSlvR"])m.gfx.u[y].value.copy(kd("#4a4f57",1));i.scene.add(m.gfx.group),m.face=new ks(p+3),this.refs.push(m)}t(.94,"Opening the doors"),await o(),this.sp=new qh(i.scene),this.ring(),this.rec=new jl(10,r.rig.n),this.dir=new Jl(i),this.dir.mode=e.set.cam|0,this.hud=new kl(s,{meter:e.set.meter,min:!1}),this.hud.size(e.W,e.H),this.user=null,n.user>=0&&(this.user=new Kl(this.M,n.user,e.input),this.user.assist=e.set.assist,this.M.users.push(this.user)),this.seats(),this.refs[0].place(0,-.62,0),this.refs[1].place(-3,7.62+.74,Pt),this.M.start(),n.practice?this.refs[0].place(-3,-7.62-.72,0):this.M.phase="pre",this.hud.show(!1),t(1,"Tip-off"),this.tickAll(1/60),e.audio.startBeds(),e.audio.stopMusic(1.2),this.draw(1/60),this.draw(1/60),n.skipIntro?this.tipOff():this.startIntro()}ring(){let t=this.rm=new ti({transparent:!0,depthWrite:!1,uniforms:{c:{value:new Ct("#f6f0e4")},s:{value:1},a:{value:0},o:{value:1}},vertexShader:"varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u;uniform vec3 c;uniform float s,a,o;void main(){float r=length(u),w=fwidth(r);float an=atan(u.x,-u.y);float k=smoothstep(.60-w,.60,r)*(1.-smoothstep(.69,.69+w,r));float st=step(abs(an)/3.14159,s);vec2 d=vec2(sin(a),cos(a));float al=dot(u,d),pe=abs(dot(u,vec2(d.y,-d.x)));float ar=step(.76,al)*(1.-smoothstep(.0,w*2.,pe-(.98-al)*.75));float v=max(k*mix(.22,1.,st),ar);if(v<.01)discard;gl_FragColor=vec4(c*1.15,v*o);}"}),e=new oi(1.5,1.5).rotateX(-Pt/2);this.rmesh=new Xt(e,t),this.rmesh.position.y=.012,this.rmesh.renderOrder=3,this.S.scene.add(this.rmesh)}seats(){let t=this.M;for(let e of[0,1]){let i=0;for(let n of t.squad[e]){if(t.on[e].includes(n)){n.seat=null;continue}n.seat={x:(e?-1:1)*(5.6+(i+++1)*.62*1.7),z:7.62+2.18,i},this.sit(n,1)}}}sit(t,e){let i=t.body,n=t.seat,s=this.M,r=t.sc;t.an.mode="clip",n.pose||(n.pose=1,t.an.play("139_02",{at:1+n.i*.6,rate:0,hl:.001}),t.an.advance(.2)),i.x=n.x,i.z=n.z,i.y=0,i.yaw=Pt,i.fk(t.an);let o=i.rig.ix.pelvis*3,c=.565/r-i.gp[o+1],l=-.02-i.gp[o+2];for(let f=0;f<i.rig.n;f++)i.gp[f*3+1]+=c,i.gp[f*3+2]+=l;let h=.3+.1*Math.sin(s.time*.35+n.i*2);i.spine(0,h,0),i.headLook(e,s.ball.p,1);for(let f of[0,1]){let d=f?-1:1;i.legIK(f,[d*(.15+.02*(n.i%3)),.098,.4+.05*((n.i+f)%2)],1)}let u=this.hype&&this.hype.t==t.team&&this.hype.e>s.time;for(let f of[0,1]){let d=f?-1:1;if(u){let p=.1+.07*Math.abs(Math.sin(s.time*9+n.i));i.armIK(f,[d*p,1.02,.42],[d,-.5,-.2],1,i.handQuat(f,[0,.7,.7],[-d,0,0]))}else i.armIK(f,[d*.13,.7,.36],[d,-.1,-.4],1);i.grip(f,"rest")}i.finish(e),t.gfx.update(i),u&&!t.face.m&&t.face.feel(n.i%2?"smile":"yell",1.4,0,.8),t.face.update(e,t.gfx,null,s.ball.p)}refTick(t){let e=this.M,i=e.ball.s,n=e.dir[e.poss]||1;this.refs.forEach((s,r)=>{let o,c;if(e.phase=="tip"||e.phase=="pre"?r==0?(o=0,c=-.62):(o=-3,c=7.62+.74):e.phase=="ft"?(o=e.ft.s*(r?ui-3.5:14.325+.9),c=r?-5.2:-2.4):r==0?(o=Y(n*(12.725-4.2)+(i.x-n*(12.725-4.2))*.35,-14.325+2,14.325-2),c=-7.62-.72):(o=Y(i.x-n*4.2,-14.325+1.5,14.325-1.5),c=7.62+.74),e.reff&&e.reff.t>e.time&&r==e.reff.i)s.it.x=s.it.z=0,s.it.face=Math.atan2(e.reff.x-s.x,e.reff.z-s.z);else{let l=o-s.x,h=c-s.z,u=Math.hypot(l,h),f=u<.35?0:Math.min(1,u/1.2);s.it.x=l/(u||1)*f,s.it.z=h/(u||1)*f,s.it.sprint=u>4.5,s.it.face=u<1.6?Math.atan2(i.x-s.x,i.z-s.z):null;for(let d of e.all){let p=s.x-d.x,x=s.z-d.z,g=Math.hypot(p,x);g<.95&&g>.01&&r&&(s.x+=p/g*(.95-g)*.3,s.z+=x/g*(.95-g)*.3)}}(e.phase=="tip"||e.phase=="pre")&&r==0?(s.x=0,s.z=-.62,s.yaw=0,s.holdBall=e.phase=="pre"||e.tip&&e.tip.st==0):s.holdBall=!1,s.sta=1,s.refPose=s.holdBall?1:e.reff&&e.reff.t>e.time&&r==e.reff.i?2:0,this.refUpd(s,t)})}refUpd(t,e){let i=t.body;t.wrapped||(t.wrapped=1,t.defArms=function(){let n=this.body;if(this.refPose==1)for(let s of[0,1]){let r=s?-1:1;s?(this.reach(s,[r*.02,1.36,.5],n.handQuat(s,[0,.25,.95],[0,.97,-.2]),[r*.5,-.8,-.2],1,.05,.08),n.grip(s,"flat")):n.grip(s,"rest")}else if(this.refPose==2)this.reach(1,[-.22,2.2,.1],n.handQuat(1,[0,1,.05],[0,-.05,1]),[-.6,-.2,.2],1,.06,.09),n.grip(1,this.sig||"fist"),n.grip(0,"rest");else{let s=this.speed>3?"run":"rest";n.grip(0,s),n.grip(1,s)}}),t.update(e)}startIntro(){let t=this.app,e=this.T,i=this.M;t.audio.playMusic("music_intro",{loop:!1,v:.9,fade:.2}),this.ar.lampM.color.setRGB(9,9.2,9.6);let n=i.squad.map(h=>h.slice(0,5).sort((u,f)=>f.p.ovr-u.p.ovr)[0]),s=h=>h.body.wpos(h.body.rig.ix.head),r=(h,u)=>({dur:4.3,fn:f=>{h.ha===void 0&&(h.ha=this.clearAng(h,1.95));let d=s(h),p=h.ha+st(-.2,.16,f)*u,x=st(1.95,1.62,f);return f>.14&&!h.gaze&&h.face.feel(u>0?"focus":"smirk",2.6,.7),h.gaze=f>.14?[d[0]+Math.sin(p)*x,d[1]+.02,d[2]+Math.cos(p)*x]:null,{p:[d[0]+Math.sin(p)*x,d[1]-.1,d[2]+Math.cos(p)*x],t:[d[0],d[1]-.16,d[2]],fov:33,dof:[x,1,.25]}}}),o=[[{dur:5.4,fn:h=>{let u=zt(h,0,1),f=st(2.5,1.7,u),d=st(30,17,u);return{p:[Math.cos(f)*d*1.05,st(15,5.2,u),Math.sin(f)*d*.92],t:[0,st(3,1.4,u),0],fov:40}}},()=>this.hud.lower(e[0],"Tonight at "+e[0].arena,`hosting the ${e[1].full}`)],[r(n[1],1),()=>{this.hud.lower(e[1],"Visitors",n[1].p.name+" leads the way"),this.hud.lineup(e[1],i.on[1].map(h=>h.p))}],[r(n[0],-1),()=>{this.hud.lower(e[0],"Home",n[0].p.name+" leads the way"),this.hud.lineup(e[0],i.on[0].map(h=>h.p))}]],c=0,l=()=>{for(let f of n)f.gaze=null;if(this.hud.lowerOff(),c>=o.length){this.tipOff();return}let[h,u]=o[c++];setTimeout(()=>this.intro&&u(),250),this.dir.play({...h,end:l})};this.intro={next:l},this.hud.skip.hidden=!1,this.hud.skip.innerHTML='Press <span class="k a">A</span> to skip',t.audio.crowdHit("med",.8),l()}tipOff(){if(!this.tipped){this.tipped=!0;for(let t of this.M.squad.flat())t.gaze=null;this.intro=null,this.dir.shot=null,this.dir.snap(),this.hud.lowerOff(),this.hud.skip.hidden=!0,this.hud.show(!0),this.M.practice||(this.M.phase="tip",this.M.pt=0),this.app.audio.stopMusic(1.5),this.app.input.flush(),this.M.practice?this.hud.toast(this.app.input.kind=="pad"?"Hold <b>X</b>, let go in the green. D-pad left and right swaps player":"Hold <b>Space</b>, let go in the green. <b>3</b> and <b>4</b> swap player",4200):this.user&&this.hud.toast(`Win the tip: press <b>${this.app.input.kind=="pad"?"X":"Space"}</b> as the ball peaks`,2600)}}fav(t){return t==0}say(t,e){this.hud&&this.hud.toast(t,e)}ev(t,e){let i=this.M,n=this.app,s=n.audio,r=this.hud,o=this.cfg.user;if(!r||!i)return;let c=l=>this.user&&l===this.user.cur;switch(t){case"sfx":s.fx(e.n,e.p,e.v,e.x);break;case"shot":e.hum&&this.user&&e.by.team==o&&e.grade&&this.app.set.meter!==0&&(r.release(e),e.perfect&&(s.play("perfect",{v:.85}),n.input.rumble(.25,.7,110))),e.val==3&&(i.exc=Math.min(1,i.exc+.1)),this.buz=i.clock<.6;break;case"score":{let l=e.f,h=e.h,u=this.fav(e.t),f=l&&(l.kind=="dunk"||e.val==3)||Math.abs(e.lead)<=3&&i.q>=4;if(l&&l.ft){u&&s.crowdHit("med",.45),h&&h.face.feel("proud",1.2,.3);break}if(h&&h.face){let d=Math.abs(e.lead)<=4&&i.q>=4;h.face.feel(f&&h.face.loud||d?"yell":"smile",f||d?2:1.7,.45,f||d?1:.62);for(let p of i.on[e.t])p!==h&&p.face.feel("smile",1.5,.5+Math.random()*.4,f?.8:.4);for(let p of i.on[1-e.t])p.face.feel("down",1.7,.35+Math.random()*.4,f?.75:.4)}if(i.exc=Math.min(1,i.exc+(u?f?.62:.38:.08)),u?s.crowdHit(f?"big":"med",f?.85:.8):(e.val==3||f)&&s.crowdHit("aww",.9),h){e.took&&i.q>=4&&i.clock<60&&r.big("LEAD CHANGE",`${this.T[e.t].name} ${i.score[e.t]}\u2013${i.score[1-e.t]}`);let d=h.st;e.run>=8&&e.run-e.val<8?this.say(`<b>${e.run}\u20130 run</b> for the ${this.T[e.t].name}`):l&&l.d>9.2&&e.val==3?this.say(`${h.p.last} from <b>${(l.d*3.281).toFixed(0)} feet</b>`):d.pts>=10&&d.pts-e.val<10||d.pts>=20&&d.pts-e.val<20||d.pts>=30&&d.pts-e.val<30?this.say(`${h.p.name} is up to <b>${d.pts} points</b>`):e.ast&&Math.random()<.4&&this.say(`${h.p.last}, assisted by <b>${e.ast.p.last}</b>`),this.buz&&i.clock<=.01?(r.big("AT THE HORN",h.p.name),this.flag(h,i.time,"buzzer",5),s.crowdHit("big",1)):l&&l.hum&&l.grade=="PERFECT"&&e.val==3&&n.input.rumble(.2,.4,120)}if(i.practice)break;this.hypeUp(e.t);break}case"dunk":{let l=e.pow;e.h.face.feel("yell",2.1,.3),e.poster&&e.poster.face.feel("down",2.8,.2),this.dir.kick(.55+l*.5);let h=this.ar.hoops[e.s>0?0:1];h.flexV+=2.4+2.2*l,h.shakeV+=2.2+2.5*l,s.fx("dunk",[e.s*12.725,3.048,0],.85+l*.3),n.input.rumble(1,.6,260),e.poster?(r.big("POSTERIZED",`${e.h.p.last} over ${e.poster.p.last}`),s.crowdHit("ooh",1)):(l>.98||e.kind=="windmill"||e.kind=="cradle"||e.kind=="reverse"||e.kind=="lob")&&r.big(e.name,e.h.p.name),this.flag(e.h,i.time,"dunk",1.5+l+(e.poster?2.5:0)+(["windmill","cradle","reverse","lob"].includes(e.kind)?1:0));for(let u=0;u<14;u++)this.sp.add(e.s*12.725,3.048-.05,0,te()*.7,Rt(-.6,.8),te()*.7,new Ct(1,.75,.45),.018,.5,4);break}case"block":e.o.face.feel("yell",1.9,.15),e.h.face.feel("down",2,.2),s.crowdHit(this.fav(e.o.team)?"big":"ooh",.8),i.exc=Math.min(1,i.exc+.4),r.big(e.hard?"GET THAT OUT":"BLOCKED",`${e.o.p.last} on ${e.h.p.last}`),this.dir.kick(.3),(c(e.o)||c(e.h))&&n.input.rumble(.8,.5,170),this.flag(e.o,i.time,"block",e.hard?2.6:1.8),this.hypeUp(e.o.team);break;case"steal":e.o.face.feel("proud",1.4,.1),e.h&&e.h.face.feel("what",1.8,.2),s.crowdHit(this.fav(e.o.team)?"med":"aww",.7),i.exc=Math.min(1,i.exc+.25),this.say(`Steal, <b>${e.o.p.name}</b>`),(c(e.o)||c(e.h))&&n.input.rumble(.5,.5,120);break;case"ankle":e.h.face.feel("smirk",2.2,.3),s.crowdHit("ooh",1),s.play("squeak3",{v:.4}),i.exc=Math.min(1,i.exc+.45),r.big("ANKLES",`${e.h.p.last} drops ${e.o.p.last}`),this.flag(e.h,i.time,"ankle",2.4),n.input.rumble(.3,.8,160);break;case"heat":e.face.feel("yell",2.2,.2),s.play("heat",{v:.42}),s.crowdHit(this.fav(e.team)?"big":"ooh",.9),r.big("HEAT CHECK",`${e.p.name} is on fire`),i.exc=1,c(e)&&n.input.rumble(.7,.7,350);break;case"cool":this.say(`${e.p.last} cools off`);break;case"foul":{let l=e.n;e.by.face.feel("what",3.2,.45),e.on&&e.on.face.feel(e.and1?"yell":"ouch",e.and1?2.8:.9,e.and1?.35:0),e.and1?this.cutTo(e.on,.45,1.9):e.shot&&Math.random()<.8?this.cutTo(Math.random()<.6?e.by:e.on,.55,1.5):e.out&&this.cutTo(e.by,.5,1.9),i.reff={x:e.by.x,z:e.by.z,t:i.time+1.5,i:1},this.refs[1].sig=e.charge?"flat":"fist",this.say(e.charge?`Offensive foul, <b>${e.by.p.last}</b>`:e.and1?`<b>And one!</b> ${e.on.p.name} to the line`:e.shot?`Shooting foul on <b>${e.by.p.last}</b>${l?` \xB7 ${l} free throw${l>1?"s":""}`:""}`:`Foul on <b>${e.by.p.last}</b>${l?" \xB7 bonus":""}`,3e3),e.and1?(r.big("AND ONE",e.on.p.name),s.crowdHit(this.fav(e.on.team)?"big":"aww",.9),e.on.busy||e.on.emote("flex",1.5,{at:1.2})):this.fav(e.by.team)&&s.crowdHit("boo",.7),e.out&&setTimeout(()=>this.say(`${e.by.p.name} has fouled out`),1500);break}case"violation":this.say(`<b>${e.k}</b>`),i.reff={x:0,z:0,t:i.time+1.3,i:1},this.refs[1].sig="flat",s.crowdHit(this.fav(e.t)?"aww":"med",.6);break;case"oob":this.say(`${this.T[e.t].name} ball`,1500),i.reff={x:0,z:0,t:i.time+1,i:1},this.refs[1].sig="flat";break;case"timeout":{let l=i.on[e.t].slice().sort((h,u)=>u.st.pts-h.st.pts)[0];l.face.feel("focus",4),this.cutTo(l,.5,2.3)}this.say(`Timeout, <b>${this.T[e.t].name}</b>`),s.playMusic("music_hype",{v:.8,fade:.2,off:5.9}),setTimeout(()=>{s.mu&&s.mu.f=="music_hype"&&s.stopMusic(1.2)},4200);break;case"sub":e.in.seat=null,this.resub=!0;break;case"precut":this.app.wipe(this.T[i.poss]||this.T[0]);break;case"stuffed":e.h.face.feel("down",3,.2),s.crowdHit(this.fav(e.h.team)?"aww":"ooh",.9),this.dir.kick(.45);{let l=this.ar.hoops[e.s>0?0:1];l.flexV+=2.2,l.shakeV+=2.4}r.big("RIM SAYS NO",e.h.p.name),n.input.rumble(.9,.3,220);break;case"cut":this.cw=null,this.cwOn&&(this.cwOn.gaze=null,this.cwOn=null,this.dir.shot=null),this.dir.snap(),this.rec.clear();break;case"sides":break;case"quarter":this.onQuarter(e);break;case"over":this.onOver();break;case"horn":this.ledFlash=1.6,n.input.rumble(.5,.5,300);break;case"miss":e.by.face.feel("down",1.2,.3,.45),(e.by.team==0&&e.val==3&&Math.random()<.3||this.buz)&&s.crowdHit("aww",.6);break;case"rebound":c(e.h)&&n.input.rumble(.15,.2,60);break;case"poss":this.user&&(this.user.icons=!1);break;case"call":this.say(e,1400);break;case"screen":this.user&&e.H===this.user.cur&&n.input.rumble(.1,.3,70);break;case"takeoff":c(e)&&n.input.rumble(.1,.35,120);break;case"tipwon":this.say(`${this.T[e.h.team].name} win the tip`,1500),s.crowdHit(this.fav(e.h.team)?"med":"aww",.7)}}cutTo(t,e,i){!this.app.set.replay||this.M.practice||this.rp||this.done||this.queueRp||(this.cw={h:t,wait:e,dur:i})}stepCut(t){let e=this.cw,i=this.M,n=this.app.input;if(this.cwOn){i.phase!="dead"?(this.cwOn.gaze=null,this.cwOn=null,this.dir.shot=null,this.dir.snap()):(n.hit("a")||n.hit("x"))&&(i.deadT=Math.min(i.deadT,Math.max(i.pt+.34,.6)));return}if(!e||(e.wait-=t)>0||(this.cw=null,i.phase!="dead"||this.dir.shot||i.clock<=0))return;let s=e.h,r=1.95,o=this.clearAng(s,r);i.deadT=Math.max(i.deadT,i.pt+e.dur);let c=Math.random()<.5?-1:1;this.cwOn=s,this.hud.tipE.classList.remove("on");{let h=o+c*.42;s.gaze=[s.x+Math.sin(h)*7,s.sc*1.86+Rt(-.5,.5),s.z+Math.cos(h)*7]}let l=null;this.dir.play({dur:9e9,fn:(h,u)=>{let f=s.body.wpos(s.body.rig.ix.head);l||(l=f.slice());for(let x=0;x<3;x++)l[x]=Bt(l[x],f[x],.09,t);let d=o+c*(.1-.05*u),p=r-.1*u;return{p:[l[0]+Math.sin(d)*p,l[1]-.02,l[2]+Math.cos(d)*p],t:[l[0],l[1]-.1,l[2]],fov:30,dof:[p,1,.3]}}})}hypeUp(t){this.hype={t,e:this.M.time+1.8}}flag(t,e,i,n){let s={h:t,t:e,k:i,v:n};if(this.pendHL=s,!this.app.set.replay||this.M.practice)return;let r=this.M.time-this.lastRp;(n>=2.4&&r>12||n>=1.9&&r>45||i=="buzzer")&&(this.queueRp={...s,at:e+(i=="block"?1.6:1.25)})}cover(t,e){this.cov||(this.app.wipe(e||this.T[0]),this.cov={t:.34,fn:t})}keep(){let t=this.pendHL;t&&this.M.time>t.t+1&&(this.pendHL=null,(!this.best||t.v>=this.best.v)&&(this.best={...t,clip:this.rec.clip(t.t-2.2,t.t+1)}))}replay(t,e=this.rec,i={}){let n=Math.max(e.start+.03,t.t-(t.k=="buzzer"?2.6:2)),s=e.at(t.t);if(!s||e.len<40)return!1;let r=e.who[s.a].indexOf(t.h);if(r<0)return!1;this.lastRp=this.M.time;let o=Math.sign(e.posAt(s,r)[0])||1,c=Math.sign(e.posAt(s,r)[2])||1,l=i.ang??Math.floor(Math.random()*3);return this.rp={src:e,e:t,t:n,from:n,to:t.t+(t.k=="buzzer"?.6:.85),k:r,s:o,z:c,ang:l,el:0,o:i,ph:Rt(0,1)},this.hud.rp.hidden=!1,this.hud.show(!1),this.hud.skip.hidden=!1,this.hud.skip.innerHTML='<span class="k a">A</span> Skip replay',this.app.input.flush(),!0}stepReplay(t){let e=this.rp,i=this.app.input;e.el+=t;for(let _ of this.ar.hoops)_.hide=!1,_.fade.value=1;(e.el>.4&&(i.hit("a")||i.hit("x")||i.hit("start"))||e.t>=e.to)&&(e.end||(e.end=!0,this.cover(()=>this.endReplay(),this.T[e.e.h.team])));let n=e.t-e.e.t,s=e.el<.24?0:n<-1?.95:n<-.45?.55:n<.35?.27:.55;e.t+=t*s;let r=e.src.at(e.t),o=e.src.who[r.a];o.forEach((_,S)=>{e.src.pose(r,S,_.gfx.mat),_.gfx.update({mat:_.gfx.mat}),_.gfx.face(e.src.face(r,S))}),e.src.ballAt(r,this.S.ball.position,this.S.ball.quaternion);let c=e.src.hoop,l=r.a*4;for(let _ of[0,1]){let S=this.ar.hoops[_];S.R.rotation.z=S.s*c[l+_*2],S.B.position.y=c[l+_*2+1]*.5,S.B.rotation.z=S.s*c[l+_*2+1]*.1}let h=this.S.cam,u=e.src.posAt(r,e.k),f=this.S.ball.position,d=(e.t-e.from)/(e.to-e.from),p=e.e.k=="dunk"||e.e.k=="block",x=[st(u[0],f.x,.35),st(u[1]+1.25,f.y,.4),st(u[2],f.z,.35)],g,m;if(p&&e.ang==0)g=[e.s*(14.325+.9),1.15+d*.5,e.z*st(3.4,2.2,d)],m=34;else if(p&&e.ang==1)g=[e.s*(12.725+.36),4.42,-e.z*(1.02-.12*d)],m=60;else{let _=e.ph*fe+d*.7,S=st(6.2,4.8,d);g=[Y(x[0]+Math.cos(_)*S,-14.325-1.5,14.325+1.5),1.25+.5*d,Y(x[2]+Math.sin(_)*S,-7.62-2,7.62+1.6)],m=33}(!e.cp||e.la!=e.ang)&&(e.cp=g,e.ct=x.slice(),e.la=e.ang);for(let _=0;_<3;_++)e.cp[_]=Bt(e.cp[_],g[_],.12,t),e.ct[_]=Bt(e.ct[_],x[_],.07,t);h.position.set(...e.cp),h.fov=m,h.lookAt(...e.ct),h.updateMatrixWorld();let y=h.position.distanceTo(new O(...e.ct));this.S.post.fin.uniforms.uDof.value.set(y,.95,.9),this.S.focus(Y(e.ct[0],-9,9),0),this.feet(o.map((_,S)=>e.src.posAt(r,S)),!0)}endReplay(){let t=this.rp;this.rp=null,this.hud.rp.hidden=!0,this.hud.skip.hidden=!0,this.hud.show(!this.done),this.dir.snap();for(let e of this.M.all)e.gfx.update(e.body);this.app.input.flush(),t.o.end&&t.o.end()}onQuarter(t){let e=this.M,i=this.app;this.dir.play({dur:9e9,fn:(r,o)=>{let c=.35+o*.045;return{p:[Math.cos(c)*15,6.4,Math.sin(c)*13.5],t:[0,3.4,0],fov:42}}}),i.audio.playMusic(t.q==2?"music_menu":"music_hype",{v:.65,off:t.q==2?20:5.4}),this.hud.show(!1);let n=()=>{this.auto=null,i.ui.close(),this.paused=!1,i.audio.stopMusic(.8),this.dir.shot=null,this.hud.show(!0),this.seatsAll(),e.nextQ(),this.seats(),i.input.flush()},s=()=>{this.auto=null,this.cover(n)};this.user||(this.auto={t:7,fn:s}),i.ui.box(this,{title:t.tie&&t.q>=4?"Overtime":t.q==2?"Halftime":`End of ${Us(t.q).toLowerCase()}`,ok:s,okt:t.tie&&t.q>=4?"Play overtime":t.q==2?"Second half":"Next quarter"})}seatsAll(){}onOver(){let t=this.M,e=this.app,i=t.score[0]>t.score[1]?0:1;this.done=!0,this.cw=this.cwOn=null;for(let r of t.squad[i])r.face.feel(r.face.loud?"yell":"smile",2.6,.1);setTimeout(()=>{for(let r of t.squad[i])r.face.feel("smile",600)},2600);for(let r of t.squad[1-i])r.face.feel("down",600,.2,.9);t.exc=1,e.audio.crowdHit(i==0?"big":"aww",1),e.audio.playMusic("music_intro",{loop:!1,v:.8}),this.hud.big("FINAL",`${this.T[i].name} win ${t.score[i]}\u2013${t.score[1-i]}`);let n=this.T[i].c.slice(0,3).map(r=>new Ct(r)),s=e.lastStart&&e.lastStart.po&&e.po.r==2&&i===this.cfg.user;(i==0||s)&&(this.conf=n),s&&(this.hud.big("CHAMPIONS",this.T[i].full+" win the UBL title"),e.audio.crowdHit("big",1)),setTimeout(()=>{if(this.dead)return;this.hud.show(!1);let r=this.cfg.user,o=r>=0&&e.lastStart&&e.lastStart.po,c=o&&t.score[r]>t.score[1-r],l=()=>e.ui.box(this,o?{title:wa[e.po.r],final:!0,ok:()=>e.poEnd(c,t.score[r],t.score[1-r]),okt:c?e.po.r==2?"Lift the trophy":"Next round":"Back to the bracket"}:{title:"Final",final:!0,ok:()=>e.toMenu(),okt:"Main menu",again:()=>e.rematch()}),h=this.best;h&&this.replay({...h},h.clip,{loop:!1,ang:0,end:()=>l()})?this.hud.big("PLAY OF THE GAME",h.h.p.name):l()},4200),this.dir.play({dur:9e9,fn:(r,o)=>{let c=t.on[i][0],l=c.body.wpos(c.body.rig.ix.head),h=3.3;this.oa===void 0&&(this.oa=this.clearAng(c,h));let u=this.oa+Math.sin(o*.25)*.16;return{p:[l[0]+Math.sin(u)*h,l[1]+.05,l[2]+Math.cos(u)*h],t:[l[0],l[1]-.35,l[2]],fov:38,dof:[h,.9,.5]}}})}clearAng(t,e){let i=t.yaw,n=-9;for(let s=0;s<24;s++){let r=t.yaw+s/24*fe,o=t.x+Math.sin(r)*e,c=t.z+Math.cos(r)*e,l=Math.cos(r-t.yaw)*1.2;(Math.abs(o)>12.3||Math.abs(c)>8.2)&&(l-=6);for(let h of[...this.M.all,...this.refs]){if(h===t)continue;let u=Y(((h.x-t.x)*Math.sin(r)+(h.z-t.z)*Math.cos(r))/e,0,1.1),f=pt(h.x,h.z,t.x+Math.sin(r)*e*u,t.z+Math.cos(r)*e*u);u>.08&&f<.75&&(l-=(.75-f)*5)}l>n&&(n=l,i=r)}return i}coach(t){let e=this.user,i=this.app,n=this.M;if(!e||n.practice||!i.set.tips||this.intro||this.done||n.phase!="live")return;let s=this.tp||(this.tp={cd:1.2,seen:new Set(Ve.get("tips",[]))});if(s.seen.size>=Bd.length||(s.cd-=t)>0)return;let r=e.cur,o=n.poss==e.team,c=n.ball.holder===r,l=r.side*r.x>1,h={ball:o&&c&&l&&!r.act,near:o&&c&&r.rim<6.5&&!r.act,def:!o&&n.ball.holder&&l===!1},u=Bd.find(d=>!s.seen.has(d[0])&&h[d[1]]);if(!u)return;s.seen.add(u[0]),s.cd=7.5,Ve.set("tips",[...s.seen]);let f=i.input.kind=="pad";this.hud.tip(u[2].replace(/\{(\w+)\}/g,(d,p)=>f?`<i class="k ${p.length==1?p.toLowerCase():""}">${p}</i>`:`<i class="k">${sv[p]||p}</i>`))}tickAll(t){let e=this.M;e.tick(t),this.refTick(t);let i=e.ball.s;if(!e.ball.holder)for(let n of this.ar.hoops)n.net.push(i.x,i.y,i.z,i.vx,i.vy,i.vz,.1195)}frame(t){let e=this.app.input,i=this.M;if(this.fr++,this.cov&&(this.cov.t-=t)<=0){let s=this.cov.fn;this.cov=null,s()}if(this.paused){this.S.render({});return}if(this.auto&&(this.auto.t-=t)<=0&&this.auto.fn(),this.rp){this.stepReplay(t),this.ar.update(t,Math.max(.35,i.exc)),this.fx(t),this.present(t);return}if(this.intro&&(e.hit("a")||e.hit("x")||e.hit("start")||e.hit("b"))&&(this.intro=null,this.cover(()=>this.tipOff())),!this.intro&&!this.done&&e.hit("start")&&i.phase!="brk"&&i.phase!="pre"){this.app.ui.pause(this);return}if(e.hit("back")&&this.user&&!this.done&&(i.timeout(this.cfg.user)||this.say(i.to[this.cfg.user]?"Timeouts need possession":"No timeouts left")),e.hit("up")&&(this.dir.mode=(this.dir.mode+1)%4,this.app.set.cam=this.dir.mode,this.app.save(),this.dir.snap(),this.say("Camera: <b>"+["Courtside","Broadcast","Low angle","Sky"][this.dir.mode]+"</b>",1300)),this.user&&(this.user.fw=this.dir.fw),i.practice&&this.user){let s=e.hit("right")?1:e.hit("left")?-1:0;if(s){let r=i.squad[this.cfg.user],o=r[(r.indexOf(this.user.cur)+s+r.length)%r.length];o.seat=null,i.swap(o),this.seats(),this.say(`<b>${o.p.name}</b> ${o.p.pos} \xB7 ${o.p.ovr}`,1600)}}let n=t>1/48?2:1;for(let s=0;s<n;s++)this.tickAll(t/n);if(this.resub&&(this.resub=!1,this.seats()),this.stepCut(t),this.coach(t),i.phase!="pre"&&this.rec.rec(t,i.time,i.all,i.ball.s,i.ball.q,this.ar.hoops),this.keep(),this.queueRp&&i.time>=this.queueRp.at){let s=this.queueRp;(["inb","dead","brk"].includes(i.phase)||i.time>s.at+1.2)&&(this.queueRp=null,["inb","dead","brk"].includes(i.phase)&&!(i.q>=4&&i.clock<24&&i.phase=="inb")&&!this.cov&&this.cover(()=>{!this.done&&["inb","dead","brk","live"].includes(i.phase)&&this.replay(s)},this.T[s.h.team]))}this.draw(t)}feet(t,e){let i=this.ar.u.uFeet.value,n=0;if(e)for(let s of t)i[n++].set(s[0]-.1,s[1],s[2]),i[n++].set(s[0]+.1,s[1],s[2]);else for(let s of t){let r=s.body,o=r.rig.ix;i[n++].set(...r.wpos(o.ball_l)),i[n++].set(...r.wpos(o.ball_r))}for(;n<28;)i[n++].y=99}draw(t){let e=this.M,i=this.S,n=this.ar;for(let p of e.all)this.show(p,t);for(let p of this.refs)p.gfx.update(p.body),p.face.update(t,p.gfx,null,e.ball.p);let s=e.squad.flat().filter(p=>p.seat);for(let p=0;p<Math.min(3,s.length);p++){let x=s[(this.fr*3+p)%s.length];this.sit(x,t*s.length/3)}let r=e.ball.s;if(i.ball.position.set(r.x,r.y,r.z),i.ball.quaternion.set(...e.ball.q),i.ball.visible=!0,e.phase=="pre"){let p=this.refs[0].body.palm(1,.12);i.ball.position.set(...p)}this.feet([...e.all,...this.refs]);let o=kh(e.clock);n.clock(e.phase=="ft"?"":String(Math.ceil(e.sc)),o);let c=e.score+o.slice(0,e.clock>=60?9:3)+e.q;c!=this.jk&&this.fr%6==0&&(this.jk=c,n.drawJumbo({as:e.score[1],hs:e.score[0],clock:o,q:Us(e.q)})),n.feed.value=i.post.feed.texture;let l=e.clock<=0&&e.phase!="pre"||this.ledFlash>0;this.ledFlash>0&&(this.ledFlash-=t);for(let p of n.hoops)p.led.color.setRGB(l?5:.1,l?.2:0,0);let h=e.q>=4&&e.clock<60&&Math.abs(e.score[0]-e.score[1])<=6&&e.phase!="over"&&!e.practice;n.update(t,h?Math.max(.55,e.exc):e.exc),n.flash.value=Bt(n.flash.value,e.exc>.7||h?1:.12,.4,t),this.clutch=h;let u=this.app;if(!this.done&&!this.intro){let p=e.phase=="live"&&e.poss==1&&(h||e.exc>.42||e.q>=4&&e.sc<12)&&Math.abs(e.score[0]-e.score[1])<14;u.audio.chant(p&&e.sc<17),h&&!u.audio.mu&&e.phase!="brk"?u.audio.playMusic("music_clutch",{v:.55,fade:2}):!h&&u.audio.mu&&u.audio.mu.f=="music_clutch"&&u.audio.stopMusic(1.5)}this.dir.update(t,e,this.user&&this.user.cur),this.fx(t);let f=this.user,d=this.rmesh;if(f&&!this.intro&&!this.done&&!["pre","brk","over"].includes(e.phase)){let p=f.cur;d.visible=!0,d.position.set(p.x,.012,p.z);let x=this.rm.uniforms;x.s.value=p.sta,x.a.value=p.yaw,x.c.value.set(p.onfire?"#ff5a26":"#f6f0e4"),x.o.value=1-$t(p.y*1.4)}else d.visible=!1;this.present(t)}show(t,e){let i=t.gfx,n=t.body;i.update(n),i.u.uSweat.value=t.sweat,t.face.update(e,i,t,t.gaze||t.look||(t.hasBall?[t.side*12.725,t.act?3.048:1.9,0]:this.M.ball.p));let s=Math.cos(n.yaw),r=Math.sin(n.yaw),o=t.vx,c=t.vz,l=s*o-r*c,h=r*o+s*c;if(i.sway.value.x=Bt(i.sway.value.x,-l*.045,.08,e),i.sway.value.z=Bt(i.sway.value.z,-h*.045,.08,e),i.sway.value.y=Bt(i.sway.value.y,$t(t.y)*.1,.08,e),t.onfire&&this.fr%2==0){let u=Math.random()<.5?0:1,f=Math.random()<.45?n.palm(u):n.wpos(n.rig.side[u].foot);this.sp.add(f[0]+te()*.05,f[1]+te()*.05,f[2]+te()*.05,t.vx*.25+te()*.2,Rt(.3,1.1),t.vz*.25+te()*.2,new Ct(Rt(2.2,3.6),Rt(.5,1.1),.1),Rt(.02,.05),Rt(.35,.8),-.7)}}fx(t){if(this.conf)for(let e=0;e<3;e++)this.sp.add(Rt(-10,10),Rt(9,11),Rt(-7,7),te()*.4,-1,te()*.4,Hi(this.conf),.06,8,.6,1);this.sp.update(t,this.S.post.h||900)}present(t){let e=this.app,i=this.M,n=this.S.cam,s=[n.matrixWorld.elements[0],n.matrixWorld.elements[1],n.matrixWorld.elements[2]];e.audio.update(i.exc,[n.position.x,n.position.y,n.position.z],s);let r=this.user,o=null,c=null;if(r){o=r.cur;let l=i.ball.holder;c=l&&l.team!=r.team?l:i.coach[r.team].manOf(o)}else o=i.ball.holder&&i.ball.holder.team==0?i.ball.holder:i.on[0][0],c=i.ball.holder&&i.ball.holder.team==1?i.ball.holder:i.on[1][0];this.hud.update(i,o,c),this.hud.world(i,n,this.rp?null:r,t,e.input),this.S.render({feed:this.fr%2==0})}dispose(){this.dead=!0,this.intro=null,this.hud.destroy();for(let t of[...this.M.squad.flat(),...this.refs])this.S.scene.remove(t.gfx.group),t.gfx.dispose();this.sp.dispose(),this.S.scene.remove(this.rmesh),this.app.audio.chant(!1),this.app.audio.stopBeds(),this.S.post.fin.uniforms.uDof.value.set(10,0,0)}};var Nn=a=>document.getElementById(a),sn=new URLSearchParams(location.search),av={A:"Enter",B:"Esc",X:"Space",Y:"L",LB:"Q",RB:"I","\u25C4":"\u2190","\u25BA":"\u2192"},Xh=class{constructor(){this.set={q:"high",cam:0,meter:!0,assist:!0,replay:!0,foulsOn:!0,fatigue:!0,tips:!0,fps:!1,...Ve.get("set",{})},this.cfg={you:0,cpu:7,court:"you",diff:"pro",qmin:3,...Ve.get("cfg",{})},Ve.get("set",null)||(this.set.q=this.guess()),this.po=Ve.get("po",null),sn.get("q")&&(this.set.q=sn.get("q")),this.input=new Ul,this.audio=new Bl,this.ui=new ql(this),this.play=null,this.last=0,this.menu=null,this.ms=16,this.fr=0,this.low=0}save(){Ve.set("set",this.set),Ve.set("cfg",this.cfg)}get isFull(){return!!document.fullscreenElement||matchMedia("(display-mode: fullscreen)").matches}full(){let t=document,e=t.documentElement,i=()=>this.ui.note("Press F11 for full screen");if(t.fullscreenElement){t.exitFullscreen().catch(()=>{});return}if(this.isFull){this.ui.note("Press F11 to leave full screen");return}if(!e.requestFullscreen){i();return}try{let n=e.requestFullscreen({navigationUI:"hide"});n&&n.catch(i)}catch{i()}}away(t){let e=this.play,i=this.audio.ctx;e&&e.tipped&&e.user&&!e.done&&!e.paused&&!this.ui.open&&!this.busy&&this.ui.pause(e),t&&i&&i.state=="running"&&(i.suspend(),this.hush=!0)}back(){let t=this.audio.ctx;this.hush&&t&&(this.hush=!1,t.resume())}stayAwake(){let t=!!this.play&&!this.play.paused&&document.visibilityState=="visible";t&&!this.wl&&navigator.wakeLock?(this.wl="\u2026",navigator.wakeLock.request("screen").then(e=>{this.wl=e,e.addEventListener("release",()=>{this.wl=null})},()=>{this.wl="no",setTimeout(()=>{this.wl=="no"&&(this.wl=null)},6e4)})):!t&&this.wl&&this.wl.release&&this.wl.release().catch(()=>{})}guess(){try{let t=document.createElement("canvas").getContext("webgl2"),e=t.getExtension("WEBGL_debug_renderer_info"),i=String(e?t.getParameter(e.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER));if(t.getExtension("WEBGL_lose_context")?.loseContext(),/SwiftShader|llvmpipe|Basic Render/i.test(i)||/Mali|Adreno|PowerVR|HD Graphics|UHD Graphics/i.test(i))return"low";if(/Iris|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d|Intel/i.test(i)&&!/Arc/i.test(i))return"medium"}catch{}return"high"}savePo(){Ve.set("po",this.po)}async poEnd(t,e,i){Cd(this.po,t,e,i,this.cfg.qmin),this.savePo(),await this.toMenu(),this.ui.playoffs()}prog(t,e){Nn("bar").style.width=(t*100).toFixed(0)+"%",e&&(Nn("btxt").textContent=e)}boot(t,e){t?(this.prog(0,e),Nn("boot").classList.remove("off")):Nn("boot").classList.add("off")}async init(){try{await Promise.all([...["Anton","Graduate","Squada One","Russo One","Alfa Slab One","Racing Sans One"].map(n=>document.fonts.load(`40px "${n}"`)),...[500,700,800].map(n=>document.fonts.load(`${n} 40px "Saira Extra Condensed"`)),...[500,600,700].map(n=>document.fonts.load(`${n} 40px "Barlow Condensed"`))])}catch{}this.prog(.06),this.core=await Sd(n=>this.prog(.06+n*.72));let t=await _a("assets/tex/crowd_c.webp",!1),e=await _a("assets/tex/crowd_m.webp",!1);for(let n of[t,e])n.generateMipmaps=!0,n.minFilter=mn;this.atlas={c:t,m:e},this.prog(.85,"Raising the hoops"),this.stage=new zl(Nn("gl"),this.set.q),addEventListener("resize",()=>this.resize()),this.resize();let i=()=>this.audio.unlock();for(let n of["pointerdown","keydown"])addEventListener(n,i);if(this.input.onpad=(n,s)=>{i(),this.play&&this.play.hud&&this.play.hud.toast(n?`<b>${s}</b> connected`:`<b>${s}</b> disconnected`),!n&&this.play&&!this.play.paused&&!this.ui.open&&this.play.tipped&&this.ui.pause(this.play)},this.audio.want=["music_menu",{v:.82}],Nn("gl").addEventListener("webglcontextlost",n=>{n.preventDefault(),location.reload()}),addEventListener("error",n=>console.error("ERR",n.message)),document.addEventListener("visibilitychange",()=>document.visibilityState=="hidden"?this.away(!0):this.back()),addEventListener("blur",()=>{window.HOLD||this.away(!1)}),document.addEventListener("fullscreenchange",()=>{let n=this.ui.top;n&&n.paint&&n.paint(!0)}),sn.get("auto")){let n=this.cfg;sn.get("h")&&(n.you=+sn.get("h")),sn.get("a")&&(n.cpu=+sn.get("a")),sn.get("qmin")&&(n.qmin=+sn.get("qmin")),await this.start({watch:sn.get("auto")=="watch",practice:sn.get("auto")=="practice",skipIntro:sn.get("intro")!=="1"})}else await this.buildMenu(),this.ui.home();this.boot(!1),requestAnimationFrame(n=>{this.last=n,this.loop(n)}),window.READY=1}resize(){let t=Math.min(devicePixelRatio||1,1.5),e=innerWidth,i=innerHeight;this.W=Math.round(e*t),this.H=Math.round(i*t);let n=this.set.q=="ultra"?2160:this.set.q=="high"?1440:1080,s=Math.min(1,n/this.H);this.stage.resize(Math.round(this.W*s),Math.round(this.H*s)),this.play&&this.play.hud?this.play.hud.size(this.W,this.H):(Nn("ov").width=this.W,Nn("ov").height=this.H)}wipe(t){let e=Nn("wipe");e.style.setProperty("--w1",t.c[0]),e.style.setProperty("--w2",t.c[1]),e.classList.remove("go"),e.offsetWidth,e.classList.add("go"),this.audio.play("wipe",{v:.28})}async buildMenu(){let t=this.cfg,e=t.court=="you"?t.you:t.cpu,i=t.court=="you"?t.cpu:t.you;this.stage.buildArena(Fe[e],Fe[i],this.atlas);let n=this.menu={home:e,away:i,t:0,at:[null,null],id:[-1,-1],sh:[{},{}],cam:[4,1.8,6]};this.stage.arena.u.uHouse.value=.55,this.menuStars()}menuStars(){let t=this.menu,e=this.cfg;[e.you,e.cpu].forEach((i,n)=>{let s=e.court=="you"==(n==0),r=i*2+(s?1:0);if(t.id[n]==r)return;t.id[n]=r,t.at[n]&&(this.stage.scene.remove(t.at[n].g.group),t.at[n].g.dispose());let o=Fe[i],c=o.players.slice(0,5).sort((f,d)=>d.ovr-f.ovr)[0],l=new Ns(this.core.athlete,c,o,s,{});this.stage.scene.add(l.group);let h=new Ds(this.core.rig,c.look.h),u=new Ls(this.core.db);u.play(n?"69_18":"139_02",{at:.5+n,rate:.6,hl:.01}),t.at[n]={g:l,b:h,an:u,p:c,f:new ks(c.look.seed),m:Rt(2,5)}})}menuTeams(){this.menu&&(this.menuStars(),clearTimeout(this.mt),this.mt=setTimeout(()=>{let t=this.menu,e=this.cfg;if(!t)return;let i=e.court=="you"?e.you:e.cpu,n=e.court=="you"?e.cpu:e.you;t.home!=i&&(t.home=i,t.away=n,this.stage.buildArena(Fe[i],Fe[n],this.atlas),this.stage.arena.u.uHouse.value=.55)},420))}menuFrame(t){let e=this.menu,i=this.stage,n=i.arena,s=this.ui.stack.some(d=>d.el.querySelector&&d.el.querySelector(".vs"));e.t+=t,e.sel=Bt(e.sel||0,s?1:0,.18,t);let r=zt(e.sel,0,1);e.at.forEach((d,p)=>{let{g:x,b:g,an:m}=d;m.time>m.clip.dur-.7&&m.play(p?"69_18":"139_02",{at:.4,rate:.6,hl:.5}),m.advance(t),g.x=p?.62:-.62,g.z=p?-.12:.1,g.x=st(p?1.22:.3,p?.6:-.6,r),g.z=st(p?-.55:.35,p?-.1:.1,r),g.yaw=st(p?-.35:.15,p?-.22:.22,r),g.fk(m),g.headLook(t,[i.cam.position.x,i.cam.position.y,i.cam.position.z],.8);let y=g.rig.side[1];if(p==0){let _=[-.34,1.06,.1];g.palmOn(1,_,[.75,.1,.35],[-.1,-.25,.95],[-.8,-.5,-.4],1),g.grip(1,"ball"),g.grip(0,"rest");let S=g.toWorld(_);i.ball.position.set(...S)}else for(let _ of[0,1]){let S=_?-1:1;g.armIK(_,[S*.232,1.085,-.012],[S*.9,.05,-.55],1,g.handQuat(_,[-S*.28,-.62,.73],[-S*.93,.1,-.36])),g.grip(_,"rest")}g.finish(t),x.update(g),d.f.update(t,x,null,[i.cam.position.x,i.cam.position.y,i.cam.position.z]),(d.m-=t)<0&&(d.m=Rt(5,11),d.f.feel(p?"focus":Math.random()<.5?"smile":"smirk",Rt(2.2,3.6),0,p?1:.7))}),i.ball.visible=!0;let o=n.u.uFeet.value,c=0;for(let d of e.at)o[c++].set(...d.b.wpos(d.b.rig.ix.ball_l)),o[c++].set(...d.b.wpos(d.b.rig.ix.ball_r));for(;c<28;)o[c++].y=99;let l=Math.sin(e.t*.13)*.1,h=st(4.3,4,r),u=[st(-.55,0,r)+Math.sin(l)*h,st(1.36,1.32,r),h],f=[st(-.8,0,r),st(1.05,1.1,r),0];i.cam.position.set(...u),i.cam.fov=st(37,38,r),i.cam.lookAt(...f),i.post.fin.uniforms.uDof.value.set(h,1,.8),i.focus(0,0),e.j||(e.j=1,n.drawJumbo({as:0,hs:0,clock:"12:00",q:"UBL"})),n.feed.value=i.post.feed.texture,n.update(t,.16),i.render({feed:this.fr%3==0})}dropMenu(){if(this.menu){for(let t of this.menu.at)t&&(this.stage.scene.remove(t.g.group),t.g.dispose());this.menu=null,this.stage.arena.u.uHouse.value=1,this.stage.post.fin.uniforms.uDof.value.set(10,0,0)}}async start(t={}){let e=this.cfg,i=e.court=="you";this.lastStart=t,this.ui.close(),this.boot(!0,"Opening the building"),this.busy=!0,await new Promise(r=>setTimeout(r,60)),this.dropMenu(),this.play&&(this.play.dispose(),this.play=null);let n={home:i?e.you:e.cpu,away:i?e.cpu:e.you,user:t.watch?-1:i?0:1,qlen:e.qmin*60,diff:t.watch?"allstar":e.diff,fouls:this.set.foulsOn,fatigue:this.set.fatigue,practice:t.practice,skipIntro:t.skipIntro||t.practice},s=new Ql(this,n);await s.build((r,o)=>this.prog(r,o)),this.play=s,document.body.classList.add("play"),this.busy=!1,this.last=performance.now(),this.boot(!1)}rematch(){this.start({...this.lastStart,skipIntro:!0})}async toMenu(){this.boot(!0,"Clearing the floor"),await new Promise(t=>setTimeout(t,80)),this.busy=!0,this.ui.close(),this.play&&(this.play.dispose(),this.play=null),document.body.classList.remove("play"),await this.buildMenu(),this.audio.playMusic("music_menu",{v:.82}),this.ui.home(),this.busy=!1,this.boot(!1)}loop(t){requestAnimationFrame(n=>this.loop(n));let e=Y((t-this.last)/1e3,.001,.05),i=t-this.last;this.last=t,!(this.busy||window.HOLD)&&(this.fr++,this.fr%90==0&&this.stayAwake(),this.step(e,i))}step(t,e=t*1e3){this.input.poll(t),this.ui.open&&this.ui.tick(t),this.play?this.play.frame(t):this.menu&&this.menuFrame(t),this.ms+=(e-this.ms)*.05;let i=this.play&&this.play.hud&&this.play.hud.fps;i&&(i.hidden=!this.set.fps,this.set.fps&&this.fr%15==0&&(i.textContent=Math.round(1e3/this.ms)+" fps")),this.fr%6==0&&this.glyphs(),this.play&&!this.ui.open&&e<200&&this.adapt(t)}glyphs(){let t=this.input.kind!="pad";for(let e of document.querySelectorAll(".hint .k,.skip .k")){let i=e.dataset.k||(e.dataset.k=e.textContent),n=t?e.closest(".skip")?"Space":av[i]||i:i;e.textContent!==n&&(e.textContent=n,i.length==1&&e.classList.toggle(i.toLowerCase(),!t))}}adapt(t){let e=this.stage,i=e.gpu.n>12?e.gpu.ms:0,n=s=>{e.dyn=s,e.resize(e.W,e.H)};if(this.ms>(this.thr||19.5)&&(!i||i>this.ms*.72)){this.good=0,this.low+=t;let s=e.dyn<=.62;if(this.low<(s?3:1.3))return;if(this.low=0,!i){if(this.fail=this.tried&&this.ms>this.tried*.95?(this.fail||0)+1:0,this.fail>=3){this.fail=this.tried=0,this.thr=this.ms*1.2,n(1);return}this.tried=this.ms}s?this.ms>23&&this.set.q!="low"&&(this.set.q=this.set.q=="ultra"?"high":this.set.q=="high"?"medium":"low",e.dyn=.85,e.setQuality(this.set.q),this.resize(),this.save(),this.play.hud.toast("Graphics set to <b>"+this.set.q+"</b> for a smoother game")):n(Math.max(.6,e.dyn-.1))}else this.low=Math.max(0,this.low-t),i&&e.dyn<1&&i*((e.dyn+.1)/e.dyn)**2<this.ms*.62?(this.good=(this.good||0)+t,this.good>4&&(this.good=0,n(Math.min(1,e.dyn+.1)))):this.good=0}},ov=window.APP=new Xh;ov.init().catch(a=>{console.error(a),Nn("btxt").textContent="Could not start: "+a.message,window.READY=2});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
