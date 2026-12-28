// Comps and neighbourhood figures from real data, for the report sheet.
//
// Comps: Pedro's Silver Lake / Echo Park lots that sold in the last 12 months
// (st "S", `sm` months ago) or are listed now (st "L"), ranked by distance, size
// (lot size for a vacant parcel), bedrooms and, for sales, how recent. Address,
// size, beds / baths, lot and year are real; the price is Pedro's value figure for
// the lot (`vnow`), standing in for the sale or list price. The same list feeds the
// Comps tab, the loading title and Upside's "Based on n comps".
//
// Neighbourhood: lib/data/sl-hood.json (scripts/build-hood-stats.mjs) over Pedro's
// lots and LA County's parcels, plus Pedro's sales.
import { cellToLatLng, gridDisk, latLngToCell } from "h3-js";
import { hashStr, pointInRing, rng } from "./geo";
import type { Listing } from "./fake";
import type { Filters } from "./filters";
import { lotListing } from "./fake";
import { LOTS, type Lot } from "./silverlake";
import HOOD from "./data/sl-hood.json";
import { isReel, REEL_COMPS } from "./reel";

export type Comp = {
  i: number; addr: string; price: number; ppsf: number; sqft: number; beds: number; baths: number;
  lot: number; year: number; mi: number; score: number; st: CompSt; sm?: number; photo: string;
};
/** Sold, active, or pending (a listed lot whose listing reads Pending, as its price pin does). */
export type CompSt = "S" | "L" | "P";
export const COMP_STATUS: Record<CompSt, "Sold" | "Active" | "Pending"> = { S: "Sold", L: "Active", P: "Pending" };
export const compStatus = (c: Comp) => COMP_STATUS[c.st];
export type CompSet = { sold: Comp[]; active: Comp[]; pending: Comp[] };
const lotSt = (lt: Lot, i: number): CompSt => lt.st === "S" ? "S" : lotListing(lt, i).status === "Pending" ? "P" : "L";

const R_MI = 3958.8, RAD = Math.PI / 180;
export const milesBetween = (a: [number, number], b: [number, number]) => {
  const dLat = (b[1] - a[1]) * RAD, dLng = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * R_MI * Math.asin(Math.sqrt(h));
};

/** Comps follow the search's own filters (the filter bar stays in view over the subject
 *  property in comps mode): status (Sold → sold comps, its "Sold within" tag → months;
 *  Active → active comps, Pending → pending comps), price, ROI, build potential, type, beds, baths,
 *  size, lot, style, features. Plus the radius round the subject, drawn on the map. */
export const RADII = [0.25, 0.5, 0.75, 1, 2, 5];
export const DEFAULT_RADIUS = 1;
const onKeys = <T extends string>(m: Partial<Record<T, boolean | undefined>>) => (Object.keys(m) as T[]).filter(x => m[x]);
/** Whether the search filters let sold comps through (the estimate needs them). */
export const filtersAllowSold = (F?: Filters) => !F || !onKeys(F.st).length || !!F.st["Recently sold"];
function lotPasses(lt: Lot, i: number, F: Filters): boolean {
  const stOn = onKeys(F.st);
  const st = lotSt(lt, i);
  if (stOn.length && !F.st[st === "S" ? "Recently sold" : st === "P" ? "Pending" : "Active"]) return false;
  const tag = lt.st === "S" ? F.tg["Recently sold"] : null;
  if (tag && (lt.sm || 12) > Number(tag.replace(/[^0-9]/g, ""))) return false;
  const [lo, hi] = stOn.length && st === "S" ? [F.sdLo, F.sdHi] : stOn.length && st === "P" ? [F.pdLo, F.pdHi] : [F.pLo, F.pHi];
  if (lt.price < lo * 50000 || (hi < 100 && lt.price > hi * 50000)) return false;
  if (lt.roi < F.roi || lt.ub < (F.ub || 0)) return false;
  if (lt.beds < F.bedMin || (F.bedMax && lt.beds > F.bedMax)) return false;
  if (lt.baths < F.bathMin || (F.bathMax && lt.baths > F.bathMax)) return false;
  if (lt.sqft < F.szLo * 100 || (F.szHi < 100 && lt.sqft > F.szHi * 100)) return false;
  const ac = lt.lot / 43560;
  if (ac < F.lotMin || (F.lotMax && ac > F.lotMax)) return false;
  const tOn = onKeys(F.types), sOn = onKeys(F.styles), fOn = onKeys(F.feats);
  if (tOn.length || sOn.length || fOn.length) {
    const x = lotListing(lt, i);
    if (tOn.length && !F.types[x.ptype]) return false;
    if (sOn.length && !F.styles[x.pstyle]) return false;
    if (fOn.some(f => !x.feats.includes(f))) return false;
  }
  return true;
}

