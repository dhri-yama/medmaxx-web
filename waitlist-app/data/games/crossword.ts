// Mini crossword for the games intro. DRAFT: clues need a doctor's review.
// Shape: three 5-letter across words (rows 1, 3, 5) joined by two 5-letter down
// words (the first and last columns). Cells: rows 1/3/5 are full, rows 2/4 only
// have the first and last letter.

export type Crossword = {
  across: [string, string, string];
  down: [string, string];
};

export const CROSSWORDS: Crossword[] = [
  { across: ["LASER", "BASAL", "SINUS"], down: ["LOBES", "RALES"] },
  { across: ["COLON", "LASER", "SPINE"], down: ["CELLS", "NERVE"] },
  { across: ["STOOL", "ANION", "NERVE"], down: ["STAIN", "LANCE"] },
  { across: ["TOXIN", "SCARS", "SKULL"], down: ["TESTS", "NASAL"] },
  { across: ["THUMB", "MUCUS", "RENAL"], down: ["TUMOR", "BASAL"] },
  { across: ["AORTA", "ULCER", "ENEMA"], down: ["ACUTE", "ATRIA"] },
  { across: ["TIBIA", "SHOCK", "SALVE"], down: ["TESTS", "ANKLE"] },
  { across: ["LOBES", "MOLAR", "HILUM"], down: ["LYMPH", "SERUM"] },
  { across: ["LIVER", "PUPIL", "DOSES"], down: ["LIPID", "RALES"] },
  { across: ["ILIAC", "LANCE", "TRACT"], down: ["ISLET", "CHEST"] },
];

export const CLUES: Record<string, string> = {
  ACUTE: "Sudden in onset, not chronic",
  ANION: "Negatively charged ion",
  ANKLE: "Joint between the leg and the foot",
  AORTA: "Largest artery in the body",
  ATRIA: "Upper chambers of the heart",
  BASAL: "Lowest, as in metabolic rate",
  CELLS: "Basic units of life",
  CHEST: "Where the ribs and sternum are",
  COLON: "The large bowel",
  DOSES: "Amounts of a drug",
  ENEMA: "Fluid given by the rectum",
  HILUM: "Where vessels enter an organ",
  ILIAC: "Artery or crest of the hip",
  ISLET: "Cluster of insulin-making cells",
  LANCE: "To open an abscess",
  LASER: "Used in eye surgery",
  LIPID: "A fat",
  LIVER: "Organ that makes bile",
  LOBES: "Divisions of the lung",
  LYMPH: "Fluid carried in nodes",
  MOLAR: "Back tooth",
  MUCUS: "Slimy secretion of the airway",
  NASAL: "Relating to the nose",
  NERVE: "Carries signals to and from the brain",
  PUPIL: "Opening in the middle of the iris",
  RALES: "Crackles heard in the lungs",
  RENAL: "Relating to the kidney",
  SALVE: "Soothing ointment",
  SCARS: "Marks left after healing",
  SERUM: "Blood fluid left after clotting",
  SHOCK: "Life-threatening failure of tissue perfusion",
  SINUS: "Air-filled space in the skull",
  SKULL: "Bony case for the brain",
  SPINE: "The vertebral column",
  STAIN: "Gram's, for example",
  STOOL: "Faeces",
  TESTS: "Investigations",
  THUMB: "Digit with two phalanges",
  TIBIA: "The shinbone",
  TOXIN: "Poison made by a living organism",
  TRACT: "Pathway, as in the urinary one",
  TUMOR: "Abnormal mass of tissue",
  ULCER: "Break in the lining of the stomach",
};
