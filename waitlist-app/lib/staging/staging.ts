// Cancer staging: build the stage from the findings. Breast by AJCC 8th edition (anatomic stage
// groups, clinical nodes) and cervix by FIGO 2018. Each result says which rule decided it.
// DRAFT clinical content, pending review by an oncologist before launch.

export type Option = { value: string; label: string; hint?: string };
export type Field =
  | { id: string; kind: "choice"; label: string; options: Option[] }
  | { id: string; kind: "number"; label: string; unit: string; min: number; max: number; step: number; hint?: string; showIf?: (v: Values) => boolean };
export type Values = Record<string, string>;

export type Part = { code: string; label: string; why: string };
export type Result = { stage: string; parts: Part[]; rule: string; treatment: string[]; pearls: string[] };

export type Cancer = {
  id: "breast" | "cervix";
  name: string;
  system: string;
  fields: Field[];
  initial: Values;
  stage: (v: Values) => Result;
  stages: string[];
  random: () => Values;
};

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const num = (v: Values, id: string) => Number(v[id] ?? 0);

/* ================================================================ breast */

function breastT(v: Values): Part {
  const size = num(v, "size");
  if (v.tumour === "none") return { code: "T0", label: "No primary tumour", why: "No tumour found in the breast." };
  if (v.tumour === "insitu") return { code: "Tis", label: "Carcinoma in situ", why: "DCIS: no invasion through the basement membrane." };
  if (v.extent === "inflammatory") return { code: "T4d", label: "Inflammatory carcinoma", why: "Diffuse erythema and oedema (peau d'orange) over a third or more of the breast: a clinical diagnosis." };
  if (v.extent === "both") return { code: "T4c", label: "Chest wall and skin", why: "Both T4a and T4b." };
  if (v.extent === "chest") return { code: "T4a", label: "Chest wall", why: "Fixed to the ribs, intercostal muscles or serratus anterior; the pectoral muscle alone does not count." };
  if (v.extent === "skin") return { code: "T4b", label: "Skin", why: "Ulceration, satellite skin nodules or peau d'orange short of inflammatory carcinoma." };
  if (size > 5) return { code: "T3", label: "Over 5 cm", why: `${size} cm is more than 5 cm.` };
  if (size > 2) return { code: "T2", label: "Over 2 cm up to 5 cm", why: `${size} cm is more than 2 and at most 5 cm.` };
  const sub = size <= 0.1 ? "T1mi" : size <= 0.5 ? "T1a" : size <= 1 ? "T1b" : "T1c";
  return { code: sub, label: "2 cm or less", why: `${size} cm is 2 cm or less (${sub}: ${sub === "T1mi" ? "1 mm or less" : sub === "T1a" ? "over 1 mm to 5 mm" : sub === "T1b" ? "over 5 mm to 10 mm" : "over 10 mm to 20 mm"}).` };
}

const BREAST_N: Record<string, Part> = {
  N0: { code: "N0", label: "No regional nodes", why: "No palpable or imaged regional lymph nodes." },
  N1: { code: "N1", label: "Movable axillary nodes", why: "Ipsilateral level I or II axillary nodes, movable." },
  N2a: { code: "N2a", label: "Fixed or matted axillary nodes", why: "Ipsilateral level I or II nodes fixed to one another (matted) or to other structures." },
  N2b: { code: "N2b", label: "Internal mammary nodes only", why: "Ipsilateral internal mammary nodes without axillary nodes." },
  N3a: { code: "N3a", label: "Infraclavicular nodes", why: "Ipsilateral infraclavicular (level III axillary) nodes." },
  N3b: { code: "N3b", label: "Internal mammary and axillary", why: "Ipsilateral internal mammary nodes with level I or II axillary nodes." },
  N3c: { code: "N3c", label: "Supraclavicular nodes", why: "Ipsilateral supraclavicular nodes." },
};

