"use client";

// The beating heart: the Anatomy tab's heart by its chambers, valves and coronary arteries,
// with the great vessels. It moves with the rhythm's timeline: atria squeeze after each P wave,
// ventricles after each QRS. The conduction path (SA node, AV node, bundle of His, bundle
// branches, Purkinje fibres) lights as the impulse passes; valves show open or shut.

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
  PerspectiveCamera,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { mechanics, type Mechanics, type Rhythm, type Timeline } from "../../../lib/heart/rhythms";
import { boundsOf, Lights, useOrbit, useParts, type Parts } from "../body/stage";
import { points } from "../body/loadMeshes";
import { liftView, setSpots, SpotLabels, type SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";

export type Clock = { t: number; speed: number; playing: boolean };
export type HeartView = "front" | "back" | "inside";

const WANT: Record<string, (k: string) => boolean> = {
  "parts-heart": () => true,
  artery: (k) => ["aorta:c", "pulmonary-trunk:c", "pulmonary-artery:left", "pulmonary-artery:right", "brachiocephalic-artery:c", "common-carotid-artery:left", "subclavian-artery:left"].includes(k),
  vein: (k) => ["superior-vena-cava:c", "inferior-vena-cava:c", "superior-pulmonary-vein:left", "superior-pulmonary-vein:right", "inferior-pulmonary-vein:left", "inferior-pulmonary-vein:right"].includes(k),
};

// The murmurs page adds the chest wall, so the listening posts sit on real ribs.
const WANT_CHEST: Record<string, (k: string) => boolean> = {
  ...WANT,
  bone: (k) => k === "sternum:c" || k.startsWith("ribs:") || k.startsWith("clavicle:"),
};

/** A listening post on the chest (cm), or a defect to mark between heart parts. */
export type Site = { id: string; text: string; cm: [number, number, number]; active: boolean };
export type Defect = { at: string[]; lift?: number; text: string };

const CHAMBERS = ["right-atrium:c", "left-atrium:c", "right-ventricle:c", "left-ventricle:c"] as const;
const VALVES: Record<string, "av" | "out"> = { "tricuspid-valve:c": "av", "mitral-valve:c": "av", "aortic-valve:c": "out", "pulmonary-valve:c": "out" };

type Model = {
  parts: Parts;
  centres: Record<string, Vector3>;
  heart: ReturnType<typeof boundsOf>;
  apex: Vector3;
  path: { sa: Vector3; av: Vector3; his: Vector3; lb: Vector3; rb: Vector3; purk: Vector3[][]; acc: [Vector3, Vector3]; ring: { c: Vector3; r: number } };
};

const mean = (ps: [number, number, number][]) => {
  const v = new Vector3();
  for (const p of ps) v.add(new Vector3(...p));
  return v.multiplyScalar(1 / Math.max(1, ps.length));
};

function model(parts: Parts): Model {
  const get = (k: string) => parts.meshes.get(`parts-heart/${k}`)!;
  const centres: Record<string, Vector3> = {};
  for (const k of [...CHAMBERS, ...Object.keys(VALVES)]) centres[k] = mean(points(get(k)));
  const heart = boundsOf(CHAMBERS.map(get));
  const base = centres["right-atrium:c"].clone().add(centres["left-atrium:c"]).multiplyScalar(0.5);
  const lvPts = points(get("left-ventricle:c")).map((p) => new Vector3(...p));
  const apex = lvPts.reduce((a, b) => (b.distanceTo(base) > a.distanceTo(base) ? b : a));
  const raPts = points(get("right-atrium:c")).map((p) => new Vector3(...p));
  const sa = raPts.reduce((a, b) => (b.y > a.y ? b : a)).clone();
  const ra = centres["right-atrium:c"];
  const rv = centres["right-ventricle:c"];
  const lv = centres["left-ventricle:c"];
  const la = centres["left-atrium:c"];
  const tri = centres["tricuspid-valve:c"];
  const mit = centres["mitral-valve:c"];
  // AV node: at the crux, between the tricuspid and mitral rings, nearer the tricuspid.
  const av = tri.clone().lerp(mit, 0.4);
  const ventricles = rv.clone().add(lv).multiplyScalar(0.5);
  const his = av.clone().lerp(ventricles.clone().lerp(apex, 0.3), 0.45);
  const lb = lv.clone().lerp(apex, 0.55).lerp(his, 0.15);
  const rb = rv.clone().lerp(apex, 0.55).lerp(his, 0.15);
  const purk = [
    [lb, lb.clone().lerp(apex, 0.6), lv.clone().lerp(mit, 0.3).add(lv.clone().sub(ventricles).multiplyScalar(0.6))],
    [lb, lb.clone().lerp(apex, 0.7), lv.clone().add(lv.clone().sub(ventricles).multiplyScalar(0.9))],
    [rb, rb.clone().lerp(apex, 0.6), rv.clone().add(rv.clone().sub(ventricles).multiplyScalar(0.8))],
  ];
  const accA = la.clone().lerp(mit, 0.7).add(mit.clone().sub(av).normalize().multiplyScalar(mit.distanceTo(av) * 0.6));
  const accB = accA.clone().lerp(lv, 0.4);
  return { parts, centres, heart, apex, path: { sa, av, his, lb, rb, purk, acc: [accA, accB], ring: { c: tri.clone().lerp(ra, 0.35), r: tri.distanceTo(ra) * 0.55 } } };
}

/** Colour the injured wall of a ventricle, by vertex. */
function injure(g: BufferGeometry, centre: Vector3, injury: Rhythm["injury"], apex: Vector3, base: Vector3): BufferGeometry {
  const c = g.clone();
  const pos = c.getAttribute("position");
  const col = new Float32Array(pos.count * 3);
  const healthy = new Color("#b8574d");
  const hurt = new Color("#8a7aa8");
  const axis = apex.clone().sub(base).normalize();
  for (let i = 0; i < pos.count; i++) {
    const v = new Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    let k = 0;
    if (injury === "anterior") k = v.z > centre.z + 0.004 ? 1 : 0;
    else if (injury === "inferior") k = v.y < centre.y - 0.004 && v.clone().sub(base).dot(axis) > 0 ? 1 : 0;
    const cc = healthy.clone().lerp(hurt, k);
    col[i * 3] = cc.r;
    col[i * 3 + 1] = cc.g;
    col[i * 3 + 2] = cc.b;
  }
  c.setAttribute("color", new BufferAttribute(col, 3));
  return c;
}

function tube(pts: Vector3[], r: number) {
  return new TubeGeometry(new CatmullRomCurve3(pts), 24, r, 8, false);
}

type Mats = ReturnType<typeof makeMats>;

function makeMats() {
  const chamber = (color: string) => new MeshStandardMaterial({ color, roughness: 0.5, side: DoubleSide, emissive: "#ffd36b", emissiveIntensity: 0 });
  const glow = () => new MeshStandardMaterial({ color: "#fff2c4", roughness: 0.3, emissive: "#ffd36b", emissiveIntensity: 0.2 });
  return {
    "right-atrium:c": chamber("#b8574d"),
    "left-atrium:c": chamber("#b8574d"),
    "right-ventricle:c": chamber("#a84a42"),
    "left-ventricle:c": chamber("#a84a42"),
    injured: new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: DoubleSide, emissive: "#ffd36b", emissiveIntensity: 0 }),
    valves: Object.fromEntries(Object.keys(VALVES).map((k) => [k, new MeshStandardMaterial({ color: "#8fd18a", roughness: 0.4, side: DoubleSide })])) as Record<string, MeshStandardMaterial>,
    artery: new MeshStandardMaterial({ color: "#c9423a", roughness: 0.45 }),
    vein: new MeshStandardMaterial({ color: "#3f63b5", roughness: 0.45 }),
    coronary: new MeshStandardMaterial({ color: "#e0584d", roughness: 0.4 }),
    blocked: new MeshStandardMaterial({ color: "#ffb03a", roughness: 0.4, emissive: "#6a3a00", emissiveIntensity: 1 }),
    path: glow(),
    sa: glow(),
    av: glow(),
    his: glow(),
    purk: glow(),
    acc: new MeshStandardMaterial({ color: "#c9b6ff", roughness: 0.3, emissive: "#8f6bff", emissiveIntensity: 0.6 }),
    bead: new MeshStandardMaterial({ color: "#fff7d6", emissive: "#ffd36b", emissiveIntensity: 2 }),
    bone: new MeshStandardMaterial({ color: "#E6DCC6", roughness: 0.8, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }),
    site: new MeshStandardMaterial({ color: "#8a8399", roughness: 0.4, emissive: "#2a2638", emissiveIntensity: 0.6 }),
    siteOn: new MeshStandardMaterial({ color: "#b9a8f5", roughness: 0.3, emissive: "#6a54d6", emissiveIntensity: 1.2 }),
  };
}

