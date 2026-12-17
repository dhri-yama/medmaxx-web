// Builds the one 3D body the Anatomy tab shows, every system as its own lazy-loaded layer,
// with a male and a female variant.
//
//   public/models/body/<layer>.bin   meshes, one file per layer (bone, muscle, artery, vein,
//                                    nerve, organ, female)
//   public/models/body/manifest.json where each mesh sits in those files
//   lib/anatomy/catalog.json         every structure: name, system, region, sex, its meshes
//
// Sources (both CC BY 4.0, credited on the page):
//   BodyParts3D 4.0, © The Database Center for Life Science
//     https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
//     isa_BP3D_4.0_obj_99.zip + isa_element_parts.txt in one folder
//   Human Reference Atlas, Visible Human Female 3D reference organs (HuBMAP / NIH)
//     https://humanatlas.io  (3d-vh-f-pelvis, -uterus, -ovary-l/r, -fallopian-tube-l/r,
//     -mammary-gland-l/r .glb in one folder)
//
//   node scripts/build-body.mjs <BodyParts3D folder> <Human Reference Atlas folder> [<partof folder>]
//
// The isa set has no concepts for whole organs made of parts (heart, liver, lung, sternum,
// skull...). Their mesh lists come from partof_element_parts.txt (same mesh files), so pass
// the folder holding it as the third argument.
//
// Hand-picked organs and bones come from lib/anatomy/body.ts and skull.ts (they carry the
// notes). Muscles, arteries, veins and the remaining bones are grouped automatically from
// the BodyParts3D concept list: each mesh goes to the most specific whole structure that
// contains it ("right biceps brachii", not "long head of right biceps brachii").
// Meshes are welded, simplified with meshoptimizer to a per-layer triangle budget and
// stored as int16 positions with uint16/uint32 indices. Needs the `unzip` command.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [bp3d, hra, partof, zanatomy] = process.argv.slice(2);
if (!bp3d || !hra) {
  console.error("Usage: node scripts/build-body.mjs <BodyParts3D folder> <Human Reference Atlas folder> [<BodyParts3D partof folder> <Z-Anatomy export .json>]\nThen run node scripts/pack-body.mjs to compress the layers.");
  process.exit(1);
}

/** Triangle budget per layer, and the smallest a single mesh may be simplified to. */
const LAYERS = {
  bone: { triangles: 200000, min: 300 },
  muscle: { triangles: 250000, min: 160 },
  artery: { triangles: 80000, min: 60 },
  vein: { triangles: 60000, min: 60 },
  nerve: { triangles: 50000, min: 200 },
  organ: { triangles: 150000, min: 400 },
  female: { triangles: 40000, min: 300 },
  lymph: { triangles: 40000, min: 60 },
  /** Meshes that only the simulators load (no catalog entry). */
  extras: { triangles: 20000, min: 200 },
};

/** Hand-picked structures that body.ts / skull.ts do not list. */
const EXTRA = [
  { id: "spleen", name: "Spleen", system: "organ", parts: ["FMA7196"] },
  { id: "superior-vena-cava", name: "Superior vena cava", system: "vein", parts: ["FMA4720"] },
  { id: "inferior-vena-cava", name: "Inferior vena cava", system: "vein", parts: ["FMA10951"] },
  { id: "portal-vein", name: "Portal vein", system: "vein", parts: ["FMA50735"] },
  { id: "pulmonary-trunk", name: "Pulmonary trunk", system: "artery", parts: ["FMA8612"] },
  { id: "testis", name: "Testis", system: "organ", parts: ["FMA7211", "FMA7212"], paired: true, sex: "male" },
];
/** Curated ids whose system is not what body.ts says (it only knows bone and organ). */
const SYSTEM_OF = { brain: "nerve", cerebellum: "nerve", spinalcord: "nerve", aorta: "artery" };
const MALE_ONLY = new Set(["prostate", "testis", "seminal-vesicle", "epididymis", "deferent-duct"]);

/** Meshes the isa set leaves outside every system concept: named by what they are part of,
 *  then sorted into a system by name. Anything not matched stays out of the body. */
const BY_NAME = [
  ["muscle", /\b(biceps|triceps|deltoid|trapezius|pectoralis|gastrocnemius|rectus femoris|vastus|pronator teres|flexor carpi ulnaris|adductor (pollicis|hallucis)|flexor (hallucis|pollicis) brevis|levator palpebrae|longus colli|cricothyroid|aryepiglotticus|iliococcygeus|pubococcygeus|puborectalis)\b/],
  ["artery", /\b(artery|arteries|aorta|arterial arch|palmar arch|plantar arch|celiac trunk|thyrocervical trunk|costocervical trunk)\b/],
  ["vein", /\b(vein|veins|vena cava|venous arch|venous network|coronary sinus)\b/],
  ["nerve", /\b(optic nerve|optic chiasm|optic tract|trochlear nerve|ciliary nerve|ciliary ganglion)\b/],
  ["organ", /^(ureter|urethra|thyroid cartilage|cricoid cartilage|epiglottis|seminal vesicle|epididymis|deferent duct|submandibular gland|sublingual gland|pituitary gland|lacrimal gland)$/],
];
/** Names too vague to study ("Artery"): their meshes stay out. */
const VAGUE = /^(artery|vein|nerve|bone|muscle|variant artery|tarsal bone|flat bone|wall of .*|musculature.*)$/;

await MeshoptSimplifier.ready;

/* ------------------------------------------------------------ BodyParts3D concepts */

const elements = new Map(); // concept -> mesh files
const conceptName = new Map();
for (const line of readFileSync(join(bp3d, "isa_element_parts.txt"), "utf8").split("\n").slice(1)) {
  const [concept, name, file] = line.trim().split("\t");
  if (!concept || !file) continue;
  if (!elements.has(concept)) elements.set(concept, new Set());
  elements.get(concept).add(file);
  conceptName.set(concept, name);
}
// Whole organs the isa set lacks, from the partof set (its mesh files are all in the isa zip).
if (partof) {
  for (const line of readFileSync(join(partof, "partof_element_parts.txt"), "utf8").split("\n").slice(1)) {
    const [concept, , file] = line.trim().split("\t");
    // Only concepts the isa set does not have; isa's own lists win.
    if (!concept || !file || conceptName.has(concept)) continue;
    if (!elements.has(concept)) elements.set(concept, Object.assign(new Set(), { partof: true }));
    elements.get(concept).add(file);
  }
}
const conceptsOf = new Map(); // file -> concepts, most specific first
for (const [c, files] of elements) if (!files.partof) for (const f of files) (conceptsOf.get(f) ?? conceptsOf.set(f, []).get(f)).push(c);
for (const list of conceptsOf.values()) list.sort((a, b) => elements.get(a).size - elements.get(b).size);

