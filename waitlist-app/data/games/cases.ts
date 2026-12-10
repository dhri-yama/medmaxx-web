// Daily Case content. DRAFT: every case needs a doctor's review before it goes live.
// Clues run vague -> classic. The last clue is the buzzword or confirmatory finding.

export type FollowUp = {
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
};

export type Case = {
  id: string;
  subject: string;
  /** Canonical diagnosis, must appear in DIAGNOSES. */
  answer: string;
  /** Other entries in DIAGNOSES that also count as correct. */
  also?: string[];
  /** Exactly six, revealed one per wrong guess. */
  clues: [string, string, string, string, string, string];
  followups: FollowUp[];
  /** High-yield facts shown after the round. */
  facts: string[];
  ref: string;
};

export const CASES: Case[] = [
  {
    id: "scrub-typhus",
    subject: "Medicine",
    answer: "Scrub typhus",
    clues: [
      "A 34-year-old farmer from a hilly district has had fever for 8 days with severe headache and body ache.",
      "He works in scrub vegetation and has been clearing grass near his field for two weeks.",
      "On examination there is generalised lymphadenopathy and a faint maculopapular rash on the trunk.",
      "Platelets are 90,000/µL and liver enzymes are mildly raised. Malaria and dengue tests are negative.",
      "A painless, black, crusted lesion with surrounding erythema is found in the axilla.",
      "Weil-Felix test: OX-K titre is raised.",
    ],
    followups: [
      {
        q: "What is the drug of choice?",
        options: ["Ceftriaxone", "Doxycycline", "Ciprofloxacin", "Chloroquine"],
        answer: 1,
        why: "Doxycycline is the drug of choice. Azithromycin is the alternative in children and pregnancy.",
      },
      {
        q: "Which arthropod transmits this infection?",
        options: ["Larval trombiculid mite (chigger)", "Body louse", "Rat flea", "Hard tick"],
        answer: 0,
        why: "Orientia tsutsugamushi is transmitted by the bite of larval trombiculid mites (chiggers).",
      },
      {
        q: "Which Weil-Felix antigen is positive in this disease?",
        options: ["OX-19", "OX-2", "OX-K", "OX-L"],
        answer: 2,
        why: "OX-K is positive in scrub typhus. OX-19 and OX-2 are positive in the epidemic and spotted fever rickettsioses.",
      },
    ],
    facts: [
      "Cause: Orientia tsutsugamushi, an obligate intracellular bacterium.",
      "The eschar is the clue that separates it from dengue and typhoid. It is seen in many but not all patients.",
      "Weil-Felix: OX-K in scrub typhus. The test is cheap but has poor sensitivity.",
      "Complications: pneumonitis, ARDS, meningoencephalitis, myocarditis.",
    ],
    ref: "Harrison's Principles of Internal Medicine, Rickettsial diseases chapter. Park's Textbook of PSM.",
  },
  {
    id: "ectopic",
    subject: "Obstetrics & Gynaecology",
    answer: "Ectopic pregnancy",
    clues: [
      "A 26-year-old woman presents with lower abdominal pain and light vaginal spotting.",
      "Her last menstrual period was 7 weeks ago. She had pelvic inflammatory disease two years ago.",
      "Pulse is 118/min and BP is 88/56 mmHg. There is marked tenderness in the right iliac fossa and guarding.",
      "Urine pregnancy test is positive. Cervical motion tenderness is present and the posterior fornix is bulging.",
      "Transvaginal ultrasound: empty uterus, a complex right adnexal mass and free fluid in the pouch of Douglas.",
      "Culdocentesis would return non-clotting blood.",
    ],
    followups: [
      {
        q: "Most common site of this condition?",
        options: ["Isthmus of the fallopian tube", "Ampulla of the fallopian tube", "Ovary", "Interstitial part of the tube"],
        answer: 1,
        why: "The ampulla is the most common site (about 70%). The isthmus is the next most common.",
      },
      {
        q: "Best management for this patient?",
        options: [
          "Methotrexate",
          "Expectant management",
          "Emergency laparotomy or laparoscopy",
          "Dilatation and curettage",
        ],
        answer: 2,
        why: "She is haemodynamically unstable with signs of rupture, so she needs emergency surgery. Methotrexate is only for stable, unruptured cases.",
      },
      {
        q: "Which is a criterion for medical management with methotrexate?",
        options: [
          "Haemodynamic instability",
          "Fetal cardiac activity present",
          "Mass size less than 3.5 to 4 cm",
          "β-hCG above 15,000 mIU/mL",
        ],
        answer: 2,
        why: "Methotrexate suits a stable patient with an unruptured mass under about 3.5 to 4 cm, no cardiac activity and a low β-hCG (usually under 5,000 mIU/mL).",
      },
    ],
    facts: [
      "Commonest site: ampulla. Commonest risk factor: previous pelvic inflammatory disease or tubal damage.",
      "Unstable or ruptured: surgery. Stable and unruptured with a low β-hCG: methotrexate.",
      "A β-hCG above the discriminatory zone with an empty uterus on ultrasound strongly suggests ectopic.",
      "Any woman of reproductive age with pain, amenorrhoea and shock is an ectopic until proven otherwise.",
    ],
    ref: "Williams Obstetrics. DC Dutta's Textbook of Obstetrics.",
  },
  {
    id: "pyloric-stenosis",
    subject: "Surgery (Paediatric)",
    answer: "Hypertrophic pyloric stenosis",
    clues: [
      "A 3-week-old firstborn boy is brought with repeated vomiting after feeds.",
      "The vomit is projectile and non-bilious. He is hungry and eager to feed again straight after vomiting.",
      "He is losing weight and has had fewer wet nappies. The anterior fontanelle is sunken.",
      "Gastric peristalsis is seen moving from left to right across the upper abdomen.",
      "A firm, mobile, olive-shaped mass is felt in the epigastrium during a feed.",
      "Blood gas: hypochloraemic, hypokalaemic metabolic alkalosis.",
    ],
    followups: [
      {
        q: "Which investigation confirms the diagnosis?",
        options: ["Barium meal", "Ultrasound abdomen", "CT abdomen", "Plain X-ray abdomen"],
        answer: 1,
        why: "Ultrasound is the investigation of choice. It shows a thickened pyloric muscle (3 mm or more) and an elongated canal (about 15 to 17 mm or more).",
      },
      {
        q: "What is the first step in management?",
        options: [
          "Immediate pyloromyotomy",
          "Correct dehydration and electrolytes",
          "Start oral feeds with thickened milk",
          "Give IV proton pump inhibitors",
        ],
        answer: 1,
        why: "It is a medical, not a surgical, emergency. Correct fluid and electrolytes (and alkalosis) first, then operate.",
      },
      {
        q: "Which operation is done?",
        options: ["Billroth I", "Heineke-Mikulicz pyloroplasty", "Ramstedt pyloromyotomy", "Gastrojejunostomy"],
        answer: 2,
        why: "Ramstedt pyloromyotomy: a longitudinal incision through the hypertrophied muscle down to the mucosa, which is left intact.",
      },
    ],
    facts: [
      "Typically a firstborn male at 2 to 8 weeks. Vomit is non-bilious because the obstruction is proximal to the ampulla of Vater.",
      "Metabolic picture: hypochloraemic hypokalaemic metabolic alkalosis, with paradoxical aciduria in late stages.",
      "Ultrasound is the investigation of choice. Barium shows the string sign or double-track sign.",
      "Treatment: resuscitate, then Ramstedt pyloromyotomy.",
    ],
    ref: "Bailey & Love's Short Practice of Surgery. Nelson Textbook of Pediatrics.",
  },
  {
    id: "myasthenia",
    subject: "Medicine (Neurology)",
    answer: "Myasthenia gravis",
    clues: [
      "A 24-year-old woman reports drooping of her eyelids and double vision that get worse towards the evening.",
      "She also has difficulty chewing a long meal and her voice becomes nasal when she talks for long.",
      "Examination shows bilateral ptosis that increases on sustained upgaze. Pupils are normal and sensation is intact.",
      "Her weakness improves after a rest, and an ice pack placed over the eye improves the ptosis.",
      "Repetitive nerve stimulation shows a decremental response. Anti-acetylcholine receptor antibodies are positive.",
      "CT chest shows an anterior mediastinal mass.",
    ],
    followups: [
      {
        q: "Which is the usual first-line symptomatic drug?",
        options: ["Pyridostigmine", "Atropine", "Edrophonium infusion", "Dantrolene"],
        answer: 0,
        why: "Pyridostigmine, an oral acetylcholinesterase inhibitor, is the first-line symptomatic treatment. Edrophonium is only a short-acting diagnostic agent.",
      },
      {
        q: "What is the likely mediastinal pathology?",
        options: ["Thymoma", "Teratoma", "Lymphoma", "Retrosternal goitre"],
        answer: 0,
        why: "Thymoma (or thymic hyperplasia) is associated with myasthenia gravis. Thymectomy is advised for thymoma.",
      },
      {
        q: "Which antibody is found in about 85% of generalised cases?",
        options: ["Anti-MuSK", "Anti-AChR", "Anti-VGCC", "Anti-GAD"],
        answer: 1,
        why: "Anti-acetylcholine receptor antibodies are found in about 85% of generalised myasthenia. Anti-VGCC is seen in Lambert-Eaton syndrome.",
      },
    ],
    facts: [
      "Fatigable weakness that improves with rest, with ocular symptoms usually first.",
      "Pathology: antibodies against postsynaptic acetylcholine receptors at the neuromuscular junction.",
      "Always image the chest (CT or MRI) for thymoma. Single-fibre EMG is the most sensitive test.",
      "Myasthenic crisis: respiratory failure needing ventilation, plasmapheresis or IVIG.",
    ],
    ref: "Harrison's Principles of Internal Medicine. Bradley's Neurology in Clinical Practice.",
  },
  {
    id: "kawasaki",
    subject: "Paediatrics",
    answer: "Kawasaki disease",
    clues: [
      "A 3-year-old boy has had a high fever for 6 days that has not responded to paracetamol or antibiotics.",
      "He is irritable. Both eyes are red but there is no discharge.",
      "His lips are cracked and red, and his tongue is red with prominent papillae.",
      "He has a swollen, painful cervical lymph node and swelling of the hands and feet with a polymorphous rash.",
      "Echocardiography shows a dilated left main coronary artery.",
      "In the second to third week the skin of the fingertips begins to peel.",
    ],
    followups: [
      {
        q: "Which treatment reduces the risk of coronary aneurysm?",
        options: [
          "Oral steroids alone",
          "IV immunoglobulin with aspirin",
          "Penicillin G",
          "Methotrexate",
        ],
        answer: 1,
        why: "IV immunoglobulin (2 g/kg) with aspirin, started within 10 days of fever onset, lowers the risk of coronary artery aneurysm.",
      },
      {
        q: "Which is the most important complication?",
        options: ["Glomerulonephritis", "Coronary artery aneurysm", "Mitral stenosis", "Encephalitis"],
        answer: 1,
        why: "Coronary artery aneurysm is the leading complication and cause of long-term morbidity.",
      },
      {
        q: "Which is the characteristic laboratory change in the second week?",
        options: ["Thrombocytosis", "Pancytopenia", "Eosinopenia", "Raised ALT only"],
        answer: 0,
        why: "Thrombocytosis typically appears in the second to third week. Early on there is neutrophilic leucocytosis and a raised ESR and CRP.",
      },
    ],
    facts: [
      "Fever for 5 days or more plus 4 of 5: bilateral non-exudative conjunctivitis, oral changes, cervical lymphadenopathy, rash, extremity changes.",
      "Medium-vessel vasculitis, mostly in children under 5.",
      "Treat with IVIG and aspirin early. Do an echocardiogram at diagnosis and follow up.",
      "Periungual peeling in the second to third week is a late sign, not a diagnostic criterion.",
    ],
    ref: "Nelson Textbook of Pediatrics. AHA Kawasaki disease guidelines.",
  },
  {
    id: "spherocytosis",
    subject: "Pathology (Haematology)",
    answer: "Hereditary spherocytosis",
    clues: [
      "A 10-year-old boy has had episodes of yellow eyes and pallor since early childhood.",
      "His father had his spleen removed as a young man for a similar problem.",
      "Examination shows mild jaundice and a palpable spleen. Ultrasound also shows gallstones.",
      "Hb is 9 g/dL with a normal MCV, a raised MCHC and a reticulocyte count of 8%.",
      "The peripheral smear shows small, dense red cells that lack central pallor. Direct Coombs test is negative.",
      "Osmotic fragility is increased.",
    ],
    followups: [
      {
        q: "Which is the most sensitive confirmatory test?",
        options: [
          "Eosin-5-maleimide (EMA) binding test",
          "Direct Coombs test",
          "Hb electrophoresis",
          "Sucrose lysis test",
        ],
        answer: 0,
        why: "EMA binding by flow cytometry is the most sensitive test. Osmotic fragility is the classic bedside test but it can miss cases.",
      },
      {
        q: "Which protein defects are most common?",
        options: [
          "Ankyrin and spectrin",
          "Glycophorin and haemoglobin",
          "G6PD and pyruvate kinase",
          "Band 3 and haptoglobin",
        ],
        answer: 0,
        why: "Defects of the red cell membrane skeleton, most commonly ankyrin, then spectrin, band 3 and protein 4.2, cause loss of membrane and spherocytes.",
      },
      {
        q: "Which treatment helps severe cases?",
        options: ["Splenectomy", "Iron supplementation", "Hydroxyurea", "Steroids"],
        answer: 0,
        why: "Splenectomy is the treatment in severe cases, after the age of about 6 years, with vaccination against encapsulated organisms.",
      },
    ],
    facts: [
      "Autosomal dominant in most. MCHC is raised, which is unusual and a useful exam clue.",
      "Smear: spherocytes without central pallor. Coombs is negative, unlike autoimmune haemolytic anaemia.",
      "Aplastic crisis can follow parvovirus B19 infection.",
      "Complications: pigment gallstones, haemolytic and aplastic crises.",
    ],
    ref: "Robbins & Cotran Pathologic Basis of Disease. Harrison's Principles of Internal Medicine.",
  },
  {
    id: "eclampsia",
    subject: "Obstetrics & Gynaecology",
    answer: "Eclampsia",
    clues: [
      "A 22-year-old primigravida at 36 weeks has had a headache for two days and swelling of the face and hands.",
      "She has not attended any antenatal clinic since her booking visit.",
      "BP is 170/112 mmHg. Urine dipstick shows 3+ protein and she has brisk knee jerks with clonus.",
      "She complains of blurring of vision and pain in the right upper abdomen.",
      "She has a generalised tonic-clonic seizure in the ward.",
      "There is no history of epilepsy and a CT head is normal.",
    ],
    followups: [
      {
        q: "Which drug is the anticonvulsant of choice?",
        options: ["Phenytoin", "Diazepam", "Magnesium sulphate", "Sodium valproate"],
        answer: 2,
        why: "Magnesium sulphate is the drug of choice for both prevention and treatment of eclamptic seizures (Collaborative Eclampsia Trial).",
      },
      {
        q: "What is the earliest sign of magnesium toxicity?",
        options: [
          "Respiratory depression",
          "Loss of patellar reflex",
          "Cardiac arrest",
          "Oliguria",
        ],
        answer: 1,
        why: "Loss of the patellar reflex (at about 8 to 10 mEq/L) comes first, before respiratory depression. Calcium gluconate is the antidote.",
      },
      {
        q: "What is the definitive treatment?",
        options: [
          "Bed rest and sedation",
          "Antihypertensives alone",
          "Delivery after stabilising the mother",
          "Wait till term",
        ],
        answer: 2,
        why: "Delivery is the definitive treatment, once the mother is stabilised (seizures controlled and BP lowered).",
      },
    ],
    facts: [
      "Eclampsia is new-onset seizures in a woman with pre-eclampsia, not explained by another cause.",
      "Magnesium sulphate: monitor knee jerks, respiratory rate (above 16) and urine output (above 30 mL/h). Antidote: 10% calcium gluconate.",
      "First-line antihypertensives in pregnancy: labetalol, nifedipine and methyldopa.",
      "Complications: HELLP syndrome, abruptio placentae, intracerebral haemorrhage, DIC.",
    ],
    ref: "Williams Obstetrics. DC Dutta's Textbook of Obstetrics.",
  },
  {
    id: "op-poisoning",
    subject: "Pharmacology / Forensic Medicine",
    answer: "Organophosphate poisoning",
    clues: [
      "A 40-year-old farmer is brought to the emergency department in a drowsy state with vomiting.",
      "He was found next to an empty bottle in his field. His clothes are soaked and he is sweating profusely.",
      "He is salivating and has loose stools. Pulse is 48/min.",
      "Both pupils are pinpoint and there are fine muscle twitches over the chest and arms.",
      "There is crepitation in both lung fields and a garlic-like smell on the breath.",
      "Serum cholinesterase level is markedly reduced.",
    ],
    followups: [
      {
        q: "Which drug should be given first to reduce secretions?",
        options: ["Pralidoxime", "Atropine", "Neostigmine", "Physostigmine"],
        answer: 1,
        why: "Atropine is the first drug. Titrate it until the chest is clear (end point is drying of secretions, not pupil dilation).",
      },
      {
        q: "What is the mechanism of the antidote that reactivates the enzyme?",
        options: [
          "Blocks muscarinic receptors",
          "Reactivates phosphorylated acetylcholinesterase",
          "Inhibits cholinesterase",
          "Blocks nicotinic receptors",
        ],
        answer: 1,
        why: "Pralidoxime (2-PAM) reactivates acetylcholinesterase, but only before 'ageing' of the enzyme, so it should be given early.",
      },
      {
        q: "What is the end point of atropinisation?",
        options: [
          "Dilated pupils",
          "Heart rate above 100",
          "Clear chest on auscultation",
          "Dry skin",
        ],
        answer: 2,
        why: "The best guide is clearing of bronchial secretions (a clear chest), as pupil size and heart rate are unreliable.",
      },
    ],
    facts: [
      "Organophosphates irreversibly inhibit acetylcholinesterase, so acetylcholine builds up at muscarinic and nicotinic sites.",
      "Muscarinic: salivation, lacrimation, diarrhoea, bradycardia, miosis, bronchorrhoea. Nicotinic: fasciculations, weakness. CNS: coma and seizures.",
      "Treatment: remove clothes and wash, give atropine and pralidoxime, and support the airway.",
      "Complications: intermediate syndrome (24 to 96 hours) and delayed polyneuropathy.",
    ],
    ref: "Reddy's Synopsis of Forensic Medicine and Toxicology. KD Tripathi's Essentials of Medical Pharmacology.",
  },
];

