import * as THREE from 'three';
import {Rig} from './rig.js';import {makeDB} from './motion.js';import {AthleteAssets} from './athlete.js';
// Works from http(s) and straight from disk (file://) via base64 packs.
const pk=()=>window.__PACK||(window.__PACK={});
export const isFile=location.protocol=='file:';
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('missing '+u));document.head.appendChild(s)});
export async function bin(url){if(isFile){const k=url.replace(/^assets\//,'').replace(/[^\w]/g,'_');if(!pk()[k])await script('assets/pack/'+k+'.js');const s=atob(pk()[k]);delete pk()[k];const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer}const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);return r.arrayBuffer()}
export const json=async u=>JSON.parse(new TextDecoder().decode(await bin(u)));
export async function texture(url,srgb=true){const b=new Blob([await bin(url)],{type:url.endsWith('webp')?'image/webp':url.endsWith('png')?'image/png':'image/jpeg'});const im=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none'});const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
// the headset game (window.VR) draws its athletes from KTX2 (vr/body/pack.js): only skin_n of these is not replaced there
const TEX=['skin_dark','skin_light','skin_tan','skin_n','jersey_n','shorts_n'];
export async function loadCore(prog=()=>{}){const T={},names=window.VR?['skin_n']:TEX,of=names.length+5;let n=0;const st=x=>{prog(++n/of);return x};const[am,ab,mm,mb,...tx]=await Promise.all([json('assets/models/athlete.json').then(st),bin('assets/models/athlete.bin').then(st),json('assets/models/moves.json').then(st),bin('assets/models/moves.bin').then(st),...names.map(k=>texture(`assets/tex/${k}.webp`,!k.endsWith('_n')).then(st))]);
 for(const k of TEX)T[k]={image:{}};names.forEach((k,i)=>T[k]=tx[i]);const rig=new Rig(am),db=makeDB(mm,mb,rig);return{rig,db,athlete:new AthleteAssets(am,ab,T),T}}