function breastStage(v: Values): Result {
  const t = breastT(v);
  const n = BREAST_N[v.nodes] ?? BREAST_N.N0;
  const m: Part = v.mets === "yes" ? { code: "M1", label: "Distant metastasis", why: "Spread beyond the regional nodes: bone, lung, liver, brain or distant nodes." } : { code: "M0", label: "No distant metastasis", why: "No clinical or imaging evidence of distant spread." };
  const T = t.code.startsWith("T1") ? "T1" : t.code.startsWith("T4") ? "T4" : t.code;
  const N = n.code.slice(0, 2);
  let stage: string;
  let rule: string;
  if (m.code === "M1") [stage, rule] = ["IV", "Any T, any N, M1"];
  else if (N === "N3") [stage, rule] = ["IIIC", "Any T, N3, M0"];
  else if (T === "T4") [stage, rule] = ["IIIB", "T4, N0–N2, M0"];
  else if (N === "N2" || (T === "T3" && N === "N1")) [stage, rule] = ["IIIA", "T0–T3 N2, or T3 N1 (M0)"];
  else if (T === "Tis") [stage, rule] = N === "N0" ? ["0", "Tis N0 M0"] : ["IIA", "Tis with nodes is staged by the nodes"];
  else if ((T === "T2" && N === "N1") || (T === "T3" && N === "N0")) [stage, rule] = ["IIB", "T2 N1, or T3 N0 (M0)"];
  else if (((T === "T0" || T === "T1") && N === "N1") || (T === "T2" && N === "N0")) [stage, rule] = ["IIA", "T0–T1 N1, or T2 N0 (M0)"];
  else if (T === "T1" && N === "N0") [stage, rule] = ["IA", "T1 N0 M0"];
  else [stage, rule] = ["Not staged", "T0 N0 M0: no cancer found"];

  const treatment =
    stage === "0"
      ? ["Breast-conserving surgery with radiotherapy, or mastectomy for extensive DCIS.", "Axillary staging is not needed for pure DCIS treated by lumpectomy.", "Tamoxifen if hormone receptor positive."]
      : stage === "IA" || stage === "IIA" || stage === "IIB"
        ? [
            "Early breast cancer: breast-conserving surgery with whole-breast radiotherapy, or mastectomy.",
            "Axilla: sentinel node biopsy if clinically N0; axillary dissection if nodes are proven positive.",
            "Adjuvant therapy by receptor status: endocrine therapy (tamoxifen, or an aromatase inhibitor after menopause) for ER-positive; trastuzumab for HER2-positive; chemotherapy for triple negative or high risk.",
          ]
        : stage === "IIIA" || stage === "IIIB" || stage === "IIIC"
          ? [
              "Locally advanced breast cancer: neoadjuvant chemotherapy first (with trastuzumab if HER2-positive).",
              "Then modified radical mastectomy (or breast conservation if it shrinks well) with axillary dissection.",
              "Post-mastectomy radiotherapy, then endocrine or targeted therapy by receptor status.",
              ...(t.code === "T4d" ? ["Inflammatory carcinoma: always chemotherapy first, then modified radical mastectomy; never breast conservation."] : []),
            ]
          : stage === "IV"
            ? ["Metastatic: systemic therapy by receptor status (endocrine, HER2-targeted, chemotherapy) with the aim of control, not cure.", "Bisphosphonates or denosumab for bone metastases; local surgery or radiotherapy for symptoms."]
            : ["No cancer to stage."];

  const pearls = [
    "Size is the largest invasive focus, measured to the nearest mm; satellite nodules are not added together.",
    "Skin dimpling, nipple retraction and invasion of the dermis alone do not make it T4b.",
    "AJCC 8th edition adds grade, ER, PR, HER2 and Oncotype score to make a prognostic stage; exams mostly ask the anatomic stage shown here.",
  ];
  return { stage, parts: [t, n, m], rule, treatment, pearls };
}

