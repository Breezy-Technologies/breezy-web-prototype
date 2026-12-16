"use client";
// AI comps reasons, progressive disclosure (16 Dec, William: the dev app shows every card's
// write-up and factor chips at once, which is busy). The card shows only its match %:
//   1. hover the "✦ 66% Match" pill → a small popover: one-line headline, a two-line
//      summary and the top factors as + / − chips;
//   2. click it → the card is isolated: everything else dims and the card sits beside its
//      full Comp analysis (the write-up, every factor, the Property comparability scores).
//      This is the "modal instead of the side panel" from the 16 Dec #ws-web thread.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type Comp } from "@/lib/comps";
import { type CompWhy as Why, type Subject, type SubjectRead, compWhy, subjectWhy } from "@/lib/compReasons";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", PURPLE = "rgb(108,72,180)", PAPER = "rgb(253,252,252)";
const PLUS = "rgb(13,110,72)", MINUS = "rgb(166,74,52)";

/** The subject the comps are matched against (CompsSide / CompsReport provide it). */
export const CompSubject = createContext<Subject>(null);
export const useWhy = (c: Comp) => compWhy(c, useContext(CompSubject));

const CSS = `
@keyframes cw-pop{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
@keyframes cw-dim{from{opacity:0}to{opacity:1}}
@keyframes cw-lift{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.cw-pill{cursor:pointer;border:none;transition:box-shadow .15s,background .15s}
.cw-pill:hover,.cw-pill[data-on=true]{background:rgb(253,252,252)!important;box-shadow:0 0 0 1.5px ${PURPLE},0 4px 14px rgba(30,18,12,.16)}
.cw-pill:focus-visible{outline:2px solid ${PURPLE};outline-offset:2px}
.cw-x:hover{background:rgb(240,238,237)!important}
@media (prefers-reduced-motion:reduce){.cw-anim{animation:none!important}}
`;
let cssOn = false;
function useCss() { useEffect(() => { if (cssOn) return; cssOn = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }, []); }

export function FactorChip({ f, sm }: { f: Why["factors"][number]; sm?: boolean }) {
  return (
    <span title={f.why} style={{ display: "inline-flex", alignItems: "center", gap: 4, height: sm ? 24 : 28, padding: sm ? "0 8px" : "0 10px", borderRadius: 9999, whiteSpace: "nowrap",
      background: f.plus ? "rgba(13,110,72,.08)" : "rgba(166,74,52,.08)", color: f.plus ? PLUS : MINUS, font: `400 ${sm ? 12 : 13}px/16px var(--font-sans)` }}>
      <i className={`ph-bold ph-${f.plus ? "plus" : "minus"}`} style={{ fontSize: sm ? 10 : 11 }} />{f.label}
    </span>
  );
}

/** The match % pill on the comp card's photo. `children` is its label ("✦ 66% Match"). */
// The first-run hint (16 Dec toolbar comment, William: tell users they can find out more):
// once per session, the first comp card's match % carries a dark callout, gone on Got it,
// on hover or on a click of any match.
const HINT_KEY = "bz-why-hint";
const hintSeen = () => { try { return sessionStorage.getItem(HINT_KEY) === "1"; } catch { return false; } };
const hintDone = () => { try { sessionStorage.setItem(HINT_KEY, "1"); } catch {} window.dispatchEvent(new Event(HINT_KEY)); };

