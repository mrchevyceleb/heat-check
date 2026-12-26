// The athlete shaders. Skin reads the per-player bake and adds pores, sweat and soft red light under the surface.
import * as THREE from 'three';
import { NOISE3 } from './bake.js';
import { EX_METRES } from './pack.js';
import { SHOE_P, SHOE_MAP, SHOE_R, SHOE_N } from '../../shoe.js';

// ---- one tiling detail map for everything: R skin micro height, G sweat beads, B knit, A grain
let detail = null;
export function detailMap(renderer) {
  if (detail) return detail;
  const rt = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  rt.texture.anisotropy = 4;
  const m = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    precision highp float; varying vec2 vUv;
    vec2 h2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
    vec4 cells(vec2 uv,float n,float seed){vec2 p=uv*n,i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n),r=g+h2(c+seed)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}return vec4(sqrt(a),sqrt(b),h2(id+seed+7.3));}
    float noise(vec2 uv,float n){vec2 p=uv*n,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(mod(i,n)).x,h2(mod(i+vec2(1,0),n)).x,f.x),mix(h2(mod(i+vec2(0,1),n)).x,h2(mod(i+vec2(1,1),n)).x,f.x),f.y);}
    void main(){
      vec2 w=vec2(noise(vUv,24.),noise(vUv+.37,24.))*.012;
      vec4 c=cells(vUv+w,38.,1.);
      float pore=(1.-smoothstep(.08,.34,c.x))*step(.25,c.z), lines=1.-smoothstep(0.,.16,c.y-c.x);
      float skin=.62-pore*.55-lines*.22+(noise(vUv,128.)-.5)*.22;
      vec4 d=cells(vUv,20.,9.); float rad=.10+.26*d.w*d.w; float bead=step(.55,d.z)*sqrt(max(0.,1.-d.x*d.x/(rad*rad)));
      vec2 q=vUv*vec2(14.,16.);q.x+=.5*step(1.,mod(q.y,2.));vec2 k=fract(q)-.5;
      float knit=smoothstep(.20,.40,length(k*vec2(1.,.9)))*(.8+.2*sin(vUv.y*6.2832*96.))*(.93+.07*sin(vUv.x*6.2832*112.));
      gl_FragColor=vec4(skin,bead,knit,noise(vUv,9.)*.6+noise(vUv,57.)*.4);
    }` });
  const scene = new THREE.Scene(), tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(tri, m); mesh.frustumCulled = false; scene.add(mesh);
  const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
  renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.render(scene, new THREE.Camera()); renderer.setRenderTarget(was); renderer.xr.enabled = xr;
  m.dispose(); tri.dispose();
  return detail = rt.texture;
}

const patch = (mat, key, uniforms, edit) => {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    const sub = (where, chunk, code, keep) => { const tag = `#include <${chunk}>`; s[where] = s[where].replace(tag, keep === 'replace' ? code : keep === 'before' ? code + '\n' + tag : tag + '\n' + code); };
    edit((...a) => sub('vertexShader', ...a), (...a) => sub('fragmentShader', ...a), s);
  };
  mat.customProgramCacheKey = () => key;
  return mat;
};

// expression offsets: ex0..6 = open, effort, smile, sad, lid, oo, ee
const EX_V = `attribute vec3 ex0,ex1,ex2,ex3,ex4,ex5,ex6; uniform vec4 uEx; uniform vec3 uEx2;`;
const EX_M = `transformed+=(ex0*uEx.x+ex1*uEx.y+ex2*uEx.z+ex3*uEx.w+ex4*uEx2.x+ex5*uEx2.y+ex6*uEx2.z)*${EX_METRES.toFixed(6)};`;

const BUMP = `vec3 perturb(vec3 p,vec3 n,vec2 dh,float fd){vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1)*fd;vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g);}`;

