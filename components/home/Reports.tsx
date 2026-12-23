"use client";
// Reports (30 Nov exploration, after the iPhone's Reports tab): a place in the side nav
// (the mobile tab bar's icon, Figma "Breezify 📱Mobile" 5187:4377) that opens a full
// workspace page over the map, like Airtable's / Dropbox's home: every report the agent
// has run, on the web or the iPhone, by type (All / Comps / Underbuilt / ROI) and by
// state (In progress / Completed), as cards (the mobile cell, widened) or as a table.
// Opening a report reopens it whole, where it was left; the map stays alive underneath.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Listing, lotListing, shortPrice } from "@/lib/fake";
import { LOTS, lotIndex } from "@/lib/silverlake";
import { ledger, outcome, paramsOf, upsideOf, type Assumptions } from "@/lib/roi";
import { clearVersions, seedVersions, suggestName, useRoiVersions, type RoiVersion } from "@/lib/roiVersions";
import { versionResult } from "../report/roi2/VersionBar";
import { myEstimates } from "../report/CompsReport";

/** comps: one property's comps (sets = comp runs); area: sold comps from the Results footer;
 *  ub: a Max build report (Build guidelines); roi: a Profit potential report (Upside). */
export type ReportKind = "comps" | "area" | "ub" | "roi";
export type Report = {
  id: number; kind: ReportKind; at: number; l: Listing;
  title?: string; comps?: Listing[]; center?: [number, number];
  /** Comps: how many sets of comps were run. */
  sets?: number;
  /** Comps: the agent's price estimate (set in the report or the export). */
  est?: number;
  /** Comps marked done without an estimate ("No price estimate", as on mobile). */
  done?: boolean;
  /** Run on the iPhone (synced). */
  src?: "phone";
  /** Demo history (not run in this session); `seed` is its stable id. */
  seed?: string;
};
export type AreaReport = { title: string; comps: Listing[]; center: [number, number] };
export const areaKey = (a: AreaReport) => a.title + "|" + a.comps.map(c => c.id + c.addr).join(",");

const KEY = "bz.reports", HIDE = "bz.reports.hidden", SEEDS_OFF = "bz.reports.noseed";
const same = (a: Listing, b: Listing) => a.id === b.id && a.addr === b.addr;
const ckey = (l: Listing) => `${l.id}|${l.addr}`;
const DAY = 864e5;

/* Demo history: what an agent a few weeks into Breezy has run. Pedro's real Silver Lake lots;
   the phone's saved homes are the comps still in progress (continuity with the handoff).
   TODO(backend): the reports service, shared with the iPhone. */
// The homes saved on the phone (Pedro's lots by APN), the comps still in progress.
const SAVED_ON_PHONE = ["144A205506", "144A205451", "1425A205144", "1425A20515"];
let seedCache: Report[] | null = null;
function seeds(): Report[] {
  if (seedCache) return seedCache;
  const now = Date.now();
  const byApn = (apn: string) => { const i = lotIndex.get(apn); return i == null ? undefined : lotListing(LOTS[i], i); };
  const used = new Set<string>();
  const pick = (score: (l: Listing) => number, n: number) => {
    const all = LOTS.map((x, i) => lotListing(x, i)).filter(l => l.photos.length && l.sqft > 600 && !used.has(l.addr));
    const out = all.map(l => [score(l), l] as const).sort((a, b) => b[0] - a[0]).slice(0, n * 7).filter((_, i) => i % 7 === 3).map(x => x[1]);
    out.forEach(l => used.add(l.addr));
    return out;
  };
  const saved = SAVED_ON_PHONE.map(byApn).filter(Boolean) as Listing[];
  saved.forEach(l => used.add(l.addr));
  const est = (l: Listing, k: number) => Math.round(l.qe.value * k / 5000) * 5000;
  const at = (d: number) => now - d * DAY - 3.6e6 * ((d * 7) % 9);
  const list: Report[] = [];
  const add = (r: Omit<Report, "id" | "seed">) => list.push({ ...r, id: r.l.id, seed: `${r.kind}:${r.l.addr}` });
  // In progress: comps without a price estimate yet.
  [[3, 0.4, "phone"], [1, 1.2], [6, 9]].forEach(([sets, d, src], i) => { const l = saved[i]; if (l) add({ kind: "comps", l, at: at(d as number), sets: sets as number, src: src as "phone" | undefined }); });
  // Completed comps (one without an estimate, as on mobile).
  const cDone = pick(l => (l.qe.value % 97), 4);
  cDone.forEach((l, i) => add({ kind: "comps", l, at: at([10, 16, 21, 31][i]), sets: [2, 1, 4, 1][i], done: true, est: i === 0 ? undefined : est(l, [1, 1.04, 0.97, 1.02][i]), src: i === 1 ? "phone" : undefined }));
  pick(l => l.ub, 4).forEach((l, i) => add({ kind: "ub", l, at: at([5, 12, 18, 33][i]), src: i === 1 ? "phone" : undefined }));
  pick(l => l.roi, 3).forEach((l, i) => {
    add({ kind: "roi", l, at: at([6, 14, 24][i]) });
    // The first one was saved twice with the agent's own numbers (lib/roiVersions.ts).
    if (i === 0) seedVersions(l, ([[2, { ownership: "own" }], [5, { down: 1, construction: "cash" }]] as [number, Assumptions][]).map(([d, deal], n) => {
      const o = outcome(paramsOf(l), deal);
      return { id: `seed${n}`, name: suggestName(deal), at: at(d), deal, scen: "live", profit: Math.round(o.ledger.profit), pct: Math.round(o.ledger.coc * 100) };
    }));
  });
  return (seedCache = list);
}
/** The reports run on the iPhone (demo history): what the mobile → web handoff picks up
 *  (lib/handoff/journeys.ts). The first in-progress comps is the one the phone was on. */
