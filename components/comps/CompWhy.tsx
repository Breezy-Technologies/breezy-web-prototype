"use client";
// AI comps reasons, progressive disclosure (16 Dec, William: the dev app shows every card's
// write-up and factor chips at once, which is busy). The card shows only its match %:
//   1. hover the "✦ 66% Match" pill → a small popover: one-line headline, a two-line
//      summary and the top factors as + / − chips;
//   2. click it → the card is isolated: everything else dims and the card sits beside its
//      full Comp analysis (the write-up, every factor, the Property comparability scores).
//      This is the "modal instead of the side panel" from the 16 Dec #ws-web thread.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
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
        {children}<i className="ph-bold ph-arrows-out-simple" aria-hidden style={{ fontSize: 11, marginLeft: 1, opacity: .75 }} />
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
  return <Spotlight target={() => anchor} title="Why is it a match?" body="Hover the match % for Breezy AI's reasons, or click it for the full analysis." cta="Got it" onDone={onDone} onOutside={onDone} />;
}

/** The spotlight (dim with a rounded hole round `target`, white ring, callout beside it).
 *  `target` is read every frame, so it follows scrolling; it hides while a modal is up
 *  ([data-blocks-hint]) or while the target is scrolled out of its list ([data-cards]). */
export function Spotlight({ target, title, body, kicker = "Breezy AI", step, cta, skip, onDone, onSkip, onOutside, radius = 999, pad = 4, watch, also, lock }: {
  target: () => HTMLElement | null; title: string; body: React.ReactNode; kicker?: string; step?: string; cta?: string; skip?: string;
  /** More elements lit through the dim, each with the same white ring (e.g. a card's pin and its
   *  preview on the map, Home's walkthrough). They're shown, not clickable. */ also?: () => (HTMLElement | null)[];
  /** The target is shown, not clickable (Home's walkthrough: the lit feed card doesn't open). */ lock?: boolean;
  onDone?: () => void; onSkip?: () => void; onOutside?: () => void; radius?: number; pad?: number;
  /** Called every frame with the target, e.g. to notice that it changed. */ watch?: (el: HTMLElement) => void;
}) {
  const [b, setB] = useState<{ x: number; y: number; w: number; h: number; hide: boolean } | null>(null);
  const [xs, setXs] = useState<{ x: number; y: number; w: number; h: number; r: number }[]>([]);
  const al = useRef(also); al.current = also;
  const w = useRef(watch); w.current = watch;
  useEffect(() => {
    let raf = 0;
    const place = () => {
      const el = target();
      if (el) {
        const a = el.getBoundingClientRect(); const box = el.closest("[data-cards]")?.getBoundingClientRect();
        setB({ x: a.left - pad, y: a.top - pad, w: a.width + pad * 2, h: a.height + pad * 2, hide: !a.width || !!document.querySelector("[data-blocks-hint]") || (!!box && (a.top < box.top || a.bottom > box.bottom)) });
        w.current?.(el);
        const more = (al.current?.() || []).filter((e): e is HTMLElement => !!e).map(e => { const r = e.getBoundingClientRect(); return { x: r.left - 6, y: r.top - 6, w: r.width + 12, h: r.height + 12, r: Math.min(18, r.height / 2 + 6) }; }).filter(r => r.w > 12);
        setXs(prev => prev.length === more.length && prev.every((p, i) => Math.abs(p.x - more[i].x) < .5 && Math.abs(p.y - more[i].y) < .5 && Math.abs(p.w - more[i].w) < .5) ? prev : more);
      } else setB(null);
      raf = requestAnimationFrame(place);
    };
    place();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") (onOutside ?? onSkip ?? onDone)?.(); };
    window.addEventListener("keydown", k);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", k); };
  }, [target, pad, onDone, onSkip, onOutside]);
  if (!b || b.hide) return null;
  // The four clear panels round the hole catch the clicks (dismiss, or nothing); the dim is
  // the ring's giant shadow, so the hole keeps the target's rounded shape (as the guide's).
  const shield = (st: React.CSSProperties) => <div className="cw-anim" onClick={onOutside} onWheel={onOutside} style={{ position: "fixed", pointerEvents: "auto", ...st }} />;
  const W = 300, cx = Math.max(12, Math.min(b.x + b.w / 2 - W / 2, window.innerWidth - W - 12));
  const below = b.y + b.h + 14 + 170 < window.innerHeight;
  const ay = below ? { top: b.y + b.h + 14 } : { bottom: window.innerHeight - b.y + 14 };
  const ax = Math.max(16, Math.min(W - 28, b.x + b.w / 2 - cx - 6));
  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 900, pointerEvents: "none" }}>
      {xs.length ? <>
        {/* Several holes: the dim is an SVG mask, the rings are drawn on top. */}
        <svg className="cw-anim" width="100%" height="100%" style={{ position: "fixed", inset: 0, animation: "cw-dim .25s ease both" }}>
          <defs><mask id="bz-spot">
            <rect width="100%" height="100%" fill="#fff" />
            {[{ x: b.x, y: b.y, w: b.w, h: b.h, r: Math.min(radius, b.h / 2) }, ...xs].map((h, i) => <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={h.r} fill="#000" />)}
          </mask></defs>
          <rect width="100%" height="100%" fill="rgba(18,15,14,.52)" mask="url(#bz-spot)" />
        </svg>
        {[{ x: b.x, y: b.y, w: b.w, h: b.h, r: Math.min(radius, b.h / 2) }, ...xs].map((h, i) => <div key={i} style={{ position: "fixed", left: h.x, top: h.y, width: h.w, height: h.h, borderRadius: h.r, boxShadow: "0 0 0 2px rgb(253,252,252),0 0 0 7px rgba(253,252,252,.22)" }} />)}
      </> : <div className="cw-anim" style={{ position: "fixed", left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: radius, boxShadow: "0 0 0 2px rgb(253,252,252),0 0 0 7px rgba(253,252,252,.22),0 0 0 300vmax rgba(18,15,14,.52)", animation: "cw-dim .25s ease both" }} />}
      {shield({ left: 0, top: 0, right: 0, height: Math.max(0, b.y) })}
      {shield({ left: 0, top: b.y + b.h, right: 0, bottom: 0 })}
      {shield({ left: 0, top: b.y, width: Math.max(0, b.x), height: b.h })}
      {shield({ left: b.x + b.w, top: b.y, right: 0, height: b.h })}
      {lock && <div onClick={e => e.stopPropagation()} style={{ position: "fixed", left: b.x, top: b.y, width: b.w, height: b.h, pointerEvents: "auto", cursor: "default" }} />}
      <div role="dialog" aria-label={title} className="cw-anim" style={{ position: "fixed", left: cx, ...ay, width: W, boxSizing: "border-box", padding: 16, borderRadius: 16, background: PAPER, boxShadow: "0 12px 32px rgba(0,0,0,.24)", pointerEvents: "auto", animation: "cw-pop .25s ease both" }}>
        <span aria-hidden style={{ position: "absolute", left: ax, [below ? "top" : "bottom"]: -6, width: 12, height: 12, background: PAPER, transform: "rotate(45deg)", borderRadius: 2 }} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(108,72,180,.12)", color: PURPLE }}><i className="ph-fill ph-sparkle" style={{ fontSize: 13 }} /></span>
          <span style={{ flex: 1, font: "700 12px/16px var(--font-sans)", color: MUTED }}>{kicker}</span>
          {step && <span style={{ font: "400 12px/16px var(--font-sans)", color: MUTED }}>{step}</span>}
        </span>
        <span style={{ position: "relative", display: "block", font: "700 15px/20px var(--font-sans)", color: INK }}>{title}</span>
        <span style={{ position: "relative", display: "block", marginTop: 4, font: "400 13px/19px var(--font-sans)", color: "rgb(77,71,69)" }}>{body}</span>
        {(cta || skip) && (
          <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
            {skip && <button onClick={onSkip} className="btn-ghost" style={{ height: 32, padding: "0 10px", border: "none", borderRadius: 9999, background: "none", font: "400 13px/16px var(--font-sans)", color: MUTED, cursor: "pointer" }}>{skip}</button>}
            {cta && <button onClick={onDone} className="btn-dark" style={{ height: 32, padding: "0 14px", fontSize: 13 }}>{cta}</button>}
          </span>
        )}
      </div>
    </div>, document.body);
}

