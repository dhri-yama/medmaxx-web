// Burns: body surface area by Lund and Browder (and the rule of nines to compare), the Parkland
// fluid plan, urine output targets, referral criteria and the revised Baux score.
// DRAFT clinical content, pending review by a surgeon before launch.

export type Side = "front" | "back";
export type Depth = "superficial" | "partial-superficial" | "partial-deep" | "full";

export const DEPTHS: { id: Depth; name: string; short: string; colour: string; counts: boolean; looks: string }[] = [
  {
    id: "superficial",
    name: "Superficial (epidermal)",
    short: "Epidermal",
    colour: "#f6b8a6",
    counts: false,
    looks: "Red, dry, painful, blanches; no blisters. Like sunburn. Heals in about 7 days. Not counted in the burn area.",
  },
  {
    id: "partial-superficial",
    name: "Superficial partial thickness",
    short: "Superficial partial",
    colour: "#f0704f",
    counts: true,
    looks: "Blisters, moist pink base, very painful, blanches and refills briskly. Heals in 2–3 weeks with little scarring.",
  },
  {
    id: "partial-deep",
    name: "Deep partial thickness",
    short: "Deep partial",
    colour: "#b8324a",
    counts: true,
    looks: "Blotchy red or white, sluggish or absent capillary refill, reduced sensation. Over 3 weeks to heal; usually needs grafting.",
  },
  {
    id: "full",
    name: "Full thickness",
    short: "Full thickness",
    colour: "#efe6cc",
    counts: true,
    looks: "White, waxy, leathery or charred; painless, no blanching, thrombosed vessels. Needs excision and grafting.",
  },
];

export const depthById = (id: Depth) => DEPTHS.find((d) => d.id === id)!;

/* ---------------------------------------------------------------- regions */

/** Age columns of the Lund and Browder chart. */
export const AGE_BANDS = [0, 1, 5, 10, 15, 100] as const;
export const bandOf = (age: number) => (age < 1 ? 0 : age < 5 ? 1 : age < 10 ? 2 : age < 15 ? 3 : age < 18 ? 4 : 5);
export const BAND_NAME = ["Under 1", "1–4 years", "5–9 years", "10–14 years", "15–17 years", "Adult"];

// The chart's age-dependent letters: A = half of the head, B = half of one thigh, C = half of one leg.
const A = [9.5, 8.5, 6.5, 5.5, 4.5, 3.5];
const B = [2.75, 3.25, 4, 4.5, 4.5, 4.75];
const C = [2.5, 2.5, 2.75, 3, 3.25, 3.5];

export type Segment =
  | "head"
  | "neck"
  | "trunk"
  | "buttock-right"
  | "buttock-left"
  | "genitalia"
  | "upper-arm-right"
  | "upper-arm-left"
  | "forearm-right"
  | "forearm-left"
  | "hand-right"
  | "hand-left"
  | "thigh-right"
  | "thigh-left"
  | "leg-right"
  | "leg-left"
  | "foot-right"
  | "foot-left";

export type Region = { id: string; segment: Segment; side: Side; name: string; special?: string };

const SEGMENTS: { segment: Segment; name: string; sides: Side[]; special?: string }[] = [
  { segment: "head", name: "Head and face", sides: ["front", "back"], special: "face" },
  { segment: "neck", name: "Neck", sides: ["front", "back"] },
  { segment: "trunk", name: "Trunk", sides: ["front", "back"] },
  { segment: "upper-arm-right", name: "Right upper arm", sides: ["front", "back"] },
  { segment: "upper-arm-left", name: "Left upper arm", sides: ["front", "back"] },
  { segment: "forearm-right", name: "Right forearm", sides: ["front", "back"] },
  { segment: "forearm-left", name: "Left forearm", sides: ["front", "back"] },
  { segment: "hand-right", name: "Right hand", sides: ["front", "back"], special: "hand" },
  { segment: "hand-left", name: "Left hand", sides: ["front", "back"], special: "hand" },
  { segment: "genitalia", name: "Genitalia and perineum", sides: ["front"], special: "genitalia" },
  { segment: "buttock-right", name: "Right buttock", sides: ["back"] },
  { segment: "buttock-left", name: "Left buttock", sides: ["back"] },
  { segment: "thigh-right", name: "Right thigh", sides: ["front", "back"] },
  { segment: "thigh-left", name: "Left thigh", sides: ["front", "back"] },
  { segment: "leg-right", name: "Right leg", sides: ["front", "back"] },
  { segment: "leg-left", name: "Left leg", sides: ["front", "back"] },
  { segment: "foot-right", name: "Right foot", sides: ["front", "back"], special: "foot" },
  { segment: "foot-left", name: "Left foot", sides: ["front", "back"], special: "foot" },
];

export const REGIONS: Region[] = SEGMENTS.flatMap((s) =>
  s.sides.map((side) => ({
    id: `${s.segment}:${side}`,
    segment: s.segment,
    side,
    name: s.sides.length === 1 ? s.name : `${s.name}, ${side}`,
    special: s.special,
  })),
);
export const regionById = (id: string) => REGIONS.find((r) => r.id === id);