export const phoneReports = () => seeds().filter(r => r.src === "phone");

const store = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };
export function useReports() {
  const [list, setList] = useState<Report[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [noSeed, setNoSeed] = useState(false);
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState(false);
  useEffect(() => { try {
    const s = sessionStorage.getItem(KEY); if (s) setList(JSON.parse(s));
    const h = sessionStorage.getItem(HIDE); if (h) setHidden(JSON.parse(h));
    setNoSeed(sessionStorage.getItem(SEEDS_OFF) === "1");
  } catch {} }, []);
  const put = (f: (o: Report[]) => Report[]) => setList(o => { const n = f(o); store(KEY, n); return n; });
  // Comps: a new run on the same property adds a set and brings it back to the top.
  const save = useCallback((l: Listing) => put(o => {
    const prev = o.find(r => r.kind === "comps" && same(r.l, l));
    return [{ id: l.id, kind: "comps" as const, at: Date.now(), l, sets: prev ? (prev.sets || 1) + (prev.at < Date.now() - 6e4 ? 1 : 0) : 1 } as Report].concat(o.filter(r => r !== prev));
  }), []);
  /** A Max build / Profit potential report opened (= run). */
  const saveRun = useCallback((l: Listing, kind: "ub" | "roi") => put(o =>
    [{ id: l.id, kind, at: Date.now(), l } as Report].concat(o.filter(r => !(r.kind === kind && same(r.l, l))))), []);
  const saveArea = useCallback((a: AreaReport) => put(o => {
    const key = areaKey(a);
    return [{ id: -1, kind: "area" as const, at: Date.now(), l: a.comps[0], title: a.title, comps: a.comps, center: a.center } as Report]
      .concat(o.filter(r => !(r.kind === "area" && areaKey(r as any) === key)));
  }), []);
  const hasArea = useCallback((a: AreaReport) => list.some(r => r.kind === "area" && areaKey(r as any) === areaKey(a)), [list]);
  const removeReport = useCallback((x: Report) => {
    if (x.seed) setHidden(h => { const n = h.concat(x.seed!); store(HIDE, n); return n; });
    else put(o => o.filter(r => r.at !== x.at));
  }, []);
  const remove = useCallback((l: Listing) => put(o => o.filter(r => !(r.kind === "comps" && same(r.l, l)))), []);
  const has = useCallback((l: Listing) => list.some(r => r.kind === "comps" && same(r.l, l)), [list]);
  const close = useCallback(() => { setOut(true); setTimeout(() => { setOpen(false); setOut(false); }, 220); }, []);
  // Everything on the page: this session's runs over the demo history (a run on a seeded
  // property replaces its seed).
  const all = useMemo(() => {
    const mine = new Set(list.map(r => r.kind + ":" + r.l.addr));
    const demo = noSeed ? [] : seeds().filter(r => !hidden.includes(r.seed!) && !mine.has(r.seed!));
    return list.concat(demo).sort((a, b) => b.at - a.at);
  }, [list, hidden, noSeed]);
  const setDemo = (on: boolean) => { setNoSeed(!on); try { sessionStorage.setItem(SEEDS_OFF, on ? "0" : "1"); } catch {} if (on) { setHidden([]); store(HIDE, []); } };
  const clearMine = () => put(() => []);
  return { list, all, save, saveRun, saveArea, hasArea, removeReport, remove, has, open, out, show: () => setOpen(true), close, setDemo, clearMine };
}
export type ReportsState = ReturnType<typeof useReports>;

// ---- What a report says (the mobile cell's grey strip) ----
const estOf = (r: Report) => r.est ?? (r.kind === "comps" ? myEstimates.get(ckey(r.l)) : undefined);
export const isDone = (r: Report) => r.kind !== "comps" || !!r.done || estOf(r) != null;
const profitCache = new Map<string, number>();
const profitOf = (l: Listing) => {
  const k = ckey(l);
  if (!profitCache.has(k)) { let p = 0; try { const { p: pp, sc } = upsideOf(l); p = ledger(pp, sc.rec, {}).profit; } catch {} profitCache.set(k, p); }
  return profitCache.get(k)!;
};
function summary(r: Report, v?: RoiVersion): string {
  // An ROI report with saved versions says its latest one.
  if (v) return `${v.name} · ${versionResult(v).split(" · ")[0]}`;
  if (r.kind === "area" && r.comps) {
    const v = r.comps.map(c => c.price / c.sqft).sort((a, b) => a - b), k = v.length;
    const med = k ? (k % 2 ? v[(k - 1) / 2] : (v[k / 2 - 1] + v[k / 2]) / 2) : 0;
    return `$${Math.round(med).toLocaleString("en-US")}/ft² median sold`;
  }
  if (r.kind === "ub") return `${r.l.ub}% build potential`;
  if (r.kind === "roi") { const p = profitOf(r.l); return p > 0 ? `${shortPrice(p)} est. profit · ${r.l.roi}% ROI` : `${r.l.roi}% ROI`; }
  if (!isDone(r)) { const n = r.sets || 1; return `${n} ${n === 1 ? "set" : "sets"} of comps`; }
  const e = estOf(r);
  return e != null ? `${shortPrice(e)} estimated price` : "No price estimate";
}
const titleOf = (r: Report) => r.kind === "area" ? `Sold comps · ${r.title}` : r.l.addr;
const subOf = (r: Report) => r.kind === "area" ? `${r.comps?.length ?? 0} sold homes` : r.l.city || "Los Angeles";
const when = (t: number) => {
  const d = new Date(t), now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  if (d.toDateString() === new Date(now.getTime() - DAY).toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Type chips: the mobile outlined pill, the icon in its signal family's colour.
const TYPE: Record<"comps" | "ub" | "roi", { lb: string; ic: string; col: string; empty: string; how: string; art: string }> = {
  comps: { lb: "Comps", ic: "files", col: "rgb(105,76,113)", empty: "No comps reports yet", how: "Open a property and press Get comps. Your comps and estimates are kept here.", art: "/iso/comps.png" },
  ub: { lb: "Underbuilt", ic: "target", col: "rgb(173,116,10)", empty: "No Underbuilt reports yet", how: "Open a property and press Max build to see what the lot allows.", art: "/iso/build.png" },
  roi: { lb: "ROI", ic: "chart-bar", col: "rgb(70,155,112)", empty: "No ROI reports yet", how: "Open a property and press Profit potential to run its numbers.", art: "/iso/roi.png" },
};
const typeOf = (r: Report) => (r.kind === "area" ? "comps" : r.kind) as "comps" | "ub" | "roi";
function TypeChip({ r, small }: { r: Report; small?: boolean }) {
  const t = TYPE[typeOf(r)];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: small ? 24 : 26, padding: "0 10px 0 8px", borderRadius: 9999, boxShadow: "inset 0 0 0 1px rgba(13,12,12,.16)", font: "400 13px/16px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap", background: "rgb(255,255,255)" }}>
      <i className={`ph-bold ph-${t.ic}`} style={{ fontSize: 13, color: t.col }} />{t.lb}
    </span>
  );
}
/** Several saved versions of one ROI report, grouped like sets of comps. */
const Versions = ({ n }: { n: number }) => (n ? <span style={{ font: "400 13px/16px var(--font-sans)", color: "rgb(98,90,89)", whiteSpace: "nowrap" }}>{n} saved version{n === 1 ? "" : "s"}</span> : null);
function PhoneTag() {
  return <span title="Run on your iPhone" style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "400 12px/16px var(--font-sans)", color: "rgb(129,117,111)", whiteSpace: "nowrap" }}><i className="ph ph-device-mobile" style={{ fontSize: 14 }} />iPhone</span>;
}

