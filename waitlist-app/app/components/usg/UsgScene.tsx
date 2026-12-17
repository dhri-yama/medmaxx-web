"use client";

// The 3D side of the ultrasound lab: the real liver, gallbladder, kidney, vessels and ribs, with
// the probe on the skin and its fan of sound showing exactly which slice the screen is showing.

import { useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Matrix4, MeshStandardMaterial, SphereGeometry, Vector3, type Material } from "three";
import type { UsCondition } from "../../../lib/usg/usg";
import { Lights, useOrbit, type Parts } from "../body/stage";
import type { SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";
import { HALF, lesionCentres, R0, type Pose } from "./beam";

const SPHERE = new SphereGeometry(1, 24, 16);

function useLooks() {
  return useMemo(() => {
    const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) => new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
    const see = { transparent: true, depthWrite: false } as const;
    return {
      liver: m("#9c4a3c", { opacity: 0.55, ...see }),
      gb: m("#6fae5a", { opacity: 0.85, ...see }),
      kidney: m("#a8584a", { opacity: 0.7, ...see }),
      organ: m("#c98a7c", { opacity: 0.25, ...see }),
      artery: m("#d8453a"),
      vein: m("#4a6fd8"),
      bone: m("#E6DCC6", { opacity: 0.32, ...see }),
      fan: m("#b9a8f5", { opacity: 0.35, ...see, emissive: "#3a2a7a", emissiveIntensity: 0.8 }),
      probe: m("#d9d4e8", { roughness: 0.35, opacity: 0.85, transparent: true }),
      lesion: m("#ffd166", { emissive: "#6a4a00", emissiveIntensity: 0.8 }),
    } satisfies Record<string, Material>;
  }, []);
}

const LOOK: [RegExp, "liver" | "gb" | "kidney" | "organ" | "artery" | "vein" | "bone"][] = [
  [/^organ\/liver/, "liver"],
  [/^organ\/gallbladder/, "gb"],
  [/^organ\/kidney:right/, "kidney"],
  [/^organ\/(pancreas|spleen|kidney:left|stomach|duodenum)/, "organ"],
  [/^artery\//, "artery"],
  [/^vein\//, "vein"],
  [/^bone\/(ribs|lumbar|thoracic|sternum)/, "bone"],
];

function fanGeometry(pose: Pose, depth: number, cm: number) {
  const g = new BufferGeometry();
  const steps = 32;
  const pos: number[] = [];
  const P = (rho: number, th: number) => pose.origin.clone().add(pose.u.clone().multiplyScalar(rho * Math.sin(th) * cm)).add(pose.d.clone().multiplyScalar((rho * Math.cos(th) - R0) * cm));
  for (let i = 0; i < steps; i++) {
    const t0 = -HALF + (2 * HALF * i) / steps;
    const t1 = -HALF + (2 * HALF * (i + 1)) / steps;
    const a = P(R0, t0);
    const b = P(R0 + depth, t0);
    const c = P(R0 + depth, t1);
    const d = P(R0, t1);
    pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
  }
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function World({ parts, pose, depth, cond, view }: Props) {
  const looks = useLooks();
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  const cm = parts.cm;
  const meshes = useMemo(() => {
    const out: { id: string; geometry: BufferGeometry; look: keyof ReturnType<typeof useLooks> }[] = [];
    for (const [id, geometry] of parts.meshes) {
      const hit = LOOK.find(([re]) => re.test(id));
      if (hit) out.push({ id, geometry, look: hit[1] });
    }
    return out;
  }, [parts]);
  const fan = useMemo(() => fanGeometry(pose, depth, cm), [pose, depth, cm]);
  const probe = useMemo(() => {
    const m = new Matrix4().makeBasis(pose.u, pose.d, pose.n);
    m.setPosition(pose.origin.clone().sub(pose.d.clone().multiplyScalar(3.2 * cm)));
    return m;
  }, [pose, cm]);
  const lesions = useMemo(() => lesionCentres(parts, cond.lesions).map((c, i) => ({ c, r: cond.lesions[i].r * cm })), [parts, cond, cm]);
  const orbit = useMemo(() => {
    const t = pose.target.clone();
    const away = pose.d.clone().multiplyScalar(-0.5).add(new Vector3(-0.35, 0.25, 1)).normalize();
    return { target: t, position: t.clone().add(away.multiplyScalar(62 * cm)), at: view };
    // Fly only when a new view is asked for, not on every slider step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, parts]);
  useOrbit(orbit, bridge);
  return (
    <group>
      {meshes.map((m) => (
        <mesh key={m.id} geometry={m.geometry} material={looks[m.look]} renderOrder={m.look === "bone" || m.look === "organ" || m.look === "liver" ? 2 : 1} />
      ))}
      {lesions.map((l, i) => (
        <mesh key={i} geometry={SPHERE} material={looks.lesion} position={l.c} scale={l.r} />
      ))}
      <mesh geometry={fan} material={looks.fan} renderOrder={5} />
      <mesh matrixAutoUpdate={false} matrix={probe} material={looks.probe}>
        <boxGeometry args={[5.5 * cm, 6 * cm, 1.8 * cm]} />
      </mesh>
    </group>
  );
}

type Props = { parts: Parts; pose: Pose; depth: number; cond: UsCondition; view: number; description: string };

export default function UsgScene(props: Props) {
  return (
    <div className="ob-canvas us-3d" role="img" aria-label={props.description}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World {...props} />
      </Canvas>
    </div>
  );
}