// softer, redder diffuse than the specular sees: light scatters under skin
const sss = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = dotNL * directLight.color;
  if(gSss>0.){
    float nl=dot(gDiffN,directLight.direction);
    vec3 w=vec3(.36,.18,.12)*gSss;
    vec3 wr=clamp((vec3(nl)+w)/(1.+w),0.,1.); wr=mix(wr,wr*wr*(3.-2.*wr),.7);
    reflectedLight.directDiffuse+=(max(vec3(0.),wr-vec3(dotNL))+gThin*clamp(.35-nl,0.,1.)*vec3(.30,.07,.035))*directLight.color*BRDF_Lambert(material.diffuseColor);
  }`);
const LIGHT_P = `vec3 gDiffN; float gSss=0., gThin=0.;\n` + sss;
const AO = `{ float ao=mix(1.,AOV,.9); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.45); reflectedLight.directSpecular*=mix(1.,ao,.75);
  float fv=saturate(dot(normal,normalize(vViewPosition))); reflectedLight.indirectDiffuse+=uFill*mix(.3,1.,fv)*ao*diffuseColor.rgb*vec3(.335,.322,.305); }`;
// skin keeps the strength of the hall's bounce light (and a little more, for the shadows under a chin) but little of
// its colour: a wooden floor turns warm skin orange
const CALM = `{ float s=min(1.,gSss); vec3 e=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(1e-4)); reflectedLight.indirectDiffuse=mix(e,vec3(dot(e,vec3(.25,.6,.15))),.6*s)*diffuseColor.rgb*(1.+.3*s); }`;

export const FILL = { value: .24 };

// uArmL, uArmR: the bone numbers of (hand, forearm, forearm twist, first of the three between those two). uWrist: how much radius each wrist's bend takes away.
export function faceUniforms() { return { uEx: { value: new THREE.Vector4() }, uEx2: { value: new THREE.Vector3() }, uSweat: { value: .12 }, uSat: { value: 0 }, uBreath: { value: 0 }, uFlap: { value: 0 }, uArmL:{ value: new THREE.Vector4() }, uArmR: { value: new THREE.Vector4() }, uWrist: { value: new THREE.Vector2() } }; }

// Blending two bones' positions shrinks the ring of skin between them as they part, and a bent wrist pinches.
// Those vertices are pushed back out by what the blend takes.
const WRIST_P = `#ifdef USE_SKINNING
  uniform vec4 uArmL,uArmR; uniform vec2 uWrist;
  float on_(float bone){ return dot(skinWeight,vec4(equal(skinIndex,vec4(bone)))); }
  float fore_(vec4 a){ return on_(a.y)+on_(a.z)+on_(a.w)+on_(a.w+1.)+on_(a.w+2.); }
  #endif`;
const WRIST_M = `
  #ifdef USE_SKINNING
  transformed+=normal*.12*(uWrist.x*on_(uArmL.x)*fore_(uArmL)+uWrist.y*on_(uArmR.x)*fore_(uArmR));
  #endif
  `;

// k: detail tiles per uv unit for [body, head]
// hand: { bake, k }, the close-up hands drawn with the body. Their vertices say tag 1 and read a bake of their own.
export function skinMaterial(bake, tile, k, u, ex = true, hand) {
  const mat = new THREE.MeshStandardMaterial({ map: bake.textures[0], roughness: .5, metalness: 0 });
  const colour = uv => hand ? `(vTag>.5?texture2D(uMapH,${uv}):texture2D(map,${uv}))` : `texture2D(map,${uv})`;
  const extra = uv => hand ? `(vTag>.5?texture2D(uAuxH,${uv}):texture2D(uAux,${uv}))` : `texture2D(uAux,${uv})`;
  const mine = { ...u, uAux: { value: bake.textures[1] }, uDetail: { value: tile }, uK: { value: new THREE.Vector2(...k) }, uFill: FILL };
  if (hand) Object.assign(mine, { uMapH: { value: hand.bake.textures[0] }, uAuxH: { value: hand.bake.textures[1] }, uKH: { value: hand.k } });
  return patch(mat, 'vr-skin' + ex + !!hand, mine, (V, F, s) => {
    V('common', `attribute vec4 aux; varying vec4 vAux; varying vec3 vB; ${ex ? EX_V : ''}${hand ? ' attribute float tag; varying float vTag;' : ''}`);
    V('skinning_pars_vertex', WRIST_P);
    // ankles swell into the socks and thighs tuck under the shorts, so nothing pokes through
    V('begin_vertex', `vAux=aux; vB=position; ${hand ? 'vTag=tag;' : ''} ${ex ? EX_M : ''} ${WRIST_M}
      if(position.y<.34&&abs(position.x)<.42)transformed+=normal*(.0012+.0023*smoothstep(.125,.175,position.y));
      if(position.y>.612&&position.y<.86&&abs(position.x)<.30)transformed-=normal*.016*smoothstep(.612,.668,position.y);`);
    F('common', `uniform sampler2D uAux,uDetail; uniform vec2 uK; uniform float uSweat,uFill; varying vec4 vAux; varying vec3 vB; ${BUMP}
      float gK,gRough,gBead,gCloth,gWet; ${hand ? 'uniform sampler2D uMapH,uAuxH; uniform float uKH; varying float vTag;' : ''}
      float skinH(vec2 uv){ vec4 b=${extra('uv')}, d=texture2D(uDetail,uv*gK); return (b.r-.5)*.004+(d.r-.5)*${hand ? '(vTag>.5?.00055:.00030)' : '.00030'}*(1.-b.g)+d.g*d.g*gWet*.00040; }`);
    F('lights_physical_pars_fragment', LIGHT_P, 'replace');
    F('map_fragment', `vec4 tA=${colour('vMapUv')}, tB=${extra('vMapUv')};
      diffuseColor.rgb*=tA.rgb; gRough=tA.a; gCloth=tB.g;
      gK=${hand ? 'vTag>.5?uKH:' : ''}abs(vAux.w*255.-1.)<.5?uK.y:uK.x;
      vec4 tD=texture2D(uDetail,vMapUv*gK);
      gWet=smoothstep(.30,.62,texture2D(uDetail,vMapUv*gK*.11).a+uSweat*.34-.2)*clamp(uSweat*tB.b*1.6,0.,1.)*(1.-gCloth);
      gBead=smoothstep(.15,.55,tD.g)*gWet;
      diffuseColor.rgb*=1.+(tD.r-.6)*.10*(1.-gCloth);`, 'replace');
    F('roughnessmap_fragment', `roughnessFactor=gRough+(tD.a-.5)*.20*(1.-gCloth)-(tD.r-.6)*.10;
      roughnessFactor=mix(roughnessFactor,.34,clamp(uSweat*tB.b*.9,0.,.75)*(1.-gCloth));
      roughnessFactor=mix(roughnessFactor,.10,gBead);
      roughnessFactor=clamp(roughnessFactor,.08,1.);`);
    F('normal_fragment_maps', `{ vec2 dx=dFdx(vMapUv), dy=dFdy(vMapUv); float h0=skinH(vMapUv); normal=perturb(-vViewPosition,normal,vec2(skinH(vMapUv+dx)-h0,skinH(vMapUv+dy)-h0),faceDirection); }
      gDiffN=normalize(mix(normal,nonPerturbedNormal,.6));
      gSss=(1.-gCloth)*(.75+.5*vAux.z)${hand ? '*(vTag>.5?.72:1.)' : ''};
      gThin=(1.-gCloth)*smoothstep(.070,.082,abs(vB.x))*step(1.83,vB.y)*step(vB.y,1.92)*step(abs(vB.x),.12);`, 'replace');
    // skin painted under hair or cloth (very rough) has no sheen of its own, or hairlines glint grey
    F('lights_physical_fragment', `{ float k=.62*(1.-smoothstep(.68,.84,gRough)); material.specularColor*=k; material.specularColorBlended*=k; material.specularF90*=k; }`);
    F('aomap_fragment', AO.replace('AOV', 'vAux.x') + CALM, 'replace');
  });
}

