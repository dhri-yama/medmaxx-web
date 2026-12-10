import "./games.css";
import BlobCrew from "../components/games/BlobCrew";

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <BlobCrew />
    </>
  );
}
