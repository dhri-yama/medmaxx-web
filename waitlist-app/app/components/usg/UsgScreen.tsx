"use client";

// The ultrasound screen: the picture from beam.ts, with depth marks, the orientation marker and
// (when on) labels for what the beam is passing through.

import { useEffect, useRef } from "react";
import type { UsCondition } from "../../../lib/usg/usg";
import type { Parts } from "../body/stage";
import { render, SCREEN, toScreen, type Picture, type Pose } from "./beam";

type Props = { parts: Parts; pose: Pose; cond: UsCondition; depth: number; gain: number; labels: boolean; title: string; description: string; onPicture?: (p: Picture) => void };

function draw(canvas: HTMLCanvasElement, work: HTMLCanvasElement, props: Props) {
  const wctx = work.getContext("2d", { willReadFrequently: true });
  const ctx = canvas.getContext("2d");
  if (!wctx || !ctx) return null;
  const pic = render(props.parts, props.pose, props.cond, props.depth, wctx, props.gain);
  canvas.width = SCREEN.w;
  canvas.height = SCREEN.h;
  ctx.putImageData(pic.image, 0, 0);
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  // Depth marks every 2 cm on the right.
  const right = SCREEN.w - 30;
  for (let cmv = 0; cmv <= props.depth; cmv += 2) {
    const y = pic.apexY + (cmv + 3) * pic.scale;
    ctx.fillRect(right, y, cmv % 4 === 0 ? 8 : 5, 1.5);
    if (cmv % 4 === 0 && cmv > 0) ctx.fillText(`${cmv}`, right + 11, y + 4);
  }
  ctx.fillText("cm", right + 6, 14);
  // Orientation marker: the side of the screen that matches the probe's marker.
  ctx.fillStyle = "#b9a8f5";
  ctx.beginPath();
  const [mx, my] = toScreen(pic, -(3 + props.depth) * Math.sin((32 * Math.PI) / 180) * 0.32, -0.6);
  ctx.arc(mx, my, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillText(props.title, 12, SCREEN.h - 12);
  if (props.labels) {
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    const boxes: [number, number, number, number][] = [];
    for (const l of pic.labels) {
      const [x, y0] = toScreen(pic, l.a, l.b);
      const w = ctx.measureText(l.text).width;
      const tx = Math.min(SCREEN.w - w - 40, Math.max(6, x - w / 2));
      let y = y0;
      // Step down past any label already drawn there.
      for (let k = 0; k < 6 && boxes.some(([bx, by, bw]) => tx < bx + bw + 6 && bx < tx + w + 6 && Math.abs(by - y) < 20); k++) y += 20;
      boxes.push([tx, y, w, 18]);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(tx - 4, y - 9, w + 8, 18);
      ctx.fillStyle = "#ffd166";
      ctx.fillText(l.text, tx, y);
    }
    ctx.textBaseline = "alphabetic";
  }
  return pic;
}

export default function UsgScreen(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const work = useRef<HTMLCanvasElement | null>(null);
  const { parts, pose, cond, depth, gain, labels, title, onPicture } = props;
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    if (!work.current) work.current = document.createElement("canvas");
    const raf = requestAnimationFrame(() => {
      const pic = draw(c, work.current!, { parts, pose, cond, depth, gain, labels, title, description: "" });
      if (pic) onPicture?.(pic);
    });
    return () => cancelAnimationFrame(raf);
  }, [parts, pose, cond, depth, gain, labels, title, onPicture]);
  return <canvas ref={canvas} className="us-screen" width={SCREEN.w} height={SCREEN.h} role="img" aria-label={props.description} />;
}
