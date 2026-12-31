// Images a step is about to show, fetched and decoded ahead (31 Dec, Jimsy: "icons shouldn't load
// in weirdly like that"), so icons and illustrations are there when their card or tile appears.
// The icon fonts are preloaded in app/layout.tsx.
const kept = new Map<string, HTMLImageElement>();
export function preload(urls: string[]) {
  if (typeof window === "undefined") return;
  for (const u of urls) {
    if (kept.has(u)) continue;
    const i = new Image(); i.src = u; i.decode?.().catch(() => {});
    kept.set(u, i); // held, so the decoded image isn't dropped
  }
}
export const PIN_ICONS = ["comps", "drop", "exp", "foreclosure", "roi", "selected", "stale", "status", "ub", "wd"].map(k => `/pins/${k}.svg`);
/** The property panel's tiles and Get comps. */
export const TILE_ICONS = ["/ui/act-target.svg", "/ui/act-chart.svg", "/ui/act-files.svg"];
