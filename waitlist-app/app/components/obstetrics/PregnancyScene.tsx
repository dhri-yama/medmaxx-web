"use client";

// The pregnancy timeline's 3D view: the female skeleton from the Anatomy tab's model with a
// uterus that grows week by week to the fundal landmarks (symphysis, umbilicus,
// xiphisternum), and the baby inside it, turning head down in the third trimester.

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry as Geometry, CapsuleGeometry, CylinderGeometry, DoubleSide, LatheGeometry, Vector2, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, SphereGeometry, Vector3, type BufferGeometry } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { loadMeshes, points, unitsPerMm } from "../body/loadMeshes";
import { cephalic, fundusAt, sizeAt } from "../../../lib/obstetrics/pregnancy";
import { liftView, setSpots, SpotLabels, type SpotBridge } from "./Spots";
import { DPR, GL } from "../body/gl";

export type PregnancyView = "front" | "side";

type Organ = { key: string; geometry: BufferGeometry; look: "organ" | "glass" | "artery" | "vein" | "breast"; shift: "none" | "gut" | "up" };

type Body = {
  bones: { key: string; geometry: BufferGeometry; faint: boolean }[];
  organs: Organ[];
  /** Lowest point of the small and large bowel, for pushing them up as the uterus rises. */
  gutBottom: number;
  cm: number;
  symphysis: Vector3;
  umbilicus: Vector3;
  xiphisternum: Vector3;
  /** Front of the lumbar spine, where the back of the uterus rests. */
  spineFrontZ: number;
  /** Front of the abdomen, for placing the landmark marks. */
  frontZ: number;
  /** The real full-term placenta (Human Reference Atlas), as a unit disc facing front and back. */
  placenta: BufferGeometry | null;
};

/** Centre the placenta, turn its thin axis front-to-back and scale it to a unit disc. */
function unitPlacenta(g: BufferGeometry | undefined): BufferGeometry | null {
  if (!g) return null;
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const c = b.getCenter(new Vector3());
  const half = b.getSize(new Vector3()).multiplyScalar(0.5);
  const sizes = [half.x, half.y, half.z];
  const thin = sizes.indexOf(Math.min(...sizes));
  const order = [0, 1, 2].filter((j) => j !== thin).concat(thin); // thin axis becomes z
  const src = g.getAttribute("position");
  const out = new Float32Array(src.count * 3);
  const centre = [c.x, c.y, c.z];
  for (let i = 0; i < src.count; i++) {
    const v = [src.getX(i), src.getY(i), src.getZ(i)];
    for (let j = 0; j < 3; j++) out[i * 3 + j] = (v[order[j]] - centre[order[j]]) / sizes[order[j]];
  }
  const geo = new Geometry();
  geo.setAttribute("position", new BufferAttribute(out, 3));
  if (g.index) geo.setIndex(g.index.clone());
  geo.computeVertexNormals();
  return geo;
}

/** Put the real placenta in place of the drawn one, once the body has loaded. */
function swapPlacenta(contents: Group, geometry: BufferGeometry | null) {
  const mesh = contents.getObjectByName("placenta") as Mesh | undefined;
  if (mesh && geometry && mesh.geometry !== geometry) mesh.geometry = geometry;
}

const SKIP = new Set(["hip:right", "hip:left", "sacrum:c"]); // the female versions replace them

