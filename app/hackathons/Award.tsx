import { useRef } from "react";
import s from "./gallery.module.css";

// Coordinates follow the four photographs, clockwise around the square column.
const rims = [
  "M0 190 C31 190 0 255 50 259 S63 278 79 288 S82 318 100 318",
  "M0 318 C21 318 13 281 54 281 S85 283 100 263",
  "M0 263 C33 263 20 230 57 224 S65 190 100 190",
  "M0 190 C24 190 23 210 40 197 S58 212 76 199 S91 190 100 190",
];

function Sleeve({ side }: { side: number }) {
  return (
    <svg viewBox="0 0 100 416" preserveAspectRatio="none" className={s.sleeve}>
      <defs>
        <linearGradient id={"gold" + side} x2="1" y2=".35">
          {["#98601e", "#e6ad40", "#ffdf82", "#da9b32", "#a96c1d", "#edbc52"].map((color, i) =>
            <stop key={color} offset={i / 5} stopColor={color} />)}
        </linearGradient>
        <pattern id={"grain" + side} patternUnits="userSpaceOnUse" width="54" height="54">
          <image href="/hackathons/grain.svg" width="54" height="54" />
        </pattern>
      </defs>
      <path d={rims[side] + "V416H0Z"} fill={"url(#gold" + side + ")"} stroke="#ffd277" strokeWidth=".6" />
      <path d={rims[side] + "V416H0Z"} fill={"url(#grain" + side + ")"} opacity=".35" style={{ mixBlendMode: "overlay" }} />
      {side === 0 && <text x="12" y="353" fontSize="14" fontWeight="900" fill="#211906">
        知乎黑客松<tspan x="12" dy="17">2026</tspan><tspan x="12" dy="17">校园新锐季</tspan>
      </text>}
      {side === 1 && [[9,327,4],[19,349,12],[40,374,9],[64,392,7],[87,405,6]].map(([x,y,r]) =>
        <path key={x} transform={`translate(${x} ${y}) scale(${r / 10})`}
          d="M0-10 2.4-3 10-3 4 1.6 6.2 9 0 4.6-6.2 9-4 1.6-10-3-2.4-3Z" fill="#39230e" />)}
    </svg>
  );
}

function Inscription({ clear }: { clear: boolean }) {
  return (
    <svg viewBox="0 0 100 416" preserveAspectRatio="none" className={s.print} textAnchor="middle" fill={clear ? "#101115" : "white"}>
      {clear ? <>
        <text x="50" y="140" fontSize="21" fontWeight="900">第一名</text>
        <text x="50" y="349" fontSize="14" fontWeight="900">无界黑客松</text>
      </> : <>
        <g stroke="white" strokeWidth="2" strokeLinejoin="round" fill="none">
          <path d="M25 78L30 38 41 43 51 42 54 36 63 40 73 38 74 44 70 46 66 75Q64 87 51 87Q27 87 25 78Z M69 57Q81 57 81 47L78 50M81 47L84 49 M22 59L47 54 50 68 25 74Z M32 57Q29 65 38 66L36 63" />
          <path d="M37 87L35 95M54 87V95" strokeWidth="5" strokeLinecap="round" />
          <circle cx="47" cy="48" r="2" fill="white" />
        </g>
        <text x="50" y="146" fontSize="23" fontWeight="900">二等奖</text>
        {["从「真」问题出发","用AI建立有价值的连接","感谢你为新一代知识","社区创造的可能"].map((line,i) =>
          <text key={line} x="50" y={191 + 12 * i} fontSize="8.2" fontWeight="600">{line}</text>)}
      </>}
    </svg>
  );
}

export default function Award({ clear, active, zh }: { clear: boolean; active: boolean; zh: boolean }) {
  const angle = useRef(0);
  const drag = useRef<{ id: number; x: number; start: number; width: number } | null>(null);
  const label = zh ? "左右拖动奖杯旋转，点击换面" : "Drag to rotate trophy or click to turn";
  function turn(el: HTMLDivElement, degrees: number) {
    angle.current = degrees;
    el.style.setProperty("--turn", degrees + "deg");
  }
  return (
    <div className={s.scene} role="button" tabIndex={active ? 0 : -1} aria-label={label} title={label}
      onTouchStart={e => e.stopPropagation()} onTouchEnd={e => e.stopPropagation()}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, start: angle.current, width: el.offsetWidth };
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        turn(e.currentTarget, d.start + (e.clientX - d.x) * 90 / d.width);
      }}
      onPointerUp={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (Math.abs(e.clientX - d.x) < 4) turn(e.currentTarget, d.start - 90);
        drag.current = null;
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onClick={e => { if (e.detail === 0) turn(e.currentTarget, angle.current - 90); }}
      onKeyDown={e => {
        if (!["ArrowLeft", "ArrowRight", "Enter", " "].includes(e.key)) return;
        e.preventDefault();
        turn(e.currentTarget, angle.current + (e.key === "ArrowRight" ? 90 : -90));
      }}>
      <div aria-hidden className={s.column} data-clear={clear}>
        {rims.map((_, side) => (
          <div key={side} className={s.face} style={{ transform: `rotateY(${90 * side}deg) translateZ(calc(var(--w) / 2))` }}>
            {!clear && <Sleeve side={side} />}
          </div>
        ))}
        <Inscription clear={clear} />
        <div className={s.top} />
        <div className={s.base} />
      </div>
    </div>
  );
}
