"use client";
// Saved versions of a property's ROI report (23 Dec; #ws-web 15–16 Dec, Julia / James / Yao).
//  - Breezy's own estimate is always there and never changes; the agent's adjusted
//    assumptions are saved beside it as named versions.
//  - Several versions per property, grouped under one report in Reports (like sets of comps).
//  - The unlock follows the property, so saving more versions never costs a report.
// TODO(backend): BREEZY-7826's saved ROI reports (one snapshot per save id), shared with the iPhone.
import { useSyncExternalStore } from "react";
import type { Listing } from "@/lib/fake";
import { GROUPS } from "@/components/report/roi2/assumptions";
import { Mk, N, type Assumptions, type NumberKey } from "@/lib/roi";

export type RoiVersion = {
  id: string; name: string; at: number; deal: Assumptions;
  /** The result when it was saved; missing while the report still needs a price. */
  profit?: number; pct?: number;
  /** The prototype's scenario it was saved in ("live" = the property's own numbers). */
  scen: string;
};
type Store = Record<string, RoiVersion[]>;

const KEY = "bz-roi-versions", EMPTY: Store = {};
let store: Store | null = null;
const subs = new Set<() => void>();
const load = (): Store => {
  if (!store) { try { store = JSON.parse(sessionStorage.getItem(KEY) || "{}") as Store; } catch { store = {}; } }
  return store!;
};
const put = (k: string, v: RoiVersion[]) => {
  store = { ...load(), [k]: v };
  try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch {}
  subs.forEach(f => f());
};
const pkey = (l: Listing) => l.addr;

export const versionsOf = (l: Listing) => load()[pkey(l)] ?? [];
export function useRoiVersions(): (l: Listing) => RoiVersion[] {
  const s = useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, load, () => EMPTY);
  return l => s[pkey(l)] ?? [];
}
/** Demo history (Reports' seeds): only when the property has no versions of its own yet. */
export function seedVersions(l: Listing, v: RoiVersion[]) {
  // Runs while Reports renders, so it doesn't notify: the same render reads it.
  if (!(pkey(l) in load())) store = { ...load(), [pkey(l)]: v };
}

/** Newest first. Returns the saved version. */
export function addVersion(l: Listing, v: Omit<RoiVersion, "id" | "at" | "name">): RoiVersion {
  const all = versionsOf(l), base = suggestName(v.deal);
  let name = base;
  for (let i = 2; all.some(x => x.name === name); i++) name = `${base} (${i})`;
  const nv = { ...v, name, id: `v${Date.now().toString(36)}`, at: Date.now() };
  put(pkey(l), [nv, ...all]);
  return nv;
}
export function updateVersion(l: Listing, id: string, d: Partial<RoiVersion>) {
  put(pkey(l), versionsOf(l).map(v => (v.id === id ? { ...v, ...d } : v)));
}
export const removeVersion = (l: Listing, id: string) => put(pkey(l), versionsOf(l).filter(v => v.id !== id));
export const clearVersions = (l: Listing) => put(pkey(l), []);

const entries = (a: Assumptions) => Object.entries(a).filter(([k, v]) => v !== undefined && !(k === "ownership" && v === "buying") && !(k === "construction" && v === "finance")).sort(([a], [b]) => a.localeCompare(b));
/** Same assumptions, whatever the order they were typed in. */
export const sameDeal = (a: Assumptions, b: Assumptions) => JSON.stringify(entries(a)) === JSON.stringify(entries(b));
/** How many assumptions differ between two deals. */
export function diffCount(a: Assumptions, b: Assumptions): number {
  const A = Object.fromEntries(entries(a)), B = Object.fromEntries(entries(b));
  return [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(k => A[k] !== B[k]).length;
}

/** A name from what was changed, so saving is one press: "Already own, cash build". */
export function suggestName(a: Assumptions): string {
  const out: string[] = [];
  if (a.ownership === "own") out.push("already own");
  if (a.down === 1 && a.construction === "cash") out.push("all cash");
  else if (a.construction === "cash") out.push("cash build");
  else if (a.down === 1) out.push("cash purchase");
  if (a.Aq !== undefined) out.push(`${a.ownership === "own" ? "worth" : "buy at"} ${Mk(a.Aq)}`);
  if (a.C_RB !== undefined) out.push(`sell at $${N(a.C_RB)}/ft²`);
  if (a.Hc !== undefined) out.push(`build at $${N(a.Hc)}/ft²`);
  if (!out.length) {
    const f = GROUPS.flatMap(g => g.fields).find(f => a[f.key as NumberKey] !== undefined);
    out.push(f ? `new ${f.label.toLowerCase()}` : "my numbers");
  }
  const s = out.slice(0, 2).join(", ");
  return s[0].toUpperCase() + s.slice(1);
}
