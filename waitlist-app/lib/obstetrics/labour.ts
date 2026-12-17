// The labour simulator's scenarios: keyframes for the fetal head (station, position of the
// occiput, flexion), the shoulders, and the partograph (hours, dilatation, fifths palpable).
// DRAFT content: written for review; every step needs an obstetrician's sign-off before launch.

export type Fact = { name: string; detail: string };

/** One moment of labour. Angles in degrees. */
export type Key = {
  /** Step this key belongs to (the caption shows it). */
  step: string;
  /** Leading point of the head relative to the ischial spines, cm (−5 high … +5 on the perineum; beyond is born). */
  station: number;
  /** Where the occiput points, seen from below: 0 anterior (under the symphysis), +90 mother's left, −90 her right, ±180 posterior. */
  occiput: number;
  /** + flexed (occiput leads), 0 deflexed, − extended (face out). */
  flexion: number;
  /** Where the shoulders' line (bisacromial) points, same convention as `occiput`. */
  shoulders: number;
  /** Hours since active labour began (4 cm). */
  hours: number;
  /** Cervical dilatation, cm. */
  dilatation: number;
};

export type Step = {
  id: string;
  name: string;
  /** One line for the caption. */
  line: string;
  facts: Fact[];
  clinical: string[];
};

export type Scenario = {
  id: string;
  name: string;
  /** Short line under the name in the list. */
  blurb: string;
  keys: Key[];
  steps: Step[];
  /** How it ends, shown on the last step. */
  outcome: string;
};

/* ---------------------------------------------------------------- shared steps */

const ENGAGEMENT: Step = {
  id: "engagement",
  name: "Engagement",
  line: "The biparietal diameter passes through the pelvic inlet; the head enters in an oblique or transverse diameter.",
  facts: [
    { name: "Definition", detail: "The greatest transverse diameter of the head (biparietal, 9.5 cm) has passed the plane of the inlet." },
    { name: "On examination", detail: "Abdominally 2/5 or less of the head palpable above the brim; vaginally the leading point is at or near the ischial spines." },
    { name: "Timing", detail: "Often in the last weeks of pregnancy in a primigravida; usually only in labour in a multipara." },
    { name: "Synclitism", detail: "Sagittal suture midway between symphysis and promontory; anterior parietal presentation is Naegele's obliquity, posterior is Litzmann's." },
  ],
  clinical: ["A non-engaged head at term in a primigravida suggests cephalopelvic disproportion, placenta praevia, a pelvic tumour or a wrong date."],
};

const DESCENT: Step = {
  id: "descent",
  name: "Descent",
  line: "The head moves down the birth canal throughout labour, pushed by uterine contractions and, later, bearing down.",
  facts: [
    { name: "Forces", detail: "Uterine contractions and retraction, then voluntary bearing down in the second stage." },
    { name: "Station", detail: "Measured in cm above (−) or below (+) the ischial spines: station 0 is the leading point at the spines." },
    { name: "Fifths palpable", detail: "The abdominal measure of descent, used on the partograph: 5/5 is free above the brim, 0/5 deep in the pelvis." },
  ],
  clinical: ["Failure of descent with good contractions points to disproportion or malposition, not just weak contractions."],
};

const FLEXION: Step = {
  id: "flexion",
  name: "Flexion",
  line: "The head flexes further as it meets the resistance of the cervix and pelvic floor, so the smallest diameter leads.",
  facts: [
    { name: "Diameter", detail: "Full flexion presents the suboccipitobregmatic diameter, 9.5 cm, instead of the occipitofrontal, 11.5 cm." },
    { name: "Leading point", detail: "The posterior fontanelle comes to lie near the centre of the pelvis." },
    { name: "Why", detail: "The head is a lever on the spine, joined nearer the occiput, so pushing from above tips the occiput down." },
  ],
  clinical: ["A deflexed head (felt anterior fontanelle) goes with occiput posterior positions and slow labour."],
};

