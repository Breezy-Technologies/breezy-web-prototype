// The open property as a record for Pedro's v2 report: his generator (pedro/model.js) takes
// the lot, the home and the zoning numbers; ours come from lib/roi/property.ts (real lot,
// home and by-right figures for his Silver Lake lots) and lib/zoning/la.ts (LA Municipal
// Code summaries). Same max build as the map, the property panel and the Upside analysis.
// The LA rules aren't reviewed by our architects yet, so it reads as his Tier 2, path B
// (a score built from the code, marked "to confirm"), with no Verified band.
import type { Listing } from "@/lib/fake";
import { LOTS, lotOfId } from "@/lib/silverlake";
import { siteOf } from "@/lib/roi/property";
import { laZone } from "@/lib/zoning/la";
import slopes from "@/lib/data/sl-slope.json";
import { bzLive, bzRow as row, bzUse as use, type Rec, type Scenario } from "./pedro/model";

type Pt = [number, number];
let bldgs: Pt[][] | null = null, wait: Promise<void> | null = null;
/** His building footprints, loaded once; the report still draws without them. */
export const loadFootprints = () => (wait ??= fetch("/data/silverlake-bldgs.json").then(r => r.json())
  .then((g: { features: { geometry: { coordinates: Pt[][] } }[] }) => { bldgs = g.features.map(f => f.geometry.coordinates[0]); })
  .catch(() => { bldgs = []; }));

const inside = (p: Pt, r: Pt[]) => {
  let o = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) o = !o;
  }
  return o;
};
const mid = (r: Pt[]): Pt => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];

/** The edge on the street: of the lot's two short ends, the one with no neighbour just outside. */
function frontEdge(ring: Pt[]) {
  const k = Math.cos((ring[0][1] * Math.PI) / 180);
  let best = 0, ux = 1, uy = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const dx = (ring[i + 1][0] - ring[i][0]) * k, dy = ring[i + 1][1] - ring[i][1], d = Math.hypot(dx, dy);
    if (d > best) { best = d; ux = dx / d; uy = dy / d; }
  }
  const along = (i: number) => ((ring[i][0] + ring[i + 1][0]) / 2 - ring[0][0]) * k * ux + ((ring[i][1] + ring[i + 1][1]) / 2 - ring[0][1]) * uy;
  const order = ring.slice(0, -1).map((_, i) => i).sort((a, b) => along(a) - along(b));
  const ends: [number, number][] = [[order[0], -1], [order[order.length - 1], 1]];
  const near = LOTS.filter(o => o.ring !== ring && Math.abs(o.c[0] - ring[0][0]) < 0.0015 && Math.abs(o.c[1] - ring[0][1]) < 0.0012);
  const free = ends.find(([i, s]) => {
    const step = 7 / 111_000; // 7 m out
    const p: Pt = [(ring[i][0] + ring[i + 1][0]) / 2 + (s * ux * step) / k, (ring[i][1] + ring[i + 1][1]) / 2 + s * uy * step];
    return !near.some(o => inside(p, o.ring as Pt[]));
  });
  return (free ?? ends[0])[0];
}

/** Average and steepest ground slope of one of his lots, in % (scripts/build-lot-slopes.mjs). */
const slopeOf = (apn: string) => (slopes as unknown as Record<string, [number, number]>)[apn] ?? null;
/** From an average of 15%, a one-family lot reads as hillside (LA's first slope band ends there). */
const HILL = 15;

const f = (n: number) => Math.round(n).toLocaleString("en-US");
const r10 = (n: number) => Math.round(n / 10) * 10;