const MEMBER = {
  nerve: new Set([...(elements.get("FMA65132") ?? [])]),
  muscle: elements.get("FMA5022"),
  artery: elements.get("FMA50720"),
  vein: elements.get("FMA50723"),
  bone: elements.get("FMA5018"),
};

/* ------------------------------------------------------------ hand-picked structures */

function parseCurated(file) {
  const text = readFileSync(join(root, file), "utf8");
  return text
    .split(/\n  \{\n/)
    .slice(1)
    .map((block) => {
      const get = (key) => block.match(new RegExp(`\\b${key}: "([^"]*)"`))?.[1];
      const parts = [...(block.match(/\bparts: \[([^\]]*)\]/)?.[1] ?? "").matchAll(/"(FMA\d+)"/g)].map((m) => m[1]);
      return { id: get("id"), name: get("name"), group: get("group"), system: get("system"), paired: /\bpaired: true/.test(block), parts };
    })
    .filter((s) => s.id && s.parts.length);
}
const curated = [...parseCurated("lib/anatomy/body.ts").filter((s) => s.id !== "skull"), ...parseCurated("lib/anatomy/skull.ts"), ...EXTRA].filter((s) => !["hand", "foot"].includes(s.id)).map(
  (s) => ({ ...s, system: SYSTEM_OF[s.id] ?? s.system, sex: s.sex ?? (MALE_ONLY.has(s.id) ? "male" : "both"), paired: s.paired ?? s.parts.length === 2 }),
);

// A mesh shared by two hand-picked structures goes to the more specific one.
const owner = new Map();
const allParts = curated.flatMap((s) => s.parts.map((fma, i) => ({ s, fma, side: s.paired ? (i === 0 ? "right" : "left") : null })));
allParts
  .slice()
  .sort((a, b) => (elements.get(a.fma)?.size ?? 0) - (elements.get(b.fma)?.size ?? 0))
  .forEach((p) => (elements.get(p.fma) ?? []).forEach((f) => owner.has(f) || owner.set(f, p)));

const structures = new Map(); // id -> { id, name, system, sex, paired, sides: Map(side -> files) }
for (const p of allParts) {
  const files = [...(elements.get(p.fma) ?? [])].filter((f) => owner.get(f) === p);
  if (!files.length) {
    console.warn(`skip ${p.s.id} ${p.fma}: no meshes of its own`);
    continue;
  }
  const st = structures.get(p.s.id) ?? structures.set(p.s.id, { ...p.s, curated: true, sides: new Map() }).get(p.s.id);
  st.sides.set(p.side, [...(st.sides.get(p.side) ?? []), ...files]);
}

/* ------------------------------------------------------------ automatic grouping */

const GENERIC =
  /\b(organ|set|tree|cluster|component|entity|structure|junction|zone|region|segment|subdivision|part|head|belly|portion|fibers?|layer|lamina|surface|branch(es)?|tendon|systemic|muscle of|bone of|artery of|vein of)\b/;
const PART = /^(?:.*?\b)?(?:part|head|belly|portion|zone|segment|subdivision|division|fibers?|layer|lamina|region|surface|branch|root|tendon|trunk) of (.+)$/;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

for (const [file, concepts] of conceptsOf) {
  if (owner.has(file)) continue;
  let system = ["nerve", "muscle", "artery", "vein", "bone"].find((k) => MEMBER[k]?.has(file));
  let name = concepts.map((c) => conceptName.get(c)).find((n) => !GENERIC.test(n));
  if (!name) {
    name = conceptName.get(concepts[0]);
    for (let i = 0; i < 3; i++) {
      const m = name.match(PART);
      if (!m) break;
      name = m[1];
    }
  }
  name = name.replace(/^set of /, "");
  // "proximal phalanx of right thumb" -> "proximal phalanx of thumb", right side
  let side = null;
  let base = name;
  const lead = name.match(/^(right|left) (.+)$/);
  const mid = name.match(/^(.+ of )(right|left) (.+)$/);
  if (lead) [side, base] = [lead[1], lead[2]];
  else if (mid) [side, base] = [mid[2], mid[1] + mid[3]];
  if (VAGUE.test(base)) continue;
  if (!system) system = BY_NAME.find(([, re]) => re.test(base))?.[0];
  if (!system) continue; // loose fragments (valves, ducts, ligaments) stay out
  let id = slug(base);
  if (structures.get(id)?.curated) id = `${id}-${system}`; // never merge into a hand-picked one
  const st = structures.get(id) ?? structures.set(id, { id, name: cap(base), system, sex: MALE_ONLY.has(id) ? "male" : "both", paired: false, curated: false, sides: new Map() }).get(id);
  st.sides.set(side, [...(st.sides.get(side) ?? []), file]);
  if (side) st.paired = true;
}

/* ------------------------------------------------------------ BodyParts3D meshes */

const zip = join(bp3d, "isa_BP3D_4.0_obj_99.zip");
const listing = execFileSync("unzip", ["-Z1", zip], { maxBuffer: 1 << 26 }).toString().split("\n");
const entryOf = new Map(listing.map((p) => [p.split("/").pop().replace(/\.obj$/, ""), p]));

function readObj(fileId) {
  const entry = entryOf.get(fileId);
  if (!entry) throw new Error(`${fileId}.obj not found in the archive`);
  const text = execFileSync("unzip", ["-p", zip, entry], { maxBuffer: 1 << 28 }).toString();
  const v = [];
  const f = [];
  for (const line of text.split("\n")) {
    if (line.startsWith("v ")) {
      const [, x, y, z] = line.trim().split(/\s+/).map(Number);
      v.push(x, y, z);
    } else if (line.startsWith("f ")) {
      const idx = line.trim().split(/\s+/).slice(1).map((t) => parseInt(t, 10) - 1);
      for (let i = 1; i + 1 < idx.length; i++) f.push(idx[0], idx[i], idx[i + 1]);
    }
  }
  return { v, f };
}

