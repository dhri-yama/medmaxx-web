"use client";

// The inguinal canal on the Anatomy tab's male body, right side. Every layer of the wall is a
// real mesh (external oblique from BodyParts3D; internal oblique, transversus abdominis, rectus,
// inguinal ligament and transversalis fascia from Z-Anatomy), and so is the cord: the deferent
// duct and the testicular vessels. The rings, Hesselbach's triangle and the femoral ring are
// found from those meshes; only the hernial sac is drawn.

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, MeshStandardMaterial, PerspectiveCamera, Vector3, type Material } from "three";
import type { HerniaId } from "../../../lib/inguinal/inguinal";
import { boundsOf, Lights, useOrbit, useParts, type Parts } from "../body/stage";
import { points } from "../body/loadMeshes";
import { liftView, setSpots, SpotLabels, type Spot, type SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";

export type GroinView = "front" | "close" | "inside";

const R = (k: string) => k.endsWith(":right");
const WANT: Record<string, (k: string) => boolean> = {
  muscle: (k) =>
    ["external-oblique", "internal-oblique", "transversus-abdominis", "rectus-abdominis", "pyramidalis", "inguinal-ligament", "pectineus", "iliacus", "psoas-major", "sartorius", "adductor-longus"].some((n) => k === `${n}:right`) ||
    k === "transversalis-fascia:c",
  bone: (k) => ["hip:right", "hip:left", "femur:right", "sacrum:c", "lumbar:c"].includes(k),
  artery: (k) => R(k) && ["inferior-epigastric-artery", "external-iliac-artery", "femoral-artery", "testicular-artery", "common-iliac-artery"].some((n) => k.startsWith(n + ":")),
  vein: (k) => R(k) && ["inferior-epigastric-vein", "external-iliac-vein", "femoral-vein", "testicular-vein", "great-saphenous-vein"].some((n) => k.startsWith(n + ":")),
  organ: (k) => ["testis:right", "deferent-duct:right", "epididymis:right", "bladder:c"].includes(k),
};

/** Which wall layer each mesh belongs to: it fades once the layer is peeled. */
const LAYER_OF: Record<string, number> = {
  "muscle/external-oblique:right": 0,
  "muscle/internal-oblique:right": 1,
  "muscle/transversus-abdominis:right": 2,
  "muscle/transversalis-fascia:c": 3,
};

type Look = "muscle" | "aponeurosis" | "fascia" | "ghost" | "thigh" | "bone" | "boneFaint" | "artery" | "vein" | "cord" | "organ" | "glass" | "sac" | "mark" | "ligament";

function useLooks(): Record<Look, Material> {
  return useMemo(() => {
    const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) => new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
    const see = { transparent: true, depthWrite: false } as const;
    return {
      muscle: m("#a8564e", { roughness: 0.55 }),
      aponeurosis: m("#c98a74", { roughness: 0.5 }),
      fascia: m("#d9c2b0", { roughness: 0.7, opacity: 0.55, ...see }),
      ghost: m("#a8564e", { opacity: 0.07, ...see }),
      thigh: m("#8f4b45", { opacity: 0.35, ...see }),
      bone: m("#E6DCC6", { roughness: 0.72 }),
      boneFaint: m("#E6DCC6", { opacity: 0.22, ...see }),
      artery: m("#d0453b", { roughness: 0.4 }),
      vein: m("#3f63b5", { roughness: 0.45 }),
      cord: m("#f0e2b8", { roughness: 0.45, emissive: "#2a2000", emissiveIntensity: 0.4 }),
      organ: m("#c98d7f", { roughness: 0.5 }),
      glass: m("#c98d7f", { opacity: 0.2, ...see }),
      sac: m("#f2a6a0", { roughness: 0.35, opacity: 0.88, transparent: true, emissive: "#4a0f0b", emissiveIntensity: 0.5 }),
      mark: m("#ffd166", { opacity: 0.4, ...see, emissive: "#5a4100", emissiveIntensity: 0.8 }),
      ligament: m("#f3eee2", { roughness: 0.5 }),
    };
  }, []);
}

