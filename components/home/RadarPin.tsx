"use client";
// Market radar pins (the special pins), from the Onboarding redesign Figma
// (file 2CKvKeUl6XgruMBITGkHbt, node 1520:65016 "Market radar (special pins)"):
// a teardrop marker in the signal's colour with its icon, sitting on a frosted
// glass pill that says what the signal is ("14% price drop", "Withdrawn 4 days
// ago", "190 DOM", "74% Underbuilt", "$1.5m ROI", "$1.5m price estimate").
// Selected or hovered: the marker turns black with a white icon. The pill is white
// with the price pins' shadow (11 Nov review), not the design's frosted glass.
//
// Markers are the design's own exports (public/pins/*.svg). Some include their
// drop shadow (44 × 48 canvas round a 28 × 32 marker), so they're offset to line up.
import { Listing, shortPrice } from "@/lib/fake";
import { ledger, upsideOf } from "@/lib/roi";
import { pulseColor } from "@/lib/pinColors";
import { useMapCtx } from "../map/MapProvider";
import { UNREAD } from "../Unread";

export type RadarKind = "ub" | "drop" | "exp" | "roi" | "wd" | "stale" | "soon" | "bom" | "near" | "comps" | "foreclosure";
const MARKER: Record<RadarKind, { src: string; shadow: boolean; icon: string }> = {
  wd: { src: "/pins/wd.svg", shadow: false, icon: "arrow-u-down-left" },
  exp: { src: "/pins/exp.svg", shadow: false, icon: "hourglass-low" },
  stale: { src: "/pins/stale.svg", shadow: false, icon: "clock-countdown" },
  foreclosure: { src: "/pins/foreclosure.svg", shadow: false, icon: "receipt-x" },
  roi: { src: "/pins/roi.svg", shadow: true, icon: "chart-bar" },
  drop: { src: "/pins/drop.svg", shadow: true, icon: "trend-down" },
  comps: { src: "/pins/comps.svg", shadow: false, icon: "files" },
  ub: { src: "/pins/ub.svg", shadow: true, icon: "target" },
  // 19 Nov (Feng): about_to_expire, back_on_market, nearby_activity. The blue status marker
  // (public/pins/status.svg, the Expired marker without its icon) with the Phosphor icon on top.
  soon: { src: "/pins/status.svg", shadow: false, icon: "hourglass-medium" },
  bom: { src: "/pins/status.svg", shadow: false, icon: "arrow-counter-clockwise" },
  near: { src: "/pins/status.svg", shadow: false, icon: "map-pin-area" },
};
/** Markers drawn as a blank shape with the icon laid over it. */
const ICON_OVER = new Set<RadarKind>(["soon", "bom", "near"]);

/** The price pins' shadow (PricePins DROP), shared so the two pin styles match. */
export const PIN_SHADOW = "0 0 0 .5px rgba(30,18,12,.06),0 1px 2px rgba(30,18,12,.10),0 4px 12px rgba(30,18,12,.16)";
const roiCache = new Map<number, string>();
/** The pill's words, from the listing's own signal. */
export function radarLabel(l: Listing): string {
  const why = l.oppWhy || "";
  const m = (re: RegExp) => (why.match(re) || [])[1];
  switch (l.opp) {
    case "drop": return `${m(/(\d+)% price drop/) ?? 10}% price drop`;
    case "exp": return `Expired ${m(/Expired (\d+ days? ago|yesterday)/) ?? "recently"}`;
    case "wd": return `Withdrawn ${m(/Withdrawn (\d+ days? ago|yesterday)/) ?? "recently"}`;
    case "stale": return `${m(/On market (\d+) days/) ?? l.dom} DOM`;
    case "soon": return `Expires in ${m(/Expires in (\d+ days?|a day)/) ?? "a week"}`;
    case "bom": return `Back on market ${m(/Back on market (\d+ days? ago|yesterday|today)/) ?? "recently"}`;
    case "near": return m(/^(\d+ sales? nearby|New listing nearby)/) ?? "Activity nearby";
    case "ub": return `${l.ub}% Underbuilt`;
    case "roi": {
      // The Upside report's profit for its recommended build (same as the detail tile).
      const hit = roiCache.get(l.id);
      if (hit) return hit;
      let out = `${l.roi}% ROI`;
      try { const { p, sc } = upsideOf(l); const profit = ledger(p, sc.rec, {}).profit; if (profit > 0) out = `${shortPrice(profit)} ROI`; } catch {}
      roiCache.set(l.id, out);
      return out;
    }
    default: return "";
  }
}

