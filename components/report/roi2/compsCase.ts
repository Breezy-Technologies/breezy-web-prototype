// What the comps say about the open property, shared by the Upside analysis and the
// Post-renovation comps tab (Pedro's states, #ws-web DM 7 Dec): the renovated sales
// (post-renovation comps), the pre-renovation ones, whether they failed to load, and
// the last sale, which stands in for the purchase price when no comps back an estimate.
// Live reads the property's own comps; a scenario (scenarios.ts) forces its case.
// Also the deal the person typed per property and scenario, so a sale price entered on
// one tab shows on the other (the tabs mount one at a time).
import type { Listing } from "@/lib/fake";
import { listingDetail } from "@/lib/fake";
import { compsFor } from "@/lib/comps";
import { renovationOf, type RenoComp } from "@/lib/renovation";
import { outcome, paramsOf } from "@/lib/roi";
import type { Assumptions, Params } from "@/lib/roi";
import type { V2Scenario } from "./scenarios";

/** Fewer renovated sales than this and the after-build value reads as a range (Pedro's minSold). */
export const MIN_SOLD = 3;

export type LastSale = { price: number; date: string /* YYYY-MM */ };
export type CompsCase = {
  failed: boolean;
  /** Pre-renovation comps sold nearby. */
  pre: number;
  /** Post-renovation comps shown (the cards). */
  post: RenoComp[];
  /** No home like a full rebuild has sold nearby. */
  teardown: boolean;
  /** Undefined while comps back an estimate; else the last sale, or "none" on record. */
  buyBasis?: LastSale | "none";
};

export function compsCase(l: Listing, def: V2Scenario, fixtureAq?: number, at?: { psf: number; size: number }): CompsCase {
  const reno = renovationOf(l, at);
  const live = def.sales === undefined;
  const failed = !!def.compsFail;
  const pre = live ? compsFor(l).sold.length : def.sales === 0 && !def.noPost ? 0 : Math.max(reno.pre.n, 4);
  const post = live ? reno.post.comps : def.noPost ? [] : reno.post.pool.slice(0, def.sales);
  const last = listingDetail(l).lastSale;
  // Pedro: the last sale replaces the estimate only when no comps at all back it
  const buyBasis = failed || post.length || pre ? undefined
    : def.neverSold ? "none" as const
    : { price: fixtureAq ?? last.price, date: last.date };
  return { failed, pre, post, teardown: def.noCompsFor === "teardown", buyBasis };
}

/** The inputs both tabs price the deal on: the last sale as the purchase price when no comps
 *  back one, today's size as the ceiling with no capacity, and the kinds left without a value. */
export function dealOn<P extends Params>(p: P, def: V2Scenario, buyBasis: CompsCase["buyBasis"]) {
  const bought = typeof buyBasis === "object" ? { ...p, Aq: buyBasis.price } : p;
  return {
    p: def.state === "no-capacity" ? { ...bought, Smax: bought.Ex } : bought,
    opts: { unpriced: [...(def.noCompsFor ? [def.noCompsFor] : []), ...(def.state === "no-capacity" ? ["adu" as const] : [])] },
  };
}

/** The build the Upside analysis puts forward at the person's own sale price: its size, price per
 *  ft² (bigger homes sell for less per ft² than the price they typed, set at today's size) and value. */
export function yourBuild(l: Listing, def: V2Scenario, deal: Assumptions | undefined) {
  if (deal?.C_RB === undefined) return undefined;
  const { p, opts } = dealOn({ ...paramsOf(l), ...(def.params ?? {}) }, def, def.state === "no-build" ? undefined : compsCase(l, def, def.params?.Aq).buyBasis);
  const { pick } = outcome(p, deal, opts);
  return { entered: deal.C_RB, psf: pick.gross / pick.S, size: pick.S, value: pick.gross, adu: pick.job?.kind === "adu" };
}

/** "Sold in May 2019". */
export const monthYear = (ym: string) =>
  new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const deals = new Map<string, Assumptions>();
export const dealKey = (l: Listing, scen: string) => `${l.id}|${l.addr}|${scen}`;
export const savedDeal = (key: string) => deals.get(key);
export const saveDeal = (key: string, a: Assumptions) => { deals.set(key, a); };

/** The Comps tab's "Add a sale price": the Upside analysis opens on Adjust assumptions, at the sale price. */
let pending = false;
export const askSalePrice = () => { pending = true; };
export const takeSalePriceAsk = () => { const p = pending; pending = false; return p; };

/** "See records →": the property panel beside the report (sheet or docked detail panel) opens its Records tab. */
export const showRecords = () => window.dispatchEvent(new CustomEvent("bz-property-tab", { detail: "Records" }));