/** Merge meshes (each {v, f}) into one, joining vertices that share a position. */
function weld(meshes) {
  const key = new Map();
  const pos = [];
  const idx = [];
  for (const { v, f } of meshes) {
    const map = new Int32Array(v.length / 3);
    for (let i = 0; i < map.length; i++) {
      const k = `${v[i * 3].toFixed(3)},${v[i * 3 + 1].toFixed(3)},${v[i * 3 + 2].toFixed(3)}`;
      let at = key.get(k);
      if (at === undefined) {
        at = pos.length / 3;
        key.set(k, at);
        pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
      }
      map[i] = at;
    }
    for (let t = 0; t < f.length; t += 3) {
      const a = map[f[t]];
      const b = map[f[t + 1]];
      const c = map[f[t + 2]];
      if (a !== b && b !== c && a !== c) idx.push(a, b, c);
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

function simplify(mesh, targetTris) {
  if (mesh.idx.length / 3 <= targetTris) return mesh;
  const [out] = MeshoptSimplifier.simplify(mesh.idx, mesh.pos, 3, targetTris * 3, 0.05, []);
  const remap = new Int32Array(mesh.pos.length / 3).fill(-1);
  const pos = [];
  const idx = new Uint32Array(out.length);
  for (let i = 0; i < out.length; i++) {
    let r = remap[out[i]];
    if (r < 0) {
      r = remap[out[i]] = pos.length / 3;
      pos.push(mesh.pos[out[i] * 3], mesh.pos[out[i] * 3 + 1], mesh.pos[out[i] * 3 + 2]);
    }
    idx[i] = r;
  }
  return { pos: new Float32Array(pos), idx };
}

const bounds = (meshes) => {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const m of meshes)
    for (let i = 0; i < m.pos.length; i += 3)
      for (let j = 0; j < 3; j++) {
        lo[j] = Math.min(lo[j], m.pos[i + j]);
        hi[j] = Math.max(hi[j], m.pos[i + j]);
      }
  return { lo, hi, centre: lo.map((l, j) => (l + hi[j]) / 2), size: lo.map((l, j) => hi[j] - l) };
};

// Every (structure, side) becomes one mesh in its system's layer.
const meshes = []; // { st, side, sex, layer, mesh }
const zOf = (o) => {
  let z = 0;
  for (let i = 2; i < o.v.length; i += 3) z += o.v[i];
  return z / (o.v.length / 3 || 1);
};
/**
 * Automatic names that gather files from both hands and both feet. Each is split at its
 * widest vertical gap (BodyParts3D is in millimetres, Z up) so each half sits in one region.
 */
const LIMB_SPLIT = new Set(["dorsal-digital-arteries"]);
function splitLimbs(st, read) {
  if (!LIMB_SPLIT.has(st.id)) return [[st, read]];
  const zs = [...read.values()].flat().map((x) => x.z).sort((a, b) => a - b);
  let cut = 0;
  let gap = 0;
  for (let i = 1; i < zs.length; i++) if (zs[i] - zs[i - 1] > gap) [gap, cut] = [zs[i] - zs[i - 1], (zs[i] + zs[i - 1]) / 2];
  return [
    [true, "hand"],
    [false, "foot"],
  ].map(([upper, where]) => {
    const keep = new Map();
    for (const [side, list] of read) {
      const part = list.filter((x) => (x.z > cut) === upper);
      if (part.length) keep.set(side, part);
    }
    const id = `${st.id}-of-${where}`;
    const twin = { ...st, id, name: `${st.name} of ${where}`, sides: new Map() };
    structures.set(id, twin);
    return [twin, keep];
  });
}
let done = 0;
for (const st0 of [...structures.values()]) {
  const read = new Map([...st0.sides].map(([side, files]) => [side, files.map((file) => ((o) => ({ file, o, z: zOf(o) }))(readObj(file)))]));
  const parts = splitLimbs(st0, read);
  if (parts[0][0] !== st0) {
    structures.delete(st0.id);
    console.log(`split ${st0.id} -> ${parts.map(([t]) => t.id).join(", ")}`);
  }
  for (const [st, byside] of parts) {
    for (const [side, list] of byside) {
      st.sides.set(side, list.map((x) => x.file));
      const mesh = weld(list.map((x) => x.o));
      if (mesh.idx.length) meshes.push({ st, side, sex: st.sex === "male" ? "male" : null, layer: st.system, mesh });
    }
  }
  if (++done % 100 === 0) console.log(`read ${done} structures`);
}

/* ------------------------------------------------------------ organ parts (BodyParts3D) */

/**
 * Organs a student can open to study part by part. Each part names the BodyParts3D concepts
 * that make it up, by side when it has one. Parts are listed in study order; `first` marks
 * small parts (valves, vessels) that claim their mesh files before the larger parts around
 * them, so every file belongs to one part only. Files no part claims are left out.
 */
const ORGAN_PARTS = {
  heart: [
    ["right-atrium", "Right atrium", ["right atrium"]],
    ["right-ventricle", "Right ventricle", ["right ventricle"]],
    ["left-atrium", "Left atrium", ["left atrium"]],
    ["left-ventricle", "Left ventricle", ["left ventricle"]],
    ["tricuspid-valve", "Tricuspid valve", ["tricuspid valve"], "first"],
    ["pulmonary-valve", "Pulmonary valve", ["pulmonary valve"], "first"],
    ["mitral-valve", "Mitral valve", ["mitral valve"], "first"],
    ["aortic-valve", "Aortic valve", ["aortic valve"], "first"],
    ["right-coronary-artery", "Right coronary artery", ["right coronary artery"], "first"],
    ["left-coronary-artery", "Left coronary artery", ["left coronary artery"], "first"],
    ["cardiac-veins", "Cardiac veins and coronary sinus", ["coronary sinus", "great cardiac vein", "middle cardiac vein", "small cardiac vein", "right marginal vein", "anterior cardiac vein"], "first"],
  ],
  lung: [
    ["upper-lobe", "Upper lobe", { right: ["upper lobe of right lung"], left: ["upper lobe of left lung"] }],
    ["middle-lobe", "Middle lobe", { right: ["middle lobe of lung"] }],
    ["lower-lobe", "Lower lobe", { right: ["lower lobe of right lung"], left: ["lower lobe of left lung"] }],
  ],
  liver: [
    ["liver-segment-1", "Segment I (caudate lobe)", ["caudate lobe of liver"]],
    ["liver-segment-2", "Segment II", ["hepatovenous segment ii"]],
    ["liver-segment-3", "Segment III", ["hepatovenous segment iii"]],
    ["liver-segment-4", "Segment IV", ["hepatovenous segment iv"]],
    ["liver-segment-5", "Segment V", ["hepatovenous segment v"]],
    ["liver-segment-6", "Segment VI", ["hepatovenous segment vi"]],
    ["liver-segment-7", "Segment VII", ["hepatovenous segment vii"]],
    ["liver-segment-8", "Segment VIII", ["hepatovenous segment viii"]],
    ["portal-vein-branches", "Portal vein branches", ["subdivision of hepatic portal vein", "trunk of right portal vein", "trunk of left portal vein"], "first"],
    ["hepatic-artery-branches", "Hepatic artery branches", ["hepatic artery proper"], "first"],
    ["intrahepatic-bile-ducts", "Intrahepatic bile ducts", ["intrahepatic biliary tree"], "first"],
    ["hepatic-veins", "Hepatic veins", ["right hepatic vein", "middle hepatic vein", "left hepatic vein", "anterior inferior segmental tributary of middle hepatic vein", "medial inferior segmental tributary of middle hepatic vein"], "first"],
  ],
  brain: [
    ["frontal-lobe", "Frontal lobe", { right: ["right frontal lobe"], left: ["left frontal lobe"] }],
    ["parietal-lobe", "Parietal lobe", { right: ["right parietal lobe"], left: ["left parietal lobe"] }],
    ["temporal-lobe", "Temporal lobe", { right: ["right temporal lobe"], left: ["left temporal lobe"] }],
    ["occipital-lobe", "Occipital lobe", ["occipital lobe"]],
    ["insula", "Insula", ["insula"]],
    ["cingulate-gyrus", "Cingulate gyrus", ["cingulate gyrus"]],
    ["hippocampus", "Hippocampus", ["hippocampus"]],
    ["internal-capsule", "Internal capsule", ["internal capsule"]],
    ["cerebral-white-matter", "Cerebral white matter", ["cerebral white matter"]],
    ["ventricles-of-brain", "Ventricles", ["lateral ventricle", "third ventricle", "fourth ventricle"]],
    ["diencephalon", "Thalamus and hypothalamus (diencephalon)", ["diencephalon"]],
    ["midbrain", "Midbrain", ["midbrain"]],
    ["pons", "Pons", ["pons"]],
    ["medulla-oblongata", "Medulla oblongata", ["medulla oblongata"]],
    ["cerebellum-of-brain", "Cerebellum", ["cerebellum"]],
  ],
  smallintestine: [
    ["jejunum", "Jejunum", ["jejunum"]],
    ["ileum", "Ileum", ["ileum"]],
  ],
  eye: [
    ["cornea", "Cornea", { right: ["right cornea"], left: ["left cornea"] }, "first"],
    ["sclera", "Sclera", { right: ["right sclera"], left: ["left sclera"] }],
    ["choroid", "Choroid", { right: ["right choroid"], left: ["left choroid"] }],
    ["ciliary-body", "Ciliary body", { right: ["right corona ciliaris"], left: ["left corona ciliaris"] }, "first"],
    ["iris", "Iris and pupil", { right: ["right iris"], left: ["left iris"] }, "first"],
    ["lens", "Lens", { right: ["right lens"], left: ["left lens"] }, "first"],
    ["zonule", "Suspensory ligament (zonule)", { right: ["suspensory ligament of right lens"], left: ["suspensory ligament of left lens"] }, "first"],
    ["anterior-chamber", "Anterior chamber (aqueous humour)", { right: ["anterior chamber of right eyeball"], left: ["anterior chamber of left eyeball"] }, "first"],
    ["vitreous", "Vitreous body", { right: ["right vitreous body"], left: ["left vitreous body"] }],
    ["retina", "Retina", { right: ["optic part of right retina"], left: ["optic part of left retina"] }, "first"],
  ],
  largeintestine: [
    ["caecum", "Caecum", ["cecum"]],
    ["ascending-colon", "Ascending colon", ["ascending colon"]],
    ["transverse-colon", "Transverse colon", ["transverse colon"]],
    ["descending-colon", "Descending colon", ["descending colon"]],
  ],
};
/** Triangle budget for each organ's parts file. */
const PART_BUDGET = { eye: 16000, heart: 40000, lung: 60000, liver: 40000, brain: 60000, smallintestine: 30000, largeintestine: 10000, uterus: 12000, "uterine-tube": 8000, breast: 16000 };
for (const organ of Object.keys(PART_BUDGET)) LAYERS[`parts-${organ}`] = { triangles: PART_BUDGET[organ], min: 120 };

const conceptByName = new Map();
for (const [c, n] of conceptName) if (!conceptByName.has(n)) conceptByName.set(n, c);
if (partof)
  for (const line of readFileSync(join(partof, "partof_parts_list_e.txt"), "utf8").split("\n").slice(1)) {
    const [c, , n] = line.trim().split("\t");
    if (c && n && !conceptByName.has(n)) conceptByName.set(n, c);
  }
const filesOfName = (n) => {
  const c = conceptByName.get(n);
  if (!c || !elements.get(c)) throw new Error(`organ part "${n}" is not in BodyParts3D`);
  return elements.get(c);
};
/** Concepts outside an organ's own mesh that still belong to its parts (the eye's retina, ciliary body and anterior chamber). */
const EXTRA_WHOLE = { eye: ["FMA58607", "FMA58608", "FMA58081", "FMA58082", "FMA58483", "FMA58484"] };
/** Structures that are parts of an organ: id -> { parent, order }. */
const partOf = new Map();
const partId = (organ, id) => (structures.has(id) && !partOf.has(id) ? `${organ}-${id}` : id);
for (const [organ, list] of Object.entries(ORGAN_PARTS)) {
  const parent = structures.get(organ);
  if (!parent) throw new Error(`organ ${organ} not found`);
  const whole = new Set([...curated.find((x) => x.id === organ).parts, ...(EXTRA_WHOLE[organ] ?? [])].flatMap((fma) => [...(elements.get(fma) ?? [])]));
  const taken = new Set();
  const claim = (names) => {
    const out = [];
    for (const n of names)
      for (const f of filesOfName(n)) {
        if (!whole.has(f) || taken.has(f)) continue;
        taken.add(f);
        out.push(f);
      }
    return out;
  };
  const sideFiles = new Map(); // part index -> Map(side -> files)
  const order = [...list.keys()].sort((a, b) => (list[b][3] === "first") - (list[a][3] === "first"));
  for (const i of order) {
    const spec = list[i][2];
    const bySide = Array.isArray(spec) ? { null: spec } : spec;
    sideFiles.set(i, new Map(Object.entries(bySide).map(([side, names]) => [side === "null" ? null : side, claim(names)])));
  }
  list.forEach(([id0, name], i) => {
    const id = partId(organ, id0);
    const sides = new Map([...sideFiles.get(i)].filter(([, files]) => files.length));
    if (!sides.size) throw new Error(`${organ}: part ${name} has no mesh files of its own`);
    const st = { id, name, system: parent.system, sex: parent.sex, paired: sides.has("right") && sides.has("left"), curated: false, sides, parent: organ };
    structures.set(id, st);
    partOf.set(id, { parent: organ, order: i });
    for (const [side, files] of sides) {
      const mesh = weld(files.map(readObj));
      if (mesh.idx.length) meshes.push({ st, side, sex: st.sex === "male" ? "male" : null, layer: `parts-${organ}`, mesh });
    }
  });
  console.log(`parts of ${organ}: ${list.length} parts, ${taken.size} of ${whole.size} mesh files`);
}

// BodyParts3D is in millimetres with Z up. Turn it to Y up, facing +Z, patient's right on -X.
const find = (id, side = null) => meshes.find((m) => m.st.id === id && m.side === side)?.mesh;
const centroid = (m) => bounds([m]).centre;
const front = centroid(find("sternum"));
const back = centroid(find("thoracic"));
const right = centroid(find("femur", "right"));
const left = centroid(find("femur", "left"));
const zSign = front[1] > back[1] ? 1 : -1;
const xSign = right[0] < left[0] ? 1 : -1;
const flip = xSign * zSign < 0;
for (const { mesh } of meshes) {
  for (let i = 0; i < mesh.pos.length; i += 3) {
    const [x, y, z] = [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]];
    mesh.pos[i] = x * xSign;
    mesh.pos[i + 1] = z;
    mesh.pos[i + 2] = y * zSign;
  }
  if (flip) for (let i = 0; i < mesh.idx.length; i += 3) [mesh.idx[i + 1], mesh.idx[i + 2]] = [mesh.idx[i + 2], mesh.idx[i + 1]];
}

/* ------------------------------------------------------------ Human Reference Atlas, female */

function readGlb(path) {
  const b = readFileSync(path);
  const jsonLen = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jsonLen).toString());
  const binStart = 20 + jsonLen + 8;
  const view = (accessor) => {
    const a = json.accessors[accessor];
    const bv = json.bufferViews[a.bufferView];
    const start = binStart + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const n = a.count * { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
    const Typed = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    return Typed.from(new Typed(b.buffer.slice(b.byteOffset + start, b.byteOffset + start + n * Typed.BYTES_PER_ELEMENT)));
  };
  const out = new Map(); // node name -> {v, f}
  json.nodes.forEach((node) => {
    if (node.mesh === undefined) return;
    const v = [];
    const f = [];
    for (const prim of json.meshes[node.mesh].primitives) {
      const base = v.length / 3;
      const p = view(prim.attributes.POSITION);
      for (let i = 0; i < p.length; i++) v.push(p[i]);
      const idx = prim.indices !== undefined ? view(prim.indices) : Uint32Array.from({ length: p.length / 3 }, (_, i) => i);
      for (let i = 0; i < idx.length; i++) f.push(idx[i] + base);
    }
    out.set(node.name, { v, f });
  });
  return out;
}

