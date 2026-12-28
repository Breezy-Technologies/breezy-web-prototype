"use client";
// Mobile → web handoff (2 Dec; Figma "🙋 User Profile" JiOdqhQQtkkWNJ4sOmjnB7, page "Mobile → Web
// journeys" 1925:102; #ws-web thread, 1 Dec). The iPhone nudges the agent to log in on a computer
// at five moments (plus Jimsy's Underbuilt one), the agent scans the QR on /login and confirms on
// the phone, and the web opens *where the phone left off*: the approval carries the journey
// (lib/auth/handoff.ts) and /home plays its landing (app/home/page.tsx, `landing`).
// What the phone was doing is the demo history the Reports page already shows as "run on the
// iPhone" (components/home/Reports.tsx `phoneReports`), so the same home and the same comps show
// on both screens. TODO(backend): the phone's live session (property, comps run, map camera +
// filters) sent with the approval, instead of these fixed demo picks.
import { Listing } from "@/lib/fake";
import { compsFor } from "@/lib/comps";
import { phoneReports } from "@/components/home/Reports";

export type JourneyId = "checklist" | "reports" | "comps" | "map" | "underbuilt" | "settings";
export const JOURNEY_IDS: JourneyId[] = ["checklist", "reports", "comps", "map", "underbuilt", "settings"];
export const isJourney = (v: unknown): v is JourneyId => typeof v === "string" && (JOURNEY_IDS as string[]).includes(v);

export type Journey = { id: JourneyId; n: number; label: string; trigger: string; proposal?: boolean };
export const JOURNEYS: Journey[] = [
  { id: "checklist", n: 1, label: "Onboarding checklist", trigger: "The checklist's \"Open Breezy on your computer\" task" },
  { id: "reports", n: 2, label: "Third saved report", trigger: "Nudge after the 3rd saved report" },
  { id: "comps", n: 3, label: "Browsing comps", trigger: "Nudge after ~1/3 of the comps browsed (min 15)" },
  { id: "map", n: 4, label: "Deep map session", trigger: "Nudge after 2+ filters or zooming out" },
  { id: "underbuilt", n: 0, label: "Max build report", trigger: "Proposal (Jimsy, 1 Dec): the same moment for Underbuilt", proposal: true },
  { id: "settings", n: 5, label: "Settings", trigger: "Profile → Breezy on desktop (always there)" },
];
export const journey = (id: JourneyId) => JOURNEYS.find(j => j.id === id)!;

/** What the phone was on (the demo's fixed picks). */
export function phoneSession() {
  const rs = phoneReports();
  const compsR = rs.find(r => r.kind === "comps" && !r.done) || rs.find(r => r.kind === "comps");
  const ubR = rs.find(r => r.kind === "ub");
  const comps = compsR?.l || null;
  const c = comps ? compsFor(comps) : { sold: [], active: [], pending: [] };
  return {
    /** The comps in progress (J2 opens its report, J3 its comps on the map). */
    comps, compsReport: compsR || null, nComps: c.sold.length + c.active.length + c.pending.length, nSold: c.sold.length, nActive: c.active.length, nPending: c.pending.length,
    firstComp: c.sold[0] || c.active[0] || null,
    /** The Max build the phone was reading (Underbuilt proposal). */
    ub: ubR?.l || null,
    /** All the reports saved on the phone (J2: "All 3 reports…"). */
    reports: rs,
  };
}

/** J4: the phone's map (Figma Screen 478): Silver Lake, ROI + Build potential, the ROI layer. */
export const PHONE_MAP = { center: [-118.2701, 34.0869] as [number, number], zoom: 14.2, heat: "roi" as const, f: { roi: 30, ub: 40 } };

/** The phone's nudge sheet (Handoff/Nudge sheet, 1925:104). */
export function nudgeCopy(id: JourneyId, s = phoneSession()): { title: string; body: string } | null {
  const addr = (l: Listing | null) => l ? l.addr : "this home";
  switch (id) {
    case "reports": return { title: "Your reports follow you", body: `All ${s.reports.length} reports are waiting on your computer, with room to edit and send them to clients. Pick up right where you left off.` };
    // Figma keeps the original Nimbus copy ("Comps are better on desktop…"); Jimsy (1 Dec) asked
    // for copy that isn't negative about mobile, so it says what carries over instead.
    // 17 Dec: Figma "Breezy Product & Marketing Campaigns" 43:14504 (A9 · Web handover nudge).
    case "comps": return { title: "Your comps, with more room", body: "Same comps, more space to compare them. Log in to your computer to pick up where you left off." };
    case "map": return { title: "See this area on a bigger screen", body: "Your area, filters and zoom carry over. Log in to the web portal to scan every opportunity on a full-size map." };
    case "underbuilt": return { title: "Your build plan, on the big screen", body: `The lot map, setbacks and every zoning rule for ${addr(s.ub)}, side by side on your computer. Pick up right where you left off.` };
    default: return null;
  }
}

// ---- The landing: set by /login on approval, played once by /home ----
const LAND = "bz-handoff-land";
export type Landing = { from: JourneyId; by: string; at: number };
export const landing = {
  set(from: JourneyId, by: string) { try { sessionStorage.setItem(LAND, JSON.stringify({ from, by, at: Date.now() })); } catch {} },
  /** Read once (a reload doesn't replay it). */
  take(): Landing | null {
    try { const v = sessionStorage.getItem(LAND); sessionStorage.removeItem(LAND); const x = v ? JSON.parse(v) : null; return x && isJourney(x.from) ? x : null; } catch { return null; }
  },
};

// ---- The demo's journey pick on /login (which iPhone moment the simulated phone plays) ----
const PICK = "bz-handoff-from";
export const journeyPick = {
  get(): JourneyId { try { const v = localStorage.getItem(PICK); return isJourney(v) ? v : "comps"; } catch { return "comps"; } },
  set(id: JourneyId) { try { localStorage.setItem(PICK, id); } catch {} },
};

// ---- "Continue from your iPhone" (Home card): the comps left in progress on the phone ----
const CONT = "bz-phone-continue";
export const phoneContinue = {
  done(): boolean { try { return sessionStorage.getItem(CONT) === "1"; } catch { return false; } },
  set() { try { sessionStorage.setItem(CONT, "1"); } catch {} },
  reset() { try { sessionStorage.removeItem(CONT); } catch {} },
};
