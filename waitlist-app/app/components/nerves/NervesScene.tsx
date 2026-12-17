"use client";

// The nerve injury body: the right arm or leg of the 3D body with its nerves drawn as tubes.
// The injured nerve goes grey below the lesion (with every branch it feeds), its muscles turn
// lavender, the "Skin" view shades the numb area blue, and the limb bends into the deformity
// on the real bones (see rig.ts).

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Matrix4,
  type PerspectiveCamera,
} from "three";
import { NERVES, type Lesion, type Limb, type Pose } from "../../../lib/nerves/lesions";
import { Lights, useOrbit, useParts, useReducedMotion, type Parts } from "../body/stage";
import { liftView, setSpots, SpotLabels, type Spot, type SpotBridge } from "../obstetrics/Spots";
import { applyPose, bindPoints, buildRig, matrices, type Rig } from "./rig";
import { describe, numb } from "./zones";
import { DPR, GL } from "../body/gl";

export type NerveView = "front" | "back" | "lesion" | "close";
export type NerveMode = "muscles" | "skin";

const WANT = { bone: () => true, muscle: (k: string) => !k.endsWith(":left") };
const ARM_NERVES = ["upperTrunk", "lowerTrunk", "longThoracic", "suprascapular", "axillary", "radial", "superficialRadial", "pin", "musculocutaneous", "median", "medianThenar", "medianDigital", "ulnar", "ulnarDorsal", "ulnarHand", "ulnarDeep"];
const LEG_NERVES = ["femoral", "saphenous", "sciatic", "tibial", "commonPeroneal", "deepPeroneal", "superficialPeroneal", "superiorGluteal"];
const THICK: Record<string, number> = { sciatic: 0.55, tibial: 0.4, commonPeroneal: 0.38, femoral: 0.38, upperTrunk: 0.38, lowerTrunk: 0.38, radial: 0.32, median: 0.32, ulnar: 0.3 };
// Muscles that lie under others: hidden in the skin view.
const DEEP = /brachialis|supinator|pronator-quadratus|flexor-digitorum-profundus|flexor-pollicis-longus|subscapularis|coracobrachialis|teres|supraspinatus|infraspinatus|vastus-intermedius|adductor-(brevis|minimus)|obturator|gemellus|quadratus-femoris|piriformis|gluteus-(medius|minimus)|popliteus|tibialis-posterior|flexor-(digitorum|hallucis)-longus|soleus|psoas|iliacus|pectineus|extensor-(indicis|pollicis)|abductor-pollicis-longus|serratus-posterior|levator|rhomboid|scalenus|iliocostalis|longissimus|spinalis|semispinalis|splenius|rotator|intertransvers|interspinalis|intercostal|transversus|perineal|coccygeus|pubo|ilio|lumbrical|interosseous|accessorius/;

// The hand hangs beside the thigh, so limb membership goes by name as well as position.
const LEG_MUSCLE = /glute|tensor-fasciae|sartorius|iliacus|psoas|piriformis|obturator|gemellus|quadratus-femoris|vastus|rectus-femoris|adductor-(longus|brevis|magnus|minimus)|gracilis|pectineus|biceps-femoris|semitendinosus|semimembranosus|external-oblique|coccygeus|pubo|ilio|perineal/;
const ARM_MUSCLE = /brachi|carpi|pollicis|of-hand|indicis|supinator|pronator|anconeus|palmaris|extensor-digitorum:|extensor-digiti-minimi|flexor-digitorum-(superficialis|profundus)|deltoid|teres|spinatus|subscapularis|coracobrachialis|triceps|serratus-anterior/;
const inArm = (c: Vector3, key: string) => !LEG_MUSCLE.test(key) && c.x < -10.5 && c.y > -16 && c.y < 58;
const inLeg = (c: Vector3, key: string) => !ARM_MUSCLE.test(key) && c.x < -1.5 && c.y < 13 && c.y > -92;

const SKIN = new Color("#c9a28f");
const NUMB = new Color("#6f8cff");

/* ---------- materials ---------- */

