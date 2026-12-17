// Heart rhythms for the beating heart and ECG simulator. Each rhythm makes a timeline of
// electrical events (P waves and QRS complexes, with their shape), from which the lead II trace
// is drawn and the 3D heart is moved: atria contract after each P, ventricles after each QRS.
// DRAFT clinical content, pending review by a physician before launch.

export type Beat = {
  /** P wave time (s), or null when there is none. */
  p: number | null;
  /** QRS time (s, the R peak), or null for a P that is not conducted. */
  r: number | null;
  /** QRS shape. */
  qrs: "narrow" | "wide" | "delta" | "wideK" | "rbbb" | "lbbb";
  /** T wave shape. */
  t: "normal" | "inverted" | "peaked" | "none";
  /** ST segment shift, mV. */
  st: number;
  /** Where the impulse started, for the 3D conduction view. */
  from: "sa" | "atrium" | "av" | "ventricle";
};

export type Background = "none" | "fib" | "flutter" | "vf" | "wander";

export type Rhythm = {
  id: string;
  name: string;
  group: "Sinus" | "Atrial" | "AV block" | "Ventricular" | "Pattern";
  /** Heart rate shown, beats per minute ("—" when it cannot be counted). */
  rate: string;
  background: Background;
  /** One loop of beats; the timeline repeats it. */
  loop: () => { beats: Beat[]; length: number };
  features: { label: string; value: string }[];
  causes: string[];
  treatment: string[];
  clue: string;
  /** Wall to colour as injured, for infarcts. */
  injury?: "anterior" | "inferior";
  /** Extra path drawn in the 3D view. */
  path?: "accessory" | "flutter";
  /** Whole-ECG change the 12-lead shows (voltage, diffuse ST, U waves). */
  pattern?: "lvh" | "pericarditis" | "hypok";
  /** The lead the single strip shows (default II): STEMI is read in its own territory. */
  strip?: Lead;
  noQuiz?: boolean;
};

/* ---------------------------------------------------------------- leads */

export const LEADS = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"] as const;
export type Lead = (typeof LEADS)[number];

/** Normal wave sizes in each lead (mV): P, Q, R, S, T, and the polarity of a wide complex that
 *  spreads from the left ventricle (LBBB, most VT and ventricular ectopics). Lead II matches the
 *  single strip. Frontal axis about +60°; chest leads go from rS in V1 to qR in V6. */
const NORMAL: Record<Lead, { p: number; q: number; r: number; s: number; t: number; wide: number }> = {
  I: { p: 0.1, q: -0.05, r: 0.7, s: -0.1, t: 0.25, wide: 0.9 },
  II: { p: 0.15, q: -0.1, r: 1.1, s: -0.28, t: 0.3, wide: 1 },
  III: { p: 0.05, q: -0.05, r: 0.5, s: -0.22, t: 0.1, wide: 0.2 },
  aVR: { p: -0.12, q: 0, r: 0.12, s: -0.8, t: -0.25, wide: -0.9 },
  aVL: { p: 0.03, q: -0.03, r: 0.35, s: -0.25, t: 0.1, wide: 0.6 },
  aVF: { p: 0.1, q: -0.05, r: 0.8, s: -0.25, t: 0.2, wide: 0.6 },
  V1: { p: 0.07, q: 0, r: 0.2, s: -1.0, t: -0.1, wide: -1.1 },
  V2: { p: 0.06, q: 0, r: 0.4, s: -1.3, t: 0.4, wide: -1.0 },
  V3: { p: 0.06, q: 0, r: 0.8, s: -0.8, t: 0.45, wide: -0.4 },
  V4: { p: 0.06, q: -0.05, r: 1.3, s: -0.5, t: 0.45, wide: 0.5 },
  V5: { p: 0.06, q: -0.08, r: 1.4, s: -0.25, t: 0.4, wide: 1.0 },
  V6: { p: 0.06, q: -0.08, r: 1.1, s: -0.1, t: 0.3, wide: 1.0 },
};

/** ST shift (mV) by lead for each injury, reciprocal changes included. */
const ST: Record<"anterior" | "inferior" | "pericarditis", Partial<Record<Lead, number>>> = {
  anterior: { I: 0.08, aVL: 0.12, II: -0.03, III: -0.12, aVF: -0.08, V1: 0.2, V2: 0.38, V3: 0.38, V4: 0.3, V5: 0.12 },
  inferior: { II: 0.28, III: 0.36, aVF: 0.32, I: -0.1, aVL: -0.2, aVR: -0.08, V1: -0.04, V2: -0.1, V5: 0.04, V6: 0.08 },
  pericarditis: { I: 0.12, II: 0.18, III: 0.08, aVL: 0.06, aVF: 0.14, aVR: -0.12, V2: 0.15, V3: 0.18, V4: 0.18, V5: 0.16, V6: 0.14 },
};
const LEFT = new Set<Lead>(["I", "aVL", "V5", "V6"]);