async function buildBody(): Promise<Body> {
  const [bone, female, organ, artery, vein, u, extras] = await Promise.all([
    loadMeshes("bone", (k) => !SKIP.has(k)),
    loadMeshes("female", (k) => ["hip:right:f", "hip:left:f", "sacrum:c:f", "coccyx:c:f", "breast:right:f", "breast:left:f"].includes(k)),
    loadMeshes("organ", (k) => ["bladder:c", "rectum:c", "smallintestine:c", "largeintestine:c", "appendix:c", "liver:c", "gallbladder:c", "stomach:c", "spleen:c", "kidney:left", "kidney:right", "heart:c", "lung:left", "lung:right", "diaphragm:c", "pancreas:c", "duodenum:c"].includes(k)),
    loadMeshes("artery", (k) => ["aorta:c", "common-iliac-artery:left", "common-iliac-artery:right"].includes(k)),
    loadMeshes("vein", (k) => ["inferior-vena-cava:c", "common-iliac-vein:left", "common-iliac-vein:right"].includes(k)),
    unitsPerMm(),
    loadMeshes("extras", (k) => k === "placenta:c:f").catch(() => new Map<string, BufferGeometry>()),
  ]);
  const cm = u * 10;
  const hips = [...points(female.get("hip:right:f")!), ...points(female.get("hip:left:f")!)];
  const sym = hips.filter((p) => Math.abs(p[0]) < 1.5 * cm).reduce((a, b) => (b[1] > a[1] ? b : a));
  const sternum = points(bone.get("sternum:c")!);
  const xiph = sternum.reduce((a, b) => (b[1] < a[1] ? b : a));
  const lumbar = points(bone.get("lumbar:c")!);
  const lTop = Math.max(...lumbar.map((p) => p[1]));
  const lBot = Math.min(...lumbar.map((p) => p[1]));
  const umbY = lTop - 0.58 * (lTop - lBot); // about the L3/L4 disc
  const spineFrontZ = Math.max(...lumbar.filter((p) => Math.abs(p[1] - umbY) < 3 * cm).map((p) => p[2]));
  const ribs = [...points(bone.get("ribs:right")!), ...points(bone.get("ribs:left")!)];
  const frontZ = Math.max(xiph[2], ...hips.map((p) => p[2]), ...ribs.filter((p) => p[1] < xiph[1] + 4 * cm).map((p) => p[2])) + 2 * cm;
  const bones: Body["bones"] = [];
  for (const [key, geometry] of bone) {
    const near = ["lumbar:c", "thoracic:c", "ribs:right", "ribs:left", "sternum:c", "femur:right", "femur:left"].includes(key);
    bones.push({ key, geometry, faint: !near });
  }
  const organs: Organ[] = [];
  const BOWEL = new Set(["smallintestine:c", "largeintestine:c", "appendix:c"]);
  const UPPER = new Set(["stomach:c", "liver:c", "gallbladder:c", "spleen:c", "diaphragm:c", "duodenum:c", "pancreas:c"]);
  let gutBottom = Infinity;
  for (const [key, geometry] of organ) {
    if (BOWEL.has(key)) gutBottom = Math.min(gutBottom, ...points(geometry).map((p) => p[1]));
    organs.push({ key, geometry, look: ["lung:left", "lung:right", "diaphragm:c", "heart:c"].includes(key) ? "glass" : "organ", shift: BOWEL.has(key) ? "gut" : UPPER.has(key) ? "up" : "none" });
  }
  for (const [key, geometry] of artery) organs.push({ key, geometry, look: "artery", shift: "none" });
  for (const [key, geometry] of vein) organs.push({ key, geometry, look: "vein", shift: "none" });
  for (const [key, geometry] of female) {
    if (key.startsWith("hip") || key.startsWith("sacrum") || key.startsWith("coccyx")) bones.push({ key, geometry, faint: false });
    else if (key.startsWith("breast")) organs.push({ key, geometry, look: "breast", shift: "none" });
  }
  return {
    placenta: unitPlacenta(extras.get("placenta:c:f")),
    bones,
    organs,
    gutBottom,
    cm,
    symphysis: new Vector3(0, sym[1], sym[2]),
    umbilicus: new Vector3(0, umbY, frontZ),
    xiphisternum: new Vector3(0, xiph[1], xiph[2]),
    spineFrontZ,
    frontZ,
  };
}

let job: Promise<Body> | null = null;
const getBody = () => {
  if (!job) {
    job = buildBody();
    job.catch(() => (job = null));
  }
  return job;
};

/** The y of a fundal level: 0 symphysis, 1 umbilicus, 2 xiphisternum. */
function levelY(b: Body, level: number) {
  const s = b.symphysis.y;
  const u = b.umbilicus.y;
  const x = b.xiphisternum.y;
  return level <= 1 ? s + (u - s) * level : u + (x - u) * (level - 1);
}

/** A curled fetus in the attitude of flexion, about 1 unit from crown to rump. */
function buildBaby(): Group {
  const g = new Group();
  const skin = new MeshStandardMaterial({ color: "#e7b59c", roughness: 0.55 });
  const add = (geo: BufferGeometry, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]) => {
    const m = new Mesh(geo, skin);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    g.add(m);
  };
  const ball = new SphereGeometry(1, 32, 24);
  // Head, chin tucked onto the chest.
  add(ball, [0, 0.34, 0.06], [0.3, 0, 0], [0.2, 0.22, 0.21]);
  // Trunk, curved forward.
  add(ball, [0, 0.02, -0.03], [0.25, 0, 0], [0.17, 0.27, 0.15]);
  for (const x of [0.11, -0.11]) {
    // Thigh flexed up against the abdomen, shin folded back, foot.
    add(new CapsuleGeometry(0.055, 0.2, 6, 12), [x * 0.95, -0.12, 0.13], [-1.25, 0, x > 0 ? -0.15 : 0.15]);
    add(new CapsuleGeometry(0.045, 0.19, 6, 12), [x * 1.05, 0.0, 0.25], [0.35, 0, 0]);
    add(ball, [x * 1.05, 0.12, 0.27], [0, 0, 0], [0.04, 0.03, 0.07]);
    // Arm folded across the chest.
    add(new CapsuleGeometry(0.035, 0.16, 6, 12), [x * 0.7, 0.13, 0.12], [-0.4, 0, x > 0 ? 0.9 : -0.9]);
  }
  return g;
}

