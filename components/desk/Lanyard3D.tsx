"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { HoverTag } from "./shared";
import LanyardCore from "./LanyardCore";

/* The work badge as a real 3D lanyard (three.js, ported from React Bits).
   The card faces are our aluminium tear-off ticket, painted onto canvases:
   front = photo window + debossed "ABOUT / ME" stub, back = name card.
   - it drops in on load and swings on a lime strap
   - grab and drag it around; a quick tap flips it over
   - pull it far down and let go → About page
   Positioned in desk-stage pixels: (x, y) = top-left of the card at rest. */

const CARD = [2.4, 1.58]; // must match CARD_SIZES.ticket in LanyardCore
const BOX_W = 680; // canvas box, stage px
const BOX_H = 1240;
const BOX_TOP = -300; // starts above the stage so the strap always comes in from off-screen
const PULL = 1.25; // world units dragged down before it counts as "pull" (~150 px)

/* ------------------------------------------------------------ face painting */

const S = 3; // canvas px per ticket unit (ticket is 440 × 290 units)
const TW = 440, TH = 290;

function aluminium(ctx: CanvasRenderingContext2D) {
  const g = ctx.createLinearGradient(0, 0, TW, TH * 0.6);
  g.addColorStop(0, "#c3c7cb");
  g.addColorStop(0.25, "#a6abb0");
  g.addColorStop(0.5, "#d2d6d9");
  g.addColorStop(0.75, "#adb2b7");
  g.addColorStop(1, "#c6cace");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TW, TH);
  // brushed hairlines
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 520; i++) {
    const y = rnd() * TH;
    ctx.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.05 + rnd() * 0.12})` : `rgba(40,44,50,${0.03 + rnd() * 0.08})`;
    ctx.fillRect(rnd() * TW * 0.4 - 40, y, TW * (0.5 + rnd() * 0.8), 0.35 + rnd() * 0.4);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* pressed-in stainless text: dark edge top-left, light edge bottom-right */
function deboss(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.translate(1.1, 1.1);
  draw();
  ctx.translate(-2.2, -2.2);
  ctx.fillStyle = "rgba(40,43,47,0.85)";
  draw();
  ctx.translate(1.1, 1.1);
  const g = ctx.createLinearGradient(0, 0, TW, TH);
  g.addColorStop(0, "#8e9398");
  g.addColorStop(0.5, "#b3b7bb");
  g.addColorStop(1, "#8a8f94");
  ctx.fillStyle = g;
  draw();
  ctx.restore();
}

function canvasFor() {
  const c = document.createElement("canvas");
  c.width = TW * S;
  c.height = TH * S;
  const ctx = c.getContext("2d")!;
  ctx.scale(S, S);
  return { c, ctx };
}

function paintFront(photo: HTMLImageElement | null, font: string) {
  const { c, ctx } = canvasFor();
  aluminium(ctx);

  // perforation between ticket and stub
  for (let y = 14; y < TH - 10; y += 7) {
    ctx.fillStyle = "rgba(90,95,100,0.9)";
    ctx.beginPath();
    ctx.arc(310, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.arc(311.3, y + 0.6, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // recessed photo window
  const lip = ctx.createLinearGradient(0, 43, 0, 255);
  lip.addColorStop(0, "#6c7075");
  lip.addColorStop(0.55, "#a7abaf");
  lip.addColorStop(1, "#e3e6e8");
  ctx.fillStyle = lip;
  roundRect(ctx, 27, 43, 258, 212, 13);
  ctx.fill();
  ctx.fillStyle = "#26272a";
  roundRect(ctx, 31, 47, 250, 204, 11);
  ctx.fill();
  ctx.save();
  roundRect(ctx, 32, 48, 248, 202, 10);
  ctx.clip();
  if (photo) {
    const k = Math.max(248 / photo.width, 202 / photo.height);
    const w = photo.width * k, h = photo.height * k;
    ctx.drawImage(photo, 32 + (248 - w) / 2, 48 + (202 - h) / 2, w, h);
  }
  const shade = ctx.createLinearGradient(0, 48, 0, 250);
  shade.addColorStop(0, "rgba(0,0,0,0.4)");
  shade.addColorStop(0.12, "rgba(0,0,0,0)");
  shade.addColorStop(0.9, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(255,255,255,0.2)");
  ctx.fillStyle = shade;
  ctx.fillRect(32, 48, 248, 202);
  ctx.restore();
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 2;
  roundRect(ctx, 32, 48, 248, 202, 10);
  ctx.stroke();

  // stub: signature, ABOUT, ME
  deboss(ctx, () => {
    ctx.save();
    ctx.translate(358, 54);
    ctx.rotate((-12 * Math.PI) / 180);
    ctx.font = "italic 22px 'Brush Script MT','Segoe Script',cursive";
    ctx.fillText("Nancy", -28, 8);
    ctx.restore();
  });
  deboss(ctx, () => {
    ctx.font = `800 22px ${font}`;
    const w = ctx.measureText("ABOUT").width;
    ctx.save();
    ctx.translate(327, 124);
    ctx.scale(94 / w, 1);
    ctx.fillText("ABOUT", 0, 0);
    ctx.restore();
  });
  deboss(ctx, () => {
    ctx.font = `900 104px ${font}`;
    const w = ctx.measureText("ME").width;
    ctx.save();
    ctx.translate(326, 258);
    ctx.scale(98 / w, 1);
    ctx.fillText("ME", 0, 0);
    ctx.restore();
  });
  return c.toDataURL("image/png");
}

function paintBack(font: string) {
  const { c, ctx } = canvasFor();
  aluminium(ctx);
  deboss(ctx, () => {
    ctx.font = `900 64px ${font}`;
    ctx.fillText("NANXI DAO", 30, 128);
  });
  deboss(ctx, () => {
    ctx.font = `600 17px ${font}`;
    ctx.fillText("UI/UX & INDUSTRIAL DESIGNER", 32, 160);
  });
  deboss(ctx, () => {
    ctx.font = `500 13px ${font}`;
    ctx.fillText("PORTFOLIO — 2026", 32, 258);
    const w = ctx.measureText("PULL DOWN ↓").width;
    ctx.fillText("PULL DOWN ↓", TW - 30 - w, 258);
  });
  // engraved hairline
  ctx.fillStyle = "rgba(60,64,70,0.5)";
  ctx.fillRect(32, 186, TW - 64, 1);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(32, 187, TW - 64, 1);
  return c.toDataURL("image/png");
}

/* ------------------------------------------------------------------ badge */

export default function Lanyard3D({ x, y, width = 300 }: { x: number; y: number; width?: number }) {
  const { t } = useLang();
  const router = useRouter();
  const [faces, setFaces] = useState<{ front: string; back: string } | null>(null);
  const [hover, setHover] = useState(false);
  const gone = useRef(false);

  useEffect(() => {
    let alive = true;
    const font = getComputedStyle(document.body).fontFamily || "Arial, sans-serif";
    const photo = new Image();
    const done = () => {
      if (!alive) return;
      setFaces({ front: paintFront(photo.naturalWidth ? photo : null, font), back: paintBack(font) });
    };
    photo.onload = photo.onerror = () => {
      (document.fonts?.ready ?? Promise.resolve()).then(done);
    };
    photo.src = "/slide2/1.jpg";
    return () => {
      alive = false;
    };
  }, []);

  const onRelease = useCallback(
    ({ drop, tapped }: { drop: number; tapped: boolean }) => {
      if (tapped || gone.current || drop < PULL) return;
      gone.current = true;
      setTimeout(() => router.push("/about"), 280);
    },
    [router],
  );

  const cardH = (width * CARD[1]) / CARD[0];
  const left = x + width / 2 - BOX_W / 2;
  // LanyardCore puts the card top at BOX_H * mix(0.12, 0.42, strapLength)
  const strapLength = Math.min(1, Math.max(0, ((y - BOX_TOP) / BOX_H - 0.12) / 0.3));
  const size = cardH / BOX_H;

  return (
    <>
      {faces && (
        <LanyardCore
          strapImage={undefined}
          frontImage={faces.front}
          backImage={faces.back}
          orientation="ticket"
          cardColor="#b4b8bc"
          finish="glossy"
          cornerRadius={0.12}
          size={size}
          strapLength={strapLength}
          strapColor="#a6cf1f"
          strapWidth={0.75}
          metal="silver"
          gravity={1}
          damping={0.5}
          elasticity={0.55}
          breeze={0.35}
          onHover={setHover}
          onRelease={onRelease}
          className="absolute"
          style={{ left, top: BOX_TOP, width: BOX_W, height: BOX_H, zIndex: 30 }}
        />
      )}
      <div className="pointer-events-none absolute z-30" style={{ left: x + width / 2, top: y + cardH + 26, transform: "translateX(-50%)" }}>
        <HoverTag show={hover}>{t.desk.badgeHint} ↓</HoverTag>
      </div>
    </>
  );
}
