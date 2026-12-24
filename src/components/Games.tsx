import { useEffect, useRef, useState } from "react";
import type { CSSProperties, SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { LinkProps } from "react-router-dom";
import { pathOf, PROJECTS } from "../data/projects";
import { REDUCED } from "../lib";
import "./games.css";

// The table from the Pibe Gamehub: pieces lean, swing and roll, then slide into the row on a game's page.
const GAMES = PROJECTS.filter((p) => p.room);
const ROLL = "/img/roll-d20campaign.webp";
const cover = (id: string) => `/img/cover-${id}.webp`;

/** A link where the browser slides each piece from its old spot to its new one. */
export function SlideLink({ to, state, ...rest }: LinkProps) {
  const navigate = useNavigate();
  return (
    <Link to={to} state={state} {...rest} onClick={(e) => {
      if (REDUCED || !document.startViewTransition || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const slide = document.startViewTransition(() => flushSync(() => navigate(to, { state })));
      slide.ready.catch(() => {}); // rejects when a quick second click cuts it short, which is fine
      // While pieces slide, the browser sends every click to <html>. Finish early and pass it on.
      const pass = (c: MouseEvent) => {
        if (c.target !== document.documentElement) return;
        slide.skipTransition();
        document.elementFromPoint(c.clientX, c.clientY)?.closest<HTMLElement>("a, button")?.click();
      };
      document.addEventListener("click", pass);
      slide.finished.finally(() => document.removeEventListener("click", pass));
    }} />
  );
}

export function Pieces({ current, lifted, onPoint }: { current?: string; lifted?: number; onPoint?: (i: number) => void }) {
  const row = useRef<HTMLElement>(null);
  const [canRoll, setCanRoll] = useState(false);
  const home = !current;

  useEffect(() => {
    // the strip is only for hovering, so phones never download it
    if (!home || REDUCED || !matchMedia("(hover: hover)").matches) return;
    const strip = new Image();
    strip.onload = () => setCanRoll(true);
    strip.fetchPriority = "low";
    strip.src = ROLL;
  }, [home]);

  useEffect(() => {
    const on = row.current!.querySelector<HTMLElement>("[aria-current]");
    if (on) row.current!.scrollLeft = on.offsetLeft - 20; // on phones the row scrolls sideways
  }, [current]);

  const point = (e: SyntheticEvent<HTMLElement>, i: number) => {
    if (home) e.currentTarget.toggleAttribute("data-moving", true);
    else new Image().src = cover(GAMES[i].id); // has the next picture ready early
    onPoint?.(i);
  };

  return (
    <nav className={`pieces ${home ? "table" : "row"}`} aria-label="Games" ref={row}>
      {GAMES.map((g, i) => (
        <SlideLink key={g.id} data-px data-id={g.id} className={`piece${i === lifted ? " lifted" : ""}`} to={pathOf(g)}
          aria-current={g.id === current ? "page" : undefined}
          onPointerEnter={(e) => point(e, i)}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) point(e, i); }}
          onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-moving")}>
          <img src={`/img/piece-${g.id}.webp`} alt="" style={{ viewTransitionName: `piece-${g.id}` }} />
          {canRoll && g.id === "d20campaign" && <i className="roll" style={{ backgroundImage: `url(${ROLL})` } as CSSProperties} />}
          <span><b>{g.name}</b> <small>{g.facts.Type.split(", ")[1]}</small></span>
        </SlideLink>
      ))}
    </nav>
  );
}

/** The home page section. The screenshot moves on by itself, or follows the piece you point at. */
export function GameTable() {
  const from = useLocation().state?.game; // coming back from a game's page
  const [at, setAt] = useState(() => Math.max(0, GAMES.findIndex((g) => g.id === from)));
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (REDUCED) return;
    const id = setInterval(() => {
      if (document.hidden || box.current!.querySelector(":is(.piece, .peek):is(:hover, :focus-visible)")) return;
      setAt((at + 1) % GAMES.length);
    }, 5000);
    return () => clearInterval(id);
  }, [at]);

  return (
    <div className="gametable" ref={box}>
      <div className="say-play">
        <h2>Games I made<br />Grab some friends<br />and play</h2>
        <p>All of them run in the browser. No downloads, and most need no account.</p>
        <Link className="btn alt" to="/project/gamehub">See the Pibe Gamehub</Link>
      </div>
      <SlideLink className="peek" to={pathOf(GAMES[at])}>
        <span className="screen bleed" data-px>{GAMES.map((g, i) => <img key={g.id} className={i === at ? "on" : ""} src={cover(g.id)} alt="" loading="lazy" />)}</span>
        <span className="cap"><b>{GAMES[at].name}</b> <small>{GAMES[at].short}</small></span>
      </SlideLink>
      <Pieces lifted={at} onPoint={setAt} />
    </div>
  );
}
