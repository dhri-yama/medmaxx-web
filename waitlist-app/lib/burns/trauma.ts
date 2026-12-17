// Trauma: Glasgow Coma Scale (with GCS-P), haemorrhagic shock class from blood loss (ATLS 10th
// edition), where the blood goes ("on the floor and four more") and the primary survey.
// DRAFT clinical content, pending review by a surgeon before launch.

export type GcsPart = "eye" | "verbal" | "motor";

export const GCS: Record<GcsPart, { name: string; options: { score: number; text: string }[] }> = {
  eye: {
    name: "Eye opening",
    options: [
      { score: 4, text: "Spontaneous" },
      { score: 3, text: "To sound" },
      { score: 2, text: "To pressure" },
      { score: 1, text: "None" },
    ],
  },
  verbal: {
    name: "Verbal response",
    options: [
      { score: 5, text: "Oriented" },
      { score: 4, text: "Confused" },
      { score: 3, text: "Words" },
      { score: 2, text: "Sounds" },
      { score: 1, text: "None" },
    ],
  },
  motor: {
    name: "Motor response",
    options: [
      { score: 6, text: "Obeys commands" },
      { score: 5, text: "Localising" },
      { score: 4, text: "Normal flexion (withdraws)" },
      { score: 3, text: "Abnormal flexion (decorticate)" },
      { score: 2, text: "Extension (decerebrate)" },
      { score: 1, text: "None" },
    ],
  },
};

export type Gcs = { eye: number; verbal: number; motor: number; intubated: boolean; pupilsUnreactive: 0 | 1 | 2 };

export function readGcs(g: Gcs) {
  const total = g.eye + (g.intubated ? 1 : g.verbal) + g.motor;
  const written = g.intubated ? `E${g.eye} V T M${g.motor}` : `E${g.eye} V${g.verbal} M${g.motor}`;
  const severity = total >= 13 ? "Mild head injury (13–15)" : total >= 9 ? "Moderate head injury (9–12)" : "Severe head injury (8 or less)";
  const gcsP = total - g.pupilsUnreactive;
  const actions: string[] = [];
  if (total <= 8) actions.push("GCS 8 or less: secure the airway (definitive airway, rapid sequence intubation).");
  if (total < 15) actions.push("CT head (CT is indicated for GCS below 13 at any time, or below 15 two hours after injury).");
  if (g.pupilsUnreactive > 0) actions.push("Unreactive pupil: think of a mass lesion; urgent neurosurgical opinion.");
  if (g.motor <= 3) actions.push("Abnormal flexion or extension: posturing from a severe brain injury.");
  return { total: g.intubated ? `${total}T` : String(total), score: total, written, severity, gcsP, actions };
}

/* ---------------------------------------------------------------- shock */

export type ShockClass = 1 | 2 | 3 | 4;

/** ATLS 10th edition table, for a 70 kg adult. */
export const SHOCK: { cls: ShockClass; loss: string; hr: string; sbp: string; pp: string; rr: string; urine: string; gcs: string; bd: string; blood: string }[] = [
  { cls: 1, loss: "Under 15%", hr: "Normal", sbp: "Normal", pp: "Normal", rr: "Normal", urine: "Normal", gcs: "Normal", bd: "0 to −2", blood: "Monitor" },
  { cls: 2, loss: "15–30%", hr: "Normal or raised", sbp: "Normal", pp: "Narrowed", rr: "Normal", urine: "Normal", gcs: "Normal", bd: "−2 to −6", blood: "Possible" },
  { cls: 3, loss: "31–40%", hr: "Raised", sbp: "Normal or low", pp: "Narrowed", rr: "Normal or raised", urine: "Low", gcs: "Low", bd: "−6 to −10", blood: "Yes" },
  { cls: 4, loss: "Over 40%", hr: "Raised, high", sbp: "Low", pp: "Narrowed", rr: "Raised", urine: "Very low", gcs: "Low", bd: "−10 or less", blood: "Massive transfusion" },
];

export const bloodVolume = (kg: number) => 70 * kg; // mL, adult

export function shockClass(lossMl: number, kg: number): ShockClass {
  const f = lossMl / bloodVolume(kg);
  return f < 0.15 ? 1 : f <= 0.3 ? 2 : f <= 0.4 ? 3 : 4;
}