export function liveScenario(l: Listing): Scenario {
  const s = siteOf(l), z = laZone(s), real = lotOfId(l.id);
  const Ex = s.Ex, max = Math.max(r10(s.Smax), Ex);
  const { F, Sd, Rr } = z.yards;
  const W = Math.max(s.lotW, 2 * Sd + 12), D = Math.max(s.lotD, F + Rr + 16);
  const bw = W - 2 * Sd, bd = D - F - Rr, pad = Math.max(bw * bd, s.footprint);
  const homes = Math.max(1, z.homes), one = z.cls === "R1";
  const slope = real ? slopeOf(real.apn) : null, hill = !!slope && one && slope[0] >= HILL;
  const left = Math.max(0, max - Ex);
  const maxSt = one ? 2 : 3, drawH = z.height || 45;
  const heightA = z.height ? `${z.height} ft${z.flat !== z.height ? ` (${z.flat} ft with a flat roof)` : ""}` : "No height limit";
  const far = max / s.lot;
  const st = Math.min(maxSt, Math.max(1, Math.ceil(max / pad)) < 2 && max > 1100 ? 2 : Math.ceil(max / pad));
  // An addition keeps the home and uses what a second storey or a wing can hold.
  const add = left < 150 || s.vacant ? 0 : Math.min(left, r10(Math.max(400, Ex * 1.7)));
  const addFoot = Math.max(0, Math.min(Math.round(add / 2), Math.round(pad - s.footprint)));
  const adu = !s.vacant && left >= 600 && pad - s.footprint >= 400 ? Math.min(800, Math.round(pad - s.footprint)) : 0;
  const code = "Los Angeles Municipal Code";
  const c = (x: string) => (/Gov\. Code/.test(x) ? x : `LAMC ${x}`);
  const wid = s.vacant ? 0 : Math.min(bw, Math.round(Math.sqrt(s.footprint * 0.8)));
  const uses = (g: typeof z.uses.permitted, pick: (h: string) => boolean) => g.filter(([h]) => pick(h)).flatMap(([, r]) => r.map(([n, ref, mine]) => use(n, c(ref), mine ? 1 : 0)));
  const homesA = one ? "1 home, plus an ADU and a junior ADU" : `${homes} ${homes === 1 ? "home" : "homes"}`;

  const spec: Rec = {
    rtLabel: l.ptype, rType: "sfrRight", addr: s.addr, addrTail: `, Los Angeles, CA${s.zip ? " " + s.zip : ""}`, town: "Los Angeles",
    street: s.street.toUpperCase(), photo: l.photos[0] ?? "", photoAlt: "the home from the street", apn: s.apn, ub: "", subtype: "By right",
    county: "Los Angeles", countyLong: "Los Angeles County, CA", juris: "City of Los Angeles", codeName: code,
    zoneCode: z.code, zoneName: z.name, cls: z.name, W, D, f: F, s: Sd, r: Rr, lotFt2: s.lot, maxFt2: max, noDims: !real,
    far, cov: pad / s.lot, maxH: drawH, maxHFlat: z.flat || drawH, maxSt, minLot: one ? "5,000 ft²" : "By zone",
    site: "Not surveyed", hWhy: z.heightRule,
    ex: { living: Ex, foot: s.footprint, st: s.stories, bed: l.beds, bath: l.baths, built: s.year, units: "1", wid, dep: wid ? Math.round(s.footprint / wid) : 0 },
    unitsAllowed: homesA, unitsWhy: `${z.densityRule}. California law adds an ADU, which doesn’t count toward density.`, unitsProof: `${z.densityRule}, ${c(z.densityCite)}`,
    densityRows: [
      row("Homes allowed", homesA, "a", { src: c(z.densityCite) }),
      row("Density rule", z.densityRule, "a", { src: c(z.densityCite) }),
      row("ADUs count toward density", "No", "a", { src: "State ADU law" }),
      ...(one ? [row("Lot split (SB 9)", "Possible, ministerial", "a", { src: "Gov. Code §66411.7", note: "Depends on the lot size, past tenants and hazard zones." })] : []),
    ],
    opts: {
      ...(adu ? { adu: { foot: adu, floor: adu } } : {}),
      ...(add ? { add: { foot: addFoot, floor: add, st: 2, what: "a second story, a wing, or both", whatShort: "Second story or a wing" } } : {}),
      ...(left > 0 || s.vacant ? { reb: { foot: Math.min(Math.round(pad), Math.round(max / st)), floor: max, st, what: s.vacant ? "a new home on the empty lot" : "a new home built to the by-right max", whatShort: `New ${st}-story home` } } : {}),
    },
    noAddWhy: s.vacant ? "There’s no home to add to." : "The home is already at its max.",
    noRebWhy: "A new home couldn’t be bigger than today’s.",
    uses: [uses(z.uses.permitted, h => !/^Accessory/.test(h)), uses(z.uses.permitted, h => /^Accessory/.test(h)), uses(z.uses.conditional, () => true), [], uses(z.uses.notAllowed, () => true)],
    cannot: [
      [`Build more than ${f(max)} ft² of floor area.`, `No more than ${f(max)} ft² of floor area`, one ? "Up to 400 ft² of required covered parking and some basement space don’t count." : "Parking areas don’t count."],
      ...(z.height ? [[`Exceed ${z.height} ft.`, `No taller than ${heightA}`, z.heightRule]] : []),
      ...(F + Sd + Rr ? [["Build in the required yards.", `No closer than ${F} ft in front, ${Sd} ft at the sides or ${Rr} ft at the rear`, "ADUs can sit 4 ft from the side and rear lines."]] : []),
      ["Remove the required parking.", `Keep ${z.parking}`, "State law waives parking within half a mile of major transit (AB 2097)."],
    ],
    next: [
      ...(hill ? ["Order a slope analysis map. It sets the floor area on a hillside lot."] : []),
      "Check the parcel on ZIMAS for hillside, historic (HPOZ), specific plan and Q or D conditions, which can change these rules.",
      "Order a survey to confirm the lot lines and yards.",
      "Ask an architect to test the option you prefer against the floor area limit.",
      "Apply for a building permit with the Los Angeles Department of Building and Safety.",
    ],
  };

  const fix = (r: Rec, d: Rec) => {
    const byCode = "Summary of the Los Angeles Municipal Code. Not yet reviewed by our team.";
    const farHow = `${f(max)} ÷ ${f(s.lot)} = ${far.toFixed(2)}`;
    Object.assign(r, {
      verified: false, tier2: true, codeName: code, verifyDate: "Dec 30, 2026",
      disclaimer: "Development potential estimates are derived from zoning data and automated analysis. They may not reflect all regulations, restrictions, or site-specific conditions. This information is provided for informational purposes only and should not be relied upon as legal, architectural, or development advice. Always verify zoning and development potential with local authorities or licensed professionals. Map data © Mapbox, OpenStreetMap contributors.",
      sources: [
        { d: "Zoning rules", s: `${code}, Chapter 1 (${z.section}, ${z.heightCite})` },
        { d: "ADU rules", s: "LAMC §12.22 A.33 and California ADU law" },
        { d: "Lot and home", s: "Los Angeles County Assessor" },
        { d: "Zone and overlays", s: "ZIMAS (Los Angeles City Planning)" },
      ],
      glossary: [
        ["Setback (yard)", "The minimum distance a building must stay from a property line."],
        ["Buildable area", "The part of the lot left inside all the setbacks."],
        ["Floor area", "Total interior space across all floors, measured to the outside of the walls."],
        ["FAR (floor area ratio)", "Total floor area divided by lot area."],
        ["ADU", "Accessory dwelling unit: a second, smaller home on the same lot."],
        ["By right", "Allowed with a standard permit. No public hearing needed."],
        ["Conditional use", "Allowed only with the approval of the Zoning Administrator."],
        ["Underbuilt score", "The share of your lot’s allowed floor area that is not built yet."],
      ].map(([t, x]) => ({ t, d: x })),
      reviewRows: [
        { k: "Permit path for your plan", v: "By right. A building permit is enough when the design meets these rules.", s: "ok" },
        { k: "Public hearing", v: "No, unless the parcel has an overlay.", s: "ok" },
        { k: "Historic or design review", v: "Not checked. Look the parcel up on ZIMAS.", s: "warn" },
        { k: "HOA or private review", v: "Not checked. Confirm with your title report.", s: "warn" },
      ],
      bzNbhd: {
        lead: `${s.addr} sits in the City of Los Angeles’ ${z.code} zone (${z.name}). ${z.intent}`,
        more: [
          `What shapes a project here: the by-right max works out to ${f(max)} ft² of floor area on this ${f(s.lot)} ft² lot. ${heightA}${F + Sd + Rr ? `, with ${F} ft front, ${Sd} ft side and ${Rr} ft rear setbacks` : ", with no required yards"}.`,
          "These rules summarise the Los Angeles Municipal Code and haven’t been reviewed by our team. Overlays (hillside, historic, specific plans) aren’t included.",
        ],
      },
      altOptNote: `The ${f(max)} ft² max is this lot’s by-right floor area.`,
    });
    if (hill) {
      r.hillside = true;
r.bzTerrain = `The ground climbs ${slope![0]}% on average. Los Angeles sets hillside floor area by slope, so the max can be lower than the ${f(max)} ft² shown, which doesn’t include slope yet.`;
    }
    if (s.vacant) r.hero.cols = [
      { ...r.hero.cols[0], num: "0", title: "Existing Property", body: `Vacant lot of ${f(s.lot)} ft².` },
      { ...r.hero.cols[2], title: "New home", body: `${f(max)} ft² of new floor area on the empty lot.` },
    ];
    // LA limits floor area and yards, not lot coverage: the sample's coverage rule becomes the buildable area.
    const area = F + Sd + Rr ? `(${W} − ${2 * Sd}) × (${D} − ${F + Rr}) = ${f(bw * bd)}` : `${W} × ${D} = ${f(bw * bd)}`;
    d.caps = [
      { k: "Buildable area", max: Math.round(pad), how: area, of: "foot" },
      { k: "Floor area", max, how: `By-right max, ${far.toFixed(2)} of the lot`, of: "floor" },
    ];
    d.hLabel = z.height ? `${z.height}′ max height` : "No height limit";
    r.keyfacts = r.keyfacts.map((x: Rec) => x.k === "What limits the build" ? { ...x, v: z.limiter } : x.k === "Max height" ? { ...x, v: heightA } : x);
    r.bLimits = [
      { k: "Floor area", q: "How much floor area can the house have?", a: `${f(max)} ft²`, binding: true,
        why: s.vacant ? `The lot is empty, so all ${f(max)} ft² can be built.` : left ? `The home has ${f(Ex)} ft² today, leaving ${f(left)} ft².` : `The home has ${f(Ex)} ft² today, so the max is reached.`,
        proofs: [{ m: "a", t: `${z.farLabel}, ${c(z.farCite)}` }, { m: "k", t: `Share of the lot: ${farHow}` }] },
      { k: "Height and stories", q: "How tall can the house be?", a: heightA, why: z.heightRule, proofs: [{ m: "a", t: c(z.heightCite) }] },
    ];
    r.limits = [
      row("Buildable area (inside setbacks)", `${f(bw * bd)} ft²`, "k", { how: area }),
      row("Max floor area", `${f(max)} ft²`, "k", { how: `By-right max, ${far.toFixed(2)} of the lot` }),
      row("Room to grow", `${f(left)} ft²`, "k", { how: `${f(max)} − ${f(Ex)}` }),
      ...(s.vacant ? [] : [row("Home footprint today", `${f(s.footprint)} ft²`, "a", { note: "Estimated from the home’s size and stories." })]),
    ];
    const setRow = (n: string, v: number) => row(n, `${v} ft`, "a", { src: c(z.yardCite) });
    r.sections = [
      ...(slope && one ? [{ id: "slope", page: 4, title: hill ? "Hillside" : "Slope", q: "How steep is the lot?", sub: "Ground slope from USGS elevation data.", groups: [
        { title: "Terrain", sub: "Measured on the lot’s outline, about every 4 m.", rows: [
          row("Average slope", `${slope[0]}%`, "k", { how: "Average of the ground slope inside the lot lines." }), row("Steepest part", `${slope[1]}%`, "k"),
        ] },
        ...(hill ? [{ title: "Hillside rules", sub: byCode, rows: [
          row("Floor area by slope", "0.45 under 15%, less in each 15% step", "a", { src: "LAMC §12.21 C.10", note: "Needs a slope analysis map by a licensed surveyor or engineer." }),
          row("Grading", "Limited, and extra review for large cuts and fills", "a", { src: "LAMC §12.21 C.10" }),
          row("Hillside Area", "Confirm on ZIMAS", "a", { src: "LAMC §12.21 C.10" }),
          row("Fire hazard zone", "Confirm on ZIMAS", "a", { note: "Can limit ADUs and add brush clearance." }),
        ] }] : []),
      ] }] : []),
      { id: "zoning", page: 4, title: "Zoning", q: "What does the zoning say?", sub: "The district, the lot and the rules that shape the building.", groups: [
        { title: "Property and lot", sub: "From the county assessor.", rows: [
          row("Jurisdiction", "City of Los Angeles"), row("APN", s.apn),
          row("Lot area", `${f(s.lot)} ft² (${(s.lot / 43560).toFixed(2)} ac)`),
          row("Lot width × depth", `${s.lotW} × ${s.lotD} ft`, "k", { how: real ? "Measured on the lot’s outline." : "Estimated from the lot area." }),
        ] },
        { title: "District and building rules", sub: byCode, rows: [
          row("Base district", `${z.code} ${z.name}`, "a", { src: c(z.section) }), row("District intent", z.intent, "a", { src: c(z.section) }),
          row("Floor area rule", z.farLabel, "a", { src: c(z.farCite), ...(one && far > z.far + 0.02 ? { note: `The ${f(max)} ft² max comes from our lot data (${far.toFixed(2)} × lot), which is above this base rule. Confirm it with the city.` } : {}) }),
          row("Stories", z.stories, "a", { src: c(z.heightCite) }),
        ] },
      ] },
      { id: "floors", page: 5, title: "Floors", q: "What counts as floor area?", sub: "What counts above and below the main floors.", groups: [
        { title: "Basement and garage", sub: byCode, rows: [
          row("Basement", one ? "Often exempt when it stays mostly below grade" : "Counts when used as living space", "a", { src: "LAMC §12.03" }),
          row("Garage", one ? "Up to 400 ft² of required covered parking is exempt" : "Parking areas don’t count", "a", { src: "LAMC §12.03" }),
        ] },
      ] },
      { id: "density", page: 7, title: "Density", q: "How many homes can this lot hold?", sub: "How many homes this lot can hold.", groups: [{ title: "Density", sub: "", rows: spec.densityRows }] },
      { id: "adu", page: 7, title: "Parking and accessory dwelling", q: "Can I add a second unit?", sub: "Parking for the main home and second-unit (ADU) options.", groups: [
        { title: "Parking", sub: "", rows: [row("Main home", z.parking, "a", { src: "LAMC §12.21 A.4", note: "None within half a mile of major transit (AB 2097)." })] },
        { title: "Accessory dwelling", sub: "", rows: [
          row("Detached ADU", "Up to 1,200 ft²", "a", { src: "LAMC §12.22 A.33" }), row("Junior ADU", "Up to 500 ft², inside the house", "a", { src: "State ADU law" }),
          row("Side and rear setbacks", "4 ft", "a", { src: "State ADU law" }),
        ] },
      ] },
      { id: "setbacks", page: 7, title: "Setbacks", q: "How close to the lot lines can I build?", sub: "Front, side and rear setbacks.", groups: [
        { title: "Setbacks", sub: `Yards in ${z.code}.`, rows: [setRow("Front setback", F), setRow("Interior side setback", Sd), row("Street side setback", "Only on corner lots. Not checked", "a", { src: c(z.yardCite) }), row("Corner side setback", "Only on corner lots. Not checked", "a", { src: c(z.yardCite) }), setRow("Rear setback", Rr)] }] },
      ...(s.vacant ? [] : [{ id: "home", page: 8, title: "Existing home", q: "What is on the lot today?", sub: "From assessor records.", groups: [{ title: "Existing home", sub: "", rows: [
        row("Living area", `${f(Ex)} ft²`), row("Built", String(s.year)), row("Stories", String(s.stories), "a", { note: "Estimated from the home’s size." }),
        row("Beds and baths", `${l.beds} bed, ${l.baths} bath`),
      ] }] }]),
    ];
  };

  let site = null;
  if (real && real.ring.length > 3) {
    const ring = real.ring as Pt[], c0 = mid(ring.slice(0, -1));
    const own = (bldgs ?? []).filter(b => inside(mid(b), ring)).sort((a, b) => b.length - a.length)[0];
    site = { ring, frontEdge: frontEdge(ring), footprint: s.vacant ? [c0, c0, c0, c0] : own ?? ring.map(p => [c0[0] + (p[0] - c0[0]) * 0.5, c0[1] + (p[1] - c0[1]) * 0.5]) };
  }
  return bzLive(spec, fix, site);
}
