"use client";
// The "Breezy is live in {market}" email (28 Dec, Tao / William, BREEZY-8716): what a visitor who
// pressed Notify me on "We're not in Austin yet" gets once the market opens. The email itself is
// a static, email-safe file (public/emails/market-live.html) the team can take as is; this page
// shows it in a mail window. Journeys panel → "Email: Breezy is live in Austin".
import React, { useEffect, useRef, useState } from "react";
import { journeyAt, takeJourneyParam } from "@/lib/protoJourneys";

const INK = "rgb(18,18,18)", MUTED = "rgb(98,90,89)";

export default function MarketEmail() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(980);
  const fit = () => { const d = frame.current?.contentDocument; if (d?.body) setH(d.body.scrollHeight); };
  useEffect(() => { takeJourneyParam(); journeyAt("market-email:live"); fit(); window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit); }, []);
  return (
    <main style={{ position: "fixed", inset: 0, zIndex: 100, overflowY: "auto", background: "rgb(245,243,243)", padding: "28px 16px 40px", boxSizing: "border-box" }}>
      <div style={{ width: 720, maxWidth: "100%", margin: "0 auto", borderRadius: 14, overflow: "hidden", background: "rgb(253,252,252)", boxShadow: "0 24px 60px rgba(30,18,12,.18)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "18px 28px 14px" }}>
          <span style={{ font: "700 20px/26px var(--font-sans)", color: INK }}>Breezy is now in Austin</span>
          <span style={{ font: "400 13px/18px var(--font-sans)", color: MUTED }}><b style={{ color: INK }}>Breezy</b> &lt;no-reply@breezy.com&gt; · to me</span>
        </div>
        <iframe ref={frame} src="/emails/market-live.html" title="Breezy is live in Austin" onLoad={fit} style={{ display: "block", width: "100%", height: h, border: "none" }} />
      </div>
    </main>
  );
}