/* ---------------------------------------------------------------- helpers */

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sinus = (rr: number, n: number, pr = 0.16, extra: Partial<Beat> = {}): { beats: Beat[]; length: number } => {
  const beats: Beat[] = [];
  for (let i = 0; i < n; i++) beats.push({ p: i * rr + 0.1, r: i * rr + 0.1 + pr, qrs: "narrow", t: "normal", st: 0, from: "sa", ...extra });
  return { beats, length: n * rr };
};

/* ---------------------------------------------------------------- rhythms */

export const RHYTHMS: Rhythm[] = [
  {
    id: "nsr",
    name: "Normal sinus rhythm",
    group: "Sinus",
    rate: "72",
    background: "none",
    loop: () => sinus(60 / 72, 8),
    features: [
      { label: "Rate", value: "60–100 per minute" },
      { label: "Rhythm", value: "Regular" },
      { label: "P waves", value: "Upright in II, one before every QRS" },
      { label: "PR interval", value: "0.12–0.20 s (3–5 small squares)" },
      { label: "QRS", value: "Narrow, under 0.12 s" },
    ],
    causes: ["The SA node fires and the impulse travels the normal path: atria, AV node, bundle of His, bundle branches, Purkinje fibres."],
    treatment: ["None needed."],
    clue: "Rate from a regular strip: 300 divided by the number of large squares between two R waves.",
  },
  {
    id: "brady",
    name: "Sinus bradycardia",
    group: "Sinus",
    rate: "45",
    background: "none",
    loop: () => sinus(60 / 45, 6),
    features: [
      { label: "Rate", value: "Under 60 per minute" },
      { label: "Rhythm", value: "Regular, normal P–QRS–T" },
    ],
    causes: ["Athletes and sleep", "Hypothyroidism, hypothermia", "Raised intracranial pressure (Cushing reflex)", "Drugs: beta blockers, digoxin, verapamil", "Inferior MI (RCA supplies the SA node in most people)"],
    treatment: ["Treat only if symptomatic or with adverse features: atropine 500 µg IV (repeat to 3 mg), then pacing."],
    clue: "Bradycardia with hypertension and irregular breathing in a head injury: Cushing's triad.",
  },
  {
    id: "tachy",
    name: "Sinus tachycardia",
    group: "Sinus",
    rate: "125",
    background: "none",
    loop: () => sinus(60 / 125, 12, 0.13),
    features: [
      { label: "Rate", value: "Over 100 per minute" },
      { label: "Rhythm", value: "Regular; P waves may merge into the preceding T" },
    ],
    causes: ["Fever, pain, anxiety, exercise", "Hypovolaemia and anaemia", "Hyperthyroidism", "Pulmonary embolism (the commonest ECG finding)", "Drugs: salbutamol, caffeine"],
    treatment: ["Treat the cause; it is a response, not a disease."],
    clue: "The commonest ECG finding in pulmonary embolism is sinus tachycardia, not S1Q3T3.",
  },
  {
    id: "af",
    name: "Atrial fibrillation",
    group: "Atrial",
    rate: "≈110, irregular",
    background: "fib",
    loop: () => {
      const r = rand(7);
      const beats: Beat[] = [];
      let t = 0.2;
      for (let i = 0; i < 14; i++) {
        beats.push({ p: null, r: t, qrs: "narrow", t: "normal", st: 0, from: "av" });
        t += 0.38 + r() * 0.55;
      }
      return { beats, length: t };
    },
    features: [
      { label: "Rate", value: "Atria 350–600; ventricles usually 100–180 untreated" },
      { label: "Rhythm", value: "Irregularly irregular" },
      { label: "P waves", value: "Absent; fine fibrillatory baseline" },
      { label: "QRS", value: "Narrow" },
    ],
    causes: ["Rheumatic mitral stenosis (classic in India)", "Hypertension and ischaemic heart disease", "Thyrotoxicosis", "Alcohol (holiday heart)", "Pulmonary disease, sepsis"],
    treatment: [
      "Unstable: synchronised DC cardioversion.",
      "Rate control: beta blocker or diltiazem; digoxin in heart failure.",
      "Rhythm control: cardioversion if onset under 48 h, otherwise anticoagulate 3 weeks first.",
      "Stroke prevention by CHA₂DS₂-VASc: DOAC, or warfarin for mitral stenosis and mechanical valves.",
    ],
    clue: "Irregularly irregular pulse with a pulse deficit (apex rate higher than radial rate).",
  },
  {
    id: "flutter",
    name: "Atrial flutter (4:1 block)",
    group: "Atrial",
    rate: "75",
    background: "flutter",
    path: "flutter",
    loop: () => {
      const rr = 0.8;
      const beats: Beat[] = [];
      for (let i = 0; i < 8; i++) beats.push({ p: null, r: i * rr + 0.25, qrs: "narrow", t: "normal", st: 0, from: "av" });
      return { beats, length: 8 * rr };
    },
    features: [
      { label: "Atrial rate", value: "About 300 per minute" },
      { label: "Flutter waves", value: "Sawtooth, best in II, III, aVF" },
      { label: "Ventricles", value: "Fixed block: 2:1 gives 150, 4:1 gives 75" },
    ],
    causes: ["A re-entry circuit around the tricuspid annulus in the right atrium", "Same causes as AF"],
    treatment: ["Rate control or cardioversion (responds to low energy)", "Catheter ablation of the cavotricuspid isthmus is curative", "Anticoagulate as for AF"],
    clue: "A regular narrow-complex tachycardia at exactly 150 per minute: think flutter with 2:1 block.",
  },
  {
    id: "svt",
    name: "Supraventricular tachycardia",
    group: "Atrial",
    rate: "185",
    background: "none",
    loop: () => {
      const rr = 60 / 185;
      const beats: Beat[] = [];
      for (let i = 0; i < 16; i++) beats.push({ p: null, r: i * rr + 0.15, qrs: "narrow", t: "normal", st: 0, from: "av" });
      return { beats, length: 16 * rr };
    },
    features: [
      { label: "Rate", value: "150–250 per minute" },
      { label: "Rhythm", value: "Regular, sudden onset and offset" },
      { label: "P waves", value: "Hidden in or just after the QRS" },
      { label: "QRS", value: "Narrow" },
    ],
    causes: ["AV nodal re-entry (AVNRT, commonest)", "AV re-entry through an accessory pathway (AVRT)"],
    treatment: ["Vagal manoeuvres (modified Valsalva)", "Adenosine 6 mg rapid IV push, then 12 mg, then 12 mg", "Verapamil if adenosine is contraindicated (asthma)", "Unstable: synchronised DC shock"],
    clue: "Adenosine causes a brief asystole and a sense of doom: warn the patient first.",
  },
  {
    id: "first",
    name: "First-degree AV block",
    group: "AV block",
    rate: "70",
    background: "none",
    loop: () => sinus(60 / 70, 8, 0.32),
    features: [
      { label: "PR interval", value: "Over 0.20 s, constant" },
      { label: "Conduction", value: "Every P is followed by a QRS" },
    ],
    causes: ["Increased vagal tone, athletes", "Drugs: beta blockers, digoxin, calcium channel blockers", "Rheumatic fever (a minor Jones criterion)", "Inferior MI"],
    treatment: ["None; it is benign. Review drugs."],
    clue: "Prolonged PR interval is a minor criterion in the Jones criteria for rheumatic fever.",
  },
  {
    id: "mobitz1",
    name: "Second-degree AV block, Mobitz I (Wenckebach)",
    group: "AV block",
    rate: "≈60",
    background: "none",
    loop: () => {
      const pp = 0.78;
      const prs = [0.16, 0.26, 0.32, null];
      const beats: Beat[] = [];
      for (let i = 0; i < 12; i++) {
        const pr = prs[i % 4];
        const p = i * pp + 0.1;
        beats.push({ p, r: pr === null ? null : p + pr, qrs: "narrow", t: "normal", st: 0, from: "sa" });
      }
      return { beats, length: 12 * pp };
    },
    features: [
      { label: "PR interval", value: "Lengthens beat by beat until a P is not conducted" },
      { label: "Pattern", value: "Then the cycle restarts (grouped beating)" },
      { label: "Block level", value: "AV node" },
    ],
    causes: ["Inferior MI", "Drugs: digoxin, beta blockers", "High vagal tone"],
    treatment: ["Usually none; atropine if symptomatic. Rarely needs pacing."],
    clue: "Longer, longer, longer, drop: that's a Wenckebach.",
  },
  {
    id: "mobitz2",
    name: "Second-degree AV block, Mobitz II",
    group: "AV block",
    rate: "≈50",
    background: "none",
    loop: () => {
      const pp = 0.78;
      const beats: Beat[] = [];
      for (let i = 0; i < 12; i++) {
        const p = i * pp + 0.1;
        beats.push({ p, r: i % 3 === 2 ? null : p + 0.17, qrs: "narrow", t: "normal", st: 0, from: "sa" });
      }
      return { beats, length: 12 * pp };
    },
    features: [
      { label: "PR interval", value: "Constant in the conducted beats" },
      { label: "Pattern", value: "Sudden dropped QRS without warning (here 3:2)" },
      { label: "Block level", value: "Below the AV node (His–Purkinje)" },
    ],
    causes: ["Anterior MI", "Fibrosis of the conducting system"],
    treatment: ["Risk of complete heart block and asystole: permanent pacemaker. Atropine often fails."],
    clue: "Mobitz II needs a pacemaker even without symptoms; Mobitz I usually does not.",
  },
  {
    id: "chb",
    name: "Complete (third-degree) heart block",
    group: "AV block",
    rate: "38",
    background: "none",
    loop: () => {
      const L = 60 / 38 * 6;
      const beats: Beat[] = [];
      const pp = 60 / 82;
      for (let t = 0.1; t < L; t += pp) beats.push({ p: t, r: null, qrs: "narrow", t: "none", st: 0, from: "sa" });
      for (let i = 0; i < 6; i++) beats.push({ p: null, r: i * (60 / 38) + 0.45, qrs: "wide", t: "inverted", st: 0, from: "ventricle" });
      return { beats, length: L };
    },
    features: [
      { label: "Atria and ventricles", value: "Beat independently (AV dissociation)" },
      { label: "P waves", value: "Regular, march through the QRS complexes" },
      { label: "QRS", value: "Slow escape: wide at 20–40 (ventricular) or narrow at 40–60 (junctional)" },
    ],
    causes: ["Inferior MI (often transient)", "Degeneration of the conducting system (Lenègre, Lev)", "Drugs, hyperkalaemia, Lyme disease"],
    treatment: ["Atropine, then transcutaneous pacing; isoprenaline as a bridge", "Permanent pacemaker"],
    clue: "Cannon 'a' waves in the JVP and a variable first heart sound: the atria contract against closed AV valves.",
  },
  {
    id: "pvc",
    name: "Ventricular ectopics (bigeminy)",
    group: "Ventricular",
    rate: "≈75",
    background: "none",
    loop: () => {
      const beats: Beat[] = [];
      let t = 0.1;
      for (let i = 0; i < 5; i++) {
        beats.push({ p: t, r: t + 0.16, qrs: "narrow", t: "normal", st: 0, from: "sa" });
        beats.push({ p: null, r: t + 0.16 + 0.5, qrs: "wide", t: "inverted", st: 0, from: "ventricle" });
        t += 1.6; // full compensatory pause
      }
      return { beats, length: t - 0.1 };
    },
    features: [
      { label: "Ectopic beat", value: "Early, wide and bizarre QRS with no P, T opposite to QRS" },
      { label: "Pause", value: "Fully compensatory" },
      { label: "Bigeminy", value: "Every other beat is an ectopic" },
    ],
    causes: ["Often benign", "Hypokalaemia, hypomagnesaemia", "Ischaemia, cardiomyopathy", "Digoxin toxicity (bigeminy is classic)", "Caffeine, alcohol"],
    treatment: ["Correct potassium and magnesium; beta blocker if symptomatic."],
    clue: "Ventricular bigeminy in a patient on digoxin: check the digoxin level and potassium.",
  },
  {
    id: "vt",
    name: "Ventricular tachycardia",
    group: "Ventricular",
    rate: "180",
    background: "none",
    loop: () => {
      const rr = 60 / 180;
      const beats: Beat[] = [];
      for (let i = 0; i < 15; i++) beats.push({ p: null, r: i * rr + 0.15, qrs: "wide", t: "inverted", st: 0, from: "ventricle" });
      return { beats, length: 15 * rr };
    },
    features: [
      { label: "Rate", value: "Over 100, usually 150–250" },
      { label: "QRS", value: "Wide (over 0.12 s), regular, uniform" },
      { label: "Supporting signs", value: "AV dissociation, fusion and capture beats, concordance" },
    ],
    causes: ["Scar from old MI (commonest)", "Acute ischaemia", "Cardiomyopathy", "Long QT (torsades), electrolyte disturbance"],
    treatment: ["Pulseless: defibrillate (cardiac arrest algorithm)", "Unstable with a pulse: synchronised DC cardioversion", "Stable: amiodarone 300 mg IV over 20–60 min"],
    clue: "A broad-complex tachycardia after an MI is VT until proven otherwise.",
  },
  {
    id: "vf",
    name: "Ventricular fibrillation",
    group: "Ventricular",
    rate: "—",
    background: "vf",
    loop: () => ({ beats: [], length: 6 }),
    features: [
      { label: "Trace", value: "Chaotic, irregular deflections; no QRS complexes" },
      { label: "Output", value: "None: cardiac arrest" },
    ],
    causes: ["Acute MI (the commonest cause of sudden cardiac death)", "Degeneration of VT", "Electrocution, severe hypothermia, electrolyte disturbance"],
    treatment: ["Shockable: defibrillate immediately, CPR 30:2 for 2 minutes between shocks", "Adrenaline 1 mg after the 3rd shock, then every 3–5 min; amiodarone 300 mg after the 3rd shock"],
    clue: "VF and pulseless VT are the shockable rhythms; asystole and PEA are not.",
  },
  {
    id: "asystole",
    name: "Asystole",
    group: "Ventricular",
    rate: "0",
    background: "wander",
    loop: () => ({ beats: [], length: 6 }),
    noQuiz: true,
    features: [
      { label: "Trace", value: "Flat line, slight wander; check leads and gain" },
      { label: "Output", value: "None: cardiac arrest" },
    ],
    causes: ["End point of untreated VF", "Hypoxia, the reversible 4 Hs and 4 Ts"],
    treatment: ["Non-shockable: CPR, adrenaline 1 mg as soon as possible, look for reversible causes"],
    clue: "Never shock asystole.",
  },
  {
    id: "anterior",
    name: "Anterior STEMI",
    group: "Pattern",
    rate: "88",
    background: "none",
    injury: "anterior",
    strip: "V2",
    loop: () => sinus(60 / 88, 9, 0.16, { st: 0.32 }),
    features: [
      { label: "ST segment", value: "Elevated: 2 mm or more in two contiguous chest leads (V1–V4)" },
      { label: "Artery", value: "Left anterior descending (LAD)" },
      { label: "Evolution", value: "Hyperacute T → ST elevation → Q waves → T inversion" },
    ],
    causes: ["Thrombotic occlusion of the LAD on a ruptured plaque"],
    treatment: ["Aspirin 325 mg chewed, a P2Y12 inhibitor, anticoagulation", "Primary PCI within 120 min of diagnosis; otherwise thrombolysis within 12 h of symptoms (streptokinase or tenecteplase)", "Then beta blocker, ACE inhibitor, high-dose statin"],
    clue: "Leads tell the wall: V1–V4 anterior (LAD), II, III, aVF inferior (RCA), I, aVL, V5–V6 lateral (circumflex). The strip shows V2; open the 12-lead to see the whole territory and the reciprocal leads.",
  },
  {
    id: "inferior",
    name: "Inferior STEMI",
    group: "Pattern",
    rate: "62",
    background: "none",
    injury: "inferior",
    strip: "III",
    loop: () => sinus(60 / 62, 6, 0.2, { st: 0.3 }),
    features: [
      { label: "ST segment", value: "Elevated in II, III and aVF; reciprocal depression in I and aVL" },
      { label: "Artery", value: "Right coronary artery (in most people)" },
      { label: "Watch for", value: "Bradycardia and AV block (RCA supplies the SA and AV nodes); right ventricular infarction" },
    ],
    causes: ["Thrombotic occlusion of the right coronary artery"],
    treatment: ["As for any STEMI", "Right ventricular infarction (V4R): give fluids, avoid nitrates and diuretics"],
    clue: "Inferior MI with hypotension and clear lungs: right ventricular infarction; nitrates can crash the pressure.",
  },
  {
    id: "hyperk",
    name: "Hyperkalaemia",
    group: "Pattern",
    rate: "70",
    background: "none",
    loop: () => sinus(60 / 70, 8, 0.2, { qrs: "wideK", t: "peaked" }),
    features: [
      { label: "Earliest sign", value: "Tall, peaked, tented T waves" },
      { label: "Then", value: "Flat or absent P, long PR, wide QRS" },
      { label: "Finally", value: "Sine-wave pattern, VF or asystole" },
    ],
    causes: ["Renal failure", "ACE inhibitors, spironolactone, potassium supplements", "Addison's disease", "Rhabdomyolysis, crush injury, tumour lysis, burns"],
    treatment: ["Protect the heart: 10 ml of 10% calcium gluconate IV", "Shift potassium in: insulin with glucose, salbutamol nebulised", "Remove: calcium resonium, dialysis"],
    clue: "Calcium gluconate does not lower potassium; it stabilises the myocardium within minutes.",
  },
  {
    id: "wpw",
    name: "Wolff–Parkinson–White pattern",
    group: "Pattern",
    rate: "72",
    background: "none",
    path: "accessory",
    loop: () => sinus(60 / 72, 8, 0.1, { qrs: "delta" }),
    features: [
      { label: "PR interval", value: "Short, under 0.12 s" },
      { label: "Delta wave", value: "Slurred upstroke of the QRS" },
      { label: "QRS", value: "Slightly wide" },
    ],
    causes: ["An accessory pathway (bundle of Kent) that bypasses the AV node and pre-excites the ventricle"],
    treatment: ["Catheter ablation of the pathway", "AF with WPW: avoid AV-nodal blockers (adenosine, verapamil, digoxin); use procainamide or DC cardioversion"],
    clue: "Short PR plus delta wave plus palpitations: WPW syndrome.",
  },
  {
    id: "rbbb",
    name: "Right bundle branch block",
    group: "Pattern",
    rate: "72",
    background: "none",
    strip: "V1",
    loop: () => sinus(60 / 72, 8, 0.16, { qrs: "rbbb" }),
    features: [
      { label: "QRS", value: "0.12 s or more (incomplete if 0.10–0.12 s)" },
      { label: "V1–V2", value: "rSR' ('M' shape), with T inversion" },
      { label: "I, aVL, V5–V6", value: "Wide, slurred S wave ('W' in V6)" },
    ],
    causes: ["Can be normal", "Atrial septal defect (incomplete RBBB with right axis deviation, secundum)", "Pulmonary embolism, right ventricular strain", "Ischaemic heart disease", "Brugada syndrome (RBBB-like pattern with coved ST elevation in V1–V2)"],
    treatment: ["None by itself; look for the cause."],
    clue: "MaRRoW: RBBB has M in V1 and W in V6. WiLLiaM: LBBB has W in V1 and M in V6.",
  },
  {
    id: "lbbb",
    name: "Left bundle branch block",
    group: "Pattern",
    rate: "72",
    background: "none",
    strip: "V6",
    loop: () => sinus(60 / 72, 8, 0.16, { qrs: "lbbb" }),
    features: [
      { label: "QRS", value: "0.12 s or more" },
      { label: "V1", value: "Deep broad QS or rS ('W')" },
      { label: "I, aVL, V5–V6", value: "Broad notched R ('M'), no septal q; discordant ST–T" },
    ],
    causes: ["Always abnormal: ischaemic heart disease, hypertension, aortic stenosis, cardiomyopathy", "Degeneration of the conducting system (Lenègre–Lev disease)"],
    treatment: ["Treat the cause; cardiac resynchronisation therapy for heart failure with a wide QRS"],
    clue: "New LBBB with chest pain was once treated as STEMI; now use the Sgarbossa criteria to find an infarct under the LBBB.",
  },
  {
    id: "lvh",
    name: "Left ventricular hypertrophy",
    group: "Pattern",
    rate: "72",
    background: "none",
    strip: "V5",
    pattern: "lvh",
    loop: () => sinus(60 / 72, 8),
    features: [
      { label: "Sokolow–Lyon", value: "S in V1 + R in V5 or V6 over 35 mm" },
      { label: "Cornell", value: "R in aVL + S in V3 over 28 mm (men) or 20 mm (women)" },
      { label: "Strain", value: "ST depression and T inversion in I, aVL, V5–V6" },
    ],
    causes: ["Systemic hypertension (commonest)", "Aortic stenosis", "Hypertrophic cardiomyopathy", "Coarctation of the aorta"],
    treatment: ["Control blood pressure; ACE inhibitors and ARBs help regress the hypertrophy"],
    clue: "Voltage alone can be normal in thin young people; the strain pattern makes LVH far more likely.",
  },
  {
    id: "pericarditis",
    name: "Acute pericarditis",
    group: "Pattern",
    rate: "96",
    background: "none",
    pattern: "pericarditis",
    loop: () => sinus(60 / 96, 10),
    features: [
      { label: "ST segment", value: "Concave (saddle) elevation in most leads, not one artery's territory" },
      { label: "PR segment", value: "Depressed (elevated in aVR): the most specific sign" },
      { label: "Reciprocal", value: "Only aVR (and sometimes V1) shows ST depression" },
    ],
    causes: ["Viral (Coxsackie B) and idiopathic", "Tuberculosis (commonest cause in India)", "Uraemia", "After MI: early, and Dressler's syndrome weeks later", "Autoimmune: SLE, rheumatoid arthritis"],
    treatment: ["NSAIDs (aspirin or ibuprofen) with colchicine for 3 months; avoid steroids early"],
    clue: "Chest pain better sitting forward, a pericardial rub and diffuse saddle-shaped ST elevation with PR depression.",
  },
  {
    id: "hypok",
    name: "Hypokalaemia",
    group: "Pattern",
    rate: "76",
    background: "none",
    strip: "V3",
    pattern: "hypok",
    loop: () => sinus(60 / 76, 8),
    features: [
      { label: "T wave", value: "Small or flat" },
      { label: "U wave", value: "Prominent, after the T (best in V2–V3)" },
      { label: "ST segment", value: "Depressed; long apparent QT (really QU)" },
    ],
    causes: ["Diuretics (loop and thiazide)", "Vomiting and diarrhoea", "Conn's syndrome", "Insulin treatment of DKA", "Hypomagnesaemia keeps potassium low"],
    treatment: ["Oral potassium; IV potassium no faster than 10–20 mmol/h on a peripheral line", "Correct magnesium too"],
    clue: "In hypokalaemia, U waves are prominent and T waves flat; in hyperkalaemia T waves peak and P waves vanish.",
  },
];

