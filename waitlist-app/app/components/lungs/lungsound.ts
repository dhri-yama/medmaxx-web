// Lung sounds made with Web Audio: breath sounds are filtered noise shaped by the breath's
// envelope; crackles are tiny clicks and pops; wheezes, stridor and rhonchi are tones; a rub is
// creaking bursts. Each breath is scheduled on the audio clock. Synthetic teaching sounds.

import { Looper } from "../body/clips";
import { breathEnvelope, CYCLE, INSP, type Heard } from "../../../lib/lungs/lungs";

/** Seeded random, so a site sounds the same breath after breath. */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Crackle times in one breath (s), for the sound and the phonogram. */
export function crackles(kind: "fine" | "coarse", n: number, seed = 3): number[] {
  const r = rand(seed + (kind === "fine" ? 11 : 29));
  const out: number[] = [];
  if (kind === "fine") for (let i = 0; i < 9 * n; i++) out.push(INSP * 0.55 + r() * INSP * 0.42);
  else {
    for (let i = 0; i < 5 * n; i++) out.push(0.12 + r() * 0.6);
    for (let i = 0; i < 2 * n; i++) out.push(INSP + 0.08 + r() * 0.4);
  }
  return out.sort((a, b) => a - b);
}

export class Chest {
  private ctx: AudioContext;
  private noise: AudioBuffer;
  private out: GainNode;

  constructor() {
    this.ctx = new AudioContext();
    const n = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.comp = this.ctx.createDynamicsCompressor();
    this.comp.connect(this.ctx.destination);
    this.out = this.fresh();
  }
  private comp: DynamicsCompressorNode;
  private fresh() {
    const g = this.ctx.createGain();
    g.gain.value = 0.9;
    g.connect(this.comp);
    return g;
  }
  /** Fade out everything already scheduled (site or condition changed). */
  cut() {
    const old = this.out;
    old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    window.setTimeout(() => old.disconnect(), 6000);
    this.out = this.fresh();
  }
  get now() {
    return this.ctx.currentTime;
  }
  /** A player for real recordings, on the bus that cut() leaves alone. */
  looper() {
    return new Looper(this.ctx, this.comp);
  }
  resume() {
    return this.ctx.resume();
  }
  close() {
    void this.ctx.close();
  }

  private noiseThrough(filters: BiquadFilterNode[], gain: GainNode, at: number, len: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    let node: AudioNode = src;
    for (const f of filters) node = node.connect(f);
    node.connect(gain).connect(this.out);
    src.start(at, Math.random());
    src.stop(at + len + 0.02);
  }
  private filter(type: BiquadFilterType, f: number, q = 0.7) {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  }

  private breath(at: number, h: Heard) {
    if (h.breath === "absent") return;
    const steps = 160;
    const curve = new Float32Array(steps);
    for (let i = 0; i < steps; i++) curve[i] = Math.max(0.0001, breathEnvelope(h, (i / (steps - 1)) * CYCLE) * 0.5);
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueCurveAtTime(curve, at, CYCLE);
    const harsh = h.breath === "bronchial" || h.breath === "tracheal";
    this.noiseThrough(harsh ? [this.filter("highpass", 300), this.filter("bandpass", 900, 0.6)] : [this.filter("lowpass", 420), this.filter("highpass", 100)], g, at, CYCLE);
  }

  private click(at: number, level: number, coarse: boolean) {
    const len = coarse ? 0.016 : 0.005;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(level, at + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    this.noiseThrough([coarse ? this.filter("lowpass", 700) : this.filter("highpass", 900)], g, at, len);
    if (coarse) {
      const o = this.ctx.createOscillator();
      o.frequency.value = 220;
      const og = this.ctx.createGain();
      og.gain.setValueAtTime(level * 0.5, at);
      og.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(og).connect(this.out);
      o.start(at);
      o.stop(at + len + 0.01);
    }
  }

  private tone(at: number, from: number, to: number, freqs: number[], type: OscillatorType, level: number, cut?: number) {
    const len = to - from;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at + from);
    g.gain.linearRampToValueAtTime(level, at + from + Math.min(0.15, len / 3));
    g.gain.setValueAtTime(level, at + to - Math.min(0.2, len / 3));
    g.gain.linearRampToValueAtTime(0.0001, at + to);
    let dest: AudioNode = g;
    if (cut) {
      const f = this.filter("bandpass", cut, 1.2);
      f.connect(g);
      dest = f;
    }
    g.connect(this.out);
    for (const f of freqs) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, at + from);
      o.frequency.linearRampToValueAtTime(f * 0.94, at + to);
      o.connect(dest);
      o.start(at + from);
      o.stop(at + to + 0.02);
    }
  }

  private rub(at: number, from: number, to: number, level: number) {
    for (let t = from; t < to; t += 0.07) {
      const g = this.ctx.createGain();
      const s = at + t;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(level, s + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.05);
      this.noiseThrough([this.filter("bandpass", 260, 3)], g, s, 0.055);
    }
  }

  /** Schedule one breath starting at `at` on the audio clock. */
  play(at: number, h: Heard) {
    this.breath(at, h);
    const count = (k: string) => h.added.filter((a) => a === k).length;
    const exp = h.longExp ? 2.3 : 1.4;
    if (count("fine")) for (const t of crackles("fine", count("fine"))) this.click(at + t, 0.5, false);
    if (count("coarse")) for (const t of crackles("coarse", count("coarse"))) this.click(at + t, 0.7, true);
    if (count("wheeze")) this.tone(at, INSP + 0.05, INSP + exp, [392, 523, 698], "triangle", 0.05);
    if (count("monowheeze")) this.tone(at, INSP + 0.05, INSP + exp, [466], "sine", 0.08);
    if (count("stridor")) this.tone(at, 0.1, INSP - 0.05, [620], "sawtooth", 0.06 * count("stridor"), 1100);
    if (count("rhonchi")) this.tone(at, INSP + 0.05, INSP + 1.6, [130, 196], "sawtooth", 0.05, 380);
    if (count("rub")) {
      this.rub(at, INSP - 0.45, INSP - 0.05, 0.6);
      this.rub(at, INSP + 0.05, INSP + 0.55, 0.5);
    }
  }
}
