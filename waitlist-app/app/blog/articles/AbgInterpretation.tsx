import Link from "next/link";
import { analysis } from "../../../lib/analysis";
import { askedIn } from "../../../lib/analysis-pages";

const findTopic = (key: "NEET_PG" | "INI_CET", name: string) =>
  analysis.exams[key].topics.find((t) => t.topic === name);

export default function AbgInterpretation() {
  const neet = findTopic("NEET_PG", "Acid-Base Disorders & ABG Interpretation");
  const ini = findTopic("INI_CET", "Acid-Base Disorders & ABG Interpretation");

  return (
    <>
      <p className="lede">
        You can read almost any arterial blood gas in five steps: check the pH, find the primary disorder,
        check the compensation, work out the anion gap, and, if the gap is high, check the delta ratio.
      </p>
      {neet && ini && (
        <p>
          It is worth the effort. In our count of past papers, acid-base and ABG questions appeared in{" "}
          {askedIn(neet)} of {analysis.exams.NEET_PG.papers.length} NEET PG papers ({neet.questions} questions)
          and {askedIn(ini)} of {analysis.exams.INI_CET.papers.length} INI-CET sessions ({ini.questions}{" "}
          questions).
        </p>
      )}

      <section>
        <h2>The normal values to know</h2>
        <ul>
          <li>pH 7.35 to 7.45</li>
          <li>pCO2 35 to 45 mmHg</li>
          <li>HCO3 22 to 26 mmol/L</li>
          <li>Anion gap about 8 to 12 mmol/L, using Na − (Cl + HCO3)</li>
        </ul>
      </section>

      <section>
        <h2>The 5 steps</h2>
        <ol>
          <li>
            <strong>pH:</strong> below 7.35 is acidaemia and above 7.45 is alkalaemia.
          </li>
          <li>
            <strong>Primary disorder:</strong> if pCO2 moves in the opposite direction to pH, the problem is
            respiratory. If HCO3 moves in the same direction as pH, it is metabolic.
          </li>
          <li>
            <strong>Compensation:</strong> check whether the other value has moved as much as expected. For
            metabolic acidosis use Winter&apos;s formula: expected pCO2 = 1.5 × HCO3 + 8 (± 2). For metabolic
            alkalosis, expected pCO2 is about 0.7 × HCO3 + 20. In respiratory acidosis HCO3 rises about 1 per
            10 mmHg of pCO2 when acute and about 3.5 when chronic. In respiratory alkalosis it falls about 2
            per 10 when acute and about 5 when chronic. A value outside the expected range means a second
            disorder.
          </li>
          <li>
            <strong>Anion gap:</strong> Na − (Cl + HCO3). A high gap points to added acid such as ketones,
            lactate, toxins or uraemia. In a patient with low albumin the normal gap is lower, so a
            &quot;normal&quot; gap can hide a high one.
          </li>
          <li>
            <strong>Delta ratio:</strong> in a high gap acidosis, (gap − 12) ÷ (24 − HCO3). Below 1 suggests a
            normal gap acidosis as well. Between 1 and 2 fits a pure high gap acidosis. Above 2 suggests a
            metabolic alkalosis as well.
          </li>
        </ol>
      </section>

      <section>
        <h2>Worked example 1: one disorder</h2>
        <p>
          pH 7.29, pCO2 26, HCO3 12, Na 140, Cl 104. The pH is low and HCO3 is low, so this is a metabolic
          acidosis. Winter&apos;s formula gives 1.5 × 12 + 8 = 26, range 24 to 28, and the pCO2 of 26 fits, so
          the compensation is appropriate. The anion gap is 140 − (104 + 12) = 24, which is high. The delta
          ratio is (24 − 12) ÷ (24 − 12) = 1, a pure high anion gap metabolic acidosis, as in diabetic
          ketoacidosis.
        </p>
      </section>

      <section>
        <h2>Worked example 2: a normal pH that hides two disorders</h2>
        <p>
          pH 7.39, pCO2 38, HCO3 22, Na 140, Cl 90. Everything looks close to normal. But the anion gap is 140
          − (90 + 22) = 28, which is high, so there is a high gap acidosis. The delta ratio is (28 − 12) ÷ (24 −
          22) = 8, far above 2, so a metabolic alkalosis is hiding it too. A diabetic who has been vomiting is
          the classic picture. This is why you always calculate the gap, even when the pH is normal.
        </p>
      </section>

      <section>
        <h2>Traps examiners like</h2>
        <ul>
          <li>A normal pH does not mean a normal gas. Always run all five steps.</li>
          <li>The body does not overcompensate. If the pH has crossed to the other side, there are two disorders.</li>
          <li>Leave potassium out of the anion gap unless the question says to include it.</li>
        </ul>
      </section>

      <section>
        <h2>Practise it</h2>
        <p>
          The free <Link href="/simulators/abg">ABG lab</Link> lets you set pCO2, HCO3 and the electrolytes,
          watch the result move on an acid-base map, and work through 12 cases step by step.
        </p>
      </section>
    </>
  );
}
