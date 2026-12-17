"use client";
// Mobile → web handoff, the web side (2 Dec; Figma "🙋 User Profile" › "Mobile → Web journeys",
// the "To design" screens; #ws-web 1 Dec). lib/handoff/journeys.ts has the journeys.
// - HandoffTip: "Picked up where you left off", a callout pinned to what the web opened (the
//   checklist row, the comps panel, the filter bar, the report, Reports in the nav). It doesn't dim
//   or block the page (the agent is already where they were), and "Show me around" hands over to
//   Make Breezy yours: the QR handoff leads into the tour (Jimsy: "How does this handoff from the QR
//   code go into the tour elegantly?").
// - ContinueFromPhone: the other way in, without the QR moment: the comps left in progress on the
//   iPhone, at the top of Home (like Apple's Handoff), one click to the same comps on the map.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Listing } from "@/lib/fake";
import { REWARDS } from "@/lib/getStarted";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", PAPER = "rgb(253,252,252)", CLAY = "rgb(147,89,75)";
const W = 320, GAP = 14;

export type Tip = { sel?: string; title?: string; sub: string; credits?: number; tour?: string };

/** "From your iPhone" → this computer. */
export const FromPhone = ({ label = "From your iPhone", dark }: { label?: string; dark?: boolean }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "700 11px/14px var(--font-sans)", letterSpacing: ".2px", color: dark ? "rgba(253,252,252,.75)" : MUTED, whiteSpace: "nowrap" }}>
    <i className="ph-bold ph-device-mobile" style={{ fontSize: 13 }} /><i className="ph-bold ph-arrow-right" style={{ fontSize: 9, opacity: .7 }} /><i className="ph-bold ph-laptop" style={{ fontSize: 13 }} />
    <span style={{ marginLeft: 2 }}>{label}</span>
  </span>
);

