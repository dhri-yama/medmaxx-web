// Arterial blood gas interpretation, step by step: pH, primary disorder, expected compensation,
// anion gap (albumin-corrected), delta ratio and osmolar gap. pH follows from pCO2 and HCO3 by
// Henderson–Hasselbalch, so every gas on the page is internally consistent.
// DRAFT clinical content, pending review by a physician.

export type Gas = { pco2: number; hco3: number; na: number; cl: number; albumin: number; osm?: number; glucose?: number; urea?: number; chronic?: boolean };

export const phOf = (pco2: number, hco3: number) => 6.1 + Math.log10(hco3 / (0.03 * pco2));
/** HCO3 that gives this pH at this pCO2 (for drawing isopleths). */
export const hco3For = (ph: number, pco2: number) => 0.03 * pco2 * 10 ** (ph - 6.1);

export type Primary = "normal" | "metabolic acidosis" | "metabolic alkalosis" | "respiratory acidosis" | "respiratory alkalosis";

export type Step = { title: string; text: string; tone?: "ok" | "warn" | "bad" };

export type Result = {
  ph: number;
  primary: Primary;
  headline: string;
  steps: Step[];
  ag: number;
  agCorrected: number;
  extra: string[];
  causesKey: string | null;
};

const f1 = (n: number) => n.toFixed(1);
const f2 = (n: number) => n.toFixed(2);

