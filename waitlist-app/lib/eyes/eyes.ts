// Eye movements and the visual pathway: the cranial nerve palsies and gaze lesions that move
// the 3D eyes, and the classic lesions of the visual pathway with their field defects and pupil
// reflexes. Angles in degrees. DRAFT content: every entry needs a doctor's or teacher's sign-off.

/* ---------------- eye movements ---------------- */

export type Muscle = "lr" | "mr" | "sr" | "ir" | "so" | "io";
export const MUSCLE_NAME: Record<Muscle, string> = {
  lr: "Lateral rectus",
  mr: "Medial rectus",
  sr: "Superior rectus",
  ir: "Inferior rectus",
  so: "Superior oblique",
  io: "Inferior oblique",
};
export const MUSCLE_KEY: Record<Muscle, string> = {
  lr: "lateral-rectus",
  mr: "medial-rectus",
  sr: "superior-rectus",
  ir: "inferior-rectus",
  so: "superior-oblique",
  io: "inferior-oblique",
};

/** How one (the right) eye is affected: muscle strengths 0–1, resting deviation, lid and pupil. */
export type EyeEffect = {
  strength: Partial<Record<Muscle, number>>;
  /** Resting turn: + abducted (out), − adducted; + up, − down. */
  biasH: number;
  biasV: number;
  /** Extorsion (+) or intorsion (−) of the image, for the double-vision view. */
  torsion: number;
  /** Upper lid cover of the cornea, 0 open to 1 shut. */
  ptosis: number;
  pupil: "normal" | "dilated" | "small";
};

export type Gaze = { yaw: number; pitch: number };

export type MoveLesion = {
  id: string;
  name: string;
  short: string;
  nerve: string;
  effect: EyeEffect;
  /** Internuclear ophthalmoplegia: the other eye jerks when it abducts. */
  ino?: boolean;
  findings: string[];
  causes: string[];
  tests: { name: string; detail: string }[];
  clue: string;
  vignette: string;
};

const NORMAL: EyeEffect = { strength: {}, biasH: 0, biasV: 0, torsion: 0, ptosis: 0.12, pupil: "normal" };

