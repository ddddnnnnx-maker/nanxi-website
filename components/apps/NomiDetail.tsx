"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLang } from "@/lib/i18n";
import { works, youTubeId } from "@/lib/works";
import { APPS, NOMI } from "@/lib/apps";
import FluidImage from "@/components/FluidImage";
import PhoneFrame from "./PhoneFrame";
import NomiProto, { NOMI_FLOWS, type NomiProtoHandle } from "./NomiProto";

/* NOMI case study: a brand-coloured stage with the live Figma prototype running
   inside a phone (or the project boards), then the key information pulled out
   of the boards — problem, principles, research, outcome, app flow, features. */

const app = APPS.find((a) => a.id === "ui-1")!;
const work = works["ui-1"];

const videoId = youTubeId(work.video);

export default function NomiDetail({ fromVideos = false }: { fromVideos?: boolean }) {
  const { lang } = useLang();
  const zh = lang === "zh";
  const [view, setView] = useState<"live" | "boards">("live");
  const proto = useRef<NomiProtoHandle>(null);
  const [screenName, setScreenName] = useState("");
  const [phoneW, setPhoneW] = useState(300);
  useEffect(() => {
    const f = () => setPhoneW(Math.max(240, Math.min(330, ((window.innerHeight - 200) * 393) / 852)));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const boards = [work.cover, ...work.images];

  return (
    <main className="relative min-h-screen bg-[#F3F4EE] text-[#1E2A17]">
      <Link
        href={fromVideos ? "/videos?v=ui-1" : "/apps"}
        className="label fixed left-5 top-16 z-[200] inline-flex items-center gap-2 text-white mix-blend-difference transition-opacity hover:opacity-60 sm:left-7 sm:top-20"
      >
        <span>←</span> {fromVideos ? (zh ? "返回视频" : "Back to videos") : (zh ? "全部应用" : "All apps")}
      </Link>

      {/* ---------------- stage */}
      <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-10 lg:px-16" style={{ background: app.bg, color: app.ink }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="font-mono text-[11px] opacity-60">{app.index} — {work.date}</div>
            <h1 className="mt-4 text-[clamp(64px,11vw,150px)] font-bold leading-[0.85] tracking-[-0.055em]">NOMI</h1>
            <p className="mt-5 max-w-[22ch] text-[clamp(22px,2.6vw,32px)] font-medium leading-[1.1] tracking-tight">{app.tagline[lang]}</p>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed opacity-75">{app.blurb[lang]}</p>
            <div className="label mt-6 opacity-60">{work.types?.[lang]}</div>

            <div className="mt-8 inline-flex rounded-full p-1 text-[13px]" style={{ background: `${app.ink}14` }}>
              {(["live", "boards"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className="rounded-full px-4 py-1.5 transition-colors"
                  style={view === v ? { background: app.ink, color: app.bg } : undefined}
                >
                  {v === "live" ? (zh ? "可交互原型" : "Live prototype") : zh ? "项目展板" : "Boards"}
                </button>
              ))}
            </div>
            {view === "live" && (
              <>
                <p className="mt-3 text-[12px] opacity-60">
                  {zh ? "直接在手机里点一点——点空白处会提示可以点的地方。" : "Tap right inside the phone — tap anywhere empty to see what's tappable."}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
                  {NOMI_FLOWS.map((f) => (
                    <button
                      key={f.start}
                      onClick={() => proto.current?.restart(f.start)}
                      className="rounded-full border px-3 py-1 transition-colors hover:bg-black/5"
                      style={{ borderColor: `${app.ink}33` }}
                    >
                      ↺ {f.name === "Onboarding" ? (zh ? "从头开始" : "Start over") : zh ? "跳到烹饪" : "Jump to cooking"}
                    </button>
                  ))}
                  {screenName && <span className="font-mono text-[11px] opacity-50">{screenName}</span>}
                </div>
              </>
            )}
          </div>

          <div className="flex justify-center">
            {view === "live" ? (
              <PhoneFrame width={phoneW}>
                <NomiProto ref={proto} width={phoneW} onScreen={setScreenName} />
</PhoneFrame>
            ) : (
              <div className="flex w-[min(92vw,560px)] snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
                {boards.map((src) => (
                  <div key={src} className="relative aspect-[4/5] w-[85%] shrink-0 snap-center overflow-hidden rounded-[18px] bg-white/40">
                    <Image src={src} alt="" fill sizes="480px" className="object-contain" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* key numbers */}
        <div className="mx-auto mt-14 grid max-w-6xl grid-cols-3 border-t pt-6" style={{ borderColor: `${app.ink}26` }}>
          {app.stats.map((s) => (
            <div key={s.k.en}>
              <div className="text-[clamp(32px,4vw,48px)] font-bold leading-none tracking-tight">{s.v}</div>
              <div className="mt-1.5 text-[12px] opacity-60">{s.k[lang]}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-10 lg:px-16">
        {/* ---------------- four columns */}
        <section className="grid gap-10 border-b border-black/10 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <Col title={zh ? "问题" : "Problem"}>{NOMI.problem[lang]}</Col>
          <Col title={zh ? "设计原则" : "Principles"}>
            <ol className="space-y-2">
              {NOMI.principles.map((p, i) => (
                <li key={p.en} className="flex gap-2">
                  <span className="font-mono text-[11px] opacity-50">0{i + 1}</span>
                  {p[lang]}
                </li>
              ))}
            </ol>
          </Col>
          <Col title={zh ? "研究" : "Research"}>{NOMI.research[lang]}</Col>
          <Col title={zh ? "成果" : "Outcome"}>{NOMI.outcome[lang]}</Col>
        </section>

        {/* ---------------- flow */}
        <section className="py-16">
          <h2 className="label opacity-50">{zh ? "使用流程" : "App flow"}</h2>
          <ol className="mt-6 flex flex-wrap items-center gap-2">
            {NOMI.flow.map((f, i) => (
              <li key={f.en} className="flex items-center gap-2">
                <span
                  className="rounded-full px-4 py-2 text-[14px] font-medium"
                  style={i === NOMI.flow.length - 1 ? { background: app.accent, color: "#fff" } : { background: app.bg }}
                >
                  <span className="mr-2 font-mono text-[11px] opacity-60">{i + 1}</span>
                  {f[lang]}
                </span>
                {i < NOMI.flow.length - 1 && <span className="opacity-40">→</span>}
              </li>
            ))}
            <li className="text-[13px] opacity-50">↺ {zh ? "回到第 3 步" : "back to step 3"}</li>
          </ol>
        </section>

        {/* ---------------- features */}
        <section className="grid gap-4 pb-10 md:grid-cols-3">
          {NOMI.features.map((f, i) => (
            <div key={f.title.en} className="rounded-[20px] p-7" style={{ background: i === 1 ? app.ink : "#fff", color: i === 1 ? app.bg : app.ink }}>
              <div className="font-mono text-[11px] opacity-60">0{i + 1}</div>
              <h3 className="mt-10 text-[24px] font-bold leading-tight tracking-tight">{f.title[lang]}</h3>
              <p className="mt-3 text-[14px] leading-relaxed opacity-75">{f.body[lang]}</p>
            </div>
          ))}
        </section>

        {/* ---------------- boards */}
        <section className="flex flex-col gap-8 pb-16">
          {work.images.map((src) => (
            <div key={src} className="overflow-hidden rounded-[20px] border border-black/10">
              <FluidImage src={src} sizes="(max-width: 1152px) 100vw, 1152px" className="block" />
            </div>
          ))}
          {videoId && (
            <div className="relative overflow-hidden rounded-[20px] border border-black/10" style={{ aspectRatio: "16 / 9" }}>
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube.com/embed/${videoId}`}
                title="NOMI video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}
        </section>

        <section className="pb-28">
          <h2 className="label opacity-50">{zh ? "完整描述" : "In full"}</h2>
          <p className="mt-4 max-w-[70ch] text-[16px] leading-relaxed opacity-70">{work.description?.[lang]}</p>
        </section>
      </div>
    </main>
  );
}

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="label mb-3 opacity-50">{title}</h2>
      <div className="text-[15px] leading-relaxed">{children}</div>
    </div>
  );
}
