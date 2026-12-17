// The simulators on the hub page, in the order students meet them. `ready` hides a tool's
// link until it exists. Shares are of NEET PG questions, 2020–2025 (data/exam-analysis.json).

export type SubjectId = "obg" | "surgery" | "medicine" | "anatomy" | "radiology" | "ophthalmology" | "biochemistry";

/** The hub's subject filters, in the order of their NEET PG weight. */
export const SUBJECTS: { id: SubjectId; name: string }[] = [
  { id: "medicine", name: "Medicine and physiology" },
  { id: "obg", name: "Obstetrics and gynaecology" },
  { id: "surgery", name: "Surgery" },
  { id: "anatomy", name: "Anatomy" },
  { id: "radiology", name: "Radiology" },
  { id: "ophthalmology", name: "Ophthalmology" },
  { id: "biochemistry", name: "Biochemistry" },
];

export type Simulator = {
  href: string;
  name: string;
  /** The subjects it serves; the first is where it is listed under "All". */
  subjects: SubjectId[];
  subject: string;
  share: string;
  line: string;
  does: string[];
  ready: boolean;
};

export const SIMULATORS: Simulator[] = [
  {
    href: "/simulators/obstetrics",
    subjects: ["obg"],
    name: "Labour and pregnancy",
    subject: "Obstetrics",
    share: "12.6% of NEET PG",
    line: "Watch the head travel through a real female pelvis, and follow a pregnancy week by week.",
    does: ["Mechanism of labour in 3D, five scenarios", "Partograph and vaginal examination view", "Fundal height, antenatal care, hormones"],
    ready: true,
  },
  {
    href: "/simulators/burns",
    subjects: ["surgery"],
    name: "Burns and trauma",
    subject: "Surgery",
    share: "11.5% of NEET PG",
    line: "Paint a burn on the body and get the area, the fluids and the plan; score a trauma patient.",
    does: ["Rule of nines and Lund–Browder", "Parkland fluid plan by the hour", "GCS, primary survey, shock class"],
    ready: true,
  },
  {
    href: "/simulators/staging",
    subjects: ["surgery", "obg"],
    name: "Cancer staging",
    subject: "Surgery and gynaecology",
    share: "Asked every year",
    line: "Build a stage from the findings and see the treatment that follows.",
    does: ["Breast TNM", "Cervix FIGO 2018", "Why each finding changes the stage"],
    ready: true,
  },
  {
    href: "/simulators/inguinal",
    subjects: ["anatomy", "surgery"],
    name: "Inguinal canal and hernias",
    subject: "Anatomy and surgery",
    share: "Asked every year",
    line: "Peel the groin layer by layer, watch each hernia come through, and see it from inside as at laparoscopy.",
    does: ["Every wall layer is a real 3D mesh", "Indirect, direct and femoral hernias forming", "Laparoscopic view: triangles of doom and pain"],
    ready: true,
  },
  {
    href: "/simulators/lungs",
    subjects: ["medicine"],
    name: "Lung sounds",
    subject: "Medicine",
    share: "Asked every year",
    line: "Listen at nine spots on a breathing 3D chest and match what you hear to the signs.",
    does: ["Breath sounds, crackles, wheeze, stridor, rhonchi, rub", "Effusion, consolidation, collapse, pneumothorax side by side", "Name-the-chest test"],
    ready: true,
  },
  {
    href: "/simulators/abg",
    subjects: ["medicine"],
    name: "ABG lab",
    subject: "Medicine and physiology",
    share: "Asked every year",
    line: "Move pCO2 and HCO3 and watch the gas travel across the acid–base map, read step by step.",
    does: ["Primary disorder and expected compensation", "Anion gap, delta ratio, osmolar gap", "12 cases from DKA to aspirin poisoning"],
    ready: true,
  },
  {
    href: "/simulators/ultrasound",
    subjects: ["radiology", "surgery"],
    name: "Liver ultrasound",
    subject: "Radiology and surgery",
    share: "Image-based questions",
    line: "Hold a probe on the 3D body and watch the live scan of the liver and gallbladder.",
    does: ["7 standard probe positions; sweep, tilt and turn", "Stones, cholecystitis, fatty liver, cirrhosis, ascites", "Abscess, hydatid, haemangioma, HCC, metastases"],
    ready: true,
  },
  {
    href: "/simulators/biochemistry",
    subjects: ["biochemistry"],
    name: "Pathway map",
    subject: "Biochemistry",
    share: "5.8% of NEET PG",
    line: "Block an enzyme and watch what builds up, what runs out and which disease follows.",
    does: ["Glycolysis to the urea cycle and fat on one map", "Enzyme blocks with their diseases", "Rate-limiting steps and regulators"],
    ready: true,
  },
  {
    href: "/simulators/heart",
    subjects: ["medicine"],
    name: "Beating heart and ECG",
    subject: "Medicine and physiology",
    share: "14.4% of NEET PG",
    line: "Watch a 3D heart beat to the rhythm on the strip, and follow each impulse through it.",
    does: ["18 rhythms from sinus to VF", "Conduction path, valves and heart sounds in step", "Name-the-strip test"],
    ready: true,
  },
  {
    href: "/simulators/sections",
    subjects: ["anatomy", "radiology"],
    name: "Cross-section viewer",
    subject: "Anatomy and radiology",
    share: "6.7% of NEET PG",
    line: "Cut the body at any level and read the slice like a CT or an atlas plate.",
    does: ["Axial, sagittal and coronal cuts", "Classic levels from C6 to the hips", "Name-the-structure test"],
    ready: true,
  },
  {
    href: "/simulators/nerves",
    subjects: ["anatomy"],
    name: "Nerve injuries",
    subject: "Anatomy and orthopaedics",
    share: "Asked every year",
    line: "Cut a nerve on the 3D arm or leg and see the muscles it takes, the skin it numbs and the deformity it leaves.",
    does: ["18 lesions from Erb's palsy to foot drop", "Wrist drop, claw hand and foot drop on the real bones", "Case questions: which nerve, and where?"],
    ready: true,
  },
  {
    href: "/simulators/eyes",
    subjects: ["ophthalmology", "medicine"],
    name: "Eye movements and visual pathway",
    subject: "Ophthalmology and medicine",
    share: "Asked every year",
    line: "Paralyse III, IV or VI and watch both 3D eyes follow a target; cut the visual pathway and see the field defect.",
    does: ["III, IV, VI palsies, INO and Horner's on the 3D eyes", "Double vision as the patient sees it", "8 pathway lesions with fields and pupil reflexes"],
    ready: true,
  },
  {
    href: "/simulators/murmurs",
    subjects: ["medicine"],
    name: "Heart sounds and murmurs",
    subject: "Medicine and physiology",
    share: "Asked every year",
    line: "Listen at the four posts on the 3D chest; see each murmur on the Wiggers diagram and the pressure-volume loop.",
    does: ["AS, AR, MS, MR, MVP, VSD, ASD, PDA and HOCM", "Breathing, handgrip, Valsalva and squatting", "Case questions: which murmur?"],
    ready: true,
  },
];
