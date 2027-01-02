"use client";

import Image from "next/image";
import Link from "next/link";
import { startGame } from "@/lib/kanshan/game";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { useLang } from "@/lib/i18n";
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
        <span>0{id} &nbsp; / &nbsp; 05</span>
      </header>
      <div className={s.content}>{children}</div>
      <footer className={s.foot}>
        <a href="#play">{zh ? "回到试玩" : "Back to game"}</a>
        {id < 5 ? (
          <a href={`#chapter-${id + 1}`} aria-label={zh ? "下一页" : "Next page"} className={s.down} />
        ) : <Link href="/">{zh ? "回到桌面" : "Back to desk"}</Link>}
      </footer>
    </section>
  );
}

function QuestionExamples() {
  const { lang } = useLang();
  const zh = lang === "zh";
  const [step, setStep] = useState(0);
  // An annotated example based on K-01, separate from the live session above.
  const examples = zh ? [
    ["两锅汤的颜色和水质有关吗？", "是", "确认一个方向，线索板上多了「水质」。还剩五次。"],
    ["换一种水，颜色会变吗？", "同义提问", "措辞变了，问的还是水质。保留原来的线索，不再扣一次。"],
    ["到底是什么让汤变红了？", "需要改写", "这句话在直接索要答案。改成能判断是非的问题，再试一次。"],
  ] : [
    ["Does the water affect the colour?", "Yes", "Water quality becomes a clue. Five questions remain."],
    ["Would a different water source change it?", "Repeat", "New wording, same hypothesis. The original clue stays and the counter holds."],
    ["What exactly turned the soup red?", "Rephrase", "This asks for the solution. Try a yes-or-no question instead, at no cost."],
  ];
  return (
    <div className={s.examples}>
      <div className={s.eyebrow}>{zh ? "判题示例 · 点选问题" : "Example round · Pick a question"}</div>
      {examples.map(([question], i) => (
        <button key={i} aria-pressed={i === step} onClick={() => setStep(i)}>
          <span>{String.fromCharCode(65 + i)}</span>{question}
        </button>
      ))}
      <div className={s.reply} aria-live="polite">
        <strong>{examples[step][1]}</strong>
        <p>{examples[step][2]}</p>
      </div>
    </div>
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
    <div className={s.intro} lang="zh-CN">
      <div className={s.pitch}>
        <p className={s.kicker}>知乎黑客松　/　2026</p>
        <h2>看山有碗汤</h2>
        <p className={s.tagline}>六个问题，和刘看山一起推理出真相。</p>
        <div className={s.modes}>
          <button onClick={() => setMode("story")}>故事推理局 <span aria-hidden>→</span></button>
          <button onClick={() => setMode("knowledge")}>知识推理局 <span aria-hidden>→</span></button>
        </div>
      </div>
      <Image priority unoptimized src="/kanshan/host.webp" alt="拿着放大镜的刘看山" width={748} height={1071} />
    </div>
  );
}