function makeMats() {
  const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) => new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
  const see = { transparent: true, depthWrite: false } as const;
  return {
    bone: m("#E6DCC6", { roughness: 0.72 }),
    faint: m("#E6DCC6", { roughness: 0.8, opacity: 0.12, ...see }),
    muscle: m("#b5584e", { roughness: 0.55, opacity: 0.4, ...see }),
    ghost: m("#b5584e", { roughness: 0.7, opacity: 0.05, ...see }),
    para: m("#9aa0ff", { roughness: 0.5, opacity: 0.78, emissive: "#262a6a", emissiveIntensity: 0.6, ...see }),
    weak: m("#d38fb4", { roughness: 0.5, opacity: 0.6, ...see }),
    skin: m("#ffffff", { roughness: 0.62, vertexColors: true }),
    nerve: m("#f2cf5b", { roughness: 0.4, emissive: "#5a4100", emissiveIntensity: 0.45 }),
    partial: m("#b89a55", { roughness: 0.5 }),
    cut: m("#5f5b6b", { roughness: 0.7 }),
    lesion: m("#ff5a4e", { roughness: 0.35, emissive: "#8a1208", emissiveIntensity: 1.2 }),
  };
}
type Mats = ReturnType<typeof makeMats>;

/* ---------- the stage: meshes, rig and nerves for one limb ---------- */

type Entry = { mesh: Mesh; layer: "bone" | "muscle"; name: string; limb: boolean; deep: boolean; geometry: BufferGeometry };
type Stage = {
  limb: Limb;
  cm: number;
  group: Group;
  nerves: Group;
  marker: Mesh;
  rig: Rig;
  entries: Entry[];
  bound: Map<string, number[]>;
  ms: Matrix4[];
  pose: { t: number; target: number; id: string; pose: Pose; painted: string };
};

function buildStage(parts: Parts, limb: Limb, mats: Mats): Stage {
  const { cm } = parts;
  const rig = buildRig(limb, parts.meshes, cm, limb === "arm" ? inArm : inLeg);
  const rigged = new Map(rig.meshes.map((m) => [m.key, m]));
  const group = new Group();
  const entries: Entry[] = [];
  for (const [k, g] of parts.meshes) {
    const layer = k.startsWith("bone/") ? "bone" : "muscle";
    const name = k.slice(layer.length + 1).replace(/:(right|left|c)$/, "");
    const r = rigged.get(k);
    const geometry = r ? r.geometry : g;
    if (r) geometry.setAttribute("color", new BufferAttribute(new Float32Array(r.rest.length).fill(1), 3));
    const mesh = new Mesh(geometry, mats.faint);
    group.add(mesh);
    entries.push({ mesh, layer, name, limb: !!r, deep: DEEP.test(name), geometry });
  }
  const nerves = new Group();
  group.add(nerves);
  const marker = new Mesh(new SphereGeometry(0.9 * cm, 20, 14), mats.lesion);
  group.add(marker);
  const bound = new Map<string, number[]>();
  for (const n of limb === "arm" ? ARM_NERVES : LEG_NERVES) bound.set(n, bindPoints(rig, NERVES[n].points.map((p) => new Vector3(...p))));
  const ms = matrices(rig, {}, 0);
  return { limb, cm, group, nerves, marker, rig, entries, bound, ms, pose: { t: 0, target: 0, id: "", pose: {}, painted: "" } };
}

/** Points of a nerve at the current pose, in scene units. */
function nervePoints(stage: Stage, id: string): Vector3[] {
  const seg = stage.bound.get(id) ?? [];
  return NERVES[id].points.map((p, i) => new Vector3(...p).multiplyScalar(stage.cm).applyMatrix4(stage.ms[seg[i] ?? 0]));
}

function at(points: Vector3[], index: number): Vector3 {
  const i = Math.min(points.length - 2, Math.max(0, Math.floor(index)));
  return points[i].clone().lerp(points[i + 1], Math.min(1, index - i));
}

function tube(points: Vector3[], radius: number, mat: MeshStandardMaterial): Mesh | null {
  if (points.length < 2) return null;
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  return new Mesh(new TubeGeometry(curve, Math.max(8, points.length * 10), radius, 8, false), mat);
}

function drawNerves(stage: Stage, lesion: Lesion, mats: Mats, show: boolean) {
  for (const c of [...stage.nerves.children]) {
    stage.nerves.remove(c);
    (c as Mesh).geometry.dispose();
  }
  stage.nerves.visible = show;
  stage.marker.visible = show;
  const cut = new Set(lesion.cut);
  const partial = new Set(lesion.partial ?? []);
  for (const id of stage.bound.keys()) {
    const pts = nervePoints(stage, id);
    const r = (THICK[id] ?? 0.22) * stage.cm;
    const mat = cut.has(id) ? mats.cut : partial.has(id) ? mats.partial : mats.nerve;
    if (id === lesion.at.nerve) {
      const k = lesion.at.index;
      const p = at(pts, k);
      const before = [...pts.slice(0, Math.floor(k) + 1), p];
      const after = [p, ...pts.slice(Math.floor(k) + 1)];
      for (const m of [tube(before, r, mats.nerve), tube(after, r, mats.cut)]) if (m) stage.nerves.add(m);
      stage.marker.position.copy(p);
    } else {
      const m = tube(pts, r, mat);
      if (m) stage.nerves.add(m);
    }
  }
}

