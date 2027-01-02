"use client";

import Image from "next/image";
import Link from "next/link";
import { startGame } from "@/lib/kanshan/game";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { useLang } from "@/lib/i18n";
import { proposal, type Slide } from "./proposal";
import s from "./project.module.css";

const game = "https://www.kanshanyouwantang.fun/";
const entry = "https://www.zhihu.com/hackathon/project/120124?activity_code=zhihu_hackathon_2026_p2";
const awards = "https://tech.cnr.cn/techph/20260920/t20260920_527819154.shtml";
const repo = "https://github.com/ddddnnnnx-maker/zhihuheikesong";

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}<span className={s.external} aria-hidden />
    </a>
  );
}

function Chapter({ id, label, children, blue = false }: {
  id: number; label: string; children: ReactNode; blue?: boolean;
}) {
  const { lang } = useLang();
  const zh = lang === "zh";
  return (
    <section id={`chapter-${id}`} className={`${s.page} ${blue ? s.blue : ""}`} aria-label={label}>
      <header className={s.rule}>
        <span>{label}</span>
        <span>{String(id).padStart(2, "0")} &nbsp; / &nbsp; {String(proposal[lang].length).padStart(2, "0")}</span>
      </header>
      <div className={s.content}>{children}</div>
      <footer className={s.foot}>
        <a href="#play">{zh ? "回到试玩" : "Back to game"}</a>
        {id < proposal[lang].length ? (
          <a href={`#chapter-${id + 1}`} aria-label={zh ? "下一页" : "Next page"} className={s.down} />
        ) : <Link href="/">{zh ? "回到桌面" : "Back to desk"}</Link>}
      </footer>
    </section>
  );
}