export function HandoffTip({ tip, onTour, onClose }: { tip: Tip; onTour?: () => void; onClose: () => void }) {
  const [box, setBox] = useState<DOMRect | null>(null);
  const [h, setH] = useState(150);
  const card = useRef<HTMLDivElement>(null);
  // Follow the target (panels slide in, the map moves).
  useEffect(() => {
    let raf = 0, last = "";
    const tick = () => {
      const el = tip.sel ? Array.from(document.querySelectorAll<HTMLElement>(tip.sel)).find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }) : null;
      const r = el ? el.getBoundingClientRect() : null;
      const k = r ? `${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)}` : "";
      if (k !== last) { last = k; setBox(r); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tip.sel]);
  useLayoutEffect(() => { if (card.current && Math.abs(card.current.offsetHeight - h) > 1) setH(card.current.offsetHeight); });
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (typeof window === "undefined") return null;
  const vw = window.innerWidth, vh = window.innerHeight;
  const clampY = (y: number) => Math.max(16, Math.min(vh - h - 16, y)), clampX = (x: number) => Math.max(16, Math.min(vw - W - 16, x));
  // Right of the target when it fits, else left, else below; nothing found: top centre.
  let pos: { left: number; top: number }, arrow: React.CSSProperties | null = null;
  // The point the callout faces: the middle of a small target, a third of the way down a tall one.
  const ay = box ? box.top + Math.min(box.height / 2, 260) : 0;
  if (box && box.right + GAP + W < vw - 16) { pos = { left: box.right + GAP, top: clampY(ay - h / 2) }; arrow = { left: -6, top: Math.max(14, Math.min(h - 26, ay - pos.top - 6)) }; }
  else if (box && box.left - GAP - W > 16) { pos = { left: box.left - GAP - W, top: clampY(ay - h / 2) }; arrow = { right: -6, top: Math.max(14, Math.min(h - 26, ay - pos.top - 6)) }; }
  else if (box && box.bottom + GAP + h < vh - 16) { pos = { left: clampX(box.left + box.width / 2 - W / 2), top: box.bottom + GAP }; arrow = { top: -6, left: Math.max(14, Math.min(W - 26, box.left + box.width / 2 - pos.left - 6)) }; }
  else pos = { left: clampX(vw / 2 - W / 2), top: 24 };
  return (
    <div data-gs-open="" style={{ position: "fixed", inset: 0, zIndex: 880, pointerEvents: "none" }}>
      {/* A soft clay ring round what was picked up (no dim: the page stays usable). */}
      {box && <span aria-hidden style={{ position: "fixed", left: box.left - 4, top: box.top - 4, width: box.width + 8, height: Math.min(box.height, vh - box.top - 8) + 8, borderRadius: 18, boxShadow: `0 0 0 2px ${CLAY}`, opacity: .9, animation: "bzTipRing 1.8s ease-out 2", transition: "all .3s cubic-bezier(.2,.8,.2,1)" }} />}
      <style>{`@keyframes bzTipRing{0%{box-shadow:0 0 0 2px ${CLAY},0 0 0 0 rgba(147,89,75,.4)}100%{box-shadow:0 0 0 2px ${CLAY},0 0 0 14px rgba(147,89,75,0)}}`}</style>
      <div ref={card} role="dialog" aria-label={tip.title || "Picked up where you left off"}
        style={{ position: "fixed", ...pos, width: W, boxSizing: "border-box", padding: 16, borderRadius: 16, background: PAPER, boxShadow: "0 12px 32px rgba(24,14,10,.22), 0 0 0 1px rgba(18,18,18,.05)", pointerEvents: "auto", transition: "left .3s cubic-bezier(.2,.8,.2,1),top .3s cubic-bezier(.2,.8,.2,1)", animation: "riseIn .35s cubic-bezier(.2,.8,.2,1) both" }}>
        {arrow && <span aria-hidden style={{ position: "absolute", width: 12, height: 12, background: PAPER, transform: "rotate(45deg)", borderRadius: 2, ...arrow }} />}
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span style={{ flex: 1 }}><FromPhone /></span>
          {tip.credits && REWARDS ? <span title={`${tip.credits} owner contacts for opening Breezy on your computer`} style={{ flex: "none", height: 20, padding: "0 7px", borderRadius: 9999, background: "rgba(147,89,75,.09)", font: "700 11px/20px var(--font-sans)", color: CLAY }}>Earn {tip.credits} owner contacts</span> : null}
          <button onClick={onClose} aria-label="Close" className="btn-ghost" style={{ flex: "none", width: 24, height: 24, padding: 0, border: "none", borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><i className="ph-bold ph-x" style={{ fontSize: 11 }} /></button>
        </span>
        <span style={{ position: "relative", display: "block", font: "700 15px/20px var(--font-sans)", color: INK }}>{tip.title || "Picked up where you left off"}</span>
        <span style={{ position: "relative", display: "block", marginTop: 4, font: "400 13px/19px var(--font-sans)", color: "rgb(77,71,69)", textWrap: "pretty" } as React.CSSProperties}>{tip.sub}</span>
        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
          <button onClick={onClose} className="btn-ghost" style={{ height: 32, padding: "0 12px", border: "none", borderRadius: 9999, background: "none", font: "700 13px/16px var(--font-sans)", color: INK, cursor: "pointer" }}>Got it</button>
          {onTour && <button onClick={onTour} className="btn-dark" style={{ height: 32, padding: "0 14px", fontSize: 13 }}>{tip.tour || "Show me around"}</button>}
        </span>
      </div>
    </div>
  );
}

const ago = (at: number) => {
  const m = Math.max(1, Math.round((Date.now() - at) / 60000));
  return m < 60 ? `${m} min ago` : m < 60 * 24 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};

/** The comps in progress on the iPhone, at the top of Home: one click to the same comps here. */
export function ContinueFromPhone({ l, n, at, onContinue, onDismiss }: { l: Listing; n: number; at: number; onContinue: () => void; onDismiss: () => void }) {
  return (
    <div data-handoff="continue" style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: 10, borderRadius: 16, background: "rgb(247,243,241)", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.05)", animation: "panelDrop .3s cubic-bezier(.2,.8,.2,1) both" }}>
      <span style={{ position: "relative", flex: "none", width: 52, height: 52, borderRadius: 12, background: `url(${l.photos[0]}) center/cover, rgb(220,205,198)` }}>
        <span style={{ position: "absolute", right: -5, bottom: -5, width: 22, height: 22, borderRadius: 9999, background: INK, boxShadow: "0 0 0 2px rgb(247,243,241)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-device-mobile" style={{ fontSize: 12, color: PAPER }} /></span>
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
        <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED, whiteSpace: "nowrap" }}>On your iPhone · {ago(at)}</span>
        <span style={{ font: "700 14px/18px var(--font-sans)", color: INK }}>{n} comps to review</span>
        <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.addr}</span>
      </span>
      <button onClick={onContinue} className="btn-dark" style={{ flex: "none", height: 32, padding: "0 14px", fontSize: 13 }}>Continue</button>
      <button onClick={onDismiss} title="Not now" aria-label="Dismiss" className="btn-ghost" style={{ flex: "none", width: 28, height: 28, marginLeft: -6, padding: 0, border: "none", borderRadius: 9999, background: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: MUTED }}><i className="ph-bold ph-x" style={{ fontSize: 12 }} /></button>
    </div>
  );
}