const BREAST: Cancer = {
  id: "breast",
  name: "Breast",
  system: "AJCC 8th edition, anatomic stage",
  fields: [
    {
      id: "tumour",
      kind: "choice",
      label: "Primary tumour",
      options: [
        { value: "invasive", label: "Invasive tumour" },
        { value: "insitu", label: "Carcinoma in situ (DCIS)" },
        { value: "none", label: "No tumour found (T0)", hint: "For example, axillary nodes with an occult primary." },
      ],
    },
    { id: "size", kind: "number", label: "Largest invasive size", unit: "cm", min: 0.1, max: 10, step: 0.1, showIf: (v) => v.tumour === "invasive" },
    {
      id: "extent",
      kind: "choice",
      label: "Direct extension",
      options: [
        { value: "none", label: "Confined to the breast" },
        { value: "chest", label: "Fixed to the chest wall" },
        { value: "skin", label: "Skin ulcer, satellite nodules or peau d'orange" },
        { value: "both", label: "Both chest wall and skin" },
        { value: "inflammatory", label: "Inflammatory carcinoma" },
      ],
    },
    {
      id: "nodes",
      kind: "choice",
      label: "Regional lymph nodes",
      options: Object.values(BREAST_N).map((n) => ({ value: n.code, label: `${n.code}: ${n.label}` })),
    },
    {
      id: "mets",
      kind: "choice",
      label: "Distant metastasis",
      options: [
        { value: "no", label: "None (M0)" },
        { value: "yes", label: "Present (M1)" },
      ],
    },
  ],
  initial: { tumour: "invasive", size: "3", extent: "none", nodes: "N1", mets: "no" },
  stage: breastStage,
  stages: ["0", "IA", "IIA", "IIB", "IIIA", "IIIB", "IIIC", "IV"],
  random: () => {
    const tumour = pick(["invasive", "invasive", "invasive", "invasive", "insitu"]);
    return {
      tumour,
      size: String(pick([0.8, 1.5, 1.9, 2.4, 3.5, 4.8, 5.5, 7])),
      extent: tumour === "invasive" ? pick(["none", "none", "none", "none", "chest", "skin", "inflammatory"]) : "none",
      nodes: tumour === "insitu" ? "N0" : pick(["N0", "N0", "N1", "N1", "N2a", "N2b", "N3a", "N3c"]),
      mets: Math.random() < 0.12 ? "yes" : "no",
    };
  },
};

/* ================================================================ cervix */

