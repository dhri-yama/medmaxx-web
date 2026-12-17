"use client";

// The burns and trauma body. Burns: the muscle surface (and the skull for the head) stands in
// for the skin; every vertex belongs to a Lund and Browder region, front or back, and a click
// paints the whole region at the chosen depth. Trauma: the skeleton with a faint body outline
// and the injury sites as real buttons placed on it (see Hotspots).

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { BufferAttribute, Color, Group, MeshStandardMaterial, PerspectiveCamera, Vector3, type BufferGeometry } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { loadMeshes, unitsPerMm } from "../body/loadMeshes";
import { liftView } from "../obstetrics/Spots";
import { DEPTHS, REGIONS, type Burns, type Segment, type Side } from "../../../lib/burns/burns";
import { DPR, GL } from "../body/gl";

export type BodyMode = "burns" | "trauma";
export type BodyView = { kind: "front" | "back"; at: number };

const HEAD_BONES = ["frontal:c", "parietal:right", "parietal:left", "occipital:c", "temporal:right", "temporal:left", "zygomatic:right", "zygomatic:left", "maxilla:right", "maxilla:left", "mandible:c", "nasal:right", "nasal:left"];
// Deep muscles that never reach the surface: leaving them out keeps painting and picking on the outside.
const DEEP =
  /^(inferior|superior|lateral|medial)-(oblique|rectus):|levator-palpebrae|pharyn|aryten|crico|vocalis|uvul|palat|gloss|longus-c|psoas|iliacus|intercostal|transversus-thoracis|obturator|gemellus|coccygeus|levator-ani|perineal|diaphragm|rectus-capitis|obliquus-capitis|stylo|tensor-veli|salping|thyro-aryt/;

const REGION_INDEX = new Map(REGIONS.map((r, i) => [r.id, i]));
const UNBURNT = new Color("#8f7c77");
const HOVER = new Color("#c9b8b2");

type Part = { key: string; geometry: BufferGeometry; region: Uint8Array };
type Body = { parts: Part[]; bones: { key: string; geometry: BufferGeometry }[]; cm: number };

/* ---------- which region each vertex belongs to ---------- */

function segmentOf(x: number, y: number, side: Side): Segment {
  // x, y in cm; +x is the patient's left. Anatomical position: arms at the sides, palms forward.
  const ax = Math.abs(x);
  const lr = x > 0 ? "left" : "right";
  if (y >= 66) return "head";
  if (y < -78) return `foot-${lr}`;
  if (y < -42) return `leg-${lr}`;
  if (ax > 17.5 && y < 2) return `hand-${lr}`;
  if (ax > 16.5 && y < 27) return `forearm-${lr}`;
  if (ax > 15 && y >= 27 && y < 52) return `upper-arm-${lr}`;
  if (y >= 58) return ax < 10 ? "neck" : "trunk";
  if (side === "front" && ax < 5 && y > -6 && y < 4) return "genitalia";
  if (side === "back" && y < 10 && y > -9 && ax < 16) return `buttock-${lr}`;
  if (y < 2) return `thigh-${lr}`;
  return "trunk";
}

/** Give every vertex a region: a segment from its position, then front or back from the middle
 *  of that segment at that height. */
function assignRegions(parts: { key: string; geometry: BufferGeometry }[], cm: number): Part[] {
  type V = { p: number; i: number; x: number; y: number; z: number; seg: Segment };
  const all: V[] = [];
  parts.forEach(({ geometry }, p) => {
    const a = geometry.getAttribute("position");
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i) / cm;
      const y = a.getY(i) / cm;
      const z = a.getZ(i) / cm;
      all.push({ p, i, x, y, z, seg: segmentOf(x, y, "front") });
    }
  });
  // The middle (front to back) of each segment in 3 cm slices.
  const mid = new Map<string, number>();
  const span = new Map<string, [number, number]>();
  for (const v of all) {
    const k = `${v.seg}|${Math.floor(v.y / 3)}`;
    const s = span.get(k);
    if (s) {
      s[0] = Math.min(s[0], v.z);
      s[1] = Math.max(s[1], v.z);
    } else span.set(k, [v.z, v.z]);
  }
  for (const [k, [a, b]] of span) mid.set(k, (a + b) / 2);
  const footMid = new Map<string, number>();
  for (const lr of ["left", "right"]) {
    const ys = all.filter((v) => v.seg === `foot-${lr}`).map((v) => v.y);
    if (ys.length) footMid.set(lr, (Math.min(...ys) + Math.max(...ys)) / 2);
  }
  const out = parts.map((pt) => ({ ...pt, region: new Uint8Array(pt.geometry.getAttribute("position").count) }));
  for (const v of all) {
    let side: Side;
    if (v.seg.startsWith("foot")) side = v.y > (footMid.get(v.seg.slice(5)) ?? -82) ? "front" : "back";
    else side = v.z >= (mid.get(`${v.seg}|${Math.floor(v.y / 3)}`) ?? 0) ? "front" : "back";
    // A second pass with the side known (genitalia and buttocks depend on it).
    let seg = segmentOf(v.x, v.y, side);
    if (seg === "genitalia" && side === "back") seg = segmentOf(v.x, v.y, "back");
    const id = REGION_INDEX.get(`${seg}:${side}`) ?? REGION_INDEX.get(`${seg}:front`) ?? REGION_INDEX.get(`${seg}:back`)!;
    out[v.p].region[v.i] = id;
  }
  return out;
}

