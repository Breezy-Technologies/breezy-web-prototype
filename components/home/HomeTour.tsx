"use client";
// The freebie tour on Home (18 Dec toolbar comments, William: the onboarding's Comps on the go /
// See what could be built / Uncover hidden value walkthrough happens once the user has landed on
// Home, on For you cards from the pins of the area they picked, before the paywall; then the heat
// map step, moved out of onboarding too). Each card step rings a feed card (scrolled into view),
// pans the map to its home and lights its pin and its preview card on the map too, with that
// home's own figure, the same one its property panel shows. The last step rings the Layers
// control with the ROI heat on.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Spotlight } from "@/components/comps/CompWhy";
import { useMapCtx } from "@/components/map/MapProvider";
import { Listing, shortPrice } from "@/lib/fake";
import { ledger, siteOf, upsideOf } from "@/lib/roi";

const CARDS = [
  { k: "comps", title: "Comps on the go", body: "Get property values backed by market data, so you can make your next call with confidence." },
  { k: "ub", title: "See what could be built", body: "Uncover build potential with zoning insights that reveal what a property could become." },
  { k: "roi", title: "Uncover hidden value", body: "Show clients what a property could return as a resale or a rental." },
] as const;
const HEAT = { title: "See where the upside is", body: "The heat map shades ROI and build potential block by block, so you know where to look first. Switch layers here any time." };

export function HomeTour({ items, onHover, onDone, mapLeft = 520, startAt = 0 }: { /** The step to start on (Journeys panel: 3 = the heat map). */ startAt?: number; items: Listing[]; onHover: (id: number | null) => void; onDone: () => void; /** Where the free map starts (px from the left), to centre the home in it. */ mapLeft?: number }) {
  const { map, setHeat } = useMapCtx();
  const [i, setI] = useState(startAt);
  // One card per step: any home for comps, then the feed's Underbuilt and High ROI homes
  // (else the next cards), never the same card twice.
  const picks = useMemo(() => {
    const out: Listing[] = [];
    const take = (f: (l: Listing) => boolean) => { const l = items.find(x => f(x) && !out.includes(x)) || items.find(x => !out.includes(x)); if (l) out.push(l); };
    take(() => true); take(l => l.opp === "ub"); take(l => l.opp === "roi");
    return out;
  }, [items]);
  const n = picks.length + 1; // + the heat map step
  const heat = i === picks.length;
  const l = heat ? null : picks[i];
  useEffect(() => {
    if (!l) { onHover(null); setHeat("roi"); return; }
    onHover(l.id);
    document.querySelector<HTMLElement>(`[data-feed-id="${l.id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    // The pin and its preview card, together, in the middle of the free map (18 Dec toolbar
    // comment): the card sits above the pin (~300 px), so the pin goes half a card below centre.
    // The map's padding already leaves out the left column, so only the vertical offset is needed.
    if (map) map.easeTo({ center: [l.lng, l.lat], offset: [0, 160], duration: 800 });
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  // Keep this step's home lit while the step is open: the map's own hover handling (a pin or
  // preview left mid-pan) can clear it, which took the preview card away.
  useEffect(() => {
    if (!l) return;
    const id = setInterval(() => onHover(l.id), 400);
    return () => clearInterval(id);
  }, [l?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onHover(null), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!picks.length && !items.length) onDone(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const target = useCallback(() => (l ? document.querySelector<HTMLElement>(`[data-feed-id="${l.id}"]`) : document.querySelector<HTMLElement>("[data-layers-card]")), [l]);
  const also = useCallback(() => l ? [
    document.querySelector<HTMLElement>(`[data-pin="${l.id}"]`)?.firstElementChild as HTMLElement | null,
    document.querySelector<HTMLElement>(`[data-hover-card="${l.id}"]`),
  ] : [], [l]);
  const next = () => (i === n - 1 ? onDone() : setI(i + 1));
  if (heat) return (
    <Spotlight key="heat" target={target} radius={20} pad={6} kicker="Get to know Breezy" step={`${n} of ${n}`}
      title={HEAT.title} body={HEAT.body} cta="Continue" onDone={onDone} />
  );
  if (!l) return null;
  const S = CARDS[i];
  const { p, sc } = upsideOf(l);
  const fig = S.k === "comps" ? { lb: "Quick estimate", v: `~${shortPrice(l.qe.value)}`, c: "rgb(18,18,18)" }
    : S.k === "ub" ? { lb: "Max build", v: `${siteOf(l).ub}%`, c: "rgb(147,89,75)" }
    : (() => { const pr = ledger(p, sc.rec, {}).profit; return { lb: "Profit potential", v: pr > 0 ? shortPrice(pr) : "None", c: "rgb(13,87,57)" }; })();
  return (
    <Spotlight key={l.id} target={target} also={also} lock radius={26} pad={6} kicker="Get to know Breezy" step={`${i + 1} of ${n}`}
      title={S.title}
      body={<>
        {S.body}
        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginTop: 10, padding: "10px 12px", borderRadius: 12, background: "rgb(247,244,242)" }}>
          <span style={{ font: "700 11px/14px var(--font-sans)", letterSpacing: ".06em", textTransform: "uppercase", color: "rgb(98,90,89)" }}>{fig.lb}</span>
          <span style={{ font: "300 24px/1 var(--font-sans)", color: fig.c }}>{fig.v}</span>
        </span>
      </>}
      cta="Next" skip="Skip" onDone={next} onSkip={onDone} />
  );
}