/** "Welcome to web" (17 Dec, team; 16 Dec handover leftovers: one modal per journey, each with
 *  the journey's own illustration). Whatever was picked up from the iPhone is already open
 *  behind it; it says what came across and offers the two ways on: carry on with the task,
 *  or take the web tour (Make Breezy yours). */
export type Welcome = { art: string; body: string; cont: string; credits?: number; after?: () => void };
export function WelcomeWeb({ art, body, cont, credits, onContinue, onTour }: Welcome & { onContinue: () => void; onTour: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onContinue(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onContinue]);
  return (
    <div data-blocks-hint onClick={onContinue} style={{ position: "fixed", inset: 0, zIndex: 460, background: "rgba(23,17,16,.36)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, animation: "fadeIn .25s ease both" }}>
      <div role="dialog" aria-label="Welcome to web" onClick={e => e.stopPropagation()}
        style={{ width: 440, maxWidth: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "32px 32px 24px", borderRadius: 28, background: PAPER, boxShadow: "0 24px 70px rgba(30,18,12,.28)", textAlign: "center", animation: "flowRise .45s cubic-bezier(.2,.8,.2,1) both" }}>
        <img src={art} alt="" width={112} height={112} style={{ width: 112, height: 112, objectFit: "contain", marginBottom: 2 }} />
        <FromPhone />
        <span style={{ font: "300 30px/1.15 var(--font-sans)", letterSpacing: "-.6px", color: INK }}>Welcome to web</span>
        <span style={{ font: "400 15px/22px var(--font-sans)", color: MUTED, textWrap: "pretty" } as React.CSSProperties}>{body}</span>
        {credits && REWARDS ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 26, padding: "0 10px", borderRadius: 9999, background: "rgb(244,236,232)", font: "700 12px/16px var(--font-sans)", color: CLAY }}><i className="ph-fill ph-address-book" style={{ fontSize: 13 }} />Earn {credits} owner contacts for opening Breezy here</span> : null}
        <button onClick={onContinue} className="btn-dark" style={{ alignSelf: "stretch", height: 48, marginTop: 10, fontSize: 15 }}>{cont}</button>
        <button onClick={onTour} className="btn-soft" style={{ alignSelf: "stretch", height: 48, fontSize: 15 }}><i className="ph-bold ph-compass" />Give me the tour</button>
      </div>
    </div>
  );
}
