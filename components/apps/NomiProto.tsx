"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import raw from "@/lib/nomiProto.json";

/* The NOMI prototype, running natively on the site.
   Every screen, hotspot, transition and component state was read out of the
   Figma file with Figwright (frames rendered at 2x, reactions with their
   triggers/transitions, and each component variant rendered in place), so it
   plays like the Figma prototype without loading Figma at all.

   Data: lib/nomiProto.json, images: /public/nomi/proto/*.webp */

type Tr = { k: string; d?: string; ms?: number } | null;
type Act =
  | { t: "nav" | "overlay"; to: string; tr: Tr }
  | { t: "change"; inst: string; to: string; tr: Tr }
  | { t: "back" | "close" }
  | { t: "url"; url: string };
type Hot = { x: number; y: number; w: number; h: number; on: "tap" | "drag" | "timer" | "hover"; ms?: number; a: Act[]; inst?: string; state?: string };
type Variant = { img: string; x: number; y: number; w: number; h: number; hot: Hot[] };
type Screen = { name: string; w: number; h: number; img: string; hot: Hot[]; states: Record<string, { initial: string; v: Record<string, Variant> }> };
type Data = { start: string; flows: { name: string; start: string }[]; screens: Record<string, Screen> };

const DATA = raw as unknown as Data;
const SRC = (f: string) => `/nomi/proto/${f}`;
const W = 402;
const H = 874;

export type NomiProtoHandle = { restart: (start?: string) => void };

type Layer = { id: string; key: number; enter?: string; exit?: string; ms: number };

/* CSS keyframes for screen transitions (Figma direction = where the new screen moves) */
function enterAnim(tr: Tr): { enter?: string; exit?: string; ms: number } {
  const ms = tr?.ms ?? 300;
  if (!tr || tr.k === "INSTANT") return { ms: 0 };
  const from: Record<string, string> = { LEFT: "100%,0", RIGHT: "-100%,0", TOP: "0,100%", BOTTOM: "0,-100%" };
  const to: Record<string, string> = { LEFT: "-30%,0", RIGHT: "30%,0", TOP: "0,-30%", BOTTOM: "0,30%" };
  const d = tr.d ?? "LEFT";
  if (tr.k === "MOVE_IN" || tr.k === "SLIDE_IN") return { enter: `np-in(${from[d]})`, ms };
  if (tr.k === "PUSH") return { enter: `np-in(${from[d]})`, exit: `np-out(${to[d].replace("30%", "100%")})`, ms };
  if (tr.k === "MOVE_OUT" || tr.k === "SLIDE_OUT") return { exit: `np-out(${to[d].replace("30%", "100%")})`, ms };
  return { enter: "np-fade", ms }; // DISSOLVE, SMART_ANIMATE → crossfade
}

