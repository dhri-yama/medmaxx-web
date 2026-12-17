// The acid–base map: pCO2 across, HCO3 up, pH isopleths from Henderson–Hasselbalch, and the
// band each simple disorder should fall in once compensated. The patient's gas is the dot.

import { hco3For, type Gas } from "../../../lib/abg/abg";

const W = 640;
const H = 460;
const PAD = { l: 52, r: 18, t: 18, b: 44 };
const P0 = 10, P1 = 100, H0 = 0, H1 = 50;
const X = (p: number) => PAD.l + ((p - P0) / (P1 - P0)) * (W - PAD.l - PAD.r);
const Y = (h: number) => H - PAD.b - ((h - H0) / (H1 - H0)) * (H - PAD.t - PAD.b);

/** A band ±2 around a line given as hco3(pco2) or pco2(hco3), as an SVG path. */
function band(points: [number, number][], spread: [number, number]) {
  const up = points.map(([p, h]) => `${X(p + spread[0])},${Y(h + spread[1])}`);
  const down = points.map(([p, h]) => `${X(p - spread[0])},${Y(h - spread[1])}`).reverse();
  return `M${up.join("L")}L${down.join("L")}Z`;
}
const range = (a: number, b: number, n = 12) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

const BANDS = [
  { id: "macid", name: "Metabolic acidosis", color: "#ff8a80", d: band(range(4, 24).map((h) => [1.5 * h + 8, h]), [2, 0]), label: [17, 7] },
  { id: "malk", name: "Metabolic alkalosis", color: "#ffd166", d: band(range(24, 45).map((h) => [0.7 * h + 21, h]), [2, 0]), label: [56, 44] },
  { id: "aracid", name: "Acute respiratory acidosis", color: "#7fc9ff", d: band(range(40, 95).map((p) => [p, 24 + (p - 40) / 10]), [0, 2]), label: [84, 24.5] },
  { id: "cracid", name: "Chronic respiratory acidosis", color: "#b9a8f5", d: band(range(40, 85).map((p) => [p, 24 + (3.5 * (p - 40)) / 10]), [0, 2]), label: [72, 39] },
  { id: "aralk", name: "Acute respiratory alkalosis", color: "#8fd18a", d: band(range(14, 40).map((p) => [p, 24 - (2 * (40 - p)) / 10]), [0, 2]), label: [14, 22] },
  { id: "cralk", name: "Chronic respiratory alkalosis", color: "#5fd1c4", d: band(range(16, 40).map((p) => [p, 24 - (5 * (40 - p)) / 10]), [0, 2]), label: [16, 11] },
] as const;

const ISO = [7.0, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7];

export default function AcidBaseMap({ gas, ph, label, hidePoint = false }: { gas: Gas; ph: number; label: string; hidePoint?: boolean }) {
  const px = X(Math.min(P1, Math.max(P0, gas.pco2)));
  const py = Y(Math.min(H1, Math.max(H0, gas.hco3)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="abg-svg" role="img" aria-label={label}>
      <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.14)" />
      {ISO.map((v) => {
        const pts = range(P0, P1, 40)
          .map((p) => [p, hco3For(v, p)] as const)
          .filter(([, h]) => h <= H1 + 2);
        if (pts.length < 2) return null;
        const last = pts[pts.length - 1];
        return (
          <g key={v}>
            <path d={`M${pts.map(([p, h]) => `${X(p)},${Y(Math.min(h, H1))}`).join("L")}`} fill="none" stroke={v === 7.4 ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.16)"} strokeDasharray={v === 7.4 ? undefined : "3 4"} />
            <text x={X(last[0]) + 3} y={Y(Math.min(last[1], H1)) + (last[1] > H1 ? 12 : -3)} className="abg-iso">
              pH {v.toFixed(1)}
            </text>
          </g>
        );
      })}
      {BANDS.map((b) => (
        <g key={b.id}>
          <path d={b.d} fill={b.color} fillOpacity={0.22} stroke={b.color} strokeOpacity={0.6} />
          <text x={X(b.label[0])} y={Y(b.label[1])} className="abg-band" fill={b.color}>
            {b.name}
          </text>
        </g>
      ))}
      <rect x={X(35)} y={Y(26)} width={X(45) - X(35)} height={Y(22) - Y(26)} fill="none" stroke="#fff" strokeWidth={1.5} />
      <text x={X(45) + 4} y={Y(22) + 12} className="abg-band" fill="#fff">
        Normal
      </text>
      {[20, 40, 60, 80, 100].map((p) => (
        <text key={p} x={X(p)} y={H - PAD.b + 16} className="abg-tick" textAnchor="middle">
          {p}
        </text>
      ))}
      {[0, 10, 20, 30, 40, 50].map((h) => (
        <text key={h} x={PAD.l - 8} y={Y(h) + 4} className="abg-tick" textAnchor="end">
          {h}
        </text>
      ))}
      <text x={(W + PAD.l) / 2} y={H - 6} className="abg-axis" textAnchor="middle">
        pCO2 (mmHg)
      </text>
      <text x={14} y={(H - PAD.b) / 2} className="abg-axis" textAnchor="middle" transform={`rotate(-90 14 ${(H - PAD.b) / 2})`}>
        HCO3 (mmol/L)
      </text>
      {!hidePoint && (
        <g>
          <circle cx={px} cy={py} r={12} fill="rgba(255,255,255,0.15)" />
          <circle cx={px} cy={py} r={6} fill="#fff" stroke="#000" strokeWidth={2} />
          <text x={px + 12} y={py - 10} className="abg-dot">
            pH {ph.toFixed(2)}
          </text>
        </g>
      )}
    </svg>
  );
}
