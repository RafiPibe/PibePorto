import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import PhotoStrip from "../components/PhotoStrip";
import Timeline from "../components/Timeline";
import { Footer, Icon, Mark, Stage } from "../components/ui";
import type { Project } from "../data/projects";
import { colours, pathOf, PROJECTS } from "../data/projects";
import { EMAIL, photo } from "../lib";
import "./home.css";

const CV = "/CV_Faraihan%20Rafi%20Adityawarman.pdf";
const logo = (name: string) => `/logo/${encodeURIComponent(name)}%20Logo.svg`;
const art = (file: string) => `/img/g-${file}.webp`;

const WORK = ["avocain", "kenangan", "docs-repo"].map((id) => PROJECTS.find((p) => p.id === id)!);
const STUDY = PROJECTS.filter((p) => p.group === "study");
const GAMES = PROJECTS.filter((p) => p.group === "game");
const LOGOS = ["ApparentlyAR", "StudyBuds", "Vertiblu", "Sensory Drift", "curlyff", "LingoLink", "YayPlants", "Pibe"];
const GRAPHICS = [
  ["Biscoff-Poster", "Biscoff poster"], ["gura", "Gawr Gura"], ["kokoronatsume", "Kokoro Natsume"], ["lisaimai", "Lisa Imai"],
  ["himikotoga", "Himiko Toga"], ["shikiichinose", "Shiki Ichinose"], ["scenery2", "Night river"], ["scenery", "Mountain dusk"],
  ["discoverpeople", "Discover people"], ["borgar", "Borgar"], ["back", "Back banner"],
];
const CAREER = [
  ["2025 to 2026", "UI/UX designer and front-end developer, Avocain"],
  ["2025 to now", "Freelance photographer, Brisbane"],
  ["2025", "UI/UX design intern, Quantum Teknologi Nusantara"],
  ["2025", <>Most Innovative Use of XR, Illuminate Faculty Showcase, for <Link to="/project/apparentlyar">ApparentlyAR</Link></>],
  ["2023 to 2024", "Led video editing, Schematics ITS"],
  ["2023 to 2026", "Information Technology, University of Queensland"],
  ["2021 to 2026", "Informatics, Institut Teknologi Sepuluh Nopember"],
];

/** Images pass through the pill from right to left; the list is doubled so the loop has no seam. */
function Track({ images }: { images: string[] }) {
  return (
    <span className="track" style={{ "--n": images.length } as CSSProperties}>
      {[...images, ...images].map((src, i) => <img key={i} src={src} alt="" />)}
    </span>
  );
}

function Card({ project: p, note }: { project: Project; note: string }) {
  return (
    <Link className="job" to={pathOf(p)}>
      <span className="thumb tilt bleed" data-px>
        <img src={`/img/${p.thumb}.webp`} alt="" />
        <span className="over"><b>View — {p.name}</b><span>{p.hover}</span></span>
      </span>
      <h3>{p.name}</h3>
      <p className="touch">{p.hover}</p>
      <p>{note}</p>
    </Link>
  );
}

function Zoomable({ src, name }: { src: string; name: string }) {
  return <button className="pic tilt bleed" data-px data-zoom aria-label={`Zoom in on ${name}`}><img src={src} alt={name} /></button>;
}

function Video({ href, cover, title, text = "Watch on YouTube" }: { href: string; cover: string; title: string; text?: string }) {
  return (
    <a className="vid" href={href} target="_blank" rel="noopener">
      <span className="pic tilt bleed" data-px><img src={art(cover)} alt="" /><i><Icon name="play" /></i></span>
      <span className="vt"><h3>{title}</h3><p>{text}</p></span>
    </a>
  );
}

