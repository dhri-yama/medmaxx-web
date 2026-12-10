import type { Metadata } from "next";
import CaseGame from "../../components/games/CaseGame";

export const metadata: Metadata = {
  title: "Daily Case · MedMaxx Games",
  description: "Diagnose a patient from the clues, then answer the follow-up an examiner would ask.",
};

export default function Page() {
  return <CaseGame />;
}
