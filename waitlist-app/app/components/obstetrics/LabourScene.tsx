"use client";

// The labour simulator's 3D view: the female pelvis from the Anatomy tab's model, the axis of
// the birth canal (curve of Carus) worked out from its landmarks, and a fetal head with its
// sutures and fontanelles that follows the scenario's keyframes (station, rotation, flexion).

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { loadMeshes, points, unitsPerMm } from "../body/loadMeshes";
import type { Key } from "../../../lib/obstetrics/labour";
import { liftView, setSpots, SpotLabels, type SpotBridge } from "./Spots";
import { DPR, GL } from "../body/gl";

export type LabourView = "side" | "front" | "oblique";

type V3 = [number, number, number];
type Pelvis = {
  meshes: { key: string; geometry: BufferGeometry; tone: "bone" | "faint" }[];
  /** Scene units per cm. */
  cm: number;
  promontory: Vector3;
  symphysisTop: Vector3;
  symphysisBottom: Vector3;
  spineR: Vector3;
  spineL: Vector3;
  coccyx: Vector3;
  /** Axis of the birth canal; arc length parameter. */
  axis: CatmullRomCurve3;
  axisLength: number;
  /** Arc length (scene units) at the interspinous plane. */
  atSpines: number;
  centre: Vector3;
};

/* ---------- landmarks from the female pelvis ---------- */

async function buildPelvis(): Promise<Pelvis> {
  const [female, bones, u] = await Promise.all([
    loadMeshes("female", (k) => ["hip:right:f", "hip:left:f", "sacrum:c:f", "coccyx:c:f"].includes(k)),
    loadMeshes("bone", (k) => ["lumbar:c", "femur:right", "femur:left"].includes(k)),
    unitsPerMm(),
  ]);
  const cm = u * 10;
  const hipR = points(female.get("hip:right:f")!);
  const hipL = points(female.get("hip:left:f")!);
  const sac = points(female.get("sacrum:c:f")!);
  const coc = points(female.get("coccyx:c:f")!);
  const hips = [...hipR, ...hipL];
  const midline = 1.5 * cm;
  const maxBy = (a: V3[], f: (p: V3) => number) => a.reduce((x, y) => (f(y) > f(x) ? y : x));
  const sym = hips.filter((p) => Math.abs(p[0]) < midline);
  const symTop = maxBy(sym, (p) => p[1]);
  const symBot = maxBy(sym, (p) => -p[1]);
  const sacTop = Math.max(...sac.map((p) => p[1]));
  const prom = maxBy(
    sac.filter((p) => Math.abs(p[0]) < midline && p[1] > sacTop - 3 * cm),
    (p) => p[2],
  );
  const cocTip = maxBy(coc, (p) => -p[1]);
  const spine = (a: V3[]) =>
    maxBy(
      a.filter((p) => p[1] < symTop[1] && p[1] > symBot[1] - 3 * cm && p[2] < symBot[2] - 4 * cm),
      (p) => -Math.abs(p[0]),
    );
  const v = (p: V3) => new Vector3(...p);
  const promontory = v(prom);
  const symphysisTop = v(symTop);
  const symphysisBottom = v(symBot);
  const spineR = v(spine(hipR));
  const spineL = v(spine(hipL));
  const coccyx = v(cocTip);

  // The curve of Carus: down the axis of the inlet, through the midpelvis, then forward under
  // the pubic arch. Points lie in the midsagittal plane.
  const inlet = promontory.clone().add(symphysisTop).multiplyScalar(0.5).setX(0);
  const along = symphysisTop.clone().sub(promontory);
  const normal = new Vector3(0, -along.z, along.y).normalize(); // up and forward, towards the umbilicus
  if (normal.y < 0) normal.negate();
  const mid = spineR.clone().add(spineL).multiplyScalar(0.5).setX(0);
  const sb = symphysisBottom.clone().setX(0);
  const axis = new CatmullRomCurve3(
    [
      inlet.clone().addScaledVector(normal, 30 * cm),
      inlet.clone().addScaledVector(normal, 12 * cm),
      inlet,
      mid,
      sb.clone().add(new Vector3(0, -3.2 * cm, -2.6 * cm)),
      sb.clone().add(new Vector3(0, -6 * cm, 3.5 * cm)),
      sb.clone().add(new Vector3(0, -9 * cm, 14 * cm)),
      sb.clone().add(new Vector3(0, -11 * cm, 34 * cm)),
    ],
    false,
    "centripetal",
  );
  const axisLength = axis.getLength();
  // Arc length nearest the interspinous midpoint.
  let atSpines = 0;
  let best = Infinity;
  for (let i = 0; i <= 400; i++) {
    const d = axis.getPointAt(i / 400).distanceTo(mid);
    if (d < best) {
      best = d;
      atSpines = (i / 400) * axisLength;
    }
  }

  const meshes: Pelvis["meshes"] = [];
  for (const [key, geometry] of female) meshes.push({ key, geometry, tone: "bone" });
  for (const [key, geometry] of bones) meshes.push({ key, geometry, tone: "faint" });
  return {
    meshes,
    cm,
    promontory,
    symphysisTop,
    symphysisBottom,
    spineR,
    spineL,
    coccyx,
    axis,
    axisLength,
    atSpines,
    centre: inlet.clone().lerp(mid, 0.6),
  };
}