export const rhythmById = (id: string) => RHYTHMS.find((r) => r.id === id) ?? RHYTHMS[0];

/* ---------------------------------------------------------------- the trace */

const g = (t: number, at: number, w: number) => Math.exp(-((t - at) * (t - at)) / (2 * w * w));

/** Voltage (mV) of one beat in one lead at time t (seconds). */
function beatV(b: Beat, t: number, lead: Lead, rh: Rhythm): number {
  const L = NORMAL[lead];
  const pat = rh.pattern;
  let v = 0;
  if (b.p !== null && Math.abs(t - b.p) < 0.15) v += (b.qrs === "wideK" ? 0.33 : 1) * L.p * g(t, b.p, 0.025);
  // Pericarditis: PR segment depression (elevation in aVR).
  if (pat === "pericarditis" && b.p !== null && b.r !== null && t > b.p + 0.05 && t < b.r - 0.04) v -= 0.05 * Math.sign(L.t || 1) * (lead === "aVR" ? -1 : 1);
  if (b.r === null) return v;
  const r = b.r;
  if (t < r - 0.3 || t > r + 0.75) return v;
  // Left ventricular hypertrophy: tall R on the left, deep S on the right.
  const big = pat === "lvh" ? (LEFT.has(lead) ? 1.9 : lead === "V1" || lead === "V2" ? 1.7 : 1.15) : 1;
  let tAmp = L.t;
  switch (b.qrs) {
    case "narrow":
      v += L.q * g(t, r - 0.028, 0.008) + L.r * big * g(t, r, 0.011) + L.s * big * g(t, r + 0.03, 0.01);
      break;
    case "delta":
      v += 0.32 * L.r * g(t, r - 0.045, 0.022) + 0.9 * L.r * g(t, r, 0.013) + 0.8 * L.s * g(t, r + 0.035, 0.012);
      break;
    case "wideK":
      v += 0.72 * (L.r + L.s * 0.4) * g(t, r, 0.03) + 0.6 * L.s * g(t, r + 0.06, 0.025);
      break;
    case "wide":
      v += 1.25 * L.wide * g(t, r, 0.035) - 0.55 * L.wide * g(t, r + 0.08, 0.035);
      break;
    case "lbbb":
      // Broad notched R on the left (I, aVL, V5–V6), deep broad QS in V1–V2.
      if (L.wide > 0.3) v += L.wide * (0.75 * g(t, r - 0.02, 0.022) + 0.85 * g(t, r + 0.035, 0.024));
      else v += L.wide * 1.1 * g(t, r + 0.02, 0.04);
      break;
    case "rbbb":
      // rSR' in V1–V2, wide slurred S in I, aVL and V5–V6.
      if (lead === "V1" || lead === "V2") v += 0.25 * g(t, r - 0.02, 0.01) - 0.35 * g(t, r + 0.02, 0.012) + 0.85 * g(t, r + 0.07, 0.018);
      else {
        v += L.q * g(t, r - 0.028, 0.008) + L.r * g(t, r, 0.011) + L.s * g(t, r + 0.03, 0.01);
        if (LEFT.has(lead) || lead === "II") v -= 0.3 * g(t, r + 0.07, 0.025);
        if (lead === "aVR") v += 0.3 * g(t, r + 0.07, 0.025);
      }
      break;
  }
  // ST segment: a plateau from the J point that blends into the T wave.
  const injury = rh.injury ?? (pat === "pericarditis" ? "pericarditis" : null);
  let st = injury ? (ST[injury][lead] ?? 0) : 0;
  if (pat === "hypok") st = -0.06 * Math.sign(L.t || 1);
  if (pat === "lvh" && LEFT.has(lead)) st = -0.1; // strain
  if (b.st === 0 && !pat) st = 0;
  if (st) v += st * Math.min(1, Math.max(0, (t - (r + 0.04)) / 0.02)) * (t < r + 0.3 ? 1 : Math.exp(-((t - r - 0.3) * (t - r - 0.3)) / 0.004));
  // T wave: discordant after wide complexes, inverted with LVH strain and in the right chest
  // leads in RBBB, small in hypokalaemia (with a U wave), tall and peaked in hyperkalaemia.
  const wideBeat = b.qrs === "wide" || b.qrs === "lbbb";
  if (wideBeat) tAmp = -0.35 * L.wide;
  if (b.qrs === "rbbb" && (lead === "V1" || lead === "V2")) tAmp = -0.25;
  if (pat === "lvh" && LEFT.has(lead)) tAmp = -0.3;
  const tAt = r + (wideBeat ? 0.32 : 0.28);
  if (b.t === "normal") v += (pat === "hypok" ? 0.35 : 1) * tAmp * g(t, tAt, 0.048);
  else if (b.t === "inverted") v -= (wideBeat ? -tAmp : Math.abs(L.t) + 0.1) * g(t, tAt, 0.06);
  else if (b.t === "peaked") v += 3.2 * Math.max(0.12, L.t) * g(t, r + 0.25, 0.03) * Math.sign(L.t || 1);
  if (pat === "hypok") v += 0.12 * Math.sign(L.t || 1) * g(t, r + 0.46, 0.04);
  return v;
}

