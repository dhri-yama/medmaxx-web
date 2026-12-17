// A simple skeleton for the right arm or leg of the 3D body, so a nerve lesion can bend the real
// bones and muscles into its deformity (wrist drop, claw hand, foot drop…). Every vertex of the
// limb follows its nearest bone; vertices close to a joint blend with the segment above it, so
// muscles bend instead of tearing. Joints rotate about fixed axes in the body's frame.

import { BufferAttribute, Matrix4, Vector3, type BufferGeometry } from "three";
import type { Joint, Limb, Pose } from "../../../lib/nerves/lesions";

type JointSpec = { joint: Joint; axis: "x" | "y" | "z" | "self"; sign: number };
type SegSpec = { id: string; parent: string | null; bones: string[]; pivot: (b: Bones) => Vector3; joints: JointSpec[] };

/** Bone vertices in cm, by key (without ":right"). */
type Bones = Map<string, Float32Array>;

const FINGERS = [
  [2, "index"],
  [3, "middle"],
  [4, "ring"],
  [5, "little"],
] as const;
const HAND_BONES = ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate", "second-metacarpal-bone", "third-metacarpal-bone", "fourth-metacarpal-bone", "fifth-metacarpal-bone"];
const TOES = ["big-toe", "second-toe", "third-toe", "fourth-toe", "little-toe"];
const FOOT_BONES = [
  "talus",
  "calcaneus",
  "cuboid-bone",
  "medial-cuneiform-bone",
  "intermediate-cuneiform-bone",
  "lateral-cuneiform-bone",
  "first-metatarsal-bone",
  "second-metatarsal-bone",
  "third-metatarsal-bone",
  "fourth-metatarsal-bone",
  "fifth-metatarsal-bone",
  ...TOES.flatMap((t) => [`proximal-phalanx-of-${t}`, `middle-phalanx-of-${t}`, `distal-phalanx-of-${t}`]),
];

/* ---------- landmarks from bone vertices ---------- */

function mean(v: Float32Array, keep: (x: number, y: number, z: number) => boolean): Vector3 {
  const out = new Vector3();
  let n = 0;
  for (let i = 0; i < v.length; i += 3)
    if (keep(v[i], v[i + 1], v[i + 2])) {
      out.x += v[i];
      out.y += v[i + 1];
      out.z += v[i + 2];
      n++;
    }
  return n ? out.multiplyScalar(1 / n) : out;
}
function extent(v: Float32Array, axis: 0 | 1 | 2): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = axis; i < v.length; i += 3) {
    lo = Math.min(lo, v[i]);
    hi = Math.max(hi, v[i]);
  }
  return [lo, hi];
}
/** The mean of a bone's top (or bottom) band of vertices. */
const top = (b: Bones, key: string, band = 1.2) => {
  const v = b.get(key);
  if (!v) return new Vector3();
  const hi = extent(v, 1)[1];
  return mean(v, (_x, y) => y > hi - band);
};
const bottom = (b: Bones, key: string, band = 1.2) => {
  const v = b.get(key);
  if (!v) return new Vector3();
  const lo = extent(v, 1)[0];
  return mean(v, (_x, y) => y < lo + band);
};
const lateralEdge = (b: Bones, key: string, band = 1.5) => {
  const v = b.get(key);
  if (!v) return new Vector3();
  const lo = extent(v, 0)[0];
  return mean(v, (x) => x < lo + band);
};