export function analyse(g: Gas): Result {
  const ph = phOf(g.pco2, g.hco3);
  const steps: Step[] = [];
  const extra: string[] = [];
  const ag = g.na - (g.cl + g.hco3);
  const agCorrected = ag + 2.5 * (4 - g.albumin);
  const highAg = agCorrected > 14;

  // 1. pH
  const acid = ph < 7.35;
  const alk = ph > 7.45;
  steps.push({ title: "1. pH", text: `${f2(ph)}: ${acid ? "acidaemia" : alk ? "alkalaemia" : "within 7.35–7.45"}`, tone: acid || alk ? "bad" : "ok" });

  // 2. Primary disorder: which change explains the pH?
  let primary: Primary = "normal";
  const co2Hi = g.pco2 > 45, co2Lo = g.pco2 < 35, hHi = g.hco3 > 26, hLo = g.hco3 < 22;
  if (acid) primary = co2Hi && !(hLo && (24 - g.hco3) / 24 > (g.pco2 - 40) / 40) ? "respiratory acidosis" : hLo ? "metabolic acidosis" : "respiratory acidosis";
  else if (alk) primary = co2Lo && !(hHi && (g.hco3 - 24) / 24 > (40 - g.pco2) / 40) ? "respiratory alkalosis" : hHi ? "metabolic alkalosis" : "respiratory alkalosis";
  else if (co2Hi && hHi) primary = ph < 7.4 ? "respiratory acidosis" : "metabolic alkalosis";
  else if (co2Lo && hLo) primary = ph < 7.4 ? "metabolic acidosis" : "respiratory alkalosis";
  else if (highAg) primary = "metabolic acidosis";
  steps.push({
    title: "2. Primary disorder",
    text:
      primary === "normal"
        ? `pCO2 ${g.pco2} and HCO3 ${g.hco3} are normal.`
        : `${primary[0].toUpperCase() + primary.slice(1)}: ${primary.startsWith("resp") ? `pCO2 ${g.pco2} mmHg moves the pH the way it has gone` : `HCO3 ${g.hco3} mmol/L moves the pH the way it has gone`}.`,
    tone: primary === "normal" ? "ok" : "bad",
  });

  // 3. Compensation
  let comp = "";
  let headlineExtra = "";
  if (primary === "metabolic acidosis") {
    const exp = 1.5 * g.hco3 + 8;
    comp = `Winter's formula: expected pCO2 = 1.5 × ${g.hco3} + 8 = ${f1(exp)} ± 2.`;
    if (g.pco2 > exp + 2) {
      comp += ` Measured ${g.pco2} is higher: a respiratory acidosis as well.`;
      headlineExtra = " with respiratory acidosis";
    }
    else if (g.pco2 < exp - 2) {
      comp += ` Measured ${g.pco2} is lower: a respiratory alkalosis as well.`;
      headlineExtra = " with respiratory alkalosis";
    }
    else comp += " Measured pCO2 fits: appropriate respiratory compensation.";
  } else if (primary === "metabolic alkalosis") {
    const exp = 0.7 * g.hco3 + 21;
    comp = `Expected pCO2 = 0.7 × ${g.hco3} + 21 = ${f1(exp)} ± 2.`;
    if (g.pco2 > exp + 2) {
      comp += " Measured pCO2 is higher: a respiratory acidosis as well.";
      headlineExtra = " with respiratory acidosis";
    }
    else if (g.pco2 < exp - 2) {
      comp += " Measured pCO2 is lower: a respiratory alkalosis as well.";
      headlineExtra = " with respiratory alkalosis";
    }
    else comp += " Measured pCO2 fits: appropriate compensation (rarely above 55).";
  } else if (primary === "respiratory acidosis") {
    const d = (g.pco2 - 40) / 10;
    const acute = 24 + d, chronic = 24 + 3.5 * d;
    comp = `HCO3 should rise 1 per 10 mmHg acutely (${f1(acute)}) or 3.5 per 10 when chronic (${f1(chronic)}).`;
    if (g.hco3 < acute - 2) {
      comp += " HCO3 is lower than even the acute value: a metabolic acidosis as well.";
      headlineExtra = " with metabolic acidosis";
    }
    else if (g.hco3 > chronic + 2) {
      comp += " HCO3 is higher than the chronic value: a metabolic alkalosis as well.";
      headlineExtra = " with metabolic alkalosis";
    }
    else comp += Math.abs(g.hco3 - acute) < Math.abs(g.hco3 - chronic) ? " Fits an acute process." : " Fits a chronic process (renal compensation takes 3–5 days).";
  } else if (primary === "respiratory alkalosis") {
    const d = (40 - g.pco2) / 10;
    const acute = 24 - 2 * d, chronic = 24 - 5 * d;
    comp = `HCO3 should fall 2 per 10 mmHg acutely (${f1(acute)}) or 5 per 10 when chronic (${f1(chronic)}).`;
    if (g.hco3 > acute + 2) {
      comp += " HCO3 is higher than expected: a metabolic alkalosis as well.";
      headlineExtra = " with metabolic alkalosis";
    }
    else if (g.hco3 < chronic - 2) {
      comp += " HCO3 is lower than expected: a metabolic acidosis as well.";
      headlineExtra = " with metabolic acidosis";
    }
    else comp += Math.abs(g.hco3 - acute) < Math.abs(g.hco3 - chronic) ? " Fits an acute process." : " Fits a chronic process.";
  } else comp = highAg ? "pH and pCO2 are normal, yet the anion gap is high: a hidden metabolic acidosis balanced by an alkalosis." : "No compensation to check.";
  steps.push({ title: "3. Compensation", text: comp, tone: headlineExtra ? "warn" : "ok" });
  // A high gap always means a metabolic acidosis, whatever the primary disorder.
  if (highAg && primary !== "metabolic acidosis" && primary !== "normal") {
    headlineExtra += `${headlineExtra ? " and" : " with"} high anion gap metabolic acidosis`;
    steps[steps.length - 1] = { ...steps[steps.length - 1], text: `${comp} But the anion gap is high (step 4): part of the fall in HCO3 is an added metabolic acidosis, not compensation.`, tone: "warn" };
  }

  // 4. Anion gap
  steps.push({
    title: "4. Anion gap",
    text: `Na − (Cl + HCO3) = ${g.na} − (${g.cl} + ${g.hco3}) = ${f1(ag)}.${g.albumin !== 4 ? ` Corrected for albumin ${g.albumin} g/dL: ${f1(agCorrected)} (add 2.5 for every 1 g/dL below 4).` : ""} Normal 8–12; over 14 is clearly raised. ${highAg ? "High: unmeasured acids are present." : "Not raised."}`,
    tone: highAg ? "bad" : "ok",
  });

  // 5. Delta ratio
  let causesKey: string | null = null;
  if (primary === "metabolic acidosis" || highAg) {
    if (highAg) {
      const dr = (agCorrected - 12) / Math.max(0.5, 24 - g.hco3);
      let t = `Delta ratio = (AG − 12) / (24 − HCO3) = ${f2(dr)}. `;
      if (dr < 0.4) t += "Under 0.4: mostly a normal-gap (hyperchloraemic) acidosis.";
      else if (dr < 1) t += "0.4–1: a high-gap acidosis with a normal-gap acidosis as well.";
      else if (dr <= 2) t += "1–2: a pure high anion gap acidosis.";
      else {
        t += "Over 2: a high-gap acidosis with a metabolic alkalosis as well (or a chronic respiratory acidosis).";
        extra.push("metabolic alkalosis hidden by the acidosis");
      }
      steps.push({ title: "5. Delta ratio", text: t, tone: dr > 2 || dr < 1 ? "warn" : "ok" });
      causesKey = "hagma";
    } else {
      steps.push({ title: "5. Normal-gap acidosis", text: "Gap not raised: bicarbonate is being lost (gut or kidney) or not regenerated. Urine anion gap (Na + K − Cl) separates them: negative in diarrhoea, positive in renal tubular acidosis.", tone: "warn" });
      causesKey = "nagma";
    }
  } else if (primary === "metabolic alkalosis") causesKey = "malk";
  else if (primary === "respiratory acidosis") causesKey = "racid";
  else if (primary === "respiratory alkalosis") causesKey = "ralk";

  // 6. Osmolar gap
  if (g.osm && g.glucose !== undefined && g.urea !== undefined) {
    const calc = 2 * g.na + g.glucose / 18 + g.urea / 2.8;
    const gap = g.osm - calc;
    steps.push({
      title: "6. Osmolar gap",
      text: `Measured ${g.osm} − calculated (2 × Na + glucose/18 + BUN/2.8 = ${f1(calc)}) = ${f1(gap)}. ${gap > 10 ? "Over 10: a toxic alcohol (methanol, ethylene glycol) is likely." : "Normal (under 10)."}`,
      tone: gap > 10 ? "bad" : "ok",
    });
    if (gap > 10) extra.push("toxic alcohol (raised osmolar gap)");
  }

  const base = primary === "normal" ? (highAg ? "Mixed: hidden high anion gap acidosis" : "Normal acid–base") : primary[0].toUpperCase() + primary.slice(1);
  const gapWord = primary === "metabolic acidosis" ? (highAg ? ", high anion gap" : ", normal anion gap") : "";
  const headline = `${base}${gapWord}${headlineExtra}`;
  return { ph, primary, headline, steps, ag, agCorrected, extra, causesKey };
}

