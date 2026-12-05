"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Caveat } from "next/font/google";
import { animate, motion, useMotionValue, useSpring } from "framer-motion";
import { useLang } from "@/lib/i18n";
import { works } from "@/lib/works";
import { DESK, HoverTag, softShadow, useStage } from "./shared";

const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], display: "swap" });

/* Orange sketch pad lying on the desk (rotated 30°), hinge along its top edge.
   - hover: the cover lifts a little at the bottom, the sheets underneath fan
   - click: the cover curls up and back over the hinge (8 chained segments,
     each rotating a bit more → a real curl, inside face visible), revealing
     the paper. Each sheet is one industrial-design project.
   - drag the top sheet to the left → it slides away and the next project shows.
   - click the curled cover to close. */

const W = 530;
const H = 660;
const N = 8; // cover segments
const SEG = H / N;
const CURL = [7, 11, 15, 21, 27, 34, 42, 50]; // per-segment bend (deg) when fully open
const ROT = 30; // book rotation on the desk (deg)

/* ---------- cover artwork (pad cover: orange, black stepped block, type) */
function CoverArt() {
  return (
    <div className="absolute left-0 top-0" style={{ width: W, height: H, background: DESK.orange }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0">
        <defs>
          <filter id="sk-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.10 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        {/* black block: big rounded panel + stepped extension bleeding off the right edge */}
        <path
          d={`M 96,58 L 392,58 Q 440,58 440,106 L 440,380 L 530,380 L 530,604 L 474,604 L 474,532 L 410,532 L 410,474 L 344,474 L 344,422 L 96,422 Q 48,422 48,374 L 48,106 Q 48,58 96,58 Z`}
          fill="#121212"
        />
        <text x="76" y="104" fill={DESK.orange} fontSize="17" fontWeight="700" letterSpacing="2.5" fontFamily="Georgia, 'Times New Roman', serif">
          —NANXI DAO<tspan fontSize="9" dy="-7">®</tspan>
        </text>
        <text x="74" y="214" fill="#f4f1ea" fontSize="88" fontWeight="300" letterSpacing="-3" fontFamily="var(--font-inter), Arial, sans-serif">
          A3
        </text>
        <text x="72" y="300" fill={DESK.orange} fontSize="74" fontWeight="300" letterSpacing="-3" fontFamily="var(--font-inter), Arial, sans-serif">
          Sketch Pad
        </text>
        <text x="76" y="345" fill="#f4f1ea" fontSize="25" fontWeight="400" letterSpacing="-0.5" fontFamily="var(--font-inter), Arial, sans-serif">
          Industrial design, 2023–2026
        </text>
        <text x="76" y="374" fill="#f4f1ea" fillOpacity="0.8" fontSize="12.5" fontFamily="var(--font-inter), Arial, sans-serif">
          Sketches, models, renders — ideal for presentation visuals.
        </text>
        {/* small marks, like the certification boxes on the real pad */}
        <g transform="translate(366 606)" fill="none" stroke="#f4f1ea" strokeOpacity="0.85" strokeWidth="1.2">
          <rect x="0" y="0" width="34" height="34" rx="3" />
          <path d="M 9,24 L 17,9 L 25,24 Z" />
          <rect x="42" y="0" width="16" height="34" rx="2" />
        </g>
        <rect width={W} height={H} filter="url(#sk-grain)" />
      </svg>
      {/* glossy laminate sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(118deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 28%, rgba(255,255,255,0) 45%, rgba(255,255,255,0.10) 62%, rgba(255,255,255,0) 78%)",
        }}
      />
    </div>
  );
}

/* ---------- short one-line blurbs for the pad (full text lives on the project page) */
const BLURB: Record<string, { en: string; zh: string }> = {
  "product-1": { en: "A biomimetic sports mask that shows your breathing in real time through colour-changing materials.", zh: "仿生运动面罩，用变色材料实时呈现你的呼吸。" },
  "product-2": { en: "A modular rhythm toy + iPad game that turns motor training for children with DCD into play.", zh: "模块化节奏玩具 + iPad 游戏，把 DCD 儿童的运动训练变成游戏。" },
  "product-3": { en: "A solar-powered ocean pod that filters sunscreen pollutants from nearshore waters.", zh: "太阳能海洋过滤舱，清除近海的防晒霜污染物。" },
  "product-4": { en: "An AI handheld skin scanner for early melanoma detection, running TinyML on-device.", zh: "AI 手持皮肤扫描仪，在设备端运行 TinyML，早期筛查黑色素瘤。" },
  "product-5": { en: "A heated, lit, pressure-sensing glove for safely rescuing rare birds in the jungle.", zh: "带加热、照明与压感的手套，帮助志愿者安全救助丛林珍稀鸟类。" },
  "product-6": { en: "A lightweight, balanced hairdryer designed for people with rheumatoid arthritis.", zh: "为类风湿关节炎患者设计的轻量、平衡的吹风机。" },
  "product-7": { en: "A premium aroma diffuser in aluminium and wood, inspired by Bang & Olufsen.", zh: "受 Bang & Olufsen 启发的铝木材质高端香薰机。" },
  "product-8": { en: "A smart modular display that protects and lights up blind-box collections.", zh: "智能模块化展示柜，保护并点亮你的盲盒收藏。" },
};

/* ---------- one sheet = one industrial project */
const COVER_SIZES = "260px"; // same value everywhere, so preloaded files are reused

type Proj = { id: string; title: string; types: string; date: string; desc: string; cover: string };

function Sheet({ p, idx, total, viewLabel, dragLabel }: { p: Proj; idx: number; total: number; viewLabel: string; dragLabel: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[3px]" style={{ background: DESK.paper }}>
      {/* faint paper tooth */}
      <div
        className="absolute inset-0 opacity-[0.35] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/><feColorMatrix values='0 0 0 0 0.42  0 0 0 0 0.44  0 0 0 0 0.46  0 0 0 0.22 0'/></filter><rect width='160' height='160' filter='url(%23f)'/></svg>\")",
        }}
      />
      {/* content lives in the lower part — the curled cover covers the top */}
      <div className="absolute inset-x-0 bottom-0 top-[250px] px-9 pt-4 text-[#22262a]">
        <div className="flex gap-6">
          {/* taped photo */}
          <div className="relative mt-3 shrink-0 rotate-[-2.2deg] bg-white p-[7px] shadow-[2px_4px_10px_rgba(0,0,0,0.18)]" style={{ width: 236 }}>
            <div className="relative aspect-[4/3] w-full bg-[#e4e6e5]">
              {p.cover && (
                // keyed by src: a new photo never shows the previous project's picture while it loads
                <Image key={p.cover} src={p.cover} alt="" fill sizes={COVER_SIZES} draggable={false} className="object-cover" />
              )}
            </div>
            <div className="absolute -left-3 -top-2 h-5 w-14 rotate-[-28deg] bg-[#e8ecef]/85 shadow-sm" />
            <div className="absolute -right-3 -top-2 h-5 w-14 rotate-[24deg] bg-[#e8ecef]/85 shadow-sm" />
          </div>
          <div className="min-w-0 pt-4">
            <div className={`${hand.className} text-[36px] font-bold leading-[0.95] text-[#1a1d20]`}>{p.title}</div>
            <div className="mt-3 text-[10.5px] font-medium uppercase leading-snug tracking-[0.06em] text-[#22262a]/60">{p.types}</div>
            <div className={`${hand.className} mt-2 text-[19px] text-[#22262a]/70`}>{p.date}</div>
          </div>
        </div>
        <p className="mt-5 line-clamp-2 text-[13px] leading-[1.55] text-[#22262a]/80">{p.desc}</p>
        <div className="absolute inset-x-9 bottom-6 flex items-end justify-between">
          <span className={`${hand.className} text-[20px] text-[#22262a]/55`}>← {dragLabel}</span>
          <Link
            href={`/work/${p.id}`}
            className={`${hand.className} pointer-events-auto text-[24px] font-bold text-[#c2410c] underline decoration-[1.5px] underline-offset-4 hover:opacity-70`}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {viewLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Sketchbook({ left, top }: { left: number; top: number }) {
  const { t, lang } = useLang();
  const { scale } = useStage();
  const projects: Proj[] = useMemo(
    () =>
      Object.entries(works)
        .filter(([id]) => id.startsWith("product-"))
        .map(([id, w]) => ({
          id,
          title: w.title ?? id,
          types: w.types?.[lang] ?? "",
          date: w.date ?? "",
          desc: BLURB[id]?.[lang] ?? w.description?.[lang] ?? "",
          cover: w.cover,
        })),
    [lang]
  );

  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [idx, setIdx] = useState(0);
  const lift = useSpring(0, { stiffness: 170, damping: 18 });
  const curl = useSpring(0, { stiffness: 55, damping: 14, mass: 1 });
  const segRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRef = useRef<HTMLDivElement | null>(null);
  const fanRefs = useRef<(HTMLDivElement | null)[]>([]);

  // drive the chained segments + fanned sheets from the two springs
  useEffect(() => {
    const apply = () => {
      const l = lift.get();
      const c = curl.get();
      segRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `rotateX(${l * 2.8 + c * CURL[i]}deg)`;
      });
      fanRefs.current.forEach((el, i) => {
        if (el) {
          const f = Math.max(l, c) * (i + 1);
          el.style.transform = `translate(${f * 6}px, ${f * 4.5}px) rotate(${f * 0.7}deg)`;
        }
      });
      if (shadeRef.current) shadeRef.current.style.opacity = String(Math.min(1, c * 1.2));
    };
    apply();
    const a = lift.on("change", apply);
    const b = curl.on("change", apply);
    return () => { a(); b(); };
  }, [lift, curl]);

  useEffect(() => {
    lift.set(hover && !open ? 1 : 0);
  }, [hover, open, lift]);
  useEffect(() => {
    curl.set(open ? 1 : 0);
  }, [open, curl]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- drag the top sheet left */
  const sx = useMotionValue(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const cos = Math.cos((ROT * Math.PI) / 180), sin = Math.sin((ROT * Math.PI) / 180);
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const local = (dx * cos + dy * sin) / (scale || 1); // project onto the page's own x axis
    if (Math.abs(local) > 6) d.moved = true;
    sx.set(Math.min(40, local));
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (sx.get() < -110) {
      animate(sx, -W * 1.25, { duration: 0.45, ease: [0.4, 0, 0.7, 0.4] }).then(() => {
        setIdx((i) => (i + 1) % projects.length);
        sx.set(0);
      });
    } else {
      animate(sx, 0, { type: "spring", stiffness: 260, damping: 22 });
    }
  };

  const cur = projects[idx % projects.length];
  const next = projects[(idx + 1) % projects.length];

  return (
    <div
      className="absolute"
      style={{ left, top: top - H, width: W, height: H, transformOrigin: "0% 100%", transform: `rotate(${ROT}deg)` }}
    >
      {/* back board, peeking out under the pad */}
      <div className="absolute rounded-[5px]" style={{ inset: 0, transform: "translate(6px, 7px)", background: "#d9480f", boxShadow: softShadow(hover || open ? 4 : 0) }} />
      {/* sheet stack edges (fan out on hover / open) */}
      {[2, 1, 0].map((i) => (
        <div
          key={i}
          ref={(el) => { fanRefs.current[i] = el; }}
          className="absolute inset-[2px] rounded-[3px] border border-black/[0.06]"
          style={{ background: i === 0 ? DESK.paper : i === 1 ? "#eaecea" : "#e3e5e4", transformOrigin: "0 0", boxShadow: "1px 1px 2px rgba(0,0,0,0.08)" }}
        />
      ))}

      {/* warm every project photo as soon as the pad is hovered or opened */}
      {(hover || open) && (
        <div aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
          {projects.map((p) =>
            p.cover ? (
              <div key={p.id} className="relative h-[195px] w-[260px]">
                <Image src={p.cover} alt="" fill sizes={COVER_SIZES} loading="eager" />
              </div>
            ) : null,
          )}
        </div>
      )}

      {/* project sheets (only visible once the cover is open) */}
      <div className="absolute inset-[2px]" style={{ visibility: open ? "visible" : "hidden" }}>
        {next && <Sheet p={next} idx={(idx + 1) % projects.length} total={projects.length} viewLabel={t.desk.viewProject} dragLabel={t.desk.dragHint} />}
        {cur && (
          <motion.div
            className="absolute inset-0 cursor-grab touch-none shadow-[2px_2px_6px_rgba(0,0,0,0.12)] active:cursor-grabbing"
            style={{ x: sx, rotate: 0, transformOrigin: "100% 100%" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onClickCapture={(e) => {
              if (drag.current?.moved) e.preventDefault();
            }}
          >
            <Sheet p={cur} idx={idx} total={projects.length} viewLabel={t.desk.viewProject} dragLabel={t.desk.dragHint} />
          </motion.div>
        )}
        {/* shadow cast by the curled cover */}
        <div
          ref={shadeRef}
          className="pointer-events-none absolute inset-0"
          style={{ opacity: 0, background: "linear-gradient(to bottom, rgba(40,20,10,0.38) 0%, rgba(40,20,10,0.12) 32%, rgba(40,20,10,0) 46%)" }}
        />
      </div>

      {/* the cover: 8 chained segments hinged at the top edge */}
      <div className="absolute inset-0" style={{ perspective: 2400, perspectiveOrigin: "50% 120%", pointerEvents: "none" }}>
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {(() => {
            const build = (i: number): React.ReactNode => (
              <div
                ref={(el) => { segRefs.current[i] = el; }}
                className="absolute left-0"
                style={{ top: i === 0 ? 0 : SEG - 0.5, width: W, height: SEG + 0.5, transformOrigin: "50% 0%", transformStyle: "preserve-3d" }}
              >
                {/* outside face */}
                <div
                  className="absolute inset-0 cursor-pointer overflow-hidden"
                  style={{
                    backfaceVisibility: "hidden",
                    pointerEvents: "auto",
                    borderRadius: i === 0 ? "5px 5px 0 0" : i === N - 1 ? "0 0 5px 5px" : 0,
                  }}
                  onClick={() => setOpen((o) => !o)}
                  onPointerEnter={() => setHover(true)}
                  onPointerLeave={() => setHover(false)}
                >
                  <div className="absolute left-0" style={{ top: -i * SEG }}>
                    <CoverArt />
                  </div>
                </div>
                {/* inside face (seen when curled) */}
                <div
                  className="absolute inset-0 cursor-pointer"
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    pointerEvents: "auto",
                    background: `linear-gradient(to bottom, ${DESK.orangeIn}, #c24510)`,
                    borderRadius: i === 0 ? "5px 5px 0 0" : i === N - 1 ? "0 0 5px 5px" : 0,
                  }}
                  onClick={() => setOpen(false)}
                />
                {i < N - 1 && build(i + 1)}
              </div>
            );
            return build(0);
          })()}
        </div>
      </div>

      {/* hover tag, counter-rotated so it reads level */}
      <div className="pointer-events-none absolute left-[18%] top-[64%]" style={{ transform: `rotate(${-ROT}deg)` }}>
        <HoverTag show={hover && !open}>{t.desk.bookHint}</HoverTag>
      </div>
    </div>
  );
}