/* The Include / Exclude walkthrough (16 Dec design sync, James: show that excluding a comp
   changes the estimate, "heavy-handed"). Once per session, right after the match % hint:
   1. the Included switch of the sold comp furthest from the average $/ft² is ringed (scrolled
      into view): "Try it: exclude this comp" (only the
      switch takes clicks; Skip or Escape ends it);
   2. once it's switched, the estimate is ringed with the change: "$1.42m → $1.38m". */
const INC_KEY = "bz-include-guide";
const fmtEst = (t: string) => t.replace(/\s+/g, " ").trim();
export function IncludeGuide({ ready }: { ready: boolean }) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const before = useRef(""); const state0 = useRef<string | null>(null);
  const [after, setAfter] = useState("");
  useEffect(() => {
    if (!ready) return;
    try { if (sessionStorage.getItem(INC_KEY) === "1") return; } catch {}
    let t: any;
    const go = () => { clearTimeout(t); t = setTimeout(() => { const el = document.querySelector("[data-include]"); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); setStep(s => s || 1); } }, 700); };
    if (hintSeen()) go(); else window.addEventListener(HINT_KEY, go);
    return () => { clearTimeout(t); window.removeEventListener(HINT_KEY, go); };
  }, [ready]);
  const done = () => { try { sessionStorage.setItem(INC_KEY, "1"); } catch {} setStep(0); };
  const est = () => [...document.querySelectorAll<HTMLElement>("[data-comps-est]")].find(e => e.getBoundingClientRect().width > 0) ?? null;
  const sw = useCallback(() => document.querySelector<HTMLElement>("[data-include]"), []);
  const estT = useCallback(est, []);
  if (step === 1) return (
    <Spotlight target={sw} radius={14} pad={6} step="1 of 2" title="Try it: exclude this comp"
      body="Not a good match? Switch it off and Breezy takes it out of your estimate straight away. Watch the price change."
      skip="Skip" onSkip={done}
      watch={el => {
        const s = el.textContent || "";
        if (state0.current == null) { state0.current = s; before.current = fmtEst(est()?.textContent || ""); }
        else if (s !== state0.current) setTimeout(() => setStep(2), 350);
      }} />
  );
  if (step === 2) return (
    <Spotlight target={estT} radius={12} pad={8} step="2 of 2" title="Your estimate just updated"
      body={<>{before.current && after && before.current !== after ? <><s style={{ color: MUTED }}>{before.current}</s> → <b style={{ color: INK }}>{after}</b>. </> : null}Every comp you include or exclude changes the estimate live. Switch it back on any time.</>}
      cta="Got it" onDone={done} onOutside={done}
      watch={el => { const v = fmtEst(el.textContent || ""); if (v !== after) setAfter(v); }} />
  );
  return null;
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