function Points({ rows }: Pick<Slide, "rows">) {
  return (
    <dl className={s.points}>
      {rows.map(([heading, detail], i) => (
        <div key={heading}>
          <dt><span aria-hidden>0{i + 1}</span>{heading}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

const profiles = [
  { code: "DEVO", file: "de-vo", zh: ["线索收藏家", "从一个物件或时间点出发，同时追踪几条可能的线索。"], en: ["Clue collector", "Starts with concrete details and keeps several leads in play."] },
  { code: "DFXO", file: "df-xo", zh: ["漏洞追踪者", "盯住一个疑点，反复追问它在哪些条件下不成立。"], en: ["Flaw finder", "Follows a single detail, looking for the conditions that would rule it out."] },
  { code: "GEVO", file: "ge-vo", zh: ["脑洞漫游者", "先想出几种完整的故事，再分别寻找支持它们的证据。"], en: ["Idea explorer", "Imagines several possible stories before looking for evidence for each."] },
  { code: "GFXC", file: "gf-xc", zh: ["逻辑验算师", "围绕一种解释寻找矛盾，等它经得起反问再下结论。"], en: ["Logic checker", "Tests one explanation for contradictions before committing to it."] },
];

function Profiles() {
  const { lang } = useLang();
  const [index, setIndex] = useState(0);
  const profile = profiles[index];
  return (
    <figure className={s.profiles}>
      <Image src={`/kanshan/${profile.file}.webp`} width={480} height={480} alt={profile[lang][0]} sizes="(max-width: 760px) 50vw, 32vw" />
      <div className={s.codes}>
        {profiles.map(({ code }, i) => (
          <button key={code} onClick={() => setIndex(i)} aria-pressed={i === index}>{code}</button>
        ))}
      </div>
      <figcaption aria-live="polite">
        <strong>{profile[lang][0]}</strong>
        <p>{profile[lang][1]}</p>
      </figcaption>
    </figure>
  );
}

function Play() {
  const [mode, setMode] = useState<"story" | "knowledge" | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mode || !surface.current) return;
    const container = document.createElement("div");
    surface.current.appendChild(container);
    const stop = startGame(container, mode, () => {
      setMode(null);
      document.getElementById("play")?.scrollIntoView({ behavior: "instant" });
    });
    return () => { stop(); container.remove(); };
  }, [mode]);

  if (mode) return <div className={s.surface} lang="zh-CN" ref={surface} />;
  return (
    <div className={s.glassHero} lang="zh-CN">
      <div className={s.glassCopy}>
        <span className={s.eyebrow}>知乎 × 看山有碗汤</span>
        <h2 className={s.heroTitle}>看山有碗汤</h2>
        <p className={s.heroSubtitle}>和刘看山一起，把一个反常现象或一句离奇故事，问成你自己的答案。</p>
        <div className={s.modePicks} aria-label="选择玩法方向">
          <button className={s.modePick} type="button" onClick={() => setMode("story")}>
            <span className={s.modeIcon} aria-hidden="true">01</span>
            <span><strong>故事推理局</strong><small>追问被省略的情节，还原一句话背后的真相。</small></span>
            <i aria-hidden="true">→</i>
          </button>
          <button className={s.modePick} type="button" onClick={() => setMode("knowledge")}>
            <span className={s.modeIcon} aria-hidden="true">02</span>
            <span><strong>知识推理局</strong><small>从日常现象出发，逐步拆出背后的原理。</small></span>
            <i aria-hidden="true">→</i>
          </button>
        </div>
      </div>
      <div className={s.glassVisual}>
        <span className={s.hostLabel}>AI 主持人 · 刘看山</span>
        <div className={s.hostHalo} aria-hidden="true"></div>
        <Image priority unoptimized width={748} height={1071} className={s.hostHeroImage} src="/kanshan/host.webp" alt="拿着放大镜的刘看山" />
      </div>
    </div>
  );
}

export default function KanshanProject() {
  const { lang, toggle } = useLang();
  const zh = lang === "zh";
  const slides = proposal[lang];

  return (
    <main className={s.project} data-lenis-prevent tabIndex={0}>
      <section id="play" className={s.stage} aria-labelledby="project-title">
        <h1 id="project-title" className="sr-only">看山有碗汤 · {zh ? "知乎黑客松" : "Zhihu Hackathon"} 2026</h1>
        <nav className={s.tools}>
          <Link href="/"><span className={s.back} aria-hidden />{zh ? "回到桌面" : "Desk"}</Link>
          <button onClick={toggle} aria-label={zh ? "切换到英文" : "Switch to Chinese"}>{zh ? "EN" : "中文"}</button>
          <External href={game}>{zh ? "游戏原站" : "Original game"}</External>
        </nav>
        <Play />
        <a href="#chapter-1" aria-label={zh ? "往下读项目故事" : "Read the case study"} className={s.down} />
      </section>

      {slides.map((slide, i) => {
        if (slide.followUp) {
          return (
            <Chapter key={i} id={i + 1} label={slide.label} blue>
              <div className={s.progress}>
                {[slide, slide.followUp].map((phase, index) => (
                  <section key={phase.title}>
                    <div className={s.phase}>
                      {index === 0 ? (zh ? "比赛期间" : "During the hackathon") : (zh ? "比赛之后" : "After the hackathon")}
                    </div>
                    <h2>{phase.title}</h2>
                    <p>{phase.intro}</p>
                    <Points rows={phase.rows} />
                  </section>
                ))}
              </div>
            </Chapter>
          );
        }
        return (
          <Chapter key={i} id={i + 1} label={slide.label} blue={i === 1 || i === 4}>
            <div className={`${s.spread} ${i === 2 || i === 3 ? s.wide : ""}`}>
              <div className={s.copy}>
                <h2>{slide.title}</h2>
                <p>{slide.intro}</p>
                <p>{slide.context}</p>
                {i === 5 && <Points rows={slide.rows} />}
                {i === slides.length - 1 && (
                  <div className={s.sources}>
                    <External href={entry}>{zh ? "知乎参赛提案原文" : "Original proposal"}</External>
                    <External href={repo}>GitHub</External>
                    <External href={awards}>{zh ? "获奖报道" : "Award coverage"}</External>
                  </div>
                )}
              </div>
              {i === 2 ? (
                <div className={s.cases}>
                  {slide.rows.map(([heading, detail], index) => (
                    <figure key={heading}>
                      <Image src={index === 0 ? "/kanshan/parcel.png" : "/kanshan/mung-soup.png"} alt={heading} width={1920} height={1080} sizes="(max-width: 760px) 86vw, 40vw" />
                      <figcaption><strong>{heading}</strong><p>{detail}</p></figcaption>
                    </figure>
                  ))}
                </div>
              ) : i === 5 ? <Profiles /> : (
                <div className={s.details}>
                  {i === 0 && <Image className={s.soup} src="/kanshan/mung-soup.png" alt={zh ? "变色的绿豆汤" : "Two colours of mung bean soup"} width={1920} height={1080} sizes="(max-width: 760px) 86vw, 32vw" />}
                  {i === 4 && <Image className={s.perch} src="/kanshan/liu-kanshan-card-perch.webp" alt="" width={110} height={94} />}
                  <Points rows={slide.rows} />
                </div>
              )}
            </div>
          </Chapter>
        );
      })}
    </main>
  );
}
