import { useState } from "react";
import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
import { EMAIL } from "../lib";

const ICONS = {
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  play: "M6 4v16l14-8z",
  pause: "M8 5v14M16 5v14",
  close: "M18 6 6 18M6 6l12 12",
  out: "M7 7h10v10M7 17 17 7",
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Mark() {
  return (
    <svg viewBox="0 0 144 179" fill="currentColor" aria-hidden="true">
      <rect width="26" height="179" rx="13" />
      <rect x="42" width="26" height="86" rx="13" />
      <rect x="76" y="93" width="26" height="86" rx="13" />
      <rect x="118" y="129" width="26" height="50" rx="13" />
    </svg>
  );
}

/** The bar on every page except the first screen of the home page. */
export function TopNav() {
  return (
    <nav className="top" aria-label="Main">
      <Link className="home" to="/" aria-label="Home"><Mark /></Link>
      <div className="links">
        <Link to="/#work">IT work</Link>
        <Link to="/#projects">Projects</Link>
        <Link to="/photo">Photos</Link>
        <a href="#contact">Contact</a>
      </div>
    </nav>
  );
}

const SOCIALS = [
  ["GitHub", "https://github.com/RafiPibe"],
  ["LinkedIn", "https://www.linkedin.com/in/faraihanrafia/"],
  ["Instagram", "https://www.instagram.com/pibegraph/"],
  ["TikTok", "https://www.tiktok.com/@pibegraph"],
  ["YouTube", "https://www.youtube.com/@Farxygo"],
];

export function Footer() {
  const [label, setLabel] = useState("Copy");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy"), 2000);
  };
  return (
    <footer id="contact">
      <div className="say">
        <h2>Enquiries? Contact me!</h2>
        <div className="mail">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <button className="btn alt" aria-live="polite" onClick={copy}>{label}</button>
        </div>
      </div>
      <div className="social">{SOCIALS.map(([name, url]) => <a key={name} href={url}>{name}</a>)}</div>
      <div className="sign"><Mark /><span>Faraihan Rafi Adityawarman</span><span>Brisbane, Australia</span></div>
    </footer>
  );
}

/** A coloured field with real screens standing in it. */
export function Stage({ project: p }: { project: Project }) {
  return <span className={`stage ${p.kind}`}>{p.lead.map((s) => <img key={s} src={`/img/${s}.webp`} alt="" />)}</span>;
}
