// Cross-section levels: the planes students are asked about, each found on the model from real
// landmarks (the sternal angle from the sternum, the transpyloric plane halfway between the
// jugular notch and the pubic symphysis, the aortic bifurcation from the aorta, and so on).
// DRAFT clinical content, pending review by an anatomist before launch.

export type Axis = "axial" | "sagittal" | "coronal";

/** Landmarks measured on the loaded model, in scene units. */
export type Landmarks = {
  eyeY: number;
  hyoidY: number;
  cricoidY: number;
  jugularNotchY: number;
  sternalAngleY: number;
  carinaY: number;
  heartY: number;
  /** Vertebral body centres, from the thoracic and lumbar meshes divided by level. */
  vertebra: (name: string) => number;
  symphysisY: number;
  aortaEndY: number;
  femurHeadY: number;
  sacrumTopY: number;
  sacrumBottomY: number;
  /** Midline and the right-side sign of x. */
  rightSign: number;
  kidneyX: number;
  heartZ: number;
  kidneyZ: number;
};

export type Level = {
  id: string;
  name: string;
  axis: Axis;
  /** Vertebral level or landmark, shown with the name. */
  mark: string;
  /** The plane's position on its axis, from the landmarks. */
  at: (L: Landmarks) => number;
  passes: string[];
  clue: string;
};

