// Portraits of people who do not exist, for the crowd heads (heads.py). Three views each, in the same setup as
// athlete's face photos so their fitter reads them. Skips files that are already there.
//   node src/vr/arena/blender/portraits.mjs
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NB = process.env.NB3_SCRIPT;
if (!NB) { console.error('Set NB3_SCRIPT to the path of the portrait generator script'); process.exit(2); }
const DIR = fileURLToPath(new URL('faces/', import.meta.url));
const GREY = 'medium grey', BLUE = 'saturated blue';

const PEOPLE = {
  w01: ['a 28 year old East Asian woman with shoulder length straight black hair worn behind the shoulders', GREY],
  w02: ['a 36 year old Black woman with deep brown skin and short natural tightly curled black hair', GREY],
  w03: ['a 43 year old white woman with fair skin and blonde hair pulled back into a ponytail', GREY],
  w04: ['a 24 year old Latina woman with olive tan skin and long dark brown wavy hair worn behind the shoulders', GREY],
  w05: ['a 56 year old South Asian woman with brown skin, black hair greying at the temples in a low bun, and thin metal glasses', BLUE],
  w06: ['a 68 year old white woman with a lined face, short silver grey hair and glasses', BLUE],
  w07: ['a 47 year old white woman with freckles and an auburn chin length bob', GREY],
  w08: ['a 23 year old white woman with fair skin and straight red hair worn behind the shoulders', BLUE],
  w09: ['a 58 year old Black woman with medium brown skin and short silver grey braids', BLUE],
  w10: ['a 74 year old white woman with a lined face and soft short white curled hair', GREY],
  w11: ['a 38 year old Southeast Asian woman with tan skin and a chin length black bob', BLUE],
  w12: ['a 63 year old Latina woman with a lined face and shoulder length grey-brown hair', GREY],
  w13: ['a 29 year old Middle Eastern woman with olive skin and dark brown hair tied back tightly', GREY],
  m15: ['a 63 year old white man, bald on top with short grey hair at the sides and grey stubble', BLUE],
  m16: ['a 52 year old Black man with short greying hair, a greying short beard and glasses', BLUE],
  m17: ['a 45 year old white man with a ruddy complexion, short brown beard and a plain dark knitted beanie', GREY],
  m18: ['a 33 year old Latino man with short cropped dark hair and a trimmed dark beard', GREY],
  m19: ['a 72 year old East Asian man with a lined face and thin short white hair', BLUE],
};

const front = (who, back) => `Studio reference photograph of a fictional person who does not exist, not a likeness of any real person: ${who}, neutral relaxed expression, mouth closed, looking straight into the camera. Head, neck and top of the shoulders, centred with space above the hair, wearing a plain dark crew neck t-shirt. Even soft flat frontal studio light, no shadows. Plain uniform ${back} seamless backdrop. 85mm portrait lens, sharp focus, natural skin texture, photorealistic. No jewellery, no text.`;
const side = edge => `Studio reference photograph, same person, same session, same clothes, same hair, same soft flat light and same plain uniform backdrop as the reference image. Head, neck and top of the shoulders, centred. The person has turned head and shoulders about 40 degrees so that the nose points toward the ${edge} edge of the picture, eyes looking where the head points, neutral expression, mouth closed. 85mm portrait lens, sharp focus, natural skin texture, photorealistic. No jewellery, no text.`;

function make(prompt, out, ref) {
  if (existsSync(out)) return null;
  const args = [NB, prompt, '--out', out, '--aspect', '1:1', '--size', '1K', '--game', ...(ref ? ['--ref', ref] : [])];
  return () => new Promise(done => execFile(process.execPath, args, { timeout: 240000 }, err => {
    console.log(out.slice(DIR.length), err ? 'FAILED ' + err.message.split('\n')[0] : 'ok');
    done();
  }));
}

async function pool(jobs, n = 4) {
  const queue = jobs.filter(Boolean);
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) await queue.shift()(); }));
}

const ids = Object.keys(PEOPLE);
await pool(ids.map(id => make(front(...PEOPLE[id]), `${DIR}${id}_front.jpg`)));
await pool(ids.flatMap(id => [['a', 'left'], ['b', 'right']].map(([v, edge]) =>
  existsSync(`${DIR}${id}_front.jpg`) ? make(side(edge), `${DIR}${id}_${v}.jpg`, `${DIR}${id}_front.jpg`) : null)));
