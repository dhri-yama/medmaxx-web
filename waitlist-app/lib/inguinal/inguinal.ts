// Inguinal canal and groin hernias: the layers a surgeon opens, the three hernias and how to
// tell them apart, and case questions. DRAFT clinical content, pending review by a surgeon.

export type Layer = { id: string; name: string; note: string };

/** The abdominal wall from outside in, as the canal is opened (Lichtenstein approach). */
export const LAYERS: Layer[] = [
  { id: "eo", name: "External oblique", note: "Its aponeurosis is the anterior wall of the whole canal; the superficial ring is a gap in it, above and lateral to the pubic tubercle." },
  { id: "io", name: "Internal oblique", note: "Anterior wall over the lateral third, then arches over the cord as the roof; it gives the cremaster muscle." },
  { id: "ta", name: "Transversus abdominis", note: "Arches over the cord with the internal oblique; their lower fibres join as the conjoint tendon, the medial posterior wall." },
  { id: "tf", name: "Transversalis fascia", note: "The posterior wall. The deep ring is an opening in it, 1.25 cm above the midpoint of the inguinal ligament." },
  { id: "open", name: "Behind the wall", note: "What lies behind: the inferior epigastric vessels, the deferent duct and the testicular vessels converging on the deep ring." },
];

export const CANAL = {
  walls: [
    { label: "Anterior wall", value: "External oblique aponeurosis throughout; internal oblique over the lateral third" },
    { label: "Posterior wall", value: "Transversalis fascia throughout; conjoint tendon over the medial third" },
    { label: "Roof", value: "Arching fibres of internal oblique and transversus abdominis" },
    { label: "Floor", value: "Inguinal ligament (gutter), lacunar ligament medially" },
  ],
  mnemonic: "MALT, from the roof round to the back: 2 Muscles (roof), 2 Aponeuroses (front), 2 Ligaments (floor), 2 Ts: Transversalis fascia and conjoint Tendon (back).",
  contents: [
    "Spermatic cord in men: deferent duct, testicular artery, pampiniform plexus, artery to the duct, cremasteric artery, genital branch of the genitofemoral nerve, lymphatics",
    "Round ligament of the uterus in women",
    "Ilioinguinal nerve: in the canal but outside the cord; it leaves through the superficial ring",
  ],
  rings: [
    { label: "Deep ring", value: "In transversalis fascia, 1.25 cm above the midpoint of the inguinal ligament, just lateral to the inferior epigastric vessels" },
    { label: "Superficial ring", value: "Triangular gap in the external oblique aponeurosis, above and lateral to the pubic tubercle" },
    { label: "Length", value: "About 4 cm in the adult, running downwards, forwards and medially" },
  ],
  hesselbach: "Hesselbach's triangle: the inferior epigastric vessels laterally, the lateral border of rectus abdominis medially, the inguinal ligament below. Direct hernias come through it.",
  defences: [
    "Obliquity: the two rings do not lie one in front of the other",
    "Shutter action: the arching internal oblique and transversus close down on the canal when they contract",
    "Ball-valve: the cremaster plugs the superficial ring",
    "Slit-valve: the two crura of the superficial ring pinch together",
  ],
};

export type HerniaId = "indirect" | "direct" | "femoral";

export type Hernia = {
  id: HerniaId;
  name: string;
  short: string;
  neck: string;
  features: { label: string; value: string }[];
  exam: string[];
  repair: string[];
  pearl: string;
};

