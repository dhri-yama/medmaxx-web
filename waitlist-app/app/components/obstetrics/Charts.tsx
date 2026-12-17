"use client";

// Small SVG charts for the obstetrics simulator: the partograph (cervical dilatation and
// descent against time, with alert and action lines) and the vaginal examination view (the
// head as the examining fingers meet it: sutures, fontanelles and the position's name).

import { fifthsFromStation, positionName, type Key, type Scenario } from "../../../lib/obstetrics/labour";

/* ---------- partograph ---------- */

const W = 340;
const H = 220;
const PAD = { l: 34, r: 12, t: 20, b: 30 };
const HOURS = 12;
const x = (h: number) => PAD.l + (Math.min(h, HOURS) / HOURS) * (W - PAD.l - PAD.r);
const y = (cm: number) => H - PAD.b - (cm / 10) * (H - PAD.t - PAD.b);

/** Where progress stands against the lines. */
export function partographStatus(hours: number, dilatation: number): "ok" | "alert" | "action" | "second" {
  if (dilatation >= 10) return "second";
  if (hours >= 4 && dilatation < hours) return "action";
  if (dilatation < 4 + hours - 0.15) return "alert";
  return "ok";
}

export function Partograph({ scenario, pose }: { scenario: Scenario; pose: Key }) {
  const seen = scenario.keys.filter((k) => k.hours <= pose.hours + 1e-6);
  const trail = [...seen.map((k) => [k.hours, k.dilatation] as const), [pose.hours, pose.dilatation] as const];
  const status = partographStatus(pose.hours, pose.dilatation);
  const words = {
    ok: "Left of the alert line: normal progress.",
    alert: "Right of the alert line: progress is slow. Review and look for a cause.",
    action: "Past the action line: decide on intervention now.",
    second: "Fully dilated: second stage of labour.",
  }[status];
  return (
    <figure className="ob-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="ob-parto-title ob-parto-desc">
        <title id="ob-parto-title">Partograph</title>
        <desc id="ob-parto-desc">
          Cervical dilatation {pose.dilatation.toFixed(1)} centimetres at {pose.hours.toFixed(1)} hours. {words}
        </desc>
        {/* grid */}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`h${i}`} x1={PAD.l} x2={W - PAD.r} y1={y(i)} y2={y(i)} className="ob-grid" />
        ))}
        {Array.from({ length: HOURS + 1 }, (_, i) => (
          <line key={`v${i}`} y1={PAD.t} y2={H - PAD.b} x1={x(i)} x2={x(i)} className="ob-grid" />
        ))}
        {[0, 4, 6, 8, 10].map((c) => (
          <text key={c} x={PAD.l - 8} y={y(c) + 4} className="ob-axis" textAnchor="end">
            {c}
          </text>
        ))}
        {[0, 2, 4, 6, 8, 10, 12].map((h) => (
          <text key={h} x={x(h)} y={H - PAD.b + 16} className="ob-axis" textAnchor="middle">
            {h}
          </text>
        ))}
        <text x={W - PAD.r} y={H - 2} className="ob-axis" textAnchor="end">
          hours of active labour
        </text>
        <text x={PAD.l - 8} y={PAD.t - 10} className="ob-axis" textAnchor="end">
          cm
        </text>
        {/* alert and action lines */}
        <line x1={x(0)} y1={y(4)} x2={x(6)} y2={y(10)} className="ob-alert" />
        <line x1={x(4)} y1={y(4)} x2={x(10)} y2={y(10)} className="ob-action" />
        <text x={x(5.6) - 4} y={y(10) - 2} className="ob-axis ob-axis--strong" textAnchor="end">
          Alert
        </text>
        <text x={x(10) + 2} y={y(10) + 12} className="ob-axis ob-axis--strong" textAnchor="start">
          Action
        </text>
        {/* dilatation trail */}
        <polyline points={trail.map(([h, d]) => `${x(h)},${y(d)}`).join(" ")} className="ob-trail" />
        {seen.map((k, i) => (
          <g key={i} transform={`translate(${x(k.hours)},${y(k.dilatation)})`} className="ob-x">
            <line x1={-4} y1={-4} x2={4} y2={4} />
            <line x1={-4} y1={4} x2={4} y2={-4} />
          </g>
        ))}
        {seen.map((k, i) => (
          <circle key={`o${i}`} cx={x(k.hours)} cy={y(fifthsFromStation(k.station) * 2)} r={3.5} className="ob-o" />
        ))}
        <circle cx={x(pose.hours)} cy={y(pose.dilatation)} r={5} className="ob-now" />
      </svg>
      <figcaption className="ob-chart-cap" data-status={status}>
        <span className="ob-legend">
          <span className="ob-key-x" aria-hidden="true">×</span> dilatation
          <span className="ob-key-o" aria-hidden="true">○</span> head, fifths above the brim
        </span>
        <span className="ob-chart-status">{words}</span>
      </figcaption>
    </figure>
  );
}

