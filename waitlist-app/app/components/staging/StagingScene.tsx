"use client";

// The staging builder's 3D view, on the Anatomy tab's female body. Breast: the right breast
// with its lobes and ducts, the pectoral muscles, ribs and the axillary vessels, a tumour drawn
// to scale and the node stations (axillary levels I–III, internal mammary, supraclavicular).
// Cervix: the uterus by its parts, bladder, rectum, ureters and kidneys, the pelvis and its side
// wall, the parametria and vagina, and the pelvic and para-aortic nodes along the arteries.

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { CylinderGeometry, PerspectiveCamera, Quaternion, SphereGeometry, Vector3, type BufferGeometry, type Material } from "three";
import type { Values } from "../../../lib/staging/staging";
import { boundsOf, Lights, useLooks, useOrbit, useParts, type Look, type Parts } from "../body/stage";
import { points } from "../body/loadMeshes";
import { liftView, setSpots, SpotLabels, type Spot, type SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";

export type StagingView = "front" | "side" | "close";

/** Real lymph node groups (Z-Anatomy) for each staging station. */
const BREAST_NODES: Record<string, string[]> = {
  l1: ["anterior-axillary-nodes:right", "posterior-axillary-nodes:right", "lateral-axillary-nodes:right"],
  l2: ["central-axillary-nodes:right", "interpectoral-nodes:right"],
  l3: ["apical-axillary-nodes:right", "infraclavicular-nodes:right"],
  sc: ["supraclavicular-nodes:right"],
  im: ["parasternal-nodes:right"],
};
const CERVIX_NODES: Record<string, string[]> = {
  pelvic: ["medial-external-iliac-nodes:right", "medial-external-iliac-nodes:left", "intermediate-external-iliac-nodes:right", "intermediate-external-iliac-nodes:left", "obturator-nodes:right", "obturator-nodes:left", "lateral-sacral-nodes:right", "lateral-sacral-nodes:left", "medial-common-iliac-nodes:c", "intermediate-common-iliac-nodes:c", "lateral-common-iliac-nodes:c"],
  pa: ["lateral-aortic-nodes:c", "pre-aortic-nodes:c", "retro-aortic-nodes:c", "lateral-caval-nodes:c", "precaval-nodes:c", "retrocaval-nodes:c", "intermediate-lumbar-nodes:c"],
};
/** Which breast stations a nodal stage involves. */
function breastHot(n: string, st: string | undefined) {
  if (st === "l1" || st === "l2") return n === "N1" || n === "N2a" || n === "N3a" || n === "N3b";
  if (st === "l3") return n === "N3a";
  if (st === "sc") return n === "N3c";
  if (st === "im") return n === "N2b" || n === "N3b";
  return false;
}
/** Centre of a station's real node groups. */
const stationAt = (p: Parts, keys: string[]) => boundsOf(keys.map((k) => p.meshes.get(`lymph/${k}`))).centre.clone();
const stationOf = (nodes: Record<string, string[]>, id: string) => Object.keys(nodes).find((k) => nodes[k].some((n) => id === `lymph/${n}`));

const BREAST_WANT: Record<string, (k: string) => boolean> = {
  lymph: (k) => Object.values(BREAST_NODES).flat().includes(k),
  "parts-breast": (k) => k.endsWith(":right:f"),
  female: (k) => k === "breast:left:f",
  bone: (k) => ["ribs:right", "ribs:left", "sternum:c", "clavicle:right", "clavicle:left", "scapula:right", "humerus:right", "thoracic:c", "cervical:c", "lumbar:c"].includes(k),
  muscle: (k) => ["pectoralis-major:right", "pectoralis-minor:right", "serratus-anterior:right", "external-intercostal-muscle:c"].includes(k),
  artery: (k) => ["axillary-artery:right", "subclavian-artery:right", "internal-thoracic-artery:right", "aorta:c"].includes(k),
  vein: (k) => ["axillary-vein:right", "subclavian-vein:right"].includes(k),
  organ: (k) => ["lung:right", "lung:left", "liver:c", "heart:c"].includes(k),
};

const CERVIX_WANT: Record<string, (k: string) => boolean> = {
  lymph: (k) => Object.values(CERVIX_NODES).flat().includes(k),
  "parts-uterus": () => true,
  female: (k) => ["hip:right:f", "hip:left:f", "sacrum:c:f", "coccyx:c:f", "ovary:right:f", "ovary:left:f", "uterine-tube:right:f", "uterine-tube:left:f"].includes(k),
  bone: (k) => ["lumbar:c", "femur:right", "femur:left", "ribs:right", "ribs:left", "thoracic:c"].includes(k),
  muscle: (k) => ["obturator-internus:right", "obturator-internus:left", "psoas-major:right", "psoas-major:left"].includes(k),
  organ: (k) => ["bladder:c", "rectum:c", "ureter:left", "ureter:right", "kidney:left", "kidney:right", "lung:right", "lung:left", "liver:c", "urethra:c"].includes(k),
  artery: (k) => ["aorta:c", "common-iliac-artery:left", "common-iliac-artery:right", "external-iliac-artery:left", "external-iliac-artery:right", "internal-iliac-artery:left", "internal-iliac-artery:right", "renal-artery:right", "renal-artery:left"].includes(k),
  vein: (k) => ["inferior-vena-cava:c", "common-iliac-vein:left", "common-iliac-vein:right", "external-iliac-vein:left", "external-iliac-vein:right"].includes(k),
};

type Shown = { id: string; geometry: BufferGeometry; look: Look; order?: number; grow?: number };
/** Real nodes are a few mm across; draw them larger about their own centre so a station reads. */
const nodeGrow = (look: Look) => (look === "nodeHot" ? 2.6 : 1.8);
type Blob = { id: string; at: Vector3; r: number; look: Look; scale?: Vector3 };
type Tube = { id: string; from: Vector3; to: Vector3; r: number; look: Look };

/* ------------------------------------------------------------------ helpers */

const g = (p: Parts, id: string) => p.meshes.get(id);
const pts = (p: Parts, id: string) => {
  const m = g(p, id);
  return m ? points(m).map(([x, y, z]) => new Vector3(x, y, z)) : [];
};
/** n points spread along a vessel, from top to bottom, within [yLo, yHi]. */
function along(list: Vector3[], n: number, yLo = -Infinity, yHi = Infinity) {
  const s = list.filter((v) => v.y >= yLo && v.y <= yHi).sort((a, b) => b.y - a.y);
  if (!s.length) return [];
  return Array.from({ length: n }, (_, i) => s[Math.min(s.length - 1, Math.round(((i + 0.5) / n) * (s.length - 1)))].clone());
}
const mean = (list: Vector3[]) => list.reduce((a, b) => a.add(b), new Vector3()).multiplyScalar(1 / Math.max(1, list.length));

/* ------------------------------------------------------------------ breast */

type BreastMarks = { breast: ReturnType<typeof boundsOf>; side: number; pm: ReturnType<typeof boundsOf>; clav: ReturnType<typeof boundsOf>; ima: Vector3[]; cm: number };

function breastMarks(p: Parts): BreastMarks {
  const breast = boundsOf([g(p, "parts-breast/breast-fat:right:f"), g(p, "parts-breast/mammary-lobes:right:f")]);
  return {
    breast,
    side: Math.sign(breast.centre.x) || -1,
    pm: boundsOf([g(p, "muscle/pectoralis-minor:right")]),
    clav: boundsOf([g(p, "bone/clavicle:right")]),
    ima: along(pts(p, "artery/internal-thoracic-artery:right"), 3, breast.min.y, breast.max.y),
    cm: p.cm,
  };
}

function breastScene(p: Parts, m: BreastMarks, v: Values) {
  const cm = m.cm;
  const out: Shown[] = [];
  const blobs: Blob[] = [];
  const spots: Spot[] = [];
  const chest = v.extent === "chest" || v.extent === "both";
  const skin = v.extent === "skin" || v.extent === "both";
  const inflam = v.extent === "inflammatory";
  const n = v.nodes ?? "N0";
  const mets = v.mets === "yes";
  for (const [id, geometry] of p.meshes) {
    let look: Look = "faint";
    if (id.startsWith("parts-breast/")) {
      if (id.includes("breast-fat")) look = inflam ? "hot" : "glass";
      else if (id.includes("lobes") || id.includes("ducts")) look = "organ";
      else if (id.includes("nipple") || id.includes("areola")) look = inflam || skin ? "warm" : "organ";
      else look = "ghost";
    } else if (id === "female/breast:left:f") look = "ghost";
    else if (id.startsWith("lymph/")) look = breastHot(n, stationOf(BREAST_NODES, id)) ? "nodeHot" : "node";
    else if (id.startsWith("muscle/")) look = chest && (id.includes("serratus") || id.includes("intercostal")) ? "hot" : "muscle";
    else if (id.startsWith("artery/")) look = "artery";
    else if (id.startsWith("vein/")) look = "vein";
    else if (id.startsWith("organ/")) {
      if (id.includes("heart")) look = "ghost";
      else look = mets && (id.includes("lung") || id.includes("liver")) ? "hot" : "ghost";
    } else if (id.startsWith("bone/")) {
      if (mets && (id.includes("thoracic") || id.includes("lumbar"))) look = "hot";
      else look = id.includes("ribs:right") || id.includes("clavicle:right") || id.includes("sternum") ? "bone" : "faint";
    }
    out.push({ id, geometry, look, order: look === "glass" || look === "ghost" || look === "faint" || look === "muscle" ? 3 : 0, grow: id.startsWith("lymph/") ? nodeGrow(look) : undefined });
  }

  // Tumour: upper outer quadrant, drawn to its real size.
  const b = m.breast;
  const tumourAt = new Vector3(b.centre.x + m.side * b.size.x * 0.2, b.centre.y + b.size.y * 0.16, b.centre.z + b.size.z * 0.05);
  const size = Number(v.size ?? 0);
  if (v.tumour === "invasive") {
    const r = Math.max(0.15, size / 2) * cm;
    blobs.push({ id: "tumour", at: tumourAt, r, look: "hot" });
    spots.push({ id: "t", text: `Tumour ${size} cm`, at: tumourAt.clone().add(new Vector3(0, r + 1 * cm, 0)), strong: true });
    if (chest) {
      const back = tumourAt.clone().setZ(m.pm.min.z - 0.5 * cm);
      blobs.push({ id: "chest-ext", at: tumourAt.clone().lerp(back, 0.5), r: r * 0.7, look: "hot", scale: new Vector3(1, 1, Math.max(1.4, (tumourAt.z - back.z) / (r * 1.2))) });
      spots.push({ id: "cw", text: "Into the chest wall", at: back.clone().add(new Vector3(m.side * 4 * cm, -3 * cm, 0)), strong: true });
    }
    if (skin) {
      const front = new Vector3(tumourAt.x, tumourAt.y, b.max.z - 0.3 * cm);
      for (let i = 0; i < 3; i++) blobs.push({ id: `sat-${i}`, at: front.clone().add(new Vector3(m.side * (1.5 + i * 1.2) * cm, (1 - i) * 1.3 * cm, -0.4 * i * cm)), r: 0.35 * cm, look: "hot" });
      spots.push({ id: "sk", text: "Skin nodules / ulcer", at: front.clone().add(new Vector3(m.side * 5 * cm, 2 * cm, 0)), strong: true });
    }
  } else if (v.tumour === "insitu") {
    for (let i = 0; i < 6; i++) blobs.push({ id: `dcis-${i}`, at: tumourAt.clone().add(new Vector3(m.side * (i - 2.5) * 0.35 * cm, -i * 0.25 * cm, i * 0.2 * cm)), r: 0.22 * cm, look: "warm" });
    spots.push({ id: "t", text: "DCIS in the ducts", at: tumourAt.clone().add(new Vector3(0, 1.5 * cm, 0)), strong: true });
  }
  if (inflam) spots.push({ id: "inf", text: "Inflammatory: red, oedematous breast", at: new Vector3(b.centre.x, b.min.y - 1 * cm, b.max.z), strong: true });

  // Node stations: the real node groups light up; labels sit beside them.
  const pm = m.pm;
  const matted = n === "N2a";
  const label: Record<string, string> = {
    l1: "Level I axillary",
    l2: matted ? "Level I–II, matted" : "Level II (behind pec minor)",
    l3: "Level III infraclavicular",
    sc: "Supraclavicular",
    im: "Internal mammary",
  };
  for (const [st, keys] of Object.entries(BREAST_NODES)) {
    const at = stationAt(p, keys);
    if (!Number.isFinite(at.x)) continue;
    const out = st === "im" ? -m.side : m.side;
    spots.push({ id: st, text: label[st], at: at.add(new Vector3(out * 2.5 * cm, 1.2 * cm, 0)), strong: breastHot(n, st) });
  }
  if (mets) spots.push({ id: "m1", text: "Distant: lung, liver, bone", at: new Vector3(0, m.breast.min.y - 12 * cm, m.breast.centre.z), strong: true });

  const views: Record<StagingView, { target: Vector3; position: Vector3 }> = {
    front: { target: new Vector3(b.centre.x * 0.6, b.centre.y + 3 * cm, b.centre.z - 4 * cm), position: new Vector3(b.centre.x * 0.6 + m.side * 10 * cm, b.centre.y + 6 * cm, b.centre.z + 75 * cm) },
    side: { target: new Vector3(b.centre.x, b.centre.y + 3 * cm, b.centre.z - 5 * cm), position: new Vector3(b.centre.x + m.side * 70 * cm, b.centre.y + 10 * cm, b.centre.z + 15 * cm) },
    close: { target: pm.centre.clone().add(new Vector3(0, -3 * cm, 0)), position: pm.centre.clone().add(new Vector3(m.side * 34 * cm, -8 * cm, 44 * cm)) },
  };
  return { out, blobs, tubes: [] as Tube[], spots, views };
}

/* ------------------------------------------------------------------ cervix */

type CervixMarks = { cervix: ReturnType<typeof boundsOf>; os: Vector3; axis: Vector3; side: number; cm: number; pelvic: Vector3[]; paraAortic: Vector3[]; hips: ReturnType<typeof boundsOf>; kidneys: ReturnType<typeof boundsOf> };

function cervixMarks(p: Parts): CervixMarks {
  const cervix = boundsOf([g(p, "parts-uterus/cervix:c:f")]);
  const os = mean(pts(p, "parts-uterus/external-os:c:f"));
  const body = mean(pts(p, "parts-uterus/body-of-uterus:c:f"));
  const axis = os.clone().sub(body).normalize(); // points down the canal, towards the vagina
  const kid = boundsOf([g(p, "organ/kidney:right"), g(p, "organ/kidney:left")]);
  const renal = mean(pts(p, "artery/renal-artery:right"));
  const iliac = [
    ...along(pts(p, "artery/external-iliac-artery:right"), 2),
    ...along(pts(p, "artery/external-iliac-artery:left"), 2),
    ...along(pts(p, "artery/internal-iliac-artery:right"), 1),
    ...along(pts(p, "artery/internal-iliac-artery:left"), 1),
    ...along(pts(p, "artery/common-iliac-artery:right"), 1),
    ...along(pts(p, "artery/common-iliac-artery:left"), 1),
  ];
  const aorta = pts(p, "artery/aorta:c");
  const iliacTop = Math.max(...pts(p, "artery/common-iliac-artery:right").map((v) => v.y));
  return {
    cervix,
    os,
    axis,
    side: Math.sign(mean(pts(p, "organ/kidney:right")).x) || -1,
    cm: p.cm,
    pelvic: iliac,
    paraAortic: along(aorta, 4, iliacTop, renal.y || iliacTop + 12 * p.cm),
    hips: boundsOf([g(p, "female/hip:right:f"), g(p, "female/hip:left:f")]),
    kidneys: kid,
  };
}

function cervixScene(p: Parts, m: CervixMarks, v: Values) {
  const cm = m.cm;
  const out: Shown[] = [];
  const blobs: Blob[] = [];
  const tubes: Tube[] = [];
  const spots: Spot[] = [];
  const param = v.parametrium === "yes" || v.wall === "yes";
  const wall = v.wall === "yes";
  const kidney = v.kidney === "yes";
  const organs = v.organs === "yes";
  const distant = v.distant === "yes";
  const pelvicHot = v.nodes === "pelvic" || v.nodes === "para-aortic";
  const paHot = v.nodes === "para-aortic";
  for (const [id, geometry] of p.meshes) {
    let look: Look = "faint";
    if (id.startsWith("parts-uterus/")) look = id.includes("cervix") || id.includes("os") ? "organ" : "glass";
    else if (id.startsWith("female/")) look = id.includes("hip") ? (wall ? "warm" : "bone") : id.includes("sacrum") || id.includes("coccyx") ? "bone" : "organ";
    else if (id.startsWith("muscle/")) look = wall && id.includes("obturator") ? "hot" : "muscle";
    else if (id.startsWith("organ/")) {
      if (id.includes("bladder") || id.includes("rectum")) look = organs ? "hot" : "glass";
      else if (id.includes("ureter") || id.includes("kidney")) look = kidney ? "hot" : "organ";
      else if (id.includes("lung") || id.includes("liver")) look = distant ? "hot" : "ghost";
      else look = "glass";
    } else if (id.startsWith("artery/")) look = "artery";
    else if (id.startsWith("vein/")) look = "vein";
    else if (id.startsWith("bone/")) look = id.includes("lumbar") ? "bone" : "faint";
    else if (id.startsWith("lymph/")) look = (stationOf(CERVIX_NODES, id) === "pa" ? paHot : pelvicHot) ? "nodeHot" : "node";
    if (id.startsWith("organ/") && (id.includes("lung") || id.includes("liver")) && !distant) continue;
    out.push({ id, geometry, look, order: ["glass", "ghost", "faint", "muscle"].includes(look) ? 3 : 0, grow: id.startsWith("lymph/") ? nodeGrow(look) : undefined });
  }

  // Vagina: a tube from the external os along the canal, upper two thirds and lower third.
  const top = m.os.clone();
  const dir = m.axis.clone().lerp(new Vector3(0, -1, -0.15).normalize(), 0.5).normalize();
  const len = 8 * cm;
  const cut = top.clone().add(dir.clone().multiplyScalar(len * (2 / 3)));
  const end = top.clone().add(dir.clone().multiplyScalar(len));
  tubes.push({ id: "vag-upper", from: top, to: cut, r: 1.3 * cm, look: v.vagina === "upper" || v.vagina === "lower" ? "hot" : "glass" });
  tubes.push({ id: "vag-lower", from: cut, to: end, r: 1.3 * cm, look: v.vagina === "lower" ? "hot" : "glass" });
  spots.push({ id: "vag", text: v.vagina === "lower" ? "Lower third of vagina" : v.vagina === "upper" ? "Upper vagina" : "Vagina", at: cut.clone().add(new Vector3(-m.side * 3 * cm, 0, 2 * cm)), strong: v.vagina !== "none" && !!v.vagina });

  // Tumour at the cervix.
  const c = m.cervix.centre;
  if (v.visible === "micro") {
    blobs.push({ id: "tumour", at: m.os.clone(), r: Math.max(0.12, Number(v.depth ?? 1) / 20) * cm, look: "warm" });
    spots.push({ id: "t", text: `Microscopic, ${v.depth} mm deep`, at: m.os.clone().add(new Vector3(m.side * 3 * cm, 1 * cm, 2 * cm)), strong: true });
  } else {
    const size = Number(v.size ?? 0);
    const r = Math.max(0.25, size / 2) * cm;
    blobs.push({ id: "tumour", at: c.clone().lerp(m.os, 0.4), r, look: "hot" });
    spots.push({ id: "t", text: `Tumour ${size} cm`, at: c.clone().add(new Vector3(m.side * (r + 2 * cm), r + 1 * cm, 2 * cm)), strong: true });
  }

  // Parametria: tissue either side of the cervix, out to the pelvic side wall.
  for (const s of [1, -1]) {
    const inner = c.clone().add(new Vector3(s * (m.cervix.size.x / 2 + 0.3 * cm), 0, 0));
    const wallX = s > 0 ? m.hips.max.x - 2.5 * cm : m.hips.min.x + 2.5 * cm;
    const reach = wall ? 1 : 0.55;
    const outer = new Vector3(inner.x + (wallX - inner.x) * reach, c.y, c.z);
    tubes.push({ id: `param-${s}`, from: inner, to: outer, r: (param ? 1.4 : 1) * cm, look: param ? "hot" : "ghost" });
    if (s === m.side) spots.push({ id: "pm", text: wall ? "To the pelvic side wall" : "Parametrium", at: outer.clone().add(new Vector3(m.side * 2 * cm, -2.5 * cm, 1 * cm)), strong: param });
  }
  if (kidney) spots.push({ id: "k", text: "Hydronephrosis", at: m.kidneys.centre.clone().add(new Vector3(m.side * 6 * cm, 3 * cm, 2 * cm)), strong: true });
  if (organs) spots.push({ id: "o", text: "Bladder or rectal mucosa", at: c.clone().add(new Vector3(0, 6 * cm, 4 * cm)), strong: true });
  if (distant) spots.push({ id: "d", text: "Distant: lung, liver", at: m.kidneys.centre.clone().add(new Vector3(0, 18 * cm, 0)), strong: true });

  const pelvicAt = stationAt(p, CERVIX_NODES.pelvic);
  const paAt = stationAt(p, CERVIX_NODES.pa);
  if (Number.isFinite(pelvicAt.x)) spots.push({ id: "pn", text: "Pelvic nodes", at: pelvicAt.add(new Vector3(m.side * 9 * cm, 1 * cm, 0)), strong: pelvicHot });
  if (Number.isFinite(paAt.x)) spots.push({ id: "pa", text: "Para-aortic nodes", at: paAt.add(new Vector3(-m.side * 5 * cm, 0, 0)), strong: paHot });

  const mid = new Vector3(0, (c.y + m.kidneys.centre.y) / 2, c.z);
  const views: Record<StagingView, { target: Vector3; position: Vector3 }> = {
    front: { target: mid.clone().add(new Vector3(0, -4 * cm, 0)), position: mid.clone().add(new Vector3(m.side * 8 * cm, 4 * cm, 110 * cm)) },
    side: { target: c.clone().add(new Vector3(0, 3 * cm, 0)), position: c.clone().add(new Vector3(-75 * cm, 10 * cm, 20 * cm)) },
    close: { target: c.clone(), position: c.clone().add(new Vector3(m.side * 14 * cm, 14 * cm, 36 * cm)) },
  };
  return { out, blobs, tubes, spots, views };
}

/* ------------------------------------------------------------------ world */

const SPHERE = new SphereGeometry(1, 28, 20);
const CYL = new CylinderGeometry(1, 1, 1, 24, 1, false);

function World({ cancer, values, view, bridge, onReady }: { cancer: "breast" | "cervix"; values: Values; view: { kind: StagingView; at: number }; bridge: RefObject<SpotBridge>; onReady: (ok: boolean) => void }) {
  const parts = useParts(cancer === "breast" ? BREAST_WANT : CERVIX_WANT, `staging-${cancer}`, onReady);
  const looks = useLooks();
  const size = useThree((s) => s.size);
  const cam = useThree((s) => s.camera);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.16), [cam, size.width, size.height]);
  const marks = useMemo(() => (parts ? (cancer === "breast" ? breastMarks(parts) : cervixMarks(parts)) : null), [parts, cancer]);
  const scene = useMemo(() => {
    if (!parts || !marks) return null;
    return cancer === "breast" ? breastScene(parts, marks as BreastMarks, values) : cervixScene(parts, marks as CervixMarks, values);
  }, [parts, marks, cancer, values]);

  const viewKey = scene ? `${cancer}-${view.kind}-${view.at}` : "";
  const target = useMemo(() => {
    if (!scene) return null;
    const v = scene.views[view.kind];
    return { target: v.target, position: v.position, at: view.at };
    // Fly only when the view or cancer changes, not on every finding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);
  useOrbit(target, bridge);

  useEffect(() => {
    setSpots(bridge, scene?.spots ?? []);
  }, [scene, bridge]);

  if (!scene) return null;
  return (
    <group>
      {scene.out.map((s) =>
        s.grow ? (
          <Grown key={s.id} s={s} material={looks[s.look]} />
        ) : (
          <mesh key={s.id} geometry={s.geometry} material={looks[s.look]} renderOrder={s.order ?? 0} />
        ),
      )}
      {scene.blobs.map((b) => (
        <mesh key={b.id} geometry={SPHERE} material={looks[b.look]} position={b.at} scale={b.scale ? b.scale.clone().multiplyScalar(b.r) : [b.r, b.r, b.r]} renderOrder={1} />
      ))}
      {scene.tubes.map((t) => (
        <TubeMesh key={t.id} t={t} material={looks[t.look]} />
      ))}
    </group>
  );
}

/** A mesh scaled about its own centre. */
function Grown({ s, material }: { s: Shown; material: Material }) {
  const c = useMemo(() => boundsOf([s.geometry]).centre.clone(), [s.geometry]);
  const k = s.grow ?? 1;
  return (
    <group position={c} scale={[k, k, k]}>
      <mesh geometry={s.geometry} material={material} position={c.clone().multiplyScalar(-1)} renderOrder={2} />
    </group>
  );
}

const UP = new Vector3(0, 1, 0);

function TubeMesh({ t, material }: { t: Tube; material: Material }) {
  const { mid, quat, len } = useMemo(() => {
    const d = t.to.clone().sub(t.from);
    return { mid: t.from.clone().add(t.to).multiplyScalar(0.5), quat: new Quaternion().setFromUnitVectors(UP, d.clone().normalize()), len: d.length() };
  }, [t]);
  return <mesh geometry={CYL} material={material} position={mid} quaternion={quat} scale={[t.r, len, t.r]} renderOrder={2} />;
}

export default function StagingScene({ cancer, values, view, description, onReady }: { cancer: "breast" | "cervix"; values: Values; view: { kind: StagingView; at: number }; description: string; onReady: (ok: boolean) => void }) {
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  return (
    <div className="ob-canvas sg-canvas" role="img" aria-label={description}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World key={cancer} cancer={cancer} values={values} view={view} bridge={bridge} onReady={onReady} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}
