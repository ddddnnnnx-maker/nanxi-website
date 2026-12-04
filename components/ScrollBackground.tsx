"use client";

import { usePathname } from "next/navigation";

/* Fixed page background per route.
   The site is no longer one long 4-page scroll: home is the single-screen desk,
   About is its own black page, the UI showcase is dark, project pages are white. */

const BG: Record<string, string> = {
  "/": "#EFEFEF",      // desk (prototype grey)
  "/about": "#000000",
  "/apps": "#0b0b0d",
};

export default function ScrollBackground() {
  const pathname = usePathname() ?? "/";
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10" style={{ backgroundColor: BG[pathname] ?? "#ffffff" }} />
  );
}