const ARM: SegSpec[] = [
  { id: "scapula", parent: null, bones: ["scapula"], pivot: (b) => lateralEdge(b, "scapula"), joints: [{ joint: "scapula", axis: "y", sign: 1 }] },
  { id: "arm", parent: null, bones: ["humerus"], pivot: (b) => top(b, "humerus"), joints: [{ joint: "shoulderRot", axis: "self", sign: 1 }] },
  { id: "forearm", parent: "arm", bones: ["radius", "ulna"], pivot: (b) => bottom(b, "humerus"), joints: [
      { joint: "elbow", axis: "x", sign: -1 },
      { joint: "pronation", axis: "self", sign: 1 },
    ] },
  {
    id: "hand",
    parent: "forearm",
    bones: HAND_BONES,
    pivot: (b) => bottom(b, "radius").add(bottom(b, "ulna")).multiplyScalar(0.5),
    joints: [
      { joint: "wrist", axis: "x", sign: -1 },
      { joint: "wristDev", axis: "z", sign: -1 },
    ],
  },
  {
    id: "thumb",
    parent: "hand",
    bones: ["first-metacarpal-bone", "proximal-phalanx-of-thumb", "distal-phalanx-of-thumb"],
    pivot: (b) => top(b, "first-metacarpal-bone", 0.6),
    joints: [{ joint: "thumb", axis: "y", sign: 1 }],
  },
  ...FINGERS.flatMap(([n, name]) => [
    { id: `prox${n}`, parent: "hand", bones: [`proximal-phalanx-of-${name}-finger`], pivot: (b: Bones) => top(b, `proximal-phalanx-of-${name}-finger`, 0.4), joints: [{ joint: `mcp${n}` as Joint, axis: "x" as const, sign: -1 }] },
    { id: `mid${n}`, parent: `prox${n}`, bones: [`middle-phalanx-of-${name}-finger`], pivot: (b: Bones) => top(b, `middle-phalanx-of-${name}-finger`, 0.3), joints: [{ joint: `pip${n}` as Joint, axis: "x" as const, sign: -1 }] },
    { id: `dist${n}`, parent: `mid${n}`, bones: [`distal-phalanx-of-${name}-finger`], pivot: (b: Bones) => top(b, `distal-phalanx-of-${name}-finger`, 0.25), joints: [{ joint: `dip${n}` as Joint, axis: "x" as const, sign: -1 }] },
  ]),
];

const LEG: SegSpec[] = [
  { id: "thigh", parent: null, bones: ["femur", "patella"], pivot: (b) => top(b, "femur"), joints: [] },
  { id: "leg", parent: "thigh", bones: ["tibia", "fibula"], pivot: (b) => bottom(b, "femur"), joints: [{ joint: "knee", axis: "x", sign: 1 }] },
  {
    id: "foot",
    parent: "leg",
    bones: FOOT_BONES,
    pivot: (b) => top(b, "talus", 0.8),
    joints: [
      { joint: "ankle", axis: "x", sign: 1 },
      { joint: "inversion", axis: "z", sign: 1 },
    ],
  },
];

/** Bones that never move but still claim the vertices around them (trunk, girdles). */
const STATIC = ["ribs", "clavicle", "sternum", "thoracic", "cervical", "lumbar", "sacrum", "hip"];

/* ---------- the rig ---------- */

export type Seg = { id: string; parent: number; pivot: Vector3; self: Vector3; distal: Vector3; joints: JointSpec[] };
export type Skinned = { key: string; geometry: BufferGeometry; rest: Float32Array; seg: Int16Array; w: Float32Array; bone: Int16Array };
export type BoneInfo = { key: string; centre: Vector3; dir: Vector3 };
export type Rig = { limb: Limb; cm: number; segs: Seg[]; meshes: Skinned[]; bones: BoneInfo[]; boneSeg: Int16Array; nearest: (p: Vector3) => number };

/** A 2 cm grid of sampled bone points for nearest-bone lookups. */
function makeGrid(samples: { p: Vector3; bone: number }[]) {
  const cell = 2;
  const grid = new Map<string, { p: Vector3; bone: number }[]>();
  const keyOf = (x: number, y: number, z: number) => `${x},${y},${z}`;
  for (const s of samples) {
    const k = keyOf(Math.floor(s.p.x / cell), Math.floor(s.p.y / cell), Math.floor(s.p.z / cell));
    const list = grid.get(k);
    if (list) list.push(s);
    else grid.set(k, [s]);
  }
  return (p: Vector3): number => {
    const cx = Math.floor(p.x / cell);
    const cy = Math.floor(p.y / cell);
    const cz = Math.floor(p.z / cell);
    let best = -1;
    let bd = Infinity;
    for (let r = 0; r <= 6; r++) {
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++)
          for (let k = -r; k <= r; k++) {
            if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue;
            const list = grid.get(keyOf(cx + i, cy + j, cz + k));
            if (!list) continue;
            for (const s of list) {
              const d = s.p.distanceToSquared(p);
              if (d < bd) {
                bd = d;
                best = s.bone;
              }
            }
          }
      if (best >= 0 && Math.sqrt(bd) < r * cell) break;
    }
    return best;
  };
}

