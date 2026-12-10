// MedConnections puzzles. DRAFT: needs a doctor's review before launch.
// Each puzzle has 4 groups of 4. Items must belong to exactly one group.
// level: 0 easiest ... 3 hardest (yellow, green, blue, purple).

export type Group = { name: string; level: 0 | 1 | 2 | 3; items: [string, string, string, string] };
export type Puzzle = { subject: string; groups: [Group, Group, Group, Group] };

export const PUZZLES: Puzzle[] = [
  {
    subject: "Pharmacology",
    groups: [
      { name: "Cause gynaecomastia", level: 3, items: ["Spironolactone", "Cimetidine", "Digoxin", "Ketoconazole"] },
      { name: "Cause gingival hyperplasia", level: 1, items: ["Phenytoin", "Cyclosporine", "Nifedipine", "Verapamil"] },
      { name: "Ototoxic drugs", level: 0, items: ["Gentamicin", "Furosemide", "Cisplatin", "Streptomycin"] },
      { name: "Cause pulmonary fibrosis", level: 2, items: ["Bleomycin", "Amiodarone", "Busulfan", "Nitrofurantoin"] },
    ],
  },
  {
    subject: "Anatomy",
    groups: [
      { name: "Branches of the external carotid artery", level: 1, items: ["Lingual", "Facial", "Occipital", "Maxillary"] },
      { name: "Branches of the internal carotid artery", level: 2, items: ["Ophthalmic", "Anterior cerebral", "Middle cerebral", "Posterior communicating"] },
      { name: "Branches of the subclavian artery", level: 0, items: ["Vertebral", "Internal thoracic", "Thyrocervical trunk", "Costocervical trunk"] },
      { name: "Branches of the axillary artery", level: 3, items: ["Thoracoacromial", "Lateral thoracic", "Subscapular", "Anterior circumflex humeral"] },
    ],
  },
  {
    subject: "Pathology",
    groups: [
      { name: "Psammoma bodies are seen in", level: 3, items: ["Papillary thyroid carcinoma", "Meningioma", "Serous ovarian carcinoma", "Mesothelioma"] },
      { name: "Classic translocations", level: 2, items: ["CML", "Burkitt lymphoma", "Follicular lymphoma", "APML"] },
      { name: "Tumour markers", level: 0, items: ["Alpha-fetoprotein", "CA-125", "CA 19-9", "Calcitonin"] },
      { name: "Special stains", level: 1, items: ["Congo red", "Perls' Prussian blue", "PAS", "Ziehl-Neelsen"] },
    ],
  },
  {
    subject: "Pharmacology (Antimicrobials)",
    groups: [
      { name: "Inhibit cell wall synthesis", level: 0, items: ["Vancomycin", "Cefazolin", "Bacitracin", "Fosfomycin"] },
      { name: "Act on the 30S ribosome", level: 2, items: ["Gentamicin", "Tetracycline", "Streptomycin", "Doxycycline"] },
      { name: "Act on the 50S ribosome", level: 3, items: ["Erythromycin", "Clindamycin", "Linezolid", "Chloramphenicol"] },
      { name: "Inhibit DNA gyrase", level: 1, items: ["Ciprofloxacin", "Levofloxacin", "Nalidixic acid", "Moxifloxacin"] },
    ],
  },
  {
    subject: "Physiology (Endocrine)",
    groups: [
      { name: "Hypothalamic hormones", level: 1, items: ["CRH", "GnRH", "TRH", "GHRH"] },
      { name: "Anterior pituitary hormones", level: 0, items: ["ACTH", "TSH", "FSH", "Prolactin"] },
      { name: "Adrenal cortex hormones", level: 2, items: ["Cortisol", "Aldosterone", "DHEA", "Androstenedione"] },
      { name: "Pancreatic hormones", level: 3, items: ["Insulin", "Glucagon", "Amylin", "Pancreatic polypeptide"] },
    ],
  },
  {
    subject: "Microbiology",
    groups: [
      { name: "DNA viruses", level: 3, items: ["Adenovirus", "Hepatitis B", "HPV", "Varicella-zoster"] },
      { name: "Positive-sense ssRNA viruses", level: 2, items: ["Dengue", "Rubella", "Hepatitis A", "Poliovirus"] },
      { name: "Negative-sense ssRNA viruses", level: 1, items: ["Influenza", "Measles", "Rabies", "Mumps"] },
      { name: "Retroviruses", level: 0, items: ["HIV-1", "HIV-2", "HTLV-1", "HTLV-2"] },
    ],
  },
  {
    subject: "Medicine / PSM",
    groups: [
      { name: "Vitamin A deficiency", level: 0, items: ["Bitot's spots", "Night blindness", "Keratomalacia", "Xerophthalmia"] },
      { name: "Vitamin C deficiency", level: 1, items: ["Corkscrew hairs", "Perifollicular haemorrhage", "Scorbutic rosary", "Bleeding gums"] },
      { name: "Niacin deficiency", level: 3, items: ["Casal's necklace", "Photosensitive dermatitis", "Dementia", "Diarrhoea"] },
      { name: "Thiamine deficiency", level: 2, items: ["Wernicke's encephalopathy", "Korsakoff psychosis", "Wet beriberi", "Dry beriberi"] },
    ],
  },
];
