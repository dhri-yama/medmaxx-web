// Lung sounds: what you hear at each listening site in each condition, and the full chest
// findings that go with it. DRAFT clinical content, pending review by a physician.

/** One breath: 4 s (15 a minute). Inspiration 0–1.5 s, expiration 1.5–4 s. */
export const CYCLE = 4;
export const INSP = 1.5;

export type SiteId = "trachea" | "rua" | "lua" | "rma" | "lla" | "rup" | "lup" | "rlp" | "llp";
export type Lobe = "upper-lobe:right" | "middle-lobe:right" | "lower-lobe:right" | "upper-lobe:left" | "lower-lobe:left";

export const SITES: { id: SiteId; name: string; back: boolean; lobe: Lobe | null; side: -1 | 0 | 1 }[] = [
  { id: "trachea", name: "Trachea (neck)", back: false, lobe: null, side: 0 },
  { id: "rua", name: "Right upper, front", back: false, lobe: "upper-lobe:right", side: -1 },
  { id: "lua", name: "Left upper, front", back: false, lobe: "upper-lobe:left", side: 1 },
  { id: "rma", name: "Right middle, front", back: false, lobe: "middle-lobe:right", side: -1 },
  { id: "lla", name: "Left lingula, front", back: false, lobe: "upper-lobe:left", side: 1 },
  { id: "rup", name: "Right upper, back", back: true, lobe: "upper-lobe:right", side: -1 },
  { id: "lup", name: "Left upper, back", back: true, lobe: "upper-lobe:left", side: 1 },
  { id: "rlp", name: "Right base, back", back: true, lobe: "lower-lobe:right", side: -1 },
  { id: "llp", name: "Left base, back", back: true, lobe: "lower-lobe:left", side: 1 },
];

export type Breath = "vesicular" | "bronchial" | "diminished" | "absent" | "tracheal";
export type Added = "fine" | "coarse" | "wheeze" | "monowheeze" | "stridor" | "rhonchi" | "rub";

export type Heard = { breath: Breath; added: Added[]; /** expiration longer than normal */ longExp?: boolean };

export type Condition = {
  id: string;
  name: string;
  group: "Normal" | "Airways" | "Lung tissue" | "Pleura";
  /** What every site hears unless `at` says otherwise. */
  base: Heard;
  at?: Partial<Record<SiteId, Heard>>;
  /** Lobes to colour on the 3D lungs. */
  lobes?: Lobe[];
  /** Pleural space to show: fluid at the base or air over the lung. */
  pleura?: { side: -1 | 1; kind: "fluid" | "air" };
  signs: { label: string; value: string }[];
  causes: string[];
  clue: string;
  best: SiteId;
};

const V: Heard = { breath: "vesicular", added: [] };
const TRACHEA: Heard = { breath: "tracheal", added: [] };

