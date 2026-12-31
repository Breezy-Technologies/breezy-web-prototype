"use client";
// The freebie tour on Home (18 Dec toolbar comments, William: the onboarding's Comps on the go /
// See what could be built / Uncover hidden value walkthrough happens once the user has landed on
// Home, on For you cards from the pins of the area they picked, before the paywall; then the heat
// map step, moved out of onboarding too). Each card step rings a feed card (scrolled into view),
// pans the map to its home and lights its pin and its preview card on the map too, with that
// home's own figure, the same one its property panel shows. The last step rings the Layers
// control with the ROI heat on.
// Before the heat map, one property on us (29 Dec sprint planning, James / William): the page of
// the first For you home worth unlocking opens with everything unlocked (estimate, Max build, Profit potential,
// then the owner's contact details), without using a report or a contact. It's presented, not
// chosen, and the walkthrough stays locked in.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Spotlight } from "@/components/comps/CompWhy";
import { useMapCtx } from "@/components/map/MapProvider";
import { feedOrder } from "./ForYouFeed";
import { Listing, shortPrice } from "@/lib/fake";
import { ledger, siteOf, upsideOf } from "@/lib/roi";

const CARDS = [
  { k: "comps", title: "Comps on the go", body: "Get property values backed by market data, so you can make your next call with confidence." },
  { k: "ub", title: "See what could be built", body: "Uncover build potential with zoning insights that reveal what a property could become." },
  { k: "roi", title: "Uncover hidden value", body: "Show clients what a property could return as a resale or a rental." },
] as const;
const HEAT = { title: "See where the upside is", body: "The heat map shades ROI and build potential block by block, so you know where to look first. Switch layers here any time." };

const FREE = [
  { k: "value", title: "This one’s on us", body: "Your first opportunity, fully unlocked: what it’s worth, how much more you could build, and the profit that could make." },
  { k: "owner", title: "Talk to the owner", body: "Their phone, email and mailing address, ready to copy. This property stays unlocked for you." },
] as const;
export type TourStart = "cards" | "free" | "heat";

export function HomeTour({ items, onHover, onDone, onFree, startAt = "cards" }: { /** The step to start on (Journeys panel). */ startAt?: TourStart; items: Listing[]; /** Open the free property's page (null: close it). */ onFree: (l: Listing | null) => void; onHover: (id: number | null) => void; onDone: () => void }) {
  const { map, setHeat } = useMapCtx();
  // One card per step: the feed's first home with room to build and a profit for comps (the one we then unlock), then the feed's Underbuilt and High ROI homes
  // (else the next cards), never the same card twice.
  const picks = useMemo(() => {
    const out: Listing[] = [], feed = feedOrder(items);
    const take = (f: (l: Listing) => boolean) => { const l = feed.find(x => f(x) && !out.includes(x)) || feed.find(x => !out.includes(x)); if (l) out.push(l); };
    // The home we give away has something to unlock: room to build and a profit worth showing
    // (31 Dec: the feed's first home could read "Max build 0%" on "This one's on us").
    const worth = (l: Listing) => { if (siteOf(l).ub < 30) return false; const { p, sc } = upsideOf(l); return ledger(p, sc.rec, {}).profit >= 100000; };
    take(worth); take(l => l.opp === "ub"); take(l => l.opp === "roi");
    return out;
  }, [items]);
  const [i, setI] = useState(startAt === "cards" ? 0 : picks.length + (startAt === "heat" ? FREE.length : 0));
  const n = picks.length + FREE.length + 1; // the cards, the free property, the heat map
  const heat = i === n - 1;
  const l = picks[i] ?? null;
  const free = !l && !heat ? FREE[i - picks.length] : null, freeOn = !!free;
  useEffect(() => { onFree(freeOn ? picks[0] ?? null : null); }, [freeOn]); // eslint-disable-line react-hooks/exhaustive-deps
  // Bring the step's part of the property page into view once the page has opened.
  useEffect(() => {
    if (!free) return;
    const t = setTimeout(() => {
      const owner = free.k === "owner", el = document.querySelector<HTMLElement>(owner ? "[data-owner-section]" : "[data-qe-card]");
      if (el && !owner) el.style.scrollMarginTop = "150px"; // clear of the sticky header and tabs
      el?.scrollIntoView({ block: owner ? "center" : "start", behavior: "smooth" });
    }, 350);
    return () => clearTimeout(t);
  }, [free]);
  useEffect(() => {
    if (free) { onHover(null); return; }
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
  const target = useCallback(() => free ? document.querySelector<HTMLElement>(free.k === "owner" ? "[data-owner-section]" : "[data-report-group]") : (l ? document.querySelector<HTMLElement>(`[data-feed-id="${l.id}"]`) : document.querySelector<HTMLElement>("[data-layers-card]")), [l, free]);
  const also = useCallback(() => free?.k === "value" ? [document.querySelector<HTMLElement>("[data-qe-card]")] : l ? [
    document.querySelector<HTMLElement>(`[data-pin="${l.id}"]`)?.firstElementChild as HTMLElement | null,
    document.querySelector<HTMLElement>(`[data-hover-card="${l.id}"]`),
  ] : [], [l, free]);
  const next = () => (i === n - 1 ? onDone() : setI(i + 1));
  if (heat) return (
    <Spotlight key="heat" target={target} radius={20} pad={6} kicker="Get to know Breezy" step={`${n} of ${n}`}
      title={HEAT.title} body={HEAT.body} cta="Continue" onDone={onDone} />
  );
  if (free) return (
    <Spotlight key={free.k} target={target} also={also} lock radius={20} pad={free.k === "owner" ? -4 : 6} kicker="Get to know Breezy" step={`${i + 1} of ${n}`}
      title={free.title} body={free.body} cta="Next" skip="Skip" onDone={next} onSkip={onDone} />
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