async function buildBody(): Promise<Body> {
  const [muscles, bones, u] = await Promise.all([loadMeshes("muscle", (k) => !DEEP.test(k)), loadMeshes("bone", () => true), unitsPerMm()]);
  // The skull's surface is painted too: reuse the bones already decoded (the copy below is painted).
  const head = [...bones].filter(([k]) => HEAD_BONES.includes(k));
  const cm = u * 10;
  const surface = [...muscles, ...head].map(([key, geometry]) => {
    const g = geometry.clone();
    g.setAttribute("color", new BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3));
    return { key, geometry: g };
  });
  return { parts: assignRegions(surface, cm), bones: [...bones].map(([key, geometry]) => ({ key, geometry })), cm };
}

let job: Promise<Body> | null = null;
const getBody = () => {
  if (!job) {
    job = buildBody();
    job.catch(() => (job = null));
  }
  return job;
};

const DEPTH_COLOUR = new Map(DEPTHS.map((d) => [d.id, new Color(d.colour)]));

function paint(parts: Part[], burns: Burns, hover: number) {
  const byIndex = REGIONS.map((r) => {
    const d = burns[r.id];
    return d ? DEPTH_COLOUR.get(d)! : UNBURNT;
  });
  for (const part of parts) {
    const col = part.geometry.getAttribute("color") as BufferAttribute;
    const arr = col.array as Float32Array;
    for (let i = 0; i < part.region.length; i++) {
      const r = part.region[i];
      const c = r === hover && !burns[REGIONS[r].id] ? HOVER : byIndex[r];
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    col.needsUpdate = true;
  }
}

/* ---------- hotspots: real buttons placed on the 3D body ---------- */

export type HotspotBridge = { spots: Map<string, Vector3>; draw: ((camera: PerspectiveCamera, w: number, h: number) => void) | null };

function setHotspots(bridge: RefObject<HotspotBridge>, spots: Map<string, Vector3>) {
  bridge.current.spots = spots;
}

function registerDraw(b: HotspotBridge, draw: NonNullable<HotspotBridge["draw"]>) {
  b.draw = draw;
  return () => {
    if (b.draw === draw) b.draw = null;
  };
}

export function Hotspots({ bridge, children }: { bridge: RefObject<HotspotBridge>; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const v = new Vector3();
    const b = bridge.current;
    return registerDraw(b, (camera, w, h) => {
      const root = box.current;
      if (!root) return;
      for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-spot]"))) {
        const at = b.spots.get(el.dataset.spot ?? "");
        if (!at) continue;
        v.copy(at).project(camera);
        const on = v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02;
        el.style.visibility = on ? "visible" : "hidden";
        el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      }
    });
  }, [bridge]);
  return (
    <div ref={box} className="bt-hotspots">
      {children}
    </div>
  );
}

/* ---------- scene ---------- */

