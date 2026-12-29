"use client";
import { isReel, reelPlan } from "./reel";
// Mock billing + entitlements for the Nimbus paywall. No payments: the state lives in
// localStorage (`bz-billing`) and the Dev menu sets it (presets below). Components ask
// `useEntitlements()` what a feature costs right now and spend it:
//   metered (reports: Max Build + ROI together; contacts): monthly allowance first, then purchased credits,
//   then locked (upsell); unmetered (comps, assistant, alerts, news): open while the
//   trial or plan is active, locked otherwise. "Unlimited (internal)" bypasses all of it
//   and is never offered as a plan.
import { useSyncExternalStore } from "react";
import { type Feature, HOLIDAY_PAYWALL, type Metered, type Money, PRICING, type Segment, allowanceOf, sku } from "./pricing.config";

export type Status = "trial" | "active" | "expired" | "none";
export type LockStyle = "partial" | "blur" | "tile";
/** One use of a metered feature: what, on which property (`reportKey`), when, paid how. */
export type UseLog = { f: Metered; key: string; at: number; via: "allowance" | "credit" };
export type PaywallVersion = "web" | "holiday";
export const PAYWALL_VERSIONS: [PaywallVersion, string, string][] = [["web", "Web (two panels)", "ph-browser"], ["holiday", "Holiday", "ph-gift"]];
export type BillingState = {
  unlimited: boolean;
  status: Status;
  segment: Segment;
  /** A/B variant for new 2.0 users (14 or 30 days); other segments use their own length. */
  trialVariant: 14 | 30;
  trialDay: number;
  used: Record<Metered, number>;
  credits: Record<Metered, number>;
  /** Unlocked items this period ("reports:<property key>"): reopening is free. */
  owned: string[];
  /** Each use this period, newest last (Plan & usage → Usage detail). */
  log: UseLog[];
  /** Cancelled, with access until the trial or the paid month ends (29 Dec, Figma 9083:11661). */
  cancelled?: boolean;
  lockStyle: LockStyle;
  /** Which paywall every offer in the journey opens (Dev menu → Paywall → Use in the journey):
   *  the web two-panel sheet or the holiday paywall (27 Nov: the mobile import is off main). */
  paywallStyle?: PaywallVersion;
  /** Where an active plan is billed (3 Dec mid-sprint): "web" = Stripe on the web, "ios" = the
   *  App Store. Only web-billed subscribers get the holiday gift on the web (`holidayDue`). */
  store?: "web" | "ios";
  /** The holiday gift for existing web subscribers: claimed. */
  holiday?: "claimed";
  /** Has ever been on a trial or a paid plan: without one, a 2.0 user is new and can only get
   *  in by starting the trial or buying reports (the entry paywall, `entryOf`). */
  hadPlan?: boolean;
  /** Bought reports without a plan (pay as you go): lets a new user in, in exploration mode. */
  paygo?: boolean;
  /** The Home tour's free property (29 Dec sprint planning): its `owned` entries, never counted
   *  against an allowance and kept when the trial or plan starts. */
  free?: string[];
  /** State version: 3 = one report allowance for Build potential and ROI (29 Dec). */
  v?: number;
};

const ZERO = { reports: 0, contacts: 0 };
// The prototype starts as a new user with no trial (21 Dec, the entry paywall): Home asks to
// start the free trial or buy reports first. The Dev menu's Plan state… presets set the rest.
const BASE: BillingState = { unlimited: false, status: "none", hadPlan: false, segment: "new2", trialVariant: 14, trialDay: 3, used: { ...ZERO }, credits: { ...ZERO }, owned: [], log: [], cancelled: false, lockStyle: "tile", store: "web", holiday: undefined, v: 3 };