export default function KanshanProject() {
  const { lang, toggle } = useLang();
  const zh = lang === "zh";
  const rules = zh ? [
    ["听懂问法", "DeepSeek 对照题目资料理解口语、否定句和同义表达。对有效问题，主持人只答「是」「否」「部分正确」或「不相关」。"],
    ["守住谜底", "如果猜想只对了一半，线索卡不会偷偷标出猜中的那一半。资料不足时，主持人会说明无法判断。"],
    ["记好每一问", "程序校验回复、计算次数，合并指向同一概念的线索。有效但不相关的问题算一次，重复或无法判断的问题不扣次数。"],
  ] : [
    ["Interpret the question", "DeepSeek checks the phrasing against the case notes, including negatives and paraphrases. The host replies yes, no, partly right or unrelated."],
    ["Protect the solution", "When a guess is partly right, the clue card must not reveal which part. If the case notes are insufficient, the host says so."],
    ["Keep a fair count", "Code validates the reply, counts turns and merges related clues. An unrelated question costs a turn. A duplicate or an inconclusive reply does not."],
  ];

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

      <Chapter id={1} label={zh ? "看山有碗汤　/　起点" : "看山有碗汤　/　The idea"}>
        <div className={s.spread}>
          <div className={s.copy}>
            <h2>{zh ? <>如果先把答案<span>藏起来呢？</span></> : "What if we hid the answer?"}</h2>
            <p>{zh ? "我一下午都在开视频会议，门卫却说看见我下楼拿了快递。监控里，那人甚至穿着和我一样的绿恐龙睡衣。你会先问什么？" : "I was on a video call all afternoon, yet the guard saw me collect a parcel downstairs. Even the green dinosaur pyjamas on camera matched mine. What would you ask first?"}</p>
            <p>{zh ? "在知乎上，读者往往一滑就能看到解释。我们想把得出解释的过程留给读者，于是借用了海龟汤的玩法。AI 主持人刘看山掌握谜底，一个人也能随时开局。" : "A scroll through Zhihu can take you straight to an explanation. We wanted readers to build one themselves. We borrowed the format of a lateral thinking puzzle and gave the solution to an AI host, Liu Kanshan, so one person can play alone."}</p>
          </div>
          <figure className={s.scene}>
            <Image src="/kanshan/parcel.png" alt={zh ? "快递谜题六格漫画" : "Six panels from the missing parcel mystery"} width={1920} height={1080} sizes="(max-width: 760px) 92vw, 49vw" />
            <figcaption>{zh ? "故事示例　/　自己取走自己的快递" : "Story puzzle　/　The parcel I picked up myself"}</figcaption>
          </figure>
        </div>
      </Chapter>

      <Chapter id={2} label={zh ? "玩法　/　六次提问" : "How to play　/　Six questions"} blue>
        <div className={s.spread}>
          <div className={s.copy}>
            <h2>{zh ? "六次机会，怎么问？" : "Six questions. What counts?"}</h2>
            <p>{zh ? "故事题要猜人的动机，知识题要找现象背后的条件。比如，同样是绿豆，为什么一锅汤偏红，另一锅却是绿的？" : "Story puzzles ask about motives. Knowledge puzzles ask what changed. How can the same mung beans make one soup green and another red?"}</p>
            <p>{zh ? "每局最多问六个有效的是非问题。可以打字，也可以先用语音转成文字，改好再发。每次回答都给下一次提问一个方向。" : "You get six valid yes-or-no questions. Type one or edit a voice transcription before sending. Each reply helps you decide where to look next."}</p>
            <Image className={s.soup} src="/kanshan/mung-soup.png" alt={zh ? "变色的绿豆汤" : "The two colours of mung bean soup"} width={1920} height={1080} sizes="(max-width: 760px) 66vw, 30vw" />
          </div>
          <QuestionExamples />
        </div>
      </Chapter>

      <Chapter id={3} label={zh ? "实现　/　AI 主持与线索板" : "Development　/　The host and the clue board"}>
        <div className={s.spread}>
          <div className={s.copy}>
            <h2>{zh ? <>懂你的意思，<span>也守得住秘密。</span></> : "A host who knows when to stop."}</h2>
            <p>{zh ? "真人主持人听得懂换一种问法，也知道什么时候该打住。我们让模型判断语义，把每局都必须一致的规则交给程序。" : "A human host can recognise a rephrased question and knows what to keep secret. We let the model interpret language and put consistent rules in code."}</p>
            <p>{zh ? "确认过的概念会留在线索板上。玩家能拖动卡片、回看关联的问题，再用自己的话把线索串起来。" : "Confirmed ideas stay on a clue board. Players can move the cards, revisit the questions behind them and connect the evidence in their own words."}</p>
          </div>
          <div className={s.rules}>
            <Image src="/kanshan/liu-kanshan-card-perch.webp" alt="" width={110} height={94} />
            {rules.map(([title, body], i) => (
              <div key={i}><span>0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></div>
            ))}
          </div>
        </div>
      </Chapter>

      <Chapter id={4} label={zh ? "复盘　/　LiuBTI 推理图鉴" : "Recap　/　LiuBTI"}>
        <div className={s.spread}>
          <div className={s.copy}>
            <h2>{zh ? <>猜对了。<span>你是怎么猜的？</span></> : "How did you get there?"}</h2>
            <p>{zh ? "提交自己的解释，或直接揭晓汤底。评分看答案能否讲清关键事实，简短但准确的解释也能得分。" : "Submit an explanation or reveal the solution. A short answer can score well if it accounts for the key facts."}</p>
            <p>{zh ? "LiuBTI 回看这局的问法。你从细节还是全局入手？喜欢广探还是深挖，求证还是排除？会保留几种可能，还是尽早定案？" : "LiuBTI looks at the questions you asked. Details or the big picture? Explore or dig deeper? Confirm or rule out? Keep options open or commit?"}</p>
            <p>{zh ? "每个维度至少需要两条问答作为依据。线索不够就留白，结果只描述这一局的习惯。" : "Each dimension needs at least two exchanges as evidence. We leave gaps when we are unsure. The report describes this round only."}</p>
          </div>
          <Profiles />
        </div>
      </Chapter>

      <Chapter id={5} label={zh ? "2026 知乎黑客松　/　成果与下一步" : "Zhihu Hackathon 2026　/　Results and next steps"} blue>
        <div className={s.finale}>
          <div className={s.eyebrow}>{zh ? "刘看山跑死马　·　五人团队　·　跨次元游乐场" : "Team 刘看山跑死马　·　Five members　·　Cross-dimensional Playground"}</div>
          <h2>{zh ? <>二等奖<br />最佳游戏创意奖</> : <>Second Prize<br />Best Game Creativity Award</>}</h2>
          <div className={s.summary}>
            <p>{zh ? "比赛版本有五道人物故事题和四道知识题。团队通过了 13 项本地自动化测试，验证了计次、重复提问和异常处理等规则。" : "We built five story puzzles and four knowledge puzzles. The team passed 13 local automated tests and checked how the game counted turns and handled repeated or inconclusive questions."}</p>
            <p>{zh ? "下一步，我们想用人工标注的问法检查误判和误扣次数，再邀请新玩家试玩。揭晓之后，他们能不能脱离原文，讲清楚那锅汤为什么变色？" : "Next, we want to compare the host’s decisions with human judgements and watch first-time players. After the reveal, can they explain the soup’s colour without looking back at the answer?"}</p>
          </div>
          <div className={s.sources}>
            <External href={entry}>{zh ? "知乎参赛页与产品文档" : "Project brief on Zhihu"}</External>
            <External href={repo}>GitHub</External>
            <External href={awards}>{zh ? "获奖报道" : "Award coverage"}</External>
          </div>
        </div>
      </Chapter>
    </main>
  );
}
