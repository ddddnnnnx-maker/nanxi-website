"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import type { Localized } from "@/lib/works";
import styles from "./VideoGallery.module.css";

type Clip = {
  id: string;
  yt: string;
  title: string;
  cover: string;
  types?: Localized;
  date?: string;
};

const number = (n: number) => String(n).padStart(2, "0");

export default function VideoGallery({ clips }: { clips: Clip[] }) {
  const { lang, t } = useLang();
  const zh = lang === "zh";
  const feed = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<string>();
  const selected = clips[active];

  // Read the shared link before syncing scroll position back to the URL.
  useLayoutEffect(() => {
    const id = new URLSearchParams(location.search).get("v");
    const index = clips.findIndex((clip) => clip.id === id);
    if (feed.current && index > 0) {
      feed.current.scrollTop = index * feed.current.clientHeight;
      setActive(index);
    }
  }, [clips]);

  function onScroll() {
    const el = feed.current;
    if (!el?.clientHeight) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (!clips[index] || index === active) return;
    setPlaying(undefined);
    setActive(index);
    const url = new URL(location.href);
    url.searchParams.set("v", clips[index].id);
    window.history.replaceState(null, "", url);
  }

  const jump = useCallback((index: number) => {
    const el = feed.current;
    if (!el || !clips[index]) return;
    const distance = Math.abs(index - Math.round(el.scrollTop / el.clientHeight));
    const smooth = distance === 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: index * el.clientHeight, behavior: smooth ? "smooth" : "auto" });
  }, [clips]);

  useEffect(() => {
    const el = feed.current;
    if (!el) return;
    const step = (delta: number) => jump(Math.round(el.scrollTop / el.clientHeight) + Math.sign(delta));

    // Treat one burst of wheel/trackpad events as one step, including its inertia.
    let lastWheel = 0;
    let distance = 0;
    let stepped = false;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel > 180) {
        distance = 0;
        stepped = false;
      }
      lastWheel = event.timeStamp;
      distance += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
      if (!stepped && Math.abs(distance) >= 32) {
        step(distance);
        stepped = true;
      }
    };

    let start: Touch | undefined;
    const onTouchStart = (event: TouchEvent) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dy = start.clientY - touch.clientY;
      if (Math.abs(dy) < 36 || Math.abs(dy) <= Math.abs(start.clientX - touch.clientX)) return;
      if (event.cancelable) event.preventDefault();
      step(dy);
      start = undefined;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        step(event.key === "ArrowDown" ? 1 : -1);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [jump]);

  if (!selected) return null;

  return (
    <main ref={feed} data-lenis-prevent onScroll={onScroll} className={styles.feed}>
      <div className={styles.layout}>
        <div className={styles.slides}>
          {clips.map((clip, index) => {
            const current = index === active;
            return (
              <article key={clip.id} className={styles.slide} aria-hidden={!current}>
                <div className={styles.presentation}>
                  <div className="mb-4 flex items-center justify-between text-white/70">
                    <Link href="/" tabIndex={current ? 0 : -1} className="label py-1 hover:text-white">
                      ← &nbsp;{zh ? "回到桌面" : "Desk"}
                    </Link>
                    <a href={`https://youtu.be/${clip.yt}`} target="_blank" rel="noopener noreferrer"
                      tabIndex={current ? 0 : -1} className="label py-1 hover:text-white">
                      YouTube ↗
                    </a>
                  </div>

                  <div className="relative aspect-video overflow-hidden rounded-md bg-black">
                    {current && playing === clip.id ? (
                      <iframe
                        className="absolute inset-0 h-full w-full"
                        src={`https://www.youtube-nocookie.com/embed/${clip.yt}?autoplay=1&playsinline=1&rel=0`}
                        title={clip.title}
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <button type="button" className={styles.poster} tabIndex={current ? 0 : -1}
                        aria-label={`${zh ? "播放" : "Play"} ${clip.title}`} onClick={() => setPlaying(clip.id)}>
                        {clip.cover && <Image src={clip.cover} fill sizes="(min-width: 960px) 65vw, 100vw"
                          priority={index === 0} alt="" draggable={false} className="object-cover" />}
                        <span className={styles.play}>
                          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6.5 4.5a1 1 0 0 1 1.5-.87l13 7.5a1 1 0 0 1 0 1.74l-13 7.5a1 1 0 0 1-1.5-.87Z" />
                          </svg>
                        </span>
                      </button>
                    )}
                  </div>

                  <div className={styles.caption}>
                    <div>
                      <h2 className={styles.title}>{clip.title}</h2>
                      <p className={styles.description}>{clip.types?.[lang]}</p>
                    </div>
                    <div className={styles.details}>
                      <span className="whitespace-nowrap font-mono text-[11px] text-white/60">{clip.date}</span>
                      <Link href={`/work/${clip.id}?from=videos`} tabIndex={current ? 0 : -1}
                        className="whitespace-nowrap py-2 text-sm hover:underline">{t.desk.viewProject}</Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className={styles.reel}>
          <div className={styles.controls}>
            <div className="flex items-center justify-between">
              <h1 className="label">{zh ? "项目视频" : "Project videos"}</h1>
              <span aria-live="polite" aria-atomic="true" className="font-mono text-xs">
                <span className="sr-only">{selected.title} </span>
                {number(active + 1)} <span className="text-white/50">/ {number(clips.length)}</span>
              </span>
            </div>
            <div className={styles.list}>
              {clips.map((clip, index) => (
                <button key={clip.id} onClick={() => jump(index)} className={styles.item}
                  aria-label={clip.title} aria-current={index === active ? "true" : undefined}>
                  <span className={styles.thumbnail}>
                    {clip.cover && <Image src={clip.cover} alt="" fill sizes="140px" className="object-cover" />}
                  </span>
                  <span className={styles.name}>
                    <span className="mb-1 block font-mono text-[11px]">{number(index + 1)}</span>
                    {clip.title}
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.arrows}>
              <span className="text-xs text-white/65">
                {zh ? "上下滑动切换视频" : "Swipe or scroll to switch"}
              </span>
              {[-1, 1].map((direction) => (
                <button key={direction} disabled={!clips[active + direction]} onClick={() => jump(active + direction)}
                  aria-label={direction === -1 ? (zh ? "上一个视频" : "Previous video") : (zh ? "下一个视频" : "Next video")}>
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.6" className={direction === 1 ? "rotate-180" : ""}>
                    <path d="M12 21V3m-7 7 7-7 7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
