// Recording mode for the Nimbus / Inman sizzle reel (21 Dec; marketing brief from Jenell,
// 17–18 Dec: one agent's day in Silver Lake / Echo Park, Underbuilt ~80%, ROI 150%+, a demo
// owner, 6–8 comps with one or two excluded on camera, a buyer alert for Dana Smith ending on
// a new match). `?reel=1` on any page turns it on for the browser tab (sessionStorage), `?reel=0`
// turns it off. The shot list with a link per shot is /reel.
//
// While it's on: the plan is Unlimited (no paywall, no usage chips), and every nudge, tour,
// promo and prototype tool stays out of frame; the hero lot carries the brief's figures and
// owner; the signals are the eight the brief keeps (no About to expire / Nearby activity, no
// foreclosure); comps come back as 5 sold + 2 active.

const KEY = "bz-reel";
let cached: boolean | null = null;

export function isReel(): boolean {
  if (typeof window === "undefined") return false;
  if (cached !== null) return cached;
  try {
    const q = new URLSearchParams(window.location.search).get("reel");
    if (q === "1") sessionStorage.setItem(KEY, "1");
    else if (q === "0") sessionStorage.removeItem(KEY);
    cached = sessionStorage.getItem(KEY) === "1";
    // The one-off guides and celebrations count as already seen, so none pops up mid-take.
    if (cached) for (const k of ["bz-gs-nudged", "bz-why-hint", "bz-include-guide", "bz-holiday", "bz-first-search", "bz-entry-gate"]) sessionStorage.setItem(k, "1");
  } catch { cached = false; }
  return cached;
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