// ---- eyes: two spheres on the head bone; gaze turns them in the shader
export function eyeGeometry(centres, r, head, seg = 36) {
  const unit = new THREE.SphereGeometry(1, seg, Math.round(seg * .72)); unit.rotateX(Math.PI / 2);        // poles on the view axis: round iris
  const n = unit.attributes.position.count, pos = [], dir = [], side = [], idx = [], si = [], sw = [];
  centres.forEach((c, e) => {
    const p = unit.attributes.position.array;
    for (let i = 0; i < n; i++) { dir.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); pos.push(c[0] + p[i * 3] * r, c[1] + p[i * 3 + 1] * r, c[2] + p[i * 3 + 2] * r); side.push(e ? -1 : 1); si.push(head, 0, 0, 0); sw.push(1, 0, 0, 0); }
    for (const i of unit.index.array) idx.push(i + e * n);
  });
  unit.dispose();
  const g = new THREE.BufferGeometry(), a = (v, s) => new THREE.Float32BufferAttribute(v, s);
  g.setAttribute('position', a(pos, 3)); g.setAttribute('normal', a(dir.slice(), 3)); g.setAttribute('aDir', a(dir, 3)); g.setAttribute('aSide', a(side, 1));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', a(sw, 4)); g.setIndex(idx);
  g.userData.r = r;
  return g;
}

