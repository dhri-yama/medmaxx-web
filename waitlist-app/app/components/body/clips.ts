// Real heart and lung recordings, looped. Each clip is a short MP3 cut by
// scripts/build-sounds.mjs: `pad` seconds of real audio either side of a `loop`-second
// stretch that starts and ends on a beat (heart) or a breath event (lungs). A clip is fetched
// only when it is first played, then kept for the visit.

import data from "../../../lib/sounds/clips.json";
import type { Heard } from "../../../lib/lungs/lungs";

export type Clip = { file: string; loop: number; pad: number };

type Data = {
  heart: Record<string, { patient: string; posts: Record<string, Clip> }>;
  lung: Record<string, Clip & { source: string }>;
};
const CLIPS = data as Data;

/** The recording of a heart lesion at one listening post, if there is one. */
export const heartClip = (lesion: string, site: string): Clip | null => CLIPS.heart[lesion]?.posts[site] ?? null;
export const hasHeartClip = (lesion: string) => lesion in CLIPS.heart;

/**
 * The recording that best matches what is heard at a lung site. `null` means no recording
 * fits (bronchial breathing, a rub), so the simulated sound plays; level 0 means silence.
 */
export function lungClip(h: Heard): { clip: Clip; level: number } | { clip: null; level: 0 } | null {
  if (h.breath === "absent" && h.added.length === 0) return { clip: null, level: 0 };
  if (h.breath === "bronchial" || h.breath === "tracheal" || h.added.includes("rub")) return null;
  const order = ["stridor", "wheeze", "monowheeze", "rhonchi", "coarse", "fine"] as const;
  const hit = order.find((k) => h.added.includes(k));
  const kind = hit === "monowheeze" ? "wheeze" : (hit ?? "normal");
  const clip = CLIPS.lung[kind];
  if (!clip) return null;
  return { clip, level: h.breath === "diminished" ? 0.3 : 1 };
}

/** Plays one clip at a time on a loop, crossfading when it changes. */
export class Looper {
  private cache = new Map<string, Promise<AudioBuffer>>();
  private cur: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private token = 0;

  constructor(
    private ctx: AudioContext,
    private dest: AudioNode,
  ) {}

  private load(file: string) {
    let p = this.cache.get(file);
    if (!p) {
      p = fetch(file)
        .then((r) => {
          if (!r.ok) throw new Error(`${r.status} ${file}`);
          return r.arrayBuffer();
        })
        .then((b) => this.ctx.decodeAudioData(b));
      p.catch(() => this.cache.delete(file));
      this.cache.set(file, p);
    }
    return p;
  }

  /** Start `clip` looping at `level` (fading out whatever played before). Resolves false on failure. */
  async play(clip: Clip, level: number): Promise<boolean> {
    const mine = ++this.token;
    let buf: AudioBuffer;
    try {
      buf = await this.load(clip.file);
    } catch {
      return false;
    }
    if (mine !== this.token) return true;
    this.fadeOut();
    // A decoder may keep the MP3's priming samples at the start; allow for up to ~0.1 s of it.
    const extra = buf.duration - (clip.loop + 2 * clip.pad);
    const start = clip.pad + Math.min(Math.max(extra, 0), 0.105);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = start;
    src.loopEnd = start + clip.loop;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(level, 0.0001), now + 0.12);
    src.connect(gain).connect(this.dest);
    src.start(now, start);
    this.cur = { src, gain };
    return true;
  }

  private fadeOut() {
    const c = this.cur;
    if (!c) return;
    const now = this.ctx.currentTime;
    c.gain.gain.cancelScheduledValues(now);
    c.gain.gain.setTargetAtTime(0, now, 0.04);
    c.src.stop(now + 0.3);
    this.cur = null;
  }

  stop() {
    this.token++;
    this.fadeOut();
  }
}
