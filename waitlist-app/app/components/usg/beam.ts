// The ultrasound picture, made from the real meshes. The probe's plane cuts every structure;
// the outlines are filled into a tissue map; then each beam line is walked from the probe face
// down, picking up echoes, losing energy with depth, throwing a shadow behind bone, stones and gas
// and brightening behind fluid. The result is scan-converted into the familiar fan.

import { Matrix4, Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3, type BufferGeometry } from "three";
import type { Lesion, PresetId, UsCondition } from "../../../lib/usg/usg";
import { boundsOf, type Parts } from "../body/stage";
import { points } from "../body/loadMeshes";

/* --------------------------------------------------------------------------------- the probe */

export type Pose = { origin: Vector3; d: Vector3; u: Vector3; n: Vector3; target: Vector3 };
export type Adjust = { sweep: number; tilt: number; rotate: number };

export const R0 = 3; // cm, radius of the curved probe face
export const HALF = (32 * Math.PI) / 180; // half the fan angle

const WALL = /^(bone\/(ribs|sternum|lumbar|thoracic)|muscle\/(rectus-abdominis|external-oblique|internal-oblique|transversus-abdominis))/;

function principal(g: BufferGeometry | undefined): Vector3 {
  if (!g) return new Vector3(0, -1, 0);
  const pts = points(g);
  const c = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map((v) => v / pts.length);
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const p of pts) {
    const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] += q[i] * q[j];
  }
  let v = new Vector3(0.3, -1, 0.2).normalize();
  for (let k = 0; k < 30; k++) v = new Vector3(m[0] * v.x + m[1] * v.y + m[2] * v.z, m[3] * v.x + m[4] * v.y + m[5] * v.z, m[6] * v.x + m[7] * v.y + m[8] * v.z).normalize();
  return v.y > 0 ? v.negate() : v;
}

const frame = (d: Vector3, u0: Vector3) => {
  const u = u0.clone().sub(d.clone().multiplyScalar(u0.dot(d))).normalize();
  return { d: d.clone().normalize(), u, n: new Vector3().crossVectors(u, d).normalize() };
};

const wallCache = new WeakMap<Parts, Mesh[]>();
function wallMeshes(p: Parts) {
  let w = wallCache.get(p);
  if (!w) {
    const mat = new MeshBasicMaterial({ side: DoubleSide });
    w = [...p.meshes].filter(([k]) => WALL.test(k)).map(([, g]) => new Mesh(g, mat));
    wallCache.set(p, w);
  }
  return w;
}

/** Where the probe sits for each standard view, worked out from the real organs. */
const baseCache = new WeakMap<Parts, Map<string, Pose>>();

/** Where the probe sits for each standard view, plus the student's sweep, tilt and turn. */
export function poseFor(p: Parts, preset: PresetId, adj: Adjust, focus?: Vector3): Pose {
  let m = baseCache.get(p);
  if (!m) baseCache.set(p, (m = new Map()));
  const key = `${preset}|${focus ? focus.toArray().map((v) => v.toFixed(4)).join(",") : ""}`;
  let base = m.get(key);
  if (!base) m.set(key, (base = basePose(p, preset, focus)));
  let { d, u, n } = base;
  let origin = base.origin.clone();
  if (adj.rotate) {
    const r = new Matrix4().makeRotationAxis(d, (adj.rotate * Math.PI) / 180);
    u = u.clone().applyMatrix4(r).normalize();
    n = n.clone().applyMatrix4(r).normalize();
  }
  if (adj.tilt) {
    const r = new Matrix4().makeRotationAxis(u, (adj.tilt * Math.PI) / 180);
    d = d.clone().applyMatrix4(r).normalize();
    n = n.clone().applyMatrix4(r).normalize();
  }
  if (adj.sweep) origin = origin.add(n.clone().multiplyScalar(adj.sweep * p.cm));
  return { origin, d, u, n, target: base.target };
}

