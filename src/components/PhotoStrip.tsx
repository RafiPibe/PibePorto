import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { photo, REDUCED, whileSeen } from "../lib";
import { Icon } from "./ui";

const IDS = ["PBE00313", "DSC09690", "PBE00139", "DSC09708", "DSC09710", "PBE00220", "PBE00123", "PBE00143", "DSC09718", "PBE00302"];

/** Drifts right, rests at the end, glides back to the first photo. */
export default function PhotoStrip() {
  const strip = useRef<HTMLDivElement>(null);
  const hold = useRef(0); // ms left before it moves again
  const back = useRef(false); // gliding back to the first photo
  const [run, setRun] = useState(!REDUCED);

  useEffect(() => {
    const s = strip.current!;
    const listeners = new AbortController();
    const on = { signal: listeners.signal, passive: true };
    let pos = s.scrollLeft, dragFrom: number | null = null, dragScroll = 0, moved = false;
    const rest = () => { hold.current = 2500; back.current = false; };

    s.addEventListener("wheel", rest, on);
    s.addEventListener("keydown", rest, on);
    s.addEventListener("touchstart", () => { hold.current = Infinity; }, on);
    s.addEventListener("touchend", rest, on);
    s.addEventListener("touchcancel", rest, on);
    s.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      moved = false;
      dragFrom = e.clientX;
      dragScroll = s.scrollLeft;
      s.classList.add("drag");
    }, on);
    window.addEventListener("pointermove", (e) => {
      if (dragFrom === null) return;
      if (Math.abs(e.clientX - dragFrom) > 4) moved = true;
      s.scrollLeft = dragScroll + dragFrom - e.clientX;
    }, on);
    window.addEventListener("pointerup", () => {
      if (dragFrom === null) return;
      dragFrom = null;
      rest();
      s.classList.remove("drag");
    }, on);
    // a drag is not a click, so it must not open the photo
    s.addEventListener("click", (e) => { if (moved && e.detail) e.stopPropagation(); }, { capture: true, signal: listeners.signal });

    const stop = whileSeen(s, (ms) => {
      if (!run || dragFrom !== null || s.matches(":hover")) { pos = s.scrollLeft; return; }
      if (hold.current > 0) { hold.current -= ms; pos = s.scrollLeft; return; }
      const end = s.scrollWidth - s.clientWidth;
      if (back.current) {
        pos -= (Math.max(pos * 0.05, 2) * ms) / 16;
        if (pos <= 1) { pos = 0; rest(); }
      } else {
        pos += ms * 0.05;
        if (pos >= end) { pos = end; hold.current = 1500; back.current = true; }
      }
      s.scrollLeft = pos;
    });
    return () => { stop(); listeners.abort(); };
  }, [run]);

  const jump = (way: 1 | -1) => {
    hold.current = 2500;
    back.current = false;
    strip.current!.scrollBy({ left: way * window.innerWidth * 0.6, behavior: "smooth" });
  };

  return (
    <>
      <div className="strip" ref={strip} data-group tabIndex={0} role="region" aria-label="Street portraits, scroll sideways">
        {IDS.map((id) => (
          <button key={id} data-zoom aria-label="Enlarge photo"><img draggable={false} src={photo(id)} alt="Street portrait" /></button>
        ))}
      </div>
      <div className="under">
        <Link className="btn" to="/photo">See all 33 photos</Link>
        <div className="arrows">
          <button aria-label={run ? "Pause photos" : "Play photos"} onClick={() => { hold.current = 0; setRun(!run); }}><Icon name={run ? "pause" : "play"} /></button>
          <button aria-label="Previous photos" onClick={() => jump(-1)}><Icon name="left" /></button>
          <button aria-label="Next photos" onClick={() => jump(1)}><Icon name="right" /></button>
        </div>
      </div>
    </>
  );
}