/* ---------------------------------------------------------------- injuries */

export type Space = "chest" | "abdomen" | "pelvis" | "long bone" | "floor" | "none";

export type Injury = {
  id: string;
  name: string;
  /** Where to draw the marker: cm in body coordinates (x patient's left, y up, z front). */
  at: [number, number, number];
  space: Space;
  /** Typical blood loss in mL (adult). */
  loss: number;
  /** ABCDE step where it is found and treated. */
  step: "A" | "B" | "C" | "D" | "E";
  /** Kind of shock it causes, if not haemorrhagic. */
  shock?: "obstructive" | "neurogenic";
  finding: string;
  action: string;
};

export const INJURIES: Injury[] = [
  {
    id: "airway",
    name: "Facial fractures, blood in the airway",
    at: [0, 70, 9],
    space: "none",
    loss: 0,
    step: "A",
    finding: "Gurgling, stridor, agitation; a mid-face (Le Fort) fracture can block the airway.",
    action: "Suction, chin lift or jaw thrust with the cervical spine held; definitive airway if it cannot be kept open; surgical cricothyroidotomy if intubation fails.",
  },
  {
    id: "tension",
    name: "Tension pneumothorax (right)",
    at: [-9, 46, 9],
    space: "none",
    loss: 0,
    step: "B",
    shock: "obstructive",
    finding: "Distress, tracheal deviation away, absent breath sounds, hyper-resonance, distended neck veins, hypotension.",
    action: "Clinical diagnosis: do not wait for an X-ray. Needle decompression at the 4th or 5th intercostal space, mid-axillary line (ATLS 10th: 5th space just anterior to the mid-axillary line in adults), then a chest drain.",
  },
  {
    id: "flail",
    name: "Flail chest (left)",
    at: [10, 42, 7],
    space: "chest",
    loss: 400,
    step: "B",
    finding: "Two or more ribs broken in two or more places: a segment moves paradoxically. The underlying lung contusion causes the hypoxia.",
    action: "Oxygen, adequate analgesia (epidural or nerve blocks), careful fluids; ventilate if hypoxic.",
  },
  {
    id: "haemothorax",
    name: "Massive haemothorax (left)",
    at: [12, 36, 2],
    space: "chest",
    loss: 1500,
    step: "B",
    finding: "1500 mL or more of blood in the chest: dull to percussion, absent breath sounds, shock; neck veins flat.",
    action: "Chest drain (28–32 Fr, 5th space, mid-axillary line) with blood replacement; thoracotomy if 1500 mL drains at once or over 200 mL/h for 2–4 hours.",
  },
  {
    id: "tamponade",
    name: "Cardiac tamponade",
    at: [2, 40, 9],
    space: "none",
    loss: 0,
    step: "C",
    shock: "obstructive",
    finding: "Beck's triad: hypotension, distended neck veins, muffled heart sounds; pulsus paradoxus. FAST shows fluid in the pericardium.",
    action: "Pericardiocentesis as a bridge; thoracotomy or sternotomy for definitive repair.",
  },
  {
    id: "spleen",
    name: "Splenic rupture",
    at: [11, 26, 2],
    space: "abdomen",
    loss: 1500,
    step: "C",
    finding: "Left upper quadrant pain, Kehr's sign (left shoulder tip pain), left lower rib fractures; free fluid on FAST.",
    action: "Unstable with free fluid on FAST: laparotomy. Stable: CT, then non-operative care or angioembolisation.",
  },
  {
    id: "liver",
    name: "Liver laceration",
    at: [-10, 28, 5],
    space: "abdomen",
    loss: 1500,
    step: "C",
    finding: "Right upper quadrant pain, right lower rib fractures; free fluid in Morison's pouch on FAST.",
    action: "As for the spleen. At laparotomy: packing, Pringle manoeuvre, damage control.",
  },
  {
    id: "pelvis",
    name: "Pelvic fracture (open book)",
    at: [0, 4, 6],
    space: "pelvis",
    loss: 2000,
    step: "C",
    finding: "Leg length difference or rotation, perineal bruising, blood at the meatus. Bleeding is mostly from the venous plexus.",
    action: "Pelvic binder at the level of the greater trochanters (do not spring the pelvis). Then angioembolisation or preperitoneal packing; no urethral catheter if blood at the meatus.",
  },
  {
    id: "femur",
    name: "Femoral shaft fracture (right)",
    at: [-9, -18, 2],
    space: "long bone",
    loss: 1500,
    step: "C",
    finding: "Swollen, short, deformed thigh; 1–1.5 L of blood can be lost into the thigh. Check the distal pulses.",
    action: "Traction splint (Thomas splint) to cut blood loss and pain; fixation once stable.",
  },
  {
    id: "tibia",
    name: "Open tibial fracture (left)",
    at: [8, -58, 4],
    space: "long bone",
    loss: 750,
    step: "E",
    finding: "Wound over the fracture; up to about 750 mL lost. Watch for compartment syndrome: pain on passive stretch.",
    action: "Splint, cover the wound, IV antibiotics within 1 hour, tetanus prophylaxis; debridement and stabilisation.",
  },
  {
    id: "humerus",
    name: "Humeral fracture (left)",
    at: [19, 40, 0],
    space: "long bone",
    loss: 750,
    step: "E",
    finding: "Up to about 750 mL; shaft fractures can injure the radial nerve (wrist drop).",
    action: "Splint or sling, check the radial nerve, fixation later.",
  },
  {
    id: "scalp",
    name: "Scalp laceration, bleeding freely",
    at: [0, 82, -3],
    space: "floor",
    loss: 500,
    step: "C",
    finding: "Scalp wounds bleed briskly and can cause shock on their own, especially in children.",
    action: "Direct pressure, then a quick closure with staples or a running suture.",
  },
  {
    id: "spinal",
    name: "Cervical spinal cord injury",
    at: [0, 62, -5],
    space: "none",
    loss: 0,
    step: "D",
    shock: "neurogenic",
    finding: "Hypotension with a slow pulse and warm, flushed limbs; diaphragmatic breathing; loss of sensation and power below the level.",
    action: "Spinal motion restriction; cautious fluids, then vasopressors (and atropine for bradycardia); look for other bleeding first.",
  },
];