function basePose(p: Parts, preset: PresetId, focus?: Vector3): Pose {
  const cm = p.cm;
  const B = (k: string) => boundsOf([p.meshes.get(k)]);
  const liver = B("organ/liver:c");
  const gb = B("organ/gallbladder:c");
  const kid = B("organ/kidney:right");
  const pan = B("organ/pancreas:c");
  const aorta = B("artery/aorta:c");
  const seg78 = boundsOf([p.meshes.get("parts-liver/liver-segment-7:c"), p.meshes.get("parts-liver/liver-segment-8:c")]);
  const left = new Vector3(1, 0, 0);
  const foot = new Vector3(0, -1, 0);
  let T: Vector3;
  let f: ReturnType<typeof frame>;
  switch (preset) {
    case "gbLong": {
      const a = principal(p.meshes.get("organ/gallbladder:c"));
      T = gb.centre.clone();
      f = frame(new Vector3(0.15, 0.25, -1).normalize(), a);
      break;
    }
    case "gbTrans": {
      const a = principal(p.meshes.get("organ/gallbladder:c"));
      T = gb.centre.clone();
      const d = new Vector3(0.15, 0.25, -1).normalize();
      const u = new Vector3().crossVectors(a, d);
      f = frame(d, u.x < 0 ? u.negate() : u);
      break;
    }
    case "morison":
      T = new Vector3(kid.centre.x, kid.max.y - 0.3 * kid.size.y, kid.centre.z);
      f = frame(new Vector3(1, 0, 0.12).normalize(), foot);
      break;
    case "epiTrans":
      T = new Vector3(aorta.centre.x, pan.centre.y + 4 * cm, pan.centre.z);
      f = frame(new Vector3(0, 0.35, -1).normalize(), left);
      break;
    case "epiLong":
      T = new Vector3(aorta.centre.x + 0.5 * cm, pan.centre.y + 4 * cm, pan.centre.z);
      f = frame(new Vector3(0, 0.35, -1).normalize(), foot);
      break;
    case "intercostal":
      T = seg78.centre.clone();
      f = frame(new Vector3(0.85, 0.1, -0.5).normalize(), foot);
      break;
    default:
      T = new Vector3(liver.centre.x - 0.18 * liver.size.x, liver.centre.y - 0.05 * liver.size.y, liver.centre.z);
      f = frame(new Vector3(0, 0.62, -1).normalize(), left);
  }
  if (focus && preset !== "gbLong" && preset !== "gbTrans" && preset !== "morison") T = focus.clone();
  // Find the body wall along the beam and set the probe on the skin just outside it.
  const skin = (t: Vector3, d: Vector3) => {
    const ray = new Raycaster(t.clone().sub(d.clone().multiplyScalar(30 * cm)), d.clone(), 0, 30 * cm);
    const hits = ray.intersectObjects(wallMeshes(p), false);
    const wall = hits.length ? hits[0].point : t.clone().sub(d.clone().multiplyScalar(8 * cm));
    return wall.clone().sub(d.clone().multiplyScalar(1.4 * cm));
  };
  let origin = skin(T, f.d);
  // Between the ribs: like a sonographer, slide and turn a little to find the window with the
  // least rib in the way.
  const ribs = [p.meshes.get("bone/ribs:right"), p.meshes.get("bone/ribs:left")].filter((g): g is BufferGeometry => !!g);
  if (ribs.length) {
    let best = { score: Infinity, origin, u: f.u, n: f.n };
    for (const turn of [0, -15, 15, -30, 30]) {
      const r = new Matrix4().makeRotationAxis(f.d, (turn * Math.PI) / 180);
      const u = f.u.clone().applyMatrix4(r).normalize();
      const n = f.n.clone().applyMatrix4(r).normalize();
      for (const slide of [0, -1.5, 1.5])
        for (const shift of [0, -2, 2]) {
          const o = skin(T.clone().add(n.clone().multiplyScalar(slide * cm)).add(u.clone().multiplyScalar(shift * cm)), f.d);
          const pose = { origin: o, d: f.d, u, n, target: T };
          // Rib near the middle of the fan hides the most; weight it by how central it is.
          let blocked = 0;
          for (const g of ribs)
            for (const l of cut(g, pose, cm, 12))
              for (const [a, b] of l) {
                const th = Math.abs(Math.atan2(a, b + R0));
                if (b < 7 && th < HALF) blocked += 1.5 - th / HALF;
              }
          const score = blocked + Math.abs(turn) * 0.3 + Math.abs(slide) * 1.5 + Math.abs(shift);
          if (score < best.score) best = { score, origin: o, u, n };
        }
    }
    origin = best.origin;
    f = { d: f.d, u: best.u, n: best.n };
  }
  const { d, u, n } = f;
  return { origin, d, u, n, target: T };
}