function World({
  mode,
  burns,
  view,
  onPick,
  onHover,
  onReady,
  spots,
  bridge,
}: {
  mode: BodyMode;
  burns: Burns;
  view: BodyView;
  onPick: (regionId: string) => void;
  onHover: (regionId: string | null) => void;
  onReady: (ok: boolean) => void;
  spots: { id: string; at: [number, number, number] }[];
  bridge: RefObject<HotspotBridge>;
}) {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  const [body, setBody] = useState<Body | null>(null);
  const [hover, setHover] = useState(-1);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<{ target: Vector3; position: Vector3 } | null>(null);
  const down = useRef<{ x: number; y: number } | null>(null);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.06), [cam, size.width, size.height]);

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
    if (body) paint(body.parts, burns, mode === "burns" ? hover : -1);
  }, [body, burns, hover, mode]);

  useEffect(() => {
    if (!body) return;
    const m = new Map<string, Vector3>();
    for (const s of spots) m.set(s.id, new Vector3(...s.at).multiplyScalar(body.cm));
    setHotspots(bridge, m);
  }, [body, spots, bridge]);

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
    camera.far = 60;
    camera.updateProjectionMatrix();
    const target = new Vector3(0, -10 * body.cm, 0);
    const dir = view.kind === "front" ? new Vector3(0.08, 0.06, 1) : new Vector3(-0.08, 0.06, -1);
    const position = target.clone().add(dir.normalize().multiplyScalar(420 * body.cm));
    c.minDistance = 40 * body.cm;
    c.maxDistance = 600 * body.cm;
    if (reduced || view.at === 0) {
      c.target.copy(target);
      camera.position.copy(position);
      c.update();
    } else flight.current = { target, position };
  }, [body, view, get, reduced]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const camera = get().camera as PerspectiveCamera;
    const f = flight.current;
    if (f) {
      const k = 1 - Math.exp(-delta * 4.5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.002) flight.current = null;
    }
    c.update(delta);
    const draw = bridge.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const s = get().size;
      draw(camera, s.width, s.height);
    }
  });

  const skin = useMemo(() => new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), []);
  const ghost = useMemo(() => new MeshStandardMaterial({ color: "#8f7c77", roughness: 0.7, transparent: true, opacity: 0.12, depthWrite: false }), []);
  const bone = useMemo(() => new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.72 }), []);

  const regionAt = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const part = e.object.userData.part as Part | undefined;
    if (!part || !e.face) return -1;
    return part.region[e.face.a];
  };

  if (!body) return null;
  const burnsMode = mode === "burns";
  return (
    <group>
      {!burnsMode && body.bones.map((b) => <mesh key={b.key} geometry={b.geometry} material={bone} />)}
      <group
        onPointerDown={(e) => {
          if (!burnsMode) return;
          down.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!burnsMode || !down.current) return;
          const moved = Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y);
          down.current = null;
          if (moved > 6) return; // a drag rotates the body; only a tap paints
          e.stopPropagation();
          const r = regionAt(e);
          if (r >= 0) onPick(REGIONS[r].id);
        }}
        onPointerMove={(e) => {
          if (!burnsMode || e.pointerType !== "mouse") return;
          e.stopPropagation();
          const r = regionAt(e);
          if (r !== hover) {
            setHover(r);
            onHover(r >= 0 ? REGIONS[r].id : null);
          }
        }}
        onPointerOut={() => {
          if (hover !== -1) {
            setHover(-1);
            onHover(null);
          }
        }}
      >
        {body.parts.map((p) => (
          <mesh key={p.key} geometry={p.geometry} material={burnsMode ? skin : ghost} userData={{ part: p }} renderOrder={burnsMode ? 0 : 2} />
        ))}
      </group>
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
      <hemisphereLight args={["#f6f3ee", "#16120f", 0.9]} />
      <group ref={rig}>
        <directionalLight position={[3, 4, 5]} intensity={1.7} color="#fff4e8" />
        <directionalLight position={[-4, 1, 2]} intensity={0.45} color="#e6e2ff" />
        <directionalLight position={[-2, 2.5, -6]} intensity={0.9} color="#dfe8ff" />
      </group>
    </>
  );
}

export default function BurnsScene(props: {
  mode: BodyMode;
  burns: Burns;
  view: BodyView;
  onPick: (regionId: string) => void;
  onHover: (regionId: string | null) => void;
  onReady: (ok: boolean) => void;
  spots: { id: string; at: [number, number, number] }[];
  description: string;
  children?: ReactNode;
}) {
  const bridge = useRef<HotspotBridge>({ spots: new Map(), draw: null });
  const { description, children, ...world } = props;
  return (
    <div className="ob-canvas bt-canvas" data-mode={props.mode}>
      <Canvas
        gl={GL}
        dpr={DPR}
        camera={{ position: [0, 0, 8], fov: 30 }}
        style={{ touchAction: "none" }}
        role="img"
        aria-label={description}
      >
        <Lights />
        <World {...world} bridge={bridge} />
      </Canvas>
      <Hotspots bridge={bridge}>{children}</Hotspots>
    </div>
  );
}
