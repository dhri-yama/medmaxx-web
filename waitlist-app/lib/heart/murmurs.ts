// Heart sounds and murmurs: for each lesion, the sounds and murmur through one cardiac cycle,
// where it is loudest, how manoeuvres change it, and the left heart pressures and volume that
// draw the Wiggers diagram and the pressure-volume loop. Times are seconds after the R wave at
// 72 beats a minute (cycle 0.833 s). DRAFT clinical content: every entry needs a doctor's or
// teacher's sign-off before launch.

export const RR = 60 / 72;

export type SiteId = "aortic" | "pulmonary" | "tricuspid" | "mitral";
export const SITES: { id: SiteId; name: string; where: string; cm: [number, number, number] }[] = [
  { id: "aortic", name: "Aortic", where: "Right 2nd intercostal space, at the sternal edge", cm: [-3.4, 49.2, 9.6] },
  { id: "pulmonary", name: "Pulmonary", where: "Left 2nd intercostal space, at the sternal edge", cm: [3.4, 49.2, 9.6] },
  { id: "tricuspid", name: "Tricuspid", where: "Left lower sternal edge, 4th–5th space", cm: [2.9, 41.6, 10.1] },
  { id: "mitral", name: "Mitral (apex)", where: "Left 5th intercostal space, midclavicular line", cm: [8.6, 40.4, 7.4] },
];

export type Breath = "out" | "in";
export type Move = "rest" | "handgrip" | "valsalva" | "squat";
export const MOVES: { id: Move; name: string; what: string }[] = [
  { id: "rest", name: "At rest", what: "" },
  { id: "handgrip", name: "Handgrip", what: "Raises afterload" },
  { id: "valsalva", name: "Valsalva", what: "Cuts venous return (preload)" },
  { id: "squat", name: "Squat", what: "Raises preload and afterload" },
];

type Shape = "diamond" | "plateau" | "decresc" | "cresc" | "continuous" | "rumble";
type Pitch = "low" | "mid" | "high";
export type Murmur = { from: number; to: number; shape: Shape; pitch: Pitch; loud: number; peak?: number };
export type Snap = { at: number; kind: "S1" | "A2" | "P2" | "S3" | "S4" | "OS" | "click"; loud: number };

type Pressures = {
  lvPeak: number;
  aoPeak: number;
  aoDia: number;
  lvEdp: number;
  laSys: number;
  laDia: number;
  vWave: number;
  aWave: number;
  tardus?: boolean;
  bifid?: boolean;
  edv: number;
  esv: number;
  /** Mitral regurgitation: volume falls before the aortic valve opens. */
  mrLeak?: boolean;
  /** Aortic regurgitation: volume rises before the mitral valve opens. */
  arLeak?: boolean;
  slowFill?: boolean;
};

export type Lesion = {
  id: string;
  name: string;
  short: string;
  timing: string;
  best: SiteId;
  /** Loudness at the other posts, 0–1. */
  spread: Partial<Record<SiteId, number>>;
  radiates: string;
  character: string;
  p: Pressures;
  s1: number;
  a2: number;
  extra: Snap["kind"][];
  /** Second sound split: "normal" widens on breathing in; "fixed" does not change; "single" never splits. */
  split: "normal" | "fixed" | "single" | "wide";
  murmurs: Murmur[];
  /** How each manoeuvre changes loudness (×), and the click time for prolapse. */
  moves: Partial<Record<Move, number>>;
  breathIn?: number;
  pulse: string;
  findings: string[];
  causes: string[];
  clue: string;
  vignette: string;
  /** For the 3D heart: where to mark it. */
  mark: { at: string[]; lift?: number; text: string } | null;
};

const NORMAL_P: Pressures = { lvPeak: 120, aoPeak: 118, aoDia: 80, lvEdp: 10, laSys: 5, laDia: 7, vWave: 12, aWave: 4, edv: 120, esv: 50 };