const glb = Object.fromEntries(readdirSync(hra).filter((n) => n.endsWith(".glb")).map((n) => [n.replace(/^3d-vh-f-|\.glb$/g, ""), readGlb(join(hra, n))]));
const pick = (file, test) => [...glb[file]].filter(([n]) => test(n)).map(([, m]) => m);

// HRA is in metres, Y up, facing +Z, patient's right on -X: the same axes as above.
// Fit the female pelvis over the male hip bones and sacrum, and move every female organ with it.
const female = {
  hip: {
    right: pick("pelvis", (n) => /compact_bone_R$/.test(n)),
    left: pick("pelvis", (n) => /compact_bone_L$/.test(n)),
  },
  sacrum: { null: pick("pelvis", (n) => n === "VH_F_sacrum") },
  coccyx: { null: pick("pelvis", (n) => n === "VH_F_coccyx") },
  uterus: { null: [...glb.uterus.values()] },
  ovary: { right: [...glb["ovary-r"].values()], left: [...glb["ovary-l"].values()] },
  "uterine-tube": { right: [...glb["fallopian-tube-r"].values()], left: [...glb["fallopian-tube-l"].values()] },
  breast: {
    right: pick("mammary-gland-r", (n) => /_(fat|areola|nipple|areolar_tubercles)_R$/.test(n)),
    left: pick("mammary-gland-l", (n) => /_(fat|areola|nipple|areolar_tubercles)_L$/.test(n)),
  },
};
const fem = {};
for (const [id, sides] of Object.entries(female))
  for (const [side, parts] of Object.entries(sides)) {
    const m = weld(parts.map(({ v, f }) => ({ v, f })));
    if (m.idx.length) (fem[id] ??= {})[side === "null" ? null : side] = m;
  }
