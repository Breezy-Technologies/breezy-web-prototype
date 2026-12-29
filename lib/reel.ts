// Recording mode for the Nimbus / Inman sizzle reel (21 Dec; marketing brief from Jenell,
// 17–18 Dec: one agent's day in Silver Lake / Echo Park, Underbuilt ~80%, ROI 150%+, a demo
// owner, 6–8 comps with one or two excluded on camera, a buyer alert for Dana Smith ending on
// a new match). A page opened with `?reel=1` plays in recording mode, and so does every page the
// app moves to from it without a reload (onboarding → Home inside a take). Any page loaded without
// it is the normal prototype, Dev menu included (21 Dec: recording mode used to stick to the tab,
// so a plain /home after a take hid the Dev menu). The shot list with a link per shot is /reel.
//
// While it's on: the plan is Unlimited (no paywall, no usage chips), and every nudge, tour,
// promo and prototype tool stays out of frame; the hero lot carries the brief's figures and
// owner; the signals are the eight the brief keeps (no About to expire / Nearby activity, no
// foreclosure); comps come back as 5 sold + 2 active.

const KEY = "bz-reel";
/** The one-off guides and celebrations a take counts as already seen, so none pops up mid-take. */
const SEEN = ["bz-gs-nudged", "bz-why-hint", "bz-include-guide", "bz-holiday", "bz-first-search", "bz-entry-gate"];
let cached: boolean | null = null;
let plan: "unlimited" | "new" | "out" = "unlimited";

export function isReel(): boolean {
  if (typeof window === "undefined") return false;
  if (cached !== null) return cached;
  const u = new URLSearchParams(window.location.search);
  cached = u.get("reel") === "1";
  const pl = u.get("plan");
  plan = cached && (pl === "new" || pl === "out") ? pl : "unlimited";
  try {
    if (cached) { sessionStorage.setItem(KEY, "1"); for (const k of SEEN) sessionStorage.setItem(k, "1"); }
    // Back to the normal prototype in a tab that recorded: give it its guides and nudges back.
    else if (sessionStorage.getItem(KEY)) { sessionStorage.removeItem(KEY); for (const k of SEEN) sessionStorage.removeItem(k); }
  } catch {}
  return cached;
}

/** The plan a take plays with (`&plan=` on the reel link): "unlimited" (default: nothing metered,
 *  no paywall), "new" (a new user: Home's entry paywall, which can't be closed, with Start free
 *  trial and Buy reports), "out" (Agents Pro with its 5 Build potential and 5 ROI reports used: Max build / Profit potential
 *  lock and open the buy-reports options). Never saved to the billing state. */
export function reelPlan(): "unlimited" | "new" | "out" {
  return isReel() ? plan : "unlimited";
}

/** The hero property: one home that carries the comps, Underbuilt, ROI and owner shots. */
export const HERO = {
  apn: "1425A20772", // 1648 Coronado Street, Silver Lake (Pedro's lot 1895: listed, 81% underbuilt, 8,019 ft² lot)
  index: 1895,
  ub: 82,
  roi: 156,
  owner: { name: "John Smith", ini: "JS", sub: "Owner-occupant · since 2009", phone: "(323) 555-0142", email: "john.smith@mail.com", mail: "1648 Coronado St, Los Angeles, CA 90026" },
};

/** The buyer in the buyer-alert shot: Steve Hall, as in Jenell's storyboard (18 Dec) and already in
 *  the demo contacts; her list's Dana Smith is added to the contacts too, so either can be picked. */
export const REEL_BUYER = { name: "Steve Hall", area: "Echo Park", beds: 3, maxPrice: 2_000_000, ptype: "Single family" };

/** How many comps the comps shot lands on (the brief: 6–8). */
export const REEL_COMPS = { sold: 5, active: 2 };