export type Timeline = { beats: Beat[]; length: number; rhythm: Rhythm };

export function timeline(r: Rhythm): Timeline {
  const { beats, length } = r.loop();
  return { beats, length, rhythm: r };
}

/** Voltage of one lead (default the rhythm's strip lead) at time t, looping the rhythm. */
export function voltage(tl: Timeline, t: number, lead: Lead = tl.rhythm.strip ?? "II"): number {
  const L = tl.length;
  const x = ((t % L) + L) % L;
  let v = 0;
  for (const b of tl.beats) {
    v += beatV(b, x, lead, tl.rhythm);
    // Beats near the ends also affect the other end of the loop.
    if (x < 0.8) v += beatV(b, x + L, lead, tl.rhythm);
    if (x > L - 0.8) v += beatV(b, x - L, lead, tl.rhythm);
  }
  const fw = lead === "V1" ? 1.6 : lead === "II" || lead === "III" || lead === "aVF" ? 1 : 0.5;
  const sign = lead === "aVR" || lead === "aVL" || lead === "I" ? -0.4 : lead === "V1" ? -0.6 : 1;
  switch (tl.rhythm.background) {
    case "fib":
      v += fw * 0.05 * Math.sin(t * 41) + 0.04 * Math.sin(t * 57 + 1) + 0.03 * Math.sin(t * 73 + 2);
      break;
    case "flutter": {
      const ph = (t * 5) % 1; // 300 per minute
      v += sign * (-0.22 * (ph < 0.75 ? ph / 0.75 : 1 - (ph - 0.75) / 0.25) + 0.11);
      break;
    }
    case "vf":
      v += 0.45 * Math.sin(t * 31) * (0.6 + 0.4 * Math.sin(t * 2.3)) + 0.25 * Math.sin(t * 47 + 1.3) + 0.15 * Math.sin(t * 19 + 0.4);
      break;
    case "wander":
      v += 0.03 * Math.sin(t * 1.3) + 0.01 * Math.sin(t * 9);
      break;
  }
  return v;
}

