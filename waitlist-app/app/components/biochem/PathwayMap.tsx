"use client";

// The metabolic map as one SVG: drag to pan, wheel or buttons to zoom. Enzymes are focusable
// buttons on their arrows. With an enzyme blocked, what builds up is marked ↑ and what runs
// short ↓ (shape and glyph as well as colour).

import { useCallback, useEffect, useRef, useState } from "react";
import { ENZYMES, NODES, nodeById, pathwayById, type Block, type Enzyme, type PathwayId } from "../../../lib/biochem/pathways";

const W = 1360;
const H = 1460;
const NODE_H = 30;
type Box = { x: number; y: number; w: number; h: number };
const FULL: Box = { x: -20, y: 10, w: W + 40, h: H };

const nodeWidth = (name: string) => Math.max(70, name.length * 7.4 + 22);

function geometry(e: Enzyme) {
  const a = nodeById(e.from)!;
  const b = nodeById(e.to)!;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const bend = e.bend ?? 0;
  const mx = (a.x + b.x) / 2 + nx * bend;
  const my = (a.y + b.y) / 2 + ny * bend;
  // Trim the ends so the arrow stops at the node's box.
  const trim = (p: { x: number; y: number; name: string }, tx: number, ty: number) => {
    const hw = nodeWidth(p.name) / 2 + 4;
    const hh = NODE_H / 2 + 4;
    const vx = tx - p.x;
    const vy = ty - p.y;
    const s = Math.min(hw / Math.abs(vx || 1e-6), hh / Math.abs(vy || 1e-6));
    return { x: p.x + vx * Math.min(1, s), y: p.y + vy * Math.min(1, s) };
  };
  const p0 = trim(a, mx, my);
  const p1 = trim(b, mx, my);
  return { d: `M${p0.x},${p0.y} Q${mx * 2 - (p0.x + p1.x) / 2},${my * 2 - (p0.y + p1.y) / 2} ${p1.x},${p1.y}`, lx: mx, ly: my };
}

