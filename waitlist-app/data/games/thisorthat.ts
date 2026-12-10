// This or That: look-alike pairs. DRAFT: every pair needs a doctor's review before launch.
// `shared` findings fit BOTH diagnoses. `differentiator` is the finding that separates them.

export type Pair = {
  subject: string;
  options: [string, string];
  /** Index into `options` of the correct diagnosis. */
  answer: 0 | 1;
  shared: string[];
  differentiator: string;
  /** Why the answer is right and what points to the other option. */
  why: string;
};

export const PAIRS: Pair[] = [
  {
    subject: "Cardiology",
    options: ["Cardiac tamponade", "Constrictive pericarditis"],
    answer: 0,
    shared: [
      "Dyspnoea and fatigue with a raised JVP",
      "Clear lung fields and soft heart sounds",
      "Low-voltage ECG",
    ],
    differentiator:
      "Pulsus paradoxus is present, and the JVP shows a preserved x descent with an absent y descent.",
    why: "Tamponade: pulsus paradoxus, absent y descent, Beck's triad. Constrictive pericarditis: Kussmaul sign, a pericardial knock, rapid y descent and calcification on imaging.",
  },
  {
    subject: "Gastroenterology",
    options: ["Crohn's disease", "Ulcerative colitis"],
    answer: 1,
    shared: [
      "A 24-year-old with 3 months of recurrent diarrhoea and abdominal cramps",
      "Weight loss and mild anaemia",
      "Raised CRP and faecal calprotectin",
    ],
    differentiator:
      "Colonoscopy shows continuous inflammation starting at the rectum, with loss of haustra and crypt abscesses. The terminal ileum is normal.",
    why: "Ulcerative colitis is mucosal, continuous and starts in the rectum. Crohn's is transmural with skip lesions, granulomas, fistulae and any part of the gut from mouth to anus.",
  },
  {
    subject: "Endocrinology",
    options: ["Diabetic ketoacidosis", "Hyperosmolar hyperglycaemic state"],
    answer: 1,
    shared: [
      "Polyuria, thirst and marked dehydration",
      "Drowsiness and a blood glucose above 600 mg/dL",
      "Tachycardia and low BP",
    ],
    differentiator:
      "A 70-year-old with type 2 diabetes. Arterial pH is 7.35, bicarbonate is normal, ketones are negative and serum osmolality is 340 mOsm/kg.",
    why: "HHS: very high glucose and osmolality with no significant ketosis or acidosis, mostly in older type 2 patients. DKA: pH under 7.3, low bicarbonate and ketonaemia, mostly in type 1.",
  },
  {
    subject: "Neurology",
    options: ["Myasthenia gravis", "Lambert-Eaton syndrome"],
    answer: 1,
    shared: [
      "Proximal muscle weakness and fatigue",
      "Difficulty climbing stairs and rising from a chair",
      "Normal sensation",
    ],
    differentiator:
      "Strength briefly improves after repeated effort, knee jerks are absent, and he has a 40-pack-year smoking history with a lung mass.",
    why: "Lambert-Eaton: antibodies to presynaptic calcium channels, improves with repeated effort, areflexia, associated with small cell lung cancer. Myasthenia: worsens with effort and affects the eyes first.",
  },
  {
    subject: "Paediatrics / PSM",
    options: ["Poliomyelitis", "Guillain-Barré syndrome"],
    answer: 0,
    shared: [
      "A 3-year-old with sudden floppy weakness of the legs",
      "Absent knee and ankle jerks",
      "No bowel or bladder involvement",
    ],
    differentiator:
      "Fever and a sore throat three days before the weakness. The weakness is asymmetric, sensation is normal and the CSF has 60 cells/µL.",
    why: "Polio: fever at onset, asymmetric flaccid paralysis, no sensory loss and CSF pleocytosis. Guillain-Barré: symmetric ascending weakness with sensory symptoms and albuminocytological dissociation.",
  },
  {
    subject: "Medicine (Infectious disease)",
    options: ["Typhoid fever", "Malaria"],
    answer: 0,
    shared: [
      "Fever for 8 days with headache and malaise",
      "Mild splenomegaly",
      "Low platelet count",
    ],
    differentiator:
      "A stepladder rise in temperature with a relative bradycardia, and a few rose spots on the abdomen. The peripheral smear for malaria parasites is negative.",
    why: "Typhoid: stepladder fever, relative bradycardia, rose spots, diagnosed by blood culture. Malaria: paroxysms with chills and rigors, and parasites on smear or a positive rapid test.",
  },
  {
    subject: "Medicine (Infectious disease)",
    options: ["Dengue", "Leptospirosis"],
    answer: 1,
    shared: [
      "Fever, severe myalgia and headache",
      "Platelet count of 80,000/µL",
      "Raised liver enzymes",
    ],
    differentiator:
      "He waded through flooded streets last week. He has bilateral conjunctival suffusion, a raised creatinine and jaundice. NS1 antigen is negative.",
    why: "Leptospirosis: flood-water exposure, conjunctival suffusion, jaundice with renal failure (Weil's disease). Dengue: NS1 positive, a rising haematocrit and plasma leakage in the critical phase.",
  },
  {
    subject: "Surgery",
    options: ["Duodenal ulcer", "Gastric ulcer"],
    answer: 1,
    shared: ["Burning epigastric pain for 2 months", "Positive Helicobacter pylori test", "Occasional nausea"],
    differentiator:
      "The pain begins soon after meals, so he eats less and has lost 6 kg. Antacids give only partial relief.",
    why: "Gastric ulcer: pain worse with food, weight loss, and the ulcer must be biopsied to exclude cancer. Duodenal ulcer: pain relieved by food, night pain and weight gain.",
  },
  {
    subject: "Medicine (Pulmonology)",
    options: ["Pulmonary embolism", "Acute myocardial infarction"],
    answer: 0,
    shared: [
      "Sudden chest pain with breathlessness",
      "Heart rate 118/min and SpO2 90%",
      "Anxiety and sweating",
    ],
    differentiator:
      "The pain is sharp and worse on deep breathing. She flew back from the US 3 days ago and has a swollen, tender left calf. ECG shows sinus tachycardia with S1Q3T3, and there is no ST elevation.",
    why: "PE: pleuritic pain, a leg DVT, a long journey and an S1Q3T3 pattern. Confirm with CT pulmonary angiography. MI: crushing central pain, ST changes and a raised troponin.",
  },
  {
    subject: "Obstetrics & Gynaecology",
    options: ["Acute appendicitis", "Ectopic pregnancy"],
    answer: 1,
    shared: [
      "A 27-year-old with right iliac fossa pain and one episode of vomiting",
      "Low-grade fever and a heart rate of 108/min",
      "Tenderness and guarding on the right side",
    ],
    differentiator:
      "Her last period was 7 weeks ago and the urine pregnancy test is positive. She has had spotting for two days.",
    why: "Always do a pregnancy test in a woman of reproductive age with lower abdominal pain. Ectopic pregnancy: amenorrhoea, spotting, positive hCG. Appendicitis: migratory pain from the umbilicus.",
  },
  {
    subject: "Nephrology",
    options: ["Nephritic syndrome", "Nephrotic syndrome"],
    answer: 1,
    shared: ["A child with puffy eyes and leg swelling", "Proteinuria", "Weight gain over two weeks"],
    differentiator:
      "The urine is frothy and has no blood. BP is normal. Serum albumin is 1.8 g/dL, cholesterol is high and the urine protein is 4 g/day.",
    why: "Nephrotic: heavy proteinuria (over 3.5 g/day in adults), low albumin and high lipids, no haematuria. Nephritic: haematuria with RBC casts, hypertension and oliguria.",
  },
  {
    subject: "Cardiology",
    options: ["Aortic stenosis", "Hypertrophic obstructive cardiomyopathy"],
    answer: 1,
    shared: [
      "Syncope and angina on exertion",
      "A harsh systolic ejection murmur at the left sternal edge",
      "Left ventricular hypertrophy on ECG",
    ],
    differentiator:
      "The murmur gets louder when he stands up or does the Valsalva manoeuvre, and softer when he squats. The pulse is jerky.",
    why: "HOCM: murmur louder with less venous return (Valsalva, standing) and softer with squatting. Aortic stenosis: murmur softens with Valsalva, a slow-rising pulse and radiation to the carotids.",
  },
  {
    subject: "Endocrinology",
    options: ["Graves' disease", "Phaeochromocytoma"],
    answer: 1,
    shared: [
      "Episodes of palpitations, sweating and tremor",
      "Anxiety and weight loss",
      "Heart rate of 110/min",
    ],
    differentiator:
      "Attacks come with a severe throbbing headache and BP of 220/120 mmHg. There is no goitre or eye sign, and TSH is normal.",
    why: "Phaeochromocytoma: paroxysmal hypertension with headache, sweating and palpitations. Check plasma free metanephrines. Graves' has a diffuse goitre, exophthalmos and a suppressed TSH.",
  },
  {
    subject: "Neurology",
    options: ["Migraine", "Cluster headache"],
    answer: 1,
    shared: [
      "Severe unilateral headache behind one eye",
      "Recurrent attacks over several weeks",
      "Nausea during attacks",
    ],
    differentiator:
      "A 30-year-old man wakes at 2 am with a 45-minute attack. His eye waters, his nose runs and the eyelid droops on the same side. He cannot lie still.",
    why: "Cluster headache: short attacks (15 to 180 minutes) at night with ipsilateral autonomic signs, restlessness, and treated with oxygen. Migraine: lasts 4 to 72 hours with aura and photophobia, and the patient lies still.",
  },
  {
    subject: "Medicine (Pulmonology)",
    options: ["Pulmonary tuberculosis", "Sarcoidosis"],
    answer: 1,
    shared: [
      "A dry cough and weight loss for 2 months",
      "Bilateral hilar lymphadenopathy on chest X-ray",
      "Granulomas on lymph node biopsy",
    ],
    differentiator:
      "The hilar nodes are symmetrical, there is no fever, and the granulomas are non-caseating with a raised serum ACE and tender red lumps on the shins.",
    why: "Sarcoidosis: symmetric bilateral hilar nodes, non-caseating granulomas, raised ACE and erythema nodosum (Löfgren). TB: caseating granulomas, AFB or CBNAAT positive and a night fever.",
  },
  {
    subject: "Neurology / Medicine",
    options: ["Bacterial meningitis", "Tuberculous meningitis"],
    answer: 1,
    shared: ["Fever, headache and neck stiffness", "Raised CSF protein", "Low CSF glucose"],
    differentiator:
      "Symptoms have built up over 3 weeks, with a sixth cranial nerve palsy. CSF shows 150 lymphocytes/µL and a cobweb clot on standing.",
    why: "TB meningitis: subacute, cranial nerve palsies, lymphocytic CSF and a cobweb coagulum. Bacterial: acute onset, neutrophils and a very low CSF glucose.",
  },
  {
    subject: "Paediatrics / Neurology",
    options: ["Absence seizure", "Complex partial seizure"],
    answer: 0,
    shared: [
      "A 7-year-old who repeatedly stares blankly",
      "She does not respond when called",
      "Teachers say she is daydreaming",
    ],
    differentiator:
      "Each episode lasts about 10 seconds with abrupt onset and offset. She resumes her sentence straight away. Hyperventilation triggers one, and EEG shows 3 Hz spike-and-wave.",
    why: "Absence: brief, abrupt, no aura or postictal confusion, provoked by hyperventilation, 3 Hz spike-wave, ethosuximide. Complex partial: aura, automatisms and postictal confusion.",
  },
  {
    subject: "Haematology",
    options: ["Folate deficiency", "Vitamin B12 deficiency"],
    answer: 1,
    shared: [
      "Fatigue and pallor",
      "A sore, smooth red tongue",
      "Macrocytic anaemia with hypersegmented neutrophils",
    ],
    differentiator:
      "He has tingling in both feet and has lost vibration and joint position sense. Serum methylmalonic acid is raised.",
    why: "B12 deficiency causes neurological damage (subacute combined degeneration) and a raised methylmalonic acid. Folate deficiency causes the same anaemia without neurological signs.",
  },
  {
    subject: "Obstetrics & Gynaecology",
    options: ["Placenta praevia", "Abruptio placentae"],
    answer: 1,
    shared: [
      "Vaginal bleeding at 34 weeks",
      "A BP of 100/60 mmHg and a heart rate of 104/min",
      "No labour pains at first",
    ],
    differentiator:
      "The pain is continuous and severe. The uterus is hard, woody and tender, the blood is dark and the fetal heart is irregular.",
    why: "Abruptio: painful, dark blood, tender hard uterus and fetal distress. Placenta praevia: painless, bright red bleeding with a soft, non-tender uterus. Do not do a vaginal examination until praevia is excluded.",
  },
];
