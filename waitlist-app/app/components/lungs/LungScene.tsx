"use client";

// The chest for the lung sounds lab: the real lung lobes (BodyParts3D) inside the ribs, breathing
// in step with the sound; affected lobes coloured; fluid or air in the pleural space drawn on the
// affected side. Listening sites are placed over the real lobes, on the real chest wall.

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, Group, MeshStandardMaterial, PerspectiveCamera, SphereGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { CYCLE, INSP, SITES, type Condition, type SiteId } from "../../../lib/lungs/lungs";
import { boundsOf, Lights, useOrbit, useParts, type Parts } from "../body/stage";
import { points } from "../body/loadMeshes";
import { liftView, setSpots, SpotLabels, type Spot, type SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";

const WANT: Record<string, (k: string) => boolean> = {
  "parts-lung": () => true,
  organ: (k) => ["trachea:c", "heart:c", "diaphragm:c", "lung:right", "lung:left"].includes(k),
  bone: (k) => ["ribs:right", "ribs:left", "sternum:c", "clavicle:right", "clavicle:left", "thoracic:c", "cervical:c", "scapula:right", "scapula:left"].includes(k),
};

export type ChestView = "front" | "back";

function useLooks() {
  return useMemo(() => {
    const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) => new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
    const see = { transparent: true, depthWrite: false } as const;
    return {
      lobe: m("#e7b3ae", { roughness: 0.55, opacity: 0.55, ...see }),
      lung: m("#e8a7a1", { roughness: 0.5, opacity: 0.38, ...see }),
      hot: m("#ff6b5e", { roughness: 0.4, emissive: "#5a0d07", emissiveIntensity: 0.7 }),
      bone: m("#E6DCC6", { opacity: 0.5, ...see }),
      faint: m("#E6DCC6", { opacity: 0.18, ...see }),
      organ: m("#b5554d", { opacity: 0.18, ...see }),
      airway: m("#e8d6c4", { roughness: 0.5 }),
      fluid: m("#5aa9e6", { opacity: 0.55, ...see, emissive: "#0b2a44", emissiveIntensity: 0.6 }),
      air: m("#e7f3ff", { opacity: 0.16, ...see }),
      site: m("#ffd166", { emissive: "#6a4a00", emissiveIntensity: 0.9 }),
      siteOn: m("#ffffff", { emissive: "#b9a8f5", emissiveIntensity: 1.2 }),
    } satisfies Record<string, Material>;
  }, []);
}

type Marks = { cm: number; sites: Record<SiteId, Vector3>; hilum: Record<-1 | 1, Vector3>; base: Record<-1 | 1, ReturnType<typeof boundsOf>>; centre: Vector3 };

function marksOf(p: Parts): Marks {
  const cm = p.cm;
  const v = (id: string) => {
    const g = p.meshes.get(id);
    return g ? points(g).map(([x, y, z]) => new Vector3(x, y, z)) : [];
  };
  const ribs = [...v("bone/ribs:right"), ...v("bone/ribs:left"), ...v("bone/sternum:c")];
  const wall = (x: number, y: number, back: boolean) => {
    let z = back ? Infinity : -Infinity;
    for (const r of ribs) if (Math.abs(r.x - x) < 2 * cm && Math.abs(r.y - y) < 2 * cm) z = back ? Math.min(z, r.z) : Math.max(z, r.z);
    return Number.isFinite(z) ? z + (back ? -1.2 : 1.2) * cm : 0;
  };
  const sites = {} as Record<SiteId, Vector3>;
  for (const s of SITES) {
    if (!s.lobe) {
      const t = v("organ/trachea:c").sort((a, b) => b.y - a.y);
      const top = t.slice(0, Math.max(1, Math.round(t.length * 0.25)));
      const c = top.reduce((a, b) => a.add(b), new Vector3()).multiplyScalar(1 / top.length);
      sites[s.id] = new Vector3(c.x, c.y, Math.max(...top.map((x) => x.z)) + 2 * cm);
      continue;
    }
    const b = boundsOf([p.meshes.get(`parts-lung/${s.lobe}`)]);
    const fy = s.id === "rma" || s.id === "lla" ? 0.35 : s.id.endsWith("lp") ? 0.3 : 0.7;
    const y = b.min.y + b.size.y * fy;
    const x = s.id === "lla" ? b.centre.x + s.side * 0.3 * cm : b.centre.x + s.side * 0.15 * b.size.x;
    sites[s.id] = new Vector3(x, y, wall(x, y, s.back));
  }
  const side = (k: -1 | 1) => boundsOf(k < 0 ? [p.meshes.get("parts-lung/upper-lobe:right"), p.meshes.get("parts-lung/middle-lobe:right"), p.meshes.get("parts-lung/lower-lobe:right")] : [p.meshes.get("parts-lung/upper-lobe:left"), p.meshes.get("parts-lung/lower-lobe:left")]);
  const R = side(-1);
  const L = side(1);
  const hil = (b: ReturnType<typeof boundsOf>, k: number) => new Vector3(b.centre.x - k * b.size.x * 0.3, b.centre.y + b.size.y * 0.1, b.centre.z);
  return {
    cm,
    sites,
    hilum: { [-1]: hil(R, -1), 1: hil(L, 1) } as Record<-1 | 1, Vector3>,
    base: { [-1]: R, 1: L } as Record<-1 | 1, ReturnType<typeof boundsOf>>,
    centre: R.centre.clone().lerp(L.centre, 0.5),
  };
}

