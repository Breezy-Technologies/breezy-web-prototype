"use client";
// A returning user who never built a Market Radar (mobile: "Returning user, Market Radar
// prompt"): on Home, an invitation to pick the signals Breezy watches. Personalize opens the
// onboarding's builder in its returning mode (no sign-up), which comes back to Home.
import { useEffect } from "react";

export function RadarPrompt({ area, onGo, onClose }: { area: string; onGo: () => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(23,17,16,.24)", animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="Personalize your Market Radar" onClick={e => e.stopPropagation()}
        style={{ position: "absolute", left: "50%", top: "50%", width: 440, maxWidth: "calc(100vw - 32px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "28px 28px 22px", borderRadius: 28, background: "var(--paper)", boxShadow: "0 24px 70px rgba(30,18,12,.28)", textAlign: "center", animation: "bzModalIn .4s cubic-bezier(.2,.8,.2,1) both" }}>
        <img src="/iso/radar-clear.webp" alt="" style={{ width: 128, height: 128 }} />
        <span style={{ font: "300 30px/36px var(--font-sans)", letterSpacing: "-.02em" }}>Personalize your Market Radar</span>
        <span style={{ font: "400 15px/22px var(--font-sans)", color: "var(--fg-2)", textWrap: "pretty" } as React.CSSProperties}>
          Pick the opportunities Breezy should watch for you in {area}. It takes a minute, and your For you feed follows it.
        </span>
        <button className="btn-dark" style={{ alignSelf: "stretch", height: 52, marginTop: 6 }} onClick={onGo}>Personalize my radar</button>
        <button className="btn-ghost" style={{ font: "400 14px/18px var(--font-sans)", color: "var(--fg-2)" }} onClick={onClose}>Not now</button>
      </div>
    </div>
  );
}