/** Size the uterus for week `w`, place the baby, placenta and cord in it, and push the bowel up. */
function grow(m: Mesh, inner: Group, body: Body, w: number, gut: Group, upper: Group) {
  swapPlacenta(inner, body.placenta);
  const cm = body.cm;
  const bottom = body.symphysis.y - 3 * cm;
  const top = Math.max(levelY(body, fundusAt(w).level), bottom + 7.5 * cm);
  const h = top - bottom;
  const rx = Math.min(h * 0.4, 15 * cm);
  const rz = Math.min(h * 0.34, 13 * cm);
  // The pregnant uterus: a pear (cervix below, round fundus) sized to the week.
  m.scale.set(rx, h, rz);
  const centreZ = body.spineFrontZ + rz + 1 * cm;
  m.position.set(0, bottom, centreZ);
  // Contents sit in a unit sphere scaled to the cavity.
  inner.position.set(0, bottom + h / 2, centreZ);
  const baby = inner.getObjectByName("baby")!;
  const placenta = inner.getObjectByName("placenta")!;
  const cord = inner.getObjectByName("cord")!;
  const L = Math.max(sizeAt(w).length * 0.62, 0.3) * cm;
  const ry = h / 2;
  baby.visible = w >= 7;
  baby.scale.setScalar(Math.min(L, ry * 1.5));
  baby.rotation.set(0, 0, Math.PI * cephalic(w));
  placenta.visible = w >= 10;
  placenta.scale.set(rx * 0.55, ry * 0.5, rz * 0.12);
  placenta.position.set(0, ry * 0.35, -rz * 0.78);
  cord.visible = w >= 10;
  cord.scale.set(Math.max(0.1 * cm, rx * 0.03), ry * 0.5, Math.max(0.1 * cm, rx * 0.03));
  cord.position.set(0, ry * 0.05, -rz * 0.45);
  cord.rotation.set(0.9, 0, 0);
  // Bowel and the upper organs move up and aside as the fundus rises.
  const lift = Math.max(0, top - body.gutBottom - 2 * cm);
  gut.position.set(0, lift * 0.75, -Math.min(lift, 10 * cm) * 0.35);
  gut.scale.set(1, Math.max(0.65, 1 - lift / (60 * cm)), 1);
  upper.position.set(0, Math.max(0, top - body.umbilicus.y) * 0.18, 0);
}

/** Unit pregnant uterus: y from 0 (external os) to 1 (fundus), widest radius 1. */
function uterusShape(): LatheGeometry {
  const prof: Vector2[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const y = i / n;
    let r: number;
    if (y < 0.1) r = 0.16 + y * 0.4; // cervix
    else if (y < 0.5) r = 0.2 + 0.8 * Math.sin(((y - 0.1) / 0.4) * (Math.PI / 2)); // lower segment widening
    else r = Math.sqrt(Math.max(0, 1 - ((y - 0.5) / 0.5) ** 2)); // round body and fundus
    prof.push(new Vector2(Math.max(r, i === n ? 0 : 0.001), y));
  }
  const g = new LatheGeometry(prof, 48);
  g.computeVertexNormals();
  return g;
}

function buildContents(): Group {
  const g = new Group();
  const baby = buildBaby();
  baby.name = "baby";
  g.add(baby);
  const placenta = new Mesh(new SphereGeometry(1, 32, 16), new MeshStandardMaterial({ color: "#8e2f3a", roughness: 0.55 }));
  placenta.name = "placenta";
  g.add(placenta);
  const cord = new Mesh(new CylinderGeometry(1, 1, 1, 12), new MeshStandardMaterial({ color: "#d9c9de", roughness: 0.4 }));
  cord.name = "cord";
  g.add(cord);
  return g;
}

