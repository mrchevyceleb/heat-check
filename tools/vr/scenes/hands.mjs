// Scripted human motions through the Quest 3 emulator into the real tracker, hands and ball; pictures of each.
//   node tools/vr/build.mjs lab:hands && node tools/vr/play.mjs tools/vr/scenes/hands.mjs --cap 150 [only=freethrow,three]
export default async ({go,page,shot,film,sleep,log,xr,args})=>{
 await xr({stereo:true,eye:1.7});await go('lab.html?n=hands');await page.waitForFunction('window.READY');
 await page.evaluate(()=>LAB.enter());await sleep(500);
 await page.evaluate(()=>{document.querySelector('button').style.display='none'});
 // [frames to skip before the first picture, frames between pictures, pictures]
 const PLAN={freethrow:[50,11,12],three:[50,12,12],layup:[40,11,12],chestpass:[40,9,8],catch:[40,8,8],dribble:[34,7,12],crossover:[196,7,12]};
 for(const name of(args.only?args.only.split(','):Object.keys(PLAN))){const[skip,step,n]=PLAN[name];
  await page.evaluate(name=>{LAB.show('side');LAB.run(name)},name);await page.evaluate(k=>LAB.advance(k),skip);
  await film(`hands-${name}`,n,async i=>{if(i)await page.evaluate(k=>LAB.advance(k),step)},4,440);
  await page.evaluate(k=>LAB.advance(k),{dribble:860,crossover:420}[name]||70); // play it out before reporting
  const r=await page.evaluate(()=>({releases:LAB.releases,events:LAB.events.reduce((a,e)=>{const k=e.k=='palm'?'palm'+'LR'[e.hand]:e.k;a[k]=(a[k]||0)+1;return a},{}),pose:+(LAB.poseError*100).toFixed(1)}));
  log(name,JSON.stringify(r))}
 // what the player sees: just before and just after a free throw leaves the hands
 await page.evaluate(()=>{LAB.show('eyes');LAB.run('freethrow')});await page.evaluate(()=>LAB.advance(74));await sleep(200);await shot('hands-eyes-set');
 await page.evaluate(()=>LAB.advance(22));await sleep(200);await shot('hands-eyes-release');
 await page.evaluate(()=>{LAB.run('catch')});await page.evaluate(()=>LAB.advance(90));await sleep(200);await shot('hands-eyes-catch');
};