const malePelvis = bounds([find("hip", "right"), find("hip", "left"), find("sacrum")]);
const femPelvis = bounds([fem.hip.right, fem.hip.left, fem.sacrum[null]]);
const s = malePelvis.size[0] / femPelvis.size[0];
const fit = (m, dy = 0, dz = 0) => {
  for (let i = 0; i < m.pos.length; i += 3)
    for (let j = 0; j < 3; j++) m.pos[i + j] = (m.pos[i + j] - femPelvis.centre[j]) * s + malePelvis.centre[j] + (j === 1 ? dy : j === 2 ? dz : 0);
};
for (const [id, sides] of Object.entries(fem)) if (id !== "breast") Object.values(sides).forEach((m) => fit(m));
// The breasts sit over pectoralis major: same height, resting on its front surface.
const pec = bounds([find("pectoralis-major", "right") ?? find("ribs", "right")]);
const breastShift = {};
for (const side of ["right", "left"]) {
  const m = fem.breast[side];
  fit(m);
  const b = bounds([m]);
  breastShift[side] = [pec.centre[1] - b.centre[1], pec.hi[2] - (b.lo[2] + b.size[2] * 0.25)];
  for (let i = 0; i < m.pos.length; i += 3) {
    m.pos[i + 1] += breastShift[side][0];
    m.pos[i + 2] += breastShift[side][1];
  }
}

const FEMALE_INFO = {
  hip: null, // same structure as the male hip bone; only its meshes differ
  sacrum: null,
  coccyx: { name: "Coccyx", system: "bone" },
  uterus: { name: "Uterus", system: "organ" },
  ovary: { name: "Ovary", system: "organ" },
  "uterine-tube": { name: "Uterine tube", system: "organ" },
  breast: { name: "Breast", system: "organ" },
};
for (const [id, sides] of Object.entries(fem)) {
  let st = structures.get(id);
  if (!st) {
    const info = FEMALE_INFO[id];
    st = { id, name: info.name, system: info.system, sex: "female", paired: Object.keys(sides).some((k) => k !== "null"), curated: true, sides: new Map() };
    structures.set(id, st);
  } else if (st.sex === "both") {
    // the male meshes of a shared structure are male-only from here on
    meshes.filter((m) => m.st === st).forEach((m) => (m.sex = "male"));
  }
  for (const [side, mesh] of Object.entries(sides)) meshes.push({ st, side: side === "null" ? null : side, sex: "female", layer: "female", mesh });
}

/* ------------------------------------------------------------ organ parts (Human Reference Atlas, female) */

