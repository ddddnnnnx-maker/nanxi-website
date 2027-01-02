"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import KanshanCover from "../work/hackathon-1/KanshanCover";
import Award from "./Award";
import s from "./gallery.module.css";

export default function Hackathons() {
  const { lang, toggle } = useLang();
  const zh = lang === "zh";
  const names = zh ? ["知乎黑客松", "无界黑客松"] : ["Zhihu Hackathon", "Wujie Hackathon"];
  const [index, select] = useState(0);
  const touch = useRef<number | null>(null);
  const wheel = useRef(0);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (["ArrowDown", "PageDown", "End"].includes(e.key)) select(1);
      else if (["ArrowUp", "PageUp", "Home"].includes(e.key)) select(0);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <main className={s.gallery} data-lenis-prevent lang={zh ? "zh-CN" : "en"}
      onWheel={e => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        wheel.current += e.deltaY * (e.deltaMode ? 32 : 1);
        if (Math.abs(wheel.current) >= 30) {
          select(wheel.current > 0 ? 1 : 0);
          wheel.current = 0;
        }
      }}
      onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0].clientY : null; }}
      onTouchEnd={e => {
        if (touch.current === null) return;
        const dy = touch.current - e.changedTouches[0].clientY;
        if (Math.abs(dy) > 42) select(dy > 0 ? 1 : 0);
        touch.current = null;
      }}>
      <header>
        <Link href="/"><span aria-hidden>←</span> {zh ? "回到桌面" : "Desk"}</Link>
        <h1>{zh ? "比赛目录" : "Hackathons"}</h1>
        <button onClick={toggle}>{zh ? "EN" : "中文"}</button>
      </header>
      <div className={s.stage} data-index={index}>
        {names.map((name, i) => (
          <section key={i} aria-hidden={i !== index} className={s.slide} aria-label={name}>
            <Award clear={!!i} active={i === index} zh={zh} />
            <div className={s.caption}>
              <h2>{name}</h2>
              <p>{i ? (zh ? "第一名" : "1st place") :
                (zh ? "总排名第二名 · 赛道第一名" : "2nd overall · 1st in track")}</p>
            </div>
            {i === 0 ? (
              <Link href="/work/hackathon-1" className={s.preview} tabIndex={index ? -1 : 0}
                aria-label={zh ? "进入看山有碗汤，试玩并查看项目" : "Play and explore the Zhihu project"}>
                <KanshanCover />
                <span>{zh ? "进入项目" : "Explore project"} ↗</span>
              </Link>
            ) : (
              <div className={s.preview}>
                <Image src="/hackathons/wujie.webp" width={2600} height={1608} unoptimized
                  alt={zh ? "无界黑客松作品封面" : "Wujie project cover"} />

              </div>
            )}
          </section>
        ))}
        <nav aria-label={zh ? "选择比赛" : "Select competition"}>
          {names.map((name, i) => <button key={i} onClick={() => select(i)}
            aria-label={name} aria-current={i === index ? "page" : undefined} />)}
        </nav>
      </div>
      <footer>
        <output aria-live="polite"><b>0{index + 1}</b> / 02<span className="sr-only">{names[index]}</span></output>
        <button onClick={() => select(1 - index)}>{zh ? (index ? "上一场" : "下一场") : (index ? "Previous" : "Next")} <span aria-hidden>{index ? "↑" : "↓"}</span></button>
      </footer>
    </main>
  );
}
