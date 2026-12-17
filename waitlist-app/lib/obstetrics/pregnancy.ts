// The pregnancy timeline: what is true at each week from conception to term. Fundal height
// follows the landmark table taught in Indian textbooks (Dutta); fetal sizes are rounded.
// DRAFT content: written for review; every entry needs an obstetrician's sign-off before launch.

export const TERM = 40;

export type Fundus = {
  /** 0 = top of the symphysis, 1 = umbilicus, 2 = xiphisternum: where the fundus sits. */
  level: number;
  text: string;
};

/** Fundus by week (landmark method). Weeks between rows are interpolated. */
const FUNDUS: { week: number; level: number; text: string }[] = [
  { week: 0, level: -0.35, text: "Uterus inside the pelvis" },
  { week: 12, level: 0, text: "Just palpable above the symphysis" },
  { week: 16, level: 1 / 3, text: "One third of the way from symphysis to umbilicus" },
  { week: 20, level: 2 / 3, text: "Two thirds of the way from symphysis to umbilicus" },
  { week: 24, level: 1, text: "At the umbilicus" },
  { week: 28, level: 1 + 1 / 3, text: "One third of the way from umbilicus to xiphisternum" },
  { week: 32, level: 1 + 2 / 3, text: "Two thirds of the way from umbilicus to xiphisternum" },
  { week: 36, level: 2, text: "At the xiphisternum" },
  { week: 38, level: 1.85, text: "Dropping as the head engages (lightening)" },
  { week: 40, level: 1 + 2 / 3, text: "Back to the 32-week level after lightening" },
];

export function fundusAt(week: number): Fundus {
  const w = Math.min(Math.max(week, 0), TERM);
  const i = Math.max(0, FUNDUS.findIndex((r) => r.week > w) - 1);
  const a = FUNDUS[i];
  const b = FUNDUS[Math.min(i + 1, FUNDUS.length - 1)];
  const k = b.week === a.week ? 0 : (w - a.week) / (b.week - a.week);
  const nearest = w - a.week <= b.week - w ? a : b;
  return { level: a.level + (b.level - a.level) * k, text: nearest.text };
}

/** Approximate size: crown–rump length (to 13 weeks) or crown–heel length, cm; weight, g. */
const SIZES: { week: number; length: number; weight: number }[] = [
  { week: 4, length: 0.1, weight: 0 },
  { week: 6, length: 0.5, weight: 0 },
  { week: 8, length: 1.6, weight: 1 },
  { week: 10, length: 3.1, weight: 4 },
  { week: 12, length: 6, weight: 14 },
  { week: 16, length: 16, weight: 100 },
  { week: 20, length: 25, weight: 300 },
  { week: 24, length: 30, weight: 600 },
  { week: 28, length: 35, weight: 1000 },
  { week: 32, length: 42, weight: 1700 },
  { week: 36, length: 47, weight: 2600 },
  { week: 40, length: 50, weight: 3200 },
];

export function sizeAt(week: number): { length: number; weight: number } {
  const w = Math.min(Math.max(week, 4), TERM);
  const i = Math.max(0, SIZES.findIndex((r) => r.week > w) - 1);
  const a = SIZES[i];
  const b = SIZES[Math.min(i + 1, SIZES.length - 1)];
  const k = b.week === a.week ? 0 : (w - a.week) / (b.week - a.week);
  return { length: a.length + (b.length - a.length) * k, weight: a.weight + (b.weight - a.weight) * k };
}

export const trimester = (week: number) => (week < 14 ? 1 : week < 28 ? 2 : 3);

/** Chance the baby lies head down, for the model (breech is common early, rare at term). */
export const cephalic = (week: number) => (week < 26 ? 0 : week > 34 ? 1 : (week - 26) / 8);

/* ---------------------------------------------------------------- events */

export type Kind = "fetus" | "care" | "risk";
export type Event = {
  id: string;
  /** Week it starts and ends (inclusive); a single week when they are equal. */
  from: number;
  to: number;
  kind: Kind;
  title: string;
  detail: string;
};

export const KIND_NAME: Record<Kind, string> = { fetus: "Baby", care: "Antenatal care", risk: "Watch for" };

