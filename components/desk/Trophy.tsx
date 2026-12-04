"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useSpring, useTransform } from "framer-motion";
import { useLang } from "@/lib/i18n";
import { HoverTag } from "./shared";

/* Frosted acrylic award block (real CSS 3D box: 6 faces + inner glow planes).
   Hover: it lifts off the desk and tilts toward the pointer, so you can see
   its thickness; the contact shadow spreads. Click → the hackathon project. */

const W = 112, H = 384, D = 112; // square footprint (W = D), tall

// TODO: put the real hackathon details here
const PRINT = {
  label: "HACKATHON",
  rows: [
    ["Event", "Hackathon"],
    ["Year", "2025"],
    ["Team", "4 people"],
    ["Role", "Design lead"],
    ["Duration", "48 h"],
  ],
  result: ["Award", "Winner"],
  foot: ["A MOMENT IN TIME, BUILT", "IN FORTY-EIGHT HOURS"],
};

const face = "absolute";
const edge = "inset 0 0 0 1px rgba(255,255,255,0.75)";
const side = (a: number) =>
  `linear-gradient(180deg, rgba(225,236,255,${a}) 0%, rgba(205,196,255,${a}) 50%, rgba(150,170,240,${a}) 100%)`;
// the colour cast inside the acrylic: light blue top → violet → deep blue bottom
const CORE =
  "linear-gradient(180deg, rgba(205,230,255,0.92) 0%, rgba(150,200,255,0.95) 26%, rgba(176,140,255,1) 46%, rgba(40,62,215,1) 60%, rgba(14,28,140,1) 80%, rgba(6,14,90,1) 100%)";

export default function Trophy({ left, top }: { left: number; top: number }) {
  const { t } = useLang();
  const router = useRouter();
  const [hover, setHover] = useState(false);
  const px = useSpring(0, { stiffness: 120, damping: 16 });
  const py = useSpring(0, { stiffness: 120, damping: 16 });
  const liftS = useSpring(0, { stiffness: 160, damping: 17 });
  // lying flat on the desk, seen from above: only a sliver of the left edge shows
  const rotY = useTransform(px, (v) => 9 + v * 6);
  const rotX = useTransform(py, (v) => -v * 6);
  const lift = useTransform(liftS, (v) => v * 40); // translateZ toward the camera
  const shadowX = useTransform(liftS, (v) => 10 + v * 18);
  const shadowY = useTransform(liftS, (v) => 14 + v * 24);
  const shadowBlur = useTransform(liftS, (v) => `blur(${8 + v * 16}px)`);
  const shadowOp = useTransform(liftS, (v) => 0.3 - v * 0.1);

  const onMove = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <div className="absolute" style={{ left, top, width: W + 80, height: H + 80, transform: "rotate(-7deg)" }}>
      {/* contact shadow on the desk */}
      <motion.div
        className="pointer-events-none absolute bg-[#141a3a]"
        style={{ left: 40, top: 40, width: W, height: H, x: shadowX, y: shadowY, filter: shadowBlur, opacity: shadowOp }}
      />
      <div
        className="absolute inset-0 cursor-pointer"
        style={{ perspective: 1400, perspectiveOrigin: "50% 50%" }}
        onPointerEnter={() => { setHover(true); liftS.set(1); }}
        onPointerLeave={() => { setHover(false); liftS.set(0); px.set(0); py.set(0); }}
        onPointerMove={onMove}
        onClick={() => router.push("/work/hackathon-1")}
        role="button"
        aria-label={t.desk.trophyHint}
      >
        <motion.div
          className="absolute"
          style={{ left: 40, top: 40, width: W, height: H, transformStyle: "preserve-3d", rotateX: rotX, rotateY: rotY, z: lift }}
        >
          {/* back */}
          {/* back */}
          <div className={face} style={{ inset: 0, transform: `rotateY(180deg) translateZ(${D / 2}px)`, background: "rgba(40,60,190,0.55)" }} />
          {/* the coloured core, cast through the whole block */}
          <div className="absolute" style={{ inset: 6, transform: `translateZ(${-D / 4}px)`, background: CORE, filter: "blur(5px)" }} />
          <div className="absolute" style={{ inset: 3, transform: `translateZ(${D / 8}px)`, background: CORE, opacity: 0.55, filter: "blur(10px)" }} />
          {/* sides — razor-sharp edges */}
          <div className={face} style={{ width: D, height: H, left: (W - D) / 2, top: 0, transform: `rotateY(90deg) translateZ(${W / 2}px)`, background: side(0.7), boxShadow: edge }} />
          <div className={face} style={{ width: D, height: H, left: (W - D) / 2, top: 0, transform: `rotateY(-90deg) translateZ(${W / 2}px)`, background: `linear-gradient(90deg, rgba(255,255,255,0.95), rgba(255,255,255,0) 18%), ${side(0.85)}`, boxShadow: edge }} />
          <div className={face} style={{ width: W, height: D, left: 0, top: (H - D) / 2, transform: `rotateX(90deg) translateZ(${H / 2}px)`, background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(214,230,255,0.75))", boxShadow: edge }} />
          <div className={face} style={{ width: W, height: D, left: 0, top: (H - D) / 2, transform: `rotateX(-90deg) translateZ(${H / 2}px)`, background: "rgba(30,50,170,0.8)", boxShadow: edge }} />

          {/* printed layer, just behind the front surface */}
          <div className="absolute text-[#1b1d22]" style={{ inset: 0, transform: `translateZ(${D / 2 - 3}px)`, padding: "14px 10px" }}>
            <div className="flex items-start justify-between">
              <span className="border border-[#1b1d22] px-1 py-[3px] text-[7.5px] font-medium leading-none tracking-[0.04em]">{PRINT.label}</span>
              <span className="text-[6px] font-semibold tracking-[0.3em]">AWARD</span>
            </div>
            <div className="mt-6 grid grid-cols-[1fr_auto] gap-x-2 gap-y-[3px] text-[6.8px] leading-tight">
              {PRINT.rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <span>{k}</span>
                  <span className="text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 text-[7.5px] font-semibold">
              <span>{PRINT.result[0]}</span>
              <span>{PRINT.result[1]}</span>
            </div>
            <svg viewBox="0 0 120 60" className="mt-2 w-full" aria-hidden>
              <path d="M 2,58 C 30,56 70,40 96,2" fill="none" stroke="#1b1d22" strokeWidth="0.8" />
              <text x="4" y="50" fontSize="6">1 0</text>
            </svg>
            <div className="absolute inset-x-0 bottom-[54px] text-center text-white/85 text-[6.5px] font-medium leading-[1.35] tracking-[0.02em]">
              {PRINT.foot.map((l) => <div key={l}>{l}</div>)}
            </div>
          </div>

          {/* front glass surface: frost + sharp specular streaks + bevelled edge */}
          <div
            className={face}
            style={{
              inset: 0,
              transform: `translateZ(${D / 2}px)`,
              background:
                "linear-gradient(120deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.1) 20%, rgba(255,255,255,0) 38%, rgba(255,255,255,0.16) 56%, rgba(255,255,255,0) 61%), rgba(230,240,255,0.08)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.9), inset 2px 2px 0 rgba(255,255,255,0.5), inset -1px -1px 0 rgba(20,30,120,0.35)",
            }}
          />
        </motion.div>
      </div>
      <div className="pointer-events-none absolute left-1/2 top-full -mt-2" style={{ transform: "translateX(-50%) rotate(7deg)" }}>
        <HoverTag show={hover}>{t.desk.trophyHint} →</HoverTag>
      </div>
    </div>
  );
}
