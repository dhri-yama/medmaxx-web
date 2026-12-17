// Exam-focused notes for the parts of organs (heart, lungs, liver, brain, intestines, uterus,
// uterine tube, breast, eye) in the Anatomy tab, keyed by part id.
// DRAFT content: written for review; every entry needs a doctor's sign-off before launch.
import type { Note } from "./notes";

export const PART_NOTES: Record<string, Note> = {
  /* ================= HEART: chambers ================= */
  "right-atrium": {
    summary: "The chamber that receives deoxygenated blood from the body and the heart wall, and passes it through the tricuspid valve to the right ventricle.",
    joins: "Forms the right border of the heart; its auricle overlaps the root of the aorta, and the interatrial septum separates it from the left atrium.",
    landmarks: [
      { name: "Inflow", detail: "Superior vena cava, inferior vena cava (with its valve) and coronary sinus (with its valve)." },
      { name: "Outflow", detail: "Right atrioventricular (tricuspid) orifice." },
      { name: "Wall features", detail: "Crista terminalis separates the smooth sinus venarum from the pectinate muscles of the auricle; the fossa ovalis and its limbus lie on the septum." },
      { name: "Conducting tissue", detail: "SA node at the upper end of the crista terminalis near the SVC; AV node in the triangle of Koch (tendon of Todaro, septal cusp of tricuspid, coronary sinus opening)." },
    ],
    clinical: [
      "Ostium secundum ASD at the fossa ovalis is the commonest ASD; a probe-patent foramen ovale allows paradoxical embolism.",
      "Forms the right heart border on a PA chest X-ray.",
    ],
  },
  "right-ventricle": {
    summary: "The chamber that pumps deoxygenated blood through the pulmonary valve to the lungs; it forms most of the front (sternocostal) surface of the heart.",
    joins: "Lies behind the sternum and left costal cartilages, between the right atrium and the pulmonary trunk, with the interventricular septum separating it from the left ventricle.",
    landmarks: [
      { name: "Inflow", detail: "Tricuspid orifice; this part of the wall is rough with trabeculae carneae." },
      { name: "Outflow", detail: "Smooth infundibulum (conus arteriosus) leading to the pulmonary valve, separated from the inflow by the supraventricular crest." },
      { name: "Wall features", detail: "Anterior, posterior and septal papillary muscles; the septomarginal trabecula (moderator band) carries the right bundle branch to the anterior papillary muscle." },
      { name: "Wall thickness", detail: "About one third that of the left ventricle, as it pumps against low pulmonary pressure." },
    ],
    clinical: [
      "The most anterior chamber, so the one most often injured by stab wounds to the front of the chest.",
      "Right ventricular infarction accompanies inferior MI from proximal RCA occlusion: hypotension with clear lungs and raised JVP.",
      "Right ventricular hypertrophy is one of the four features of tetralogy of Fallot.",
    ],
  },
  "left-atrium": {
    summary: "The most posterior chamber of the heart; it receives oxygenated blood from the lungs and passes it through the mitral valve to the left ventricle.",
    joins: "Forms most of the base of the heart, lying directly in front of the oesophagus, with the oblique pericardial sinus behind it.",
    landmarks: [
      { name: "Inflow", detail: "Four pulmonary veins, usually two from each side." },
      { name: "Outflow", detail: "Left atrioventricular (mitral) orifice." },
      { name: "Wall features", detail: "Smooth walled except for the pectinate muscles of the left auricle (appendage)." },
    ],
    clinical: [
      "The left atrial appendage is the commonest site of thrombus in atrial fibrillation; transoesophageal echo shows it best because of its close relation to the oesophagus.",
      "An enlarged left atrium (e.g. mitral stenosis) indents the oesophagus on barium swallow and may compress the left recurrent laryngeal nerve, causing hoarseness (Ortner syndrome).",
    ],
  },
  "left-ventricle": {
    summary: "The thickest-walled chamber; it pumps oxygenated blood through the aortic valve into the systemic circulation.",
    joins: "Forms the apex, most of the left border and most of the diaphragmatic surface of the heart.",
    landmarks: [
      { name: "Inflow", detail: "Mitral orifice." },
      { name: "Outflow", detail: "Smooth-walled aortic vestibule leading to the aortic valve." },
      { name: "Wall features", detail: "Fine trabeculae carneae and two large papillary muscles, anterolateral and posteromedial; wall about three times as thick as the right ventricle." },
    ],
    clinical: [
      "The apex beat is normally felt in the left 5th intercostal space just medial to the midclavicular line.",
      "The posteromedial papillary muscle usually has a single blood supply (posterior interventricular artery), so it ruptures more often after inferior MI, causing acute mitral regurgitation.",
      "Left ventricular hypertrophy follows chronic pressure load (hypertension, aortic stenosis).",
    ],
  },

  /* ================= HEART: valves ================= */
  "tricuspid-valve": {
    summary: "The right atrioventricular valve, which stops backflow from the right ventricle into the right atrium during systole.",
    joins: "Lies between the right atrium and right ventricle, its cusps tethered by chordae tendineae to the three papillary muscles.",
    landmarks: [
      { name: "Position", detail: "Behind the right half of the sternum at about the level of the 4th intercostal space." },
      { name: "Cusps", detail: "Three: anterior, posterior and septal." },
      { name: "Auscultation area", detail: "Lower left sternal border (4th–5th intercostal space)." },
    ],
    clinical: [
      "Ebstein anomaly: downward displacement of the septal and posterior leaflets, linked to maternal lithium.",
      "Infective endocarditis in intravenous drug users classically affects the tricuspid valve.",
      "Tricuspid regurgitation gives a pansystolic murmur that increases with inspiration (Carvallo sign).",
    ],
  },
  "pulmonary-valve": {
    summary: "The semilunar valve at the outflow of the right ventricle, which stops backflow from the pulmonary trunk during diastole.",
    joins: "The most anterior and superior of the heart valves, at the top of the infundibulum and in front of the aortic valve.",
    landmarks: [
      { name: "Position", detail: "Behind the medial end of the left 3rd costal cartilage." },
      { name: "Cusps", detail: "Three semilunar cusps: anterior, right and left." },
      { name: "Auscultation area", detail: "Left 2nd intercostal space next to the sternum." },
    ],
    clinical: [
      "Pulmonary stenosis occurs in tetralogy of Fallot and Noonan syndrome.",
      "Carcinoid heart disease affects the right-sided (tricuspid and pulmonary) valves.",
      "Splitting of the second heart sound is best heard in the pulmonary area.",
    ],
  },
  "mitral-valve": {
    summary: "The left atrioventricular (bicuspid) valve, which stops backflow from the left ventricle into the left atrium during systole.",
    joins: "Lies between the left atrium and left ventricle; its anterior cusp is in fibrous continuity with the aortic valve.",
    landmarks: [
      { name: "Position", detail: "Behind the left half of the sternum at about the level of the 4th costal cartilage." },
      { name: "Cusps", detail: "Two: anterior (aortic) and posterior, tethered by chordae to the anterolateral and posteromedial papillary muscles." },
      { name: "Auscultation area", detail: "Apex: left 5th intercostal space in the midclavicular line." },
    ],
    clinical: [
      "Rheumatic heart disease most often affects the mitral valve; mitral stenosis gives an opening snap and a low-pitched mid-diastolic rumble at the apex.",
      "Mitral valve prolapse gives a mid-systolic click and late systolic murmur; associated with Marfan syndrome.",
      "Papillary muscle rupture after MI causes sudden severe mitral regurgitation and pulmonary oedema.",
    ],
  },
  "aortic-valve": {
    summary: "The semilunar valve at the outflow of the left ventricle, which stops backflow from the aorta during diastole.",
    joins: "Lies behind and to the right of the pulmonary valve; the aortic sinuses just above its cusps give origin to the coronary arteries.",
    landmarks: [
      { name: "Position", detail: "Behind the left half of the sternum at about the level of the 3rd intercostal space." },
      { name: "Cusps", detail: "Three: right and left (coronary) and posterior (non-coronary)." },
      { name: "Auscultation area", detail: "Right 2nd intercostal space next to the sternum." },
    ],
    clinical: [
      "Bicuspid aortic valve is the commonest congenital heart anomaly and calcifies early, causing aortic stenosis.",
      "Aortic stenosis: ejection systolic murmur radiating to the carotids; classic triad of angina, syncope and breathlessness.",
      "Aortic regurgitation: early diastolic murmur with a collapsing (water-hammer) pulse.",
    ],
  },

  /* ================= HEART: coronary circulation ================= */
  "right-coronary-artery": {
    summary: "Supplies the right atrium, most of the right ventricle, part of the inferior left ventricle and, in most hearts, the SA and AV nodes.",
    joins: "Runs in fat in the right atrioventricular (coronary) groove between the right atrium and right ventricle.",
    landmarks: [
      { name: "Origin", detail: "Right (anterior) aortic sinus." },
      { name: "Course", detail: "Between the pulmonary trunk and right auricle, then in the right coronary groove round the inferior border to the back of the heart." },
      { name: "Branches", detail: "Conus, SA nodal (in most), right marginal, AV nodal (in most) and posterior interventricular artery in right-dominant hearts." },
      { name: "Supplies", detail: "Right atrium and ventricle, diaphragmatic surface of the left ventricle, posterior third of the septum, SA and AV nodes in most people." },
    ],
    clinical: [
      "Occlusion gives inferior MI (ST elevation in II, III, aVF), often with bradycardia or AV block.",
      "Dominance is defined by which artery gives the posterior interventricular artery; most hearts are right dominant.",
    ],
  },
  "left-coronary-artery": {
    summary: "Supplies the left atrium, most of the left ventricle and the anterior two thirds of the interventricular septum.",
    joins: "Its short main stem passes between the pulmonary trunk and the left auricle before dividing.",
    landmarks: [
      { name: "Origin", detail: "Left (posterior) aortic sinus." },
      { name: "Course", detail: "Short left main stem that divides into the anterior interventricular (LAD) and circumflex arteries." },
      { name: "Branches", detail: "LAD in the anterior interventricular groove with diagonal and septal branches; circumflex in the left coronary groove with obtuse marginal branches." },
      { name: "Supplies", detail: "Left atrium, anterior and lateral left ventricle, anterior two thirds of the septum and most of the bundle branches." },
    ],
    clinical: [
      "The LAD is the most commonly occluded coronary artery: anterior MI with ST elevation in V1–V4.",
      "Circumflex occlusion gives lateral MI (I, aVL, V5–V6); left main stem disease endangers most of the left ventricle.",
    ],
  },
  "cardiac-veins": {
    summary: "The veins that drain the heart wall; most blood collects in the coronary sinus, which empties into the right atrium.",
    joins: "The coronary sinus lies in the posterior part of the coronary groove between the left atrium and left ventricle.",
    landmarks: [
      { name: "Coronary sinus", detail: "Opens into the right atrium between the IVC opening and the tricuspid orifice, guarded by a valve." },
      { name: "Tributaries", detail: "Great cardiac vein (with the LAD), middle cardiac vein (with the posterior interventricular artery), small cardiac vein, posterior vein of the left ventricle and oblique vein of the left atrium." },
      { name: "Direct drainage", detail: "Anterior cardiac veins open straight into the right atrium; the smallest cardiac veins (venae cordis minimae) open into all chambers." },
    ],
    clinical: [
      "The oblique vein of the left atrium is a remnant of the left SVC; a persistent left SVC drains into a dilated coronary sinus.",
      "Pacing leads for cardiac resynchronisation reach the left ventricle through the coronary sinus.",
    ],
  },

  /* ================= LUNG: lobes ================= */
  "upper-lobe": {
    summary: "The upper lobe of each lung, forming the apex and most of the front of the lung. On the left it includes the lingula, the counterpart of the right middle lobe.",
    joins: "The apex rises into the root of the neck above the medial clavicle, behind the subclavian vessels and related to the brachial plexus and sympathetic chain.",
    landmarks: [
      { name: "Boundaries", detail: "Right: above the horizontal and oblique fissures. Left: above and in front of the oblique fissure." },
      { name: "Segments", detail: "Right: apical, posterior, anterior. Left: apicoposterior, anterior, plus superior and inferior lingular segments." },
      { name: "Surface marking", detail: "The oblique fissure runs from about the T3 spine to the 6th costal cartilage; the right horizontal fissure follows the 4th costal cartilage." },
      { name: "Blood supply", detail: "Pulmonary arteries for gas exchange; bronchial arteries nourish the lung tissue." },
    ],
    clinical: [
      "Post-primary (reactivation) tuberculosis favours the apical and posterior segments of the upper lobe.",
      "Pancoast tumour at the apex invades the lower brachial plexus and sympathetic chain: shoulder and arm pain, small hand muscle wasting, Horner syndrome.",
      "Aspiration while lying on the right side tends to reach the posterior segment of the right upper lobe.",
    ],
  },
  "middle-lobe": {
    summary: "The smallest lobe, present only in the right lung, lying against the right border of the heart.",
    joins: "Lies in front, between the upper lobe above and the lower lobe behind and below, with the right atrium medially.",
    landmarks: [
      { name: "Boundaries", detail: "Horizontal fissure above (along the 4th costal cartilage) and oblique fissure below and behind." },
      { name: "Segments", detail: "Lateral and medial." },
      { name: "Bronchus", detail: "Right middle lobe bronchus, from the bronchus intermedius." },
    ],
    clinical: [
      "Middle lobe consolidation blurs the right heart border on a PA chest X-ray (silhouette sign); lingular consolidation blurs the left heart border.",
      "Right middle lobe syndrome: recurrent collapse because its long, narrow bronchus is easily compressed by enlarged lymph nodes.",
    ],
  },
  "lower-lobe": {
    summary: "The largest lobe of each lung, forming most of the back and the diaphragmatic surface.",
    joins: "Rests on the dome of the diaphragm, which separates it on the right from the liver and on the left from the stomach and spleen.",
    landmarks: [
      { name: "Boundaries", detail: "Below and behind the oblique fissure on both sides." },
      { name: "Segments", detail: "Superior plus basal segments (medial, anterior, lateral, posterior); on the left the anterior and medial basal segments are often fused." },
      { name: "Surface marking", detail: "Heard mainly from the back; the lung's lower border reaches about the 10th rib posteriorly in quiet breathing." },
    ],
    clinical: [
      "Aspiration while upright most often reaches the right lower lobe, because the right main bronchus is shorter, wider and more vertical.",
      "Aspiration while lying supine reaches the superior segment of the lower lobe.",
      "A small pleural effusion first blunts the costophrenic angle beside the lower lobe.",
    ],
  },

  /* ================= LIVER: Couinaud segments ================= */
  "liver-segment-1": {
    summary: "The caudate lobe, an autonomous segment at the back of the liver that drains directly into the IVC.",
    joins: "Lies between the IVC and the fissure for the ligamentum venosum, above the porta hepatis, facing the lesser sac.",
    landmarks: [
      { name: "Boundaries", detail: "IVC on the right, fissure for the ligamentum venosum on the left, porta hepatis below." },
      { name: "Blood supply", detail: "Branches from both the right and left portal veins and hepatic arteries." },
      { name: "Venous drainage", detail: "Several short veins straight into the IVC, independent of the three main hepatic veins." },
    ],
    clinical: [
      "In Budd-Chiari syndrome the caudate lobe enlarges because its separate venous drainage is spared.",
      "An enlarged caudate relative to the right lobe is a feature of cirrhosis on imaging.",
    ],
  },
  "liver-segment-2": {
    summary: "The upper (posterior) segment of the left lateral section of the liver.",
    joins: "Lies left of the falciform ligament under the left dome of the diaphragm, above the stomach.",
    landmarks: [
      { name: "Boundaries", detail: "Left of the falciform ligament and umbilical fissure; above segment III." },
      { name: "Blood supply", detail: "Branch of the left portal vein and left hepatic artery." },
      { name: "Venous drainage", detail: "Left hepatic vein." },
    ],
    clinical: [
      "Segments II and III form the left lateral graft used in paediatric living donor liver transplantation.",
    ],
  },
  "liver-segment-3": {
    summary: "The lower (anterior) segment of the left lateral section of the liver.",
    joins: "Lies left of the falciform ligament and ligamentum teres, over the front of the stomach.",
    landmarks: [
      { name: "Boundaries", detail: "Left of the umbilical fissure (ligamentum teres); below segment II." },
      { name: "Blood supply", detail: "Branch of the left portal vein (umbilical part) and left hepatic artery." },
      { name: "Venous drainage", detail: "Left hepatic vein." },
    ],
    clinical: [
      "The segment III duct, reached along the ligamentum teres, can be used for biliary bypass when the hilum is blocked by tumour.",
      "Left lateral sectionectomy removes segments II and III.",
    ],
  },
  "liver-segment-4": {
    summary: "The medial segment of the left liver (IVa above, IVb below); IVb corresponds to the quadrate lobe.",
    joins: "Lies between the falciform ligament and the gallbladder bed, its lower part bordering the porta hepatis.",
    landmarks: [
      { name: "Boundaries", detail: "Umbilical fissure (falciform ligament) on the left; Cantlie line (middle hepatic vein, gallbladder fossa to IVC) on the right." },
      { name: "Blood supply", detail: "Branches from the umbilical part of the left portal vein and the left (sometimes middle) hepatic artery." },
      { name: "Venous drainage", detail: "Middle and left hepatic veins." },
    ],
    clinical: [
      "Gallbladder carcinoma invades segments IVb and V first; radical cholecystectomy removes a wedge of both.",
      "Although on the right of the falciform ligament, segment IV belongs functionally to the left liver and is removed in a left hepatectomy.",
    ],
  },
  "liver-segment-5": {
    summary: "The lower segment of the right anterior section of the liver, bearing the gallbladder bed.",
    joins: "Lies to the right of the Cantlie line, related below to the gallbladder, hepatic flexure and duodenum.",
    landmarks: [
      { name: "Boundaries", detail: "Cantlie line on the left, right hepatic vein plane behind, segment VIII above." },
      { name: "Blood supply", detail: "Right anterior branches of the portal vein and right hepatic artery." },
      { name: "Venous drainage", detail: "Middle and right hepatic veins." },
    ],
    clinical: [
      "With IVb, the first segment invaded by gallbladder carcinoma.",
      "A right hepatectomy removes segments V to VIII.",
    ],
  },
  "liver-segment-6": {
    summary: "The lower segment of the right posterior section of the liver.",
    joins: "Lies at the lower right back of the liver, over the right kidney and hepatic flexure, with the hepatorenal pouch (Morison pouch) beneath.",
    landmarks: [
      { name: "Boundaries", detail: "Behind the right hepatic vein plane; below segment VII." },
      { name: "Blood supply", detail: "Right posterior branches of the portal vein and right hepatic artery." },
      { name: "Venous drainage", detail: "Right hepatic vein (sometimes an accessory inferior right hepatic vein)." },
    ],
    clinical: [
      "The hepatorenal pouch beneath it is the lowest part of the peritoneal cavity when supine and an early site for free fluid on FAST scan.",
    ],
  },
  "liver-segment-7": {
    summary: "The upper segment of the right posterior section of the liver, high under the right dome of the diaphragm.",
    joins: "Lies against the diaphragm and the bare area, near the right suprarenal gland and IVC.",
    landmarks: [
      { name: "Boundaries", detail: "Behind the right hepatic vein plane; above segment VI." },
      { name: "Blood supply", detail: "Right posterior branches of the portal vein and right hepatic artery." },
      { name: "Venous drainage", detail: "Right hepatic vein." },
    ],
    clinical: [
      "Amoebic liver abscess is most often in the right lobe, commonly its posterosuperior part, and can rupture through the diaphragm into the right pleura or lung.",
    ],
  },
  "liver-segment-8": {
    summary: "The upper segment of the right anterior section of the liver, under the right dome of the diaphragm.",
    joins: "Lies next to the confluence of the hepatic veins with the IVC, beneath the diaphragm and above segment V.",
    landmarks: [
      { name: "Boundaries", detail: "Cantlie line on the left, right hepatic vein plane behind, segment V below." },
      { name: "Blood supply", detail: "Right anterior branches of the portal vein and right hepatic artery." },
      { name: "Venous drainage", detail: "Middle and right hepatic veins." },
    ],
    clinical: [
      "Tumours here lie close to the hepatic vein confluence, which makes resection technically demanding.",
    ],
  },

  /* ================= LIVER: vessels and ducts ================= */
  "portal-vein-branches": {
    summary: "The branches of the portal vein inside the liver, bringing nutrient-rich blood from the gut and spleen; they supply about three quarters of the liver's blood flow.",
    joins: "Run with hepatic artery and bile duct branches in the portal triads, wrapped in a sheath of Glisson capsule.",
    landmarks: [
      { name: "Origin", detail: "Portal vein, formed behind the neck of the pancreas by the superior mesenteric and splenic veins." },
      { name: "Course", detail: "Divides at the porta hepatis into a short right branch (anterior and posterior) and a longer left branch with transverse and umbilical parts." },
      { name: "Branches", detail: "Segmental branches run into the centre of each Couinaud segment (intrasegmental)." },
      { name: "Fetal remnants", detail: "The left branch connects with the ligamentum teres (umbilical vein) and ligamentum venosum (ductus venosus)." },
    ],
    clinical: [
      "Portal hypertension opens portosystemic anastomoses: oesophageal varices, caput medusae, rectal varices.",
      "Portal vein embolisation of the side to be resected makes the future liver remnant grow before a major hepatectomy.",
    ],
  },
  "hepatic-artery-branches": {
    summary: "The arterial supply of the liver, carrying about a quarter of its blood but around half of its oxygen; it is the main supply of the bile ducts.",
    joins: "Run in the portal triads with the portal vein and bile ducts.",
    landmarks: [
      { name: "Origin", detail: "Common hepatic artery from the coeliac trunk, which becomes the hepatic artery proper after giving the gastroduodenal artery." },
      { name: "Course", detail: "Ascends in the free edge of the lesser omentum, to the left of the bile duct and in front of the portal vein." },
      { name: "Branches", detail: "Right and left hepatic arteries; the right usually passes behind the common hepatic duct and gives the cystic artery." },
      { name: "Variants", detail: "Replaced right hepatic artery from the SMA and replaced left hepatic artery from the left gastric are common." },
    ],
    clinical: [
      "Pringle manoeuvre: clamping the hepatoduodenal ligament controls hepatic artery and portal inflow during liver bleeding.",
      "Hepatic artery thrombosis after transplant causes biliary ischaemia and strictures, as the ducts depend on arterial blood.",
      "The right hepatic artery is at risk in Calot triangle during cholecystectomy.",
    ],
  },
  "intrahepatic-bile-ducts": {
    summary: "The ducts that collect bile inside the liver and join to form the right and left hepatic ducts.",
    joins: "Run with portal vein and hepatic artery branches in the portal triads, the hepatic ducts joining just outside the liver at the hilum.",
    landmarks: [
      { name: "Course", detail: "Bile canaliculi, canals of Hering, interlobular ducts, segmental ducts, then right and left hepatic ducts." },
      { name: "Right and left ducts", detail: "Right hepatic duct forms from anterior and posterior sectoral ducts; left hepatic duct drains segments II to IV; the caudate drains to both." },
      { name: "Confluence", detail: "Right and left hepatic ducts join at the hilum to form the common hepatic duct." },
    ],
    clinical: [
      "Hilar cholangiocarcinoma (Klatskin tumour) arises at the confluence and is staged by the Bismuth classification.",
      "Primary sclerosing cholangitis (beaded ducts, linked to ulcerative colitis) and primary biliary cholangitis (small ducts, antimitochondrial antibodies).",
      "Caroli disease: congenital cystic dilatation of the intrahepatic ducts.",
    ],
  },
  "hepatic-veins": {
    summary: "The right, middle and left hepatic veins that drain blood from the liver into the IVC.",
    joins: "Run between the segments and open into the IVC just below the diaphragm at the back of the liver.",
    landmarks: [
      { name: "Course", detail: "Intersegmental: they define the planes between sections, while portal branches run in the centre of segments." },
      { name: "Drains into", detail: "IVC; the middle and left veins often join before entering." },
      { name: "Key planes", detail: "The middle hepatic vein lies in the Cantlie line dividing the right and left liver; the right hepatic vein separates the right anterior and posterior sections." },
      { name: "Wall features", detail: "Valveless; the caudate lobe drains separately by short veins." },
    ],
    clinical: [
      "Budd-Chiari syndrome (hepatic venous outflow obstruction): abdominal pain, ascites and hepatomegaly, with caudate hypertrophy.",
      "Chronic venous congestion in right heart failure gives a 'nutmeg' liver.",
    ],
  },

  /* ================= BRAIN: cerebral lobes ================= */
  "frontal-lobe": {
    summary: "The largest lobe, in front of the central sulcus; it controls voluntary movement, speech output, planning, judgement and personality.",
    joins: "Lies in the anterior cranial fossa above the orbits, separated from the parietal lobe by the central sulcus and from the temporal lobe by the lateral sulcus.",
    landmarks: [
      { name: "Contents", detail: "Precentral gyrus (primary motor cortex, area 4), premotor cortex (6), frontal eye field (8), Broca area (44, 45) and prefrontal cortex." },
      { name: "Blood supply", detail: "Anterior cerebral artery on the medial surface (leg area); middle cerebral artery on the lateral surface." },
      { name: "Function", detail: "Motor control, expressive speech (dominant side), executive function, behaviour and micturition control." },
    ],
    clinical: [
      "Broca aphasia: non-fluent expressive speech with preserved comprehension.",
      "Anterior cerebral artery occlusion: contralateral leg weakness and sensory loss, sometimes urinary incontinence.",
      "Frontal lobe lesions cause disinhibition and personality change; a destructive lesion of the frontal eye field turns the eyes towards the side of the lesion.",
    ],
  },
  "parietal-lobe": {
    summary: "The lobe behind the central sulcus that processes body sensation and spatial awareness.",
    joins: "Lies between the frontal lobe in front, the occipital lobe behind (parieto-occipital sulcus) and the temporal lobe below.",
    landmarks: [
      { name: "Contents", detail: "Postcentral gyrus (primary somatosensory cortex, areas 3, 1, 2), superior and inferior parietal lobules, supramarginal and angular gyri." },
      { name: "Blood supply", detail: "Middle cerebral artery laterally; anterior cerebral artery medially." },
      { name: "Function", detail: "Touch, position sense, spatial attention, reading, writing and calculation (dominant side)." },
    ],
    clinical: [
      "Gerstmann syndrome (dominant angular gyrus): finger agnosia, agraphia, acalculia, left-right disorientation.",
      "Non-dominant parietal lesions cause contralateral hemineglect and dressing apraxia.",
      "Damage to the upper optic radiation gives a contralateral inferior homonymous quadrantanopia.",
    ],
  },
  "temporal-lobe": {
    summary: "The lobe below the lateral sulcus that handles hearing, language comprehension and, on its medial side, memory and emotion.",
    joins: "Lies in the middle cranial fossa; its medial part (uncus, hippocampus, amygdala) sits beside the midbrain and tentorial notch.",
    landmarks: [
      { name: "Contents", detail: "Transverse temporal gyri of Heschl (primary auditory cortex, 41, 42), Wernicke area in the posterior superior temporal gyrus (22), hippocampus, amygdala and uncus." },
      { name: "Blood supply", detail: "Middle cerebral artery laterally; posterior cerebral artery inferomedially." },
      { name: "Function", detail: "Hearing, language comprehension (dominant side), memory, smell and emotion." },
    ],
    clinical: [
      "Wernicke aphasia: fluent but meaningless speech with poor comprehension.",
      "Damage to Meyer loop gives a contralateral superior homonymous quadrantanopia ('pie in the sky').",
      "Uncal herniation compresses the oculomotor nerve: ipsilateral fixed dilated pupil.",
    ],
  },
  "occipital-lobe": {
    summary: "The back lobe of the cerebrum, devoted to vision.",
    joins: "Rests on the tentorium cerebelli above the cerebellum, behind the parieto-occipital sulcus.",
    landmarks: [
      { name: "Contents", detail: "Primary visual (striate) cortex, area 17, on the banks of the calcarine sulcus; visual association cortex around it." },
      { name: "Blood supply", detail: "Posterior cerebral artery (calcarine branch); the occipital pole often also receives middle cerebral branches." },
      { name: "Function", detail: "Receives the optic radiation and processes vision from the opposite half of the visual field." },
    ],
    clinical: [
      "Posterior cerebral artery occlusion: contralateral homonymous hemianopia with macular sparing.",
      "Bilateral occipital infarction causes cortical blindness; denial of blindness is Anton syndrome.",
    ],
  },
  insula: {
    summary: "A hidden lobe of cortex buried in the depth of the lateral sulcus, involved in taste, visceral sensation and emotional awareness.",
    joins: "Covered by the frontal, parietal and temporal opercula; deep to it lie the extreme capsule, claustrum, external capsule and lentiform nucleus.",
    landmarks: [
      { name: "Boundaries", detail: "Outlined by the circular sulcus; its apex (limen insulae) lies near the anterior perforated substance." },
      { name: "Blood supply", detail: "Branches of the middle cerebral artery, which run over its surface." },
      { name: "Function", detail: "Primary taste (gustatory) cortex, interoception, autonomic control and emotional awareness." },
    ],
    clinical: [
      "Loss of the insular ribbon on CT is an early sign of middle cerebral artery infarction.",
    ],
  },
  "cingulate-gyrus": {
    summary: "A curved gyrus on the medial surface of each hemisphere arching over the corpus callosum; part of the limbic system.",
    joins: "Lies above the corpus callosum (callosal sulcus) and below the cingulate sulcus, continuing behind into the parahippocampal gyrus.",
    landmarks: [
      { name: "Boundaries", detail: "Callosal sulcus below, cingulate sulcus above; the isthmus joins it to the parahippocampal gyrus." },
      { name: "Blood supply", detail: "Anterior cerebral artery (pericallosal and callosomarginal branches)." },
      { name: "Function", detail: "Emotion, motivation and attention; a key link in the Papez circuit." },
    ],
    clinical: [
      "Papez circuit: hippocampus, fornix, mammillary body, anterior thalamic nucleus, cingulate gyrus, parahippocampal gyrus, back to hippocampus.",
      "Subfalcine herniation pushes the cingulate gyrus under the falx and can compress the anterior cerebral artery.",
      "Bilateral anterior cingulate damage can cause akinetic mutism.",
    ],
  },
  hippocampus: {
    summary: "A curved ridge of grey matter in the medial temporal lobe, essential for forming new declarative memories.",
    joins: "Forms the floor of the temporal (inferior) horn of the lateral ventricle, with the amygdala in front of it.",
    landmarks: [
      { name: "Contents", detail: "Hippocampus proper (CA1 to CA4), dentate gyrus and subiculum." },
      { name: "Connections", detail: "Input mainly from the entorhinal cortex; output through the fimbria and fornix to the mammillary bodies." },
      { name: "Blood supply", detail: "Mainly posterior cerebral artery branches, with the anterior choroidal artery." },
    ],
    clinical: [
      "CA1 (Sommer sector) neurons are the most sensitive to hypoxia.",
      "The hippocampus and entorhinal cortex are affected early in Alzheimer disease.",
      "Mesial temporal (hippocampal) sclerosis is a common cause of drug-resistant temporal lobe epilepsy; bilateral loss causes anterograde amnesia.",
    ],
  },
  "internal-capsule": {
    summary: "A compact band of white matter carrying motor and sensory fibres between the cortex and the brainstem and thalamus.",
    joins: "Lies between the caudate nucleus and thalamus medially and the lentiform nucleus laterally.",
    landmarks: [
      { name: "Anterior limb", detail: "Between caudate head and lentiform nucleus: frontopontine fibres and anterior thalamic radiation." },
      { name: "Genu", detail: "Corticobulbar (corticonuclear) fibres." },
      { name: "Posterior limb", detail: "Corticospinal fibres and thalamocortical sensory radiation; retrolentiform and sublentiform parts carry the optic and auditory radiations." },
      { name: "Blood supply", detail: "Lenticulostriate branches of the middle cerebral artery, the anterior choroidal artery and the recurrent artery of Heubner." },
    ],
    clinical: [
      "A small lesion here causes dense contralateral hemiplegia of face, arm and leg, because the fibres are tightly packed.",
      "Hypertensive haemorrhage from a lenticulostriate artery (Charcot artery of cerebral haemorrhage) is classic.",
      "Lacunar infarcts of the posterior limb give pure motor hemiparesis.",
    ],
  },
  "cerebral-white-matter": {
    summary: "The myelinated fibre tracts beneath the cortex that connect cortical areas with each other and with lower centres.",
    joins: "Fills the core of each hemisphere around the basal ganglia and lateral ventricles, converging into the internal capsule.",
    landmarks: [
      { name: "Association fibres", detail: "Link areas in the same hemisphere: arcuate fasciculus, superior longitudinal fasciculus, uncinate fasciculus, cingulum." },
      { name: "Commissural fibres", detail: "Cross between hemispheres: corpus callosum, anterior commissure, hippocampal commissure." },
      { name: "Projection fibres", detail: "Connect cortex with lower centres: corona radiata, internal capsule, fornix." },
    ],
    clinical: [
      "Arcuate fasciculus damage causes conduction aphasia, with poor repetition but good comprehension.",
      "Multiple sclerosis plaques are typically periventricular (Dawson fingers on MRI).",
      "Periventricular leukomalacia in preterm infants is a cause of spastic diplegia.",
    ],
  },
  "ventricles-of-brain": {
    summary: "The connected cavities of the brain that produce and carry cerebrospinal fluid (CSF).",
    joins: "Two lateral ventricles in the hemispheres, the third ventricle in the diencephalon and the fourth between the brainstem and cerebellum.",
    landmarks: [
      { name: "CSF production", detail: "Mainly by the choroid plexus, about 500 ml a day; total volume about 150 ml." },
      { name: "Flow", detail: "Lateral ventricles, interventricular foramina (of Monro), third ventricle, cerebral aqueduct, fourth ventricle." },
      { name: "Exits", detail: "Median aperture (Magendie) and two lateral apertures (Luschka) into the subarachnoid space; absorbed by arachnoid granulations into the dural venous sinuses." },
    ],
    clinical: [
      "Aqueductal stenosis is a common cause of congenital obstructive hydrocephalus.",
      "Normal pressure hydrocephalus: gait disturbance, urinary incontinence and dementia.",
      "A colloid cyst of the third ventricle can block the foramina of Monro, causing sudden hydrocephalus.",
    ],
  },
  diencephalon: {
    summary: "The thalamus and hypothalamus around the third ventricle: the thalamus relays sensation to the cortex, and the hypothalamus controls the endocrine and autonomic systems.",
    joins: "Lies between the cerebral hemispheres and the midbrain, forming the walls of the third ventricle, with the internal capsule lateral to the thalamus.",
    landmarks: [
      { name: "Thalamus", detail: "Relay nuclei: VPL (body sensation), VPM (face and taste), lateral geniculate (vision), medial geniculate (hearing)." },
      { name: "Hypothalamus", detail: "Below the hypothalamic sulcus; supraoptic and paraventricular nuclei (ADH, oxytocin), suprachiasmatic (circadian rhythm), ventromedial (satiety), lateral (hunger), mammillary bodies." },
      { name: "Blood supply", detail: "Perforating branches of the posterior cerebral and posterior communicating arteries." },
    ],
    clinical: [
      "Thalamic pain syndrome (Dejerine-Roussy) after a thalamic infarct: contralateral sensory loss followed by severe burning pain.",
      "Wernicke encephalopathy (thiamine deficiency) damages the mammillary bodies.",
      "Damage to the supraoptic and paraventricular nuclei or their tract causes central diabetes insipidus, as with craniopharyngioma.",
    ],
  },

  /* ================= BRAIN: brainstem and cerebellum ================= */
  midbrain: {
    summary: "The upper part of the brainstem, containing the nuclei of the oculomotor and trochlear nerves and pathways for eye movement and motor control.",
    joins: "Lies in the tentorial notch between the diencephalon above and the pons below, traversed by the cerebral aqueduct.",
    landmarks: [
      { name: "Tectum", detail: "Superior colliculi (visual reflexes) and inferior colliculi (auditory pathway)." },
      { name: "Tegmentum", detail: "Oculomotor and trochlear nuclei, red nucleus and medial lemniscus; substantia nigra lies between tegmentum and crus." },
      { name: "Cerebral peduncles", detail: "Crura carry corticospinal and corticobulbar fibres; the oculomotor nerve emerges in the interpeduncular fossa." },
      { name: "Cranial nerves", detail: "III from the front; IV from the back, the only cranial nerve to emerge dorsally." },
    ],
    clinical: [
      "Weber syndrome: ipsilateral oculomotor palsy with contralateral hemiplegia.",
      "Parinaud syndrome (pineal tumour pressing on the superior colliculi): loss of upward gaze.",
      "Parkinson disease: loss of dopaminergic neurons in the substantia nigra pars compacta.",
    ],
  },
  pons: {
    summary: "The middle part of the brainstem, a bridge carrying fibres to the cerebellum and housing the nuclei of cranial nerves V to VIII.",
    joins: "Lies on the clivus in front of the cerebellum, between the midbrain and medulla, forming the upper half of the floor of the fourth ventricle.",
    landmarks: [
      { name: "Basilar part", detail: "Corticospinal fibres, pontine nuclei and transverse fibres passing into the middle cerebellar peduncle." },
      { name: "Tegmentum", detail: "Nuclei of V, VI, VII and VIII; the facial colliculus is formed by facial nerve fibres looping round the abducens nucleus." },
      { name: "Cranial nerves", detail: "V from the side of the pons; VI, VII and VIII at the pontomedullary junction." },
      { name: "Blood supply", detail: "Pontine branches of the basilar artery." },
    ],
    clinical: [
      "Locked-in syndrome: ventral pontine infarct with quadriplegia but preserved consciousness and vertical eye movements.",
      "Central pontine myelinolysis follows too rapid correction of hyponatraemia.",
      "Pontine haemorrhage gives pinpoint pupils and coma.",
    ],
  },
  "medulla-oblongata": {
    summary: "The lowest part of the brainstem, continuous with the spinal cord, containing the cardiovascular and respiratory centres.",
    joins: "Lies on the clivus in front of the cerebellum, from the pons to the foramen magnum, forming the lower floor of the fourth ventricle.",
    landmarks: [
      { name: "Pyramids", detail: "Corticospinal fibres, most of which cross in the pyramidal decussation." },
      { name: "Olives", detail: "Inferior olivary nucleus, lateral to the pyramids." },
      { name: "Cranial nerves", detail: "XII between pyramid and olive; IX, X and the cranial part of XI behind the olive." },
      { name: "Blood supply", detail: "Vertebral arteries, anterior spinal artery and posterior inferior cerebellar artery (PICA)." },
    ],
    clinical: [
      "Lateral medullary (Wallenberg) syndrome from PICA or vertebral occlusion: ipsilateral facial pain and temperature loss, contralateral body loss, Horner syndrome, dysphagia, hoarseness, ataxia and vertigo.",
      "Medial medullary syndrome: contralateral hemiplegia and loss of proprioception, with the tongue deviating to the side of the lesion.",
      "Tonsillar herniation (coning) compresses the medulla, causing respiratory arrest.",
    ],
  },
  "cerebellum-of-brain": {
    summary: "The 'little brain' in the posterior cranial fossa that coordinates movement, balance and posture on the same side of the body.",
    joins: "Lies below the tentorium cerebelli and behind the pons and medulla, forming the roof of the fourth ventricle.",
    landmarks: [
      { name: "Parts", detail: "Midline vermis and two hemispheres; anterior, posterior and flocculonodular lobes; tonsils on the underside." },
      { name: "Peduncles", detail: "Superior (to midbrain, main output), middle (from pons, largest) and inferior (from medulla)." },
      { name: "Deep nuclei", detail: "Dentate, emboliform, globose and fastigial, from lateral to medial." },
      { name: "Blood supply", detail: "Superior cerebellar, anterior inferior cerebellar (AICA) and posterior inferior cerebellar (PICA) arteries." },
    ],
    clinical: [
      "Hemisphere lesions give ipsilateral ataxia, intention tremor, dysdiadochokinesia, nystagmus and scanning speech.",
      "Vermis lesions (e.g. alcohol damage to the anterior vermis) give truncal and gait ataxia.",
      "Medulloblastoma, usually in the vermis, is a common malignant brain tumour of childhood; tonsillar descent below the foramen magnum is Chiari I malformation.",
    ],
  },

  /* ================= INTESTINES ================= */
  jejunum: {
    summary: "The proximal two fifths of the small intestine after the duodenum, the main site of nutrient absorption.",
    joins: "Begins at the duodenojejunal flexure and lies mainly in the left upper infracolic compartment, suspended by the mesentery.",
    landmarks: [
      { name: "Wall features", detail: "Thicker wall, wider lumen and tall, closely packed plicae circulares; redder than ileum." },
      { name: "Mesentery", detail: "Less fat with clear 'windows', one or two arterial arcades and long vasa recta." },
      { name: "Blood supply", detail: "Jejunal branches of the superior mesenteric artery." },
    ],
    clinical: [
      "Jejunum versus ileum (arcades, vasa recta, fat, folds, Peyer patches) is a favourite exam comparison.",
      "Folate is absorbed mainly in the proximal small intestine (duodenum and jejunum).",
    ],
  },
  ileum: {
    summary: "The distal three fifths of the small intestine, absorbing vitamin B12 and bile salts in its terminal part.",
    joins: "Lies mainly in the lower infracolic compartment and pelvis, ending at the ileocaecal junction in the right iliac fossa.",
    landmarks: [
      { name: "Wall features", detail: "Thinner wall, narrower lumen, fewer and lower plicae circulares; Peyer patches on the antimesenteric border." },
      { name: "Mesentery", detail: "More fat, three to five arcades and short vasa recta." },
      { name: "Blood supply", detail: "Ileal branches of the superior mesenteric artery and the ileocolic artery." },
    ],
    clinical: [
      "Meckel diverticulum: on the antimesenteric border about 2 feet from the ileocaecal valve, in about 2% of people, may contain gastric or pancreatic tissue.",
      "Crohn disease most often affects the terminal ileum; terminal ileal resection causes B12 deficiency and bile acid diarrhoea.",
      "Typhoid ulcers form over Peyer patches and can perforate.",
    ],
  },
  caecum: {
    summary: "The blind-ended pouch at the start of the large intestine, below the ileocaecal junction, bearing the appendix.",
    joins: "Lies in the right iliac fossa on the iliacus and psoas, usually covered by peritoneum and fairly mobile.",
    landmarks: [
      { name: "Wall features", detail: "The three taeniae coli converge on the base of the appendix; the ileocaecal valve opens on its posteromedial wall." },
      { name: "Blood supply", detail: "Anterior and posterior caecal branches of the ileocolic artery (superior mesenteric)." },
      { name: "Surface marking", detail: "The appendix base lies under McBurney point, one third of the way from the anterior superior iliac spine to the umbilicus." },
    ],
    clinical: [
      "The widest part of the colon, so it is the commonest site of perforation in distal large-bowel obstruction with a competent ileocaecal valve (law of Laplace).",
      "Caecal carcinoma often presents with iron-deficiency anaemia and a right iliac fossa mass rather than obstruction.",
      "Caecal volvulus occurs when the caecum is unusually mobile.",
    ],
  },
  "ascending-colon": {
    summary: "The part of the colon that runs up the right side of the abdomen from the caecum to the hepatic (right colic) flexure.",
    joins: "Secondarily retroperitoneal; lies on the iliacus, quadratus lumborum and lower pole of the right kidney, with the right paracolic gutter lateral to it.",
    landmarks: [
      { name: "Course", detail: "From the caecum to the hepatic flexure under the right lobe of the liver." },
      { name: "Blood supply", detail: "Ileocolic and right colic arteries (superior mesenteric), linked by the marginal artery." },
      { name: "Venous drainage", detail: "Superior mesenteric vein to the portal vein." },
    ],
    clinical: [
      "Right-sided colon cancers tend to bleed occultly and present with anaemia; treated by right hemicolectomy.",
      "The right paracolic gutter carries fluid between the hepatorenal pouch and the pelvis.",
    ],
  },
  "transverse-colon": {
    summary: "The longest and most mobile part of the colon, hanging across the abdomen from the hepatic to the splenic flexure.",
    joins: "Suspended by the transverse mesocolon; the greater omentum hangs from it, and it lies below the stomach.",
    landmarks: [
      { name: "Course", detail: "From the hepatic flexure, sagging down, to the higher splenic flexure near the spleen." },
      { name: "Blood supply", detail: "Middle colic artery (superior mesenteric) to about the proximal two thirds; left colic artery (inferior mesenteric) to the distal third." },
      { name: "Nerve supply", detail: "Vagus to about the proximal two thirds (midgut); pelvic splanchnic nerves to the distal third (hindgut)." },
    ],
    clinical: [
      "The splenic flexure is a watershed between superior and inferior mesenteric territories (Griffiths point), so it is vulnerable to ischaemic colitis.",
      "In toxic megacolon the transverse colon is typically dilated beyond about 6 cm on a plain abdominal film.",
    ],
  },
  "descending-colon": {
    summary: "The part of the colon that runs down the left side of the abdomen from the splenic flexure to the sigmoid colon at the pelvic brim.",
    joins: "Secondarily retroperitoneal; lies on the lateral border of the left kidney, quadratus lumborum and iliacus, with the left paracolic gutter lateral to it.",
    landmarks: [
      { name: "Course", detail: "From the splenic flexure to the pelvic brim, where it continues as the sigmoid colon." },
      { name: "Blood supply", detail: "Left colic artery and upper sigmoid branches of the inferior mesenteric artery." },
      { name: "Venous drainage", detail: "Inferior mesenteric vein, which joins the splenic vein." },
    ],
    clinical: [
      "Left-sided colon cancers are often annular ('apple core'), causing change in bowel habit and obstruction.",
      "Diverticular disease is commonest in the left colon, especially the sigmoid.",
    ],
  },

  /* ================= UTERUS ================= */
  "fundus-of-uterus": {
    summary: "The rounded top of the uterus, above the openings of the uterine tubes.",
    joins: "Covered by peritoneum and related to coils of small intestine and sigmoid colon above.",
    landmarks: [
      { name: "Boundaries", detail: "The part of the body above the line joining the openings of the two uterine tubes." },
      { name: "Blood supply", detail: "Uterine artery, anastomosing with the ovarian artery near the cornua." },
      { name: "Lymph drainage", detail: "Mainly with ovarian lymphatics to the para-aortic nodes." },
    ],
    clinical: [
      "Fundal height in centimetres roughly equals the weeks of gestation from about 20 to 36 weeks.",
      "Fundal massage and uterotonics are first steps for atonic postpartum haemorrhage.",
      "Acute uterine inversion begins with the fundus turning inside out.",
    ],
  },
  "cornua-of-uterus": {
    summary: "The upper lateral angles of the uterus, where the uterine tubes enter the uterine wall.",
    joins: "The round ligament attaches just below and in front of each cornu, and the ligament of the ovary just below and behind it.",
    landmarks: [
      { name: "Contents", detail: "The interstitial (intramural) part of the uterine tube running through the myometrium." },
      { name: "Blood supply", detail: "Rich anastomosis between the uterine and ovarian arteries." },
      { name: "Lymph drainage", detail: "Along the round ligament to the superficial inguinal nodes." },
    ],
    clinical: [
      "Interstitial (cornual) ectopic pregnancy tends to rupture later than other tubal pregnancies but with heavy haemorrhage.",
      "Cornual block on hysterosalpingography is a cause of tubal infertility.",
    ],
  },
  "body-of-uterus": {
    summary: "The main part of the uterus between the fundus and the isthmus, whose cavity receives and nourishes the embryo.",
    joins: "Normally anteverted and anteflexed over the bladder, with the uterovesical pouch in front and the rectouterine pouch (of Douglas) behind.",
    landmarks: [
      { name: "Wall features", detail: "Endometrium, a thick myometrium (its middle layer of interlacing fibres acts as 'living ligatures') and perimetrium." },
      { name: "Blood supply", detail: "Uterine artery from the anterior division of the internal iliac artery." },
      { name: "Supports", detail: "Mainly through the cervix: cardinal, uterosacral and pubocervical ligaments, with the pelvic floor." },
    ],
    clinical: [
      "Leiomyomas (fibroids) are the commonest tumours of the uterus.",
      "After placental delivery, contraction of the interlacing myometrial fibres compresses the vessels and controls bleeding.",
      "Endometrial carcinoma typically presents with postmenopausal bleeding.",
    ],
  },
  "lower-uterine-segment": {
    summary: "The thin lower part of the pregnant uterus, formed from the isthmus, that stretches passively in labour.",
    joins: "Lies between the thick upper segment and the cervix, with the bladder in front separated by loose peritoneum (uterovesical fold).",
    landmarks: [
      { name: "Origin", detail: "Develops from the isthmus as it unfolds from about the end of the first trimester, expanding further in labour." },
      { name: "Wall features", detail: "Thin and less vascular than the upper segment; it is stretched rather than actively contracting." },
      { name: "Boundaries", detail: "Physiological retraction ring above; internal os below." },
    ],
    clinical: [
      "The usual site of caesarean incision (LSCS): less bleeding, better healing and lower risk of later rupture than a classical incision.",
      "Placenta praevia is implantation over the lower segment.",
      "In obstructed labour the retraction ring rises as a pathological retraction ring (Bandl ring), warning of uterine rupture.",
    ],
  },
  "internal-os": {
    summary: "The upper opening of the cervical canal, where it joins the uterine cavity.",
    joins: "Lies at the level of the isthmus; the uterine artery crosses above the ureter about 1.5 to 2 cm lateral to the cervix near this level.",
    landmarks: [
      { name: "Position", detail: "Junction of the uterine cavity and cervical canal." },
      { name: "Anatomical vs histological", detail: "Anatomical internal os is where the canal narrows; histological internal os is where endometrium changes to endocervical mucosa, slightly lower." },
    ],
    clinical: [
      "Cervical incompetence causes painless second-trimester loss; cerclage (McDonald, Shirodkar) is placed near the internal os.",
      "Placenta praevia is graded by how close the placenta lies to the internal os.",
      "'Water under the bridge': the ureter passes below the uterine artery here and is at risk in hysterectomy.",
    ],
  },
  cervix: {
    summary: "The narrow lower part of the uterus, about 2.5 cm long, that projects into the vagina; the main support of the uterus.",
    joins: "The supravaginal part is related to the bladder in front, the ureters at the sides in the parametrium and the rectouterine pouch behind.",
    landmarks: [
      { name: "Parts", detail: "Supravaginal and vaginal (portio vaginalis) parts; canal between internal and external os." },
      { name: "Lining", detail: "Columnar endocervix and stratified squamous ectocervix, meeting at the squamocolumnar junction (transformation zone)." },
      { name: "Supports", detail: "Cardinal (Mackenrodt), uterosacral and pubocervical ligaments." },
      { name: "Lymph drainage", detail: "Parametrial, obturator, internal and external iliac and sacral nodes." },
    ],
    clinical: [
      "Cervical cancer arises in the transformation zone and is caused mainly by HPV 16 and 18; screened by Pap smear, VIA and HPV testing.",
      "Spread into the parametrium can obstruct the ureters, causing hydronephrosis.",
      "Softening of the cervix (Goodell sign) is an early sign of pregnancy.",
    ],
  },
  "external-os": {
    summary: "The opening of the cervical canal into the vagina.",
    joins: "Lies at the centre of the vaginal part of the cervix, surrounded by the vaginal fornices, the posterior fornix being deepest.",
    landmarks: [
      { name: "Shape", detail: "Small and round in nulliparous women; a transverse slit after vaginal birth." },
      { name: "Lining", detail: "Stratified squamous epithelium of the ectocervix, with the transformation zone nearby." },
    ],
    clinical: [
      "Pap smears are taken by rotating a spatula around the external os to sample the transformation zone.",
      "Nabothian cysts and cervical ectropion are common benign findings around the external os.",
      "The posterior fornix behind it gives access to the rectouterine pouch (culdocentesis).",
    ],
  },

  /* ================= UTERINE TUBE ================= */
  fimbriae: {
    summary: "Finger-like processes fringing the free end of the uterine tube that sweep the released ovum into the tube.",
    joins: "Surround the abdominal ostium; one longer ovarian fimbria is attached to the ovary.",
    landmarks: [
      { name: "Lining", detail: "Ciliated and secretory (peg) columnar cells." },
      { name: "Function", detail: "Move over the ovary at ovulation and capture the ovum." },
      { name: "Blood supply", detail: "Tubal branches of the ovarian artery." },
    ],
    clinical: [
      "Many high-grade serous 'ovarian' cancers are thought to start in the fimbriae, the basis for opportunistic salpingectomy.",
      "Fimbrial adhesions or occlusion after pelvic inflammatory disease cause infertility and hydrosalpinx.",
    ],
  },
  infundibulum: {
    summary: "The funnel-shaped lateral end of the uterine tube, opening into the peritoneal cavity through the abdominal ostium.",
    joins: "Lies near the ovary at the lateral end of the broad ligament, its margin bearing the fimbriae.",
    landmarks: [
      { name: "Position", detail: "Lateral end of the tube, beyond the ampulla." },
      { name: "Abdominal ostium", detail: "Its opening into the peritoneal cavity, a route between the female genital tract and the peritoneum." },
    ],
    clinical: [
      "Ascending infection can pass through the ostium into the peritoneum, e.g. Fitz-Hugh-Curtis perihepatitis with chlamydia or gonorrhoea.",
      "Free spill of dye from the ostium on hysterosalpingography confirms tubal patency.",
    ],
  },
  ampulla: {
    summary: "The widest and longest part of the uterine tube, the usual site of fertilisation.",
    joins: "Lies between the isthmus medially and the infundibulum laterally, curving over the ovary in the upper border of the broad ligament.",
    landmarks: [
      { name: "Size", detail: "About half the length of the tube, which is about 10 cm in all." },
      { name: "Wall features", detail: "Thin wall with highly folded, branching mucosa." },
      { name: "Function", detail: "Site of fertilisation." },
    ],
    clinical: [
      "The commonest site of ectopic pregnancy.",
      "Ampullary ectopic pregnancy may end as a tubal abortion through the fimbrial end or by rupture.",
    ],
  },
  isthmus: {
    summary: "The narrow, thick-walled medial part of the uterine tube next to the uterus.",
    joins: "Lies between the uterine (interstitial) part medially and the ampulla laterally, in the upper border of the broad ligament.",
    landmarks: [
      { name: "Size", detail: "Roughly the medial third of the tube, with the narrowest lumen outside the uterine wall." },
      { name: "Wall features", detail: "Thick muscular wall and fewer mucosal folds than the ampulla." },
      { name: "Blood supply", detail: "Tubal branches of the uterine artery, anastomosing with the ovarian artery." },
    ],
    clinical: [
      "The usual site of tubal sterilisation (e.g. Pomeroy ligation, rings or clips).",
      "Isthmic ectopic pregnancy ruptures early because the lumen is narrow and the wall cannot stretch.",
    ],
  },

  /* ================= BREAST ================= */
  nipple: {
    summary: "The conical projection at the centre of the breast on which the lactiferous ducts open.",
    feel: "Usually lies at about the 4th intercostal space in men and young women.",
    joins: "Surrounded by the areola; 15 to 20 lactiferous ducts open on its tip.",
    landmarks: [
      { name: "Wall features", detail: "Contains smooth muscle that erects the nipple and squeezes the ducts; no hair or fat." },
      { name: "Nerve supply", detail: "4th intercostal nerve (T4 dermatome)." },
      { name: "Openings", detail: "One opening for each lactiferous duct." },
    ],
    clinical: [
      "Paget disease of the nipple: eczema-like change of the nipple with underlying ductal carcinoma.",
      "Recent nipple retraction suggests underlying carcinoma; bloody discharge is most often due to an intraductal papilloma.",
      "Supernumerary nipples (polythelia) occur along the milk line from axilla to groin.",
    ],
  },
  areola: {
    summary: "The pigmented ring of skin around the nipple.",
    feel: "The darker ring around your nipple, with small raised bumps (Montgomery tubercles).",
    joins: "Surrounds the nipple; the lactiferous sinuses lie beneath it, over the subareolar lymphatic plexus (of Sappey).",
    landmarks: [
      { name: "Glands", detail: "Areolar (Montgomery) glands, modified sebaceous glands that form small tubercles and lubricate the nipple." },
      { name: "Wall features", detail: "Contains smooth muscle; no fat beneath it." },
      { name: "Pregnancy", detail: "Darkens and enlarges; a secondary areola may appear around it." },
    ],
    clinical: [
      "Prominent Montgomery tubercles are a sign of pregnancy.",
      "Periductal mastitis and subareolar abscess (linked to smoking) present around the areola.",
    ],
  },
  "lactiferous-ducts": {
    summary: "The ducts that carry milk from each lobe of the breast to the nipple, widening into a lactiferous sinus beneath the areola.",
    joins: "Converge radially on the nipple, one duct per lobe, passing beneath the areola.",
    landmarks: [
      { name: "Course", detail: "Terminal ductules, interlobular ducts, lactiferous duct, lactiferous sinus, opening on the nipple." },
      { name: "Number", detail: "About 15 to 20, one for each lobe." },
      { name: "Function", detail: "Carry and briefly store milk; the baby's latch on the areola compresses the sinuses." },
    ],
    clinical: [
      "Intraductal papilloma is the commonest cause of bloody nipple discharge.",
      "Duct ectasia causes thick nipple discharge and can mimic carcinoma.",
      "Invasive ductal carcinoma (no special type) is the commonest breast cancer.",
    ],
  },
  "mammary-lobes": {
    summary: "The 15 to 20 radially arranged glandular lobes of the breast that produce milk.",
    joins: "Lie in the superficial fascia over the pectoralis major and serratus anterior, each draining by its own lactiferous duct.",
    landmarks: [
      { name: "Contents", detail: "Each lobe is made of lobules; the terminal duct lobular unit (TDLU) is the functional unit." },
      { name: "Axillary tail", detail: "The axillary tail (of Spence) extends into the axilla through an opening in the deep fascia." },
      { name: "Blood supply", detail: "Internal thoracic (perforating branches), lateral thoracic, thoracoacromial and posterior intercostal arteries." },
      { name: "Lymph drainage", detail: "About 75% to the axillary nodes; most of the rest to internal thoracic (parasternal) nodes." },
    ],
    clinical: [
      "The upper outer quadrant has the most glandular tissue and is the commonest site of breast cancer.",
      "Most breast cancers and fibroadenomas arise from the terminal duct lobular unit.",
      "Because lobes are radial, breast incisions over ducts are often placed radially.",
    ],
  },
  "suspensory-ligaments": {
    summary: "Fibrous bands (ligaments of Cooper) running through the breast from the deep fascia to the skin, supporting the breast.",
    joins: "Pass between the lobes from the pectoral fascia to the dermis of the overlying skin.",
    landmarks: [
      { name: "Course", detail: "From the deep (pectoral) fascia, through the glandular tissue and fat, to the skin." },
      { name: "Function", detail: "Support the breast and divide it into compartments." },
    ],
    clinical: [
      "Carcinoma that infiltrates and shortens these ligaments pulls in the skin, causing dimpling.",
      "Peau d'orange is a different sign, due to lymphatic obstruction causing skin oedema.",
    ],
  },
  "breast-fat": {
    summary: "The fatty tissue that makes up most of the bulk of the non-lactating breast and largely determines its size and shape.",
    joins: "Surrounds the glandular lobes; behind the breast a loose retromammary space separates it from the pectoral fascia.",
    landmarks: [
      { name: "Layers", detail: "Subcutaneous fat in front of the gland and retromammary fat behind it." },
      { name: "Retromammary space", detail: "Loose areolar tissue that lets the breast move over pectoralis major." },
      { name: "Age change", detail: "After menopause glandular tissue is increasingly replaced by fat." },
    ],
    clinical: [
      "Fat necrosis after trauma can form a hard, irregular lump that mimics carcinoma.",
      "Fatty breasts in older women are more radiolucent, so mammography is more sensitive in them.",
      "Loss of mobility over pectoralis major suggests a tumour has invaded the deep fascia or muscle.",
    ],
  },

  /* ================= EYE ================= */
  cornea: {
    summary: "The clear, curved front window of the eye. It does about two thirds of the eye's focusing (about 43 of 60 dioptres) and has no blood vessels.",
    joins: "Continues with the sclera at the limbus, where the canal of Schlemm drains aqueous; the anterior chamber lies behind it.",
    landmarks: [
      { name: "Layers (5, front to back)", detail: "Epithelium, Bowman's layer, stroma (90% of thickness), Descemet's membrane, endothelium. Some add Dua's layer before Descemet's." },
      { name: "Size", detail: "About 11.5 mm across horizontally, 0.5 mm thick at the centre and 0.7 mm at the edge." },
      { name: "Nutrition", detail: "Aqueous humour, tear film and limbal capillaries; oxygen from the air when the eyes are open." },
      { name: "Nerves", detail: "Most richly innervated tissue in the body: long ciliary nerves from the nasociliary branch of V1 (corneal reflex: afferent V1, efferent VII)." },
    ],
    clinical: [
      "Endothelium does not regenerate and pumps water out; its failure gives corneal oedema (Fuchs' dystrophy, after cataract surgery).",
      "Keratoconus: progressive cone-shaped thinning with irregular astigmatism; Munson's sign, Fleischer ring, Vogt's striae.",
      "Kayser–Fleischer ring in Wilson's disease is copper in Descemet's membrane.",
    ],
  },
  sclera: {
    summary: "The tough white outer coat of the eye, made of dense collagen, which keeps its shape and takes the pull of the extraocular muscles.",
    joins: "Meets the cornea at the limbus in front; the optic nerve leaves through the lamina cribrosa at the back, where the dura becomes continuous with it.",
    landmarks: [
      { name: "Thickness", detail: "Thickest at the back (1 mm) and thinnest just behind the rectus insertions (0.3 mm)." },
      { name: "Lamina cribrosa", detail: "Sieve-like plate the optic nerve fibres pass through; it bows backwards in glaucoma (cupping)." },
      { name: "Openings", detail: "Optic nerve, short and long ciliary nerves and arteries, vortex veins (4) behind the equator, anterior ciliary vessels in front." },
    ],
    clinical: ["Blue sclera: osteogenesis imperfecta, Ehlers–Danlos, Marfan's (thin sclera shows the choroid).", "Scleritis is painful and associated with rheumatoid arthritis; scleromalacia perforans is the painless necrotising form."],
  },
  choroid: {
    summary: "The vascular middle coat behind the ora serrata, which feeds the outer retina (the photoreceptors) and absorbs stray light with its pigment.",
    joins: "Between the sclera outside and the retinal pigment epithelium inside; continuous in front with the ciliary body and iris (together the uvea).",
    landmarks: [
      { name: "Layers", detail: "Suprachoroid, vessel layer (Haller's large and Sattler's medium vessels), choriocapillaris, Bruch's membrane." },
      { name: "Blood supply", detail: "Short posterior ciliary arteries; drained by the vortex veins." },
    ],
    clinical: ["Choroidal melanoma is the commonest primary intraocular malignancy in adults; it spreads to the liver.", "Drusen and breaks in Bruch's membrane underlie age-related macular degeneration (wet AMD: choroidal neovascularisation)."],
  },
  "ciliary-body": {
    summary: "The ring of muscle and folds behind the iris that makes aqueous humour and changes the lens shape for near vision (accommodation).",
    joins: "Lies between the iris in front and the choroid behind; the zonule runs from its processes to the lens equator.",
    landmarks: [
      { name: "Parts", detail: "Pars plicata in front with about 70 ciliary processes (make aqueous), pars plana behind (the safe entry site for vitrectomy, 3.5–4 mm behind the limbus)." },
      { name: "Ciliary muscle", detail: "Smooth muscle supplied by parasympathetic fibres (Edinger–Westphal → oculomotor → ciliary ganglion → short ciliary nerves); contraction slackens the zonule so the lens rounds up." },
      { name: "Aqueous production", detail: "Non-pigmented epithelium secretes aqueous using carbonic anhydrase and Na⁺/K⁺-ATPase: the targets of acetazolamide and beta blockers." },
    ],
    clinical: ["Atropine paralyses the ciliary muscle (cycloplegia) as well as the sphincter pupillae, used for refraction in children.", "Presbyopia: loss of accommodation with age as the lens stiffens, needing reading glasses after about 40."],
  },
  iris: {
    summary: "The coloured diaphragm in front of the lens; its central opening, the pupil, widens and narrows to control the light reaching the retina.",
    joins: "Separates the anterior chamber in front from the posterior chamber behind; its root joins the ciliary body at the angle.",
    landmarks: [
      { name: "Sphincter pupillae", detail: "Circular muscle; parasympathetic via the oculomotor nerve and ciliary ganglion; constricts (miosis)." },
      { name: "Dilator pupillae", detail: "Radial muscle; sympathetic from the superior cervical ganglion via the long ciliary nerves; dilates (mydriasis)." },
      { name: "Colour", detail: "Set by melanin in the stroma; all irides look the same from behind (pigmented epithelium)." },
    ],
    clinical: [
      "Horner's syndrome: small pupil (miosis), ptosis and anhidrosis from loss of sympathetic supply.",
      "Third nerve palsy from an aneurysm (posterior communicating artery) gives a dilated pupil early, because the pupillary fibres run on the outside of the nerve.",
      "Iridocorneal angle closure: a dilated pupil in a narrow angle can block drainage and cause acute angle-closure glaucoma.",
    ],
  },
  lens: {
    summary: "The clear, biconvex, flexible lens behind the iris that fine-tunes focus (about 20 dioptres at rest, more when it rounds up for near).",
    joins: "Held by the zonule from the ciliary body; the posterior chamber and iris lie in front, the vitreous behind in the patellar fossa.",
    landmarks: [
      { name: "Structure", detail: "Capsule (the thickest basement membrane in the body), anterior epithelium, and fibres laid down for life: nucleus in the centre, cortex outside." },
      { name: "Nutrition", detail: "Aqueous humour only; it has no vessels or nerves and gets energy mostly by anaerobic glycolysis." },
      { name: "Size", detail: "About 9–10 mm across and 4 mm thick; it keeps growing throughout life." },
    ],
    clinical: [
      "Cataract is the commonest cause of treatable blindness; diabetic 'snowflake' cataract from sorbitol, sunflower cataract in Wilson's disease, posterior subcapsular from steroids.",
      "Ectopia lentis: upward and outward in Marfan's syndrome, downward and inward in homocystinuria.",
    ],
  },
  zonule: {
    summary: "The suspensory ligament: fine fibres running from the ciliary processes to the lens capsule, which hold the lens and transmit the pull for accommodation.",
    joins: "Spans the posterior chamber between the ciliary body and the lens equator.",
    landmarks: [
      { name: "Accommodation (Helmholtz)", detail: "Ciliary muscle relaxed → zonule taut → lens flat (distance). Ciliary muscle contracts → zonule slack → lens rounds (near)." },
      { name: "Made of", detail: "Fibrillin: why it fails in Marfan's syndrome." },
    ],
    clinical: ["Weak zonules (Marfan's, homocystinuria, trauma, pseudoexfoliation) let the lens dislocate or wobble (phacodonesis)."],
  },
  "anterior-chamber": {
    summary: "The space between the cornea and the iris, filled with aqueous humour that feeds the cornea and lens and keeps the eye's pressure up.",
    joins: "Bounded by the cornea in front and the iris and lens behind; its edge is the iridocorneal angle with the trabecular meshwork.",
    landmarks: [
      { name: "Aqueous flow", detail: "Ciliary processes → posterior chamber → through the pupil → anterior chamber → trabecular meshwork → canal of Schlemm → aqueous veins (about 85%); the rest leaves by the uveoscleral route." },
      { name: "Depth and pressure", detail: "About 3 mm deep and 0.25 ml; normal intraocular pressure 10–21 mmHg." },
      { name: "Angle", detail: "Seen only by gonioscopy; Schwalbe's line, trabecular meshwork, scleral spur and ciliary body band from front to back." },
    ],
    clinical: ["Hypopyon (pus) and hyphaema (blood) settle as a level in the anterior chamber.", "Glaucoma: raised pressure from poor drainage damages the optic nerve; prostaglandin analogues increase uveoscleral outflow, pilocarpine opens the meshwork."],
  },
  vitreous: {
    summary: "The clear gel filling the back four fifths of the eye, about 4 ml of water held in collagen and hyaluronic acid.",
    joins: "Between the lens in front and the retina behind; firmly attached at the vitreous base (ora serrata), the optic disc and the macula.",
    landmarks: [
      { name: "Hyaloid canal", detail: "Cloquet's canal runs from the disc to the lens: the remnant of the fetal hyaloid artery." },
      { name: "Ageing", detail: "It liquefies (syneresis) and peels off the retina (posterior vitreous detachment), giving floaters and flashes." },
    ],
    clinical: ["Sudden floaters and flashes need a dilated retinal check: the vitreous pulling away can tear the retina.", "Vitreous haemorrhage in proliferative diabetic retinopathy: sudden painless loss of vision."],
  },
  retina: {
    summary: "The light-sensitive inner coat lining the back of the eye, which turns light into nerve signals carried away by the optic nerve.",
    joins: "Inside the choroid, ending in front at the ora serrata; the optic disc is where its nerve fibres leave the eye.",
    landmarks: [
      { name: "Layers (10)", detail: "Pigment epithelium, rods and cones, external limiting membrane, outer nuclear, outer plexiform, inner nuclear, inner plexiform, ganglion cell, nerve fibre layer, internal limiting membrane." },
      { name: "Macula and fovea", detail: "Macula lutea is about 3 mm temporal to the disc; its central fovea has only cones and gives the sharpest vision." },
      { name: "Optic disc", detail: "No photoreceptors (the blind spot), about 1.5 mm across, 3 mm nasal to the fovea." },
      { name: "Blood supply", detail: "Inner two thirds from the central retinal artery (an end artery); outer third (photoreceptors) from the choriocapillaris." },
    ],
    clinical: [
      "Retinal detachment separates the neural retina from the pigment epithelium: a curtain over the vision.",
      "Central retinal artery occlusion: sudden painless loss of vision with a cherry-red spot at the macula.",
      "Cherry-red spot is also seen in Tay–Sachs and Niemann–Pick disease.",
    ],
  },
};
