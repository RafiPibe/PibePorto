import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { photo, REDUCED, whileSeen } from "../lib";

const START = 2021, END = 2028, NOW = 2026.98;
const pct = (t: number) => ((t - START) / (END - START)) * 100;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LANES = [["Study", "#a9b3ef"], ["Video", "#ecb0cd"], ["Design", "#8fd2c3"], ["Photography", "#f2c67f"]];
const DESIGN = 2;

type Clip = { lane: number; from: number; to: number; label: string; title: string; text: string; images: string[]; left?: boolean };
const CLIPS: Clip[] = [
  { lane: 0, from: 2021, to: 2023.5, label: "Informatics, ITS Surabaya", title: "Institut Teknologi Sepuluh Nopember", text: "Bachelor of Informatics, 2021 to 2026", images: ["/img/g-scenery2.webp"] },
  { lane: 0, from: 2023.5, to: 2026.5, label: "Information Technology, University of Queensland", title: "University of Queensland", text: "Bachelor of Information Technology. ApparentlyAR won Most Innovative Use of XR in 2025.", images: ["/img/t-YayPlants.webp", "/img/t-AccommodationX.webp", "/img/t-LingoLink.webp", "/img/ar-hand.webp"] },
  { lane: 1, from: 2022.83, to: 2023.05, label: "Ini Lho ITS", title: "Ini Lho ITS", text: "Video editor on the web series", images: ["/img/g-webseriesThumbnail.webp"], left: true },
  { lane: 1, from: 2023.05, to: 2024.05, label: "Schematics ITS", title: "Schematics ITS", text: "Led the video editing", images: ["/img/g-MotionGraphics2.webp"] },
  { lane: 2, from: 2025.08, to: 2025.33, label: "Quantum", title: "Quantum Teknologi Nusantara", text: "UI/UX design intern on Kenangan and Docs Repo", images: ["/img/t-Kenangan.webp", "/img/t-DocsRepo.webp"] },
  { lane: 2, from: 2025.58, to: 2026.33, label: "Avocain", title: "Avocain", text: "UI/UX designer and front-end developer", images: ["/img/t-Avocain.webp"] },
  { lane: 3, from: 2025.5, to: NOW, label: "Photographer", title: "Freelance photographer", text: "Portraits of people in Brisbane", images: ["PBE00313", "DSC09691", "PBE00139", "DSC09710", "PBE00123", "DSC09718", "PBE00316"].map(photo) },
];
const isOn = (c: Clip, t: number) => t >= c.from && t < c.to;
// design work leads, then the newest clip
const clipAt = (t: number) =>
  CLIPS.filter((c) => isOn(c, t)).sort((a, b) => Number(b.lane === DESIGN) - Number(a.lane === DESIGN) || b.from - a.from)[0] as Clip | undefined;