const INTERNAL_ROTATION: Step = {
  id: "internal-rotation",
  name: "Internal rotation",
  line: "On the gutter of the pelvic floor the occiput turns forward to lie under the symphysis.",
  facts: [
    { name: "Where", detail: "At the level of the ischial spines and the levator ani, the widest outlet diameter is anteroposterior." },
    { name: "How far", detail: "From occipitoanterior: 1/8 of a circle (45°). From occipitoposterior: 3/8 (135°), the long rotation." },
    { name: "Neck", detail: "The shoulders do not turn with the head yet, so the neck is twisted by the same amount." },
  ],
  clinical: ["Failed rotation leaves the head transverse (deep transverse arrest) or posterior (persistent occiput posterior)."],
};

const CROWNING: Step = {
  id: "crowning",
  name: "Crowning",
  line: "The biparietal diameter stretches the vulval ring and the head no longer slips back between contractions.",
  facts: [
    { name: "Station", detail: "+4 to +5: the head is on the perineum." },
    { name: "Episiotomy", detail: "If needed, given now; mediolateral, from the fourchette at about 60° to the midline." },
    { name: "Perineum", detail: "Supported (Ritgen-style) to keep the head flexed and slow its birth." },
  ],
  clinical: ["Perineal tears are graded 1 to 4: third degree involves the anal sphincter, fourth the anal mucosa."],
};

const EXTENSION: Step = {
  id: "extension",
  name: "Extension",
  line: "With the suboccipital region pivoting under the symphysis, the head extends and is born: vertex, forehead, face, chin.",
  facts: [
    { name: "Pivot", detail: "The nape of the neck (suboccipital region) under the lower border of the symphysis." },
    { name: "Forces", detail: "Downward push from the uterus against the forward push of the pelvic floor." },
    { name: "Born by", detail: "Extension in occipitoanterior; flexion then extension in face-to-pubis delivery." },
  ],
  clinical: [],
};

const RESTITUTION: Step = {
  id: "restitution",
  name: "Restitution",
  line: "Free of the vulva, the head untwists the neck: the occiput turns back 1/8 towards the side it started.",
  facts: [
    { name: "Direction", detail: "Opposite to internal rotation, towards the original position (left occipitoanterior turns back to the left)." },
    { name: "Clue", detail: "Its direction tells you the original position of the occiput." },
  ],
  clinical: [],
};

const EXTERNAL_ROTATION: Step = {
  id: "external-rotation",
  name: "External rotation",
  line: "As the shoulders rotate into the anteroposterior diameter of the outlet, the head turns a further 1/8 the same way.",
  facts: [
    { name: "What turns", detail: "The shoulders, inside; the head follows outside, so the occiput ends up transverse." },
    { name: "Face", detail: "Ends looking at the mother's thigh, the right thigh in a left occipitoanterior." },
  ],
  clinical: ["If the shoulders do not follow within one contraction, think of shoulder dystocia: McRoberts position and suprapubic pressure first."],
};

const EXPULSION: Step = {
  id: "expulsion",
  name: "Expulsion",
  line: "The anterior shoulder is born under the symphysis, then the posterior over the perineum, and the trunk follows.",
  facts: [
    { name: "Order", detail: "Anterior shoulder by downward traction, posterior shoulder by lifting upwards." },
    { name: "Third stage", detail: "Active management: oxytocin 10 IU IM, controlled cord traction, uterine massage." },
  ],
  clinical: ["Postpartum haemorrhage is 500 mL or more after vaginal birth; atony is the commonest cause."],
};

/* ---------------------------------------------------------------- scenarios */

