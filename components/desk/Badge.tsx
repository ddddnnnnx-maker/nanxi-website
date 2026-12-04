"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { HoverTag, useStage } from "./shared";

/* Work badge on a soft, springy lanyard.
   The lanyard is a real rope simulation (Verlet particles + soft distance
   constraints), so it stretches a little, bounces back and swings:
   - on load the badge drops from above and bounces on the cord
   - brush past it and it sways; tug it a little and it springs back
   - pull it far down and let go → About page
   The badge is a brushed-aluminium tear-off ticket: jagged torn left/right
   edges, perforation with notches, a recessed photo window and a debossed
   stainless ABOUT / ME stub. Drawn in SVG units (440 wide), shown at `width`. */

const VB_TOP = -160; // pendant svg starts above the ticket (purple knot + mint loop)
const PIVOT = { x: 176, y: -150 }; // top of the knot, where the rope ends (svg units)
const N = 16; // rope segments

/* ---------- tear-off ticket outline with irregular jagged sides */
function ticketPath() {
  const W = 440, H = 290, r = 16, notch = 13, div = 310;
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jag = (x: number, dir: 1 | -1, y0: number, y1: number) => {
    // zig-zag of uneven teeth from y0 to y1 along the edge at x (dir = inward sign)
    let d = "";
    let y = y0;
    const step = y1 > y0 ? 1 : -1;
    while ((y1 - y) * step > 0) {
      const tooth = 7 + rnd() * 7;
      const depth = 3 + rnd() * 5.5;
      const mid = y + (tooth / 2) * step;
      const end = Math.abs(y1 - y) < tooth * 1.4 ? y1 : y + tooth * step;
      d += `L ${(x + dir * depth).toFixed(1)},${mid.toFixed(1)} L ${x},${end.toFixed(1)} `;
      y = end;
    }
    return d;
  };
  let d = `M ${r},0 L ${div - notch},0 A ${notch} ${notch} 0 0 0 ${div + notch},0 L ${W - r},0 Q ${W},0 ${W},${r} `;
  d += jag(W, -1, r, H - r);
  d += `Q ${W},${H} ${W - r},${H} L ${div + notch},${H} A ${notch} ${notch} 0 0 0 ${div - notch},${H} L ${r},${H} Q 0,${H} 0,${H - r} `;
  d += jag(0, 1, H - r, r);
  d += `Q 0,0 ${r},0 Z `;
  d += "M 160,15 L 192,15 A 7 7 0 0 1 192,29 L 160,29 A 7 7 0 0 1 160,15 Z"; // cord slot
  return d;
}

type P = { x: number; y: number; px: number; py: number };