export const MOVES: MoveLesion[] = [
  {
    id: "normal",
    name: "Normal eye movements",
    short: "Normal",
    nerve: "Oculomotor (III), trochlear (IV) and abducens (VI)",
    effect: NORMAL,
    findings: [
      "Both eyes move together (conjugate gaze); the same image falls on matching points of each retina, so there is one image.",
      "LR6 SO4, the rest 3: lateral rectus is supplied by the abducens, superior oblique by the trochlear, the other four and levator palpebrae by the oculomotor.",
      "To test a vertical muscle alone, first turn the eye to where it works best: the recti elevate and depress in abduction, the obliques in adduction (the H test).",
    ],
    causes: [],
    tests: [
      { name: "H test", detail: "Follow a target in the shape of an H: right and left, then up and down at each side." },
      { name: "Cover test", detail: "Cover one eye; if the other moves to take up fixation, it was deviated (a manifest squint)." },
    ],
    clue: "Superior oblique: the eye looks down and in (reading, stairs). Inferior oblique: up and in.",
    vignette: "",
  },
  {
    id: "cn3",
    name: "Right oculomotor (III) palsy",
    short: "III palsy",
    nerve: "Oculomotor nerve (III)",
    effect: { strength: { mr: 0, sr: 0, ir: 0, io: 0 }, biasH: 22, biasV: -14, torsion: -4, ptosis: 0.95, pupil: "dilated" },
    findings: [
      "Eye 'down and out' at rest: lateral rectus (VI) and superior oblique (IV) act unopposed.",
      "Complete ptosis (levator palpebrae); the lid must be lifted to see the eye.",
      "Fixed, dilated pupil (parasympathetic fibres to sphincter pupillae lost) and no accommodation.",
      "Cannot adduct, elevate or depress the eye; crossed, oblique double vision when the lid is lifted.",
    ],
    causes: [
      "Aneurysm of the posterior communicating artery: painful, pupil involved early. An emergency.",
      "Uncal herniation from a supratentorial mass or bleed: the dilated pupil comes first.",
      "Cavernous sinus lesions (with IV, V1, V2 and VI).",
    ],
    tests: [{ name: "Pupil check", detail: "A dilated pupil with a III palsy means compression until proved otherwise: image the brain arteries." }],
    clue: "The pupillary fibres run on the outside of the nerve: compression (aneurysm) dilates the pupil; ischaemia (diabetes) damages the core and spares it.",
    vignette: "A 45-year-old woman has the worst headache of her life. Her right eyelid has drooped shut; when lifted, the eye looks down and out and the pupil is large and does not react.",
  },
  {
    id: "cn3-spare",
    name: "Pupil-sparing oculomotor palsy",
    short: "III, pupil spared",
    nerve: "Oculomotor nerve (III), ischaemic",
    effect: { strength: { mr: 0, sr: 0, ir: 0, io: 0 }, biasH: 22, biasV: -14, torsion: -4, ptosis: 0.9, pupil: "normal" },
    findings: ["Down and out eye with ptosis, as in a complete III palsy.", "The pupil is normal in size and reacts to light."],
    causes: ["Diabetes mellitus and hypertension: infarction of the core of the nerve (microvascular)", "Usually recovers in 3 months"],
    tests: [{ name: "Blood sugar", detail: "Check glucose and blood pressure; image if the pupil later becomes involved or there is no recovery." }],
    clue: "Pupil-sparing III palsy in a diabetic is ischaemic and recovers; pupil-involving III palsy is compressive.",
    vignette: "A 62-year-old diabetic wakes with a drooping right eyelid and double vision. The eye is down and out, but the pupil is normal and reacts briskly.",
  },
  {
    id: "cn4",
    name: "Right trochlear (IV) palsy",
    short: "IV palsy",
    nerve: "Trochlear nerve (IV)",
    effect: { strength: { so: 0 }, biasH: 0, biasV: 6, torsion: 8, ptosis: 0.12, pupil: "normal" },
    findings: [
      "The affected eye sits higher (hypertropia), most in adduction and on looking down.",
      "Vertical, tilted double vision, worst going down stairs or reading.",
      "Head tilted away from the affected side (to the left) to cancel the extorsion.",
    ],
    causes: ["Head injury (the long, thin nerve; commonest cause)", "Congenital (old photos show the head tilt)", "Microvascular (diabetes)"],
    tests: [{ name: "Bielschowsky head tilt", detail: "Tilting the head towards the affected side makes the eye ride up (Parks–Bielschowsky three-step test)." }],
    clue: "The trochlear is the only nerve to leave the back of the brainstem and to cross; it has the longest course inside the skull.",
    vignette: "After a head injury, a man sees two images one above the other, worst going downstairs. He tilts his head to the left; his right eye sits higher on looking to the left.",
  },
  {
    id: "cn6",
    name: "Right abducens (VI) palsy",
    short: "VI palsy",
    nerve: "Abducens nerve (VI)",
    effect: { strength: { lr: 0 }, biasH: -15, biasV: 0, torsion: 0, ptosis: 0.12, pupil: "normal" },
    findings: [
      "Eye turned in at rest (convergent squint, esotropia).",
      "Cannot abduct the eye beyond the midline.",
      "Horizontal, uncrossed double vision, worse looking to the right and in the distance.",
    ],
    causes: ["Raised intracranial pressure: a false localising sign (long course over the petrous apex)", "Diabetes and hypertension", "Gradenigo's syndrome (petrous apicitis with otitis media)", "Cavernous sinus thrombosis or aneurysm"],
    tests: [{ name: "Fundoscopy", detail: "Look for papilloedema when a VI palsy may be from raised pressure." }],
    clue: "VI palsy can be a false localising sign of raised intracranial pressure. Gradenigo: VI palsy, ear discharge and pain behind the eye.",
    vignette: "A young woman with headaches worse lying down sees double when looking at the television across the room, worse looking to the right. Her right eye turns in and cannot move outwards; both optic discs are swollen.",
  },
  {
    id: "ino",
    name: "Right internuclear ophthalmoplegia",
    short: "INO",
    nerve: "Right medial longitudinal fasciculus (MLF)",
    effect: { strength: { mr: 0 }, biasH: 0, biasV: 0, torsion: 0, ptosis: 0.12, pupil: "normal" },
    ino: true,
    findings: [
      "On looking left, the right eye fails to adduct; the left eye abducts with nystagmus.",
      "Convergence is preserved: the medial rectus and its nerve are intact.",
      "Eyes straight at rest.",
    ],
    causes: ["Multiple sclerosis: young patient, often both sides", "Brainstem stroke: older patient, one side"],
    tests: [{ name: "Convergence", detail: "The eye that will not adduct on side gaze adducts normally on looking at a near object." }],
    clue: "The INO is named for the side of the MLF lesion, which is the side of the eye that fails to adduct.",
    vignette: "A 28-year-old woman with earlier optic neuritis cannot turn her right eye inwards when looking to the left, while the left eye flickers as it moves out. Both eyes converge normally.",
  },
  {
    id: "horner",
    name: "Right Horner's syndrome",
    short: "Horner's",
    nerve: "Sympathetic chain to the eye",
    effect: { strength: {}, biasH: 0, biasV: 0, torsion: 0, ptosis: 0.32, pupil: "small" },
    findings: [
      "Partial ptosis (Müller's muscle) with the lower lid slightly raised: apparent enophthalmos.",
      "Small pupil (miosis), with dilatation lag in dim light.",
      "Loss of sweating on the same side of the face (if the lesion is before the carotid bifurcation).",
      "Eye movements are normal.",
    ],
    causes: ["Pancoast tumour at the lung apex", "Carotid artery dissection (painful)", "Lateral medullary syndrome", "Cervical rib, neck surgery, cluster headache"],
    tests: [{ name: "Cocaine or apraclonidine drops", detail: "Confirm the diagnosis: the Horner pupil fails to dilate with cocaine; apraclonidine reverses the anisocoria." }],
    clue: "Ptosis with a small pupil: Horner's. Ptosis with a large pupil: III palsy.",
    vignette: "A smoker with pain in the right shoulder and arm has a slightly drooping right eyelid and a small right pupil. Eye movements are full.",
  },
];

