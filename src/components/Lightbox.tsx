import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";

/** Any [data-zoom] button opens its image, arrows move inside its [data-group]. */
export default function Lightbox() {
  const box = useRef<HTMLDialogElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const open = (e: MouseEvent) => {
      const button = (e.target as Element).closest("[data-zoom]");
      if (!button) return;
      const group = button.closest("[data-group]");
      const buttons = group ? [...group.querySelectorAll("[data-zoom]")] : [button];
      setImages(buttons.map((b) => b.querySelector("img")!));
      setAt(buttons.indexOf(button));
      box.current?.showModal();
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  const move = (by: number) => setAt((at + by + images.length) % images.length);
  const image = images[at];

  return (
    <dialog
      ref={box}
      className={`box${images.length < 2 ? " one" : ""}`}
      aria-label="Image"
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      {image && <img key={image.src} className={image.src.endsWith(".svg") ? "vec" : ""} src={image.src} alt={image.alt} />}
      <button className="prev" aria-label="Previous image" onClick={() => move(-1)}><Icon name="left" /></button>
      <button className="next-i" aria-label="Next image" onClick={() => move(1)}><Icon name="right" /></button>
      <button className="x" aria-label="Close" onClick={() => box.current?.close()}><Icon name="close" /></button>
    </dialog>
  );
}