export const LEVELS: Level[] = [
  {
    id: "orbits",
    name: "Through the orbits",
    axis: "axial",
    mark: "Eyes",
    at: (L) => L.eyeY,
    passes: ["Both eyeballs with the optic nerves running back to the optic canal", "Extraocular muscles: lateral and medial recti either side of the globe", "Ethmoid air cells between the orbits, nasal cavity in front", "Temporal lobes in the middle cranial fossa behind"],
    clue: "The medial wall of the orbit (lamina papyracea of the ethmoid) is paper thin: ethmoid sinusitis spreads into the orbit as orbital cellulitis.",
  },
  {
    id: "c3",
    name: "Hyoid bone",
    axis: "axial",
    mark: "C3",
    at: (L) => L.hyoidY,
    passes: ["Body of the hyoid bone", "Epiglottis and the vallecula above the larynx", "Common carotid artery dividing at the upper border of the thyroid cartilage (C3–C4)", "Submandibular glands"],
    clue: "Carotid bifurcation at C3–C4, upper border of the thyroid cartilage: the carotid sinus (baroreceptor) and carotid body (chemoreceptor) sit here.",
  },
  {
    id: "c6",
    name: "Cricoid cartilage",
    axis: "axial",
    mark: "C6",
    at: (L) => L.cricoidY,
    passes: ["Cricoid cartilage: the only complete ring in the airway", "Larynx becomes the trachea; pharynx becomes the oesophagus", "Thyroid gland lobes beside the trachea", "Carotid sheath: common carotid, internal jugular vein, vagus"],
    clue: "C6 is a favourite: end of larynx and pharynx, start of trachea and oesophagus, vertebral artery enters the foramen transversarium, carotid (Chassaignac) tubercle, middle cervical ganglion.",
  },
  {
    id: "t4",
    name: "Sternal angle",
    axis: "axial",
    mark: "T4/T5",
    at: (L) => L.sternalAngleY,
    passes: ["Second costal cartilages meet the sternum", "Arch of the aorta begins and ends", "Trachea divides at the carina (close to this level)", "Azygos vein arches into the superior vena cava", "Pulmonary trunk divides"],
    clue: "The plane of Louis separates superior from inferior mediastinum; count ribs from the 2nd costal cartilage beside the sternal angle.",
  },
  {
    id: "heart",
    name: "Four-chamber heart",
    axis: "axial",
    mark: "About T7–T8",
    at: (L) => L.heartY,
    passes: ["All four chambers: right ventricle in front, left atrium at the back", "Descending aorta and oesophagus behind the left atrium", "Both lungs with the oblique fissures", "Bodies of the mid-thoracic vertebrae"],
    clue: "The left atrium is the most posterior chamber, right against the oesophagus: an enlarged left atrium (mitral stenosis) indents the barium swallow and causes dysphagia.",
  },
  {
    id: "t10",
    name: "Oesophageal hiatus",
    axis: "axial",
    mark: "T10",
    at: (L) => L.vertebra("T10"),
    passes: ["Oesophagus passing through the right crus of the diaphragm with both vagal trunks", "Dome of the liver and the fundus of the stomach", "Lung bases in the costodiaphragmatic recesses", "Descending aorta still behind the diaphragm"],
    clue: "Openings of the diaphragm: I 8 10 Eggs AT 12 — IVC T8, oEsophagus T10, Aortic hiatus T12.",
  },
  {
    id: "t12",
    name: "Aortic hiatus",
    axis: "axial",
    mark: "T12",
    at: (L) => L.vertebra("T12"),
    passes: ["Aorta passing behind the median arcuate ligament with the thoracic duct and azygos vein", "Coeliac trunk arising (T12)", "Liver, stomach, spleen and the upper poles of the kidneys", "Adrenal glands on the kidneys"],
    clue: "The aortic hiatus is behind the diaphragm, not through it, so the aorta is not squeezed in breathing.",
  },
  {
    id: "l1",
    name: "Transpyloric plane",
    axis: "axial",
    mark: "L1",
    at: (L) => (L.jugularNotchY + L.symphysisY) / 2,
    passes: ["Pylorus of the stomach (variable)", "Neck of the pancreas with the portal vein forming behind it", "Hila of the kidneys (left slightly above)", "Superior mesenteric artery arising from the aorta", "End of the spinal cord (L1–L2 in adults)"],
    clue: "The transpyloric plane lies halfway between the jugular notch and the upper border of the pubic symphysis, at the tip of the 9th costal cartilage where the gallbladder fundus is felt.",
  },
  {
    id: "l3",
    name: "Subcostal plane",
    axis: "axial",
    mark: "L3",
    at: (L) => L.vertebra("L3"),
    passes: ["Third part of the duodenum crossing between aorta and superior mesenteric artery", "Inferior mesenteric artery arising", "Lower poles of the kidneys", "Small bowel loops and the colon"],
    clue: "The third part of the duodenum can be compressed between the aorta and the SMA: superior mesenteric artery syndrome after rapid weight loss.",
  },
  {
    id: "l4",
    name: "Aortic bifurcation",
    axis: "axial",
    mark: "L4",
    at: (L) => L.aortaEndY,
    passes: ["Aorta dividing into the common iliac arteries", "Inferior vena cava forming a little lower (L5), to the right", "Iliac crests (supracristal plane)", "Psoas major either side of the vertebral bodies"],
    clue: "The supracristal plane through the iliac crests marks L4: lumbar puncture goes in at L3–L4 or L4–L5, well below the end of the cord.",
  },
  {
    id: "s2",
    name: "Second sacral level",
    axis: "axial",
    mark: "S2",
    at: (L) => L.sacrumTopY - 0.3 * (L.sacrumTopY - L.sacrumBottomY),
    passes: ["Sacrum and the sacroiliac joints", "Iliac blades with gluteal muscles behind", "Sigmoid colon and loops of small bowel in the pelvis", "Internal and external iliac vessels"],
    clue: "The dural sac and subarachnoid space end at S2, level with the posterior superior iliac spines (the dimples of Venus).",
  },
  {
    id: "hip",
    name: "Hip joints",
    axis: "axial",
    mark: "Femoral heads",
    at: (L) => L.femurHeadY,
    passes: ["Heads of the femurs in the acetabula", "Bladder in front, rectum behind, with the uterus or prostate and seminal vesicles between", "Obturator internus lining the side wall", "Femoral vessels in front of the hip joints"],
    clue: "Femoral triangle from lateral to medial: Nerve, Artery, Vein, Empty space, Lymphatics (NAVEL).",
  },
  {
    id: "mid",
    name: "Midline (median plane)",
    axis: "sagittal",
    mark: "Midsagittal",
    at: () => 0,
    passes: ["Brain, brainstem and spinal cord in the vertebral canal", "Tongue, pharynx, larynx and trachea in the neck", "Heart in the middle mediastinum, liver and stomach below the diaphragm", "Bladder, uterus or prostate, and rectum in the pelvis"],
    clue: "Pouch of Douglas (rectouterine pouch) is the lowest part of the peritoneal cavity in women: fluid and pus collect there.",
  },
  {
    id: "kidney",
    name: "Through the right kidney",
    axis: "sagittal",
    mark: "Parasagittal",
    at: (L) => L.kidneyX,
    passes: ["Right kidney behind the liver, the right lobe of the liver above", "Right lung and the costodiaphragmatic recess reaching down behind the kidney", "Psoas and quadratus lumborum behind"],
    clue: "The pleura reaches below the 12th rib at the back: a posterior approach to the kidney risks a pneumothorax.",
  },
  {
    id: "coronal-heart",
    name: "Coronal through the heart",
    axis: "coronal",
    mark: "Front of the spine",
    at: (L) => L.heartZ,
    passes: ["Heart with the great vessels above", "Both lungs either side", "Diaphragm with liver on the right and stomach and spleen on the left"],
    clue: "The right heart border on a chest X-ray is the right atrium; the left border is mostly the left ventricle.",
  },
  {
    id: "coronal-kidney",
    name: "Coronal through the kidneys",
    axis: "coronal",
    mark: "Posterior abdomen",
    at: (L) => L.kidneyZ,
    passes: ["Both kidneys with the adrenal glands on top", "Psoas major beside the lumbar spine", "Liver above the right kidney, spleen above the left"],
    clue: "The right kidney sits lower than the left because the liver is above it.",
  },
];

export const levelById = (id: string) => LEVELS.find((l) => l.id === id);

/** Vertebral bodies within the thoracic and lumbar meshes, top to bottom, with relative heights. */
export const THORACIC = Array.from({ length: 12 }, (_, i) => ({ name: `T${i + 1}`, weight: 1 + i * 0.045 }));
export const LUMBAR = Array.from({ length: 5 }, (_, i) => ({ name: `L${i + 1}`, weight: 1 + i * 0.03 }));