/* ------------------------------------------------------------------------------ the tissues */

const C = {
  none: 0,
  fat: 1,
  soft: 2,
  muscle: 3,
  liver: 4,
  kidney: 5,
  sinus: 6,
  spleen: 7,
  pancreas: 8,
  diaphragm: 9,
  fluid: 10,
  wall: 11,
  abscess: 12,
  septum: 13,
  hyper: 14,
  halo: 15,
  hcc: 16,
  metCore: 17,
  bowel: 18,
  gas: 19,
  bone: 20,
  stone: 21,
} as const;
type Cls = (typeof C)[keyof typeof C];
const CODE = 11; // class n is drawn as red = n × CODE, so blended edge pixels can be recognised

type Tissue = { echo: number; att: number; hard?: number; gas?: boolean };
const BASE: Record<number, Tissue> = {
  [C.none]: { echo: 0.28, att: 0.5 },
  [C.fat]: { echo: 0.3, att: 0.55 },
  [C.soft]: { echo: 0.3, att: 0.5 },
  [C.muscle]: { echo: 0.22, att: 0.6 },
  [C.liver]: { echo: 0.42, att: 0.5 },
  [C.kidney]: { echo: 0.27, att: 0.5 },
  [C.sinus]: { echo: 0.72, att: 0.55 },
  [C.spleen]: { echo: 0.44, att: 0.5 },
  [C.pancreas]: { echo: 0.5, att: 0.5 },
  [C.gas]: { echo: 0.95, att: 6, hard: 0.18, gas: true },
  [C.bowel]: { echo: 0.8, att: 2.5, hard: 0.45, gas: true },
  [C.diaphragm]: { echo: 0.95, att: 0.6 },
  [C.fluid]: { echo: 0.012, att: 0.04 },
  [C.wall]: { echo: 0.9, att: 0.6 },
  [C.bone]: { echo: 1, att: 9, hard: 0.04 },
  [C.stone]: { echo: 1, att: 9, hard: 0.03 },
  [C.abscess]: { echo: 0.14, att: 0.2 },
  [C.septum]: { echo: 0.85, att: 0.5 },
  [C.hyper]: { echo: 0.88, att: 0.45 },
  [C.halo]: { echo: 0.08, att: 0.4 },
  [C.hcc]: { echo: 0.38, att: 0.5 },
  [C.metCore]: { echo: 0.66, att: 0.5 },
};
const REF_ATT = 0.5; // the machine's time-gain compensation assumes this much loss per cm

/* -------------------------------------------------------------------------- the plane cut */

type Loop = [number, number][];

