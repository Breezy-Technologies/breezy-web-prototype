// The demo's ROI (2 Dec, Sigal / James: "see this house, here is its build
// potential, and this is what the ROI can be"). Pedro's per-lot targets and the
// county homes' made-up tiers have a median near 14% and ~20% negative, with no
// link to Underbuilt, so most homes opened in a demo showed no profit or a tiny
// one, and a 72% underbuilt home could read "Profit potential: None".
//
// Still demo data until JD's service: ROI now follows the room left to build
// (Underbuilt), with the source figure as a smaller term, so the more a lot is
// underbuilt the more a build pays. Applied once to Pedro's lots (lib/silverlake.ts:
// pins, panel, lot parcels, hex averages), to county homes (countyListing) and, as
// the same formula in a Mapbox expression, to the county parcel fills (bz-la).
const K_UB = 0.45, K_SRC = 0.5, BASE = 6, MIN = 6, MAX = 70;

export function demoRoi(src: number, ub: number): number {
  return Math.min(MAX, Math.max(MIN, Math.round(BASE + K_UB * ub + K_SRC * src)));
}

/** demoRoi over a feature's `roi` / `ub` properties, for Mapbox paint expressions. */
export const DEMO_ROI_EXPR = ["min", MAX, ["max", MIN, ["round", ["+", BASE, ["*", K_UB, ["get", "ub"]], ["*", K_SRC, ["get", "roi"]]]]]];