export const moveById = (id: string) => MOVES.find((m) => m.id === id) ?? MOVES[0];

/**
 * Where an eye points when asked to look at `gaze` (yaw + to the patient's left, pitch + up).
 * The right eye carries the lesion; the left eye is normal.
 */
export function solveEye(effect: EyeEffect, eye: "right" | "left", gaze: Gaze): Gaze {
  const s = (m: Muscle) => effect.strength[m] ?? 1;
  const toAbd = eye === "right" ? -1 : 1;
  const wantAbd = gaze.yaw * toAbd;
  const maxAbd = Math.max(45 * s("lr"), effect.biasH);
  const maxAdd = Math.max(45 * s("mr"), -effect.biasH);
  const abd = Math.min(maxAbd, Math.max(-maxAdd, wantAbd + effect.biasH));
  // Vertical: the recti elevate and depress best in abduction, the obliques in adduction.
  const wAbd = Math.min(1, Math.max(0, (abd + 45) / 90));
  const up = 40 * (wAbd * s("sr") + (1 - wAbd) * s("io"));
  const down = 40 * (wAbd * s("ir") + (1 - wAbd) * s("so"));
  // A weak superior oblique leaves the eye riding up, most in adduction.
  const bias = effect.biasV * (effect.strength.so === 0 ? 0.6 + 0.8 * (1 - wAbd) : 1);
  const pitch = Math.min(Math.max(up, bias), Math.max(-Math.max(down, -bias), gaze.pitch + bias));
  return { yaw: abd * toAbd, pitch };
}

