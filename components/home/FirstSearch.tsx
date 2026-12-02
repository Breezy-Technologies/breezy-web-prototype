"use client";
// The first saved search, celebrated (1 Dec review, James / Ann: "moments of magic... let's
// close our first deal together, the first of many"). The first search saved in a session
// (the prototype always plays as a first visit) opens this instead of the "Search saved"
// toast: confetti in the brand colours, the alerts house, the search with its buyers, and
// one button. The Make Breezy yours toast waits until it closes (`hold` on EarnedToast).
import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { SavedSearch, CLIENT_PHOTOS, initials } from "../SavedState";

const KEY = "bz-first-search";
const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)";
/** True until the first search of the session has been celebrated (read-only). */
export const isFirstSearch = () => { try { return !sessionStorage.getItem(KEY); } catch { return false; } };
/** Mark it celebrated; returns whether this call was the first. */
export const claimFirstSearch = () => { if (!isFirstSearch()) return false; try { sessionStorage.setItem(KEY, "1"); } catch {} return true; };

const CONFETTI = ["rgb(255,209,41)", "rgb(175,127,113)", "rgb(147,89,75)", "rgb(112,61,158)", "rgb(70,155,112)", "rgb(44,136,181)", "rgb(240,200,180)"];

function Confetti() {
  // Fixed pieces per mount (seeded), so a re-render doesn't reshuffle them.
  const bits = useMemo(() => Array.from({ length: 64 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    const a = r(1) * Math.PI * 2, d = 160 + r(2) * 260;
    return { c: CONFETTI[i % CONFETTI.length], x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 - 120, rot: r(3) * 720 - 360, w: 6 + r(4) * 6, h: r(5) > 0.5 ? 10 + r(6) * 6 : 6 + r(6) * 4, dl: r(7) * 0.15, round: r(8) > 0.75 };
  }), []);
  return (
    <span aria-hidden style={{ position: "absolute", left: "50%", top: 120, width: 0, height: 0, pointerEvents: "none", zIndex: 0 }}>
      {bits.map((b, i) => (
        <span key={i} style={{ position: "absolute", left: -b.w / 2, top: -b.h / 2, width: b.w, height: b.h, borderRadius: b.round ? 9999 : 2, background: b.c,
          ["--x" as any]: `${b.x}px`, ["--y" as any]: `${b.y}px`, ["--r" as any]: `${b.rot}deg`,
          animation: `fsBurst 1.9s cubic-bezier(.15,.7,.3,1) ${b.dl}s both` }} />
      ))}
    </span>
  );
}

function Face({ name, i }: { name: string; i: number }) {
  const ph = CLIENT_PHOTOS[name];
  return <span style={{ width: 28, height: 28, marginLeft: i ? -8 : 0, borderRadius: 9999, boxShadow: "0 0 0 2px rgb(255,255,255)", background: ph ? `url(${ph}) center/cover` : "rgb(228,214,208)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 10px/1 var(--font-sans)", color: INK }}>{!ph && initials(name)}</span>;
}

