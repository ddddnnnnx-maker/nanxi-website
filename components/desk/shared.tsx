"use client";

import { createContext, useContext } from "react";
import type Lenis from "lenis";

/* Shared bits for the homepage "desk" scene.
   The scene is drawn on a fixed-size stage that is scaled to fit the viewport,
   so pointer deltas must be divided by the stage scale. */

export const DESK = {
  bg: "#EFEFEF",      // prototype background
  orange: "#EE5513",  // sketchbook orange (prototype)
  orangeIn: "#CB4911", // inside of the cover
  paper: "#F1F2F0",   // sketchbook paper (cool white)
};

export const StageCtx = createContext<{ scale: number }>({ scale: 1 });
export const useStage = () => useContext(StageCtx);

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { lenis?: Lenis }).lenis;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/* small handwritten-ish hover label that floats next to an object */
export function HoverTag({ show, children, className = "" }: { show: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute whitespace-nowrap rounded-full bg-[#111]/85 px-3 py-1.5 text-[13px] font-medium tracking-tight text-white shadow-lg transition-all duration-300 ${
        show ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* layered, physically-plausible drop shadow (light from top-left) */
export const softShadow = (lift = 0) =>
  [
    `0 ${1 + lift * 0.2}px ${2 + lift * 0.3}px rgba(0,0,0,0.10)`,
    `${4 + lift * 0.6}px ${8 + lift * 1.2}px ${16 + lift * 2}px -6px rgba(0,0,0,0.16)`,
    `${14 + lift * 1.2}px ${30 + lift * 2}px ${50 + lift * 3}px -18px rgba(0,0,0,0.28)`,
  ].join(", ");