export const HERNIAS: Hernia[] = [
  {
    id: "indirect",
    name: "Indirect inguinal hernia",
    short: "Through the deep ring, along the cord",
    neck: "Lateral to the inferior epigastric vessels",
    features: [
      { label: "Way out", value: "Enters the deep ring, runs the length of the canal inside the cord's coverings, leaves by the superficial ring" },
      { label: "Cause", value: "A patent processus vaginalis (congenital), so it can reach the scrotum" },
      { label: "Who", value: "Commonest hernia in both sexes and at every age, including children; right more than left" },
      { label: "Neck", value: "Narrow, lateral to the inferior epigastric vessels: higher risk of obstruction than a direct hernia" },
    ],
    exam: [
      "Deep ring occlusion test: reduce, press over the deep ring, ask the patient to cough. The hernia stays in.",
      "Bulge runs obliquely down into the scrotum; you cannot get above a scrotal swelling",
      "Above and medial to the pubic tubercle at the superficial ring",
    ],
    repair: [
      "Children: herniotomy alone (ligate and excise the sac); no repair of the wall",
      "Adults: Lichtenstein tension-free mesh repair, or laparoscopic TEP or TAPP",
      "Bassini and Shouldice are tissue repairs, kept for when mesh is unsuitable",
    ],
    pearl: "At laparoscopy the indirect defect is lateral to the inferior epigastric vessels; the direct defect is medial. 'Indirect is lateral, direct is medial.'",
  },
  {
    id: "direct",
    name: "Direct inguinal hernia",
    short: "Straight through the posterior wall",
    neck: "Medial to the inferior epigastric vessels, through Hesselbach's triangle",
    features: [
      { label: "Way out", value: "Bulges forward through a weak posterior wall (transversalis fascia) in Hesselbach's triangle" },
      { label: "Cause", value: "Acquired weakness: age, chronic cough, straining, smoking, collagen disorders" },
      { label: "Who", value: "Older men; rare in women and children; often both sides" },
      { label: "Neck", value: "Wide, so it rarely strangulates and reduces easily lying down" },
    ],
    exam: [
      "Deep ring occlusion test: the hernia still bulges on coughing, medial to the finger",
      "A round, symmetrical bulge that rarely enters the scrotum",
      "Above and medial to the pubic tubercle",
    ],
    repair: [
      "Lichtenstein mesh repair, or laparoscopic TEP or TAPP (mesh covers the direct, indirect and femoral spaces)",
      "Treat the cause of raised abdominal pressure: chronic cough, prostatism, constipation",
    ],
    pearl: "A sliding hernia, with bladder or colon forming part of the sac wall, is usually indirect and on the left when it contains sigmoid colon.",
  },
  {
    id: "femoral",
    name: "Femoral hernia",
    short: "Through the femoral ring, under the inguinal ligament",
    neck: "Below the inguinal ligament, medial to the femoral vein",
    features: [
      { label: "Way out", value: "Through the femoral ring into the femoral canal, then forwards through the saphenous opening and up over the inguinal ligament" },
      { label: "Ring", value: "In front: inguinal ligament. Behind: pectineal ligament. Medial: lacunar ligament. Lateral: femoral vein" },
      { label: "Who", value: "Women more than men (wider pelvis), but in women inguinal hernias are still commoner" },
      { label: "Neck", value: "Narrow and rigid: the highest strangulation risk of any groin hernia; Richter's hernia is typical" },
    ],
    exam: [
      "Below and lateral to the pubic tubercle (inguinal is above and medial)",
      "Often small, firm and irreducible; easily missed in an obese patient",
      "Cloquet's node in the canal can mimic it",
    ],
    repair: [
      "Always repair, early, because of the strangulation risk",
      "Low (Lockwood) approach below the inguinal ligament; high (Lotheissen) through the inguinal canal; McEvedy for strangulation",
      "Laparoscopic TEP or TAPP covers the femoral ring too",
    ],
    pearl: "The lacunar ligament forms the sharp medial edge of the femoral ring: when dividing it to free a strangulated hernia, beware an abnormal obturator artery (corona mortis).",
  },
];

export const herniaById = (id: string) => HERNIAS.find((h) => h.id === id) ?? HERNIAS[0];

export type Case = { text: string; answer: HerniaId; why: string };

export const CASES: Case[] = [
  { text: "A 4-year-old boy has a groin swelling that comes down into the scrotum when he cries and goes back at night.", answer: "indirect", why: "Children's groin hernias are indirect: a patent processus vaginalis." },
  { text: "A 72-year-old man with COPD has a round bulge above the pubic tubercle. With the deep ring pressed, it still appears on coughing.", answer: "direct", why: "Control at the deep ring fails, so the hernia comes through the posterior wall, medial to the deep ring." },
  { text: "A 65-year-old woman presents with vomiting and a small, tense, tender lump below and lateral to the pubic tubercle.", answer: "femoral", why: "Below and lateral to the pubic tubercle, in an older woman, strangulated: femoral." },
  { text: "At laparoscopy, the defect lies lateral to the inferior epigastric vessels.", answer: "indirect", why: "The deep ring is lateral to the inferior epigastric vessels." },
  { text: "At laparoscopy, the defect lies medial to the inferior epigastric vessels, above the iliopubic tract.", answer: "direct", why: "Medial to the inferior epigastric vessels is Hesselbach's triangle." },
  { text: "At laparoscopy, the defect lies below the iliopubic tract, medial to the external iliac vein.", answer: "femoral", why: "Below the inguinal ligament (iliopubic tract from behind), medial to the vein: the femoral ring." },
  { text: "A 30-year-old man has a swelling that descends into the scrotum; you cannot get above it, and it is controlled by pressure over the deep ring.", answer: "indirect", why: "Scrotal, controlled at the deep ring: indirect." },
  { text: "A hernia with a wide neck in an elderly man that rarely strangulates and reduces as soon as he lies down.", answer: "direct", why: "A direct hernia has a wide neck." },
  { text: "At operation, only part of the bowel wall is trapped in the hernia's neck, so there is no obstruction yet the bowel is ischaemic.", answer: "femoral", why: "Richter's hernia is most often femoral: a narrow, rigid ring." },
];