function World({ week, view, bridge, onReady }: { week: number; view: { kind: PregnancyView; at: number }; bridge: RefObject<SpotBridge>; onReady: (ok: boolean) => void }) {
  const get = useThree((s) => s.get);
  const [body, setBody] = useState<Body | null>(null);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<{ target: Vector3; position: Vector3 } | null>(null);
  const uterus = useRef<Mesh>(null);
  const [contents] = useState(buildContents);
  const [pear] = useState(uterusShape);
  const gut = useRef<Group>(null);
  const upper = useRef<Group>(null);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const shown = useRef(week);
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.1), [cam, size.width, size.height]);

  useEffect(() => {
    let live = true;
    getBody()
      .then((b) => {
        if (!live) return;
        setBody(b);
        onReady(true);
      })
      .catch(() => live && onReady(false));
    return () => {
      live = false;
    };
  }, [onReady]);

  useEffect(() => {
    const c = new OrbitControls(get().camera, get().gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.screenSpacePanning = true;
    c.addEventListener("start", () => (flight.current = null));
    controls.current = c;
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [get]);

  useEffect(() => {
    const c = controls.current;
    if (!body || !c) return;
    const camera = get().camera as PerspectiveCamera;
    camera.near = 0.01;
    camera.far = 50;
    camera.updateProjectionMatrix();
    const target = new Vector3(0, (body.symphysis.y + body.xiphisternum.y) / 2 - 4 * body.cm, body.spineFrontZ + 6 * body.cm);
    const dirs: Record<PregnancyView, Vector3> = { front: new Vector3(0.12, 0.08, 1), side: new Vector3(-1, 0.06, 0.25) };
    const position = target.clone().add(dirs[view.kind].normalize().multiplyScalar(175 * body.cm));
    if (reduced || view.at === 0) {
      c.target.copy(target);
      camera.position.copy(position);
      c.update();
    } else flight.current = { target, position };
  }, [body, view, get, reduced]);

  useEffect(() => {
    if (!body) return;
    setSpots(bridge, [
      { id: "xiph", text: "Xiphisternum · 36 wk", at: new Vector3(0, body.xiphisternum.y, body.frontZ + 2 * body.cm) },
      { id: "umb", text: "Umbilicus · 24 wk", at: body.umbilicus.clone().setZ(body.frontZ + 2 * body.cm) },
      { id: "sym", text: "Symphysis · 12 wk", at: body.symphysis.clone().setZ(body.symphysis.z + 2 * body.cm) },
    ]);
  }, [body, bridge]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c || !body) return;
    const camera = get().camera as PerspectiveCamera;
    const f = flight.current;
    if (f) {
      const k = 1 - Math.exp(-delta * 4.5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.002) flight.current = null;
    }
    c.update(delta);

    // Ease the shown week towards the chosen one so the uterus grows smoothly.
    shown.current = reduced ? week : shown.current + (week - shown.current) * (1 - Math.exp(-delta * 6));
    if (uterus.current && gut.current && upper.current) grow(uterus.current, contents, body, shown.current, gut.current, upper.current);

    const draw = bridge.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const size = get().size;
      draw(camera, size.width, size.height);
    }
  });

  const boneMat = useMemo(() => new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.72, side: DoubleSide }), []);
  const faintMat = useMemo(() => new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.8, transparent: true, opacity: 0.22, depthWrite: false }), []);
  const wallMat = useMemo(
    () => new MeshStandardMaterial({ color: "#c47f86", roughness: 0.5, transparent: true, opacity: 0.34, depthWrite: false, side: DoubleSide }),
    [],
  );
  const mats = useMemo(
    () => ({
      organ: new MeshStandardMaterial({ color: "#c98d7f", roughness: 0.5, side: DoubleSide }),
      glass: new MeshStandardMaterial({ color: "#e9a3a8", roughness: 0.4, transparent: true, opacity: 0.18, depthWrite: false, side: DoubleSide }),
      artery: new MeshStandardMaterial({ color: "#c9423a", roughness: 0.45 }),
      vein: new MeshStandardMaterial({ color: "#3f63b5", roughness: 0.45 }),
      breast: new MeshStandardMaterial({ color: "#e8b8a8", roughness: 0.5, transparent: true, opacity: 0.4, depthWrite: false, side: DoubleSide }),
    }),
    [],
  );

  if (!body) return null;
  return (
    <group>
      {body.bones.map((b) => (
        <mesh key={b.key} geometry={b.geometry} material={b.faint ? faintMat : boneMat} renderOrder={b.faint ? 2 : 0} />
      ))}
      {body.organs
        .filter((o) => o.shift === "none")
        .map((o) => (
          <mesh key={o.key} geometry={o.geometry} material={mats[o.look]} renderOrder={o.look === "glass" || o.look === "breast" ? 2 : 0} />
        ))}
      <group ref={gut}>
        {body.organs
          .filter((o) => o.shift === "gut")
          .map((o) => (
            <mesh key={o.key} geometry={o.geometry} material={mats[o.look]} />
          ))}
      </group>
      <group ref={upper}>
        {body.organs
          .filter((o) => o.shift === "up")
          .map((o) => (
            <mesh key={o.key} geometry={o.geometry} material={mats[o.look]} renderOrder={o.look === "glass" ? 2 : 0} />
          ))}
      </group>
      <primitive object={contents} />
      <mesh ref={uterus} geometry={pear} material={wallMat} renderOrder={3} />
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

export default function PregnancyScene({
  week,
  view,
  onReady,
  description,
}: {
  week: number;
  view: { kind: PregnancyView; at: number };
  onReady: (ok: boolean) => void;
  description: string;
}) {
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  return (
    <div className="ob-canvas" role="img" aria-label={description}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World week={week} view={view} bridge={bridge} onReady={onReady} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}
