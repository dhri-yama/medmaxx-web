// The metabolic map: metabolites (nodes, placed on a 1360 × 1440 drawing) and the enzymes that
// join them, with the diseases, drugs and toxins that block each one. Blocking an enzyme marks
// what builds up behind it and what runs short after it.
// DRAFT content, pending review by a biochemistry teacher before launch.

export type PathwayId =
  | "glycolysis"
  | "gluconeo"
  | "glycogen"
  | "hmp"
  | "galactose"
  | "fructose"
  | "tca"
  | "urea"
  | "ketone"
  | "fat";

export const PATHWAYS: { id: PathwayId; name: string; colour: string }[] = [
  { id: "glycolysis", name: "Glycolysis", colour: "#b9a8f5" },
  { id: "gluconeo", name: "Gluconeogenesis", colour: "#7fd8a3" },
  { id: "glycogen", name: "Glycogen", colour: "#f2c230" },
  { id: "hmp", name: "HMP shunt", colour: "#ff8a80" },
  { id: "galactose", name: "Galactose", colour: "#f6b8e0" },
  { id: "fructose", name: "Fructose", colour: "#ffb36b" },
  { id: "tca", name: "PDH and TCA cycle", colour: "#7cc8ff" },
  { id: "urea", name: "Urea cycle", colour: "#c3e88d" },
  { id: "ketone", name: "Ketones and cholesterol", colour: "#e0c3a0" },
  { id: "fat", name: "Fatty acids", colour: "#9ee6e0" },
];
export const pathwayById = (id: PathwayId) =>
  PATHWAYS.find((p) => p.id === id)!;

export type Node = {
  id: string;
  name: string;
  x: number;
  y: number;
  note?: string;
};

export const NODES: Node[] = [
  // glycogen and glycolysis
  { id: "glycogen", name: "Glycogen", x: 110, y: 200 },
  { id: "udpglc", name: "UDP-glucose", x: 110, y: 60 },
  { id: "g1p", name: "Glucose-1-P", x: 250, y: 200 },
  { id: "glucose", name: "Glucose", x: 430, y: 60 },
  { id: "g6p", name: "Glucose-6-P", x: 430, y: 200 },
  { id: "f6p", name: "Fructose-6-P", x: 430, y: 300 },
  { id: "f16bp", name: "Fructose-1,6-BP", x: 430, y: 400 },
  { id: "gap", name: "Glyceraldehyde-3-P", x: 430, y: 500 },
  { id: "dhap", name: "DHAP", x: 640, y: 500 },
  { id: "bpg13", name: "1,3-BPG", x: 430, y: 580 },
  { id: "pg3", name: "3-Phosphoglycerate", x: 430, y: 660 },
  { id: "pg2", name: "2-Phosphoglycerate", x: 430, y: 740 },
  { id: "pep", name: "PEP", x: 430, y: 820 },
  { id: "pyruvate", name: "Pyruvate", x: 430, y: 920 },
  { id: "lactate", name: "Lactate", x: 230, y: 920 },
  // galactose and fructose
  { id: "galactose", name: "Galactose", x: 60, y: 320 },
  { id: "gal1p", name: "Galactose-1-P", x: 250, y: 320 },
  {
    id: "galactitol",
    name: "Galactitol",
    x: 60,
    y: 420,
    note: "Made by aldose reductase when galactose piles up: it draws water into the lens (cataract).",
  },
  { id: "fructose", name: "Fructose", x: 900, y: 380 },
  { id: "f1p", name: "Fructose-1-P", x: 780, y: 440 },
  // HMP shunt
  { id: "pgluc6", name: "6-Phosphogluconate", x: 690, y: 200 },
  { id: "ru5p", name: "Ribulose-5-P", x: 890, y: 200 },
  {
    id: "r5p",
    name: "Ribose-5-P",
    x: 1080,
    y: 200,
    note: "For nucleotides. The oxidative phase also makes NADPH for glutathione, fatty acid and steroid synthesis.",
  },
  // PDH and TCA cycle
  { id: "acetylcoa", name: "Acetyl-CoA", x: 700, y: 1000 },
  { id: "oaa", name: "Oxaloacetate", x: 600, y: 1150 },
  { id: "citrate", name: "Citrate", x: 860, y: 1110 },
  { id: "isocitrate", name: "Isocitrate", x: 960, y: 1210 },
  { id: "akg", name: "α-Ketoglutarate", x: 950, y: 1320 },
  { id: "succoa", name: "Succinyl-CoA", x: 840, y: 1400 },
  { id: "succinate", name: "Succinate", x: 690, y: 1400 },
  { id: "fumarate", name: "Fumarate", x: 580, y: 1320 },
  { id: "malate", name: "Malate", x: 540, y: 1230 },
  // urea cycle
  { id: "nh3", name: "NH₃ + CO₂", x: 50, y: 1060 },
  { id: "carbp", name: "Carbamoyl-P", x: 250, y: 1060 },
  {
    id: "orotic",
    name: "Orotic acid",
    x: 250,
    y: 980,
    note: "Carbamoyl phosphate spills into pyrimidine synthesis when OTC is missing.",
  },
  { id: "ornithine", name: "Ornithine", x: 110, y: 1220 },
  { id: "citrulline", name: "Citrulline", x: 360, y: 1160 },
  { id: "argsucc", name: "Argininosuccinate", x: 360, y: 1300 },
  { id: "arginine", name: "Arginine", x: 220, y: 1380 },
  { id: "urea", name: "Urea", x: 70, y: 1380 },
  // ketones, cholesterol, fatty acids
  { id: "hmgcoa", name: "HMG-CoA", x: 930, y: 820 },
  { id: "acac", name: "Acetoacetate", x: 1110, y: 740 },
  { id: "bhb", name: "β-Hydroxybutyrate", x: 1270, y: 640 },
  { id: "mevalonate", name: "Mevalonate", x: 1110, y: 900 },
  { id: "cholesterol", name: "Cholesterol", x: 1280, y: 900 },
  { id: "malonyl", name: "Malonyl-CoA", x: 980, y: 1000 },
  { id: "palmitate", name: "Palmitate", x: 1240, y: 1000 },
  { id: "acylcoa", name: "Fatty acyl-CoA", x: 1240, y: 1110 },
  { id: "mitoacyl", name: "Acyl-CoA (mitochondria)", x: 1170, y: 1220 },
];
export const nodeById = (id: string) => NODES.find((n) => n.id === id);

