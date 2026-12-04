"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useLang } from "@/lib/i18n";
import { APPS, CHAPTERS, type AppShow } from "@/lib/apps";

/* Expo runway (after Shopify Editions' Expo Mode), in plain CSS 3D.

   The page is one long coloured ribbon. Close to you it lies flat on the floor;
   further away it bends up into a wall that faces you squarely, so content is
   readable at the top. Every item (text, raised cards, titles, labels) is laid
   out on a flat track, then each frame it is placed on the curve at its own
   position and angle. The ribbon itself is drawn as thin strips along the
   curve, coloured by whichever project is passing that point.

   Profile (floor coordinates; y = toward the viewer, z = up off the floor):
     u < 0          floor          y = -u,                z = 0
     0 ≤ u ≤ L      arc radius R   y = -R·sin(u/R),       z = R(1 − cos(u/R))
     u > L          wall           continues at angle TILT, i.e. parallel to the screen */

const TILT = 60; // floor tilt; the wall ends up exactly facing the viewer
const R = 620;
const PHI = (TILT * Math.PI) / 180;
const L = R * PHI; // arc length of the bend
const BELT = 1000; // ribbon width
const FLOOR = 5200; // grid floor width
const STRIP = 28; // ribbon strip length
const U_MIN = -1300; // nearest visible point
const U_MAX = L + 1100; // highest visible point on the wall
const U0 = 380; // where the first item sits when scroll = 0
const THICK = 22;
const GAP = 120;

function curve(u: number) {
  if (u < 0) return { y: -u, z: 0, a: 0 };
  if (u < L) return { y: -R * Math.sin(u / R), z: R * (1 - Math.cos(u / R)), a: u / R };
  const d = u - L;
  return { y: -R * Math.sin(PHI) - d * Math.cos(PHI), z: R * (1 - Math.cos(PHI)) + d * Math.sin(PHI), a: PHI };
}

/* ------------------------------------------------------------------ track items */

type Item = {
  key: string;
  x: number; // left edge, relative to the ribbon
  w: number;
  gap?: number; // space before this item on the track
  side?: boolean; // sits beside the previous item (same track position) instead of after it
  node: React.ReactNode;
};

type Sec = { app: AppShow; start: number; end: number };

