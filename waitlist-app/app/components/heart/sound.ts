// A stethoscope made of Web Audio: heart sounds are short low thumps (a sine with a filtered
// noise burst), murmurs are filtered noise shaped by the murmur's envelope. Each beat is
// scheduled ahead on the audio clock. Real recordings, where there are any, play through looper().

import { Looper } from "../body/clips";
import { gainAt, murmurAt, murmursOf, snaps, type Breath, type Lesion, type Move, type SiteId, type Snap } from "../../../lib/heart/murmurs";

const SNAP_SITE: Record<Snap["kind"], Record<SiteId, number>> = {
  S1: { mitral: 1, tricuspid: 0.9, aortic: 0.6, pulmonary: 0.6 },
  A2: { aortic: 1, pulmonary: 0.85, tricuspid: 0.6, mitral: 0.55 },
  P2: { pulmonary: 1, tricuspid: 0.45, aortic: 0.3, mitral: 0.15 },
  S3: { mitral: 1, tricuspid: 0.5, aortic: 0.2, pulmonary: 0.2 },
  S4: { mitral: 1, tricuspid: 0.5, aortic: 0.2, pulmonary: 0.2 },
  OS: { mitral: 1, tricuspid: 0.6, aortic: 0.3, pulmonary: 0.3 },
  click: { mitral: 1, tricuspid: 0.45, aortic: 0.3, pulmonary: 0.3 },
};

const TONE: Record<Snap["kind"], { f: number; len: number; cut: number }> = {
  S1: { f: 58, len: 0.07, cut: 260 },
  A2: { f: 78, len: 0.05, cut: 380 },
  P2: { f: 74, len: 0.045, cut: 360 },
  S3: { f: 38, len: 0.06, cut: 140 },
  S4: { f: 34, len: 0.05, cut: 130 },
  OS: { f: 140, len: 0.03, cut: 900 },
  click: { f: 170, len: 0.022, cut: 1200 },
};

const BAND = { low: { f: 85, q: 1.4 }, mid: { f: 230, q: 0.8 }, high: { f: 520, q: 1.1 } } as const;

/** How loud a snap is at a listening post (0–1.5), for the chart and the text. */
export const snapGain = (s: Snap, site: SiteId) => s.loud * SNAP_SITE[s.kind][site];

export class Stethoscope {
  private ctx: AudioContext;
  private noise: AudioBuffer;
  private out: GainNode;

  constructor() {
    this.ctx = new AudioContext();
    const n = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.out = this.ctx.createGain();
    this.out.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    this.out.connect(comp).connect(this.ctx.destination);
  }

  get now() {
    return this.ctx.currentTime;
  }

  /** A player for real recordings on the same output. */
  looper() {
    return new Looper(this.ctx, this.out);
  }

  resume() {
    return this.ctx.resume();
  }

  close() {
    void this.ctx.close();
  }

  private thump(at: number, kind: Snap["kind"], level: number) {
    if (level < 0.02) return;
    const c = this.ctx;
    const t = TONE[kind];
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(t.f * 1.3, at);
    osc.frequency.exponentialRampToValueAtTime(t.f, at + t.len);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(level, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + t.len);
    osc.connect(g).connect(this.out);
    osc.start(at);
    osc.stop(at + t.len + 0.02);
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = t.cut;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, at);
    ng.gain.exponentialRampToValueAtTime(level * 0.8, at + 0.003);
    ng.gain.exponentialRampToValueAtTime(0.0001, at + t.len * 0.8);
    src.connect(lp).connect(ng).connect(this.out);
    src.start(at, Math.random());
    src.stop(at + t.len);
  }

  /** Schedule one beat whose R wave falls at `r` on the audio clock. */
  beat(r: number, l: Lesion, site: SiteId, move: Move, breath: Breath) {
    const c = this.ctx;
    for (const s of snaps(l, move, breath)) this.thump(r + s.at, s.kind, Math.min(1.4, snapGain(s, site)) * 0.9);
    const g = gainAt(l, site, move, breath);
    for (const m of murmursOf(l, move)) {
      const level = m.loud * g * 0.35;
      if (level < 0.01) continue;
      const len = m.to - m.from;
      const steps = Math.max(8, Math.round(len * 200));
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) curve[i] = Math.max(0.0001, murmurAt(m, m.from + (i / (steps - 1)) * len) * level);
      const src = c.createBufferSource();
      src.buffer = this.noise;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = BAND[m.pitch].f;
      bp.Q.value = BAND[m.pitch].q;
      const gn = c.createGain();
      gn.gain.value = 0;
      src.connect(bp).connect(gn).connect(this.out);
      const at = r + m.from;
      gn.gain.setValueCurveAtTime(curve, at, len);
      src.start(at, Math.random());
      src.stop(at + len + 0.02);
    }
  }
}