export type Block = {
  kind: "disease" | "drug" | "toxin";
  name: string;
  inheritance?: string;
  builds: string[];
  lacks: string[];
  features: string[];
  clue?: string;
  treatment?: string;
  /** Cofactor or multi-enzyme causes: shown, but not asked in the test. */
  noQuiz?: boolean;
};

export type Enzyme = {
  id: string;
  short: string;
  name: string;
  from: string;
  to: string;
  pathway: PathwayId;
  where: "Cytosol" | "Mitochondria" | "Both" | "Lysosome" | "ER";
  /** Bend of the drawn arrow (pixels sideways at its middle), to keep parallel steps apart. */
  bend?: number;
  reversible?: boolean;
  rateLimiting?: boolean;
  cofactors?: string;
  regulation?: string;
  facts: string[];
  blocks?: Block[];
};

export const ENZYMES: Enzyme[] = [
  /* ---------------- glycolysis ---------------- */
  {
    id: "hk",
    short: "HK / GK",
    name: "Hexokinase / glucokinase",
    from: "glucose",
    to: "g6p",
    pathway: "glycolysis",
    where: "Cytosol",
    bend: -42,
    facts: [
      "Hexokinase: most tissues, low Km (high affinity), inhibited by glucose-6-P.",
      "Glucokinase (hexokinase IV): liver and β cells, high Km, induced by insulin, not inhibited by glucose-6-P; it is the glucose sensor of the β cell.",
      "Glucokinase mutations cause MODY 2.",
    ],
    regulation:
      "Hexokinase − glucose-6-P. Glucokinase + insulin; held in the nucleus by its regulatory protein (fructose-6-P).",
  },
  {
    id: "pgi",
    short: "PGI",
    name: "Phosphoglucose isomerase",
    from: "g6p",
    to: "f6p",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    facts: ["Freely reversible; shared by glycolysis and gluconeogenesis."],
  },
  {
    id: "pfk1",
    short: "PFK-1",
    name: "Phosphofructokinase-1",
    from: "f6p",
    to: "f16bp",
    pathway: "glycolysis",
    where: "Cytosol",
    bend: -48,
    rateLimiting: true,
    regulation:
      "+ AMP, fructose-2,6-bisphosphate (the strongest activator; made by PFK-2 under insulin). − ATP, citrate, H⁺.",
    facts: [
      "The committed and rate-limiting step of glycolysis.",
      "Irreversible: bypassed by fructose-1,6-bisphosphatase in gluconeogenesis.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Tarui disease (GSD VII, muscle PFK deficiency)",
        inheritance: "Autosomal recessive",
        builds: ["g6p", "f6p", "glycogen"],
        lacks: ["f16bp", "pyruvate", "lactate"],
        features: [
          "Exercise intolerance, cramps and myoglobinuria like McArdle disease",
          "Haemolysis (red cell PFK is partly affected)",
          "No second wind",
        ],
        clue: "McArdle-like picture plus haemolysis.",
      },
    ],
  },
  {
    id: "aldolase",
    short: "Aldolase A",
    name: "Aldolase A",
    from: "f16bp",
    to: "gap",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    facts: [
      "Splits fructose-1,6-bisphosphate into glyceraldehyde-3-P and DHAP.",
    ],
  },
  {
    id: "tpi",
    short: "TPI",
    name: "Triose phosphate isomerase",
    from: "dhap",
    to: "gap",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    facts: [
      "Turns DHAP into glyceraldehyde-3-P, so one glucose gives two trioses.",
      "DHAP is also the source of glycerol-3-P for triglycerides.",
    ],
  },
  {
    id: "gapdh",
    short: "GAPDH",
    name: "Glyceraldehyde-3-P dehydrogenase",
    from: "gap",
    to: "bpg13",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    cofactors: "NAD⁺ (makes NADH)",
    facts: [
      "The only oxidation step of glycolysis; needs NAD⁺, which LDH regenerates without oxygen.",
    ],
    blocks: [
      {
        kind: "toxin",
        name: "Iodoacetate (blocks GAPDH); arsenate (bypasses the next step)",
        builds: ["gap", "f16bp", "dhap"],
        lacks: ["bpg13", "pyruvate"],
        features: [
          "Iodoacetate binds the enzyme's SH group and stops glycolysis.",
          "Arsenate replaces phosphate: 1-arseno-3-phosphoglycerate breaks down, so the ATP of phosphoglycerate kinase is lost though glycolysis goes on.",
        ],
        clue: "Arsenate: no ATP from the step. Arsenite: blocks lipoic acid (PDH, α-KG DH).",
      },
    ],
  },
  {
    id: "pgk",
    short: "PGK",
    name: "Phosphoglycerate kinase",
    from: "bpg13",
    to: "pg3",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    facts: [
      "First substrate-level phosphorylation: makes ATP.",
      "In red cells, bisphosphoglycerate mutase diverts 1,3-BPG to 2,3-BPG (Rapoport–Luebering shunt), which lowers haemoglobin's oxygen affinity.",
    ],
  },
  {
    id: "pgm",
    short: "PGM",
    name: "Phosphoglycerate mutase",
    from: "pg3",
    to: "pg2",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    facts: ["Moves the phosphate from carbon 3 to carbon 2."],
  },
  {
    id: "enolase",
    short: "Enolase",
    name: "Enolase",
    from: "pg2",
    to: "pep",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    cofactors: "Mg²⁺",
    facts: ["Makes the high-energy enol phosphate."],
    blocks: [
      {
        kind: "toxin",
        name: "Fluoride",
        builds: ["pg2", "pg3"],
        lacks: ["pep", "pyruvate", "lactate"],
        features: [
          "Fluoride removes Mg²⁺ (as magnesium fluorophosphate) and stops enolase.",
        ],
        clue: "Blood for glucose is collected in fluoride (grey-top) tubes so the red cells stop using the glucose.",
      },
    ],
  },
  {
    id: "pk",
    short: "PK",
    name: "Pyruvate kinase",
    from: "pep",
    to: "pyruvate",
    pathway: "glycolysis",
    where: "Cytosol",
    bend: -26,
    regulation:
      "+ fructose-1,6-bisphosphate (feed-forward). − ATP, alanine; in the liver, glucagon phosphorylates and inactivates it.",
    facts: [
      "Second substrate-level phosphorylation; irreversible (bypassed by pyruvate carboxylase and PEPCK).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Pyruvate kinase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["pep", "pg2", "pg3", "bpg13"],
        lacks: ["pyruvate", "lactate"],
        features: [
          "Chronic haemolytic anaemia (red cells have no mitochondria and run on glycolysis)",
          "Raised 2,3-BPG shifts the curve right, so the anaemia is well tolerated",
          "Echinocytes (burr cells); no Heinz bodies",
        ],
        clue: "The commonest glycolytic enzyme defect causing haemolysis.",
        treatment:
          "Transfusion; splenectomy for severe disease; mitapivat (a PK activator).",
      },
    ],
  },
  {
    id: "ldh",
    short: "LDH",
    name: "Lactate dehydrogenase",
    from: "pyruvate",
    to: "lactate",
    pathway: "glycolysis",
    where: "Cytosol",
    reversible: true,
    cofactors: "NADH (gives back NAD⁺)",
    facts: [
      "Regenerates NAD⁺ so glycolysis continues without oxygen (red cells, exercising muscle).",
      "Lactate returns to the liver for gluconeogenesis: the Cori cycle.",
    ],
  },

  /* ---------------- gluconeogenesis ---------------- */
  {
    id: "pc",
    short: "PC",
    name: "Pyruvate carboxylase",
    from: "pyruvate",
    to: "oaa",
    pathway: "gluconeo",
    where: "Mitochondria",
    cofactors: "Biotin, ATP, CO₂",
    regulation:
      "+ acetyl-CoA (obligate activator: fatty acid oxidation in fasting switches it on).",
    facts: [
      "First bypass of gluconeogenesis; also tops up oxaloacetate for the TCA cycle (anaplerosis).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Pyruvate carboxylase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["pyruvate", "lactate"],
        lacks: ["oaa", "glucose"],
        features: [
          "Lactic acidosis",
          "Fasting hypoglycaemia",
          "Developmental delay",
        ],
      },
      {
        kind: "disease",
        name: "Biotin or biotinidase deficiency (all carboxylases)",
        noQuiz: true,
        builds: ["pyruvate", "lactate"],
        lacks: ["oaa", "malonyl"],
        features: [
          "Dermatitis, alopecia, seizures",
          "Raw egg white (avidin) binds biotin",
        ],
        treatment: "Biotin supplements.",
      },
    ],
  },
  {
    id: "pepck",
    short: "PEPCK",
    name: "PEP carboxykinase",
    from: "oaa",
    to: "pep",
    pathway: "gluconeo",
    where: "Both",
    bend: -90,
    cofactors: "GTP",
    regulation: "Induced by glucagon and cortisol; repressed by insulin.",
    facts: [
      "Second bypass: oxaloacetate leaves the mitochondrion as malate (or aspartate) and is made into PEP.",
    ],
  },
  {
    id: "fbpase",
    short: "FBPase-1",
    name: "Fructose-1,6-bisphosphatase",
    from: "f16bp",
    to: "f6p",
    pathway: "gluconeo",
    where: "Cytosol",
    bend: -48,
    rateLimiting: true,
    regulation:
      "− fructose-2,6-bisphosphate and AMP; + citrate. The mirror image of PFK-1.",
    facts: ["The rate-limiting step of gluconeogenesis."],
    blocks: [
      {
        kind: "disease",
        name: "Fructose-1,6-bisphosphatase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["f16bp", "lactate", "pyruvate"],
        lacks: ["f6p", "glucose"],
        features: [
          "Fasting hypoglycaemia with lactic acidosis and ketosis",
          "Hepatomegaly may be absent",
        ],
        treatment: "Avoid fasting; frequent carbohydrate feeds.",
      },
    ],
  },
  {
    id: "g6pase",
    short: "G6Pase",
    name: "Glucose-6-phosphatase",
    from: "g6p",
    to: "glucose",
    pathway: "gluconeo",
    where: "ER",
    bend: -42,
    facts: [
      "Only in liver and kidney (not muscle), so only these organs can release free glucose into the blood.",
      "Final step of both gluconeogenesis and glycogenolysis.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Von Gierke disease (GSD Ia)",
        inheritance: "Autosomal recessive",
        builds: ["g6p", "glycogen", "lactate", "pyruvate"],
        lacks: ["glucose"],
        features: [
          "Severe fasting hypoglycaemia (no free glucose from glycogen or gluconeogenesis)",
          "Lactic acidosis, hyperuricaemia (gout), hypertriglyceridaemia",
          "Massive hepatomegaly and enlarged kidneys; doll-like face",
        ],
        clue: "Hypoglycaemia that does not respond to glucagon, with high lactate.",
        treatment:
          "Frequent feeds and uncooked cornstarch at night; avoid fructose and galactose.",
      },
    ],
  },

  /* ---------------- glycogen ---------------- */
  {
    id: "pgm1",
    short: "PGM",
    name: "Phosphoglucomutase",
    from: "g1p",
    to: "g6p",
    pathway: "glycogen",
    where: "Cytosol",
    reversible: true,
    facts: ["Links glycogen and galactose to glycolysis."],
  },
  {
    id: "ugp",
    short: "UGP",
    name: "UDP-glucose pyrophosphorylase",
    from: "g1p",
    to: "udpglc",
    pathway: "glycogen",
    bend: 40,
    where: "Cytosol",
    facts: [
      "Activates glucose for glycogen synthesis; the pyrophosphate released is split, driving it forward.",
    ],
  },
  {
    id: "gs",
    short: "Synthase",
    name: "Glycogen synthase",
    from: "udpglc",
    to: "glycogen",
    pathway: "glycogen",
    bend: 50,
    where: "Cytosol",
    rateLimiting: true,
    regulation:
      "+ insulin (dephosphorylated is active), glucose-6-P. − glucagon, adrenaline (phosphorylated is inactive).",
    facts: [
      "Makes α-1,4 links; needs a primer (glycogenin).",
      "The branching enzyme then moves blocks of chain to make α-1,6 branches.",
    ],
  },
  {
    id: "gp",
    short: "Phosphorylase",
    name: "Glycogen phosphorylase",
    from: "glycogen",
    to: "g1p",
    pathway: "glycogen",
    where: "Cytosol",
    bend: 30,
    rateLimiting: true,
    cofactors: "Pyridoxal phosphate (vitamin B6)",
    regulation:
      "+ glucagon (liver), adrenaline, Ca²⁺ and AMP (muscle). − insulin, glucose-6-P, ATP.",
    facts: [
      "Cleaves α-1,4 links down to 4 residues from a branch; the debranching enzyme finishes the job.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "McArdle disease (GSD V, muscle phosphorylase)",
        inheritance: "Autosomal recessive",
        builds: ["glycogen"],
        lacks: ["g1p", "lactate"],
        features: [
          "Painful cramps and weakness on exercise; myoglobinuria (red urine)",
          "No rise in blood lactate on the ischaemic forearm test",
          "Second wind phenomenon",
        ],
        clue: "Exercise cramps with no lactate rise; blood glucose is normal.",
        treatment: "Avoid strenuous exercise; sucrose before exercise.",
      },
      {
        kind: "disease",
        name: "Hers disease (GSD VI, liver phosphorylase)",
        inheritance: "Autosomal recessive",
        builds: ["glycogen"],
        lacks: ["g1p", "glucose"],
        features: [
          "Mild fasting hypoglycaemia and hepatomegaly",
          "Milder than von Gierke disease",
        ],
      },
    ],
  },

  {
    id: "branch",
    short: "Branching",
    name: "Branching enzyme",
    from: "udpglc",
    to: "glycogen",
    pathway: "glycogen",
    where: "Cytosol",
    bend: -40,
    facts: [
      "Moves a block of 6–8 residues to make an α-1,6 branch, so glycogen is compact and has many ends for phosphorylase.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Andersen disease (GSD IV, branching enzyme)",
        inheritance: "Autosomal recessive",
        builds: ["glycogen"],
        lacks: [],
        features: [
          "Abnormal glycogen with few branches (amylopectin-like)",
          "Hepatosplenomegaly, cirrhosis and death in early childhood",
        ],
        clue: "The glycogen storage disease with cirrhosis.",
        treatment: "Liver transplant.",
      },
    ],
  },
  {
    id: "debranch",
    short: "Debranching",
    name: "Debranching enzyme",
    from: "glycogen",
    to: "glucose",
    pathway: "glycogen",
    where: "Cytosol",
    bend: -70,
    facts: [
      "Moves three residues to the main chain (transferase), then frees the branch-point residue as free glucose (α-1,6-glucosidase).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Cori disease (GSD III, debranching enzyme)",
        inheritance: "Autosomal recessive",
        builds: ["glycogen"],
        lacks: ["glucose"],
        features: [
          "Limit dextrin-like glycogen with short outer branches",
          "Like a mild von Gierke disease but lactate and uric acid are normal (gluconeogenesis works)",
          "Muscle may be involved",
        ],
        clue: "Hypoglycaemia and hepatomegaly with normal lactate.",
      },
    ],
  },
  {
    id: "acidmaltase",
    short: "Acid maltase",
    name: "Lysosomal acid α-glucosidase (acid maltase)",
    from: "glycogen",
    to: "glucose",
    pathway: "glycogen",
    where: "Lysosome",
    bend: 10,
    facts: [
      "Breaks down glycogen taken into lysosomes; a minor route, but every tissue needs it.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Pompe disease (GSD II, lysosomal acid maltase)",
        inheritance: "Autosomal recessive",
        builds: ["glycogen"],
        lacks: [],
        features: [
          "Glycogen stored in lysosomes of all organs",
          "Infantile form: cardiomegaly, hypotonia ('floppy baby'), macroglossia; death from heart failure",
          "Blood glucose is normal",
        ],
        clue: "Pompe trashes the pump: the heart. The only lysosomal storage disease among the GSDs.",
        treatment: "Enzyme replacement (alglucosidase alfa).",
      },
    ],
  },

  /* ---------------- HMP shunt ---------------- */
  {
    id: "g6pd",
    short: "G6PD",
    name: "Glucose-6-phosphate dehydrogenase",
    from: "g6p",
    to: "pgluc6",
    pathway: "hmp",
    where: "Cytosol",
    rateLimiting: true,
    cofactors: "NADP⁺ (makes NADPH)",
    regulation: "+ NADP⁺, insulin. − NADPH.",
    facts: [
      "Rate-limiting step of the HMP shunt.",
      "NADPH keeps glutathione reduced, which protects red cells from oxidants; red cells have no other source of NADPH.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "G6PD deficiency",
        inheritance: "X-linked recessive",
        builds: ["g6p"],
        lacks: ["pgluc6", "ru5p", "r5p"],
        features: [
          "Episodic haemolysis after oxidants: primaquine, dapsone, sulphonamides, nitrofurantoin, fava beans (favism), infection",
          "Heinz bodies (denatured haemoglobin) and bite cells",
          "Neonatal jaundice; protects against falciparum malaria",
        ],
        clue: "The commonest enzyme deficiency in the world; test after the episode, as young red cells have more enzyme.",
        treatment: "Avoid the triggers; transfuse in a severe crisis.",
      },
    ],
  },
  {
    id: "pgd",
    short: "6PGD",
    name: "6-Phosphogluconate dehydrogenase",
    from: "pgluc6",
    to: "ru5p",
    pathway: "hmp",
    where: "Cytosol",
    cofactors: "NADP⁺ (makes NADPH), releases CO₂",
    facts: ["Second NADPH of the oxidative phase."],
  },
  {
    id: "rpi",
    short: "Isomerase",
    name: "Ribose-5-P isomerase",
    from: "ru5p",
    to: "r5p",
    pathway: "hmp",
    where: "Cytosol",
    reversible: true,
    facts: ["Ribose-5-P for nucleotide synthesis."],
  },
  {
    id: "tk",
    short: "Transketolase",
    name: "Transketolase (non-oxidative phase)",
    from: "r5p",
    to: "f6p",
    pathway: "hmp",
    where: "Cytosol",
    reversible: true,
    bend: -50,
    cofactors: "Thiamine pyrophosphate (vitamin B1)",
    facts: [
      "Reshuffles sugars back to fructose-6-P and glyceraldehyde-3-P (with transaldolase).",
      "Red cell transketolase activity is the test for thiamine deficiency.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Thiamine deficiency (beriberi, Wernicke–Korsakoff)",
        noQuiz: true,
        builds: ["r5p", "pyruvate", "akg"],
        lacks: ["f6p", "acetylcoa", "succoa"],
        features: [
          "Thiamine is needed by transketolase, PDH, α-KG DH and branched-chain keto acid DH",
          "Wernicke: confusion, ophthalmoplegia, ataxia; give thiamine before glucose",
          "Dry beriberi (neuropathy), wet beriberi (high-output heart failure)",
        ],
        clue: "Alcoholics; giving glucose first can precipitate Wernicke's.",
        treatment: "Thiamine.",
      },
    ],
  },

  /* ---------------- galactose ---------------- */
  {
    id: "galk",
    short: "GALK",
    name: "Galactokinase",
    from: "galactose",
    to: "gal1p",
    pathway: "galactose",
    where: "Cytosol",
    facts: [
      "First step of galactose use (galactose comes from lactose in milk).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Galactokinase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["galactose", "galactitol"],
        lacks: ["gal1p"],
        features: [
          "Infantile cataracts (galactitol in the lens)",
          "Otherwise mild: no liver disease or sepsis",
        ],
        clue: "A baby who does not track objects or has no red reflex.",
        treatment: "Remove galactose and lactose from the diet.",
      },
    ],
  },
  {
    id: "galt",
    short: "GALT",
    name: "Galactose-1-P uridyltransferase",
    from: "gal1p",
    to: "g1p",
    pathway: "galactose",
    where: "Cytosol",
    facts: [
      "Galactose-1-P + UDP-glucose → glucose-1-P + UDP-galactose; epimerase turns UDP-galactose back to UDP-glucose.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Classic galactosaemia",
        inheritance: "Autosomal recessive",
        builds: ["gal1p", "galactose", "galactitol"],
        lacks: ["g1p"],
        features: [
          "Starts after milk feeds: vomiting, jaundice, hepatomegaly, failure to thrive",
          "Cataracts, intellectual disability",
          "E. coli neonatal sepsis",
        ],
        clue: "Reducing sugar in the urine that is not glucose (positive Benedict's, negative glucose oxidase).",
        treatment:
          "Stop breast milk and formula with lactose; soy-based feeds.",
      },
    ],
  },
  {
    id: "ar",
    short: "Aldose reductase",
    name: "Aldose reductase",
    from: "galactose",
    to: "galactitol",
    pathway: "galactose",
    where: "Cytosol",
    cofactors: "NADPH",
    facts: [
      "Reduces excess galactose (or glucose, to sorbitol in diabetes) to a sugar alcohol that is trapped in cells and draws water in.",
    ],
  },

  /* ---------------- fructose ---------------- */
  {
    id: "fk",
    short: "Fructokinase",
    name: "Fructokinase",
    from: "fructose",
    to: "f1p",
    pathway: "fructose",
    where: "Cytosol",
    facts: [
      "Liver; fructose enters glycolysis after PFK-1, so it is used faster than glucose.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Essential fructosuria",
        inheritance: "Autosomal recessive",
        builds: ["fructose"],
        lacks: ["f1p"],
        features: [
          "Fructose in blood and urine; harmless",
          "Hexokinase slowly uses the fructose instead",
        ],
        clue: "Benign: reducing sugar in the urine with no symptoms.",
        treatment: "None needed.",
      },
    ],
  },
  {
    id: "aldob",
    short: "Aldolase B",
    name: "Aldolase B",
    from: "f1p",
    to: "dhap",
    pathway: "fructose",
    where: "Cytosol",
    facts: ["Splits fructose-1-P into DHAP and glyceraldehyde."],
    blocks: [
      {
        kind: "disease",
        name: "Hereditary fructose intolerance",
        inheritance: "Autosomal recessive",
        builds: ["f1p"],
        lacks: ["dhap", "glucose"],
        features: [
          "Symptoms start at weaning, with fruit, honey, sucrose or sorbitol",
          "Fructose-1-P traps phosphate: no ATP, glycogenolysis and gluconeogenesis stop, so severe hypoglycaemia",
          "Vomiting, jaundice, hepatomegaly; dislikes sweets, so no dental caries",
        ],
        clue: "Hypoglycaemia after fruit juice in an infant.",
        treatment: "Remove fructose, sucrose and sorbitol from the diet.",
      },
    ],
  },

  /* ---------------- PDH and TCA ---------------- */
  {
    id: "pdh",
    short: "PDH",
    name: "Pyruvate dehydrogenase complex",
    from: "pyruvate",
    to: "acetylcoa",
    pathway: "tca",
    where: "Mitochondria",
    rateLimiting: true,
    cofactors:
      "Thiamine (B1), lipoic acid, CoA (B5), FAD (B2), NAD⁺ (B3): 'Tender Loving Care For Nancy'",
    regulation:
      "− acetyl-CoA, NADH, ATP (and PDH kinase phosphorylation). + insulin, Ca²⁺, ADP (PDH phosphatase).",
    facts: [
      "Irreversible: acetyl-CoA cannot be made back into glucose, so fat cannot make glucose.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "PDH deficiency",
        inheritance: "X-linked (E1α subunit), most cases",
        builds: ["pyruvate", "lactate"],
        lacks: ["acetylcoa"],
        features: [
          "Lactic acidosis, raised alanine",
          "Neurological defects, Leigh disease",
          "Worse with carbohydrate",
        ],
        clue: "Lactic acidosis in an infant with a normal lactate-to-pyruvate ratio.",
        treatment:
          "Ketogenic diet (high fat, low carbohydrate; lysine and leucine, the purely ketogenic amino acids); thiamine.",
      },
      {
        kind: "toxin",
        name: "Arsenite (arsenic poisoning)",
        builds: ["pyruvate", "lactate", "akg"],
        lacks: ["acetylcoa", "succoa"],
        features: [
          "Binds lipoic acid in PDH and α-KG dehydrogenase",
          "Garlic breath, rice-water stools, Mees' lines on the nails",
        ],
        treatment: "Dimercaprol.",
      },
    ],
  },
  {
    id: "cs",
    short: "Citrate synthase",
    name: "Citrate synthase",
    from: "acetylcoa",
    to: "citrate",
    pathway: "tca",
    where: "Mitochondria",
    regulation: "− ATP, NADH, succinyl-CoA, citrate.",
    facts: [
      "Acetyl-CoA + oxaloacetate → citrate.",
      "Citrate leaves the mitochondrion to carry acetyl-CoA for fatty acid synthesis.",
    ],
  },
  {
    id: "aconitase",
    short: "Aconitase",
    name: "Aconitase",
    from: "citrate",
    to: "isocitrate",
    pathway: "tca",
    where: "Mitochondria",
    reversible: true,
    facts: ["An iron-sulphur enzyme."],
    blocks: [
      {
        kind: "toxin",
        name: "Fluoroacetate (rat poison)",
        builds: ["citrate"],
        lacks: ["isocitrate", "akg"],
        features: [
          "Made into fluorocitrate, which blocks aconitase (suicide inhibition)",
        ],
        clue: "The classic example of lethal synthesis.",
      },
    ],
  },
  {
    id: "idh",
    short: "IDH",
    name: "Isocitrate dehydrogenase",
    from: "isocitrate",
    to: "akg",
    pathway: "tca",
    where: "Mitochondria",
    rateLimiting: true,
    cofactors: "NAD⁺ (makes NADH), releases CO₂",
    regulation: "+ ADP, Ca²⁺. − ATP, NADH.",
    facts: [
      "Rate-limiting step of the TCA cycle.",
      "IDH1 and IDH2 mutations are found in gliomas and AML.",
    ],
  },
  {
    id: "akgdh",
    short: "α-KG DH",
    name: "α-Ketoglutarate dehydrogenase",
    from: "akg",
    to: "succoa",
    pathway: "tca",
    where: "Mitochondria",
    cofactors: "Same five as PDH: thiamine, lipoic acid, CoA, FAD, NAD⁺",
    regulation: "− succinyl-CoA, NADH, ATP. + Ca²⁺.",
    facts: ["Like PDH, blocked in thiamine deficiency and by arsenite."],
  },
  {
    id: "scs",
    short: "SCS",
    name: "Succinyl-CoA synthetase",
    from: "succoa",
    to: "succinate",
    pathway: "tca",
    where: "Mitochondria",
    reversible: true,
    facts: [
      "The only substrate-level phosphorylation of the cycle (GTP).",
      "Succinyl-CoA is also used for haem synthesis (with glycine) and ketone body use.",
    ],
  },
  {
    id: "sdh",
    short: "SDH",
    name: "Succinate dehydrogenase (complex II)",
    from: "succinate",
    to: "fumarate",
    pathway: "tca",
    where: "Mitochondria",
    reversible: true,
    cofactors: "FAD (makes FADH₂)",
    facts: [
      "The only TCA enzyme in the inner mitochondrial membrane; also complex II of the electron transport chain.",
    ],
    blocks: [
      {
        kind: "drug",
        name: "Malonate (competitive inhibitor)",
        builds: ["succinate"],
        lacks: ["fumarate", "malate"],
        features: [
          "Malonate resembles succinate and competes for the active site",
          "Raises Km, Vmax unchanged",
        ],
        clue: "The classic example of competitive inhibition.",
      },
    ],
  },
  {
    id: "fumarase",
    short: "Fumarase",
    name: "Fumarase",
    from: "fumarate",
    to: "malate",
    pathway: "tca",
    where: "Both",
    reversible: true,
    facts: [
      "Also takes fumarate from the urea cycle (via argininosuccinate lyase) back into the TCA cycle: the aspartate–argininosuccinate shunt.",
    ],
  },
  {
    id: "mdh",
    short: "MDH",
    name: "Malate dehydrogenase",
    from: "malate",
    to: "oaa",
    pathway: "tca",
    where: "Both",
    reversible: true,
    cofactors: "NAD⁺ (makes NADH)",
    facts: [
      "Malate shuttle carries reducing equivalents and oxaloacetate across the mitochondrial membrane.",
    ],
  },

  /* ---------------- urea cycle ---------------- */
  {
    id: "cps1",
    short: "CPS-I",
    name: "Carbamoyl phosphate synthetase I",
    from: "nh3",
    to: "carbp",
    pathway: "urea",
    where: "Mitochondria",
    rateLimiting: true,
    cofactors: "2 ATP; N-acetylglutamate (obligate activator)",
    regulation: "+ N-acetylglutamate (made when arginine is high).",
    facts: [
      "Rate-limiting step of the urea cycle.",
      "CPS-II is the cytosolic enzyme for pyrimidine synthesis; it uses glutamine, not ammonia.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "CPS-I or N-acetylglutamate synthase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["nh3"],
        lacks: ["carbp", "citrulline", "urea"],
        features: [
          "Hyperammonaemia in the first days of life: lethargy, vomiting, hyperventilation, coma",
          "Orotic acid is normal or low (no carbamoyl phosphate to spill over)",
        ],
        clue: "Hyperammonaemia with no orotic aciduria. NAGS deficiency responds to carglumic acid.",
        treatment:
          "Low-protein diet, sodium benzoate and phenylbutyrate, haemodialysis in a crisis; carglumic acid for NAGS deficiency.",
      },
    ],
  },
  {
    id: "spill",
    short: "Overflow",
    name: "Overflow into pyrimidine synthesis",
    from: "carbp",
    to: "orotic",
    pathway: "urea",
    where: "Cytosol",
    facts: [
      "When OTC is missing, carbamoyl phosphate leaves the mitochondrion and is made into orotic acid.",
    ],
  },
  {
    id: "otc",
    short: "OTC",
    name: "Ornithine transcarbamylase",
    from: "carbp",
    to: "citrulline",
    pathway: "urea",
    where: "Mitochondria",
    facts: [
      "Carbamoyl phosphate + ornithine → citrulline. Ornithine comes back from arginase.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "OTC deficiency",
        inheritance: "X-linked recessive (the only X-linked urea cycle defect)",
        builds: ["carbp", "orotic", "nh3"],
        lacks: ["citrulline", "urea"],
        features: [
          "The commonest urea cycle disorder",
          "Hyperammonaemia, raised glutamine; orotic acid in the urine",
          "No megaloblastic anaemia (unlike hereditary orotic aciduria)",
        ],
        clue: "Hyperammonaemia with orotic aciduria and low citrulline.",
        treatment:
          "Low-protein diet, benzoate, phenylbutyrate, arginine or citrulline supplements.",
      },
    ],
  },
  {
    id: "ornloop",
    short: "",
    name: "Ornithine re-enters the mitochondrion",
    from: "ornithine",
    to: "citrulline",
    pathway: "urea",
    where: "Mitochondria",
    facts: [
      "Ornithine is carried into the mitochondrion to meet carbamoyl phosphate at OTC.",
    ],
  },
  {
    id: "ass",
    short: "ASS",
    name: "Argininosuccinate synthetase",
    from: "citrulline",
    to: "argsucc",
    pathway: "urea",
    where: "Cytosol",
    cofactors: "Aspartate (brings the second nitrogen), ATP",
    facts: ["Aspartate supplies the second nitrogen of urea."],
    blocks: [
      {
        kind: "disease",
        name: "Citrullinaemia type I",
        inheritance: "Autosomal recessive",
        builds: ["citrulline", "nh3"],
        lacks: ["argsucc", "urea"],
        features: ["Hyperammonaemia with very high plasma citrulline"],
        treatment: "As for other urea cycle defects; arginine supplements.",
      },
    ],
  },
  {
    id: "asl",
    short: "ASL",
    name: "Argininosuccinate lyase",
    from: "argsucc",
    to: "arginine",
    pathway: "urea",
    where: "Cytosol",
    facts: ["Releases fumarate, which goes to the TCA cycle."],
    blocks: [
      {
        kind: "disease",
        name: "Argininosuccinic aciduria",
        inheritance: "Autosomal recessive",
        builds: ["argsucc", "nh3"],
        lacks: ["arginine", "urea"],
        features: [
          "Hyperammonaemia",
          "Brittle, tufted hair (trichorrhexis nodosa)",
          "Hepatomegaly",
        ],
        treatment: "Arginine supplements, low-protein diet.",
      },
    ],
  },
  {
    id: "aslfum",
    short: "",
    name: "Fumarate to the TCA cycle",
    from: "argsucc",
    to: "fumarate",
    pathway: "urea",
    where: "Cytosol",
    facts: [
      "Fumarate made by argininosuccinate lyase is hydrated to malate: the link between the urea and TCA cycles (Krebs bicycle).",
    ],
  },
  {
    id: "arginase",
    short: "Arginase",
    name: "Arginase",
    from: "arginine",
    to: "urea",
    pathway: "urea",
    where: "Cytosol",
    facts: [
      "Arginine → urea + ornithine. Only the liver has enough arginase to make urea.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "Argininaemia",
        inheritance: "Autosomal recessive",
        builds: ["arginine"],
        lacks: ["urea", "ornithine"],
        features: [
          "Progressive spastic diplegia, growth delay",
          "Hyperammonaemia is mild or absent",
        ],
        clue: "The urea cycle defect with spastic diplegia rather than coma.",
        treatment: "Low-arginine, low-protein diet.",
      },
    ],
  },
  {
    id: "arg-orn",
    short: "",
    name: "Arginase also gives back ornithine",
    from: "arginine",
    to: "ornithine",
    pathway: "urea",
    where: "Cytosol",
    facts: ["The ornithine released by arginase starts the cycle again."],
  },

  /* ---------------- ketones and cholesterol ---------------- */
  {
    id: "hmgs",
    short: "HMG-CoA synthase",
    name: "HMG-CoA synthase",
    from: "acetylcoa",
    to: "hmgcoa",
    pathway: "ketone",
    where: "Mitochondria",
    rateLimiting: true,
    facts: [
      "The mitochondrial enzyme is rate-limiting for ketogenesis (liver only); the cytosolic form starts cholesterol synthesis.",
    ],
  },
  {
    id: "hmgl",
    short: "HMG-CoA lyase",
    name: "HMG-CoA lyase",
    from: "hmgcoa",
    to: "acac",
    pathway: "ketone",
    where: "Mitochondria",
    facts: [
      "Releases acetoacetate. The liver cannot use ketones: it lacks thiophorase (succinyl-CoA:acetoacetate CoA transferase).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "HMG-CoA lyase deficiency",
        inheritance: "Autosomal recessive",
        builds: ["hmgcoa"],
        lacks: ["acac", "bhb"],
        features: [
          "Hypoketotic hypoglycaemia with metabolic acidosis on fasting",
        ],
      },
    ],
  },
  {
    id: "bdh",
    short: "β-HB DH",
    name: "β-Hydroxybutyrate dehydrogenase",
    from: "acac",
    to: "bhb",
    pathway: "ketone",
    where: "Mitochondria",
    reversible: true,
    facts: [
      "In DKA most of the ketones are β-hydroxybutyrate, which the urine nitroprusside test does not detect; the test reads acetoacetate (and acetone).",
    ],
  },
  {
    id: "hmgr",
    short: "HMG-CoA reductase",
    name: "HMG-CoA reductase",
    from: "hmgcoa",
    to: "mevalonate",
    pathway: "ketone",
    where: "ER",
    rateLimiting: true,
    cofactors: "2 NADPH",
    regulation:
      "+ insulin, thyroxine. − cholesterol (feedback, via SREBP), glucagon, statins.",
    facts: [
      "Rate-limiting step of cholesterol synthesis; most active at night.",
    ],
    blocks: [
      {
        kind: "drug",
        name: "Statins (atorvastatin, rosuvastatin)",
        builds: ["hmgcoa"],
        lacks: ["mevalonate", "cholesterol"],
        features: [
          "Less hepatic cholesterol, so more LDL receptors: LDL falls the most",
          "Side effects: myopathy, raised transaminases",
          "Competitive inhibitors; best given at night (shorter-acting ones)",
        ],
      },
    ],
  },
  {
    id: "mev-chol",
    short: "",
    name: "Many steps (squalene, lanosterol)",
    from: "mevalonate",
    to: "cholesterol",
    pathway: "ketone",
    where: "ER",
    facts: [
      "Mevalonate → isoprene units → squalene → lanosterol → cholesterol; 27 carbons from acetyl-CoA.",
    ],
  },

  /* ---------------- fatty acids ---------------- */
  {
    id: "acc",
    short: "ACC",
    name: "Acetyl-CoA carboxylase",
    from: "acetylcoa",
    to: "malonyl",
    pathway: "fat",
    where: "Cytosol",
    rateLimiting: true,
    cofactors: "Biotin, ATP, CO₂",
    regulation:
      "+ citrate, insulin. − palmitoyl-CoA, glucagon, adrenaline (AMP kinase phosphorylates it).",
    facts: [
      "Rate-limiting step of fatty acid synthesis.",
      "Malonyl-CoA blocks CPT-I, so new fat is not burnt at once.",
    ],
  },
  {
    id: "fas",
    short: "FAS",
    name: "Fatty acid synthase",
    from: "malonyl",
    to: "palmitate",
    pathway: "fat",
    where: "Cytosol",
    cofactors: "NADPH (from the HMP shunt and malic enzyme), pantothenic acid",
    facts: [
      "A multi-enzyme complex that adds two carbons at a time up to palmitate (16 carbons).",
    ],
  },
  {
    id: "acs",
    short: "Activation",
    name: "Fatty acyl-CoA synthetase",
    from: "palmitate",
    to: "acylcoa",
    pathway: "fat",
    where: "Cytosol",
    facts: [
      "Activates fatty acids with CoA before they can enter the mitochondrion.",
    ],
  },
  {
    id: "cpt1",
    short: "CPT-I",
    name: "Carnitine palmitoyltransferase I",
    from: "acylcoa",
    to: "mitoacyl",
    pathway: "fat",
    where: "Mitochondria",
    rateLimiting: true,
    regulation: "− malonyl-CoA.",
    facts: [
      "Rate-limiting step of β-oxidation: long-chain fatty acids cross the inner membrane as acyl-carnitine.",
    ],
    blocks: [
      {
        kind: "disease",
        name: "CPT-I deficiency (liver) / carnitine deficiency",
        inheritance: "Autosomal recessive",
        builds: ["acylcoa"],
        lacks: ["mitoacyl", "acetylcoa", "acac"],
        features: [
          "Hypoketotic hypoglycaemia on fasting",
          "CPT-II deficiency (muscle): cramps and myoglobinuria after exercise or fasting",
        ],
        clue: "Fasting hypoglycaemia with low ketones.",
        treatment:
          "Avoid fasting; medium-chain triglycerides (they enter without carnitine).",
      },
    ],
  },
  {
    id: "mcad",
    short: "β-oxidation (MCAD)",
    name: "β-Oxidation (acyl-CoA dehydrogenases, MCAD)",
    from: "mitoacyl",
    to: "acetylcoa",
    pathway: "fat",
    where: "Mitochondria",
    bend: 60,
    cofactors: "FAD, NAD⁺",
    facts: [
      "Each turn shortens the chain by two carbons and gives 1 FADH₂, 1 NADH and 1 acetyl-CoA.",
      "Palmitate gives 106 ATP (net).",
    ],
    blocks: [
      {
        kind: "disease",
        name: "MCAD deficiency",
        inheritance: "Autosomal recessive",
        builds: ["mitoacyl"],
        lacks: ["acetylcoa", "acac", "bhb"],
        features: [
          "Hypoketotic hypoglycaemia after fasting or illness; vomiting, lethargy, seizures",
          "Dicarboxylic aciduria; raised C8 acylcarnitine (octanoylcarnitine)",
          "A cause of sudden infant death",
        ],
        clue: "The commonest fatty acid oxidation disorder; screened at birth in many countries.",
        treatment: "Avoid fasting; glucose during illness.",
      },
    ],
  },
];

export const enzymeById = (id: string) => ENZYMES.find((e) => e.id === id);

/** What blocking an enzyme does: the disease or drug if one is known, otherwise the plain effect. */
export function blockOf(e: Enzyme, which = 0): Block {
  const b = e.blocks?.[which];
  if (b) return b;
  return {
    kind: "drug",
    name: `If ${e.name.toLowerCase()} stops`,
    builds: [e.from],
    lacks: [e.to],
    features: [
      `${nodeById(e.from)?.name} builds up; ${nodeById(e.to)?.name} runs short.`,
    ],
  };
}