export const SCENARIOS: Scenario[] = [
  {
    id: "normal",
    name: "Normal labour",
    blurb: "Left occipitoanterior, the commonest position",
    outcome: "Normal vaginal delivery. First stage about 5 hours from 4 cm, second stage about 1 hour.",
    steps: [ENGAGEMENT, DESCENT, FLEXION, INTERNAL_ROTATION, CROWNING, EXTENSION, RESTITUTION, EXTERNAL_ROTATION, EXPULSION],
    keys: [
      { step: "engagement", station: -3, occiput: 45, flexion: 8, shoulders: 135, hours: 0, dilatation: 4 },
      { step: "engagement", station: -1, occiput: 45, flexion: 12, shoulders: 135, hours: 1.5, dilatation: 5.5 },
      { step: "descent", station: 0, occiput: 45, flexion: 15, shoulders: 135, hours: 2.5, dilatation: 6.5 },
      { step: "flexion", station: 1, occiput: 40, flexion: 32, shoulders: 135, hours: 3.5, dilatation: 8 },
      { step: "internal-rotation", station: 3, occiput: 0, flexion: 34, shoulders: 135, hours: 5, dilatation: 10 },
      { step: "crowning", station: 5, occiput: 0, flexion: 30, shoulders: 135, hours: 5.6, dilatation: 10 },
      { step: "extension", station: 7.5, occiput: 0, flexion: -60, shoulders: 135, hours: 5.8, dilatation: 10 },
      { step: "restitution", station: 8, occiput: 45, flexion: -60, shoulders: 135, hours: 5.85, dilatation: 10 },
      { step: "external-rotation", station: 8.5, occiput: 90, flexion: -55, shoulders: 180, hours: 5.9, dilatation: 10 },
      { step: "expulsion", station: 16, occiput: 90, flexion: -50, shoulders: 180, hours: 6, dilatation: 10 },
    ],
  },
  {
    id: "op-long",
    name: "Occiput posterior",
    blurb: "Right occipitoposterior, long rotation to anterior",
    outcome: "Usually (about 90%) the occiput rotates 3/8 forward and delivery is as in occipitoanterior, after a longer labour.",
    steps: [
      {
        ...ENGAGEMENT,
        line: "The head engages in the right oblique diameter with the occiput posterior and the head deflexed.",
        facts: [
          { name: "Diameter", detail: "Deflexion presents the occipitofrontal diameter, 11.5 cm, so engagement is late." },
          { name: "Abdomen", detail: "Flattening below the umbilicus, limbs felt in front, fetal heart in the flank." },
          { name: "Causes", detail: "Android or anthropoid pelvis, anterior placenta, deflexed head." },
        ],
        clinical: ["Occiput posterior is the commonest malposition; backache and early urge to push are typical."],
      },
      { ...DESCENT, line: "Descent is slow and the cervix dilates slowly: the deflexed head fits the cervix poorly." },
      { ...FLEXION, line: "Good contractions flex the head, bringing the occiput down first onto the pelvic floor." },
      {
        ...INTERNAL_ROTATION,
        line: "The long rotation: the occiput turns 3/8 of a circle forward, from right posterior to under the symphysis.",
        facts: [
          { name: "How far", detail: "135°, through right occipitotransverse and right occipitoanterior." },
          { name: "Shoulders", detail: "Rotate 2/8 with the head, so the neck twists only 1/8." },
          { name: "Rule", detail: "The part that reaches the pelvic floor first rotates forward: here the flexed occiput." },
        ],
      },
      CROWNING,
      EXTENSION,
      { ...RESTITUTION, line: "The occiput turns back 1/8 towards the right, the side it started on." },
      { ...EXTERNAL_ROTATION, line: "The shoulders rotate to the anteroposterior diameter and the head turns a further 1/8 to the right." },
      EXPULSION,
    ],
    keys: [
      { step: "engagement", station: -3, occiput: -135, flexion: 0, shoulders: -45, hours: 0, dilatation: 4 },
      { step: "engagement", station: -1.5, occiput: -135, flexion: 2, shoulders: -45, hours: 3, dilatation: 6 },
      { step: "descent", station: -0.5, occiput: -135, flexion: 4, shoulders: -45, hours: 5, dilatation: 8 },
      { step: "flexion", station: 0.5, occiput: -130, flexion: 30, shoulders: -45, hours: 6.5, dilatation: 9.5 },
      { step: "internal-rotation", station: 3, occiput: 0, flexion: 33, shoulders: 45, hours: 8, dilatation: 10 },
      { step: "crowning", station: 5, occiput: 0, flexion: 30, shoulders: 45, hours: 8.8, dilatation: 10 },
      { step: "extension", station: 7.5, occiput: 0, flexion: -60, shoulders: 45, hours: 9, dilatation: 10 },
      { step: "restitution", station: 8, occiput: -45, flexion: -60, shoulders: 45, hours: 9.05, dilatation: 10 },
      { step: "external-rotation", station: 8.5, occiput: -90, flexion: -55, shoulders: 0, hours: 9.1, dilatation: 10 },
      { step: "expulsion", station: 16, occiput: -90, flexion: -50, shoulders: 0, hours: 9.2, dilatation: 10 },
    ],
  },
  {
    id: "op-persistent",
    name: "Persistent occiput posterior",
    blurb: "Short rotation backwards, born face to pubis",
    outcome: "Face-to-pubis delivery, often needing an episiotomy, or assisted delivery (ventouse or forceps) if the second stage is prolonged.",
    steps: [
      {
        ...ENGAGEMENT,
        line: "The head engages in the right oblique diameter, occiput posterior and deflexed.",
        facts: [
          { name: "Diameter", detail: "Occipitofrontal, 11.5 cm." },
          { name: "Pelvis", detail: "Anthropoid or android pelvis favours persistence of the posterior position." },
        ],
        clinical: [],
      },
      DESCENT,
      {
        ...INTERNAL_ROTATION,
        name: "Short posterior rotation",
        line: "The sinciput reaches the pelvic floor first and turns forward, so the occiput rotates 1/8 back into the hollow of the sacrum.",
        facts: [
          { name: "How far", detail: "45°, from right occipitoposterior to direct occipitoposterior." },
          { name: "Why", detail: "A deflexed head: the sinciput, not the occiput, meets the pelvic floor first." },
        ],
        clinical: ["Persistent occiput posterior raises the rates of prolonged second stage, perineal tears and operative delivery."],
      },
      {
        ...CROWNING,
        name: "Birth by flexion",
        line: "The root of the nose pivots under the symphysis and the head is born by flexion: the occiput sweeps the perineum.",
        facts: [
          { name: "Pivot", detail: "The root of the nose under the symphysis." },
          { name: "Distending diameter", detail: "Occipitofrontal, 11.5 cm: the perineum is stretched more than in occipitoanterior." },
        ],
        clinical: ["A wider episiotomy is usually needed; third and fourth degree tears are more common."],
      },
      { ...EXTENSION, line: "Then the head extends, and the face is born from under the symphysis." },
      { ...RESTITUTION, line: "The occiput turns back 1/8 to the right, towards the right occipitoposterior where it started." },
      { ...EXTERNAL_ROTATION, line: "The shoulders rotate to the anteroposterior diameter and the occiput turns to the right side." },
      EXPULSION,
    ],
    keys: [
      { step: "engagement", station: -3, occiput: -135, flexion: 0, shoulders: -45, hours: 0, dilatation: 4 },
      { step: "descent", station: -0.5, occiput: -140, flexion: 2, shoulders: -45, hours: 4.5, dilatation: 8 },
      { step: "internal-rotation", station: 2.5, occiput: -180, flexion: 4, shoulders: -90, hours: 7, dilatation: 10 },
      { step: "crowning", station: 5, occiput: -180, flexion: 40, shoulders: -90, hours: 9, dilatation: 10 },
      { step: "extension", station: 7.5, occiput: -180, flexion: -40, shoulders: -90, hours: 9.3, dilatation: 10 },
      { step: "restitution", station: 8, occiput: -135, flexion: -40, shoulders: -90, hours: 9.35, dilatation: 10 },
      { step: "external-rotation", station: 8.5, occiput: -90, flexion: -40, shoulders: 0, hours: 9.4, dilatation: 10 },
      { step: "expulsion", station: 16, occiput: -90, flexion: -40, shoulders: 0, hours: 9.5, dilatation: 10 },
    ],
  },
  {
    id: "dta",
    name: "Deep transverse arrest",
    blurb: "Rotation stops with the head transverse at the spines",
    outcome:
      "Arrest in the second stage. Rotate and deliver: manual rotation, ventouse (preferred) or Kielland's forceps; caesarean section if that fails or the head is high.",
    steps: [
      { ...ENGAGEMENT, line: "The head engages in the right oblique diameter, occiput posterior and deflexed.", clinical: [] },
      { ...DESCENT, line: "Slow descent and slow dilatation with the deflexed head." },
      {
        ...INTERNAL_ROTATION,
        name: "Incomplete rotation",
        line: "The occiput begins the long rotation but stops after 1/8, transverse, at the level of the ischial spines.",
        facts: [
          { name: "Position", detail: "Right occipitotransverse: the sagittal suture lies in the transverse diameter." },
          { name: "Causes", detail: "Android pelvis (prominent spines, convergent walls), weak contractions, deflexion, epidural." },
        ],
        clinical: [],
      },
      {
        id: "arrest",
        name: "Arrest",
        line: "Full dilatation, the head at the spines with the sagittal suture transverse, and no progress despite good pushing.",
        facts: [
          { name: "Definition", detail: "Head at or below the spines, sagittal suture transverse, no descent or rotation for an hour despite good contractions." },
          { name: "Vaginal examination", detail: "Both fontanelles felt at the same level; caput and moulding grow." },
        ],
        clinical: [
          "Never apply ordinary forceps to a transverse head; rotate first (manual, ventouse or Kielland's).",
          "If the head is not at or below the spines, or rotation fails: caesarean section.",
        ],
      },
    ],
    keys: [
      { step: "engagement", station: -3, occiput: -135, flexion: 0, shoulders: -45, hours: 0, dilatation: 4 },
      { step: "descent", station: -0.5, occiput: -135, flexion: 4, shoulders: -45, hours: 5, dilatation: 8 },
      { step: "internal-rotation", station: 0.5, occiput: -90, flexion: 6, shoulders: 0, hours: 7.5, dilatation: 10 },
      { step: "arrest", station: 0.8, occiput: -90, flexion: 4, shoulders: 0, hours: 8.5, dilatation: 10 },
      { step: "arrest", station: 0.8, occiput: -90, flexion: 4, shoulders: 0, hours: 9.5, dilatation: 10 },
    ],
  },
  {
    id: "obstructed",
    name: "Obstructed labour",
    blurb: "Cephalopelvic disproportion: the head does not engage",
    outcome: "Caesarean section. Never oxytocin, never forceps on a high head.",
    steps: [
      {
        ...ENGAGEMENT,
        name: "No engagement",
        line: "Good contractions, but the head stays above the brim: it is larger than the inlet allows.",
        facts: [
          { name: "Abdomen", detail: "3/5 or more of the head palpable above the brim; a positive Munro Kerr (head-fitting) test overriding the symphysis." },
          { name: "Causes", detail: "Contracted pelvis, big baby, hydrocephalus, malposition or malpresentation." },
        ],
        clinical: [],
      },
      {
        id: "crossing",
        name: "Crossing the action line",
        line: "Dilatation slows and stops: the curve crosses the alert line, then the action line.",
        facts: [
          { name: "Alert line", detail: "Rises 1 cm an hour from 4 cm. Crossing it means slow progress: refer, review." },
          { name: "Action line", detail: "Parallel, 4 hours to the right. Crossing it means a decision must be made now." },
        ],
        clinical: [],
      },
      {
        id: "obstruction",
        name: "Obstruction",
        line: "Caput and moulding grow, the lower segment thins and a retraction ring rises: rupture is close.",
        facts: [
          { name: "Signs", detail: "Maternal exhaustion, tachycardia, dehydration; a hot dry vagina; oedematous cervix and vulva." },
          { name: "Bandl's ring", detail: "Pathological retraction ring, an oblique groove rising towards the umbilicus." },
          { name: "Fetus", detail: "Excessive moulding, large caput, fetal distress." },
        ],
        clinical: [
          "Rupture of the uterus and vesicovaginal fistula are the classic complications.",
          "Management: correct dehydration and give antibiotics, catheterise, and deliver by caesarean section.",
        ],
      },
    ],
    keys: [
      { step: "engagement", station: -4, occiput: 90, flexion: 4, shoulders: 180, hours: 0, dilatation: 4 },
      { step: "engagement", station: -3.5, occiput: 90, flexion: 6, shoulders: 180, hours: 3, dilatation: 5.5 },
      { step: "crossing", station: -3, occiput: 90, flexion: 8, shoulders: 180, hours: 6, dilatation: 6.5 },
      { step: "crossing", station: -3, occiput: 90, flexion: 8, shoulders: 180, hours: 8, dilatation: 7 },
      { step: "obstruction", station: -2.8, occiput: 90, flexion: 8, shoulders: 180, hours: 10, dilatation: 7 },
    ],
  },
];

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];

