import Link from "next/link";
import { analysis } from "../../../lib/analysis";
import { askedIn } from "../../../lib/analysis-pages";

const MURMURS = [
  ["Aortic stenosis", "Ejection systolic, crescendo-decrescendo", "Right 2nd intercostal space", "To the carotids"],
  ["Aortic regurgitation", "Early diastolic, decrescendo", "Left sternal edge, sitting forward in expiration", "Down the left sternal edge"],
  ["Mitral stenosis", "Mid-diastolic rumble after an opening snap", "Apex, with the bell, patient on the left side", "Does not radiate"],
  ["Mitral regurgitation", "Pansystolic", "Apex", "To the axilla"],
  ["Ventricular septal defect", "Pansystolic", "Left lower sternal edge", "Across the praecordium"],
  ["Atrial septal defect", "Ejection systolic, with a wide fixed split S2", "Left 2nd intercostal space", "Does not usually radiate"],
  ["Patent ductus arteriosus", "Continuous machinery murmur", "Below the left clavicle", "To the back"],
  ["Hypertrophic cardiomyopathy", "Ejection systolic", "Left sternal edge", "Not to the carotids"],
] as const;

export default function HeartMurmurs() {
  const neet = analysis.exams.NEET_PG.topics.find((t) => t.topic === "Heart Failure, Valvular & Other Cardiology");

  return (
    <>
      <p className="lede">
        For most murmur questions you need four facts: when in the cycle the murmur happens, where it is
        loudest, where it spreads, and how manoeuvres change it. The table covers the eight that come up
        most.
      </p>
      {neet && (
        <p>
          Cardiology is a steady source of marks. Questions on heart failure and valve disease appeared in{" "}
          {askedIn(neet)} of {analysis.exams.NEET_PG.papers.length} NEET PG papers in our count ({neet.questions}{" "}
          questions), though that topic covers more than murmurs.
        </p>
      )}

      <section>
        <h2>The eight murmurs at a glance</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lesion</th>
                <th>Timing and character</th>
                <th>Loudest at</th>
                <th>Radiates</th>
              </tr>
            </thead>
            <tbody>
              {MURMURS.map(([name, timing, where, spread]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{timing}</td>
                  <td>{where}</td>
                  <td>{spread}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>How manoeuvres change murmurs</h2>
        <ul>
          <li>
            <strong>Inspiration</strong> makes right-sided murmurs louder (Carvallo&apos;s sign). Expiration
            favours left-sided ones.
          </li>
          <li>
            <strong>Handgrip</strong> raises afterload: mitral regurgitation, aortic regurgitation and VSD get
            louder, while aortic stenosis and HOCM get softer.
          </li>
          <li>
            <strong>Valsalva and standing</strong> reduce venous return. Most murmurs get softer, but HOCM gets
            louder and the click of mitral valve prolapse comes earlier.
          </li>
          <li>
            <strong>Squatting</strong> raises venous return and afterload, so HOCM gets softer.
          </li>
        </ul>
      </section>

      <section>
        <h2>Two quick ways to tell them apart</h2>
        <ul>
          <li>
            Ejection systolic murmur at the base: aortic stenosis spreads to the carotids, HOCM does not and
            gets louder with Valsalva.
          </li>
          <li>
            Pansystolic murmur: mitral regurgitation is loudest at the apex and goes to the axilla, a VSD is
            loudest at the left lower sternal edge.
          </li>
        </ul>
      </section>

      <section>
        <h2>Hear them</h2>
        <p>
          Reading about a murmur is not the same as hearing it. The free{" "}
          <Link href="/simulators/murmurs">heart sounds and murmurs simulator</Link> plays real recordings as
          you move the stethoscope over a 3D chest, shows the pressure tracings for each lesion and lets you
          try breathing, handgrip and Valsalva. For breath sounds, try the{" "}
          <Link href="/simulators/lungs">lung sounds simulator</Link>.
        </p>
      </section>
    </>
  );
}
