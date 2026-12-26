// The headset game's shell: one instance, also window.VR.
import * as THREE from 'three';
import {loadCore} from '../assets.js';
import {clipEvents} from '../hooper.js';
import {Audio} from './audio/audio.js';
import {W} from '../court.js';
import {TEAMS} from '../league.js';
import {XRStage} from './render/stage.js';
import {Quality} from './render/quality.js';
import {VRMatch} from './game/vrplay.js';
import {Tracker} from './input/tracker.js';
import {save} from './meta/save.js';
import {toTuning, applyToMatch} from './meta/sliders.js';
import {UI} from './ui/ui.js';
import {pauseGame} from './ui/screens/match.js';
import {apply} from './ui/data.js';
import {HandBall} from './phys/handball.js';
import {Seat} from './game/seat.js';
import {useVrAthletes} from './body/player.js';
import {warmBake} from './body/bake.js';
import {LoadScreen} from './render/loading.js';
import {useNet} from './net/mode.js';
import {usePractice} from './game/practice.js';
import {Recorder} from './debug/perf.js';
import {Trip} from './debug/trip.js';

const $ = id => document.getElementById(id);

const teamArg = (x, d) => x == null ? d : /^\d+$/.test(x) ? +x % TEAMS.length : x;
// A mode: { async enter(app, opts), frame?(dt), exit?() }; app.play ticks by itself. Core's own is a CPU game watched
// from the sideline; the UI adds title and match, net adds online, practice adds practice.
const watch = {
  enter(app, o = {}) {
    return app.startMatch({
      onOver: () => app.go('title'), ...o,
      home: teamArg(o.home, 0), away: teamArg(o.away, 7), pick: typeof o.pick === 'object' ? o.pick : null,
      rules: o.rules ?? { qmin: +o.qmin || 3 },
    });
  },
};
const tick = () => new Promise(r => setTimeout(r, 0));
const SLICE = 12;                     // ms of loading work between two headset frames
const FONTS = ['40px "Anton"', '40px "Graduate"', '40px "Squada One"', '40px "Russo One"', '40px "Alfa Slab One"', '40px "Racing Sans One"',
  ...[500, 700, 800].map(w => `${w} 40px "Saira Extra Condensed"`), ...[500, 600, 700].map(w => `${w} 40px "Barlow Condensed"`)];

class App {
  constructor() {
    this.params = new URLSearchParams(location.search);
    this.modes = { exhibition: watch }; this.mode = null; this.modeName = '';
    this.play = this.ui = this.session = null;
    this.tracker = new Tracker(); this.save = save;
    this.lanes = { toTuning, applyToMatch, HandBall, Seat };   // pieces other lanes provide
    this.debug = { items: [], panel: null, add(item) { this.items.push(item); this.panel?.refresh(); } };
    this.head = new THREE.Vector3(0, 1.7, 0);
    this.loading = 0; this.loadP = 0; this.covered = false; this.waiting = []; this.slice = 0;
    this.speed = 1; this.last = 0; this.queue = Promise.resolve();
    this.aim = new THREE.Vector3(0, 1.4, 0); this.drag = { x: 0, y: 0, on: null };
    this.combo = false; this.rStick = false; this.comboUsed = false;
  }

