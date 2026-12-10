"use client";

import { useEffect, useRef, useState } from "react";
import { LiveBlobmate } from "blobmates/react";
import { CHEER_EVENT, type Cheer } from "../../../lib/games/cheer";

const CREW = [
  { seed: "mochi", pins: { color: "#d4e04a" } },
  { seed: "pip", pins: { color: "#b9a8f5" } },
  { seed: "nori", pins: { color: "#ff9d8a" } },
];

const MOODS: Record<Cheer, string[]> = {
  good: ["happy", "grateful", "joyful"],
  bad: ["sad", "confused", "guilty"],
  win: ["joyful", "excited", "excited"],
  lose: ["sad", "hurt", "stressed"],
};
const COLORS = ["#d4e04a", "#b9a8f5", "#ff9d8a", "#8fc4ff", "#f3c969", "#f2efe9"];

function confetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const w = (canvas.width = window.innerWidth * dpr);
  const h = (canvas.height = window.innerHeight * dpr);
  const bits = Array.from({ length: 150 }, (_, i) => {
    const fromLeft = i % 2 === 0;
    const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
    const speed = (9 + Math.random() * 9) * dpr;
    return {
      x: (fromLeft ? 0.08 : 0.92) * w,
      y: h * 0.92,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      s: (5 + Math.random() * 6) * dpr,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4,
      c: COLORS[i % COLORS.length],
      round: Math.random() < 0.3,
    };
  });
  const start = performance.now();
  const tick = (now: number) => {
    const t = (now - start) / 2800;
    ctx.clearRect(0, 0, w, h);
    if (t >= 1) return;
    for (const b of bits) {
      b.vy += 0.32 * dpr;
      b.vx *= 0.992;
      b.x += b.vx;
      b.y += b.vy;
      b.r += b.vr;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - t) * 2);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      if (b.round) {
        ctx.beginPath();
        ctx.arc(0, 0, b.s / 2, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Three blobs wander along the bottom of every games page and react to how the player is doing. */
export default function BlobCrew() {
  const [moods, setMoods] = useState<string[]>(["happy", "neutral", "happy"]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onCheer = (e: Event) => {
      const kind = (e as CustomEvent<Cheer>).detail;
      setMoods(MOODS[kind]);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMoods(["happy", "neutral", "happy"]), kind === "win" ? 4200 : 2600);
      if (kind === "win" && !reduced && canvas.current) confetti(canvas.current);
    };
    window.addEventListener(CHEER_EVENT, onCheer);
    return () => {
      window.removeEventListener(CHEER_EVENT, onCheer);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <>
      <div className="g-crew" aria-hidden="true">
        {CREW.map((b, i) => (
          <LiveBlobmate
            key={b.seed}
            seed={b.seed}
            pins={b.pins}
            size={72}
            mood={moods[i]}
            motion="idle"
            roam={{ speed: 40 + i * 12 }}
            style={{ position: "absolute", inset: 0 }}
          />
        ))}
      </div>
      <canvas ref={canvas} className="g-confetti" aria-hidden="true" />
    </>
  );
}