let pelvisJob: Promise<Pelvis> | null = null;
const getPelvis = () => {
  if (!pelvisJob) {
    pelvisJob = buildPelvis();
    pelvisJob.catch(() => (pelvisJob = null));
  }
  return pelvisJob;
};

/* ---------- the fetal head ---------- */

// True diameters (cm) shrunk so the head clears this pelvis; the captions give true values.
const HEAD_SCALE = 0.8;
const R = { x: 5.75 * HEAD_SCALE, y: 4.9 * HEAD_SCALE, z: 4.75 * HEAD_SCALE }; // occipitofrontal, vertical, biparietal (half)

const dir = (x: number, y: number, z: number) => new Vector3(x, y, z).normalize();
/** Point on the head's surface in the direction `d` (unit-sphere direction, local axes). */
const onHead = (d: Vector3, cm: number, lift = 1.012) => new Vector3(d.x * R.x, d.y * R.y, d.z * R.z).multiplyScalar(cm * lift);

function arc(a: Vector3, b: Vector3, n = 24): Vector3[] {
  const q = new Quaternion();
  const qa = new Quaternion();
  const qb = new Quaternion().setFromUnitVectors(a, b);
  return Array.from({ length: n + 1 }, (_, i) => a.clone().applyQuaternion(q.copy(qa).slerp(qb, i / n)));
}

// Local frame: +X towards the occiput, +Y the vertex, +Z the baby's left.
const BREGMA = dir(-0.42, 0.91, 0);
const LAMBDA = dir(0.62, 0.79, 0);

