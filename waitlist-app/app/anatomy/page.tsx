import type { Metadata } from "next";
import "./anatomy.css";
import AnatomyView from "../components/anatomy/AnatomyView";

export const metadata: Metadata = {
  title: "Anatomy · MedMaxx",
  description: "Turn a 3D skull, tap any bone, and read its landmarks, foramina and clinical points for NEET PG and INI-CET.",
};

export default function AnatomyPage() {
  return (
    <main className="ax-page">
      <AnatomyView />
    </main>
  );
}
