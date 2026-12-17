// Peripheral nerve injuries for the nerve injury simulator: the classic lesions of the upper
// and lower limb, with the nerve routes drawn on the right limb of the 3D body (in cm, the
// body's own coordinates: +x is the patient's left, +y up, +z forward), the muscles each lesion
// paralyses (mesh keys of the muscle layer), the skin it numbs, the deformity it produces and
// the bedside tests. DRAFT content: every entry needs a doctor's or teacher's sign-off.

export type Limb = "arm" | "leg";
export type P3 = readonly [number, number, number];

/** Nerves as polylines (cm). Branches start on a point of their parent. */
export const NERVES: Record<string, { name: string; points: P3[] }> = {
  upperTrunk: { name: "Upper trunk (C5–C6)", points: [[-3.5, 63, -4], [-7, 58.5, -2.5], [-11, 54, -1], [-15, 49, -1.5]] },
  lowerTrunk: { name: "Lower trunk (C8–T1)", points: [[-3.5, 57.5, -4], [-7, 55.5, -2.5], [-11, 52.5, -1.2], [-15, 48, -2]] },
  longThoracic: { name: "Long thoracic nerve", points: [[-4, 61, -5], [-8, 56.5, -5.5], [-12, 51, -5], [-14, 45, -3.5], [-14.6, 38, -1.5], [-14.3, 31, 0]] },
  suprascapular: { name: "Suprascapular nerve", points: [[-7, 58.5, -2.5], [-10.5, 55.5, -5], [-12.5, 52.5, -8], [-13.5, 48, -9.5]] },
  axillary: { name: "Axillary nerve", points: [[-15, 49, -1.5], [-17, 47.5, -4.5], [-19.5, 47.5, -6.8], [-22.5, 48, -4.5], [-23.8, 47, -1.5]] },
  radial: { name: "Radial nerve", points: [[-15, 48, -2], [-16, 44, -5], [-18.5, 38, -7.2], [-22.5, 33, -5.8], [-24.2, 27.5, -1.8], [-24.5, 24.5, -1]] },
  superficialRadial: { name: "Superficial radial nerve", points: [[-24.5, 24.5, -1], [-26.5, 15, 0], [-27.8, 6, -0.6], [-28.5, 2, -1.6], [-29, -1.5, -1.2]] },
  pin: { name: "Posterior interosseous nerve", points: [[-24.5, 24.5, -1], [-24.2, 21, -3.6], [-23.6, 14, -5.4], [-23.4, 6, -4.6]] },
  musculocutaneous: { name: "Musculocutaneous nerve", points: [[-15, 48, -1], [-16.5, 43, 0.4], [-19, 36, 1.4], [-21, 29.5, 1.2], [-23.5, 25, 1], [-26, 17, 1.4], [-27.5, 8, 1.4]] },
  median: { name: "Median nerve", points: [[-15, 47.5, -1.2], [-15.8, 42, 0.4], [-16.6, 34, 1], [-18.6, 27.5, 1.4], [-20.6, 24.5, 1.5], [-22.5, 18, 1.1], [-23.6, 10, 1.1], [-24.6, 4, 2.3], [-25.4, 1, 2.6]] },
  medianThenar: { name: "Recurrent (thenar) branch of median", points: [[-25.4, 1, 2.6], [-26.8, 0.4, 3.4], [-28.4, -0.4, 3.8]] },
  medianDigital: { name: "Palmar digital branches of median", points: [[-25.4, 1, 2.6], [-26.3, -4, 3.6], [-26.8, -8.5, 5.4]] },
  ulnar: { name: "Ulnar nerve", points: [[-15, 47.5, -2.2], [-15.4, 40, -2.8], [-14.9, 31, -4.6], [-14.6, 26.5, -5.2], [-17.5, 22, -2.6], [-20, 14, -0.2], [-21.6, 6, 1.4], [-23, 2.2, 2.4], [-23.2, -1, 2.6]] },
  ulnarDorsal: { name: "Dorsal branch of ulnar", points: [[-21.6, 6, 1.4], [-21.8, 2, -0.8], [-23, -2, -0.4]] },
  ulnarHand: { name: "Superficial branch of ulnar", points: [[-23.2, -1, 2.6], [-23.8, -6, 3.6], [-24.2, -9, 5]] },
  ulnarDeep: { name: "Deep branch of ulnar", points: [[-23.2, -1, 2.6], [-25.5, -2.6, 2.1], [-28.4, -1.6, 2.2]] },
  femoral: { name: "Femoral nerve", points: [[-5, 14, -3.2], [-7, 8, -1], [-8.5, 2.5, 2.6], [-9.2, -5, 3], [-8.8, -14, 3]] },
  saphenous: { name: "Saphenous nerve", points: [[-8.8, -14, 3], [-6.6, -25, 1], [-4.6, -38, -1.8], [-3.6, -50, -1.8], [-3.2, -70, -1], [-3.6, -80, 0.2], [-4.2, -84, 3]] },
  sciatic: { name: "Sciatic nerve", points: [[-3, 6, -8], [-8, 4, -9], [-11, 0, -8], [-10, -12, -6.6], [-9, -30, -6.6], [-8, -38, -6]] },
  tibial: { name: "Tibial nerve", points: [[-8, -38, -6], [-7.5, -44, -7], [-7, -55, -7], [-5.6, -70, -6], [-4.2, -79, -5], [-5.6, -84, -2], [-7.2, -85, 3], [-9, -85, 7]] },
  commonPeroneal: { name: "Common peroneal (fibular) nerve", points: [[-8, -38, -6], [-10.5, -42, -6.6], [-12.4, -45.5, -5], [-11.6, -47, -2.6]] },
  deepPeroneal: { name: "Deep peroneal nerve", points: [[-11.6, -47, -2.6], [-9.6, -55, -0.6], [-8.6, -70, 0], [-7.6, -80, 1.6], [-9.4, -83.4, 7], [-10.4, -84.4, 10]] },
  superficialPeroneal: { name: "Superficial peroneal nerve", points: [[-11.6, -47, -2.6], [-12.6, -58, -3], [-12.2, -72, -1.6], [-10.6, -80, 1.6], [-9, -82.4, 6]] },
  superiorGluteal: { name: "Superior gluteal nerve", points: [[-8, 4, -9], [-10, 8, -9.6], [-12.2, 9.5, -8]] },
};