function buildHead(cm: number): Group {
  const head = new Group();
  const skin = new MeshStandardMaterial({ color: "#e7b59c", roughness: 0.55 });
  const ball = new Mesh(new SphereGeometry(1, 64, 48), skin);
  ball.scale.set(R.x * cm, R.y * cm, R.z * cm);
  head.add(ball);

  const seam = new MeshStandardMaterial({ color: "#5c3328", roughness: 0.7 });
  const tube = (dirs: Vector3[]) => {
    const pts = dirs.map((d) => onHead(d, cm, 1.006));
    const curve = new CatmullRomCurve3(pts);
    head.add(new Mesh(new TubeGeometry(curve, pts.length * 2, 0.06 * cm, 6, false), seam));
  };
  tube(arc(BREGMA, LAMBDA)); // sagittal
  tube(arc(BREGMA, dir(-1, 0.28, 0))); // frontal (metopic)
  for (const z of [1, -1]) {
    tube(arc(BREGMA, dir(-0.2, 0.05, z))); // coronal
    tube(arc(LAMBDA, dir(0.75, 0.0, 0.66 * z))); // lambdoid
  }

  // Fontanelles: the anterior a diamond, the posterior a small triangle.
  const membrane = new MeshStandardMaterial({ color: "#a8685a", roughness: 0.8, side: DoubleSide });
  const patch = (shape: Shape, at: Vector3, sagittal: Vector3) => {
    const m = new Mesh(new ShapeGeometry(shape), membrane);
    const p = onHead(at, cm, 1.01);
    const nrm = new Vector3(at.x / R.x, at.y / R.y, at.z / R.z).normalize();
    const xAxis = sagittal.clone().sub(nrm.clone().multiplyScalar(sagittal.dot(nrm))).normalize();
    const yAxis = new Vector3().crossVectors(nrm, xAxis);
    m.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(xAxis, yAxis, nrm));
    m.position.copy(p);
    head.add(m);
  };
  const s = cm;
  const diamond = new Shape();
  diamond.moveTo(-1.5 * s, 0);
  diamond.lineTo(0, 0.9 * s);
  diamond.lineTo(1.2 * s, 0);
  diamond.lineTo(0, -0.9 * s);
  diamond.closePath();
  const back = LAMBDA.clone().sub(BREGMA).normalize();
  patch(diamond, BREGMA, back);
  const tri = new Shape();
  tri.moveTo(-0.45 * s, 0);
  tri.lineTo(0.5 * s, 0.5 * s);
  tri.lineTo(0.5 * s, -0.5 * s);
  tri.closePath();
  patch(tri, LAMBDA, back);

  // A hint of the face, so the way it looks is clear when the head extends.
  const feature = new MeshStandardMaterial({ color: "#7a4a3e", roughness: 0.6 });
  for (const z of [0.32, -0.32]) {
    const eye = new Mesh(new SphereGeometry(0.28 * cm, 12, 8), feature);
    eye.position.copy(onHead(dir(-0.9, -0.12, z), cm, 0.98));
    head.add(eye);
  }
  const nose = new Mesh(new SphereGeometry(0.42 * cm, 12, 8), skin);
  nose.position.copy(onHead(dir(-1, -0.36, 0), cm, 0.97));
  head.add(nose);
  return head;
}

function buildTrunk(cm: number): Group {
  const g = new Group();
  const mat = new MeshStandardMaterial({ color: "#f0c9b4", roughness: 0.6, transparent: true, opacity: 0.16, depthWrite: false });
  const body = new Mesh(new SphereGeometry(1, 40, 28), mat);
  body.scale.set(4.2 * cm * HEAD_SCALE, 11 * cm * HEAD_SCALE, 5.6 * cm * HEAD_SCALE); // x: front–back, z: shoulder to shoulder
  g.add(body);
  const shoulders = new Mesh(new SphereGeometry(1, 32, 16), mat);
  shoulders.scale.set(3.6 * cm * HEAD_SCALE, 2.6 * cm * HEAD_SCALE, 6.2 * cm * HEAD_SCALE);
  shoulders.position.set(0, 8.2 * cm * HEAD_SCALE, 0);
  g.add(shoulders);
  return g;
}

/* ---------- pose ---------- */

const MOTHER_LEFT = new Vector3(1, 0, 0);
const DEG = Math.PI / 180;

/** The frame of the canal at arc length s: travel direction T and anterior A (towards the symphysis). */
function frameAt(p: Pelvis, s: number) {
  const u = Math.min(Math.max(s / p.axisLength, 0), 1);
  const point = p.axis.getPointAt(u);
  const T = p.axis.getTangentAt(u).normalize();
  const A = new Vector3().crossVectors(T, MOTHER_LEFT).normalize();
  return { point, T, A };
}

/** Unit direction pointing at angle θ (0 anterior, +90 mother's left) across the canal. */
const across = (A: Vector3, θ: number) => A.clone().multiplyScalar(Math.cos(θ * DEG)).addScaledVector(MOTHER_LEFT, Math.sin(θ * DEG));