/* ---------------------------------------------------------------- mechanics */

export type Mechanics = {
  /** 0 relaxed to 1 fully contracted. */
  atria: number;
  ventricles: number;
  /** Electrical activity glow, 0–1, for each part of the conduction path. */
  sa: number;
  av: number;
  his: number;
  atrialWave: number;
  ventricularWave: number;
  /** Fibrillation quiver, 0–1. */
  atrialQuiver: number;
  ventricularQuiver: number;
  /** Valves: true when open. */
  avValvesOpen: boolean;
  outflowOpen: boolean;
  phase: string;
  /** Seconds since the last S1 and S2 (heart sounds), for the marks. */
};

const pulse = (x: number, start: number, rise: number, hold: number, fall: number) => {
  const d = x - start;
  if (d < 0) return 0;
  if (d < rise) return d / rise;
  if (d < rise + hold) return 1;
  if (d < rise + hold + fall) return 1 - (d - rise - hold) / fall;
  return 0;
};

export function mechanics(tl: Timeline, t: number): Mechanics {
  const L = tl.length;
  const x = ((t % L) + L) % L;
  const m: Mechanics = { atria: 0, ventricles: 0, sa: 0, av: 0, his: 0, atrialWave: 0, ventricularWave: 0, atrialQuiver: 0, ventricularQuiver: 0, avValvesOpen: true, outflowOpen: false, phase: "Ventricular filling (diastole)" };
  let lastR = -Infinity;
  for (const b of tl.beats) {
    for (const off of [0, -L, L]) {
      const xx = x + off;
      if (b.p !== null) {
        m.atria = Math.max(m.atria, pulse(xx, b.p + 0.06, 0.06, 0.03, 0.1));
        m.sa = Math.max(m.sa, pulse(xx, b.p - 0.02, 0.01, 0.02, 0.06));
        m.atrialWave = Math.max(m.atrialWave, pulse(xx, b.p, 0.03, 0.04, 0.08));
        if (b.r !== null && b.from === "sa") m.av = Math.max(m.av, pulse(xx, b.p + 0.06, 0.02, Math.max(0, b.r - b.p - 0.12), 0.06));
        else if (b.r === null) m.av = Math.max(m.av, 0.5 * pulse(xx, b.p + 0.06, 0.02, 0.05, 0.06));
      }
      if (b.r !== null) {
        const wide = b.qrs === "wide" || b.qrs === "lbbb" || b.qrs === "rbbb";
        m.ventricles = Math.max(m.ventricles, pulse(xx, b.r + 0.02, wide ? 0.12 : 0.08, wide ? 0.12 : 0.18, 0.12) * (wide ? 0.8 : 1));
        m.ventricularWave = Math.max(m.ventricularWave, pulse(xx, b.r - 0.04, 0.03, wide ? 0.1 : 0.05, 0.1));
        if (b.from !== "ventricle") m.his = Math.max(m.his, pulse(xx, b.r - 0.06, 0.02, 0.03, 0.06));
        if (b.from === "av") m.av = Math.max(m.av, pulse(xx, b.r - 0.08, 0.02, 0.04, 0.06));
        if (xx >= b.r) lastR = Math.max(lastR, xx - b.r);
      }
    }
  }
  if (tl.rhythm.background === "fib" || tl.rhythm.background === "flutter") m.atrialQuiver = 1;
  if (tl.rhythm.background === "vf") m.ventricularQuiver = 1;
  // Cardiac cycle phase from the time since the last QRS.
  const since = lastR === -Infinity ? Infinity : Math.min(...tl.beats.filter((b) => b.r !== null).map((b) => [x - b.r!, x - b.r! + L, x - b.r! - L]).flat().filter((d) => d >= 0));
  if (tl.rhythm.background === "vf" || tl.rhythm.id === "asystole") {
    m.phase = tl.rhythm.id === "asystole" ? "No electrical activity: no output" : "Ventricles quivering: no output";
    m.avValvesOpen = true;
    return m;
  }
  if (since < 0.06) {
    m.phase = "Isovolumetric contraction: AV valves shut (S1)";
    m.avValvesOpen = false;
  } else if (since < 0.32) {
    m.phase = "Ejection: aortic and pulmonary valves open";
    m.avValvesOpen = false;
    m.outflowOpen = true;
  } else if (since < 0.4) {
    m.phase = "Isovolumetric relaxation: outflow valves shut (S2)";
    m.avValvesOpen = false;
  } else if (m.atria > 0.2) m.phase = "Atrial systole: the atrial kick";
  return m;
}

/** Times of S1 and S2 in the loop, for marking the heart sounds under the trace. */
export function sounds(tl: Timeline): { s1: number[]; s2: number[] } {
  if (tl.rhythm.background === "vf" || tl.rhythm.id === "asystole") return { s1: [], s2: [] };
  const rs = tl.beats.filter((b) => b.r !== null).map((b) => b.r!);
  return { s1: rs.map((r) => r + 0.04), s2: rs.map((r) => r + 0.36) };
}
