"use client";

import { useEffect, useRef } from "react";

// Shows only between 10 Dec and 5 Jan every year.
function isChristmasSeason() {
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 11 && d >= 10) || (m === 0 && d <= 5);
}

const GLYPHS = [
  ...Array(12).fill("❄️"),
  ...Array(3).fill("⭐"),
  ...Array(2).fill("🎄"),
  "🎁",
  ...Array(2).fill("🔔"),
];

type P = { x: number; y: number; size: number; speed: number; sway: number; phase: number; rot: number; rotSpeed: number; glyph: string; alpha: number };

export default function ChristmasFall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isChristmasSeason()) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = window.innerWidth < 768;
    const COUNT = isMobile ? 16 : 34;

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const make = (initial: boolean): P => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : -30,
      size: 12 + Math.random() * 14,
      speed: 0.5 + Math.random() * 1.1,
      sway: 0.4 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      alpha: 0.65 + Math.random() * 0.3,
    });
    const items: P[] = Array.from({ length: COUNT }, () => make(true));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.y += p.speed;
        p.phase += 0.015;
        p.x += Math.sin(p.phase) * p.sway;
        p.rot += p.rotSpeed;
        if (p.y > h + 30) items[i] = make(false);
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.font = p.size + "px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.glyph, 0, 0);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 40 }}
    />
  );
}