export function eyeMaterial(iris, r, u) {
  const mat = new THREE.MeshStandardMaterial({ roughness: .07, metalness: 0 });
  const mine = { uIris: { value: new THREE.Color(iris) }, uGaze: { value: new THREE.Vector2() }, uR: { value: r }, uEx2: u.uEx2 };
  mat.userData.gaze = mine.uGaze.value;
  return patch(mat, 'vr-eye', mine, (V, F) => {
    V('common', `attribute vec3 aDir; attribute float aSide; uniform vec2 uGaze; uniform float uR; varying vec3 vE,vH; varying float vSide;`);
    V('beginnormal_vertex', `vec2 g=uGaze+vec2(aSide<0.?.014:0.,aSide<0.?-.006:0.);
      float cy=cos(g.x),sy=sin(g.x),cp=cos(g.y),sp=-sin(g.y);
      mat3 turn=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy)*mat3(1.,0.,0., 0.,cp,sp, 0.,-sp,cp);
      float th=acos(clamp(aDir.z,-1.,1.)), bulge=exp(-th*th*9.);
      objectNormal=turn*normalize(aDir+vec3(aDir.xy,0.)*bulge*.9);
      vE=aDir; vH=turn*aDir; vSide=aSide;`, 'after');
    V('begin_vertex', `transformed=position-aDir*uR+turn*aDir*uR*(.985+.085*bulge);`);
    F('common', `uniform vec3 uIris,uEx2; varying vec3 vE,vH; varying float vSide; ${NOISE3}`);
    F('map_fragment', `vec3 d=normalize(vE);
      vec3 V_=normalize(vViewPosition), N_=normalize(vNormal);
      vec2 iu=d.xy-(V_-N_*dot(N_,V_)).xy*.10;
      float rr=length(iu), an=atan(iu.y,iu.x), front=step(0.,d.z);
      float fib=vn(vec3(an*13.,rr*26.,vSide*3.))*.6+vn(vec3(an*34.+rr*9.,rr*11.,7.))*.4;
      vec3 ic=uIris*(.45+1.5*fib)*(1.+.9*(1.-smoothstep(.22,.34,rr)));
      ic*=1.-.80*smoothstep(.39,.50,rr);
      ic=mix(vec3(.0015),ic,smoothstep(.160,.195,rr+(vSide<0.?.004:0.)));
      vec3 sc=vec3(.47,.41,.37)*(1.-.30*smoothstep(.45,1.,length(d.xy)));
      sc=mix(sc,vec3(.45,.22,.18),smoothstep(.55,.98,abs(d.x))*.75);
      sc=mix(sc,vec3(.42,.12,.10),(1.-smoothstep(0.,.04,abs(vn(d*13.+vSide)-.5)))*smoothstep(.42,.9,abs(d.x))*.45);
      vec3 col=mix(sc,ic,(1.-smoothstep(.465,.515,rr))*front);
      float open=1.-uEx2.x;
      col*=mix(.22,1.,(1.-smoothstep(-.02,.40,vH.y-.06*uEx2.x)))*mix(.62,1.,smoothstep(-.50,-.22,vH.y));
      col*=mix(.55,1.,(1.-smoothstep(.55,.95,abs(vH.x))));
      diffuseColor.rgb=col;`, 'replace');
    // a wet cornea always carries the bright windows of the hall
    F('emissivemap_fragment', `{ vec3 rw=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float c=smoothstep(.978,.994,dot(rw,normalize(vec3(-.30,.55,.78))))*.85+smoothstep(.988,.997,dot(rw,normalize(vec3(.52,.12,.84))))*.35;
      totalEmissiveRadiance+=vec3(.95,.97,1.)*c*(1.-uEx2.x)*(1.-smoothstep(.12,.42,vH.y))+vec3(.010,.009,.008)*(1.-rr); }`);
  });
}

export function lashMaterial(u) {
  // unlit: a lash is too thin to shade, and lit ones sparkle grey at arm's length
  const mat = new THREE.MeshBasicMaterial({ color: 0x0c0807, side: THREE.DoubleSide });
  return patch(mat, 'vr-lash', u, V => { V('common', EX_V); V('begin_vertex', EX_M); });
}

export function mouthMaterial(u) {
  const mat = new THREE.MeshStandardMaterial({ roughness: .24, side: THREE.DoubleSide });
  mat.defines = { USE_UV: '' };
  return patch(mat, 'vr-mouth', { ...u }, (V, F) => {
    V('common', `attribute vec4 aux; varying vec4 vAux; varying vec3 vB; ${EX_V}`);
    V('begin_vertex', `vAux=aux; vB=position; ${EX_M}`);
    F('common', `uniform vec4 uEx; uniform vec3 uEx2; varying vec4 vAux; varying vec3 vB;`);
    F('map_fragment', `{ float pt=vUv.x; float an=atan(vB.x,vB.z-.118); vec3 mc;
      if(pt>.75)mc=vec3(.28,.075,.07);
      else{ float up=pt<.25?1.:0.; float ed=up>.5?smoothstep(1.8262,1.8284,vB.y):(1.-smoothstep(1.8030,1.8050,vB.y));
        float ti=abs(fract(an*4.6)-.5); float gap=(1.-smoothstep(.43,.5,ti));
        mc=mix(vec3(.60,.54,.44)*mix(.40,1.,gap),vec3(.24,.065,.06),ed)*mix(1.,.28,smoothstep(.30,.95,abs(an))); }
      diffuseColor.rgb=mc; }`, 'replace');
    F('aomap_fragment', `{ float op=clamp(uEx.x*2.2+uEx.y*.9+uEx.z*.8+uEx2.y*.6+uEx2.z,0.,1.); reflectedLight.directDiffuse*=op*.35; reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*op*.5+diffuseColor.rgb*op*vAux.x*.4; reflectedLight.directSpecular*=op*.15; reflectedLight.indirectSpecular*=op*.15; }`, 'replace');
  });
}