export const injuryById = (id: string) => INJURIES.find((i) => i.id === id);

export const SURVEY: { step: Injury["step"]; name: string; check: string; ask: string }[] = [
  { step: "A", name: "Airway with restriction of cervical spine motion", check: "Can the patient talk? Look for obstruction, foreign bodies, facial or neck injuries.", ask: "Is the airway open and will it stay open?" },
  { step: "B", name: "Breathing and ventilation", check: "Expose the chest: rate, symmetry, trachea, breath sounds, percussion; oxygen saturation.", ask: "Tension pneumothorax, open pneumothorax, massive haemothorax, flail chest?" },
  { step: "C", name: "Circulation with haemorrhage control", check: "Pulse, skin, capillary refill, BP; stop external bleeding; two large-bore cannulas; FAST.", ask: "Where is the blood: floor, chest, abdomen, pelvis, long bones?" },
  { step: "D", name: "Disability (neurological status)", check: "GCS, pupils, lateralising signs, blood glucose.", ask: "Is there a brain or spinal cord injury?" },
  { step: "E", name: "Exposure and environment", check: "Undress fully, log roll, look at the back; then keep warm to prevent hypothermia.", ask: "Any injury hidden on the back, perineum or limbs?" },
];

export function readCase(ids: string[], kg: number) {
  const injuries = ids.map(injuryById).filter(Boolean) as Injury[];
  const loss = injuries.reduce((s, i) => s + i.loss, 0);
  const cls = shockClass(loss, kg);
  const kinds = new Set(injuries.map((i) => i.shock).filter(Boolean));
  const fraction = loss / bloodVolume(kg);
  const plan =
    cls === 1
      ? "Little or no change in vital signs. Crystalloid 1 L (adults) and watch the response."
      : cls === 2
        ? "Start with 1 L warmed crystalloid; blood may be needed. Find and stop the bleeding."
        : cls === 3
          ? "Give blood early (packed cells with plasma and platelets); limit crystalloid. Stop the bleeding: surgery or angioembolisation."
          : "Life-threatening: massive transfusion protocol (1:1:1), tranexamic acid within 3 hours, immediate control of bleeding.";
  return { injuries, loss, cls, kinds, fraction, plan };
}
