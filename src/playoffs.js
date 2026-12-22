// Single-elimination title run: seeds by roster strength, one loss ends the attempt (retry allowed), other games are simulated.
import {TEAMS,lineupRating} from './league.js';import {gauss} from './math.js';
export const RND=['Quarter-final','Semi-final','UBL Final'];
const blank=()=>({a:null,b:null,sa:0,sb:0,w:null});
export function newRun(you){const s=TEAMS.map((_,i)=>i).sort((a,b)=>lineupRating(TEAMS[b])-lineupRating(TEAMS[a])||a-b),m=(a,b)=>({...blank(),a:s[a],b:s[b]});return{v:1,you,seeds:s,r:0,g:[[m(0,7),m(3,4),m(1,6),m(2,5)],[blank(),blank()],[blank()]],out:false,champ:null,tries:0,wins:0}}
export const seed=(p,t)=>p.seeds.indexOf(t)+1;
export const mine=p=>p.g[p.r].find(m=>m.a===p.you||m.b===p.you);
export const rival=p=>{const m=mine(p);return m.a===p.you?m.b:m.a};
export const hosting=p=>seed(p,p.you)<seed(p,rival(p));
export const started=p=>p.r>0||p.tries>0;
function sim(p,m,min){const pw=t=>lineupRating(TEAMS[t]),base=min*4*3.1,k=Math.sqrt(min/12);let d=(pw(m.a)-pw(m.b))*1.6*k+(seed(p,m.a)<seed(p,m.b)?2.5:-2.5)*k+gauss()*11*k;d=Math.round(d)||(Math.random()<.5?1:-1);const t=Math.max(Math.abs(d)+4,Math.round(base*2+gauss()*base*.12));m.sa=Math.round((t+d)/2);m.sb=m.sa-d;m.w=d>0?m.a:m.b}
// record the user's game, play out the rest of the round, move winners on
export function finish(p,won,me,opp,min){const m=mine(p),A=m.a===p.you;if(!won){p.out=true;p.tries++;p.last=[me,opp];return p}m.sa=A?me:opp;m.sb=A?opp:me;m.w=p.you;p.wins++;p.out=false;for(const g of p.g[p.r])if(g.w===null)sim(p,g,min);if(p.r==2){p.champ=p.you;return p}const n=p.g[p.r+1];p.g[p.r].forEach((g,i)=>{n[i>>1][i%2?'b':'a']=g.w});p.r++;return p}