// Creases that come and go with the pose, as a height in metres over the cloth at rest. uPose is (stoop, twist,
// left hip bend, right hip bend), each 0..1 or so: a shirt bunches at the waist and drags across it, shorts break
// into folds across the hip that bends.
const FOLDS = {
  top: `float foldsTop(vec3 p){ float n=vn(p*19.)*5.+vn(p*47.)*1.6;
    float waist=(1.-smoothstep(1.19,1.34,p.y)), side=smoothstep(.05,.17,abs(p.x))*(1.-smoothstep(1.30,1.46,p.y))*smoothstep(1.20,1.30,p.y);
    float h=sin(p.y*155.+p.x*22.+n)*waist*(.35+uPose.x+.4*max(uPose.z,uPose.w));
    h+=sin((p.y+p.x*sign(uPose.y)*.8)*105.+n)*(1.-smoothstep(1.22,1.48,p.y))*min(1.,abs(uPose.y));
    h+=sin((p.y-abs(p.x)*.9)*130.+n)*side*.6;
    return h*.0021*smoothstep(.35,.8,vn(p*vec3(11.,23.,11.))+.25); }`,
  low: `float foldsLow(vec3 p){ float n=vn(p*17.)*5.+vn(p*43.)*1.7, x=abs(p.x), bend=p.x>0.?uPose.z:uPose.w;
    float hx=(p.y-.90+(x-.10)*.35)/.075, hip=exp(-hx*hx)*smoothstep(.015,.06,x);
    float h=sin((p.y+x*.55)*165.+n)*hip*(.25+1.3*bend);
    h+=sin((p.y-x*.9)*88.+n*1.6)*(1.-smoothstep(.84,.93,p.y))*smoothstep(.02,.09,x)*(.08+.6*bend)*smoothstep(.42,.72,vn(p*9.));
    return h*.0020*smoothstep(.3,.75,vn(p*vec3(13.,19.,13.))+.25); }`,
};

