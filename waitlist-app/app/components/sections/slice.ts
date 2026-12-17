// Cut the body's meshes with an axis-aligned plane and return each structure's outline loops
// in 2D, viewed the radiological way: axial from the feet (patient's right on the viewer's
// left, front at the top), sagittal from the patient's left with the front on the left,
// coronal from the front.

import type { BufferGeometry } from "three";
import type { Axis } from "../../../lib/sections/levels";
import type { System } from "../../../lib/anatomy/catalog";

export type Piece = {
  /** Catalog entry id. */
  id: string;
  name: string;
  system: System;
  geometry: BufferGeometry;
  /** Bounds on the cut axis, for skipping meshes the plane misses. */
  lo: [number, number, number];
  hi: [number, number, number];
};

export type Cut = {
  id: string;
  name: string;
  system: System;
  /** Closed or open outlines, 2D points in scene units (screen axes: x right, y down). */
  loops: [number, number][][];
  area: number;
  /** A point well inside the largest loop, for the label. */
  label: [number, number];
};

const AX = { sagittal: 0, axial: 1, coronal: 2 } as const;

/** 3D point on the plane → 2D view coordinates. */
export function project(axis: Axis, rightSign: number, p: [number, number, number]): [number, number] {
  const [x, y, z] = p;
  if (axis === "axial") return [-rightSign * x, -z];
  if (axis === "coronal") return [-rightSign * x, -y];
  return [-z, -y];
}

function shoelace(loop: [number, number][]) {
  let a = 0;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) a += (loop[j][0] + loop[i][0]) * (loop[j][1] - loop[i][1]);
  return a / 2;
}

function inside(pt: [number, number], loop: [number, number][]) {
  let c = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [xi, yi] = loop[i];
    const [xj, yj] = loop[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** A label point inside the loop: the centroid if it is inside, else the best scanline midpoint. */
function labelPoint(loop: [number, number][]): [number, number] {
  let cx = 0;
  let cy = 0;
  for (const p of loop) {
    cx += p[0];
    cy += p[1];
  }
  cx /= loop.length;
  cy /= loop.length;
  if (inside([cx, cy], loop)) return [cx, cy];
  // Scan the horizontal line through the centroid for the widest inside span.
  const xs: number[] = [];
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [xi, yi] = loop[i];
    const [xj, yj] = loop[j];
    if (yi > cy !== yj > cy) xs.push(((xj - xi) * (cy - yi)) / (yj - yi) + xi);
  }
  xs.sort((a, b) => a - b);
  let best: [number, number] = loop[0];
  let w = -1;
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > w) [w, best] = [xs[i + 1] - xs[i], [(xs[i] + xs[i + 1]) / 2, cy]];
  return best;
}

/** Cut one geometry; loops are joined through shared edges so they close exactly. */
function cutGeometry(g: BufferGeometry, k: number, value: number, axis: Axis, rightSign: number): [number, number][][] {
  const pos = g.getAttribute("position").array as Float32Array;
  const idx = g.getIndex()!.array;
  const d = (v: number) => pos[v * 3 + k] - value;
  // Each crossing point is named by its edge (low vertex, high vertex).
  const point = new Map<number, [number, number]>();
  const nb = new Map<number, number[]>();
  const n = pos.length / 3;
  const edge = (a: number, b: number) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = lo * n + hi;
    if (!point.has(key)) {
      const da = d(lo);
      const db = d(hi);
      const t = da / (da - db);
      const p: [number, number, number] = [
        pos[lo * 3] + (pos[hi * 3] - pos[lo * 3]) * t,
        pos[lo * 3 + 1] + (pos[hi * 3 + 1] - pos[lo * 3 + 1]) * t,
        pos[lo * 3 + 2] + (pos[hi * 3 + 2] - pos[lo * 3 + 2]) * t,
      ];
      point.set(key, project(axis, rightSign, p));
    }
    return key;
  };
  const link = (a: number, b: number) => {
    if (a === b) return;
    let la = nb.get(a);
    if (!la) nb.set(a, (la = []));
    la.push(b);
    let lb = nb.get(b);
    if (!lb) nb.set(b, (lb = []));
    lb.push(a);
  };
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i];
    const b = idx[i + 1];
    const c = idx[i + 2];
    const sa = d(a) >= 0;
    const sb = d(b) >= 0;
    const sc = d(c) >= 0;
    if (sa === sb && sb === sc) continue;
    const ends: number[] = [];
    if (sa !== sb) ends.push(edge(a, b));
    if (sb !== sc) ends.push(edge(b, c));
    if (sc !== sa) ends.push(edge(c, a));
    if (ends.length === 2) link(ends[0], ends[1]);
  }
  // Walk the graph into chains.
  const seen = new Set<number>();
  const loops: [number, number][][] = [];
  const start = [...nb.keys()].sort((a, b) => (nb.get(a)!.length === 1 ? -1 : 0) - (nb.get(b)!.length === 1 ? -1 : 0));
  for (const s of start) {
    if (seen.has(s)) continue;
    const loop: [number, number][] = [];
    let cur = s;
    let prev = -1;
    while (cur !== -1 && !seen.has(cur)) {
      seen.add(cur);
      loop.push(point.get(cur)!);
      const next = nb.get(cur)!.find((x) => x !== prev && !seen.has(x));
      prev = cur;
      cur = next ?? -1;
    }
    if (loop.length >= 3) loops.push(loop);
  }
  return loops;
}

export function slice(pieces: Piece[], axis: Axis, value: number, rightSign: number): Cut[] {
  const k = AX[axis];
  const byId = new Map<string, Cut>();
  for (const p of pieces) {
    if (value <= p.lo[k] || value >= p.hi[k]) continue;
    const loops = cutGeometry(p.geometry, k, value, axis, rightSign);
    if (!loops.length) continue;
    let cut = byId.get(p.id);
    if (!cut) byId.set(p.id, (cut = { id: p.id, name: p.name, system: p.system, loops: [], area: 0, label: [0, 0] }));
    cut.loops.push(...loops);
  }
  const out: Cut[] = [];
  for (const c of byId.values()) {
    let big = c.loops[0];
    let bigA = 0;
    let total = 0;
    for (const l of c.loops) {
      const a = Math.abs(shoelace(l));
      total += a;
      if (a > bigA) [bigA, big] = [a, l];
    }
    c.area = total;
    c.label = labelPoint(big);
    out.push(c);
  }
  return out;
}

export function pathOf(loops: [number, number][][]): string {
  return loops.map((l) => "M" + l.map((p) => `${p[0].toFixed(4)} ${p[1].toFixed(4)}`).join("L") + "Z").join("");
}