export const CAUSES: Record<string, { name: string; mnemonic: string; list: string[] }> = {
  hagma: {
    name: "High anion gap metabolic acidosis",
    mnemonic: "GOLDMARK: Glycols, Oxoproline (paracetamol), L-lactate, D-lactate, Methanol, Aspirin, Renal failure, Ketoacidosis",
    list: ["Lactic acidosis: shock, sepsis, metformin, ischaemic bowel", "Ketoacidosis: diabetic, alcoholic, starvation", "Renal failure (uraemia)", "Toxins: methanol, ethylene glycol, salicylates, paracetamol (5-oxoproline)"],
  },
  nagma: {
    name: "Normal anion gap (hyperchloraemic) metabolic acidosis",
    mnemonic: "HARDASS: Hyperalimentation, Acetazolamide, RTA, Diarrhoea, Addison's, Spironolactone, Saline (large volumes)",
    list: ["Diarrhoea, pancreatic or biliary fistula, ileal conduit", "Renal tubular acidosis (types 1, 2, 4)", "Acetazolamide", "Large volumes of 0.9% saline"],
  },
  malk: {
    name: "Metabolic alkalosis",
    mnemonic: "Chloride-responsive (urine Cl under 20): vomiting, NG suction, diuretics (late). Chloride-resistant (over 20): Conn's, Cushing's, Bartter, Gitelman, liquorice",
    list: ["Vomiting or NG suction: loss of HCl (hypochloraemic, hypokalaemic alkalosis; paradoxical aciduria)", "Loop and thiazide diuretics", "Primary hyperaldosteronism, Cushing's", "Bartter and Gitelman syndromes", "Milk-alkali syndrome"],
  },
  racid: {
    name: "Respiratory acidosis",
    mnemonic: "Not breathing enough: the brain, the nerves, the muscles, the chest wall or the lungs",
    list: ["COPD and severe asthma (late, tiring)", "Opioids, benzodiazepines, anaesthesia", "Neuromuscular: Guillain–Barré, myasthenia, motor neurone disease", "Chest wall: kyphoscoliosis, flail chest, obesity hypoventilation"],
  },
  ralk: {
    name: "Respiratory alkalosis",
    mnemonic: "Breathing too much: anxiety, hypoxia, the lungs, the brain, drugs, pregnancy, liver failure, sepsis",
    list: ["Anxiety and pain", "Hypoxia: altitude, pneumonia, pulmonary embolism", "Early salicylate poisoning", "Pregnancy, liver failure, sepsis (early)", "Over-ventilation on a ventilator"],
  },
};

