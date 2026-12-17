"use client";

// The Wiggers diagram (ECG, left heart pressures and the phonocardiogram through one cycle)
// and the pressure-volume loop, with a cursor that follows the beating heart.

import { useEffect, useRef, type RefObject } from "react";
import { gainAt, haemo, murmurAt, murmursOf, RR, snaps, type Breath, type Lesion, type Move, type SiteId } from "../../../lib/heart/murmurs";
import { voltage, type Timeline } from "../../../lib/heart/rhythms";
import type { Clock } from "./HeartScene";
import { snapGain } from "./sound";

const R0 = 0.26; // first R wave of the sinus timeline
const START = -0.12; // the chart begins just before the R wave

const COL = { lv: "#b9a8f5", ao: "#ff6b5e", la: "#f2cf5b", grid: "rgba(255,255,255,0.08)", text: "rgba(255,255,255,0.62)", ecg: "rgba(255,255,255,0.75)", phono: "#9fd0e6", grad: "rgba(255,107,94,0.22)", gradLa: "rgba(242,207,91,0.22)" };

function hash(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Props = { lesion: Lesion; site: SiteId; move: Move; breath: Breath; clock: RefObject<Clock>; timeline: Timeline; label: string; pvLabel: string };

export default function MurmurCharts({ lesion, site, move, breath, clock, timeline, label, pvLabel }: Props) {
  const wig = useRef<HTMLCanvasElement>(null);
  const pv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const prep = (c: HTMLCanvasElement) => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    };
    const snd = snaps(lesion, move, breath);
    const mur = murmursOf(lesion, move);
    const g = gainAt(lesion, site, move, breath);
    const N = 260;
    const samples = Array.from({ length: N }, (_, i) => {
      const u = START + (i / (N - 1)) * RR;
      return { u, ...haemo(lesion, u) };
    });
    const top = Math.max(140, lesion.p.lvPeak + 20);

    const draw = () => {
      const now = clock.current?.t ?? 0;
      const uNow = (((now - R0 - START) % RR) + RR) % RR + START;

      if (wig.current) {
        const { ctx, w, h } = prep(wig.current);
        const ecgH = h * 0.16;
        const pTop = ecgH + 4;
        const pH = h * 0.58;
        const phTop = pTop + pH + 6;
        const phH = h - phTop - 2;
        const X = (u: number) => ((u - START) / RR) * w;
        const Y = (mm: number) => pTop + pH - (mm / top) * pH;
        ctx.font = "500 10px system-ui, sans-serif";
        // grid
        ctx.strokeStyle = COL.grid;
        ctx.lineWidth = 1;
        for (const mm of [0, 50, 100, 150, 200]) {
          if (mm > top) break;
          ctx.beginPath();
          ctx.moveTo(0, Y(mm));
          ctx.lineTo(w, Y(mm));
          ctx.stroke();
        }
        ctx.fillStyle = COL.text;
        ctx.fillText("mmHg", 3, pTop + 10);
        // ECG
        ctx.strokeStyle = COL.ecg;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const u = samples[i].u;
          const y = ecgH * 0.6 - voltage(timeline, R0 + RR + u) * ecgH * 0.4;
          if (i) ctx.lineTo(X(u), y);
          else ctx.moveTo(X(u), y);
        }
        ctx.stroke();
        // gradients: LV over aorta in systole, LA over LV in diastole
        for (const [hi, lo, col] of [
          ["lv", "ao", COL.grad],
          ["la", "lv", COL.gradLa],
        ] as const) {
          ctx.fillStyle = col;
          for (let i = 1; i < N; i++) {
            const a = samples[i - 1];
            const b = samples[i];
            const ok = hi === "lv" ? b.u > 0.09 && b.u < 0.36 && b.lv - b.ao > 8 : !!lesion.p.slowFill && (b.u > 0.42 || b.u < 0) && b.la - b.lv > 4;
            if (!ok) continue;
            ctx.beginPath();
            ctx.moveTo(X(a.u), Y(a[hi]));
            ctx.lineTo(X(b.u), Y(b[hi]));
            ctx.lineTo(X(b.u), Y(b[lo]));
            ctx.lineTo(X(a.u), Y(a[lo]));
            ctx.fill();
          }
        }
        for (const k of ["la", "ao", "lv"] as const) {
          ctx.strokeStyle = COL[k];
          ctx.lineWidth = 2;
          ctx.beginPath();
          samples.forEach((s, i) => (i ? ctx.lineTo(X(s.u), Y(s[k])) : ctx.moveTo(X(s.u), Y(s[k]))));
          ctx.stroke();
        }
        // legend
        let lx = w - 150;
        for (const [k, t] of [
          ["lv", "LV"],
          ["ao", "Aorta"],
          ["la", "LA"],
        ] as const) {
          ctx.fillStyle = COL[k];
          ctx.fillRect(lx, pTop + 4, 10, 3);
          ctx.fillStyle = COL.text;
          ctx.fillText(t, lx + 14, pTop + 9);
          lx += t.length * 6 + 26;
        }
        // phonocardiogram
        const mid = phTop + phH / 2;
        ctx.strokeStyle = COL.grid;
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(w, mid);
        ctx.stroke();
        ctx.strokeStyle = COL.phono;
        ctx.lineWidth = 1;
        const cols = Math.floor(w / 2);
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const u = START + (i / cols) * RR;
          let a = 0;
          for (const m of mur) a = Math.max(a, murmurAt(m, ((u % RR) + RR) % RR) * m.loud * g);
          if (a < 0.02) continue;
          const amp = a * (phH / 2) * (0.55 + 0.45 * hash(i)) * 0.8;
          ctx.moveTo(i * 2, mid - amp);
          ctx.lineTo(i * 2, mid + amp);
        }
        ctx.stroke();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = "#f4efe6";
        for (const s of snd) {
          const u = s.at > RR + START ? s.at - RR : s.at;
          const amp = Math.min(1, snapGain(s, site)) * (phH / 2) * 0.95;
          ctx.beginPath();
          ctx.moveTo(X(u), mid - amp);
          ctx.lineTo(X(u), mid + amp);
          ctx.stroke();
          ctx.fillStyle = COL.text;
          if (amp > 4) ctx.fillText(s.kind, X(u) + 3, phTop + 9);
        }
        // cursor
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(X(uNow), 0);
        ctx.lineTo(X(uNow), h);
        ctx.stroke();
      }

      if (pv.current) {
        const { ctx, w, h } = prep(pv.current);
        const pad = 22;
        const vMax = 240;
        const X = (v: number) => pad + (v / vMax) * (w - pad - 6);
        const Y = (mm: number) => h - pad - (mm / top) * (h - pad - 8);
        ctx.strokeStyle = COL.grid;
        ctx.beginPath();
        ctx.moveTo(pad, 6);
        ctx.lineTo(pad, h - pad);
        ctx.lineTo(w - 4, h - pad);
        ctx.stroke();
        ctx.fillStyle = COL.text;
        ctx.font = "500 10px system-ui, sans-serif";
        ctx.fillText("Volume (ml)", w - 66, h - 8);
        ctx.save();
        ctx.translate(10, h / 2 + 30);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("LV pressure", 0, 0);
        ctx.restore();
        ctx.strokeStyle = COL.lv;
        ctx.lineWidth = 2;
        ctx.beginPath();
        samples.forEach((s, i) => (i ? ctx.lineTo(X(s.v), Y(s.lv)) : ctx.moveTo(X(s.v), Y(s.lv))));
        ctx.closePath();
        ctx.stroke();
        const cur = haemo(lesion, uNow);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(X(cur.v), Y(cur.lv), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = COL.text;
        ctx.textAlign = "right";
        ctx.fillText(`ESV ${lesion.p.esv}`, X(lesion.p.esv) - 4, Y(lesion.p.lvPeak * 0.55));
        ctx.textAlign = "left";
        ctx.fillText(`EDV ${lesion.p.edv}`, X(lesion.p.edv) + 4, Y(lesion.p.lvEdp) - 4);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [lesion, site, move, breath, clock, timeline]);

  return (
    <div className="mu-charts">
      <canvas ref={wig} className="mu-wiggers" role="img" aria-label={label} />
      <canvas ref={pv} className="mu-pv" role="img" aria-label={pvLabel} />
    </div>
  );
}
