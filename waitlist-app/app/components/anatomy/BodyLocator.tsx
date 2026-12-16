"use client";

import { useEffect, useRef, useState } from "react";
import { loadManifest, type Manifest } from "./models";

const W = 64;
const H = 150;

/** The body model's manifest (it carries a front-view outline of every part). */
function useBodyManifest(): Manifest | null {
  const [body, setBody] = useState<Manifest | null>(null);
  useEffect(() => {
    let live = true;
    loadManifest("body").then(
      (m) => {
        if (live) setBody(m);
      },
      () => {
        if (live) setBody(null);
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return body;
}

/**
 * A small front view of the whole body, drawn from the body model itself,
 * with the chosen parts lit in lavender: shows where something sits in the body.
 */
export default function BodyLocator({ lit, label }: { lit: string[]; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useBodyManifest();

  useEffect(() => {
    const el = canvas.current;
    if (!el || !body) return;
    const dpr = window.devicePixelRatio || 1;
    el.width = W * dpr;
    el.height = H * dpr;
    const g = el.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of body.parts) {
      for (let i = 1; i < (p.outline?.length ?? 0); i += 2) {
        minY = Math.min(minY, p.outline![i]);
        maxY = Math.max(maxY, p.outline![i]);
      }
    }
    if (!Number.isFinite(minY)) return;
    const s = (H - 8) / (maxY - minY);
    const X = (x: number) => W / 2 + x * s;
    const Y = (y: number) => H - 4 - (y - minY) * s;

    const on = new Set(lit);
    const draw = (hit: boolean) => {
      g.fillStyle = hit ? "#b9a8f5" : "rgba(242, 239, 233, 0.16)";
      if (hit) {
        g.shadowColor = "rgba(185, 168, 245, 0.75)";
        g.shadowBlur = 4;
      }
      for (const p of body.parts) {
        if (on.has(p.fma) !== hit || !p.outline) continue;
        for (let i = 0; i < p.outline.length; i += 2) {
          g.beginPath();
          g.arc(X(p.outline[i]), Y(p.outline[i + 1]), hit ? 1.6 : 1.9, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.shadowBlur = 0;
    };
    draw(false);
    draw(true);
  }, [body, lit]);

  return (
    <figure className="ax-locator">
      <canvas ref={canvas} style={{ width: W, height: H }} role="img" aria-label={`Where it is in the body: ${label}`} />
      <figcaption>{label}</figcaption>
    </figure>
  );
}