export type Zone =
  | "none"
  | "c5c6"
  | "c8t1"
  | "axillary"
  | "musculocutaneous"
  | "radialGroove"
  | "radialAxilla"
  | "medianElbow"
  | "medianWrist"
  | "ulnarElbow"
  | "ulnarWrist"
  | "commonPeroneal"
  | "deepPeroneal"
  | "tibial"
  | "femoral"
  | "sciatic";

/** Joint angles in degrees for the deformity (see the rig for the joints). */
export type Pose = Partial<Record<Joint, number>>;
export type Joint =
  | "shoulderRot"
  | "elbow"
  | "pronation"
  | "wrist"
  | "wristDev"
  | "scapula"
  | "thumb"
  | "mcp2" | "pip2" | "dip2"
  | "mcp3" | "pip3" | "dip3"
  | "mcp4" | "pip4" | "dip4"
  | "mcp5" | "pip5" | "dip5"
  | "knee"
  | "ankle"
  | "inversion";

export type Lesion = {
  id: string;
  name: string;
  group: "Brachial plexus" | "Shoulder and arm" | "Forearm and hand" | "Hip and thigh" | "Leg and foot";
  limb: Limb;
  /** The injured nerve and how far along it (a point index, may be fractional). */
  at: { nerve: string; index: number };
  /** Nerves lost entirely below the lesion, and those only partly affected. */
  cut: string[];
  partial?: string[];
  site: string;
  causes: string[];
  paralysed: string[];
  weak?: string[];
  lost: string[];
  zone: Zone;
  sensory: string;
  deformity: { name: string; detail: string; pose?: Pose; when?: string };
  tests: { name: string; detail: string }[];
  clue: string;
  vignette: string;
};

const HAND_THENAR = ["abductor-pollicis-brevis", "flexor-pollicis-brevis", "opponens-pollicis"];
const HAND_HYPOTHENAR = ["abductor-digiti-minimi-of-hand", "flexor-digiti-minimi-brevis-of-hand", "opponens-digiti-minimi-of-hand"];
const RADIAL_FOREARM = [
  "extensor-digitorum",
  "extensor-digiti-minimi",
  "extensor-carpi-ulnaris",
  "abductor-pollicis-longus",
  "extensor-pollicis-longus",
  "extensor-pollicis-brevis",
  "extensor-indicis",
];
const ANTERIOR_LEG = ["tibialis-anterior", "extensor-hallucis-longus", "extensor-digitorum-longus", "fibularis-tertius", "extensor-hallucis-brevis"];
const LATERAL_LEG = ["fibularis-longus", "fibularis-brevis"];
const POSTERIOR_LEG = ["gastrocnemius", "soleus", "plantaris", "popliteus", "tibialis-posterior", "flexor-digitorum-longus", "flexor-hallucis-longus"];
const SOLE = [
  "abductor-hallucis",
  "flexor-digitorum-brevis",
  "flexor-hallucis-brevis",
  "adductor-hallucis",
  "abductor-digiti-minimi-of-foot",
  "flexor-digiti-minimi-brevis-of-foot",
  "flexor-accessorius",
  "first-lumbrical-of-foot",
  "second-lumbrical-of-foot",
  "third-lumbrical-of-foot",
  "fourth-lumbrical-of-foot",
  "first-plantar-interosseous-of-foot",
  "second-plantar-interosseous-of-foot",
  "third-plantar-interosseous-of-foot",
];
const CLAW_ALL: Pose = { mcp2: -20, pip2: 75, dip2: 45, mcp3: -20, pip3: 75, dip3: 45, mcp4: -25, pip4: 80, dip4: 50, mcp5: -25, pip5: 80, dip5: 50 };

