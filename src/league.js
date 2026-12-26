// The UBL: eight original franchises, eighty fictional players.
import {rng,clamp,lerp} from './math.js';
// archetype rating offsets from overall: ins dnk mid thr ft hnd pas spd str vrt stl blk pd id reb iq sta
const KEYS=['ins','dnk','mid','thr','ft','hnd','pas','spd','str','vrt','stl','blk','pd','id','reb','iq','sta'];
export const ARCH={
 gen:[2,-18,1,0,4,9,12,6,-22,-6,4,-38,2,-30,-26,8,4], // floor general
 cre:[5,-6,5,3,3,9,2,6,-16,2,-2,-34,-4,-30,-26,2,2],  // shot creator
 sht:[-6,-22,6,12,9,0,-4,1,-18,-8,-4,-36,-4,-30,-24,3,1], // sharpshooter
 sls:[9,12,-4,-9,-6,4,-3,9,-6,13,0,-20,0,-20,-14,-2,3], // slasher
 two:[1,2,1,2,0,-4,-5,4,-2,5,7,-10,10,-6,-8,4,5],     // two-way wing
 pnt:[6,2,-2,-6,-4,-14,-10,-5,7,0,-10,-2,-8,2,6,2,0], // point forward / power
 str:[0,-6,5,6,4,-16,-10,-8,2,-6,-12,2,-8,2,2,3,0],   // stretch big
 rim:[2,8,-22,-50,-22,-32,-20,-8,10,6,-10,14,-10,13,10,0,-2], // rim protector
 bst:[9,10,-14,-44,-20,-28,-16,-9,14,3,-12,2,-12,6,12,-2,-2]};// paint beast