type Tab = "all" | "comps" | "ub" | "roi";
type Sort = "recent" | "oldest" | "addr";
const SORTS: [Sort, string][] = [["recent", "Last updated"], ["oldest", "Oldest first"], ["addr", "Address A–Z"]];
const VIEW_KEY = "bz-reports-view";

export type ReportsPageProps = {
  rp: ReportsState; left: number;
  onOpen: (r: Report) => void; onShowOnMap: (l: Listing) => void; onShare: (l: Listing) => void;
  onNew: (k: "Comps" | "Underbuilt") => void; onClose: () => void;
};

export function ReportsPage({ rp, left, onOpen, onShowOnMap, onShare, onNew, onClose }: ReportsPageProps) {
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [view, setViewS] = useState<"grid" | "list">("grid");
  const [menu, setMenu] = useState<{ r: Report; x: number; y: number } | null>(null);
  const [pop, setPop] = useState<"sort" | "new" | null>(null);
  useEffect(() => { try { const v = localStorage.getItem(VIEW_KEY); if (v === "grid" || v === "list") setViewS(v); } catch {} }, []);
  const setView = (v: "grid" | "list") => { setViewS(v); try { localStorage.setItem(VIEW_KEY, v); } catch {} };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (menu || pop) { setMenu(null); setPop(null); } else if (!(document.activeElement instanceof HTMLInputElement)) onClose(); };
    const d = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-rpop]")) { setMenu(null); setPop(null); } };
    window.addEventListener("keydown", k); window.addEventListener("mousedown", d);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("mousedown", d); };
  }, [menu, pop, onClose]);

  const count = (t: Tab) => rp.all.filter(r => t === "all" || typeOf(r) === t).length;
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const l = rp.all.filter(r => (tab === "all" || typeOf(r) === tab) && (!s || (titleOf(r) + " " + subOf(r)).toLowerCase().includes(s)));
    return l.sort((a, b) => sort === "addr" ? titleOf(a).localeCompare(titleOf(b)) : sort === "oldest" ? a.at - b.at : b.at - a.at);
  }, [rp.all, tab, q, sort]);
  const vOf = useRoiVersions();
  const prog = shown.filter(r => !isDone(r)), done = shown.filter(isDone);
  const openMenu = (r: Report, e: React.MouseEvent) => { e.stopPropagation(); const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); setPop(null); setMenu(m => m?.r === r ? null : { r, x: b.right, y: b.bottom + 6 }); };

  const section = (title: string, sub: string | null, items: Report[], delay: number) => items.length > 0 && (
    <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <h2 style={{ margin: 0, font: "700 18px/24px var(--font-sans)", color: "var(--ink)" }}>{title}</h2>
        <span style={{ font: "400 14px/20px var(--font-sans)", color: "rgb(129,117,111)" }}>{sub}</span>
      </div>
      {view === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(316px,1fr))", gap: 14 }}>
          {items.map((r, i) => <Card key={(r.seed || "") + r.at} r={r} vs={r.kind === "roi" ? vOf(r.l) : []} i={i + delay} onOpen={() => onOpen(r)} onMenu={e => openMenu(r, e)} menuOn={menu?.r === r} />)}
        </div>
      ) : <Table items={items} vOf={r => (r.kind === "roi" ? vOf(r.l) : [])} onOpen={onOpen} onMenu={openMenu} menuOn={menu?.r} />}
    </section>
  );

  const t = tab === "all" ? null : TYPE[tab];
  return (
    <div data-reports-page="" style={{ position: "fixed", left, top: 0, right: 0, bottom: 0, zIndex: 60, padding: 8, paddingLeft: 0, background: "var(--nav-bg)", transition: "left .45s cubic-bezier(.2,.8,.2,1)", animation: rp.out ? "rpOut .22s cubic-bezier(.4,0,1,1) both" : "rpIn .38s cubic-bezier(.2,.8,.2,1) both" }}>
      <style>{`@keyframes rpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes rpOut{to{opacity:0;transform:translateY(10px)}}
        .rp-card{transition:box-shadow .18s ease,transform .18s ease}.rp-card:hover{box-shadow:inset 0 0 0 1px rgba(13,12,12,.14),0 8px 24px rgba(30,18,12,.08);transform:translateY(-1px)}
        .rp-card .rp-more{opacity:0;transition:opacity .15s}.rp-card:hover .rp-more,.rp-more[data-on]{opacity:1}
        .rp-row:hover{background:rgba(13,12,12,.03)}.rp-row .rp-more{opacity:0}.rp-row:hover .rp-more,.rp-row .rp-more[data-on]{opacity:1}
        body:has([data-reports-page]) [data-create-intro]{display:none!important}.rp-tab:hover{background:rgba(13,12,12,.1)!important}.rp-mi:hover{background:rgba(13,12,12,.06)}`}</style>
      <div style={{ height: "100%", display: "flex", flexDirection: "column", borderRadius: 24, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.08)", overflow: "hidden" }}>
        {/* Header: title + count, search, view, New report */}
        <div style={{ flex: "none", padding: "28px 40px 0", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 2 }}>
              <h1 style={{ margin: 0, font: "300 34px/42px var(--font-sans)", letterSpacing: "-.01em", color: "var(--ink)" }}>Reports</h1>
              <span style={{ font: "400 14px/20px var(--font-sans)", color: "rgb(98,90,89)" }}>{rp.all.length} {rp.all.length === 1 ? "report" : "reports"} · from the web and your iPhone</span>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, width: 280, height: 40, padding: "0 14px", borderRadius: 9999, background: "rgba(13,12,12,.05)", cursor: "text" }}>
              <i className="ph ph-magnifying-glass" style={{ fontSize: 17, color: "rgb(98,90,89)" }} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by address" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "none", font: "400 14px/20px var(--font-sans)", color: "var(--ink)" }} />
              {q && <button onClick={() => setQ("")} className="btn-ghost" title="Clear" style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}><i className="ph-bold ph-x" style={{ fontSize: 12 }} /></button>}
            </label>
            <div data-rpop="" style={{ position: "relative" }}>
              <button onClick={() => { setMenu(null); setPop(p => p === "new" ? null : "new"); }} style={{ display: "flex", alignItems: "center", gap: 8, height: 40, padding: "0 18px 0 14px", border: "none", borderRadius: 9999, background: "var(--ink)", color: "var(--paper)", font: "700 14px/20px var(--font-sans)", cursor: "pointer" }}>
                <i className="ph-bold ph-plus" style={{ fontSize: 15 }} />New report
              </button>
              {pop === "new" && (
                <div style={{ position: "absolute", right: 0, top: 46, zIndex: 5, width: 280, padding: 6, borderRadius: 16, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.1),0 12px 32px rgba(24,14,10,.16)", animation: "panelDrop .18s cubic-bezier(.2,.8,.2,1) both" }}>
                  {([["Comps", "comps", "Comps report", "Price a home from nearby sales"], ["Underbuilt", "ub", "Underbuilt report", "What a lot allows you to build"]] as const).map(([k, ty, lb, sub]) => (
                    <button key={k} className="rp-mi" onClick={() => { setPop(null); onNew(k); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "8px 10px", border: "none", borderRadius: 10, background: "none", cursor: "pointer", textAlign: "left" }}>
                      <span style={{ flex: "none", width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(13,12,12,.05)" }}><i className={`ph-bold ph-${TYPE[ty].ic}`} style={{ fontSize: 16, color: TYPE[ty].col }} /></span>
                      <span style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ font: "700 14px/18px var(--font-sans)", color: "var(--ink)" }}>{lb}</span>
                        <span style={{ font: "400 12px/16px var(--font-sans)", color: "rgb(98,90,89)" }}>{sub}</span>
                      </span>
                    </button>
                  ))}
                  <span style={{ display: "block", padding: "6px 10px 4px", font: "400 12px/16px var(--font-sans)", color: "rgb(129,117,111)" }}>ROI reports start from a property: open one and press Profit potential.</span>
                </div>
              )}
            </div>
          </div>
          {/* Type tabs (the mobile pills, with counts), then sort + Cards / Table */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 18, borderBottom: "1px solid rgba(13,12,12,.08)", flexWrap: "wrap" }}>
            {([["all", "All"], ["comps", "Comps"], ["ub", "Underbuilt"], ["roi", "ROI"]] as [Tab, string][]).map(([k, lb]) => {
              const on = tab === k;
              return (
                <button key={k} className={on ? "" : "rp-tab"} onClick={() => setTab(k)} style={{ display: "flex", alignItems: "center", gap: 7, height: 36, padding: "0 14px", border: "none", borderRadius: 9999, cursor: "pointer", background: on ? "var(--ink)" : "rgba(13,12,12,.06)", color: on ? "var(--paper)" : "var(--ink)", font: `${on ? 700 : 400} 14px/18px var(--font-sans)`, transition: "background .15s" }}>
                  {k !== "all" && <i className={`ph-bold ph-${TYPE[k].ic}`} style={{ fontSize: 14, color: on ? "var(--paper)" : TYPE[k].col }} />}
                  {lb}<span style={{ font: "400 13px/16px var(--font-sans)", opacity: on ? .7 : .55 }}>{count(k)}</span>
                </button>
              );
            })}
            <span style={{ flex: 1 }} />
            <div data-rpop="" style={{ position: "relative" }}>
              <button className="btn-ghost" onClick={() => { setMenu(null); setPop(p => p === "sort" ? null : "sort"); }} style={{ display: "flex", alignItems: "center", gap: 6, height: 36, padding: "0 12px", borderRadius: 9999, font: "400 14px/18px var(--font-sans)", color: "var(--ink)" }}>
                <i className="ph ph-sort-descending" style={{ fontSize: 16 }} />{SORTS.find(s => s[0] === sort)![1]}<i className="ph-bold ph-caret-down" style={{ fontSize: 11 }} />
              </button>
              {pop === "sort" && (
                <div style={{ position: "absolute", right: 0, top: 42, zIndex: 5, width: 190, padding: 6, borderRadius: 14, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.1),0 12px 32px rgba(24,14,10,.16)", animation: "panelDrop .18s cubic-bezier(.2,.8,.2,1) both" }}>
                  {SORTS.map(([k, lb]) => (
                    <button key={k} className="rp-mi" onClick={() => { setSort(k); setPop(null); }} style={{ width: "100%", display: "flex", alignItems: "center", height: 34, padding: "0 10px", border: "none", borderRadius: 8, background: "none", cursor: "pointer", font: `${k === sort ? 700 : 400} 14px/18px var(--font-sans)`, color: "var(--ink)" }}>
                      <span style={{ flex: 1, textAlign: "left" }}>{lb}</span>{k === sort && <i className="ph-bold ph-check" style={{ fontSize: 13 }} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", padding: 3, borderRadius: 9999, background: "rgba(13,12,12,.06)" }}>
              {([["grid", "squares-four", "Cards"], ["list", "rows", "Table"]] as const).map(([k, ic, lb]) => (
                <button key={k} title={lb} onClick={() => setView(k)} style={{ width: 36, height: 30, border: "none", borderRadius: 9999, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: view === k ? "var(--paper)" : "none", boxShadow: view === k ? "0 1px 3px rgba(30,18,12,.14)" : "none" }}>
                  <i className={`ph${view === k ? "-bold" : ""} ph-${ic}`} style={{ fontSize: 16, color: "var(--ink)" }} />
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* Body */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "24px 40px 48px", display: "flex", flexDirection: "column", gap: 36 }}>
          {shown.length === 0 ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center", paddingBottom: 60, animation: "fadeIn .25s ease both" }}>
              {q ? <>
                <i className="ph ph-magnifying-glass" style={{ fontSize: 40, color: "rgb(160,150,146)" }} />
                <span style={{ font: "400 18px/24px var(--font-sans)", color: "var(--ink)" }}>No reports match “{q}”</span>
                <button className="btn-soft" onClick={() => setQ("")} style={{ height: 40, font: "700 14px/18px var(--font-sans)" }}>Clear search</button>
              </> : <>
                <img src={t ? t.art : "/iso/comps.png"} alt="" style={{ width: 150, height: "auto", animation: "isoFloat .5s cubic-bezier(.2,.8,.2,1) both" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                  <span style={{ font: "400 20px/26px var(--font-sans)", color: "var(--ink)" }}>{t ? t.empty : "No reports yet"}</span>
                  <span style={{ maxWidth: 360, font: "400 14px/1.6 var(--font-sans)", color: "rgb(98,90,89)", textWrap: "pretty" }}>{t ? t.how : "Comps, Underbuilt and ROI reports you run here or on your iPhone are kept here."}</span>
                </div>
                {tab !== "roi" && <button className="btn-soft" onClick={() => onNew(tab === "ub" ? "Underbuilt" : "Comps")} style={{ height: 40, font: "700 14px/18px var(--font-sans)" }}>
                  <i className="ph-bold ph-plus" style={{ fontSize: 14 }} />{tab === "ub" ? "New Underbuilt report" : "New comps report"}</button>}
              </>}
            </div>
          ) : <>
            {section("In progress", `${prog.length} · comps without a price estimate yet`, prog, 0)}
            {section("Completed", `${done.length} ${done.length === 1 ? "report" : "reports"}`, done, prog.length)}
          </>}
        </div>
      </div>
      {menu && (
        <div data-rpop="" style={{ position: "fixed", left: Math.min(menu.x - 220, window.innerWidth - 236), top: Math.min(menu.y, window.innerHeight - 200), zIndex: 70, width: 220, padding: 6, borderRadius: 14, background: "var(--paper)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.1),0 12px 32px rgba(24,14,10,.16)", animation: "panelDrop .16s cubic-bezier(.2,.8,.2,1) both" }}>
          {([
            ["arrow-square-out", "Open report", () => onOpen(menu.r)],
            ...(menu.r.kind !== "area" ? [["map-pin", "Show on map", () => onShowOnMap(menu.r.l)], ["share-network", "Share property", () => onShare(menu.r.l)]] : []),
            ["trash", "Delete", () => { if (menu.r.kind === "roi") clearVersions(menu.r.l); rp.removeReport(menu.r); }, true],
          ] as [string, string, () => void, boolean?][]).map(([ic, lb, run, danger]) => (
            <button key={lb} className="rp-mi" onClick={() => { setMenu(null); run(); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, height: 36, padding: "0 10px", border: "none", borderRadius: 8, background: "none", cursor: "pointer", font: "400 14px/18px var(--font-sans)", color: danger ? "rgb(195,65,55)" : "var(--ink)" }}>
              <i className={`ph ph-${ic}`} style={{ fontSize: 16 }} />{lb}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MoreBtn({ on, onClick }: { on: boolean; onClick: (e: React.MouseEvent) => void }) {
  return (
    <button data-rpop="" className="rp-more" data-on={on ? "" : undefined} title="More" onClick={onClick}
      style={{ flex: "none", width: 34, height: 34, border: "none", borderRadius: 9999, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", background: on ? "rgba(13,12,12,.08)" : "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.1),0 1px 3px rgba(30,18,12,.08)" }}>
      <i className="ph-bold ph-dots-three" style={{ fontSize: 16, color: "var(--ink)" }} />
    </button>
  );
}

// The mobile cell, widened: photo, address, type chip, then the grey strip (result · date).
function Card({ r, vs, i, onOpen, onMenu, menuOn }: { r: Report; vs: RoiVersion[]; i: number; onOpen: () => void; onMenu: (e: React.MouseEvent) => void; menuOn: boolean }) {
  const l = r.l;
  return (
    <div className="rp-card" onClick={onOpen} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter") onOpen(); }}
      style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12, borderRadius: 20, background: "rgb(255,255,255)", boxShadow: "inset 0 0 0 1px rgba(13,12,12,.09)", cursor: "pointer", animation: `riseIn .35s cubic-bezier(.2,.8,.2,1) ${Math.min(i, 12) * 35}ms both` }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <span style={{ position: "relative", flex: "none", width: 88, height: 88, borderRadius: 12, background: `rgb(236,232,230) url('${l.photos[0]}') center/cover no-repeat` }}>
          {r.kind === "area" && <span style={{ position: "absolute", right: 6, bottom: 6, height: 20, padding: "0 7px", borderRadius: 9999, background: "rgba(18,18,18,.72)", color: "#fff", font: "700 11px/20px var(--font-sans)" }}>+{(r.comps?.length || 1) - 1}</span>}
        </span>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4, paddingTop: 4 }}>
          <span style={{ font: "700 15px/20px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{titleOf(r)}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 8, font: "400 13px/18px var(--font-sans)", color: "rgb(98,90,89)", whiteSpace: "nowrap", overflow: "hidden" }}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{subOf(r)}</span>
            {r.src === "phone" && <><span style={{ width: 3, height: 3, borderRadius: 9, background: "rgb(160,150,146)", flex: "none" }} /><PhoneTag /></>}
          </span>
          <span style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}><TypeChip r={r} small /><Versions n={vs.length} /></span>
        </div>
        <MoreBtn on={menuOn} onClick={onMenu} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 44, padding: "0 16px", borderRadius: 12, background: "rgb(245,243,243)" }}>
        {!isDone(r) && <span style={{ flex: "none", width: 7, height: 7, borderRadius: 9, background: "rgb(175,127,113)" }} />}
        <span style={{ flex: 1, minWidth: 0, font: "400 14px/18px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{summary(r, vs[0])}</span>
        <span style={{ flex: "none", font: "400 13px/16px var(--font-sans)", color: "rgb(98,90,89)" }}>{when(vs[0]?.at ?? r.at)}</span>
      </div>
    </div>
  );
}

// Table: the same reports, scannable (Dropbox / Airtable list view).
function Table({ items, vOf, onOpen, onMenu, menuOn }: { items: Report[]; vOf: (r: Report) => RoiVersion[]; onOpen: (r: Report) => void; onMenu: (r: Report, e: React.MouseEvent) => void; menuOn?: Report }) {
  const cols = "minmax(260px,2.4fr) 140px minmax(180px,1.6fr) 110px 110px 44px";
  const head: React.CSSProperties = { font: "700 12px/16px var(--font-sans)", letterSpacing: ".04em", textTransform: "uppercase", color: "rgb(129,117,111)" };
  return (
    <div style={{ display: "flex", flexDirection: "column", borderRadius: 16, boxShadow: "inset 0 0 0 1px rgba(13,12,12,.09)", background: "rgb(255,255,255)", overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: cols, gap: 16, alignItems: "center", height: 40, padding: "0 16px", borderBottom: "1px solid rgba(13,12,12,.07)", background: "rgb(250,249,249)" }}>
        <span style={head}>Property</span><span style={head}>Type</span><span style={head}>Result</span><span style={head}>Source</span><span style={head}>Updated</span><span />
      </div>
      {items.map((r, i) => (
        <div key={(r.seed || "") + r.at} className="rp-row" onClick={() => onOpen(r)} style={{ display: "grid", gridTemplateColumns: cols, gap: 16, alignItems: "center", height: 64, padding: "0 16px", borderTop: i ? "1px solid rgba(13,12,12,.06)" : "none", cursor: "pointer", animation: `fadeIn .25s ease ${Math.min(i, 12) * 20}ms both` }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <span style={{ flex: "none", width: 44, height: 44, borderRadius: 8, background: `rgb(236,232,230) url('${r.l.photos[0]}') center/cover no-repeat` }} />
            <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span style={{ font: "700 14px/18px var(--font-sans)", color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{titleOf(r)}</span>
              <span style={{ font: "400 13px/17px var(--font-sans)", color: "rgb(98,90,89)" }}>{subOf(r)}</span>
            </span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}><TypeChip r={r} small /><Versions n={vOf(r).length} /></span>
          <span style={{ display: "flex", alignItems: "center", gap: 8, font: "400 14px/18px var(--font-sans)", color: "var(--ink)", minWidth: 0 }}>
            {!isDone(r) && <span style={{ flex: "none", width: 7, height: 7, borderRadius: 9, background: "rgb(175,127,113)" }} />}
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{summary(r, vOf(r)[0])}</span>
          </span>
          <span>{r.src === "phone" ? <PhoneTag /> : <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "400 12px/16px var(--font-sans)", color: "rgb(129,117,111)" }}><i className="ph ph-desktop" style={{ fontSize: 14 }} />Web</span>}</span>
          <span style={{ font: "400 13px/16px var(--font-sans)", color: "rgb(98,90,89)" }}>{when(vOf(r)[0]?.at ?? r.at)}</span>
          <MoreBtn on={menuOn === r} onClick={e => onMenu(r, e)} />
        </div>
      ))}
    </div>
  );
}
