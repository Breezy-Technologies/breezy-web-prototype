// AI comps reasons (16 Dec, William: the dev app's per-card reasoning is too busy; show the
// match % only, the reasons on hover, the full analysis on click with the card isolated).
// The product's comps job returns, per comp, a write-up, the factors that moved the match and
// a comparability score per aspect (Shelly's dev build, BREEZY-8142). Until the prototype has
// that service, they are seeded per comp from its real figures (size, beds, lot, year,
// distance, sale month, $/ft²) against the subject. TODO(backend): the comps job's reasons.
import { type Comp } from "./comps";
import { hashStr, rng } from "./geo";

export type Subject = { sqft: number; beds: number; baths: number; lotFt: number; year?: number; ppsf?: number } | null;
export type Factor = { label: string; plus: boolean; why: string };
export type Score = { label: string; v: number; note: string };
export type CompWhy = { headline: string; summary: string; factors: Factor[]; scores: Score[] };

const cache = new Map<string, CompWhy>();
const pct = (a: number, b: number) => Math.round((Math.abs(a - b) / Math.max(b, 1)) * 100);
const k = (n: number) => n.toLocaleString("en-US");
const pick = <T,>(R: () => number, xs: T[]) => xs[Math.floor(R() * xs.length)];

export function compWhy(c: Comp, s: Subject): CompWhy {
  const key = `${c.i}|${s ? `${s.sqft}|${s.beds}|${s.lotFt}` : "-"}`, hit = cache.get(key);
  if (hit) return hit;
  const R = rng(hashStr("why:" + c.i));
  const sold = c.st === "S";
  const reno = c.year >= 2000 || R() < 0.3;
  const era = c.year ? (c.year < 1940 ? "pre-war" : c.year < 1970 ? "mid-century" : c.year < 2000 ? "late-century" : "newer") : "";
  const f: Factor[] = [];
  // Size, beds and lot against the subject (the match score's own inputs).
  if (s && s.sqft > 0 && c.sqft > 0) {
    const d = pct(c.sqft, s.sqft);
    f.push(d <= 12 ? { label: "Similar size", plus: true, why: `${k(c.sqft)} ft², within ${d}% of the subject` }
      : { label: c.sqft > s.sqft ? "Larger home" : "Smaller home", plus: false, why: `${k(c.sqft)} ft², ${d}% ${c.sqft > s.sqft ? "bigger" : "smaller"} than the subject` });
    f.push(c.beds === s.beds ? { label: "Same beds", plus: true, why: `${c.beds} beds, like the subject` }
      : { label: `${Math.abs(c.beds - s.beds)} ${c.beds > s.beds ? "more" : "fewer"} bed${Math.abs(c.beds - s.beds) > 1 ? "s" : ""}`, plus: false, why: `${c.beds} beds against the subject's ${s.beds}` });
  }
  f.push(c.mi <= 0.35 ? { label: "Very close", plus: true, why: `${c.mi < 0.1 ? "Under 0.1" : c.mi.toFixed(1)} mi away, same streets` }
    : c.mi <= 0.8 ? { label: "Nearby", plus: true, why: `${c.mi.toFixed(1)} mi away, same neighborhood` }
    : { label: "Farther out", plus: false, why: `${c.mi.toFixed(1)} mi away` });
  if (sold) f.push((c.sm || 12) <= 4 ? { label: "Recent sale", plus: true, why: `Sold ${c.sm || 1} month${(c.sm || 1) > 1 ? "s" : ""} ago` }
    : { label: "Older sale", plus: false, why: `Sold ${c.sm} months ago` });
  if (s && s.lotFt > 0 && c.lot > 0) {
    const d = pct(c.lot, s.lotFt);
    if (d > 30) f.push({ label: c.lot > s.lotFt ? "Bigger lot" : "Smaller lot", plus: false, why: `${k(c.lot)} ft² lot, ${d}% ${c.lot > s.lotFt ? "larger" : "smaller"}` });
  }
  f.push(reno ? { label: "Condition", plus: true, why: c.year >= 2000 ? `Built ${c.year}, move-in ready` : "Renovated, updated kitchen and baths" }
    : { label: "Dated interior", plus: false, why: "Original finishes in the listing photos" });
  // Strongest first: pluses, then minuses, as the dev app's chips.
  f.sort((a, b) => Number(b.plus) - Number(a.plus));

  const band = (base: number) => Math.max(20, Math.min(95, Math.round(base + (R() * 20 - 10))));
  const near = Math.max(0, 1 - c.mi / 1.5) * 100;
  const sizeM = s && s.sqft > 0 && c.sqft > 0 ? 100 - Math.min(80, pct(c.sqft, s.sqft)) : 60;
  const cond = band(reno ? 80 : 50), fin = band(reno ? 68 : 48), kit = band(reno ? 66 : 45), bath = band(reno ? 64 : 46);
  const scores: Score[] = [
    // Overall follows the aspects it sums up, so it never contradicts them.
    { label: "Overall standard", v: Math.round((cond + fin + kit + bath) / 4), note: reno ? "Updated, modest scale" : "Livable, partly original" },
    { label: "Condition", v: cond, note: reno ? "Renovated systems" : "Some deferred upkeep" },
    { label: "Interior finishes", v: fin, note: reno ? "Modern, not premium" : "Original or builder grade" },
    { label: "Kitchen", v: kit, note: reno ? "Updated" : "Older layout" },
    { label: "Bathrooms", v: bath, note: reno ? "Updated" : "Original" },
    { label: "Outdoor living", v: band(c.lot > 6500 ? 62 : 46), note: c.lot > 6500 ? "Usable yard" : "Limited outdoor space" },
    { label: "Location", v: band(near), note: c.mi <= 0.5 ? "Same streets as the subject" : "Same submarket" },
    { label: "Size match", v: band(sizeM), note: s && s.sqft > 0 && c.sqft > 0 ? `${k(c.sqft)} ft² vs ${k(s.sqft)} ft²` : `${k(c.sqft)} ft²` },
  ];

  const top = f.filter(x => x.plus).slice(0, 2).map(x => x.label.toLowerCase());
  const weak = f.find(x => !x.plus);
  const headline = top.length ? `${top.join(" and ").replace(/^./, m => m.toUpperCase())}${weak ? `, but ${weak.label.toLowerCase()}` : ""}.` : `${weak?.label || "A partial match"}.`;
  const opener = c.year ? `This ${era} ${c.beds}-bed${reno ? `, ${c.year >= 2000 ? "built in " + c.year : "renovated"},` : ""}` : `This ${c.beds}-bed`;
  const summary = [
    `${opener} ${sold ? `sold ${(c.sm || 1) <= 1 ? "last month" : `${c.sm} months ago`}` : "is listed"} ${c.mi < 0.1 ? "on the subject's block" : `${c.mi.toFixed(1)} mi from the subject`} at $${k(c.ppsf)}/ft².`,
    reno ? pick(R, ["Its updated kitchen, baths and systems make it move-in ready, though finishes stay modest rather than premium.", "The listing shows a full renovation with modern finishes; scale and materials remain mid-market."])
      : pick(R, ["The listing photos show original finishes and some deferred upkeep, so it reads as a value comp rather than a top-of-market one.", "It presents as livable but dated, which pulls its price per ft² below renovated sales nearby."]),
    // The closing names the biggest gap other than condition, which the line before covers.
    (() => { const w = f.find(x => !x.plus && x.label !== "Dated interior"); return w ? `${w.why}, which keeps the match at ${c.score}%.` : `Few other differences from the subject, so it carries a ${c.score >= 80 ? "strong " : ""}${c.score}% match.`; })(),
  ].join(" ");
  const out = { headline, summary, factors: f.slice(0, 5), scores };
  cache.set(key, out);
  return out;
}

