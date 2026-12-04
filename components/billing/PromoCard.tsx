"use client";
// Promotions on the map (4 Dec, William): one dismissable card anchored bottom right, beside the
// map controls. Ported from the canvas's bottom-right upsell card ("Home Web.dc.html",
// `showUpsellBr`: 205 px, white, a dismiss ×, a round icon on a soft halo, a bold line, one
// line, a small black button; it steps aside while Layers or the map key is open).
// Today's promotion is the holiday gift for existing subscribers (`holidayDue`): its button opens
// the claim modal (components/billing/HolidayClaim.tsx). Dismissing hides it for the session;
// claiming removes it. Add more promotions to `PROMOS`; the first one due shows.
import { useEffect, useState } from "react";
import { type BillingState, holidayDue, paywall, useBilling } from "@/lib/billing";
import { HOLIDAY_PAYWALL as H } from "@/lib/pricing.config";

const INK = "rgb(17,16,16)";
type Promo = { id: string; due: (s: BillingState) => boolean; art: string; title: string; sub: string; cta: (s: BillingState) => string; go: () => void };
const PROMOS: Promo[] = [
  { id: "holiday", due: holidayDue, art: "/paywall/holiday-gift.png", title: "A little holiday thank you", sub: `Enjoy ${H.pct}% off Breezy until ${H.until}.`,
    cta: () => "Claim offer", go: () => paywall.open({ kind: "holiday" }) },
];
const offKey = (id: string) => `bz-promo-off:${id}`;

export function PromoCard({ right, bottom = 20 }: { right: number; bottom?: number }) {
  const s = useBilling();
  const [off, setOff] = useState<string[]>([]);
  useEffect(() => { try { setOff(PROMOS.filter(p => sessionStorage.getItem(offKey(p.id))).map(p => p.id)); } catch {} }, []);
  const p = PROMOS.find(x => x.due(s) && !off.includes(x.id));
  if (!p) return null;
  const dismiss = () => { try { sessionStorage.setItem(offKey(p.id), "1"); } catch {} setOff(o => [...o, p.id]); };
  return (
    <div role="complementary" aria-label="Promotion"
      style={{ position: "absolute", right, bottom, zIndex: 55, width: 205, boxSizing: "border-box", display: "flex", flexDirection: "column", borderRadius: 16, overflow: "hidden", background: "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.16),0 6px 18px rgba(30,18,12,.08)", pointerEvents: "auto", animation: "fadeIn .3s ease both" }}>
      <button onClick={dismiss} title="Dismiss" className="btn-ghost" style={{ position: "absolute", right: 8, top: 8, zIndex: 1, width: 24, height: 24, padding: 0, border: "none", borderRadius: 9999, background: "none", color: "rgb(77,71,69)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <i className="ph-bold ph-x" style={{ fontSize: 11 }} />
      </button>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "15px 12px 8px" }}>
        <span style={{ position: "relative", flex: "none", width: 57, height: 57, borderRadius: "50%", background: "linear-gradient(180deg,rgba(237,205,179,0) 0%,rgba(237,205,179,.2) 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ position: "absolute", left: 8, top: 8, width: 41, height: 41, borderRadius: "50%", background: "linear-gradient(0deg,rgba(237,205,179,0) 0%,rgba(237,205,179,.4) 100%)" }} />
          <img src={p.art} alt="" width={44} height={35} style={{ position: "relative", mixBlendMode: "multiply" }} />
        </span>
        <span style={{ font: "700 15px/20px var(--font-sans)", color: INK, textAlign: "center", textWrap: "balance" } as React.CSSProperties}>{p.title}</span>
        <span style={{ font: "400 12px/16px var(--font-sans)", color: INK, textAlign: "center", textWrap: "pretty" } as React.CSSProperties}>{p.sub}</span>
      </div>
      <div style={{ padding: 12 }}>
        <button onClick={p.go} className="promo-cta" style={{ width: "100%", height: 28, border: "none", borderRadius: 9999, background: INK, font: "700 12px/16px var(--font-sans)", color: "rgb(249,249,249)", cursor: "pointer" }}>{p.cta(s)}</button>
      </div>
      <style>{`.promo-cta:hover{background:rgb(45,40,38)!important}`}</style>
    </div>
  );
}