export const LESIONS: Lesion[] = [
  {
    id: "normal",
    name: "Normal heart sounds",
    short: "Normal",
    timing: "S1 and S2, no murmur",
    best: "mitral",
    spread: { aortic: 1, pulmonary: 1, tricuspid: 1 },
    radiates: "",
    character: "Lub (S1, mitral and tricuspid shutting) and dub (S2, aortic then pulmonary shutting).",
    p: NORMAL_P,
    s1: 1,
    a2: 1,
    extra: [],
    split: "normal",
    murmurs: [],
    moves: {},
    pulse: "Normal volume and upstroke; blood pressure about 120/80.",
    findings: [
      "S1 is loudest at the apex; S2 is loudest at the base (aortic and pulmonary areas).",
      "Physiological splitting: breathing in draws more blood into the right heart, so the pulmonary valve shuts later and S2 splits into A2 then P2. Breathing out, the split closes.",
      "Systole (S1 to S2) is shorter than diastole at normal rates.",
    ],
    causes: [],
    clue: "Inspiration widens the split of S2 because P2 is delayed. Splitting is best heard at the pulmonary area.",
    vignette: "",
    mark: null,
  },
  {
    id: "as",
    name: "Aortic stenosis",
    short: "AS",
    timing: "Ejection systolic, crescendo–decrescendo",
    best: "aortic",
    spread: { pulmonary: 0.55, tricuspid: 0.4, mitral: 0.55 },
    radiates: "To both carotids",
    character: "Harsh, rasping, peaks later as it gets worse.",
    p: { ...NORMAL_P, lvPeak: 185, aoPeak: 108, aoDia: 78, lvEdp: 18, aWave: 8, edv: 125, esv: 55, tardus: true },
    s1: 1,
    a2: 0.35,
    extra: ["S4"],
    split: "single",
    murmurs: [{ from: 0.1, to: 0.34, shape: "diamond", pitch: "mid", loud: 1, peak: 0.66 }],
    moves: { handgrip: 0.7, valsalva: 0.6, squat: 1.25 },
    pulse: "Slow-rising, low-volume pulse (pulsus parvus et tardus); narrow pulse pressure.",
    findings: [
      "Ejection systolic murmur at the right 2nd space, radiating to the carotids.",
      "A soft or absent A2 and a late-peaking murmur mean severe stenosis.",
      "S4 from a stiff, thick left ventricle; heaving, undisplaced apex beat.",
      "On the Wiggers diagram, left ventricular pressure is far above aortic pressure in systole: the gradient.",
    ],
    causes: ["Calcific degeneration (elderly)", "Bicuspid aortic valve (younger, with an ejection click)", "Rheumatic heart disease (with mitral disease)"],
    clue: "Triad of severe AS: angina, syncope on exertion, breathlessness. Heyde's syndrome: AS with bleeding from angiodysplasia.",
    vignette: "A 74-year-old man faints while climbing stairs. He has a slow-rising pulse and a harsh murmur at the right upper sternal edge that radiates to his neck; A2 is barely heard.",
    mark: { at: ["aortic-valve:c"], text: "Stenosed aortic valve" },
  },
  {
    id: "ar",
    name: "Aortic regurgitation",
    short: "AR",
    timing: "Early diastolic, decrescendo",
    best: "tricuspid",
    spread: { aortic: 0.75, pulmonary: 0.5, mitral: 0.45 },
    radiates: "Down the left sternal edge; best sitting forward, breath held out",
    character: "High-pitched, blowing; use the diaphragm.",
    p: { ...NORMAL_P, lvPeak: 165, aoPeak: 162, aoDia: 45, lvEdp: 24, edv: 210, esv: 80, arLeak: true },
    s1: 0.85,
    a2: 0.7,
    extra: ["S3"],
    split: "normal",
    murmurs: [
      { from: 0.37, to: 0.72, shape: "decresc", pitch: "high", loud: 0.9 },
      { from: 0.1, to: 0.32, shape: "diamond", pitch: "mid", loud: 0.35 },
    ],
    moves: { handgrip: 1.4, valsalva: 0.6, squat: 1.25 },
    pulse: "Collapsing (water-hammer) pulse; wide pulse pressure, for example 160/45.",
    findings: [
      "Early diastolic murmur at the left sternal edge (3rd–4th space; Erb's point), loudest sitting forward in expiration.",
      "A flow murmur in systole from the large stroke volume; Austin Flint mid-diastolic rumble at the apex in severe AR.",
      "Displaced, hyperdynamic apex beat. Signs of the wide pulse pressure: Corrigan's, de Musset's, Quincke's, Duroziez's, Traube's.",
      "On the PV loop there is no true isovolumic relaxation: the ventricle fills from the aorta as soon as the aortic valve shuts.",
    ],
    causes: ["Aortic root dilatation: Marfan's, hypertension, syphilitic aortitis, ankylosing spondylitis", "Bicuspid valve", "Rheumatic heart disease", "Infective endocarditis (acute AR)"],
    clue: "Handgrip makes AR louder (more afterload, more backflow). Austin Flint murmur: mimics MS, but S1 is not loud and there is no opening snap.",
    vignette: "A tall 30-year-old man with long fingers has a pulse that bounds and collapses, his head nods with each beat, and a soft blowing diastolic murmur is heard at the left sternal edge when he leans forward.",
    mark: { at: ["aortic-valve:c"], text: "Leaking aortic valve" },
  },
  {
    id: "ms",
    name: "Mitral stenosis",
    short: "MS",
    timing: "Mid-diastolic rumble with presystolic accentuation",
    best: "mitral",
    spread: { tricuspid: 0.35, aortic: 0.15, pulmonary: 0.25 },
    radiates: "Localised to the apex; best with the bell, patient turned on the left side",
    character: "Low-pitched rumble after an opening snap; loud S1.",
    p: { ...NORMAL_P, laSys: 20, laDia: 24, vWave: 30, aWave: 7, lvEdp: 7, edv: 90, esv: 40, slowFill: true },
    s1: 1.5,
    a2: 1,
    extra: ["OS"],
    split: "normal",
    murmurs: [
      { from: 0.43, to: 0.66, shape: "rumble", pitch: "low", loud: 0.85 },
      { from: RR - 0.13, to: RR + 0.035, shape: "cresc", pitch: "low", loud: 0.8 },
    ],
    moves: { handgrip: 1.1, valsalva: 0.6, squat: 1.2 },
    pulse: "Normal or low volume; often irregularly irregular (atrial fibrillation), which removes the presystolic accentuation.",
    findings: [
      "Loud S1 (the mitral cusps shut from wide open), then an opening snap after S2 and a low rumble in mid-diastole.",
      "The tighter the stenosis, the shorter the gap from A2 to the opening snap and the longer the rumble.",
      "Presystolic accentuation needs atrial contraction: it is lost in atrial fibrillation.",
      "On the Wiggers diagram, left atrial pressure stays above left ventricular pressure through diastole: the gradient.",
    ],
    causes: ["Rheumatic heart disease (by far the commonest, especially in India)", "Mitral annular calcification (elderly)", "Lutembacher's syndrome: MS with an ASD"],
    clue: "Malar flush, atrial fibrillation, loud S1, opening snap and a rumble at the apex: rheumatic MS. Ortner's syndrome: hoarseness from a big left atrium pressing on the left recurrent laryngeal nerve.",
    vignette: "A 28-year-old woman, breathless in her second pregnancy, has flushed cheeks and an irregular pulse. At the apex, with her lying on her left side, there is a loud S1, a snap after S2 and a low rumble.",
    mark: { at: ["mitral-valve:c"], text: "Narrowed mitral valve" },
  },
  {
    id: "mr",
    name: "Mitral regurgitation",
    short: "MR",
    timing: "Pansystolic (holosystolic)",
    best: "mitral",
    spread: { tricuspid: 0.5, aortic: 0.25, pulmonary: 0.3 },
    radiates: "To the left axilla",
    character: "High-pitched, blowing, even in loudness from S1 to S2.",
    p: { ...NORMAL_P, aoPeak: 112, lvPeak: 114, laSys: 10, laDia: 13, vWave: 42, edv: 170, esv: 55, mrLeak: true },
    s1: 0.5,
    a2: 0.9,
    extra: ["S3"],
    split: "wide",
    murmurs: [{ from: 0.045, to: 0.375, shape: "plateau", pitch: "high", loud: 0.9 }],
    moves: { handgrip: 1.4, valsalva: 0.6, squat: 1.25 },
    pulse: "Normal volume, brisk; atrial fibrillation is common.",
    findings: [
      "Pansystolic murmur at the apex radiating to the axilla; soft S1; S3 from the large volume returning in diastole.",
      "Displaced, thrusting apex beat.",
      "On the Wiggers diagram, a giant v wave in the left atrium.",
      "On the PV loop there is no true isovolumic contraction: blood leaks back into the atrium as soon as the ventricle squeezes.",
    ],
    causes: ["Mitral valve prolapse", "Rheumatic heart disease", "Ischaemic: papillary muscle dysfunction or rupture after an inferior MI (acute MR)", "Dilated left ventricle (functional MR)", "Infective endocarditis"],
    clue: "Acute MR after an MI (papillary muscle rupture) causes sudden pulmonary oedema with a soft, short murmur.",
    vignette: "Five days after an inferior myocardial infarction, a man becomes suddenly breathless with crackles at both bases and a new pansystolic murmur at the apex radiating to the axilla.",
    mark: { at: ["mitral-valve:c"], text: "Leaking mitral valve" },
  },
  {
    id: "mvp",
    name: "Mitral valve prolapse",
    short: "MVP",
    timing: "Mid-systolic click, then a late systolic murmur",
    best: "mitral",
    spread: { tricuspid: 0.4, aortic: 0.15, pulmonary: 0.2 },
    radiates: "To the axilla",
    character: "A click in mid-systole as the leaflet snaps back, then a short high-pitched murmur to S2.",
    p: { ...NORMAL_P, vWave: 18 },
    s1: 1,
    a2: 1,
    extra: ["click"],
    split: "normal",
    murmurs: [{ from: 0.21, to: 0.37, shape: "cresc", pitch: "high", loud: 0.7 }],
    moves: { handgrip: 0.8, valsalva: 1.35, squat: 0.7 },
    pulse: "Normal.",
    findings: [
      "Mid-systolic click, then a late systolic murmur at the apex.",
      "Valsalva or standing (smaller ventricle) brings the click and murmur earlier and makes the murmur longer; squatting moves them later.",
    ],
    causes: ["Myxomatous degeneration (primary)", "Marfan's and Ehlers–Danlos syndromes", "Polycystic kidney disease"],
    clue: "MVP and HOCM are the two murmurs that get louder with Valsalva and softer with squatting.",
    vignette: "A slim 22-year-old woman with palpitations has a click in mid-systole followed by a short murmur at the apex; on standing, the click moves closer to S1.",
    mark: { at: ["mitral-valve:c"], text: "Prolapsing mitral leaflet" },
  },
  {
    id: "vsd",
    name: "Ventricular septal defect",
    short: "VSD",
    timing: "Pansystolic",
    best: "tricuspid",
    spread: { mitral: 0.6, pulmonary: 0.5, aortic: 0.35 },
    radiates: "Across the precordium; often with a thrill",
    character: "Harsh; the smaller the hole, the louder the murmur.",
    p: { ...NORMAL_P, edv: 150, esv: 55, vWave: 16 },
    s1: 0.9,
    a2: 1,
    extra: ["S3"],
    split: "wide",
    murmurs: [{ from: 0.045, to: 0.375, shape: "plateau", pitch: "mid", loud: 1 }],
    moves: { handgrip: 1.35, valsalva: 0.6, squat: 1.2 },
    pulse: "Normal.",
    findings: [
      "Harsh pansystolic murmur at the left lower sternal edge, often with a thrill.",
      "A small muscular VSD is loud (maladie de Roger) but harmless; a big one is quieter and causes heart failure.",
      "Untreated, raised pulmonary pressure can reverse the shunt (Eisenmenger syndrome): the murmur fades and cyanosis appears.",
    ],
    causes: ["Commonest congenital heart defect", "Down's syndrome, fetal alcohol syndrome", "Septal rupture after a myocardial infarction"],
    clue: "Commonest congenital heart disease. Small defects shout, large defects whisper.",
    vignette: "A healthy 6-month-old baby has a loud harsh pansystolic murmur with a thrill at the left lower sternal edge.",
    mark: { at: ["left-ventricle:c", "right-ventricle:c"], text: "Hole in the ventricular septum" },
  },
  {
    id: "asd",
    name: "Atrial septal defect",
    short: "ASD",
    timing: "Fixed wide split S2, with a soft pulmonary flow murmur",
    best: "pulmonary",
    spread: { tricuspid: 0.6, aortic: 0.45, mitral: 0.35 },
    radiates: "",
    character: "The split of S2 is wide and does not change with breathing.",
    p: NORMAL_P,
    s1: 1,
    a2: 1,
    extra: [],
    split: "fixed",
    murmurs: [{ from: 0.1, to: 0.3, shape: "diamond", pitch: "mid", loud: 0.45 }],
    moves: { valsalva: 0.7 },
    pulse: "Normal.",
    findings: [
      "Fixed, wide splitting of S2: the left-to-right shunt keeps the right heart full whatever the breathing.",
      "Ejection systolic flow murmur at the pulmonary area; the hole itself makes no murmur.",
      "ECG: right bundle branch block with right axis deviation (ostium secundum) or left axis (ostium primum).",
    ],
    causes: ["Ostium secundum (commonest)", "Ostium primum (Down's syndrome)", "Holt–Oram syndrome (with upper limb defects)"],
    clue: "Fixed split S2 means ASD. Paradoxical embolism: a clot from the legs crossing to the brain.",
    vignette: "A 25-year-old woman has a soft systolic murmur at the left upper sternal edge, and S2 is widely split whether she breathes in or out.",
    mark: { at: ["left-atrium:c", "right-atrium:c"], text: "Hole in the atrial septum" },
  },
  {
    id: "pda",
    name: "Patent ductus arteriosus",
    short: "PDA",
    timing: "Continuous 'machinery' murmur",
    best: "pulmonary",
    spread: { aortic: 0.55, tricuspid: 0.45, mitral: 0.3 },
    radiates: "Below the left clavicle and to the back",
    character: "Continuous through S2, loudest at S2, like machinery.",
    p: { ...NORMAL_P, aoPeak: 132, lvPeak: 134, aoDia: 52, edv: 160, esv: 60 },
    s1: 1,
    a2: 0.9,
    extra: [],
    split: "normal",
    murmurs: [{ from: 0.05, to: RR, shape: "continuous", pitch: "mid", loud: 0.9 }],
    moves: { handgrip: 1.3, valsalva: 0.6 },
    pulse: "Collapsing pulse; wide pulse pressure.",
    findings: [
      "Continuous machinery murmur below the left clavicle, peaking at S2.",
      "Wide pulse pressure from the aortic run-off into the pulmonary artery.",
      "With Eisenmenger reversal: differential cyanosis, blue toes with pink fingers.",
    ],
    causes: ["Prematurity", "Congenital rubella", "High altitude births"],
    clue: "Closed with indomethacin or ibuprofen (prostaglandin inhibitors); kept open with prostaglandin E1 when the circulation depends on it.",
    vignette: "A premature baby has bounding pulses and a continuous murmur heard below the left clavicle, loudest around the second heart sound.",
    mark: { at: ["pulmonary-valve:c", "aortic-valve:c"], lift: 0.35, text: "Open ductus arteriosus" },
  },
  {
    id: "hocm",
    name: "Hypertrophic obstructive cardiomyopathy",
    short: "HOCM",
    timing: "Ejection systolic, at the left sternal edge",
    best: "tricuspid",
    spread: { aortic: 0.6, mitral: 0.7, pulmonary: 0.4 },
    radiates: "Not to the carotids",
    character: "Harsh crescendo–decrescendo, often with MR at the apex.",
    p: { ...NORMAL_P, lvPeak: 175, aoPeak: 120, lvEdp: 18, aWave: 9, edv: 100, esv: 25, bifid: true },
    s1: 1,
    a2: 1,
    extra: ["S4"],
    split: "normal",
    murmurs: [{ from: 0.1, to: 0.34, shape: "diamond", pitch: "mid", loud: 0.9, peak: 0.6 }],
    moves: { handgrip: 0.65, valsalva: 1.6, squat: 0.6 },
    pulse: "Jerky, bisferiens pulse: spike and dome on the aortic trace.",
    findings: [
      "Ejection systolic murmur at the left sternal edge that does not radiate to the carotids.",
      "Louder with Valsalva and standing (smaller ventricle, more obstruction); softer with squatting and handgrip.",
      "S4 and a double apical impulse.",
    ],
    causes: ["Autosomal dominant mutation of sarcomere proteins (beta-myosin heavy chain)", "Friedreich's ataxia"],
    clue: "Commonest cause of sudden death in young athletes. Avoid nitrates and diuretics; give beta-blockers.",
    vignette: "A 19-year-old footballer collapses during a match. His father died suddenly at 35. He has a murmur at the left sternal edge that gets louder when he strains.",
    mark: { at: ["left-ventricle:c", "right-ventricle:c"], lift: 0.15, text: "Thick septum blocks the outflow" },
  },
];

