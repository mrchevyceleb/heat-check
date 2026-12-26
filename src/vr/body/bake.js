// Paints one player's skin on the GPU, in texture space, from 3D position: colour + roughness in one map,
// height + cloth + sweat affinity in the other. Procedural, so there are no seams and every look is its own.
import * as THREE from 'three';
import { inkAtlas } from '../../kit.js';
import { FACES, SKIN } from '../creator/options.js';

// GLSL leaves smoothstep undefined when its first edge is the higher one: a falling edge is always 1.-smoothstep(low,high,x).
export const NOISE3 = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.13+7.1)*.30+vn(p*4.7+1.9)*.15;}
vec4 cells(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;vec3 id=i;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),r=g+h33(i+g)-f;float q=dot(r,r);if(q<d){d=q;id=i+g;}}return vec4(sqrt(d),h33(id+19.));}
float seg3(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
`;

const VERT = `
in vec2 ouv; in vec4 aux; in vec3 bpos;   // features are placed on the unmorphed body so they follow the face
out vec3 vP; out vec3 vN; out vec2 vO; out vec4 vX;
void main(){ vP=bpos; vN=normal; vO=ouv; vX=aux; gl_Position=vec4(uv*2.-1.,0.,1.); }`;

const FRAG = `
precision highp float;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
in vec3 vP; in vec3 vN; in vec2 vO; in vec4 vX;
uniform sampler2D uSkinTex, uMasks, uInk, uFace;
uniform vec4 uFaceRect;
uniform float uPhoto;
uniform vec3 uFaceTone, uMean, uTone, uHairC, uBeardC, uEyeL, uEyeR, uSleeveC, uWbC, uSockC, uLegC;
uniform float uSeed, uFreckles, uMoles, uAge, uSockH, uBrowS, uBrowY, uHair, uHl, uBeard, uRef;
uniform int uScar;
uniform vec4 uSides;           // arm sleeve, wristband, leg sleeve, knee pad (bit 1 left, bit 2 right)
uniform vec2 uBrow;            // brow height, thickness
uniform vec4 uInkA, uInkB;     // design per spot: armL armR foreL foreR | chest neck calfL calfR
uniform vec3 uS, uE, uW, uKnee, uAnkle, uPalm;   // uPalm: out of the back of the (left) hand
uniform vec3 uFinger[15];      // left hand joints: thumb..pinky x 01 02 03
uniform float uTip[5];         // and how far past its last joint each one ends
${NOISE3}
float line(float d,float w){return (1.-smoothstep(0.,w,d));}
float ell(vec3 p,vec3 c,vec3 r){return 1.-smoothstep(.6,1.,length((p-c)/r));}
float onSide(float v,float side){ float l=mod(v,2.), r=step(1.5,v); return side>0.?l:r; }

// jaw and moustache regions in bind space
float beardD(vec3 p){vec2 q=vec2(abs(p.x),p.z-.02);float az=degrees(atan(q.x,q.y));float top=mix(1.7925,1.815,smoothstep(8.,24.,az));top=mix(top,1.843,smoothstep(26.,46.,az));top=mix(top,1.892,smoothstep(47.,54.,az));float bot=1.742+.012*smoothstep(20.,60.,az);float d=min(top-p.y,p.y-bot);return min(d,(mix(83.,61.5,smoothstep(1.808,1.842,p.y))-az)*.0016)+.0045*sin(p.x*410.+p.z*530.)*sin(p.y*370.+p.x*150.)+.0028*sin(p.x*1370.+p.y*910.+p.z*480.);}
float stacheD(vec3 p){float x=abs(p.x);float y=1.8235-.0135*smoothstep(.004,.031,x);return min(.0050-abs(p.y-y)-.0012*(1.-smoothstep(.0,.006,x)),.0335-x);}
float beardMask(vec3 p,float style){
 if(p.y<1.73||p.y>1.90||p.z<.02)return 0.;
 float bd=smoothstep(-.009,.007,beardD(p)), st=smoothstep(-.0012,.0035,stacheD(p));
 float front=(1.-smoothstep(24.,34.,degrees(atan(abs(p.x),p.z-.02))));
 if(style<1.5)return max(bd,st*.8)*.42;                                  // stubble
 if(style<2.5)return max(bd,st*.85)*.72;                                 // heavy stubble
 if(style<3.5)return st;                                                 // moustache
 if(style<4.5)return max(bd*(1.-smoothstep(1.780,1.790,p.y+ .8*(abs(p.x)-.04)*step(.04,abs(p.x)))),st*.5*0.); // chin strap
 if(style<5.5)return max(bd*front*(1.-smoothstep(1.800,1.815,p.y)),st*.9);    // goatee
 return max(bd,st);                                                      // short, full, long
}

float brow(vec3 p){
 float x=abs(p.x),t=(x-.0100)/.0455; if(p.z<.09||t<-.1||t>1.1)return 0.;
 float arch=uBrowS==1.?.0018:uBrowS==2.?.0078:.0048;
 float yc=uBrow.x+uBrowY*.0024+arch*sin(clamp(t,0.,1.)*2.05)-(uBrowS==2.?.0070:.0050)*t*t*t;
 float w=uBrow.y*(uBrowS==3.?1.45:uBrowS==4.?.62:1.)*mix(1.,.34,smoothstep(.42,1.02,t));
 float d=abs(p.y-yc)/w;
 float body=(1.-smoothstep(.35,1.35,d))*smoothstep(-.06,.12,t)*(1.-smoothstep(.82,1.08,t));
 // single hairs: noise stretched along the direction they grow (up at the nose, sweeping out to the tail)
 float ang=mix(1.25,-.15,smoothstep(0.,.45,t)); vec2 g=vec2(x,p.y-yc), a=vec2(cos(ang),sin(ang)), b=vec2(-a.y,a.x);
 float n=vn(vec3(dot(g,a)*260.,dot(g,b)*1900.,uSeed))*.65+vn(vec3(dot(g,a)*520.+9.,dot(g,b)*3100.,3.))*.35;
 return body*smoothstep(.28,.72,n+body*.22);
}

// density of hair on the scalp, and a height pattern for the short styles
vec2 scalp(vec3 p,float field){
 if(p.y<1.76)return vec2(0.);
 vec3 c=vec3(0.,1.888,.022), d=p-c; float el=degrees(asin(d.y/length(d))), az=degrees(abs(atan(d.x,d.z)));
 float edge=smoothstep(-3.,6.,field+5.*(vn(p*950.)-.5)+3.*(vn(p*240.)-.5));    // broken up hair by hair, not in blobs
 int s=int(uHair);
 float fade=mix(.22,1.,smoothstep(8.,44.,el+6.*step(100.,az)));
 float dens=1., h=0.;
 float grain=vn(p*vec3(1500.,1100.,1500.)), clump=vn(p*430.);
 if(s==0){dens=.10*grain; }
 else if(s==1){dens=.78*smoothstep(.2,.55,grain); h=grain*.3;}
 else if(s==2){float a=acos(clamp(dot(normalize(d),normalize(vec3(0.,.86,-.5))),-1.,1.));float w=sin(a*58.+vn(p*42.)*7.+vn(p*120.)*2.5);dens=.95+.05*w;h=w*.25+grain*.3; dens*=mix(.6,1.,smoothstep(.1,.5,grain));}
 else if(s==7||s==9||s==10){dens=fade*(s==10?mix(.45,1.,(1.-smoothstep(.040,.052,abs(p.x)))):1.);h=clump*.8;}
 else if(s==4){dens=fade; h=clump*.6;}
 else if(s==14){float g=abs(fract(p.x*62.)-.5)+abs(fract((p.y+p.z)*62.)-.5);dens=mix(.25,1.,smoothstep(.14,.26,g));h=clump;}
 else if(s==15){ // cornrows: the partings between the braids hair.js lays, one every pi/16 round the x axis
  float q=abs(fract(asin(clamp(d.x/length(d),-1.,1.))*5.093+.5)-.5);
  dens=1.-.72*smoothstep(.40,.47,q); h=clump*.8;}
 else {h=clump*.6;}
 if(s!=0&&s!=1&&s!=2&&s!=15) dens*=.9+.1*grain;
 return vec2(dens*edge,h*edge);
}

// metres of skin under one texel of this bake: set at the top of main(), where derivatives are defined
float texel;
// ink lines are finer than the bake can step over, so they are filtered, never picked. span = the metres that
// q's 0..1 covers on the body; worked out from that and not from q, whose atan has a seam
vec4 inkAt(float design,vec2 q,vec2 span){
 if(design<.5||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);
 vec2 d=texel/span;
 return vec4(min(1.,textureGrad(uInk,vec2((design-1.+q.x)/7.,q.y),vec2(d.x/7.,0.),vec2(0.,d.y)).r*1.3));
}
void main(){
 texel=max(length(dFdx(vP)),length(dFdy(vP)));
 vec3 p=vP, n=normalize(vN); float side=p.x>0.?1.:-1.; vec3 P=vec3(abs(p.x),p.y,p.z);
 float field=(vX.y*255.-127.)*.5; float region=vX.w*255.;
 vec3 mk=texture(uMasks,vO).rgb;
 vec3 tx=texture(uSkinTex,vO).rgb;
 vec3 rel=clamp(tx/uMean,.25,2.2);
 float onScalp=p.y>1.77?smoothstep(-12.,0.,field):0.;
 onScalp=max(onScalp,p.y>1.70?smoothstep(-40.,-22.,field)*(1.-smoothstep(.045,.08,p.z))*(1.-smoothstep(.0755,.0795,abs(p.x))):0.);
 rel=mix(rel,vec3(1.),onScalp);
 // the source skin paints its palms far paler than the arm, with a hard edge: past the wrist the tone is ours alone
 vec3 hx=normalize(uFinger[6]-uW); float toHand=dot(P-uW,hx);
 if(P.x>.40) rel=mix(rel,vec3(1.),smoothstep(-.085,-.035,toHand));
 float relL=dot(rel,vec3(.33,.5,.17));
 vec3 sk=uTone*mix(vec3(1.),rel,.72);
 float light=clamp(dot(uTone,vec3(.3,.55,.15))*2.2,0.,1.);
 bool head=p.y>1.72&&abs(p.x)<.13, hand=region>1.5;

 // a photographed face (tools/vr/athlete/face.py): skin as a ratio to the man's own mean, in the head's source UVs.
 // Where it covers, everything the painter would otherwise invent steps back.
 vec2 fq=(vO-uFaceRect.xy)/uFaceRect.zw;
 vec4 fa=texture(uFace,fq), fb=textureLod(uFace,fq,3.);
 float ph=head&&fq.x>0.&&fq.y>0.&&fq.x<1.&&fq.y<1.?fa.a*uPhoto:0.;
 if(uHair<.5) ph*=1.-smoothstep(-4.,3.,field);                  // a bald head must not keep the portrait's hair
 float own=1.-ph;
 // worn at another tone than it was photographed at (a skin slider), a face keeps less of his hues, its dark features
 // stand out more on lighter skin, and the lips are painted for the skin they are on
 vec3 ratio=2.*fa.rgb*fa.rgb, lw=vec3(.33,.5,.17);
 float rl=dot(ratio,lw), lift=log2(dot(uTone,lw)/max(dot(uFaceTone,lw),.001)), away=ph>0.?clamp(abs(lift)-.25,0.,1.):0.;
 // (a shine he was photographed with is unseen at home, but multiplied up on a lighter skin red clips first and it turns
 // into a grey-green patch: there it is pressed down, and green and blue held to red)
 ratio*=1.-max(rl-1.,0.)/max(rl,.001)*.85*min(away*2.,1.)*step(0.,lift);
 ratio=mix(ratio,min(ratio,vec3(ratio.r*1.05)),min(away*2.,1.)); rl=dot(ratio,lw);
 ratio=mix(ratio,vec3(rl),away*.6)*pow(max(rl,.02),exp2(sign(lift)*away*.5)-1.);
 sk=mix(sk,uTone*ratio,ph);
 float grain=dot(fa.rgb*fa.rgb-fb.rgb*fb.rgb,vec3(.33,.5,.17))*ph;

 // uneven tone: melanin patches, blood, fine mottle
 float m1=fbm(p*34.+uSeed), m2=fbm(p*19.+5.+uSeed), m3=vn(p*260.);
 sk*=1.+((m1-.5)*.24+(m3-.5)*.09)*(1.-.75*ph);
 sk=mix(sk,sk*vec3(1.10,.90,.86),smoothstep(.42,.72,m2)*(.35+.45*light)*own);
 vec3 blush=vec3(1.+.07*light+.04, 1.-.05*light-.03, 1.-.04*light-.02);
 float red=0.;
 if(head){
  red=max(ell(P,vec3(.044,1.852,.115),vec3(.032,.024,.045)),ell(P,vec3(0.,1.847,.165),vec3(.019,.017,.026)));
  red=max(red,ell(P,vec3(.083,1.868,.035),vec3(.018,.034,.03)));
  vec3 eye=p.x>0.?uEyeL:uEyeR;
  float under=ell(p,eye+vec3(-.002*side,-.0135,.012),vec3(.019,.0085,.02));
  sk*=mix(vec3(1.),vec3(.80,.74,.80),under*.55*own);
  float socket=ell(p,eye+vec3(0.,.004,.012),vec3(.022,.016,.02)); sk*=1.-.08*socket*own;
  // shine and ruddiness of the nose and forehead
  sk*=1.+.06*ell(p,vec3(0.,1.927,.135),vec3(.045,.026,.05))*own;
 }
 if(hand){ for(int i=0;i<15;i++){float d=length(P-uFinger[i]); red=max(red,(1.-smoothstep(.007,.016,d))*.8);} }
 sk=mix(sk,sk*blush,red*.75*(1.-.85*ph));

 float height=0., rough=head?.46:.52, cloth=0., sweat=0.;
 // pores and fine creases
 float poreScale=head?1.:.7;
 vec4 c1=cells(p*(head?880.:520.));
 float pore=(1.-smoothstep(.06,.34,c1.x));
 height-=pore*.075*poreScale*(1.-.5*ph); sk*=1.-pore*.07*poreScale*(1.-.8*ph);
 height+=(vn(p*1500.)-.5)*.045+(fbm(p*190.)-.5)*.16;
 if(!head){ float wr=abs(vn(p*vec3(240.,600.,240.))-.5); height-=(1.-smoothstep(.0,.07,wr))*.07; }
 // hand-ness fades in over the wrist from position alone, so the arm and the hand mesh agree where they meet
 float hw=P.x>.40?smoothstep(-.012,.045,toHand):0., palmW=0.;
 height+=(relL-1.)*.28*own+grain*2.2;

 if(head){
  float nose=ell(p,vec3(0.,1.858,.155),vec3(.024,.030,.03)), fore=ell(p,vec3(0.,1.925,.135),vec3(.055,.028,.05));
  rough-=.11*max(nose,fore*.8); rough+=.07*ell(P,vec3(.046,1.845,.11),vec3(.028,.022,.04));
  sweat=clamp(fore+nose+ell(p,vec3(0.,1.828,.155),vec3(.022,.006,.02)),0.,1.);
  // lines that age cuts in
  float age=uAge, z=step(.09,p.z);
  float fl=line(abs(fract((p.y+.0022*vn(p*140.)+.007*vn(p*34.))*118.)-.5)/118.,.0014)*ell(p,vec3(0.,1.931,.14),vec3(.05,.022,.06))*smoothstep(.38,.68,vn(p*vec3(55.,240.,55.)+uSeed));
  float naso=line(min(seg3(P,vec3(.019,1.846,.146),vec3(.030,1.830,.140)),seg3(P,vec3(.030,1.830,.140),vec3(.035,1.812,.130))),.0034);
  float crow=line(abs(fract((p.y-1.885+(P.x-.047)*.6*sin((p.y-1.885)*300.))*260.)-.5)/260.,.0006)*ell(P,vec3(.052,1.885,.112),vec3(.012,.012,.03));
  // and the fold under each eye, which reads from much further off than any line
  float bx=(P.x-.034)/.016;      // (squared by hand: pow of a negative number is undefined, and half the face is)
  float bag=line(abs(p.y-1.8725-.006*bx*bx),.0017)*ell(P,vec3(.034,1.874,.135),vec3(.024,.012,.035));
  height-=z*(fl*.34*age*age+naso*(.16+.75*age)+crow*(.05+.5*age)+bag*.4*age);
  sk*=1.-z*(fl*age*age*.09+naso*(.05+.20*age)+bag*.18*age);
  sk*=mix(vec3(1.),vec3(.90,.86,.88),z*age*ell(P,vec3(.033,1.873,.132),vec3(.022,.009,.035)));
 }

 // brows
 float br=brow(p)*(uBrowS>0.?1.:own); sk=mix(sk,uHairC*.55,clamp(br*.93,0.,1.)); height+=br*.35; rough=mix(rough,.62,br);
 // lashline
 if(head){ vec3 eye=p.x>0.?uEyeL:uEyeR; float lid=mk.b; sk*=mix(vec3(1.),vec3(.82,.72,.70),lid*.55*(1.-.7*ph)); rough=mix(rough,.38,lid); }
 // stubble and beard shadow
 if(uBeard>0.){
  float b=beardMask(p,uBeard);
  vec4 c2=cells(p*900.+3.);
  float dots=(1.-smoothstep(.12,.42,c2.x))*step(.22,c2.y);
  float full=step(2.5,uBeard);
  float den=clamp(b*(full>0.?(.45+.5*dots):(.30+1.1*dots)),0.,.95);
  // grey comes in the chin first: none before the early thirties, a good salting by forty
  vec3 whisker=mix(uBeardC*.6,vec3(.34,.32,.30),step(1.-.55*smoothstep(.45,1.,uAge),c2.w));
  sk=mix(sk,whisker+sk*.08,den); height+=b*dots*.30; rough=mix(rough,.62,b*.6);
 }
 // scalp
 vec2 sc=scalp(p,field-uHl*1.);
 if(sc.x>0.){ vec3 hc=uHairC*(.55+.9*vn(p*vec3(1300.,700.,1300.)))*(.75+.5*vn(p*240.));
  hc=mix(hc,vec3(.22,.21,.20),step(1.-.3*smoothstep(.55,1.,uAge),h31(floor(p*1500.)))*ell(P,vec3(.08,1.87,.03),vec3(.05,.07,.09)));
  sk=mix(sk,hc+sk*.04,clamp(sc.x,0.,.97)); rough=mix(rough,.86,sc.x); height+=sc.y*.9; sweat*=1.-sc.x; }

 // lips
 float lip=mk.r;
 if(lip>.02){
  float upper=step(1.8145,p.y-.006*smoothstep(.0,.03,P.x));
  // lips are the skin with less pigment over more blood, never a painted colour
  vec3 lc=sk*vec3(.96,.76,.78);
  lc=mix(lc,sk*vec3(.80,.63,.66),upper*.7);
  float ridge=vn(vec3(p.x*1500.+vn(p*300.)*2.,p.y*260.,p.z*300.));
  lc*=.88+.24*ridge;
  float a=smoothstep(.15,.75,lip);
  sk=mix(sk,lc,a*.92*max(own,away)); height=mix(height,(ridge-.5)*.5+.18*a+grain*2.2,a); rough=mix(rough,.43,a); sweat*=1.-a;
 }
 // nails
 float nail=mk.g;
 float cuticle=smoothstep(.04,.25,nail)*(1.-smoothstep(.25,.6,nail));
 if(nail>.05){ float a=smoothstep(.2,.65,nail); vec3 nc=mix(sk*1.18,sk*vec3(1.5,1.02,1.),.5);
  // the white edge past the quick and the pale half moon at the root, measured back from this finger's own tip
  float end=-1., lat=0., best=9.;
  for(int f=0;f<5;f++){ vec3 J=uFinger[f*3+2], d=normalize(J-uFinger[f*3+1]); float t=seg3(P,J,J+d*uTip[f]);
   if(t<best){ best=t; end=dot(P-J,d)-uTip[f]; lat=dot(P-J,normalize(cross(d,uPalm))); } }
  float free=smoothstep(-.0033,-.0022,end+lat*lat*22.), moon=(1.-smoothstep(-.0146,-.0128,end-lat*lat*55.));
  nc=mix(nc,vec3(dot(nc,vec3(.33,.5,.17)))*1.3+vec3(.015,.012,.01),free*.4); nc=mix(nc,nc*1.12+.015,moon*.45);
  sk=mix(sk,nc*(.95+.1*vn(p*vec3(2000.,300.,2000.))),a); height=mix(height,.55+.04*vn(p*900.)+.12*free,a); rough=mix(rough,.20,a); }
 // edge of the nail bed
 height-=cuticle*.65; sk*=1.-cuticle*.16;

 if(hand){
  // knuckle folds over each joint, creases under it
  // (their noise is the same at every joint, so it is read here: inside the loops D3D unrolls ninety copies of it)
  float wob=(vn(p*420.)-.5)*.0022, brk[5];
  for(int k=0;k<5;k++)brk[k]=smoothstep(.28,.55,vn(p*260.+float(k-2)*13.));
  for(int f=0;f<5;f++)for(int j=0;j<3;j++){
   int i=f*3+j; vec3 J=uFinger[i]; vec3 next=j<2?uFinger[i+1]:J+(J-uFinger[i-1]);
   vec3 dir=normalize(next-J); vec3 q=P-J; float along=dot(q,dir); float r=length(q-dir*along);
   if(r>.016||abs(along)>.011)continue;
   float back=smoothstep(-.1,.55,dot(vec3(n.x*side,n.y,n.z),uPalm));
   float lat=dot(q,normalize(cross(dir,uPalm)));
   // over a knuckle the folds are broken arcs, never rings round the finger
   float arc=along-(j>0?lat*lat*30.:0.);
   float c=0.; for(int k=-2;k<=2;k++)c+=line(abs(arc-float(k)*.0022-wob*(.5+float(k)*.2)),.00055)*(1.-abs(float(k))*.28)*brk[k+2];
   float palmC=line(abs(along-.0012-wob*.4),.0009)+.7*line(abs(along+.0022-wob*.4),.0006);
   float creases=j==0?palmC*(1.-back)+c*back*.25:mix(palmC,c,back);
   float falloff=1.-smoothstep(.009,.016,r);
   height-=creases*.62*falloff; sk*=1.-creases*falloff*(.07+.06*light);
   if(j>0){ sk*=1.-back*falloff*.10*(1.-smoothstep(.003,.009,abs(along))); height+=back*falloff*.35*(1.-smoothstep(.0,.008,abs(along))); }
  }
  // tendons over the back of the hand
  float back=smoothstep(.1,.7,dot(vec3(n.x*side,n.y,n.z),uPalm));
  for(int f=1;f<5;f++){ float d=seg3(P,uW+(uFinger[f*3]-uW)*.18,uFinger[f*3]); float t=1.-smoothstep(.0008,.0048,d); height+=back*t*.95; sk*=1.+back*t*.05; }
  float kn=0.; for(int f=1;f<5;f++)kn=max(kn,1.-smoothstep(.004,.012,length(P-uFinger[f*3])));
  height+=back*kn*.55;
 }
 if(hw>0.){
  float palm=1.-smoothstep(.1,.7,dot(vec3(n.x*side,n.y,n.z),uPalm)); palm*=smoothstep(.1,.6,dot(vec3(n.x*side,n.y,n.z),-uPalm)+.35);
  // the three creases every palm folds along, in hand units: u from wrist to knuckle, v toward the index
  float len=length(uFinger[6]-uW); vec3 vx=uFinger[3]-uFinger[12]; vx=normalize(vx-hx*dot(vx,hx));
  vec2 h=vec2(toHand,dot(P-uW,vx))/len+(vec2(vn(p*75.),vn(p*75.+7.))-.5)*.022;
  #define CREASE(a,b) seg3(vec3(h,0.),vec3(a,0.),vec3(b,0.))*len
  float heart=min(CREASE(vec2(.72,-.42),vec2(.78,-.14)),CREASE(vec2(.78,-.14),vec2(.93,.13)));
  float headL=min(CREASE(vec2(.76,.36),vec2(.64,.08)),CREASE(vec2(.64,.08),vec2(.52,-.26)));
  float life=min(CREASE(vec2(.77,.38),vec2(.55,.14)),min(CREASE(vec2(.55,.14),vec2(.32,.05)),CREASE(vec2(.32,.05),vec2(.08,.06))));
  float pl=max(line(min(heart,headL),.0022),line(life,.0025));
  pl+=line(abs(fract(h.x*9.+vn(p*60.)*1.6)-.5)/9.*len,.0005)*.3*(1.-smoothstep(.2,.55,abs(h.x-.45)));
  height-=palm*pl*.5*hw; sk*=1.-palm*pl*.08*hw;
  palmW=palm*hw;
  // palms carry far less pigment than the arm, the more so the darker the skin
  sk=mix(sk,sk*vec3(1.+.80*(1.-light),1.+.62*(1.-light),1.+.55*(1.-light)),palmW*(.85+.3*vn(p*60.+uSeed)));
  // what keeps a hand from looking like wax: uneven blood under the skin, redder knuckles, a weathered back crazed
  // with fine lines and pores with veins standing in it, and that back drier than the palm
  float bk=smoothstep(-.1,.55,dot(vec3(n.x*side,n.y,n.z),uPalm));
  float mot=fbm(p*95.+uSeed*3.), fine=fbm(p*260.+11.);
  sk*=1.+hw*((mot-.5)*.26+(fine-.5)*.14);
  sk=mix(sk,sk*vec3(1.10,.87,.85),hw*smoothstep(.50,.72,fbm(p*60.+uSeed+3.))*(.30+.45*light));
  sk*=mix(vec3(1.),vec3(.93,.89,.86),hw*bk);
  float flush=0.;
  for(int f=1;f<5;f++) flush=max(flush,max((1.-smoothstep(.004,.015,length(P-uFinger[f*3])))*bk,(1.-smoothstep(.004,.013,length(P-uFinger[f*3+1])))*(.5+.5*bk)));
  sk=mix(sk,sk*vec3(1.05,.78,.76),flush*(.35+.3*light));
  // finger pads: pinker than the palm, with the fine ridges that catch the light
  float pad=0.;
  for(int f=0;f<5;f++){ vec3 J=uFinger[f*3+2]; pad=max(pad,1.-smoothstep(.006,.022,length(P-J-normalize(J-uFinger[f*3+1])*uTip[f]*.6))); }
  pad*=(1.-bk)*hw;
  sk=mix(sk,sk*vec3(1.05,.82,.80),pad*(.25+.35*light));
  height-=pad*(1.-smoothstep(.0,.12,abs(vn(p*vec3(900.,300.,900.))-.5)))*.12;
  float net=max((1.-smoothstep(.0,.06,abs(vn(p*520.+3.)-.5))),(1.-smoothstep(.0,.05,abs(vn(p*vec3(700.,380.,700.))-.5)))), pit=(1.-smoothstep(.08,.42,c1.x));
  height-=hw*bk*(net*.17+pit*.14); sk*=1.-hw*bk*(net*.07+pit*.08+smoothstep(.70,.84,vn(p*640.+uSeed))*.13);
  vec2 hv=h+(vec2(vn(p*55.),vn(p*55.+9.))-.5)*.07;
  #define VEIN(a,b) seg3(vec3(hv,0.),vec3(a,0.),vec3(b,0.))*len
  float vd=min(min(VEIN(vec2(.90,-.04),vec2(.56,.04)),VEIN(vec2(.56,.04),vec2(.22,.10))),min(VEIN(vec2(.86,-.30),vec2(.56,-.14)),VEIN(vec2(.56,-.14),vec2(.22,.10))));
  vd=min(vd,min(VEIN(vec2(.22,.10),vec2(-.25,.04)),min(VEIN(vec2(.70,.26),vec2(.40,.24)),VEIN(vec2(.40,.24),vec2(.02,.32)))));
  float vein=(1.-smoothstep(.0005,.0032,vd))*bk*hw*(1.-smoothstep(.80,.98,h.x));
  height+=vein*.60; sk=mix(sk,sk*vec3(.85,.93,.98),vein*(.30+.45*light));
  rough=mix(rough,mix(.46,.63,bk)+(mot-.5)*.16,hw);
 }
 // veins on forearms and the backs of hands: they run with the arm, so the noise is drawn out along it
 if(!head&&P.x>.40){ vec3 ax=normalize(uW-uE); float al=dot(P-uE,ax); vec3 o=P-uE-ax*al;
  float v=1.-smoothstep(.0,.05,abs(vn(vec3(al*16.,o.y*85.+vn(p*40.)*1.3,o.z*85.))-.5)); float w=smoothstep(.48,.68,vn(p*11.+4.));
  float back=smoothstep(.0,.7,n.y+n.z*.4); v*=w*back; height+=v*.14; sk=mix(sk,sk*vec3(.92,.98,1.02),v*(.25+.35*light)); }

 // freckles and moles
 if(uFreckles>0.){ vec4 f=cells(p*190.+uSeed);
  float area=head?ell(p,vec3(0.,1.862,.14),vec3(.075,.04,.07))+.25:smoothstep(.14,.24,P.x)*smoothstep(1.45,1.6,p.y)+.1;
  float a=(1.-smoothstep(.18,.36,f.x))*step(1.-uFreckles*.62*area,f.y)*(1.-palmW); sk=mix(sk,sk*vec3(.62,.46,.34),a*(.35+.45*f.z)); }
 if(uMoles>0.){ vec4 f=cells(p*31.+uSeed*1.7);
  float a=(1.-smoothstep(.030,.070+.05*f.z,f.x))*step(1.-uMoles*.20,f.y)*(1.-lip)*(1.-nail)*(1.-palmW);
  sk=mix(sk,sk*vec3(.36,.24,.18),a*.9); height+=a*.45*step(.5,f.w); }
 if(uScar>0){
  vec3 a,b; if(uScar==1){a=vec3(.029,1.895,.146);b=vec3(.040,1.914,.139);} else if(uScar==2){a=vec3(.040,1.853,.127);b=vec3(.058,1.836,.108);} else if(uScar==3){a=vec3(-.013,1.778,.133);b=vec3(.009,1.772,.134);} else {a=vec3(.009,1.827,.157);b=vec3(.015,1.806,.153);}
  float wob=(vn(p*600.)-.5)*.0012; float d=seg3(p+wob,a,b); float s=1.-smoothstep(.0004,.0017,d);
  sk=mix(sk,sk*vec3(1.30,1.04,1.02),s*.85); height+=s*.4; rough=mix(rough,.34,s); }

 // ---- arms: ink, sleeve, wristband
 vec3 u=normalize(uE-uS), f=normalize(uW-uE); float lu=length(uE-uS), lf=length(uW-uE);
 // the inner side of the upper arm is inside x = .215: it is arm all the same, or the sleeve stops short there
 float su=dot(P-uS,u), sf=dot(P-uE,f), sleeve=0.;
 bool arm=(P.x>.215||(su>.06&&su<lu&&length(P-uS-u*su)<.062))&&P.y>.95&&!head;
 if(arm){
  float along=(su<lu&&sf<.02)?su:lu+max(sf,0.);
  bool up=along<lu; vec3 o=up?P-uS-u*su:P-uE-f*sf;
  float ang=atan(o.y*.7+o.x*.7,o.z)/6.2832+.5;
  float dA=side>0.?uInkA.x:uInkA.y, dF=side>0.?uInkA.z:uInkA.w;
  float ink=inkAt(dA,vec2(ang,1.-(along-.085)/(lu-.09)),vec2(.34,lu-.09)).x+inkAt(dF,vec2(ang,1.-(along-lu-.015)/(lf-.075)),vec2(.25,lf-.075)).x;
  if(ink>0.){ sk=mix(sk,sk*vec3(.20,.27,.34)+vec3(.004,.008,.011),clamp(ink,0.,1.)*.74); rough-=.02*ink; }
  float sl=onSide(uSides.x,side)*smoothstep(.087,.090,along)*(1.-smoothstep(lu+lf-.021,lu+lf-.018,along));
  float wb=onSide(uSides.y,side)*smoothstep(lu+lf-.116,lu+lf-.113,along)*(1.-smoothstep(lu+lf-.049,lu+lf-.046,along));   // just inside hair.js's towelling band
  float knit=.5+.5*sin(along*2600.)*sin(ang*420.);
  if(sl>0.){ float hem=(1.-smoothstep(.004,.010,abs(along-.096)))+(1.-smoothstep(.004,.010,abs(along-(lu+lf-.027))));
   // compression knit: never blacker than charcoal, or it has no form; one seam down its length, creases at the elbow
   float bunch=(1.-smoothstep(.010,.085,abs(along-lu)))*sin((along-lu)*430.+sin(ang*12.566)*1.7+vn(p*38.)*3.)+.4*sin(along*150.+vn(p*21.)*7.)*vn(p*27.+9.);
   float seam=1.-smoothstep(.0012,.0042,abs(fract(ang)-.31)*.26);
   vec3 knitC=max(uSleeveC,vec3(.040,.043,.050))*(.84+.22*knit+.12*vn(p*300.)-.14*hem+.20*bunch+.30*seam);
   sk=mix(sk,knitC,sl); height=mix(height,knit*.35+hem*.8+.45+bunch*.55+seam*.5,sl); cloth=max(cloth,sl); sleeve=sl; }
  sk*=1.-.45*onSide(uSides.x,side)*step(lu,along)*(1.-smoothstep(lu+lf-.0145,lu+lf-.002,along))*(1.-sl);   // the shade under the sleeve's hem, at the wrist only
  if(wb>0.){ float terry=vn(p*1100.)*.65+vn(p*2300.)*.35; sk=mix(sk,uWbC*(.72+.5*terry),wb); height=mix(height,terry*1.4+.4,wb); cloth=max(cloth,wb); }
  // fine hair on the outer forearm, lying toward the wrist
  float fur=smoothstep(.70,.88,vn(vec3(along*190.+vn(p*70.)*4.,ang*230.,uSeed)))*smoothstep(lu*.8,lu*1.15,along)*smoothstep(-.3,.6,n.y+n.z*.5)*(1.-sl)*(1.-wb)*(1.-hw);
  sk=mix(sk,uHairC*.6+sk*.15,fur*(.16+.14*light)); height+=fur*.22;
  sweat=max(sweat,(1.-smoothstep(.0,.34,along)));
 }
 // ---- legs: ink, leg sleeve, knee pad, socks
 if(p.y<1.0&&P.x<.42){
  if(p.y<.56&&p.y>.12){ vec3 d=uAnkle-uKnee; float t=dot(P-uKnee,d)/dot(d,d); vec3 o=P-uKnee-d*t; float ang=atan(o.x,-o.z)/6.2832+.5;
   float ink=inkAt(side>0.?uInkB.z:uInkB.w,vec2(ang,1.-(t-.10)/.5),vec2(.36,.25)).x; if(ink>0.)sk=mix(sk,sk*vec3(.20,.27,.34),ink*.74); }
  float knit=.5+.5*sin(p.y*2100.)*sin(atan(p.x-side*uKnee.x,p.z)*190.);
  float lg=onSide(uSides.z,side)*smoothstep(.13,.133,p.y)*(1.-smoothstep(.716,.72,p.y));
  if(lg>0.){ sk=mix(sk,uLegC*(.86+.2*knit),lg); height=mix(height,knit*.35+.3,lg); cloth=max(cloth,lg); }
  float kn=onSide(uSides.w,side)*smoothstep(.492,.496,p.y)*(1.-smoothstep(.686,.690,p.y));
  if(kn>0.){ float hex=smoothstep(.18,.32,abs(fract(p.y*62.)-.5)+abs(fract(atan(p.x-side*uKnee.x,p.z)*5.5)-.5))*smoothstep(-.01,.03,p.z-.02);
   sk=mix(sk,uLegC*(.8+.2*knit)*(1.-.25*hex),kn); height=mix(height,.5+hex*.9,kn); cloth=max(cloth,kn); }
  // (the edges are as soft as a texel is tall, or a line that is nearly level in the map comes out scalloped)
  float fw=max(fwidth(p.y),.0015), so=(1.-smoothstep(uSockH-fw,uSockH+fw,p.y));
  if(so>0.){ float rib=.5+.5*sin(atan(p.x-side*uKnee.x*1.3,p.z)*120.); float band=(1.-smoothstep(-fw,fw,abs(p.y-uSockH+.022)-.006));
   vec3 col=mix(uSockC,uWbC,band); float cuff=smoothstep(.0,.004,p.y-(uSockH-.035));
   sk=mix(sk,col*(.85+.12*rib*cuff+.12*vn(p*700.)),so); height=mix(height,.4+rib*.5*cuff+vn(p*900.)*.25,so); cloth=max(cloth,so); }
 }
 if(p.y>1.55&&p.y<1.82&&P.x<.12&&uInkB.y>.5){ float ang=atan(p.x,p.z-.02); float ink=inkAt(uInkB.y,vec2((ang-.55)/1.7,(p.y-1.725)/.075)*vec2(1.,.3)+vec2(0.,.35),vec2(.11,.25)).x; sk=mix(sk,sk*vec3(.20,.27,.34),ink*.74); }
 if(uInkB.x>.5&&p.z>.06&&P.x<.19){ float ink=inkAt(uInkB.x,vec2((p.x+.17)/.34,.375+.25*(p.y-1.47)/.17),vec2(.34,.68)).x*step(1.47,p.y)*step(p.y,1.64); sk=mix(sk,sk*vec3(.20,.27,.34),ink*.74); }
 sweat=max(sweat,.6*smoothstep(1.45,1.70,p.y)*(1.-cloth));
 // an official: the kit's jersey is a tank top and its shorts stop at the knee, so the rest of the grey shirt (short
 // sleeves, black collar) and the long black trousers are painted on the skin under them
 if(uRef>.5&&!head){
  float su2=dot(P-uS,u), off=length(P-uS-u*su2), top=mix(1.722,1.668,smoothstep(-.02,.085,p.z)), nr=length(vec2(p.x,(p.z-.015)*.9));
  bool past=P.x>.36||(su2>.55*lu&&off<.09&&P.x>.19);      // the arm, beyond the sleeve
  float shirt=past?0.:step(1.08,p.y)*(1.-smoothstep(top-.002,top+.002,p.y)*step(nr,.098));
  if(shirt>0.){ float collar=smoothstep(top-.017,top-.014,p.y)*step(nr,.108), q=abs(p.x)-.006;
   float point=step(0.,q)*(1.-step(.030,q))*step(top-.040+q*.75,p.y)*step(.02,p.z)*step(nr,.108);
   float cord=(1.-smoothstep(.0022,.0036,abs(abs(p.x)-.062*(p.y-1.43)/.27)))*step(1.43,p.y)*step(.02,p.z);
   float hem=(1.-smoothstep(.004,.008,abs(su2-.53*lu)))*step(.19,P.x)*(1.-step(.09,off));
   vec3 col=vec3(.24,.252,.274)*(.9+.2*vn(p*700.))*(.86+.28*vn(p*vec3(38.,26.,38.)));
   col=mix(col*(1.-.45*hem),vec3(.009,.010,.012),max(max(collar,point),cord));
   sk=mix(sk,col,shirt); height=mix(height,.5+vn(p*900.)*.2+hem*.5+collar*.5,shirt); cloth=max(cloth,shirt); }
  if(p.y<1.12&&P.x<.30){
   float axis=p.y>.58?mix(.159,.118,(p.y-.58)/.53):mix(.223,.159,clamp((p.y-.08)/.50,0.,1.));
   float crease=(1.-smoothstep(.0015,.006,abs(P.x-axis)))*step(.01,p.z);
   sk=vec3(.013,.0143,.017)*(.75+.5*vn(p*vec3(55.,19.,55.)))*(1.+1.1*crease); height=.5+vn(p*900.)*.15+crease*.6; cloth=1.; }
 }
 if(cloth>0.){ rough=mix(rough,.90,cloth); sweat*=1.-cloth; }
 rough=mix(rough,.60,sleeve);      // the knit keeps a soft sheen, which is what shows its shape

 o0=vec4(sk,clamp(rough,.05,1.));
 o1=vec4(clamp(.5+height*.25,0.,1.),cloth,clamp(sweat,0.,1.),1.);
}`;

const DILATE = `
precision highp float;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
uniform sampler2D uA, uB; uniform float uStep;
void main(){
 ivec2 q=ivec2(gl_FragCoord.xy); vec4 a=texelFetch(uA,q,0), b=texelFetch(uB,q,0);
 if(b.a<.5){ ivec2 s=textureSize(uA,0); int r=int(uStep);
  for(int k=0;k<8&&b.a<.5;k++){ ivec2 o=ivec2(k==0||k==4||k==5?1:k==1||k==6||k==7?-1:0, k==2||k==4||k==6?1:k==3||k==5||k==7?-1:0)*r;
   ivec2 t=clamp(q+o,ivec2(0),s-1); vec4 bb=texelFetch(uB,t,0); if(bb.a>.5){a=texelFetch(uA,t,0);b=bb;} } }
 o0=a;o1=b;
}`;
const QVERT = `void main(){gl_Position=vec4(position.xy,0.,1.);}`;

// where the brows sit: photographed ones are where the fitting put them
export const browBase = (pack, v) => v.photo ? pack.faces.brow : [1.9012 + ((v.seed % 13) - 6) * .00018, .0043 + (v.seed % 7) * .00022];
const MEAN = { dark: [.0987, .0385, .0182], light: [.778, .438, .277], tan: [.645, .415, .284] };
const HAIR_ID = { bald: 0, buzz: 1, waves: 2, short: 3, crop: 4, sidepart: 5, slick: 6, curlfade: 7, afro: 8, hightop: 9, frohawk: 10, twists: 11, dreads: 12, braids: 14, cornrows: 15, bun: 16 };
export const BEARD_ID = { none: 0, stubble: 1, shadow: 2, mustache: 3, chinstrap: 4, goatee: 5, short: 6, full: 7, long: 8 };

let shared = null;
function rig() {
  if (shared) return shared;
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const ink = new THREE.CanvasTexture(inkAtlas()); ink.colorSpace = THREE.NoColorSpace; ink.anisotropy = 8;
  const dil = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QVERT, fragmentShader: DILATE, depthTest: false, depthWrite: false, uniforms: { uA: { value: null }, uB: { value: null }, uStep: { value: 1 } } });
  const paint = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: {
    uSkinTex: { value: null }, uMasks: { value: null }, uInk: { value: ink }, uFace: { value: null }, uFaceRect: v4(), uPhoto: f(),
    uFaceTone: v3(), uMean: v3(), uTone: v3(), uHairC: v3(), uBeardC: v3(), uEyeL: v3(), uEyeR: v3(), uSleeveC: v3(), uWbC: v3(), uSockC: v3(), uLegC: v3(),
    uSeed: f(), uFreckles: f(), uMoles: f(), uAge: f(), uSockH: f(), uBrowS: f(), uBrowY: f(), uHair: f(), uHl: f(), uBeard: f(), uRef: f(), uScar: { value: 0 },
    uSides: v4(), uBrow: { value: new THREE.Vector2() }, uInkA: v4(), uInkB: v4(),
    uS: v3(), uE: v3(), uW: v3(), uKnee: v3(), uAnkle: v3(), uPalm: v3(), uFinger: { value: Array.from({ length: 15 }, () => new THREE.Vector3()) }, uTip: { value: [0, 0, 0, 0, 0] } } });
  return shared = { scene, cam, tri, dil, paint };
}
const f = () => ({ value: 0 }), v3 = () => ({ value: new THREE.Vector3() }), v4 = () => ({ value: new THREE.Vector4() });

function target(size) {
  const t = new THREE.WebGLRenderTarget(size, size, { count: 2, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  t.textures[0].colorSpace = THREE.SRGBColorSpace;
  t.textures[1].colorSpace = THREE.NoColorSpace;
  for (const x of t.textures) { x.anisotropy = 4; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; }
  return t;
}

// The paint shader takes seconds to compile the first time. This pays all of it before anyone is built: call it at boot.
// A program is keyed on what it draws into and on the mesh it draws (normals or none), and without background compiling
// `compileAsync` returns at once. So the warm-up mesh is laid out like a skin, and one real pixel is drawn and read back.
export function warmBake(renderer) {
  const R = rig(), rt = target(4), out = target(4), skin = new THREE.BufferGeometry(), uv = new Uint16Array([0, 0, 65535, 0, 0, 65535]);
  const put = (name, a, size, norm) => skin.setAttribute(name, new THREE.BufferAttribute(a, size, norm));
  put('position', new Float32Array(9), 3); put('normal', new Float32Array(9), 3); put('bpos', new Float32Array(9), 3);
  put('uv', uv, 2, true); put('ouv', uv, 2, true); put('aux', new Uint8Array(12), 4, true);
  const meshes = [new THREE.Mesh(skin, R.paint), new THREE.Mesh(R.tri, R.dil)];
  for (const m of meshes) m.frustumCulled = false;
  const aside = work => {
    const was = renderer.getRenderTarget(), xr = renderer.xr.enabled; renderer.xr.enabled = false;
    const result = work(); renderer.setRenderTarget(was); renderer.xr.enabled = xr;
    return result;
  };
  const draw = (mesh, into) => { R.scene.add(mesh); renderer.setRenderTarget(into); renderer.render(R.scene, R.cam); R.scene.remove(mesh); };
  const ready = aside(() => {
    R.scene.add(...meshes); renderer.setRenderTarget(rt);
    const compiled = renderer.compileAsync(R.scene, R.cam);
    R.scene.remove(...meshes);
    return compiled;
  });
  return ready.then(() => {
    aside(() => {
      draw(meshes[0], rt);
      R.dil.uniforms.uA.value = rt.textures[0]; R.dil.uniforms.uB.value = rt.textures[1];
      draw(meshes[1], out);
      renderer.readRenderTargetPixels(out, 0, 0, 1, 1, new Uint8Array(4));
    });
    rt.dispose(); out.dispose(); skin.dispose();
  });
}

// geo: a skin or hands geometry with the player's morphs; v: variety.resolve(); eyes: morphed eye centres
export function bakeSkin(renderer, pack, geo, v, eyes, size, into) {
  const R = rig(), U = R.paint.uniforms, col = (u, hex) => { const c = new THREE.Color(hex); u.value.set(c.r, c.g, c.b); };
  const bone = n => pack.bones.find(b => b.n === n).h;
  U.uSkinTex.value = pack.T['skin_' + v.tex]; U.uMasks.value = pack.masks; U.uMean.value.set(...MEAN[v.tex]);
  U.uTone.value.set(v.skin.r, v.skin.g, v.skin.b);
  col(U.uHairC, v.hairC); col(U.uBeardC, v.beardC); col(U.uSleeveC, v.slC); col(U.uWbC, v.wbC); col(U.uSockC, v.sockC); col(U.uLegC, v.legC);
  U.uEyeL.value.set(...eyes[0]); U.uEyeR.value.set(...eyes[1]);
  U.uSeed.value = (v.seed % 977) * .137; U.uFreckles.value = v.freckles; U.uMoles.value = v.moles; U.uAge.value = THREE.MathUtils.clamp((v.age - 22) / 18, 0, 1);
  U.uSockH.value = v.sock; U.uRef.value = v.official ? 1 : 0; U.uBrowS.value = v.browS; U.uBrowY.value = v.browY; U.uHair.value = HAIR_ID[v.hair] ?? 3; U.uHl.value = v.hair === 'bald' ? 0 : v.hl; U.uBeard.value = BEARD_ID[v.beard] ?? 0;
  U.uScar.value = v.scar; U.uSides.value.set(v.sl, v.wb, v.lg, v.kn); U.uBrow.value.set(...browBase(pack, v));
  const face = v.photo && pack.faces.maps[v.photo];
  U.uFace.value = face || pack.masks; U.uFaceRect.value.set(...pack.faces.rect); U.uPhoto.value = face ? 1 : 0;
  U.uFaceTone.value.set(...(face ? new THREE.Color(SKIN[FACES[v.photo][2]]).toArray() : [1, 1, 1]));
  U.uInkA.value.set(v.ink.armL, v.ink.armR, v.ink.foreL, v.ink.foreR); U.uInkB.value.set(v.ink.chest, v.ink.neck, v.ink.calfL, v.ink.calfR);
  U.uS.value.set(...bone('upperarm_l')); U.uE.value.set(...bone('lowerarm_l')); U.uW.value.set(...bone('hand_l'));
  U.uKnee.value.set(...bone('calf_l')); U.uAnkle.value.set(...bone('foot_l')); { // the thumb rests on the palm side of the plane through wrist and knuckles
    const w = new THREE.Vector3(...bone('hand_l')), at = n => new THREE.Vector3(...bone(n)).sub(w);
    const n = at('index_01_l').cross(at('pinky_01_l')).normalize();
    U.uPalm.value.copy(n).multiplyScalar(n.dot(at('thumb_03_l')) > 0 ? -1 : 1);
  }
  ['thumb', 'index', 'middle', 'ring', 'pinky'].forEach((n, i) => [1, 2, 3].forEach(k => U.uFinger.value[i * 3 + k - 1].set(...bone(`${n}_0${k}_l`))));
  const P = geo.attributes.bpos.array;
  for (let f = 0; f < 5; f++) {       // the fingertip: the farthest skin along the last bone, within a finger's radius of it
    const J = U.uFinger.value[f * 3 + 2], d = J.clone().sub(U.uFinger.value[f * 3 + 1]).normalize(); let tip = .012;
    for (let i = 0; i < P.length; i += 3) { const x = P[i] - J.x, y = P[i + 1] - J.y, z = P[i + 2] - J.z, a = x * d.x + y * d.y + z * d.z; if (a > tip && a < .045 && x * x + y * y + z * z - a * a < .0001) tip = a; }
    U.uTip.value[f] = tip;
  }

  const was = renderer.getRenderTarget(), xr = renderer.xr.enabled, clear = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(), tm = renderer.shadowMap.needsUpdate;
  renderer.xr.enabled = false; renderer.shadowMap.needsUpdate = false;
  renderer.setClearColor(0, 0);
  const out = into ?? target(size), tmp = target(size);
  const mesh = new THREE.Mesh(geo, R.paint); mesh.frustumCulled = false; R.scene.add(mesh);
  renderer.setRenderTarget(tmp); renderer.clear(); renderer.render(R.scene, R.cam);
  R.scene.remove(mesh);
  // bleed the colour past the island edges so mipmaps never show the background
  const quad = new THREE.Mesh(R.tri, R.dil); quad.frustumCulled = false; R.scene.add(quad);
  let from = tmp;
  const other = target(size);
  for (const [i, step] of [1, 2, 3, 5].entries()) {
    const to = i === 3 ? out : from === tmp ? other : tmp;
    R.dil.uniforms.uA.value = from.textures[0]; R.dil.uniforms.uB.value = from.textures[1]; R.dil.uniforms.uStep.value = step;
    renderer.setRenderTarget(to); renderer.render(R.scene, R.cam);
    from = to;
  }
  R.scene.remove(quad);
  tmp.dispose(); other.dispose();
  face?.dispose();                    // fourteen face maps would sit on the GPU for nothing: the next bake uploads its own
  renderer.setRenderTarget(was); renderer.xr.enabled = xr; renderer.setClearColor(clear, alpha); renderer.shadowMap.needsUpdate = tm;
  return out;
}
export { HAIR_ID };
