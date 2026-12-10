// Hot or Cold data. DRAFT: every entry needs a doctor's review before launch.
// Each entity sits in a three-level family (l1 > l2 > l3) and carries tags
// (adverse effects for drugs, identifying features for bugs).

export type Entity = {
  name: string;
  l1: string;
  l2: string;
  l3: string;
  tags: string[];
};

const e = (name: string, l1: string, l2: string, l3: string, tags: string[]): Entity => ({
  name,
  l1,
  l2,
  l3,
  tags,
});

export const DRUG_LEVELS = ["Area", "Class", "Subclass"] as const;
export const BUG_LEVELS = ["Kingdom", "Group", "Genus / family"] as const;

export const DRUGS: Entity[] = [
  // Cardiovascular
  e("Atenolol", "Cardiovascular", "Beta blocker", "Beta-1 selective", ["Bradycardia", "Masks hypoglycaemia"]),
  e("Metoprolol", "Cardiovascular", "Beta blocker", "Beta-1 selective", ["Bradycardia", "Masks hypoglycaemia"]),
  e("Propranolol", "Cardiovascular", "Beta blocker", "Non-selective", ["Bradycardia", "Bronchospasm", "Masks hypoglycaemia"]),
  e("Enalapril", "Cardiovascular", "RAAS inhibitor", "ACE inhibitor", ["Dry cough", "Hyperkalaemia", "Teratogenic", "Angioedema"]),
  e("Ramipril", "Cardiovascular", "RAAS inhibitor", "ACE inhibitor", ["Dry cough", "Hyperkalaemia", "Teratogenic", "Angioedema"]),
  e("Losartan", "Cardiovascular", "RAAS inhibitor", "ARB", ["Hyperkalaemia", "Teratogenic"]),
  e("Amlodipine", "Cardiovascular", "Calcium channel blocker", "Dihydropyridine", ["Pedal oedema", "Gingival hyperplasia"]),
  e("Nifedipine", "Cardiovascular", "Calcium channel blocker", "Dihydropyridine", ["Gingival hyperplasia", "Reflex tachycardia"]),
  e("Verapamil", "Cardiovascular", "Calcium channel blocker", "Non-dihydropyridine", ["Bradycardia", "Constipation", "Gingival hyperplasia"]),
  e("Diltiazem", "Cardiovascular", "Calcium channel blocker", "Non-dihydropyridine", ["Bradycardia"]),
  e("Furosemide", "Cardiovascular", "Diuretic", "Loop diuretic", ["Ototoxic", "Hypokalaemia", "Hyperuricaemia"]),
  e("Hydrochlorothiazide", "Cardiovascular", "Diuretic", "Thiazide", ["Hypokalaemia", "Hyperuricaemia", "Hyperglycaemia"]),
  e("Spironolactone", "Cardiovascular", "Diuretic", "Potassium-sparing", ["Hyperkalaemia", "Gynaecomastia"]),
  e("Amiodarone", "Cardiovascular", "Antiarrhythmic", "Class III", ["QT prolongation", "Pulmonary fibrosis", "Thyroid dysfunction"]),
  e("Digoxin", "Cardiovascular", "Cardiac glycoside", "", ["Narrow therapeutic index", "Bradycardia", "Gynaecomastia"]),
  e("Atorvastatin", "Cardiovascular", "Lipid-lowering", "Statin", ["Myopathy", "Hepatotoxic"]),
  // Blood
  e("Warfarin", "Blood", "Anticoagulant", "Vitamin K antagonist", ["Teratogenic", "Narrow therapeutic index", "Bleeding"]),
  e("Heparin", "Blood", "Anticoagulant", "Heparin", ["Bleeding", "Thrombocytopenia"]),
  e("Aspirin", "Blood", "Antiplatelet", "COX inhibitor", ["Bleeding", "Gastric irritation"]),
  e("Clopidogrel", "Blood", "Antiplatelet", "P2Y12 inhibitor", ["Bleeding"]),
  // CNS
  e("Phenytoin", "CNS", "Antiepileptic", "Sodium channel blocker", ["Gingival hyperplasia", "Teratogenic", "CYP inducer", "Narrow therapeutic index"]),
  e("Carbamazepine", "CNS", "Antiepileptic", "Sodium channel blocker", ["Teratogenic", "CYP inducer", "Hyponatraemia"]),
  e("Sodium valproate", "CNS", "Antiepileptic", "Broad-spectrum", ["Teratogenic", "Hepatotoxic", "Weight gain"]),
  e("Lithium", "CNS", "Mood stabiliser", "", ["Narrow therapeutic index", "Teratogenic", "Hypothyroidism", "Nephrogenic diabetes insipidus"]),
  e("Haloperidol", "CNS", "Antipsychotic", "Typical", ["Extrapyramidal effects", "QT prolongation", "Hyperprolactinaemia"]),
  e("Chlorpromazine", "CNS", "Antipsychotic", "Typical", ["Extrapyramidal effects", "QT prolongation", "Hyperprolactinaemia"]),
  e("Olanzapine", "CNS", "Antipsychotic", "Atypical", ["Weight gain", "Metabolic syndrome"]),
  e("Clozapine", "CNS", "Antipsychotic", "Atypical", ["Agranulocytosis", "Weight gain", "Metabolic syndrome"]),
  e("Fluoxetine", "CNS", "Antidepressant", "SSRI", ["Serotonin syndrome", "CYP inhibitor"]),
  e("Amitriptyline", "CNS", "Antidepressant", "Tricyclic", ["Anticholinergic effects", "Weight gain", "QT prolongation"]),
  e("Diazepam", "CNS", "Sedative", "Benzodiazepine", ["Respiratory depression", "Dependence"]),
  // Endocrine
  e("Metformin", "Endocrine", "Antidiabetic", "Biguanide", ["Lactic acidosis", "Vitamin B12 deficiency"]),
  e("Glibenclamide", "Endocrine", "Antidiabetic", "Sulfonylurea", ["Hypoglycaemia", "Weight gain"]),
  e("Pioglitazone", "Endocrine", "Antidiabetic", "Thiazolidinedione", ["Weight gain", "Fluid retention"]),
  e("Carbimazole", "Endocrine", "Antithyroid", "Thioamide", ["Agranulocytosis", "Teratogenic"]),
  e("Propylthiouracil", "Endocrine", "Antithyroid", "Thioamide", ["Agranulocytosis", "Hepatotoxic"]),
  e("Prednisolone", "Endocrine", "Corticosteroid", "", ["Hyperglycaemia", "Osteoporosis", "Cushingoid features"]),
  // Anti-infective
  e("Amoxicillin", "Anti-infective", "Beta-lactam", "Penicillin", ["Hypersensitivity"]),
  e("Ceftriaxone", "Anti-infective", "Beta-lactam", "Cephalosporin", ["Hypersensitivity", "Biliary sludging"]),
  e("Gentamicin", "Anti-infective", "Aminoglycoside", "", ["Ototoxic", "Nephrotoxic"]),
  e("Ciprofloxacin", "Anti-infective", "Fluoroquinolone", "", ["Tendon rupture", "QT prolongation", "CYP inhibitor"]),
  e("Doxycycline", "Anti-infective", "Tetracycline", "", ["Photosensitivity", "Tooth discolouration"]),
  e("Erythromycin", "Anti-infective", "Macrolide", "", ["QT prolongation", "CYP inhibitor"]),
  e("Azithromycin", "Anti-infective", "Macrolide", "", ["QT prolongation"]),
  e("Metronidazole", "Anti-infective", "Nitroimidazole", "", ["Disulfiram-like reaction", "Metallic taste"]),
  e("Rifampicin", "Anti-infective", "Antitubercular", "First-line", ["CYP inducer", "Hepatotoxic", "Orange body fluids"]),
  e("Isoniazid", "Anti-infective", "Antitubercular", "First-line", ["Hepatotoxic", "Peripheral neuropathy"]),
  e("Pyrazinamide", "Anti-infective", "Antitubercular", "First-line", ["Hepatotoxic", "Hyperuricaemia"]),
  e("Ethambutol", "Anti-infective", "Antitubercular", "First-line", ["Optic neuritis"]),
  e("Fluconazole", "Anti-infective", "Antifungal", "Azole", ["CYP inhibitor", "Hepatotoxic"]),
  e("Ketoconazole", "Anti-infective", "Antifungal", "Azole", ["CYP inhibitor", "Hepatotoxic", "Gynaecomastia"]),
  e("Amphotericin B", "Anti-infective", "Antifungal", "Polyene", ["Nephrotoxic", "Infusion reactions"]),
  e("Chloroquine", "Anti-infective", "Antimalarial", "4-aminoquinoline", ["Retinopathy", "QT prolongation"]),
  e("Primaquine", "Anti-infective", "Antimalarial", "8-aminoquinoline", ["Haemolysis in G6PD deficiency"]),
  e("Acyclovir", "Anti-infective", "Antiviral", "Nucleoside analogue", ["Nephrotoxic"]),
  // Respiratory and GI
  e("Salbutamol", "Respiratory & GI", "Bronchodilator", "Beta-2 agonist", ["Tremor", "Tachycardia", "Hypokalaemia"]),
  e("Theophylline", "Respiratory & GI", "Bronchodilator", "Methylxanthine", ["Narrow therapeutic index", "Tachycardia"]),
  e("Omeprazole", "Respiratory & GI", "Acid suppressant", "Proton pump inhibitor", ["CYP inhibitor", "Hypomagnesaemia"]),
  e("Cimetidine", "Respiratory & GI", "Acid suppressant", "H2 blocker", ["CYP inhibitor", "Gynaecomastia"]),
  e("Ondansetron", "Respiratory & GI", "Antiemetic", "5-HT3 antagonist", ["QT prolongation", "Constipation"]),
  // Pain and inflammation
  e("Ibuprofen", "Pain & inflammation", "NSAID", "Non-selective COX inhibitor", ["Gastric irritation", "Nephrotoxic"]),
  e("Celecoxib", "Pain & inflammation", "NSAID", "COX-2 selective", ["Thrombotic risk", "Nephrotoxic"]),
  e("Paracetamol", "Pain & inflammation", "Analgesic", "", ["Hepatotoxic"]),
  e("Morphine", "Pain & inflammation", "Opioid", "", ["Respiratory depression", "Constipation", "Miosis"]),
];

