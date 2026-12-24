export const REDUCED = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const EMAIL = "faraihanrafia@gmail.com";
export const photo = (id: string) => `/photograph/full/${id}.webp`;

/** Runs fn(ms) every frame while el is on screen. Returns the cleanup. */
export function whileSeen(el: Element, fn: (ms: number) => void) {
  let id = 0, last = 0;
  const step = (now: number) => {
    fn(Math.min(now - last, 100));
    last = now;
    id = requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    if (e.isIntersecting) {
      last = performance.now();
      id = requestAnimationFrame(step);
    }
  }, { threshold: 0.15 });
  io.observe(el);
  return () => { io.disconnect(); cancelAnimationFrame(id); };
}

/** The pointer sets --x and --y from -1 to 1 on [data-px] elements, CSS does the rest. */
export function startParallax() {
  if (REDUCED) return;
  let hot: HTMLElement | null = null;
  const cool = () => {
    hot?.style.removeProperty("--x");
    hot?.style.removeProperty("--y");
    hot = null;
  };
  const move = (e: PointerEvent) => {
    const el = e.pointerType === "mouse" && e.target instanceof Element ? e.target.closest<HTMLElement>("[data-px]") : null;
    if (el !== hot) cool();
    if (!el) return;
    hot = el;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--y", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  document.addEventListener("pointermove", move);
  document.documentElement.addEventListener("pointerleave", cool);
  return () => {
    document.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", cool);
  };
}