function placeHead(head: Group, p: Pelvis, k: Key) {
  // Orientation first (the leading point depends on it), then slide along the axis.
  let s = p.atSpines + k.station * p.cm;
  for (let pass = 0; pass < 3; pass++) {
    const { T, A } = frameAt(p, s);
    const X0 = across(A, k.occiput); // towards the occiput
    const Y0 = T.clone(); // vertex leads
    const Z0 = new Vector3().crossVectors(X0, Y0).normalize();
    const f = k.flexion * DEG; // flexion tips the occiput down the canal
    const X = X0.clone().multiplyScalar(Math.cos(f)).addScaledVector(Y0, Math.sin(f));
    const Y = Y0.clone().multiplyScalar(Math.cos(f)).addScaledVector(X0, -Math.sin(f));
    const Z = Z0;
    head.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(X, Y, Z));
    // Distance from the centre to the leading surface along T.
    const lead = Math.sqrt((R.x * T.dot(X)) ** 2 + (R.y * T.dot(Y)) ** 2 + (R.z * T.dot(Z)) ** 2) * p.cm;
    const want = p.atSpines + k.station * p.cm - lead;
    if (Math.abs(want - s) < 1e-4) break;
    s = want;
  }
  head.position.copy(frameAt(p, s).point);
  return s;
}

function placeTrunk(trunk: Group, p: Pelvis, k: Key, headAt: number) {
  // The trunk follows the head down the same canal; its shoulders end points at the head.
  const s = headAt - (R.y + 11 * HEAD_SCALE) * p.cm;
  const { point, T, A } = frameAt(p, s);
  const Y = T; // long axis, shoulders forward
  const Z = across(A, k.shoulders); // shoulder to shoulder
  const X = new Vector3().crossVectors(Y, Z).normalize();
  trunk.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(X, Y, Z));
  trunk.position.copy(point);
}

/* ---------- the scene ---------- */

const NEAR_HALF = new Set(["hip:right:f", "femur:right"]);

/** Shift the picture up so the model sits above the caption in the lower part of the stage. */
function useLift(fraction: number) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useEffect(() => {
    liftView(camera as PerspectiveCamera, size.width, size.height, fraction);
  }, [camera, size.width, size.height, fraction]);
}



type Bridge = SpotBridge;

