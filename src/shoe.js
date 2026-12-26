// Sneaker material, painted from the shoe's own coordinates so every edge stays sharp at any zoom.
// parts (uv.y*8): 0 upper, 1 midsole, 2 outsole, 3 laces, 4 pull tab, 5 lining
export const SHOE_P=`varying vec2 vS;uniform vec4 uA,uB,uM,uO,uT,uL;uniform float uK;float gR,gH,gHs;
float ed(float d){float w=fwidth(d)*.75+1e-6;return smoothstep(-w,w,d);}
float fine(float f){return clamp(1.3-f*1.6,0.,1.);} // fades detail that is smaller than a pixel
vec3 bump(vec3 n,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
float knit(vec2 p){vec2 q=p*vec2(560.,430.);q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q)-.5;return 1.-smoothstep(.10,.46,length(f*vec2(1.,.8)+vec2(0.,abs(f.x)*.5)));}
vec3 shoe(){float pv=vS.y*8.;int part=int(floor(pv));float h=clamp((fract(pv)-.02)/.96,0.,1.),e=vS.x,cl=min(e,1.-e)*52.;vec3 q=vec3(abs(vB.x)-.22545,vB.y+.022,vB.z+.0078);vec3 c;gR=.7;gH=0.;gHs=1.;
 float px=max(length(dFdx(q)),length(dFdy(q)));vec3 an=abs(normalize(vBN));vec2 sp=an.y>max(an.x,an.z)?q.xz:an.x>an.z?q.zy:q.xy;
 if(part==0){float kn=knit(sp)*fine(px*430.);c=uA.rgb*(.86+.20*kn);gH=kn*.00022;gR=.82;
  float side=q.x>-.004?1.:0.;
  if(uK<.5){vec2 g=q.zy*190.;g.x+=.5*step(1.,mod(g.y,2.));float r=.58*(1.-smoothstep(.0,.150,q.z))*(1.-smoothstep(.05,.150,q.y));float d=r-length(fract(g)-.5);c=mix(c,uB.rgb,ed(d)*step(.03,r));} // halftone fade
  else if(uK<1.5){float t=abs(fract(q.y/.030)-.5)*2.;float d=.070+.020*t-q.z;c=mix(c,uB.rgb*(.88+.16*kn),ed(d));float l=.0022-abs(d+.0075);c=mix(c,uB.rgb,ed(l));} // cut line
  else if(uK<2.5){float n=vn(q*vec3(210.))*.6+vn(q*vec3(470.)+7.)*.4;c=mix(c,uB.rgb,ed(n-.69)*step(q.z,.20));} // paint flecks
  else if(uK<3.5){float n=vn(q*vec3(16.,22.,14.)+3.)*7.;float d=.10-abs(fract(n)-.5);c=mix(c,uB.rgb,ed(d)*.85);} // contour lines
  else c=mix(c,uB.rgb*(.86+.2*kn),smoothstep(.07,.235,q.z+(h21(floor(sp*560.))-.5)*.05)); // dip fade
  float w=.0118+.022*smoothstep(.14,.262,q.z)-.004*exp(-pow((q.z-.12)/.05,2.)),yb=.0235+.030*smoothstep(.205,.29,q.z);float gd=yb+w-q.y+.006*(1.-smoothstep(-.06,.0,q.z));float g=ed(gd); // rubberised rand
  vec3 rc=mix(uA.rgb,uB.rgb,uK<1.5||uK>3.5?.0:.88)*.90;c=mix(c,rc,g);gR=mix(gR,.46,g);gH=mix(gH,.0006,g);
  float hc=min((-.004-.62*(q.y-.040))-q.z,(.124+.12*(q.z+.06))-q.y),hg=ed(hc)*(1.-g);vec3 hcC=mix(uB.rgb,uA.rgb,uK>.5&&uK<1.5?.75:0.);c=mix(c,hcC*.96,hg);gR=mix(gR,.34,hg);gH=mix(gH,.0008+.00028*sin(q.y*1500.)*fine(px*500.)*step(.004,hc),hg); // moulded heel
  float th=ed(7.55-cl)*ed(h-.655);float ey=ed(10.3-cl)*ed(h-(.615+.012*cl*.1))*(1.-th);vec3 ec=mix(uA.rgb,uB.rgb,.0)*.72+.02;c=mix(c,ec,ey*ed(.955-h));gR=mix(gR,.55,ey);gH=mix(gH,.0007,ey);
  float st=max(.12-abs(cl-9.75),-1.)*ey;c=mix(c,uL.rgb*.8,step(0.,.12-abs(cl-9.75))*ey*step(.35,fract(h*95.))*fine(px*300.)*.7);
  if(ey>.5){for(int i=0;i<6;i++){float y=.695+.041*float(i);float r=length(vec2((cl-8.75)/.58,(h-y)/.0125));c=mix(c,vec3(.015),ed(1.-r));c=mix(c,uL.rgb*.55,ed(1.55-r)*ed(r-1.));}}
  if(th>.0){float m=.5+.5*sin(q.x*2600.)*sin((q.y+q.z)*2100.);vec3 tc=uT.rgb*(.84+.22*m*fine(px*900.));float lb=ed(4.1-cl)*ed(h-.945)*ed(.992-h);tc=mix(tc,uB.rgb,lb);float v=abs(q.x+.0002);float fl=ed(.0040-v*1.1-abs(h-.970)*.20)*lb;tc=mix(tc,uA.rgb,fl);c=mix(c,tc,th);gR=mix(gR,.86,th);gH=mix(gH,.00015*m,th);}
  float co=ed(h-.865)*(1.-th)*(1.-ed(10.-cl)*0.);c=mix(c,mix(uT.rgb,uA.rgb*.8,.25)*(.88+.14*kn),co*(1.-hg));gR=mix(gR,.88,co);float cs=.0045-abs(h-.857);c=mix(c,c*.45,ed(cs)*(1.-th)*step(10.3,cl)*.8);
 }else if(part==1){float fo=vn(q*vec3(900.))*fine(px*600.);c=uM.rgb*(.95+.07*fo);gR=.62;gH=.00010*fo;float inn=q.x<-.004?1.:0.;
  float gl=.030-abs(h-.440);c=mix(c,uB.rgb,ed(gl)*smoothstep(-.03,.02,q.z)*(1.-smoothstep(.17,.215,q.z)));
  float wz=.032-abs(q.z+.026),wd=min(wz,(.17-abs(h-.66))*.09);float wn=ed(wd);float rb=.5+.5*sin(q.z*1250.);c=mix(c,uB.rgb*(.72+.40*rb),wn);gR=mix(gR,.22,wn);gH=mix(gH,-.0011+.0007*rb,wn);float wo=ed(.0014-abs(wd));c=mix(c,uM.rgb*.55,wo*.6); // heel cushion window
  float fz=.036-abs(q.z-.158),fd=min(fz,(.115-abs(h-.68))*.09)*(1.-inn)-inn;float fn=ed(fd);c=mix(c,mix(uM.rgb,uB.rgb,.72)*(.8+.25*rb),fn);gR=mix(gR,.3,fn);gH=mix(gH,-.0008+.0005*rb,fn);
  float tp=.205+.62*smoothstep(.222,.262,q.z)+.16*(1.-smoothstep(-.074,-.050,q.z));float ot=ed(tp-h);c=mix(c,uO.rgb*.92,ot);gR=mix(gR,.58,ot);gH=mix(gH,.0008+.0004*step(.5,fract(q.z*170.))*fine(px*170.),ot);
  c*=mix(.80,1.,smoothstep(.0,.30,h));
 }else if(part==2){vec2 r=q.xz;float bd=min(min(vS.x,1.-vS.x)*9.,1.);float z=abs(fract(r.x*42.)-.5)*2.,l=abs(fract(r.y*105.+z*1.35)-.5)*2.;float gv=smoothstep(.30,.52,l);float f=fine(px*170.);c=uO.rgb*mix(.80,mix(.42,1.,gv),f);gH=.0011*gv*f;gR=.62;
  float sh=min(.030-abs(r.y-.046),.021-abs(r.x+.002)),sn=ed(sh);float cb=mod(floor(r.x*260.)+floor(r.y*260.),2.);c=mix(c,mix(vec3(.030),vec3(.075),cb*fine(px*400.)),sn);gR=mix(gR,.22,sn);gH=mix(gH,0.,sn);c=mix(c,uB.rgb,ed(.0022-abs(sh+.0022)));
 }else if(part==3){float w=sin(e*260.+h*18.);c=uL.rgb*(.86+.14*w*fine(px*700.));gH=.00012*w;gR=.85;}
 else if(part==4){float w=step(.5,fract(e*16.));c=mix(uB.rgb,uA.rgb,.12*w);gR=.75;gH=.0002*w;}
 else{float kn=knit(sp*1.3)*fine(px*430.);c=mix(uT.rgb,uB.rgb,.10)*(.55+.12*kn);gR=.9;}
 return max(c,vec3(.006));}`;
export const SHOE_MAP=`diffuseColor.rgb=shoe();`;
export const SHOE_R=`roughnessFactor=gR;`;
export const SHOE_N=`normal=bump(normal,-vViewPosition,gH);`;