const FEMALE_PARTS = {
  uterus: [
    ["fundus-of-uterus", "Fundus", { null: ["fundus_of_uterus"] }],
    ["cornua-of-uterus", "Cornua", { null: ["cornua"] }],
    ["body-of-uterus", "Body", { null: ["body_of_uterus"] }],
    ["lower-uterine-segment", "Lower uterine segment", { null: ["lower_uterine_segment"] }],
    ["internal-os", "Internal os", { null: ["internal_cervical_os"] }],
    ["cervix", "Cervix", { null: ["cervix", "cervicovaginal_junction"] }],
    ["external-os", "External os", { null: ["external_cervical_os"] }],
  ],
  "uterine-tube": [
    ["fimbriae", "Fimbriae", { right: ["fibria_of_uterine_tube_R"], left: ["fibria_of_uterine_tube_L"] }],
    ["infundibulum", "Infundibulum", { right: ["uterine_tube_infundibulum_R"], left: ["uterine_tube_infundibulum_L"] }],
    ["ampulla", "Ampulla", { right: ["ampulla_of_uterine_tube_R"], left: ["ampulla_of_uterine_tube_L"] }],
    ["isthmus", "Isthmus", { right: ["isthmus_of_fallopian_tube_R"], left: ["isthmus_of_fallopian_tube_L"] }],
  ],
  breast: [
    ["nipple", "Nipple", { right: ["nipple_R"], left: ["nipple_L"] }],
    ["areola", "Areola", { right: ["areola_R", "areolar_tubercles_R"], left: ["areola_L", "areolar_tubercles_L"] }],
    ["lactiferous-ducts", "Lactiferous ducts and sinuses", { right: ["main_lactiferous_ducts_R", "main_lactiferous_sinuses_R"], left: ["main_lactiferous_ducts_L", "main_lactiferous_sinuses_L"] }],
    ["mammary-lobes", "Mammary lobes", { right: ["mammary_lobes_R"], left: ["mammary_lobes_L"] }],
    ["suspensory-ligaments", "Suspensory ligaments (of Cooper)", { right: ["suspensory_ligaments_R"], left: ["suspensory_ligaments_L"] }],
    ["breast-fat", "Fat", { right: ["fat_R"], left: ["fat_L"] }],
  ],
};
const GLB_OF = { uterus: { null: "uterus" }, "uterine-tube": { right: "fallopian-tube-r", left: "fallopian-tube-l" }, breast: { right: "mammary-gland-r", left: "mammary-gland-l" } };
for (const [organ, list] of Object.entries(FEMALE_PARTS)) {
  list.forEach(([id0, name, bySide], i) => {
    const id = partId(organ, id0);
    const st = { id, name, system: "organ", sex: "female", paired: "right" in bySide && "left" in bySide, curated: false, sides: new Map(), parent: organ };
    structures.set(id, st);
    partOf.set(id, { parent: organ, order: i });
    for (const [key, nodes] of Object.entries(bySide)) {
      const side = key === "null" ? null : key;
      const file = glb[GLB_OF[organ][key]];
      const found = nodes.map((n) => file.get(`VH_F_${n}`));
      if (found.some((m) => !m)) throw new Error(`${organ}: ${name} (${key}) is missing a node`);
      const mesh = weld(found);
      fit(mesh);
      if (organ === "breast")
        for (let j = 0; j < mesh.pos.length; j += 3) {
          mesh.pos[j + 1] += breastShift[side][0];
          mesh.pos[j + 2] += breastShift[side][1];
        }
      meshes.push({ st, side, sex: "female", layer: `parts-${organ}`, mesh });
    }
  });
  console.log(`parts of ${organ}: ${list.length} parts`);
}


/* ------------------------------------------------------------ Z-Anatomy (lymph nodes, middle ear, lacrimal apparatus) */