  async boot() {
    const canvas = $('gl'), bar = $('bar').firstElementChild;
    this.progress = (p, text) => { this.loadP = p; bar.style.width = `${Math.round(p * 100)}%`; if (text) $('msg').textContent = text; };
    await Promise.all(FONTS.map(f => document.fonts.load(f))).catch(() => {});
    const simple = this.params.has('simple'), stage = this.stage = new XRStage(canvas, simple);
    if (simple && window.XRWebGLBinding) delete XRWebGLBinding.prototype.createProjectionLayer;    // three then takes the older, plainer kind of layer
    if (this.params.has('log')) this.trip = new Trip(this);
    stage.breathe = now => this.breathe(now);
    this.renderer = stage.r; this.scene = stage.scene; this.camera = stage.cam; this.rig = stage.rig;
    // three only gives a hand to a controller that already exists when it connects, so both are made here
    for (const i of [0, 1]) this.rig.add(stage.r.xr.getController(i));
    this.watchContext(canvas);
    const gl = stage.r.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    this.gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    this.software = /SwiftShader|llvmpipe|Basic Render/i.test(this.gpu);
    if (this.software) { $('warn').hidden = false; $('warn').textContent = 'Your browser is drawing with the processor instead of the graphics card, so this will crawl. Turn on hardware acceleration in the browser settings, then reload.'; }
    this.quality = new Quality(stage, this.software ? 'low' : 'high');
    this.audio = new Audio();
    this.save.load();

    this.core = await loadCore(p => this.progress(p * .7));
    this.clips = clipEvents(this.core.rig, this.core.db);   // release and take-off times: now, not at the first tip-off
    await useVrAthletes(this);
    await warmBake(this.renderer);     // the skin painter is the one big shader: here it costs the loading bar, not the headset
    this.progress(.8, 'Lighting the arena');
    await stage.preload();
    this.ui = new UI(this);
    useNet(this);
    usePractice(this);
    await this.ui.ready;
    this.loadScreen = new LoadScreen(this);
    this.perf = new Recorder(this);       // records from here on, debug menu or not

    this.controls(canvas);
    stage.resize(innerWidth, innerHeight);
    addEventListener('resize', () => stage.resize(innerWidth, innerHeight));
    this.renderer.setAnimationLoop((time, frame) => this.frame(time, frame));
    await this.go(this.params.get('go') ?? 'title', Object.fromEntries(this.params));
    await this.gate();
    if (this.params.has('dev')) this.toggleDebug();
    window.READY = 1;
  }

  // ---------------------------------------------------------------- the desktop doorway
  async gate() {
    const xr = navigator.xr, ok = !!xr && await xr.isSessionSupported('immersive-vr').catch(() => false);
    this.progress(1);
    $('bar').hidden = true;
    $('msg').textContent = ok ? 'Put your headset on, then press Enter VR.'
      : !isSecureContext ? 'VR needs a secure (https) address. You are watching in spectator view.'
      : 'No headset here, so this is the spectator view. Drag to look around. Open this page in the Meta Quest browser to play inside it.';
    const hint = $('msg').textContent;
    this.showGate = () => { $('msg').textContent = hint; $('gate').classList.remove('gone'); this.offerLog(); };    // loading has written over the line since
    $('enter').hidden = !ok;
    $('enter').onclick = () => this.enterVR();
    $('log').onclick = () => this.perf.file();
    $('mode').onclick = () => { this.stage.simple ? this.params.delete('simple') : this.params.set('simple', 1); location.search = this.params; };
    this.offerLog();
  }

  // the performance record and real throws, on the flat page once a session has been stored
  offerLog() {
    $('log').hidden = !this.perf.stored;
    if (!this.trip) return;
    $('mode').hidden = $('enter').hidden; $('mode').textContent = this.stage.simple ? 'Use full graphics' : 'Black in VR? Use simple graphics';
    $('trip').textContent = this.trip.line();
  }

  async enterVR() {
    if (this.session) return;
    this.audio.unlock();                    // has to happen inside the click
    let s;
    try {
      s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking', 'layers'] });
      this.trip?.start();
      // no floor from the headset (no boundary yet): three would reject the session and leave it hanging
      const floor = await s.requestReferenceSpace('local-floor').then(() => true, () => false);
      const xr = this.renderer.xr;
      xr.setReferenceSpaceType(floor ? 'local-floor' : 'local');
      await xr.setSession(s);
      if (!floor) {             // 'local' starts at your eyes: the floor goes a standing height below them
        xr.setReferenceSpace(xr.getReferenceSpace().getOffsetReferenceSpace(new XRRigidTransform({ x: 0, y: -1.6, z: 0, w: 1 })));
        this.ui.note('No floor height. Set your headset boundary.', 8000);
      }
      xr.getReferenceSpace().addEventListener('reset', () => this.dropHands());    // recentred
      this.session = s;
      this.quality.start(s);
      this.trip?.step('waiting for the first frame');
      this.away(false);
      $('gate').classList.add('gone');
      s.addEventListener('visibilitychange', () => this.away(s.visibilityState !== 'visible'));
      s.addEventListener('end', () => {
        this.away(true);
        this.trip?.end();
        this.session = null;
        if (this.debug.panel?.open) this.debug.panel.toggle();    // its world panel means nothing on the flat page
        this.showGate();
        this.stage.resize(innerWidth, innerHeight);
      });
      this.loading++;
      await (this.queue = this.queue.then(() => this.stage.introduce()).finally(() => this.loading--));    // a menu pressed meanwhile waits its turn
    } catch (e) {
      s?.end().catch(() => {});
      $('msg').textContent = `Could not start VR: ${e.message}`;
    }
  }

