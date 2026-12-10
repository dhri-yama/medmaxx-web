// Ballpark questions. DRAFT: every figure needs a doctor's review before launch.
// Figures are the standard textbook value. Where books differ slightly, `note` says so.

export type Question = {
  q: string;
  unit: string;
  answer: number;
  note: string;
};

export const QUESTIONS: Question[] = [
  {
    q: "How many bones are there in an adult human skeleton?",
    unit: "bones",
    answer: 206,
    note: "A newborn has about 270, which fuse as we grow.",
  },
  {
    q: "How long is the adult small intestine?",
    unit: "metres",
    answer: 6,
    note: "Textbook figure of about 6 m. It is shorter in a living person because of muscle tone.",
  },
  {
    q: "How long is the adult large intestine?",
    unit: "centimetres",
    answer: 150,
    note: "About 1.5 metres, from the caecum to the anal canal.",
  },
  {
    q: "How long is a normal pregnancy, counted from the last menstrual period?",
    unit: "days",
    answer: 280,
    note: "40 weeks. Naegele's rule: add 9 months and 7 days to the LMP.",
  },
  {
    q: "What is the lifespan of a normal red blood cell?",
    unit: "days",
    answer: 120,
    note: "Red cells are removed by macrophages of the spleen after about 120 days.",
  },
  {
    q: "What is the normal glomerular filtration rate in a healthy adult?",
    unit: "mL/min",
    answer: 125,
    note: "Roughly 120 to 125 mL/min, which is about 180 litres a day.",
  },
  {
    q: "How much CSF does an adult have at any one time?",
    unit: "mL",
    answer: 150,
    note: "About 150 mL in total, replaced several times each day.",
  },
  {
    q: "How much CSF is produced in a day?",
    unit: "mL",
    answer: 500,
    note: "About 500 mL a day, around 0.35 mL per minute, mostly by the choroid plexus.",
  },
  {
    q: "What is the resting cardiac output of a healthy adult?",
    unit: "litres per minute",
    answer: 5,
    note: "About 5 L/min: a stroke volume of about 70 mL at roughly 72 beats per minute.",
  },
  {
    q: "Rule of nines: what percentage of body surface area is one whole adult lower limb?",
    unit: "% BSA",
    answer: 18,
    note: "Each lower limb is 18%. Each upper limb is 9%, the head and neck 9%, the anterior trunk 18% and the posterior trunk 18%.",
  },
  {
    q: "Rule of nines: what percentage is the whole front of the adult trunk?",
    unit: "% BSA",
    answer: 18,
    note: "The anterior trunk is 18% and the posterior trunk is also 18%.",
  },
  {
    q: "How many vertebrae are there in an adult spine, counting the fused sacral and coccygeal ones separately?",
    unit: "vertebrae",
    answer: 33,
    note: "7 cervical, 12 thoracic, 5 lumbar, 5 sacral and 4 coccygeal.",
  },
  {
    q: "What is the physical half-life of technetium-99m?",
    unit: "hours",
    answer: 6,
    note: "About 6 hours, which is why it is the workhorse of nuclear medicine.",
  },
  {
    q: "What was India's total fertility rate in NFHS-5 (2019 to 2021)?",
    unit: "children per woman",
    answer: 2,
    note: "NFHS-5 reported a TFR of 2.0, just under the replacement level of 2.1.",
  },
  {
    q: "What was India's maternal mortality ratio in SRS 2018 to 2020?",
    unit: "per 100,000 live births",
    answer: 97,
    note: "SRS special bulletin 2018 to 2020. The ratio has been falling in each bulletin.",
  },
  {
    q: "How much urine does a healthy adult pass in a day?",
    unit: "mL",
    answer: 1500,
    note: "Normal is roughly 800 to 2,000 mL a day. Oliguria is under 400 mL a day.",
  },
  {
    q: "What is the vital capacity of a healthy adult male?",
    unit: "mL",
    answer: 4600,
    note: "About 4.6 litres in a young adult male, and lower in women.",
  },
  {
    q: "What is the maximum recommended daily dose of paracetamol for a healthy adult?",
    unit: "mg",
    answer: 4000,
    note: "4 g a day. Lower limits apply in liver disease, malnutrition and chronic alcohol use.",
  },
  {
    q: "What percentage of an adult's body weight is total body water?",
    unit: "% of body weight",
    answer: 60,
    note: "About 60% in men, a little less in women (around 50%) because of more body fat.",
  },
  {
    q: "What is the total blood volume of a 70 kg adult?",
    unit: "litres",
    answer: 5,
    note: "About 70 to 75 mL/kg, so around 5 litres.",
  },
];

/** Points for a guess. Exact = 100, 5x off or worse = 0. */
export function pointsFor(guess: number, answer: number): number {
  const ratio = Math.max(guess / answer, answer / guess);
  return Math.round(Math.max(0, 1 - Math.log(ratio) / Math.log(5)) * 100);
}

export const timesOff = (guess: number, answer: number) => Math.max(guess / answer, answer / guess);
