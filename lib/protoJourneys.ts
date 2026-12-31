// The prototype's journey selector (18 Dec, William: as in Ann's mobile prototype,
// activation-ab.vercel.app/control: a Settings panel with New / Returning user and the plan,
// and a Screens list to jump to any step). The web versions of the mobile journeys:
//   Onboarding (new user / returning user × Locked / Free trial), Create new, Owner details,
//   Unlock reports, Get started checklist.
// Mobile's "ROI toggle" (the Homeowner / Investor flip on the map) has no web design yet.
// A screen is a route plus a key: the panel navigates there (?j=<key>) or, already on the
// route, fires a `bz-journey` event the page handles (app/onboarding, app/home, app/login).

export type JourneyId = "onboarding" | "create" | "owner" | "reports" | "membership" | "checklist";
export type User = "new" | "returning";
export type Plan = "locked" | "trial";
export type Route = "onboarding" | "home" | "login" | "link" | "market-email";
export type Screen = { key: string; label: string; route: Route; section?: string; note?: string };

export const JOURNEYS: { id: JourneyId; label: string; blurb: string }[] = [
  { id: "onboarding", label: "Onboarding", blurb: "Sign up or log in, the Market Radar, the freebie tour and the paywall" },
  { id: "create", label: "Create new", blurb: "Home with the Create menu: buyer search, area, Underbuilt, comps" },
  { id: "owner", label: "Owner details", blurb: "Unlock an owner's contact details with the monthly allowance" },
  { id: "reports", label: "Unlock reports", blurb: "One report unlocks Build potential and ROI; then buy more, or the paywall without a plan" },
  { id: "membership", label: "Membership", blurb: "Settings → Membership: the plan, usage, buying more and cancelling (mobile, 29 Dec)" },
  { id: "checklist", label: "Get started checklist", blurb: "Make Breezy yours: the four guided tasks on Home" },
];

export function userNote(user: User, plan: Plan) {
  if (user === "new") return plan === "locked"
    ? "Signs up through onboarding, then must start the free trial to get in (the paywall can't be closed)."
    : "Signs up through onboarding, already on the free trial: no paywall after the tour.";
  return plan === "locked"
    ? "Has an account, trial ended: logs in with the iPhone, the paywall opens on Home and can be closed, then free browsing with features locked."
    : "Has an account, on the trial: logs in with the iPhone and lands on Home.";
}

