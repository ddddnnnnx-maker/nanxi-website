"use client";

import { useLayoutEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "@/lib/i18n";
import Lanyard3D from "./desk/Lanyard3D";
import Sketchbook from "./desk/Sketchbook";
import Devices from "./desk/Devices";
import Trophy from "./desk/Trophy";
import { DESK, StageCtx } from "./desk/shared";

/* Homepage = a real desk seen from above (prototype layout).
   Everything is placed on a fixed-size stage that scales to fit the viewport;
   a second arrangement is used on tall / portrait screens.
     top-left    work badge   → pull down → About
     right       sketch pad   → open, drag pages → industrial design projects
     bottom-right iPhone       → App projects;  iPad (live static) → project videos
     bottom-left acrylic award → hackathon project
   Previous heroes are kept in HeroOrb.tsx and HeroCarousel.tsx. */

type Layout = {
  w: number; h: number;
  badge: [number, number];
  book: [number, number]; // bottom-left corner of the pad before its 30° turn
  hello: { left: number; top: number; align: "left" | "center"; width?: number };
  trophy: [number, number];
  pad: [number, number];
  phone: [number, number];
};

const WIDE: Layout = {
  w: 1440, h: 900,
  badge: [140, 165],
  book: [781, 292],
  hello: { left: 500, top: 396, align: "left" },
  trophy: [160, 452],
  pad: [912, 668],
  phone: [806, 725],
};

const TALL: Layout = {
  w: 820, h: 1400,
  badge: [70, 200],
  book: [380, 320],
  hello: { left: 0, top: 640, align: "center", width: 820 },
  trophy: [70, 760],
  pad: [560, 990],
  phone: [462, 1050],
};

export default function Hero() {
  const { t } = useLang();
  const [{ L, scale }, setFit] = useState<{ L: Layout; scale: number }>({ L: WIDE, scale: 0 });

  useLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const L = vw / vh < 0.85 ? TALL : WIDE;
      setFit({ L, scale: Math.min(vw / L.w, vh / L.h) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <section id="home" className="relative h-screen min-h-[560px] select-none overflow-hidden" style={{ background: DESK.bg }}>
      <StageCtx.Provider value={{ scale }}>
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: L.w,
            height: L.h,
            transform: `translate(-50%, -50%) scale(${scale || 0.0001})`,
            opacity: scale ? 1 : 0,
            transition: "opacity .4s",
          }}
        >
          <Sketchbook key={`book-${L.w}`} left={L.book[0]} top={L.book[1]} />
          <Devices padX={L.pad[0]} padY={L.pad[1]} phoneX={L.phone[0]} phoneY={L.phone[1]} />
          <Trophy left={L.trophy[0]} top={L.trophy[1]} />

          <motion.h1
            className="absolute text-[38px] font-light tracking-[-0.02em] text-[#111]"
            style={{ left: L.hello.left, top: L.hello.top, width: L.hello.width, textAlign: L.hello.align }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {t.desk.hello}
          </motion.h1>

          {/* badge last so its lanyard hangs over everything */}
          <Lanyard3D key={`badge-${L.w}`} x={L.badge[0]} y={L.badge[1]} width={300} />
        </div>
      </StageCtx.Provider>
    </section>
  );
}
