"use client";

// A printed 12-lead ECG of the current rhythm: the standard 3 × 4 layout (I, aVR, V1, V4 /
// II, aVL, V2, V5 / III, aVF, V3, V6), 2.5 s per lead, with a 10 s lead II rhythm strip under it.
// 25 mm/s, 10 mm/mV, a 1 mV calibration pulse at the start of each row.

import { useEffect, useRef } from "react";
import { voltage, type Lead, type Timeline } from "../../../lib/heart/rhythms";

const ROWS: Lead[][] = [
  ["I", "aVR", "V1", "V4"],
  ["II", "aVL", "V2", "V5"],
  ["III", "aVF", "V3", "V6"],
];
const SECONDS = 10;
const MM = 5; // px per mm at the drawn size; the canvas scales to fit
const W = SECONDS * 25 * MM + 6 * MM; // 10 s plus the calibration pulse
const ROW_H = 30 * MM;
const H = ROW_H * 4 + 4 * MM;

function draw(ctx: CanvasRenderingContext2D, tl: Timeline, light: boolean) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = light ? "#fff8f6" : "#0d0b0b";
  ctx.fillRect(0, 0, W, H);
  // Paper: 1 mm and 5 mm squares.
  for (let x = 0, i = 0; x <= W; x += MM, i++) {
    ctx.strokeStyle = i % 5 === 0 ? "rgba(255,120,110,0.38)" : "rgba(255,120,110,0.13)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0, i = 0; y <= H; y += MM, i++) {
    ctx.strokeStyle = i % 5 === 0 ? "rgba(255,120,110,0.38)" : "rgba(255,120,110,0.13)";
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  const px = 25 * MM; // per second
  const pmv = 10 * MM; // per mV
  const ink = light ? "#161212" : "#e9f4e6";
  ctx.lineJoin = "round";
  ctx.font = `600 ${3.4 * MM}px system-ui, sans-serif`;
  const x0 = 6 * MM;
  const row = (lead: Lead | null, y: number, from: number, to: number, xs: number) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= (to - from) * px; x += 1) {
      const t = from + x / px + 3; // skip the first seconds so every loop is steady
      const v = voltage(tl, t, lead ?? "II");
      const yy = y - v * pmv;
      if (x === 0) ctx.moveTo(xs + x, yy);
      else ctx.lineTo(xs + x, yy);
    }
    ctx.stroke();
  };
  const cal = (y: number) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(MM, y);
    ctx.lineTo(2 * MM, y);
    ctx.lineTo(2 * MM, y - pmv);
    ctx.lineTo(4 * MM, y - pmv);
    ctx.lineTo(4 * MM, y);
    ctx.lineTo(5 * MM, y);
    ctx.stroke();
  };
  ROWS.forEach((leads, r) => {
    const y = ROW_H * r + ROW_H * 0.6;
    cal(y);
    leads.forEach((lead, c) => {
      const xs = x0 + c * 2.5 * px;
      row(lead, y, c * 2.5, (c + 1) * 2.5, xs);
      ctx.fillStyle = ink;
      ctx.fillText(lead, xs + 1.5 * MM, ROW_H * r + 5 * MM);
      if (c > 0) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(xs, y - 2 * MM);
        ctx.lineTo(xs, y + 2 * MM);
        ctx.stroke();
      }
    });
  });
  const y = ROW_H * 3 + ROW_H * 0.6;
  cal(y);
  row("II", y, 0, SECONDS, x0);
  ctx.fillStyle = ink;
  ctx.fillText("II", x0 + 1.5 * MM, ROW_H * 3 + 5 * MM);
  ctx.font = `500 ${2.8 * MM}px system-ui, sans-serif`;
  ctx.fillText("25 mm/s · 10 mm/mV", W - 40 * MM, H - 2 * MM);
}

export default function TwelveLead({ timeline, label }: { timeline: Timeline; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const light = document.documentElement.dataset.paper === "light";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = W * dpr;
    el.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(ctx, timeline, light);
  }, [timeline]);
  return <canvas ref={canvas} className="tl-paper" style={{ aspectRatio: `${W} / ${H}` }} role="img" aria-label={label} />;
}