export function FirstSearchCelebration({ s, onClose }: { s: SavedSearch; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); onClose(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const firsts = s.clients.map(n => n.split(" ")[0]);
  const who = firsts.length === 0 ? "" : firsts.length === 1 ? firsts[0] : firsts.length === 2 ? `${firsts[0]} and ${firsts[1]}` : "your buyers";
  const area = s.place?.label?.split(",")[0] || s.sq?.split(",")[0] || "this area";
  const photos = (s.photos || []).filter(Boolean).slice(0, 3);
  return createPortal(
    <div onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 960, background: "rgba(18,15,14,.42)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, animation: "fadeIn .2s ease both" }}>
      <style>{`
        @keyframes fsBurst { 0% { transform: translate(0,0) rotate(0) scale(.4); opacity: 0 } 8% { opacity: 1 } 70% { opacity: 1 }
          100% { transform: translate(var(--x), calc(var(--y) + 260px)) rotate(var(--r)) scale(1); opacity: 0 } }
        @keyframes fsHouse { 0% { transform: translateY(18px) scale(.86); opacity: 0 } 60% { transform: translateY(-4px) scale(1.02); opacity: 1 } 100% { transform: none; opacity: 1 } }
        @keyframes fsFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
        @keyframes fsRise { from { transform: translateY(12px); opacity: 0 } to { transform: none; opacity: 1 } }
      `}</style>
      <div role="dialog" aria-label="Your first search is live" style={{ position: "relative", width: 480, maxWidth: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "28px 32px 28px", borderRadius: 28, background: "rgb(253,252,252)", boxShadow: "0 24px 64px rgba(30,18,12,.3)", textAlign: "center", animation: "hvPop .32s cubic-bezier(.2,.8,.2,1) both" }}>
        <button onClick={onClose} aria-label="Close" className="btn-ghost" style={{ position: "absolute", right: 16, top: 16, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-x" /></button>
        <Confetti />
        <span style={{ position: "relative", zIndex: 1, width: 200, height: 150, animation: "fsHouse .7s cubic-bezier(.2,.8,.2,1) .1s both" }}>
          <span style={{ display: "block", width: "100%", height: "100%", background: "url('/iso/alerts.png') center/contain no-repeat", mixBlendMode: "multiply", animation: "fsFloat 3.2s ease-in-out .8s infinite" }} />
        </span>
        <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: "fsRise .5s cubic-bezier(.2,.8,.2,1) .3s both" }}>
          <span style={{ height: 26, padding: "0 10px", borderRadius: 9999, background: "rgba(255,209,41,.22)", display: "flex", alignItems: "center", gap: 6, font: "700 12px/16px var(--font-sans)", color: "rgb(122,88,10)" }}><i className="ph-fill ph-confetti" style={{ fontSize: 14 }} />Your first search is live</span>
          <span style={{ font: "300 32px/38px var(--font-sans)", letterSpacing: "-.01em", color: INK, textWrap: "balance" } as React.CSSProperties}>Let&apos;s close your first deal together</span>
          <span style={{ maxWidth: 380, font: "400 15px/21px var(--font-sans)", color: MUTED, textWrap: "balance" } as React.CSSProperties}>
            Breezy is now watching {area}{who ? ` for ${who}` : ""}. The moment a home matches, you&apos;ll know first. Here&apos;s to the first of many.
          </span>
        </div>
        {/* The search, as it now lives under Searches */}
        <div style={{ position: "relative", zIndex: 1, alignSelf: "stretch", display: "flex", alignItems: "center", gap: 12, padding: 10, borderRadius: 16, background: "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(18,18,18,.1),0 2px 8px rgba(30,18,12,.05)", textAlign: "left", animation: "fsRise .5s cubic-bezier(.2,.8,.2,1) .45s both" }}>
          <span style={{ flex: "none", display: "flex" }}>
            {photos.length ? photos.map((p, i) => <span key={i} style={{ width: 40, height: 40, marginLeft: i ? -14 : 0, borderRadius: 10, background: `url(${p}) center/cover`, boxShadow: "0 0 0 2px rgb(255,255,255)" }} />)
              : <span style={{ width: 40, height: 40, borderRadius: 10, background: "rgb(245,243,243)", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-magnifying-glass" style={{ fontSize: 18 }} /></span>}
          </span>
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ font: "700 14px/18px var(--font-sans)", color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, font: "400 12px/16px var(--font-sans)", color: MUTED }}>
              <span style={{ width: 7, height: 7, borderRadius: 9999, background: "rgb(70,155,112)", boxShadow: "0 0 0 3px rgba(70,155,112,.18)" }} />{s.notify === false ? "Saved · alerts off" : "Active · alerts on"}
            </span>
          </span>
          {s.clients.length > 0 && <span style={{ flex: "none", display: "flex" }}>{s.clients.slice(0, 3).map((n, i) => <Face key={n} name={n} i={i} />)}</span>}
        </div>
        <button onClick={onClose} autoFocus style={{ position: "relative", zIndex: 1, alignSelf: "stretch", height: 48, border: "none", borderRadius: 9999, background: INK, font: "700 15px/20px var(--font-sans)", color: "rgb(253,252,252)", cursor: "pointer", animation: "fsRise .5s cubic-bezier(.2,.8,.2,1) .55s both" }}>Let&apos;s go</button>
      </div>
    </div>,
    document.body,
  );
}
