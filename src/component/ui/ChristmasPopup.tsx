"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

function isChristmasSeason() {
  const now = new Date();
  const m = now.getMonth();
  const d = now.getDate();
  return (m === 11 && d >= 10) || (m === 0 && d <= 5);
}

export default function ChristmasPopup() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isChristmasSeason()) return;
    try {
      if (sessionStorage.getItem("xmasPopupSeen") === "1") return;
    } catch {}
    const t = setTimeout(() => {
      setOpen(true);
      requestAnimationFrame(() => setVisible(true));
      try { sessionStorage.setItem("xmasPopupSeen", "1"); } catch {}
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setTimeout(() => setOpen(false), 250);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Merry Christmas"
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        opacity: visible ? 1 : 0,
        transition: "opacity 250ms ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-white text-center shadow-2xl overflow-hidden"
        style={{
          transform: visible ? "scale(1)" : "scale(0.94)",
          transition: "transform 250ms ease",
        }}
      >
        <div className="bg-gradient-to-r from-[#8f0f24] via-[#b3122b] to-[#8f0f24] px-6 pt-8 pb-6 text-white">
          <div className="text-4xl mb-2">🎄 🎁 🔔</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-wide text-[#f5c518]">
            Merry Christmas!
          </h2>
          <p className="mt-1 text-sm text-white/90">from all of us at Feet By Foot</p>
        </div>

        <div className="px-6 py-6">
          <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
            Wishing you and your family a season full of warmth, joy and happiness.
            Thank you for being part of the Feet By Foot family. May your Christmas be
            cozy, from your head to your toes! 🎅
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/gifts"
              onClick={close}
              className="inline-block rounded bg-[#f5c518] px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-black hover:bg-[#e0b30f] transition-colors"
            >
              Shop Gift Packs
            </Link>
            <button
              type="button"
              onClick={close}
              className="inline-block rounded border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 h-8 w-8 flex items-center justify-center rounded-full bg-white/20 text-white text-xl leading-none hover:bg-white/30"
        >
          ×
        </button>
      </div>
    </div>
  );
}