/* ---------------------------------------------------------------- reading the timeline */

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);

/** The pose at t ∈ [0, 1] along the scenario (keys spread evenly in time). */
export function poseAt(s: Scenario, t: number): Key & { index: number } {
  const n = s.keys.length - 1;
  const x = Math.min(Math.max(t, 0), 1) * n;
  const i = Math.min(Math.floor(x), n - 1);
  const a = s.keys[i];
  const b = s.keys[i + 1];
  const k = ease(x - i);
  // The step shown is the key being moved towards (the movement in progress).
  const step = k < 0.02 ? a.step : b.step;
  return {
    step,
    station: lerp(a.station, b.station, k),
    occiput: lerp(a.occiput, b.occiput, k),
    flexion: lerp(a.flexion, b.flexion, k),
    shoulders: lerp(a.shoulders, b.shoulders, k),
    hours: lerp(a.hours, b.hours, k),
    dilatation: lerp(a.dilatation, b.dilatation, k),
    index: k < 0.02 ? i : i + 1,
  };
}

/** The timeline position where each step begins (its first key, or the start of the move into it). */
export function stepStarts(s: Scenario): { id: string; t: number }[] {
  const n = s.keys.length - 1;
  const out: { id: string; t: number }[] = [];
  s.keys.forEach((k, i) => {
    if (out.some((o) => o.id === k.step)) return;
    out.push({ id: k.step, t: i === 0 ? 0 : (i - 1 + 0.5) / n });
  });
  return out;
}