const cache = new Map<string, CompSet>();
/** Up to 12 sold, 6 active and 6 pending comps (Pending as on mobile: 28 Dec, BREEZY-8606); `pool` returns the next candidates too (Add comps) and
 *  is every sale the AI comps job checks (up to 40, BREEZY-7769). */
/** `area`: a shape drawn on the map (Custom, lng/lat ring) replaces the radius: comps are
 *  the homes inside it. */
export type CompArea = [number, number][] | null;
export function compsFor(l: Listing, radius = DEFAULT_RADIUS, F?: Filters, area?: CompArea): CompSet {
  const x = compPool(l, radius, F, area);
  // Recording mode (lib/reel.ts): 5 sold + 2 active, so the comps shot fits the brief's 6–8.
  if (isReel()) return { sold: x.sold.slice(0, REEL_COMPS.sold), active: x.active.slice(0, REEL_COMPS.active), pending: [] };
  return { sold: x.sold.slice(0, 12), active: x.active.slice(0, 6), pending: x.pending.slice(0, 6) };
}
export function compPool(l: Listing, radius = DEFAULT_RADIUS, F?: Filters, area?: CompArea): CompSet {
  const key = `${l.id}|${l.addr}|${l.sqft}|${l.beds}|${l.lotAc}|${area ? JSON.stringify(area) : radius}|${F ? JSON.stringify(F) : ""}`, hit = cache.get(key);
  if (hit) return hit;
  const at: [number, number] = [l.lng, l.lat];
  const vacant = !(l.sqft > 0), lotFt = l.lotAc * 43560;
  // A drawn area: its farthest point from the subject sets the "near" scale, as the radius does.
  const reach = area ? Math.max(...area.map(p => milesBetween(at, p))) : radius;
  const rank = (lt: Lot, i: number): Comp | null => {
    if (lt.apn === l.apn) return null;
    const mi = milesBetween(at, lt.c);
    if (mi < 0.003 || lt.st === "O" || (area ? !pointInRing(lt.c as [number, number], area) : mi > radius)) return null;
    if (F && !lotPasses(lt, i, F)) return null;
    const size = vacant ? 1 - Math.min(1, Math.abs(lt.lot - lotFt) / Math.max(lotFt, 1)) : 1 - Math.min(1, Math.abs(lt.sqft - l.sqft) / l.sqft);
    const near = Math.max(0, 1 - mi / Math.max(1.5, reach)), beds = vacant ? 1 : 1 - Math.min(1, Math.abs(lt.beds - l.beds) / 4);
    const fresh = lt.st === "S" ? 1 - Math.min(1, (lt.sm || 12) / 18) : 1;
    const score = Math.round(100 * (0.4 * size + 0.35 * near + 0.15 * beds + 0.1 * fresh));
    return { i, addr: lt.addr, price: lt.price, ppsf: lt.ppsf, sqft: lt.sqft, beds: lt.beds, baths: lt.baths, lot: lt.lot, year: lt.year, mi, score, st: lotSt(lt, i), sm: lt.sm, photo: lotListing(lt, i).photos[0] };
  };
  const all = LOTS.map(rank).filter((c): c is Comp => !!c);
  const best = (st: CompSt, n: number) => all.filter(c => c.st === st).sort((a, b) => b.score - a.score).slice(0, n);
  const out = { sold: best("S", 26), active: best("L", 8), pending: best("P", 6) };
  cache.set(key, out);
  return out;
}

/** The largest home within half a mile on a lot of similar size (Pedro's "nbhd" idea), ft², or null. */
export function largestNearby(l: Listing): number | null {
  const lotFt = l.lotAc * 43560;
  let best = 0;
  for (const lt of LOTS) {
    if (lt.apn === l.apn || Math.abs(lt.lot - lotFt) > lotFt * 0.3) continue;
    if (milesBetween([l.lng, l.lat], lt.c) <= 0.5) best = Math.max(best, lt.sqft);
  }
  return best || null;
}

