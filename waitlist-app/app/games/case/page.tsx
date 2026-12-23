import type { Metadata } from "next";
import CaseGame from "../../components/games/CaseGame";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games/case",
  title: "Daily Case: diagnose a patient from clues · MedMaxx Games",
  description:
    "Diagnose a patient from the clues, then answer the follow-up an examiner would ask.",
});

export default function Page() {
  return <CaseGame />;
}