export const lesionById = (id: string) => LESIONS.find((l) => l.id === id) ?? LESIONS[0];

/* ---------------------------------------------------------------- sounds */

const mod = (t: number) => ((t % RR) + RR) % RR;
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** Loudness factor for a lesion at a listening post with a manoeuvre. */
export function gainAt(l: Lesion, site: SiteId, move: Move, breath: Breath) {
  const where = site === l.best ? 1 : (l.spread[site] ?? 0.3);
  const m = l.moves[move] ?? 1;
  // Left-sided murmurs are a little louder breathing out.
  const b = breath === "out" ? 1.05 : 0.95;
  return where * m * b;
}

/** The sounds in one cycle, with times adjusted for breathing and manoeuvres. */
export function snaps(l: Lesion, move: Move, breath: Breath): Snap[] {
  const out: Snap[] = [{ at: 0.045, kind: "S1", loud: l.s1 }];
  const a2 = 0.36;
  out.push({ at: a2, kind: "A2", loud: l.a2 });
  const gap = l.split === "single" ? 0 : l.split === "fixed" ? 0.06 : l.split === "wide" ? (breath === "in" ? 0.07 : 0.04) : breath === "in" ? 0.05 : 0.012;
  if (gap > 0) out.push({ at: a2 + gap, kind: "P2", loud: 0.7 });
  if (l.extra.includes("OS")) out.push({ at: a2 + 0.07, kind: "OS", loud: 0.75 });
  if (l.extra.includes("S3")) out.push({ at: 0.53, kind: "S3", loud: 0.55 });
  if (l.extra.includes("S4")) out.push({ at: RR - 0.075, kind: "S4", loud: 0.5 });
  if (l.extra.includes("click")) out.push({ at: clickAt(move), kind: "click", loud: 0.8 });
  return out;
}