/* ------------------------------------------------------------------ landmarks */

type Marks = {
  cm: number;
  side: number; // -1: the patient's right is -x
  asis: Vector3;
  tubercle: Vector3;
  deep: Vector3;
  superficial: Vector3;
  triangle: [Vector3, Vector3, Vector3];
  femoralRing: Vector3;
  femoralVein: Vector3;
  testis: Vector3;
  doom: Vector3;
  pain: Vector3;
};

const vecs = (p: Parts, id: string) => {
  const g = p.meshes.get(id);
  return g ? points(g).map(([x, y, z]) => new Vector3(x, y, z)) : [];
};
const mean = (l: Vector3[]) => l.reduce((a, b) => a.add(b), new Vector3()).multiplyScalar(1 / Math.max(1, l.length));
/** Front-most z of a sheet near (x, y), or the fallback. */
function frontZ(list: Vector3[], x: number, y: number, r: number, fallback: number) {
  let z = -Infinity;
  for (const v of list) if (Math.abs(v.x - x) < r && Math.abs(v.y - y) < r) z = Math.max(z, v.z);
  return Number.isFinite(z) ? z : fallback;
}

function landmarks(p: Parts): Marks | null {
  const cm = p.cm;
  const il = vecs(p, "muscle/inguinal-ligament:right");
  if (!il.length) return null;
  const asis = il.reduce((a, b) => (b.x < a.x ? b : a)).clone();
  const tubercle = il.reduce((a, b) => (b.x > a.x ? b : a)).clone();
  const side = Math.sign(asis.x) || -1;
  const med = -side; // towards the midline
  const ilY = (x: number) => {
    const near = il.filter((v) => Math.abs(v.x - x) < 0.8 * cm);
    return near.length ? Math.min(...near.map((v) => v.y)) : asis.y + ((tubercle.y - asis.y) * (x - asis.x)) / (tubercle.x - asis.x);
  };
  const tf = vecs(p, "muscle/transversalis-fascia:c");
  const eo = vecs(p, "muscle/external-oblique:right");
  const mid = asis.clone().lerp(tubercle, 0.5);
  const deep = new Vector3(mid.x, ilY(mid.x) + 1.3 * cm, 0);
  deep.z = frontZ(tf, deep.x, deep.y, 1.2 * cm, mid.z);
  const superficial = new Vector3(tubercle.x - med * 1.2 * cm, tubercle.y + 1.0 * cm, 0);
  superficial.z = Math.max(frontZ(eo, superficial.x, superficial.y, 1.5 * cm, tubercle.z + 0.8 * cm), tubercle.z + 0.6 * cm);

  // Hesselbach's triangle: inferior epigastric artery, lateral border of rectus, inguinal ligament.
  const iea = vecs(p, "artery/inferior-epigastric-artery:right").sort((a, b) => a.y - b.y);
  const rect = vecs(p, "muscle/rectus-abdominis:right");
  const rectEdge = (y: number) => {
    const band = rect.filter((v) => Math.abs(v.y - y) < 0.8 * cm);
    return band.length ? band.reduce((a, b) => (b.x * side > a.x * side ? b : a)).x : tubercle.x;
  };
  const origin = iea[0]?.clone() ?? deep.clone().add(new Vector3(med * 1.5 * cm, -1 * cm, 0));
  origin.y = Math.max(origin.y, ilY(origin.x) + 0.3 * cm);
  const cross = iea.find((v) => v.y > origin.y + 1 * cm && (v.x - rectEdge(v.y)) * med <= 0.3 * cm)?.clone() ?? origin.clone().add(new Vector3(med * 3 * cm, 5 * cm, 0));
  const baseY = tubercle.y + 0.8 * cm;
  const corner = new Vector3(rectEdge(baseY + 1 * cm), baseY, 0);
  const tri = [origin, cross, corner].map((v) => new Vector3(v.x, v.y, frontZ(tf, v.x, v.y, 1.5 * cm, deep.z) + 0.25 * cm)) as [Vector3, Vector3, Vector3];

  // Femoral ring: under the ligament, medial to the femoral vein.
  const fv = vecs(p, "vein/femoral-vein:right").concat(vecs(p, "vein/external-iliac-vein:right"));
  const ringY = ilY(mid.x + med * 2 * cm);
  const atLig = fv.filter((v) => Math.abs(v.y - (ringY - 0.8 * cm)) < 1.2 * cm);
  const femoralVein = atLig.length ? mean(atLig.map((v) => v.clone())) : mid.clone().add(new Vector3(med * 2 * cm, -1 * cm, 0));
  const femoralRing = femoralVein.clone().add(new Vector3(med * 1.0 * cm, 0, 0));
  femoralRing.y = ilY(femoralRing.x) - 0.7 * cm;

  const tb = boundsOf([p.meshes.get("organ/testis:right")]);
  const testis = Number.isFinite(tb.centre.x) ? tb.centre.clone() : tubercle.clone().add(new Vector3(0, -8 * cm, 2 * cm));

  // Laparoscopic triangles, seen from behind: doom between the deferent duct and the
  // testicular vessels (external iliac vessels in its floor); pain lateral to the vessels.
  const dd = vecs(p, "organ/deferent-duct:right").filter((v) => v.y < deep.y && v.y > deep.y - 5 * cm && v.z < deep.z);
  const tv = vecs(p, "artery/testicular-artery:right").filter((v) => v.y < deep.y && v.y > deep.y - 5 * cm);
  const doom = (dd.length && tv.length ? mean(dd.map((v) => v.clone())).lerp(mean(tv.map((v) => v.clone())), 0.5) : deep.clone().add(new Vector3(med * 1 * cm, -3 * cm, -1 * cm))).add(new Vector3(0, 0, -1.5 * cm));
  const pain = deep.clone().add(new Vector3(-med * 3 * cm, -2.5 * cm, -1.5 * cm));

  return { cm, side, asis, tubercle, deep, superficial, triangle: tri, femoralRing, femoralVein, testis, doom, pain };
}

