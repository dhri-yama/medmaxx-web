"use client";

// Two breaths drawn as a phonogram: the breath sound's loudness (mirrored), crackles as spikes,
// wheezes and stridor as tone lines, a rub as hatching. A cursor follows the sound.

import { useEffect, useRef, type RefObject } from "react";
import { breathEnvelope, CYCLE, INSP, type Heard } from "../../../lib/lungs/lungs";
import { crackles } from "./lungsound";

export default function Phonogram({ heard, clock, label }: { heard: Heard; clock: RefObject<() => number>; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let raf = 0;
    const count = (k: string) => heard.added.filter((a) => a === k).length;
    const fine = count("fine") ? crackles("fine", count("fine")) : [];
    const coarse = count("coarse") ? crackles("coarse", count("coarse")) : [];
    const exp = heard.longExp ? 2.3 : 1.4;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const span = CYCLE * 2;
      const X = (t: number) => (t / span) * w;
      const mid = h * 0.55;
      const amp = h * 0.36;
      // Phase bands.
      for (let k = 0; k < 2; k++) {
        ctx.fillStyle = "rgba(185,168,245,0.08)";
        ctx.fillRect(X(k * CYCLE), 0, X(INSP), h);
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.font = "600 10px system-ui, sans-serif";
        ctx.fillText("IN", X(k * CYCLE) + 4, 12);
        ctx.fillText("OUT", X(k * CYCLE + INSP) + 4, 12);
      }
      // Breath envelope.
      ctx.fillStyle = "rgba(143,209,138,0.35)";
      ctx.beginPath();
      ctx.moveTo(0, mid);
      for (let x = 0; x <= w; x++) ctx.lineTo(x, mid - breathEnvelope(heard, ((x / w) * span) % CYCLE) * amp);
      for (let x = w; x >= 0; x--) ctx.lineTo(x, mid + breathEnvelope(heard, ((x / w) * span) % CYCLE) * amp);
      ctx.closePath();
      ctx.fill();
      for (let k = 0; k < 2; k++) {
        const o = k * CYCLE;
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.5;
        for (const t of fine) {
          ctx.beginPath();
          ctx.moveTo(X(o + t), mid - amp * 0.75);
          ctx.lineTo(X(o + t), mid + amp * 0.75);
          ctx.stroke();
        }
        ctx.lineWidth = 3;
        for (const t of coarse) {
          ctx.beginPath();
          ctx.moveTo(X(o + t), mid - amp);
          ctx.lineTo(X(o + t), mid + amp);
          ctx.stroke();
        }
        const tone = (from: number, to: number, ys: number[], color: string, width = 2) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          for (const y of ys) {
            ctx.beginPath();
            ctx.moveTo(X(o + from), mid - y * amp);
            ctx.lineTo(X(o + to), mid - y * amp * 0.94);
            ctx.stroke();
          }
        };
        if (count("wheeze")) tone(INSP + 0.05, INSP + exp, [0.35, 0.6, 0.85], "#7fc9ff");
        if (count("monowheeze")) tone(INSP + 0.05, INSP + exp, [0.6], "#7fc9ff", 3);
        if (count("stridor")) tone(0.1, INSP - 0.05, [0.9], "#ff8a80", 3);
        if (count("rhonchi")) tone(INSP + 0.05, INSP + 1.6, [-0.4, -0.55], "#c9a0ff", 3);
        if (count("rub")) {
          ctx.strokeStyle = "#ffb547";
          ctx.lineWidth = 2;
          for (let t = INSP - 0.45; t < INSP + 0.55; t += 0.07) {
            if (Math.abs(t - INSP) < 0.05) continue;
            ctx.beginPath();
            ctx.moveTo(X(o + t), mid + amp * 0.5);
            ctx.lineTo(X(o + t + 0.04), mid - amp * 0.5);
            ctx.stroke();
          }
        }
      }
      const now = clock.current() % span;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(X(now), 0, 1.5, h);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [heard, clock]);
  return <canvas ref={canvas} className="hr-strip ln-phono" role="img" aria-label={label} />;
}