const NomiProto = forwardRef<NomiProtoHandle, { width: number; start?: string; onScreen?: (name: string) => void }>(
  function NomiProto({ width, start = DATA.start, onScreen }, ref) {
    const k = width / W;
    const [layers, setLayers] = useState<Layer[]>([{ id: start, key: 0, ms: 0 }]);
    const [history, setHistory] = useState<string[]>([start]);
    const [vars, setVars] = useState<Record<string, string>>({}); // inst path → variant id (current screen)
    const [fade, setFade] = useState<Record<string, number>>({}); // inst path → transition ms
    const [flash, setFlash] = useState(0);
    const keyRef = useRef(1);
    const cur = layers[layers.length - 1].id;
    const screen = DATA.screens[cur];

    useEffect(() => onScreen?.(screen?.name ?? ""), [screen, onScreen]);

    const go = useCallback((to: string, tr: Tr, push = true) => {
      if (!DATA.screens[to]) return;
      const anim = enterAnim(tr);
      const key = keyRef.current++;
      setLayers((ls) => {
        const top = ls[ls.length - 1];
        const next: Layer = { id: to, key, enter: anim.enter, ms: anim.ms };
        if (!anim.ms) return [next];
        return [{ ...top, enter: undefined, exit: anim.exit, ms: anim.ms }, next];
      });
      if (anim.ms) setTimeout(() => setLayers((ls) => ls.filter((l) => l.key === key)), anim.ms + 40);
      setHistory((h) => (push ? [...h, to] : h));
      setVars({});
      setFade({});
    }, []);

    const restart = useCallback((s?: string) => {
      const id = s ?? start;
      setLayers([{ id, key: keyRef.current++, ms: 0 }]);
      setHistory([id]);
      setVars({});
    }, [start]);
    useImperativeHandle(ref, () => ({ restart }), [restart]);

    const run = useCallback(
      (acts: Act[]) => {
        for (const a of acts) {
          if (a.t === "nav" || a.t === "overlay") return go(a.to, a.tr);
          if (a.t === "back" || a.t === "close") {
            if (history.length > 1) {
              const h = history.slice(0, -1);
              setHistory(h);
              go(h[h.length - 1], { k: "MOVE_IN", d: "RIGHT", ms: 300 }, false);
            }
            return;
          }
          if (a.t === "url") return void window.open(a.url, "_blank", "noopener");
          if (a.t === "change") {
            setFade((f) => ({ ...f, [a.inst]: a.tr?.k === "INSTANT" ? 0 : a.tr?.ms ?? 250 }));
            setVars((v) => ({ ...v, [a.inst]: a.to }));
          }
        }
      },
      [go, history],
    );

    /* hotspots that are live right now: the screen's own (filtered by the current
       state of the instance they belong to) + those of every active variant */
    const live = useMemo(() => {
      if (!screen) return [] as Hot[];
      const stateOf = (p: string) => vars[p] ?? screen.states[p]?.initial;
      const base = screen.hot.filter((h) => !h.inst || stateOf(h.inst) === h.state);
      const extra = Object.entries(vars).flatMap(([p, vid]) => screen.states[p]?.v[vid]?.hot ?? []);
      return [...base, ...extra];
    }, [screen, vars]);

    // timers (AFTER_TIMEOUT)
    useEffect(() => {
      const ts = live.filter((h) => h.on === "timer").map((h) => setTimeout(() => run(h.a), h.ms ?? 800));
      return () => ts.forEach(clearTimeout);
    }, [live, run]);

    // preload the screens (and states) one tap away, then everything else when idle
    useEffect(() => {
      if (!screen) return;
      const next = new Set<string>();
      for (const h of [...screen.hot, ...Object.values(screen.states).flatMap((s) => Object.values(s.v).flatMap((v) => v.hot))])
        for (const a of h.a) if ((a.t === "nav" || a.t === "overlay") && DATA.screens[a.to]) next.add(SRC(DATA.screens[a.to].img));
      Object.values(screen.states).forEach((s) => Object.values(s.v).forEach((v) => next.add(SRC(v.img))));
      next.forEach((u) => { const i = new Image(); i.src = u; });
    }, [screen]);
    useEffect(() => {
      const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500));
      idle(() => Object.values(DATA.screens).forEach((s) => { const i = new Image(); i.src = SRC(s.img); }));
    }, []);

    // pointer → tap or drag on a hotspot
    const press = useRef<{ x: number; y: number; h: Hot } | null>(null);
    const down = (h: Hot) => (e: React.PointerEvent) => { press.current = { x: e.clientX, y: e.clientY, h }; };
    const up = (h: Hot) => (e: React.PointerEvent) => {
      const p = press.current;
      press.current = null;
      if (!p || p.h !== h) return;
      const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y) > 18;
      if (h.on === "drag" ? true : !moved) run(h.a); // drag hotspots also accept a tap
      e.stopPropagation();
    };

    if (!screen) return null;
    const renderScreen = (l: Layer, top: boolean) => {
      const s = DATA.screens[l.id];
      const anim = l.enter ? parseAnim(l.enter) : l.exit ? parseAnim(l.exit) : null;
      return (
        <div
          key={l.key}
          className="absolute left-0 top-0 overflow-hidden"
          style={{
            width: W,
            height: H,
            zIndex: top ? 2 : 1,
            animation: anim ? `${anim.name} ${l.ms}ms cubic-bezier(.2,.7,.2,1) both` : undefined,
            ["--np-x" as string]: anim?.x,
            ["--np-y" as string]: anim?.y,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SRC(s.img)} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
          {top &&
            Object.entries(vars).map(([p, vid]) => {
              const v = s.states[p]?.v[vid];
              if (!v) return null;
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p + vid}
                  src={SRC(v.img)}
                  alt=""
                  draggable={false}
                  className="absolute select-none"
                  style={{ left: v.x, top: v.y, width: v.w, height: v.h, animation: fade[p] ? `np-fade ${fade[p]}ms ease-out both` : undefined }}
                />
              );
            })}
        </div>
      );
    };

    return (
      <div className="absolute inset-0 overflow-hidden bg-[#F4F2EC]" style={{ touchAction: "pan-y" }}>
        <style>{`
          @keyframes np-fade { from { opacity: 0 } to { opacity: 1 } }
          @keyframes np-in { from { transform: translate(var(--np-x), var(--np-y)) } to { transform: none } }
          @keyframes np-out { from { transform: none } to { transform: translate(var(--np-x), var(--np-y)) } }
          @keyframes np-flash { 0%,100% { opacity: 0 } 30% { opacity: 1 } }
        `}</style>
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: W, height: H, transform: `scale(${k})` }}
          onPointerUp={() => setFlash((f) => f + 1)} // tapped outside any hotspot → show where you can tap
        >
          {layers.map((l, i) => renderScreen(l, i === layers.length - 1))}
          <div className="absolute inset-0 z-[3]" style={{ pointerEvents: layers.length > 1 ? "auto" : "none" }} />
          <div className="absolute inset-0 z-[4]" key={cur}>
            {live.map((h, i) =>
              h.on === "timer" ? null : (
                <button
                  key={i}
                  type="button"
                  aria-label="hotspot"
                  className="absolute cursor-pointer rounded-[6px] outline-none"
                  style={{ left: h.x, top: h.y, width: h.w, height: h.h }}
                  onPointerDown={down(h)}
                  onPointerUp={up(h)}
                >
                  {flash > 0 && (
                    <span key={flash} className="pointer-events-none absolute inset-0 rounded-[6px] bg-[#4f7cff]/25 ring-1 ring-[#4f7cff]/60" style={{ animation: "np-flash 700ms ease-out both" }} />
                  )}
                </button>
              ),
            )}
          </div>
        </div>
      </div>
    );
  },
);

function parseAnim(s: string) {
  const m = s.match(/^(np-[a-z]+)(?:\(([^,]+),([^)]+)\))?$/);
  if (!m) return null;
  return { name: m[1], x: m[2] ?? "0", y: m[3] ?? "0" };
}

export default NomiProto;
export const NOMI_FLOWS = DATA.flows;