export type Case = { id: string; name: string; gas: Gas; answer: Primary | "mixed"; story: string };

export const CASES: Case[] = [
  { id: "dka", name: "Diabetic ketoacidosis", story: "A 19-year-old with type 1 diabetes, vomiting, deep sighing breaths; glucose 520 mg/dL.", answer: "metabolic acidosis", gas: { pco2: 20, hco3: 8, na: 134, cl: 98, albumin: 4, osm: 302, glucose: 520, urea: 28 } },
  { id: "vomit", name: "Pyloric stenosis", story: "A 6-week-old boy with projectile non-bilious vomiting for a week.", answer: "metabolic alkalosis", gas: { pco2: 47, hco3: 36, na: 133, cl: 86, albumin: 4 } },
  { id: "copd", name: "Chronic COPD", story: "A 68-year-old smoker with long-standing COPD, stable in clinic.", answer: "respiratory acidosis", gas: { pco2: 60, hco3: 31, na: 140, cl: 98, albumin: 4, chronic: true } },
  { id: "opioid", name: "Opioid overdose", story: "A 24-year-old found unresponsive with pinpoint pupils, breathing 6 a minute.", answer: "respiratory acidosis", gas: { pco2: 70, hco3: 27, na: 140, cl: 104, albumin: 4 } },
  { id: "panic", name: "Panic attack", story: "A 22-year-old with tingling round the mouth and carpopedal spasm after an argument.", answer: "respiratory alkalosis", gas: { pco2: 25, hco3: 21, na: 140, cl: 106, albumin: 4 } },
  { id: "diarrhoea", name: "Cholera", story: "A 30-year-old with profuse rice-water stools for two days.", answer: "metabolic acidosis", gas: { pco2: 28, hco3: 14, na: 136, cl: 114, albumin: 4 } },
  { id: "aspirin", name: "Salicylate poisoning", story: "A 35-year-old took a bottle of aspirin 6 hours ago; tinnitus and fast breathing.", answer: "mixed", gas: { pco2: 20, hco3: 14, na: 140, cl: 102, albumin: 4 } },
  { id: "sepsis", name: "Septic shock", story: "A 60-year-old with pneumonia, BP 80/50, lactate 6 mmol/L, tiring on the ward.", answer: "mixed", gas: { pco2: 45, hco3: 14, na: 138, cl: 100, albumin: 2.5 } },
  { id: "methanol", name: "Methanol poisoning", story: "Several men from one village with blurred vision after drinking illicit liquor.", answer: "metabolic acidosis", gas: { pco2: 22, hco3: 10, na: 140, cl: 102, albumin: 4, osm: 330, glucose: 110, urea: 14 } },
  { id: "pe", name: "Pulmonary embolism", story: "A 40-year-old woman, 5 days after surgery, sudden breathlessness and pleuritic pain.", answer: "respiratory alkalosis", gas: { pco2: 29, hco3: 22, na: 139, cl: 104, albumin: 4 } },
  { id: "rta", name: "Distal renal tubular acidosis", story: "A 28-year-old with recurrent kidney stones; urine pH stays above 5.5.", answer: "metabolic acidosis", gas: { pco2: 31, hco3: 16, na: 139, cl: 113, albumin: 4 } },
  { id: "diuretic", name: "Diuretics", story: "A 70-year-old with heart failure on high-dose furosemide, now weak.", answer: "metabolic alkalosis", gas: { pco2: 46, hco3: 34, na: 133, cl: 88, albumin: 3.5 } },
];

export const NORMAL: Gas = { pco2: 40, hco3: 24, na: 140, cl: 104, albumin: 4 };