const clickAt = (move: Move) => (move === "valsalva" ? 0.14 : move === "squat" ? 0.26 : move === "handgrip" ? 0.24 : 0.2);

/** Murmurs, with prolapse moving with the click. */
export function murmursOf(l: Lesion, move: Move): Murmur[] {
  if (l.id !== "mvp") return l.murmurs;
  const c = clickAt(move) + 0.01;
  return l.murmurs.map((m) => ({ ...m, from: c }));
}

/** Murmur loudness 0–1 at time u in the cycle. */
export function murmurAt(m: Murmur, u: number) {
  let t = u;
  if (m.to > RR && t < m.to - RR) t += RR;
  if (t < m.from || t > m.to) return 0;
  const s = (t - m.from) / (m.to - m.from);
  const pk = m.peak ?? 0.45;
  switch (m.shape) {
    case "diamond":
      return s < pk ? s / pk : (1 - s) / (1 - pk);
    case "plateau":
      return smooth(s * 12) * smooth((1 - s) * 12);
    case "decresc":
      return smooth(s * 10) * Math.pow(1 - s, 1.2);
    case "cresc":
      return Math.pow(s, 1.4) * smooth((1 - s) * 30);
    case "rumble":
      return smooth(s * 6) * (1 - 0.65 * s);
    case "continuous": {
      const peakAt = (0.37 - m.from) / (m.to - m.from);
      return 0.25 + 0.75 * (s < peakAt ? Math.pow(s / peakAt, 1.3) : Math.pow((1 - s) / (1 - peakAt), 1.6));
    }
  }
}