function ProjectBars() {
  const [open, setOpen] = useState(STUDY[0].id);
  const bars = useRef<HTMLDivElement>(null);
  return (
    <div className="bars" ref={bars}>
      {STUDY.map((p) => (
        <article key={p.id} className={`p${p.id === open ? " open" : ""}`} style={colours(p)}>
          <button aria-label={`Open ${p.name}`} onClick={(e) => {
            const link = e.currentTarget.parentElement!.querySelector<HTMLElement>(".btn")!;
            setOpen(p.id);
            requestAnimationFrame(() => link.focus({ preventScroll: true })); // the link is hidden until the bar opens
          }}><span>{p.name}</span></button>
          <div className="panel" data-px>
            <Stage project={p} />
            <div className="txt">
              <div><h3>{p.name}</h3><p>{p.short}</p></div>
              <Link className="btn" to={pathOf(p)}>Read case study</Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function HomePage() {
  const hero = useRef<HTMLElement>(null);
  const [past, setPast] = useState(false); // the bar shows up once the hero has scrolled away

  useEffect(() => {
    document.title = "Faraihan Rafi Adityawarman, UI/UX designer, developer and photographer in Brisbane";
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting));
    io.observe(hero.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div className="pg-home">
      <nav className={`top late${past ? " on" : ""}`} aria-label="Sections">
        <a className="home" href="#top" aria-label="Back to top"><Mark /></a>
        <div className="links"><a href="#work">IT work</a><a href="#projects">Projects</a><a href="#photos">Photos</a><a href="#contact">Contact</a></div>
      </nav>

      <header className="hero" id="top" ref={hero}>
        <Link className="bar b1" to="/photo" aria-label="Photos"><Track images={["PBE00138", "PBE00116", "DSC09690", "PBE00143", "DSC097082"].map(photo)} /></Link>
        <a className="bar b2" href="#work" aria-label="IT-related work"><Track images={["/img/t-Kenangan.webp", "/img/t-Avocain.webp", "/img/t-LingoLink.webp"]} /></a>
        <Link className="bar b3" to="/photo" aria-label="Photos"><Track images={["PBE00297", "DSC09715", "PBE00302", "PBE00154"].map(photo)} /></Link>
        <a className="bar b4" href="#logos" aria-label="Logos and graphics"><Track images={[logo("StudyBuds"), art("scenery"), logo("Vertiblu"), art("Biscoff-Poster"), logo("curlyff")]} /></a>
        <div className="name">
          <nav className="links" aria-label="Main">
            <a href="#work">IT work</a><a href="#projects">Projects</a><a href="#games">Games</a><a href="#photos">Photos</a><a href="#journey">Journey</a><a href="#videos">Videos</a><a href={CV}>CV</a><a href="#contact">Contact</a>
          </nav>
          <h1>Faraihan Rafi Adityawarman</h1>
        </div>
        <div className="intro">
          <p>I design stuff, build stuff, and take photos of people.</p>
          <a className="btn" href="#work">See the work</a> <a className="btn alt" href={`mailto:${EMAIL}`}>Email me</a>
        </div>
      </header>

      <main>
        <section id="work" className="wrap">
          <div className="head"><h2>IT-related work</h2><p>An internship in Jakarta, then eight months with a non-profit</p></div>
          <div className="jobs">
            {WORK.map((p) => <Card key={p.id} project={p} note={`${p.facts.Role}, ${p.facts.Timeline.split(",")[0]}`} />)}
          </div>
        </section>

        <section id="projects" className="wrap">
          <div className="head"><h2>Study and side projects</h2><p>Pick a bar to look inside</p></div>
          <ProjectBars />
        </section>

        <section id="games" className="wrap">
          <div className="head"><h2>Games</h2><p>All of them run in your browser</p></div>
          <div className="jobs games">{GAMES.map((p) => <Card key={p.id} project={p} note={p.facts.Type} />)}</div>
        </section>

        <section id="photos">
          <div className="head wrap"><h2>Looking fine but nobody to take pictures?</h2><p>Just ask me out and let’s see where we can go from there! It’s all about the vibes!</p></div>
          <PhotoStrip />
        </section>

        <section id="journey" className="wrap">
          <div className="about">
            <div className="me"><img src="/IMG_1564.jpg" alt="Rafi looking down at a camera" /></div>
            <div>
              <h2>My journey across time</h2>
              <dl>{CAREER.flatMap(([when, what], i) => [<dt key={`t${i}`}>{when}</dt>, <dd key={`d${i}`}>{what}</dd>])}</dl>
            </div>
          </div>
          <Timeline />
        </section>

        <section id="logos" className="wrap">
          <div className="head"><h2>Logos and graphics</h2><p>Pick one to see it up close</p></div>
          <div className="logos" data-group>{LOGOS.map((name) => <Zoomable key={name} src={logo(name)} name={`${name} logo`} />)}</div>
          <h3 className="sub">Graphics</h3>
          <div className="arts" data-group tabIndex={0} role="region" aria-label="Graphics, scroll sideways">{GRAPHICS.map(([file, name]) => <Zoomable key={file} src={art(file)} name={name} />)}</div>
        </section>

        <section id="videos" className="wrap">
          <div className="head"><h2>Videos</h2></div>
          <div className="vids">
            <Video href="https://www.youtube.com/watch?v=SOZp_exSqgw&list=PLprmAgZ2qyRDSKRS2RlmZGPKXi49h0hSR" cover="webseriesThumbnail" title="Ini Lho ITS! webseries" text="I was a video editor on this one" />
            <div>
              <Video href="https://www.youtube.com/watch?v=n2YSpFqP-VU&t=107s" cover="ProjectThumbnail" title="What if blind deaf and mute challenge was driving?" />
              <Video href="https://www.youtube.com/watch?v=RJvazXPXvkY" cover="MotionGraphics1" title="Motion graphic 1" />
              <Video href="https://www.youtube.com/watch?v=Xp4fSGbDOdU" cover="MotionGraphics2" title="Motion graphic 2" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
