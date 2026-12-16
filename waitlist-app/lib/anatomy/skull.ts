// Skull bones shown in the Anatomy tab.
// DRAFT content: every entry needs a doctor's review before launch.
//
// `parts` are the BodyParts3D concept IDs (FMA) whose meshes make up the bone,
// in the order they were packed into public/models/skull.bin by scripts/build-skull.py.

export type Region = "cranium" | "face";

export type Bone = {
  id: string;
  name: string;
  region: Region;
  /** Paired bones have a left and a right piece. */
  paired: boolean;
  /** FMA IDs: one for unpaired bones, [right, left] for paired ones. */
  parts: string[];
  /** One line: what it is and where it sits. */
  summary: string;
  /** Where you can feel it on yourself, if you can. */
  feel?: string;
  /** Bones it meets, and the suture or joint where they meet. */
  joins: string;
  /** Openings and landmarks with what passes through or sits there. */
  landmarks: { name: string; detail: string }[];
  /** High-yield clinical points. */
  clinical: string[];
  /** Best angle for a bone that sits deep inside; others turn to face the viewer. */
  view?: View;
};

export type View = "front" | "side" | "back" | "base";

export const SKULL_FACTS = {
  total: 22,
  cranium: 8,
  face: 14,
};

export const BONES: Bone[] = [
  {
    id: "frontal",
    name: "Frontal bone",
    region: "cranium",
    paired: false,
    parts: ["FMA52734"],
    summary: "Forms the forehead, the roof of each orbit and most of the floor of the anterior cranial fossa.",
    feel: "Your forehead and the brow ridges above your eyes.",
    joins: "Both parietal bones at the coronal suture; also the sphenoid, ethmoid, nasal, lacrimal, zygomatic bones and both maxillae.",
    landmarks: [
      { name: "Supraorbital notch or foramen", detail: "Supraorbital nerve and vessels to the forehead and scalp." },
      { name: "Frontal sinuses", detail: "Air spaces behind the brow ridges; drain into the middle meatus of the nose." },
      { name: "Bregma", detail: "Where the coronal and sagittal sutures meet; site of the anterior fontanelle." },
    ],
    clinical: [
      "The anterior fontanelle closes at about 18 months. A bulging fontanelle suggests raised intracranial pressure; a sunken one suggests dehydration.",
      "A persistent metopic suture (between the two halves of the frontal bone) can be mistaken for a fracture on X-ray.",
    ],
  },
  {
    id: "parietal",
    name: "Parietal bone",
    region: "cranium",
    paired: true,
    parts: ["FMA52788", "FMA52789"],
    summary: "A pair of curved plates forming the roof and upper sides of the cranial vault.",
    feel: "The top and upper sides of your head.",
    joins: "Each other at the sagittal suture, the frontal bone at the coronal suture, the occipital bone at the lambdoid suture and the temporal bone at the squamous suture.",
    landmarks: [
      { name: "Grooves on the inner surface", detail: "Branches of the middle meningeal artery run here." },
      { name: "Pterion", detail: "H-shaped junction of frontal, parietal, temporal and sphenoid bones, about 4 cm above the zygomatic arch." },
      { name: "Lambda", detail: "Where the sagittal and lambdoid sutures meet; site of the posterior fontanelle." },
    ],
    clinical: [
      "The pterion is the thinnest part of the skull wall. A blow here can tear the anterior branch of the middle meningeal artery and cause an extradural haematoma, often with a lucid interval.",
    ],
  },
  {
    id: "occipital",
    name: "Occipital bone",
    region: "cranium",
    paired: false,
    parts: ["FMA52735"],
    summary: "Forms the back of the skull and much of its base, around the opening where the brain meets the spinal cord.",
    feel: "The bump at the back of your head (external occipital protuberance, or inion).",
    joins: "Both parietal bones at the lambdoid suture, both temporal bones, the sphenoid, and the atlas (C1) below.",
    landmarks: [
      { name: "Foramen magnum", detail: "Medulla oblongata, vertebral arteries, spinal roots of the accessory nerve (CN XI)." },
      { name: "Occipital condyles", detail: "Sit on the atlas at the atlanto-occipital joint, which allows nodding." },
      { name: "Hypoglossal canal", detail: "Hypoglossal nerve (CN XII)." },
      { name: "Jugular foramen (with temporal bone)", detail: "CN IX, X and XI, and the internal jugular vein." },
    ],
    clinical: [
      "Raised intracranial pressure can push the cerebellar tonsils down through the foramen magnum (coning), compressing the medulla's breathing and heart centres.",
      "The posterior fontanelle closes by about 2 to 3 months.",
    ],
  },
  {
    id: "temporal",
    name: "Temporal bone",
    region: "cranium",
    paired: true,
    parts: ["FMA52738", "FMA52739"],
    summary: "Forms the lower side and part of the base of the skull, and houses the middle and inner ear.",
    feel: "Just above your ear, and the mastoid process: the bony lump behind your earlobe.",
    joins: "The parietal bone (squamous suture), occipital, sphenoid and zygomatic bones, and the mandible at the temporomandibular joint.",
    landmarks: [
      { name: "Internal acoustic meatus", detail: "Facial (CN VII) and vestibulocochlear (CN VIII) nerves." },
      { name: "Stylomastoid foramen", detail: "Where the facial nerve leaves the skull." },
      { name: "Carotid canal", detail: "Internal carotid artery." },
      { name: "Mandibular fossa", detail: "Socket for the head of the mandible (temporomandibular joint)." },
      { name: "Zygomatic process", detail: "Joins the zygomatic bone to form the zygomatic arch." },
    ],
    clinical: [
      "The facial nerve runs through the facial canal here; inflammation in this tight canal causes Bell's palsy.",
      "Fracture of the petrous part can cause CSF otorrhoea, haemotympanum and Battle's sign (bruising behind the ear).",
      "Mastoiditis can spread to the middle cranial fossa or sigmoid sinus.",
    ],
  },
  {
    id: "sphenoid",
    view: "side",
    name: "Sphenoid bone",
    region: "cranium",
    paired: false,
    parts: ["FMA52736"],
    summary: "A butterfly-shaped bone in the middle of the cranial base. It meets every other cranial bone.",
    feel: "Only a small patch of the greater wing, at your temple.",
    joins: "All the other cranial bones (frontal, parietal, occipital, temporal, ethmoid), plus the vomer, palatine and zygomatic bones.",
    landmarks: [
      { name: "Sella turcica", detail: "Saddle-shaped seat on the body that holds the pituitary gland." },
      { name: "Optic canal", detail: "Optic nerve (CN II) and ophthalmic artery." },
      { name: "Superior orbital fissure", detail: "CN III, IV, V1 and VI, and the superior ophthalmic vein." },
      { name: "Foramen rotundum", detail: "Maxillary nerve (V2)." },
      { name: "Foramen ovale", detail: "Mandibular nerve (V3), accessory meningeal artery, lesser petrosal nerve, emissary vein." },
      { name: "Foramen spinosum", detail: "Middle meningeal artery." },
    ],
    clinical: [
      "A pituitary adenoma growing up out of the sella presses on the optic chiasm and causes bitemporal hemianopia.",
      "Surgeons reach the pituitary through the sphenoid sinus (transsphenoidal surgery).",
    ],
  },
  {
    id: "ethmoid",
    view: "front",
    name: "Ethmoid bone",
    region: "cranium",
    paired: false,
    parts: ["FMA52740"],
    summary: "A light, spongy bone between the orbits that forms the roof of the nose and part of the nasal septum.",
    joins: "The frontal and sphenoid bones, nasal, lacrimal and palatine bones, maxillae, vomer and inferior nasal conchae.",
    landmarks: [
      { name: "Cribriform plate", detail: "Perforated roof of the nasal cavity; olfactory nerve (CN I) filaments pass through." },
      { name: "Crista galli", detail: "Ridge where the falx cerebri attaches." },
      { name: "Perpendicular plate", detail: "Upper part of the bony nasal septum." },
      { name: "Superior and middle conchae", detail: "Curled shelves on the side wall of the nose." },
      { name: "Orbital plate (lamina papyracea)", detail: "Paper-thin medial wall of the orbit." },
    ],
    clinical: [
      "A fracture of the cribriform plate causes CSF rhinorrhoea and loss of smell.",
      "Ethmoid sinusitis can spread through the thin lamina papyracea and cause orbital cellulitis.",
    ],
  },
  {
    id: "nasal",
    name: "Nasal bone",
    region: "face",
    paired: true,
    parts: ["FMA53647", "FMA53648"],
    summary: "Two small oblong bones that form the bridge of the nose.",
    feel: "The hard upper part of the bridge of your nose.",
    joins: "Each other, the frontal bone, the frontal process of the maxilla and the perpendicular plate of the ethmoid.",
    landmarks: [{ name: "Nasion", detail: "Midpoint of the frontonasal suture, at the top of the bridge." }],
    clinical: ["The nasal bones are the most commonly fractured bones of the face. Check for a septal haematoma, which must be drained."],
  },
  {
    id: "lacrimal",
    name: "Lacrimal bone",
    region: "face",
    paired: true,
    parts: ["FMA53645", "FMA53646"],
    summary: "The smallest and most fragile bone of the face, in the front of the medial wall of each orbit.",
    joins: "The frontal bone, ethmoid, maxilla and inferior nasal concha.",
    landmarks: [
      { name: "Lacrimal fossa (with the maxilla)", detail: "Holds the lacrimal sac, which collects tears." },
      { name: "Nasolacrimal canal", detail: "Carries the nasolacrimal duct down to the inferior meatus of the nose." },
    ],
    clinical: ["In dacryocystorhinostomy (DCR), surgeons open through the lacrimal bone to drain a blocked lacrimal sac into the nose."],
  },
  {
    id: "zygomatic",
    name: "Zygomatic bone",
    region: "face",
    paired: true,
    parts: ["FMA52892", "FMA52893"],
    summary: "The cheekbone. It forms the prominence of the cheek and part of the side wall and floor of the orbit.",
    feel: "The high point of your cheek, and the arch running back towards your ear.",
    joins: "The frontal, temporal and sphenoid bones and the maxilla.",
    landmarks: [
      { name: "Temporal process", detail: "Joins the zygomatic process of the temporal bone to form the zygomatic arch." },
      { name: "Zygomatic arch", detail: "Origin of the masseter muscle." },
    ],
    clinical: [
      "A zygomaticomaxillary complex (tripod) fracture flattens the cheek and often numbs it, because the infraorbital nerve is injured.",
    ],
  },
  {
    id: "maxilla",
    name: "Maxilla",
    region: "face",
    paired: true,
    parts: ["FMA53649", "FMA53650"],
    summary: "The upper jaw. It holds the upper teeth and forms most of the hard palate, the floor of the orbit and the side wall of the nose.",
    feel: "Under your eyes, beside your nose, and along your upper gum.",
    joins: "Each other, and the frontal, nasal, lacrimal, ethmoid, zygomatic, palatine bones, vomer and inferior nasal concha.",
    landmarks: [
      { name: "Maxillary sinus", detail: "The largest paranasal sinus. It drains into the middle meatus through an opening high on its wall." },
      { name: "Infraorbital foramen", detail: "Infraorbital nerve (from V2) and vessels." },
      { name: "Palatine process", detail: "Forms the front two-thirds of the hard palate." },
      { name: "Alveolar process", detail: "Sockets for the upper teeth." },
    ],
    clinical: [
      "Because its opening is high up, the maxillary sinus drains poorly and is the sinus most often infected. Maxillary sinusitis can feel like toothache in the upper molars.",
      "Failure of the palatine processes to fuse causes cleft palate.",
      "Midface fractures are graded by the Le Fort classification (I, II, III).",
    ],
  },
  {
    id: "palatine",
    view: "base",
    name: "Palatine bone",
    region: "face",
    paired: true,
    parts: ["FMA53655", "FMA53656"],
    summary: "An L-shaped bone at the back of the nasal cavity that forms the back third of the hard palate.",
    feel: "The back of the roof of your mouth, with your tongue.",
    joins: "Each other, the maxilla, sphenoid, ethmoid, vomer and inferior nasal concha.",
    landmarks: [
      { name: "Horizontal plate", detail: "Back third of the hard palate." },
      { name: "Greater palatine foramen", detail: "Greater palatine nerve and vessels to the hard palate." },
      { name: "Lesser palatine foramina", detail: "Lesser palatine nerves to the soft palate." },
    ],
    clinical: ["A greater palatine nerve block, given at the foramen near the third molar, numbs most of the hard palate."],
  },
  {
    id: "concha",
    view: "front",
    name: "Inferior nasal concha",
    region: "face",
    paired: true,
    parts: ["FMA54737", "FMA54738"],
    summary: "A curled shelf of bone on the side wall of each nasal cavity. Unlike the superior and middle conchae, it is a separate bone.",
    joins: "The maxilla, palatine, lacrimal and ethmoid bones.",
    landmarks: [{ name: "Inferior meatus", detail: "The space beneath it, where the nasolacrimal duct opens." }],
    clinical: ["Enlarged inferior turbinates are a common cause of a blocked nose."],
  },
  {
    id: "vomer",
    view: "base",
    name: "Vomer",
    region: "face",
    paired: false,
    parts: ["FMA9710"],
    summary: "A thin, flat bone that forms the back and lower part of the nasal septum.",
    joins: "The sphenoid, the perpendicular plate of the ethmoid, both maxillae and both palatine bones; the septal cartilage at the front.",
    landmarks: [{ name: "Posterior border", detail: "Free edge separating the two choanae (back openings of the nose)." }],
    clinical: ["Deviation of the vomer and septal cartilage causes a deviated nasal septum."],
  },
  {
    id: "mandible",
    name: "Mandible",
    region: "face",
    paired: false,
    parts: ["FMA52748"],
    summary: "The lower jaw: the largest and strongest bone of the face, and the only skull bone that moves.",
    feel: "Your jaw and chin. Put a finger in front of your ear and open your mouth to feel the condyle move.",
    joins: "The temporal bones at the temporomandibular joints.",
    landmarks: [
      { name: "Condylar process", detail: "Head of the mandible, part of the temporomandibular joint." },
      { name: "Coronoid process", detail: "Insertion of the temporalis muscle." },
      { name: "Mandibular foramen", detail: "On the inner ramus; inferior alveolar nerve (from V3) and vessels enter here." },
      { name: "Mental foramen", detail: "Below the second premolar; mental nerve to the chin and lower lip." },
    ],
    clinical: [
      "The inferior alveolar nerve block is given at the mandibular foramen to numb the lower teeth.",
      "The mandible is a ring with the skull, so it often breaks in two places.",
      "The temporomandibular joint dislocates forwards, for example after a wide yawn.",
    ],
  },
];