function cervixStage(v: Values): Result {
  const parts: Part[] = [];
  const depth = num(v, "depth");
  const size = num(v, "size");
  let stage = "";
  let rule = "";
  const nodesPelvic = v.nodes === "pelvic";
  const nodesAortic = v.nodes === "para-aortic";

  if (v.distant === "yes") {
    [stage, rule] = ["IVB", "Spread to distant organs (including inguinal nodes, lung, liver, bone)"];
  } else if (v.organs === "yes") {
    [stage, rule] = ["IVA", "Biopsy-proven invasion of the bladder or rectal mucosa (bullous oedema alone does not count)"];
  } else if (v.wall === "yes" || v.kidney === "yes") {
    [stage, rule] = ["IIIB", "Extension to the pelvic side wall, or hydronephrosis or a non-functioning kidney"];
  } else if (v.vagina === "lower") {
    [stage, rule] = ["IIIA", "Involves the lower third of the vagina, not the side wall"];
  } else if (nodesAortic) {
    [stage, rule] = ["IIIC2", "Para-aortic lymph node metastasis, whatever the size of the tumour"];
  } else if (nodesPelvic) {
    [stage, rule] = ["IIIC1", "Pelvic lymph node metastasis, whatever the size of the tumour"];
  } else if (v.parametrium === "yes") {
    [stage, rule] = ["IIB", "Parametrial involvement, not up to the pelvic wall"];
  } else if (v.vagina === "upper") {
    [stage, rule] = size > 4 ? ["IIA2", "Upper two thirds of the vagina, no parametrium, tumour over 4 cm"] : ["IIA1", "Upper two thirds of the vagina, no parametrium, tumour 4 cm or less"];
  } else if (v.visible === "micro") {
    [stage, rule] =
      depth < 3 ? ["IA1", "Microscopic, stromal invasion less than 3 mm deep"] : depth < 5 ? ["IA2", "Microscopic, stromal invasion 3 mm to less than 5 mm deep"] : ["IB1", "Invasion 5 mm or deeper makes it IB even if microscopic"];
  } else {
    [stage, rule] = size <= 2 ? ["IB1", "Confined to the cervix, invasion 5 mm or more, 2 cm or less"] : size <= 4 ? ["IB2", "Confined to the cervix, over 2 cm up to 4 cm"] : ["IB3", "Confined to the cervix, over 4 cm"];
  }

  parts.push(
    v.visible === "micro"
      ? { code: `${depth} mm`, label: "Depth of stromal invasion", why: "Measured from the base of the epithelium. Width (horizontal spread) no longer matters in FIGO 2018." }
      : { code: `${size} cm`, label: "Largest tumour size", why: "Clinical, imaging (MRI) and pathology findings may all be used in FIGO 2018." },
  );
  parts.push({
    code: v.vagina === "lower" ? "Lower ⅓" : v.vagina === "upper" ? "Upper ⅔" : "None",
    label: "Vagina",
    why: "Upper two thirds is stage II; the lower third is stage III.",
  });
  parts.push({
    code: v.wall === "yes" ? "To side wall" : v.parametrium === "yes" ? "Involved" : "Free",
    label: "Parametrium",
    why: "Parametrium short of the wall is IIB; reaching the pelvic wall (no free space on rectal examination) is IIIB.",
  });
  parts.push({
    code: nodesAortic ? "Para-aortic" : nodesPelvic ? "Pelvic" : "None",
    label: "Lymph nodes",
    why: "New in FIGO 2018: any node involvement is IIIC (C1 pelvic, C2 para-aortic), with r for imaging or p for pathology.",
  });

  const s = stage;
  const treatment =
    s === "IA1"
      ? ["Cone biopsy with clear margins if fertility is wanted; otherwise simple (extrafascial) hysterectomy.", "Add pelvic lymph node assessment if there is lymphovascular space invasion."]
      : s === "IA2"
        ? ["Modified radical hysterectomy with pelvic lymphadenectomy; radical trachelectomy to keep fertility.", "Or primary radiotherapy if unfit for surgery."]
        : s === "IB1" || s === "IB2" || s === "IIA1"
          ? ["Radical hysterectomy (Wertheim's) with pelvic lymphadenectomy; ovaries may be kept in young women.", "Or concurrent chemoradiation with equal cure rates; avoid combining surgery and radiation where possible."]
          : s === "IVB"
            ? ["Palliative: platinum-based chemotherapy with bevacizumab or immunotherapy; radiotherapy for bleeding or pain."]
            : [
                "Concurrent chemoradiation: external beam pelvic radiotherapy with weekly cisplatin, then intracavitary brachytherapy.",
                ...(s === "IIIC2" ? ["Extend the radiation field to the para-aortic nodes."] : []),
                ...(s === "IIIB" ? ["Hydronephrosis: relieve the obstruction (stent or nephrostomy) if renal function is poor."] : []),
              ];
  const pearls = [
    "FIGO 2018 allows imaging and pathology to assign the stage; earlier versions were clinical only.",
    "Hydronephrosis from the tumour is IIIB even if the parametrium feels free.",
    "Commonest cause of death: uraemia from bilateral ureteric obstruction.",
    "Human papillomavirus types 16 and 18; screening by VIA (visual inspection with acetic acid) in India's programme, Pap smear or HPV testing.",
  ];
  return { stage, parts, rule, treatment, pearls };
}

