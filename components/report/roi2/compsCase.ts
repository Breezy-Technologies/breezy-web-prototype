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
import type { Assumptions } from "@/lib/roi";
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

export function compsCase(l: Listing, def: V2Scenario, fixtureAq?: number): CompsCase {
  const reno = renovationOf(l);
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

/** "Sold in May 2019". */
export const monthYear = (ym: string) =>
  new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const deals = new Map<string, Assumptions>();
export const dealKey = (l: Listing, scen: string) => `${l.id}|${l.addr}|${scen}`;
/** A saved version being looked at from Reports (read-only): shown on both tabs, the draft untouched. */
const viewing = new Map<string, Assumptions>();
export const viewDeal = (key: string, a: Assumptions | null) => { if (a) viewing.set(key, a); else viewing.delete(key); };
export const savedDeal = (key: string) => deals.get(key);
export const shownDeal = (key: string) => viewing.get(key) ?? deals.get(key);
/** Which one, so changing tab and coming back keeps it; cleared when the report closes. */
let viewed: { scen: string; id: string | null } | null = null;
export const viewedVersion = () => viewed;
export const setViewedVersion = (scen: string, id: string | null) => { viewed = { scen, id }; };
export const endView = () => { viewing.clear(); viewed = null; };
/** The version the draft started from (lib/roiVersions.ts); null: Breezy's estimate. */
const actives = new Map<string, string | null>();
export const activeVersion = (key: string) => actives.get(key) ?? null;
export const setActiveVersion = (key: string, id: string | null) => { actives.set(key, id); };
export const saveDeal = (key: string, a: Assumptions) => { deals.set(key, a); };

/** The Comps tab's "Add a sale price": the Upside analysis opens on Adjust assumptions, at the sale price. */
let pending = false;
export const askSalePrice = () => { pending = true; };
export const takeSalePriceAsk = () => { const p = pending; pending = false; return p; };

/** "See records →": the property panel beside the report (sheet or docked detail panel) opens its Records tab. */
export const showRecords = () => window.dispatchEvent(new CustomEvent("bz-property-tab", { detail: "Records" }));