export default function PathwayMap({
  selected,
  onSelect,
  block,
  hidden,
  zoomTo,
  label,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
  block: Block | null;
  hidden: Set<PathwayId>;
  zoomTo: { id: string; at: number } | null;
  label: string;
}) {
  const [box, setBox] = useState<Box>(FULL);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; box: Box; moved: boolean } | null>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; box: Box; mx: number; my: number } | null>(null);

  const toSvg = useCallback(
    (clientX: number, clientY: number) => {
      const r = svg.current!.getBoundingClientRect();
      // preserveAspectRatio meet: work out the drawn scale.
      const s = Math.min(r.width / box.w, r.height / box.h);
      const ox = (r.width - box.w * s) / 2;
      const oy = (r.height - box.h * s) / 2;
      return { x: box.x + (clientX - r.left - ox) / s, y: box.y + (clientY - r.top - oy) / s, s };
    },
    [box],
  );

  const zoom = useCallback((factor: number, cx?: number, cy?: number) => {
    setBox((b) => {
      const w = Math.min(FULL.w * 1.2, Math.max(260, b.w * factor));
      const h = (w / b.w) * b.h;
      const px = cx ?? b.x + b.w / 2;
      const py = cy ?? b.y + b.h / 2;
      return { x: px - ((px - b.x) * w) / b.w, y: py - ((py - b.y) * h) / b.h, w, h };
    });
  }, []);

  // Open at a readable scale on the top of the map; "Fit" shows all of it.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const el = svg.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width < 10) return;
      const s = r.width < 700 ? 0.7 : 0.9;
      setBox({ x: 0, y: 30, w: r.width / s, h: r.height / s });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Wheel zoom around the pointer (needs a non-passive listener).
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, p.x, p.y);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [toSvg, zoom]);

  // Fly to an enzyme chosen from the list.
  useEffect(() => {
    if (!zoomTo) return;
    const e = ENZYMES.find((x) => x.id === zoomTo.id);
    if (!e) return;
    const g = geometry(e);
    const id = requestAnimationFrame(() => setBox((b) => ({ x: g.lx - 330, y: g.ly - 300, w: 660, h: (660 / b.w) * b.h })));
    return () => cancelAnimationFrame(id);
  }, [zoomTo]);

  const builds = new Set(block?.builds ?? []);
  const lacks = new Set(block?.lacks ?? []);

  return (
    <div className="bc-map">
      <svg
        ref={svg}
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="bc-svg"
        role="group"
        aria-label={label}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("[data-enzyme]")) return;
          touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          try {
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
          } catch {
            /* capture is a nicety: panning still works without it */
          }
          if (touches.current.size === 2) {
            // Two fingers: pinch around their midpoint.
            const [a, b] = [...touches.current.values()];
            const m = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
            pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, box, mx: m.x, my: m.y };
            drag.current = null;
            return;
          }
          drag.current = { x: e.clientX, y: e.clientY, box, moved: false };
        }}
        onPointerMove={(e) => {
          if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const p = pinch.current;
          if (p && touches.current.size === 2) {
            const [a, b] = [...touches.current.values()];
            const f = p.dist / (Math.hypot(a.x - b.x, a.y - b.y) || 1);
            const w = Math.min(FULL.w * 1.2, Math.max(260, p.box.w * f));
            const h = (w / p.box.w) * p.box.h;
            setBox({ x: p.mx - ((p.mx - p.box.x) * w) / p.box.w, y: p.my - ((p.my - p.box.y) * h) / p.box.h, w, h });
            return;
          }
          const d = drag.current;
          if (!d) return;
          const r = svg.current!.getBoundingClientRect();
          const s = Math.min(r.width / d.box.w, r.height / d.box.h);
          const dx = (e.clientX - d.x) / s;
          const dy = (e.clientY - d.y) / s;
          if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true;
          setBox({ ...d.box, x: d.box.x - dx, y: d.box.y - dy });
        }}
        onPointerUp={(e) => {
          touches.current.delete(e.pointerId);
          if (touches.current.size < 2) pinch.current = null;
          drag.current = null;
        }}
        onPointerCancel={(e) => {
          touches.current.delete(e.pointerId);
          pinch.current = null;
          drag.current = null;
        }}
      >
        <defs>
          <marker id="bc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
          </marker>
        </defs>

        {/* arrows */}
        {ENZYMES.map((e) => {
          const g = geometry(e);
          const p = pathwayById(e.pathway);
          const off = hidden.has(e.pathway);
          const on = e.id === selected;
          const blocked = on && block;
          return (
            <path
              key={`p-${e.id}`}
              d={g.d}
              className="bc-edge"
              stroke={p.colour}
              strokeWidth={on ? 4 : 2}
              strokeDasharray={blocked ? "6 5" : e.id === "spill" ? "3 4" : undefined}
              opacity={off ? 0.08 : on || !selected ? 0.95 : 0.4}
              markerEnd="url(#bc-arrow)"
              markerStart={e.reversible ? "url(#bc-arrow)" : undefined}
            />
          );
        })}

        {/* metabolites */}
        {NODES.map((n) => {
          const w = nodeWidth(n.name);
          const up = builds.has(n.id);
          const down = lacks.has(n.id);
          return (
            <g key={n.id} transform={`translate(${n.x},${n.y})`} className="bc-node" data-state={up ? "up" : down ? "down" : undefined}>
              <rect x={-w / 2} y={-NODE_H / 2} width={w} height={NODE_H} rx={NODE_H / 2} />
              <text y={5} textAnchor="middle">
                {n.name}
              </text>
              {(up || down) && (
                <g transform={`translate(${w / 2 + 2},${-NODE_H / 2 - 2})`}>
                  <circle r={11} className={up ? "bc-badge-up" : "bc-badge-down"} />
                  <text y={5} textAnchor="middle" className="bc-badge-text">
                    {up ? "↑" : "↓"}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* enzyme buttons on their arrows */}
        {ENZYMES.filter((e) => e.short).map((e) => {
          const g = geometry(e);
          const off = hidden.has(e.pathway);
          const on = e.id === selected;
          const w = e.short.length * 6.6 + (e.rateLimiting ? 34 : 18);
          return (
            <g
              key={`l-${e.id}`}
              data-enzyme={e.id}
              transform={`translate(${g.lx},${g.ly})`}
              className="bc-enzyme"
              data-on={on || undefined}
              opacity={off ? 0.12 : 1}
              role="button"
              tabIndex={off ? -1 : 0}
              aria-pressed={on}
              aria-label={`${e.name}${e.rateLimiting ? ", rate-limiting" : ""}${e.blocks?.length ? `, ${e.blocks.length} linked ${e.blocks.length === 1 ? "disorder" : "disorders"}` : ""}`}
              onClick={() => onSelect(e.id)}
              onKeyDown={(k) => {
                if (k.key === "Enter" || k.key === " ") {
                  k.preventDefault();
                  onSelect(e.id);
                }
              }}
            >
              <rect x={-w / 2} y={-10} width={w} height={20} rx={4} />
              <text x={e.rateLimiting ? -8 : 0} y={4} textAnchor="middle">
                {e.short}
              </text>
              {e.rateLimiting && (
                <text x={w / 2 - 12} y={4} textAnchor="middle" className="bc-rl">
                  RL
                </text>
              )}
              {e.blocks?.length ? <circle cx={-w / 2} cy={-10} r={4} className="bc-dot" /> : null}
            </g>
          );
        })}
      </svg>
      <div className="bc-zoom" role="group" aria-label="Zoom">
        <button type="button" className="ax-rail-btn" onClick={() => zoom(1 / 1.3)} aria-label="Zoom in">
          +
        </button>
        <button type="button" className="ax-rail-btn" onClick={() => zoom(1.3)} aria-label="Zoom out">
          −
        </button>
        <button type="button" className="ax-rail-btn" onClick={() => setBox(FULL)}>
          Fit
        </button>
      </div>
    </div>
  );
}