/* ------------------------------------------------------------------ hernial sac */

function sacPath(m: Marks, kind: HerniaId): { pts: Vector3[]; r: (t: number) => number } {
  const cm = m.cm;
  const med = -m.side;
  const V = (base: Vector3, x: number, y: number, z: number) => base.clone().add(new Vector3(x * cm, y * cm, z * cm));
  if (kind === "indirect") {
    const s = m.superficial;
    const half = m.deep.clone().lerp(s, 0.5);
    half.z = Math.max(m.deep.z, s.z) + 0.2 * cm;
    const top = m.testis.clone().add(new Vector3(0, 2.6 * cm, 0.8 * cm));
    return {
      pts: [V(m.deep, 0, 0.2, -0.8), m.deep.clone(), half, V(s, 0, 0, 0.5), V(s, med * 0.2, -2.5, 1.2), top],
      r: (t) => (0.35 + 0.75 * Math.max(0, t - 0.12) ** 0.8) * cm,
    };
  }
  if (kind === "direct") {
    const c = mean(m.triangle.map((v) => v.clone()));
    return { pts: [V(c, 0, 0, -0.8), c.clone(), V(c, 0, -0.3, 1.6), V(c, med * 0.3, -0.9, 3.2)], r: (t) => (1.1 + 0.7 * t) * cm };
  }
  const f = m.femoralRing;
  return { pts: [V(f, 0, 0.3, -0.6), f.clone(), V(f, 0, -2.2, 0.2), V(f, 0, -3.2, 2), V(f, 0, -2.2, 3.6), V(f, 0, -0.4, 4.2)], r: (t) => (0.35 + 0.6 * Math.max(0, t - 0.15)) * cm };
}

