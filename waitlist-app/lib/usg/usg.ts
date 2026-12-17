// Liver and gallbladder ultrasound: the standard probe positions, and the conditions with what
// they look like on the screen. DRAFT clinical content, pending review by a radiologist.

export type PresetId = "subcostal" | "gbLong" | "gbTrans" | "morison" | "epiTrans" | "epiLong" | "intercostal";

export const PRESETS: { id: PresetId; name: string; how: string }[] = [
  { id: "subcostal", name: "Right subcostal", how: "Under the right costal margin, beam angled up towards the diaphragm: the right lobe, hepatic veins and portal veins." },
  { id: "gbLong", name: "Gallbladder, long", how: "Along the gallbladder's long axis, marker to the head: fundus, body and neck in one picture." },
  { id: "gbTrans", name: "Gallbladder, across", how: "Turned 90°: the gallbladder as a circle; sweep from neck to fundus." },
  { id: "morison", name: "Morison's pouch", how: "Right mid-axillary line, coronal: liver over the right kidney. The first place free fluid collects (FAST)." },
  { id: "epiTrans", name: "Epigastrium, across", how: "Below the xiphoid, transverse: left lobe, IVC, aorta, and the pancreas behind." },
  { id: "epiLong", name: "Epigastrium, long", how: "Below the xiphoid, longitudinal: left lobe over the aorta." },
  { id: "intercostal", name: "Right intercostal", how: "Between the lower right ribs: the dome of the right lobe (segments 7 and 8), past the rib shadows." },
];

export type Lesion = { kind: "stone" | "cyst" | "abscess" | "hydatid" | "haemangioma" | "hcc" | "met"; segment: number | "gb"; r: number; offset?: [number, number, number] };

export type UsCondition = {
  id: string;
  name: string;
  group: "Normal" | "Gallbladder" | "Diffuse liver" | "Focal lesions" | "Fluid and ducts";
  best: PresetId;
  liver?: "fatty" | "cirrhotic";
  ascites?: boolean;
  gbWall?: boolean;
  ducts?: boolean;
  lesions: Lesion[];
  findings: string[];
  clinical: string[];
  pearl: string;
};

