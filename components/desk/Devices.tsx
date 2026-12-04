"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { HoverTag, softShadow } from "./shared";

/* iPad (live TV-static screen) with an iPhone lying on it.
   - iPad: hover → lifts a little; click → plays the UI motion video (modal).
   - iPhone: hover → screen wakes up; click → jumps to the App projects. */

export const UI_VIDEO = "/videos/ui-reel.mp4"; // drop the UI video here

const PAD_W = 440, PAD_H = 300;
const PHONE_W = 120, PHONE_H = 244;

/* animated static noise, never a still image */
function Static() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = (c.width = 300), h = (c.height = 200);
    const img = ctx.createImageData(w, h);
    const buf = new Uint32Array(img.data.buffer);
    // pre-baked noise pool; each frame reads it from a random offset (cheap)
    const pool = new Uint32Array(w * h * 2);
    for (let i = 0; i < pool.length; i++) {
      const v = (Math.random() * 255) | 0;
      const g = v > 140 ? 235 : v > 70 ? 150 : 55; // three-tone grain like a dead channel
      pool[i] = (255 << 24) | (g << 16) | (g << 8) | g;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < 1000 / 24) return;
      last = now;
      const off = (Math.random() * w * h) | 0;
      buf.set(pool.subarray(off, off + w * h));
      ctx.putImageData(img, 0, 0);
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" style={{ imageRendering: "pixelated" }} />;
}

function VideoModal({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return createPortal(
    <motion.div
      className="fixed inset-0 z-[500] grid place-items-center bg-black/80 p-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-lenis-prevent
    >
      <motion.div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl"
        initial={{ scale: 0.94, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        {missing ? (
          <div className="grid aspect-video place-items-center text-white/70">{t.desk.videoMissing}</div>
        ) : (
          <video src={UI_VIDEO} controls autoPlay playsInline className="block aspect-video w-full" onError={() => setMissing(true)} />
        )}
        <button onClick={onClose} className="label absolute right-4 top-4 rounded-full bg-white/15 px-3 py-1.5 text-white hover:bg-white/25">
          {t.desk.close} ✕
        </button>
      </motion.div>
    </motion.div>,
    document.body
  );
}

export default function Devices({ padX, padY, phoneX, phoneY }: { padX: number; padY: number; phoneX: number; phoneY: number }) {
  const { t } = useLang();
  const [padHover, setPadHover] = useState(false);
  const [phoneHover, setPhoneHover] = useState(false);
  const [video, setVideo] = useState(false);

  const router = useRouter();
  const openApps = () => router.push("/apps");

  return (
    <>
      {/* ---------------- iPad */}
      <motion.div
        className="absolute cursor-pointer"
        style={{ left: padX - PAD_W / 2, top: padY - PAD_H / 2, width: PAD_W, height: PAD_H, rotate: 13 }}
        animate={{ y: padHover ? -9 : 0, x: padHover ? -3 : 0, scale: padHover ? 1.015 : 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        onPointerEnter={() => setPadHover(true)}
        onPointerLeave={() => setPadHover(false)}
        onClick={() => setVideo(true)}
        role="button"
        aria-label={t.desk.ipadHint}
      >
        {/* aluminium edge */}
        <div
          className="absolute inset-0 rounded-[30px] transition-shadow duration-300"
          style={{ background: "linear-gradient(135deg,#d9dbde,#a9adb2 45%,#e6e7e9 70%,#9ea2a7)", boxShadow: softShadow(padHover ? 14 : 0) }}
        />
        {/* black glass front */}
        <div className="absolute inset-[2.5px] rounded-[28px] bg-[#0b0b0c]">
          <div className="absolute left-1/2 top-[7px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#1d2430] ring-1 ring-[#2a3342]" />
          {/* screen */}
          <div className="absolute inset-[15px] overflow-hidden rounded-[14px] bg-[#888]">
            <Static />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.35)_100%)]" />
          </div>
          {/* glass reflection */}
          <div className="pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(125deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.04)_30%,rgba(255,255,255,0)_45%)]" />
        </div>
        <div className="absolute left-1/2 top-full mt-5" style={{ transform: "translateX(-50%) rotate(-13deg)" }}>
          <HoverTag show={padHover && !phoneHover}>{t.desk.ipadHint}</HoverTag>
        </div>
      </motion.div>

      {/* ---------------- iPhone (sibling, so hovering it doesn't lift the iPad) */}
      <motion.div
        className="absolute cursor-pointer"
        style={{ left: phoneX - PHONE_W / 2, top: phoneY - PHONE_H / 2, width: PHONE_W, height: PHONE_H, rotate: -4 }}
        animate={{ y: phoneHover ? -6 : padHover ? -9 : 0, x: padHover && !phoneHover ? -3 : 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 20 }}
        onPointerEnter={() => setPhoneHover(true)}
        onPointerLeave={() => setPhoneHover(false)}
        onClick={openApps}
        role="button"
        aria-label={t.desk.phoneHint}
      >
        {/* titanium frame */}
        <div
          className="absolute inset-0 rounded-[24px]"
          style={{ background: "linear-gradient(140deg,#5d5f63,#2b2c2f 40%,#6b6d71 65%,#26272a)", boxShadow: softShadow(phoneHover ? 10 : 2) }}
        />
        <div className="absolute inset-[2px] overflow-hidden rounded-[22px] bg-[#050505]">
          <div className="absolute inset-[5px] overflow-hidden rounded-[18px] bg-[#0d0d0f]">
            {/* screen: off → wakes on hover */}
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: phoneHover ? 1 : 0 }}
              transition={{ duration: phoneHover ? 0.35 : 0.6 }}
              style={{ background: "radial-gradient(120% 80% at 30% 15%, #ffb38a 0%, #ff6a3d 28%, #6b3cff 62%, #1a1440 100%)" }}
            >
              <div className="absolute inset-x-0 top-9 text-center text-white">
                <div className="text-[9px] font-medium opacity-80">Friday, 5 December</div>
                <div className="text-[38px] font-semibold leading-none tracking-[-0.03em]">9:41</div>
              </div>
              <div className="absolute inset-x-3 bottom-8 grid grid-cols-4 gap-1.5">
                {["#fff", "#ffe2d1", "#d9ccff", "#ffd27a", "#bdf2d5", "#fff", "#ffc1e3", "#cfe6ff"].map((c, i) => (
                  <div key={i} className="aspect-square rounded-[6px] shadow-sm" style={{ background: c, opacity: 0.9 }} />
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-3 text-center text-[8px] font-medium text-white/85">{t.desk.apps}</div>
            </motion.div>
            {/* screen glow onto the glass */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(130deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_40%)]" />
          </div>
          {/* dynamic island */}
          <div className="absolute left-1/2 top-[11px] h-[11px] w-[36px] -translate-x-1/2 rounded-full bg-black" />
        </div>
        {/* light spill onto the iPad when lit */}
        <motion.div
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] blur-xl"
          animate={{ opacity: phoneHover ? 0.55 : 0 }}
          style={{ background: "radial-gradient(closest-side, rgba(255,120,80,0.7), rgba(107,60,255,0.3), transparent)" }}
        />
        <div className="absolute left-1/2 top-full mt-4" style={{ transform: "translateX(-50%) rotate(4deg)" }}>
          <HoverTag show={phoneHover}>{t.desk.phoneHint}</HoverTag>
        </div>
      </motion.div>

      <AnimatePresence>{video && <VideoModal onClose={() => setVideo(false)} />}</AnimatePresence>
    </>
  );
}
