import { Bricolage_Grotesque } from "next/font/google";
import "./games.css";
import BlobCrew from "../components/games/BlobCrew";

// Chunky, slightly quirky display face for the games hub headings.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--g-display",
  display: "swap",
});

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={display.variable}>
      {children}
      <BlobCrew />
    </div>
  );
}