/* ---------- vaginal examination view ---------- */

/**
 * The head seen from below, as on vaginal examination with the woman on her back: the
 * symphysis at the top, her left on the viewer's right. The sagittal suture points from the
 * anterior fontanelle (diamond) to the posterior (triangle, at the occiput).
 */
export function ExamView({ pose }: { pose: Key }) {
  const S = 220;
  const c = S / 2;
  const θ = (pose.occiput * Math.PI) / 180;
  // Unit vector towards the occiput on screen: anterior is up, mother's left is right.
  const ox = Math.sin(θ);
  const oy = -Math.cos(θ);
  // Flexion brings the posterior fontanelle to the centre; deflexion the anterior one.
  const flex = Math.max(-1, Math.min(1, pose.flexion / 30));
  const shift = 22 * flex;
  const hx = c - ox * shift;
  const hy = c - oy * shift;
  const L = 58;
  const post = { x: hx + ox * L, y: hy + oy * L };
  const ant = { x: hx - ox * L, y: hy - oy * L };
  const angle = (Math.atan2(oy, ox) * 180) / Math.PI;
  const name = positionName(pose.occiput);
  const born = pose.station > 6;
  const fontanelleNote =
    flex > 0.6 ? "Well flexed: posterior fontanelle near the centre." : flex < 0.3 ? "Deflexed: anterior fontanelle easily felt." : "Partly flexed.";
  return (
    <figure className="ob-chart">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-labelledby="ob-exam-title ob-exam-desc" className="ob-exam">
        <title id="ob-exam-title">Vaginal examination view</title>
        <desc id="ob-exam-desc">
          {born ? "The head is born." : `${name.long}. ${fontanelleNote}`}
        </desc>
        <defs>
          <clipPath id="ob-exam-clip">
            <circle cx={c} cy={c} r={96} />
          </clipPath>
        </defs>
        <circle cx={c} cy={c} r={96} className="ob-ring" />
        <text x={c} y={18} className="ob-axis ob-axis--strong" textAnchor="middle">
          Symphysis
        </text>
        <text x={c} y={S - 6} className="ob-axis" textAnchor="middle">
          Sacrum
        </text>
        <text x={8} y={c + 4} className="ob-axis">
          R
        </text>
        <text x={S - 8} y={c + 4} className="ob-axis" textAnchor="end">
          L
        </text>
        {!born && (
          <g clipPath="url(#ob-exam-clip)">
            <ellipse cx={hx} cy={hy} rx={86} ry={70} transform={`rotate(${angle} ${hx} ${hy})`} className="ob-scalp" />
            <line x1={ant.x} y1={ant.y} x2={post.x} y2={post.y} className="ob-suture" />
            {/* lambdoid sutures from the posterior fontanelle */}
            {[-1, 1].map((s) => {
              const a = Math.atan2(oy, ox) + s * 0.75;
              return <line key={s} x1={post.x} y1={post.y} x2={post.x + Math.cos(a) * 44} y2={post.y + Math.sin(a) * 44} className="ob-suture" />;
            })}
            {/* coronal sutures from the anterior fontanelle */}
            {[-1, 1].map((s) => {
              const a = Math.atan2(-oy, -ox) + s * 1.35;
              return <line key={`c${s}`} x1={ant.x} y1={ant.y} x2={ant.x + Math.cos(a) * 52} y2={ant.y + Math.sin(a) * 52} className="ob-suture" />;
            })}
            <polygon
              points={`${post.x + ox * 9},${post.y + oy * 9} ${post.x - ox * 6 - oy * 8},${post.y - oy * 6 + ox * 8} ${post.x - ox * 6 + oy * 8},${post.y - oy * 6 - ox * 8}`}
              className="ob-font"
            />
            <polygon
              points={`${ant.x - ox * 15},${ant.y - oy * 15} ${ant.x - oy * 9},${ant.y + ox * 9} ${ant.x + ox * 12},${ant.y + oy * 12} ${ant.x + oy * 9},${ant.y - ox * 9}`}
              className="ob-font"
            />
          </g>
        )}
      </svg>
      <figcaption className="ob-chart-cap">
        <span className="ob-pos">{born ? "Born" : name.short}</span>
        <span>{born ? "The head is delivered; see restitution and external rotation." : `${name.long}. ${fontanelleNote}`}</span>
      </figcaption>
    </figure>
  );
}
