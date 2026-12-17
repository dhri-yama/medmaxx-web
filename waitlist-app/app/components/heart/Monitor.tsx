"use client";

// Lead II on ECG paper, sweeping like a bedside monitor: 25 mm/s and 10 mm/mV, small squares
// 0.04 s and 0.1 mV, large squares 0.2 s and 0.5 mV. Heart sounds S1 and S2 are marked below.

import { useEffect, useRef, type RefObject } from "react";
import { sounds, voltage, type Timeline } from "../../../lib/heart/rhythms";
import type { Clock } from "./HeartScene";

const WINDOW = 4.8; // seconds across the strip

export default function Monitor({ timeline, clock, label }: { timeline: Timeline; clock: RefObject<Clock>; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const marks = sounds(timeline);
    let raf = 0;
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
      const pxs = w / WINDOW; // pixels per second
      const pxmv = pxs * 0.4; // 10 mm/mV at 25 mm/s
      const base = h * 0.58;
      // Paper.
      ctx.lineWidth = 1;
      for (let i = 0, x = 0; x <= w; i++, x = i * pxs * 0.04) {
        ctx.strokeStyle = i % 5 === 0 ? "rgba(255,138,128,0.22)" : "rgba(255,138,128,0.08)";
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
        ctx.stroke();
      }
      for (let i = -20; i <= 20; i++) {
        const y = base - i * pxmv * 0.1;
        if (y < 0 || y > h) continue;
        ctx.strokeStyle = i % 5 === 0 ? "rgba(255,138,128,0.22)" : "rgba(255,138,128,0.08)";
        ctx.beginPath();
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
        ctx.stroke();
      }
      // Trace: the sweep writes over the old trace, with a short gap ahead of it.
      const now = clock.current.t;
      const sweep = ((now % WINDOW) + WINDOW) % WINDOW;
      const gap = 0.12;
      ctx.strokeStyle = "#8fd18a";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      let pen = false;
      for (let x = 0; x <= w; x += 1) {
        const at = x / pxs;
        let back = sweep - at;
        if (back < 0) back += WINDOW;
        if (back > WINDOW - gap) {
          pen = false;
          continue;
        }
        const t = now - back;
        const y = base - voltage(timeline, t) * pxmv;
        if (pen) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        pen = true;
      }
      ctx.stroke();
      // Sweep head.
      const hx = sweep * pxs;
      ctx.fillStyle = "#d9ffd4";
      ctx.beginPath();
      ctx.arc(hx, base - voltage(timeline, now) * pxmv, 3, 0, Math.PI * 2);
      ctx.fill();
      // Heart sounds.
      ctx.font = "600 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      const L = timeline.length;
      for (const [list, name] of [
        [marks.s1, "S1"],
        [marks.s2, "S2"],
      ] as const) {
        for (const s of list) {
          for (let k = Math.floor((now - WINDOW) / L) - 1; k <= Math.floor(now / L) + 1; k++) {
            const t = s + k * L;
            const back = now - t;
            if (back < 0 || back > WINDOW - gap) continue;
            let x = (sweep - back) * pxs;
            if (x < 0) x += w;
            ctx.fillStyle = name === "S1" ? "rgba(185,168,245,0.9)" : "rgba(185,168,245,0.6)";
            ctx.fillText(name, x, h - 8);
          }
        }
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [timeline, clock]);

  return <canvas ref={canvas} className="hr-strip" role="img" aria-label={label} />;
}