export function MatchPill({ c, style, children, onOpen, still, hint }: { c: Comp; style: React.CSSProperties; children: React.ReactNode; onOpen: () => void; still?: boolean; hint?: boolean }) {
  useCss();
  const why = useWhy(c);
  const ref = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  const t = useRef<any>(null);
  const show = () => { clearTimeout(t.current); t.current = setTimeout(() => setTip(true), 160); };
  const hide = () => { clearTimeout(t.current); t.current = setTimeout(() => setTip(false), 140); };
  useEffect(() => () => clearTimeout(t.current), []);
  const [coach, setCoach] = useState(false);
  useEffect(() => {
    if (!hint || hintSeen()) return;
    const a = setTimeout(() => setCoach(true), 700);
    const off = () => setCoach(false);
    window.addEventListener(HINT_KEY, off);
    return () => { clearTimeout(a); window.removeEventListener(HINT_KEY, off); };
  }, [hint]);
  if (still) return <span style={style}>{children}</span>;
  return (
    <>
      <button ref={ref} className="cw-pill" data-on={tip} aria-label={`${c.score}% match: see why`} title={tip || coach ? undefined : `See why it's ${/^(8|11|18)/.test(String(c.score)) ? "an" : "a"} ${c.score}% match`} aria-haspopup="dialog"
        onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); clearTimeout(t.current); setTip(false); hintDone(); onOpen(); }}
        onMouseEnter={() => { if (coach) hintDone(); show(); }} onMouseLeave={hide} onFocus={() => setTip(true)} onBlur={() => setTip(false)} style={style}>
        {children}<i className="ph-bold ph-caret-down" style={{ fontSize: 10, marginLeft: -1, opacity: .7 }} />
      </button>
      {tip && <WhyTip anchor={ref.current} why={why} score={c.score} onEnter={() => clearTimeout(t.current)} onLeave={hide} />}
      {coach && !tip && <Coach anchor={ref.current} onDone={hintDone} />}
    </>
  );
}

/** The one-time hint (16 Dec toolbar comments): the same spotlight as Make Breezy yours'
 *  guide (components/home/GetStarted.tsx Coach): the page dims, the first card's match %
 *  is ringed (white ring + soft halo), a white callout sits under it. The pill still takes
 *  hover and click through the hole; a click anywhere else, Got it or Escape dismisses. */
function Coach({ anchor, onDone }: { anchor: HTMLElement | null; onDone: () => void }) {
  const [b, setB] = useState<{ x: number; y: number; w: number; h: number; hide: boolean } | null>(null);
  useEffect(() => {
    if (!anchor) return;
    let raf = 0;
    // Waits while a modal is up (e.g. "Welcome to web" after the iPhone handoff: [data-blocks-hint]).
    const place = () => { const a = anchor.getBoundingClientRect(); const box = anchor.closest("[data-cards]")?.getBoundingClientRect();
      setB({ x: a.left - 4, y: a.top - 4, w: a.width + 8, h: a.height + 8, hide: !!document.querySelector("[data-blocks-hint]") || (!!box && (a.top < box.top || a.bottom > box.bottom)) }); raf = requestAnimationFrame(place); };
    place();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(); };
    window.addEventListener("keydown", k);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", k); };
  }, [anchor, onDone]);
  if (!b || b.hide) return null;
  // The four clear panels round the hole catch the clicks that dismiss; the dim is the ring's
  // giant shadow, so the hole keeps the pill's rounded shape (as the guide's).
  const shield = (st: React.CSSProperties) => <div className="cw-anim" onClick={onDone} onWheel={onDone} style={{ position: "fixed", pointerEvents: "auto", ...st }} />;
  const cx = Math.max(12, Math.min(b.x - 8, window.innerWidth - 312));
  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 900, pointerEvents: "none" }}>
      <div className="cw-anim" style={{ position: "fixed", left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 999, boxShadow: "0 0 0 2px rgb(253,252,252),0 0 0 7px rgba(253,252,252,.22),0 0 0 300vmax rgba(18,15,14,.52)", animation: "cw-dim .25s ease both" }} />
      {shield({ left: 0, top: 0, right: 0, height: Math.max(0, b.y) })}
      {shield({ left: 0, top: b.y + b.h, right: 0, bottom: 0 })}
      {shield({ left: 0, top: b.y, width: Math.max(0, b.x), height: b.h })}
      {shield({ left: b.x + b.w, top: b.y, right: 0, height: b.h })}
      <div role="dialog" aria-label="Why is it a match?" className="cw-anim" style={{ position: "fixed", left: cx, top: b.y + b.h + 14, width: 300, boxSizing: "border-box", padding: 16, borderRadius: 16, background: PAPER, boxShadow: "0 12px 32px rgba(0,0,0,.24)", pointerEvents: "auto", animation: "cw-pop .25s ease both" }}>
        <span aria-hidden style={{ position: "absolute", left: Math.max(16, b.x - cx + 18), top: -6, width: 12, height: 12, background: PAPER, transform: "rotate(45deg)", borderRadius: 2 }} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(108,72,180,.12)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 13 }} /></span>
          <span style={{ font: "700 12px/16px var(--font-sans)", color: MUTED }}>Breezy AI</span>
        </span>
        <span style={{ display: "block", font: "700 15px/20px var(--font-sans)", color: INK }}>Why is it a match?</span>
        <span style={{ display: "block", marginTop: 4, font: "400 13px/19px var(--font-sans)", color: "rgb(77,71,69)" }}>Hover the match % for Breezy AI's reasons, or click it for the full analysis.</span>
        <span style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
          <button onClick={onDone} className="btn-dark" style={{ height: 32, padding: "0 14px", fontSize: 13 }}>Got it</button>
        </span>
      </div>
    </div>, document.body);
}

