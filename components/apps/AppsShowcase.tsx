"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLang } from "@/lib/i18n";
import { APPS, warmFigma, type AppShow } from "@/lib/apps";
import Runway3D from "./Runway3D";

/* /apps — UI & app projects, in two modes:
     Runway: the projects lie on a tilted plane (CSS perspective) that slides
             toward you as you scroll; the one in focus lifts off the plane.
     Flat:   the same panels, stacked flat.
   Each panel links to /work/<id>. */

const GRID =
  "linear-gradient(rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.055) 1px, transparent 1px)";

type Mode = "runway" | "flat";

export default function AppsShowcase() {
  const { lang } = useLang();
  const [mode, setMode] = useState<Mode>("runway");
  const [active, setActive] = useState(0);
  const zh = lang === "zh";

  // warm the NOMI prototype in the background (desktop only), so it opens fast
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const proto = APPS.find((a) => a.prototype)?.prototype;
    if (!proto) return;
    const t = setTimeout(() => warmFigma(proto), 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("apps-mode");
    if (saved === "flat" || saved === "runway") setMode(saved);
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    setActive(0);
    localStorage.setItem("apps-mode", m);
    window.scrollTo({ top: 0 });
  };

  const jump = (i: number) => {
    if (mode === "flat") {
      document.getElementById(`app-${APPS[i].id}`)?.scrollIntoView({ behavior: "smooth" });
    } else {
      const outer = document.getElementById("runway");
      const secs = outer?.querySelectorAll<HTMLElement>("[data-sec]");
      const track = secs?.[0]?.parentElement;
      if (!outer || !secs || !track) return;
      const travel = Math.max(1, track.offsetHeight - 500);
      const span = outer.offsetHeight - window.innerHeight;
      window.scrollTo({ top: outer.offsetTop + (Math.min(1, secs[i].offsetTop / travel)) * span, behavior: "smooth" });
    }
  };

  return (
    <main className="relative min-h-screen bg-[#0b0b0d] text-white">
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ backgroundImage: GRID, backgroundSize: "56px 56px" }} />

      {/* top bar */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 pt-16 sm:px-8 sm:pt-20">
        <Link href="/" className="label inline-flex items-center gap-2 text-white/80 transition-opacity hover:opacity-60">
          <span>←</span> {zh ? "回到桌面" : "Desk"}
        </Link>
        <div className="flex rounded-full border border-white/15 bg-black/50 p-1 text-[12px] backdrop-blur">
          {(["runway", "flat"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => pick(m)}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${mode === m ? "bg-white text-black" : "text-white/60 hover:text-white"}`}
            >
              {m === "runway" ? (zh ? "3D 跑道" : "3D Runway") : zh ? "平面" : "Flat"}
            </button>
          ))}
        </div>
      </div>

      {/* left index */}
      <nav className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 sm:left-8 lg:flex">
        <div className="label mb-2 text-white/35">{zh ? "应用 / UI" : "Apps / UI"}</div>
        {APPS.map((a, i) => (
          <button key={a.id} onClick={() => jump(i)} className="group flex items-baseline gap-3 text-left">
            <span className={`font-mono text-[11px] ${active === i ? "text-white" : "text-white/30"}`}>{a.index}</span>
            <span className={`text-[15px] font-medium tracking-tight transition-colors ${active === i ? "text-white" : "text-white/40 group-hover:text-white/75"}`}>
              {a.name}
            </span>
          </button>
        ))}
      </nav>

      {mode === "runway" ? <Runway3D onActive={setActive} /> : <Flat onActive={setActive} />}
    </main>
  );
}

/* ------------------------------------------------------------------ runway */

/* ------------------------------------------------------------------ flat */

function Flat({ onActive }: { onActive: (i: number) => void }) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && onActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    document.querySelectorAll("[data-flat]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onActive]);
  return (
    <div className="relative mx-auto flex max-w-[1100px] flex-col gap-10 px-5 pb-32 pt-36 sm:px-8 lg:pl-48">
      {APPS.map((a, i) => (
        <section key={a.id} id={`app-${a.id}`} data-flat data-i={i} className="scroll-mt-32">
          <Panel app={a} tall />
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ panel */

function Panel({ app, tall }: { app: AppShow; tall: boolean }) {
  const { lang } = useLang();
  const zh = lang === "zh";
  return (
    <Link
      href={`/work/${app.id}`}
      className={`group grid overflow-hidden rounded-[3px] ${tall ? "md:grid-cols-[1.05fr_1fr]" : "grid-cols-[1.05fr_1fr]"}`}
      style={{ background: app.bg, color: app.ink, boxShadow: "0 50px 90px -40px rgba(0,0,0,.8)", minHeight: tall ? 520 : 600 }}
    >
      <div className="flex flex-col p-8 sm:p-10">
        <div className="flex items-center justify-between font-mono text-[11px] opacity-60">
          <span>{app.index} / {String(APPS.length).padStart(2, "0")}</span>
          <span>{app.year}</span>
        </div>
        <h2 className="mt-6 text-[clamp(44px,7vw,84px)] font-bold leading-[0.9] tracking-[-0.045em]">{app.name}</h2>
        <p className="mt-4 text-[20px] font-medium leading-snug tracking-tight">{app.tagline[lang]}</p>
        <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed opacity-70">{app.blurb[lang]}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {app.tags.map((t) => (
            <span key={t} className="rounded-full border px-2.5 py-1 text-[11px]" style={{ borderColor: `${app.ink}33` }}>
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-6 pt-8">
          <div className="flex gap-7">
            {app.stats.map((s) => (
              <div key={s.v + s.k.en}>
                <div className="text-[30px] font-bold leading-none tracking-tight">{s.v}</div>
                <div className="mt-1 text-[11px] opacity-60">{s.k[lang]}</div>
              </div>
            ))}
          </div>
          <span
            className="whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-transform group-hover:translate-x-1"
            style={{ background: app.ink, color: app.bg }}
          >
            {app.prototype ? (zh ? "试玩原型 →" : "Try the prototype →") : zh ? "查看项目 →" : "View project →"}
          </span>
        </div>
      </div>
      <div className="relative min-h-[280px] overflow-hidden">
        <Image
          src={app.cover}
          alt={app.name}
          fill
          sizes="(max-width: 768px) 100vw, 520px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
    </Link>
  );
}