// The subject's own AI read (16 Dec toolbar comment, William: "in the case of the subject
// property, we can simply have the reason being exposed", up to 3 lines with an ellipsis and
// See more). What the comps job would say about the home it prices: condition, size, lot and
// how the estimate was formed. Seeded per property. TODO(backend): the comps job's summary.
export type SubjectRead = { built: number; sqft: number; beds: number; baths: number; lotFt: number; ub: number; addr: string };
export function subjectWhy(s: SubjectRead, comps: { n: number; ppsf: number; lot?: boolean }): string {
  const R = rng(hashStr("subj:" + s.addr));
  const vacant = !(s.sqft > 0);
  const era = s.built ? (s.built < 1940 ? "pre-war" : s.built < 1970 ? "mid-century" : s.built < 2000 ? "late-century" : "newer") : "";
  const reno = s.built >= 2000 || R() < 0.35;
  const lotLine = s.lotFt > 7500 ? "a generous lot for the area" : s.lotFt > 5000 ? "a typical lot for the area" : "a compact lot";
  const how = comps.n > 0 ? `Breezy priced it from ${comps.n} sold comp${comps.n === 1 ? "" : "s"} averaging $${k(comps.ppsf)}/ft²${comps.lot ? " of lot" : ""}, weighting the closest, most similar and most recent sales.` : "";
  if (vacant) return [`A vacant ${k(s.lotFt)} ft² lot, so it's priced on land value rather than a home.`, how].filter(Boolean).join(" ");
  return [
    `This ${era ? era + " " : ""}${s.beds}-bed, ${s.baths}-bath home${s.built ? ` (built ${s.built})` : ""} has ${k(s.sqft)} ft² on ${lotLine} (${k(s.lotFt)} ft²).`,
    reno ? pick(R, ["The listing photos show an updated kitchen and baths, so it's priced against renovated sales rather than fixers.", "It reads as move-in ready from the photos: modern finishes, though not premium."])
      : pick(R, ["The listing photos show original finishes in places, so it's priced between fixers and renovated sales.", "From the photos it's livable but dated, which keeps it below the renovated sales nearby."]),
    how,
    s.ub >= 35 ? `There's room to build: about ${s.ub}% of what zoning allows is unused, which buyers may pay for.` : "",
  ].filter(Boolean).join(" ");
}