/** Percent of body surface for one region at an age band (Lund and Browder). */
export function percentOf(region: Region, band: number): number {
  const seg = region.segment;
  if (seg === "head") return A[band];
  if (seg === "neck") return 1;
  if (seg === "trunk") return 13;
  if (seg.startsWith("buttock")) return 2.5;
  if (seg === "genitalia") return 1;
  if (seg.startsWith("upper-arm")) return 2;
  if (seg.startsWith("forearm")) return 1.5;
  if (seg.startsWith("hand")) return 1.25;
  if (seg.startsWith("thigh")) return B[band];
  if (seg.startsWith("leg")) return C[band];
  return 1.75; // foot
}

/** The same region by the rule of nines (adults) for comparison. */
export function ninesOf(region: Region): number {
  const seg = region.segment;
  // Head and neck 9 (4.5 a side); front of trunk 18; back of trunk 18 (13 + both buttocks);
  // each upper limb 9; each lower limb 18; perineum 1.
  if (seg === "head") return 4;
  if (seg === "neck") return 0.5;
  if (seg === "trunk") return region.side === "front" ? 18 : 13;
  if (seg === "genitalia") return 1;
  if (seg.startsWith("buttock")) return 2.5;
  if (seg.startsWith("upper-arm")) return 2;
  if (seg.startsWith("forearm")) return 1.5;
  if (seg.startsWith("hand")) return 1;
  if (seg.startsWith("thigh")) return 4.5;
  if (seg.startsWith("leg")) return 3.5;
  return 1; // foot: 4.5 + 3.5 + 1 = 9 per side of the lower limb
}

export type Burns = Record<string, Depth>;

/* ---------------------------------------------------------------- the patient */

export type Patient = {
  age: number;
  weight: number;
  hoursSince: number;
  mechanism: "flame" | "scald" | "electrical" | "chemical";
  inhalation: boolean;
};

export const DEFAULT_PATIENT: Patient = { age: 30, weight: 60, hoursSince: 1, mechanism: "flame", inhalation: false };

export type Assessment = {
  tbsa: number;
  nines: number;
  byDepth: Record<Depth, number>;
  child: boolean;
  needsFluids: boolean;
  parkland: { total: number; first8: number; next16: number; rateNow: number; rateLater: number; behind: boolean; hoursLeftFirst: number };
  atls: { perKg: number; total: number; first8: number };
  maintenance: number; // mL/h for children
  urine: { low: number; high: number; perKg: string };
  baux: number;
  refer: string[];
  circumferential: string[];
};

const roundTo = (v: number, step: number) => Math.round(v / step) * step;

/** Holliday–Segar maintenance (mL/h): 4 for the first 10 kg, 2 for the next 10, 1 after. */
export const maintenanceRate = (kg: number) => (kg <= 10 ? 4 * kg : kg <= 20 ? 40 + 2 * (kg - 10) : 60 + (kg - 20));