function seeThrough(mats: Mats, solid: boolean) {
  for (const mat of [...CHAMBERS.map((k) => mats[k]), mats.injured]) {
    mat.transparent = !solid;
    mat.opacity = solid ? 1 : mat === mats.injured ? 0.5 : 0.42;
    mat.depthWrite = solid;
    mat.needsUpdate = true;
  }
}

function advance(c: Clock, delta: number) {
  if (c.playing) c.t += Math.min(delta, 0.1) * c.speed;
  return c;
}

function paint(mats: Mats, groups: Record<string, Group | null>, k: Mechanics, t: number, injured: boolean) {
  const jitter = (amt: number, seed: number) => (amt ? 1 - amt * (0.012 + 0.012 * Math.sin(t * 37 + seed) * Math.sin(t * 23 + seed * 2)) : 1);
  for (const ch of CHAMBERS) {
    const atrium = ch.includes("atrium");
    const g = groups[ch];
    if (g) {
      const squeeze = atrium ? k.atria * 0.07 : k.ventricles * 0.1;
      g.scale.setScalar((1 - squeeze) * jitter(atrium ? k.atrialQuiver : k.ventricularQuiver, ch.length));
    }
    const mat = ch === "left-ventricle:c" && injured ? mats.injured : mats[ch];
    mat.emissiveIntensity = (atrium ? k.atrialWave : k.ventricularWave) * 0.35;
  }
  mats.sa.emissiveIntensity = 0.2 + k.sa * 2.2;
  mats.path.emissiveIntensity = 0.2 + k.atrialWave * 1.6;
  mats.av.emissiveIntensity = 0.2 + k.av * 2.2;
  mats.his.emissiveIntensity = 0.2 + Math.max(k.his, k.ventricularWave * 0.5) * 2;
  mats.purk.emissiveIntensity = 0.2 + k.ventricularWave * 2;
  for (const [key, mat] of Object.entries(mats.valves)) {
    const open = VALVES[key] === "av" ? k.avValvesOpen : k.outflowOpen;
    mat.color.set(open ? "#8fd18a" : "#ff6b5e");
  }
}

