"use client";
// The holiday gift for existing subscribers, on web (3 Dec mid-sprint; mobile design: Figma
// "Onboarding redesign" 2CKvKeUl6XgruMBITGkHbt, 1800:12374 "Current users": a sheet with the
// gift, "A little holiday thank you", Claim offer, then a "You've claimed your discount" toast).
// Who sees what (`holidayDue` in lib/billing.ts):
//   · subscribers billed on the web (Stripe): this modal on login; Claim offer applies it here
//     (Christian's proposal, agreed);
//   · subscribers billed by the App Store: nothing on the web (4 Dec, team: iPhone offers aren't
//     supported on the web, so no claim or QR to the app);
//   · new users and launch / VIP users whose free access ends: the holiday paywall, not this.
// The discount must be claimed, not just seen (30 Nov weekly). Closing without claiming leaves
// the promotion card bottom right of the map (components/billing/PromoCard.tsx) as the way back.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { HOLIDAY_PAYWALL as H } from "@/lib/pricing.config";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)", PAPER = "rgb(253,252,252)";

export function HolidayClaim({ onClaim, onClose }: { onClaim: () => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  const claim = () => { if (busy) return; setBusy(true); setTimeout(onClaim, 700); };

  return createPortal(
    <div onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 460, background: "rgba(18,15,14,.42)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, animation: "fadeIn .2s ease both" }}>
      <div role="dialog" aria-label="A little holiday thank you"
        style={{ position: "relative", width: 440, maxWidth: "100%", maxHeight: "calc(100vh - 48px)", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "32px 32px 28px", borderRadius: 28, background: PAPER, boxShadow: "0 24px 64px rgba(30,18,12,.28)", textAlign: "center", animation: "hvPop .3s cubic-bezier(.2,.8,.2,1) both" }}>
        <button onClick={onClose} aria-label="Close" className="sv-grey" style={{ position: "absolute", right: 16, top: 16, width: 32, height: 32, border: "none", borderRadius: 9999, background: "rgba(13,12,12,.05)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph ph-x" style={{ fontSize: 16, color: INK }} /></button>
        <img src="/paywall/holiday-gift.png" alt="" width={184} height={147} style={{ flex: "none", mixBlendMode: "multiply" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ font: "300 28px/34px var(--font-sans)", letterSpacing: "-.01em", color: INK }}>A little holiday thank you</span>
          <span style={{ font: "400 16px/24px var(--font-sans)", color: MUTED, textWrap: "pretty" } as React.CSSProperties}>
            As our gift to you, enjoy {H.pct}% off Breezy until {H.until}. Claim it and it applies from your next billing date.
          </span>
        </div>
        <button onClick={claim} disabled={busy} style={{ alignSelf: "stretch", marginTop: 8, height: 48, border: "none", borderRadius: 9999, background: INK, color: PAPER, font: "700 15px/20px var(--font-sans)", cursor: busy ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {busy ? <><i className="ph-bold ph-circle-notch" style={{ animation: "spin 0.8s linear infinite" }} />Claiming…</> : "Claim offer"}
        </button>
        <button onClick={onClose} style={{ border: "none", background: "none", padding: 4, font: "700 14px/18px var(--font-sans)", color: INK, cursor: "pointer" }}>Not now</button>
      </div>
    </div>,
    document.body,
  );
}