/* ---------------------------------------------------------------- pressures and volume */

/** Left ventricular, aortic and left atrial pressure (mmHg) and LV volume (ml) at time u after R. */
export function haemo(l: Lesion, uIn: number) {
  const p = l.p;
  const u = mod(uIn);
  const avo = 0.09;
  const avc = 0.36;
  const mvo = l.p.laDia > 15 ? 0.42 : 0.44;
  const ej = (s: number) => Math.pow(Math.sin(Math.PI * s), 0.8) * (1 - 0.15 * s);
  const aoEj = (s: number) => {
    const ss = p.tardus ? Math.pow(s, 1.7) : s;
    const base = ej(ss);
    return p.bifid ? base * (1 - 0.3 * Math.exp(-Math.pow((s - 0.48) / 0.1, 2))) : base;
  };
  // Aorta.
  const notch = p.aoDia + (p.aoPeak - p.aoDia) * 0.55;
  let ao: number;
  if (u >= avo && u < avc) ao = p.aoDia + (p.aoPeak - p.aoDia) * aoEj((u - avo) / (avc - avo)) + (notch - p.aoDia) * smooth((u - avo) / (avc - avo)) * 0.6;
  else {
    const since = u >= avc ? u - avc : u + RR - avc;
    const span = RR - (avc - avo);
    const dip = since < 0.03 ? -5 * Math.sin((Math.PI * since) / 0.03) : 0;
    const start = p.aoDia + (p.aoPeak - p.aoDia) * aoEj(0.999) + (notch - p.aoDia) * 0.6;
    ao = p.aoDia + (start - p.aoDia) * (1 - Math.pow(since / span, p.arLeak ? 0.55 : 0.8)) + dip;
  }
  // Left atrium.
  let la: number;
  if (u < mvo) la = p.laSys + (p.vWave - p.laSys) * Math.pow(u / mvo, 2.2) + 2 * Math.exp(-Math.pow((u - 0.06) / 0.015, 2));
  else la = p.laDia + (p.vWave - p.laDia) * Math.exp(-(u - mvo) / 0.04);
  la += p.aWave * Math.exp(-Math.pow((u - (RR - 0.08)) / 0.03, 2)) + p.aWave * Math.exp(-Math.pow((u + 0.08 - 0) / 0.03, 2)) * 0.6;
  // Left ventricle.
  let lv: number;
  const edp = p.lvEdp;
  if (u < 0.04) lv = edp;
  else if (u < avo) lv = edp + (p.aoDia - edp + 1) * smooth((u - 0.04) / (avo - 0.04));
  else if (u < avc) lv = Math.max(ao + 1, p.aoDia + (p.lvPeak - p.aoDia) * ej((u - avo) / (avc - avo)) + 6 * (1 - (u - avo) / (avc - avo)));
  else if (u < mvo) {
    const from = p.aoDia + (p.aoPeak - p.aoDia) * 0.35;
    lv = from + (4 - from) * smooth((u - avc) / (mvo - avc));
  } else {
    const s = (u - mvo) / (RR - mvo);
    const fill = p.arLeak ? 4 + (edp - 4) * Math.pow(s, 0.8) : 3 + (edp - 3 - p.aWave * 0.5) * smooth(s * 1.2);
    lv = fill + p.aWave * 0.6 * Math.exp(-Math.pow((u - (RR - 0.06)) / 0.03, 2));
    if (l.p.slowFill) lv = Math.min(lv, la - 3 * (1 - s));
  }
  // Volume.
  const sv = p.edv - p.esv;
  let v: number;
  if (u < 0.04) v = p.edv;
  else if (u < avo) v = p.mrLeak ? p.edv - sv * 0.12 * smooth((u - 0.04) / (avo - 0.04)) : p.edv;
  else if (u < avc) {
    const s = (u - avo) / (avc - avo);
    const start = p.mrLeak ? p.edv - sv * 0.12 : p.edv;
    v = start - (start - p.esv) * (1 - Math.pow(1 - s, 1.7));
  } else if (u < mvo) v = p.arLeak ? p.esv + sv * 0.12 * smooth((u - avc) / (mvo - avc)) : p.esv;
  else {
    const s = (u - mvo) / (RR - mvo);
    const start = p.arLeak ? p.esv + sv * 0.12 : p.esv;
    const early = p.slowFill ? s * 0.85 : (1 - Math.exp(-s * 6)) * 0.82;
    const kick = 0.15 * smooth((s - 0.82) / 0.18);
    v = start + (p.edv - start) * Math.min(1, early + kick);
  }
  return { lv, ao, la, v };
}

/** The phase of the cycle at u, for the caption. */
export function phaseAt(l: Lesion, uIn: number) {
  const u = mod(uIn);
  const mvo = l.p.laDia > 15 ? 0.42 : 0.44;
  if (u < 0.04) return "Atrial contraction";
  if (u < 0.09) return "Isovolumic contraction";
  if (u < 0.36) return "Ejection";
  if (u < mvo) return "Isovolumic relaxation";
  if (u < RR - 0.12) return "Ventricular filling";
  return "Atrial contraction";
}
