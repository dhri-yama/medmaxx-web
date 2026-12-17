// Notes for the structures added from Z-Anatomy: the middle ear and its parts, the lacrimal
// passages, the geniculate bodies and the main lymph node groups. DRAFT content pending review
// by a doctor.

import type { Note } from "./notes";

const lymph = (summary: string, joins: string, drains: string, clinical: string[], extra: { name: string; detail: string }[] = []): Note => ({
  summary,
  joins,
  landmarks: [{ name: "Drains", detail: drains }, ...extra],
  clinical,
});

export const MORE_NOTES: Record<string, Note> = {
  /* ---------------- middle ear ---------------- */
  "middle-ear": {
    summary: "An air-filled space in the petrous temporal bone between the eardrum and the inner ear. A chain of three tiny bones carries sound from the eardrum to the oval window, multiplying its pressure about 20 times.",
    joins: "Laterally the tympanic membrane, medially the promontory with the oval and round windows; the mastoid antrum behind, the auditory tube in front; the tegmen tympani (roof) separates it from the middle cranial fossa.",
    landmarks: [
      { name: "Walls", detail: "Roof: tegmen tympani. Floor: jugular bulb. Front: carotid canal and auditory tube. Back: aditus to the mastoid antrum. Medial: promontory (basal turn of the cochlea) with the facial nerve canal above it." },
      { name: "Contents", detail: "Malleus, incus, stapes; tensor tympani (V3) and stapedius (VII); chorda tympani crossing the eardrum; the tympanic plexus (IX)." },
      { name: "Impedance matching", detail: "Area ratio of eardrum to stapes footplate (about 17:1) and the ossicular lever (1.3:1) together raise pressure about 22 times." },
    ],
    clinical: [
      "Acute otitis media spreads backwards to the mastoid (mastoiditis) or upwards through the tegmen (meningitis, temporal lobe abscess).",
      "Conductive deafness: Rinne negative, Weber lateralises to the affected ear.",
    ],
  },
  "tympanic-membrane": {
    summary: "The eardrum: a thin, pearly-grey cone about 9 mm across, tilted outwards, that vibrates with sound and passes it to the malleus.",
    joins: "Separates the external acoustic meatus from the middle ear; the handle of the malleus is fixed to its inner surface.",
    landmarks: [
      { name: "Parts", detail: "Pars tensa (most of it, three layers) and the small, lax pars flaccida above (Shrapnell's membrane)." },
      { name: "Landmarks on otoscopy", detail: "Umbo at the tip of the malleus handle, the lateral process, and the cone of light in the antero-inferior quadrant." },
      { name: "Nerve supply", detail: "Outer surface: auriculotemporal (V3) and auricular branch of the vagus (Arnold's nerve, cough on syringing). Inner surface: tympanic branch of IX." },
    ],
    clinical: [
      "Attic (pars flaccida) perforation suggests cholesteatoma: unsafe ear.",
      "Myringotomy is done in the postero-inferior quadrant, away from the ossicles and chorda tympani.",
    ],
  },
  malleus: {
    summary: "The hammer: the largest and outermost ear ossicle, its handle fixed in the eardrum.",
    joins: "Handle in the tympanic membrane; head in the epitympanic recess, articulating with the body of the incus.",
    landmarks: [
      { name: "Parts", detail: "Head, neck, handle (manubrium), anterior and lateral processes." },
      { name: "Muscle", detail: "Tensor tympani (from the auditory tube's cartilage, nerve V3) inserts on the handle and damps loud sounds." },
      { name: "Development", detail: "First pharyngeal arch (Meckel's cartilage), with the incus." },
    ],
    clinical: ["Fixed in tympanosclerosis and some forms of ossicular fixation, giving conductive deafness."],
  },
  incus: {
    summary: "The anvil: the middle ossicle, linking the malleus to the stapes.",
    joins: "Body articulates with the head of the malleus; the long process ends in the lenticular process, which joins the stapes.",
    landmarks: [
      { name: "Parts", detail: "Body, short process (to the fossa incudis), long process and lenticular process." },
      { name: "Blood supply", detail: "The tip of the long process has the poorest blood supply in the chain." },
    ],
    clinical: ["The long process is the commonest site of ossicular erosion in chronic otitis media and cholesteatoma."],
  },
  stapes: {
    summary: "The stirrup: the smallest bone in the body (about 3 mm). Its footplate sits in the oval window and pumps sound into the fluid of the inner ear.",
    joins: "Head joins the lenticular process of the incus; footplate held in the oval window by the annular ligament.",
    landmarks: [
      { name: "Parts", detail: "Head, neck, anterior and posterior limbs (crura), footplate (base)." },
      { name: "Muscle", detail: "Stapedius (nerve VII), the smallest skeletal muscle, pulls the neck back to damp loud sound (stapedial reflex)." },
      { name: "Development", detail: "Second pharyngeal arch (Reichert's cartilage)." },
    ],
    clinical: [
      "Otosclerosis fixes the footplate: conductive deafness with a normal drum, Carhart's notch at 2 kHz; treated by stapedotomy.",
      "Facial nerve palsy above the nerve to stapedius gives hyperacusis.",
    ],
  },
  "auditory-tube": {
    summary: "The Eustachian tube: about 36 mm long, from the front of the middle ear to the nasopharynx. It equalises air pressure and drains the middle ear.",
    joins: "Opens into the lateral wall of the nasopharynx behind the inferior turbinate, with the tubal tonsil and torus tubarius around its opening.",
    landmarks: [
      { name: "Parts", detail: "Bony lateral third, cartilaginous medial two thirds; narrowest at their junction (isthmus)." },
      { name: "Opened by", detail: "Tensor veli palatini (V3) on swallowing and yawning; salpingopharyngeus helps." },
      { name: "In children", detail: "Shorter, wider and more horizontal, which is why otitis media is commoner." },
    ],
    clinical: [
      "Blocked by adenoids or nasopharyngeal carcinoma: one-sided glue ear in an adult needs the nasopharynx examined.",
      "Barotrauma on descent in a plane when the tube cannot open.",
    ],
  },

  /* ---------------- lacrimal passages and geniculate bodies ---------------- */
  "lacrimal-canaliculus": {
    summary: "Two fine channels, upper and lower, that carry tears from the puncta at the inner ends of the lids to the lacrimal sac.",
    joins: "Begin at the lacrimal puncta, run first vertically then horizontally, usually joining as a common canaliculus to enter the sac.",
    landmarks: [{ name: "Length", detail: "About 10 mm: 2 mm vertical, 8 mm horizontal, with a dilated ampulla at the bend." }],
    clinical: ["Canalicular laceration in lid injuries near the inner canthus needs repair over a stent to avoid lifelong watering."],
  },
  "lacrimal-sac": {
    summary: "The upper, dilated end of the tear drainage system, lying in the lacrimal fossa at the inner corner of the eye.",
    joins: "In the fossa formed by the lacrimal bone and the frontal process of the maxilla, between the anterior and posterior lacrimal crests; continues down as the nasolacrimal duct.",
    landmarks: [{ name: "Size", detail: "About 12 mm long; the medial palpebral ligament crosses in front of its upper part." }],
    clinical: ["Dacryocystitis: painful swelling below the medial palpebral ligament; dacryocystorhinostomy bypasses a blocked duct into the nose."],
  },
  "nasolacrimal-duct": {
    summary: "Carries tears from the lacrimal sac down to the inferior meatus of the nose.",
    joins: "Runs in the bony nasolacrimal canal (maxilla, lacrimal bone, inferior concha) and opens under the inferior turbinate.",
    landmarks: [{ name: "Valve", detail: "The valve of Hasner guards its lower opening; length about 18 mm." }],
    clinical: ["Congenital obstruction at the valve of Hasner causes a watery, sticky eye in babies; most clear with massage by 1 year, else probing."],
  },
  "lateral-geniculate-body": {
    summary: "The relay station of the visual pathway in the thalamus: the optic tract ends here and the optic radiation begins.",
    joins: "On the underside of the back of the thalamus (pulvinar), lateral to the medial geniculate body; receives the optic tract.",
    landmarks: [
      { name: "Layers", detail: "Six layers: 1 and 2 magnocellular (movement), 3–6 parvocellular (detail and colour). Crossed fibres end in 1, 4, 6; uncrossed in 2, 3, 5." },
      { name: "Output", detail: "Optic radiation to the primary visual cortex (area 17) around the calcarine sulcus." },
    ],
    clinical: ["Pupillary fibres leave the optic tract before the lateral geniculate body, so lesions here and behind spare the light reflex."],
  },
  "medial-geniculate-body": {
    summary: "The relay station of the auditory pathway in the thalamus.",
    joins: "Under the pulvinar, medial to the lateral geniculate body; receives the inferior colliculus through the inferior brachium.",
    landmarks: [{ name: "Output", detail: "Auditory radiation to the primary auditory cortex (areas 41 and 42, Heschl's gyrus) in the temporal lobe." }],
    clinical: ["Hearing is represented on both sides above the cochlear nuclei, so a lesion here does not cause deafness in one ear."],
  },

  /* ---------------- lymph nodes ---------------- */
  "anterior-axillary-nodes": lymph(
    "The pectoral group of axillary nodes, along the lower border of pectoralis minor with the lateral thoracic vessels.",
    "On the medial wall of the axilla, behind the lower edge of pectoralis major.",
    "Most of the breast (lateral and central parts) and the front of the chest and abdominal wall above the umbilicus; drain to the central and apical groups.",
    ["The first nodes to receive breast cancer spread: the sentinel node is usually here.", "Level I nodes (below and lateral to pectoralis minor) in breast cancer surgery."],
  ),
  "posterior-axillary-nodes": lymph(
    "The subscapular group of axillary nodes, along the subscapular vessels on the posterior wall of the axilla.",
    "On the posterior axillary wall, over subscapularis.",
    "The back above the iliac crests and the back of the shoulder; drain to the central and apical groups.",
    ["Level I nodes in breast cancer staging.", "Lie close to the thoracodorsal nerve, which must be protected in axillary clearance."],
  ),
  "lateral-axillary-nodes": lymph(
    "The humeral group, along the axillary vein on the lateral wall of the axilla.",
    "Medial and behind the axillary vein, on the lateral wall.",
    "Almost all of the upper limb, except the part that drains with the cephalic vein; drain to the central and apical groups.",
    ["Level I nodes; removing them raises the risk of arm lymphoedema."],
  ),
  "central-axillary-nodes": lymph(
    "A group in the fat at the centre of the axilla, receiving from the pectoral, subscapular and humeral groups.",
    "Deep to pectoralis minor, in the axillary fat near the base of the axilla.",
    "The other axillary groups; drain to the apical group.",
    ["Level II nodes (behind pectoralis minor).", "Enlarged central nodes can press on the intercostobrachial nerve: pain down the inner arm."],
  ),
  "apical-axillary-nodes": lymph(
    "The subclavicular group at the apex of the axilla, the final common path of axillary drainage.",
    "Above pectoralis minor, along the first part of the axillary vein, below the clavicle.",
    "All other axillary groups and the upper breast directly; drain to the subclavian trunk.",
    ["Level III nodes: involvement worsens the stage (N3a in breast cancer)."],
  ),
  "interpectoral-nodes": lymph(
    "Rotter's nodes: a few nodes between pectoralis major and minor.",
    "Between the two pectoral muscles, with the pectoral branches of the thoraco-acromial vessels.",
    "Deep parts of the breast; drain to the apical (and sometimes central) nodes.",
    ["Can be missed in surgery that does not look between the pectoral muscles; count as level II."],
  ),
  "parasternal-nodes": lymph(
    "The internal mammary nodes, along the internal thoracic vessels on either side of the sternum.",
    "Behind the costal cartilages, in the first five or six intercostal spaces near the sternum.",
    "The medial part of the breast, the front of the chest wall and upper abdominal wall, and the front of the diaphragm and liver.",
    ["Breast cancer in the inner quadrants can spread here; internal mammary node involvement is N2b/N3b."],
  ),
  "supraclavicular-nodes": lymph(
    "Nodes in the lower neck just above the clavicle, the last stop before lymph enters the veins.",
    "In the supraclavicular fossa, along the transverse cervical artery, near the junction of the internal jugular and subclavian veins.",
    "The chest, the breast (via apical nodes) and, on the left, the abdomen through the thoracic duct.",
    ["Left supraclavicular node (Virchow's, Troisier's sign) suggests stomach or other abdominal cancer.", "Supraclavicular node in breast cancer is N3c."],
  ),
  "jugulodigastric-node": lymph(
    "The tonsillar node: the largest of the deep cervical chain, where the posterior belly of digastric crosses the internal jugular vein.",
    "Below the angle of the mandible, on the internal jugular vein.",
    "The palatine tonsil, tongue and pharynx.",
    ["Enlarges in tonsillitis and is the commonest neck node felt in children.", "A hard node here in an adult suggests head and neck cancer."],
  ),
  "submandibular-nodes": lymph(
    "Nodes along the lower border of the mandible, on and in the submandibular gland.",
    "In the submandibular triangle, near the facial artery and vein.",
    "The face, cheek, nose, upper lip, gums, front of the tongue and floor of the mouth; drain to the deep cervical nodes.",
    ["Level Ib in neck node levels; enlarge in dental infection and oral cancer."],
  ),
  "submental-nodes": lymph(
    "Nodes in the submental triangle under the chin.",
    "Between the anterior bellies of the digastric muscles, on mylohyoid.",
    "The tip of the tongue, floor of the mouth, lower incisors and the centre of the lower lip; drain to submandibular and deep cervical nodes.",
    ["Level Ia: cancer of the lower lip and tongue tip spreads here first."],
  ),
  "palatine-tonsil": lymph(
    "Lymphoid tissue in the side wall of the oropharynx, part of Waldeyer's ring.",
    "In the tonsillar fossa between the palatoglossal and palatopharyngeal arches; superior constrictor and the paratonsillar vein lateral to it.",
    "Has no afferent lymphatics; its efferent lymphatics go to the jugulodigastric node.",
    ["Quinsy (peritonsillar abscess) pushes the uvula to the other side.", "Bleeding after tonsillectomy is usually from the paratonsillar (external palatine) vein."],
    [{ name: "Supply", detail: "Main artery: tonsillar branch of the facial artery. Nerves: glossopharyngeal (pain referred to the ear) and lesser palatine." }],
  ),
  "superomedial-superficial-inguinal-nodes": lymph(
    "Part of the horizontal group of superficial inguinal nodes, below the medial half of the inguinal ligament.",
    "In the superficial fascia below the inguinal ligament, near the superficial epigastric and external pudendal veins.",
    "The skin of the lower abdominal wall below the umbilicus, the perineum, the external genitalia (not the testis), the lower anal canal and the fundus of the uterus along the round ligament.",
    ["Cancer of the vulva, penis or lower anal canal spreads here; testicular cancer does not (it goes to para-aortic nodes)."],
  ),
  "superolateral-superficial-inguinal-nodes": lymph(
    "Part of the horizontal group of superficial inguinal nodes, below the lateral half of the inguinal ligament.",
    "In the superficial fascia, along the superficial circumflex iliac vein.",
    "The skin of the buttock, flank and lower back below the umbilical level.",
    ["Enlarge in infections and tumours of the buttock and lower back skin."],
  ),
  "inferior-superficial-inguinal-nodes": lymph(
    "The vertical group of superficial inguinal nodes, along the end of the great saphenous vein.",
    "Around the saphenous opening, in the femoral triangle.",
    "The skin of the lower limb (except the back and outside of the calf, which drain to the popliteal nodes).",
    ["A septic toe or foot ulcer gives tender nodes here."],
  ),
  "proximal-deep-inguinal-node": lymph(
    "The node of Cloquet (Rosenmüller): the highest deep inguinal node, in the femoral canal.",
    "In the femoral canal, medial to the femoral vein, below the inguinal ligament.",
    "The superficial inguinal nodes, the deep lymphatics of the leg and the glans (penis or clitoris); drains to the external iliac nodes.",
    ["Can be mistaken for a femoral hernia.", "Sampled in vulval cancer surgery: if positive, pelvic nodes are likely involved."],
  ),
  "medial-external-iliac-nodes": lymph(
    "External iliac nodes along the external iliac vein on the pelvic side wall.",
    "On the medial side of the external iliac vein.",
    "The inguinal nodes, the bladder, prostate, cervix and upper vagina.",
    ["Pelvic nodes in cervical cancer: involvement makes it stage IIIC1."],
  ),
  "obturator-nodes": lymph(
    "Nodes in the obturator fossa along the obturator nerve and vessels, usually counted with the external iliac group.",
    "On the pelvic side wall below the external iliac vein, along the obturator nerve.",
    "The cervix, bladder and prostate.",
    ["Often the first pelvic nodes involved in cervical and prostate cancer; the obturator nerve must be preserved in dissection."],
  ),
  "lateral-aortic-nodes": lymph(
    "The para-aortic (lumbar) nodes on either side of the abdominal aorta.",
    "Along the aorta and inferior vena cava, on the psoas and crura of the diaphragm.",
    "The testis or ovary (along the gonadal vessels), kidneys, adrenals, uterine tubes and upper uterus, and the iliac nodes; drain to the cisterna chyli.",
    ["Testicular cancer spreads first to para-aortic nodes at L1–L2, not to the groin.", "Para-aortic node spread in cervical cancer is stage IIIC2."],
  ),
  "coeliac-nodes": lymph(
    "Pre-aortic nodes around the coeliac trunk, collecting from the foregut.",
    "In front of the aorta at the origin of the coeliac trunk, at T12.",
    "The stomach, duodenum, liver, gallbladder, pancreas and spleen, through their own node groups.",
    ["Involved in gastric and pancreatic cancer; coeliac plexus block is given here for pancreatic pain."],
  ),
  "deep-popliteal-nodes": lymph(
    "Small nodes in the popliteal fossa, around the popliteal vessels.",
    "Deep in the popliteal fat, near the end of the small saphenous vein.",
    "The back and outside of the calf and the heel (with the small saphenous vein), and the deep tissues of the knee and leg.",
    ["An infected heel crack can enlarge popliteal nodes while the groin nodes stay normal."],
  ),
  "supratrochlear-nodes": lymph(
    "The epitrochlear (cubital) node above the medial epicondyle.",
    "In the superficial fascia, beside the basilic vein, just above the medial epicondyle.",
    "The ulnar side of the hand and forearm (little and ring fingers).",
    ["Enlargement suggests infection of the little or ring finger, or secondary syphilis, sarcoidosis or lymphoma."],
  ),
  "inferior-tracheobronchial-nodes": lymph(
    "The subcarinal nodes below the tracheal bifurcation.",
    "Below the carina, between the main bronchi, in front of the oesophagus.",
    "The lungs through the bronchopulmonary nodes, and the heart and oesophagus.",
    ["Enlarged subcarinal nodes widen the carinal angle and can be sampled by EBUS in lung cancer staging (station 7)."],
  ),
};