export const EVENTS: Event[] = [
  /* ---- the baby ---- */
  { id: "implantation", from: 3, to: 3, kind: "fetus", title: "Implantation", detail: "The blastocyst implants about 6–7 days after fertilisation; hCG becomes detectable in maternal blood soon after." },
  { id: "organogenesis", from: 3, to: 8, kind: "fetus", title: "Organogenesis", detail: "The embryonic period (weeks 3–8 after fertilisation): most sensitive to teratogens, so most major malformations start here." },
  { id: "heart", from: 6, to: 6, kind: "fetus", title: "Cardiac activity on scan", detail: "Seen on transvaginal ultrasound from about 6 weeks; gestational sac from about 4.5–5 weeks." },
  { id: "fetal-period", from: 9, to: 9, kind: "fetus", title: "Fetus from now", detail: "The embryo is called a fetus from the 9th week; growth and maturation from here." },
  { id: "sex", from: 12, to: 14, kind: "fetus", title: "External genitalia differentiate", detail: "Distinguishable on ultrasound from mid-pregnancy. Sex determination is illegal in India (PCPNDT Act, 1994)." },
  { id: "quickening", from: 18, to: 20, kind: "fetus", title: "Quickening", detail: "First fetal movements felt: about 18–20 weeks in a primigravida, 16–18 weeks in a multigravida." },
  { id: "surfactant", from: 24, to: 34, kind: "fetus", title: "Surfactant", detail: "Type II pneumocytes appear around 20–24 weeks; enough surfactant for breathing by about 34–35 weeks. L/S ratio above 2 means mature lungs." },
  { id: "viability", from: 28, to: 28, kind: "fetus", title: "Viability (as defined in India)", detail: "Traditionally 28 weeks; with modern neonatal care many units treat 24 weeks as the limit." },
  { id: "breech", from: 28, to: 34, kind: "fetus", title: "Turns head down", detail: "Breech in about 25% at 28 weeks but only 3–4% at term: most babies turn spontaneously." },
  { id: "term", from: 37, to: 40, kind: "fetus", title: "Term", detail: "Term is 37 to 42 weeks; preterm is before 37 completed weeks, post-term after 42." },

  /* ---- antenatal care ---- */
  { id: "booking", from: 6, to: 12, kind: "care", title: "Booking visit", detail: "Register in the first trimester: history, BP, weight, Hb, blood group and Rh, urine, HIV, syphilis (VDRL), HBsAg, blood sugar; folic acid." },
  { id: "dating", from: 6, to: 13, kind: "care", title: "Dating scan", detail: "Crown–rump length is the most accurate way to date a pregnancy (±5–7 days) up to 13+6 weeks." },
  { id: "nt", from: 11, to: 14, kind: "care", title: "NT scan and first-trimester screen", detail: "Nuchal translucency (11 to 13+6 weeks) with PAPP-A and free β-hCG: the combined test for trisomy 21." },
  { id: "folate", from: 0, to: 12, kind: "care", title: "Folic acid", detail: "400 µg daily from before conception to 12 weeks; 4–5 mg with a previous neural tube defect or on antiepileptics." },
  { id: "iron", from: 14, to: 40, kind: "care", title: "Iron and calcium", detail: "Iron–folic acid (60 mg elemental iron, 500 µg folic acid) daily from the second trimester, and calcium 1 g daily (India's programme guidance)." },
  { id: "td", from: 16, to: 36, kind: "care", title: "Tetanus–diphtheria (Td)", detail: "Two doses 4 weeks apart in a first pregnancy, early in pregnancy; one booster dose if vaccinated in the last 3 years." },
  { id: "quad", from: 15, to: 20, kind: "care", title: "Quadruple test", detail: "AFP, hCG, unconjugated oestriol, inhibin A. Down syndrome: AFP and oestriol low, hCG and inhibin high." },
  { id: "anomaly", from: 18, to: 20, kind: "care", title: "Anomaly scan", detail: "Detailed scan of fetal anatomy at 18–20 weeks." },
  { id: "ogtt", from: 24, to: 28, kind: "care", title: "Screen for gestational diabetes", detail: "75 g OGTT at 24–28 weeks (India's DIPSI: 2-hour value of 140 mg/dL or more, non-fasting); also at the first visit." },
  { id: "antid", from: 28, to: 28, kind: "care", title: "Anti-D for Rh-negative mothers", detail: "Routine antenatal anti-D at 28 weeks if Rh-negative and unsensitised (indirect Coombs negative); again within 72 hours of delivering an Rh-positive baby." },
  { id: "growth", from: 28, to: 36, kind: "care", title: "Growth and fetal well-being", detail: "Symphysis–fundal height in cm roughly matches the weeks from 24 weeks; growth scans and Doppler when growth restriction is suspected." },
  { id: "visits", from: 0, to: 40, kind: "care", title: "Antenatal visits", detail: "At least 4 visits (India's minimum): before 12 weeks, 14–26, 28–34 and 36 weeks to term; WHO advises 8 contacts." },

  /* ---- what to watch for ---- */
  { id: "ectopic", from: 5, to: 9, kind: "risk", title: "Ectopic pregnancy", detail: "Amenorrhoea, pain, bleeding. Ampulla is the commonest site; hCG above the discriminatory zone with an empty uterus on scan." },
  { id: "hyperemesis", from: 6, to: 14, kind: "risk", title: "Hyperemesis gravidarum", detail: "Peaks about 9–12 weeks with hCG; more with twins and molar pregnancy. Wernicke's encephalopathy if thiamine is not given." },
  { id: "miscarriage", from: 0, to: 20, kind: "risk", title: "Miscarriage", detail: "Pregnancy loss before viability; most are in the first trimester, often from chromosomal abnormalities (trisomy 16 commonest)." },
  { id: "molar", from: 8, to: 16, kind: "risk", title: "Molar pregnancy", detail: "Uterus larger than dates, very high hCG, snowstorm appearance on scan, early pre-eclampsia, theca lutein cysts." },
  { id: "mtp", from: 0, to: 24, kind: "risk", title: "Medical termination (MTP Act, 2021)", detail: "Up to 20 weeks on one doctor's opinion, 20–24 weeks on two for special categories; beyond 24 weeks only for substantial fetal anomalies, via a medical board." },
  { id: "cervical", from: 14, to: 26, kind: "risk", title: "Cervical insufficiency", detail: "Painless dilatation and second-trimester loss; cerclage (McDonald, Shirodkar) usually at 12–14 weeks." },
  { id: "pih", from: 20, to: 40, kind: "risk", title: "Pre-eclampsia", detail: "New hypertension (140/90 or more) after 20 weeks with proteinuria or end-organ signs; low-dose aspirin from 12 weeks for those at high risk." },
  { id: "aph", from: 28, to: 40, kind: "risk", title: "Antepartum haemorrhage", detail: "Bleeding after 28 weeks (India) or 24 weeks: placenta praevia is painless and recurrent; abruption is painful with a tense, tender uterus." },
  { id: "preterm", from: 24, to: 36, kind: "risk", title: "Preterm labour", detail: "Before 37 weeks. Antenatal steroids (betamethasone 12 mg IM twice, 24 hours apart) from 24 to 34 weeks; magnesium sulphate below 32 weeks for neuroprotection." },
  { id: "postterm", from: 40, to: 40, kind: "risk", title: "Post-term pregnancy", detail: "Beyond 42 weeks: induction is usually offered from 41 weeks to lower the risk of stillbirth." },
];