// Z-Anatomy (CC BY-SA 4.0) is built on BodyParts3D, then remodelled and extended. Its file is a
// Blender scene; tools export the chosen objects to JSON (metres, Z up, patient's front on -Y).
// The inner ear (cochlea, vestibule) is left out: Z-Anatomy adapted it from a non-commercial model.
if (zanatomy) {
  const z = JSON.parse(readFileSync(zanatomy, "utf8"));
  const zMesh = (name) => {
    const o = z[name];
    if (!o) return null;
    const v = [];
    for (let i = 0; i < o.pos.length; i += 3) v.push(o.pos[i], o.pos[i + 2], -o.pos[i + 1]);
    return weld([{ v, f: o.idx }]);
  };
  // Line Z-Anatomy up with this body: a straight fit per axis over matching bones, then a local
  // nudge from the three nearest bones so small parts land inside the right bone.
  const REF = [
    ["Femur.r", "femur", "right"], ["Femur.l", "femur", "left"], ["Humerus.r", "humerus", "right"], ["Humerus.l", "humerus", "left"],
    ["Hip bone.r", "hip", "right"], ["Hip bone.l", "hip", "left"], ["Frontal bone", "frontal", null], ["Occipital bone", "occipital", null],
    ["Temporal bone.r", "temporal", "right"], ["Temporal bone.l", "temporal", "left"], ["Sphenoid bone", "sphenoid", null], ["Mandible", "mandible", null],
    ["Clavicle.r", "clavicle", "right"], ["Clavicle.l", "clavicle", "left"], ["Scapula.r", "scapula", "right"], ["Scapula.l", "scapula", "left"],
    ["Tibia.r", "tibia", "right"], ["Radius.r", "radius", "right"], ["Ulna.r", "ulna", "right"], ["Sacrum", "sacrum", null],
    ["Maxilla.r", "maxilla", "right"], ["Zygomatic bone.r", "zygomatic", "right"], ["Hyoid bone", "hyoid", null], ["Patella.r", "patella", "right"], ["Fibula.r", "fibula", "right"],
  ].filter(([zn, id, side]) => z[zn] && find(id, side));
  const pairs = REF.map(([zn, id, side]) => [bounds([zMesh(zn)]), bounds([find(id, side)])]);
  const axis = [0, 1, 2].map((j) => {
    const pts = pairs.flatMap(([a, b]) => [[a.lo[j], b.lo[j]], [a.hi[j], b.hi[j]]]);
    const n = pts.length;
    const sx = pts.reduce((t, p) => t + p[0], 0), sy = pts.reduce((t, p) => t + p[1], 0);
    const sxx = pts.reduce((t, p) => t + p[0] * p[0], 0), sxy = pts.reduce((t, p) => t + p[0] * p[1], 0);
    const k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return [k, (sy - k * sx) / n];
  });
  const map = (p, j) => axis[j][0] * p + axis[j][1];
  const nudges = pairs.map(([a, b]) => ({ at: a.centre.map(map), d: b.centre.map((c, j) => c - map(a.centre[j], j)) }));
  const place = (m) => {
    const c = bounds([m]).centre.map(map);
    const near = nudges.map((n) => ({ ...n, r: Math.hypot(...n.at.map((v, j) => v - c[j])) })).sort((a, b) => a.r - b.r).slice(0, 3);
    const w = near.map((n) => 1 / Math.max(1, n.r) ** 2);
    const tw = w.reduce((t, x) => t + x, 0);
    const d = [0, 1, 2].map((j) => near.reduce((t, n, i) => t + n.d[j] * w[i], 0) / tw);
    for (let i = 0; i < m.pos.length; i += 3) for (let j = 0; j < 3; j++) m.pos[i + j] = map(m.pos[i + j], j) + d[j];
    return m;
  };
  const err = pairs.map(([a, b]) => Math.max(...a.centre.map((c, j) => Math.abs(map(c, j) - b.centre[j])))).sort((a, b) => b - a);
  console.log(`Z-Anatomy fit: ${pairs.length} bones, worst centre error before nudge ${err[0].toFixed(1)} mm`);

  const sideOf = (n) => (/\.r$/.test(n) ? "right" : /\.l$/.test(n) ? "left" : null);
  const base = (n) => n.replace(/\.(r|l)$/, "").replace(/^\((.*)\)$/, "$1");
  const slug = (n) => base(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Lymph nodes: one structure per named group, both sides.
  const SKIP = new Set(["Spleen", "Left lobe of thymus", "Right lobe of thymus", "Lymphoid organs.g"]);
  const nodeNames = Object.keys(z).filter((n) => /\bnodes?\b|tonsil/i.test(n) && !/nucleus|nerve/i.test(n) && !SKIP.has(n));
  for (const n of nodeNames) {
    const id = structures.has(slug(n)) && !structures.get(slug(n)).z ? `${slug(n)}-lymph` : slug(n);
    let st = structures.get(id);
    if (!st) {
      const nm = base(n);
      st = { id, name: nm.charAt(0).toUpperCase() + nm.slice(1), system: "lymph", sex: "both", paired: false, curated: false, sides: new Map(), z: true };
      structures.set(id, st);
    }
    const side = sideOf(n);
    if (side) st.paired = true;
    meshes.push({ st, side, sex: null, layer: "lymph", mesh: place(zMesh(n)) });
  }
  console.log(`Z-Anatomy lymph: ${nodeNames.length} meshes`);

  // Middle ear as an organ with parts; lacrimal passages as organs.
  const EAR = [
    ["tympanic-membrane", "Tympanic membrane", "Tympanic membrane"],
    ["malleus", "Malleus", "Malleus"],
    ["incus", "Incus", "Incus"],
    ["stapes", "Stapes", "Stapes"],
    ["auditory-tube", "Auditory (Eustachian) tube", "Auditory tube"],
  ];
  const ear = { id: "middle-ear", name: "Middle ear", system: "organ", sex: "both", paired: true, curated: true, sides: new Map(), z: true };
  structures.set(ear.id, ear);
  LAYERS["parts-middle-ear"] = { triangles: 12000, min: 150 };
  const whole = { right: [], left: [] };
  EAR.forEach(([id0, name, zn], i) => {
    const id = partId("middle-ear", id0);
    const st = { id, name, system: "organ", sex: "both", paired: true, curated: false, sides: new Map(), parent: "middle-ear", z: true };
    structures.set(id, st);
    partOf.set(id, { parent: "middle-ear", order: i });
    for (const side of ["right", "left"]) {
      const m = zMesh(`${zn}.${side[0]}`);
      if (!m) throw new Error(`Z-Anatomy is missing ${zn}.${side[0]}`);
      place(m);
      whole[side].push({ v: [...m.pos], f: [...m.idx] });
      meshes.push({ st, side, sex: null, layer: "parts-middle-ear", mesh: m });
    }
  });
  for (const side of ["right", "left"]) meshes.push({ st: ear, side, sex: null, layer: "organ", mesh: weld(whole[side]) });

  for (const [id, name, zn] of [
    ["lacrimal-sac", "Lacrimal sac", "Lacrimal sac"],
    ["lacrimal-canaliculus", "Lacrimal canaliculi", "Lacrimal canaliculus"],
    ["nasolacrimal-duct", "Nasolacrimal duct", "Nasolacrimal duct"],
    ["lateral-geniculate-body", "Lateral geniculate body", "Lateral geniculate body"],
    ["medial-geniculate-body", "Medial geniculate body", "Medial geniculate body"],
  ]) {
    const st = { id, name, system: id.includes("geniculate") ? "nerve" : "organ", sex: "both", paired: true, curated: false, sides: new Map(), z: true };
    structures.set(id, st);
    for (const side of ["right", "left"]) {
      const m = zMesh(`${zn}.${side[0]}`);
      if (m) meshes.push({ st, side, sex: null, layer: st.system, mesh: place(m) });
    }
  }

  // Abdominal wall layers BodyParts3D lacks: the walls of the inguinal canal.
  for (const [id, name, zn, paired] of [
    ["internal-oblique", "Internal oblique", "Internal abdominal oblique muscle", true],
    ["transversus-abdominis", "Transversus abdominis", "Transversus abdominis muscle", true],
    ["rectus-abdominis", "Rectus abdominis", "Rectus abdominis muscle", true],
    ["pyramidalis", "Pyramidalis", "Pyramidalis muscle", true],
    ["inguinal-ligament", "Inguinal ligament", "Inguinal ligament", true],
    ["transversalis-fascia", "Transversalis fascia", "Transversalis fascia", false],
  ]) {
    if (structures.has(id)) throw new Error(`${id} already exists`);
    const st = { id, name, system: "muscle", sex: "both", paired, curated: false, sides: new Map(), z: true };
    structures.set(id, st);
    for (const side of paired ? ["right", "left"] : [null]) {
      const m = zMesh(side ? `${zn}.${side[0]}` : zn);
      if (!m) throw new Error(`Z-Anatomy is missing ${zn} ${side ?? ""}`);
      meshes.push({ st, side, sex: null, layer: "muscle", mesh: place(m) });
    }
  }
}

/* ------------------------------------------------------------ extras for the simulators */

// Full-term placenta (Human Reference Atlas, CC BY 4.0): no catalog entry, the pregnancy
// simulator sizes it to the week.
if (glb["placenta-full-term"]) {
  const st = { id: "placenta", name: "Placenta", system: "organ", sex: "female", paired: false, curated: false, sides: new Map() };
  const m = weld([...glb["placenta-full-term"].values()]);
  fit(m);
  if (m.idx.length) meshes.push({ st, side: null, sex: "female", layer: "extras", mesh: m });
}

/* ------------------------------------------------------------ simplify, normalise, regions */

for (const [layer, budget] of Object.entries(LAYERS)) {
  const inLayer = meshes.filter((m) => m.layer === layer);
  const total = inLayer.reduce((t, m) => t + m.mesh.idx.length / 3, 0);
  const scale = Math.min(1, budget.triangles / total);
  for (const m of inLayer) m.mesh = simplify(m.mesh, Math.max(budget.min, Math.round((m.mesh.idx.length / 3) * scale)));
}

const whole = bounds(meshes.filter((m) => m.layer === "bone" || m.layer === "organ").map((m) => m.mesh));
const half = Math.max(...whole.size) / 2;
const norm = (p, j) => (p - whole.centre[j]) / half;
const centreOf = (m) => bounds([m]).centre.map((c, j) => norm(c, j));
const box = (id, side = null) => {
  const b = bounds([find(id, side)]);
  return { lo: b.lo.map(norm), hi: b.hi.map(norm) };
};

// Region boundaries from landmarks in this body.
const neckY = box("sternum").hi[1]; // jugular notch
const diaphragmY = box("diaphragm").lo[1] * 0.5 + box("diaphragm").hi[1] * 0.5;
const iliacCrestY = box("hip", "right").hi[1];
const hipJointY = box("hip", "right").lo[1] * 0.45 + box("hip", "right").hi[1] * 0.55;
const ribX = Math.max(Math.abs(box("ribs", "right").lo[0]), Math.abs(box("ribs", "left").hi[0]));
const pelvisX = Math.max(Math.abs(box("hip", "right").lo[0]), Math.abs(box("hip", "left").hi[0]));
const HAND = /\b(metacarpal|carpal|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|thumb|finger|pollicis|indicis|hand|palmar|wrist)\b/i;
const FOOT = /\b(metatarsal|tarsal|cuneiform|navicular|cuboid|calcaneus|talus|toe|hallucis|plantar|foot|pedis)\b/i;
/** Hand-picked entries keep the region their notes were written for. */
const CURATED_REGION = { Abdomen: "abdomen", Chest: "thorax", Cranium: "head-neck", Face: "head-neck", "Head and neck": "head-neck", Pelvis: "pelvis", "Lower limb": "lower-limb", "Upper limb": "upper-limb" };
function regionOf([x, y], system, name) {
  const ax = Math.abs(x);
  if (HAND.test(name)) return "upper-limb";
  if (FOOT.test(name)) return "lower-limb";
  // midline structures low in the trunk (bladder, uterus, rectum, coccyx) belong to the pelvis
  if (ax < pelvisX * 0.45 && y < iliacCrestY && y > box("hip", "right").lo[1] - 0.03) return "pelvis";
  if (y > neckY + 0.01 && ax < ribX * 0.75) return "head-neck";
  if (y > iliacCrestY && ax > ribX * 1.02) return "upper-limb";
  if (y <= iliacCrestY && y > hipJointY - 0.12 && ax > pelvisX * 1.12) return "upper-limb";
  if (y < hipJointY - 0.12 && ax > pelvisX * 1.2 && system !== "bone") return "upper-limb"; // the hands hang beside the thighs
  if (y < hipJointY - 0.04) return "lower-limb";
  if (y > diaphragmY) return y > neckY ? "head-neck" : "thorax";
  if (y > iliacCrestY - 0.02) return "abdomen";
  return "pelvis";
}

/* ------------------------------------------------------------ write */

mkdirSync(join(root, "public/models/body"), { recursive: true });
const manifest = { source: "BodyParts3D © DBCLS; Human Reference Atlas (HuBMAP/NIH). CC BY 4.0.", halfExtentMm: Math.round(half * 10) / 10, layers: {} };
for (const layer of Object.keys(LAYERS)) {
  const chunks = [];
  let offset = 0;
  const push = (buf) => {
    const pad = (4 - (buf.length % 4)) % 4;
    chunks.push(buf, Buffer.alloc(pad));
    const at = offset;
    offset += buf.length + pad;
    return at;
  };
  const parts = meshes
    .filter((m) => m.layer === layer)
    .map((m) => {
      const n = m.mesh.pos.length / 3;
      const pos = Buffer.alloc(n * 6);
      for (let i = 0; i < n * 3; i++) pos.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(norm(m.mesh.pos[i], i % 3) * 32767))), i * 2);
      const wide = n > 65535;
      const idx = wide ? Buffer.from(m.mesh.idx.buffer) : Buffer.from(Uint16Array.from(m.mesh.idx).buffer);
      m.key = `${m.st.id}:${m.side ?? "c"}${m.sex === "female" ? ":f" : ""}`;
      m.centre = centreOf(m.mesh).map((c) => Math.round(c * 1000) / 1000);
      return { key: m.key, vertices: n, positions: push(pos), indices: push(idx), indexCount: m.mesh.idx.length, wide, centre: m.centre };
    });
  const bin = Buffer.concat(chunks);
  writeFileSync(join(root, `public/models/body/${layer}.bin`), bin);
  manifest.layers[layer] = { bytes: bin.length, parts };
  console.log(`${layer}: ${parts.length} meshes, ${parts.reduce((t, p) => t + p.indexCount / 3, 0)} triangles, ${(bin.length / 1024).toFixed(0)} KB`);
}
writeFileSync(join(root, "public/models/body/manifest.json"), JSON.stringify(manifest) + "\n");