const T=(id,city,name,arena,c,style,roster)=>({id,city,name,arena,c,style,roster});
// c: [primary, secondary, accent, floorPaint] ; style: num font, wordmark font, pattern
const RAW=[
 T('HBR','Harbor City','Breakers','Breakwater Center',['#0b5563','#f4f1e6','#ff7a59','#0b5563'],{num:'Anton',pat:'wave'},[
  ['Dorian Vance',3,'PG',191,89,'cre','d3','curlfade','goatee',{sl:1}],['Malik Thorne',11,'SG',196,83,'sht','d2','waves','stubble',{hb:1}],['Isaiah Brandt',24,'SF',203,85,'two','d4','twists','full',{lg:1}],['Cassius Oyelaran',8,'PF',206,81,'pnt','d1','buzz','goatee',{}],['Emeka Strand',44,'C',213,84,'rim','d1','bald','full',{kn:1}],
  ['Theo Marsh',12,'PG',188,76,'gen','l1','short','stubble',{}],['Julian Acheampong',20,'SG',198,75,'sls','d2','dreads','none',{sl:2}],['Rafe Delacroix',15,'SF',201,74,'sht','m1','curlfade','goatee',{}],['Bram Kowalczyk',31,'PF',208,75,'str','l2','short','full',{}],['Tobias Quill',50,'C',211,73,'bst','d3','cornrows','stubble',{}]]),
 T('FRG','Ironvale','Forge','The Foundry',['#17181c','#f2541b','#c3c9cf','#1b1c21'],{num:'Squada One',pat:'chevron'},[
  ['Kellan Rooks',1,'PG',188,84,'gen','d4','cornrows','goatee',{hb:1}],['Deshawn Ferrow',5,'SG',193,86,'sls','d2','hightop','none',{sl:1,lg:1}],['Marcus Ilunga',21,'SF',203,82,'two','d1','buzz','full',{}],['Viktor Harrow',33,'PF',208,83,'str','l2','short','stubble',{}],['Goran Stahl',55,'C',216,85,'bst','l1','bald','full',{kn:2}],
  ['Perry Lockett',10,'PG',185,75,'cre','d3','dreads','goatee',{}],['Amos Tull',14,'SG',196,75,'sht','d3','waves','stubble',{}],['Nico Varga',22,'SF',201,74,'two','m2','bun','full',{}],['Jerome Caskey',42,'PF',206,74,'pnt','d2','curlfade','none',{sl:3}],['Ellis Boateng',52,'C',211,75,'rim','d1','buzz','goatee',{}]]),
 T('VLT','Midland','Voltage','Grid Arena',['#1d2433','#c6ff2e','#ffffff','#222b3d'],{num:'Russo One',pat:'bolt'},[
  ['Zeke Amaro',0,'PG',190,88,'sls','d3','twists','goatee',{sl:2,hb:1}],['Tyrell Quint',13,'SG',195,82,'sht','d2','curlfade','none',{}],['Andre Solace',7,'SF',204,87,'cre','d2','waves','full',{sl:1}],['Moses Kettering',32,'PF',207,80,'pnt','d1','bald','full',{}],['Idris Vandermeer',54,'C',214,81,'rim','d3','afro','goatee',{lg:2}],
  ['Cole Farraday',4,'PG',187,74,'sht','l1','short','stubble',{}],['Rashad Umber',9,'SG',198,75,'two','d2','cornrows','goatee',{}],['Lior Benami',18,'SF',202,73,'sht','m2','curlfade','full',{}],['Quincy Dray',25,'PF',205,75,'sls','d4','hightop','none',{}],['Hollis Embry',40,'C',210,73,'str','m1','buzz','full',{}]]),
 T('MON','Kingsport','Monarchs','Regal Hall',['#4a1747','#e7ab8d','#fff6ec','#43143f'],{num:'Alfa Slab One',pat:'pin'},[
  ['Lucien Prewitt',4,'PG',193,85,'gen','m1','waves','goatee',{}],['Xavier Nwosu',23,'SG',197,87,'cre','d1','buzz','goatee',{sl:1}],['Terrence Gallow',9,'SF',201,80,'sht','d3','afro','stubble',{hb:1}],['August Reyes-Bell',34,'PF',206,84,'pnt','m2','curlfade','full',{}],['Bastien Okonjo',15,'C',212,82,'bst','d2','cornrows','full',{kn:3}],
  ['Devin Sallow',2,'PG',186,75,'cre','d4','twists','none',{}],['Marlon Tace',16,'SG',194,74,'two','d2','bald','goatee',{}],['Piotr Wolan',28,'SF',203,75,'sht','l2','short','none',{}],['Omar Finch',36,'PF',205,74,'two','d1','dreads','full',{}],['Grady Holm',51,'C',213,74,'rim','l1','bun','full',{}]]),
 T('GLC','Northgate','Glaciers','The Icehouse',['#0b2447','#7fd6f2','#ffffff','#0d2c57'],{num:'Anton',pat:'shard'},[
  ['Soren Kell',10,'PG',194,84,'sht','l2','short','stubble',{hb:1}],['Jamal Whitlock',2,'SG',196,83,'two','d2','waves','goatee',{lg:1}],['Tomas Lindqvist',17,'SF',205,86,'cre','l1','bun','full',{}],['Darius Achebe',25,'PF',206,82,'sls','d1','hightop','none',{sl:2}],['Mikhail Orlenko',41,'C',218,86,'str','l2','buzz','full',{}],
  ['Wes Tarrant',5,'PG',185,74,'gen','d4','buzz','none',{}],['Keon Abbey',12,'SG',193,76,'sls','d3','twists','goatee',{sl:1}],['Felix Raud',19,'SF',200,74,'sht','l1','short','goatee',{}],['Dominic Pell',30,'PF',207,75,'pnt','d2','bald','full',{}],['Ibrahim Sato',45,'C',210,74,'rim','d2','curlfade','none',{}]]),
 T('TMB','Redwood','Timber','The Lodge',['#14452f','#f0e6cf','#c8763b','#123c29'],{num:'Graduate',pat:'plank'},[
  ['Miles Carrow',12,'PG',190,83,'cre','d3','cornrows','stubble',{}],['Ty Beckford',6,'SG',194,81,'sht','d4','curlfade','goatee',{sl:1}],['Elijah Stroud',30,'SF',202,84,'sls','d2','dreads','goatee',{hb:1}],['Jonah Birch',35,'PF',208,83,'str','l1','short','full',{}],['Abel Mensah-Ford',53,'C',211,87,'bst','d1','buzz','full',{kn:1}],
  ['Kip Rollins',7,'PG',184,75,'gen','d2','waves','none',{}],['Desmond Orr',13,'SG',197,75,'two','d1','bald','goatee',{lg:2}],['Hank Sievers',21,'SF',203,73,'sht','l2','bun','full',{}],['Luka Petran',27,'PF',207,74,'pnt','l1','buzz','stubble',{}],['Andre Whitcombe',43,'C',212,74,'rim','d3','afro','none',{}]]),
 T('HRN','Vistamar','Herons','Saltgrass Arena',['#e2503f','#fff0dc','#22384f','#c9432f'],{num:'Racing Sans One',pat:'reed'},[
  ['Rico Santavita',1,'PG',189,85,'gen','m1','curlfade','stubble',{hb:1}],['Kareem Osei',14,'SG',198,88,'sht','d1','waves','full',{sl:1}],['Brandt Calloway',22,'SF',201,80,'two','m2','short','goatee',{}],['Silas Nakamura',31,'PF',206,82,'sls','m1','bun','goatee',{lg:1}],['Tunde Baptiste',46,'C',213,83,'rim','d1','twists','none',{}],
  ['Eli Paz',3,'PG',187,75,'cre','m2','curlfade','none',{}],['Darnell Swope',11,'SG',195,74,'sls','d2','hightop','goatee',{sl:2}],['Mateo Cruzado',20,'SF',200,75,'two','m1','buzz','full',{}],['Vince Ambrose',33,'PF',205,74,'str','d4','bald','goatee',{}],['Oskar Finn',50,'C',214,73,'bst','l2','short','full',{}]]),
 T('MID','Metro','Midnight','Skyline Dome',['#0e1020','#9d6bff','#43f5c0','#171a38'],{num:'Russo One',pat:'city'},[
  ['Nyles Carter-Reed',7,'PG',192,87,'cre','d2','dreads','goatee',{hb:1,sl:2}],['Asa Monteith',8,'SG',196,82,'two','d3','waves','none',{lg:1}],['Cairo Bellamy',0,'SF',205,90,'sls','d1','twists','goatee',{sl:1}],['Reggie Thibault',42,'PF',206,80,'pnt','d2','buzz','full',{}],['Kwame Lattimore',56,'C',212,81,'rim','d1','cornrows','goatee',{}],
  ['Trey Novak',5,'PG',188,75,'sht','l1','short','stubble',{}],['Joss Underhill',10,'SG',194,74,'gen','m2','curlfade','none',{}],['Samir Haddon',23,'SF',201,75,'sht','m1','afro','goatee',{hb:1}],['Leon Pryce',32,'PF',207,75,'str','d4','bald','full',{}],['Grant Olawale',51,'C',210,74,'bst','d2','hightop','stubble',{kn:2}]])];
