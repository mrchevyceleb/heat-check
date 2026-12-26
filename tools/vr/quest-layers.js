// The emulator (iwer) hands three.js an XRWebGLLayer whose framebuffer IS the page's canvas. The real Quest browser hands it
// an XRProjectionLayer: textures of its own, another one each frame. This gives the emulator the second kind, and
// questShot() returns the finished picture as the headset would show it: nothing drawn to the page itself is in it.
(() => {
  window.questShot = () => new Promise((ok, no) => { window.QUEST_WANT = ok; setTimeout(() => no(new Error('no headset frame in 10 s')), 10000); });
  // the Quest's own anti-aliasing extension, which three takes a path of its own for. Here it is one sample a pixel.
  if (window.QUEST_MSAA) {
    const get = WebGL2RenderingContext.prototype.getExtension, sup = WebGL2RenderingContext.prototype.getSupportedExtensions, name = 'WEBGL_multisampled_render_to_texture';
    WebGL2RenderingContext.prototype.getSupportedExtensions = function () { return [...sup.call(this), name]; };
    WebGL2RenderingContext.prototype.getExtension = function (n) {
      if (n !== name) return get.call(this, n);
      const gl = this, C = window.QUEST_CALLS = { tex: 0, rb: 0 };
      return { framebufferTexture2DMultisampleEXT(t, a, tt, x, l) { C.tex++; gl.framebufferTexture2D(t, a, tt, x, l); }, renderbufferStorageMultisampleEXT(t, n, f, w, h) { C.rb++; gl.renderbufferStorage(t, f, w, h); } };
    };
  }
  const update = XRSession.prototype.updateRenderState, request = XRSession.prototype.requestAnimationFrame;
  window.XRWebGLBinding = class XRWebGLBinding {
    constructor(session, gl) { this.session = session; this.gl = gl; }
    createProjectionLayer(init) {
      const gl = this.gl, w = gl.drawingBufferWidth & ~1, h = gl.drawingBufferHeight, make = format => {
        const t = gl.createTexture(), was = gl.getParameter(gl.TEXTURE_BINDING_2D);
        gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h); gl.bindTexture(gl.TEXTURE_2D, was); return t;
      };
      const set = () => ({ color: make(init.colorFormat ?? gl.RGBA8), depth: init.depthFormat ? make(init.depthFormat) : null });
      return this.session.questLayer = { gl, textureWidth: w, textureHeight: h, textureArrayLength: 1, ignoreDepthValues: !!window.QUEST_NODEPTH, fixedFoveation: 0, chain: [set(), set(), set()], i: 0, read: gl.createFramebuffer(), base: new XRWebGLLayer(this.session, gl) };
    }
    getViewSubImage(layer, view) { const s = layer.chain[layer.i]; return { colorTexture: s.color, depthStencilTexture: s.depth, viewport: layer.base.getViewport(view), imageIndex: 0 }; }
  };
  XRSession.prototype.updateRenderState = function (state = {}) {
    const { layers, ...rest } = state;
    return update.call(this, layers ? { ...rest, baseLayer: layers[0].base } : rest);
  };
  XRSession.prototype.requestAnimationFrame = function (fn) {
    return request.call(this, (time, frame) => {
      const l = this.questLayer; if (!l) return fn(time, frame);
      const gl = l.gl; l.i = (l.i + 1) % l.chain.length;
      try { fn(time, frame); } finally {
        const want = window.QUEST_WANT; window.QUEST_WANT = null;
        if (want) {
          const was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), W = l.textureWidth, H = l.textureHeight, px = new Uint8ClampedArray(W * H * 4);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, l.read); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.chain[l.i].color, 0);
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was);
          const c = document.createElement('canvas'), x = c.getContext('2d'), row = W * 4, out = new Uint8ClampedArray(px.length); c.width = W; c.height = H;
          let lit = 0, clear = 0; for (let y = 0; y < H; y++) out.set(px.subarray(y * row, y * row + row), (H - 1 - y) * row);
          for (let i = 0; i < out.length; i += 4) { if (out[i] + out[i + 1] + out[i + 2] > 45) lit++; if (out[i + 3] < 250) clear++; out[i + 3] = 255; }
          x.putImageData(new ImageData(out, W, H), 0, 0); want({ url: c.toDataURL('image/jpeg', .85), lit: lit / (W * H), clear: clear / (W * H), err: gl.getError() });
        }
      }
    });
  };
})();