export function RadarPin({ l, kind, label, dark, pulse, bell }: { l: Listing; kind: RadarKind; label: string; dark: boolean; pulse: boolean; /** Alerts are on for this home (saved property). */ bell?: boolean }) {
  const mk = MARKER[kind];
  // Satellite (1 Dec review: "nothing's pulsating here"): the soft pulse vanished in the
  // photo, so there it's stronger, with a white edge on the ring.
  const sat = useMapCtx().mode === "satellite";
  return (
    <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <span style={{ position: "relative", width: 28, height: 32, zIndex: 1 }}>
        {/* Unseen pins pulse softly from the marker's head (kept from the 10 Nov review). */}
        {pulse && !dark && <>
          <span style={{ position: "absolute", left: 3, top: 3, width: 22, height: 22, borderRadius: 9999, zIndex: -1, background: pulseColor(l.opp, sat ? 0.85 : 0.42), animation: `sigPulse 2.2s cubic-bezier(.2,.6,.3,1) ${(l.id % 7) * 0.3}s infinite`, pointerEvents: "none" }} />
          <span style={{ position: "absolute", left: 3, top: 3, width: 22, height: 22, borderRadius: 9999, zIndex: -1, boxShadow: sat ? `0 0 0 2.5px rgba(255,255,255,.95),0 0 0 5px ${pulseColor(l.opp, 0.9)}` : `0 0 0 2px ${pulseColor(l.opp, 0.7)}`, animation: `sigRing 2.2s cubic-bezier(.2,.6,.3,1) ${(l.id % 7) * 0.3 + 0.5}s infinite`, pointerEvents: "none" }} />
        </>}
        {dark ? <>
          <img src="/pins/selected.svg" alt="" width={44} height={48} style={{ position: "absolute", left: -8, top: -4, width: 44, height: 48, maxWidth: "none" }} />
          {kind === "foreclosure"
            ? <img src="/pins/selected-foreclosure-icon.svg" alt="" width={14} height={14} style={{ position: "absolute", left: 7, top: 7 }} />
            : <i className={`ph-bold ph-${mk.icon}`} style={{ position: "absolute", left: 6, top: 6, width: 16, height: 16, fontSize: 15, lineHeight: "16px", textAlign: "center", color: "rgb(253,252,252)" }} />}
        </> : <>
          <img src={mk.src} alt="" width={mk.shadow ? 44 : 28} height={mk.shadow ? 48 : 32}
            style={mk.shadow ? { position: "absolute", left: -8, top: -4, width: 44, height: 48, maxWidth: "none" } : { position: "absolute", left: 0, top: 0, width: 28, height: 32 }} />
          {ICON_OVER.has(kind) && <i className={`ph-bold ph-${mk.icon}`} style={{ position: "absolute", left: 6, top: 6, width: 16, height: 16, fontSize: 15, lineHeight: "16px", textAlign: "center", color: "rgb(253,252,252)" }} />}
        </>}
      </span>
      {/* The label pill: white with the price pins' drop shadow (review: not the design's
          frosted glass), 20 px, 12 px bold. No label (onboarding steps without labels): marker only. */}
      {label && <span style={{
        marginTop: -2, height: 20, display: "flex", alignItems: "center", padding: "0 8px", borderRadius: 9999, whiteSpace: "nowrap",
        background: "var(--paper)", boxShadow: PIN_SHADOW,
        font: "700 12px/1.26 var(--font-sans)", letterSpacing: ".25px", color: "rgb(18,18,18)",
      }}>{label}{bell && <i className="ph-fill ph-bell" title="Alerts on" aria-label="Alerts on" style={{ marginLeft: 5, fontSize: 12, color: UNREAD }} />}</span>}
    </span>
  );
}