/** Principal direction of a bone's vertices (power iteration on the covariance). */
function principal(v: Float32Array, c: Vector3): Vector3 {
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < v.length; i += 3) {
    const d = [v[i] - c.x, v[i + 1] - c.y, v[i + 2] - c.z];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) m[a * 3 + b] += d[a] * d[b];
  }
  let x = new Vector3(0.1, -1, 0.1).normalize();
  for (let it = 0; it < 30; it++) {
    x = new Vector3(m[0] * x.x + m[1] * x.y + m[2] * x.z, m[3] * x.x + m[4] * x.y + m[5] * x.z, m[6] * x.x + m[7] * x.y + m[8] * x.z).normalize();
  }
  return x;
}

/**
 * Build the rig for one limb. `meshes` holds every mesh to bend ("layer/key" → geometry in scene
 * units); bones are those of the bone layer. Geometries are copied, so the originals stay put.
 */
export function buildRig(limb: Limb, meshes: Map<string, BufferGeometry>, cm: number, inLimb: (centreCm: Vector3, key: string) => boolean): Rig {
  const specs = limb === "arm" ? ARM : LEG;
  const bones: Bones = new Map();
  for (const [k, g] of meshes) {
    if (!k.startsWith("bone/")) continue;
    const key = k.slice(5).replace(/:right$|:c$/, "");
    if (k.endsWith(":left")) continue;
    const a = g.getAttribute("position").array as Float32Array;
    const v = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) v[i] = a[i] / cm;
    bones.set(key, v);
  }

  const segs: Seg[] = [{ id: "root", parent: -1, pivot: new Vector3(), self: new Vector3(0, 1, 0), distal: new Vector3(0, -1, 0), joints: [] }];
  const segOfBone = new Map<string, number>();
  for (const s of specs) {
    const pivot = s.pivot(bones);
    const centroid = new Vector3();
    let n = 0;
    for (const b of s.bones) {
      const v = bones.get(b);
      if (!v) continue;
      for (let i = 0; i < v.length; i += 3) {
        centroid.x += v[i];
        centroid.y += v[i + 1];
        centroid.z += v[i + 2];
        n++;
      }
    }
    if (n) centroid.multiplyScalar(1 / n);
    const distal = centroid.clone().sub(pivot).normalize();
    // The long axis for rotations about the bone itself: towards the next joint.
    let self = distal.clone().negate();
    if (s.id === "arm") self = top(bones, "humerus").sub(bottom(bones, "humerus")).normalize();
    if (s.id === "forearm") self = bottom(bones, "humerus").sub(bottom(bones, "radius").add(bottom(bones, "ulna")).multiplyScalar(0.5)).normalize();
    segs.push({ id: s.id, parent: 0, pivot, self, distal, joints: s.joints });
    for (const b of s.bones) segOfBone.set(b, segs.length - 1);
  }
  specs.forEach((s, i) => {
    segs[i + 1].parent = s.parent ? segs.findIndex((x) => x.id === s.parent) : 0;
  });

  // Every bone takes part in the nearest-bone search; static ones belong to the root.
  const info: BoneInfo[] = [];
  const boneSegList: number[] = [];
  const samples: { p: Vector3; bone: number }[] = [];
  for (const [key, v] of bones) {
    const limbBone = segOfBone.has(key);
    if (!limbBone && !STATIC.includes(key)) continue;
    const idx = info.length;
    const centre = mean(v, () => true);
    let dir = principal(v, centre);
    const foot = FOOT_BONES.includes(key);
    if (foot ? dir.z < 0 : dir.y > 0) dir = dir.negate();
    if (["talus", "calcaneus", "cuboid-bone"].includes(key) || key.includes("cuneiform")) dir = new Vector3(0, 0, 1);
    if (["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].includes(key)) dir = new Vector3(0, -1, 0);
    info.push({ key, centre, dir });
    boneSegList.push(segOfBone.get(key) ?? 0);
    const step = Math.max(1, Math.floor(v.length / 3 / 500));
    for (let i = 0; i < v.length; i += 3 * step) samples.push({ p: new Vector3(v[i], v[i + 1], v[i + 2]), bone: idx });
  }
  const nearest = makeGrid(samples);
  const boneSeg = Int16Array.from(boneSegList);

  const skinned: Skinned[] = [];
  const p = new Vector3();
  for (const [k, g] of meshes) {
    if (k.endsWith(":left")) continue;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const c = g.boundingSphere!.center.clone().multiplyScalar(1 / cm);
    const isBone = k.startsWith("bone/");
    const boneKey = isBone ? k.slice(5).replace(/:right$|:c$/, "") : "";
    if (!(isBone ? segOfBone.has(boneKey) : inLimb(c, k))) continue;
    const geometry = g.clone();
    const rest = (g.getAttribute("position").array as Float32Array).slice();
    const count = rest.length / 3;
    const seg = new Int16Array(count);
    const w = new Float32Array(count);
    const bone = new Int16Array(count);
    const own = isBone ? info.findIndex((b) => b.key === boneKey) : -1;
    for (let i = 0; i < count; i++) {
      p.set(rest[i * 3] / cm, rest[i * 3 + 1] / cm, rest[i * 3 + 2] / cm);
      const b = own >= 0 ? own : nearest(p);
      bone[i] = b;
      const s = b >= 0 ? boneSeg[b] : 0;
      seg[i] = s;
      if (isBone || s === 0) w[i] = 1;
      else {
        const d = p.clone().sub(segs[s].pivot).dot(segs[s].distal);
        const t = Math.min(1, Math.max(0, (d + 0.6) / 2));
        w[i] = t * t * (3 - 2 * t);
      }
    }
    geometry.setAttribute("position", new BufferAttribute(rest.slice(), 3));
    skinned.push({ key: k, geometry, rest, seg, w, bone });
  }
  return { limb, cm, segs, meshes: skinned, bones: info, boneSeg, nearest };
}

/** World matrices (scene units) for every segment at this pose, `t` of the way from rest. */
export function matrices(rig: Rig, pose: Pose, t: number): Matrix4[] {
  const out: Matrix4[] = [];
  const axis = new Vector3();
  const r = new Matrix4();
  const tp = new Matrix4();
  const tn = new Matrix4();
  rig.segs.forEach((s, i) => {
    const m = new Matrix4();
    if (i > 0) {
      m.copy(out[s.parent]);
      const pv = s.pivot.clone().multiplyScalar(rig.cm);
      tp.makeTranslation(pv.x, pv.y, pv.z);
      tn.makeTranslation(-pv.x, -pv.y, -pv.z);
      const local = new Matrix4();
      for (const j of s.joints) {
        const deg = (pose[j.joint] ?? 0) * t;
        if (!deg) continue;
        if (j.axis === "self") axis.copy(s.self);
        else axis.set(j.axis === "x" ? 1 : 0, j.axis === "y" ? 1 : 0, j.axis === "z" ? 1 : 0);
        r.makeRotationAxis(axis, (deg * j.sign * Math.PI) / 180);
        local.multiply(r);
      }
      m.multiply(tp).multiply(local).multiply(tn);
    }
    out.push(m);
  });
  return out;
}

/** Move every vertex of the rig to the pose. Normals are refreshed when `settle` is true. */
export function applyPose(rig: Rig, ms: Matrix4[], settle: boolean) {
  const a = new Vector3();
  const b = new Vector3();
  for (const m of rig.meshes) {
    const pos = m.geometry.getAttribute("position") as BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < m.seg.length; i++) {
      const s = m.seg[i];
      const x = m.rest[i * 3];
      const y = m.rest[i * 3 + 1];
      const z = m.rest[i * 3 + 2];
      if (s === 0) {
        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
        continue;
      }
      a.set(x, y, z).applyMatrix4(ms[s]);
      const w = m.w[i];
      if (w < 1) {
        b.set(x, y, z).applyMatrix4(ms[rig.segs[s].parent]);
        a.lerp(b, 1 - w);
      }
      arr[i * 3] = a.x;
      arr[i * 3 + 1] = a.y;
      arr[i * 3 + 2] = a.z;
    }
    pos.needsUpdate = true;
    if (settle) m.geometry.computeVertexNormals();
    m.geometry.computeBoundingSphere();
  }
}

/** Points (cm) bound to the rig: each follows its nearest bone. */
export function bindPoints(rig: Rig, pts: Vector3[]): number[] {
  return pts.map((p) => {
    const b = rig.nearest(p);
    return b >= 0 ? rig.boneSeg[b] : 0;
  });
}
