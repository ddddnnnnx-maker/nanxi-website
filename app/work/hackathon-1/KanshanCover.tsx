import Image from "next/image";
import s from "./project.module.css";

export default function KanshanCover({ onChoose }: { onChoose?: (mode: "story" | "knowledge") => void }) {
  const Pick = onChoose ? "button" : "div";
  return (
    <div className={s.glassHero} lang="zh-CN">
      <div className={s.glassCopy}>
        <span className={s.eyebrow}>知乎 × 看山有碗汤</span>
        <h2 className={s.heroTitle}>看山有碗汤</h2>
        <p className={s.heroSubtitle}>和刘看山一起，把一个反常现象或一句离奇故事，问成你自己的答案。</p>
        <div className={s.modePicks} aria-label="选择玩法方向">
          <Pick className={s.modePick} onClick={() => onChoose?.("story")}>
            <span className={s.modeIcon} aria-hidden="true">01</span>
            <span><strong>故事推理局</strong><small>追问被省略的情节，还原一句话背后的真相。</small></span>
            <i aria-hidden="true">→</i>
          </Pick>
          <Pick className={s.modePick} onClick={() => onChoose?.("knowledge")}>
            <span className={s.modeIcon} aria-hidden="true">02</span>
            <span><strong>知识推理局</strong><small>从日常现象出发，逐步拆出背后的原理。</small></span>
            <i aria-hidden="true">→</i>
          </Pick>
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
