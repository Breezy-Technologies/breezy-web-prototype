"use client";
// Recording mode's last beat of the buyer-alert shot (lib/reel.ts; Jenell's brief: "ideally end
// on a new match alert"; her storyboard: "3 new matches for Steve Hall"): a few seconds after the
// buyer's search is saved, a notification slides in top right with the matches' photos, and the
// saved search gets its "n new". Clicking it opens the first match.
import { useEffect, useState } from "react";
import type { Listing } from "@/lib/fake";
import { shortPrice } from "@/lib/fake";

export type ReelMatch = { buyer: string; items: Listing[] };

export function ReelAlert({ m, onOpen, onClose }: { m: ReelMatch | null; onOpen: (l: Listing) => void; onClose: () => void }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!m) { setShown(false); return; }
    const a = requestAnimationFrame(() => setShown(true));
    const t = setTimeout(() => { setShown(false); setTimeout(onClose, 400); }, 9000);
    return () => { cancelAnimationFrame(a); clearTimeout(t); };
  }, [m]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m || !m.items.length) return null;
  const first = m.items[0], n = m.items.length;
  return (
    <button onClick={() => { setShown(false); onOpen(first); setTimeout(onClose, 400); }}
      style={{
        position: "fixed", top: 20, right: 20, zIndex: 120, width: 380, padding: 16, display: "flex", flexDirection: "column", gap: 12,
        textAlign: "left", border: "none", borderRadius: 22, cursor: "pointer", color: "var(--ink)",
        background: "rgba(253,252,252,.92)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
        boxShadow: "0 0 0 .5px rgba(13,12,12,.08),0 18px 48px rgba(30,18,12,.22)",
        transform: shown ? "translateY(0)" : "translateY(-140%)", opacity: shown ? 1 : 0,
        transition: "transform .55s cubic-bezier(.2,.9,.25,1.15), opacity .35s",
      }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <img src="/brand/brandmark.svg" alt="" width={22} height={22} />
        <span style={{ font: "700 13px/16px var(--font-sans)", letterSpacing: ".04em", textTransform: "uppercase", color: "var(--fg-2)" }}>Breezy</span>
        <span style={{ marginLeft: "auto", font: "400 13px/16px var(--font-sans)", color: "var(--fg-2)" }}>now</span>
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ font: "700 16px/21px var(--font-sans)" }}>{n} new match{n === 1 ? "" : "es"} for {m.buyer}</span>
        <span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--fg-2)" }}>{first.addr} · {shortPrice(first.price)} · {first.beds} bd · fits {m.buyer.split(" ")[0]}&rsquo;s search</span>
      </span>
      <span style={{ display: "flex", gap: 6 }}>
        {m.items.slice(0, 3).map(l => (
          <span key={l.id} style={{ flex: 1, height: 72, borderRadius: 12, background: `#eee center / cover url(${l.photos[0]})` }} />
        ))}
      </span>
    </button>
  );
}