function World({ pose, view, bridge, onReady }: { pose: Key; view: { kind: LabourView; at: number }; bridge: RefObject<Bridge>; onReady: (ok: boolean) => void }) {
  const get = useThree((s) => s.get);
  const [pelvis, setPelvis] = useState<Pelvis | null>(null);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<{ target: Vector3; position: Vector3 } | null>(null);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useLift(0.1);

  useEffect(() => {
    let live = true;
    getPelvis()
      .then((p) => {
        if (!live) return;
        setPelvis(p);
        onReady(true);
      })
      .catch(() => live && onReady(false));
    return () => {
      live = false;
    };
  }, [onReady]);

  const head = useMemo(() => (pelvis ? buildHead(pelvis.cm) : null), [pelvis]);
  const trunk = useMemo(() => (pelvis ? buildTrunk(pelvis.cm) : null), [pelvis]);
  const axisTube = useMemo(() => {
    if (!pelvis) return null;
    const u0 = Math.max(0, (pelvis.atSpines - 18 * pelvis.cm) / pelvis.axisLength);
    const u1 = Math.min(1, (pelvis.atSpines + 12 * pelvis.cm) / pelvis.axisLength);
    const pts = Array.from({ length: 40 }, (_, i) => pelvis.axis.getPointAt(u0 + ((u1 - u0) * i) / 39));
    return new TubeGeometry(new CatmullRomCurve3(pts), 80, 0.05 * pelvis.cm, 6, false);
  }, [pelvis]);
  const spinesLine = useMemo(() => {
    if (!pelvis) return null;
    return new TubeGeometry(new CatmullRomCurve3([pelvis.spineR, pelvis.spineL]), 8, 0.06 * pelvis.cm, 6, false);
  }, [pelvis]);

  // Controls.
  useEffect(() => {
    const c = new OrbitControls(get().camera, get().gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.rotateSpeed = 0.8;
    c.screenSpacePanning = true;
    c.addEventListener("start", () => (flight.current = null));
    controls.current = c;
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [get]);

  // Fly to a view.
  useEffect(() => {
    const c = controls.current;
    if (!pelvis || !c) return;
    const camera = get().camera as PerspectiveCamera;
    camera.near = 0.005;
    camera.far = 50;
    camera.updateProjectionMatrix();
    const d = 78 * pelvis.cm;
    const dirs: Record<LabourView, Vector3> = {
      side: new Vector3(-1, 0.12, 0.08),
      front: new Vector3(0.05, 0.25, 1),
      oblique: new Vector3(-0.75, 0.3, 0.6),
    };
    const target = pelvis.centre.clone().add(new Vector3(0, 3 * pelvis.cm, 2 * pelvis.cm));
    const position = target.clone().add(dirs[view.kind].normalize().multiplyScalar(d));
    if (reduced || view.at === 0) {
      c.target.copy(target);
      camera.position.copy(position);
      c.update();
    } else flight.current = { target, position };
  }, [pelvis, view, get, reduced]);

  // Landmark labels for the overlay.
  useEffect(() => {
    if (!pelvis) return;
    setSpots(bridge, [
      { id: "promontory", text: "Sacral promontory", at: pelvis.promontory },
      { id: "symphysis", text: "Pubic symphysis", at: pelvis.symphysisTop },
      { id: "spines", text: "Ischial spines · station 0", at: pelvis.spineL },
      { id: "coccyx", text: "Coccyx", at: pelvis.coccyx },
    ]);
  }, [pelvis, bridge]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const camera = get().camera as PerspectiveCamera;
    const f = flight.current;
    if (f) {
      const k = 1 - Math.exp(-delta * 4.5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.001) flight.current = null;
    }
    c.update(delta);
    if (pelvis && head && trunk) {
      const s = placeHead(head, pelvis, pose);
      placeTrunk(trunk, pelvis, pose, s);
    }
    const draw = bridge.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const size = get().size;
      draw(camera, size.width, size.height);
    }
  });

  const boneMat = useMemo(() => new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.72, side: DoubleSide }), []);
  const faintMat = useMemo(
    () => new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.8, transparent: true, opacity: 0.16, depthWrite: false }),
    [],
  );
  const axisMat = useMemo(() => new MeshStandardMaterial({ color: new Color("#b9a8f5"), emissive: new Color("#b9a8f5"), emissiveIntensity: 0.4, transparent: true, opacity: 0.55 }), []);
  const spineMat = useMemo(() => new MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.25, transparent: true, opacity: 0.5 }), []);

  if (!pelvis || !head || !trunk) return null;
  return (
    <group>
      {pelvis.meshes.map((m) => (
        <mesh
          key={m.key}
          geometry={m.geometry}
          material={m.tone === "bone" ? boneMat : faintMat}
          renderOrder={m.tone === "faint" ? 2 : 0}
          // Side and angled views are a sagittal section: the near (right) half is cut away.
          visible={view.kind === "front" || !NEAR_HALF.has(m.key)}
        />
      ))}
      {axisTube && <mesh geometry={axisTube} material={axisMat} />}
      {spinesLine && <mesh geometry={spinesLine} material={spineMat} />}
      <primitive object={head} />
      <primitive object={trunk} />
    </group>
  );
}

function Lights() {
  const rig = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (rig.current) rig.current.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight args={["#f6f3ee", "#16120f", 0.85]} />
      <group ref={rig}>
        <directionalLight position={[3, 4, 5]} intensity={1.8} color="#fff4e8" />
        <directionalLight position={[-4, 1, 2]} intensity={0.45} color="#e6e2ff" />
        <directionalLight position={[-2, 2.5, -6]} intensity={0.9} color="#dfe8ff" />
      </group>
    </>
  );
}

export default function LabourScene({
  pose,
  view,
  labels,
  onReady,
  description,
}: {
  pose: Key;
  view: { kind: LabourView; at: number };
  labels: boolean;
  onReady: (ok: boolean) => void;
  description: string;
}) {
  const bridge = useRef<Bridge>({ spots: [], draw: null });
  return (
    <div className="ob-canvas" role="img" aria-label={description} data-labels={labels ? "on" : "off"}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 3], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World pose={pose} view={view} bridge={bridge} onReady={onReady} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}