/** Dev menu presets (one tap sets the whole state). */
export const PRESETS: { id: string; label: string; state: Partial<BillingState> }[] = [
  { id: "new", label: "New user · no trial yet (entry paywall)", state: { status: "none", segment: "new2", hadPlan: false } },
  { id: "trial", label: "Trial · day 3 of 14", state: { status: "trial", segment: "new2", trialVariant: 14, trialDay: 3, hadPlan: true } },
  { id: "trial30", label: "Trial · day 27 of 30", state: { status: "trial", segment: "new2", trialVariant: 30, trialDay: 27, used: { reports: 3, contacts: 9 } } },
  { id: "active", label: "Active · fresh month", state: { status: "active" } },
  { id: "some", label: "Active · some used", state: { status: "active", used: { reports: 3, contacts: 18 } } },
  { id: "out", label: "Active · allowance used up", state: { status: "active", used: { ...PRICING.allowance } } },
  { id: "credits", label: "Used up · has extras bought", state: { status: "active", used: { ...PRICING.allowance }, credits: { reports: 5, contacts: 10 } } },
  { id: "discount", label: "Active · discounted price", state: { status: "active", hadPlan: true, holiday: "claimed" } },
  { id: "cancelled", label: "Cancelled · access until the month ends", state: { status: "active", hadPlan: true, cancelled: true, used: { reports: 4, contacts: 18 } } },
  { id: "expired", label: "Trial expired (lapsed: paywall each visit)", state: { status: "expired", trialDay: 14, hadPlan: true } },
  { id: "churned2", label: "Agents Pro ended (lapsed)", state: { status: "none", segment: "new2", hadPlan: true } },
  { id: "churned1", label: "1.0 churned · 60 days free", state: { status: "none", segment: "churned1" } },
  { id: "trial1", label: "1.0 trial, never paid · 30 days", state: { status: "none", segment: "trial1" } },
  { id: "never1", label: "1.0 never activated · 30 days", state: { status: "none", segment: "neverTrial1" } },
  { id: "paying1", label: "1.0 paying · billing in 14 days", state: { status: "active", segment: "paying1" } },
  // Holiday gift (3 Dec mid-sprint): existing subscribers get it on login; how they claim it
  // depends on where they pay.
  { id: "holidayWeb", label: "Subscriber on web · holiday gift", state: { status: "active", segment: "new2", store: "web" } },
  { id: "holidayIos", label: "Subscriber on iPhone · no web offer", state: { status: "active", segment: "new2", store: "ios" } },
];