export const TONES={d1:'#553220',d2:'#684029',d3:'#805034',d4:'#986543',m1:'#b07a55',m2:'#c69069',l1:'#cd9b7b',l2:'#dbad90'};
export const POS=['PG','SG','SF','PF','C'];
export const TEAMS=RAW.map((t,ti)=>({...t,full:t.city+' '+t.name,players:t.roster.map((r,i)=>{const[name,num,pos,cm,ovr,arch,tone,hair,beard,x]=r,R=rng(ti*131+i*17+7),o=ARCH[arch],a={};KEYS.forEach((k,j)=>a[k]=clamp(Math.round(ovr+o[j]+(R()-.5)*7),25,99));
 const big=pos=='C'?.7+R()*.3:pos=='PF'?.35+R()*.4:R()*.25,lean=pos=='PG'||pos=='SG'?.25+R()*.6:pos=='SF'?R()*.6:0;
 const fam=tone[0]=='d'?'african':tone=='m1'||tone=='m2'?'mix':'cauc';const f={};for(const k of['wide','long','strong','round','tri','age','nose','lips'])f['f_'+k]=R()<.45?R()*.9:0;if(fam=='cauc')f.cauc=.85+R()*.15;if(fam=='mix'){f.cauc=.2+R()*.5;if(R()<.3)f.asian=.6}if(name=='Silas Nakamura'||name=='Ibrahim Sato')f.asian=fam=='mix'?.9:.35;
 const Q=rng(ti*977+i*53+11);// second roll: the strong features that make a face his own
 const all=['wide','long','strong','round','tri','age','nose','lips','brow','jaw','flare','lean','sleepy','ears'];for(const k of all)f['f_'+k]=(f['f_'+k]||0)*.55;for(let n=0;n<4;n++){const k='f_'+all[Math.floor(Q()*all.length)];f[k]=Math.min(1.15,f[k]+.45+Q()*.6)}f.f_asA=(Q()-.5)*2.4;f.f_asB=(Q()-.5)*2.4;const hl=-.5+Q()*3.5+(f.f_age>.6?2:0),br=[1.9002+Q()*.0022,.0038+Q()*.0018];
 const sp=name.split(' ');return{id:t.id+num,name,first:sp[0],last:sp.slice(1).join(' '),num,pos,cm,ovr,arch,r:a,team:ti,look:{h:cm/200,big,lean,face:f,hl,br,tone,tex:tone[0]=='d'?'dark':tone[0]=='m'?'tan':'light',hair,beard,hairC:tone[0]=='l'?(R()<.5?'#3a2616':'#6b4a2a'):'#0d0a09',sl:x.sl||0,lg:x.lg||0,kn:x.kn||0,hb:x.hb||0,tat:R()<.55?1+Math.floor(R()*7):0,tatR:R()<.5?1+Math.floor(R()*7):0,sock:.20+R()*.12,shoe:Math.floor(R()*5),seed:Math.floor(R()*1e6)}}})}));
export const lineupRating=t=>Math.round(t.players.slice(0,5).reduce((s,p)=>s+p.ovr,0)/5*.78+t.players.slice(5).reduce((s,p)=>s+p.ovr,0)/5*.22);
export const offRating=t=>Math.round(t.players.slice(0,8).reduce((s,p)=>s+Math.max(p.r.ins,p.r.thr,p.r.mid)*.7+p.r.hnd*.15+p.r.pas*.15,0)/8);
export const defRating=t=>Math.round(t.players.slice(0,8).reduce((s,p)=>s+Math.max(p.r.pd,p.r.id)*.75+Math.max(p.r.stl,p.r.blk)*.25,0)/8);
