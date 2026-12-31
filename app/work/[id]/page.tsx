"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { works, youTubeId } from "@/lib/works";
import FluidImage from "@/components/FluidImage";
import NomiDetail from "@/components/apps/NomiDetail";

/* Project detail. Row 1 = first image (left, 4:3 like the thumbnail) + title &
   description (right). Below: the project's images shown FULL WIDTH at their own
   natural ratio (no cropping) — same container width, so widths line up and a
   taller image simply reads as "enlarged". Falls back to placeholder frames for
   ids that have no images yet. */

function Pic({ src, dark, sizes = "(max-width: 1152px) 100vw, 1152px" }: { src: string; dark?: boolean; sizes?: string }) {
  // natural ratio, full width, framed
  return (
    <div className={`overflow-hidden border ${dark ? "border-white/10" : "border-black/10"}`}>
      <FluidImage src={src} sizes={sizes} className="block" />
    </div>
  );
}

function Frame({ ratio }: { ratio: string }) {
  return (
    <div
      style={{ aspectRatio: ratio }}
      className="w-full overflow-hidden border border-black/10 bg-gradient-to-br from-[#F0F0F0] to-[#D9D9D9]"
    >
      <div className="grid h-full w-full place-items-center">
        <span className="label text-black/20">Image</span>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { t, lang } = useLang();
  const params = useParams();
  const id = String(params?.id ?? "");
  const [kind = "ui", numRaw = "1"] = id.split("-");
  const num = String(numRaw).padStart(2, "0");
  const label =
    kind === "product" ? t.work.filters.product : kind === "other" ? t.work.filters.other : t.work.filters.ui;
  const title = `${label} ${num}`;
  const work = works[id];
  const videoId = youTubeId(work?.video);
  const fromVideos = useSearchParams().get("from") === "videos" && !!videoId;
  const dark = work?.theme === "dark";
  const fromApps = kind === "ui";

  if (id === "ui-1") return <NomiDetail fromVideos={fromVideos} />;

  return (
    <main
      className={`relative min-h-screen px-6 pb-32 pt-28 sm:px-10 lg:px-16 ${
        dark ? "bg-black text-white" : "text-ink"
      }`}
    >
      {/* Return to the selected video when opened from the desk's iPad. */}
      <Link
        href={fromVideos ? `/videos?v=${id}` : fromApps ? "/apps" : "/"}
        className="label fixed left-5 top-16 z-[200] inline-flex items-center gap-2 text-white mix-blend-difference transition-opacity duration-300 hover:opacity-60 sm:left-7 sm:top-20"
      >
        <span>←</span> {fromVideos ? (lang === "zh" ? "返回视频" : "Back to videos") : t.detail.back}
      </Link>

      <div className="mx-auto w-full max-w-6xl">
        {/* row 1 — first image (4:3) left, title + description right */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          {work?.cover ? <Pic src={work.cover} dark={dark} sizes="(max-width: 768px) 100vw, 576px" /> : <Frame ratio="4 / 3" />}
          <div>
            <h1 className="text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              {work?.title ?? title}
            </h1>
            {work?.types && (
              <div className={`label mt-4 ${dark ? "text-white/55" : "text-ink/55"}`}>{work.types[lang]}</div>
            )}
            {work?.date && (
              <div className={`label mt-1 ${dark ? "text-white/45" : "text-ink/40"}`}>{work.date}</div>
            )}
            {work?.collab && (
              <div className={`label mt-1 ${dark ? "text-white/45" : "text-ink/40"}`}>
                {lang === "zh" ? "合作项目" : "Collaboration project"}
              </div>
            )}
            {work?.solo && (
              <div className={`label mt-1 ${dark ? "text-white/45" : "text-ink/40"}`}>
                {lang === "zh" ? "个人项目" : "Individual work"}
              </div>
            )}
            <p
              className={`mt-6 max-w-[52ch] text-[clamp(1rem,1.4vw,1.15rem)] leading-relaxed ${
                dark ? "text-white/70" : "text-ink/60"
              }`}
            >
              {work?.description ? work.description[lang] : t.detail.description}
            </p>
          </div>
        </div>

        {/* process shots — full width, one per row */}
        <div className="mt-10 flex flex-col gap-8 sm:mt-12">
          {work
            ? work.images.map((src) => <Pic key={src} src={src} dark={dark} />)
            : [0, 1, 2, 3].map((i) => <Frame key={i} ratio="16 / 6" />)}
        </div>

        {/* hero / finished shots — full width by default, or N per row if heroCols set */}
        {work?.heroshots && work.heroshots.length > 0 && (
          work.heroCols && work.heroCols > 1 ? (
            <div
              className="mt-8 grid gap-6 sm:mt-10"
              style={{ gridTemplateColumns: `repeat(${work.heroCols}, minmax(0, 1fr))` }}
            >
              {work.heroshots.map((src) => (
                <div
                  key={src}
                  className={`relative aspect-[4/3] overflow-hidden border ${dark ? "border-white/10" : "border-black/10"}`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes={`(max-width: 768px) 100vw, ${Math.round(1152 / (work.heroCols || 1))}px`}
                    draggable={false}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-8 sm:mt-10">
              {work.heroshots.map((src) => <Pic key={src} src={src} dark={dark} />)}
            </div>
          )
        )}

        {/* embedded video — 16:9, at the very end */}
        {videoId && (
          <div className={`mt-8 overflow-hidden border sm:mt-10 ${dark ? "border-white/10" : "border-black/10"}`}>
            <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube.com/embed/${videoId}`}
                title="Project video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
