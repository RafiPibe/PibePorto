import { useRef } from "react";
import type { CSSProperties } from "react";
import { Pieces, SlideLink } from "../components/Games";
import { Footer, Icon, TopNav } from "../components/ui";
import type { Project } from "../data/projects";
import "./game.css";

/** The page becomes the game's table, like on the Pibe Gamehub. The case study sits under it. */
export default function GamePage({ project: p }: { project: Project }) {
  const info = useRef<HTMLElement>(null);
  const details = () => {
    info.current!.scrollIntoView();
    info.current!.focus({ preventScroll: true });
  };
  return (
    <div className="pg-game" style={{ "--room": p.room } as CSSProperties}>
      <TopNav />
      <main>
        <div className="board">
          <header className="game">
            <img src={`/img/${p.lead[0]}.webp`} alt={`${p.name} screenshot`} style={{ objectPosition: p.focus }} />
            <div className="text">
              <SlideLink className="back" to="/#games" state={{ game: p.id }}>← All games</SlideLink>
              <p className="players">{p.facts.Type}</p>
              <h1>{p.id === "d20campaign" ? <>d20<wbr />campaign</> : p.name}</h1>
              <p>{p.hover}</p>
              <div className="actions">
                <a className="btn" href={p.link![1]} target="_blank" rel="noopener">Play now <Icon name="out" /></a>
                <button className="more" type="button" onClick={details}>Details</button>
              </div>
            </div>
          </header>
          <Pieces current={p.id} />
        </div>
        <section className="info" ref={info} tabIndex={-1} aria-label="Details">
          <div className="about">
            <h2>{p.line}</h2>
            <div><h3>The problem</h3><p>{p.problem}</p></div>
            <div><h3>What I did</h3><ul>{p.did.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><h3>The result</h3><p>{p.result}</p></div>
          </div>
          <dl>{Object.entries({ ...p.facts, Year: p.year }).flatMap(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + v}>{v}</dd>])}</dl>
          <div className="shots" data-group>
            {p.screens.map(([src, title, text]) => (
              <figure key={title}>
                <button data-zoom className="pic"><img src={`/img/${src}.webp`} alt={`${p.name}, ${title.toLowerCase()} screen`} loading="lazy" /></button>
                <figcaption><h3>{title}</h3><p>{text}</p></figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