// Front outline of the whole body, for the small locator figure.
const outline = [];
for (const m of meshes.filter((x) => x.layer === "bone" && x.sex !== "female")) {
  const step = Math.max(1, Math.floor(m.mesh.pos.length / 3 / 40));
  for (let i = 0; i < m.mesh.pos.length / 3; i += step) outline.push(Math.round(norm(m.mesh.pos[i * 3], 0) * 1000) / 1000, Math.round(norm(m.mesh.pos[i * 3 + 1], 1) * 1000) / 1000);
}

const catalog = [...structures.values()]
  .map((st) => {
    const own = meshes.filter((m) => m.st === st && m.key);
    if (!own.length) return null;
    const main = own.find((m) => m.side !== "left" && m.sex !== "female") ?? own[0];
    return {
      id: st.id,
      name: st.name,
      system: st.system,
      region: CURATED_REGION[st.group] ?? regionOf(main.centre, st.system, st.name),
      sex: st.sex,
      paired: st.paired,
      curated: st.curated,
      meshes: own.map((m) => ({ layer: m.layer, key: m.key, side: m.side, ...(m.sex ? { sex: m.sex } : {}) })),
      centre: main.centre,
      ...(st.parent ? { parent: st.parent } : {}),
    };
  })
  .filter(Boolean)
  .sort((a, b) => b.centre[1] - a.centre[1]);
// Parts take their organ's region; each organ lists its parts in study order.
const byId = new Map(catalog.map((e) => [e.id, e]));
for (const e of catalog) if (e.parent) e.region = byId.get(e.parent).region;
for (const organ of new Set([...partOf.values()].map((p) => p.parent)))
  byId.get(organ).parts = [...partOf].filter(([id, p]) => p.parent === organ && byId.has(id)).sort((a, b) => a[1].order - b[1].order).map(([id]) => id);
writeFileSync(join(root, "lib/anatomy/catalog.json"), JSON.stringify({ outline, structures: catalog }) + "\n");
const count = (k) => Object.entries(catalog.reduce((acc, s) => ((acc[s[k]] = (acc[s[k]] ?? 0) + 1), acc), {}));
console.log(`catalog: ${catalog.length} structures`, count("system"), count("region"));