export default function Timeline() {
  const [t, setT] = useState(REDUCED ? 2026 : START);
  const [playing, setPlaying] = useState(!REDUCED);
  const time = useRef(t); // the same value as t, readable between renders
  const wait = useRef(0);
  const player = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lanes = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<number | null>(null);
  const dragged = useRef(false);

  const go = useCallback((v: number) => {
    time.current = Math.min(END, Math.max(START, v));
    setT(time.current);
  }, []);
  const scrubTo = useCallback((v: number) => { setPlaying(false); go(v); }, [go]);

  useEffect(() => {
    if (!playing) return;
    return whileSeen(player.current!, (ms) => {
      if (wait.current > 0) {
        wait.current -= ms;
        if (wait.current <= 0) go(START);
        return;
      }
      const c = clipAt(time.current);
      const speed = c ? Math.min(0.3, (c.to - c.from) / 3.5) : 0.3; // short clips stay up for at least 3.5 seconds
      go(time.current + (speed * ms) / 1000);
      if (time.current >= NOW + 0.3) wait.current = 2500;
    });
  }, [playing, go]);

  // on phones the tracks are wider than the screen, so they follow the playhead
  useEffect(() => {
    const s = scroller.current!;
    if (s.scrollWidth > s.clientWidth) s.scrollLeft = (pct(t) / 100) * lanes.current!.offsetWidth - s.clientWidth / 2;
  }, [t]);

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    const yearAt = (x: number) => {
      const r = lanes.current!.getBoundingClientRect();
      return START + ((x - r.left) / r.width) * (END - START);
    };
    window.addEventListener("pointermove", (e) => {
      if (dragFrom.current === null || (!dragged.current && Math.abs(e.clientX - dragFrom.current) <= 4)) return;
      dragged.current = true;
      scrubTo(yearAt(e.clientX));
    }, { signal });
    window.addEventListener("pointerup", () => { dragFrom.current = null; }, { signal });
    // React's onWheel is passive, and a sideways swipe must not go back a page
    lanes.current!.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      scrubTo(time.current + e.deltaX * 0.003);
    }, { signal, passive: false });
    CLIPS.flatMap((c) => c.images).forEach((src) => { new Image().src = src; });
    return () => listeners.abort();
  }, [scrubTo]);

  const grab = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    const target = e.target as Element;
    if (e.pointerType !== "mouse" || target.id === "scrub") return;
    dragFrom.current = e.clientX;
    if (target.closest(".clip")) return;
    const r = e.currentTarget.getBoundingClientRect();
    scrubTo(START + ((e.clientX - r.left) / r.width) * (END - START));
  };

  const clip = clipAt(t);
  const image = clip ? clip.images[Math.floor(((t - clip.from) / (clip.to - clip.from)) * clip.images.length)] : "/logo/Pibe%20Logo.svg";
  const date = t < NOW ? `${MONTHS[Math.min(11, Math.floor((t % 1) * 12))]} ${Math.floor(t)}` : "Next";

  return (
    <>
      <div className="now" ref={player}>
        <div>
          <div id="cap">
            <small>{date}</small>
            <b>{clip?.title ?? "Your project"}</b>
            <span>{clip?.text ?? "I’m open to new work. The next clip is empty."}</span>
          </div>
          <button className="btn" id="play" onClick={() => {
            if (!playing && t >= NOW) go(START);
            wait.current = 0;
            setPlaying(!playing);
          }}>{playing ? "Pause" : "Play"}</button>
        </div>
        <div className="mon"><img id="mon" src={image} alt="" /></div>
      </div>
      <div className="tl" ref={scroller} onTouchStart={() => setPlaying(false)}>
        <div className="names">{LANES.map(([name]) => <span key={name}>{name}</span>)}</div>
        <div className="lanes" ref={lanes} onPointerDown={grab}>
          <div className="ruler">
            {Array.from({ length: END - START }, (_, i) => <span key={i} style={{ left: `${pct(START + i)}%` }}>{START + i}</span>)}
          </div>
          {LANES.map(([name, colour], lane) => (
            <div className="lane" key={name}>
              {CLIPS.filter((c) => c.lane === lane).map((c) => (
                <button
                  key={c.label}
                  className={`clip${c.to - c.from < 0.3 ? " short" : ""}${c.left ? " left" : ""}${isOn(c, t) ? " on" : ""}`}
                  style={{ left: `${pct(c.from)}%`, width: `calc(${pct(c.to) - pct(c.from)}% - 2px)`, background: colour }}
                  onClick={() => { if (!dragged.current) scrubTo(c.from + 0.01); }}
                >{c.label}</button>
              ))}
              {lane === DESIGN && <a className="clip next" href="#contact" style={{ left: `${pct(NOW)}%`, right: 0 }}>Your project</a>}
            </div>
          ))}
          <input id="scrub" type="range" min={START} max={END} step="0.01" value={t} aria-label="Move through my journey by year" onChange={(e) => scrubTo(+e.target.value)} />
          <div id="ph" style={{ left: `${pct(t)}%` }} />
        </div>
      </div>
    </>
  );
}