/** Which muscle pair moves each eye into a gaze (the yoke muscles), for highlighting. */
export function workingMuscles(eye: "right" | "left", gaze: Gaze): Muscle[] {
  const abd = gaze.yaw * (eye === "right" ? -1 : 1);
  const out: Muscle[] = [];
  if (abd > 8) out.push("lr");
  if (abd < -8) out.push("mr");
  if (gaze.pitch > 8) out.push(abd >= 0 ? "sr" : "io");
  if (gaze.pitch < -8) out.push(abd >= 0 ? "ir" : "so");
  return out;
}

/* ---------------- visual pathway ---------------- */

export type Site = "optic-nerve" | "chiasm" | "lateral-chiasm" | "optic-tract" | "meyer" | "parietal" | "occipital" | "pole";

/** A field point: x + to the patient's right, y + up, both −1…1. Returns true where the eye cannot see. */
export type Blind = (x: number, y: number) => boolean;

export type PathLesion = {
  id: string;
  name: string;
  site: Site;
  side: "right" | "left" | "centre";
  defect: string;
  blind: { left: Blind; right: Blind };
  pupils: { name: string; detail: string }[];
  causes: string[];
  clue: string;
  vignette: string;
};

const none: Blind = () => false;
const all: Blind = () => true;

export const PATHS: PathLesion[] = [
  {
    id: "optic-nerve",
    name: "Right optic nerve",
    site: "optic-nerve",
    side: "right",
    defect: "Blindness of the right eye (monocular)",
    blind: { left: none, right: all },
    pupils: [
      { name: "Light in the right eye", detail: "Neither pupil constricts (afferent lost)." },
      { name: "Light in the left eye", detail: "Both pupils constrict (the efferent III of the right eye is intact)." },
      { name: "Swinging torch", detail: "Relative afferent pupillary defect (Marcus Gunn pupil) on the right: both pupils dilate as the light swings to the right eye." },
    ],
    causes: ["Optic neuritis (multiple sclerosis): painful eye movement, central scotoma, colour loss", "Ischaemic optic neuropathy, giant cell arteritis", "Trauma, glaucoma, compression"],
    clue: "A lesion in front of the chiasm affects one eye only; RAPD points to the optic nerve.",
    vignette: "A 25-year-old woman has pain moving her right eye and blurred vision in it for a week. When a torch swings from the left eye to the right, both pupils dilate.",
  },
  {
    id: "chiasm",
    name: "Optic chiasm (centre)",
    site: "chiasm",
    side: "centre",
    defect: "Bitemporal hemianopia",
    blind: { left: (x) => x < 0, right: (x) => x > 0 },
    pupils: [{ name: "Light reflexes", detail: "Usually normal to a broad light; a hemianopic response may be found with a slit beam." }],
    causes: ["Pituitary adenoma from below: upper temporal quadrants go first", "Craniopharyngioma from above (children): lower temporal quadrants go first", "Meningioma, aneurysm"],
    clue: "Crossing nasal fibres carry the temporal fields: compressing the middle of the chiasm takes both temporal fields.",
    vignette: "A man with enlarging hands and a coarse face keeps bumping into door frames on both sides. Confrontation testing shows he cannot see the outer half of either field.",
  },
  {
    id: "lateral-chiasm",
    name: "Right side of the chiasm",
    site: "lateral-chiasm",
    side: "right",
    defect: "Right nasal hemianopia",
    blind: { left: none, right: (x) => x < 0 },
    pupils: [{ name: "Light reflexes", detail: "Normal to a broad light." }],
    causes: ["Aneurysm or atheroma of the internal carotid artery pressing on the uncrossed fibres"],
    clue: "The uncrossed temporal fibres carry the nasal field of the same eye.",
    vignette: "An elderly man with a calcified right internal carotid artery has lost the inner half of the field of his right eye only.",
  },
  {
    id: "optic-tract",
    name: "Left optic tract",
    site: "optic-tract",
    side: "left",
    defect: "Right homonymous hemianopia (incongruous)",
    blind: { left: (x) => x > 0, right: (x) => x > 0.04 },
    pupils: [{ name: "Wernicke's hemianopic pupil", detail: "Light shone on the blind half of the retina gives no reflex (the pupillary fibres leave the tract before the lateral geniculate body)." }],
    causes: ["Tumours, demyelination, stroke; uncommon in isolation"],
    clue: "Behind the chiasm, a lesion takes the opposite half field of both eyes. Tract lesions are incongruous and can affect the pupil; radiation and cortex lesions do not.",
    vignette: "A patient cannot see the right half of the field of either eye; the two defects are not quite the same shape, and a pupil reflex is absent when light falls on the blind halves of the retinas.",
  },
  {
    id: "meyer",
    name: "Left temporal lobe (Meyer's loop)",
    site: "meyer",
    side: "left",
    defect: "Right upper homonymous quadrantanopia (pie in the sky)",
    blind: { left: (x, y) => x > 0 && y > 0, right: (x, y) => x > 0 && y > 0 },
    pupils: [{ name: "Light reflexes", detail: "Normal." }],
    causes: ["Temporal lobe tumour or abscess", "Temporal lobectomy for epilepsy", "Middle cerebral artery stroke"],
    clue: "Lower fibres of the radiation loop forward round the temporal horn (Meyer's loop) and carry the upper field: temporal lobe, 'pie in the sky'.",
    vignette: "After surgery on the left temporal lobe for epilepsy, a man cannot see the upper right quarter of the field of either eye.",
  },
  {
    id: "parietal",
    name: "Left parietal lobe (upper radiation)",
    site: "parietal",
    side: "left",
    defect: "Right lower homonymous quadrantanopia (pie on the floor)",
    blind: { left: (x, y) => x > 0 && y < 0, right: (x, y) => x > 0 && y < 0 },
    pupils: [{ name: "Light reflexes", detail: "Normal." }],
    causes: ["Parietal tumour", "Middle cerebral artery stroke"],
    clue: "Parietal radiation, lower field: 'pie on the floor'. Look for other parietal signs (neglect, apraxia, dyscalculia).",
    vignette: "A woman with a left parietal tumour cannot see the lower right quarter of the field of either eye.",
  },
  {
    id: "occipital",
    name: "Left occipital cortex",
    site: "occipital",
    side: "left",
    defect: "Right homonymous hemianopia with macular sparing",
    blind: { left: (x, y) => x > 0 && Math.hypot(x, y) > 0.16, right: (x, y) => x > 0 && Math.hypot(x, y) > 0.16 },
    pupils: [{ name: "Light reflexes", detail: "Normal: the pupillary fibres have left the pathway long before the cortex." }],
    causes: ["Posterior cerebral artery infarct: the macula is spared because the occipital pole also receives blood from the middle cerebral artery"],
    clue: "Congruous homonymous hemianopia with macular sparing: posterior cerebral artery occlusion.",
    vignette: "An older man with atrial fibrillation suddenly loses the right half of the field of both eyes, but can still read the central letters on the chart.",
  },
  {
    id: "pole",
    name: "Left occipital pole",
    site: "pole",
    side: "left",
    defect: "Right homonymous central (macular) scotoma",
    blind: { left: (x, y) => x > 0 && Math.hypot(x, y) < 0.3, right: (x, y) => x > 0 && Math.hypot(x, y) < 0.3 },
    pupils: [{ name: "Light reflexes", detail: "Normal." }],
    causes: ["Head injury to the back of the head", "Watershed infarct between the middle and posterior cerebral arteries"],
    clue: "The macula is represented at the occipital pole, the largest share of the cortex for the smallest part of the field.",
    vignette: "After a blow to the back of the head, a patient has a blind patch just right of the centre of the field of each eye, with the outer field intact.",
  },
];

export const pathById = (id: string) => PATHS.find((p) => p.id === id) ?? PATHS[0];