const SPHERE = new SphereGeometry(1, 24, 16);

type Props = { condition: Condition | null; site: SiteId; view: { kind: ChestView; at: number }; labels: boolean; clock: RefObject<() => number> };

function Lobe({ id, geometry, material, about, shrink, clock }: { id: string; geometry: BufferGeometry; material: Material; about: Vector3; shrink: number; clock: RefObject<() => number> }) {
  const g = useRef<Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const t = clock.current() % CYCLE;
    // Expand on inspiration, relax on expiration.
    const k = t < INSP ? Math.sin((t / INSP) * (Math.PI / 2)) : Math.cos(((t - INSP) / (CYCLE - INSP)) * (Math.PI / 2));
    const s = shrink * (1 + 0.035 * k);
    g.current.scale.setScalar(s);
  });
  return (
    <group position={about}>
      <group ref={g}>
        <mesh geometry={geometry} material={material} position={about.clone().multiplyScalar(-1)} name={id} />
      </group>
    </group>
  );
}

function World({ condition, site, view, labels, clock, bridge, onReady }: Props & { bridge: RefObject<SpotBridge>; onReady: (ok: boolean) => void }) {
  const parts = useParts(WANT, "lungs", onReady);
  const looks = useLooks();
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.12), [cam, size.width, size.height]);
  const marks = useMemo(() => (parts ? marksOf(parts) : null), [parts]);

  const spots = useMemo<Spot[]>(() => {
    if (!marks || !labels) return [];
    return SITES.map((s, i) => ({ id: s.id, text: `${i + 1}`, at: marks.sites[s.id], strong: s.id === site }));
  }, [marks, labels, site]);
  useEffect(() => setSpots(bridge, spots), [spots, bridge]);

  const target = useMemo(() => {
    if (!marks) return null;
    const c = marks.centre.clone().add(new Vector3(0, 5 * marks.cm, 0));
    const d = 82 * marks.cm;
    return { target: c, position: c.clone().add(new Vector3(0, 4 * marks.cm, view.kind === "back" ? -d : d)), at: view.at };
  }, [marks, view.kind, view.at]);
  useOrbit(target, bridge);

  if (!parts || !marks) return null;
  const pleura = condition?.pleura;
  const hot = new Set(condition?.lobes ?? []);
  return (
    <group>
      {[...parts.meshes].map(([id, geometry]) => {
        if (id.startsWith("parts-lung/")) {
          const key = id.slice("parts-lung/".length);
          const k: -1 | 1 = key.endsWith(":right") ? -1 : 1;
          const shrink = pleura?.kind === "air" && pleura.side === k ? 0.74 : 1;
          return <Lobe key={id} id={id} geometry={geometry} material={hot.has(key as never) ? looks.hot : looks.lobe} about={marks.hilum[k]} shrink={shrink} clock={clock} />;
        }
        if (id === "organ/lung:right" || id === "organ/lung:left") {
          const k: -1 | 1 = id.endsWith(":right") ? -1 : 1;
          const shrink = pleura?.kind === "air" && pleura.side === k ? 0.74 : 1;
          return <Lobe key={id} id={id} geometry={geometry} material={looks.lung} about={marks.hilum[k]} shrink={shrink} clock={clock} />;
        }
        const look = id.includes("trachea") ? looks.airway : id.startsWith("organ/") ? looks.organ : id.includes("ribs") || id.includes("sternum") || id.includes("clavicle") ? looks.bone : looks.faint;
        return <mesh key={id} geometry={geometry} material={look} renderOrder={look === looks.airway ? 0 : 3} />;
      })}
      {pleura?.kind === "fluid" && (
        <mesh
          geometry={SPHERE}
          material={looks.fluid}
          position={[marks.base[pleura.side].centre.x, marks.base[pleura.side].min.y + marks.base[pleura.side].size.y * 0.12, marks.base[pleura.side].centre.z]}
          scale={[marks.base[pleura.side].size.x * 0.55, marks.base[pleura.side].size.y * 0.2, marks.base[pleura.side].size.z * 0.55]}
          renderOrder={4}
        />
      )}
      {pleura?.kind === "air" && (
        <mesh geometry={SPHERE} material={looks.air} position={marks.base[pleura.side].centre} scale={marks.base[pleura.side].size.clone().multiplyScalar(0.52)} renderOrder={4} />
      )}
      {SITES.map((s) => (
        <mesh key={s.id} geometry={SPHERE} material={s.id === site ? looks.siteOn : looks.site} position={marks.sites[s.id]} scale={(s.id === site ? 1.1 : 0.7) * marks.cm} />
      ))}
    </group>
  );
}

export default function LungScene(props: Props & { description: string; onReady: (ok: boolean) => void }) {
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