/** Hover popover: the headline, two lines of the write-up, the top factors. */
function WhyTip({ anchor, why, score, onEnter, onLeave }: { anchor: HTMLElement | null; why: Why; score: number; onEnter: () => void; onLeave: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    if (!anchor || !box.current) return;
    const a = anchor.getBoundingClientRect(), h = box.current.offsetHeight, w = 300;
    const below = a.bottom + 8 + h < window.innerHeight - 12;
    setPos({ x: Math.max(12, Math.min(a.left, window.innerWidth - w - 12)), y: below ? a.bottom + 8 : a.top - 8 - h });
  }, [anchor]);
  return createPortal(
    <div ref={box} role="tooltip" onMouseEnter={onEnter} onMouseLeave={onLeave} className="cw-anim"
      style={{ position: "fixed", left: pos?.x ?? -9999, top: pos?.y ?? 0, zIndex: 450, width: 300, display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px 12px",
        borderRadius: 18, background: PAPER, boxShadow: "0 0 0 .5px rgba(13,12,12,.1),0 12px 36px rgba(30,18,12,.18)", animation: "cw-pop .16s ease both", pointerEvents: "auto" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, font: "700 13px/16px var(--font-sans)", color: PURPLE }}>
        <i className="ph-fill ph-sparkle" style={{ fontSize: 13 }} />Why {score}% match
      </span>
      <span style={{ font: "700 15px/20px var(--font-sans)", color: INK }}>{why.headline}</span>
      <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{why.summary}</span>
      <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{why.factors.slice(0, 3).map(f => <FactorChip key={f.label} f={f} sm />)}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: 8, boxShadow: "inset 0 .5px 0 rgba(13,12,12,.1)", font: "400 12px/16px var(--font-sans)", color: MUTED }}>
        <i className="ph ph-cursor-click" style={{ fontSize: 14 }} />Click the match for the full analysis
      </span>
    </div>, document.body);
}

