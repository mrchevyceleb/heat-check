// Entry for vr.html: node tools/vr/build.mjs vr
import {app} from './app.js';

app.boot().catch(e => {
  console.error(e);
  document.getElementById('msg').textContent = `Could not start: ${e.message}`;
  window.READY = 2;
});