export const eventsAt = (week: number) => EVENTS.filter((e) => week >= e.from && week <= e.to);

/* ---------------------------------------------------------------- hormones */

export type Hormone = { id: string; name: string; colour: string; at: (week: number) => number; note: string };

/** Relative levels (0 to 1) across pregnancy, for the curve, with one line on each. */
export const HORMONES: Hormone[] = [
  {
    id: "hcg",
    name: "hCG",
    colour: "#f2c230",
    at: (w) => (w < 3 ? 0 : w < 10 ? Math.min(1, ((w - 3) / 7) ** 1.6) : w < 16 ? 1 - ((w - 10) / 6) * 0.8 : 0.2),
    note: "Doubles every 48 hours early on, peaks at 8–10 weeks (about 100,000 IU/L), then falls to a plateau.",
  },
  {
    id: "progesterone",
    name: "Progesterone",
    colour: "#b9a8f5",
    at: (w) => Math.min(1, 0.08 + (w / 40) ** 1.2),
    note: "From the corpus luteum until the placenta takes over at 7–9 weeks (the luteo-placental shift), then rises to term.",
  },
  {
    id: "oestriol",
    name: "Oestriol",
    colour: "#7fd8a3",
    at: (w) => Math.min(1, (w / 40) ** 2.2),
    note: "Made by the placenta from fetal adrenal DHEA-S: a marker of the fetoplacental unit. Rises steeply in the third trimester.",
  },
  {
    id: "hpl",
    name: "hPL",
    colour: "#ff8a80",
    at: (w) => (w < 5 ? 0 : Math.min(1, ((w - 5) / 33) ** 1.1)),
    note: "Human placental lactogen rises with placental mass; it makes the mother insulin resistant, which is why diabetes is screened at 24–28 weeks.",
  },
];
