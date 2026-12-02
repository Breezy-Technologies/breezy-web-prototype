"use client";
// The choice before comps open (brought back from the report sheet's "Let AI do the
// work" stage, as a modal over the map): the AI picks the strongest comps, or the agent
// comps by hand. "Get comps" runs by itself after AUTO_MS unless the pointer rests on
// it (the fill shows the countdown and pauses with it). Escape / the backdrop cancel.
// 1 Dec review (James / Ann): "I wouldn't know what I'll comp myself means". Each option
// is now a card that says what it does, how long it takes and what you keep control of,
// and the title sells the time saved. `ChoiceOptions` is shared with the report sheet.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const AUTO_MS = 6700;
const INK = "rgb(17,16,16)", MUTED = "rgb(98,90,89)";
const AI_GRAD = "linear-gradient(89.442deg,rgb(84,55,157) 0.06%,rgb(142,67,158) 97.94%)";

const Spark = ({ s = 14 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z" /></svg>;

/** The headline and the two option cards: AI (recommended, auto-runs) and by hand. */
export function ChoiceOptions({ addr, onAi, onManual, paused, setPaused, autoMs = AUTO_MS, big }: {
  addr?: string; onAi: () => void; onManual: () => void; paused: boolean; setPaused: (p: boolean) => void; autoMs?: number; big?: boolean;
}) {
  const card: React.CSSProperties = { flex: "1 1 240px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12, padding: 18, borderRadius: 20, textAlign: "left", boxSizing: "border-box" };
  const point = (ic: string, t: string, c: string) => (
    <span style={{ display: "flex", alignItems: "flex-start", gap: 8, font: "400 13px/18px var(--font-sans)", color: MUTED }}>
      <i className={`ph-bold ${ic}`} style={{ flex: "none", marginTop: 2, fontSize: 13, color: c }} />{t}
    </span>
  );
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
        <span style={{ font: `300 ${big ? 40 : 34}px/${big ? 48 : 42}px var(--font-sans)`, letterSpacing: "-.01em", color: INK }}>Let AI do the work</span>
        <span style={{ maxWidth: 460, font: "400 16px/22px var(--font-sans)", color: "rgb(77,71,69)", textWrap: "balance" } as React.CSSProperties}>
          Comping by hand takes hours. Breezy&apos;s AI does it in seconds{addr ? <> for <b style={{ fontWeight: 700, color: INK }}>{addr}</b></> : null}, and you stay in control.
        </span>
      </div>
      <div style={{ alignSelf: "stretch", display: "flex", gap: 12, flexWrap: "wrap" }}>
        {/* AI: recommended */}
        <div style={{ ...card, background: "linear-gradient(160deg,rgba(84,55,157,.07),rgba(142,67,158,.04))", boxShadow: "inset 0 0 0 1.5px rgba(112,61,158,.32)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 28, height: 28, borderRadius: 9999, background: AI_GRAD, color: "rgb(253,252,252)", display: "flex", alignItems: "center", justifyContent: "center" }}><Spark s={13} /></span>
            <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>AI comps</span>
            <span style={{ marginLeft: "auto", height: 22, padding: "0 8px", borderRadius: 9999, background: "rgba(112,61,158,.12)", display: "flex", alignItems: "center", font: "700 11px/14px var(--font-sans)", color: "rgb(98,55,150)" }}>Recommended</span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {point("ph-lightning", "Ready in seconds", "rgb(112,61,158)")}
            {point("ph-magnifying-glass", "Searches recent sales nearby and matches size, beds, baths, lot and age", "rgb(112,61,158)")}
            {point("ph-sliders-horizontal", "Ranks the strongest comps and prices the home. Add or exclude any after", "rgb(112,61,158)")}
          </span>
          <button data-tour="comps-go" onClick={onAi} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            style={{ marginTop: "auto", position: "relative", width: "100%", height: 46, overflow: "hidden", border: "none", borderRadius: 9999, background: "rgb(18,18,18)", font: "700 15px/20px var(--font-sans)", color: "rgb(253,252,252)", cursor: "pointer", whiteSpace: "nowrap" }}>
            {/* auto-run countdown fill */}
            <span style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", background: AI_GRAD, animation: `gcFill ${autoMs}ms linear both`, animationPlayState: paused ? "paused" : "running" }} />
            <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Spark />Get comps</span>
          </button>
        </div>
        {/* By hand */}
        <div style={{ ...card, background: "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.12)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 28, height: 28, borderRadius: 9999, background: "rgb(245,240,238)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-hand-pointing" style={{ fontSize: 14, color: INK }} /></span>
            <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>Comp it yourself</span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {point("ph-funnel", "You set the filters: status, price, beds, size, lot", MUTED)}
            {point("ph-circle-dashed", "Pick the area: a radius, or draw your own shape", MUTED)}
            {point("ph-check-square", "Choose which sales count. Takes longer, full control", MUTED)}
          </span>
          <button onClick={onManual} className="btn-soft" style={{ marginTop: "auto", width: "100%", height: 46, padding: "0 20px", border: "none", borderRadius: 9999, background: "rgb(245,240,238)", font: "700 15px/20px var(--font-sans)", color: INK, cursor: "pointer", whiteSpace: "nowrap" }}>I&apos;ll comp myself</button>
        </div>
      </div>
    </>
  );
}

export function CompsChoice({ addr, onAi, onManual, onCancel }: { addr: string; onAi: () => void; onManual: () => void; onCancel: () => void }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(AUTO_MS), at = useRef(0);
  const done = useRef(false);
  const go = (f: () => void) => { if (done.current) return; done.current = true; f(); };
  useEffect(() => {
    if (paused) return;
    at.current = Date.now();
    const t = setTimeout(() => go(onAi), left.current);
    return () => { clearTimeout(t); left.current = Math.max(0, left.current - (Date.now() - at.current)); };
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); go(onCancel); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <div onClick={() => go(onCancel)} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(23,17,16,.28)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="How do you want to comp?" onClick={e => e.stopPropagation()}
        style={{ position: "relative", width: 640, maxWidth: "100%", maxHeight: "calc(100vh - 32px)", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, padding: "32px 28px 28px", borderRadius: 28, background: "rgb(253,252,252)", boxShadow: "0 24px 60px rgba(30,18,12,.22)", animation: "riseIn .26s cubic-bezier(.2,.8,.2,1) both" }}>
        <button onClick={() => go(onCancel)} aria-label="Close" className="btn-ghost" style={{ position: "absolute", right: 16, top: 16, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-x" /></button>
        <span style={{ flex: "none", width: 104, height: 104, borderRadius: 8, background: "url('/iso/sparkle.gif') center/cover no-repeat" }} />
        <ChoiceOptions addr={addr} onAi={() => go(onAi)} onManual={() => go(onManual)} paused={paused} setPaused={setPaused} />
      </div>
    </div>,
    document.body,
  );
}