export const CONDITIONS: Condition[] = [
  {
    id: "normal",
    name: "Normal chest",
    group: "Normal",
    base: V,
    at: { trachea: TRACHEA },
    signs: [
      { label: "Breath sounds", value: "Vesicular: soft, low-pitched; inspiration longer than expiration with no gap" },
      { label: "Over the trachea", value: "Tracheal (bronchial) breathing: harsh, both phases equal, a gap between them" },
    ],
    causes: ["Vesicular sound is bronchial sound filtered by air-filled alveoli: the lung muffles the high frequencies."],
    clue: "Bronchial breathing anywhere but over the trachea means sound is being carried by solid lung (consolidation) or just above an effusion.",
    best: "rlp",
  },
  {
    id: "consolidation",
    name: "Consolidation (right lower lobe pneumonia)",
    group: "Lung tissue",
    base: V,
    at: { trachea: TRACHEA, rlp: { breath: "bronchial", added: ["coarse"] } },
    lobes: ["lower-lobe:right"],
    signs: [
      { label: "Trachea", value: "Central" },
      { label: "Expansion", value: "Reduced on the right" },
      { label: "Percussion", value: "Dull" },
      { label: "Breath sounds", value: "Bronchial" },
      { label: "Added", value: "Crackles (coarse to medium)" },
      { label: "Vocal resonance", value: "Increased; whispering pectoriloquy, aegophony" },
    ],
    causes: ["Lobar pneumonia (Streptococcus pneumoniae commonest)", "Tuberculosis (upper lobe)"],
    clue: "Consolidation is the only common cause of increased vocal resonance with dullness: solid lung conducts sound well.",
    best: "rlp",
  },
  {
    id: "effusion",
    name: "Pleural effusion (right)",
    group: "Pleura",
    base: V,
    at: { trachea: TRACHEA, rlp: { breath: "absent", added: [] }, rma: { breath: "diminished", added: [] }, rup: { breath: "bronchial", added: [] } },
    pleura: { side: -1, kind: "fluid" },
    signs: [
      { label: "Trachea", value: "Pushed away if large" },
      { label: "Expansion", value: "Reduced on the right" },
      { label: "Percussion", value: "Stony dull" },
      { label: "Breath sounds", value: "Absent over the fluid; bronchial just above it" },
      { label: "Vocal resonance", value: "Reduced or absent" },
    ],
    causes: ["Transudate: heart failure, cirrhosis, nephrotic syndrome", "Exudate: pneumonia, tuberculosis (commonest in India), cancer, pulmonary embolism"],
    clue: "Light's criteria: exudate if fluid/serum protein over 0.5, fluid/serum LDH over 0.6, or fluid LDH over two-thirds of the upper limit of normal.",
    best: "rlp",
  },
  {
    id: "pneumothorax",
    name: "Pneumothorax (left)",
    group: "Pleura",
    base: V,
    at: { trachea: TRACHEA, lua: { breath: "absent", added: [] }, lla: { breath: "absent", added: [] }, lup: { breath: "absent", added: [] }, llp: { breath: "diminished", added: [] } },
    pleura: { side: 1, kind: "air" },
    signs: [
      { label: "Trachea", value: "Central; pushed away in tension pneumothorax" },
      { label: "Expansion", value: "Reduced on the left" },
      { label: "Percussion", value: "Hyper-resonant" },
      { label: "Breath sounds", value: "Absent or much reduced" },
      { label: "Vocal resonance", value: "Reduced" },
    ],
    causes: ["Primary: tall thin young men, ruptured apical blebs", "Secondary: COPD, asthma, tuberculosis, cystic fibrosis", "Trauma and procedures (central lines, ventilation)"],
    clue: "Tension pneumothorax is a clinical diagnosis: decompress with a needle in the 4th or 5th intercostal space, mid-axillary line (adults), before any X-ray.",
    best: "lua",
  },
  {
    id: "collapse",
    name: "Collapse (right upper lobe)",
    group: "Lung tissue",
    base: V,
    at: { trachea: TRACHEA, rua: { breath: "diminished", added: [] }, rup: { breath: "diminished", added: [] } },
    lobes: ["upper-lobe:right"],
    signs: [
      { label: "Trachea", value: "Pulled towards the collapse" },
      { label: "Expansion", value: "Reduced on the right" },
      { label: "Percussion", value: "Dull" },
      { label: "Breath sounds", value: "Reduced (bronchial if the bronchus stays open)" },
      { label: "Vocal resonance", value: "Reduced" },
    ],
    causes: ["Obstructed bronchus: tumour, mucus plug, foreign body", "After surgery (sputum retention)"],
    clue: "Trachea moves towards a collapse or fibrosis, away from an effusion or tension pneumothorax.",
    best: "rua",
  },
  {
    id: "oedema",
    name: "Pulmonary oedema",
    group: "Lung tissue",
    base: V,
    at: { trachea: TRACHEA, rlp: { breath: "vesicular", added: ["fine"] }, llp: { breath: "vesicular", added: ["fine"] }, rma: { breath: "vesicular", added: ["fine"] } },
    lobes: ["lower-lobe:right", "lower-lobe:left"],
    signs: [
      { label: "Breath sounds", value: "Vesicular" },
      { label: "Added", value: "Fine end-inspiratory crackles at both bases, rising with severity; may wheeze ('cardiac asthma')" },
      { label: "Elsewhere", value: "Raised JVP, S3 gallop, pink frothy sputum, ankle oedema" },
    ],
    causes: ["Left ventricular failure: MI, hypertension, mitral or aortic valve disease", "Fluid overload, renal failure", "Non-cardiogenic: ARDS"],
    clue: "Crackles are alveoli or small airways snapping open: fine and late in inspiration in oedema and fibrosis, coarse and early in bronchiectasis.",
    best: "rlp",
  },
  {
    id: "fibrosis",
    name: "Interstitial lung disease (fibrosis)",
    group: "Lung tissue",
    base: V,
    at: { trachea: TRACHEA, rlp: { breath: "vesicular", added: ["fine", "fine"] }, llp: { breath: "vesicular", added: ["fine", "fine"] }, lla: { breath: "vesicular", added: ["fine"] }, rma: { breath: "vesicular", added: ["fine"] } },
    lobes: ["lower-lobe:right", "lower-lobe:left"],
    signs: [
      { label: "Added", value: "Fine, 'Velcro' end-inspiratory crackles at both bases that do not clear with coughing" },
      { label: "Elsewhere", value: "Clubbing, central cyanosis; restrictive spirometry with a low DLCO" },
    ],
    causes: ["Idiopathic pulmonary fibrosis", "Connective tissue disease (systemic sclerosis, rheumatoid)", "Drugs: amiodarone, methotrexate, bleomycin, nitrofurantoin", "Asbestosis, hypersensitivity pneumonitis"],
    clue: "Lower-zone fibrosis: IPF, asbestosis, connective tissue disease. Upper-zone: TB, silicosis, sarcoidosis, ankylosing spondylitis, ABPA.",
    best: "llp",
  },
  {
    id: "bronchiectasis",
    name: "Bronchiectasis",
    group: "Airways",
    base: V,
    at: { trachea: TRACHEA, llp: { breath: "vesicular", added: ["coarse"] }, rlp: { breath: "vesicular", added: ["coarse"] } },
    lobes: ["lower-lobe:left", "lower-lobe:right"],
    signs: [
      { label: "Added", value: "Coarse, early-inspiratory crackles that shift with coughing; sometimes wheeze" },
      { label: "Elsewhere", value: "Copious purulent sputum, haemoptysis, clubbing" },
    ],
    causes: ["After severe infection (TB, measles, whooping cough)", "Cystic fibrosis (upper lobes)", "Primary ciliary dyskinesia (Kartagener's)", "ABPA (central bronchiectasis)"],
    clue: "HRCT is the test: the 'signet ring' sign, a bronchus wider than its artery.",
    best: "llp",
  },
  {
    id: "asthma",
    name: "Asthma",
    group: "Airways",
    base: { breath: "vesicular", added: ["wheeze"], longExp: true },
    at: { trachea: { breath: "tracheal", added: ["wheeze"], longExp: true } },
    signs: [
      { label: "Breath sounds", value: "Vesicular with prolonged expiration" },
      { label: "Added", value: "Polyphonic expiratory wheeze, everywhere" },
      { label: "Danger", value: "A silent chest in a breathless patient: too little air moving to wheeze" },
    ],
    causes: ["Allergic (atopic), exercise, aspirin and NSAIDs, cold air, viral infection"],
    clue: "Life-threatening asthma: silent chest, cyanosis, PEF under 33%, SpO2 under 92%, a normal or rising PaCO2.",
    best: "rup",
  },
  {
    id: "copd",
    name: "COPD",
    group: "Airways",
    base: { breath: "diminished", added: ["wheeze"], longExp: true },
    at: { trachea: { breath: "tracheal", added: [], longExp: true }, rlp: { breath: "diminished", added: ["wheeze", "coarse"], longExp: true } },
    signs: [
      { label: "Inspection", value: "Barrel chest, pursed lips, use of accessory muscles, tracheal tug" },
      { label: "Percussion", value: "Hyper-resonant; liver dullness pushed down" },
      { label: "Breath sounds", value: "Quiet, with prolonged expiration" },
      { label: "Added", value: "Expiratory wheeze; coarse crackles with secretions" },
    ],
    causes: ["Smoking (and biomass fuel smoke, common in rural India)", "Alpha-1 antitrypsin deficiency: lower-zone panacinar emphysema in the young"],
    clue: "FEV1/FVC under 0.7 after a bronchodilator confirms airflow obstruction.",
    best: "rlp",
  },
  {
    id: "rhonchi",
    name: "Secretions (rhonchi)",
    group: "Airways",
    base: { breath: "vesicular", added: ["rhonchi"] },
    at: { trachea: { breath: "tracheal", added: ["rhonchi"] } },
    signs: [
      { label: "Added", value: "Low-pitched, snoring continuous sounds from mucus in the large airways; they change or clear after a cough" },
    ],
    causes: ["Acute and chronic bronchitis", "Pneumonia", "Poor cough after surgery"],
    clue: "Rhonchi clear with coughing; wheeze from bronchospasm does not.",
    best: "trachea",
  },
  {
    id: "foreign",
    name: "Foreign body (right main bronchus)",
    group: "Airways",
    base: V,
    at: {
      trachea: TRACHEA,
      rua: { breath: "diminished", added: ["monowheeze"] },
      rma: { breath: "diminished", added: ["monowheeze"] },
      rup: { breath: "diminished", added: ["monowheeze"] },
      rlp: { breath: "diminished", added: ["monowheeze"] },
    },
    lobes: ["upper-lobe:right", "middle-lobe:right", "lower-lobe:right"],
    signs: [
      { label: "Breath sounds", value: "Reduced on the affected side" },
      { label: "Added", value: "Monophonic (single-note) wheeze over that side" },
      { label: "X-ray", value: "Air trapping: the affected side stays hyperlucent on expiration" },
    ],
    causes: ["Peanuts and seeds in toddlers", "The right main bronchus is wider, shorter and more vertical"],
    clue: "A sudden choking episode then a one-sided monophonic wheeze in a child: rigid bronchoscopy.",
    best: "rma",
  },
  {
    id: "stridor",
    name: "Stridor (upper airway)",
    group: "Airways",
    base: { breath: "vesicular", added: ["stridor"] },
    at: { trachea: { breath: "tracheal", added: ["stridor", "stridor"] } },
    signs: [
      { label: "Added", value: "Harsh, high-pitched, inspiratory; loudest over the neck and carried down to the chest" },
      { label: "Where", value: "Inspiratory: at or above the cords. Biphasic: subglottis or trachea. Expiratory: lower trachea" },
    ],
    causes: ["Children: croup (steeple sign), epiglottitis (thumb sign), foreign body, laryngomalacia (commonest congenital)", "Adults: laryngeal cancer, anaphylaxis, after thyroid surgery (bilateral recurrent laryngeal palsy)"],
    clue: "Suspected epiglottitis: do not examine the throat; keep the child calm and secure the airway in theatre.",
    best: "trachea",
  },
  {
    id: "rub",
    name: "Pleural rub",
    group: "Pleura",
    base: V,
    at: { trachea: TRACHEA, llp: { breath: "vesicular", added: ["rub"] }, lla: { breath: "vesicular", added: ["rub"] } },
    signs: [
      { label: "Added", value: "Creaking, leathery sound in both phases, loudest at end-inspiration; localised; does not clear with a cough" },
      { label: "With it", value: "Pleuritic chest pain on the same spot" },
    ],
    causes: ["Pneumonia", "Pulmonary embolism with infarction", "SLE and rheumatoid", "Uraemia"],
    clue: "A rub goes when fluid separates the pleura: as an effusion grows, the rub disappears.",
    best: "llp",
  },
];