/** Click: the card isolated over a dimmed screen, beside its full Comp analysis. */
export function CompIsolate({ c, card, onClose }: { c: Comp; card: React.ReactNode; onClose: () => void }) {
  useCss();
  const why = useWhy(c);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  const tone = (v: number) => v >= 60 ? "rgb(60,160,120)" : v >= 45 ? "rgb(222,160,60)" : "rgb(214,110,90)";
  return createPortal(
    <div onClick={onClose} className="cw-anim" style={{ position: "fixed", inset: 0, zIndex: 440, background: "rgba(23,17,16,.46)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 16, padding: 32, animation: "cw-dim .2s ease both", overflow: "auto" }}>
      <div onClick={e => e.stopPropagation()} className="cw-anim" style={{ flex: "none", width: 360, maxHeight: "calc(100vh - 64px)", overflow: "auto", borderRadius: 24, boxShadow: "0 24px 60px rgba(0,0,0,.28)", animation: "cw-lift .28s cubic-bezier(.2,.8,.2,1) both" }}>
        {card}
      </div>
      <div role="dialog" aria-label={`Comp analysis, ${c.addr}`} onClick={e => e.stopPropagation()} className="cw-anim"
        style={{ flex: "none", width: 460, maxHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", borderRadius: 28, background: PAPER, boxShadow: "0 24px 60px rgba(0,0,0,.28)", overflow: "hidden", animation: "cw-lift .28s .05s cubic-bezier(.2,.8,.2,1) both" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "22px 20px 16px 24px", boxShadow: "inset 0 -.5px 0 rgba(13,12,12,.1)" }}>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ font: "700 11px/14px var(--font-sans)", letterSpacing: ".1em", textTransform: "uppercase", color: MUTED }}>Comp analysis</span>
            <span style={{ font: "300 24px/1.2 var(--font-sans)", letterSpacing: "-.3px", color: INK }}>{c.addr}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5, font: "700 15px/20px var(--font-sans)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 14 }} />{c.score}% Match</span>
              <span style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(108,72,180,.14)", overflow: "hidden" }}><span style={{ display: "block", width: `${c.score}%`, height: "100%", borderRadius: 3, background: PURPLE }} /></span>
            </span>
          </div>
          <button onClick={onClose} aria-label="Close" className="cw-x" style={{ flex: "none", width: 36, height: 36, border: "none", borderRadius: 9999, background: "rgb(246,245,244)", color: INK, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-x" /></button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: "auto", display: "flex", flexDirection: "column", gap: 20, padding: "18px 24px 24px" }}>
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ font: "700 16px/21px var(--font-sans)", color: INK }}>{why.headline}</span>
            <p style={{ margin: 0, font: "400 14px/21px var(--font-sans)", color: INK }}>{why.summary}</p>
          </section>
          <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <span style={{ font: "700 14px/18px var(--font-sans)", color: INK }}>What moved the match</span>
            {why.factors.map(f => (
              <span key={f.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <FactorChip f={f} sm />
                <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}>{f.why}</span>
              </span>
            ))}
          </section>
          <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ font: "700 14px/18px var(--font-sans)", color: INK }}>Property comparability</span>
            {why.scores.map(s => (
              <span key={s.label} title={s.note} style={{ display: "grid", gridTemplateColumns: "168px 1fr 28px", alignItems: "center", gap: 12 }}>
                <span style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ font: "400 14px/18px var(--font-sans)", color: INK }}>{s.label}</span>
                  <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{s.note}</span>
                </span>
                <span style={{ height: 6, borderRadius: 3, background: "rgb(238,236,235)", overflow: "hidden" }}><span style={{ display: "block", width: `${s.v}%`, height: "100%", borderRadius: 3, background: tone(s.v) }} /></span>
                <span style={{ font: "700 14px/18px var(--font-sans)", color: INK, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{s.v}</span>
              </span>
            ))}
          </section>
          <span style={{ display: "flex", gap: 6, font: "400 12px/16px var(--font-sans)", color: MUTED }}>
            <i className="ph ph-info" style={{ fontSize: 14, flex: "none", marginTop: 1 }} />Breezy AI reads the listing photos, records and the sale against your subject property. Sample analysis in the prototype.
          </span>
        </div>
      </div>
    </div>, document.body);
}

/** The subject property's own AI read (16 Dec toolbar comment): up to 3 lines with an
 *  ellipsis, then See more / See less. Shown with the comps estimate once the comps are in. */
export function SubjectReason({ s, n, ppsf, lot }: { s: SubjectRead; n: number; ppsf: number; lot?: boolean }) {
  const text = subjectWhy(s, { n, ppsf, lot });
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const el = ref.current; if (el && !open) setClamped(el.scrollHeight > el.clientHeight + 1); }, [text, open]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, animation: "fadeIn .35s ease both" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 5, font: "700 12px/16px var(--font-sans)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 12 }} />Breezy AI on this home</span>
      <p ref={ref} style={{ margin: 0, font: "400 13px/19px var(--font-sans)", color: INK, ...(open ? {} : { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }) } as React.CSSProperties}>{text}</p>
      {(clamped || open) && <button onClick={() => setOpen(o => !o)} aria-expanded={open}
        style={{ alignSelf: "flex-start", padding: 0, border: "none", background: "none", cursor: "pointer", font: "700 13px/18px var(--font-sans)", color: INK, textDecoration: "underline", textUnderlineOffset: 3 }}>{open ? "See less" : "See more"}</button>}
    </div>
  );
}
