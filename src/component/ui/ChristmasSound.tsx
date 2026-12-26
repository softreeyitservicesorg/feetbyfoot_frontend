"use client";

import { useEffect, useRef, useState } from "react";

const VOL = 0.05; // master volume (0 to 1). Very low on purpose.
const BEAT = 0.42; // seconds per beat
const GAP = 6; // seconds of silence between loops

function isChristmasSeason() {
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 11 && d >= 10) || (m === 0 && d <= 5);
}

const C = 523.25, D = 587.33, E = 659.25, F = 698.46, G = 783.99;
// Jingle Bells chorus (public domain tune), [frequency, beats]
const MELODY: [number, number][] = [
  [E, 1], [E, 1], [E, 2],
  [E, 1], [E, 1], [E, 2],
  [E, 1], [G, 1], [C, 1.5], [D, 0.5],
  [E, 4],
  [F, 1], [F, 1], [F, 1.5], [F, 0.5],
  [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5],
  [E, 1], [D, 1], [D, 1], [E, 1],
  [D, 2], [G, 2],
];
const TOTAL = MELODY.reduce((a, n) => a + n[1], 0) * BEAT;

function bell(ctx: AudioContext, out: AudioNode, freq: number, t: number, dur: number) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.9, t + 0.01);
  env.gain.exponentialRampToValueAtTime(0.001, t + Math.max(dur * 1.6, 0.5));
  env.connect(out);
  const o1 = ctx.createOscillator();
  o1.type = "sine";
  o1.frequency.value = freq;
  o1.connect(env);
  const g2 = ctx.createGain();
  g2.gain.value = 0.25;
  g2.connect(env);
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = freq * 2.76;
  o2.connect(g2);
  const end = t + Math.max(dur * 1.6, 0.5) + 0.1;
  o1.start(t); o2.start(t);
  o1.stop(end); o2.stop(end);
}

export default function ChristmasSound() {
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(true);
  const mutedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nextRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    if (ctxRef.current) {
      ctxRef.current.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx: AudioContext = new AC();
    const master = ctx.createGain();
    master.gain.value = mutedRef.current ? 0 : VOL;
    master.connect(ctx.destination);
    ctxRef.current = ctx;
    masterRef.current = master;
    nextRef.current = ctx.currentTime + 0.3;
    ctx.resume().catch(() => {});
    timerRef.current = setInterval(() => {
      if (ctx.state !== "running") return;
      if (nextRef.current - ctx.currentTime < 2) {
        let t = nextRef.current;
        for (const [f, b] of MELODY) {
          bell(ctx, master, f, t, b * BEAT);
          t += b * BEAT;
        }
        nextRef.current += TOTAL + GAP;
      }
    }, 400);
  };

  useEffect(() => {
    if (!isChristmasSeason()) return;
    try { mutedRef.current = localStorage.getItem("xmasSound") === "off"; } catch {}
    setOn(!mutedRef.current);
    setReady(true);

    const gesture = () => {
      if (!mutedRef.current) start();
      if (ctxRef.current) {
        window.removeEventListener("pointerdown", gesture);
        window.removeEventListener("keydown", gesture);
        window.removeEventListener("touchstart", gesture);
      }
    };
    window.addEventListener("pointerdown", gesture);
    window.addEventListener("keydown", gesture);
    window.addEventListener("touchstart", gesture);

    const onVis = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      if (document.hidden) ctx.suspend().catch(() => {});
      else if (!mutedRef.current) ctx.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      window.removeEventListener("pointerdown", gesture);
      window.removeEventListener("keydown", gesture);
      window.removeEventListener("touchstart", gesture);
      document.removeEventListener("visibilitychange", onVis);
      if (timerRef.current) clearInterval(timerRef.current);
      ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  const toggle = () => {
    const muted = !mutedRef.current;
    mutedRef.current = muted;
    try { localStorage.setItem("xmasSound", muted ? "off" : "on"); } catch {}
    setOn(!muted);
    if (!muted) start();
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : VOL, ctx.currentTime, 0.05);
  };

  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? "Turn Christmas music off" : "Turn Christmas music on"}
      title={on ? "Christmas music: on (click to mute)" : "Christmas music: off"}
      style={{
        position: "fixed", left: 12, bottom: 12, zIndex: 41,
        width: 38, height: 38, borderRadius: "50%", border: "1px solid #e5e5e5",
        background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,.15)",
        fontSize: 18, lineHeight: "36px", textAlign: "center", cursor: "pointer", padding: 0,
      }}
    >
      {on ? "🔔" : "🔕"}
    </button>
  );
}
