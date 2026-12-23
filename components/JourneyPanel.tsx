"use client";
// The prototype's journey selector (18 Dec, William; after Ann's mobile prototype's Settings and
// Screens panels): pick a journey, New / Returning user and the plan, then jump to any screen.
// Floats top right on every page but the simulated iPhone; "Hide" folds it to a pill.
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useReel } from "./useReel";
import { JOURNEYS, Screen, readJourney, screens, userNote, writeJourney, type JourneyState } from "@/lib/protoJourneys";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", CLAY = "rgb(147,89,75)";

export function JourneyPanel() {
  const path = usePathname();
  const router = useRouter();
  const [s, setS] = useState<JourneyState | null>(null);
  /** /login uses the right side (the scan card, the simulated iPhone): the panel starts folded there. */
  const [loginOpen, setLoginOpen] = useState(false);
  useEffect(() => {
    setS(readJourney());
    const on = (e: Event) => setS((e as CustomEvent).detail as JourneyState);
    window.addEventListener("bz-journey-state", on);
    return () => window.removeEventListener("bz-journey-state", on);
  }, []);
  const reel = useReel(); // recording mode (lib/reel.ts): no prototype tools in frame
  if (!s || reel || path?.startsWith("/link") || path?.startsWith("/reel")) return null;
  const onLogin = path?.startsWith("/login") || path?.startsWith("/start"); // folded where a phone frame uses that side
  const set = (p: Partial<JourneyState>) => { if (onLogin && p.open !== undefined) { setLoginOpen(p.open); return; } writeJourney({ ...s, ...p }); };
  const route = (path || "/").split("/")[1] || "onboarding";
  const go = (x: Screen) => {
    writeJourney({ ...s, at: `${x.route}:${x.key}` });
    if (route === x.route) window.dispatchEvent(new CustomEvent("bz-journey", { detail: x.key }));
    else router.push(`/${x.route}?j=${encodeURIComponent(x.key)}`);
  };
  const list = screens(s.j, s.user);
  const seg = (on: boolean, lb: string, f: () => void) => (
    <button onClick={f} style={{ flex: 1, height: 30, border: "none", borderRadius: 9999, cursor: "pointer", font: "700 12px/16px var(--font-sans)", background: on ? INK : "transparent", color: on ? "rgb(253,252,252)" : MUTED }}>{lb}</button>
  );
  const card: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 20, background: "rgba(253,252,252,.97)", boxShadow: "0 0 0 .5px rgba(13,12,12,.08),0 12px 32px rgba(30,18,12,.16)", backdropFilter: "blur(10px)" };
  const kick: React.CSSProperties = { font: "700 11px/14px var(--font-sans)", letterSpacing: ".1em", textTransform: "uppercase", color: CLAY };

  if (onLogin ? !loginOpen : !s.open) return (
    <button data-journeys="" onClick={() => set({ open: true })} title="Prototype journeys" style={{ position: "fixed", right: 16, top: 16, zIndex: 1000, height: 34, padding: "0 14px 0 10px", display: "flex", alignItems: "center", gap: 8, border: "none", borderRadius: 9999, background: INK, color: "rgb(253,252,252)", font: "700 12px/16px var(--font-sans)", cursor: "pointer", boxShadow: "0 6px 18px rgba(30,18,12,.24)" }}>
      <i className="ph-bold ph-path" style={{ fontSize: 15 }} />Journeys
    </button>
  );
  let lastSection: string | undefined;
  return (
    <aside data-journeys="" aria-label="Prototype journeys" className="no-scrollbar" style={{ position: "fixed", right: 16, top: 16, zIndex: 1000, width: 252, maxHeight: route === "home" ? "calc(100vh - 360px)" : "calc(100vh - 32px)" /* on Home, above the map controls */, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={card}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={kick}>Journeys</span>
          <button onClick={() => set({ open: false })} className="btn-ghost" style={{ height: 24, padding: "0 8px", font: "400 12px/16px var(--font-sans)", color: MUTED }}>Hide</button>
        </span>
        <label style={{ position: "relative", display: "block" }}>
          <select value={s.j} onChange={e => set({ j: e.target.value as JourneyState["j"], at: undefined })}
            style={{ width: "100%", height: 38, padding: "0 32px 0 12px", appearance: "none", border: "none", borderRadius: 12, background: "rgb(241,239,238)", font: "700 13px/16px var(--font-sans)", color: INK, cursor: "pointer" }}>
            {JOURNEYS.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
          <i className="ph-bold ph-caret-down" style={{ position: "absolute", right: 12, top: 12, fontSize: 13, pointerEvents: "none" }} />
        </label>
        <span style={{ font: "400 12px/17px var(--font-sans)", color: MUTED }}>{JOURNEYS.find(x => x.id === s.j)?.blurb}</span>
        {s.j === "onboarding" && <>
          <span style={{ font: "700 12px/16px var(--font-sans)", color: INK, marginTop: 2 }}>User</span>
          <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 9999, background: "rgb(241,239,238)" }}>
            {seg(s.user === "new", "New user", () => set({ user: "new", at: undefined }))}{seg(s.user === "returning", "Returning user", () => set({ user: "returning", at: undefined }))}
          </div>
          <span style={{ font: "700 12px/16px var(--font-sans)", color: INK }}>Plan</span>
          <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 9999, background: "rgb(241,239,238)" }}>
            {seg(s.plan === "locked", "Locked", () => set({ plan: "locked" }))}{seg(s.plan === "trial", "Free trial", () => set({ plan: "trial" }))}
          </div>
          <span style={{ font: "400 12px/17px var(--font-sans)", color: MUTED }}>{userNote(s.user, s.plan)}</span>
        </>}
      </div>
      <div style={{ ...card, gap: 2, padding: "14px 8px 10px" }}>
        <span style={{ ...kick, padding: "0 8px 6px" }}>Screens</span>
        {list.map((x, i) => {
          const head = x.section && x.section !== lastSection ? x.section : null;
          if (x.section) lastSection = x.section;
          const on = s.at === `${x.route}:${x.key}`;
          return (
            <div key={x.route + x.key} style={{ display: "contents" }}>
              {head && <span style={{ padding: i ? "10px 8px 4px" : "0 8px 4px", font: "700 11px/14px var(--font-sans)", color: MUTED }}>{head}</span>}
              <button onClick={() => go(x)} className="hover-row"
                style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 30, padding: "4px 8px", border: "none", borderRadius: 10, textAlign: "left", cursor: "pointer", background: on ? INK : "transparent", color: on ? "rgb(253,252,252)" : INK, font: "400 13px/17px var(--font-sans)" }}>
                <span style={{ flex: "none", width: 18, font: "700 11px/14px var(--font-sans)", color: on ? "rgba(253,252,252,.7)" : "rgb(150,140,136)", fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                {x.label}
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