export default function Badge({ x, y, width = 300 }: { x: number; y: number; width?: number }) {
  const { t } = useLang();
  const { scale } = useStage();
  const router = useRouter();
  const k = width / 440;
  const path = useMemo(ticketPath, []);
  const [hover, setHover] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pendantRef = useRef<HTMLDivElement | null>(null);
  const strandRefs = useRef<(SVGPathElement | null)[]>([]);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  // simulation state shared with pointer handlers
  const sim = useRef<{
    pts: P[];
    seg: number;
    ang: number;
    angV: number;
    drag: null | { ox: number; oy: number; tx: number; ty: number; sx: number; sy: number; moved: boolean };
    restPivotY: number;
    gone: boolean;
    intro?: number; // seconds into the scripted drop-in, undefined once released
  } | null>(null);

  useEffect(() => {
    const ax = x + PIVOT.x * k;
    const ay = -260; // anchor above the stage
    const dropFrom = ay - 40; // drop-in starts just above the stage edge, rope slack
    const restPivot = { x: ax, y: y + PIVOT.y * k };
    const G = 1900, DT = 1 / 120, DAMP = 0.992, ITER = 22, STIFF = 0.82; // slightly soft = springy
    const inv = (i: number) => (i === 0 ? 0 : i === N ? 0.4 : 1); // the badge end is heavier

    const make = (offsetY: number): P[] =>
      Array.from({ length: N + 1 }, (_, i) => {
        const yy = ay + ((restPivot.y - ay) * i) / N + (i === 0 ? 0 : offsetY);
        return { x: ax, y: yy, px: ax, py: yy };
      });

    const step = (s: NonNullable<typeof sim.current>) => {
      const p = s.pts;
      for (let i = 1; i <= N; i++) {
        const q = p[i];
        if (i === N && (s.drag || s.intro !== undefined)) continue;
        const vx = (q.x - q.px) * DAMP, vy = (q.y - q.py) * DAMP;
        q.px = q.x; q.py = q.y;
        q.x += vx; q.y += vy + G * DT * DT;
      }
      if (s.intro !== undefined) {
        // drop-in: the badge falls like a damped spring (accelerates, overshoots
        // a little, settles), then is handed over to the rope physics
        s.intro += DT;
        const t = s.intro;
        const e = p[N];
        const w = 8, z = 0.6, wd = w * Math.sqrt(1 - z * z);
        const env = Math.exp(-z * w * t);
        e.px = e.x; e.py = e.y;
        e.y = s.restPivotY + (dropFrom - s.restPivotY) * env * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
        e.x = ax + Math.sin(t * 3.2) * 14 * env;
        if (t > 1.6) s.intro = undefined;
      } else if (s.drag) {
        const e = p[N];
        e.px = e.x; e.py = e.y;
        e.x += (s.drag.tx - e.x) * 0.5;
        e.y += (s.drag.ty - e.y) * 0.5;
      }
      for (let it = 0; it < ITER; it++) {
        for (let i = 0; i < N; i++) {
          const a = p[i], b = p[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          if (dist < s.seg) continue; // rope: resists stretching, not bending/compressing
          const wa = inv(i), wb = i + 1 === N && s.drag ? 0 : inv(i + 1);
          const w = wa + wb;
          if (!w) continue;
          const diff = ((dist - s.seg) / dist) * STIFF;
          a.x += dx * diff * (wa / w); a.y += dy * diff * (wa / w);
          b.x -= dx * diff * (wb / w); b.y -= dy * diff * (wb / w);
        }
      }
      // badge orientation: follows the last rope segment, with its own inertia
      const a = p[N - 1], b = p[N];
      const target = Math.max(-1, Math.min(1, -Math.atan2(b.x - a.x, Math.max(1, b.y - a.y))));
      s.angV += (target - s.ang) * 90 * DT;
      s.angV *= 0.9;
      s.ang += s.angV * DT;
    };

    // calibrate the rest length so that, once the heavy badge stretches the
    // springy cord, it settles exactly at the layout position
    const seg0 = (restPivot.y - ay) / N;
    let seg = seg0;
    for (let pass = 0; pass < 6; pass++) {
      const test = { pts: make(0), seg, ang: 0, angV: 0, drag: null, restPivotY: restPivot.y, gone: false };
      for (let i = 0; i < 1200; i++) step(test);
      const sag = test.pts[N].y - restPivot.y;
      seg = Math.max(seg0 * 0.55, Math.min(seg0, seg - (sag / N) * 0.8));
    }

    // start bunched up above the stage, then fall
    const s: NonNullable<typeof sim.current> = {
      pts: Array.from({ length: N + 1 }, (_, i) => {
        const yy = ay + ((dropFrom - ay) * i) / N;
        return { x: ax, y: yy, px: ax, py: yy };
      }),
      seg, ang: 0.12, angV: 0, drag: null, restPivotY: restPivot.y, gone: false, intro: 0,
    };
    sim.current = s;

    const render = () => {
      const p = s.pts;
      const end = p[N];
      // two lime strands: apart near the top, converging into the knot (V shape)
      for (let side = 0; side < 2; side++) {
        const sign = side === 0 ? -1 : 1;
        let d = "";
        const pts = p.map((q, i) => {
          const tt = i / N;
          const prev = p[Math.max(0, i - 1)], next = p[Math.min(N, i + 1)];
          const tx = next.x - prev.x, ty = next.y - prev.y;
          const l = Math.hypot(tx, ty) || 1;
          const off = (6 + 24 * Math.pow(1 - tt, 1.4)) * k * 1.6;
          return { x: q.x + (-ty / l) * off * sign, y: q.y + (tx / l) * off * sign };
        });
        d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} `;
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          d += `Q ${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)} `;
        }
        d += `L ${end.x.toFixed(1)},${end.y.toFixed(1)}`;
        for (let j = 0; j < 3; j++) strandRefs.current[side * 3 + j]?.setAttribute("d", d);
      }
      const el = pendantRef.current;
      if (el) {
        el.style.transform = `translate(${(end.x - PIVOT.x * k).toFixed(2)}px, ${(end.y - (PIVOT.y - VB_TOP) * k).toFixed(2)}px) rotate(${(s.ang * 180) / Math.PI - 4}deg)`;
      }
    };

    let raf = 0, last = performance.now(), acc = 0;
    const startAt = performance.now() + 350;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now < startAt) { render(); last = now; return; }
      acc += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (acc >= DT) { step(s); acc -= DT; }
      render();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [x, y, k]);

  /* ---------- pointer → stage coordinates */
  const toStage = (e: React.PointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect();
    const sc = scaleRef.current || 1;
    return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
  };
  const onDown = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s) return;
    const p = toStage(e);
    const end = s.pts[N];
    s.drag = { ox: p.x - end.x, oy: p.y - end.y, tx: end.x, ty: end.y, sx: p.x, sy: p.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (!s) return;
    if (!s.drag) {
      // brushing past it nudges it sideways
      const end = s.pts[N];
      end.px -= (e.movementX || 0) * 0.06 / (scaleRef.current || 1);
      return;
    }
    const p = toStage(e);
    if (Math.hypot(p.x - s.drag.sx, p.y - s.drag.sy) > 5) s.drag.moved = true;
    s.drag.tx = p.x - s.drag.ox;
    s.drag.ty = Math.min(s.restPivotY + 420, p.y - s.drag.oy);
  };
  const onUp = () => {
    const s = sim.current;
    if (!s?.drag) return;
    const { moved } = s.drag;
    s.drag = null;
    const end = s.pts[N];
    if (!moved) {
      end.py -= 9; // a little tug: drops then springs back
      return;
    }
    if (end.y - s.restPivotY > 170 && !s.gone) {
      s.gone = true;
      end.py -= 18; // fling down
      setTimeout(() => router.push("/about"), 260);
    }
  };

  return (
    <div ref={rootRef} className="pointer-events-none absolute left-0 top-0 h-full w-full">
      {/* the lime lanyard */}
      <svg className="absolute left-0 top-0 overflow-visible" width="1" height="1" style={{ filter: "drop-shadow(8px 14px 9px rgba(0,0,0,0.18))" }} aria-hidden>
        <defs>
          <linearGradient id="lan-lime" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9cc41c" />
            <stop offset="0.4" stopColor="#d4f04a" />
            <stop offset="1" stopColor="#89b012" />
          </linearGradient>
        </defs>
        {[0, 1].map((side) => (
          <g key={side}>
            <path ref={(el) => { strandRefs.current[side * 3] = el; }} stroke="#a6cf1f" strokeWidth={13 * k * 1.2} fill="none" strokeLinecap="round" />
            <path ref={(el) => { strandRefs.current[side * 3 + 1] = el; }} stroke="#6f8f0c" strokeOpacity="0.5" strokeWidth={13 * k * 1.2} fill="none" strokeDasharray="2 3.6" />
            <path ref={(el) => { strandRefs.current[side * 3 + 2] = el; }} stroke="#efffb0" strokeOpacity="0.6" strokeWidth={2.2} fill="none" transform="translate(-2.5 0)" />
          </g>
        ))}
      </svg>

      {/* pendant: knot + mint loop + ticket, moved/rotated by the simulation */}
      <div
        ref={pendantRef}
        className="absolute left-0 top-0"
        style={{ width: 440 * k, height: (290 - VB_TOP) * k, transformOrigin: `${PIVOT.x * k}px ${(PIVOT.y - VB_TOP) * k}px`, willChange: "transform" }}
      >
        <svg
          viewBox={`0 ${VB_TOP} 440 ${290 - VB_TOP + 6}`}
          width={440 * k}
          height={(290 - VB_TOP + 6) * k}
          className="absolute left-0 top-0 overflow-visible"
          style={{ filter: "drop-shadow(10px 16px 13px rgba(0,0,0,0.24)) drop-shadow(2px 3px 2px rgba(0,0,0,0.22))" }}
          aria-hidden
        >
          <defs>
            <linearGradient id="bd-alu" x1="0" y1="0" x2="1" y2="0.6">
              <stop offset="0" stopColor="#b9bdc1" />
              <stop offset="0.25" stopColor="#9da2a7" />
              <stop offset="0.5" stopColor="#c8ccd0" />
              <stop offset="0.75" stopColor="#a4a9ae" />
              <stop offset="1" stopColor="#bcc0c4" />
            </linearGradient>
            <linearGradient id="bd-lip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6c7075" />
              <stop offset="0.55" stopColor="#a7abaf" />
              <stop offset="1" stopColor="#dfe2e4" />
            </linearGradient>
            <linearGradient id="bd-mint" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4fb985" />
              <stop offset="0.4" stopColor="#8ee5b5" />
              <stop offset="1" stopColor="#45a877" />
            </linearGradient>
            <linearGradient id="bd-purple" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5b2f91" />
              <stop offset="0.4" stopColor="#9a6ad0" />
              <stop offset="1" stopColor="#4f2783" />
            </linearGradient>
            {/* brushed aluminium: horizontal hairlines + grain + soft edge bevel */}
            <filter id="bd-surface" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 1.4" numOctaves="2" seed="9" result="brush" />
              <feColorMatrix in="brush" values="0 0 0 0 0.25  0 0 0 0 0.27  0 0 0 0 0.3  0 0 0 0.32 0" result="brushA" />
              <feComposite in="brushA" in2="SourceAlpha" operator="in" result="brushIn" />
              <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="2" result="grain" />
              <feColorMatrix in="grain" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.16 0" result="grainA" />
              <feComposite in="grainA" in2="SourceAlpha" operator="in" result="grainIn" />
              <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
              <feSpecularLighting in="blur" surfaceScale="2.6" specularConstant="0.6" specularExponent="22" lightingColor="#ffffff" result="spec">
                <feDistantLight azimuth="225" elevation="50" />
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="brushIn" />
                <feMergeNode in="grainIn" />
                <feMergeNode in="specIn" />
              </feMerge>
            </filter>
            {/* debossed (pressed-in) stainless letters: dark inner edge top-left,
                light inner edge bottom-right, and a bright lip outside bottom-right */}
            <filter id="bd-deboss" x="-10%" y="-10%" width="120%" height="120%">
              <feOffset in="SourceAlpha" dx="1.8" dy="1.8" result="o1" />
              <feComposite in="SourceAlpha" in2="o1" operator="out" result="innerTL" />
              <feGaussianBlur in="innerTL" stdDeviation="0.7" result="innerTLb" />
              <feFlood floodColor="#2f3236" floodOpacity="0.9" />
              <feComposite in2="innerTLb" operator="in" result="shadow" />
              <feOffset in="SourceAlpha" dx="-1.2" dy="-1.2" result="o2" />
              <feComposite in="SourceAlpha" in2="o2" operator="out" result="innerBR" />
              <feFlood floodColor="#ffffff" floodOpacity="0.55" />
              <feComposite in2="innerBR" operator="in" result="hl" />
              <feOffset in="SourceAlpha" dx="1.2" dy="1.2" result="o3" />
              <feComposite in="o3" in2="SourceAlpha" operator="out" result="lipBR" />
              <feFlood floodColor="#ffffff" floodOpacity="0.85" />
              <feComposite in2="lipBR" operator="in" result="lip" />
              <feMerge>
                <feMergeNode in="lip" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="shadow" />
                <feMergeNode in="hl" />
              </feMerge>
            </filter>
            <linearGradient id="bd-steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8e9398" />
              <stop offset="0.5" stopColor="#b3b7bb" />
              <stop offset="1" stopColor="#8a8f94" />
            </linearGradient>
            <clipPath id="bd-photo">
              <rect x="32" y="48" width="248" height="202" rx="10" />
            </clipPath>
            <linearGradient id="bd-photoShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.4" />
              <stop offset="0.12" stopColor="#000" stopOpacity="0" />
              <stop offset="0.9" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* mint loop: back part (seen above the badge and through the slot) */}
          <path d="M 169,-64 C 160,-20 158,26 176,27 C 194,26 192,-20 183,-64" stroke="url(#bd-mint)" strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M 169,-64 C 160,-20 158,26 176,27 C 194,26 192,-20 183,-64" stroke="#3a9467" strokeOpacity="0.4" strokeWidth="12" fill="none" strokeDasharray="2 4" />
          {/* purple wrapped knot */}
          <rect x="160" y="-156" width="32" height="96" rx="12" fill="url(#bd-purple)" />
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i}>
              <ellipse cx="176" cy={-150 + i * 9.4} rx="16.5" ry="5.2" fill="none" stroke="#3f1d6e" strokeOpacity="0.55" strokeWidth="1.6" />
              <ellipse cx="172" cy={-152 + i * 9.4} rx="9" ry="2.2" fill="#c9a6ee" fillOpacity="0.45" />
            </g>
          ))}

          {/* the aluminium ticket */}
          <path d={path} fill="url(#bd-alu)" fillRule="evenodd" filter="url(#bd-surface)" stroke="#83888d" strokeWidth="0.8" />
          {/* perforation */}
          <line x1="310" y1="18" x2="310" y2="272" stroke="#6c7176" strokeWidth="1.8" strokeDasharray="1.6 5.4" strokeLinecap="round" />
          <line x1="311.5" y1="18" x2="311.5" y2="272" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="1.6 5.4" strokeLinecap="round" />

          {/* recessed photo window */}
          <rect x="27" y="43" width="258" height="212" rx="13" fill="url(#bd-lip)" />
          <rect x="31" y="47" width="250" height="204" rx="11" fill="#26272a" />
          <image href="/slide2/1.jpg" x="32" y="48" width="248" height="202" preserveAspectRatio="xMidYMid slice" clipPath="url(#bd-photo)" />
          <rect x="32" y="48" width="248" height="202" rx="10" fill="url(#bd-photoShade)" />
          <rect x="32" y="48" width="248" height="202" rx="10" fill="none" stroke="#000" strokeOpacity="0.4" strokeWidth="2" />

          {/* mint loop: front strand over the metal into the slot */}
          <path d="M 171,-4 C 169,6 169,14 172,22" stroke="url(#bd-mint)" strokeWidth="11" fill="none" strokeLinecap="round" />

          {/* stub: debossed signature, ABOUT and ME — all kept inside the stub */}
          <g filter="url(#bd-deboss)" fill="url(#bd-steel)">
            <text x="330" y="62" fontSize="21" fontStyle="italic" fontFamily="'Brush Script MT','Segoe Script',cursive" transform="rotate(-12 358 54)">
              Nancy
            </text>
            <text x="327" y="124" fontSize="22" fontWeight="800" textLength="94" lengthAdjust="spacingAndGlyphs" fontFamily="var(--font-inter), Arial, sans-serif">
              ABOUT
            </text>
            <text x="326" y="258" fontSize="104" fontWeight="900" textLength="98" lengthAdjust="spacingAndGlyphs" fontFamily="var(--font-inter), Arial, sans-serif">
              ME
            </text>
          </g>
        </svg>

        {/* grab area = the ticket */}
        <div
          className="pointer-events-auto absolute cursor-grab touch-none active:cursor-grabbing"
          style={{ left: 0, top: -VB_TOP * k, width: 440 * k, height: 290 * k }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          role="button"
          aria-label={t.desk.badgeHint}
        />
        <div className="absolute left-1/2" style={{ top: (290 - VB_TOP) * k + 14, transform: "translateX(-50%)" }}>
          <HoverTag show={hover}>{t.desk.badgeHint} ↓</HoverTag>
        </div>
      </div>
    </div>
  );
}