type SceneProps = {
  timeline: Timeline;
  clock: RefObject<Clock>;
  view: { kind: HeartView; at: number };
  solid: boolean;
  labels: boolean;
  onReady: (ok: boolean) => void;
  onPhase: (p: string) => void;
  chest?: boolean;
  sites?: Site[];
  defect?: Defect | null;
};

function World({ timeline, clock, view, solid, labels, bridge, onReady, onPhase, chest = false, sites = [], defect = null }: SceneProps & { bridge: RefObject<SpotBridge> }) {
  const parts = useParts(chest ? WANT_CHEST : WANT, chest ? "heart-chest" : "heart", onReady);
  const m = useMemo(() => (parts ? model(parts) : null), [parts]);
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.27), [cam, size.width, size.height]);

  const target = useMemo(() => {
    if (!m) return null;
    const c = chest ? m.heart.centre.clone().lerp(new Vector3(2.5, 45, 8).multiplyScalar(m.parts.cm), 0.5) : m.heart.centre;
    const d = m.heart.size.length() * (chest ? 4.6 : 3.5);
    const dir = view.kind === "back" ? new Vector3(-0.2, 0.15, -1) : view.kind === "inside" ? new Vector3(-0.6, 0.2, 0.75) : new Vector3(0.15, 0.12, 1);
    return { target: c.clone(), position: c.clone().add(dir.normalize().multiplyScalar(d)), at: view.at };
  }, [m, view, chest]);
  useOrbit(target, bridge);

  const mats = useMemo(() => makeMats(), []);

  useEffect(() => seeThrough(mats, solid), [solid, mats]);

  const injured = useMemo(() => {
    if (!m || !timeline.rhythm.injury) return null;
    const base = m.centres["right-atrium:c"].clone().add(m.centres["left-atrium:c"]).multiplyScalar(0.5);
    const lv = m.parts.meshes.get("parts-heart/left-ventricle:c")!;
    return injure(lv, m.centres["left-ventricle:c"], timeline.rhythm.injury, m.apex, base);
  }, [m, timeline.rhythm.injury]);

  const geo = useMemo(() => {
    if (!m) return null;
    const p = m.path;
    const r = m.heart.size.length() * 0.006;
    const ringPts = Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return p.ring.c.clone().add(new Vector3(Math.cos(a) * p.ring.r, Math.sin(a) * p.ring.r * 0.8, Math.sin(a) * p.ring.r * 0.4));
    });
    return {
      node: new SphereGeometry(r * 2.4, 20, 14),
      bead: new SphereGeometry(r * 1.8, 16, 12),
      internodal: tube([p.sa, p.sa.clone().lerp(p.av, 0.5).add(new Vector3(0, 0, r * 4)), p.av], r * 0.7),
      his: tube([p.av, p.his], r),
      left: tube([p.his, p.his.clone().lerp(p.lb, 0.5), p.lb], r * 0.9),
      right: tube([p.his, p.his.clone().lerp(p.rb, 0.5), p.rb], r * 0.9),
      purk: p.purk.map((pts) => tube(pts, r * 0.5)),
      acc: tube([p.acc[0], p.acc[0].clone().lerp(p.acc[1], 0.5).add(new Vector3(r * 3, 0, 0)), p.acc[1]], r * 0.9),
      ring: new TubeGeometry(new CatmullRomCurve3(ringPts, true), 48, r * 0.6, 8, true),
      ringPts,
    };
  }, [m]);

  const groups = useRef<Record<string, Group | null>>({});
  const bead = useRef<Mesh>(null);
  const phaseShown = useRef("");

  useEffect(() => {
    if (!m || !labels) {
      setSpots(bridge, []);
      return;
    }
    const p = m.path;
    const off = m.heart.size.length() * 0.06;
    const cm = m.parts.cm;
    if (chest) {
      const out = sites.map((x) => ({ id: x.id, text: x.text, at: new Vector3(...x.cm).multiplyScalar(cm), strong: x.active }));
      if (defect) {
        const at = mean(defect.at.map((k) => m.centres[k] ?? m.heart.centre).map((v) => [v.x, v.y, v.z] as [number, number, number]));
        at.y += (defect.lift ?? 0) * m.heart.size.length();
        out.push({ id: "defect", text: defect.text, at: at.add(new Vector3(off * 2, 0, off * 2)), strong: true });
      }
      setSpots(bridge, out);
      return;
    }
    setSpots(bridge, [
      { id: "sa", text: "SA node", at: p.sa.clone().add(new Vector3(-off, off, 0)) },
      { id: "av", text: "AV node", at: p.av.clone().add(new Vector3(-off * 1.6, 0, off)) },
      { id: "his", text: "Bundle of His", at: p.his.clone().add(new Vector3(off * 1.2, 0, off)) },
      { id: "purk", text: "Purkinje fibres", at: m.apex.clone().add(new Vector3(-off, -off * 1.5, off)) },
      { id: "ra", text: "Right atrium", at: m.centres["right-atrium:c"].clone().add(new Vector3(-off * 2.5, 0, 0)) },
      { id: "lv", text: "Left ventricle", at: m.centres["left-ventricle:c"].clone().add(new Vector3(off * 3, off, 0)) },
      ...(timeline.rhythm.path === "accessory" ? [{ id: "acc", text: "Accessory pathway (Kent)", at: p.acc[0].clone().add(new Vector3(off * 2, off, 0)), strong: true }] : []),
      ...(timeline.rhythm.path === "flutter" ? [{ id: "fl", text: "Re-entry circuit", at: p.ring.c.clone().add(new Vector3(-off * 3, -off, off)), strong: true }] : []),
      ...(timeline.rhythm.injury ? [{ id: "inj", text: timeline.rhythm.injury === "anterior" ? "Injured anterior wall (LAD)" : "Injured inferior wall (RCA)", at: m.centres["left-ventricle:c"].clone().add(new Vector3(off * 2, -off * 2.5, off)), strong: true }] : []),
    ]);
  }, [m, labels, bridge, timeline.rhythm, chest, sites, defect]);

  useFrame((_, delta) => {
    const c = advance(clock.current, delta);
    if (!m || !geo) return;
    const k = mechanics(timeline, c.t);
    paint(mats, groups.current, k, c.t, !!injured);
    if (bead.current) {
      const fl = timeline.rhythm.path === "flutter";
      bead.current.visible = fl;
      if (fl) {
        const ph = (c.t * 5) % 1;
        const pts = geo.ringPts;
        const i = Math.floor(ph * (pts.length - 1));
        bead.current.position.copy(pts[i]).lerp(pts[i + 1], ph * (pts.length - 1) - i);
      }
    }
    if (k.phase !== phaseShown.current) {
      phaseShown.current = k.phase;
      onPhase(k.phase);
    }
  });

  if (!m || !geo) return null;
  const heartKey = (id: string) => id.replace("parts-heart/", "");
  return (
    <group>
      {[...m.parts.meshes].map(([id, g]) => {
        const key = heartKey(id);
        if ((CHAMBERS as readonly string[]).includes(key)) {
          const c = m.centres[key];
          const lvHurt = key === "left-ventricle:c" && injured;
          return (
            <group key={id} position={c} ref={(el) => void (groups.current[key] = el)}>
              <mesh geometry={lvHurt ? injured! : g} material={lvHurt ? mats.injured : mats[key as (typeof CHAMBERS)[number]]} position={c.clone().negate()} renderOrder={solid ? 0 : 3} />
            </group>
          );
        }
        if (VALVES[key]) return <mesh key={id} geometry={g} material={mats.valves[key]} />;
        if (key.includes("coronary")) {
          const blocked = (timeline.rhythm.injury === "anterior" && key === "left-coronary-artery:c") || (timeline.rhythm.injury === "inferior" && key === "right-coronary-artery:c");
          return <mesh key={id} geometry={g} material={blocked ? mats.blocked : mats.coronary} />;
        }
        if (key === "cardiac-veins:c") return <mesh key={id} geometry={g} material={mats.vein} />;
        if (id.startsWith("bone/")) return <mesh key={id} geometry={g} material={mats.bone} renderOrder={4} />;
        if (id.startsWith("artery/")) return <mesh key={id} geometry={g} material={mats.artery} />;
        return <mesh key={id} geometry={g} material={mats.vein} />;
      })}
      <mesh geometry={geo.node} material={mats.sa} position={m.path.sa} />
      <mesh geometry={geo.internodal} material={mats.path} />
      <mesh geometry={geo.node} material={mats.av} position={m.path.av} />
      <mesh geometry={geo.his} material={mats.his} />
      <mesh geometry={geo.left} material={mats.purk} />
      <mesh geometry={geo.right} material={mats.purk} />
      {geo.purk.map((t, i) => (
        <mesh key={i} geometry={t} material={mats.purk} />
      ))}
      {timeline.rhythm.path === "accessory" && <mesh geometry={geo.acc} material={mats.acc} />}
      {timeline.rhythm.path === "flutter" && <mesh geometry={geo.ring} material={mats.acc} />}
      <mesh ref={bead} geometry={geo.bead} material={mats.bead} visible={false} />
      {chest &&
        sites.map((x) => <mesh key={x.id} geometry={geo.node} material={x.active ? mats.siteOn : mats.site} position={new Vector3(...x.cm).multiplyScalar(m.parts.cm)} scale={x.active ? 2.4 : 1.6} />)}
    </group>
  );
}

export default function HeartScene(props: SceneProps & { description: string }) {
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