function paint(stage: Stage, lesion: Lesion, mode: "muscles" | "skin", mats: Mats) {
  const paralysed = new Set(lesion.paralysed);
  const weak = new Set(lesion.weak ?? []);
  for (const e of stage.entries) {
    let mat: MeshStandardMaterial = mats.faint;
    let visible = true;
    if (e.layer === "bone") mat = e.limb ? (mode === "skin" ? mats.skin : mats.bone) : mats.faint;
    else if (!e.limb) mat = mats.ghost;
    else if (mode === "skin") {
      mat = mats.skin;
      visible = !e.deep;
    } else mat = paralysed.has(e.name) ? mats.para : weak.has(e.name) ? mats.weak : mats.muscle;
    e.mesh.material = mat;
    e.mesh.visible = visible;
    e.mesh.renderOrder = mat.transparent ? 2 : 0;
  }
  // Numb skin, from each vertex's rest position and nearest bone.
  const key = `${lesion.id}|${mode}`;
  if (mode === "skin" && stage.pose.painted !== key) {
    stage.pose.painted = key;
    const test = describe(stage.rig.bones);
    const p = new Vector3();
    for (const m of stage.rig.meshes) {
      const col = m.geometry.getAttribute("color") as BufferAttribute;
      const arr = col.array as Float32Array;
      for (let i = 0; i < m.bone.length; i++) {
        p.set(m.rest[i * 3] / stage.cm, m.rest[i * 3 + 1] / stage.cm, m.rest[i * 3 + 2] / stage.cm);
        const c = numb(lesion.zone, test(p, m.bone[i])) ? NUMB : SKIN;
        arr[i * 3] = c.r;
        arr[i * 3 + 1] = c.g;
        arr[i * 3 + 2] = c.b;
      }
      col.needsUpdate = true;
    }
  }
}

/** Ease the limb towards its target pose; redraw the nerves and labels as it moves. */
function step(stage: Stage, lesion: Lesion, goal: number, dt: number, reduced: boolean, mats: Mats, showNerves: boolean, bridge: RefObject<SpotBridge>, labels: boolean, hidden: boolean) {
  const s = stage.pose;
  s.target = goal;
  let moved = false;
  if (s.id !== lesion.id) {
    s.id = lesion.id;
    s.pose = lesion.deformity.pose ?? {};
    s.t = 0;
    moved = true;
  }
  if (s.t !== s.target) {
    s.t = reduced ? s.target : s.target > s.t ? Math.min(s.target, s.t + dt / 0.9) : Math.max(s.target, s.t - dt / 0.9);
    moved = true;
  }
  if (moved) {
    const e = s.t * s.t * (3 - 2 * s.t);
    stage.ms = matrices(stage.rig, s.pose, e);
    applyPose(stage.rig, stage.ms, s.t === s.target);
    drawNerves(stage, lesion, mats, showNerves);
  }
  const spots: Spot[] = [];
  if (labels && !hidden && showNerves) spots.push({ id: "lesion", text: `Lesion: ${NERVES[lesion.at.nerve].name.replace(/ \(.*\)$/, "")}`, at: stage.marker.position.clone(), strong: true });
  if (labels && s.t > 0.6 && lesion.deformity.pose) {
    const seg = stage.rig.segs.findIndex((x) => x.id === (stage.limb === "arm" ? (lesion.deformity.pose?.scapula ? "scapula" : "hand") : "foot"));
    if (seg > 0) {
      const p = stage.rig.segs[seg].pivot.clone().add(stage.rig.segs[seg].distal.clone().multiplyScalar(4)).multiplyScalar(stage.cm).applyMatrix4(stage.ms[seg]);
      spots.push({ id: "deformity", text: hidden ? "Deformity" : lesion.deformity.name.replace(/ \(.*\)$/, ""), at: p });
    }
  }
  setSpots(bridge, spots);
}