/** The time each step is shown at its fullest: the key that completes it. */
export function stepEnds(s: Scenario): { id: string; t: number }[] {
  const n = s.keys.length - 1;
  const out = new Map<string, number>();
  s.keys.forEach((k, i) => out.set(k.step, i / n));
  return s.steps.map((st) => ({ id: st.id, t: out.get(st.id) ?? 0 }));
}

/** Abdominal fifths of the head palpable above the brim, from station (approximate). */
export function fifthsFromStation(station: number): number {
  if (station <= -4) return 5;
  if (station >= 1) return 0;
  return Math.round(Math.min(5, Math.max(0, (1 - station) * 1)));
}

/** Clinical name of the position from the occiput angle, e.g. 45 → "LOA". */
export function positionName(occiput: number): { short: string; long: string } {
  const a = ((Math.round(occiput / 45) * 45 + 540) % 360) - 180;
  const map: Record<number, [string, string]> = {
    0: ["OA", "Direct occipitoanterior"],
    45: ["LOA", "Left occipitoanterior"],
    90: ["LOT", "Left occipitotransverse"],
    135: ["LOP", "Left occipitoposterior"],
    [-180]: ["OP", "Direct occipitoposterior"],
    180: ["OP", "Direct occipitoposterior"],
    [-45]: ["ROA", "Right occipitoanterior"],
    [-90]: ["ROT", "Right occipitotransverse"],
    [-135]: ["ROP", "Right occipitoposterior"],
  };
  const [short, long] = map[a] ?? map[0];
  return { short, long };
}