export function screens(j: JourneyId, user: User): Screen[] {
  if (j === "onboarding" && user === "new") return [
    { key: "landing", label: "First screen (plays by itself)", route: "onboarding", section: "Onboarding" },
    { key: "market-ask", label: "Location prompt", route: "onboarding" },
    { key: "market", label: "Enter your market", route: "onboarding" },
    { key: "market-err", label: "Market outside coverage", route: "onboarding" },
    { key: "live", label: "Email: Breezy is live in Austin", route: "market-email" },
    { key: "scan", label: "Scanning", route: "onboarding" },
    { key: "builder", label: "Market Radar builder", route: "onboarding" },
    { key: "building", label: "Building your radar", route: "onboarding" },
    { key: "ready", label: "Radar ready", route: "onboarding" },
    { key: "signup", label: "Sign up", route: "onboarding" },
    { key: "code", label: "Check your email", route: "onboarding" },
    { key: "name", label: "Your name", route: "onboarding" },
    { key: "tour", label: "Freebie tour", route: "home", section: "On Home" },
    { key: "tour-free", label: "One property on us", route: "home" },
    { key: "tour-heat", label: "Heat map", route: "home" },
    { key: "paywall", label: "Free trial paywall", route: "home" },
    { key: "alerts", label: "Market Radar is on (email alerts)", route: "home" },
    { key: "checklist", label: "Home, Make Breezy yours", route: "home" },
  ];
  if (j === "onboarding") return [
    { key: "qr", label: "Log in with a QR code", route: "login", section: "Log in" },
    { key: "email", label: "Email me a link", route: "login" },
    { key: "code", label: "Use a 6-digit code", route: "login" },
    { key: "phone", label: "iPhone: confirm the log in", route: "login" },
    { key: "welcome-back", label: "Welcome back (trial ended paywall or Home)", route: "home", section: "On Home" },
    { key: "free-browse", label: "Free browsing (trial ended)", route: "home" },
  ];
  if (j === "create") return [
    { key: "home", label: "Home", route: "home" },
    { key: "create", label: "Create menu", route: "home" },
    { key: "create-start", label: "Start a saved search", route: "home" },
    { key: "create-buyer", label: "Who's this search for?", route: "home" },
    { key: "create-area", label: "Just an area", route: "home" },
    { key: "create-ub", label: "Underbuilt search", route: "home" },
    { key: "create-comps", label: "Comps report", route: "home" },
  ];
  if (j === "owner") return [
    { key: "prop", label: "Property", route: "home" },
    { key: "contact", label: "Contact owner, unlocked", route: "home" },
    { key: "contact-last", label: "Last contact this month", route: "home" },
    { key: "contact-out", label: "Out of contacts", route: "home" },
  ];
  if (j === "reports") return [
    { key: "prop", label: "Property", route: "home" },
    // The mobile "Unlock reports" cases (23 Dec, Figma 10365:185277), with a plan and without.
    { key: "rep-ub", label: "From Max build, 5 reports", route: "home", section: "Active subscription" },
    { key: "rep-roi", label: "From Profit potential, 5 reports", route: "home", section: "Active subscription" },
    { key: "rep-last", label: "Last report", route: "home", section: "Active subscription" },
    { key: "rep-out", label: "No reports left · Buy reports", route: "home", section: "Active subscription" },
    { key: "rep-in-3", label: "Unlock with 3 reports left", route: "home", section: "Inactive subscription" },
    { key: "rep-in-last", label: "Last report", route: "home", section: "Inactive subscription" },
    { key: "rep-in-out", label: "No reports left · Paywall first", route: "home", section: "Inactive subscription" },
    { key: "reports", label: "Reports", route: "home" },
  ];
  // Mobile's Membership (Figma Project Nimbus (Core) 9081:7571).
  if (j === "membership") return [
    { key: "m-trial", label: "Free trial", route: "home", section: "Plan" },
    { key: "m-active", label: "Active plan", route: "home", section: "Plan" },
    { key: "m-included", label: "What's included", route: "home", section: "Plan" },
    { key: "m-discount", label: "Discounted price", route: "home", section: "Plan" },
    { key: "m-upgrade", label: "New plan name: your plan got an upgrade", route: "home", section: "Plan" },
    { key: "m-low", label: "Running low", route: "home", section: "Usage" },
    { key: "m-buy-ub", label: "Buy reports", route: "home", section: "Usage" },
    { key: "m-buy-ct", label: "Buy owner contacts", route: "home", section: "Usage" },
    { key: "m-cancel", label: "Trying to cancel", route: "home", section: "Cancel" },
    { key: "m-cancelled", label: "Cancelled plan · Re-subscribe", route: "home", section: "Cancel" },
  ];
  return [
    { key: "checklist", label: "Get started checklist", route: "home" },
    { key: "gs-buyer", label: "Set up a buyer search", route: "home" },
    { key: "gs-contact", label: "Contact an owner", route: "home" },
    { key: "gs-comps", label: "Run your first comp", route: "home" },
    { key: "gs-underbuilt", label: "Find underbuilt lots", route: "home" },
  ];
}

// ---- the selection, kept for the session ----
export type JourneyState = { j: JourneyId; user: User; plan: Plan; at?: string; open: boolean };
const KEY = "bz-journey";
export const DEFAULT_JOURNEY: JourneyState = { j: "onboarding", user: "new", plan: "locked", open: true };
export function readJourney(): JourneyState {
  try { return { ...DEFAULT_JOURNEY, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") }; } catch { return DEFAULT_JOURNEY; }
}
export function writeJourney(s: JourneyState) {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  window.dispatchEvent(new CustomEvent("bz-journey-state", { detail: s }));
}
/** A page says which screen it's on (`route:key`), so the panel lights it. */
export function journeyAt(id: string) {
  if (typeof window === "undefined") return;
  const s = readJourney(); if (s.at === id) return;
  writeJourney({ ...s, at: id });
}
/** The screen a page was opened on (?j=), once. */
export function takeJourneyParam(): string | null {
  const p = new URLSearchParams(location.search), j = p.get("j");
  if (j) { p.delete("j"); history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "")); }
  return j;
}