export const US_CONDITIONS: UsCondition[] = [
  {
    id: "normal",
    name: "Normal liver and gallbladder",
    group: "Normal",
    best: "subcostal",
    lesions: [],
    findings: [
      "Liver: fine, even texture, slightly brighter than the right kidney's cortex",
      "Portal veins have bright walls; hepatic veins have none and run to the IVC",
      "Gallbladder: black (anechoic), thin wall under 3 mm, bright area behind it (posterior enhancement)",
      "Diaphragm: a bright curved line above the liver",
    ],
    clinical: ["Fast 6–8 hours first, so the gallbladder is full", "Right lobe span in the midclavicular line is normally under about 15 cm"],
    pearl: "Posterior acoustic enhancement behind fluid, and acoustic shadowing behind stones, bone and gas, are the two artefacts that make a diagnosis.",
  },
  {
    id: "gallstones",
    name: "Gallstones",
    group: "Gallbladder",
    best: "gbLong",
    lesions: [
      { kind: "stone", segment: "gb", r: 0.8, offset: [0, -0.2, 0] },
      { kind: "stone", segment: "gb", r: 0.6, offset: [0.5, -1.2, 0] },
      { kind: "stone", segment: "gb", r: 0.7, offset: [-0.4, 1, 0] },
    ],
    findings: ["Bright (echogenic) foci in the dependent part of the gallbladder", "Clean black acoustic shadow behind each stone", "They move when the patient turns (unlike a polyp)", "WES sign when the gallbladder is full of stones: Wall, Echo, Shadow"],
    clinical: ["Fat, female, forty, fertile: cholesterol stones", "Pigment stones: haemolysis (sickle cell, thalassaemia), cirrhosis", "Most never cause symptoms; biliary colic is pain after fatty meals"],
    pearl: "Ultrasound is the first test for gallstones (about 95% sensitive); CT misses many cholesterol stones.",
  },
  {
    id: "cholecystitis",
    name: "Acute cholecystitis",
    group: "Gallbladder",
    best: "gbTrans",
    gbWall: true,
    lesions: [{ kind: "stone", segment: "gb", r: 0.7, offset: [0, -1.2, 0] }],
    findings: ["Gallstone impacted in the neck", "Wall thickened over 3 mm, often layered", "Pericholecystic fluid: a black rim round the gallbladder", "Sonographic Murphy's sign: maximal tenderness under the probe over the gallbladder", "Distended gallbladder"],
    clinical: ["Fever, right upper quadrant pain, Murphy's sign, raised white count", "Tokyo guidelines grade severity", "Treatment: antibiotics, then laparoscopic cholecystectomy within a week (early)"],
    pearl: "Stones plus a positive sonographic Murphy's sign give a positive predictive value over 90% for acute cholecystitis. HIDA scan is the most accurate test when ultrasound is unclear.",
  },
  {
    id: "fatty",
    name: "Fatty liver",
    group: "Diffuse liver",
    best: "morison",
    liver: "fatty",
    lesions: [],
    findings: ["Liver much brighter than the right kidney's cortex", "The beam fades with depth: the back of the liver and the diaphragm blur", "Portal vein walls are lost in the bright liver", "Grade 1 to 3 by how much the vessels and diaphragm are hidden"],
    clinical: ["Metabolic: obesity, type 2 diabetes, dyslipidaemia (MASLD)", "Alcohol", "Drugs: steroids, amiodarone, methotrexate, tamoxifen"],
    pearl: "Compare the liver with the right kidney in the same picture (Morison's pouch view): normally the liver is equal or slightly brighter; in fatty liver it is much brighter.",
  },
  {
    id: "cirrhosis",
    name: "Cirrhosis with ascites",
    group: "Diffuse liver",
    best: "morison",
    liver: "cirrhotic",
    ascites: true,
    lesions: [],
    findings: ["Coarse, uneven texture", "Nodular surface, best seen against ascites", "Shrunken right lobe; caudate lobe enlarged (caudate to right lobe ratio over 0.65)", "Ascites: black fluid round the liver and in Morison's pouch", "Portal hypertension: portal vein over 13 mm, splenomegaly, collaterals"],
    clinical: ["Causes: alcohol, hepatitis B and C, MASLD, autoimmune, Wilson's, haemochromatosis", "Screen for hepatocellular carcinoma every 6 months with ultrasound (with or without AFP)"],
    pearl: "The caudate lobe drains straight into the IVC, so it is spared and enlarges in cirrhosis and in Budd–Chiari syndrome.",
  },
  {
    id: "ascites",
    name: "Free fluid (ascites or haemoperitoneum)",
    group: "Fluid and ducts",
    best: "morison",
    ascites: true,
    lesions: [],
    findings: ["Black fluid between the liver and the right kidney (Morison's pouch)", "Fluid round the liver edge and under the diaphragm", "In trauma, free fluid in Morison's pouch on FAST means bleeding until proved otherwise"],
    clinical: ["FAST looks at four windows: Morison's pouch, the splenorenal recess, the pelvis and the pericardium", "Ultrasound can find as little as 100–200 ml of free fluid"],
    pearl: "Morison's pouch (hepatorenal recess) is the lowest part of the peritoneal cavity in the supine position above the pelvis: fluid collects there first.",
  },
  {
    id: "obstructive",
    name: "Dilated bile ducts (obstructive jaundice)",
    group: "Fluid and ducts",
    best: "subcostal",
    ducts: true,
    lesions: [],
    findings: ["Intrahepatic ducts become visible as black branching tubes beside the portal veins: 'too many tubes'", "Double-barrel shotgun sign: a dilated duct running parallel to its portal vein", "Common bile duct over 6 mm (add 1 mm for each decade over 60; up to 10 mm after cholecystectomy)"],
    clinical: ["Painless jaundice with a palpable gallbladder: think carcinoma of the pancreatic head (Courvoisier's law)", "Painful jaundice with stones: choledocholithiasis", "Next: MRCP to show the level and cause; ERCP to treat"],
    pearl: "Ultrasound tells you whether jaundice is obstructive (dilated ducts) or not; it is the first test in any jaundiced patient.",
  },
  {
    id: "cyst",
    name: "Simple liver cyst",
    group: "Focal lesions",
    best: "intercostal",
    lesions: [{ kind: "cyst", segment: 6, r: 2.2 }],
    findings: ["Round, black (anechoic), thin imperceptible wall", "Strong posterior acoustic enhancement", "No internal echoes, septa or solid parts"],
    clinical: ["Common, harmless, usually found by chance", "Treat only if large and causing symptoms"],
    pearl: "Any septum, wall thickening or solid part makes it complex: think hydatid cyst or cystic tumour.",
  },
  {
    id: "abscess",
    name: "Amoebic liver abscess",
    group: "Focal lesions",
    best: "intercostal",
    lesions: [{ kind: "abscess", segment: 7, r: 3.2 }],
    findings: ["Round, hypoechoic lesion near the capsule of the right lobe (often segment 7 or 8, just under the diaphragm)", "Fine internal echoes (debris), no wall or a thin one", "Posterior enhancement"],
    clinical: ["Fever, right upper quadrant pain, tender hepatomegaly; intercostal tenderness", "Entamoeba histolytica reaches the liver by the portal vein (right lobe gets most portal blood)", "Treatment: metronidazole, then a luminal agent (diloxanide furoate or paromomycin); aspirate if over 5 cm or not responding"],
    pearl: "Anchovy sauce pus. Pyogenic abscesses are often multiple and follow biliary disease; amoebic ones are usually single, in the right lobe, in young men.",
  },
  {
    id: "hydatid",
    name: "Hydatid cyst",
    group: "Focal lesions",
    best: "intercostal",
    lesions: [{ kind: "hydatid", segment: 7, r: 3.6 }],
    findings: ["Cyst with daughter cysts inside: 'cyst within a cyst', honeycomb or rosette pattern", "Hydatid sand: echoes that settle in the dependent part", "Floating, detached membrane: water-lily sign (also on CT)", "Wall may calcify (old, inactive cyst)"],
    clinical: ["Echinococcus granulosus: dog is the definitive host, humans and sheep intermediate", "Gharbi (WHO) classification guides treatment", "Treatment: albendazole with PAIR (puncture, aspiration, injection of scolicide, re-aspiration) or surgery; avoid spilling (anaphylaxis)"],
    pearl: "Right lobe of the liver is the commonest site (about 70%), then the lung.",
  },
  {
    id: "haemangioma",
    name: "Haemangioma",
    group: "Focal lesions",
    best: "subcostal",
    lesions: [{ kind: "haemangioma", segment: 6, r: 1.4 }],
    findings: ["Small, well-defined, uniformly bright (hyperechoic) lesion", "Often next to a hepatic vein", "Mild posterior enhancement; no halo"],
    clinical: ["The commonest benign liver tumour", "Usually found by chance; leave alone", "Do not biopsy (bleeds)"],
    pearl: "Contrast CT or MRI shows peripheral nodular enhancement that fills in towards the centre on delayed images.",
  },
  {
    id: "hcc",
    name: "Hepatocellular carcinoma",
    group: "Focal lesions",
    best: "subcostal",
    liver: "cirrhotic",
    ascites: true,
    lesions: [{ kind: "hcc", segment: 8, r: 3 }],
    findings: ["A mass in a cirrhotic liver: mixed echoes, often with a dark halo", "May invade the portal vein (tumour thrombus)", "Background coarse, nodular liver and ascites"],
    clinical: ["Rising AFP, weight loss, decompensation of known cirrhosis", "Diagnosis without biopsy on multiphase CT or MRI: arterial enhancement with washout (LI-RADS)", "Barcelona (BCLC) staging guides treatment"],
    pearl: "Arterial-phase enhancement with portal venous washout in a cirrhotic liver is diagnostic of HCC.",
  },
  {
    id: "mets",
    name: "Liver metastases",
    group: "Focal lesions",
    best: "subcostal",
    lesions: [
      { kind: "met", segment: 8, r: 1.4 },
      { kind: "met", segment: 7, r: 1.1 },
      { kind: "met", segment: 5, r: 1.2 },
      { kind: "met", segment: 4, r: 1 },
      { kind: "met", segment: 6, r: 1.3 },
    ],
    findings: ["Several lesions of different sizes", "Target or bull's-eye pattern: a dark rim round a brighter centre", "Bright metastases: colon, neuroendocrine; dark: lymphoma, breast, lung"],
    clinical: ["The commonest malignant liver tumours (more common than HCC)", "Primary sites: colon, stomach, pancreas, breast, lung"],
    pearl: "Multiple target lesions in a non-cirrhotic liver are metastases until proved otherwise.",
  },
];

export const usById = (id: string) => US_CONDITIONS.find((c) => c.id === id) ?? US_CONDITIONS[0];