/* ---------- camera ---------- */

/** Where the deformed hand, foot or scapula ends up (cm), for the close view. */
function focusOf(stage: Stage, lesion: Lesion): Vector3 {
  const id = stage.limb === "arm" ? (lesion.deformity.pose?.scapula ? "scapula" : "hand") : "foot";
  const i = stage.rig.segs.findIndex((x) => x.id === id);
  const s = stage.rig.segs[i];
  const ms = matrices(stage.rig, lesion.deformity.pose ?? {}, 1);
  return s.pivot.clone().add(s.distal.clone().multiplyScalar(id === "foot" ? 3 : 4)).multiplyScalar(stage.cm).applyMatrix4(ms[i]).multiplyScalar(1 / stage.cm);
}

function viewFor(kind: NerveView, lesion: Lesion, cm: number, focus: Vector3 | null) {
  const arm = lesion.limb === "arm";
  let target: Vector3;
  let dir: Vector3;
  let dist: number;
  if (kind === "close") {
    if (arm && lesion.deformity.pose?.scapula) {
      target = new Vector3(-11, 47, -6);
      dir = new Vector3(-0.35, 0.25, -1);
      dist = 70;
    } else if (arm) {
      target = focus ?? new Vector3(-25.5, -1.5, 4);
      // A bent elbow puts the hand out in front: look at its profile from the side.
      dir = lesion.deformity.pose?.elbow ? new Vector3(-1, 0.18, 0.12) : new Vector3(-0.85, 0.22, 0.65);
      dist = 50;
    } else {
      target = focus ?? new Vector3(-8, -79, 2);
      dir = new Vector3(-1, 0.12, 0.08);
      dist = 62;
    }
  } else if (kind === "lesion") {
    const p = new Vector3(...NERVES[lesion.at.nerve].points[Math.round(lesion.at.index)]);
    target = p;
    dir = new Vector3(-0.6, 0.15, p.z < -3.5 ? -1 : 1);
    dist = arm ? 48 : 60;
  } else {
    target = arm ? new Vector3(-19, 30, -1) : new Vector3(-8, -34, -1);
    dir = new Vector3(-0.45, 0.06, kind === "back" ? -1 : 1);
    dist = arm ? 160 : 270;
  }
  const t = target.clone().multiplyScalar(cm);
  return { target: t, position: t.clone().add(dir.normalize().multiplyScalar(dist * cm)) };
}

/* ---------- scene ---------- */

type Props = {
  lesion: Lesion;
  mode: NerveMode;
  deformed: boolean;
  view: { kind: NerveView; at: number };
  labels: boolean;
  hidden: boolean;
  onReady: (ok: boolean) => void;
};

function World({ lesion, mode, deformed, view, labels, hidden, onReady, bridge }: Props & { bridge: RefObject<SpotBridge> }) {
  const parts = useParts(WANT, "nerves", onReady);
  const mats = useMemo(() => makeMats(), []);
  const stage = useMemo(() => (parts ? buildStage(parts, lesion.limb, mats) : null), [parts, lesion.limb, mats]);
  const reduced = useReducedMotion();
  const cam = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.2), [cam, size.width, size.height]);

  const showNerves = mode === "muscles" && !hidden;
  useEffect(() => {
    if (!stage) return;
    paint(stage, lesion, mode, mats);
    drawNerves(stage, lesion, mats, showNerves);
  }, [stage, lesion, mode, mats, showNerves]);

  const target = useRef(0);
  useEffect(() => {
    target.current = deformed ? 1 : 0;
  }, [deformed]);
  useFrame((_, dt) => {
    if (!stage) return;
    step(stage, lesion, target.current, Math.min(dt, 0.05), reduced, mats, showNerves, bridge, labels, hidden);
  });

  const cm = parts?.cm ?? 0;
  const focus = useMemo(() => (stage ? focusOf(stage, lesion) : null), [stage, lesion]);
  const goal = useMemo(() => (cm ? { ...viewFor(view.kind, lesion, cm, focus), at: view.at } : null), [cm, view.kind, view.at, lesion, focus]);
  useOrbit(goal, bridge);

  return stage ? <primitive object={stage.group} /> : null;
}

export default function NervesScene(props: Props & { description: string }) {
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  const { description, ...rest } = props;
  return (
    <div className="ob-canvas" role="img" aria-label={description} data-labels={props.labels ? "on" : "off"}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World {...rest} bridge={bridge} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}

