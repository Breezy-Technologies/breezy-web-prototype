"use client";
// "Your Market Radar is set up" (18 Dec, web onboarding after the mobile control flow). Mobile
// asks for push notifications here; on web the alerts go by email (William, 18 Dec). Shown on
// Home once a new web sign-up has started the trial on the paywall.
import { useEffect, useState } from "react";
import { SignalDot } from "@/components/PinPalette";

/** Mobile's illustration for this step: the alerts arriving, the newest in front. */
function AlertStack() {
  const row = (t: "wd" | "roi" | "exp", lb: string, when: string, front?: boolean) => (
    <span style={{ display: "flex", alignItems: "center", gap: 12, width: front ? 320 : 250, height: front ? 56 : 48, boxSizing: "border-box", padding: "0 16px 0 12px", borderRadius: front ? 14 : 12, background: "#fff", opacity: front ? 1 : .55, position: "relative", zIndex: front ? 2 : 1, margin: front ? "-12px 0" : 0, boxShadow: front ? "0 6px 18px rgba(58,42,38,.14)" : "none", animation: `riseIn .45s cubic-bezier(.2,.8,.2,1) ${front ? .45 : .2}s both` }}>
      <SignalDot type={t} size={front ? 32 : 24} icon={front ? 17 : 13} />
      <span style={{ flex: 1, font: `700 ${front ? 15 : 13}px/20px var(--font-sans)` }}>{lb}</span>
      <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)" }}>{when}</span>
    </span>
  );
  return (
    <div aria-hidden style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 16px", borderRadius: 24, background: "rgb(245,240,238)" }}>
      {row("wd", "Recently withdrawn", "8m ago")}{row("roi", "High ROI", "now", true)}{row("exp", "Recently expired", "11m ago")}
    </div>
  );
}

export function RadarAlerts({ email, area, n, onDone }: { email: string; area: string; n: number; onDone: (on: boolean) => void }) {
  const [on, setOn] = useState(true);
  const [freq, setFreq] = useState<"instant" | "daily">("instant");
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onDone]);
  const seg = (id: "instant" | "daily", lb: string) => (
    <button key={id} role="radio" aria-checked={freq === id} onClick={() => setFreq(id)} disabled={!on}
      style={{ flex: 1, height: 36, border: "none", borderRadius: 9999, cursor: on ? "pointer" : "default", font: "700 13px/16px var(--font-sans)", background: freq === id && on ? "#fff" : "transparent", color: on ? "var(--ink)" : "var(--fg-3)", boxShadow: freq === id && on ? "0 1px 4px rgba(30,18,12,.14)" : "none" }}>{lb}</button>
  );
  return (
    <div onClick={() => onDone(false)} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(23,17,16,.24)", animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="Your Market Radar is set up" onClick={e => e.stopPropagation()}
        style={{ position: "absolute", left: "50%", top: "50%", width: 460, maxWidth: "calc(100vw - 32px)", display: "flex", flexDirection: "column", gap: 16, padding: "28px 28px 24px", borderRadius: 28, background: "var(--paper)", boxShadow: "0 24px 70px rgba(30,18,12,.28)", animation: "bzModalIn .4s cubic-bezier(.2,.8,.2,1) both" }}>
        <AlertStack />
        <span style={{ textAlign: "center", font: "300 30px/36px var(--font-sans)", letterSpacing: "-.02em" }}>Your Market Radar is set up</span>
        <span style={{ textAlign: "center", font: "400 15px/22px var(--font-sans)", color: "var(--fg-2)", textWrap: "pretty" } as React.CSSProperties}>
          Breezy is watching {area} for {n} kind{n === 1 ? "" : "s"} of opportunity. Get an email when a new one comes up.
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14, borderRadius: 18, background: "rgb(247,244,242)" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
            <span style={{ flex: "none", width: 36, height: 36, borderRadius: 9999, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-envelope-simple" style={{ fontSize: 18 }} /></span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
              <span style={{ font: "700 15px/20px var(--font-sans)" }}>Email alerts</span>
              <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>
            </span>
            <input type="checkbox" role="switch" checked={on} onChange={e => setOn(e.target.checked)} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
            <span aria-hidden style={{ flex: "none", width: 44, height: 26, borderRadius: 9999, background: on ? "rgb(49,140,96)" : "rgba(18,18,18,.18)", position: "relative", transition: "background .2s" }}>
              <span style={{ position: "absolute", top: 3, left: on ? 21 : 3, width: 20, height: 20, borderRadius: 9999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .2s" }} />
            </span>
          </label>
          <div role="radiogroup" aria-label="How often" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 9999, background: "rgba(18,18,18,.06)", opacity: on ? 1 : .6 }}>
            {seg("instant", "As they happen")}{seg("daily", "Daily digest")}
          </div>
        </div>
        <button className="btn-dark" style={{ height: 52 }} onClick={() => onDone(on)}>{on ? "Turn on email alerts" : "Continue"}</button>
        <button className="btn-ghost" style={{ alignSelf: "center", font: "400 14px/18px var(--font-sans)", color: "var(--fg-2)" }} onClick={() => onDone(false)}>Not now</button>
      </div>
    </div>
  );
}
