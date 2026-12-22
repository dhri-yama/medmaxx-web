import { analysis } from "./analysis";
import { LAUNCH_AT } from "./config";

// Facts used on About, FAQ, llms.txt and the home page, read from the data so they stay current.
const n = (x: number) => x.toLocaleString("en-IN");
const neet = analysis.exams.NEET_PG;
const ini = analysis.exams.INI_CET;

export const FACTS = {
  neetQuestions: n(neet.totalQuestions),
  neetPapers: neet.papers.length,
  neetRange: `${neet.papers[0]} to ${neet.papers[neet.papers.length - 1]}`,
  iniQuestions: n(ini.totalQuestions),
  iniPapers: ini.papers.length,
  iniFull: ini.fullPapers,
  iniRange: `${ini.papers[0]} to ${ini.papers[ini.papers.length - 1]}`,
  subjects: neet.subjects.length,
  launch: LAUNCH_AT.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }),
};

export const SIMULATORS: { href: string; name: string; what: string }[] = [
  { href: "/simulators/abg", name: "ABG lab", what: "arterial blood gas interpretation with 12 cases" },
  { href: "/simulators/heart", name: "Beating heart and ECG", what: "18 rhythms with lead II and rhythm strip practice" },
  { href: "/simulators/murmurs", name: "Heart sounds and murmurs", what: "real recordings of eight murmurs and manoeuvres" },
  { href: "/simulators/lungs", name: "Lung sounds", what: "breath sounds, crackles, wheeze and stridor at nine sites" },
  { href: "/simulators/burns", name: "Burns and trauma", what: "Lund and Browder, rule of nines, Parkland, shock class and GCS" },
  { href: "/simulators/eyes", name: "Eye movements and visual pathway", what: "nerve palsies and visual field defects" },
  { href: "/simulators/nerves", name: "Nerve injuries", what: "18 classic upper and lower limb lesions" },
  { href: "/simulators/inguinal", name: "Inguinal canal and hernias", what: "the canal layer by layer and how hernias form" },
  { href: "/simulators/obstetrics", name: "Labour and pregnancy", what: "the mechanism of labour, partograph and antenatal care" },
  { href: "/simulators/staging", name: "Cancer staging", what: "breast (AJCC 8th TNM) and cervical (FIGO 2018) staging" },
  { href: "/simulators/sections", name: "Cross-section viewer", what: "axial, sagittal and coronal sections with labels" },
  { href: "/simulators/ultrasound", name: "Liver ultrasound", what: "scan the liver and gallbladder on a 3D body" },
  { href: "/simulators/biochemistry", name: "Biochemistry pathway map", what: "block an enzyme and see the disease that follows" },
];

export const GAMES: { href: string; name: string; what: string }[] = [
  { href: "/games/connections", name: "MedConnections", what: "sort sixteen medical terms into four groups" },
  { href: "/games/case", name: "Daily Case", what: "diagnose a patient from clues" },
  { href: "/games/this-or-that", name: "This or That", what: "tell two look-alike diagnoses apart" },
  { href: "/games/ballpark", name: "Ballpark", what: "estimate key medical numbers" },
  { href: "/games/hot", name: "Hot or Cold", what: "find the mystery drug or bug" },
];