const median = (a: number[]) => { const b = a.filter(v => v > 0).sort((p, q) => p - q); return b.length ? b[b.length >> 1] : 0; };
type CellStats = { n: number; ub50: number; year: number; sqft: number; zip: string };
const CELLS = HOOD.cells as Record<string, CellStats>;
const ZIPS = HOOD.zips as Record<string, Omit<CellStats, "zip">>;

export type HoodStats = {
  zip: string; zipRank: number; zipCount: number;
  resalePsf: number; salesN: number; ub50Share: number; medianYear: number; medianSqft: number; homesN: number;
};

/** Neighbourhood insights around a point: the heat-grid cell and its six neighbours, Pedro's sales within ¾ mile. */
export function hoodStats(lat: number, lng: number): HoodStats {
  const c = latLngToCell(lat, lng, 8);
  const ring = gridDisk(c, 1).map(h => CELLS[h]).filter(Boolean);
  const own = CELLS[c] || ring[0];
  const n = ring.reduce((s, x) => s + x.n, 0), ub50 = ring.reduce((s, x) => s + x.ub50, 0);
  // the cell's ZIP, else the nearest cell that has one
  let zip = own?.zip || "";
  if (!zip) {
    let bd = Infinity;
    for (const [h, s] of Object.entries(CELLS)) { const [y, x] = cellToLatLng(h); const d = (y - lat) ** 2 + (x - lng) ** 2; if (s.zip && d < bd) { bd = d; zip = s.zip; } }
  }
  const ranked = Object.entries(ZIPS).sort((a, b) => b[1].ub50 / b[1].n - a[1].ub50 / a[1].n).map(([z]) => z);
  const sales = LOTS.filter(lt => lt.st === "S" && milesBetween([lng, lat], lt.c) <= 0.75);
  return {
    zip, zipRank: ranked.indexOf(zip) + 1, zipCount: ranked.length,
    resalePsf: median(sales.map(s => s.ppsf)) || median(LOTS.filter(lt => lt.st === "S").map(s => s.ppsf)),
    salesN: sales.filter(s => (s.sm || 99) <= 12).length,
    ub50Share: n ? ub50 / n : 0, medianYear: own?.year || 0, medianSqft: own?.sqft || 0, homesN: n,
  };
}

/* The listing history no data carries yet, seeded per comp so it never changes: the
   list price (a few % off the sale), days on market, the dates, garage spaces and
   photos. A sale's month is Pedro's (`sm`); the rest is plausible, not recorded. */
export type CompDetail = { listed: number; sold: number | null; diff: number; dom: number; listedOn: Date; soldOn: Date | null; garage: number; photos: string[]; perLot: number };
const MON_S = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const shortDate = (d: Date) => `${MON_S[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
/** Compact numeric date for tight cells (comp cards): US / MLS order, MM/DD/YY. */
export const numDate = (d: Date) => `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${String(d.getFullYear()).slice(2)}`;
const detailCache = new Map<number, CompDetail>();
export function compDetail(c: Comp): CompDetail {
  const hit = detailCache.get(c.i);
  if (hit) return hit;
  const R = rng(hashStr("comp:" + c.i));
  const k1 = (n: number) => Math.round(n / 1000) * 1000;
  const dom = 5 + Math.floor(R() * 55), now = new Date();
  const soldOn = c.st === "S" ? new Date(now.getFullYear(), now.getMonth() - (c.sm || 1), 1 + Math.floor(R() * 27)) : null;
  const listedOn = new Date((soldOn || now).getTime() - dom * 864e5);
  const sold = c.st === "S" ? k1(c.price) : null;
  const diff = c.st === "S" ? Math.round((R() * 7 - 3) * 10) / 10 : 0; // sold vs listed, %
  const listed = sold ? k1(sold / (1 + diff / 100)) : k1(c.price);
  const out = { listed, sold, diff, dom, listedOn, soldOn, garage: Math.floor(R() * 3), photos: lotListing(LOTS[c.i], c.i).photos.slice(0, 5), perLot: c.lot ? Math.round((sold || listed) / c.lot) : 0 };
  detailCache.set(c.i, out);
  return out;
}
