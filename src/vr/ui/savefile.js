// Save backups. A browser only opens a file picker from a real click on the page, so loading one steps out of
// VR to choose the file, then asks in the headset before anything is replaced.
import { store } from './data.js';

export function exportSave() {
  const text = store().export();
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: `heat-check-save-${new Date().toISOString().slice(0, 10)}.txt` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  return navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
}

const BOX = 'position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:#16130fee;color:#f6f0e4;font:20px "Barlow Condensed",sans-serif';
const BTN = "font:24px 'Anton',sans-serif;padding:8px 22px;border:0;border-radius:10px;background:#ff4a1c;color:#fff;cursor:pointer";   // sits inside style="…"

export function pickSave(ui) {
  ui.app.session?.end();
  const sheet = Object.assign(document.createElement('div'), { id: 'hc-import' });
  sheet.style.cssText = BOX;
  sheet.innerHTML = `<form style="width:min(520px,90vw);display:grid;gap:14px">
    <h2 style="margin:0;font:40px 'Anton',sans-serif">LOAD A SAVE</h2>
    <label>Choose your heat-check-save file<br><input type="file" accept=".txt,text/plain"></label>
    <textarea rows="4" placeholder="…or paste the save text here"></textarea>
    <p role="status" style="margin:0;color:#ffb11b;min-height:1.2em"></p>
    <div style="display:flex;gap:12px"><button style="${BTN}">CHECK IT</button><button type="button" style="${BTN};background:#3d352b">CANCEL</button></div></form>`;
  document.body.append(sheet);
  const [file, area, status, form] = ['input', 'textarea', 'p', 'form'].map((q) => sheet.querySelector(q));
  file.onchange = async () => { area.value = await file.files[0]?.text() ?? ''; form.requestSubmit(); };
  sheet.querySelector('button[type=button]').onclick = () => sheet.remove();
  form.onsubmit = (e) => {
    e.preventDefault();
    const theirs = store().parse(area.value);
    if (!theirs) { status.textContent = 'That is not a HEAT CHECK save.'; return; }
    ui.open('importsave', { theirs });
    form.innerHTML = '<p style="font:30px \'Anton\',sans-serif;text-align:center">GOT IT. PRESS ENTER VR AND CONFIRM IN THE HEADSET.</p>';
    sheet.style.pointerEvents = 'none';          // the Enter VR button underneath has to take the click,
    sheet.style.alignItems = 'flex-start';       // and be seen to
    sheet.style.background = 'linear-gradient(#16130fee 30%,#16130f00 60%)';
    ui.app.renderer.xr.addEventListener('sessionstart', () => sheet.remove(), { once: true });
  };
}