export const conditionById = (id: string) => CONDITIONS.find((c) => c.id === id) ?? CONDITIONS[0];
export const heardAt = (c: Condition, site: SiteId): Heard => c.at?.[site] ?? (site === "trachea" ? { ...TRACHEA, added: c.base.added, longExp: c.base.longExp } : c.base);

export const BREATH_NAME: Record<Breath, string> = {
  vesicular: "Vesicular",
  bronchial: "Bronchial",
  diminished: "Reduced vesicular",
  absent: "Absent",
  tracheal: "Tracheal",
};
export const ADDED_NAME: Record<Added, string> = {
  fine: "fine end-inspiratory crackles",
  coarse: "coarse crackles",
  wheeze: "polyphonic expiratory wheeze",
  monowheeze: "monophonic wheeze",
  stridor: "inspiratory stridor",
  rhonchi: "rhonchi",
  rub: "pleural rub",
};

/** Relative loudness (0–1) of the breath sound through one cycle, for the phonogram. */
export function breathEnvelope(h: Heard, t: number): number {
  const level = h.breath === "absent" ? 0 : h.breath === "diminished" ? 0.35 : h.breath === "vesicular" ? 0.65 : 1;
  const expLen = h.breath === "bronchial" || h.breath === "tracheal" || h.longExp ? 2.2 : 0.8;
  const gap = h.breath === "bronchial" || h.breath === "tracheal" ? 0.18 : 0;
  if (t < INSP) return level * Math.min(1, t / 0.4) * (t > INSP - 0.15 ? (INSP - t) / 0.15 : 1);
  const e = t - INSP - gap;
  if (e < 0 || e > expLen) return 0;
  const expLevel = h.breath === "vesicular" || h.breath === "diminished" ? 0.45 : 1;
  return level * expLevel * Math.min(1, e / 0.15) * (1 - e / expLen);
}