const CERVIX: Cancer = {
  id: "cervix",
  name: "Cervix",
  system: "FIGO 2018",
  fields: [
    {
      id: "visible",
      kind: "choice",
      label: "The lesion",
      options: [
        { value: "micro", label: "Microscopic only (found on biopsy or cone)" },
        { value: "visible", label: "Visible tumour" },
      ],
    },
    { id: "depth", kind: "number", label: "Depth of stromal invasion", unit: "mm", min: 0.5, max: 10, step: 0.5, showIf: (v) => v.visible === "micro" },
    { id: "size", kind: "number", label: "Largest tumour size", unit: "cm", min: 0.5, max: 8, step: 0.5, showIf: (v) => v.visible !== "micro" },
    {
      id: "vagina",
      kind: "choice",
      label: "Vagina",
      options: [
        { value: "none", label: "Not involved" },
        { value: "upper", label: "Upper two thirds" },
        { value: "lower", label: "Lower third" },
      ],
    },
    {
      id: "parametrium",
      kind: "choice",
      label: "Parametrium",
      options: [
        { value: "no", label: "Free" },
        { value: "yes", label: "Involved, not to the pelvic wall" },
      ],
    },
    {
      id: "wall",
      kind: "choice",
      label: "Pelvic side wall",
      options: [
        { value: "no", label: "Free" },
        { value: "yes", label: "Reached (frozen pelvis)" },
      ],
    },
    {
      id: "kidney",
      kind: "choice",
      label: "Kidneys",
      options: [
        { value: "no", label: "Normal" },
        { value: "yes", label: "Hydronephrosis or non-functioning kidney" },
      ],
    },
    {
      id: "nodes",
      kind: "choice",
      label: "Lymph nodes",
      options: [
        { value: "none", label: "None" },
        { value: "pelvic", label: "Pelvic nodes" },
        { value: "para-aortic", label: "Para-aortic nodes" },
      ],
    },
    {
      id: "organs",
      kind: "choice",
      label: "Bladder or rectal mucosa",
      options: [
        { value: "no", label: "Not involved" },
        { value: "yes", label: "Invaded (biopsy proven)" },
      ],
    },
    {
      id: "distant",
      kind: "choice",
      label: "Distant spread",
      options: [
        { value: "no", label: "None" },
        { value: "yes", label: "Present" },
      ],
    },
  ],
  initial: { visible: "visible", depth: "4", size: "3", vagina: "none", parametrium: "no", wall: "no", kidney: "no", nodes: "none", organs: "no", distant: "no" },
  stage: cervixStage,
  stages: ["IA1", "IA2", "IB1", "IB2", "IB3", "IIA1", "IIA2", "IIB", "IIIA", "IIIB", "IIIC1", "IIIC2", "IVA", "IVB"],
  random: () => {
    const visible = Math.random() < 0.2 ? "micro" : "visible";
    const r = Math.random();
    return {
      visible,
      depth: String(pick([1, 2, 2.5, 3.5, 4.5])),
      size: String(pick([1.5, 2, 3, 3.5, 4.5, 6])),
      vagina: visible === "micro" ? "none" : pick(["none", "none", "upper", "upper", "lower"]),
      parametrium: visible === "micro" ? "no" : pick(["no", "no", "yes"]),
      wall: r < 0.1 ? "yes" : "no",
      kidney: r > 0.92 ? "yes" : "no",
      nodes: pick(["none", "none", "none", "pelvic", "para-aortic"]),
      organs: Math.random() < 0.07 ? "yes" : "no",
      distant: Math.random() < 0.06 ? "yes" : "no",
    };
  },
};

export const CANCERS: Cancer[] = [BREAST, CERVIX];
export const cancerById = (id: string) => CANCERS.find((c) => c.id === id) ?? BREAST;
