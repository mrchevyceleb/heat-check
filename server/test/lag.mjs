// A socket as a headset on real Wi-Fi sees it: half the ping each way, jitter and loss. Over TCP a lost packet is
// resent about a round trip later and everything behind it waits; with `datagram` a lost binary frame is just gone.
import WS from 'ws';

export function lagged({ ping = 40, jitter = 10, loss = .02, datagram = false }, tally) {
  function pipe() {
    const q = []; let timer = null, last = 0;
    const run = () => { timer = null; while (q.length && q[0].at <= performance.now() + .5) q.shift().fn(); arm(); };
    const arm = () => { if (!timer && q.length) timer = setTimeout(run, Math.max(0, q[0].at - performance.now())); };
    return (fn, binary) => {
      const free = datagram && binary;
      let at = performance.now() + ping / 2 + Math.random() * jitter;
      if (Math.random() < loss) { tally.lost++; if (free) return; at += ping + 100; }   // three later packets, then a round trip
      if (!free) at = last = Math.max(at, last);
      let i = q.length; while (i && q[i - 1].at > at) i--;
      q.splice(i, 0, { at, fn });
      clearTimeout(timer); timer = null; arm();
    };
  }
  return class {
    readyState = 0;
    constructor(url) {
      const up = this.up = pipe(), down = pipe(), ws = this.ws = new WS(url, { origin: 'http://localhost', perMessageDeflate: false, autoPong: false });
      tally.socket = this;
      ws.on('ping', data => down(() => up(() => { if (ws.readyState === 1) ws.pong(data); })));   // the server measures the lag too
      ws.on('open', () => down(() => { this.readyState = 1; this.onopen?.(); }));
      ws.on('message', (data, binary) => {
        const d = binary ? data : data.toString();
        down(() => { if (this.readyState !== 1) return; tally.down += data.length; tally.downN++; if (!binary) tally.heard?.(d); this.onmessage?.({ data: d }); }, binary);
      });
      ws.on('close', () => down(() => { this.readyState = 3; this.onclose?.(); }));
      ws.on('error', () => {});
    }
    send(d) {
      tally.up += d.length; tally.upN++;
      if (typeof d === 'string') tally.said?.(d);
      this.up(() => { if (this.ws.readyState === 1) this.ws.send(d); }, typeof d !== 'string');
    }
    close() { this.readyState = 3; this.up(() => this.ws.close()); }
  };
}
