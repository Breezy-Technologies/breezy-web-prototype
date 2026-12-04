"use client";
// The choice before comps open (brought back from the report sheet's "Let AI do the
// work" stage, as a modal over the map): the AI picks the strongest comps, or the agent
// comps by hand. "Get comps" runs by itself after AUTO_MS unless the pointer rests on
// it (the fill shows the countdown and pauses with it). Escape / the backdrop cancel.
// 1 Dec review (James / Ann): "I wouldn't know what I'll comp myself means", so each option
// says what it does. 2 Dec design sync: two option cards read like a paywall. 4 Dec (William):
// the headline is about AI comps, so AI is the one main action (it still auto-runs) and comping
// by hand is a quiet secondary button under it. The hand icon read as a rude gesture: sliders.
// `ChoiceOptions` is shared with the report sheet.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const AUTO_MS = 6700;
const INK = "rgb(17,16,16)", MUTED = "rgb(98,90,89)";
const AI_GRAD = "linear-gradient(89.442deg,rgb(84,55,157) 0.06%,rgb(142,67,158) 97.94%)";

const Spark = ({ s = 14 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z" /></svg>;

/** The headline, AI comps as the one main action (auto-runs), comping by hand as a quiet second choice. */
export function ChoiceOptions({ addr, onAi, onManual, paused, setPaused, autoMs = AUTO_MS, big }: {
  addr?: string; onAi: () => void; onManual: () => void; paused: boolean; setPaused: (p: boolean) => void; autoMs?: number; big?: boolean;
}) {
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
        <span style={{ font: `300 ${big ? 40 : 32}px/${big ? 48 : 40}px var(--font-sans)`, letterSpacing: "-.01em", color: INK }}>Let AI do the work</span>
        <span style={{ maxWidth: 400, font: "400 15px/21px var(--font-sans)", color: MUTED, textWrap: "balance" } as React.CSSProperties}>
          Breezy finds the best recent sales nearby{addr ? <> and prices <b style={{ fontWeight: 700, color: INK }}>{addr}</b></> : " and prices the home"} in seconds. You can add or exclude any comp after.
        </span>
      </div>
      <div style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <button data-tour="comps-go" onClick={onAi} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          style={{ position: "relative", width: "100%", maxWidth: 360, height: 48, overflow: "hidden", border: "none", borderRadius: 9999, background: "rgb(18,18,18)", font: "700 15px/20px var(--font-sans)", color: "rgb(253,252,252)", cursor: "pointer", whiteSpace: "nowrap" }}>
          {/* auto-run countdown fill */}
          <span style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", background: AI_GRAD, animation: `gcFill ${autoMs}ms linear both`, animationPlayState: paused ? "paused" : "running" }} />
          <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Spark />Get AI comps</span>
        </button>
        <button onClick={onManual} className="btn-ghost" style={{ height: 36, padding: "0 14px", border: "none", borderRadius: 9999, background: "none", font: "700 14px/18px var(--font-sans)", color: INK, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <i className="ph-bold ph-sliders-horizontal" style={{ fontSize: 15 }} />I&apos;ll comp it myself
        </button>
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
        style={{ position: "relative", width: 520, maxWidth: "100%", maxHeight: "calc(100vh - 32px)", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "28px 24px 24px", borderRadius: 28, background: "rgb(253,252,252)", boxShadow: "0 24px 60px rgba(30,18,12,.22)", animation: "riseIn .26s cubic-bezier(.2,.8,.2,1) both" }}>
        <button onClick={() => go(onCancel)} aria-label="Close" className="btn-ghost" style={{ position: "absolute", right: 16, top: 16, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-x" /></button>
        <span style={{ flex: "none", width: 88, height: 88, borderRadius: 8, background: "url('/iso/sparkle.gif') center/cover no-repeat" }} />
        <ChoiceOptions addr={addr} onAi={() => go(onAi)} onManual={() => go(onManual)} paused={paused} setPaused={setPaused} />
      </div>
    </div>,
    document.body,
  );
}