/** Everything a player can pick. Answers and plausible look-alikes. */
export const DIAGNOSES: string[] = [
  ...new Set([
    ...CASES.map((c) => c.answer),
    "Dengue fever", "Typhoid fever", "Leptospirosis", "Malaria", "Kala-azar", "Chikungunya",
    "Infectious mononucleosis", "Tuberculosis", "Brucellosis", "Infective endocarditis",
    "Acute appendicitis", "Intussusception", "Acute pancreatitis", "Acute cholecystitis",
    "Testicular torsion", "Intestinal obstruction", "Meckel's diverticulum", "Duodenal atresia",
    "Gastro-oesophageal reflux", "Congenital diaphragmatic hernia", "Hirschsprung disease",
    "Placenta previa", "Abruptio placentae", "Ruptured ovarian cyst", "Molar pregnancy",
    "Threatened abortion", "Pelvic inflammatory disease", "Ovarian torsion", "Severe pre-eclampsia",
    "HELLP syndrome", "Gestational hypertension", "Epilepsy", "Cerebral venous thrombosis",
    "Lambert-Eaton syndrome", "Guillain-Barré syndrome", "Multiple sclerosis", "Botulism",
    "Polymyositis", "Thyrotoxicosis", "Horner syndrome", "Third nerve palsy",
    "Rheumatic fever", "Henoch-Schönlein purpura", "Measles", "Scarlet fever",
    "Juvenile idiopathic arthritis", "Toxic shock syndrome", "Stevens-Johnson syndrome",
    "Viral conjunctivitis", "Infectious mononucleosis", "Adenovirus infection",
    "Iron deficiency anaemia", "Thalassaemia major", "Sickle cell disease",
    "Autoimmune haemolytic anaemia", "G6PD deficiency", "Aplastic anaemia", "Megaloblastic anaemia",
    "Idiopathic thrombocytopenic purpura", "Hemophilia A", "Von Willebrand disease",
    "Acute myocardial infarction", "Pulmonary embolism", "Aortic dissection", "Pericarditis",
    "Heart failure", "Acute pulmonary oedema", "Pneumothorax", "Pneumonia", "Asthma",
    "Cholinergic crisis", "Atropine poisoning", "Carbamate poisoning", "Opioid poisoning",
    "Datura poisoning", "Aluminium phosphide poisoning", "Neurotoxic snakebite",
    "Haemotoxic snakebite", "Paracetamol poisoning", "Alcohol withdrawal", "Diabetic ketoacidosis",
    "Hypoglycaemia", "Addisonian crisis", "Hypothyroidism", "Cushing syndrome", "Pheochromocytoma",
    "Nephrotic syndrome", "Acute glomerulonephritis", "Acute kidney injury", "Urinary tract infection",
    "Meningitis", "Encephalitis", "Subarachnoid haemorrhage", "Stroke", "Parkinson disease",
    "Bacterial meningitis", "Tetanus", "Cerebral malaria", "Rabies", "Poliomyelitis",
    "Cellulitis", "Erysipelas", "Pemphigus vulgaris", "Psoriasis", "Leprosy",
  ]),
].sort((a, b) => a.localeCompare(b));
