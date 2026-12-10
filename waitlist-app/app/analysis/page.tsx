import type { Metadata } from "next";
import AnalysisView from "../components/AnalysisView";

export const metadata: Metadata = {
  title: "Past year exam analysis · MedMaxx",
  description:
    "Which subjects and topics NEET PG and INI-CET ask the most, how they move year to year, and the questions that keep coming back.",
};

export default function AnalysisPage() {
  return (
    <main className="analysis">
      <AnalysisView />
    </main>
  );
}
