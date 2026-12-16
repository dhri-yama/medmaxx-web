// Exam-focused notes (NEET PG / INI-CET) for muscles, vessels, carpal bones and selected organs
// in the Anatomy tab, keyed by slug (lowercase, hyphenated, no side).
// DRAFT content: written for review and every entry needs a doctor's sign-off before launch.

export type Note = {
  /** One or two sentences: what it is and its main job. */
  summary: string;
  /** Optional: how to find or feel it on yourself (surface anatomy). */
  feel?: string;
  /** Relations / what it meets or lies next to, one sentence. */
  joins: string;
  /** Muscles: rows named exactly "Origin", "Insertion", "Nerve supply", "Action" (+ optional "Blood supply"). Arteries: "Origin", "Course", "Branches", "Ends" (+ "Pulse" where palpable). Veins: "Begins", "Course", "Drains into", "Tributaries". Bones/organs: key landmarks/facts. */
  landmarks: { name: string; detail: string }[];
  /** 1–3 classic exam clinical points (named signs, injuries, palsies, eponyms). */
  clinical: string[];
};

export const NOTES: Record<string, Note> = {
  /* ================= MUSCLES: shoulder and back ================= */
  deltoid: {
    summary: "The thick triangular muscle that rounds the shoulder. Its middle fibres are the main abductor of the arm from about 15° to 90°.",
    feel: "The rounded cap of your shoulder; it hardens when you lift your arm sideways.",
    joins: "Covers the shoulder joint and rotator cuff, with the axillary nerve and posterior circumflex humeral artery winding deep to it.",
    landmarks: [
      { name: "Origin", detail: "Lateral third of the clavicle, acromion and spine of the scapula." },
      { name: "Insertion", detail: "Deltoid tuberosity on the lateral humeral shaft." },
      { name: "Nerve supply", detail: "Axillary nerve (C5, C6)." },
      { name: "Action", detail: "Middle fibres abduct; anterior fibres flex and medially rotate; posterior fibres extend and laterally rotate the arm." },
    ],
    clinical: [
      "Fracture of the surgical neck of the humerus or anterior shoulder dislocation injures the axillary nerve: weak abduction and numbness over the 'regimental badge' area.",
      "The upper lateral deltoid is a common intramuscular injection site; injecting too low risks the axillary nerve.",
    ],
  },
  trapezius: {
    summary: "A broad flat triangular muscle of the upper back and neck that moves and steadies the scapula.",
    feel: "The sloping ridge between your neck and shoulder; it tightens when you shrug.",
    joins: "Forms the posterior border of the posterior triangle of the neck and covers the rhomboids and levator scapulae.",
    landmarks: [
      { name: "Origin", detail: "External occipital protuberance, medial superior nuchal line, ligamentum nuchae and spines of C7–T12." },
      { name: "Insertion", detail: "Lateral third of the clavicle, acromion and spine of the scapula." },
      { name: "Nerve supply", detail: "Spinal accessory nerve (motor); C3, C4 (proprioception)." },
      { name: "Action", detail: "Upper fibres elevate (shrug); middle retract; lower depress. With serratus anterior it rotates the scapula upwards for abduction above 90°." },
    ],
    clinical: [
      "The spinal accessory nerve is at risk in the posterior triangle (e.g. lymph node biopsy): drooping shoulder and inability to shrug.",
    ],
  },
  "latissimus-dorsi": {
    summary: "The widest muscle of the back, running from the lower trunk to the humerus. A powerful extensor, adductor and medial rotator of the arm.",
    feel: "The fleshy back fold of your armpit (posterior axillary fold), with teres major.",
    joins: "Covers the lower back and posterior thorax; with teres major it forms the posterior axillary fold.",
    landmarks: [
      { name: "Origin", detail: "Spines of T7–T12, thoracolumbar fascia, posterior iliac crest and lower three or four ribs." },
      { name: "Insertion", detail: "Floor of the intertubercular sulcus of the humerus." },
      { name: "Nerve supply", detail: "Thoracodorsal nerve (C6–C8)." },
      { name: "Action", detail: "Extends, adducts and medially rotates the arm; used in climbing, rowing and swimming." },
    ],
    clinical: [
      "Intertubercular sulcus: 'a lady between two majors' (pectoralis major on the lateral lip, latissimus in the floor, teres major on the medial lip).",
      "The thoracodorsal nerve is preserved in axillary clearance; the muscle is a common flap for breast reconstruction.",
    ],
  },
  "pectoralis-major": {
    summary: "The large fan-shaped muscle of the front of the chest. Adducts and medially rotates the arm.",
    feel: "The front fold of your armpit (anterior axillary fold); press your hands together to tense it.",
    joins: "Lies deep to the breast and covers pectoralis minor; its lower border forms the anterior axillary fold.",
    landmarks: [
      { name: "Origin", detail: "Clavicular head: medial half of the clavicle. Sternocostal head: sternum, upper six costal cartilages and external oblique aponeurosis." },
      { name: "Insertion", detail: "Lateral lip of the intertubercular sulcus." },
      { name: "Nerve supply", detail: "Medial and lateral pectoral nerves (C5–T1)." },
      { name: "Action", detail: "Adducts and medially rotates the arm; the clavicular head flexes it." },
    ],
    clinical: [
      "Poland syndrome: congenital absence of the sternocostal head, often with hand anomalies.",
      "Breast cancer fixed to pectoral fascia stops moving when the muscle is tensed (hands on hips).",
    ],
  },
  "pectoralis-minor": {
    summary: "A thin triangular muscle under pectoralis major that steadies the scapula against the chest wall.",
    joins: "Lies deep to pectoralis major and crosses in front of the axillary artery and brachial plexus cords.",
    landmarks: [
      { name: "Origin", detail: "Ribs 3–5 near their costal cartilages." },
      { name: "Insertion", detail: "Coracoid process of the scapula." },
      { name: "Nerve supply", detail: "Medial pectoral nerve (C8, T1), with fibres from the lateral pectoral nerve." },
      { name: "Action", detail: "Depresses and protracts the scapula; accessory muscle of respiration when the scapula is fixed." },
    ],
    clinical: [
      "Divides the axillary artery into three parts and the axillary lymph nodes into levels I (lateral), II (behind) and III (medial).",
    ],
  },
  "serratus-anterior": {
    summary: "A saw-toothed muscle on the side of the chest that holds the scapula flat against the ribs and protracts it, as in punching.",
    feel: "The finger-like slips on the side of your chest below the armpit in a muscular person.",
    joins: "Forms the medial wall of the axilla; the long thoracic nerve runs on its outer surface.",
    landmarks: [
      { name: "Origin", detail: "Outer surfaces of the upper eight ribs." },
      { name: "Insertion", detail: "Costal (front) surface of the medial border of the scapula, mostly at the inferior angle." },
      { name: "Nerve supply", detail: "Long thoracic nerve (C5–C7), the nerve of Bell." },
      { name: "Action", detail: "Protracts the scapula; with trapezius rotates it upwards for abduction above 90°." },
    ],
    clinical: [
      "Long thoracic nerve injury (mastectomy, axillary surgery, carrying heavy loads) causes winging of the scapula, seen on pushing against a wall.",
    ],
  },
  supraspinatus: {
    summary: "A rotator cuff muscle above the spine of the scapula. It starts abduction and holds the humeral head in the glenoid.",
    joins: "Passes under the acromion and coraco-acromial arch, separated from it by the subacromial bursa.",
    landmarks: [
      { name: "Origin", detail: "Supraspinous fossa of the scapula." },
      { name: "Insertion", detail: "Superior facet of the greater tubercle of the humerus." },
      { name: "Nerve supply", detail: "Suprascapular nerve (C5, C6)." },
      { name: "Action", detail: "Initiates abduction (first 15° or so) and stabilises the shoulder joint." },
    ],
    clinical: [
      "Most commonly torn and inflamed rotator cuff tendon; impingement gives a painful arc between about 60° and 120° of abduction.",
      "Tested with the empty can (Jobe) test.",
    ],
  },
  infraspinatus: {
    summary: "A rotator cuff muscle below the spine of the scapula; the main lateral rotator of the arm.",
    joins: "Lies on the back of the scapula below the spine, above teres minor, covered partly by deltoid and trapezius.",
    landmarks: [
      { name: "Origin", detail: "Infraspinous fossa of the scapula." },
      { name: "Insertion", detail: "Middle facet of the greater tubercle of the humerus." },
      { name: "Nerve supply", detail: "Suprascapular nerve (C5, C6)." },
      { name: "Action", detail: "Laterally rotates the arm and stabilises the shoulder joint." },
    ],
    clinical: [
      "Suprascapular nerve compression at the suprascapular notch weakens both supraspinatus and infraspinatus; at the spinoglenoid notch it weakens infraspinatus alone.",
    ],
  },
  "teres-minor": {
    summary: "A small rotator cuff muscle along the lateral border of the scapula that laterally rotates the arm.",
    joins: "Lies below infraspinatus; it forms the upper boundary of the quadrangular and triangular spaces.",
    landmarks: [
      { name: "Origin", detail: "Upper two-thirds of the dorsal surface of the lateral border of the scapula." },
      { name: "Insertion", detail: "Inferior facet of the greater tubercle of the humerus." },
      { name: "Nerve supply", detail: "Axillary nerve (C5, C6)." },
      { name: "Action", detail: "Laterally rotates the arm and stabilises the shoulder joint." },
    ],
    clinical: [
      "Quadrangular space (teres minor, teres major, long head of triceps, humerus) transmits the axillary nerve and posterior circumflex humeral artery.",
    ],
  },
  "teres-major": {
    summary: "A thick round muscle from the inferior angle of the scapula to the humerus. Not part of the rotator cuff.",
    joins: "With latissimus dorsi it forms the posterior axillary fold; its lower border marks where the axillary artery becomes the brachial.",
    landmarks: [
      { name: "Origin", detail: "Dorsal surface of the inferior angle of the scapula." },
      { name: "Insertion", detail: "Medial lip of the intertubercular sulcus." },
      { name: "Nerve supply", detail: "Lower subscapular nerve (C5–C7)." },
      { name: "Action", detail: "Medially rotates, adducts and extends the arm." },
    ],
    clinical: [
      "Forms the lower boundary of the quadrangular space and the upper boundary of the triangular interval, which transmits the radial nerve and profunda brachii artery.",
    ],
  },
  subscapularis: {
    summary: "The largest rotator cuff muscle, filling the front of the scapula. The main medial rotator of the arm.",
    joins: "Forms most of the posterior wall of the axilla, lying against serratus anterior and the chest wall.",
    landmarks: [
      { name: "Origin", detail: "Subscapular fossa of the scapula." },
      { name: "Insertion", detail: "Lesser tubercle of the humerus." },
      { name: "Nerve supply", detail: "Upper and lower subscapular nerves (C5–C7)." },
      { name: "Action", detail: "Medially rotates the arm and stabilises the front of the shoulder joint." },
    ],
    clinical: [
      "Tested with Gerber's lift-off test and the belly-press test; tears are linked with anterior dislocation.",
    ],
  },
  "levator-scapulae": {
    summary: "A strap muscle at the back and side of the neck that lifts the scapula.",
    joins: "Lies in the floor of the posterior triangle, deep to sternocleidomastoid and trapezius.",
    landmarks: [
      { name: "Origin", detail: "Transverse processes of C1–C4." },
      { name: "Insertion", detail: "Medial border of the scapula from the superior angle to the root of the spine." },
      { name: "Nerve supply", detail: "Dorsal scapular nerve (C5) and branches of C3, C4." },
      { name: "Action", detail: "Elevates the scapula and rotates it downwards; bends the neck to the same side." },
    ],
    clinical: ["A common source of 'stiff neck' pain and trigger points near the superior angle of the scapula."],
  },
  "rhomboid-major": {
    summary: "A flat quadrilateral muscle between the spine and the scapula that retracts the scapula.",
    feel: "Squeezing your shoulder blades together tenses it between them.",
    joins: "Lies deep to trapezius, below rhomboid minor; the dorsal scapular nerve and artery run on its deep surface.",
    landmarks: [
      { name: "Origin", detail: "Spinous processes of T2–T5." },
      { name: "Insertion", detail: "Medial border of the scapula below the root of the spine to the inferior angle." },
      { name: "Nerve supply", detail: "Dorsal scapular nerve (C4, C5)." },
      { name: "Action", detail: "Retracts and elevates the scapula and rotates it downwards." },
    ],
    clinical: ["Dorsal scapular nerve injury causes a mild lateral shift and winging of the medial border of the scapula."],
  },
  "splenius-capitis": {
    summary: "A broad strap muscle at the back of the neck that extends and turns the head.",
    joins: "Lies deep to trapezius and sternocleidomastoid; forms part of the floor of the posterior triangle.",
    landmarks: [
      { name: "Origin", detail: "Lower half of the ligamentum nuchae and spines of C7 to the upper thoracic vertebrae." },
      { name: "Insertion", detail: "Mastoid process and lateral part of the superior nuchal line." },
      { name: "Nerve supply", detail: "Dorsal rami of the middle cervical spinal nerves." },
      { name: "Action", detail: "Together, extend the head and neck; alone, turn the face to the same side." },
    ],
    clinical: ["Often strained in whiplash (hyperextension) injuries of the neck."],
  },
  "quadratus-lumborum": {
    summary: "A deep quadrilateral muscle of the posterior abdominal wall between the iliac crest and the 12th rib.",
    joins: "Lies behind the kidney and colon, lateral to psoas major; subcostal, iliohypogastric and ilioinguinal nerves cross its front.",
    landmarks: [
      { name: "Origin", detail: "Iliolumbar ligament and posterior part of the iliac crest." },
      { name: "Insertion", detail: "Lower border of the 12th rib and transverse processes of L1–L4." },
      { name: "Nerve supply", detail: "Ventral rami of T12 and L1–L4." },
      { name: "Action", detail: "Bends the trunk to the same side; fixes the 12th rib during deep inspiration." },
    ],
    clinical: ["Target of the quadratus lumborum block for post-operative abdominal analgesia."],
  },

  /* ================= MUSCLES: arm and forearm ================= */
  "biceps-brachii": {
    summary: "Two-headed muscle on the front of the arm. The most powerful supinator of the flexed forearm, and a flexor of the elbow.",
    feel: "The bulge on the front of your arm; its tendon is a firm cord in the middle of the elbow crease.",
    joins: "Lies over brachialis; its tendon marks the cubital fossa with the brachial artery just medial to it.",
    landmarks: [
      { name: "Origin", detail: "Short head: tip of the coracoid process. Long head: supraglenoid tubercle, running inside the shoulder joint capsule." },
      { name: "Insertion", detail: "Radial tuberosity, and via the bicipital aponeurosis into the deep fascia of the forearm." },
      { name: "Nerve supply", detail: "Musculocutaneous nerve (C5, C6)." },
      { name: "Action", detail: "Supinates the flexed forearm, flexes the elbow, weakly flexes the shoulder." },
    ],
    clinical: [
      "Biceps jerk tests C5, C6.",
      "Rupture of the long head tendon gives a 'Popeye' bulge in the lower arm.",
      "The bicipital aponeurosis shields the brachial artery and median nerve during venepuncture of the median cubital vein.",
    ],
  },
  "triceps-brachii": {
    summary: "Three-headed muscle on the back of the arm; the main extensor of the elbow.",
    feel: "The back of your arm; it hardens when you straighten your elbow against resistance.",
    joins: "The radial nerve and profunda brachii run in the spiral groove between the lateral and medial heads.",
    landmarks: [
      { name: "Origin", detail: "Long head: infraglenoid tubercle. Lateral head: posterior humerus above the radial groove. Medial head: below the radial groove." },
      { name: "Insertion", detail: "Olecranon process of the ulna." },
      { name: "Nerve supply", detail: "Radial nerve (C6–C8)." },
      { name: "Action", detail: "Extends the elbow; the long head also helps extend and adduct the shoulder." },
    ],
    clinical: [
      "Triceps jerk tests C7 (C6–C8).",
      "In midshaft humerus fracture with radial nerve injury in the spiral groove, triceps is usually spared (its branches arise higher) but wrist drop occurs.",
    ],
  },
  brachialis: {
    summary: "A flat muscle deep to biceps on the front of the lower arm. The main 'workhorse' flexor of the elbow in any forearm position.",
    joins: "Lies on the front of the lower humerus and elbow capsule, deep to biceps; forms the floor of the cubital fossa.",
    landmarks: [
      { name: "Origin", detail: "Lower half of the anterior surface of the humerus." },
      { name: "Insertion", detail: "Coronoid process and tuberosity of the ulna." },
      { name: "Nerve supply", detail: "Musculocutaneous nerve; a small lateral part from the radial nerve." },
      { name: "Action", detail: "Flexes the elbow." },
    ],
    clinical: ["Myositis ossificans after elbow injury (e.g. supracondylar fracture) commonly involves brachialis."],
  },
  brachioradialis: {
    summary: "A superficial muscle on the lateral forearm that flexes the elbow, strongest with the forearm midway between pronation and supination.",
    feel: "The bulge on the thumb side of your forearm just below the elbow when you flex against resistance, thumb up.",
    joins: "Forms the lateral boundary of the cubital fossa; the radial artery and superficial radial nerve lie under its cover.",
    landmarks: [
      { name: "Origin", detail: "Upper two-thirds of the lateral supracondylar ridge of the humerus." },
      { name: "Insertion", detail: "Lateral side of the distal radius just above the styloid process." },
      { name: "Nerve supply", detail: "Radial nerve (C5, C6)." },
      { name: "Action", detail: "Flexes the elbow in the midprone position." },
    ],
    clinical: [
      "A flexor supplied by the radial (extensor) nerve; tested by the supinator (brachioradialis) jerk, C5, C6.",
      "Inverted supinator jerk suggests a C5–C6 cord lesion.",
    ],
  },
  coracobrachialis: {
    summary: "A slender muscle in the upper medial arm running from the coracoid process to the humerus.",
    joins: "Pierced by the musculocutaneous nerve; the brachial artery and median nerve run along its medial border.",
    landmarks: [
      { name: "Origin", detail: "Tip of the coracoid process, with the short head of biceps." },
      { name: "Insertion", detail: "Middle of the medial border of the humerus." },
      { name: "Nerve supply", detail: "Musculocutaneous nerve (C5–C7)." },
      { name: "Action", detail: "Flexes and adducts the arm." },
    ],
    clinical: ["The musculocutaneous nerve piercing it is a key surgical landmark in the axilla and arm."],
  },
  "pronator-teres": {
    summary: "A two-headed muscle from the medial elbow to the middle of the radius; a pronator of the forearm.",
    joins: "Forms the medial boundary of the cubital fossa; the median nerve passes between its two heads.",
    landmarks: [
      { name: "Origin", detail: "Humeral head: medial epicondyle (common flexor origin). Ulnar head: coronoid process." },
      { name: "Insertion", detail: "Middle of the lateral surface of the radius." },
      { name: "Nerve supply", detail: "Median nerve (C6, C7)." },
      { name: "Action", detail: "Pronates the forearm; weakly flexes the elbow." },
    ],
    clinical: ["Pronator syndrome: median nerve compression between its heads, with forearm pain and sensory loss including the palm (unlike carpal tunnel syndrome)."],
  },
  "flexor-carpi-ulnaris": {
    summary: "The most medial superficial flexor of the forearm; flexes and adducts the wrist.",
    feel: "A tendon on the little-finger side of the front of the wrist, ending at the pisiform.",
    joins: "The ulnar nerve enters the forearm between its two heads, then runs with the ulnar artery under its lateral edge.",
    landmarks: [
      { name: "Origin", detail: "Humeral head: medial epicondyle. Ulnar head: olecranon and posterior border of the ulna." },
      { name: "Insertion", detail: "Pisiform, then hook of the hamate and base of the 5th metacarpal via ligaments." },
      { name: "Nerve supply", detail: "Ulnar nerve (C7, C8)." },
      { name: "Action", detail: "Flexes and adducts (ulnar deviates) the wrist." },
    ],
    clinical: [
      "Cubital tunnel syndrome: ulnar nerve compression under the arch between its heads.",
      "The ulnar pulse is felt just lateral to its tendon.",
    ],
  },
  "flexor-carpi-radialis": {
    summary: "A superficial forearm flexor that flexes and abducts the wrist.",
    feel: "The prominent tendon near the middle of the front of the wrist, on the thumb side of palmaris longus.",
    joins: "Its tendon runs in its own groove on the trapezium; the radial artery lies just lateral to it at the wrist.",
    landmarks: [
      { name: "Origin", detail: "Medial epicondyle (common flexor origin)." },
      { name: "Insertion", detail: "Bases of the 2nd and 3rd metacarpals." },
      { name: "Nerve supply", detail: "Median nerve (C6, C7)." },
      { name: "Action", detail: "Flexes and abducts (radially deviates) the wrist." },
    ],
    clinical: ["Guide to the radial pulse, felt just lateral to its tendon."],
  },
  "flexor-digitorum-superficialis": {
    summary: "The largest superficial forearm flexor; flexes the proximal interphalangeal joints of the four fingers.",
    joins: "Lies between the superficial and deep flexors; the median nerve clings to its deep surface. Its tendons pass through the carpal tunnel.",
    landmarks: [
      { name: "Origin", detail: "Humero-ulnar head: medial epicondyle and coronoid process. Radial head: anterior oblique line of the radius." },
      { name: "Insertion", detail: "Sides of the middle phalanges of the medial four fingers; each tendon splits to let the FDP tendon through." },
      { name: "Nerve supply", detail: "Median nerve (C7–T1)." },
      { name: "Action", detail: "Flexes the PIP joints, then the MCP joints and wrist." },
    ],
    clinical: ["Tested by holding the other fingers straight and asking the patient to bend one finger at the PIP joint."],
  },
  "flexor-digitorum-profundus": {
    summary: "The deep forearm flexor; the only muscle that flexes the distal interphalangeal joints of the fingers.",
    joins: "Lies on the ulna and interosseous membrane, deep to FDS; its tendons pass through the carpal tunnel and give origin to the lumbricals.",
    landmarks: [
      { name: "Origin", detail: "Upper anterior and medial surfaces of the ulna and the interosseous membrane." },
      { name: "Insertion", detail: "Bases of the distal phalanges of the medial four fingers." },
      { name: "Nerve supply", detail: "Lateral half (index, middle): anterior interosseous branch of the median nerve. Medial half (ring, little): ulnar nerve." },
      { name: "Action", detail: "Flexes the DIP joints, then the other finger joints and wrist." },
    ],
    clinical: [
      "Jersey finger: avulsion of its tendon, most often from the ring finger.",
      "Ulnar paradox: a high ulnar nerve lesion paralyses the ulnar half of FDP, so clawing is less than in a low (wrist) lesion.",
    ],
  },

  /* ================= MUSCLES: head and neck ================= */
  sternocleidomastoid: {
    summary: "The large oblique muscle on the side of the neck; it divides the neck into anterior and posterior triangles.",
    feel: "Turn your head to one side against your hand: the opposite muscle stands out as a cord from behind the ear to the sternum.",
    joins: "Covers the carotid sheath; the external jugular vein crosses its surface.",
    landmarks: [
      { name: "Origin", detail: "Sternal head: front of the manubrium. Clavicular head: medial third of the clavicle." },
      { name: "Insertion", detail: "Mastoid process and lateral half of the superior nuchal line." },
      { name: "Nerve supply", detail: "Spinal accessory nerve (motor); C2, C3 (proprioception)." },
      { name: "Action", detail: "One side: tilts the head to the same side and turns the face to the opposite side. Both: flex the neck; accessory muscle of respiration." },
    ],
    clinical: [
      "Congenital torticollis: a fibrosed (sternomastoid 'tumour') muscle in infants turns the chin away from the affected side.",
      "The gap between its two heads is a landmark for internal jugular vein cannulation.",
    ],
  },
  masseter: {
    summary: "A thick quadrilateral chewing muscle on the side of the jaw; the main elevator of the mandible.",
    feel: "Clench your teeth: it bulges at the angle of your jaw.",
    joins: "Lies on the ramus of the mandible; the parotid duct crosses its surface and the parotid gland overlaps its back edge.",
    landmarks: [
      { name: "Origin", detail: "Lower border and deep surface of the zygomatic arch." },
      { name: "Insertion", detail: "Lateral surface of the ramus and angle of the mandible." },
      { name: "Nerve supply", detail: "Masseteric nerve from the mandibular division of the trigeminal (V3)." },
      { name: "Action", detail: "Elevates the mandible (closes the jaw)." },
    ],
    clinical: [
      "Trismus (lockjaw) from masseter spasm is an early sign of tetanus.",
      "The parotid duct can be rolled over its anterior border when the teeth are clenched.",
    ],
  },
  temporalis: {
    summary: "A fan-shaped chewing muscle filling the temporal fossa; elevates and retracts the mandible.",
    feel: "At your temple, above the cheekbone, as you clench your teeth.",
    joins: "Passes deep to the zygomatic arch to reach the coronoid process.",
    landmarks: [
      { name: "Origin", detail: "Floor of the temporal fossa and the temporal fascia." },
      { name: "Insertion", detail: "Coronoid process and anterior border of the ramus of the mandible." },
      { name: "Nerve supply", detail: "Deep temporal nerves from V3." },
      { name: "Action", detail: "Elevates the mandible; posterior fibres retract it." },
    ],
    clinical: ["The temporalis muscle flap is used in reconstruction of the face and skull base."],
  },
  buccinator: {
    summary: "The muscle of the cheek, a muscle of facial expression. Keeps food between the teeth and helps in blowing.",
    joins: "Lies deep in the cheek, lined by oral mucosa; pierced by the parotid duct opposite the upper second molar.",
    landmarks: [
      { name: "Origin", detail: "Outer surfaces of the alveolar processes of the maxilla and mandible opposite the molars, and the pterygomandibular raphe." },
      { name: "Insertion", detail: "Modiolus and the lips at the angle of the mouth." },
      { name: "Nerve supply", detail: "Buccal branch of the facial nerve (motor). The buccal nerve of V3 is sensory only." },
      { name: "Action", detail: "Presses the cheek against the teeth; expels air when blowing (trumpeter's muscle)." },
    ],
    clinical: ["In Bell's palsy food collects in the vestibule between cheek and gums on the paralysed side."],
  },
  digastric: {
    summary: "A muscle with two bellies joined by a tendon, below the mandible. Opens the mouth and lifts the hyoid.",
    joins: "Its two bellies and the mandible bound the submandibular (digastric) triangle; the intermediate tendon is slung to the hyoid.",
    landmarks: [
      { name: "Origin", detail: "Posterior belly: mastoid notch of the temporal bone. Anterior belly: digastric fossa of the mandible." },
      { name: "Insertion", detail: "Intermediate tendon held to the body and greater horn of the hyoid by a fibrous sling." },
      { name: "Nerve supply", detail: "Posterior belly: facial nerve. Anterior belly: nerve to mylohyoid (V3)." },
      { name: "Action", detail: "Depresses the mandible; elevates the hyoid in swallowing." },
    ],
    clinical: ["Two bellies, two nerves: the anterior belly comes from the 1st pharyngeal arch, the posterior belly from the 2nd."],
  },

  /* ================= MUSCLES: abdomen and posterior wall ================= */
  "rectus-abdominis": {
    summary: "A long strap muscle either side of the midline of the abdomen; flexes the trunk.",
    feel: "The 'six-pack'; the bulges are separated by tendinous intersections.",
    joins: "Enclosed in the rectus sheath either side of the linea alba; the superior and inferior epigastric vessels run behind it.",
    landmarks: [
      { name: "Origin", detail: "Pubic crest and pubic symphysis." },
      { name: "Insertion", detail: "Xiphoid process and costal cartilages 5–7." },
      { name: "Nerve supply", detail: "Ventral rami of T7–T12." },
      { name: "Action", detail: "Flexes the trunk; raises intra-abdominal pressure." },
    ],
    clinical: [
      "Rectus sheath haematoma from rupture of the inferior epigastric artery mimics an acute abdomen.",
      "Divarication of recti: separation along the linea alba after pregnancy.",
      "Below the arcuate line the sheath has no posterior layer.",
    ],
  },
  "external-oblique": {
    summary: "The largest and most superficial flat muscle of the lateral abdominal wall. Its aponeurosis forms the inguinal ligament.",
    joins: "Lies over internal oblique; its aponeurosis forms the front of the rectus sheath and the superficial inguinal ring.",
    landmarks: [
      { name: "Origin", detail: "Outer surfaces of the lower eight ribs." },
      { name: "Insertion", detail: "Linea alba, pubic tubercle and crest, and anterior half of the iliac crest." },
      { name: "Nerve supply", detail: "Ventral rami of T7–T12." },
      { name: "Action", detail: "Compresses the abdomen; flexes the trunk and rotates it to the opposite side." },
    ],
    clinical: [
      "Fibres run downwards and medially, like hands in front pockets.",
      "The inguinal ligament is its folded lower border, from ASIS to pubic tubercle.",
    ],
  },
  "internal-oblique": {
    summary: "The middle flat muscle of the lateral abdominal wall; fibres run up and medially, at right angles to the external oblique.",
    joins: "Between the external oblique and transversus; the plane deep to it carries the nerves and vessels of the abdominal wall.",
    landmarks: [
      { name: "Origin", detail: "Thoracolumbar fascia, anterior two-thirds of the iliac crest and lateral part of the inguinal ligament." },
      { name: "Insertion", detail: "Lower three or four ribs, linea alba, and pubic crest and pectineal line via the conjoint tendon." },
      { name: "Nerve supply", detail: "Ventral rami of T7–T12 and L1 (iliohypogastric and ilioinguinal nerves)." },
      { name: "Action", detail: "Compresses the abdomen; flexes the trunk and rotates it to the same side." },
    ],
    clinical: [
      "The cremaster muscle is derived from it, so the cremasteric reflex (L1, L2) tests the genitofemoral nerve.",
      "The conjoint tendon strengthens the posterior wall of the inguinal canal behind the superficial ring.",
    ],
  },
  "transversus-abdominis": {
    summary: "The deepest flat muscle of the abdominal wall, with horizontal fibres; acts like a corset.",
    joins: "Lined internally by transversalis fascia, in which lies the deep inguinal ring.",
    landmarks: [
      { name: "Origin", detail: "Inner surfaces of the lower six costal cartilages, thoracolumbar fascia, anterior iliac crest and lateral inguinal ligament." },
      { name: "Insertion", detail: "Linea alba, and pubic crest and pectineal line via the conjoint tendon." },
      { name: "Nerve supply", detail: "Ventral rami of T7–T12 and L1." },
      { name: "Action", detail: "Compresses the abdominal contents." },
    ],
    clinical: ["Transversus abdominis plane (TAP) block: local anaesthetic between internal oblique and transversus blocks the T7–L1 nerves."],
  },
  "psoas-major": {
    summary: "A long muscle beside the lumbar spine that, with iliacus, forms iliopsoas, the strongest flexor of the hip.",
    joins: "Lies beside the lumbar vertebrae behind the kidneys; the lumbar plexus forms within it and the genitofemoral nerve emerges on its front.",
    landmarks: [
      { name: "Origin", detail: "Sides of the bodies and discs of T12–L5 and the transverse processes of the lumbar vertebrae." },
      { name: "Insertion", detail: "Lesser trochanter of the femur, with iliacus." },
      { name: "Nerve supply", detail: "Ventral rami of L1–L3." },
      { name: "Action", detail: "Flexes the hip; flexes the trunk when the thigh is fixed (sitting up)." },
    ],
    clinical: [
      "Psoas abscess from tuberculosis of the spine tracks down its sheath to point in the groin.",
      "Psoas sign: pain on hip extension in retrocaecal appendicitis.",
    ],
  },
  iliacus: {
    summary: "A fan-shaped muscle filling the iliac fossa; joins psoas major as iliopsoas to flex the hip.",
    joins: "Lies in the iliac fossa behind the caecum on the right and sigmoid colon on the left; the femoral nerve lies in the groove between it and psoas.",
    landmarks: [
      { name: "Origin", detail: "Upper two-thirds of the iliac fossa." },
      { name: "Insertion", detail: "Lesser trochanter, via the psoas tendon." },
      { name: "Nerve supply", detail: "Femoral nerve (L2, L3)." },
      { name: "Action", detail: "Flexes the hip." },
    ],
    clinical: ["An iliacus haematoma (haemophilia, anticoagulants) can compress the femoral nerve: weak knee extension and thigh numbness."],
  },

  /* ================= MUSCLES: gluteal region and thigh ================= */
  "gluteus-maximus": {
    summary: "The largest muscle in the body, forming the buttock. Extends the hip in rising from sitting, climbing and running.",
    feel: "Your buttock; it tightens when you stand up from a chair.",
    joins: "Covers the other gluteal muscles, the sciatic nerve and the ischial tuberosity (when standing).",
    landmarks: [
      { name: "Origin", detail: "Outer ilium behind the posterior gluteal line, dorsal sacrum and coccyx, and sacrotuberous ligament." },
      { name: "Insertion", detail: "Iliotibial tract (most) and gluteal tuberosity of the femur." },
      { name: "Nerve supply", detail: "Inferior gluteal nerve (L5, S1, S2)." },
      { name: "Action", detail: "Extends and laterally rotates the hip; steadies the knee via the iliotibial tract." },
    ],
    clinical: [
      "Intramuscular injections go in the upper outer quadrant of the buttock to avoid the sciatic nerve.",
      "Weakness causes difficulty climbing stairs or rising from a chair, and a backward lurching gait.",
    ],
  },
  "gluteus-medius": {
    summary: "A fan-shaped muscle on the outer ilium; the key hip abductor that keeps the pelvis level when you stand on one leg.",
    joins: "Lies deep to gluteus maximus and over gluteus minimus; the superior gluteal nerve and vessels run between it and minimus.",
    landmarks: [
      { name: "Origin", detail: "Outer surface of the ilium between the anterior and posterior gluteal lines." },
      { name: "Insertion", detail: "Lateral surface of the greater trochanter." },
      { name: "Nerve supply", detail: "Superior gluteal nerve (L4, L5, S1)." },
      { name: "Action", detail: "Abducts and medially rotates the hip; holds the pelvis level in walking." },
    ],
    clinical: [
      "Trendelenburg sign: with gluteus medius or superior gluteal nerve weakness, the pelvis drops on the opposite (unsupported) side when standing on the affected leg.",
      "The ventrogluteal injection site lies over this muscle.",
    ],
  },
  "gluteus-minimus": {
    summary: "The smallest and deepest gluteal muscle; an abductor and medial rotator of the hip.",
    joins: "Lies deep to gluteus medius on the outer ilium, over the hip joint capsule.",
    landmarks: [
      { name: "Origin", detail: "Outer surface of the ilium between the anterior and inferior gluteal lines." },
      { name: "Insertion", detail: "Anterior surface of the greater trochanter." },
      { name: "Nerve supply", detail: "Superior gluteal nerve (L4, L5, S1)." },
      { name: "Action", detail: "Abducts and medially rotates the hip; steadies the pelvis with gluteus medius." },
    ],
    clinical: ["Paralysed with gluteus medius in superior gluteal nerve injury, giving a positive Trendelenburg sign and waddling gait if bilateral."],
  },
  piriformis: {
    summary: "A pear-shaped muscle passing from the front of the sacrum through the greater sciatic foramen. The key landmark of the gluteal region.",
    joins: "Fills most of the greater sciatic foramen; the superior gluteal vessels and nerve pass above it, the sciatic nerve and most others below.",
    landmarks: [
      { name: "Origin", detail: "Anterior surface of the sacrum (S2–S4)." },
      { name: "Insertion", detail: "Upper border of the greater trochanter." },
      { name: "Nerve supply", detail: "Nerve to piriformis (S1, S2)." },
      { name: "Action", detail: "Laterally rotates the extended hip; abducts the flexed hip." },
    ],
    clinical: [
      "Piriformis syndrome: sciatic nerve irritation by the muscle causes buttock pain and sciatica.",
      "In some people the common fibular part of the sciatic nerve pierces piriformis.",
    ],
  },
  sartorius: {
    summary: "The longest muscle in the body, a strap running across the front of the thigh from the ASIS to the medial tibia.",
    feel: "Sit cross-legged: it stands out from the bony point at the front of your hip.",
    joins: "Forms the lateral boundary of the femoral triangle and the roof of the adductor canal.",
    landmarks: [
      { name: "Origin", detail: "Anterior superior iliac spine (ASIS)." },
      { name: "Insertion", detail: "Upper medial surface of the tibia (pes anserinus, with gracilis and semitendinosus)." },
      { name: "Nerve supply", detail: "Femoral nerve (L2, L3)." },
      { name: "Action", detail: "Flexes, abducts and laterally rotates the hip; flexes the knee (the tailor's position)." },
    ],
    clinical: ["Avulsion of the ASIS by sartorius occurs in adolescent sprinters."],
  },
  "rectus-femoris": {
    summary: "The only quadriceps muscle that crosses the hip; extends the knee and flexes the hip, as in kicking.",
    feel: "The middle of the front of your thigh.",
    joins: "Lies superficial to vastus intermedius, between vastus lateralis and vastus medialis.",
    landmarks: [
      { name: "Origin", detail: "Straight head: anterior inferior iliac spine. Reflected head: ilium just above the acetabulum." },
      { name: "Insertion", detail: "Base of the patella via the quadriceps tendon, then tibial tuberosity via the patellar ligament." },
      { name: "Nerve supply", detail: "Femoral nerve (L2–L4)." },
      { name: "Action", detail: "Extends the knee and flexes the hip." },
    ],
    clinical: [
      "Knee jerk (patellar reflex) tests L3, L4.",
      "AIIS avulsion fracture occurs in footballers from forceful kicking.",
    ],
  },
  "vastus-lateralis": {
    summary: "The largest part of quadriceps, on the outer thigh; extends the knee.",
    feel: "The outer front of your thigh.",
    joins: "Lies lateral to rectus femoris, covered by the iliotibial tract.",
    landmarks: [
      { name: "Origin", detail: "Upper intertrochanteric line, greater trochanter, gluteal tuberosity and lateral lip of the linea aspera." },
      { name: "Insertion", detail: "Lateral border of the patella and the quadriceps tendon." },
      { name: "Nerve supply", detail: "Femoral nerve (L2–L4)." },
      { name: "Action", detail: "Extends the knee." },
    ],
    clinical: [
      "The anterolateral thigh (vastus lateralis) is the preferred intramuscular injection site in infants.",
      "A common site for muscle biopsy.",
    ],
  },
  "vastus-medialis": {
    summary: "The quadriceps muscle on the inner thigh; its lowest oblique fibres hold the patella against lateral displacement.",
    feel: "The teardrop bulge above and on the inner side of your kneecap.",
    joins: "Forms the lateral wall of the adductor canal, with sartorius in front and the adductors behind.",
    landmarks: [
      { name: "Origin", detail: "Lower intertrochanteric line, spiral line, medial lip of the linea aspera and medial supracondylar line." },
      { name: "Insertion", detail: "Medial border of the patella and the quadriceps tendon." },
      { name: "Nerve supply", detail: "Femoral nerve (L2–L4)." },
      { name: "Action", detail: "Extends the knee; the oblique fibres stabilise the patella." },
    ],
    clinical: ["It wastes first and fastest after knee injury or surgery; weakness predisposes to lateral patellar dislocation."],
  },
  "vastus-intermedius": {
    summary: "The deepest quadriceps muscle, lying on the femoral shaft under rectus femoris; extends the knee.",
    joins: "Lies on the front and lateral surfaces of the femur, between vastus lateralis and medialis, deep to rectus femoris.",
    landmarks: [
      { name: "Origin", detail: "Upper two-thirds of the anterior and lateral surfaces of the femoral shaft." },
      { name: "Insertion", detail: "Deep surface of the quadriceps tendon and base of the patella." },
      { name: "Nerve supply", detail: "Femoral nerve (L2–L4)." },
      { name: "Action", detail: "Extends the knee." },
    ],
    clinical: ["Articularis genus, a slip from its deep surface, pulls the suprapatellar bursa up during knee extension."],
  },
  gracilis: {
    summary: "A long thin strap muscle on the inner thigh, the most superficial adductor.",
    joins: "Runs down the medial thigh to the pes anserinus with sartorius and semitendinosus.",
    landmarks: [
      { name: "Origin", detail: "Body and inferior ramus of the pubis." },
      { name: "Insertion", detail: "Upper medial surface of the tibia (pes anserinus)." },
      { name: "Nerve supply", detail: "Anterior division of the obturator nerve (L2, L3)." },
      { name: "Action", detail: "Adducts the hip; flexes and medially rotates the knee." },
    ],
    clinical: [
      "Expendable, so it is used as a free muscle flap and its tendon as a graft (with semitendinosus) in ACL reconstruction.",
      "Pes anserinus bursitis causes pain on the upper medial tibia.",
    ],
  },
  "adductor-longus": {
    summary: "A triangular adductor at the front of the inner thigh.",
    feel: "The tight tendon in your groin near the pubis when you squeeze your knees together.",
    joins: "Forms the medial boundary of the femoral triangle and part of the floor of the adductor canal.",
    landmarks: [
      { name: "Origin", detail: "Body of the pubis below the pubic crest." },
      { name: "Insertion", detail: "Middle third of the linea aspera." },
      { name: "Nerve supply", detail: "Anterior division of the obturator nerve (L2–L4)." },
      { name: "Action", detail: "Adducts the hip." },
    ],
    clinical: ["Commonest muscle injured in a groin strain, typical in footballers."],
  },
  "adductor-magnus": {
    summary: "The largest adductor, with an adductor part and a hamstring part; a hybrid muscle with two nerves.",
    joins: "Forms the back of the adductor canal; the adductor hiatus in its tendon lets the femoral vessels into the popliteal fossa.",
    landmarks: [
      { name: "Origin", detail: "Adductor part: inferior pubic ramus and ischial ramus. Hamstring part: ischial tuberosity." },
      { name: "Insertion", detail: "Adductor part: gluteal tuberosity, linea aspera and medial supracondylar line. Hamstring part: adductor tubercle." },
      { name: "Nerve supply", detail: "Adductor part: posterior division of the obturator nerve. Hamstring part: tibial part of the sciatic nerve." },
      { name: "Action", detail: "Adducts the hip; the hamstring part also extends it." },
    ],
    clinical: ["At the adductor hiatus the femoral artery becomes the popliteal artery."],
  },
  "biceps-femoris": {
    summary: "The lateral hamstring, with a long and a short head; flexes the knee and extends the hip.",
    feel: "The tendon on the outer back of your bent knee, running to the head of the fibula.",
    joins: "Forms the upper lateral boundary of the popliteal fossa; the common fibular nerve follows its medial border.",
    landmarks: [
      { name: "Origin", detail: "Long head: ischial tuberosity. Short head: lateral lip of the linea aspera." },
      { name: "Insertion", detail: "Head of the fibula." },
      { name: "Nerve supply", detail: "Long head: tibial part of the sciatic nerve. Short head: common fibular part." },
      { name: "Action", detail: "Flexes the knee and laterally rotates the flexed leg; the long head extends the hip." },
    ],
    clinical: [
      "The short head is the only hamstring supplied by the common fibular part of the sciatic nerve.",
      "Hamstring strains are common in sprinters.",
    ],
  },
  semitendinosus: {
    summary: "A medial hamstring with a long cord-like tendon; flexes the knee and extends the hip.",
    feel: "The thin cord-like tendon on the inner back of your bent knee.",
    joins: "Lies on semimembranosus; with it forms the upper medial boundary of the popliteal fossa.",
    landmarks: [
      { name: "Origin", detail: "Ischial tuberosity, with the long head of biceps femoris." },
      { name: "Insertion", detail: "Upper medial surface of the tibia (pes anserinus)." },
      { name: "Nerve supply", detail: "Tibial part of the sciatic nerve (L5, S1, S2)." },
      { name: "Action", detail: "Flexes and medially rotates the knee; extends the hip." },
    ],
    clinical: ["Its tendon, often with gracilis, is a common graft for ACL reconstruction."],
  },
  semimembranosus: {
    summary: "The deeper medial hamstring, with a flat membranous origin; flexes the knee and extends the hip.",
    joins: "Lies deep to semitendinosus; forms the upper medial boundary of the popliteal fossa.",
    landmarks: [
      { name: "Origin", detail: "Ischial tuberosity." },
      { name: "Insertion", detail: "Groove on the back of the medial tibial condyle; an expansion forms the oblique popliteal ligament." },
      { name: "Nerve supply", detail: "Tibial part of the sciatic nerve (L5, S1, S2)." },
      { name: "Action", detail: "Flexes and medially rotates the knee; extends the hip." },
    ],
    clinical: ["A Baker's (popliteal) cyst usually arises from the bursa between semimembranosus and the medial head of gastrocnemius."],
  },

  /* ================= MUSCLES: leg ================= */
  gastrocnemius: {
    summary: "The two-headed superficial calf muscle; plantarflexes the ankle and flexes the knee.",
    feel: "The bulge of your calf when you stand on tiptoe.",
    joins: "Its two heads bound the lower popliteal fossa; it lies over soleus and joins it in the tendo calcaneus.",
    landmarks: [
      { name: "Origin", detail: "Medial head: popliteal surface above the medial femoral condyle. Lateral head: lateral surface of the lateral condyle." },
      { name: "Insertion", detail: "Posterior calcaneus via the tendo calcaneus (Achilles tendon)." },
      { name: "Nerve supply", detail: "Tibial nerve (S1, S2)." },
      { name: "Action", detail: "Plantarflexes the ankle; flexes the knee." },
    ],
    clinical: [
      "Ankle jerk tests S1 (S1, S2).",
      "Achilles tendon rupture: Simmonds–Thompson test, squeezing the calf fails to plantarflex the foot.",
    ],
  },
  soleus: {
    summary: "A broad flat calf muscle deep to gastrocnemius; the main postural plantarflexor and the 'peripheral heart' of the venous pump.",
    joins: "Lies deep to gastrocnemius; the posterior tibial vessels and tibial nerve pass under its tendinous arch.",
    landmarks: [
      { name: "Origin", detail: "Soleal line and medial border of the tibia, upper back of the fibula, and a tendinous arch between them." },
      { name: "Insertion", detail: "Posterior calcaneus via the tendo calcaneus." },
      { name: "Nerve supply", detail: "Tibial nerve (S1, S2)." },
      { name: "Action", detail: "Plantarflexes the ankle; steadies the leg on the foot when standing." },
    ],
    clinical: ["Venous sinuses within soleus are a common starting point of deep vein thrombosis."],
  },
  "tibialis-anterior": {
    summary: "The main muscle of the front of the leg; dorsiflexes and inverts the foot.",
    feel: "The muscle just outside your shin bone; its tendon stands out at the front of the ankle when you lift your foot.",
    joins: "Lies lateral to the tibia in the anterior compartment; the anterior tibial artery and deep fibular nerve run lateral to it.",
    landmarks: [
      { name: "Origin", detail: "Lateral condyle and upper lateral surface of the tibia, and the interosseous membrane." },
      { name: "Insertion", detail: "Medial cuneiform and base of the 1st metatarsal." },
      { name: "Nerve supply", detail: "Deep fibular (peroneal) nerve (L4, L5)." },
      { name: "Action", detail: "Dorsiflexes the ankle and inverts the foot; supports the medial arch." },
    ],
    clinical: [
      "Foot drop and high-stepping gait in common fibular nerve palsy (e.g. fibular neck fracture).",
      "Anterior compartment syndrome causes severe pain on passive plantarflexion.",
    ],
  },
  "tibialis-posterior": {
    summary: "The deepest muscle of the back of the leg; the main invertor of the foot and a key support of the medial arch.",
    joins: "Its tendon is the most anterior structure behind the medial malleolus, under the flexor retinaculum.",
    landmarks: [
      { name: "Origin", detail: "Posterior surfaces of the tibia, fibula and interosseous membrane." },
      { name: "Insertion", detail: "Tuberosity of the navicular, with slips to most other tarsals and the bases of the middle metatarsals." },
      { name: "Nerve supply", detail: "Tibial nerve (L4, L5)." },
      { name: "Action", detail: "Inverts and plantarflexes the foot; supports the medial longitudinal arch." },
    ],
    clinical: [
      "Tibialis posterior dysfunction is the commonest cause of adult acquired flatfoot ('too many toes' sign).",
      "Order behind the medial malleolus: Tom, Dick And Very Nervous Harry (tibialis posterior, FDL, artery, vein, nerve, FHL).",
    ],
  },
  "fibularis-longus": {
    summary: "The superficial muscle of the lateral leg (peroneus longus); everts the foot and supports its arches.",
    joins: "Its tendon runs behind the lateral malleolus and through a groove under the cuboid across the sole; the common fibular nerve lies deep to its upper part.",
    landmarks: [
      { name: "Origin", detail: "Head and upper two-thirds of the lateral surface of the fibula." },
      { name: "Insertion", detail: "Base of the 1st metatarsal and medial cuneiform." },
      { name: "Nerve supply", detail: "Superficial fibular (peroneal) nerve (L5, S1)." },
      { name: "Action", detail: "Everts and plantarflexes the foot; supports the lateral and transverse arches." },
    ],
    clinical: [
      "With tibialis anterior it forms a 'stirrup' under the foot.",
      "Superficial fibular nerve injury causes loss of eversion.",
    ],
  },
  popliteus: {
    summary: "A small triangular muscle on the back of the knee that unlocks the extended knee to start flexion.",
    joins: "Forms the lower floor of the popliteal fossa; its tendon runs inside the knee capsule, attached to the lateral meniscus.",
    landmarks: [
      { name: "Origin", detail: "Lateral surface of the lateral femoral condyle, and the lateral meniscus." },
      { name: "Insertion", detail: "Posterior tibia above the soleal line." },
      { name: "Nerve supply", detail: "Tibial nerve (L4–S1)." },
      { name: "Action", detail: "Unlocks the knee by laterally rotating the femur on the fixed tibia; pulls the lateral meniscus back." },
    ],
    clinical: ["Called the 'key of the knee' because it unlocks the locked (fully extended) knee."],
  },

  /* ================= ARTERIES: great vessels and heart ================= */
  "ascending-aorta": {
    summary: "The first part of the aorta, from the left ventricle to the sternal angle. Gives the coronary arteries.",
    joins: "Lies inside the pericardium with the pulmonary trunk on its left and the SVC on its right.",
    landmarks: [
      { name: "Origin", detail: "Aortic orifice of the left ventricle, at the level of the third left costal cartilage." },
      { name: "Course", detail: "Up, forwards and to the right inside the pericardium, about 5 cm long." },
      { name: "Branches", detail: "Right and left coronary arteries from the aortic sinuses." },
      { name: "Ends", detail: "Becomes the arch at the level of the right 2nd sternocostal joint (sternal angle)." },
    ],
    clinical: [
      "Stanford type A aortic dissection involves the ascending aorta and needs emergency surgery.",
      "Aortic root dilatation is typical of Marfan syndrome; syphilitic aortitis also affects this part.",
    ],
  },
  "arch-of-aorta": {
    summary: "The curved part of the aorta behind the manubrium, giving the three great arteries to the head and arms.",
    joins: "Arches over the left main bronchus and right pulmonary artery; the left recurrent laryngeal nerve hooks under it.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the ascending aorta at the sternal angle." },
      { name: "Course", detail: "Up, back and to the left; its top lies at the middle of the manubrium." },
      { name: "Branches", detail: "Brachiocephalic trunk, left common carotid and left subclavian arteries." },
      { name: "Ends", detail: "Becomes the descending thoracic aorta at the lower border of T4." },
    ],
    clinical: [
      "Aneurysm of the arch compresses the left recurrent laryngeal nerve (hoarseness) and gives tracheal tug.",
      "Coarctation near the ligamentum arteriosum: radio-femoral delay and rib notching.",
    ],
  },
  "descending-thoracic-aorta": {
    summary: "The part of the aorta in the posterior mediastinum, from T4 to the diaphragm.",
    joins: "Lies left of the vertebral bodies, behind the left atrium and oesophagus, with the azygos vein and thoracic duct to its right.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the arch at the lower border of T4." },
      { name: "Course", detail: "Down the posterior mediastinum, moving from the left side of the spine towards the midline." },
      { name: "Branches", detail: "Posterior intercostals (3rd–11th), subcostal, bronchial, oesophageal, pericardial and superior phrenic arteries." },
      { name: "Ends", detail: "Passes through the aortic hiatus at T12 to become the abdominal aorta." },
    ],
    clinical: [
      "Traumatic rupture after deceleration injury occurs at the isthmus, just beyond the left subclavian origin.",
      "Stanford type B dissection starts beyond the left subclavian artery.",
    ],
  },
  "abdominal-aorta": {
    summary: "The aorta from the diaphragm to its bifurcation, supplying the gut, kidneys and posterior abdominal wall.",
    feel: "A pulsation deep above your navel when lying flat, in a slim person.",
    joins: "Lies on the lumbar vertebrae with the IVC on its right; the left renal vein and third part of the duodenum cross in front.",
    landmarks: [
      { name: "Origin", detail: "Aortic hiatus of the diaphragm at T12." },
      { name: "Course", detail: "Down on the front of the lumbar spine, slightly left of the midline, behind the peritoneum." },
      { name: "Branches", detail: "Unpaired: coeliac (T12), SMA (L1), IMA (L3), median sacral. Paired: inferior phrenic, middle suprarenal, renal, gonadal, four lumbar." },
      { name: "Ends", detail: "Divides into the common iliac arteries at L4." },
      { name: "Pulse", detail: "Deep palpation above and slightly left of the umbilicus." },
    ],
    clinical: [
      "Abdominal aortic aneurysm is usually infrarenal; presents as a pulsatile, expansile mass.",
      "Leriche syndrome (aorto-iliac occlusion): buttock claudication, erectile dysfunction and absent femoral pulses.",
    ],
  },
  "pulmonary-trunk": {
    summary: "The vessel carrying deoxygenated blood from the right ventricle to the lungs.",
    joins: "Starts in front of and left of the ascending aorta, spirals round it inside the pericardium; the ligamentum arteriosum links its left branch to the arch.",
    landmarks: [
      { name: "Origin", detail: "Infundibulum (conus) of the right ventricle, at the pulmonary valve." },
      { name: "Course", detail: "Up and back to the left of the ascending aorta, about 5 cm, inside the pericardium." },
      { name: "Branches", detail: "Right and left pulmonary arteries." },
      { name: "Ends", detail: "Divides in the concavity of the aortic arch, at the level of the sternal angle." },
    ],
    clinical: [
      "Patent ductus arteriosus links the left pulmonary artery to the arch: continuous machinery murmur.",
      "A saddle embolus lodges at its bifurcation.",
      "Pulmonary valve sounds are heard best in the left 2nd intercostal space.",
    ],
  },
  "brachiocephalic-artery": {
    summary: "The first and largest branch of the aortic arch (innominate artery), supplying the right head, neck and arm.",
    joins: "Runs up behind the manubrium, in front of and to the right of the trachea, behind the left brachiocephalic vein.",
    landmarks: [
      { name: "Origin", detail: "Arch of the aorta behind the manubrium." },
      { name: "Course", detail: "Up and to the right in front of the trachea." },
      { name: "Branches", detail: "Usually none before it ends; occasionally the thyroidea ima artery." },
      { name: "Ends", detail: "Divides behind the right sternoclavicular joint into the right subclavian and right common carotid arteries." },
    ],
    clinical: [
      "Tracheo-innominate fistula after tracheostomy causes sudden massive bleeding.",
      "Can ride high in the neck in children, at risk in low tracheostomy.",
    ],
  },
  "right-coronary-artery": {
    summary: "Supplies the right atrium and ventricle, much of the conducting system and, in most hearts, the posterior interventricular septum.",
    joins: "Runs in the right atrioventricular (coronary) groove, between the right auricle and pulmonary trunk at first.",
    landmarks: [
      { name: "Origin", detail: "Anterior (right) aortic sinus." },
      { name: "Course", detail: "Round the right border of the heart in the coronary groove to the back of the heart." },
      { name: "Branches", detail: "Conus, SA nodal (in most), right marginal, AV nodal (in most) and posterior interventricular (descending) artery in right-dominant hearts." },
      { name: "Ends", detail: "Anastomoses with the circumflex artery in the posterior coronary groove." },
    ],
    clinical: [
      "Occlusion gives inferior wall MI (ST elevation in II, III, aVF), often with bradycardia or heart block.",
      "Dominance is defined by which artery gives the posterior interventricular artery; most hearts are right dominant.",
    ],
  },
  "left-coronary-artery": {
    summary: "Supplies most of the left ventricle, the left atrium and the anterior two-thirds of the interventricular septum.",
    joins: "Its short main stem passes between the pulmonary trunk and the left auricle.",
    landmarks: [
      { name: "Origin", detail: "Left posterior aortic sinus." },
      { name: "Course", detail: "A short main stem (about 1–2 cm) to the left coronary groove." },
      { name: "Branches", detail: "Left anterior descending (with diagonal and septal branches) and circumflex (with obtuse marginal branches)." },
      { name: "Ends", detail: "Divides into the LAD and circumflex arteries." },
    ],
    clinical: [
      "The LAD is the most commonly occluded coronary artery ('widow maker'): anterior MI in V1–V4.",
      "Left main stem disease is high risk and usually treated by bypass surgery.",
    ],
  },

  /* ================= ARTERIES: head and neck ================= */
  "common-carotid-artery": {
    summary: "The main artery of the head and neck on each side, ending in the internal and external carotids.",
    joins: "Runs in the carotid sheath with the internal jugular vein lateral and the vagus nerve behind, between them.",
    landmarks: [
      { name: "Origin", detail: "Right: brachiocephalic trunk behind the sternoclavicular joint. Left: arch of the aorta." },
      { name: "Course", detail: "Up the neck in the carotid sheath under the anterior border of sternocleidomastoid." },
      { name: "Branches", detail: "None, apart from its two terminal branches." },
      { name: "Ends", detail: "Divides at the upper border of the thyroid cartilage (C3–C4)." },
      { name: "Pulse", detail: "At the anterior border of sternocleidomastoid at the level of the thyroid cartilage; it can be compressed against the carotid (Chassaignac's) tubercle of C6." },
    ],
    clinical: [
      "Carotid sinus (baroreceptor) at the bifurcation: carotid sinus massage is used for SVT; hypersensitivity causes syncope.",
      "Carotid body (chemoreceptor) tumour is a pulsatile neck mass that moves side to side, not up and down.",
    ],
  },
  "internal-carotid-artery": {
    summary: "The main supply to the brain and eye; it gives no branches in the neck.",
    joins: "Lies posterolateral to the external carotid at first; in the skull it passes through the cavernous sinus.",
    landmarks: [
      { name: "Origin", detail: "Carotid bifurcation at the upper border of the thyroid cartilage." },
      { name: "Course", detail: "Up the neck in the carotid sheath, through the carotid canal of the petrous temporal bone and the cavernous sinus." },
      { name: "Branches", detail: "Ophthalmic, posterior communicating and anterior choroidal arteries." },
      { name: "Ends", detail: "Divides into the anterior and middle cerebral arteries beside the optic chiasma." },
    ],
    clinical: [
      "Amaurosis fugax (transient monocular blindness) from emboli of an ICA stenosis.",
      "Carotid-cavernous fistula: pulsatile exophthalmos with a bruit over the eye.",
    ],
  },
  "external-carotid-artery": {
    summary: "Supplies the face, scalp, neck and jaws through eight branches.",
    joins: "Starts anteromedial to the internal carotid, then runs into the parotid gland.",
    landmarks: [
      { name: "Origin", detail: "Carotid bifurcation at the upper border of the thyroid cartilage." },
      { name: "Course", detail: "Up through the carotid triangle and into the parotid gland, behind the neck of the mandible." },
      { name: "Branches", detail: "Superior thyroid, ascending pharyngeal, lingual, facial, occipital, posterior auricular, maxillary, superficial temporal." },
      { name: "Ends", detail: "Divides behind the neck of the mandible into the maxillary and superficial temporal arteries." },
      { name: "Pulse", detail: "Branches: superficial temporal in front of the tragus; facial at the front edge of masseter on the mandible." },
    ],
    clinical: [
      "The middle meningeal artery (from the maxillary) is torn under the pterion: extradural haematoma.",
      "Can be ligated for severe bleeding because of rich anastomoses across the midline.",
    ],
  },
  "vertebral-artery": {
    summary: "Runs up through the cervical vertebrae to supply the brainstem, cerebellum and back of the brain.",
    joins: "Passes through the transverse foramina beside the cervical spine, then lies on the medulla.",
    landmarks: [
      { name: "Origin", detail: "First part of the subclavian artery." },
      { name: "Course", detail: "Through the foramina transversaria of C6 to C1, over the posterior arch of the atlas, and through the foramen magnum." },
      { name: "Branches", detail: "Muscular and spinal branches, meningeal, anterior spinal and posterior inferior cerebellar (PICA) arteries." },
      { name: "Ends", detail: "Joins its fellow at the lower border of the pons to form the basilar artery." },
    ],
    clinical: [
      "PICA or vertebral occlusion: lateral medullary (Wallenberg) syndrome.",
      "Subclavian steal: blood flows backwards down the vertebral artery when the proximal subclavian is blocked.",
    ],
  },
  "basilar-artery": {
    summary: "Formed by the two vertebral arteries; supplies the pons, cerebellum and inner ear, and ends in the posterior cerebral arteries.",
    joins: "Lies in the groove on the front of the pons, on the clivus; the abducens nerves run beside it.",
    landmarks: [
      { name: "Origin", detail: "Union of the vertebral arteries at the lower border of the pons." },
      { name: "Course", detail: "Up the front of the pons in the basilar groove." },
      { name: "Branches", detail: "Anterior inferior cerebellar, labyrinthine (often from AICA), pontine and superior cerebellar arteries." },
      { name: "Ends", detail: "Divides at the upper border of the pons into the two posterior cerebral arteries." },
    ],
    clinical: [
      "Basilar occlusion of the ventral pons causes locked-in syndrome (only vertical eye movements kept).",
      "The oculomotor nerve emerges between the posterior cerebral and superior cerebellar arteries.",
    ],
  },
  "middle-cerebral-artery": {
    summary: "The larger terminal branch of the internal carotid, supplying most of the lateral surface of the cerebral hemisphere.",
    joins: "Runs laterally in the lateral (Sylvian) sulcus over the insula.",
    landmarks: [
      { name: "Origin", detail: "Terminal branch of the internal carotid artery." },
      { name: "Course", detail: "Laterally in the lateral sulcus to the surface of the hemisphere." },
      { name: "Branches", detail: "Lenticulostriate (central) arteries to the basal ganglia and internal capsule; cortical branches to the lateral hemisphere." },
      { name: "Ends", detail: "Cortical branches over the lateral surface, including motor and sensory areas for the face and arm, and speech areas." },
    ],
    clinical: [
      "MCA stroke: contralateral face and arm weakness and sensory loss (more than leg), with aphasia if the dominant side.",
      "A lenticulostriate branch is Charcot's 'artery of cerebral haemorrhage'.",
    ],
  },

  /* ================= ARTERIES: upper limb ================= */
  "subclavian-artery": {
    summary: "The main artery of the upper limb, also supplying the brain (via the vertebral), neck and chest wall.",
    joins: "Arches over the cervical pleura and first rib; divided into three parts by scalenus anterior.",
    landmarks: [
      { name: "Origin", detail: "Right: brachiocephalic trunk. Left: arch of the aorta." },
      { name: "Course", detail: "Arches over the dome of the pleura, behind scalenus anterior, to the outer border of the first rib." },
      { name: "Branches", detail: "Vertebral, internal thoracic, thyrocervical trunk, costocervical trunk and (often) dorsal scapular arteries." },
      { name: "Ends", detail: "Becomes the axillary artery at the outer border of the first rib." },
      { name: "Pulse", detail: "Deep in the supraclavicular fossa, pressing down onto the first rib." },
    ],
    clinical: [
      "A cervical rib compresses the subclavian artery and lower trunk of the brachial plexus (thoracic outlet syndrome).",
      "Subclavian steal syndrome with proximal stenosis.",
    ],
  },
  "axillary-artery": {
    summary: "The artery of the axilla, continuing from the subclavian to the brachial artery.",
    joins: "Surrounded by the cords of the brachial plexus; divided into three parts by pectoralis minor.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the subclavian at the outer border of the first rib." },
      { name: "Course", detail: "Through the axilla behind pectoralis minor." },
      { name: "Branches", detail: "1st part: superior thoracic. 2nd: thoraco-acromial, lateral thoracic. 3rd: subscapular, anterior and posterior circumflex humeral." },
      { name: "Ends", detail: "Becomes the brachial artery at the lower border of teres major." },
      { name: "Pulse", detail: "High in the armpit against the humerus with the arm abducted." },
    ],
    clinical: [
      "The scapular anastomosis keeps the limb alive if the artery is tied off above the origin of the subscapular artery.",
      "Branches per part: 1, 2, 3 (one, two, three).",
    ],
  },
  "brachial-artery": {
    summary: "The main artery of the arm, from the axilla to the elbow.",
    joins: "Runs along the medial side of the arm; the median nerve crosses it from lateral to medial at mid-arm.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the axillary at the lower border of teres major." },
      { name: "Course", detail: "Down the medial arm, then into the cubital fossa medial to the biceps tendon, under the bicipital aponeurosis." },
      { name: "Branches", detail: "Profunda brachii (with the radial nerve), nutrient to the humerus, superior and inferior ulnar collateral, muscular." },
      { name: "Ends", detail: "Divides into the radial and ulnar arteries at the level of the neck of the radius." },
      { name: "Pulse", detail: "In the cubital fossa just medial to the biceps tendon; used for measuring blood pressure." },
    ],
    clinical: [
      "Supracondylar fracture of the humerus in children can injure it, leading to Volkmann's ischaemic contracture.",
    ],
  },
  "radial-artery": {
    summary: "The smaller terminal branch of the brachial artery; runs down the thumb side of the forearm and forms the deep palmar arch.",
    joins: "Lies under brachioradialis in the forearm, then lateral to the flexor carpi radialis tendon at the wrist.",
    landmarks: [
      { name: "Origin", detail: "Brachial artery in the cubital fossa." },
      { name: "Course", detail: "Down the lateral forearm, round the wrist through the anatomical snuffbox, between the heads of the first dorsal interosseous into the palm." },
      { name: "Branches", detail: "Radial recurrent, palmar and dorsal carpal, superficial palmar, princeps pollicis and radialis indicis." },
      { name: "Ends", detail: "Forms the deep palmar arch with the deep branch of the ulnar artery." },
      { name: "Pulse", detail: "At the wrist lateral to the FCR tendon, against the distal radius; also in the anatomical snuffbox." },
    ],
    clinical: [
      "Allen's test checks ulnar collateral flow before radial cannulation, arterial blood gas sampling or harvesting the radial artery.",
      "The usual site for arterial blood gas sampling.",
    ],
  },
  "ulnar-artery": {
    summary: "The larger terminal branch of the brachial artery; runs down the little-finger side and forms most of the superficial palmar arch.",
    joins: "Lies deep in the upper forearm, then beside the ulnar nerve under flexor carpi ulnaris; crosses the wrist in Guyon's canal.",
    landmarks: [
      { name: "Origin", detail: "Brachial artery in the cubital fossa." },
      { name: "Course", detail: "Deep to pronator teres, then down the medial forearm lateral to the ulnar nerve, superficial to the flexor retinaculum." },
      { name: "Branches", detail: "Anterior and posterior ulnar recurrent, common interosseous (anterior and posterior interosseous), carpal and deep palmar branches." },
      { name: "Ends", detail: "Forms the superficial palmar arch with the superficial palmar branch of the radial artery." },
      { name: "Pulse", detail: "At the wrist just lateral to the flexor carpi ulnaris tendon." },
    ],
    clinical: [
      "Hypothenar hammer syndrome: repetitive trauma to the ulnar artery over the hook of the hamate.",
    ],
  },

  /* ================= ARTERIES: abdomen ================= */
  "celiac-artery": {
    summary: "The coeliac trunk, the artery of the foregut: stomach, liver, spleen, pancreas and upper duodenum.",
    joins: "Arises just below the aortic hiatus, above the pancreas and behind the lesser sac.",
    landmarks: [
      { name: "Origin", detail: "Front of the abdominal aorta at T12." },
      { name: "Course", detail: "A short trunk (about 1–2 cm) running forwards above the pancreas." },
      { name: "Branches", detail: "Left gastric, splenic and common hepatic arteries." },
      { name: "Ends", detail: "Trifurcates into its three branches." },
    ],
    clinical: ["Median arcuate ligament syndrome: compression by the diaphragm causes post-prandial pain and weight loss."],
  },
  "left-gastric-artery": {
    summary: "The smallest branch of the coeliac trunk; supplies the lesser curvature of the stomach and the lower oesophagus.",
    joins: "Runs up to the cardia, then along the lesser curvature between the layers of the lesser omentum.",
    landmarks: [
      { name: "Origin", detail: "Coeliac trunk." },
      { name: "Course", detail: "Up and left behind the lesser sac to the cardia, then down along the lesser curvature." },
      { name: "Branches", detail: "Oesophageal branches and gastric branches to both surfaces of the stomach." },
      { name: "Ends", detail: "Anastomoses with the right gastric artery on the lesser curvature." },
    ],
    clinical: ["Lesser curvature gastric ulcers can bleed from it; it can be embolised for upper GI bleeding."],
  },
  "splenic-artery": {
    summary: "The largest branch of the coeliac trunk; a tortuous artery to the spleen, pancreas and greater curvature of the stomach.",
    joins: "Runs along the upper border of the pancreas behind the stomach, then in the splenorenal ligament to the hilum.",
    landmarks: [
      { name: "Origin", detail: "Coeliac trunk." },
      { name: "Course", detail: "Tortuously left along the upper border of the pancreas, then in the splenorenal ligament." },
      { name: "Branches", detail: "Pancreatic branches (including the great pancreatic), short gastric, left gastro-epiploic and posterior gastric arteries." },
      { name: "Ends", detail: "Divides into several branches at the hilum of the spleen." },
    ],
    clinical: [
      "Splenic artery aneurysm is the commonest visceral artery aneurysm; it may rupture in pregnancy.",
      "A posterior gastric ulcer can erode into it.",
    ],
  },
  "common-hepatic-artery": {
    summary: "The branch of the coeliac trunk supplying the liver, gallbladder and parts of the stomach, duodenum and pancreas.",
    joins: "Runs right along the upper border of the pancreas; the proper hepatic then rises in the free edge of the lesser omentum.",
    landmarks: [
      { name: "Origin", detail: "Coeliac trunk." },
      { name: "Course", detail: "To the right along the upper border of the head of the pancreas." },
      { name: "Branches", detail: "Gastroduodenal artery; continues as the proper hepatic artery, which usually gives the right gastric." },
      { name: "Ends", detail: "The proper hepatic divides into right and left hepatic arteries at the porta hepatis." },
    ],
    clinical: [
      "A posterior duodenal ulcer erodes the gastroduodenal artery, causing major haemorrhage.",
      "Pringle manoeuvre: clamping the hepatoduodenal ligament controls hepatic artery and portal vein inflow.",
      "The cystic artery usually comes from the right hepatic, in Calot's triangle.",
    ],
  },
  "superior-mesenteric-artery": {
    summary: "The artery of the midgut, from the second part of the duodenum to the distal transverse colon.",
    joins: "Passes behind the neck of the pancreas, then in front of the uncinate process, the third part of the duodenum and the left renal vein.",
    landmarks: [
      { name: "Origin", detail: "Front of the abdominal aorta at L1, about 1 cm below the coeliac trunk." },
      { name: "Course", detail: "Down into the root of the mesentery towards the right iliac fossa." },
      { name: "Branches", detail: "Inferior pancreaticoduodenal, jejunal and ileal, middle colic, right colic and ileocolic arteries." },
      { name: "Ends", detail: "In the mesentery near the terminal ileum, anastomosing with the ileocolic artery." },
    ],
    clinical: [
      "SMA syndrome: the third part of the duodenum is compressed between the SMA and aorta.",
      "Nutcracker syndrome: the left renal vein is compressed between the SMA and aorta.",
      "Acute mesenteric ischaemia (often embolic): pain out of proportion to signs.",
    ],
  },
  "inferior-mesenteric-artery": {
    summary: "The artery of the hindgut, from the distal transverse colon to the upper anal canal.",
    joins: "Arises behind the third part of the duodenum and runs down retroperitoneally on the left.",
    landmarks: [
      { name: "Origin", detail: "Front of the abdominal aorta at L3." },
      { name: "Course", detail: "Down and to the left behind the peritoneum, crossing the left common iliac artery." },
      { name: "Branches", detail: "Left colic, sigmoid arteries and superior rectal artery." },
      { name: "Ends", detail: "Continues as the superior rectal artery into the pelvis." },
    ],
    clinical: [
      "Watershed areas prone to ischaemic colitis: the splenic flexure (Griffiths' point) and rectosigmoid (Sudeck's point).",
      "The marginal artery keeps the colon alive when the IMA is tied in aortic surgery.",
      "Ascent of a horseshoe kidney is arrested by the IMA.",
    ],
  },
  "renal-artery": {
    summary: "Paired arteries from the aorta to the kidneys, carrying about a fifth of the cardiac output.",
    joins: "Lies behind the renal vein at the hilum; the right artery passes behind the IVC.",
    landmarks: [
      { name: "Origin", detail: "Sides of the abdominal aorta at L1–L2, just below the SMA." },
      { name: "Course", detail: "Laterally to the hilum; the right is longer." },
      { name: "Branches", detail: "Inferior suprarenal, ureteric and five segmental arteries." },
      { name: "Ends", detail: "Segmental arteries, which are end arteries." },
    ],
    clinical: [
      "Renal artery stenosis (atherosclerosis; fibromuscular dysplasia in young women) causes secondary hypertension and an abdominal bruit.",
      "Hilum from front to back: vein, artery, pelvis.",
    ],
  },

  /* ================= ARTERIES: pelvis and lower limb ================= */
  "common-iliac-artery": {
    summary: "The two terminal branches of the abdominal aorta, each dividing into internal and external iliac arteries.",
    joins: "The right artery crosses in front of the left common iliac vein; the ureter crosses its bifurcation.",
    landmarks: [
      { name: "Origin", detail: "Aortic bifurcation at L4." },
      { name: "Course", detail: "Down and laterally along the medial border of psoas, about 5 cm." },
      { name: "Branches", detail: "No named branches apart from its terminal ones." },
      { name: "Ends", detail: "Divides in front of the sacroiliac joint at the level of the L5–S1 disc." },
    ],
    clinical: [
      "May–Thurner syndrome: the right common iliac artery compresses the left common iliac vein, causing left iliofemoral DVT.",
    ],
  },
  "internal-iliac-artery": {
    summary: "The main artery of the pelvis, perineum, gluteal region and pelvic organs.",
    joins: "Lies on the pelvic wall with the ureter in front and the internal iliac vein behind.",
    landmarks: [
      { name: "Origin", detail: "Bifurcation of the common iliac artery in front of the sacroiliac joint." },
      { name: "Course", detail: "Down into the pelvis, about 4 cm, to the upper border of the greater sciatic foramen." },
      { name: "Branches", detail: "Posterior division: iliolumbar, lateral sacral, superior gluteal. Anterior: umbilical (superior vesical), obturator, inferior vesical or vaginal, middle rectal, uterine, internal pudendal, inferior gluteal." },
      { name: "Ends", detail: "Divides into anterior and posterior divisions." },
    ],
    clinical: [
      "Bilateral internal iliac ligation can control intractable postpartum haemorrhage.",
      "The superior gluteal artery is its largest branch.",
    ],
  },
  "external-iliac-artery": {
    summary: "Continues the common iliac artery along the pelvic brim to become the femoral artery.",
    joins: "Runs along the medial border of psoas with its vein medial; the ureter and gonadal vessels cross near its start.",
    landmarks: [
      { name: "Origin", detail: "Bifurcation of the common iliac artery." },
      { name: "Course", detail: "Down and laterally along the pelvic brim." },
      { name: "Branches", detail: "Inferior epigastric and deep circumflex iliac arteries." },
      { name: "Ends", detail: "Becomes the femoral artery behind the inguinal ligament at the mid-inguinal point." },
    ],
    clinical: [
      "The inferior epigastric artery divides groin hernias: indirect lateral to it, direct medial.",
      "Corona mortis: an abnormal obturator artery from the inferior epigastric, at risk in hernia and pelvic surgery.",
    ],
  },
  "femoral-artery": {
    summary: "The main artery of the lower limb, from the inguinal ligament to the adductor hiatus.",
    joins: "In the femoral triangle the vein lies medial and the nerve lateral (NAV, lateral to medial); it then runs in the adductor canal.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the external iliac at the mid-inguinal point." },
      { name: "Course", detail: "Through the femoral triangle in the femoral sheath, then through the adductor canal." },
      { name: "Branches", detail: "Superficial epigastric, superficial circumflex iliac, superficial and deep external pudendal, profunda femoris and descending genicular." },
      { name: "Ends", detail: "Becomes the popliteal artery at the adductor hiatus." },
      { name: "Pulse", detail: "At the mid-inguinal point, midway between the ASIS and pubic symphysis." },
    ],
    clinical: [
      "The common access route for angiography and cardiac catheterisation.",
      "Profunda femoris, its largest branch, supplies most of the thigh via the circumflex femoral and perforating arteries.",
    ],
  },
  "popliteal-artery": {
    summary: "The continuation of the femoral artery behind the knee; the deepest structure in the popliteal fossa.",
    joins: "Lies on the femur, knee capsule and popliteus, with the popliteal vein and then the tibial nerve superficial to it.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the femoral artery at the adductor hiatus." },
      { name: "Course", detail: "Down through the popliteal fossa." },
      { name: "Branches", detail: "Five genicular arteries (superior medial and lateral, middle, inferior medial and lateral), sural and muscular." },
      { name: "Ends", detail: "Divides at the lower border of popliteus into the anterior and posterior tibial arteries." },
      { name: "Pulse", detail: "Hard to feel: with the knee bent, press deep into the fossa against the bone." },
    ],
    clinical: [
      "Popliteal aneurysm is the commonest peripheral aneurysm, often bilateral.",
      "At risk in knee dislocation and supracondylar femur fracture.",
    ],
  },
  "anterior-tibial-artery": {
    summary: "The artery of the anterior compartment of the leg; it continues as the dorsalis pedis.",
    joins: "Runs down on the interosseous membrane with the deep fibular nerve, between tibialis anterior and the toe extensors.",
    landmarks: [
      { name: "Origin", detail: "Popliteal artery at the lower border of popliteus." },
      { name: "Course", detail: "Forward above the interosseous membrane into the anterior compartment, then down to the ankle." },
      { name: "Branches", detail: "Anterior tibial recurrent, muscular, anterior medial and lateral malleolar arteries." },
      { name: "Ends", detail: "Becomes the dorsalis pedis in front of the ankle, midway between the malleoli." },
    ],
    clinical: ["Compromised in anterior compartment syndrome after tibial fractures."],
  },
  "posterior-tibial-artery": {
    summary: "The larger terminal branch of the popliteal artery; supplies the back of the leg and the sole of the foot.",
    joins: "Runs with the tibial nerve deep to soleus, then behind the medial malleolus under the flexor retinaculum.",
    landmarks: [
      { name: "Origin", detail: "Popliteal artery at the lower border of popliteus." },
      { name: "Course", detail: "Down the deep posterior compartment, then through the tarsal tunnel behind the medial malleolus." },
      { name: "Branches", detail: "Fibular (peroneal) artery, nutrient artery of the tibia, muscular, medial malleolar and calcaneal branches." },
      { name: "Ends", detail: "Divides under abductor hallucis into the medial and lateral plantar arteries." },
      { name: "Pulse", detail: "Behind the medial malleolus, midway between it and the heel." },
    ],
    clinical: [
      "Tarsal tunnel syndrome: compression of the tibial nerve alongside it causes burning in the sole.",
      "Gives the nutrient artery of the tibia, the largest nutrient artery in the body.",
    ],
  },
  "dorsalis-pedis-artery": {
    summary: "The artery on the top of the foot, continuing the anterior tibial artery.",
    feel: "On the top of your foot, just lateral to the tendon of your big toe extensor.",
    joins: "Lies between the tendons of extensor hallucis longus (medial) and extensor digitorum longus, with the deep fibular nerve.",
    landmarks: [
      { name: "Origin", detail: "Continuation of the anterior tibial artery in front of the ankle." },
      { name: "Course", detail: "Forward on the dorsum of the foot to the proximal end of the first intermetatarsal space." },
      { name: "Branches", detail: "Medial and lateral tarsal, arcuate (giving dorsal metatarsals) and first dorsal metatarsal arteries." },
      { name: "Ends", detail: "Dives as the deep plantar artery between the heads of the first dorsal interosseous to complete the plantar arch." },
      { name: "Pulse", detail: "Lateral to the extensor hallucis longus tendon on the dorsum of the foot." },
    ],
    clinical: [
      "May be congenitally absent in a minority of healthy people, so an absent pulse alone is not diagnostic of disease.",
      "Checked routinely in peripheral arterial disease and diabetic foot examination.",
    ],
  },

  /* ================= VEINS ================= */
  "internal-jugular-vein": {
    summary: "The main vein draining the brain, face and neck.",
    feel: "Its pulsation (the JVP) is seen, not felt, between the heads of sternocleidomastoid with you lying at 45°.",
    joins: "Runs in the carotid sheath lateral to the internal and common carotid arteries, with the vagus behind between them.",
    landmarks: [
      { name: "Begins", detail: "At the jugular foramen as the continuation of the sigmoid sinus (superior bulb)." },
      { name: "Course", detail: "Down the neck in the carotid sheath, under sternocleidomastoid." },
      { name: "Drains into", detail: "Joins the subclavian vein behind the sternal end of the clavicle to form the brachiocephalic vein." },
      { name: "Tributaries", detail: "Inferior petrosal sinus, facial, lingual, pharyngeal, and superior and middle thyroid veins." },
    ],
    clinical: [
      "The JVP is read from the right internal jugular vein.",
      "Common route for central venous lines, entered at the apex of the triangle between the two heads of sternocleidomastoid.",
      "Lemierre syndrome: septic thrombophlebitis after a throat infection.",
    ],
  },
  "external-jugular-vein": {
    summary: "A superficial neck vein draining the scalp and face, running across sternocleidomastoid.",
    feel: "Visible on the side of your neck when you strain or lie flat.",
    joins: "Crosses sternocleidomastoid obliquely, deep to platysma.",
    landmarks: [
      { name: "Begins", detail: "Near the angle of the mandible, by union of the posterior division of the retromandibular and the posterior auricular veins." },
      { name: "Course", detail: "Down and back across sternocleidomastoid; pierces the deep fascia just above the clavicle." },
      { name: "Drains into", detail: "Subclavian vein." },
      { name: "Tributaries", detail: "Posterior external jugular, transverse cervical, suprascapular and anterior jugular veins." },
    ],
    clinical: ["If cut where it pierces the deep fascia, its walls are held open and air can be sucked in (air embolism)."],
  },
  "subclavian-vein": {
    summary: "The continuation of the axillary vein, draining the upper limb.",
    joins: "Lies in front of scalenus anterior (which separates it from the subclavian artery), behind the clavicle.",
    landmarks: [
      { name: "Begins", detail: "At the outer border of the first rib as the continuation of the axillary vein." },
      { name: "Course", detail: "Over the first rib, in front of scalenus anterior, behind the clavicle." },
      { name: "Drains into", detail: "Joins the internal jugular vein behind the sternoclavicular joint to form the brachiocephalic vein." },
      { name: "Tributaries", detail: "External jugular vein; the thoracic duct (left) or right lymphatic duct enters at the junction with the internal jugular." },
    ],
    clinical: [
      "Infraclavicular subclavian lines carry a risk of pneumothorax.",
      "Paget–Schroetter syndrome: effort thrombosis of the subclavian or axillary vein.",
    ],
  },
  "brachiocephalic-vein": {
    summary: "Paired veins in the upper chest that unite to form the superior vena cava.",
    joins: "The left vein crosses behind the manubrium, in front of the arch branches; the right is short and vertical.",
    landmarks: [
      { name: "Begins", detail: "Behind the sternoclavicular joint, by union of the internal jugular and subclavian veins." },
      { name: "Course", detail: "Left: about 6 cm, obliquely down to the right. Right: about 2.5 cm, almost vertical." },
      { name: "Drains into", detail: "The two unite behind the lower border of the right first costal cartilage to form the SVC." },
      { name: "Tributaries", detail: "Vertebral, internal thoracic, inferior thyroid veins; the left also receives the left superior intercostal vein." },
    ],
    clinical: ["In children the left brachiocephalic vein may rise above the manubrium and be injured in tracheostomy."],
  },
  "superior-vena-cava": {
    summary: "The large valveless vein returning blood from the upper body to the right atrium.",
    joins: "Lies right of the ascending aorta, in front of the right lung root; its lower half is inside the pericardium.",
    landmarks: [
      { name: "Begins", detail: "Union of the brachiocephalic veins behind the lower border of the right first costal cartilage." },
      { name: "Course", detail: "Down behind the right edge of the sternum, about 7 cm." },
      { name: "Drains into", detail: "Right atrium at the level of the right third costal cartilage." },
      { name: "Tributaries", detail: "Azygos vein (arching over the right lung root), plus small pericardial and mediastinal veins." },
    ],
    clinical: [
      "SVC obstruction (lung cancer, lymphoma): facial swelling, distended neck veins and dilated chest wall veins.",
      "A persistent left SVC drains into the coronary sinus.",
    ],
  },
  "inferior-vena-cava": {
    summary: "The largest vein, returning blood from the lower body to the right atrium.",
    joins: "Lies right of the aorta on the lumbar spine; passes through the central tendon of the diaphragm.",
    landmarks: [
      { name: "Begins", detail: "Union of the common iliac veins at L5, behind the right common iliac artery." },
      { name: "Course", detail: "Up on the right of the aorta, behind the liver, through the caval opening of the diaphragm at T8." },
      { name: "Drains into", detail: "Right atrium." },
      { name: "Tributaries", detail: "Common iliac, lumbar, right gonadal, renal, right suprarenal, inferior phrenic and hepatic veins." },
    ],
    clinical: [
      "Left gonadal and left suprarenal veins drain into the left renal vein, not the IVC.",
      "IVC obstruction gives dilated abdominal wall veins with upward flow (portal hypertension gives flow away from the umbilicus).",
      "IVC filters are placed below the renal veins in recurrent pulmonary embolism.",
    ],
  },
  "azygos-vein": {
    summary: "A vein on the right of the thoracic spine draining the chest wall; links the IVC and SVC systems.",
    joins: "Runs up the posterior mediastinum right of the aorta and thoracic duct, then arches over the root of the right lung.",
    landmarks: [
      { name: "Begins", detail: "In the abdomen, usually from the union of the right subcostal and right ascending lumbar veins (or the back of the IVC)." },
      { name: "Course", detail: "Through the aortic hiatus, up the right side of the vertebral bodies, arching forwards at T4." },
      { name: "Drains into", detail: "Superior vena cava." },
      { name: "Tributaries", detail: "Right posterior intercostal veins, right superior intercostal, hemiazygos, accessory hemiazygos, oesophageal, bronchial and mediastinal veins." },
    ],
    clinical: [
      "An important collateral path in IVC or SVC obstruction.",
      "Azygos lobe: an accessory fissure of the right upper lobe made by an aberrant course of the vein.",
    ],
  },
  "cephalic-vein": {
    summary: "The superficial vein of the lateral (thumb) side of the upper limb.",
    feel: "Often visible over the snuffbox at the wrist and along the outer forearm.",
    joins: "Runs lateral to biceps, then in the deltopectoral groove between deltoid and pectoralis major.",
    landmarks: [
      { name: "Begins", detail: "Lateral end of the dorsal venous network of the hand, over the anatomical snuffbox." },
      { name: "Course", detail: "Up the lateral forearm and arm, through the deltopectoral groove, piercing the clavipectoral fascia." },
      { name: "Drains into", detail: "Axillary vein." },
      { name: "Tributaries", detail: "Forearm superficial veins; connects to the basilic via the median cubital vein." },
    ],
    clinical: [
      "At the wrist it is the 'house surgeon's vein' for cannulation; a radiocephalic (Cimino) fistula is used for dialysis.",
      "Pacemaker leads can be passed via the cephalic vein in the deltopectoral groove.",
    ],
  },
  "basilic-vein": {
    summary: "The superficial vein of the medial (little-finger) side of the upper limb.",
    joins: "Runs along the medial forearm and arm, then pierces the deep fascia to lie beside the brachial artery.",
    landmarks: [
      { name: "Begins", detail: "Medial end of the dorsal venous network of the hand." },
      { name: "Course", detail: "Up the medial forearm, in front of the medial epicondyle, piercing the deep fascia in the middle of the arm." },
      { name: "Drains into", detail: "Joins the brachial veins to form the axillary vein at the lower border of teres major." },
      { name: "Tributaries", detail: "Median cubital vein and superficial forearm veins." },
    ],
    clinical: ["Preferred route for peripherally inserted central catheters (PICC) because of its straight course into the axillary vein."],
  },
  "median-cubital-vein": {
    summary: "A short superficial vein crossing the front of the elbow, joining the cephalic to the basilic vein.",
    feel: "The prominent vein in the crease of your elbow when a tourniquet is applied.",
    joins: "Lies on the bicipital aponeurosis, which separates it from the brachial artery and median nerve.",
    landmarks: [
      { name: "Begins", detail: "From the cephalic vein just below the elbow." },
      { name: "Course", detail: "Upwards and medially across the cubital fossa." },
      { name: "Drains into", detail: "Basilic vein." },
      { name: "Tributaries", detail: "A deep median (perforating) vein, which anchors it to the deep veins, and often the median antebrachial vein." },
    ],
    clinical: [
      "The commonest site for venepuncture: it is fixed by its perforating vein and does not roll.",
      "Accidental intra-arterial injection is possible if the brachial artery is entered deep to the aponeurosis.",
    ],
  },
  "great-saphenous-vein": {
    summary: "The longest vein in the body, the superficial vein of the medial leg and thigh.",
    feel: "Just in front of the inner ankle bone; often visible running up the inner leg.",
    joins: "Accompanied by the saphenous nerve below the knee; passes a hand's breadth behind the patella at the knee.",
    landmarks: [
      { name: "Begins", detail: "Medial end of the dorsal venous arch of the foot." },
      { name: "Course", detail: "In front of the medial malleolus, up the medial leg, behind the medial femoral condyle, and up the medial thigh." },
      { name: "Drains into", detail: "Femoral vein through the saphenous opening, about 3–4 cm below and lateral to the pubic tubercle (saphenofemoral junction)." },
      { name: "Tributaries", detail: "Superficial epigastric, superficial circumflex iliac and superficial external pudendal veins near its end; many leg and thigh tributaries and perforators." },
    ],
    clinical: [
      "Varicose veins from saphenofemoral valve incompetence: Trendelenburg and tourniquet tests.",
      "Used reversed as a graft in coronary artery bypass; venous cut-down site in front of the medial malleolus.",
      "The saphenous nerve can be injured during stripping or cut-down.",
    ],
  },
  "small-saphenous-vein": {
    summary: "The superficial vein of the back of the calf.",
    feel: "Behind the outer ankle bone and up the middle of the back of the calf.",
    joins: "Accompanied by the sural nerve; runs between the two heads of gastrocnemius.",
    landmarks: [
      { name: "Begins", detail: "Lateral end of the dorsal venous arch of the foot." },
      { name: "Course", detail: "Behind the lateral malleolus, up the midline of the back of the calf, piercing the deep fascia." },
      { name: "Drains into", detail: "Popliteal vein in the popliteal fossa (saphenopopliteal junction)." },
      { name: "Tributaries", detail: "Superficial calf veins; communicates with the great saphenous vein." },
    ],
    clinical: ["The sural nerve runs beside it and is at risk in varicose vein surgery."],
  },
  "femoral-vein": {
    summary: "The main deep vein of the thigh, continuing the popliteal vein to the inguinal ligament.",
    joins: "In the femoral triangle it lies medial to the femoral artery, with the femoral canal medial to it.",
    landmarks: [
      { name: "Begins", detail: "At the adductor hiatus as the continuation of the popliteal vein." },
      { name: "Course", detail: "Through the adductor canal behind the artery, then medial to it in the femoral triangle (middle compartment of the femoral sheath)." },
      { name: "Drains into", detail: "Becomes the external iliac vein behind the inguinal ligament." },
      { name: "Tributaries", detail: "Great saphenous vein, profunda femoris vein, and circumflex femoral veins." },
    ],
    clinical: [
      "Femoral venous access: just medial to the femoral pulse.",
      "A femoral hernia passes through the femoral canal, medial to the vein.",
    ],
  },
  "popliteal-vein": {
    summary: "The deep vein behind the knee, continuing as the femoral vein.",
    joins: "In the popliteal fossa it lies between the popliteal artery (deep) and the tibial nerve (superficial).",
    landmarks: [
      { name: "Begins", detail: "At the lower border of popliteus by union of the venae comitantes of the anterior and posterior tibial arteries." },
      { name: "Course", detail: "Up through the popliteal fossa." },
      { name: "Drains into", detail: "Becomes the femoral vein at the adductor hiatus." },
      { name: "Tributaries", detail: "Small saphenous vein, sural and genicular veins." },
    ],
    clinical: [
      "Popliteal (proximal) DVT carries a higher risk of pulmonary embolism than calf DVT.",
      "A ruptured Baker's cyst can mimic DVT.",
    ],
  },
  "portal-vein": {
    summary: "Carries nutrient-rich blood from the gut, spleen and pancreas to the liver; about three-quarters of hepatic inflow.",
    joins: "Runs in the free edge of the lesser omentum behind the bile duct and hepatic artery, in front of the epiploic foramen.",
    landmarks: [
      { name: "Begins", detail: "Behind the neck of the pancreas (about L2) by union of the superior mesenteric and splenic veins." },
      { name: "Course", detail: "Up behind the first part of the duodenum, then in the hepatoduodenal ligament to the porta hepatis; about 8 cm, valveless." },
      { name: "Drains into", detail: "Divides into right and left branches at the porta hepatis, ending in the hepatic sinusoids." },
      { name: "Tributaries", detail: "Splenic, superior mesenteric, left and right gastric, cystic, superior pancreaticoduodenal and paraumbilical veins." },
    ],
    clinical: [
      "Portal hypertension opens portosystemic shunts: oesophageal varices (left gastric to azygos), caput medusae (paraumbilical) and anorectal varices.",
      "The inferior mesenteric vein usually drains into the splenic vein.",
    ],
  },
  "splenic-vein": {
    summary: "Drains the spleen, pancreas and part of the stomach; joins the SMV to form the portal vein.",
    joins: "Runs in a groove on the back of the body of the pancreas, below the splenic artery.",
    landmarks: [
      { name: "Begins", detail: "At the hilum of the spleen by union of several veins." },
      { name: "Course", detail: "To the right behind the body of the pancreas." },
      { name: "Drains into", detail: "Joins the superior mesenteric vein behind the neck of the pancreas to form the portal vein." },
      { name: "Tributaries", detail: "Short gastric, left gastro-epiploic, pancreatic and (usually) inferior mesenteric veins." },
    ],
    clinical: ["Splenic vein thrombosis (often from pancreatitis) causes isolated gastric varices: left-sided (sinistral) portal hypertension."],
  },
  "renal-vein": {
    summary: "Paired veins draining the kidneys into the IVC; the left is longer and receives extra tributaries.",
    joins: "Lies in front of the renal artery; the left vein crosses in front of the aorta just below the SMA.",
    landmarks: [
      { name: "Begins", detail: "At the renal hilum from the union of veins within the kidney." },
      { name: "Course", detail: "Medially to the IVC; the left is about three times longer than the right." },
      { name: "Drains into", detail: "Inferior vena cava at about L1–L2." },
      { name: "Tributaries", detail: "Left only: left gonadal, left suprarenal and left inferior phrenic veins. The right usually has none." },
    ],
    clinical: [
      "A left renal tumour invading the vein can cause a sudden left varicocele.",
      "The left kidney is preferred in live donation because of its longer vein.",
      "Renal cell carcinoma can grow as a tumour thrombus into the IVC.",
    ],
  },
  "great-cardiac-vein": {
    summary: "The main vein of the front of the heart; it becomes the coronary sinus.",
    joins: "Runs with the LAD in the anterior interventricular groove, then with the circumflex in the left coronary groove.",
    landmarks: [
      { name: "Begins", detail: "Near the apex of the heart." },
      { name: "Course", detail: "Up the anterior interventricular groove, then round the left side in the coronary groove." },
      { name: "Drains into", detail: "Continues as the coronary sinus at the back of the heart." },
      { name: "Tributaries", detail: "Veins from both ventricles and the left marginal vein." },
    ],
    clinical: ["Pairs: great cardiac vein with the LAD, middle cardiac vein with the posterior interventricular artery, small cardiac vein with the right marginal."],
  },
  "coronary-sinus": {
    summary: "The wide venous channel on the back of the heart that collects most cardiac venous blood into the right atrium.",
    joins: "Lies in the posterior part of the coronary groove between the left atrium and left ventricle.",
    landmarks: [
      { name: "Begins", detail: "As the continuation of the great cardiac vein." },
      { name: "Course", detail: "To the right in the posterior coronary groove, about 2–3 cm." },
      { name: "Drains into", detail: "Right atrium between the IVC opening and the tricuspid orifice, guarded by the Thebesian valve." },
      { name: "Tributaries", detail: "Great, middle and small cardiac veins, posterior vein of the left ventricle and oblique vein of the left atrium." },
    ],
    clinical: [
      "Left ventricular leads in cardiac resynchronisation therapy are passed through the coronary sinus.",
      "A dilated coronary sinus suggests a persistent left SVC.",
      "Anterior cardiac veins and the venae cordis minimae bypass it and open directly into the chambers.",
    ],
  },
  "pulmonary-veins": {
    summary: "Usually four veins (two from each lung) carrying oxygenated blood to the left atrium.",
    joins: "Leave the lung hilum below and in front of the pulmonary arteries; they enter the back of the left atrium.",
    landmarks: [
      { name: "Begins", detail: "From capillary networks in the alveolar walls, running in the intersegmental planes." },
      { name: "Course", detail: "Through the hilum of each lung as superior and inferior pulmonary veins." },
      { name: "Drains into", detail: "Left atrium, by four openings without valves." },
      { name: "Tributaries", detail: "Intersegmental veins; the right middle lobe vein usually joins the right superior pulmonary vein." },
    ],
    clinical: [
      "Atrial fibrillation often starts from muscle sleeves in the pulmonary veins: treated by pulmonary vein isolation.",
      "Total anomalous pulmonary venous connection drains them into the right side of the heart.",
    ],
  },

  /* ================= OTHERS: gland, organs, bones ================= */
  "thyroid-gland": {
    summary: "A butterfly-shaped endocrine gland in the front of the neck, making thyroxine and calcitonin.",
    feel: "Below the Adam's apple; it rises when you swallow.",
    joins: "Wraps the trachea and larynx; the carotid sheath lies lateral, the parathyroids and recurrent laryngeal nerves behind.",
    landmarks: [
      { name: "Lobes and isthmus", detail: "Two lobes from the thyroid cartilage to the 6th tracheal ring; the isthmus lies over tracheal rings 2–4." },
      { name: "Pretracheal fascia", detail: "Encloses the gland and binds it to the larynx (ligament of Berry), so it moves with swallowing." },
      { name: "Arteries", detail: "Superior thyroid (external carotid) with the external laryngeal nerve; inferior thyroid (thyrocervical trunk) with the recurrent laryngeal nerve; occasionally thyroidea ima." },
      { name: "Veins", detail: "Superior and middle thyroid to the internal jugular; inferior thyroid to the brachiocephalic veins." },
    ],
    clinical: [
      "Recurrent laryngeal nerve injury in thyroidectomy: hoarseness; bilateral injury can cause stridor.",
      "External laryngeal nerve injury weakens cricothyroid: loss of high-pitched voice.",
      "A thyroglossal cyst moves up on swallowing and on protruding the tongue.",
    ],
  },
  spleen: {
    summary: "The largest lymphoid organ, in the left upper abdomen; filters blood and removes old red cells.",
    feel: "Not felt normally. An enlarged spleen is felt below the left costal margin, moving towards the right iliac fossa, with a notch.",
    joins: "Touches the stomach, left kidney, splenic flexure of the colon and tail of the pancreas; lies under the diaphragm.",
    landmarks: [
      { name: "Size and position", detail: "Roughly 1 × 3 × 5 inches and 7 oz, lying along ribs 9–11 on the left, its long axis along the 10th rib." },
      { name: "Ligaments", detail: "Gastrosplenic (short gastric and left gastro-epiploic vessels) and splenorenal (splenic vessels and tail of the pancreas)." },
      { name: "Notched border", detail: "The superior border is notched, helping identify an enlarged spleen." },
    ],
    clinical: [
      "The most commonly injured organ in blunt abdominal trauma; Kehr's sign is referred pain to the left shoulder.",
      "After splenectomy, vaccinate against encapsulated organisms (pneumococcus, Haemophilus, meningococcus).",
      "Accessory spleens (splenunculi) are commonest near the hilum.",
    ],
  },
  scaphoid: {
    summary: "The largest bone of the proximal carpal row, on the thumb side; the most commonly fractured carpal bone.",
    feel: "In the floor of the anatomical snuffbox, and its tubercle at the base of the thenar eminence.",
    joins: "Radius, lunate, capitate, trapezium and trapezoid.",
    landmarks: [
      { name: "Parts", detail: "Proximal pole, waist and distal pole with a tubercle for the flexor retinaculum." },
      { name: "Blood supply", detail: "Enters mainly distally from the radial artery and runs backwards (retrograde) to the proximal pole." },
    ],
    clinical: [
      "Fall on an outstretched hand with snuffbox tenderness: suspect a fracture even if the first X-ray is normal.",
      "A waist fracture can cut off the proximal pole's supply: avascular necrosis and non-union.",
    ],
  },
  lunate: {
    summary: "The moon-shaped bone in the middle of the proximal carpal row; the most commonly dislocated carpal bone.",
    joins: "Radius, scaphoid, triquetrum and capitate (and often the hamate).",
    landmarks: [
      { name: "Shape", detail: "Crescentic in side view, with a concave distal surface for the head of the capitate." },
      { name: "Position", detail: "Lies directly in front of the floor of the carpal tunnel, in line with the radius." },
    ],
    clinical: [
      "Anterior dislocation of the lunate can compress the median nerve in the carpal tunnel.",
      "Kienböck's disease: avascular necrosis of the lunate.",
    ],
  },
  triquetrum: {
    summary: "A pyramid-shaped bone on the little-finger side of the proximal carpal row.",
    joins: "Lunate, hamate and pisiform; separated from the ulna by the articular disc of the wrist.",
    landmarks: [
      { name: "Pisiform facet", detail: "An oval facet on its palmar surface for the pisiform." },
    ],
    clinical: ["A dorsal chip (avulsion) fracture of the triquetrum is the second commonest carpal fracture after the scaphoid."],
  },
  pisiform: {
    summary: "A small pea-shaped sesamoid bone in the tendon of flexor carpi ulnaris; the last carpal bone to ossify.",
    feel: "The bony pea at the base of the little-finger side of your palm, at the wrist crease.",
    joins: "Triquetrum only.",
    landmarks: [
      { name: "Attachments", detail: "Flexor carpi ulnaris, abductor digiti minimi and the flexor retinaculum." },
      { name: "Guyon's canal", detail: "The ulnar nerve and artery pass lateral to it, between it and the hook of the hamate." },
    ],
    clinical: [
      "Ulnar nerve compression in Guyon's canal (e.g. cyclists) spares the dorsal hand sensation.",
      "Ossifies last among the carpals, at about 9–12 years.",
    ],
  },
  trapezium: {
    summary: "The lateral bone of the distal carpal row, carrying the thumb's mobile saddle joint.",
    feel: "At the base of the thumb, just beyond the snuffbox.",
    joins: "Scaphoid, trapezoid and the 1st and 2nd metacarpals.",
    landmarks: [
      { name: "Saddle surface", detail: "Forms the saddle-shaped 1st carpometacarpal joint, allowing opposition." },
      { name: "Tubercle and groove", detail: "The tubercle anchors the flexor retinaculum; the groove carries the flexor carpi radialis tendon." },
    ],
    clinical: [
      "Osteoarthritis of the base of the thumb (trapeziometacarpal joint) is common in older women.",
      "Bennett's fracture: an intra-articular fracture-dislocation of the 1st metacarpal base at this joint.",
    ],
  },
  trapezoid: {
    summary: "The small wedge-shaped bone in the distal carpal row between trapezium and capitate.",
    joins: "2nd metacarpal, trapezium, capitate and scaphoid.",
    landmarks: [
      { name: "Shape", detail: "Wider on its dorsal surface than its palmar surface, like a keystone." },
    ],
    clinical: ["Well protected and rarely fractured on its own."],
  },
  capitate: {
    summary: "The largest carpal bone, in the centre of the wrist; the first to ossify.",
    joins: "Mainly the 3rd metacarpal (also the 2nd and 4th), scaphoid, lunate, trapezoid and hamate.",
    landmarks: [
      { name: "Head", detail: "Its rounded head fits into the hollow formed by the scaphoid and lunate." },
      { name: "Ossification", detail: "The first carpal bone to ossify, in the first months of life." },
    ],
    clinical: [
      "Used with the hamate in early bone-age assessment.",
      "Scaphocapitate syndrome: fracture of both the scaphoid and capitate.",
    ],
  },
  hamate: {
    summary: "The wedge-shaped bone on the little-finger side of the distal carpal row, with a hook on its palmar surface.",
    feel: "Its hook, by deep pressure in the hypothenar area just distal and lateral to the pisiform.",
    joins: "4th and 5th metacarpals, capitate, triquetrum and often the lunate.",
    landmarks: [
      { name: "Hook (hamulus)", detail: "Attachment of the flexor retinaculum; forms the lateral wall of Guyon's canal." },
    ],
    clinical: [
      "Hook of hamate fracture in golfers, batsmen and tennis players, sometimes with ulnar nerve symptoms.",
    ],
  },
  coccyx: {
    summary: "The tailbone: three to five small fused vertebrae at the lower end of the spine.",
    feel: "In the cleft between your buttocks, just above the anus.",
    joins: "The sacrum above at the sacrococcygeal joint.",
    landmarks: [
      { name: "Cornua", detail: "Coccygeal cornua articulate with the sacral cornua." },
      { name: "Attachments", detail: "Gluteus maximus behind; coccygeus, levator ani (via the anococcygeal body) and the sacrotuberous and sacrospinous ligaments." },
    ],
    clinical: [
      "Coccydynia: pain in the coccyx, often after a fall or childbirth.",
      "Sacrococcygeal teratoma is the commonest tumour in newborns.",
      "Pilonidal sinus forms in the natal cleft over it.",
    ],
  },
  uterus: {
    summary: "A hollow, thick-walled muscular pelvic organ in which the fetus develops; normally anteverted and anteflexed.",
    joins: "Bladder in front (vesico-uterine pouch), rectum behind (pouch of Douglas), broad ligaments at the sides.",
    landmarks: [
      { name: "Size and parts", detail: "About 7.5 × 5 × 2.5 cm in a nullipara; fundus, body and cervix." },
      { name: "Blood supply", detail: "Uterine artery (internal iliac), crossing above the ureter about 2 cm lateral to the cervix ('water under the bridge')." },
      { name: "Supports", detail: "Cardinal (Mackenrodt's), uterosacral and pubocervical ligaments, and the pelvic floor; the round ligament keeps it anteverted." },
      { name: "Lymphatics", detail: "Fundus to para-aortic nodes; some along the round ligament to the superficial inguinal nodes." },
    ],
    clinical: [
      "The ureter is at risk when the uterine artery is clamped in hysterectomy.",
      "Weak supports lead to uterine prolapse.",
      "Failed fusion of the Müllerian ducts causes bicornuate, septate and didelphys uteri.",
    ],
  },
  "cervix-of-uterus": {
    summary: "The lower, narrow, cylindrical part of the uterus that projects into the vagina.",
    joins: "Bladder in front of the supravaginal part, vaginal fornices around the vaginal part, ureter about 2 cm lateral.",
    landmarks: [
      { name: "Parts", detail: "Supravaginal and vaginal parts, with an internal os, endocervical canal and external os." },
      { name: "External os", detail: "Round in a nullipara, a transverse slit after vaginal delivery." },
      { name: "Transformation zone", detail: "Where columnar epithelium meets squamous (the squamocolumnar junction)." },
      { name: "Supports", detail: "The cardinal ligaments attach to it; they are the main support of the uterus." },
    ],
    clinical: [
      "Cervical cancer usually starts in the transformation zone, the area sampled by the Pap smear.",
      "Nabothian cysts are blocked cervical glands.",
      "Cervical incompetence is treated by cerclage.",
    ],
  },
  ovary: {
    summary: "The paired female gonad, producing ova, oestrogen and progesterone.",
    joins: "Lies in the ovarian fossa on the lateral pelvic wall, attached to the back of the broad ligament; the obturator nerve lies lateral to it.",
    landmarks: [
      { name: "Ovarian fossa", detail: "Bounded by the external iliac vessels above and the ureter and internal iliac vessels behind." },
      { name: "Ligaments", detail: "Suspensory (infundibulopelvic) ligament carries the ovarian vessels; the ovarian ligament ties it to the uterus; mesovarium to the broad ligament." },
      { name: "Veins and lymph", detail: "Right ovarian vein to the IVC, left to the left renal vein; lymph to the para-aortic nodes." },
      { name: "Surface", detail: "Not covered by peritoneum but by a cuboidal surface epithelium." },
    ],
    clinical: [
      "Ovarian disease can refer pain to the medial thigh through the obturator nerve.",
      "Ovarian torsion is a gynaecological emergency.",
      "Ovarian lymph follows the ovarian vessels to the para-aortic nodes, not the inguinal nodes.",
    ],
  },
  "uterine-tube": {
    summary: "The Fallopian tube, about 10 cm long, carrying the ovum from the ovary to the uterus; the usual site of fertilisation.",
    joins: "Runs in the upper free edge of the broad ligament (mesosalpinx), its fimbriae opening near the ovary.",
    landmarks: [
      { name: "Parts", detail: "Infundibulum with fimbriae, ampulla (longest and widest), isthmus (narrowest) and intramural part." },
      { name: "Blood supply", detail: "Uterine and ovarian arteries." },
      { name: "Peritoneal opening", detail: "Links the peritoneal cavity with the exterior in females." },
    ],
    clinical: [
      "Ectopic pregnancy is commonest in the ampulla; isthmic ectopics rupture earlier.",
      "Salpingitis (chlamydia, gonorrhoea, TB) causes tubal blockage and infertility.",
      "Tubal ligation is usually done on the isthmus.",
    ],
  },
  breast: {
    summary: "A modified apocrine sweat gland in the superficial fascia of the chest; in women it secretes milk.",
    feel: "The nipple lies at about the 4th intercostal space in men and young nulliparous women.",
    joins: "Lies on the pectoral fascia over pectoralis major, serratus anterior and external oblique, separated by the retromammary space.",
    landmarks: [
      { name: "Extent", detail: "Ribs 2–6, from the sternal edge to the midaxillary line; the axillary tail (of Spence) passes into the axilla through the deep fascia." },
      { name: "Structure", detail: "15–20 lobes, each with a lactiferous duct opening on the nipple; suspensory ligaments of Cooper." },
      { name: "Lymphatics", detail: "About 75% to the axillary nodes (mainly the anterior/pectoral group); much of the rest to the internal mammary nodes." },
      { name: "Blood supply", detail: "Internal thoracic perforators, lateral thoracic, thoraco-acromial and intercostal arteries." },
    ],
    clinical: [
      "Upper outer quadrant is the commonest site of breast cancer.",
      "Peau d'orange from lymphatic obstruction; skin dimpling from Cooper's ligament involvement.",
    ],
  },
  "female-pelvis": {
    summary: "The female bony pelvis, shaped for childbirth: wider, shallower and lighter than the male pelvis.",
    feel: "The iliac crests at your waist, the ASIS in front and the ischial tuberosities you sit on.",
    joins: "Two hip bones, sacrum and coccyx, meeting at the pubic symphysis and sacroiliac joints; L5 above and the femora at the hips.",
    landmarks: [
      { name: "Sex differences", detail: "Wider subpubic angle (about 90° vs 60° in males), oval inlet, wide greater sciatic notch, shorter wider sacrum, less prominent ischial spines, everted ischial tuberosities." },
      { name: "Inlet", detail: "Obstetric conjugate about 11 cm, the shortest AP diameter; transverse about 13 cm." },
      { name: "Midcavity", detail: "Interspinous diameter about 10 cm, the narrowest diameter of the pelvis." },
      { name: "Caldwell–Moloy types", detail: "Gynaecoid (commonest in women), android, anthropoid and platypelloid." },
    ],
    clinical: [
      "Ischial spines mark the station of the fetal head (0) and guide a pudendal nerve block.",
      "Android (male-type) pelvis predisposes to deep transverse arrest and occipito-posterior positions.",
      "Diagonal conjugate is measured clinically; subtract about 1.5–2 cm to estimate the obstetric conjugate.",
    ],
  },
};
