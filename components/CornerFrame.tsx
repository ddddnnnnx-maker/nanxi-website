"use client";

import LocalTime from "./LocalTime";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n";

/* Four-corner pinned info frame. mix-blend-difference keeps it legible over both
   the off-white and black sections. Text is bilingual. */
export default function CornerFrame() {
  const { t } = useLang();
  const pathname = usePathname();
  return (
    <div className="pointer-events-none fixed inset-0 z-[200] mix-blend-difference text-white">
      {/* top-left: name */}
      <div className="label absolute left-5 top-5 sm:left-7 sm:top-7">{t.brand}</div>

      {/* top-right: live local time */}
      <div className={`label absolute right-5 top-5 text-right sm:right-7 sm:top-7 ${pathname === "/videos" ? "max-w-[26vw] sm:max-w-none" : ""}`}>
        <LocalTime />
      </div>

      {/* The video gallery has its own navigation. */}
      <div className={`label absolute ${pathname === "/" || pathname === "/videos" ? "hidden" : "flex"} bottom-5 right-5 items-center gap-1 sm:bottom-7 sm:right-7`}>
        <span>{t.scroll}</span>
        <span className="animate-bounce">↓</span>
      </div>
    </div>
  );
}