export default function Runway3D({ onActive }: { onActive: (i: number) => void }) {
  const { lang } = useLang();
  const zh = lang === "zh";
  const items = buildItems(lang, zh);

  const outer = useRef<HTMLDivElement | null>(null);
  const itemEls = useRef<(HTMLDivElement | null)[]>([]);
  const stripEls = useRef<(HTMLDivElement | null)[]>([]);
  const layout = useRef<{ c: number[]; h: number[]; total: number; secs: Sec[] }>({ c: [], h: [], total: 0, secs: [] });
  const sRef = useRef(0);
  const [total, setTotal] = useState(4000);
  const [vh, setVh] = useState(900);
  const [fit, setFit] = useState(1);

  const strips = Math.ceil((U_MAX - U_MIN) / STRIP);

  /* place everything for scroll offset S */
  const place = useCallback(
    (S: number) => {
      sRef.current = S;
      const { c, h, secs } = layout.current;
      for (let i = 0; i < items.length; i++) {
        const el = itemEls.current[i];
        if (!el || c[i] === undefined) continue;
        const u = S - (c[i] + h[i] / 2) + U0;
        if (u < U_MIN - h[i] || u > U_MAX + h[i]) {
          el.style.visibility = "hidden";
          continue;
        }
        const p = curve(u);
        el.style.visibility = "visible";
        el.style.setProperty("--a", `${p.a}rad`);
        el.style.transform = `translate3d(${items[i].x}px, ${(p.y - h[i] / 2).toFixed(1)}px, ${p.z.toFixed(1)}px) rotateX(${(-p.a).toFixed(4)}rad) translateZ(4px)`;
      }
      for (let k = 0; k < strips; k++) {
        const el = stripEls.current[k];
        if (!el) continue;
        const u = U_MIN + k * STRIP + STRIP / 2;
        const cc = S + U0 - u; // track position passing this strip
        const sec = secs.find((s) => cc >= s.start && cc < s.end);
        const belt = el.firstElementChild as HTMLElement | null;
        if (belt) belt.style.background = sec ? sec.app.bg : "transparent";
        el.style.backgroundPositionY = `${(-cc % 80).toFixed(1)}px`;
      }
      // which project is centred on the bend
      let idx = 0;
      secs.forEach((s, i) => {
        if (S + U0 - L * 0.5 >= s.start) idx = i;
      });
      onActive(idx);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items.length, strips, onActive],
  );

  /* measure items and lay them out along the track */
  const measure = useCallback(() => {
    const c: number[] = [], h: number[] = [];
    const secs: Sec[] = [];
    let cur = 0, prevTop = 0;
    items.forEach((it, i) => {
      const el = itemEls.current[i];
      const hh = el ? el.offsetHeight : 0;
      h.push(hh);
      if (it.side) {
        c.push(prevTop);
        cur = Math.max(cur, prevTop + hh);
      } else {
        const top = cur + (it.gap ?? GAP);
        c.push(top);
        prevTop = top;
        cur = top + hh;
      }
      const m = it.key.match(/^sec-(\d)$/);
      if (m) {
        if (secs.length) secs[secs.length - 1].end = c[i] - 200;
        secs.push({ app: APPS[Number(m[1])], start: c[i] - 200, end: Infinity });
      }
    });
    if (secs.length) secs[secs.length - 1].end = cur + 300;
    layout.current = { c, h, total: cur, secs };
    setTotal(cur);
    place(sRef.current);
  }, [items, place]);

  useLayoutEffect(() => {
    const f = () => {
      setVh(window.innerHeight);
      setFit(Math.min(1, window.innerWidth / 1500));
    };
    f();
    window.addEventListener("resize", f);
    const ro = new ResizeObserver(() => measure());
    itemEls.current.forEach((el) => el && ro.observe(el));
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", f);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // scroll → track offset (spring-smoothed)
  const sMax = total + (L + 260 - U0);
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const sp = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.5 });
  useMotionValueEvent(sp, "change", (v) => place(v * sMax));
  useEffect(() => place(sp.get() * sMax), [sMax, place, sp]);

  return (
    <div id="runway" ref={outer} style={{ height: sMax + vh }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden bg-[#070708]" style={{ perspective: 1400, perspectiveOrigin: "50% 40%" }}>
        <div
          className="absolute left-1/2 top-[66%]"
          style={{ width: BELT, height: 0, marginLeft: -BELT / 2, transformStyle: "preserve-3d", transform: `scale(${fit}) rotateX(${TILT}deg)`, transformOrigin: "50% 0%" }}
        >
          {/* ribbon strips (fixed along the curve), each carrying grid floor + coloured belt */}
          {Array.from({ length: strips }, (_, k) => {
            const u = U_MIN + k * STRIP + STRIP / 2;
            const p = curve(u);
            return (
              <div
                key={k}
                ref={(el) => { stripEls.current[k] = el; }}
                className="absolute left-0 top-0"
                style={{
                  left: -(FLOOR - BELT) / 2,
                  width: FLOOR,
                  height: STRIP + 4,
                  transform: `translate3d(0, ${p.y - STRIP / 2}px, ${p.z}px) rotateX(${-p.a}rad)`,
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
                  backgroundSize: "80px 80px",
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="absolute inset-y-0" style={{ left: (FLOOR - BELT) / 2, width: BELT, boxShadow: "inset 1px 0 0 rgba(255,255,255,.5), inset -1px 0 0 rgba(255,255,255,.5)" }} />
              </div>
            );
          })}

          {/* items */}
          {items.map((it, i) => (
            <div
              key={it.key}
              ref={(el) => { itemEls.current[i] = el; }}
              className="absolute left-0 top-0"
              style={{ width: it.w, transformStyle: "preserve-3d", transformOrigin: "50% 50%", visibility: "hidden" }}
            >
              {it.node}
            </div>
          ))}
        </div>

        {/* far end dissolves */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-[#070708] to-transparent" />
        <div className="label pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 text-white/40">scroll ↓</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ content */

function buildItems(lang: "en" | "zh", zh: boolean): Item[] {
  const out: Item[] = [];
  APPS.forEach((app, ai) => {
    const ink = app.ink;
    // section start: extruded name
    out.push({ key: `sec-${ai}`, x: 80, w: 840, gap: ai ? 420 : 0, node: <Extruded text={app.name} color={ink} /> });
    // ghost section names printed on the dark floor, both sides
    out.push({ key: `ghostL-${ai}`, x: -420, w: 360, side: true, node: <FloorText align="right">{app.name}</FloorText> });
    out.push({ key: `ghostR-${ai}`, x: BELT + 60, w: 360, side: true, node: <FloorText>{app.name}</FloorText> });

    // intro, printed flat
    out.push({
      key: `intro-${ai}`, x: 80, w: 840, gap: 60,
      node: (
        <div style={{ color: ink }}>
          <p className="text-[38px] font-semibold leading-[1.05] tracking-[-0.02em]">{app.tagline[lang]}</p>
          <p className="mt-3 max-w-[60ch] text-[18px] leading-relaxed opacity-75">{app.blurb[lang]}</p>
        </div>
      ),
    });

    // cover on a raised block
    out.push({
      key: `cover-${ai}`, x: 140, w: 720, gap: 90,
      node: (
        <Raised bg="#111" label={{ text: zh ? "项目总览" : "Overview", side: ai % 2 ? "left" : "right" }}>
          <Image src={app.cover} alt="" width={1440} height={1000} sizes="720px" className="block h-auto w-full" draggable={false} />
        </Raised>
      ),
    });

    // numbers, printed in columns
    out.push({
      key: `stats-${ai}`, x: 140, w: 720, gap: 70,
      node: (
        <div className="grid grid-cols-3 gap-6 border-t pt-5" style={{ color: ink, borderColor: `${ink}40` }}>
          {app.stats.map((s) => (
            <div key={s.k.en}>
              <div className="text-[44px] font-bold leading-none tracking-tight">{s.v}</div>
              <div className="mt-1 text-[14px] opacity-65">{s.k[lang]}</div>
            </div>
          ))}
        </div>
      ),
    });

    (CHAPTERS[app.id] ?? []).forEach((c, ci) => {
      const left = ci % 2 === 1;
      // depth markers printed on the dark floor, like a measuring tape
      const mark = String((ai + 1) * 10000 + ci * 500);
      out.push({
        key: `ch-${ai}-${ci}`, x: c.img ? 60 : 160, w: c.img ? 880 : 680, gap: 130,
        node: (
          <Raised bg={app.bg} border={`${ink}55`} label={{ text: c.title[lang], side: left ? "left" : "right" }}>
            <div className={`grid gap-6 p-7 ${c.img ? "grid-cols-[1fr_1.25fr] items-center" : ""}`} style={{ color: ink }}>
              <div>
                <div className="font-mono text-[12px] uppercase tracking-[0.14em] opacity-55">
                  {String(ci + 1).padStart(2, "0")} · {c.label[lang]}
                </div>
                <h3 className="mt-2 text-[24px] font-bold leading-tight tracking-tight">{c.title[lang]}</h3>
                <p className="mt-2 text-[15px] leading-relaxed opacity-75">{c.body[lang]}</p>
                {c.list && (
                  <ol className="mt-4 flex flex-wrap gap-1.5">
                    {c.list.map((l, li) => (
                      <li key={l.en} className="border px-2.5 py-1 text-[13px]" style={{ borderColor: `${ink}40` }}>
                        <span className="mr-1 font-mono text-[11px] opacity-50">{li + 1}</span>
                        {l[lang]}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              {c.img && (
                <div className="overflow-hidden bg-white shadow-[0_8px_20px_rgba(0,0,0,0.18)]">
                  <Image src={c.img} alt="" width={1400} height={1000} sizes="480px" className="block h-auto w-full" draggable={false} />
                </div>
              )}
            </div>
          </Raised>
        ),
      });
      out.push({ key: `mkL-${ai}-${ci}`, x: -300, w: 220, side: true, node: <Marker align="right">{mark}</Marker> });
      out.push({ key: `mkR-${ai}-${ci}`, x: BELT + 80, w: 220, side: true, node: <Marker>{mark}</Marker> });
    });

    out.push({
      key: `cta-${ai}`, x: 300, w: 400, gap: 120,
      node: (
        <Raised bg="#111">
          <Link href={`/work/${app.id}`} className="flex items-center justify-between px-6 py-4 text-[17px] font-medium text-white">
            <span>{app.prototype ? (zh ? "试玩原型" : "Try the prototype") : zh ? "查看完整项目" : "View full project"}</span>
            <span>→</span>
          </Link>
        </Raised>
      ),
    });
  });
  return out;
}

/* ------------------------------------------------------------------ pieces */

/* a card lifted off the ribbon, with real side walls and dimension marks */
function Raised({
  children,
  bg,
  border = "rgba(255,255,255,0.25)",
  label,
}: {
  children: React.ReactNode;
  bg: string;
  border?: string;
  label?: { text: string; side: "left" | "right" };
}) {
  const wall = "rgba(0,0,0,0.28)";
  return (
    <div className="relative" style={{ transformStyle: "preserve-3d", transform: `translateZ(${THICK}px)` }}>
      {/* walls, from the ribbon up to the card face */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: THICK, transformOrigin: "50% 100%", transform: "rotateX(90deg)", background: `linear-gradient(${wall}, ${wall}), ${bg}`, boxShadow: `inset 0 0 0 1px ${border}` }} />
      <div className="absolute inset-y-0 right-0" style={{ width: THICK, transformOrigin: "100% 50%", transform: "rotateY(-90deg)", background: `linear-gradient(rgba(0,0,0,.4), rgba(0,0,0,.4)), ${bg}`, boxShadow: `inset 0 0 0 1px ${border}` }} />
      <div className="absolute inset-y-0 left-0" style={{ width: THICK, transformOrigin: "0% 50%", transform: "rotateY(90deg)", background: `linear-gradient(rgba(255,255,255,.12), rgba(255,255,255,.12)), ${bg}`, boxShadow: `inset 0 0 0 1px ${border}` }} />
      <div className="absolute inset-x-0 top-0" style={{ height: THICK, transformOrigin: "50% 0%", transform: "rotateX(-90deg)", background: bg, boxShadow: `inset 0 0 0 1px ${border}` }} />
      {/* dimension marks printed on the ribbon under the card */}
      <div className="pointer-events-none absolute -bottom-7 left-0 right-0 h-px bg-white/45" style={{ transform: `translateZ(${-THICK}px)` }}>
        <span className="absolute left-1/2 top-1 -translate-x-1/2 font-mono text-[12px] italic text-white/70">Δx</span>
      </div>
      {/* the card face */}
      <div className="relative overflow-hidden" style={{ background: bg, boxShadow: `inset 0 0 0 1px ${border}`, transform: "translateZ(0.5px)" }}>
        {children}
      </div>
      {label && <Leader text={label.text} side={label.side} />}
    </div>
  );
}

/* a white leader line standing up from the card's top corner to a heading that
   hangs over the dark floor, always turned to face the viewer */
function Leader({ text, side }: { text: string; side: "left" | "right" }) {
  const right = side === "right";
  return (
    <div className="pointer-events-none absolute top-0" style={{ [right ? "left" : "right"]: "100%", width: 300, height: 1, transformStyle: "preserve-3d" }}>
      <div
        className="absolute bottom-0 w-full"
        style={{ height: 120, transformOrigin: "50% 100%", transform: `rotateX(calc(var(--a) - ${TILT}deg))`, transformStyle: "preserve-3d" }}
      >
        <svg className="absolute inset-0 overflow-visible" width="300" height="120" aria-hidden>
          <path d={right ? "M 0 120 C 30 100 40 40 70 30 L 300 30" : "M 300 120 C 270 100 260 40 230 30 L 0 30"} stroke="white" strokeWidth="1.5" fill="none" />
          <circle cx={right ? 0 : 300} cy="120" r="4" fill="none" stroke="white" strokeWidth="1.5" />
        </svg>
        <div className={`absolute top-[-34px] w-[280px] text-[22px] font-medium leading-tight tracking-tight text-white ${right ? "right-0 text-left" : "left-0 text-right"}`} style={{ textShadow: "0 1px 6px rgba(0,0,0,.6)" }}>
          {text}
        </div>
      </div>
    </div>
  );
}

/* extruded heading: copies stacked off the ribbon */
function Extruded({ text, color }: { text: string; color: string }) {
  const n = 12;
  return (
    <div className="relative h-[130px]" style={{ transformStyle: "preserve-3d" }}>
      {Array.from({ length: n }, (_, i) => (
        <div
          key={i}
          aria-hidden={i !== n - 1}
          className="absolute bottom-0 left-0 whitespace-nowrap text-[128px] font-black leading-[0.85] tracking-[-0.05em]"
          style={{
            transform: `translateZ(${i * 2}px)`,
            color: i === n - 1 ? "#fff" : i === 0 ? "rgba(0,0,0,0.35)" : color,
            opacity: i === 0 ? 1 : i === n - 1 ? 1 : 0.55,
            filter: i === 0 ? "blur(6px)" : undefined,
            WebkitTextStroke: i === n - 1 ? `2px ${color}` : undefined,
          }}
        >
          {text}
        </div>
      ))}
    </div>
  );
}

function FloorText({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <div className="pt-10 text-[30px] font-medium tracking-tight text-white/35" style={{ textAlign: align }}>
      {children}
    </div>
  );
}

function Marker({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <div className={`flex items-center gap-3 font-mono text-[18px] text-white/45 ${align === "right" ? "flex-row-reverse" : ""}`}>
      <span className="h-px w-16 bg-white/35" />
      {children}
    </div>
  );
}