const KEY = "bz-billing";
let state: BillingState = BASE;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const s = localStorage.getItem(KEY);
    // Older saved states counted Build potential and ROI apart: usage starts again, the plan stays.
    if (s) { const o = JSON.parse(s); state = { ...BASE, ...o, ...(o.v === 3 ? {} : { lockStyle: "tile", used: { ...ZERO }, credits: { ...ZERO }, owned: [], log: [], v: 3 }) }; }
  } catch {}
  // Recording mode (lib/reel.ts): everything open, nothing counted, no paywall or promo.
  if (isReel()) {
    const pl = reelPlan();
    state = pl === "new" ? { ...BASE, lockStyle: "tile", holiday: "claimed" }
      : pl === "out" ? { ...BASE, lockStyle: "tile", status: "active", hadPlan: true, segment: "new2", used: { ...PRICING.allowance, contacts: 0 }, holiday: "claimed" }
      : { ...state, unlimited: true, status: "active", hadPlan: true, holiday: "claimed" };
  }
}
function set(next: Partial<BillingState>) {
  state = { ...state, ...next };
  if (isReel()) { subs.forEach(f => f()); return; } // recording mode: never saved, so ?reel=0 finds the old plan
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach(f => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => { load(); return state; };
const serverSnap = () => BASE;

export const billing = {
  get: snap,
  set,
  preset(id: string) {
    const p = PRESETS.find(x => x.id === id); if (!p) return;
    set({ ...BASE, unlimited: state.unlimited, lockStyle: state.lockStyle, paywallStyle: state.paywallStyle, used: { ...ZERO }, credits: { ...ZERO }, owned: [], log: [], ...p.state });
  },
  /** Mock purchase: adds the SKU's credits. */
  buy(id: string) {
    const s = sku(id), c = { ...state.credits };
    for (const [k, n] of Object.entries(s.adds) as [Metered, number][]) c[k] += n;
    set({ credits: c });
  },
  startPlan() { set({ status: "active", hadPlan: true, used: { ...ZERO }, owned: [...(state.free || [])], log: [], cancelled: false }); },
  startTrial() { set({ status: "trial", hadPlan: true, trialDay: 1, used: { ...ZERO }, owned: [...(state.free || [])], log: [], cancelled: false }); },
  /** One property on us (the Home tour): Build potential, ROI and the owner's contact, without
   *  using a report or a contact. One per person: a new one replaces the last. */
  giveProperty(l: { apn?: string; addr: string; lng: number; lat: number }) {
    const free = [`reports:${reportKey(l)}`, `contacts:${l.apn || l.addr}`];
    set({ free, owned: [...state.owned.filter(k => !state.free?.includes(k)), ...free] });
  },
  /** Reports bought without a plan (the entry paywall's "Buy reports"). */
  buyReports(id: string) { billing.buy(id); set({ paygo: true }); },
  /** Cancelling keeps access until the period ends; Re-subscribe takes it back. */
  cancel() { set({ cancelled: true }); },
  resubscribe() { set({ cancelled: false }); },
  claimHoliday() { set({ holiday: "claimed" }); },
};

/** The holiday gift for existing subscribers (3 Dec mid-sprint; Figma "Onboarding redesign"
 *  1800:12374 "Current users"). New users and launch / VIP users whose free access ends get the
 *  holiday paywall instead, so only an active paid plan qualifies, and only one billed on the
 *  web: iPhone offers aren't supported on the web (4 Dec, team), so App Store subscribers see
 *  nothing here. 1.0 paying users see the migration notice instead. */
export const holidayDue = (s: BillingState) => !s.unlimited && s.status === "active" && !s.cancelled && (s.store ?? "web") === "web" && s.segment !== "paying1" && s.holiday !== "claimed";

/** Which entry paywall Home shows (21 Dec; 16 Dec design sync, James): a new user (never on a
 *  trial or plan, nothing bought) can only get in by starting the free trial or buying reports,
 *  so it can't be dismissed; a lapsed user (trial ended, or cancelled) sees it on every visit and
 *  can close it into exploration mode. 1.0 segments get their win-back sheet instead. */
export const entryOf = (s: BillingState): "new" | "lapsed" | null => {
  if (s.unlimited || s.status === "trial" || s.status === "active") return null;
  if (s.segment !== "new2") return null;
  if (s.status === "none" && !s.hadPlan) return s.paygo ? "lapsed" : "new";
  return "lapsed";
};

export function useBilling() { return useSyncExternalStore(subscribe, snap, serverSnap); }

/** What using a feature on a given item costs right now. */
export type Access =
  | "unlimited"  // internal: everything open, nothing counted
  | "owned"      // already unlocked this period: free to reopen
  | "allowance"  // the next use comes from the monthly allowance
  | "credit"     // allowance used up; the next use spends a purchased credit
  | "locked"     // nothing left: upsell
  | "plan"       // no active trial or plan: Agents Pro offer
  | "open";      // unmetered feature on an active trial / plan

export function trialLength(s: BillingState) {
  const seg = PRICING.segments[s.segment];
  return "trialDays" in seg && typeof seg.trialDays === "number" ? seg.trialDays : s.trialVariant;
}

/** One key per property, shared by the detail panel, the report sheet and comps. */
export const reportKey = (l: { addr: string; lng: number; lat: number }) => `${l.addr}|${l.lng.toFixed(5)},${l.lat.toFixed(5)}`;

const planActive = (s: BillingState) => s.unlimited || s.status === "trial" || s.status === "active";
/** Used this period. */
export const usedOf = (s: BillingState, f: Metered) => s.used[f];
/** Extras bought and not used yet. */
export const extraOf = (s: BillingState, f: Metered) => s.credits[f];
/** On the claimed 50% (HolidayClaim) until `HOLIDAY_PAYWALL.until`. */
export const discounted = (s: BillingState) => s.status === "active" && s.holiday === "claimed";
/** What the plan costs a month right now. */
export const planPrice = (s: BillingState): Money => ({ ...PRICING.paywall.monthly, amount: PRICING.paywall.monthly.amount * (discounted(s) ? 1 - HOLIDAY_PAYWALL.pct / 100 : 1) });
/** The day the trial or the paid month ends (first / next payment, or the end of access once cancelled). */
export const periodEnd = (s: BillingState) => { const d = new Date(); if (s.status === "trial") d.setDate(d.getDate() + Math.max(0, trialLength(s) - s.trialDay)); else d.setMonth(d.getMonth() + 1); return d; };
const leftOf = (s: BillingState, f: Metered) => Math.max(0, allowanceOf(f) - usedOf(s, f));
function accessOf(s: BillingState, f: Feature, key?: string): Access {
  if (s.unlimited) return "unlimited";
  const metered = f === "reports" || f === "contacts";
  // Without a plan, reports bought one at a time still open (pay as you go, 21 Dec).
  if (!planActive(s)) {
    if (!metered) return "plan";
    if (key && s.owned.includes(`${f}:${key}`)) return "owned";
    return extraOf(s, f) > 0 ? "credit" : "plan";
  }
  if (!metered) return "open";
  if (key && s.owned.includes(`${f}:${key}`)) return "owned";
  if (leftOf(s, f) > 0) return "allowance";
  if (extraOf(s, f) > 0) return "credit";
  return "locked";
}
/** Access from the latest state (for handlers that run after a purchase). */
export const accessNow = (f: Feature, key?: string) => accessOf(snap(), f, key);
/** Spend one use of `f` on `key` (allowance first, then a credit). Reads the latest state,
 *  so it works right after a purchase in the same handler. Returns what was spent. */
export function spend(f: Metered, key: string): Access {
  const s = snap(), a = accessOf(s, f, key);
  const log = [...(s.log || []), { f, key, at: Date.now(), via: a === "credit" ? "credit" as const : "allowance" as const }];
  if (a === "allowance") set({ used: { ...s.used, [f]: s.used[f] + 1 }, owned: [...s.owned, `${f}:${key}`], log });
  else if (a === "credit") set({ credits: { ...s.credits, [f]: s.credits[f] - 1 }, owned: [...s.owned, `${f}:${key}`], log });
  return a;
}

export function useEntitlements() {
  const s = useBilling();
  const trialLeft = Math.max(0, trialLength(s) - s.trialDay);
  return {
    s, planOn: planActive(s), trialLeft, trialLength: trialLength(s), spend,
    left: (f: Metered) => leftOf(s, f),
    access: (f: Feature, key?: string) => accessOf(s, f, key),
  };
}

// ---- Paywall UI requests: any component can ask the host (components/billing) to open a
// sheet without prop drilling.
export type PaywallReq =
  | { kind: "upsell"; feature: Metered; then?: () => void }
  | { kind: "offer"; feature?: Feature; kicker?: string; then?: () => void; /** Dev menu preview: the trial version, nothing starts. */ preview?: boolean;
      /** Dev menu → View paywall: open this version directly, whatever the paywall setting. */ version?: PaywallVersion;
      /** Home's entry paywall (`entryOf`): "new" can't be dismissed; "lapsed" closes into exploration mode. */ gate?: "new" | "lapsed" }
  /** Settings; `sheet` opens one of Membership's sheets over it (`feature`: the Buy more tab). */
  | { kind: "plan"; tab?: string; sheet?: "included" | "buy" | "cancel"; feature?: Metered }
  /** "Your plan just got an upgrade": Essentials is now Agents Pro (Figma 9557:47370). */
  | { kind: "upgrade" }
  /** Unlock a property's Build potential and ROI with one report (Figma Project Nimbus (Core)
   *  10365:185277, 23 Dec; both together since 29 Dec): confirm with reports left, buy more when
   *  the plan's are used. Without a plan the paywall comes first (`unlockReport`).
   *  `step: "welcome"` opens on Welcome back after a restart. */
  | { kind: "unlock"; key: string; then?: () => void; step?: "welcome" }
  | { kind: "winback" }
  | { kind: "news" }
  | { kind: "holiday"; /** Dev menu preview: nothing claimed. */ preview?: boolean }
  | null;
let req: PaywallReq = null;
const reqSubs = new Set<() => void>();
export const paywall = {
  open(r: Exclude<PaywallReq, null>) { req = r; reqSubs.forEach(f => f()); },
  close() { req = null; reqSubs.forEach(f => f()); },
  isOpen: () => !!req,
};
/** Open a report on a property (Max build or Profit potential: one report unlocks both). Already
 *  unlocked: straight on. No plan and nothing bought (never subscribed, trial or plan ended): the
 *  Agents Pro paywall first, with buying reports as its second choice (29 Dec sprint planning),
 *  then back here. Otherwise the unlock dialog: confirm, or buy when the month's are used. */
export function unlockReport(key: string, then: () => void) {
  const a = accessNow("reports", key);
  if (a === "owned" || a === "unlimited") return then();
  if (a !== "plan") return paywall.open({ kind: "unlock", key, then });
  const returning = !!snap().hadPlan;
  paywall.open({ kind: "offer", feature: "reports", then: () => paywall.open({ kind: "unlock", key, then, step: returning && planActive(snap()) ? "welcome" : undefined }) });
}
export function usePaywallReq() {
  return useSyncExternalStore(f => { reqSubs.add(f); return () => { reqSubs.delete(f); }; }, () => req, () => null);
}