export const BUGS: Entity[] = [
  // Gram-positive cocci
  e("Staphylococcus aureus", "Bacteria", "Gram-positive cocci", "Staphylococcus", ["Catalase-positive", "Coagulase-positive", "Toxin-mediated disease"]),
  e("Staphylococcus epidermidis", "Bacteria", "Gram-positive cocci", "Staphylococcus", ["Catalase-positive", "Coagulase-negative", "Biofilm formation"]),
  e("Staphylococcus saprophyticus", "Bacteria", "Gram-positive cocci", "Staphylococcus", ["Catalase-positive", "Coagulase-negative", "Causes UTI"]),
  e("Streptococcus pyogenes", "Bacteria", "Gram-positive cocci", "Streptococcus", ["Catalase-negative", "Beta-haemolytic", "Post-infectious sequelae"]),
  e("Streptococcus pneumoniae", "Bacteria", "Gram-positive cocci", "Streptococcus", ["Catalase-negative", "Alpha-haemolytic", "Encapsulated"]),
  e("Enterococcus faecalis", "Bacteria", "Gram-positive cocci", "Enterococcus", ["Catalase-negative", "Causes UTI"]),
  // Gram-positive bacilli
  e("Clostridium tetani", "Bacteria", "Gram-positive bacilli", "Clostridium", ["Spore-forming", "Anaerobic", "Toxin-mediated disease", "Motile"]),
  e("Clostridium botulinum", "Bacteria", "Gram-positive bacilli", "Clostridium", ["Spore-forming", "Anaerobic", "Toxin-mediated disease", "Motile"]),
  e("Clostridium perfringens", "Bacteria", "Gram-positive bacilli", "Clostridium", ["Spore-forming", "Anaerobic", "Toxin-mediated disease", "Non-motile"]),
  e("Bacillus anthracis", "Bacteria", "Gram-positive bacilli", "Bacillus", ["Spore-forming", "Encapsulated", "Zoonosis", "Non-motile", "Toxin-mediated disease"]),
  e("Corynebacterium diphtheriae", "Bacteria", "Gram-positive bacilli", "Corynebacterium", ["Toxin-mediated disease", "Non-motile"]),
  e("Listeria monocytogenes", "Bacteria", "Gram-positive bacilli", "Listeria", ["Motile", "Intracellular"]),
  // Acid-fast
  e("Mycobacterium tuberculosis", "Bacteria", "Acid-fast bacilli", "Mycobacterium", ["Acid-fast", "Intracellular", "Slow-growing"]),
  e("Mycobacterium leprae", "Bacteria", "Acid-fast bacilli", "Mycobacterium", ["Acid-fast", "Intracellular", "Slow-growing", "Cannot be cultured in vitro"]),
  // Gram-negative cocci
  e("Neisseria gonorrhoeae", "Bacteria", "Gram-negative cocci", "Neisseria", ["Oxidase-positive", "Diplococci", "Intracellular"]),
  e("Neisseria meningitidis", "Bacteria", "Gram-negative cocci", "Neisseria", ["Oxidase-positive", "Diplococci", "Encapsulated"]),
  // Gram-negative bacilli
  e("Escherichia coli", "Bacteria", "Gram-negative bacilli", "Enterobacterales", ["Lactose fermenter", "Oxidase-negative", "Motile", "Causes UTI"]),
  e("Klebsiella pneumoniae", "Bacteria", "Gram-negative bacilli", "Enterobacterales", ["Lactose fermenter", "Oxidase-negative", "Non-motile", "Encapsulated", "Urease-positive"]),
  e("Proteus mirabilis", "Bacteria", "Gram-negative bacilli", "Enterobacterales", ["Non-lactose fermenter", "Oxidase-negative", "Motile", "Urease-positive", "Causes UTI"]),
  e("Salmonella Typhi", "Bacteria", "Gram-negative bacilli", "Enterobacterales", ["Non-lactose fermenter", "Oxidase-negative", "Motile", "Intracellular"]),
  e("Shigella dysenteriae", "Bacteria", "Gram-negative bacilli", "Enterobacterales", ["Non-lactose fermenter", "Oxidase-negative", "Non-motile"]),
  e("Pseudomonas aeruginosa", "Bacteria", "Gram-negative bacilli", "Non-fermenter", ["Oxidase-positive", "Non-lactose fermenter", "Motile"]),
  // Curved
  e("Vibrio cholerae", "Bacteria", "Curved gram-negative bacilli", "Vibrio", ["Oxidase-positive", "Motile", "Toxin-mediated disease"]),
  e("Helicobacter pylori", "Bacteria", "Curved gram-negative bacilli", "Helicobacter", ["Oxidase-positive", "Urease-positive", "Motile"]),
  // Coccobacilli
  e("Haemophilus influenzae", "Bacteria", "Gram-negative coccobacilli", "Haemophilus", ["Oxidase-positive", "Encapsulated"]),
  e("Brucella melitensis", "Bacteria", "Gram-negative coccobacilli", "Brucella", ["Oxidase-positive", "Urease-positive", "Zoonosis", "Intracellular", "Non-motile"]),
  // Spirochaetes
  e("Treponema pallidum", "Bacteria", "Spirochaetes", "Treponema", ["Motile", "Cannot be cultured in vitro"]),
  e("Leptospira interrogans", "Bacteria", "Spirochaetes", "Leptospira", ["Motile", "Zoonosis"]),
  // Obligate intracellular
  e("Orientia tsutsugamushi", "Bacteria", "Obligate intracellular bacteria", "Rickettsiae", ["Obligate intracellular", "Arthropod-borne"]),
  e("Rickettsia prowazekii", "Bacteria", "Obligate intracellular bacteria", "Rickettsiae", ["Obligate intracellular", "Arthropod-borne"]),
  e("Chlamydia trachomatis", "Bacteria", "Obligate intracellular bacteria", "Chlamydiae", ["Obligate intracellular"]),
  // Viruses
  e("Herpes simplex virus", "Virus", "DNA virus", "Herpesviridae", ["Enveloped", "Latent infection"]),
  e("Varicella-zoster virus", "Virus", "DNA virus", "Herpesviridae", ["Enveloped", "Latent infection", "Vaccine available"]),
  e("Epstein-Barr virus", "Virus", "DNA virus", "Herpesviridae", ["Enveloped", "Latent infection", "Oncogenic"]),
  e("Cytomegalovirus", "Virus", "DNA virus", "Herpesviridae", ["Enveloped", "Latent infection"]),
  e("Hepatitis B virus", "Virus", "DNA virus", "Hepadnaviridae", ["Enveloped", "Oncogenic", "Vaccine available"]),
  e("Human papillomavirus", "Virus", "DNA virus", "Papillomaviridae", ["Non-enveloped", "Oncogenic", "Vaccine available"]),
  e("Adenovirus", "Virus", "DNA virus", "Adenoviridae", ["Non-enveloped"]),
  e("HIV-1", "Virus", "RNA virus", "Retroviridae", ["Enveloped", "Reverse transcriptase"]),
  e("HTLV-1", "Virus", "RNA virus", "Retroviridae", ["Enveloped", "Reverse transcriptase", "Oncogenic"]),
  e("Influenza virus", "Virus", "RNA virus", "Orthomyxoviridae", ["Enveloped", "Segmented genome", "Vaccine available"]),
  e("Measles virus", "Virus", "RNA virus", "Paramyxoviridae", ["Enveloped", "Vaccine available"]),
  e("Mumps virus", "Virus", "RNA virus", "Paramyxoviridae", ["Enveloped", "Vaccine available"]),
  e("Rabies virus", "Virus", "RNA virus", "Rhabdoviridae", ["Enveloped", "Zoonosis", "Vaccine available"]),
  e("Dengue virus", "Virus", "RNA virus", "Flaviviridae", ["Enveloped", "Arthropod-borne"]),
  e("Hepatitis C virus", "Virus", "RNA virus", "Flaviviridae", ["Enveloped", "Oncogenic"]),
  e("Poliovirus", "Virus", "RNA virus", "Picornaviridae", ["Non-enveloped", "Vaccine available"]),
  e("Hepatitis A virus", "Virus", "RNA virus", "Picornaviridae", ["Non-enveloped", "Vaccine available"]),
  e("Rotavirus", "Virus", "RNA virus", "Reoviridae", ["Non-enveloped", "Segmented genome", "Vaccine available"]),
  e("Rubella virus", "Virus", "RNA virus", "Togaviridae", ["Enveloped", "Vaccine available"]),
  // Fungi
  e("Candida albicans", "Fungus", "Yeast", "Candida", ["Opportunistic", "Germ tube positive"]),
  e("Cryptococcus neoformans", "Fungus", "Yeast", "Cryptococcus", ["Opportunistic", "Encapsulated"]),
  e("Aspergillus fumigatus", "Fungus", "Mould", "Aspergillus", ["Opportunistic", "Septate hyphae"]),
  e("Mucor", "Fungus", "Mould", "Mucorales", ["Opportunistic", "Non-septate hyphae"]),
  e("Histoplasma capsulatum", "Fungus", "Dimorphic fungus", "Histoplasma", ["Dimorphic", "Intracellular"]),
  // Parasites
  e("Plasmodium falciparum", "Parasite", "Protozoa", "Plasmodium", ["Arthropod-borne", "Intracellular"]),
  e("Plasmodium vivax", "Parasite", "Protozoa", "Plasmodium", ["Arthropod-borne", "Intracellular", "Relapses"]),
  e("Entamoeba histolytica", "Parasite", "Protozoa", "Amoeba", ["Faeco-oral", "Cyst stage"]),
  e("Giardia lamblia", "Parasite", "Protozoa", "Flagellate", ["Faeco-oral", "Cyst stage"]),
  e("Ascaris lumbricoides", "Parasite", "Helminth", "Nematode", ["Faeco-oral"]),
  e("Ancylostoma duodenale", "Parasite", "Helminth", "Nematode", ["Skin penetration"]),
  e("Wuchereria bancrofti", "Parasite", "Helminth", "Nematode", ["Arthropod-borne"]),
  e("Taenia solium", "Parasite", "Helminth", "Cestode", ["Faeco-oral"]),
  e("Schistosoma haematobium", "Parasite", "Helminth", "Trematode", ["Skin penetration"]),
];

export type Temp = "Burning" | "Hot" | "Warm" | "Cool" | "Cold";

export type Feedback = {
  guess: Entity;
  score: number;
  temp: Temp;
  match: [boolean, boolean, boolean];
  shared: string[];
  correct: boolean;
};

/** How close a guess is to the target: family levels count most, shared tags add the rest. */
export function compare(guess: Entity, target: Entity): Feedback {
  const m1 = guess.l1 === target.l1;
  const m2 = m1 && guess.l2 === target.l2;
  const m3 = m2 && !!guess.l3 && guess.l3 === target.l3;
  const shared = guess.tags.filter((t) => target.tags.includes(t));
  const tagPart = target.tags.length ? (30 * shared.length) / target.tags.length : 0;
  const score = Math.min(100, (m1 ? 15 : 0) + (m2 ? 30 : 0) + (m3 ? 25 : 0) + tagPart);
  const correct = guess.name === target.name;
  const temp: Temp =
    correct || score >= 85 ? "Burning" : score >= 60 ? "Hot" : score >= 35 ? "Warm" : score >= 15 ? "Cool" : "Cold";
  return { guess, score: correct ? 100 : Math.min(99, score), temp, match: [m1, m2, m3], shared, correct };
}
