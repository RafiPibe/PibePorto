import { useEffect } from "react";
import type { CSSProperties } from "react";
import { Footer, TopNav } from "../components/ui";
import { photo } from "../lib";
import "./photos.css";

const L = 1.5, T = 0.667, D = "DSC0", P = "PBE00";
// photo id and aspect ratio; frames of the same person share a row
const ROWS: [string, number][][] = [
  [[D + "9689", T], [D + "9690", T], [D + "9691", L]],
  [[P + "139", L], [P + "138", T], [P + "136", L]],
  [[P + "137", L], [P + "142", T], [P + "143", T]],
  [[P + "297", T], [P + "298", T], [P + "299", T], [P + "300", T]],
  [[P + "313", L], [P + "302", T], [P + "308", T]],
  [[P + "309", T], [P + "304", L], [P + "316", L]],
  [[D + "9710", L], [D + "9713", L]],
  [[P + "120", 0.75], [P + "123", L], [P + "127", L]],
  [[D + "9715", T], [D + "9718", L], [P + "110", T]],
  [[D + "9708", T], [D + "97082", T], [P + "116", T], [P + "220", T]],
  [[P + "154", T], [P + "219", T]],
];

export default function PhotosPage() {
  useEffect(() => { document.title = "Portraits in Brisbane by Faraihan Rafi Adityawarman"; }, []);
  return (
    <div className="pg-photos">
      <TopNav />
      <header className="wrap">
        <h1>Looking fine but nobody to take pictures?</h1>
        <p>Just ask me out and let’s see where we can go from there! It’s all about the vibes!</p>
      </header>
      <main className="wrap" data-group>
        {ROWS.map((row) => (
          <div className="row" key={row[0][0]} style={row.length === 2 && row[0][1] === T ? { maxWidth: "50%" } : undefined}>
            {row.map(([id, ratio]) => (
              <button key={id} data-zoom aria-label="Enlarge photo" style={{ "--r": ratio } as CSSProperties}>
                <img loading="lazy" src={photo(id)} alt="Street portrait" />
              </button>
            ))}
          </div>
        ))}
      </main>
      <Footer />
    </div>
  );
}