/** Cut one mesh with the probe's plane; loops are in (lateral, depth) cm. */
function cut(g: BufferGeometry, pose: Pose, cm: number, reach: number): Loop[] {
  if (!g.boundingSphere) g.computeBoundingSphere();
  const s = g.boundingSphere!;
  const off = s.center.clone().sub(pose.origin);
  if (Math.abs(off.dot(pose.n)) > s.radius || off.length() > s.radius + reach * cm) return [];
  const pos = g.getAttribute("position").array as Float32Array;
  const idx = g.getIndex()!.array;
  const O = pose.origin;
  const { n, u, d } = pose;
  const N = pos.length / 3;
  const dist = new Float32Array(N);
  for (let i = 0; i < N; i++) dist[i] = (pos[i * 3] - O.x) * n.x + (pos[i * 3 + 1] - O.y) * n.y + (pos[i * 3 + 2] - O.z) * n.z;
  const point = new Map<number, [number, number]>();
  const nb = new Map<number, number[]>();
  const edge = (a: number, b: number) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const key = lo * N + hi;
    if (!point.has(key)) {
      const t = dist[lo] / (dist[lo] - dist[hi]);
      const x = pos[lo * 3] + (pos[hi * 3] - pos[lo * 3]) * t - O.x;
      const y = pos[lo * 3 + 1] + (pos[hi * 3 + 1] - pos[lo * 3 + 1]) * t - O.y;
      const z = pos[lo * 3 + 2] + (pos[hi * 3 + 2] - pos[lo * 3 + 2]) * t - O.z;
      point.set(key, [(x * u.x + y * u.y + z * u.z) / cm, (x * d.x + y * d.y + z * d.z) / cm]);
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
    const sa = dist[a] >= 0;
    const sb = dist[b] >= 0;
    const sc = dist[c] >= 0;
    if (sa === sb && sb === sc) continue;
    const ends: number[] = [];
    if (sa !== sb) ends.push(edge(a, b));
    if (sb !== sc) ends.push(edge(b, c));
    if (sc !== sa) ends.push(edge(c, a));
    if (ends.length === 2) link(ends[0], ends[1]);
  }
  const seen = new Set<number>();
  const loops: Loop[] = [];
  for (const s0 of nb.keys()) {
    if (seen.has(s0)) continue;
    const loop: Loop = [];
    let cur = s0;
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

/* -------------------------------------------------------------------------- the picture */

export type Label = { text: string; a: number; b: number };
export type Picture = { image: ImageData; labels: Label[]; depth: number; scale: number; apexY: number; width: number; height: number };

export const SCREEN = { w: 560, h: 460 };

const LABELS: Record<string, string> = {
  "organ/liver:c": "Liver",
  "organ/gallbladder:c": "Gallbladder",
  "organ/kidney:right": "Right kidney",
  "organ/kidney:left": "Left kidney",
  "organ/spleen:c": "Spleen",
  "organ/pancreas:c": "Pancreas",
  "organ/stomach:c": "Stomach",
  "organ/duodenum:c": "Duodenum",
  "organ/diaphragm:c": "Diaphragm",
  "organ/lung:right": "Lung",
  "vein/inferior-vena-cava:c": "IVC",
  "vein/portal-vein:c": "Portal vein",
  "artery/aorta:c": "Aorta",
  "artery/superior-mesenteric-artery:c": "SMA",
  "vein/superior-mesenteric-vein:c": "SMV",
  "bone/lumbar:c": "Vertebra",
  "parts-liver/hepatic-veins:c": "Hepatic vein",
};

function hash(i: number) {
  let x = (i * 374761393) ^ 0x5bd1e995;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const h = (a: number, b: number) => hash(a * 7919 + b * 104729 + 13);
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = h(xi, yi) + (h(xi + 1, yi) - h(xi, yi)) * sx;
  const bot = h(xi, yi + 1) + (h(xi + 1, yi + 1) - h(xi, yi + 1)) * sx;
  return top + (bot - top) * sy;
}

const centroid = (l: Loop): [number, number] => {
  let a = 0;
  let b = 0;
  for (const p of l) {
    a += p[0];
    b += p[1];
  }
  return [a / l.length, b / l.length];
};
function inside(pt: [number, number], loop: Loop) {
  let c = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [xi, yi] = loop[i];
    const [xj, yj] = loop[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const area = (l: Loop) => {
  let s = 0;
  for (let i = 0, j = l.length - 1; i < l.length; j = i++) s += (l[j][0] + l[i][0]) * (l[j][1] - l[i][1]);
  return Math.abs(s / 2);
};

/** Centres of lesions in the world, placed in their liver segment or the gallbladder. */
export function lesionCentres(p: Parts, lesions: Lesion[]): Vector3[] {
  const cm = p.cm;
  const gb = boundsOf([p.meshes.get("organ/gallbladder:c")]);
  return lesions.map((l) => {
    if (l.segment === "gb") {
      const o = l.offset ?? [0, 0, 0];
      // Stones sink to the back of the gallbladder (the patient lies on their back).
      return new Vector3(gb.centre.x + o[0] * cm, gb.centre.y + o[1] * cm, gb.min.z + gb.size.z * 0.3 + o[2] * cm);
    }
    const g = p.meshes.get(`parts-liver/liver-segment-${l.segment}:c`);
    const b = boundsOf([g]);
    const o = l.offset ?? [0, 0, 0];
    return b.centre.clone().add(new Vector3(o[0] * cm, o[1] * cm, o[2] * cm));
  });
}

export function render(p: Parts, pose: Pose, cond: UsCondition, depth: number, ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, gain = 1): Picture {
  const cm = p.cm;
  const reach = depth + R0 + 4;
  const A = (R0 + depth) * Math.sin(HALF) + 0.5;
  const K = 12; // tissue map pixels per cm
  const top = -1;
  const MW = Math.ceil(2 * A * K);
  const MH = Math.ceil((depth - top + 0.5) * K);
  ctx.canvas.width = MW;
  ctx.canvas.height = MH;
  ctx.setTransform(K, 0, 0, K, A * K, -top * K);
  const fill = (cls: Cls) => `rgb(${cls * CODE},0,0)`;
  ctx.fillStyle = fill(C.soft);
  ctx.fillRect(-A, top, 2 * A, depth - top + 1);
  ctx.fillStyle = fill(C.fat);
  ctx.fillRect(-A, top, 2 * A, 1.4 - top);
  ctx.lineJoin = "round";

  const labels: Label[] = [];
  const loopsOf = (k: string) => {
    const g = p.meshes.get(k);
    return g ? cut(g, pose, cm, reach) : [];
  };
  const path = (loops: Loop[]) => {
    const pa = new Path2D();
    for (const l of loops) {
      pa.moveTo(l[0][0], l[0][1]);
      for (let i = 1; i < l.length; i++) pa.lineTo(l[i][0], l[i][1]);
      pa.closePath();
    }
    return pa;
  };
  const paint = (k: string | Loop[], cls: Cls, opts: { stroke?: number; strokeCls?: Cls; label?: string; noFill?: boolean } = {}) => {
    const loops = typeof k === "string" ? loopsOf(k) : k;
    if (!loops.length) return loops;
    const pa = path(loops);
    if (opts.stroke) {
      ctx.strokeStyle = fill(opts.strokeCls ?? cls);
      ctx.lineWidth = opts.stroke;
      ctx.stroke(pa);
    }
    if (!opts.noFill) {
      ctx.fillStyle = fill(cls);
      ctx.fill(pa, "evenodd");
    }
    const name = opts.label ?? (typeof k === "string" ? LABELS[k] : undefined);
    if (name) {
      const big = loops.reduce((a, b) => (area(b) > area(a) ? b : a));
      if (area(big) > 0.6) {
        const seen = big.filter(([a, b]) => Math.abs(Math.atan2(a, b + R0)) < HALF * 0.85 && b > 0.8 && b < depth - 0.5);
        const pts = seen.length >= 4 ? seen : big;
        const [a, b] = centroid(pts);
        if (inside([a, b], big)) labels.push({ text: name, a, b });
        else labels.push({ text: name, a: (a + centroid(big)[0]) / 2, b: (b + centroid(big)[1]) / 2 });
      }
    }
    return loops;
  };

  const muscles = [...p.meshes.keys()].filter((k) => k.startsWith("muscle/"));
  for (const k of muscles) paint(k, C.muscle);
  // Free fluid: a rim round the liver before the liver goes on top, so it fills the recesses.
  if (cond.ascites) {
    const lv = loopsOf("organ/liver:c");
    paint(lv, C.fluid, { stroke: 3.2, noFill: true });
    paint(loopsOf("organ/kidney:right"), C.fluid, { stroke: 1.6, noFill: true });
  }
  paint("organ/lung:right", C.gas);
  paint("organ/lung:left", C.gas);
  const liverCls = C.liver;
  paint("organ/liver:c", liverCls);
  paint("organ/diaphragm:c", C.diaphragm, { stroke: 0.35, noFill: true });
  paint("organ/spleen:c", C.spleen);
  const kd = paint("organ/kidney:right", C.kidney);
  for (const l of kd) {
    if (area(l) < 2) continue;
    const [ca, cb] = centroid(l);
    paint([l.map(([a, b]) => [ca + (a - ca) * 0.45, cb + (b - cb) * 0.45] as [number, number])], C.sinus);
  }
  paint("organ/kidney:left", C.kidney);
  paint("organ/pancreas:c", C.pancreas);
  paint("organ/stomach:c", C.bowel);
  paint("organ/duodenum:c", C.bowel);
  paint("artery/aorta:c", C.fluid, { stroke: 0.15, strokeCls: C.wall });
  for (const k of ["artery/superior-mesenteric-artery:c", "artery/celiac-trunk:c", "artery/hepatic-artery:c"]) paint(k, C.fluid);
  paint("vein/inferior-vena-cava:c", C.fluid);
  for (const k of ["vein/superior-mesenteric-vein:c", "vein/renal-vein:right", "vein/renal-vein:left"]) paint(k, C.fluid);
  const fatty = cond.liver === "fatty";
  paint("vein/portal-vein:c", C.fluid, fatty ? {} : { stroke: 0.22, strokeCls: C.wall });
  paint("parts-liver/portal-vein-branches:c", C.fluid, fatty ? { label: "" } : { stroke: 0.2, strokeCls: C.wall, label: "" });
  paint("parts-liver/hepatic-veins:c", C.fluid);
  if (cond.ducts) {
    // Dilated ducts run beside their portal veins: the double-barrel shotgun sign.
    const pv = [...loopsOf("parts-liver/portal-vein-branches:c"), ...loopsOf("vein/portal-vein:c")].filter((l) => area(l) > 0.02);
    const ducts = [...loopsOf("parts-liver/intrahepatic-bile-ducts:c"), ...pv.map((l) => l.map(([a, b]) => [a + 0.3, b - 0.75] as [number, number]))];
    paint(ducts, C.fluid, { stroke: 0.7, label: "Dilated ducts" });
  }
  // Gallbladder: wall, then bile; inflamed: a fluid rim and a thick wall.
  if (cond.gbWall) {
    paint("organ/gallbladder:c", C.fluid, { stroke: 1.2, noFill: true, label: "" });
    paint("organ/gallbladder:c", C.fluid, { stroke: 0.7, strokeCls: C.wall, label: "Gallbladder (thick wall)" });
  } else paint("organ/gallbladder:c", C.fluid, { stroke: 0.14, strokeCls: C.wall });
  paint("bone/ribs:right", C.bone, { label: "Rib" });
  paint("bone/ribs:left", C.bone, { label: "" });
  paint("bone/lumbar:c", C.bone);
  paint("bone/thoracic:c", C.bone, { label: "" });

  // Lesions: spheres cut by the plane.
  const centres = lesionCentres(p, cond.lesions);
  cond.lesions.forEach((l, i) => {
    const off = centres[i].clone().sub(pose.origin);
    const s = off.dot(pose.n) / cm;
    if (Math.abs(s) >= l.r) return;
    const r = Math.sqrt(l.r * l.r - s * s);
    const a = off.dot(pose.u) / cm;
    const b = off.dot(pose.d) / cm;
    const circle = (rr: number, cls: Cls) => {
      ctx.fillStyle = fill(cls);
      ctx.beginPath();
      ctx.arc(a, b, Math.max(0.05, rr), 0, Math.PI * 2);
      ctx.fill();
    };
    const name: Record<Lesion["kind"], string> = { stone: "Stone", cyst: "Cyst", abscess: "Abscess", hydatid: "Hydatid cyst", haemangioma: "Haemangioma", hcc: "HCC", met: "Metastasis" };
    switch (l.kind) {
      case "stone":
        circle(r, C.stone);
        break;
      case "cyst":
        circle(r, C.fluid);
        break;
      case "abscess":
        circle(r + 0.15, C.halo);
        circle(r, C.abscess);
        break;
      case "hydatid":
        circle(r + 0.18, C.septum);
        circle(r, C.fluid);
        for (let k = 0; k < 5; k++) {
          const t = (k / 5) * Math.PI * 2 + 0.4;
          const rr = r * 0.32;
          const ca = a + Math.cos(t) * r * 0.55;
          const cb = b + Math.sin(t) * r * 0.55;
          ctx.strokeStyle = fill(C.septum);
          ctx.lineWidth = 0.12;
          ctx.beginPath();
          ctx.arc(ca, cb, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      case "haemangioma":
        circle(r, C.hyper);
        break;
      case "hcc":
        circle(r + 0.35, C.halo);
        circle(r, C.hcc);
        break;
      case "met":
        circle(r, C.halo);
        circle(r * 0.62, C.metCore);
        break;
    }
    if (!labels.some((x) => x.text === name[l.kind] && Math.hypot(x.a - a, x.b - b) < 3)) labels.push({ text: name[l.kind], a: a + r + 0.3, b });
  });

  // Read the tissue map back.
  const raw = ctx.getImageData(0, 0, MW, MH).data;
  const cls = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) {
    const v = raw[i * 4] / CODE;
    const r = Math.round(v);
    cls[i] = Math.abs(v - r) < 0.2 ? r : 255;
  }
  for (let i = 0; i < MW * MH; i++) if (cls[i] === 255) cls[i] = i > 0 && cls[i - 1] !== 255 ? cls[i - 1] : C.soft;
  // Anti-aliased edges blend two codes into a third class; a pixel no neighbour agrees with is one.
  for (let y = 1; y < MH - 1; y++)
    for (let x = 1; x < MW - 1; x++) {
      const i = y * MW + x;
      const c = cls[i];
      if (cls[i - 1] !== c && cls[i + 1] !== c && cls[i - MW] !== c && cls[i + MW] !== c) cls[i] = cls[i - MW];
    }
  const at = (a: number, b: number) => {
    const x = Math.floor((a + A) * K);
    const y = Math.floor((b - top) * K);
    if (x < 0 || y < 0 || x >= MW || y >= MH) return C.soft;
    return cls[y * MW + x];
  };

  // Walk the beam lines.
  const NA = 220;
  const NR = 380;
  const dr = depth / NR;
  const polar = new Float32Array(NA * NR);
  const liverTissue = { ...BASE[C.liver] };
  if (fatty) Object.assign(liverTissue, { echo: 0.78, att: 1.35 });
  if (cond.liver === "cirrhotic") Object.assign(liverTissue, { echo: 0.46, att: 0.62 });
  for (let i = 0; i < NA; i++) {
    const th = -HALF + (2 * HALF * (i + 0.5)) / NA;
    const s = Math.sin(th);
    const c = Math.cos(th);
    let energy = 1;
    let prev = -1;
    let gasRing = 0;
    let glare = 0;
    for (let j = 0; j < NR; j++) {
      const rho = R0 + j * dr;
      const a = rho * s;
      const b = rho * c - R0;
      const k = at(a, b);
      const t = k === C.liver ? liverTissue : BASE[k];
      const speck = hash(i * 7307 + j * 131 + (Math.floor(a * 6) & 1023) * 3);
      const speck2 = hash(i * 911 + j * 7 + 5);
      let tex = 0.35 + 1.3 * speck * speck2 ** 0.35;
      if (k === C.muscle) tex *= 0.88 + 0.24 * Math.max(0, Math.sin(b * 9 + a * 1.5));
      if (k === C.liver && cond.liver === "cirrhotic") tex *= 0.55 + 0.9 * valueNoise(a * 1.6 + 30, b * 1.6);
      if (k === C.abscess) tex *= 0.6 + 0.8 * valueNoise(a * 4, b * 4);
      if (k === C.hcc) tex *= 0.5 + valueNoise(a * 2.2 + 9, b * 2.2);
      let v = t.echo * tex * energy;
      if (prev !== -1 && prev !== k) {
        const solid = (x: number) => x !== C.fluid;
        if (solid(k) || solid(prev)) v += 0.32 * energy * (0.6 + 0.4 * speck);
      }
      if (t.hard !== undefined && prev !== k) {
        glare = Math.max(1, Math.round((t.gas ? 0.18 : 0.28) / dr));
        if (t.gas) gasRing = 1;
      }
      if (glare > 0) v = Math.max(v, (0.85 + 0.15 * speck) * energy);
      if (gasRing > 0 && k !== C.gas) v += 0.12 * gasRing * (Math.sin(j * 0.9) > 0.6 ? 1 : 0.2) * speck;
      polar[i * NR + j] = v;
      if (glare > 0 && --glare === 0 && t.hard !== undefined) energy *= t.hard;
      energy *= Math.exp(-(t.att - REF_ATT) * 0.23 * dr);
      energy = Math.min(energy, 2.6);
      if (gasRing > 0) gasRing *= 0.985;
      prev = k;
    }
  }
  // Light smoothing across neighbouring lines, as a real beam has width.
  const sm = new Float32Array(NA * NR);
  for (let i = 0; i < NA; i++)
    for (let j = 0; j < NR; j++) {
      const l = polar[Math.max(0, i - 1) * NR + j];
      const r = polar[Math.min(NA - 1, i + 1) * NR + j];
      const up = polar[i * NR + Math.max(0, j - 1)];
      sm[i * NR + j] = polar[i * NR + j] * 0.5 + (l + r) * 0.17 + up * 0.16;
    }

  // Scan-convert to the screen.
  const { w: W, h: H } = SCREEN;
  const scale = (H - 26) / (depth + R0 * (1 - Math.cos(HALF)));
  const apexY = 14 - R0 * scale;
  const img = new ImageData(W, H);
  const px = img.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x - W / 2) / scale;
      const dy = (y - apexY) / scale;
      const rho = Math.hypot(dx, dy);
      const th = Math.atan2(dx, dy);
      const o = (y * W + x) * 4;
      px[o + 3] = 255;
      if (Math.abs(th) > HALF || rho < R0 || rho > R0 + depth) continue;
      const fi = ((th + HALF) / (2 * HALF)) * NA - 0.5;
      const fj = (rho - R0) / dr;
      const i0 = Math.max(0, Math.min(NA - 1, Math.floor(fi)));
      const i1 = Math.min(NA - 1, i0 + 1);
      const j0 = Math.max(0, Math.min(NR - 1, Math.floor(fj)));
      const j1 = Math.min(NR - 1, j0 + 1);
      const ti = Math.max(0, Math.min(1, fi - i0));
      const tj = Math.max(0, Math.min(1, fj - j0));
      const v = (sm[i0 * NR + j0] * (1 - ti) + sm[i1 * NR + j0] * ti) * (1 - tj) + (sm[i0 * NR + j1] * (1 - ti) + sm[i1 * NR + j1] * ti) * tj;
      const g = Math.max(0, Math.min(255, Math.pow(Math.max(0, v * gain), 0.72) * 255));
      px[o] = g;
      px[o + 1] = g;
      px[o + 2] = g * 0.97;
    }
  // Keep labels that land inside the fan.
  const inFan = (l: Label) => {
    const rho = Math.hypot(l.a, l.b + R0);
    return Math.abs(Math.atan2(l.a, l.b + R0)) < HALF * 0.92 && rho > R0 + 0.8 && rho < R0 + depth - 0.4;
  };
  return { image: img, labels: labels.filter((l) => l.text && inFan(l)), depth, scale, apexY, width: W, height: H };
}

/** A screen point for a plane point. */
export const toScreen = (pic: Picture, a: number, b: number): [number, number] => [pic.width / 2 + a * pic.scale, pic.apexY + (b + R0) * pic.scale];
