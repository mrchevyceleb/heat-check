// Court geometry in metres. x = length, z = width, y up. Hoops at x = +-HX.
export const L=14.325,W=7.62,HX=12.725,RIM_Y=3.048,RIM_R=.2286,TUBE=.0095,BR=.1195,BBX=13.106,BB_W=.9144,BB_B=2.896,BB_T=3.963,FT_X=L-5.791,KEY=2.4384,ARC=7.24,CORNER=6.706,RA=1.219;
export const CORNER_X=HX-Math.sqrt(ARC*ARC-CORNER*CORNER); // |x| beyond which the corner line is straight
export const isThree=(x,z,s)=>{const dx=s*HX-x;if(s*x>CORNER_X)return Math.abs(z)>CORNER;return Math.hypot(dx,z)>ARC};
export const rimDist=(x,z,s)=>Math.hypot(s*HX-x,z);
export const inPaint=(x,z,s)=>s*x>FT_X&&Math.abs(z)<KEY;
export const inBounds=(x,z,m=0)=>Math.abs(x)<L-m&&Math.abs(z)<W-m;