// jersey and shorts: the painted kit, twill lettering sewn on, open knit, folds, wet patches.
// low: { map, normal, knit }, the shorts drawn with the jersey, their vertices saying tag 1.
export function clothMaterial(o) {
  const { map, normal, relief, tile, knit, trim, ink, jersey, u, pose, low } = o;
  const is = v => low ? `(${v}>.5)` : jersey ? 'false' : 'true';   // is this the shorts?
  const mat = new THREE.MeshStandardMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(1.35, 1.35), roughness: .8, side: THREE.DoubleSide });
  const mine = { uRelief: { value: relief }, uDetail: { value: tile }, uKnit: { value: new THREE.Vector2(...knit) }, uTrim: { value: new THREE.Color(trim) }, uInkC: { value: new THREE.Color(ink) }, uSweat: u.uSweat, uSat: u.uSat, uFill: FILL, uPose: pose, uBreath: u.uBreath, uSway: o.sway, uFlap: u.uFlap };
  if (low) Object.assign(mine, { uMapL: { value: low.map }, uNormalL: { value: low.normal }, uKnitL: { value: new THREE.Vector2(...low.knit) } });
  return patch(mat, 'vr-cloth' + jersey + !!low, mine, (V, F) => {
    V('common', `attribute vec4 aux; attribute float edge; uniform float uBreath,uFlap; uniform vec3 uSway; varying float vAo,vEdge; varying vec3 vB;${low ? ' attribute float tag; varying float vTag;' : ''}
      // loose cloth trails behind a moving player, and only ever away from the body
      void trail(inout vec3 v, vec3 n, float w){ vec3 s=uSway*w*(1.+uFlap*sin(v.x*38.+v.z*29.)*.5); v+=s-n*min(dot(s,n),0.); }`);
    V('begin_vertex', `vB=position; ${low ? 'vTag=tag;' : ''}
      if(${is('tag')}){ vEdge=1.; vAo=mix(mix(.35,.62,smoothstep(.70,.82,position.y)),1.,aux.x); vAo=mix(vAo,.84,(1.-smoothstep(.045,.085,abs(position.x)))*smoothstep(.775,.82,position.y)*(1.-smoothstep(.93,.98,position.y)));
        trail(transformed,normal,.2*(1.-smoothstep(.68,.94,position.y))); }
      else{ vEdge=edge; vAo=aux.x;
        transformed-=normal*(.010*(1.-smoothstep(1.132,1.172,position.y))+.0055*smoothstep(1.55,1.62,position.y));
        transformed+=normal*.006*uBreath*smoothstep(1.20,1.34,position.y)*(1.-smoothstep(1.44,1.53,position.y));
        trail(transformed,normal,.07*smoothstep(1.13,1.19,position.y)*(1.-smoothstep(1.24,1.40,position.y))); }`);
    F('common', `uniform sampler2D uRelief,uDetail; uniform vec2 uKnit; uniform vec3 uTrim,uInkC; uniform vec4 uPose; uniform float uSweat,uSat,uFill; varying float vAo,vEdge; varying vec3 vB; ${BUMP} ${NOISE3}
      ${low ? 'uniform sampler2D uMapL,uNormalL; uniform vec2 uKnitL; varying float vTag;' : ''}
      ${FOLDS.top}
      ${FOLDS.low}
      float folds(vec3 p){ return ${is('vTag')}?foldsLow(p):foldsTop(p); }
      vec2 knitOf(){ return ${low ? 'vTag>.5?uKnitL:uKnit' : 'uKnit'}; }
      float relief(vec2 uv){ return ${is('vTag')}?0.:texture2D(uRelief,uv).r; }
      float gTwill,gWet;
      float clothH(vec2 uv){ float t=relief(uv); return t*.0014+(texture2D(uDetail,uv*knitOf()).b-.5)*.0007*(1.-smoothstep(.05,.3,t)); }`);
    F('map_fragment', `if(!${is('vTag')}&&vB.y<1.124)discard;
      diffuseColor*=${low ? '(vTag>.5?texture2D(uMapL,vMapUv):texture2D(map,vMapUv))' : 'texture2D(map,vMapUv)'};
      gTwill=smoothstep(.05,.3,relief(vMapUv));
      vec4 dk=texture2D(uDetail,vMapUv*knitOf());
      diffuseColor.rgb*=mix(.56+.50*dk.b,.93+.14*dk.a,gTwill);
      { float e=vEdge*100., fw=fwidth(e)+.02; diffuseColor.rgb=mix(uInkC,diffuseColor.rgb,smoothstep(1.9-fw,1.9+fw,e)); diffuseColor.rgb=mix(uTrim,diffuseColor.rgb,smoothstep(1.0-fw,1.0+fw,e));
        // the stitching is gone before a pixel is a dash wide: past that it saws and shimmers
        float ph=(vB.x+vB.z)*260.+vB.y*110., stitch=(1.-smoothstep(.05,.12+fw,abs(e-2.25)))*step(.45,fract(ph))*(1.-smoothstep(.2,.45,fwidth(ph)));
        if(!${is('vTag')})diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.8),.4),stitch); }
      gWet=clamp(uSweat*1.3,0.,1.)*smoothstep(.45,.75,vn(vB*vec3(9.,6.,9.))+.25*smoothstep(1.3,1.6,vB.y));
      diffuseColor.rgb*=1.-.30*gWet;
      // (a crouch opens a slit between the legs, with a point of the back seam sticking out into it and the inside of the
      // front behind: both are deep in shadow, and lit from above they read as a white shard)
      if(${is('vTag')})diffuseColor.rgb*=1.-.5*(1.-smoothstep(.02,.045,abs(vB.x)))*(1.-smoothstep(.855,.89,vB.y))*(1.-smoothstep(0.,.035,vB.z));
      if(!gl_FrontFacing)diffuseColor.rgb*=${is('vTag')}?mix(mix(.4,.12,uSat),mix(mix(.95,.22,(1.-smoothstep(.05,.09,abs(vB.x)))*(1.-smoothstep(.93,.97,vB.y))),.12,uSat),smoothstep(.71,.79,vB.y)):mix(.9,.72,smoothstep(1.45,1.58,vB.y));`, 'replace');
    F('roughnessmap_fragment', `roughnessFactor=mix(.84,.58,gTwill)-.22*gWet;`);
    // (the shorts have their own weave map, so the chunk that reads it is written out when both are drawn at once)
    F('normal_fragment_maps', (low ? `{ vec3 n=(vTag>.5?texture2D(uNormalL,vNormalMapUv):texture2D(normalMap,vNormalMapUv)).xyz*2.-1.; n.xy*=normalScale; normal=normalize(tbn*n); }\n` : '#include <normal_fragment_maps>\n')
      // (between the legs the baked map has a ridge at the fly and a hard crease under the waistband: both read as anatomy)
      + `if(${is('vTag')}){ float gs=smoothstep(.76,.81,vB.y)*max((1.-smoothstep(.055,.090,abs(vB.x)))*(1.-smoothstep(.94,.99,vB.y)), step(.02,vB.z)*(1.-smoothstep(.10,.16,abs(vB.x)))*(1.-smoothstep(1.085,1.11,vB.y))); normal=normalize(mix(normal,nonPerturbedNormal,gs)); }
      { vec2 dx=dFdx(vMapUv), dy=dFdy(vMapUv); float h0=clothH(vMapUv), f0=folds(vB); vec2 dh=vec2(clothH(vMapUv+dx)-h0,clothH(vMapUv+dy)-h0)+vec2(folds(vB+dFdx(vB))-f0,folds(vB+dFdy(vB))-f0);
        normal=perturb(-vViewPosition,normal,dh,faceDirection); diffuseColor.rgb*=1.+30.*min(f0,0.); }`, 'replace');
    // light bounces about inside a shirt: with none, the inside of a dark team colour reads as a hole
    F('aomap_fragment', `{ float ao=mix(1.,vAo,.92); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao*.4; reflectedLight.directDiffuse*=mix(1.,ao,.55); reflectedLight.directSpecular*=mix(1.,ao,.7)*.45;
      float fv=saturate(dot(normal,normalize(vViewPosition))); reflectedLight.indirectDiffuse+=(uFill*mix(.3,1.,fv)*vec3(.335,.322,.305)+pow(1.-fv,3.)*.22)*ao*diffuseColor.rgb;
      if(!gl_FrontFacing&&!${is('vTag')})reflectedLight.indirectDiffuse+=diffuseColor.rgb*.34; }`, 'replace');
  });
}

