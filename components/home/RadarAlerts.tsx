"use client";
// "Your Market Radar is on" (18 Dec, web onboarding after the mobile control flow). Mobile
// asks for push notifications here; on web the alerts go by email (William, 18 Dec). Shown on
// Home once a new web sign-up has started the trial on the paywall.
import { useEffect } from "react";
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

/** An acknowledgement, not a setup (31 Dec, Jimsy: "we should auto opt them in"): the email alerts
 *  are already on, one button says got it, and Settings → Notifications changes them. */
export function RadarAlerts({ email, area, n, onDone }: { email: string; area: string; n: number; onDone: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onDone]);
  return (
    <div onClick={onDone} style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(23,17,16,.24)", animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="Your Market Radar is on" onClick={e => e.stopPropagation()}
        style={{ position: "absolute", left: "50%", top: "50%", width: 460, maxWidth: "calc(100vw - 32px)", display: "flex", flexDirection: "column", gap: 16, padding: "28px 28px 24px", borderRadius: 28, background: "var(--paper)", boxShadow: "0 24px 70px rgba(30,18,12,.28)", animation: "bzModalIn .4s cubic-bezier(.2,.8,.2,1) both" }}>
        <AlertStack />
        <span style={{ textAlign: "center", font: "300 30px/36px var(--font-sans)", letterSpacing: "-.02em" }}>Your Market Radar is on</span>
        <span style={{ textAlign: "center", font: "400 15px/22px var(--font-sans)", color: "var(--fg-2)", textWrap: "pretty" } as React.CSSProperties}>
          Breezy is watching {area} for {n} kind{n === 1 ? "" : "s"} of opportunity. When a new one comes up, we&apos;ll email you at <b style={{ color: "var(--ink)" }}>{email}</b>.
        </span>
        <button autoFocus className="btn-dark" style={{ height: 52, marginTop: 4 }} onClick={onDone}>Got it</button>
        <span style={{ textAlign: "center", font: "400 13px/18px var(--font-sans)", color: "var(--fg-2)" }}>Change this any time in Settings, under Notifications.</span>
      </div>
    </div>
  );
}
