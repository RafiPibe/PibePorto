import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Footer, Stage, TopNav } from "../components/ui";
import { colours, pathOf, PROJECTS } from "../data/projects";
import GamePage from "./GamePage";
import "./case.css";

export default function CasePage() {
  const { id } = useParams();
  const index = PROJECTS.findIndex((p) => p.id === id);
  const p = PROJECTS[index];

  useEffect(() => {
    if (p) document.title = `${p.name}, case study by Faraihan Rafi Adityawarman`;
  }, [p]);

  if (!p) return <Navigate to="/#work" replace />;
  if (p.room) return <GamePage project={p} />;

  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const figures = p.screens.map(([src, title, text]) => (
    <figure key={title}>
      <button data-zoom data-px className={`pic shot${src === "avocain-long" || src === "yay-home" ? " tall" : ""}`}>
        <img src={`/img/${src}.webp`} alt={`${p.name}, ${title.toLowerCase()} screen`} />
      </button>
      <figcaption><h3>{title}</h3><p>{text}</p></figcaption>
    </figure>
  ));
  const game = p.group === "game" && p.link; // games get a play button instead of a Visit row
  const List = p.steps ? "ol" : "ul";

  return (
    <div className="pg-case">
      <TopNav />
      <main key={p.id} style={colours(p)}>
        <header className="intro wrap">
          <div><h1>{p.name}</h1><p className="line">{p.line}</p>{game && <a className="btn" href={game[1]}>{game[0]}</a>}</div>
          <dl className="facts">
            {Object.entries({ ...p.facts, Year: p.year }).flatMap(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + v}>{v}</dd>])}
            {p.link && !game && <><dt>Visit</dt><dd><a href={p.link[1]}>{p.link[0]}</a></dd></>}
          </dl>
        </header>
        <div className="wrap">
          <div className={`field big${p.cover ? " bleed" : ""}`} data-px>
            {p.cover ? <img src={`/img/${p.cover}.webp`} alt="" /> : <Stage project={p} />}
          </div>
        </div>
        <section className="why wrap">
          <div><h2>The problem</h2><p>{p.problem}</p></div>
          <div><h2>What I did</h2><ul>{p.did.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </section>
        <section className="walk wrap" data-group>
          <h2>{p.screensTitle}</h2>
          {p.kind === "phone"
            ? <List className="phones">{figures.map((f) => <li key={f.key}>{f}</li>)}</List>
            : <div className="webs">{figures}</div>}
        </section>
        <section className="out wrap"><h2>The result</h2><p>{p.result}</p></section>
        <Link data-px className={`next${next.kind === "phone" ? " ph" : ""}`} to={pathOf(next)} style={colours(next)}>
          <span><small>Next project</small>{next.name}</span>
          <img src={`/img/${next.lead[next.lead.length > 1 ? 1 : 0]}.webp`} alt="" />
        </Link>
      </main>
      <Footer />
    </div>
  );
}