export function assess(burns: Burns, p: Patient): Assessment {
  const band = bandOf(p.age);
  const child = p.age < 15 || p.weight < 30;
  const byDepth: Record<Depth, number> = { superficial: 0, "partial-superficial": 0, "partial-deep": 0, full: 0 };
  let tbsa = 0;
  let nines = 0;
  for (const [id, depth] of Object.entries(burns)) {
    const r = regionById(id);
    if (!r) continue;
    const pct = percentOf(r, band);
    byDepth[depth] += pct;
    if (depthById(depth).counts) {
      tbsa += pct;
      nines += ninesOf(r);
    }
  }
  tbsa = Math.min(100, tbsa);

  const needsFluids = child ? tbsa > 10 : tbsa > 15;
  // Parkland: 4 mL × kg × %TBSA of Ringer's lactate in 24 h from the time of the burn;
  // half in the first 8 hours, half in the next 16.
  const total = 4 * p.weight * tbsa;
  const first8 = total / 2;
  const next16 = total / 2;
  const hoursLeftFirst = Math.max(0, 8 - p.hoursSince);
  const behind = p.hoursSince > 0;
  const rateNow = hoursLeftFirst > 0 ? first8 / hoursLeftFirst : next16 / Math.max(1, 24 - p.hoursSince);
  const rateLater = next16 / 16;
  // ATLS (10th edition): 2 mL in adults, 3 mL in children, 4 mL for electrical injury.
  const perKg = p.mechanism === "electrical" ? 4 : child ? 3 : 2;
  const atlsTotal = perKg * p.weight * tbsa;

  const urine =
    p.mechanism === "electrical"
      ? { low: 1 * p.weight, high: 1.5 * p.weight, perKg: "1–1.5 mL/kg/h until the urine clears (myoglobin)" }
      : child && p.weight < 30
        ? { low: 1 * p.weight, high: 1 * p.weight, perKg: "1 mL/kg/h" }
        : { low: 0.5 * p.weight, high: 1 * p.weight, perKg: "0.5–1 mL/kg/h" };

  const deepOrFull = (d?: Depth) => d === "partial-deep" || d === "full";
  const circumferential: string[] = [];
  const limbs: [Segment, string][] = [
    ["upper-arm-right", "right upper arm"],
    ["upper-arm-left", "left upper arm"],
    ["forearm-right", "right forearm"],
    ["forearm-left", "left forearm"],
    ["thigh-right", "right thigh"],
    ["thigh-left", "left thigh"],
    ["leg-right", "right leg"],
    ["leg-left", "left leg"],
    ["neck", "neck"],
    ["trunk", "chest and trunk"],
  ];
  for (const [seg, name] of limbs) if (deepOrFull(burns[`${seg}:front`]) && deepOrFull(burns[`${seg}:back`])) circumferential.push(name);

  const refer: string[] = [];
  const partial = byDepth["partial-superficial"] + byDepth["partial-deep"];
  if (child ? tbsa > 10 : tbsa > 15) refer.push(`${tbsa.toFixed(1)}% of the body burnt (over ${child ? 10 : 15}% in a ${child ? "child" : "adult"})`);
  else if (partial > 10) refer.push("Partial thickness burns over 10%");
  if (byDepth.full > 0) refer.push("Any full thickness burn");
  const specials = new Set(
    Object.entries(burns)
      .filter(([, d]) => depthById(d).counts)
      .map(([id]) => regionById(id)?.special)
      .filter(Boolean) as string[],
  );
  const named: Record<string, string> = { face: "the face", hand: "the hands", foot: "the feet", genitalia: "the genitalia or perineum" };
  const sites = [...specials].map((s) => named[s]);
  if (sites.length) refer.push(`Burns of ${sites.join(", ")}`);
  if (circumferential.length) refer.push(`Circumferential deep burn: ${circumferential.join(", ")}`);
  if (p.mechanism === "electrical") refer.push("Electrical burn");
  if (p.mechanism === "chemical") refer.push("Chemical burn");
  if (p.inhalation) refer.push("Inhalation injury");
  if (p.age < 5 || p.age > 60) if (tbsa > 0) refer.push(p.age < 5 ? "Very young child" : "Older adult");

  // Revised Baux: age + %TBSA, + 17 for inhalation injury.
  const baux = Math.round(p.age + tbsa + (p.inhalation ? 17 : 0));

  return {
    tbsa,
    nines,
    byDepth,
    child,
    needsFluids,
    parkland: {
      total: roundTo(total, 10),
      first8: roundTo(first8, 10),
      next16: roundTo(next16, 10),
      rateNow: roundTo(rateNow, 5),
      rateLater: roundTo(rateLater, 5),
      behind,
      hoursLeftFirst,
    },
    atls: { perKg, total: roundTo(atlsTotal, 10), first8: roundTo(atlsTotal / 2, 10) },
    maintenance: roundTo(maintenanceRate(p.weight), 1),
    urine: { low: Math.round(urine.low), high: Math.round(urine.high), perKg: urine.perKg },
    baux,
    refer,
    circumferential,
  };
}

/** Ready-made cases for practice. */
export const CASES: { id: string; name: string; blurb: string; patient: Patient; burns: Burns }[] = [
  {
    id: "kitchen",
    name: "Kerosene stove flame burn",
    blurb: "Woman, 28 years, 50 kg: chest, abdomen and both arms in front.",
    patient: { age: 28, weight: 50, hoursSince: 2, mechanism: "flame", inhalation: false },
    burns: {
      "trunk:front": "partial-deep",
      "upper-arm-right:front": "partial-superficial",
      "upper-arm-left:front": "partial-superficial",
      "forearm-right:front": "partial-deep",
      "forearm-left:front": "partial-deep",
      "neck:front": "partial-superficial",
    },
  },
  {
    id: "scald",
    name: "Scald in a toddler",
    blurb: "Boy, 2 years, 12 kg: hot milk over the face, chest and right arm.",
    patient: { age: 2, weight: 12, hoursSince: 1, mechanism: "scald", inhalation: false },
    burns: {
      "head:front": "partial-superficial",
      "trunk:front": "partial-superficial",
      "upper-arm-right:front": "partial-superficial",
      "forearm-right:front": "superficial",
    },
  },
  {
    id: "house-fire",
    name: "House fire, trapped indoors",
    blurb: "Man, 45 years, 70 kg: singed nasal hair, hoarse voice, circumferential leg burns.",
    patient: { age: 45, weight: 70, hoursSince: 3, mechanism: "flame", inhalation: true },
    burns: {
      "head:front": "partial-deep",
      "trunk:back": "full",
      "thigh-right:front": "full",
      "thigh-right:back": "full",
      "leg-right:front": "full",
      "leg-right:back": "full",
      "hand-right:back": "partial-deep",
    },
  },
  {
    id: "electric",
    name: "High-voltage electrical injury",
    blurb: "Lineman, 35 years, 65 kg: entry at the right hand, exit at the left foot.",
    patient: { age: 35, weight: 65, hoursSince: 1, mechanism: "electrical", inhalation: false },
    burns: {
      "hand-right:front": "full",
      "forearm-right:front": "partial-deep",
      "forearm-right:back": "partial-deep",
      "foot-left:back": "full",
    },
  },
];
