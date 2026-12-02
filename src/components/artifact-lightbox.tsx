"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";

export type LightboxItem = { src: string; alt: string; caption: string };

const LightboxContext = createContext<(index: number) => void>(() => {});

export function useLightbox() {
  return useContext(LightboxContext);
}

export function LightboxHit({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  const open = useLightbox();
  if (index < 0) return children;
  return (
    <button type="button" className="lightbox-hit" onClick={() => open(index)}>
      {children}
      <span className="sr-only">Enlarge image</span>
    </button>
  );
}

export function LightboxProvider({
  items,
  children,
}: {
  items: LightboxItem[];
  children: ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const touchX = useRef<number | null>(null);

  const close = () => setIndex(null);
  const step = (delta: number) => {
    setIndex((current) => {
      if (current === null || items.length === 0) return current;
      return (current + delta + items.length) % items.length;
    });
  };

  useEffect(() => {
    if (index === null) return;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])")].filter(
        (node) => !node.hasAttribute("disabled"),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus();
    };
    // step is recreated each render and only closes over setIndex.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, items.length]);

  const item = index === null ? null : items[index];

  return (
    <LightboxContext.Provider value={setIndex}>
      {children}
      {item && index !== null ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          ref={dialogRef}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          onTouchStart={(event) => {
            touchX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined) return;
            const delta = end - start;
            if (delta > 48) step(-1);
            else if (delta < -48) step(1);
          }}
        >
          <button ref={closeRef} type="button" className="lightbox__close" onClick={close}>
            Close
          </button>
          <button type="button" className="lightbox__nav lightbox__prev" onClick={() => step(-1)}>
            Previous
          </button>
          <figure className="lightbox__figure">
            {/* Full-screen viewer. The source is already on the page. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.src} alt={item.alt} />
            <figcaption id={titleId}>{item.caption}</figcaption>
          </figure>
          <button type="button" className="lightbox__nav lightbox__next" onClick={() => step(1)}>
            Next
          </button>
        </div>
      ) : null}
    </LightboxContext.Provider>
  );
}
