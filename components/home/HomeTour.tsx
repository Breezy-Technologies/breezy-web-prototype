"use client";
// The freebie tour on Home (18 Dec toolbar comments, William: the onboarding's Comps on the go /
// See what could be built / Uncover hidden value walkthrough happens once the user has landed on
// Home, on For you cards from the pins of the area they picked, before the paywall). Each step
// rings a feed card (scrolled into view), lights its pin on the map and explains the feature
// with that home's own figure, the same one its property panel shows.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Spotlight } from "@/components/comps/CompWhy";
import { Listing, shortPrice } from "@/lib/fake";
import { ledger, siteOf, upsideOf } from "@/lib/roi";

const STEPS = [
  { k: "comps", title: "Comps on the go", body: "Get property values backed by market data, so you can make your next call with confidence." },
  { k: "ub", title: "See what could be built", body: "Uncover build potential with zoning insights that reveal what a property could become." },
  { k: "roi", title: "Uncover hidden value", body: "Show clients what a property could return as a resale or a rental." },
] as const;

export function HomeTour({ items, onHover, onDone }: { items: Listing[]; onHover: (id: number | null) => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  // One card per step: any home for comps, then the feed's Underbuilt and High ROI homes
  // (else the next cards), never the same card twice.
  const picks = useMemo(() => {
    const out: Listing[] = [];
    const take = (f: (l: Listing) => boolean) => { const l = items.find(x => f(x) && !out.includes(x)) || items.find(x => !out.includes(x)); if (l) out.push(l); };
    take(() => true); take(l => l.opp === "ub"); take(l => l.opp === "roi");
    return out;
  }, [items]);
  const l = picks[i];
  useEffect(() => {
    if (!l) return;
    onHover(l.id);
    const el = document.querySelector<HTMLElement>(`[data-feed-id="${l.id}"]`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [l?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onHover(null), []); // eslint-disable-line react-hooks/exhaustive-deps
  const target = useCallback(() => (l ? document.querySelector<HTMLElement>(`[data-feed-id="${l.id}"]`) : null), [l]);
  useEffect(() => { if (!picks.length) onDone(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!l) return null;
  const S = STEPS[i];
  const { p, sc } = upsideOf(l);
  const fig = S.k === "comps" ? { lb: "Quick estimate", v: `~${shortPrice(l.qe.value)}`, c: "rgb(18,18,18)" }
    : S.k === "ub" ? { lb: "Max build", v: `${siteOf(l).ub}%`, c: "rgb(147,89,75)" }
    : (() => { const pr = ledger(p, sc.rec, {}).profit; return { lb: "Profit potential", v: pr > 0 ? shortPrice(pr) : "None", c: "rgb(13,87,57)" }; })();
  const last = i === picks.length - 1;
  return (
    <Spotlight key={l.id} target={target} radius={26} pad={6} kicker="Get to know Breezy" step={`${i + 1} of ${picks.length}`}
      title={S.title}
      body={<>
        {S.body}
        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginTop: 10, padding: "10px 12px", borderRadius: 12, background: "rgb(247,244,242)" }}>
          <span style={{ font: "700 11px/14px var(--font-sans)", letterSpacing: ".06em", textTransform: "uppercase", color: "rgb(98,90,89)" }}>{fig.lb}</span>
          <span style={{ font: "300 24px/1 var(--font-sans)", color: fig.c }}>{fig.v}</span>
        </span>
      </>}
      cta={last ? "Continue" : "Next"} skip={last ? undefined : "Skip"}
      onDone={() => (last ? onDone() : setI(i + 1))} onSkip={onDone} />
  );
}