  // The headset came off, its own menu or the boundary is up, or the session is gone. A game you are playing waits
  // behind the pause menu; a timer behind some other menu must not carry it on either.
  away(gone) {
    const play = this.play;
    if (play?.user && !play.opts?.net) play.held = gone;
    if (!gone) return;
    if (play?.user) pauseGame(this.ui);
    this.dropHands();
    this.perf.store();
  }

  // nothing the hands did before a gap counts as a swing after it
  dropHands() { for (const h of this.tracker.hand) h.lost = 1; }

  watchContext(canvas) {
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.trip?.fail('the graphics card reset');
      this.renderer.setAnimationLoop(null);
      this.session?.end().catch(() => {});
      canvas.style.visibility = 'hidden';      // the browser paints a dead canvas white
      $('gate').classList.remove('gone');
      $('msg').textContent = 'The graphics card reset. Reloading as soon as it is back.';
      $('enter').hidden = false; $('enter').textContent = 'Reload'; $('enter').onclick = () => location.reload();
    });
    canvas.addEventListener('webglcontextrestored', () => location.reload());
  }

  controls(canvas) {
    addEventListener('keydown', e => { if (e.code === 'Backslash') this.toggleDebug(); });
    canvas.addEventListener('pointerdown', e => { this.drag.on = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); this.audio.unlock(); });
    canvas.addEventListener('pointerup', () => this.drag.on = null);
    canvas.addEventListener('pointermove', e => {
      const d = this.drag;
      if (!d.on) return;
      d.x = d.x - (e.clientX - d.on[0]) * .004; d.y = Math.max(-.8, Math.min(.8, d.y - (e.clientY - d.on[1]) * .003));
      d.on[0] = e.clientX; d.on[1] = e.clientY;
    });
  }

  // without a headset: a courtside seat that follows the ball, drag to look away from it.
  // In a game you are playing, your own player's eyes.
  preview(dt) {
    const b = this.stage.ball.position, k = 1 - Math.exp(-dt * 2.5), c = this.camera, r = this.rig.position, me = this.play?.user;
    if (me) { c.position.set(0, me.eye, 0); c.rotation.set(this.drag.y - .15, this.drag.x, 0, 'YXZ'); return; }
    this.aim.x += (b.x * .85 - this.aim.x) * k; this.aim.z += (b.z * .5 - this.aim.z) * k;
    c.position.set(this.aim.x * .6 - r.x, 2.7, 3.4);
    c.lookAt(this.aim.x, this.aim.y, this.aim.z);
    c.rotateOnWorldAxis(THREE.Object3D.DEFAULT_UP, this.drag.x);
    c.rotateX(this.drag.y);
  }

  // the sideline spot the CPU games are watched from
  spectate() {
    this.rig.position.set(-2, 0, W - .7);
    this.rig.rotation.set(0, 0, 0);
  }

  // ---------------------------------------------------------------- modes and matches
  go(name, opts = {}) {
    return this.queue = this.queue.then(async () => {
      const mode = this.modes[name];
      if (!mode) { this.ui?.toast(`${name} is not here yet`); return; }
      this.mode?.exit?.(); this.mode = null;
      this.endMatch();
      this.modeName = name;
      this.loading++;
      try {
        await mode.enter(this, opts);
        this.mode = mode;
        if (!this.play) await this.stage.warm();    // a mode with no match (the title) builds its own arena
      } finally { this.loading--; }
    }).catch(e => { console.error(e); });
  }

  async startMatch(o) {
    this.endMatch();
    this.spectate();              // a game you play moves you onto the floor from here
    if (o.meta) this.modeName = o.meta.mode;
    this.loading++;
    this.loadP = 0;
    this.trip?.step('building the match');
    try {
      await this.breathe(true);    // the loading screen is up before the first heavy piece
      await this.stage.preload(o.rules?.court);    // the venue before anyone is built: a failed download then leaves nothing behind
      const play = new VRMatch(this, o);
      await play.build((p, text) => this.progress(p * .6, text));
      await this.stage.warm(p => this.progress(.6 + .4 * p));
      this.play = play;
      apply();                    // comfort settings for the new seat
      return play;
    } finally { this.loading--; }
  }

  // Whatever loads calls this between two pieces of work. Once the slice is used up (or `now`) it waits for a headset
  // frame to go out; with no headset on there is nobody to draw one for.
  breathe(now) {
    if (!now && performance.now() < this.slice) return;
    const frame = this.session?.visibilityState === 'visible' ? new Promise(r => this.waiting.push(r)) : tick();
    return frame.then(() => { this.slice = performance.now() + SLICE; });
  }

  // called by the menus whenever a setting changes
  applySettings(s) {
    this.tunnel = s.tunnel;
    const me = this.play?.user;
    if (me && s.seated) me.set.height = 'character';     // sat down, your player still stands tall
  }

  moving() {
    const me = this.play?.user;
    return !!me && this.tunnel && (me.vx * me.vx + me.vz * me.vz > .25 || me.set.turn === 'smooth' && Math.abs(this.tracker.hand[1].stick.x) > .15);
  }

  endMatch() {
    this.play?.dispose(); this.play = null;
  }

  // ---------------------------------------------------------------- frame
  frame(time, xrFrame) {
    const real = this.last ? (time - this.last) / 1000 : 1 / 72, dt = Math.max(0, Math.min(real, .05));
    this.last = time;
    this.perf.begin();
    if (xrFrame && !this.loading) this.quality.frame(real, xrFrame.getViewerPose(this.renderer.xr.getReferenceSpace())?.views);
    this.pollCombo(xrFrame);
    this.tracker?.update(dt, xrFrame, this);
    if (!xrFrame) this.preview(dt);
    for (let i = 0, n = Math.ceil(this.speed); i < n; i++) this.play?.frame(dt * this.speed / n);
    this.mode?.frame?.(dt);
    this.audio.frame(this, dt);
    const menus = !this.debug.panel?.open;       // the debug panel has the pointers while it is up
    this.ui.root.visible = !!xrFrame && menus;
    if (menus) this.ui.frame(dt); else this.ui.pointers.mesh.visible = false;
    this.debug.panel?.frame(dt, real);
    this.stage.hold = this.loadScreen.frame(dt);
    if (this.covered !== !!this.stage.hold) { this.covered = !!this.stage.hold; this.stage.blink(); }    // in and out of a load through black
    this.stage.comfort(dt, this.moving());
    const m = this.camera.matrixWorld.elements;
    this.stage.focus(this.head.x - m[8] * 4, this.head.z - m[10] * 4);   // shadows sit ahead of the eyes
    this.stage.render();
    if (xrFrame) this.trip?.frame();
    this.head.setFromMatrixPosition(this.camera.matrixWorld);
    if (!this.stage.simple) this.play?.renderFeed();
    this.perf.end(real, xrFrame);
    // the frame has to be handed over before the load goes on, so not in this task
    if (this.waiting.length) for (const go of this.waiting.splice(0)) setTimeout(go, 0);
  }

  // ---------------------------------------------------------------- debug menu (\ , L3+R3, ?dev=1) & Pause (solo R3)
  pollCombo(xrFrame) {
    let left = false, right = false, both = false;
    if (this.tracker?.pilot) {
      left = !!this.tracker.hand[0].now.stick; right = !!this.tracker.hand[1].now.stick; both = left && right;
    } else if (xrFrame) {
      for (const src of xrFrame.session.inputSources) {
        if (!src.gamepad?.buttons[3]?.pressed) continue;
        if (src.handedness === 'left') left = true;
        else if (src.handedness === 'right') right = true;
      }
      both = left && right;
    } else for (const pad of navigator.getGamepads()) if (pad?.buttons[10]?.pressed && pad.buttons[11]?.pressed) both = true;
    if (both) { this.comboUsed = true; if (!this.combo) this.toggleDebug(); }
    if (this.rStick && !right && !left && !this.comboUsed && !this.debug.panel?.open && this.play?.user) {
      if (!this.ui.isOpen) pauseGame(this.ui);
      else if (this.ui.screen === 'pause') { this.play.paused = false; this.ui.close(); }
    }
    if (!left && !right) this.comboUsed = false;
    this.rStick = right;
    this.combo = both;
  }

  async toggleDebug() {
    const { DebugMenu } = await import('./debug/menu.js');
    this.debug.panel ||= new DebugMenu(this);
    this.debug.panel.toggle();
  }
}

export const app = window.VR = new App();