// band: the wristbands' colour, when they are drawn with the shoes (their vertices say tag 1; uv.x runs up the band),
// and arm: the athlete's uniforms, so the band is pushed out with the wrist under it
export function shoeMaterial(kit, band, arm) {
  const mat = new THREE.MeshStandardMaterial({ roughness: .6 });
  const col = h => { const c = new THREE.Color(h); return { value: new THREE.Vector4(c.r, c.g, c.b, 1) }; };
  const u = { uA: col(kit.A), uB: col(kit.B), uM: col(kit.M), uO: col(kit.O), uT: col(kit.T), uL: col(kit.L), uK: { value: kit.k } };
  if (band) Object.assign(u, { uBand: { value: new THREE.Color(band) }, uArmL: arm.uArmL, uArmR: arm.uArmR, uWrist: arm.uWrist });
  return patch(mat, 'vr-shoe' + !!band, u, (V, F) => {
    V('common', `attribute vec4 aux; varying float vAo; varying vec3 vB,vBN; varying vec2 vS;${band ? ' attribute float tag; varying float vTag;' : ''}`);
    if (band) V('skinning_pars_vertex', WRIST_P);
    V('begin_vertex', `vB=position; vBN=normal; vAo=aux.x; vS=uv;${band ? ' vTag=tag;' + WRIST_M : ''}`);
    F('common', `varying float vAo; varying vec3 vB,vBN; float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} ${NOISE3}\n${SHOE_P}${band ? '\nuniform vec3 uBand; varying float vTag;\nvec3 terry(){ float a=vS.x, loop_=vn(vB*620.)*.65+vn(vB*1400.)*.35, rib=sin(a*1400.), hem=smoothstep(0.,.007,min(a,.078-a)); gR=1.; gH=loop_*.0006+rib*.0004; return uBand*(.62+.3*loop_)*(.84+.16*smoothstep(-.6,.6,rib))*(.72+.28*hem); }' : ''}`);
    F('map_fragment', band ? 'diffuseColor.rgb=vTag>.5?terry():shoe();' : SHOE_MAP, 'replace');
    F('roughnessmap_fragment', SHOE_R);
    F('normal_fragment_maps', SHOE_N, 'replace');
    F('aomap_fragment', `{ float ao=mix(1.,vAo,.92); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.55); reflectedLight.directSpecular*=mix(1.,ao,.7); }`, 'replace');
  });
}

