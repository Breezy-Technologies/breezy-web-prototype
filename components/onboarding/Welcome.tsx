"use client";
// The welcome on the first screen (31 Dec, William: "an illustration or something visual as the
// animation appears to welcome the user"). One house from the isometric set, over the map, tells
// what Breezy does before a word is read: a glass outline fills in as a tired listing, gets its
// extension framed in timber, then stands finished with its profit; it lands in the map and the
// pins come out of that spot. The four renders share one canvas (public/welcome, registered from
// public/radar), so each stage wipes over the last without a jump.
// `phase` is owned by the landing, which says the same thing in words in the panel.
import { useEffect, useRef, useState } from "react";
import { SignalDot } from "@/components/PinPalette";
import { OppType } from "@/lib/fake";

export type WelcomePhase = 0 | 1 | 2 | 3 | 4 | 5; // outline, tired, framed, finished, landing, done
const IMGS = ["wd", "stale", "ub", "roi"].map(k => `/welcome/${k}.webp`);
/** When each phase starts, in ms from the outline. */
const AT = [0, 650, 1650, 2650, 3900, 4350];
const WIPE = 620, EASE = "cubic-bezier(.65,0,.25,1)";
const CHIPS: { from: number; type: OppType; lb: string; x: string; y: string }[] = [
  { from: 1, type: "stale", lb: "Overlooked", x: "3%", y: "24%" },
  { from: 2, type: "ub", lb: "Room to build", x: "70%", y: "-7%" },
  { from: 3, type: "roi", lb: "Real profit", x: "93%", y: "46%" },
];

/** Runs the phases once the art is ready. `skip()` ends it. Not on narrow windows (the panel covers
 *  the map) nor with reduced motion. */