/** A tube along the path with a rounded end, drawn up to `upto` of its length. */
function sacGeometry(m: Marks, kind: HerniaId, upto: number) {
  const { pts, r } = sacPath(m, kind);
  const curve = new CatmullRomCurve3(pts, false, "centripetal");
  const len = Math.max(0.05, upto);
  const N = 48;
  const S = 20;
  const frames = curve.computeFrenetFrames(N, false);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * len;
    const c = curve.getPointAt(u);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    // Round the leading end: the last fifth of the visible length closes like a dome.
    const e = i / N;
    const dome = e > 0.8 ? Math.sqrt(Math.max(0, 1 - ((e - 0.8) / 0.2) ** 2)) : 1;
    const rr = r(u) * dome;
    for (let j = 0; j < S; j++) {
      const a = (j / S) * Math.PI * 2;
      pos.push(c.x + rr * (Math.cos(a) * n.x + Math.sin(a) * b.x), c.y + rr * (Math.cos(a) * n.y + Math.sin(a) * b.y), c.z + rr * (Math.cos(a) * n.z + Math.sin(a) * b.z));
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < S; j++) {
      const a = i * S + j;
      const b2 = i * S + ((j + 1) % S);
      idx.push(a, a + S, b2, b2, a + S, b2 + S);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function triangleGeometry(t: [Vector3, Vector3, Vector3]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(t.flatMap((v) => [v.x, v.y, v.z])), 3));
  g.setIndex([0, 1, 2]);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ world */

type Props = { peel: number; hernia: HerniaId | null; grow: number; view: { kind: GroinView; at: number }; labels: boolean };

function World({ peel, hernia, grow, view, labels, bridge, onReady }: Props & { bridge: RefObject<SpotBridge>; onReady: (ok: boolean) => void }) {
  const parts = useParts(WANT, "inguinal", onReady);
  const looks = useLooks();
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.14), [cam, size.width, size.height]);
  const marks = useMemo(() => (parts ? landmarks(parts) : null), [parts]);
  const inside = view.kind === "inside";

  const shown = useMemo(() => {
    if (!parts) return [];
    const out: { id: string; geometry: BufferGeometry; look: Look; order: number }[] = [];
    for (const [id, geometry] of parts.meshes) {
      let look: Look = "muscle";
      const layer = LAYER_OF[id];
      if (layer !== undefined) {
        if (layer < peel) look = "ghost";
        else look = layer === 3 ? "fascia" : layer === 0 ? "aponeurosis" : "muscle";
        // From inside, the muscle layers are behind the fascia; keep them faint so the view reads.
        if (inside && layer < 3) look = "ghost";
      } else if (id.includes("inguinal-ligament")) look = "ligament";
      else if (id.includes("rectus") || id.includes("pyramidalis")) look = peel >= 4 || inside ? "ghost" : "muscle";
      else if (id.startsWith("muscle/")) look = inside ? "ghost" : "thigh";
      else if (id.startsWith("bone/")) {
        const far = id.includes("left") || id.includes("lumbar") || id.includes("sacrum");
        if (inside && far) continue;
        look = far || inside ? "boneFaint" : "bone";
      }
      else if (id.startsWith("artery/")) look = "artery";
      else if (id.startsWith("vein/")) look = "vein";
      else if (id.includes("deferent")) look = "cord";
      else if (id.includes("bladder")) look = "glass";
      else look = "organ";
      const see = ["ghost", "fascia", "thigh", "glass", "boneFaint"].includes(look);
      out.push({ id, geometry, look, order: see ? 3 : 0 });
    }
    return out;
  }, [parts, peel, inside]);

  const sac = useMemo(() => (marks && hernia && grow > 0 ? sacGeometry(marks, hernia, grow) : null), [marks, hernia, grow]);
  useEffect(() => () => sac?.dispose(), [sac]);
  const tri = useMemo(() => (marks ? triangleGeometry(marks.triangle) : null), [marks]);

  const spots = useMemo<Spot[]>(() => {
    if (!marks || !labels) return [];
    const cm = marks.cm;
    const off = (v: Vector3, x: number, y: number, z: number) => v.clone().add(new Vector3(x * cm, y * cm, z * cm));
    const s = marks.side;
    let list: Spot[] = [
      { id: "deep", text: "Deep ring", at: off(marks.deep, s * 1.5, 0.8, inside ? -1 : 0.5), strong: hernia === "indirect" || peel >= 3 },
      { id: "sup", text: "Superficial ring", at: off(marks.superficial, -s * 0.6, 1.4, 0.5), strong: peel === 0 },
      { id: "il", text: "Inguinal ligament", at: off(marks.asis.clone().lerp(marks.tubercle, 0.3), s * 1, -1.2, 0.8) },
      { id: "hes", text: "Hesselbach's triangle", at: mean(marks.triangle.map((v) => v.clone())).add(new Vector3(0, 0, inside ? -1 * cm : 0.5 * cm)), strong: hernia === "direct" || peel >= 3 },
      { id: "fem", text: "Femoral ring", at: off(marks.femoralRing, -s * 0.4, -2.4, inside ? -1 : 0.5), strong: hernia === "femoral" },
      { id: "fv", text: "Femoral vein", at: off(marks.femoralVein, s * 1.6, -5, 0.8) },
      { id: "tub", text: "Pubic tubercle", at: off(marks.tubercle, -s * 0.8, -0.8, 0.6) },
      { id: "testis", text: "Testis", at: off(marks.testis, s * 2, 0, 0.5) },
    ];
    if (peel >= 3 || inside) list.push({ id: "iev", text: "Inferior epigastric vessels", at: off(marks.triangle[1], s * 1.5, 1.5, inside ? -1 : 0.5) });
    if (inside) {
      list = list.filter((x) => ["deep", "hes", "fem", "iev"].includes(x.id));
      list.push({ id: "doom", text: "Triangle of doom", at: marks.doom.clone(), strong: true });
      list.push({ id: "pain", text: "Triangle of pain", at: marks.pain.clone(), strong: true });
    } else if (peel >= 1) list.push({ id: "cord", text: "Spermatic cord", at: off(marks.superficial, s * 1.5, -2.2, 1.2) });
    if (hernia && grow > 0.3) list.push({ id: "sac", text: "Hernial sac", at: sacPath(marks, hernia).pts.at(-1)!.clone().add(new Vector3(-s * 2.5 * cm, 0, 1 * cm)), strong: true });
    return list;
  }, [marks, labels, peel, inside, hernia, grow]);
  useEffect(() => setSpots(bridge, spots), [spots, bridge]);

  const target = useMemo(() => {
    if (!marks) return null;
    const cm = marks.cm;
    const s = marks.side;
    const v = {
      front: { target: marks.tubercle.clone().lerp(marks.asis, 0.4).add(new Vector3(0, -2.5 * cm, 0)), position: marks.tubercle.clone().lerp(marks.asis, 0.4).add(new Vector3(-s * 8 * cm, 4 * cm, 78 * cm)) },
      close: { target: marks.deep.clone().lerp(marks.superficial, 0.5), position: marks.deep.clone().lerp(marks.superficial, 0.5).add(new Vector3(s * 9 * cm, 7 * cm, 30 * cm)) },
      inside: { target: marks.deep.clone().lerp(marks.femoralRing, 0.5).add(new Vector3(0, 0, -0.5 * cm)), position: marks.deep.clone().add(new Vector3(-s * 8 * cm, 14 * cm, -24 * cm)) },
    }[view.kind];
    return { ...v, at: view.at };
  }, [marks, view.kind, view.at]);
  useOrbit(target, bridge);

  if (!parts) return null;
  return (
    <group>
      {shown.map((s) => (
        <mesh key={s.id} geometry={s.geometry} material={looks[s.look]} renderOrder={s.order} />
      ))}
      {tri && (peel >= 3 || inside || hernia === "direct") && <mesh geometry={tri} material={looks.mark} renderOrder={4} />}
      {sac && <mesh geometry={sac} material={looks.sac} renderOrder={5} />}
    </group>
  );
}

export default function InguinalScene(props: Props & { description: string; onReady: (ok: boolean) => void }) {
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  const { description, ...rest } = props;
  return (
    <div className="ob-canvas" role="img" aria-label={description}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World {...rest} bridge={bridge} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}