// a terry band: loops of towelling as a bump from where each point sits on the body at rest
export function terryMaterial(colour, arm) {
  const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uArmL: arm.uArmL, uArmR: arm.uArmR, uWrist: arm.uWrist });
    s.vertexShader = 'attribute float across; varying float vA; varying vec3 vT;\n' + s.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + WRIST_P)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = position; vA = across;' + WRIST_M);
    s.fragmentShader = 'varying float vA; varying vec3 vT;\n' + NOISE3 + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      float loop_ = vn(vT * 620.) * .65 + vn(vT * 1400.) * .35, rib = sin(vA * 1400.), hem = smoothstep(0., .007, min(vA, .078 - vA));   // ribs 4.5 mm apart, a rolled edge
      diffuseColor.rgb *= (.62 + .3 * loop_) * (.84 + .16 * smoothstep(-.6, .6, rib)) * (.72 + .28 * hem);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
        float h = loop_ * .0006 + rib * .0004, hx = dFdx(h), hy = dFdy(h);
        normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2)); }`);
  };
  m.customProgramCacheKey = () => 'terry';
  return m;
}

// far players: one mesh, one draw. part 0 skin, 1 jersey, 2 shorts, 3 vertex colour (shoes, bands), 4 hair
// cells: a batch's atlas (columns, rows); its players bring their trim and ink colours on the vertices
export function farMaterial(skin, jersey, shorts, u, trim, ink, piping, cells) {
  const mat = new THREE.MeshStandardMaterial({ map: skin, roughness: .6, vertexColors: true, side: THREE.DoubleSide });
  const own = cells ? 'attribute vec3 aTrim,aInk;' : 'uniform vec3 uTrim,uInkC;', pipeUv = cells ? `clamp((fract(vMapUv*vec2(${cells[0]}.,${cells[1]}.))-${cells[2]})/(1.-2.*${cells[2]}),0.,1.)` : 'vMapUv';
  return patch(mat, cells ? 'vr-farb' : 'vr-far', { uJersey: { value: jersey }, uShorts: { value: shorts }, uPipe: { value: piping }, uTrim: { value: new THREE.Color(trim) }, uInkC: { value: new THREE.Color(ink) }, uSweat: u.uSweat, uFill: FILL }, (V, F) => {
    V('common', `${own} attribute float part,ao; varying float vPart,vAo; varying vec3 vB,vTrim,vInk;`);
    V('begin_vertex', `vPart=part; vAo=ao; vB=position; vTrim=${cells ? 'aTrim' : 'uTrim'}; vInk=${cells ? 'aInk' : 'uInkC'};`);
    F('common', `uniform sampler2D uJersey,uShorts,uPipe; uniform float uSweat,uFill; varying float vPart,vAo; varying vec3 vB,vTrim,vInk; ${NOISE3}`);
    F('lights_physical_pars_fragment', LIGHT_P, 'replace');
    // the piping round the openings as the near jersey draws it; hair gets a grain, or it reads as a swimming cap
    F('map_fragment', `{ int p=int(vPart+.5); vec4 t=p==0?texture2D(map,vMapUv):p==1?texture2D(uJersey,vMapUv):p==2?texture2D(uShorts,vMapUv):vec4(1.); diffuseColor.rgb*=t.rgb;
      float e=texture2D(uPipe,${pipeUv}).r*4., fw=fwidth(e)+.02;   // centimetres from the opening
      if(p==1){ diffuseColor.rgb=mix(vInk,diffuseColor.rgb,smoothstep(1.9-fw,1.9+fw,e)); diffuseColor.rgb=mix(vTrim,diffuseColor.rgb,smoothstep(1.0-fw,1.0+fw,e)); }
      if(p==4) diffuseColor.rgb*=.3+1.4*vn(vB*130.);
      if(p==2&&!gl_FrontFacing) diffuseColor.rgb*=.12; }   // up a leg of the shorts it is dark`, 'replace');
    // The distant shoe is one lofted skin in three flat colours (upper, midsole, outsole), so what makes it a shoe is
    // painted here from where each point sits on the foot: welt, side sweep, heel counter, toe rand, collar and laces.
    F('color_fragment', `if(vPart>2.5&&vPart<3.5&&vB.y<.2&&(${pipeUv}).y<.11){   // the shoe's own uv: a batch moves it into an atlas cell
      vec3 q=vec3(abs(vB.x)-.22545,vB.y+.022,vB.z+.0078), c=diffuseColor.rgb, up=c;
      vec3 acc=distance(vInk,up)>distance(vTrim,up)?vInk:vTrim, mark=dot(up,vec3(.3,.59,.11))>.18?vec3(.018):vec3(.72);
      float fy=fwidth(q.y)+1e-4, fz=fwidth(q.z)+1e-4, side=smoothstep(.016,.022,abs(q.x));
      c=mix(c,acc,smoothstep(-fz,fz,-.016-.6*(q.y-.040)-q.z));                                             // heel counter
      float sw=abs(q.y-(.066-.24*q.z))-max(.005,.013-.05*max(0.,q.z-.03));
      c=mix(c,acc,(1.-smoothstep(-fy,fy,sw))*side*(1.-smoothstep(.13,.165,q.z)));                                    // side sweep
      c*=mix(1.,.72,smoothstep(-fz,fz,q.z-.205+.4*(q.y-.040)));                                             // toe rand
      c=mix(c,up*.28,(1.-smoothstep(-fy,fy,abs(q.y-.041-.016*smoothstep(.2,.265,q.z))-.0035)));                  // welt
      float lace=(1.-side)*smoothstep(.028,.036,q.z)*(1.-smoothstep(.13,.14,q.z))*smoothstep(.046,.052,q.y);
      float bar=clamp(.5+(.19-abs(fract((q.z+.45*abs(q.x))*66.)-.5))/(66.*fz),0.,1.);                  // shallow Vs
      c=mix(c,mix(up*.55,mark,bar),lace);
      c=mix(c,vec3(.012),smoothstep(.096,.102,q.y)*(1.-smoothstep(.026,.036,q.z))*(1.-side));                    // collar
      diffuseColor.rgb=c; }`);
    F('roughnessmap_fragment', `roughnessFactor=vPart<.5?.5-.2*uSweat:vPart<3.5?.82:.6;`);    // (knit uppers and towelling, on flat faces: matte)
    F('lights_physical_fragment', `if(vPart>3.5){ material.specularColor*=.3; material.specularColorBlended*=.3; material.specularF90=.15; }`);      // a soft sheen, or dark hair is a hole
    F('normal_fragment_maps', `gDiffN=normal; gSss=vPart<.5?.9:0.;`);
    F('aomap_fragment', AO.replace('AOV', 'vAo') + CALM, 'replace');
  });
}