export function useWelcome(play: boolean) {
  const [phase, setPhase] = useState<WelcomePhase>(play ? 0 : 5);
  const [ready, setReady] = useState(false);
  const ids = useRef<ReturnType<typeof setTimeout>[]>([]);
  const skip = () => { ids.current.forEach(clearTimeout); setPhase(5); };
  useEffect(() => {
    if (!play) return;
    if (innerWidth < 1000 || matchMedia("(prefers-reduced-motion:reduce)").matches) { setPhase(5); return; }
    let on = true;
    const start = () => {
      if (!on) return; on = false;
      setReady(true);
      ids.current = AT.slice(1).map((t, i) => setTimeout(() => setPhase((i + 1) as WelcomePhase), t));
    };
    Promise.all(IMGS.map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })).then(start);
    const late = setTimeout(start, 1500); // a slow connection never holds the page
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", esc);
    return () => { on = false; clearTimeout(late); ids.current.forEach(clearTimeout); window.removeEventListener("keydown", esc); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { phase, ready, skip };
}

export function Welcome({ phase, ready, left, onSkip }: { phase: WelcomePhase; ready: boolean; /** Where the free map starts. */ left: number; onSkip: () => void }) {
  if (phase === 5) return null;
  const land = phase === 4, stage = Math.min(phase, 3);
  return (
    <div aria-hidden onClick={onSkip} style={{ position: "fixed", inset: 0, left: left - 40, zIndex: 30, overflow: "hidden" }}>
      <style>{`
        @keyframes bzWelIn { from { opacity: 0; transform: translateY(46px) scale(.9) } to { opacity: 1; transform: none } }
        @keyframes bzWelFloat { from { transform: translateY(0) } to { transform: translateY(-9px) } }
        @keyframes bzWelRing { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.35) } 25% { opacity: .8 } 100% { opacity: 0; transform: translate(-50%,-50%) scale(1.25) } }
        @keyframes bzWelBeam { 0% { top: 100%; opacity: 0 } 12% { opacity: 1 } 86% { opacity: 1 } 100% { top: 0; opacity: 0 } }
        @keyframes bzWelChip { 0% { opacity: 0; transform: translate(-50%,10px) scale(.5) } 60% { opacity: 1; transform: translate(-50%,-3px) scale(1.06) } 100% { opacity: 1; transform: translate(-50%,0) } }
        @keyframes bzWelShock { 0% { opacity: .9; transform: translate(-50%,-50%) scale(.1) } 100% { opacity: 0; transform: translate(-50%,-50%) scale(1) } }
      `}</style>
      {/* the map eases back while the house is up */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 62% at 50% 50%, rgba(253,252,252,.96) 30%, rgba(253,252,252,.62) 70%, rgba(253,252,252,.4))", opacity: land ? 0 : 1, transition: "opacity .6s ease" }} />
      <div style={{ position: "absolute", left: 40, right: 90, top: 100, bottom: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {ready && (
          <div style={{ position: "relative", width: "min(500px, 82%, 78vh)", aspectRatio: "784 / 584" }}>
            {/* the radar on the ground, seen in the same perspective */}
            {!land && [0, 1, 2].map(i => <span key={i} style={{ position: "absolute", left: "47%", top: "66%", width: "150%", aspectRatio: "1.75", borderRadius: "50%", border: "1.5px solid rgba(175,127,113,.55)", opacity: 0, animation: `bzWelRing 2.7s ${200 + i * 900}ms cubic-bezier(.2,.6,.3,1) infinite` }} />)}
            {land && [0, 110].map(d => <span key={d} style={{ position: "absolute", left: "50%", top: "50%", width: 420, height: 420, borderRadius: "50%", boxShadow: "0 0 0 2px rgba(255,255,255,.95), inset 0 0 0 5px rgba(175,127,113,.4)", opacity: 0, animation: `bzWelShock .8s ${190 + d}ms cubic-bezier(.15,.7,.25,1) backwards` }} />)}
            <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%", transform: land ? "translateY(10px) scale(.05)" : "none", opacity: land ? 0 : 1, transition: land ? "transform .38s cubic-bezier(.6,-.25,.75,.3), opacity .12s .28s" : "none" }}>
              <div style={{ position: "absolute", inset: 0, animation: "bzWelIn .7s cubic-bezier(.2,.9,.25,1) both" }}>
                <span style={{ position: "absolute", left: "10%", right: "12%", top: "66%", height: "32%", borderRadius: "50%", background: "rgba(60,38,28,.26)", filter: "blur(22px)" }} />
                <div style={{ position: "absolute", inset: 0, animation: "bzWelFloat 1.6s ease-in-out infinite alternate" }}>
                  {IMGS.map((src, i) => (
                    <img key={src} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%",
                      clipPath: i === stage ? "inset(0 0 0 0)" : i > stage ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)", transition: `clip-path ${WIPE}ms ${EASE}` }} />
                  ))}
                  {stage > 0 && <span key={stage} style={{ position: "absolute", left: "-3%", right: "-3%", height: 2, borderRadius: 2, background: "linear-gradient(90deg, rgba(175,127,113,0), rgb(175,127,113) 25%, rgb(140,110,190) 75%, rgba(140,110,190,0))", boxShadow: "0 0 18px 4px rgba(175,127,113,.35)", opacity: 0, animation: `bzWelBeam ${WIPE}ms ${EASE} both` }} />}
                </div>
                {CHIPS.map(c => stage >= c.from && (
                  <span key={c.lb} style={{ position: "absolute", left: c.x, top: c.y, display: "flex", alignItems: "center", gap: 8, height: 38, padding: "0 16px 0 5px", borderRadius: 9999, background: "#fff", boxShadow: "0 10px 28px rgba(30,18,12,.18)", font: "700 15px/1 var(--font-sans)", whiteSpace: "nowrap", animation: `bzWelChip .5s ${WIPE - 180}ms cubic-bezier(.2,.9,.3,1) both` }}>
                    <SignalDot type={c.type} size={28} icon={15} />{c.lb}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** The same story in words, in the panel where the home will come in. */
const LINES = ["", "Every street has a home others overlook.", "Breezy shows you what you could build there.", "And what it could earn."];
export function WelcomeWords({ phase }: { phase: WelcomePhase }) {
  const i = Math.max(1, Math.min(phase, 3));
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "0 28px", textAlign: "center", opacity: phase === 4 ? 0 : 1, transition: "opacity .3s ease" }}>
      <style>{`@keyframes bzWelWord { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }`}</style>
      <span style={{ font: "300 44px/1.08 var(--font-sans)", letterSpacing: "-.02em", animation: "bzWelWord .7s .1s cubic-bezier(.2,.8,.2,1) both" }}>Welcome<br />to Breezy</span>
      <span key={i} style={{ minHeight: 52, font: "400 18px/26px var(--font-sans)", color: "var(--fg-2)", textWrap: "balance", animation: `bzWelWord .45s ${i === 1 ? 350 : 60}ms cubic-bezier(.2,.8,.2,1) both` } as React.CSSProperties}>{LINES[i]}</span>
    </div>
  );
}