export const LESIONS: Lesion[] = [
  /* ---------------- brachial plexus ---------------- */
  {
    id: "erb",
    name: "Erb's palsy",
    group: "Brachial plexus",
    limb: "arm",
    at: { nerve: "upperTrunk", index: 1.2 },
    cut: ["suprascapular", "axillary", "musculocutaneous"],
    partial: ["radial", "median"],
    site: "Upper trunk (C5–C6) at Erb's point, where six nerves meet 2–3 cm above the clavicle.",
    causes: ["Shoulder dystocia: traction on the head away from the shoulder at birth", "A fall on the shoulder that forces the head and shoulder apart (motorcycle injuries)"],
    paralysed: ["deltoid", "supraspinatus", "infraspinatus-muscle", "teres-minor", "biceps-brachii", "brachialis", "coracobrachialis", "brachioradialis", "supinator"],
    lost: ["Abduction of the shoulder (deltoid, supraspinatus)", "Lateral rotation of the shoulder (infraspinatus, teres minor)", "Flexion of the elbow (biceps, brachialis, brachioradialis)", "Supination (biceps, supinator)"],
    zone: "c5c6",
    sensory: "Lateral side of the arm and forearm (C5–C6 dermatomes), down to the thumb.",
    deformity: {
      name: "Waiter's tip (porter's tip)",
      detail: "Arm adducted and medially rotated, elbow extended, forearm pronated, wrist flexed: the unopposed pull of the adductors, medial rotators and pronators.",
      pose: { shoulderRot: 70, pronation: 80, wrist: 45, mcp2: 15, pip2: 20, mcp3: 15, pip3: 20, mcp4: 15, pip4: 20, mcp5: 15, pip5: 20 },
    },
    tests: [
      { name: "Moro reflex", detail: "Asymmetric in the newborn: the affected arm does not abduct." },
      { name: "Biceps jerk", detail: "Absent (C5–C6)." },
    ],
    clue: "Erb's point: C5 and C6 roots join to form the upper trunk, with the suprascapular nerve and the nerve to subclavius leaving it. Most birth palsies recover.",
    vignette: "A newborn delivered after shoulder dystocia lies with the right arm by the side, rotated inwards, elbow straight and the palm facing backwards. The Moro reflex is absent on that side.",
  },
  {
    id: "klumpke",
    name: "Klumpke's palsy",
    group: "Brachial plexus",
    limb: "arm",
    at: { nerve: "lowerTrunk", index: 1.2 },
    cut: ["ulnar", "ulnarDorsal", "ulnarHand", "ulnarDeep"],
    partial: ["median", "medianThenar", "medianDigital"],
    site: "Lower trunk (C8–T1), stretched as it rises over the first rib.",
    causes: ["Breech delivery with the arm pulled above the head", "Grabbing a branch while falling from a height", "Cervical rib or Pancoast tumour (gradual onset)"],
    paralysed: [...HAND_THENAR, ...HAND_HYPOTHENAR, "adductor-pollicis", "flexor-digitorum-profundus", "flexor-carpi-ulnaris"],
    weak: ["flexor-digitorum-superficialis", "flexor-pollicis-longus"],
    lost: ["All the small muscles of the hand (T1): fine movements, grip and pinch", "Flexion of the fingers (C8)"],
    zone: "c8t1",
    sensory: "Medial side of the forearm and hand, and the little and ring fingers (C8–T1).",
    deformity: {
      name: "Complete claw hand",
      detail: "All four fingers clawed: the metacarpophalangeal joints are hyperextended and the interphalangeal joints flexed, because the lumbricals and interossei are lost.",
      pose: CLAW_ALL,
    },
    tests: [
      { name: "Horner's syndrome", detail: "Ptosis, miosis and anhidrosis on the same side if T1 is torn close to the cord (sympathetic outflow)." },
      { name: "Card test", detail: "Cannot hold a card between the fingers (palmar interossei)." },
    ],
    clue: "Klumpke's palsy with a Horner's syndrome means a root avulsion of T1: a poor outlook.",
    vignette: "A man who grabbed a tree branch while falling cannot use the small muscles of his right hand. All the fingers are clawed, the inner forearm is numb and his right pupil is small with a drooping lid.",
  },
  {
    id: "long-thoracic",
    name: "Long thoracic nerve",
    group: "Brachial plexus",
    limb: "arm",
    at: { nerve: "longThoracic", index: 2.4 },
    cut: [],
    site: "Long thoracic nerve (C5–C7), exposed on the outer surface of serratus anterior along the side of the chest.",
    causes: ["Mastectomy with axillary clearance", "Carrying heavy loads on the shoulder (rucksack palsy)", "Stab wounds to the side of the chest"],
    paralysed: ["serratus-anterior"],
    lost: ["Protraction of the scapula (punching)", "Upward rotation of the scapula: overhead abduction beyond 90°"],
    zone: "none",
    sensory: "None: the nerve is purely motor.",
    deformity: {
      name: "Winging of the scapula",
      detail: "The medial border of the scapula lifts off the chest wall, most clearly when pushing against a wall.",
      pose: { scapula: 28 },
      when: "Pushing against a wall",
    },
    tests: [{ name: "Wall push test", detail: "Pushing against a wall with both hands makes the medial border stand out." }],
    clue: "Winged scapula from serratus anterior: the arm cannot be raised above the head. A nerve to watch in axillary surgery.",
    vignette: "After a mastectomy with axillary clearance, a woman cannot comb her hair. When she pushes against the wall, the inner edge of her right shoulder blade sticks out.",
  },
  /* ---------------- shoulder and arm ---------------- */
  {
    id: "axillary",
    name: "Axillary nerve",
    group: "Shoulder and arm",
    limb: "arm",
    at: { nerve: "axillary", index: 2 },
    cut: [],
    site: "Axillary nerve (C5–C6) as it winds round the surgical neck of the humerus through the quadrangular space.",
    causes: ["Fracture of the surgical neck of the humerus", "Anterior dislocation of the shoulder", "Badly fitted crutches"],
    paralysed: ["deltoid", "teres-minor"],
    lost: ["Abduction of the arm from 15° to 90° (deltoid)", "Some lateral rotation (teres minor)"],
    zone: "axillary",
    sensory: "Over the lower half of the deltoid: the 'regimental badge' area (upper lateral cutaneous nerve of the arm).",
    deformity: { name: "Flattened shoulder", detail: "The deltoid wastes and the rounded contour of the shoulder flattens; the greater tuberosity can be felt." },
    tests: [{ name: "Regimental badge sign", detail: "Loss of sensation over the lower deltoid." }],
    clue: "Supraspinatus starts abduction (0–15°), deltoid takes it to 90°, trapezius and serratus anterior beyond. Axillary nerve: surgical neck; radial nerve: shaft.",
    vignette: "An elderly woman falls on her outstretched arm and fractures the surgical neck of her humerus. She cannot lift the arm sideways, and a patch over the lower shoulder is numb.",
  },
  {
    id: "musculocutaneous",
    name: "Musculocutaneous nerve",
    group: "Shoulder and arm",
    limb: "arm",
    at: { nerve: "musculocutaneous", index: 1.5 },
    cut: [],
    site: "Musculocutaneous nerve (C5–C7) as it pierces coracobrachialis.",
    causes: ["Penetrating wounds of the axilla (rare)", "Strenuous exercise, from compression in coracobrachialis"],
    paralysed: ["coracobrachialis", "biceps-brachii", "brachialis"],
    lost: ["Flexion of the elbow, much weakened (brachioradialis, radial nerve, still helps)", "Supination, weakened (supinator still works)"],
    zone: "musculocutaneous",
    sensory: "Lateral side of the forearm (lateral cutaneous nerve of the forearm).",
    deformity: { name: "No fixed deformity", detail: "Weak elbow flexion and supination, with an absent biceps jerk." },
    tests: [{ name: "Biceps jerk", detail: "Absent." }],
    clue: "Elbow flexion is not lost completely: brachioradialis (radial nerve) and pronator teres (median) still flex the elbow.",
    vignette: "A weightlifter notices weakness bending the elbow and turning the palm up, with numbness on the outer forearm. The biceps jerk is absent.",
  },
  {
    id: "radial-groove",
    name: "Radial nerve in the spiral groove",
    group: "Shoulder and arm",
    limb: "arm",
    at: { nerve: "radial", index: 2.2 },
    cut: ["superficialRadial", "pin"],
    site: "Radial nerve (C5–T1) in the spiral (radial) groove on the back of the humerus shaft.",
    causes: ["Fracture of the shaft of the humerus", "Saturday night palsy: arm hung over a chair while drunk", "Prolonged tourniquet"],
    paralysed: ["brachioradialis", "extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis", "supinator", "anconeus", ...RADIAL_FOREARM],
    weak: ["triceps-brachii"],
    lost: ["Extension of the wrist", "Extension of the fingers at the metacarpophalangeal joints", "Extension and abduction of the thumb", "Supination, weakened; triceps is mostly spared (its branches leave above the groove)"],
    zone: "radialGroove",
    sensory: "A small patch on the back of the hand over the first web space (superficial radial nerve).",
    deformity: { name: "Wrist drop", detail: "The wrist and fingers hang flexed; grip is weak because the wrist cannot be held extended.", pose: { elbow: 90, pronation: 170, wrist: 70, mcp2: 40, mcp3: 40, mcp4: 40, mcp5: 40, pip2: 15, pip3: 15, pip4: 15, pip5: 15, thumb: 15 } },
    tests: [
      { name: "Wrist extension", detail: "Cannot lift the wrist against gravity." },
      { name: "Grip", detail: "Weak; improves when the examiner holds the wrist extended." },
    ],
    clue: "Spiral groove: wrist drop with triceps spared. Axilla (crutch palsy): wrist drop plus loss of elbow extension.",
    vignette: "A man wakes after a night of drinking with his arm hung over the back of a chair. His wrist hangs down and he cannot straighten it; elbow extension is normal; the back of the thumb web is numb.",
  },
  {
    id: "radial-axilla",
    name: "Radial nerve in the axilla",
    group: "Shoulder and arm",
    limb: "arm",
    at: { nerve: "radial", index: 0.5 },
    cut: ["superficialRadial", "pin"],
    site: "Radial nerve high in the axilla, before its branches to triceps.",
    causes: ["Crutch palsy: weight on badly fitted crutches", "Dislocation of the shoulder", "Proximal humerus fractures"],
    paralysed: ["triceps-brachii", "anconeus", "brachioradialis", "extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis", "supinator", ...RADIAL_FOREARM],
    lost: ["Extension of the elbow (triceps)", "Extension of the wrist, fingers and thumb", "Supination, weakened"],
    zone: "radialAxilla",
    sensory: "Back of the arm and forearm, and the back of the hand over the first web space.",
    deformity: { name: "Wrist drop with loss of elbow extension", detail: "As in the spiral groove lesion, plus the triceps jerk is lost.", pose: { elbow: 90, pronation: 170, wrist: 70, mcp2: 40, mcp3: 40, mcp4: 40, mcp5: 40, pip2: 15, pip3: 15, pip4: 15, pip5: 15, thumb: 15 } },
    tests: [{ name: "Triceps jerk", detail: "Absent (C7)." }],
    clue: "The higher the radial lesion, the more is lost: axilla (triceps too) > spiral groove > posterior interosseous (no wrist drop, no sensory loss).",
    vignette: "A man using crutches that press into his armpit cannot straighten his elbow or lift his wrist. The back of his arm and forearm is numb.",
  },
  /* ---------------- forearm and hand ---------------- */
  {
    id: "pin",
    name: "Posterior interosseous nerve",
    group: "Forearm and hand",
    limb: "arm",
    at: { nerve: "pin", index: 1 },
    cut: [],
    site: "Deep branch of the radial nerve as it passes through supinator (arcade of Frohse).",
    causes: ["Fracture or dislocation of the head of the radius (Monteggia)", "Compression in supinator", "Ganglion or lipoma"],
    paralysed: RADIAL_FOREARM,
    lost: ["Extension of the fingers at the metacarpophalangeal joints (finger drop)", "Extension and abduction of the thumb", "Wrist extension is kept, but drifts towards the radial side (ECRL spared, ECU lost)"],
    zone: "none",
    sensory: "None: the posterior interosseous nerve is motor to the skin.",
    deformity: { name: "Finger drop without wrist drop", detail: "The wrist extends with radial deviation, but the fingers and thumb cannot be straightened at the knuckles.", pose: { elbow: 90, pronation: 170, wrist: -15, wristDev: 12, mcp2: 65, mcp3: 65, mcp4: 65, mcp5: 65, pip2: 15, pip3: 15, pip4: 15, pip5: 15, thumb: 20 } },
    tests: [{ name: "Finger extension", detail: "Cannot straighten the fingers at the knuckles; the wrist itself extends." }],
    clue: "Posterior interosseous: finger drop, no wrist drop, no sensory loss.",
    vignette: "After a Monteggia fracture, a child can lift the wrist, which drifts to the thumb side, but cannot straighten the fingers at the knuckles. Sensation is normal.",
  },
  {
    id: "median-elbow",
    name: "Median nerve at the elbow",
    group: "Forearm and hand",
    limb: "arm",
    at: { nerve: "median", index: 3.2 },
    cut: ["medianThenar", "medianDigital"],
    site: "Median nerve (C6–T1) at or above the elbow, before its branches to the forearm flexors.",
    causes: ["Supracondylar fracture of the humerus in children", "Dislocation of the elbow", "Pronator teres syndrome"],
    paralysed: ["pronator-teres", "flexor-carpi-radialis", "palmaris-longus", "flexor-digitorum-superficialis", "flexor-pollicis-longus", "pronator-quadratus", ...HAND_THENAR],
    weak: ["flexor-digitorum-profundus"],
    lost: [
      "Pronation of the forearm",
      "Flexion of the index and middle fingers (FDS, lateral half of FDP)",
      "Flexion of the thumb tip (FPL)",
      "Opposition and abduction of the thumb (thenar muscles)",
      "Wrist flexion is weak and drifts to the ulnar side (FCU spared)",
    ],
    zone: "medianElbow",
    sensory: "Palmar side of the lateral three and a half fingers and the lateral palm, and the backs of their fingertips.",
    deformity: {
      name: "Hand of benediction (pointing index) and ape thumb",
      detail: "On trying to make a fist, the ring and little fingers flex (ulnar half of FDP) but the index stays straight and the middle finger partly so. The thenar eminence wastes and the thumb lies in line with the fingers.",
      pose: { mcp4: 70, pip4: 90, dip4: 60, mcp5: 75, pip5: 95, dip5: 60, mcp3: 25, pip3: 30, dip3: 10, thumb: -30 },
      when: "Trying to make a fist",
    },
    tests: [
      { name: "Ochsner's clasp test", detail: "Clasping the hands, the index finger of the affected side stays straight." },
      { name: "Pen test", detail: "Cannot touch a pen held above the palm with the thumb (abductor pollicis brevis)." },
    ],
    clue: "Ulnar claw is seen at rest; the median 'hand of benediction' appears when trying to make a fist.",
    vignette: "A child with a supracondylar fracture cannot bend the index finger when making a fist; the ring and little fingers curl normally. The thumb cannot be brought across the palm, and the lateral palm and fingers are numb.",
  },
  {
    id: "median-wrist",
    name: "Median nerve at the wrist (carpal tunnel)",
    group: "Forearm and hand",
    limb: "arm",
    at: { nerve: "median", index: 7 },
    cut: ["medianThenar", "medianDigital"],
    site: "Median nerve in the carpal tunnel under the flexor retinaculum, or cut by a wrist laceration.",
    causes: ["Carpal tunnel syndrome: pregnancy, hypothyroidism, rheumatoid arthritis, diabetes, acromegaly, amyloidosis", "Slash wounds at the front of the wrist"],
    paralysed: HAND_THENAR,
    lost: ["Opposition and abduction of the thumb", "Lateral two lumbricals (index and middle)"],
    zone: "medianWrist",
    sensory: "Lateral three and a half fingers only. The palm is spared: its palmar cutaneous branch passes over the retinaculum.",
    deformity: { name: "Ape thumb", detail: "Wasting of the thenar eminence; the thumb lies flat, in line with the fingers, and cannot be opposed.", pose: { thumb: -30 } },
    tests: [
      { name: "Phalen's test", detail: "Holding the wrists fully flexed for a minute brings on tingling." },
      { name: "Tinel's sign", detail: "Tapping over the carpal tunnel sends tingling into the fingers." },
      { name: "Nerve conduction", detail: "Slowed conduction across the wrist confirms it." },
    ],
    clue: "Carpal tunnel spares the palm (palmar cutaneous branch). Symptoms are worse at night and eased by shaking the hand.",
    vignette: "A pregnant woman wakes at night with tingling in her thumb, index and middle fingers, eased by shaking her hand. Tapping the front of her wrist reproduces it; the skin of the palm feels normal.",
  },
  {
    id: "ulnar-elbow",
    name: "Ulnar nerve at the elbow",
    group: "Forearm and hand",
    limb: "arm",
    at: { nerve: "ulnar", index: 3.2 },
    cut: ["ulnarDorsal", "ulnarHand", "ulnarDeep"],
    site: "Ulnar nerve (C8–T1) behind the medial epicondyle or in the cubital tunnel.",
    causes: ["Fracture of the medial epicondyle", "Cubitus valgus years after a lateral condyle fracture (tardy ulnar palsy)", "Leaning on the elbow; cubital tunnel syndrome", "Leprosy (the nerve is thickened)"],
    paralysed: ["flexor-carpi-ulnaris", ...HAND_HYPOTHENAR, "adductor-pollicis"],
    weak: ["flexor-digitorum-profundus"],
    lost: ["Abduction and adduction of the fingers (interossei)", "Adduction of the thumb", "Flexion of the ring and little fingertips (medial half of FDP)", "Wrist flexion drifts to the radial side (FCU lost)"],
    zone: "ulnarElbow",
    sensory: "Medial side of the hand and the little and medial half of the ring finger, front and back.",
    deformity: {
      name: "Ulnar claw (mild)",
      detail: "Ring and little fingers clawed: knuckles hyperextended, interphalangeal joints flexed. Milder than at the wrist because the medial half of FDP is also lost (ulnar paradox).",
      pose: { mcp4: -15, pip4: 45, dip4: 15, mcp5: -20, pip5: 50, dip5: 20 },
    },
    tests: [
      { name: "Froment's sign", detail: "Gripping paper between thumb and index, the thumb tip flexes (FPL, median nerve) to make up for the lost adductor pollicis." },
      { name: "Card test", detail: "Cannot hold a card between the fingers (palmar interossei)." },
      { name: "Egawa's test", detail: "Cannot move the extended middle finger from side to side (dorsal interossei)." },
    ],
    clue: "Ulnar paradox: the higher the lesion, the milder the claw, because FDP is lost and cannot flex the fingertips.",
    vignette: "A man with an old elbow fracture now has a valgus elbow and a weak, wasted hand. The ring and little fingers are slightly clawed, the inner hand is numb front and back, and he flexes his thumb tip to grip a sheet of paper.",
  },
  {
    id: "ulnar-wrist",
    name: "Ulnar nerve at the wrist (Guyon's canal)",
    group: "Forearm and hand",
    limb: "arm",
    at: { nerve: "ulnar", index: 7 },
    cut: ["ulnarHand", "ulnarDeep"],
    site: "Ulnar nerve in Guyon's canal beside the pisiform, or cut at the front of the wrist.",
    causes: ["Slash wounds at the wrist", "Cyclists leaning on handlebars", "Fracture of the hook of the hamate", "Ganglion"],
    paralysed: [...HAND_HYPOTHENAR, "adductor-pollicis"],
    lost: ["Abduction and adduction of the fingers", "Adduction of the thumb", "Flexion of the ring and little knuckles with extension of their fingers (medial lumbricals)"],
    zone: "ulnarWrist",
    sensory: "Palmar side of the little and medial half of the ring finger. The back of the hand is spared: the dorsal branch leaves 5 cm above the wrist.",
    deformity: {
      name: "Ulnar claw hand",
      detail: "Ring and little fingers clawed, more marked than at the elbow because FDP still flexes the fingertips (ulnar paradox).",
      pose: { mcp4: -30, pip4: 80, dip4: 50, mcp5: -35, pip5: 85, dip5: 55 },
    },
    tests: [
      { name: "Froment's sign", detail: "Positive." },
      { name: "Card test", detail: "Positive." },
    ],
    clue: "A lesion at the wrist clawing more than one at the elbow is the ulnar paradox. A spared back of the hand places it at the wrist.",
    vignette: "A cyclist has numbness of the palmar side of the little finger and a clawed ring and little finger. The back of the hand feels normal.",
  },
  /* ---------------- hip and thigh ---------------- */
  {
    id: "superior-gluteal",
    name: "Superior gluteal nerve",
    group: "Hip and thigh",
    limb: "leg",
    at: { nerve: "superiorGluteal", index: 1 },
    cut: [],
    site: "Superior gluteal nerve (L4–S1) leaving the pelvis above piriformis.",
    causes: ["Badly placed intramuscular injection into the buttock", "Hip surgery (lateral approach)", "Posterior hip dislocation"],
    paralysed: ["gluteus-medius", "gluteus-minimus", "tensor-fasciae-latae"],
    lost: ["Abduction of the hip", "Holding the pelvis level when standing on that leg"],
    zone: "none",
    sensory: "None.",
    deformity: { name: "Trendelenburg sign and gait", detail: "Standing on the affected leg, the pelvis drops on the opposite side. Walking, the trunk lurches over the affected leg (waddling if both sides)." },
    tests: [{ name: "Trendelenburg test", detail: "Stand on the affected leg: the opposite side of the pelvis sags instead of rising." }],
    clue: "Trendelenburg is positive on the side of the weak abductors (the side being stood on), while the pelvis drops on the other side.",
    vignette: "After an injection into the upper outer buttock, a patient's pelvis drops on the left whenever she stands on her right leg.",
  },
  {
    id: "femoral",
    name: "Femoral nerve",
    group: "Hip and thigh",
    limb: "leg",
    at: { nerve: "femoral", index: 2.2 },
    cut: ["saphenous"],
    site: "Femoral nerve (L2–L4) in the femoral triangle, just below the inguinal ligament.",
    causes: ["Penetrating wounds of the groin", "Pelvic surgery and retractors", "Haematoma in iliacus (haemophilia, anticoagulants)"],
    paralysed: ["rectus-femoris", "vastus-lateralis", "vastus-medialis", "vastus-intermedius", "sartorius", "pectineus"],
    lost: ["Extension of the knee (quadriceps)", "Flexion of the hip, weakened (iliopsoas is supplied above the lesion)"],
    zone: "femoral",
    sensory: "Front of the thigh, and the medial side of the leg and foot (saphenous nerve).",
    deformity: { name: "Knee gives way", detail: "Cannot climb stairs or stand from a chair; the knee buckles unless locked straight with the hand." },
    tests: [{ name: "Knee jerk", detail: "Absent (L3–L4)." }],
    clue: "Femoral nerve: lost knee jerk and numb medial leg (saphenous). The femoral nerve lies lateral to the artery in the triangle (NAVY: nerve, artery, vein, Y-fronts).",
    vignette: "After a pelvic operation, a woman cannot straighten her knee or climb stairs. The knee jerk is gone and the front of the thigh and inner leg are numb.",
  },
  {
    id: "sciatic",
    name: "Sciatic nerve",
    group: "Hip and thigh",
    limb: "leg",
    at: { nerve: "sciatic", index: 2 },
    cut: ["tibial", "commonPeroneal", "deepPeroneal", "superficialPeroneal"],
    site: "Sciatic nerve (L4–S3) in the buttock, below piriformis.",
    causes: ["Posterior dislocation of the hip", "Intramuscular injection in the wrong quadrant of the buttock", "Hip replacement surgery"],
    paralysed: ["biceps-femoris", "semitendinosus", "semimembranosus", ...ANTERIOR_LEG, ...LATERAL_LEG, ...POSTERIOR_LEG, ...SOLE],
    weak: ["adductor-magnus"],
    lost: ["Flexion of the knee (hamstrings): weak, sartorius and gracilis still help", "All movements of the ankle and foot"],
    zone: "sciatic",
    sensory: "Everything below the knee except the medial side of the leg and foot (saphenous, from the femoral nerve).",
    deformity: { name: "Foot drop and flail foot", detail: "The foot hangs from the ankle and the patient walks with a high-stepping gait.", pose: { ankle: 35, inversion: 8 } },
    tests: [{ name: "Ankle jerk", detail: "Absent (S1)." }],
    clue: "Give gluteal injections in the upper outer quadrant to keep clear of the sciatic nerve.",
    vignette: "After a posterior dislocation of the hip in a car crash, a man cannot move his ankle or toes; the foot hangs, and everything below the knee is numb except the inner side.",
  },
  /* ---------------- leg and foot ---------------- */
  {
    id: "common-peroneal",
    name: "Common peroneal nerve",
    group: "Leg and foot",
    limb: "leg",
    at: { nerve: "commonPeroneal", index: 2 },
    cut: ["deepPeroneal", "superficialPeroneal"],
    site: "Common peroneal (fibular) nerve (L4–S2) as it winds round the neck of the fibula, just under the skin.",
    causes: ["Fracture of the neck of the fibula", "Tight plaster casts and leg crossing", "Lithotomy position, prolonged squatting"],
    paralysed: [...ANTERIOR_LEG, ...LATERAL_LEG],
    lost: ["Dorsiflexion of the ankle and extension of the toes", "Eversion of the foot"],
    zone: "commonPeroneal",
    sensory: "Lateral side of the leg and the dorsum of the foot.",
    deformity: { name: "Foot drop (equinovarus)", detail: "The foot hangs plantarflexed and inverted. High-stepping gait so the toes clear the ground; the foot slaps down.", pose: { ankle: 35, inversion: 15 } },
    tests: [{ name: "Heel walking", detail: "Cannot walk on the heels." }],
    clue: "The commonest nerve injury of the lower limb. Foot drop with eversion lost: common peroneal; with eversion kept: deep peroneal.",
    vignette: "A man with a fracture of the fibular neck walks with a high step and a slapping foot. He cannot lift or evert his foot, and the outer leg and top of the foot are numb.",
  },
  {
    id: "deep-peroneal",
    name: "Deep peroneal nerve",
    group: "Leg and foot",
    limb: "leg",
    at: { nerve: "deepPeroneal", index: 1 },
    cut: [],
    site: "Deep peroneal nerve in the anterior compartment of the leg.",
    causes: ["Anterior compartment syndrome", "Tight boots or straps over the front of the ankle (anterior tarsal tunnel)"],
    paralysed: ANTERIOR_LEG,
    lost: ["Dorsiflexion of the ankle and extension of the toes. Eversion is kept (peronei, superficial peroneal nerve)."],
    zone: "deepPeroneal",
    sensory: "Only the first web space, between the big and second toes on the top of the foot.",
    deformity: { name: "Foot drop without inversion", detail: "The foot hangs plantarflexed; the peronei keep it everted.", pose: { ankle: 30, inversion: -4 } },
    tests: [{ name: "First web space", detail: "Loss of sensation between the big and second toes." }],
    clue: "Numbness limited to the first web space points to the deep peroneal nerve.",
    vignette: "A footballer with a swollen, tense front of the shin cannot lift his foot or toes, though he can turn the sole outwards. Only the skin between his first two toes is numb.",
  },
  {
    id: "tibial",
    name: "Tibial nerve",
    group: "Leg and foot",
    limb: "leg",
    at: { nerve: "tibial", index: 1 },
    cut: [],
    site: "Tibial nerve (L4–S3) in the popliteal fossa.",
    causes: ["Posterior dislocation of the knee", "Deep popliteal wounds", "Tarsal tunnel syndrome behind the medial malleolus (sole only)"],
    paralysed: [...POSTERIOR_LEG, ...SOLE],
    lost: ["Plantarflexion of the ankle: cannot stand on tiptoe", "Inversion, weakened (tibialis posterior)", "Flexion of the toes"],
    zone: "tibial",
    sensory: "Sole of the foot.",
    deformity: { name: "Calcaneovalgus", detail: "The foot is held dorsiflexed and everted by the unopposed anterior and lateral muscles; the toes claw.", pose: { ankle: -20, inversion: -10 } },
    tests: [
      { name: "Tiptoe test", detail: "Cannot stand on tiptoe on that side." },
      { name: "Ankle jerk", detail: "Absent (S1)." },
    ],
    clue: "Tibial nerve: cannot stand on tiptoe; common peroneal: cannot stand on the heels.",
    vignette: "After a posterior dislocation of the knee, a man cannot stand on tiptoe on that side. His foot sits pulled up and out, and the sole is numb.",
  },
];

export const lesionById = (id: string) => LESIONS.find((l) => l.id === id) ?? LESIONS[0];

/** A readable name for a muscle mesh key. */
export function muscleName(key: string): string {
  const s = key.replace(/-muscle$/, "").replace(/-of-(hand|foot)$/, " ($1)").replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
